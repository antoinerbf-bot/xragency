import { createFileRoute } from "@tanstack/react-router";
import { SERVICES } from "@/lib/content";
import { AppleServiceView } from "./$serviceId";

export const Route = createFileRoute("/services/webcare")({
  head: () => ({
    meta: [
      { title: "WebCare & Maintenance — XR Agency" },
      { name: "description", content: "Maintenance, sécurité et sauvegardes 24/7 pour votre site web." },
    ],
  }),
  component: () => {
    const svc = SERVICES.find((s) => s.id === "maintenance")!;
    return <AppleServiceView service={svc} />;
  },
});
