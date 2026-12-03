import { createFileRoute } from "@tanstack/react-router";
import { Onboarding } from "@/components/student-account";
export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile & Settings | CareerPilot AI" },
      {
        name: "description",
        content: "Manage your private CareerPilot AI student profile and preferences.",
      },
      { property: "og:title", content: "Profile & Settings | CareerPilot AI" },
      {
        property: "og:description",
        content: "Manage your private CareerPilot AI student profile and preferences.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Onboarding settings />,
});
