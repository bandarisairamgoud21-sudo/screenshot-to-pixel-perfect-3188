import { createContext, useContext, useEffect, useState, useRef, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { generateGuidance } from "@/lib/career.functions";
import {
  demoJourney,
  emptyJourney,
  profileSchema,
  journeySchema,
  type Journey,
  type StudentProfile,
} from "@/lib/career-data";
import { saveStudentProfile } from "@/lib/student-profile.functions";
import { toast } from "sonner";
import type { User } from "@supabase/supabase-js";
type CareerContextType = {
  journey: Journey;
  user: User | null;
  loading: boolean;
  busy: boolean;
  update: (fn: (j: Journey) => Journey) => void;
  ai: (
    kind: "mentor" | "careers" | "roadmap" | "projects" | "weekly",
    question?: string,
  ) => Promise<string | null>;
  saveProfile: (j: Journey) => Promise<boolean>;
  draftStep: number;
  saveDraft: (p: StudentProfile, step: number) => Promise<boolean>;
};
const CareerContext = createContext<CareerContextType | null>(null);
export function CareerProvider({ children }: { children: ReactNode }) {
  const [journey, setJourney] = useState<Journey>(demoJourney);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const userRef = useRef<User | null>(null);
  const generate = useServerFn(generateGuidance);
  const saveStudent = useServerFn(saveStudentProfile);
  const [draftStep, setDraftStep] = useState(0);
  useEffect(() => {
    let active = true;
    async function load(u: User | null) {
      userRef.current = u;
      setUser(u);
      setLoading(true);
      if (u) {
        const [journeyResult, studentResult, baseResult] = await Promise.all([
          supabase.from("career_journeys").select("state").eq("user_id", u.id).maybeSingle(),
          supabase
            .from("student_profiles")
            .select("profile_data,current_step")
            .eq("user_id", u.id)
            .maybeSingle(),
          supabase.from("profiles").select("display_name").eq("id", u.id).maybeSingle(),
        ]);
        if (!active || userRef.current?.id !== u.id) return;
        const parsed = journeySchema.safeParse(journeyResult.data?.state);
        const next = parsed.success ? parsed.data : emptyJourney();
        const profile = profileSchema.safeParse(studentResult.data?.profile_data);
        if (profile.success) next.profile = profile.data;
        else if (!next.profile.name) next.profile.name = baseResult.data?.display_name ?? "";
        setDraftStep(studentResult.data?.current_step ?? 0);
        setJourney(next);
        if (journeyResult.error || studentResult.error)
          toast.error("Could not load your saved profile. Please reload to retry.");
      } else setJourney(demoJourney());
      setLoading(false);
    }
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (["INITIAL_SESSION", "SIGNED_IN", "SIGNED_OUT"].includes(event))
        void load(session?.user ?? null);
    });
    void supabase.auth.getUser().then(({ data }) => {
      if (active && data.user) void load(data.user);
      else if (active) setLoading(false);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);
  async function persist(next: Journey) {
    const u = userRef.current;
    if (!u) return true;
    const { error } = await supabase.from("career_journeys").upsert({
      user_id: u.id,
      state: JSON.parse(JSON.stringify(next)),
      updated_at: new Date().toISOString(),
    });
    if (error) {
      toast.error("Your change could not be saved. Please try again.");
      return false;
    }
    return true;
  }
  function update(fn: (j: Journey) => Journey) {
    setJourney((current) => {
      const next = fn(current);
      void persist(next);
      return next;
    });
  }
  async function saveDraft(p: StudentProfile, step: number) {
    if (!userRef.current) return true;
    try {
      await saveStudent({ data: { profile: p, step, complete: false } });
      return true;
    } catch {
      toast.error("Your draft could not be saved. Keep this page open and retry.");
      return false;
    }
  }
  async function saveProfile(next: Journey) {
    try {
      if (userRef.current)
        await saveStudent({ data: { profile: next.profile, step: 4, complete: true } });
      setJourney(next);
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save your profile.");
      return false;
    }
  }
  async function ai(kind: "mentor" | "careers" | "roadmap" | "projects" | "weekly", question = "") {
    if (!user) {
      toast.info("Demo mode uses illustrative guidance. Sign in for personalised Gemini AI.");
      return null;
    }
    setBusy(true);
    try {
      const result = await generate({ data: { kind, question } });
      if (!result.ok) {
        toast.error(result.message);
        return null;
      }
      if (kind !== "mentor") {
        const key = kind === "roadmap" ? "milestones" : kind === "weekly" ? "tasks" : kind;
        const parsed = journeySchema.parse({ ...journey, [key]: JSON.parse(result.text) });
        setJourney(parsed);
      }
      return result.text;
    } catch {
      toast.error("Could not connect to your AI mentor.");
      return null;
    } finally {
      setBusy(false);
    }
  }
  return (
    <CareerContext.Provider
      value={{ journey, user, loading, busy, update, ai, saveProfile, saveDraft, draftStep }}
    >
      {loading ? (
        <div className="auth-page text-muted-foreground">Loading your career workspace…</div>
      ) : (
        children
      )}
    </CareerContext.Provider>
  );
}
export function useCareer() {
  const context = useContext(CareerContext);
  if (!context) throw new Error("CareerProvider missing");
  return context;
}
