import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Hero } from "@/components/site/Hero";
import { CommerceExperience } from "@/components/site/CommerceExperience";
import { HomeServices } from "@/components/site/HomeServices";
import { Work } from "@/components/site/Work";
import { QuoteConfiguratorCompact } from "@/components/site/QuoteConfiguratorCompact";
import { GoogleMapsShowcase } from "@/components/site/GoogleMapsShowcase";
import { HomeAuditBar } from "@/components/site/HomeAuditBar";
import { Faq } from "@/components/site/Faq";
import { Contact } from "@/components/site/Contact";
import { FunnelProvider } from "@/lib/funnel";
import { FunnelRail } from "@/components/site/FunnelRail";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "XR Agency — Studio Digital Haute Couture | Sites web, Branding, SEO, Google Maps & CRM" },
      {
        name: "description",
        content:
          "XR Agency : Studio digital international d'avant-garde. Création de sites web sur mesure, branding, visibilité Google Maps, Social Media et solutions IA.",
      },
      { property: "og:title", content: "XR Agency — L'Art du Digital Sur-Mesure" },
      {
        property: "og:description",
        content: "Stratégie, création cinématographique et technologie pour développer votre marque partout dans le monde.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "XR Agency" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://xragencyai.com/" }],
  }),
  component: Index,
});

function Index() {
  return (
    <FunnelProvider>
      <div className="relative min-h-screen overflow-x-clip bg-[#FAF8F5] text-[#1A1815]">
        <Nav />
        <FunnelRail />
        <main className="relative z-10">
          {/* 01 — Hero épuré, sobre & haute couture (8 destinations 4K WebP) */}
          <Hero />
          <CommerceExperience />

          {/* 02 — Nos 8 Pôles d'Excellence & Tarifs clairs (vraies photos WebP) */}
          <HomeServices />

          {/* 03 — Nos réalisations & preuves concrètes */}
          <Work />

          {/* 04 — "Votre projet, notre solution" : Configurateur de devis interactif */}
          <QuoteConfiguratorCompact />

          {/* 05 — Simulateur Google Maps Top 3 & ROI local */}
          <GoogleMapsShowcase />

          {/* 06 — Audit gratuit en 1 clic (/100) */}
          <HomeAuditBar />

          {/* 07 — FAQ transparente */}
          <Faq />

          {/* 08 — Contact & Ligne directe */}
          <Contact />
        </main>
      </div>
    </FunnelProvider>
  );
}
