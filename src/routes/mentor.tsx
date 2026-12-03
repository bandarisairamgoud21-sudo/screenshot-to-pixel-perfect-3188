import { createFileRoute } from "@tanstack/react-router";
import { Mentor } from "@/components/career-pages";
export const Route = createFileRoute("/mentor")({
  head: () => ({
    meta: [
      { title: "AI Career Mentor | CareerPilot AI" },
      {
        name: "description",
        content: "Get contextual career guidance based on your student profile and progress.",
      },
      { property: "og:title", content: "AI Career Mentor | CareerPilot AI" },
      {
        property: "og:description",
        content: "Get contextual career guidance based on your student profile and progress.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Mentor />,
});
