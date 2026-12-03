import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/dashboard";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Student Dashboard | CareerPilot AI" },
      {
        name: "description",
        content:
          "Your personalised career dashboard: milestones, weekly plans, skills and opportunities.",
      },
      { property: "og:title", content: "Student Dashboard | CareerPilot AI" },
      {
        property: "og:description",
        content:
          "Your personalised career dashboard: milestones, weekly plans, skills and opportunities.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Dashboard />,
});
