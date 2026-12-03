import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Route,
  GraduationCap,
  FolderCode,
  Bookmark,
  Sparkles,
  Flame,
  CalendarDays,
  CheckCircle2,
  Target,
  Trophy,
  Code2,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCareer } from "./career-provider";
import { Shell, PageHeading, ProgressBar, RocketArt } from "./career-shell";
import { completion, nextMove } from "@/lib/career-data";
export function Dashboard() {
  const { journey: j, update, user } = useCareer();
  const completed = completion(j.milestones);
  const tasksDone = j.tasks.filter((t) => t.done).length;
  return (
    <Shell>
      <PageHeading
        title={
          j.profile.name ? `Welcome back, ${j.profile.name} 👋` : "Welcome to your next chapter 👋"
        }
        subtitle={`${j.profile.education ? j.profile.education + " · " : ""}Your future is taking shape. Let’s make today count.`}
        action={
          <div className="date-label flex items-center gap-2 text-xs text-muted-foreground pt-2">
            <CalendarDays size={15} />
            {new Intl.DateTimeFormat("en", {
              day: "numeric",
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            }).format(new Date())}
          </div>
        }
      />
      <div className="dashboard-grid">
        <div>
          <section className="hero-panel">
            <RocketArt />
            <div className="hero-copy">
              <span className="pill">
                <Sparkles size={12} /> YOUR NEXT BEST MOVE
              </span>
              <h2>
                Small steps today.
                <br />
                Big possibilities tomorrow.
              </h2>
              <p>
                {nextMove(j)} is your next milestone.
                <br />
                Keep building the foundation for your {j.profile.goal || "future career"} journey.
              </p>
              <Button asChild className="mt-5" size="sm">
                <Link to="/roadmap">
                  Continue my roadmap <ArrowRight />
                </Link>
              </Button>
            </div>
          </section>
          <div className="stats">
            {[
              {
                icon: Route,
                value: `${completed}%`,
                label: "Roadmap completed",
                note: "Your path, your pace",
                color: "text-primary",
              },
              {
                icon: GraduationCap,
                value: j.skills.filter((s) => s.level >= s.target).length,
                label: "Skills developed",
                note: `${j.skills.length} skills in progress`,
                color: "text-sky",
              },
              {
                icon: FolderCode,
                value: j.projects.filter((p) => p.done).length,
                label: "Projects completed",
                note: `${j.projects.length} project in progress`,
                color: "text-success",
              },
              {
                icon: Bookmark,
                value: j.saved.length,
                label: "Opportunities saved",
                note: "Possibilities to explore",
                color: "text-amber",
              },
            ].map((s) => (
              <div className="stat" key={s.label}>
                <div className="flex justify-between items-center">
                  <span className={`stat-icon ${s.color}`}>
                    <s.icon size={17} />
                  </span>
                  <ArrowUpRight size={12} className="text-muted-foreground" />
                </div>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
                <div className="text-[9px] text-muted-foreground mt-3">{s.note}</div>
              </div>
            ))}
          </div>
          <div className="section-heading">
            <h2 className="flex items-center gap-2">
              <CalendarDays size={17} className="text-primary" />
              Your weekly action plan
            </h2>
            <Button asChild variant="link" size="sm">
              <Link to="/progress">
                View full plan <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="panel">
            <div className="flex justify-between items-center mb-4">
              <div>
                <span className="text-xs font-semibold">A little progress, every day</span>
                <p className="text-[10px] text-muted-foreground mt-1">Your plan for this week</p>
              </div>
              <span className="pill">
                {tasksDone} / {j.tasks.length} complete
              </span>
            </div>
            <ProgressBar value={completion(j.tasks)} />
            {j.tasks.slice(0, 4).map((t, i) => (
              <label key={t.title} className={`task-row ${t.done ? "task-done" : ""}`}>
                <input
                  type="checkbox"
                  className="task-check"
                  checked={t.done}
                  onChange={() =>
                    update((x) => ({
                      ...x,
                      tasks: x.tasks.map((v, k) => (k === i ? { ...v, done: !v.done } : v)),
                    }))
                  }
                />
                <div className="flex-1">
                  <div className="task-title">{t.title}</div>
                  <p className="flex items-center gap-1">
                    <Clock size={10} />
                    {t.duration}
                  </p>
                </div>
                <span className="tag">{t.category}</span>
              </label>
            ))}
          </div>
          <div className="bottom-grid">
            <div>
              <div className="section-heading">
                <h2>Skills in the making</h2>
                <Button asChild variant="link" size="sm">
                  <Link to="/skills">
                    View all <ArrowUpRight />
                  </Link>
                </Button>
              </div>
              <div className="panel">
                {j.skills.slice(0, 3).map((s) => (
                  <div key={s.name}>
                    <div className="skill-line">
                      <span>{s.name}</span>
                      <span className="text-muted-foreground">{s.level}%</span>
                    </div>
                    <ProgressBar value={s.level} />
                  </div>
                ))}
                <p className="text-[10px] text-muted-foreground mt-5">
                  Every practice session brings you closer.
                </p>
              </div>
            </div>
            <div>
              <div className="section-heading">
                <h2>On your radar</h2>
                <Button asChild variant="link" size="sm">
                  <Link to="/opportunities">
                    Explore <ArrowUpRight />
                  </Link>
                </Button>
              </div>
              <div className="panel py-2">
                {j.opportunities.slice(0, 2).map((o, i) => (
                  <Link to="/opportunities" className="opportunity-mini text-foreground" key={o.id}>
                    <span className={`opportunity-logo ${i ? "text-sky" : "text-primary"}`}>
                      {i ? <Code2 size={18} /> : <Trophy size={18} />}
                    </span>
                    <div>
                      <div className="text-[11px] font-semibold">{o.name}</div>
                      <p className="text-[9px] text-muted-foreground mt-1">
                        {o.category} · {o.location}
                      </p>
                      <span className="text-[9px] text-amber">Demo opportunity</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
        <aside className="right-column">
          <div className="panel">
            <div className="section-heading">
              <h2>Career readiness</h2>
              <Target size={17} className="text-primary" />
            </div>
            <div className="readiness-ring">
              <svg viewBox="0 0 140 140">
                <circle cx="70" cy="70" r="59" />
                <circle
                  className="ring-value"
                  cx="70"
                  cy="70"
                  r="59"
                  strokeDasharray={`${completed * 3.707} 370.7`}
                />
              </svg>
              <div className="ring-text">
                <strong>
                  {completed}
                  <span className="text-lg">%</span>
                </strong>
                <span>OF YOUR ROADMAP</span>
              </div>
            </div>
            <div className="text-center">
              <span className="pill">
                <TrendingIcon /> Building momentum
              </span>
              <p className="text-[10px] text-muted-foreground mt-3 leading-5">
                A little more ready than yesterday.
                <br />
                Keep going — you’ve got this.
              </p>
            </div>
            <div className="border-t border-border mt-5 pt-5">
              <div className="flex justify-between text-[10px]">
                <span className="text-muted-foreground">Your career goal</span>
                <span className="text-primary">{user ? "Personalised" : "Demo goal"}</span>
              </div>
              <div className="flex items-center gap-3 mt-3">
                <span className="stat-icon text-primary">
                  <Code2 size={17} />
                </span>
                <div>
                  <div className="text-xs font-semibold">{j.profile.goal || "Explore careers"}</div>
                  <p className="text-[9px] text-muted-foreground mt-1">Technology & innovation</p>
                </div>
              </div>
              <Button asChild variant="outline" className="w-full mt-5" size="sm">
                <Link to="/discovery">
                  Explore my career path <ArrowUpRight />
                </Link>
              </Button>
            </div>
          </div>
          <div className="panel mentor-panel">
            <div className="flex items-center gap-3">
              <span className="mentor-avatar">
                <Sparkles size={20} />
              </span>
              <div>
                <h2 className="text-sm font-semibold">Your AI career mentor</h2>
                <span className="text-[9px] text-success">● Here for your next step</span>
              </div>
            </div>
            <p className="mentor-prompt">
              “Not sure what to do next? Let’s turn your interests into a plan that feels right for
              you.”
            </p>
            <Button asChild className="w-full" size="sm">
              <Link to="/mentor">
                <MessageIcon />
                Let’s talk <ArrowRight />
              </Link>
            </Button>
            <div className="flex gap-2 mt-3 justify-center text-[9px] text-muted-foreground">
              <Sparkles size={11} />
              {user ? "Powered by Gemini" : "Illustrative demo · Sign in for Gemini"}
            </div>
          </div>
          <div className="panel flex items-center gap-3">
            <div className="stat-icon text-amber">
              <Flame size={22} />
            </div>
            <div>
              <div className="text-xs font-semibold">Keep your momentum</div>
              <p className="text-[10px] text-muted-foreground mt-1">
                {tasksDone} tasks completed this week
              </p>
            </div>
          </div>
        </aside>
      </div>
      <div className="flex justify-between text-[9px] text-muted-foreground mt-8">
        <span>Your future. Your path. Your AI career companion.</span>
        <span>
          One step at a time. <span className="text-primary">✦</span>
        </span>
      </div>
    </Shell>
  );
}
function TrendingIcon() {
  return <CheckCircle2 size={11} />;
}
function MessageIcon() {
  return <Sparkles size={14} />;
}
