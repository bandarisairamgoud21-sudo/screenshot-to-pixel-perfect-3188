import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import {
  journeySchema,
  careerSchema,
  milestoneSchema,
  projectSchema,
  taskSchema,
} from "./career-data";
export const generateGuidance = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      kind: z.enum(["mentor", "careers", "roadmap", "projects", "weekly"]),
      question: z.string().max(2000).default(""),
    }),
  )
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from("career_journeys")
      .select("state")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error || !row)
      return { ok: false as const, message: "Save your student profile before using AI guidance." };
    const journey = journeySchema.parse(row.state);
    const schemas = {
      careers: z.array(careerSchema).length(5),
      roadmap: z.array(milestoneSchema).min(3).max(20),
      projects: z.array(projectSchema).min(1).max(5),
      weekly: z.array(taskSchema).length(7),
    };
    const formats = {
      careers:
        "Return a JSON array of exactly 5 objects {name,category,score:0-100,reason,skills:string[],education,growth,next}. Scores are only indicative estimates.",
      roadmap:
        "Return a JSON array {title,description,phase,duration,skills:string[],done:false}. Include Foundation, Skill Development, Practical Experience, Portfolio Development and Career Preparation.",
      projects:
        "Return a JSON array {title,difficulty,duration,description,skills:string[],steps:string[],done:false}.",
      weekly:
        "Return exactly 7 tasks as a JSON array {title,category,duration,done:false}: 3 Learning, 1 Project, 1 Explore, 1 Opportunity, 1 Reflection.",
    };
    try {
      const { streamChatCompletion, GatewayError } = await import("@lovable.dev/ai-gateway");
      const stream = await streamChatCompletion({
        model: "google/gemini-4-neon",
        messages: [
          {
            role: "system",
            content: `You are CareerPilot AI, an encouraging age-appropriate student career mentor. Use the saved student profile and real progress below. Never guarantee careers or fabricate opportunities, links or deadlines. Offer alternatives. Never mark progress complete without explicit student action. ${data.kind === "mentor" ? "Respond in concise plain text with one actionable next step." : formats[data.kind]} Saved journey: ${JSON.stringify(journey)}`,
          },
          {
            role: "user",
            content: data.question || `Generate personalised ${data.kind} guidance.`,
          },
        ],
      });
      let text = "";
      for await (const event of stream) {
        for (const choice of event.choices ?? []) text += choice.delta.content ?? "";
      }
      if (!text.trim())
        return {
          ok: false as const,
          message: "AI returned no guidance. Your progress is unchanged.",
        };
      if (data.kind === "mentor") return { ok: true as const, text };
      const parsed = JSON.parse(text.replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, ""));
      const output = schemas[data.kind].parse(parsed);
      const next = {
        ...journey,
        [data.kind === "roadmap" ? "milestones" : data.kind === "weekly" ? "tasks" : data.kind]:
          output,
      };
      const { error: saveError } = await context.supabase
        .from("career_journeys")
        .upsert({ user_id: context.userId, state: JSON.parse(JSON.stringify(next)) });
      if (saveError) throw saveError;
      return { ok: true as const, text: JSON.stringify(output) };
    } catch (error) {
      console.error(
        "Career guidance failed",
        error instanceof Error ? error.message : "Unknown error",
      );
      return {
        ok: false as const,
        message:
          "AI guidance is unavailable right now. Your saved work is safe; you can continue with the labelled sample plan.",
      };
    }
  });
