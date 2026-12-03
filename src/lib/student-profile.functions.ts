import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { profileSchema, validateOnboardingStep, journeySchema, emptyJourney } from "./career-data";
export const saveStudentProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      profile: profileSchema,
      step: z.number().int().min(0).max(4),
      complete: z.boolean(),
    }),
  )
  .handler(async ({ data, context }) => {
    const p = data.profile;
    if (data.complete)
      for (let step = 0; step < 5; step++) {
        const error = validateOnboardingStep(p, step);
        if (error) throw new Error(error);
      }
    const { data: existing } = await context.supabase
      .from("student_profiles")
      .select("onboarding_completed")
      .eq("user_id", context.userId)
      .maybeSingle();
    const completed = data.complete || Boolean(existing?.onboarding_completed);
    const profile = { ...p, onboarded: completed };
    const { error } = await context.supabase
      .from("student_profiles")
      .upsert({
        user_id: context.userId,
        full_name: p.name,
        education_level: p.education,
        academic_stream: p.stream,
        degree: p.course,
        study_year: p.year,
        interests: p.interests,
        strengths: p.strengths,
        dream_career: p.goal,
        preferred_domains: p.domains,
        higher_education: p.higherEducation,
        short_term_goals: p.shortGoal,
        long_term_goals: p.longGoal,
        current_skills: p.skills,
        experience_level: p.experience,
        completed_projects: p.projects,
        certifications: p.certifications,
        weekly_hours: p.hours,
        profile_data: profile,
        current_step: data.step,
        onboarding_completed: completed,
        updated_at: new Date().toISOString(),
      });
    if (error) throw new Error("Your profile could not be saved. Please try again.");
    if (data.complete) {
      const { data: row, error: readError } = await context.supabase
        .from("career_journeys")
        .select("state")
        .eq("user_id", context.userId)
        .maybeSingle();
      if (readError) throw new Error("Could not load your journey.");
      const parsed = journeySchema.safeParse(row?.state);
      const journey = parsed.success ? parsed.data : emptyJourney();
      const { error: profileError } = await context.supabase
        .from("profiles")
        .update({
          display_name: p.name,
          education: p.education,
          interests: p.interests,
          strengths: p.strengths,
          goal: p.goal,
          weekly_hours: p.hours,
          onboarded: true,
        })
        .eq("id", context.userId);
      if (profileError) throw new Error("Could not update your account profile.");
      const { error: journeyError } = await context.supabase
        .from("career_journeys")
        .upsert({
          user_id: context.userId,
          state: JSON.parse(JSON.stringify({ ...journey, profile })),
        });
      if (journeyError) throw new Error("Could not update your dashboard. Please retry saving.");
    }
    return { saved: true };
  });
