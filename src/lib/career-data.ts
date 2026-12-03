import { z } from "zod";
export const profileSchema = z.object({
  name: z.string().trim().max(60),
  education: z.string(),
  stream: z.string(),
  course: z.string(),
  year: z.string(),
  interests: z.array(z.string()),
  strengths: z.array(z.string()),
  goal: z.string(),
  environment: z.string(),
  higherEducation: z.string(),
  shortGoal: z.string(),
  domains: z.string().max(200).default(""),
  longGoal: z.string().max(500).default(""),
  skills: z.string(),
  experience: z.string(),
  projects: z.string(),
  certifications: z.string(),
  hours: z.number().min(1).max(40),
  onboarded: z.boolean(),
});
export const milestoneSchema = z.object({
  title: z.string(),
  description: z.string(),
  phase: z.string(),
  duration: z.string(),
  skills: z.array(z.string()),
  done: z.boolean(),
});
export const careerSchema = z.object({
  name: z.string(),
  category: z.string(),
  score: z.number().min(0).max(100),
  reason: z.string(),
  skills: z.array(z.string()),
  education: z.string(),
  growth: z.string(),
  next: z.string(),
});
export const projectSchema = z.object({
  title: z.string(),
  difficulty: z.string(),
  duration: z.string(),
  description: z.string(),
  skills: z.array(z.string()),
  steps: z.array(z.string()),
  done: z.boolean(),
});
export const opportunitySchema = z.object({
  id: z.string(),
  name: z.string(),
  organization: z.string(),
  category: z.string(),
  eligibility: z.string(),
  location: z.string(),
  deadline: z.string(),
  url: z.string(),
  demo: z.boolean(),
});
export const taskSchema = z.object({
  title: z.string(),
  category: z.string(),
  duration: z.string(),
  done: z.boolean(),
});
export const journeySchema = z.object({
  profile: profileSchema,
  careers: z.array(careerSchema),
  milestones: z.array(milestoneSchema),
  projects: z.array(projectSchema),
  tasks: z.array(taskSchema),
  saved: z.array(z.string()),
  applications: z.array(z.string()),
  opportunities: z.array(opportunitySchema),
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string() })),
  skills: z.array(
    z.object({
      name: z.string(),
      level: z.number().min(0).max(100),
      target: z.number().min(0).max(100),
    }),
  ),
});
export type Journey = z.infer<typeof journeySchema>;
export type StudentProfile = z.infer<typeof profileSchema>;
export function emptyJourney(): Journey {
  return {
    profile: {
      name: "",
      education: "",
      stream: "",
      course: "",
      year: "",
      interests: [],
      strengths: [],
      goal: "",
      environment: "",
      higherEducation: "",
      shortGoal: "",
      domains: "",
      longGoal: "",
      skills: "",
      experience: "",
      projects: "",
      certifications: "",
      hours: 5,
      onboarded: false,
    },
    careers: [],
    milestones: [],
    projects: [],
    tasks: [],
    saved: [],
    applications: [],
    opportunities: [],
    messages: [],
    skills: [],
  };
}
export function validateOnboardingStep(profile: StudentProfile, step: number): string | null {
  if (step === 0) {
    if (!profile.name.trim()) return "Enter your full name.";
    if (
      !["Class 10", "Intermediate", "Class 12", "Undergraduate", "Graduate"].includes(
        profile.education,
      )
    )
      return "Choose your education level.";
    if (!profile.stream.trim()) return "Enter your academic stream, or Still exploring.";
    if (
      ["Undergraduate", "Graduate"].includes(profile.education) &&
      (!profile.course.trim() || !profile.year.trim())
    )
      return "Add your current degree and year.";
  }
  if (step === 1 && !profile.interests.length) return "Choose at least one interest.";
  if (step === 2 && !profile.strengths.length) return "Choose at least one personal strength.";
  if (
    step === 3 &&
    (!profile.goal.trim() ||
      !profile.domains.trim() ||
      !profile.higherEducation ||
      !profile.shortGoal.trim() ||
      !profile.longGoal.trim())
  )
    return "Complete your career preferences; Still exploring is welcome.";
  if (step === 4 && (!profile.skills.trim() || !profile.experience || !profile.projects.trim()))
    return "Add your skills, experience and completed projects. None or 0 is welcome.";
  if (step === 4 && (!Number.isInteger(profile.hours) || profile.hours < 1 || profile.hours > 40))
    return "Choose 1–40 whole learning hours per week.";
  return null;
}
export type Career = z.infer<typeof careerSchema>;
export const careers: Career[] = [
  {
    name: "AI Engineer",
    category: "Technology & AI",
    score: 94,
    reason:
      "Your curiosity for technology, logical thinking and mathematics is a promising starting point for exploring AI.",
    skills: ["Python", "Mathematics", "Machine Learning"],
    education:
      "Explore Science with mathematics after Class 10; later consider computer science or related study. Alternative learning routes are possible.",
    growth: "Applied AI, responsible machine learning and intelligent products.",
    next: "Start with Python fundamentals and explore what AI engineers do.",
  },
  {
    name: "Software Engineer",
    category: "Technology",
    score: 91,
    reason: "Problem solving and creativity fit the process of designing useful software.",
    skills: ["Programming", "Data Structures", "Git"],
    education:
      "Consider computer science, engineering or a related degree; portfolio-based and vocational pathways also exist.",
    growth: "Software products, cloud platforms and developer tools.",
    next: "Build a small interactive website.",
  },
  {
    name: "Data Analyst",
    category: "Data & Analytics",
    score: 87,
    reason: "Mathematics and analytical thinking help you find useful patterns in data.",
    skills: ["Statistics", "Python", "SQL"],
    education: "Mathematics, statistics, economics or computing pathways.",
    growth: "Business analytics and data-informed decisions.",
    next: "Analyse a small public dataset.",
  },
  {
    name: "Product Designer",
    category: "Design & Technology",
    score: 82,
    reason: "Creativity and problem solving can translate into thoughtful digital experiences.",
    skills: ["Figma", "Research", "Communication"],
    education: "Design education or a strong research-led portfolio.",
    growth: "Accessible interfaces and human-centred products.",
    next: "Redesign a familiar app screen.",
  },
  {
    name: "Cybersecurity Analyst",
    category: "Technology & Security",
    score: 80,
    reason: "Logical reasoning can help you understand how to protect digital systems.",
    skills: ["Networking", "Linux", "Security"],
    education: "Computing, networking or vocational security training.",
    growth: "Cloud security and privacy engineering.",
    next: "Learn basic networking in a safe practice environment.",
  },
];
export function foundationRoadmap(goal: string) {
  return [
    "Mathematics essentials",
    "Python fundamentals",
    "Data structures & algorithms",
    "Statistics and data analysis",
    "Machine learning foundations",
    "Build your first AI project",
    "Publish a project portfolio",
    "Career exploration & internship preparation",
  ].map((title, i) => ({
    title,
    description: `Build a solid foundation for ${goal}. Practise, reflect, and document what you learn.`,
    phase:
      [
        "Foundation",
        "Foundation",
        "Skill Development",
        "Skill Development",
        "Practical Experience",
        "Practical Experience",
        "Portfolio Development",
        "Career Preparation",
      ][i] ?? "Foundation",
    duration: i < 2 ? "2 weeks" : "3 weeks",
    skills: i < 2 ? ["Mathematics", "Python"] : ["Problem solving"],
    done: false,
  }));
}
export function completion(items: { done: boolean }[]) {
  return items.length ? Math.round((items.filter((x) => x.done).length / items.length) * 100) : 0;
}
export function nextMove(j: Journey) {
  return j.milestones.find((x) => !x.done)?.title ?? "Explore a new career direction";
}
export function weeklyTasks(next: string) {
  return [
    {
      title: `Practise ${next.toLowerCase()}`,
      category: "Learning",
      duration: "30 min",
      done: false,
    },
    {
      title: "Complete a programming lesson",
      category: "Learning",
      duration: "45 min",
      done: false,
    },
    {
      title: "Review mathematics essentials",
      category: "Learning",
      duration: "30 min",
      done: false,
    },
    {
      title: "Build a simple Python calculator",
      category: "Project",
      duration: "1 hour",
      done: false,
    },
    {
      title: "Explore a day in the life of an AI engineer",
      category: "Explore",
      duration: "20 min",
      done: false,
    },
    {
      title: "Explore a beginner-friendly opportunity",
      category: "Opportunity",
      duration: "15 min",
      done: false,
    },
    {
      title: "Reflect on this week’s progress",
      category: "Reflection",
      duration: "10 min",
      done: false,
    },
  ];
}
export function demoJourney(): Journey {
  const milestones = foundationRoadmap("AI Engineer");
  for (let i = 0; i < 3; i++) {
    const m = milestones[i];
    if (m) m.done = true;
  }
  return {
    profile: {
      name: "Arjun",
      education: "Class 10",
      stream: "Exploring Science",
      course: "",
      year: "",
      interests: ["Technology", "Mathematics", "Problem solving"],
      strengths: ["Logical reasoning", "Creativity", "Problem solving"],
      goal: "AI Engineer",
      environment: "Flexible",
      higherEducation: "Yes",
      shortGoal: "Build my first project",
      domains: "Technology and AI",
      longGoal: "Explore a career in technology",
      skills: "Python basics",
      experience: "Beginner",
      projects: "1",
      certifications: "",
      hours: 7,
      onboarded: true,
    },
    careers: [...careers],
    milestones,
    projects: [
      {
        title: "Personal portfolio website",
        difficulty: "Beginner",
        duration: "1 week",
        description: "A home for your work, interests and growing skills.",
        skills: ["HTML", "CSS", "Creativity"],
        steps: [
          "Plan your sections",
          "Build an accessible layout",
          "Add your projects",
          "Publish and collect feedback",
        ],
        done: false,
      },
    ],
    tasks: weeklyTasks("Python fundamentals"),
    saved: ["demo-1", "demo-2"],
    applications: [],
    opportunities: [
      {
        id: "demo-1",
        name: "Student Innovation Challenge",
        organization: "Illustrative student event",
        category: "Hackathon",
        eligibility: "Students • Beginner-friendly",
        location: "Online",
        deadline: "Sample • no live deadline",
        url: "",
        demo: true,
      },
      {
        id: "demo-2",
        name: "AI & Python Bootcamp",
        organization: "Illustrative learning programme",
        category: "Workshop",
        eligibility: "All students",
        location: "Online",
        deadline: "Sample • no live deadline",
        url: "",
        demo: true,
      },
      {
        id: "demo-3",
        name: "Future Makers Scholarship",
        organization: "Illustrative education programme",
        category: "Scholarship",
        eligibility: "Class 12 and undergraduate",
        location: "India",
        deadline: "Sample • no live deadline",
        url: "",
        demo: true,
      },
    ],
    messages: [],
    skills: [
      { name: "Python", level: 45, target: 80 },
      { name: "Mathematics", level: 65, target: 85 },
      { name: "Problem solving", level: 55, target: 80 },
      { name: "Machine Learning", level: 15, target: 70 },
    ],
  };
}
