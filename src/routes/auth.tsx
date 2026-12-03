import { createFileRoute } from "@tanstack/react-router";
import { Auth } from "@/components/student-account";
export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign In | CareerPilot AI" },
      { name: "description", content: "Sign in or create a CareerPilot AI student account." },
      { property: "og:title", content: "Sign In | CareerPilot AI" },
      {
        property: "og:description",
        content: "Sign in or create a CareerPilot AI student account.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Auth />,
});
