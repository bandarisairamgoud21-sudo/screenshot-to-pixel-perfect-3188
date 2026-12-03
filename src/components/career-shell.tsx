import { Link, useLocation } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  Compass,
  Route,
  GraduationCap,
  FolderCode,
  Briefcase,
  MessageSquare,
  Sparkles,
  TrendingUp,
  Settings,
  ArrowUpRight,
  Search,
  Bell,
  Menu,
  X,
  ChevronDown,
  Rocket,
  LifeBuoy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCareer } from "./career-provider";
import { toast } from "sonner";
export const nav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/discovery", label: "Career Discovery", icon: Compass },
  { to: "/roadmap", label: "My Roadmap", icon: Route },
  { to: "/skills", label: "Skill Development", icon: GraduationCap },
  { to: "/projects", label: "Project Builder", icon: FolderCode },
  { to: "/opportunities", label: "Opportunities", icon: Briefcase },
  { to: "/mentor", label: "AI Career Mentor", icon: Sparkles },
  { to: "/progress", label: "Progress Tracker", icon: TrendingUp },
] as const;
export function Brand() {
  return (
    <div className="brand">
      <span className="brand-icon">
        <Rocket size={21} />
      </span>
      <span>
        CareerPilot<span className="text-primary"> AI</span>
      </span>
    </div>
  );
}
export function Shell({ children }: { children: ReactNode }) {
  const { journey, user } = useCareer();
  const path = useLocation().pathname;
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="flex items-center justify-between">
          <Link to="/">
            <Brand />
          </Link>
          <Button
            className="mobile-menu"
            variant="ghost"
            size="icon"
            onClick={() => setOpen(false)}
            aria-label="Close navigation"
          >
            <X />
          </Button>
        </div>
        <div className="nav-label">YOUR CAREER WORKSPACE</div>
        <nav>
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              onClick={() => setOpen(false)}
              className={`nav-item ${path === n.to ? "active" : ""}`}
            >
              <n.icon />
              {n.label}
              {n.to === "/mentor" && <span className="new-badge">AI</span>}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="upgrade">
            <div className="flex gap-2 items-center text-sm font-semibold">
              <Sparkles size={16} className="text-primary" />
              Your future, a little clearer.
            </div>
            <p>
              One small step today.
              <br />A world of possibilities tomorrow.
            </p>
            <Button asChild className="w-full" size="sm">
              <Link to="/mentor">
                Meet your AI mentor <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <Link className={`nav-item ${path === "/profile" ? "active" : ""}`} to="/profile">
            <Settings />
            Profile & Settings
          </Link>
          <Button
            variant="ghost"
            className="nav-item w-full justify-start"
            onClick={() =>
              toast.info(
                "For career guidance, open AI Career Mentor. For your account, open Profile & Settings.",
              )
            }
          >
            <LifeBuoy />
            Help & Support
          </Button>
          <div className="px-4 pt-4 text-[10px] text-muted-foreground">
            Made for your next chapter <span className="text-primary">✦</span>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <Button
            className="mobile-menu"
            variant="ghost"
            size="icon"
            onClick={() => setOpen(true)}
            aria-label="Open navigation"
          >
            <Menu />
          </Button>
          <form
            className="search-wrap"
            onSubmit={(e) => {
              e.preventDefault();
              const target = nav.find((n) => n.label.toLowerCase().includes(search.toLowerCase()));
              if (target) window.location.href = target.to;
              else toast.info("Try careers, roadmap, skills, projects or opportunities.");
            }}
          >
            <Search size={17} />
            <input
              aria-label="Search your workspace"
              placeholder="Search your career workspace..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <span className="shortcut">⌘ K</span>
          </form>
          <div className="flex items-center gap-5">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              onClick={() =>
                toast.info(
                  `${journey.tasks.filter((t) => !t.done).length} weekly tasks are waiting for you. Your next step: ${journey.milestones.find((m) => !m.done)?.title ?? "Explore a career"}.`,
                )
              }
            >
              <Bell size={18} />
            </Button>
            <span className="h-7 border-l border-border" />
            <Link to="/profile" className="flex items-center gap-10 text-foreground">
              <div className="flex items-center gap-3">
                <span className="avatar">{journey.profile.name.slice(0, 1)}</span>
                <div className="profile-label">
                  <div className="text-xs font-semibold">{journey.profile.name}</div>
                  <div className="text-[10px] text-muted-foreground mt-1">
                    {user ? "Student account" : "Demo student"}
                  </div>
                </div>
              </div>
              <ChevronDown size={13} />
            </Link>
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
export function PageHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        <p className="subtitle">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}
export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="progress-track">
      <div className="progress-fill" style={{ width: `${value}%` }} />
    </div>
  );
}
export function RocketArt() {
  return (
    <div className="rocket-art" aria-hidden="true">
      <svg viewBox="0 0 200 180">
        <ellipse
          cx="104"
          cy="101"
          rx="88"
          ry="55"
          fill="none"
          stroke="var(--primary)"
          opacity=".2"
          transform="rotate(-25 104 101)"
        />
        <ellipse
          cx="104"
          cy="101"
          rx="72"
          ry="72"
          fill="none"
          stroke="var(--primary)"
          opacity=".12"
        />
        <g transform="rotate(35 105 85)">
          <path d="M89 117 L80 146 L102 133 L126 145 L116 117" fill="var(--primary)" opacity=".4" />
          <path
            d="M87 122 Q65 113 76 87 L89 74 M116 122 Q138 113 127 87 L115 74"
            fill="var(--primary)"
          />
          <path
            d="M87 116 L87 71 Q90 37 103 24 Q119 40 120 71 L119 116 Z"
            fill="var(--foreground)"
          />
          <path d="M90 59 Q93 39 103 25 Q115 41 118 59" fill="var(--primary)" />
          <circle
            cx="103"
            cy="77"
            r="12"
            fill="var(--sky)"
            stroke="var(--primary)"
            strokeWidth="5"
          />
          <path d="M97 121 L103 155 L110 121" fill="var(--amber)" />
          <path d="M101 122 L103 141 L106 122" fill="var(--foreground)" />
        </g>
        <path
          d="M35 46h8m-4-4v8M155 132h10m-5-5v10M164 30h6m-3-3v6"
          stroke="var(--foreground)"
          opacity=".5"
        />
        <circle cx="38" cy="130" r="3" fill="var(--primary)" />
        <circle cx="142" cy="45" r="2" fill="var(--sky)" />
      </svg>
    </div>
  );
}
