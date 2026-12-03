import { createFileRoute } from "@tanstack/react-router";
import { Roadmap } from "@/components/career-pages";
export const Route = createFileRoute("/roadmap")({
  head: () => ({
    meta: [
      { title: "My Career Roadmap | CareerPilot AI" },
      {
        name: "description",
        content: "Track a personalised learning roadmap and complete your career milestones.",
      },
      { property: "og:title", content: "My Career Roadmap | CareerPilot AI" },
      {
        property: "og:description",
        content: "Track a personalised learning roadmap and complete your career milestones.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Roadmap />,
});
