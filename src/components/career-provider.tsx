import { createContext, useContext, useEffect, useState, useRef, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { generateGuidance } from "@/lib/career.functions";
import { demoJourney, journeySchema, type Journey } from "@/lib/career-data";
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
};
const CareerContext = createContext<CareerContextType | null>(null);
export function CareerProvider({ children }: { children: ReactNode }) {
  const [journey, setJourney] = useState<Journey>(demoJourney);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const userRef = useRef<User | null>(null);
  const generate = useServerFn(generateGuidance);
  useEffect(() => {
    let active = true;
    async function load(u: User | null) {
      userRef.current = u;
      setUser(u);
      setLoading(true);
      if (u) {
        const { data, error } = await supabase
          .from("career_journeys")
          .select("state")
          .eq("user_id", u.id)
          .maybeSingle();
        if (!active) return;
        const parsed = journeySchema.safeParse(data?.state);
        if (parsed.success) setJourney(parsed.data);
        else {
          const blank = demoJourney();
          blank.profile = {
            ...blank.profile,
            name: "Student",
            education: "",
            goal: "",
            interests: [],
            strengths: [],
            onboarded: false,
          };
          blank.milestones = blank.milestones.map((m) => ({ ...m, done: false }));
          blank.saved = [];
          blank.tasks = blank.tasks.map((t) => ({ ...t, done: false }));
          setJourney(blank);
        }
        if (error) toast.error("Could not load your saved journey.");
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
    const { error } = await supabase
      .from("career_journeys")
      .upsert({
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
  async function saveProfile(next: Journey) {
    if (user) {
      const p = next.profile;
      const { error } = await supabase
        .from("profiles")
        .upsert({
          id: user.id,
          display_name: p.name,
          education: p.education,
          interests: p.interests,
          strengths: p.strengths,
          goal: p.goal,
          weekly_hours: p.hours,
          onboarded: p.onboarded,
        });
      if (error) {
        toast.error("Could not save your profile.");
        return false;
      }
    }
    if (!(await persist(next))) return false;
    setJourney(next);
    return true;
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
    <CareerContext.Provider value={{ journey, user, loading, busy, update, ai, saveProfile }}>
      {children}
    </CareerContext.Provider>
  );
}
export function useCareer() {
  const context = useContext(CareerContext);
  if (!context) throw new Error("CareerProvider missing");
  return context;
}
