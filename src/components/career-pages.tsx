import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Sparkles,
  ArrowRight,
  Bookmark,
  Check,
  GitCompare,
  Code2,
  ExternalLink,
  Plus,
  Send,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Shell, PageHeading, ProgressBar } from "./career-shell";
import { useCareer } from "./career-provider";
import {
  completion,
  foundationRoadmap,
  nextMove,
  weeklyTasks,
  type Career,
} from "@/lib/career-data";
import { toast } from "sonner";
function GenerateButton({
  onClick,
  label = "Generate with AI",
}: {
  onClick: () => void;
  label?: string;
}) {
  const { busy } = useCareer();
  return (
    <Button disabled={busy} onClick={onClick}>
      <Sparkles />
      {busy ? "Personalising…" : label}
    </Button>
  );
}
export function Discovery() {
  const { journey: j, update, ai } = useCareer();
  const [compare, setCompare] = useState<string[]>([]);
  const [detail, setDetail] = useState<Career | null>(null);
  return (
    <Shell>
      <PageHeading
        title="Discover your direction"
        subtitle="There’s more than one path to a future you love."
        action={<GenerateButton label="Discover my career" onClick={() => void ai("careers")} />}
      />
      <div className="flex justify-between gap-4 mb-5">
        <p className="body-copy">
          {j.profile.interests.join(" · ")}
          <br />
          Compatibility scores are indicative estimates, not validated aptitude scores.
        </p>
        <Button
          variant="outline"
          disabled={compare.length < 2}
          onClick={() => {
            setDetail(null);
            toast.info(
              `Comparing ${compare.join(" and ")}. Their skills and educational pathways are shown below.`,
            );
          }}
        >
          <GitCompare />
          Compare ({compare.length})
        </Button>
      </div>
      <div className="card-grid">
        {j.careers
          .filter((c) => compare.length < 2 || compare.includes(c.name))
          .map((c) => (
            <div className="panel" key={c.name}>
              <div className="flex justify-between">
                <span className="stat-icon text-primary">
                  <Code2 size={20} />
                </span>
                <span className="pill">{c.score}% indicative match</span>
              </div>
              <h2 className="detail-title">{c.name}</h2>
              <div className="text-[10px] text-primary mb-3">{c.category}</div>
              <p className="body-copy">{c.reason}</p>
              <div className="flex flex-wrap gap-2 my-4">
                {c.skills.map((s) => (
                  <span className="tag" key={s}>
                    {s}
                  </span>
                ))}
              </div>
              <div className="flex justify-between gap-2">
                <Button variant="outline" size="sm" onClick={() => setDetail(c)}>
                  Explore career <ArrowRight />
                </Button>
                <Button
                  aria-label={`Compare ${c.name}`}
                  variant={compare.includes(c.name) ? "secondary" : "ghost"}
                  size="icon"
                  onClick={() =>
                    setCompare((x) =>
                      x.includes(c.name) ? x.filter((n) => n !== c.name) : [...x, c.name],
                    )
                  }
                >
                  <GitCompare />
                </Button>
              </div>
            </div>
          ))}
      </div>
      {compare.length > 0 && (
        <Button variant="link" className="mt-4" onClick={() => setCompare([])}>
          Clear comparison
        </Button>
      )}
      {detail && (
        <section className="panel mt-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">{detail.name}</h2>
            <Button variant="ghost" onClick={() => setDetail(null)}>
              Close
            </Button>
          </div>
          <h3 className="mt-5 mb-2 font-semibold">Educational pathways</h3>
          <p className="body-copy">{detail.education}</p>
          <h3 className="mt-5 mb-2 font-semibold">Future growth areas</h3>
          <p className="body-copy">{detail.growth}</p>
          <h3 className="mt-5 mb-2 font-semibold">Your first step</h3>
          <p className="body-copy">{detail.next}</p>
          <Button
            className="mt-5"
            onClick={() => {
              update((x) => ({
                ...x,
                profile: { ...x.profile, goal: detail.name },
                milestones: foundationRoadmap(detail.name),
              }));
              toast.success(`${detail.name} selected as your provisional goal.`);
            }}
          >
            Choose this path <ArrowRight />
          </Button>
          <Button asChild variant="link">
            <Link to="/roadmap">Open my roadmap</Link>
          </Button>
        </section>
      )}
      {j.profile.education === "Class 10" && (
        <section className="mt-8">
          <h2 className="text-lg font-semibold mb-4">Your next academic chapter</h2>
          <div className="card-grid">
            {[
              {
                name: "Science",
                text: "Explore mathematics, computing, engineering, healthcare and research. Expect a strong focus on quantitative subjects.",
              },
              {
                name: "Commerce",
                text: "Explore finance, business, economics and entrepreneurship. Computing careers may also be possible through additional learning.",
              },
              {
                name: "Humanities & Vocational",
                text: "Explore design, communication, public service and practical trades. Consider your interests, learning style and available courses.",
              },
            ].map((s) => (
              <div className="panel" key={s.name}>
                <h3 className="font-semibold mb-3">{s.name}</h3>
                <p className="body-copy">{s.text}</p>
              </div>
            ))}
          </div>
          <p className="body-copy mt-4">
            No stream guarantees a career. Discuss subject requirements and local options with a
            trusted teacher or counsellor.
          </p>
        </section>
      )}
    </Shell>
  );
}
export function Roadmap() {
  const { journey: j, update, ai } = useCareer();
  const phases = [...new Set(j.milestones.map((m) => m.phase))];
  return (
    <Shell>
      <PageHeading
        title="Your path, one milestone at a time"
        subtitle={`Working towards ${j.profile.goal || "your next career chapter"} · Alternative paths are always welcome.`}
        action={
          <GenerateButton label="Personalise my roadmap" onClick={() => void ai("roadmap")} />
        }
      />
      <div className="flex items-center gap-5 mb-8">
        <div className="flex-1">
          <ProgressBar value={completion(j.milestones)} />
        </div>
        <span>{completion(j.milestones)}% complete</span>
        <Button asChild variant="outline">
          <Link to="/discovery">Change goal</Link>
        </Button>
      </div>
      {phases.map((phase, i) => (
        <section className="timeline-phase" key={phase}>
          <span className="pill mb-3">PHASE {i + 1}</span>
          <h3>{phase}</h3>
          <div className="panel">
            {j.milestones.map((m, k) =>
              m.phase === phase ? (
                <label className={`task-row ${m.done ? "task-done" : ""}`} key={m.title}>
                  <input
                    type="checkbox"
                    className="task-check"
                    checked={m.done}
                    onChange={() =>
                      update((x) => ({
                        ...x,
                        milestones: x.milestones.map((v, n) =>
                          n === k ? { ...v, done: !v.done } : v,
                        ),
                      }))
                    }
                  />
                  <div className="flex-1">
                    <h4 className="task-title">{m.title}</h4>
                    <p>{m.description}</p>
                    <a
                      className="text-primary text-[10px] inline-block mt-2"
                      href="https://www.khanacademy.org/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Explore learning resources ↗
                    </a>
                  </div>
                  <span className="tag">{m.duration}</span>
                </label>
              ) : null,
            )}
          </div>
        </section>
      ))}
    </Shell>
  );
}
export function Skills() {
  const { journey: j, update, ai } = useCareer();
  return (
    <Shell>
      <PageHeading
        title="Build skills. Build confidence."
        subtitle="Your current starting point and the skills to grow next."
      />
      <div className="card-grid">
        {j.skills.map((s, i) => (
          <div className="panel" key={s.name}>
            <span className="pill">
              {s.level >= s.target ? "Target reached" : "Learning priority"}
            </span>
            <h2 className="detail-title">{s.name}</h2>
            <div className="skill-line">
              <span>Current: {s.level}%</span>
              <span>Target: {s.target}%</span>
            </div>
            <ProgressBar value={s.level} />
            <label className="block mt-6 text-xs text-muted-foreground">
              Update your self-assessed level
              <input
                aria-label={`${s.name} skill level`}
                type="range"
                className="mt-3"
                min="0"
                max="100"
                value={s.level}
                onChange={(e) =>
                  update((x) => ({
                    ...x,
                    skills: x.skills.map((v, k) =>
                      k === i ? { ...v, level: Number(e.target.value) } : v,
                    ),
                  }))
                }
              />
            </label>
            <a
              href={
                s.name === "Python"
                  ? "https://docs.python.org/3/tutorial/"
                  : "https://www.khanacademy.org/"
              }
              target="_blank"
              rel="noreferrer"
              className="text-primary text-xs mt-4 inline-flex gap-2 items-center"
            >
              Learning resources <ExternalLink size={13} />
            </a>
          </div>
        ))}
      </div>
      <section className="panel mt-7">
        <h2 className="font-semibold text-lg">Your learning plan</h2>
        <p className="body-copy mt-3">
          Start with {nextMove(j)}. Set aside {j.profile.hours} hours this week and balance learning
          with practice.
        </p>
        <Button asChild className="mt-5">
          <Link to="/progress">
            Open weekly learning plan <ArrowRight />
          </Link>
        </Button>
      </section>
    </Shell>
  );
}
export function Projects() {
  const { journey: j, update, ai } = useCareer();
  const [expanded, setExpanded] = useState<number | null>(null);
  return (
    <Shell>
      <PageHeading
        title="Turn what you learn into something real"
        subtitle="Projects that move you from knowing to doing."
        action={
          <GenerateButton label="Generate my project plan" onClick={() => void ai("projects")} />
        }
      />
      <div className="card-grid">
        {j.projects.map((p, i) => (
          <div className="panel" key={p.title}>
            <div className="flex justify-between">
              <span className="stat-icon text-sky">
                <Code2 />
              </span>
              <span className="pill">{p.difficulty}</span>
            </div>
            <h2 className="detail-title">{p.title}</h2>
            <p className="body-copy">{p.description}</p>
            <div className="flex gap-2 flex-wrap my-4">
              {p.skills.map((s) => (
                <span className="tag" key={s}>
                  {s}
                </span>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mb-4">Estimated duration · {p.duration}</p>
            <Button variant="outline" onClick={() => setExpanded(expanded === i ? null : i)}>
              {expanded === i ? "Hide plan" : "View project plan"} <ArrowRight />
            </Button>
            {expanded === i && (
              <ol className="body-copy list-decimal pl-5 mt-4">
                {p.steps.map((s) => (
                  <li className="mb-2" key={s}>
                    {s}
                  </li>
                ))}
              </ol>
            )}
            <label className="task-row mt-3">
              <input
                className="task-check"
                type="checkbox"
                checked={p.done}
                onChange={() =>
                  update((x) => ({
                    ...x,
                    projects: x.projects.map((v, k) => (k === i ? { ...v, done: !v.done } : v)),
                  }))
                }
              />
              <span className="text-xs">Project completed</span>
            </label>
          </div>
        ))}
      </div>
    </Shell>
  );
}
export function Opportunities() {
  const { journey: j, update } = useCareer();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [eligibility, setEligibility] = useState("All");
  const [savedOnly, setSavedOnly] = useState(false);
  const [add, setAdd] = useState(false);
  const [form, setForm] = useState({
    name: "",
    organization: "",
    category: "Hackathon",
    eligibility: "Students",
    location: "Online",
    deadline: "",
    url: "",
  });
  const filtered = j.opportunities.filter(
    (o) =>
      (!savedOnly || j.saved.includes(o.id)) &&
      (category === "All" || o.category === category) &&
      (eligibility === "All" || o.eligibility.toLowerCase().includes(eligibility.toLowerCase())) &&
      `${o.name} ${o.organization}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <Shell>
      <PageHeading
        title="Your next opportunity is out there"
        subtitle="Explore, save and track possibilities that interest you."
        action={
          <Button onClick={() => setAdd(!add)}>
            <Plus />
            Add opportunity
          </Button>
        }
      />
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          aria-label="Search opportunities"
          className="flex-1 min-w-48"
          placeholder="Search opportunities…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="Category"
          className="w-auto"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {[
            "All",
            "Hackathon",
            "Workshop",
            "Internship",
            "Scholarship",
            "Fellowship",
            "Competition",
            "Ideathon",
            "Live project",
            "Tech event",
          ].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Eligibility"
          className="w-auto"
          value={eligibility}
          onChange={(e) => setEligibility(e.target.value)}
        >
          {["All", "Students", "Undergraduate", "Class 12"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <Button
          variant={savedOnly ? "secondary" : "outline"}
          onClick={() => setSavedOnly(!savedOnly)}
        >
          <Bookmark />
          Saved
        </Button>
      </div>
      {add && (
        <form
          className="panel mb-6"
          onSubmit={(e) => {
            e.preventDefault();
            let url;
            try {
              url = new URL(form.url);
            } catch {
              toast.error("Enter a valid application link.");
              return;
            }
            if (url.protocol !== "https:") {
              toast.error("Use a secure https application link.");
              return;
            }
            update((x) => ({
              ...x,
              opportunities: [
                ...x.opportunities,
                { ...form, id: crypto.randomUUID(), demo: false },
              ],
            }));
            setAdd(false);
            toast.success("Opportunity added to your personal hub.");
          }}
        >
          <h2 className="font-semibold mb-4">Add your own verified opportunity</h2>
          <div className="form-grid">
            {Object.entries(form).map(([key, value]) => (
              <label className="field capitalize" key={key}>
                {key}
                <input
                  required
                  value={value}
                  type={key === "deadline" ? "date" : key === "url" ? "url" : "text"}
                  onChange={(e) => setForm((x) => ({ ...x, [key]: e.target.value }))}
                />
              </label>
            ))}
          </div>
          <Button className="mt-5" type="submit">
            Save opportunity
          </Button>
        </form>
      )}
      <p className="body-copy mb-5">
        Sample opportunities are clearly marked DEMO DATA and have no live application links or
        deadlines.
      </p>
      <div className="card-grid">
        {filtered.map((o) => (
          <div className="panel" key={o.id}>
            <div className="flex justify-between">
              <span className="pill">{o.demo ? "DEMO DATA" : o.category}</span>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Save ${o.name}`}
                onClick={() =>
                  update((x) => ({
                    ...x,
                    saved: x.saved.includes(o.id)
                      ? x.saved.filter((id) => id !== o.id)
                      : [...x.saved, o.id],
                  }))
                }
              >
                <Bookmark className={j.saved.includes(o.id) ? "fill-primary text-primary" : ""} />
              </Button>
            </div>
            <h2 className="detail-title">{o.name}</h2>
            <p className="body-copy">
              {o.organization}
              <br />
              {o.eligibility}
              <br />
              {o.location}
            </p>
            <p className="text-xs text-amber mt-4">{o.deadline}</p>
            {o.url && (
              <Button asChild className="mt-5" variant="outline">
                <a href={o.url} target="_blank" rel="noreferrer">
                  Apply externally <ExternalLink />
                </a>
              </Button>
            )}
            <Button
              variant="ghost"
              className="mt-3"
              onClick={() =>
                update((x) => ({
                  ...x,
                  applications: x.applications.includes(o.id)
                    ? x.applications.filter((id) => id !== o.id)
                    : [...x.applications, o.id],
                }))
              }
            >
              {j.applications.includes(o.id) ? <Check /> : <Plus />}
              {j.applications.includes(o.id) ? "Application tracked" : "Track application"}
            </Button>
          </div>
        ))}
      </div>
      {!filtered.length && (
        <p className="body-copy py-12 text-center">No opportunities match these filters.</p>
      )}
    </Shell>
  );
}
export function Mentor() {
  const { journey: j, update, ai, busy, user } = useCareer();
  const [input, setInput] = useState("");
  async function send(question: string) {
    if (!question.trim() || busy) return;
    setInput("");
    update((x) => ({ ...x, messages: [...x.messages, { role: "user", content: question }] }));
    const result = await ai("mentor", question);
    const response =
      result ??
      (!user
        ? `Demo guidance: Your goal is ${j.profile.goal}. Your next unfinished milestone is ${nextMove(j)}. Set aside 30 minutes today to practise it, then build something small. You've completed ${completion(j.milestones)}% of your roadmap. Your ${j.profile.hours}-hour weekly plan leaves room for practice and reflection.`
        : "I couldn’t generate an answer right now. Your message and progress are preserved. Please try again later.");
    update((x) => ({ ...x, messages: [...x.messages, { role: "assistant", content: response }] }));
  }
  return (
    <Shell>
      <PageHeading
        title="A mentor for your next chapter"
        subtitle={`Guidance grounded in your interests, ${j.profile.goal} goal and real progress.`}
      />
      <div className="panel">
        <div className="flex items-center gap-3">
          <span className="mentor-avatar">
            <Sparkles />
          </span>
          <div>
            <h2 className="font-semibold">CareerPilot AI</h2>
            <p className="text-xs text-muted-foreground">
              {user
                ? "Gemini · Your personal career companion"
                : "Demo mentor · Illustrative guidance"}
            </p>
          </div>
        </div>
        <div className="chat-feed">
          {!j.messages.length && (
            <div className="chat-message">
              Hey {j.profile.name}! Your journey is yours to shape. What’s on your mind today?
            </div>
          )}
          {j.messages.map((m, i) => (
            <div className={`chat-message ${m.role}`} key={i}>
              {m.content}
            </div>
          ))}
          {busy && <div className="chat-message text-primary">Thinking about your next step…</div>}
        </div>
        <div className="flex flex-wrap gap-2 mb-5">
          {[
            "What should I learn today?",
            "What should I build next?",
            "Analyse my skill gaps",
            "Find opportunities for me",
            "Generate my weekly plan",
          ].map((q) => (
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              key={q}
              onClick={() => void send(q)}
            >
              {q}
            </Button>
          ))}
        </div>
        <form
          className="flex gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
        >
          <input
            aria-label="Message your mentor"
            placeholder="Ask about your career, skills or next step…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={2000}
          />
          <Button
            type="submit"
            size="icon"
            disabled={busy || !input.trim()}
            aria-label="Send message"
          >
            <Send />
          </Button>
        </form>
      </div>
    </Shell>
  );
}
export function Progress() {
  const { journey: j, update, ai, user } = useCareer();
  return (
    <Shell>
      <PageHeading
        title="Every step counts"
        subtitle="Reflect on how far you’ve come, and make space for what’s next."
        action={
          <GenerateButton
            label="Generate weekly plan"
            onClick={() => {
              if (user) void ai("weekly");
              else {
                update((x) => ({ ...x, tasks: weeklyTasks(nextMove(x)) }));
                toast.info("New illustrative demo plan created.");
              }
            }}
          />
        }
      />
      <div className="card-grid mb-7">
        {[
          { name: "Roadmap milestones", value: completion(j.milestones) },
          { name: "Weekly action plan", value: completion(j.tasks) },
          { name: "Projects completed", value: completion(j.projects) },
        ].map((s) => (
          <div className="panel" key={s.name}>
            <h2 className="font-semibold">{s.name}</h2>
            <div className="stat-value">{s.value}%</div>
            <ProgressBar value={s.value} />
          </div>
        ))}
      </div>
      <section className="panel">
        <h2 className="text-lg font-semibold mb-4">Your weekly action plan</h2>
        {j.tasks.map((t, i) => (
          <label className={`task-row ${t.done ? "task-done" : ""}`} key={i}>
            <input
              className="task-check"
              type="checkbox"
              checked={t.done}
              onChange={() =>
                update((x) => ({
                  ...x,
                  tasks: x.tasks.map((v, k) => (k === i ? { ...v, done: !v.done } : v)),
                }))
              }
            />
            <div className="flex-1">
              <span className="task-title">{t.title}</span>
              <p>{t.duration}</p>
            </div>
            <span className="tag">{t.category}</span>
          </label>
        ))}
      </section>
    </Shell>
  );
}
