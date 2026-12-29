import { createFileRoute, Link } from "@tanstack/react-router";
import { CommercialPreview2027 } from "@/components/site/CommercialPreview2027";
import { ArrowRight } from "lucide-react";
import { SERVICES, PERIOD_LABEL } from "@/lib/content";
import { XR_PHOTOS } from "@/lib/photography";
import { useLang, type Lang } from "@/lib/i18n";
import { Nav } from "@/components/site/Nav";
import { Contact } from "@/components/site/Contact";
import { ORDERED_SERVICES } from "@/components/site/HomeServices";

const COPY: Record<Lang, { eyebrow: string; title: string; sub: string; from: string; cta: string }> = {
  fr: {
    eyebrow: "Catalogue officiel",
    title: "Tous nos services, tarifs transparents.",
    sub: "Chaque expertise répond à un objectif précis. Choisissez un service pour voir les formules détaillées.",
    from: "À partir de",
    cta: "Voir les formules",
  },
  en: {
    eyebrow: "Official Catalog",
    title: "All services, transparent pricing.",
    sub: "Every service solves a clear business goal. Select any expertise to view detailed plans.",
    from: "From",
    cta: "View plans",
  },
  vi: {
    eyebrow: "Danh mục dịch vụ",
    title: "Tất cả dịch vụ, bảng giá minh bạch.",
    sub: "Mỗi dịch vụ giải quyết một mục tiêu rõ ràng. Chọn dịch vụ để xem chi tiết các gói.",
    from: "Từ",
    cta: "Xem các gói",
  },
  ar: {
    eyebrow: "دليل الخدمات",
    title: "جميع خدماتنا بأسعار شفافة.",
    sub: "كل خدمة مصممة لهدف واضح. اختر أي خدمة لعرض الباقات والتفاصيل.",
    from: "ابتداءً من",
    cta: "عرض الباقات",
  },
  ru: {
    eyebrow: "Каталог услуг",
    title: "Все услуги и прозрачные тарифы.",
    sub: "Каждое направление решает конкретную задачу бизнеса. Выберите услугу, чтобы увидеть пакеты.",
    from: "От",
    cta: "Смотреть тарифы",
  },
};

export const Route = createFileRoute("/services/")({
  head: () => ({
    meta: [
      { title: "Nos services — XR Agency" },
      {
        name: "description",
        content:
          "Sites web, Branding, SEO, Google Maps, Gestion Réseaux Sociaux, WebCare, CRM et Robotique — tarifs transparents XR Agency.",
      },
    ],
  }),
  component: ServicesCatalogPage,
});

function ServicesCatalogPage() {
  const { lang, t, price } = useLang();
  const c = COPY[lang] ?? COPY.fr;

  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} className="min-h-screen bg-[#f8f6f0] text-[#101114]">
      <Nav />
      <main className="pt-28 pb-20 sm:pt-36">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#b6925c]" />
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8f6e3c]">
                {c.eyebrow}
              </p>
            </div>
            <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.02em] text-[#101114] sm:text-6xl">
              {c.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#55555d] sm:text-lg">{c.sub}</p>
          </div>

          {import.meta.env.MODE === "development" && lang === "fr" && <CommercialPreview2027 />}

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ORDERED_SERVICES.map((item) => {
              const svc = SERVICES.find((s) => s.id === item.id);
              if (!svc) return null;
              const photo = (XR_PHOTOS as Record<string, string>)[item.id] ?? "/photos/websites.jpg";
              return (
                <Link
                  key={item.id}
                  to={item.href as any}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-black/[0.08] bg-white shadow-[0_8px_28px_-16px_rgba(16,17,20,0.12)] transition duration-300 hover:-translate-y-1.5 hover:border-[#c5a880]/60 hover:shadow-[0_22px_48px_-20px_rgba(16,17,20,0.2)]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[#eeebe3]">
                    <img
                      src={photo}
                      alt={t(svc.title)}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between text-xs font-medium text-[#707078]">
                        <span className="font-mono text-[#8f6e3c]">{item.num}</span>
                        <span className="font-semibold text-[#101114]">
                          {c.from} {price(svc.fromEur)}{" "}
                          {svc.fromPeriod === "once" ? "" : t(PERIOD_LABEL[svc.fromPeriod])}
                        </span>
                      </div>
                      <h2 className="mt-2.5 font-display text-xl font-semibold tracking-[-0.015em] text-[#101114]">
                        {t(svc.title)}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-[#55555d]">
                        {t(svc.short)}
                      </p>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#101114] group-hover:text-[#8f6e3c]">
                      <span>{c.cta}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 rtl:rotate-180" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </main>
      <Contact />
    </div>
  );
}
