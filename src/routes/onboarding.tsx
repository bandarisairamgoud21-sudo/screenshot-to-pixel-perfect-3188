import { createFileRoute } from "@tanstack/react-router";
import { Onboarding } from "@/components/student-account";
export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Student Onboarding | CareerPilot AI" },
      {
        name: "description",
        content: "Create your personalised student profile and career starting point.",
      },
      { property: "og:title", content: "Student Onboarding | CareerPilot AI" },
      {
        property: "og:description",
        content: "Create your personalised student profile and career starting point.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Onboarding />,
});
