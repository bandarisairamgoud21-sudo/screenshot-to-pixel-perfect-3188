import { createFileRoute } from "@tanstack/react-router";
import { Opportunities } from "@/components/career-pages";
export const Route = createFileRoute("/opportunities")({
  head: () => ({
    meta: [
      { title: "Opportunities Hub | CareerPilot AI" },
      { name: "description", content: "Explore, save and track student opportunities." },
      { property: "og:title", content: "Opportunities Hub | CareerPilot AI" },
      { property: "og:description", content: "Explore, save and track student opportunities." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Opportunities />,
});
