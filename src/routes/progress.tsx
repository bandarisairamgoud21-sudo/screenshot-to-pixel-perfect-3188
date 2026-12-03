import { createFileRoute } from "@tanstack/react-router";
import { Progress } from "@/components/career-pages";
export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Progress Tracker | CareerPilot AI" },
      {
        name: "description",
        content: "Track your weekly career action plan and learning progress.",
      },
      { property: "og:title", content: "Progress Tracker | CareerPilot AI" },
      {
        property: "og:description",
        content: "Track your weekly career action plan and learning progress.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Progress />,
});
