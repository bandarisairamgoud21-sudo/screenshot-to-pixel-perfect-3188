import { createFileRoute } from "@tanstack/react-router";
import { Projects } from "@/components/career-pages";
export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "Project Builder | CareerPilot AI" },
      {
        name: "description",
        content: "Turn learning into real-world projects with personalised implementation plans.",
      },
      { property: "og:title", content: "Project Builder | CareerPilot AI" },
      {
        property: "og:description",
        content: "Turn learning into real-world projects with personalised implementation plans.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Projects />,
});
