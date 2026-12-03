import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Rocket, ArrowRight, ArrowLeft, LogOut, Check, GraduationCap } from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";
import { Brand, Shell, PageHeading, ProgressBar } from "./career-shell";
import { useCareer } from "./career-provider";
import { validateOnboardingStep } from "@/lib/career-data";
import { toast } from "sonner";
export function Auth() {
  const { user } = useCareer();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (user) void navigate({ to: "/onboarding" });
  }, [user, navigate]);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        toast.success("Check your email for a password reset link.");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin, data: { display_name: name } },
        });
        if (error) throw error;
        if (!data.session)
          toast.success("Check your email to confirm your account before signing in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }
  async function social(provider: "google" | "lovable") {
    setBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (result.error) toast.error(result.error.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-page">
      <div className="auth-box">
        <Link to="/">
          <Brand />
        </Link>
        <div className="panel">
          <h1 className="text-2xl font-bold mb-2">
            {mode === "signup"
              ? "Your journey starts here"
              : mode === "forgot"
                ? "Reset your password"
                : "Welcome to your next chapter"}
          </h1>
          <p className="body-copy mb-6">Your future. Your path. Your AI career companion.</p>
          <form onSubmit={submit} className="space-y-4">
            {mode === "signup" && (
              <label className="field">
                Display name
                <input
                  required
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
            )}
            <label className="field">
              Email
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            {mode !== "forgot" && (
              <label className="field">
                Password
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
            )}
            <Button className="w-full" disabled={busy} type="submit">
              {busy
                ? "Please wait…"
                : mode === "signup"
                  ? "Create account"
                  : mode === "forgot"
                    ? "Send reset link"
                    : "Sign in"}
              <ArrowRight />
            </Button>
          </form>
          {mode !== "forgot" && (
            <div className="space-y-3 mt-5">
              <Button
                variant="outline"
                disabled={busy}
                className="w-full google-auth"
                onClick={() => void social("google")}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                  />
                </svg>
                Continue with Google
              </Button>
              <Button
                variant="outline"
                className="w-full"
                disabled={busy}
                onClick={() => void social("lovable")}
              >
                <LovableMark />
                Continue with Lovable
              </Button>
            </div>
          )}
          <div className="flex justify-between mt-5">
            <Button
              size="sm"
              variant="link"
              onClick={() => setMode(mode === "signup" ? "login" : "signup")}
            >
              {mode === "signup" ? "Already have an account?" : "Create an account"}
            </Button>
            <Button
              size="sm"
              variant="link"
              onClick={() => setMode(mode === "forgot" ? "login" : "forgot")}
            >
              {mode === "forgot" ? "Back to sign in" : "Forgot password?"}
            </Button>
          </div>
        </div>
        <Button asChild variant="ghost" className="w-full mt-4">
          <Link to="/">
            Explore the demo instead <ArrowRight />
          </Link>
        </Button>
      </div>
    </main>
  );
}
export function Onboarding({ settings = false }: { settings?: boolean }) {
  const { journey: j, user, saveProfile, saveDraft, draftStep } = useCareer();
  const navigate = useNavigate();
  const [p, setP] = useState(j.profile);
  const [step, setStep] = useState(settings ? 0 : draftStep);
  const [busy, setBusy] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  const savedRef = useRef(JSON.stringify({ p: j.profile, step: settings ? 0 : draftStep }));
  const latestRef = useRef({ p, step });
  latestRef.current = { p, step };
  useEffect(() => {
    if (!user) return;
    const snapshot = JSON.stringify({ p, step });
    if (snapshot === savedRef.current) return;
    setSaveStatus("Unsaved changes");
    const timer = setTimeout(() => {
      setSaveStatus("Saving…");
      void saveDraft(p, step).then((ok) => {
        if (ok) {
          savedRef.current = snapshot;
          setSaveStatus("Draft saved");
        } else setSaveStatus("Not saved · retry below");
      });
    }, 700);
    return () => clearTimeout(timer);
  }, [p, step, user]);
  useEffect(
    () => () => {
      const current = latestRef.current;
      if (user && JSON.stringify(current) !== savedRef.current)
        void saveDraft(current.p, current.step);
    },
    [user],
  );
  async function nextStep() {
    const error = validateOnboardingStep(p, step);
    if (error) {
      toast.error(error);
      return;
    }
    if (user && !(await saveDraft(p, step + 1))) return;
    setStep((x) => x + 1);
  }

  const titles = [
    "Your academic chapter",
    "What sparks your curiosity?",
    "Your natural strengths",
    "Where would you like to go?",
    "Your starting point",
  ];
  function field(key: keyof typeof p, label: string, options?: string[]) {
    return (
      <label className="field">
        {label}
        {options ? (
          <select
            value={String(p[key])}
            onChange={(e) => setP((x) => ({ ...x, [key]: e.target.value }))}
          >
            <option value="">Choose an option</option>
            {options.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        ) : (
          <input
            value={String(p[key])}
            onChange={(e) =>
              setP((x) => ({
                ...x,
                [key]: key === "hours" ? Number(e.target.value) : e.target.value,
              }))
            }
            type={key === "hours" ? "number" : "text"}
            min={key === "hours" ? 1 : undefined}
            max={key === "hours" ? 40 : undefined}
            maxLength={200}
          />
        )}
      </label>
    );
  }
  async function save() {
    for (let i = 0; i < 5; i++) {
      const error = validateOnboardingStep(p, i);
      if (error) {
        setStep(i);
        toast.error(error);
        return;
      }
    }
    setBusy(true);
    const next = { ...j, profile: { ...p, onboarded: true } };
    const ok = await saveProfile(next);
    setBusy(false);
    if (ok) {
      toast.success(
        user
          ? "Your profile and journey are saved."
          : "Demo profile updated for this visit. Sign in to keep your journey.",
      );
      void navigate({ to: "/" });
    }
  }
  return (
    <Shell>
      <PageHeading
        title={settings ? "Profile & settings" : "Let’s get to know your starting point"}
        subtitle={
          user
            ? "Your journey is personal. Your data stays private."
            : "Demo mode · Sign in to save your journey across visits."
        }
        action={
          !user ? (
            <Button asChild>
              <Link to="/auth">Sign in to save</Link>
            </Button>
          ) : (
            <Button variant="outline" onClick={() => void supabase.auth.signOut()}>
              <LogOut />
              Sign out
            </Button>
          )
        }
      />
      <div className="panel max-w-3xl mx-auto">
        <div className="flex justify-between mb-4">
          <span className="pill">STEP {step + 1} OF 5</span>
          <span className="text-xs text-muted-foreground">
            {Math.round(((step + 1) / 5) * 100)}%
          </span>
        </div>
        <ProgressBar value={((step + 1) / 5) * 100} />
        <h2 className="text-xl font-bold mt-8 mb-7">{titles[step]}</h2>
        {step === 0 && (
          <div className="form-grid">
            {field("name", "Full name")}
            {field("education", "Current education level", [
              "Class 10",
              "Class 12",
              "Intermediate",
              "Undergraduate",
              "Graduate",
            ])}
            {field("stream", "Academic stream")}
            {["Undergraduate", "Graduate"].includes(p.education) && (
              <>
                {field("course", "Current degree")}
                {field("year", "Current year of study")}
              </>
            )}
          </div>
        )}
        {(step === 1 || step === 2) && (
          <div className="flex flex-wrap gap-3">
            {(step === 1
              ? [
                  "Technology",
                  "Artificial Intelligence",
                  "Business",
                  "Design",
                  "Healthcare",
                  "Finance",
                  "Science",
                  "Engineering",
                  "Research",
                  "Entrepreneurship",
                  "Government services",
                  "Creative arts",
                  "Other",
                ]
              : [
                  "Mathematics",
                  "Logical thinking",
                  "Communication",
                  "Creativity",
                  "Problem solving",
                  "Leadership",
                  "Programming",
                  "Analytical thinking",
                ]
            ).map((value) => {
              const key = step === 1 ? "interests" : "strengths";
              const selected = p[key].includes(value);
              return (
                <Button
                  aria-pressed={selected}
                  variant={selected ? "secondary" : "outline"}
                  key={value}
                  onClick={() =>
                    setP((x) => ({
                      ...x,
                      [key]: selected ? x[key].filter((v) => v !== value) : [...x[key], value],
                    }))
                  }
                >
                  {selected && <Check />}
                  {value}
                </Button>
              );
            })}
          </div>
        )}
        {step === 3 && (
          <div className="form-grid">
            {field("goal", "Dream career")}
            {field("domains", "Preferred career domains")}
            {field("environment", "Preferred work environment", [
              "Flexible",
              "Office",
              "Remote",
              "Research lab",
              "Creative studio",
            ])}
            {field("higherEducation", "Interested in higher education?", [
              "Yes",
              "No",
              "Still exploring",
            ])}
            {field("shortGoal", "Short-term goals")}
            {field("longGoal", "Long-term goals")}
          </div>
        )}
        {step === 4 && (
          <div className="form-grid">
            {field("skills", "Existing skills")}
            {field("experience", "Experience level", ["Beginner", "Some experience", "Advanced"])}
            {field("projects", "Projects completed")}
            {field("certifications", "Certifications (optional)")}
            {field("hours", "Weekly learning hours")}
          </div>
        )}
        {user && (
          <div className="flex justify-between items-center mt-6">
            <span className="text-xs text-muted-foreground" role="status">
              {saveStatus || "Your answers are saved as you go."}
            </span>
            <Button
              variant="link"
              size="sm"
              onClick={() =>
                void saveDraft(p, step).then((ok) =>
                  setSaveStatus(ok ? "Draft saved" : "Not saved · retry"),
                )
              }
            >
              Save draft
            </Button>
          </div>
        )}
        <div className="flex justify-between mt-10">
          <Button variant="outline" disabled={step === 0} onClick={() => setStep((x) => x - 1)}>
            <ArrowLeft />
            Previous
          </Button>
          {step < 4 ? (
            <Button disabled={busy} onClick={() => void nextStep()}>
              Continue <ArrowRight />
            </Button>
          ) : (
            <Button disabled={busy} onClick={() => void save()}>
              {busy ? "Saving…" : "Save my profile"}
              <Check />
            </Button>
          )}
        </div>
      </div>
    </Shell>
  );
}
export function ResetPassword() {
  const [password, setPassword] = useState("");
  const [recovery, setRecovery] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setRecovery(window.location.hash.includes("type=recovery"));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
    });
    return () => subscription.unsubscribe();
  }, []);
  return (
    <main className="auth-page">
      <div className="auth-box">
        <Brand />
        <form
          className="panel mt-8"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const { error } = await supabase.auth.updateUser({ password });
            setBusy(false);
            if (error) toast.error(error.message);
            else {
              toast.success("Password updated. You can now sign in.");
              window.location.href = "/auth";
            }
          }}
        >
          <h1 className="text-xl font-bold mb-5">Choose a new password</h1>
          {recovery ? (
            <>
              <input
                type="password"
                aria-label="New password"
                minLength={8}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Button className="mt-5 w-full" type="submit" disabled={busy}>
                Update password
              </Button>
            </>
          ) : (
            <p className="body-copy">
              Open the password recovery link from your email to reset your password.
            </p>
          )}
          <Button asChild variant="link" className="mt-4">
            <Link to="/auth">Back to sign in</Link>
          </Button>
        </form>
      </div>
    </main>
  );
}
