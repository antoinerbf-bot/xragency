import { createFileRoute } from "@tanstack/react-router";
import { SERVICES } from "@/lib/content";
import { AppleServiceView } from "./$serviceId";

export const Route = createFileRoute("/services/seo")({
  head: () => ({
    meta: [
      { title: "Référencement SEO — XR Agency" },
      { name: "description", content: "Visibilité durable sur Google — tarifs transparents XR Agency." },
    ],
  }),
  component: () => {
    const svc = SERVICES.find((s) => s.id === "seo")!;
    return <AppleServiceView service={svc} />;
  },
});
