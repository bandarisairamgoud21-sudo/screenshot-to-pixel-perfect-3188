import { createFileRoute } from "@tanstack/react-router";
import { ResetPassword } from "@/components/student-account";
export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset Password | CareerPilot AI" },
      { name: "description", content: "Securely reset your CareerPilot AI account password." },
      { property: "og:title", content: "Reset Password | CareerPilot AI" },
      {
        property: "og:description",
        content: "Securely reset your CareerPilot AI account password.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <ResetPassword />,
});
