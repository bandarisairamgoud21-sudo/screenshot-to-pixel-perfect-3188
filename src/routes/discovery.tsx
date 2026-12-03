import { createFileRoute } from "@tanstack/react-router";
import { Discovery } from "@/components/career-pages";
export const Route = createFileRoute("/discovery")({
  head: () => ({
    meta: [
      { title: "Career Discovery | CareerPilot AI" },
      {
        name: "description",
        content: "Explore career directions, compare paths and find your next academic chapter.",
      },
      { property: "og:title", content: "Career Discovery | CareerPilot AI" },
      {
        property: "og:description",
        content: "Explore career directions, compare paths and find your next academic chapter.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Discovery />,
});
