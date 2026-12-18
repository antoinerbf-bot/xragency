import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useLang, type Lang } from "@/lib/i18n";
import { SERVICES, PERIOD_LABEL, CONTACT } from "@/lib/content";
import { cn } from "@/lib/utils";
import { useOptionalFunnel } from "@/lib/funnel";

const SERVICE_IMAGES: Record<string, string> = {
  websites: "/photos/websites.webp?v=4",
  branding: "/photos/branding.webp?v=4",
  seo: "/photos/seo.webp?v=4",
  maps: "/photos/maps.webp?v=4",
  social: "/photos/social.webp?v=4",
  maintenance: "/photos/webcare.webp?v=4",
  crm: "/photos/crm.webp?v=4",
  robotics: "/photos/robotics.webp?v=4",
};

export const ORDERED_SERVICES = [
  {
    id: "websites",
    funnelId: "website",
    num: "01",
    priceTag: "Dès 499 € (Paiement unique)",
    tag: {
      fr: "01 · UNIVERS WEB · HAUTE COUTURE",
      en: "01 · WEB UNIVERSE · HAUTE COUTURE",
      vi: "01 · VŨ TRỤ WEB · ĐỈNH CAO",
      ar: "01 · عالم الويب · راقٍ ومميز",
      ru: "01 · WEB-ВСЕЛЕННАЯ · ПРЕМИУМ",
    },
    href: "/services/websites",
  },
  {
    id: "branding",
    funnelId: "branding",
    num: "02",
    priceTag: "Dès 199 € (Logo & Charte)",
    tag: {
      fr: "02 · BRANDING & IDENTITÉ DE PRESTIGE",
      en: "02 · BRANDING & PRESTIGE IDENTITY",
      vi: "02 · THƯƠNG HIỆU & DẤU ẤN VÀNG",
      ar: "02 · الهوية البصرية والعلامة الراقية",
      ru: "02 · БРЕНДИНГ И ПРЕМИАЛЬНЫЙ СТИЛЬ",
    },
    href: "/services/branding",
  },
  {
    id: "seo",
    funnelId: "seo",
    num: "03",
    priceTag: "Dès 299 € / mois",
    tag: {
      fr: "03 · SEO GOOGLE & AUTORITÉ ORGANIQUE",
      en: "03 · GOOGLE SEO & ORGANIC AUTHORITY",
      vi: "03 · SEO GOOGLE & UY TÍN TỰ NHIÊN",
      ar: "03 · سيو جوجل والظهور العضوي",
      ru: "03 · SEO GOOGLE И АВТОРИТЕТ В ПОИСКЕ",
    },
    href: "/services/seo",
  },
  {
    id: "maps",
    funnelId: "maps",
    num: "04",
    priceTag: "999 € (Conquête 1 an garanti) + dès 99 €/m",
    tag: {
      fr: "04 · GOOGLE MAPS · VISIBILITÉ PACK LOCAL TOP 3",
      en: "04 · GOOGLE MAPS · LOCAL 3-PACK VISIBILITY",
      vi: "04 · GOOGLE MAPS · TOP 3 ĐỊA PHƯƠNG",
      ar: "04 · خرائط GOOGLE · حزمة TOP 3 محلياً",
      ru: "04 · GOOGLE MAPS · ТОП-3 НА ЛОКАЛЬНЫХ КАРТАХ",
    },
    href: "/services/maps",
  },
  {
    id: "social",
    funnelId: "social",
    num: "05",
    priceTag: "Dès 399 € / mois",
    tag: {
      fr: "05 · SOCIAL MEDIA & GESTION DES RÉSEAUX",
      en: "05 · SOCIAL MEDIA & COMMUNITY MANAGEMENT",
      vi: "05 · MẠNG XÃ HỘI & QUẢN LÝ CỘNG ĐỒNG",
      ar: "05 · إدارة التواصل الاجتماعي والمحتوى",
      ru: "05 · СОЦСЕТИ И УПРАВЛЕНИЕ КОНТЕНТОМ",
    },
    href: "/services/social",
  },
  {
    id: "maintenance",
    funnelId: "maintenance",
    num: "06",
    priceTag: "Dès 29 € / mois (ou 79 € / an)",
    tag: {
      fr: "06 · WEBCARE & CYBER SÉCURITÉ 24/7",
      en: "06 · WEBCARE & 24/7 CLOUD SECURITY",
      vi: "06 · BẢO TRÌ & BẢO MẬT 24/7",
      ar: "06 · صيانة المواقع والأمان السحابي 24/7",
      ru: "06 · ПОДДЕРЖКА WEBCARE И БЕЗОПАСНОСТЬ 24/7",
    },
    href: "/services/webcare",
  },
  {
    id: "crm",
    funnelId: "crm",
    num: "07",
    priceTag: "Sur-mesure · Déploiement clé en main",
    tag: {
      fr: "07 · CRM SUR-MESURE & LOGICIELS MÉTIER",
      en: "07 · BESPOKE CRM & OPERATIONS SOFTWARE",
      vi: "07 · CRM MAY ĐO & PHẦN MỀM QUẢN TRỊ",
      ar: "07 · أنظمة CRM المخصصة وبرمجيات الأعمال",
      ru: "07 · ЗАКАЗНЫЕ CRM И УПРАВЛЕНЧЕСКИЙ СОФТ",
    },
    href: "/services/crm",
  },
  {
    id: "robotics",
    funnelId: "robotics",
    num: "08",
    priceTag: "Sur devis & audit d'intégration",
    tag: {
      fr: "08 · ROBOTIQUE AUTONOME & IA PHYSIQUE KORBEN",
      en: "08 · AUTONOMOUS ROBOTICS & KORBEN PHYSICAL AI",
      vi: "08 · ROBOT TỰ HÀNH & AI VẬT LÝ KORBEN",
      ar: "08 · الروبوتات الذاتية والذكاء الاصطناعي KORBEN",
      ru: "08 · АВТОНОМНАЯ РОБОТОТЕХНИКА KORBEN",
    },
    href: "/services/robotique",
  },
] as const;

function ServiceLink({
  id,
  children,
  className,
}: {
  id: string;
  children: React.ReactNode;
  className?: string;
}) {
  if (id === "crm") {
    return (
      <Link to="/services/crm" className={className}>
        {children}
      </Link>
    );
  }
  if (id === "robotics") {
    return (
      <Link to="/services/robotique" className={className}>
        {children}
      </Link>
    );
  }
  if (id === "maintenance") {
    return (
      <Link to="/services/webcare" className={className}>
        {children}
      </Link>
    );
  }
  if (id === "seo") {
    return (
      <Link to="/services/seo" className={className}>
        {children}
      </Link>
    );
  }
  return (
    <Link to="/services/$serviceId" params={{ serviceId: id }} className={className}>
      {children}
    </Link>
  );
}

const HOME_SERVICES_COPY: Record<
  Lang,
  {
    eyebrow: string;
    heading: string;
    sub: string;
    from: string;
    customQuote: string;
    discover: string;
    call15: string;
    selected: string;
    addProject: string;
  }
> = {
  fr: {
    eyebrow: "NOS 8 PÔLES D'EXCELLENCE & TARIFS",
    heading: "Chaque service, pensé pour faire grandir votre activité.",
    sub: "Explorez nos pôles digitaux en scrollant librement : design sur-mesure, acquisition locale garantie, automatisation et accompagnement continu.",
    from: "Dès",
    customQuote: "Sur devis",
    discover: "Découvrir l'offre",
    call15: "Échanger (15 min)",
    selected: "✓ Dans votre sélection",
    addProject: "+ Ajouter au projet",
  },
  en: {
    eyebrow: "OUR 8 CORE SERVICES & PRICING",
    heading: "Every service engineered to grow your business.",
    sub: "Explore our digital pillars as you scroll: bespoke web design, guaranteed local acquisition, automation and ongoing support.",
    from: "From",
    customQuote: "Custom quote",
    discover: "Explore offer",
    call15: "15-min call",
    selected: "✓ In your project",
    addProject: "+ Add to project",
  },
  vi: {
    eyebrow: "8 DỊCH VỤ CỐT LÕI & BẢNG GIÁ",
    heading: "Mỗi dịch vụ được thiết kế để tăng trưởng doanh thu.",
    sub: "Khám phá trọn bộ giải pháp số: thiết kế web riêng, tăng trưởng Google Maps, tự động hóa và đồng hành lâu dài.",
    from: "Từ",
    customQuote: "Báo giá riêng",
    discover: "Xem chi tiết",
    call15: "Trao đổi (15 phút)",
    selected: "✓ Đã chọn",
    addProject: "+ Thêm vào dự án",
  },
  ar: {
    eyebrow: "خدماتنا الـ 8 الأساسية والأسعار",
    heading: "كل خدمة مصممة لنمو أعمالك بشكل ملموس.",
    sub: "استكشف حلولنا الرقمية: تصميم مواقع مخصصة، تصدر خرائط Google، الأتمتة والدعم المستمر.",
    from: "ابتداءً من",
    customQuote: "عرض مخصص",
    discover: "استكشف العرض",
    call15: "استشارة 15 دقيقة",
    selected: "✓ ضمن اختيارك",
    addProject: "+ أضف للمشروع",
  },
  ru: {
    eyebrow: "8 НАПРАВЛЕНИЙ И ТАРИФЫ",
    heading: "Каждая услуга создана для роста вашего бизнеса.",
    sub: "Изучите наши направления: сайты под ключ, локальное продвижение, автоматизация и постоянная поддержка.",
    from: "От",
    customQuote: "По запросу",
    discover: "Смотреть тарифы",
    call15: "Созвон (15 мин)",
    selected: "✓ В вашем проекте",
    addProject: "+ Добавить в проект",
  },
};

export function HomeServices() {
  const { t, lang, price } = useLang();
  const funnel = useOptionalFunnel();
  const [active, setActive] = useState(0);
  const locale = (lang || "fr") as Lang;
  const copy = HOME_SERVICES_COPY[locale] ?? HOME_SERVICES_COPY.fr;

  useEffect(() => {
    const nodes = ORDERED_SERVICES.map((item) =>
      document.getElementById(`home-service-${item.id}`),
    ).filter(Boolean) as HTMLElement[];

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const index = ORDERED_SERVICES.findIndex(
          (item) => `home-service-${item.id}` === visible.target.id,
        );
        if (index >= 0) setActive(index);
      },
      { rootMargin: "-20% 0px -20% 0px", threshold: [0.15, 0.4, 0.7] },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="services"
      data-section="homepage-services"
      className="relative bg-[#FAF8F5] py-20 sm:py-28 lg:py-32 text-[#1A1815]"
    >
      <div className="mx-auto max-w-[1540px] px-4 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="mb-12 grid gap-6 border-b border-[#1A1815]/10 pb-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <div className="mb-2.5 inline-flex items-center gap-2.5">
              <span className="h-px w-8 bg-[#A67C40]" />
              <span className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-[#A67C40]">
                {copy.eyebrow}
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-5xl lg:text-[3.6rem] font-medium leading-[1.05] tracking-[-0.03em] text-[#1A1815]">
              {copy.heading}
            </h2>
            <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-[#5C554B] sm:text-base">
              {copy.sub}
            </p>
          </div>
          <div className="hidden lg:block font-mono text-right text-xs uppercase tracking-[0.2em] text-[#A67C40] font-semibold">
            {String(active + 1).padStart(2, "0")} / {String(ORDERED_SERVICES.length).padStart(2, "0")}
          </div>
        </div>

        {/* ── FLUID SERVICES SEQUENCE WITH SIDEBAR NAV ── */}
        <div className="grid gap-8 lg:grid-cols-[56px_minmax(0,1fr)]">
          {/* Vertical Sticky Dash Indicator */}
          <aside className="hidden lg:flex flex-col items-center gap-3 pt-6 sticky top-28 h-fit">
            {ORDERED_SERVICES.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  document
                    .getElementById(`home-service-${item.id}`)
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
                aria-label={item.num}
                className="group flex w-full items-center justify-center py-1.5 transition-all"
              >
                <span
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    index === active
                      ? "w-9 bg-[#A67C40]"
                      : "w-2.5 bg-[#D5D0C5] hover:w-5 hover:bg-[#8C8274]",
                  )}
                />
              </button>
            ))}
          </aside>

          {/* ── LUXURY STACKED PARALLAX CARDS SEQUENCE ── */}
          <div className="relative pb-16">
            {ORDERED_SERVICES.map((item, index) => {
              const service = SERVICES.find((s) => s.id === item.id) ?? SERVICES[0];
              const image = SERVICE_IMAGES[item.id] || "/showcase/web-luxury-showcase.jpg";
              const isSelected = funnel?.selectedServices.includes(item.funnelId) ?? false;
              const isLast = index === ORDERED_SERVICES.length - 1;

              return (
                <div
                  key={item.id}
                  className="sticky"
                  style={{
                    top: `clamp(68px, calc(64px + ${index * 14}px), 180px)`,
                    zIndex: index + 10,
                    marginBottom: isLast ? "0px" : "clamp(3.5rem, 8vh, 6rem)",
                  }}
                >
                  <article
                    id={`home-service-${item.id}`}
                    className="group relative overflow-hidden rounded-[2rem] border border-[#E5DED2] bg-white text-[#171613] shadow-[0_18px_50px_-20px_rgba(23,22,19,0.14)] transition-all duration-300 hover:border-[#C5A880] hover:shadow-[0_28px_65px_-20px_rgba(23,22,19,0.2)]"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[430px] lg:min-h-[460px]">
                      {/* Content Column — Luminous Warm Ivory/White Editorial */}
                      <div className="relative z-10 lg:col-span-7 flex flex-col justify-between p-6 sm:p-8 lg:p-10 bg-white">
                        {/* Top Bar inside card */}
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFEAE1] pb-4">
                          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5DED2] bg-[#FAF8F5] px-3.5 py-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#A67C40]" />
                            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-[#8F6E3C]">
                              {item.tag[locale] ?? item.tag.fr}
                            </span>
                          </div>

                          <span className="font-mono rounded-full border border-[#C5A880]/40 bg-[#FAF6F0] px-3.5 py-1 text-xs font-semibold text-[#171613] whitespace-nowrap">
                            {service.fromEur > 0
                              ? `${copy.from} ${price(service.fromEur)} ${service.fromPeriod === "once" ? "" : t(PERIOD_LABEL[service.fromPeriod])}`.trim()
                              : copy.customQuote}
                          </span>
                        </div>

                        {/* Main Information */}
                        <div className="py-5">
                          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#A67C40]">
                            {t(service.short)}
                          </p>
                          <h3 className="mt-2 font-serif text-2xl sm:text-4xl lg:text-[2.6rem] font-medium leading-[1.08] tracking-[-0.02em] text-[#171613]">
                            {t(service.title)}
                          </h3>
                          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5C554B]">
                            {t(service.description)}
                          </p>

                          {/* 3 Key Deliverables */}
                          <div className="mt-5 flex flex-wrap gap-2">
                            {(service.deliverables ?? []).slice(0, 3).map((deliv) => (
                              <div
                                key={deliv.title.fr}
                                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DED2] bg-[#FAF8F5] px-3.5 py-1.5 text-xs text-[#3A352F]"
                              >
                                <span className="h-1.5 w-1.5 rounded-full bg-[#A67C40]" />
                                <span className="font-medium">{t(deliv.title)}</span>
                              </div>
                            ))}
                          </div>

                          {/* 2 Crisp, Non-Redundant CTAs */}
                          <div className="mt-6 flex flex-wrap items-center gap-3">
                            <ServiceLink
                              id={item.id}
                              className="inline-flex items-center gap-2 rounded-full bg-[#171613] px-6 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-black/85 active:scale-[0.98]"
                            >
                              <span>{copy.discover}</span>
                              <ArrowUpRight className="h-4 w-4 text-[#E5C696]" />
                            </ServiceLink>

                            <button
                              type="button"
                              onClick={() => funnel?.toggleService(item.funnelId)}
                              className={cn(
                                "inline-flex items-center gap-1.5 rounded-full border px-5 py-3 font-mono text-[11px] font-semibold transition",
                                isSelected
                                  ? "border-[#A67C40] bg-[#FAF6F0] text-[#8F6E3C]"
                                  : "border-[#D5CEC2] bg-white text-[#171613] hover:border-[#171613]",
                              )}
                            >
                              {isSelected ? copy.selected : copy.addProject}
                            </button>
                          </div>
                        </div>

                        {/* Bottom Indicator */}
                        <div className="flex items-center justify-between border-t border-[#EFEAE1] pt-3 font-mono text-[11px] text-[#8C8274] uppercase tracking-widest">
                          <span>
                            0{index + 1} / 0{ORDERED_SERVICES.length}
                          </span>
                          <span>XR AGENCY</span>
                        </div>
                      </div>

                      {/* Image Column: Crisp Unobstructed Real Photograph */}
                      <div className="relative min-h-[260px] lg:min-h-full lg:col-span-5 overflow-hidden bg-[#EFEAE1]">
                        <img
                          src={image}
                          alt={t(service.title)}
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                      </div>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
