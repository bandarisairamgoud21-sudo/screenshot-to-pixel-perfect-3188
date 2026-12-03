import { createFileRoute } from "@tanstack/react-router";
import { Skills } from "@/components/career-pages";
export const Route = createFileRoute("/skills")({
  head: () => ({
    meta: [
      { title: "Skill Development | CareerPilot AI" },
      { name: "description", content: "Identify and grow the skills for your chosen career." },
      { property: "og:title", content: "Skill Development | CareerPilot AI" },
      {
        property: "og:description",
        content: "Identify and grow the skills for your chosen career.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Skills />,
});
