import { createFileRoute } from "@tanstack/react-router";
import { SERVICES } from "@/lib/content";
import { AppleServiceView } from "./$serviceId";

export const Route = createFileRoute("/services/robotique")({
  head: () => ({
    meta: [
      { title: "Robotique de service — XR Agency" },
      { name: "description", content: "Robots autonomes d'accueil et de service en salle." },
    ],
  }),
  component: () => {
    const svc = SERVICES.find((s) => s.id === "robotics")!;
    return <AppleServiceView service={svc} />;
  },
});
