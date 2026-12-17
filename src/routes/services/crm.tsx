import { createFileRoute } from "@tanstack/react-router";
import { SERVICES } from "@/lib/content";
import { AppleServiceView } from "./$serviceId";

export const Route = createFileRoute("/services/crm")({
  head: () => ({
    meta: [
      { title: "CRM Sur-Mesure & Logiciels Métier — XR Agency" },
      { name: "description", content: "Systèmes de gestion sur mesure 100 % cédés, zéro abonnement captif." },
    ],
  }),
  component: () => {
    const svc = SERVICES.find((s) => s.id === "crm")!;
    return <AppleServiceView service={svc} />;
  },
});
