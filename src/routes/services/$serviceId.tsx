import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Clock, MessageCircle, Minus, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useLayoutEffect, useState } from "react";
import { useLang, type Lang } from "@/lib/i18n";
import { SERVICES, PERIOD_LABEL, CONTACT, FAQ } from "@/lib/content";
import { XR_PHOTOS } from "@/lib/photography";
import { SERVICE_COMPARISON } from "@/lib/serviceComparison";
import { Nav } from "@/components/site/Nav";
import { Contact } from "@/components/site/Contact";
import { AddToCartBtn } from "@/components/site/Cart";
import { ORDERED_SERVICES } from "@/components/site/HomeServices";
import { ServiceLivePreview } from "@/components/site/ServiceLivePreview";
import { cn } from "@/lib/utils";

const SERVICE_ALIASES: Record<string, string> = {
  "seo-domination": "seo",
  "seo-domination-system": "seo",
  seo: "seo",
  "referencement-naturel": "seo",
  websites: "websites",
  "site-web": "websites",
  "site-internet": "websites",
  "sites-web": "websites",
  "sites-internet": "websites",
  "creation-site-web": "websites",
  "creation-site-internet": "websites",
  "creation-de-sites-web": "websites",
  ecommerce: "websites",
  "e-commerce": "websites",
  "e-commerce-et-reservation": "websites",
  branding: "branding",
  "identite-visuelle": "branding",
  maps: "maps",
  "google-maps": "maps",
  "google-maps-top-3": "maps",
  social: "social",
  "community-management": "social",
  "social-media": "social",
  maintenance: "maintenance",
  webcare: "maintenance",
  "maintenance-cloud": "maintenance",
  robotique: "robotics",
  robots: "robotics",
  robotics: "robotics",
  refonte: "refonte",
  "refonte-site": "refonte",
  "refonte-de-site-web": "refonte",
  strategy: "strategy",
  "strategie-digitale": "strategy",
  conseil: "strategy",
  ai: "ai",
  ia: "ai",
  crm: "crm",
  "crm-sur-mesure": "crm",
  logiciel: "crm",
  logiciels: "crm",
  pos: "crm",
};

const COPY: Record<
  Lang,
  {
    back: string;
    from: string;
    viewPlans: string;
    talkExpert: string;
    plansEyebrow: string;
    plansTitle: string;
    starter: string;
    popular: string;
    complete: string;
    onceToggle: string;
    monthlyToggle: string;
    orderWa: string;
    stepsEyebrow: string;
    stepsTitle: string;
    faqTitle: string;
    otherTitle: string;
    discover: string;
    guarantees: [string, string, string];
    liveExample: string;
    compareTitle: string;
    deliverablesEyebrow: string;
    deliverablesTitle: string;
  }
> = {
  fr: {
    back: "Tous nos services",
    from: "À partir de",
    viewPlans: "Voir les formules",
    talkExpert: "Parler à un expert",
    plansEyebrow: "Formules & tarifs",
    plansTitle: "Choisissez la formule adaptée.",
    starter: "Essentiel",
    popular: "Le plus choisi",
    complete: "Complet",
    onceToggle: "Comptant",
    monthlyToggle: "12 mensualités",
    orderWa: "Commander sur WhatsApp",
    stepsEyebrow: "Méthode",
    stepsTitle: "Comment nous travaillons.",
    faqTitle: "Questions fréquentes",
    otherTitle: "Autres services",
    discover: "Découvrir",
    guarantees: ["Maquette sur mesure en 48h", "100 % propriétaire du code & fichiers", "Support direct 7j/7 sur WhatsApp"],
    liveExample: "Exemple en ligne : pokenbowl.be",
    compareTitle: "Comparer les formules en détail",
    deliverablesEyebrow: "Livrables concrets",
    deliverablesTitle: "Ce que vous recevez concrètement.",
  },
  en: {
    back: "All services",
    from: "From",
    viewPlans: "View plans",
    talkExpert: "Talk to an expert",
    plansEyebrow: "Plans & pricing",
    plansTitle: "Choose the right plan.",
    starter: "Essential",
    popular: "Most popular",
    complete: "Complete",
    onceToggle: "One-time",
    monthlyToggle: "12 monthly",
    orderWa: "Order on WhatsApp",
    stepsEyebrow: "Process",
    stepsTitle: "How we work.",
    faqTitle: "Frequently asked questions",
    otherTitle: "Other services",
    discover: "Explore",
    guarantees: ["48h custom mockup", "100% full code & asset ownership", "Direct 7/7 WhatsApp support"],
    liveExample: "Live client example: pokenbowl.be",
    compareTitle: "Compare plans side by side",
    deliverablesEyebrow: "Concrete deliverables",
    deliverablesTitle: "What you actually receive.",
  },
  vi: {
    back: "Tất cả dịch vụ",
    from: "Từ",
    viewPlans: "Xem các gói",
    talkExpert: "Trao đổi với chuyên gia",
    plansEyebrow: "Các gói & bảng giá",
    plansTitle: "Chọn gói phù hợp.",
    starter: "Cơ bản",
    popular: "Phổ biến nhất",
    complete: "Toàn diện",
    onceToggle: "Trả 1 lần",
    monthlyToggle: "12 tháng",
    orderWa: "Đặt qua WhatsApp",
    stepsEyebrow: "Quy trình",
    stepsTitle: "Cách chúng tôi làm việc.",
    faqTitle: "Câu hỏi thường gặp",
    otherTitle: "Dịch vụ khác",
    discover: "Xem chi tiết",
    guarantees: ["Bản mẫu trong 48h", "Sở hữu 100% mã nguồn & tệp gốc", "Hỗ trợ trực tiếp 7/7 qua WhatsApp"],
    liveExample: "Ví dụ thực tế: pokenbowl.be",
    compareTitle: "So sánh chi tiết các gói",
    deliverablesEyebrow: "Hạng mục bàn giao",
    deliverablesTitle: "Những gì bạn thực sự nhận được.",
  },
  ar: {
    back: "جميع الخدمات",
    from: "ابتداءً من",
    viewPlans: "عرض الباقات",
    talkExpert: "تحدث مع خبير",
    plansEyebrow: "الباقات والأسعار",
    plansTitle: "اختر الباقة المناسبة.",
    starter: "أساسي",
    popular: "الأكثر اختيارًا",
    complete: "متكامل",
    onceToggle: "دفعة واحدة",
    monthlyToggle: "12 دفعة",
    orderWa: "اطلب عبر واتساب",
    stepsEyebrow: "المنهجية",
    stepsTitle: "كيف نعمل معًا.",
    faqTitle: "الأسئلة الشائعة",
    otherTitle: "خدمات أخرى",
    discover: "استكشف",
    guarantees: ["نموذج مخصص خلال 48 ساعة", "ملكية كاملة 100% للكود والملفات", "دعم مباشر 7/7 عبر واتساب"],
    liveExample: "مثال مباشر: pokenbowl.be",
    compareTitle: "قارن الباقات بالتفصيل",
    deliverablesEyebrow: "المخرجات الملموسة",
    deliverablesTitle: "ما الذي ستحصل عليه فعليًا.",
  },
  ru: {
    back: "Все услуги",
    from: "От",
    viewPlans: "Смотреть тарифы",
    talkExpert: "Связаться с экспертом",
    plansEyebrow: "Тарифы и пакеты",
    plansTitle: "Выберите подходящий тариф.",
    starter: "Базовый",
    popular: "Популярный",
    complete: "Максимум",
    onceToggle: "Разово",
    monthlyToggle: "12 платежей",
    orderWa: "Заказать в WhatsApp",
    stepsEyebrow: "Процесс",
    stepsTitle: "Как мы работаем.",
    faqTitle: "Частые вопросы",
    otherTitle: "Другие услуги",
    discover: "Подробнее",
    guarantees: ["Макет за 48 часов", "100% права на код и файлы", "Прямая связь 7/7 в WhatsApp"],
    liveExample: "Живой пример: pokenbowl.be",
    compareTitle: "Подробное сравнение тарифов",
    deliverablesEyebrow: "Что входит",
    deliverablesTitle: "Что именно вы получаете.",
  },
};

export const Route = createFileRoute("/services/$serviceId")({
  loader: ({ params }) => {
    const raw = params.serviceId.toLowerCase();
    const resolvedId = SERVICE_ALIASES[raw] ?? raw;
    const service = SERVICES.find((s) => s.id === resolvedId);
    if (!service) throw notFound();
    return { service, canonicalId: resolvedId };
  },
  head: ({ loaderData }) => {
    const s = loaderData?.service;
    if (!s) return { meta: [{ title: "Service — XR Agency" }] };
    return {
      meta: [
        { title: `${s.title.fr} — XR Agency` },
        { name: "description", content: s.short.fr },
      ],
      links: [{ rel: "canonical", href: "https://xragencyai.com/services/" + loaderData.canonicalId }],
    };
  },
  component: ServiceDetailPage,
});

function ServiceDetailPage() {
  const { service } = Route.useLoaderData();
  return <AppleServiceView service={service} />;
}

export function AppleServiceView({ service }: { service: (typeof SERVICES)[number] }) {
  const { lang, t, price } = useLang();
  const c = COPY[lang] ?? COPY.fr;
  const [installmentMap, setInstallmentMap] = useState<Record<number, boolean>>({});
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showSticky, setShowSticky] = useState(false);
  const defaultPopularIdx = Math.max(0, service.plans.findIndex((p) => p.popular));
  const [mobilePlanIdx, setMobilePlanIdx] = useState<number>(defaultPopularIdx);

  useEffect(() => {
    setMobilePlanIdx(Math.max(0, service.plans.findIndex((p) => p.popular)));
  }, [service.id, service.plans]);

  useEffect(() => {
    const onScroll = () => setShowSticky(window.scrollY > 420);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [service.id]);

  useEffect(() => {
    document.title = `${t(service.title)} — XR Agency`;
  }, [lang, service.title, t]);

  const isCustomMaps = service.id === "maps";
  const waUrl = `${CONTACT.whatsapp}?text=${encodeURIComponent(`XR Agency — ${t(service.title)}`)}`;
  const faqItems = service.serviceFaqs?.length ? service.serviceFaqs.slice(0, 4) : FAQ.slice(0, 4);
  const steps = service.steps?.length
    ? service.steps.slice(0, 3)
    : [
        {
          num: "01",
          title: { fr: "Échange 15 min", en: "15-min Scoping", vi: "Trao đổi 15 phút", ar: "جلسة 15 دقيقة", ru: "Созвон 15 мин" },
          desc: { fr: "Nous écoutons votre besoin et validons la formule la plus adaptée.", en: "We review your goals and confirm the best-fit plan.", vi: "Lắng nghe nhu cầu và chọn gói tối ưu nhất.", ar: "نراجع أهدافك ونحدد الباقة الأنسب.", ru: "Изучаем задачу и подбираем тариф." },
        },
        {
          num: "02",
          title: { fr: "Création & validation", en: "Design & Review", vi: "Thiết kế & Duyệt", ar: "التصميم والمراجعة", ru: "Разработка и макет" },
          desc: { fr: "Maquette claire soumise à votre validation avant mise en ligne.", en: "Clear mockup presented for your approval before launch.", vi: "Gửi bản mẫu duyệt rõ ràng trước khi triển khai.", ar: "تقديم نموذج واضح للموافقة قبل الإطلاق.", ru: "Согласуем макет до запуска." },
        },
        {
          num: "03",
          title: { fr: "Livraison clé en main", en: "Turnkey Launch", vi: "Bàn giao trọn gói", ar: "إطلاق متكامل", ru: "Запуск под ключ" },
          desc: { fr: "Mise en production, transmission complète des accès et suivi.", en: "Production launch, full ownership handover and ongoing support.", vi: "Đưa vào vận hành, bàn giao toàn quyền và hỗ trợ.", ar: "الإطلاق وتسليم كامل الصلاحيات والمتابعة.", ru: "Запуск, передача всех прав и поддержка." },
        },
      ];
  const others = ORDERED_SERVICES.filter((o) => o.id !== service.id).slice(0, 4);

  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} className="min-h-screen overflow-x-hidden bg-[#f8f6f0] text-[#101114]">
      <Nav />

      <main className="pt-24 sm:pt-28">
        {/* ── 1. EDITORIAL HERO HARMONIZED WITH LIVE XR AGENCY AESTHETIC ── */}
        <section className="border-b border-black/[0.08] bg-[#f8f6f0] py-12 sm:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#666670] transition hover:text-[#101114]"
            >
              <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" />
              <span>{c.back}</span>
            </Link>

            <div className="mt-8 grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <div className="flex items-center gap-3">
                  <span className="h-px w-8 bg-[#b6925c]" />
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8f6e3c]">
                    XR Agency
                  </span>
                </div>
                <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.08] tracking-[-0.02em] text-[#101114] sm:text-5xl lg:text-[3.4rem]">
                  {t(service.title)}
                </h1>
                <p className="mt-4 text-base leading-relaxed text-[#55555d] sm:text-lg">
                  {t(service.description) || t(service.short)}
                </p>

                <div className="mt-7 flex flex-wrap items-baseline gap-2.5">
                  <span className="text-sm text-[#666670]">{c.from}</span>
                  <span className="font-display text-4xl font-semibold tracking-tight text-[#101114]">
                    {price(service.fromEur)}
                  </span>
                  <span className="text-sm font-medium text-[#666670]">
                    {t(PERIOD_LABEL[service.fromPeriod])}
                  </span>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href="#formules"
                    className="inline-flex h-12 items-center gap-2 rounded-full bg-[#101114] px-7 text-sm font-medium text-white shadow-md transition hover:-translate-y-0.5 hover:bg-black/85"
                  >
                    <span>{c.viewPlans}</span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </a>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-black/15 bg-white px-6 text-sm font-medium text-[#101114] transition hover:border-[#b6925c] hover:bg-white/80"
                  >
                    <MessageCircle className="h-4 w-4 text-[#8f6e3c]" />
                    <span>{c.talkExpert}</span>
                  </a>
                </div>

                {service.id === "websites" && (
                  <a
                    href="https://pokenbowl.be"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-[#666670] underline underline-offset-4 hover:text-[#101114]"
                  >
                    <span>{c.liveExample}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}

                <div className="mt-7 grid gap-2.5 border-t border-black/[0.08] pt-5 sm:grid-cols-3">
                  {c.guarantees.map((g, gi) => {
                    const Icon = gi === 0 ? Clock : gi === 1 ? ShieldCheck : Sparkles;
                    return (
                      <div key={g} className="flex items-center gap-2 text-xs font-medium text-[#55555d]">
                        <Icon className="h-3.5 w-3.5 shrink-0 text-[#8f6e3c]" />
                        <span>{g}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Bespoke Interactive Live UI Product Demo */}
              <div className="lg:col-span-6">
                <div className="min-h-[360px] w-full overflow-hidden rounded-[24px] border border-black/[0.08] bg-[#eeebe3] shadow-[0_24px_60px_-24px_rgba(16,17,20,0.22)]">
                  <ServiceLivePreview serviceId={service.id} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── 1B. CONCRETE DELIVERABLES BENTO ── */}
        {service.deliverables && service.deliverables.length > 0 && (
          <section className="border-b border-black/[0.08] bg-white py-14 sm:py-20">
            <div className="mx-auto max-w-6xl px-5 sm:px-8">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-[#b6925c]" />
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8f6e3c]">
                  {c.deliverablesEyebrow}
                </p>
              </div>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em] text-[#101114] sm:text-4xl">
                {c.deliverablesTitle}
              </h2>
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {service.deliverables.slice(0, 6).map((deliv, di) => (
                  <div
                    key={di}
                    className="rounded-2xl border border-black/[0.08] bg-[#f8f6f0] p-6 transition hover:border-[#c5a880]/60 hover:bg-white hover:shadow-sm"
                  >
                    <span className="font-mono text-xs font-semibold text-[#8f6e3c]">
                      0{di + 1}
                    </span>
                    <h3 className="mt-2.5 font-display text-lg font-semibold text-[#101114]">
                      {t(deliv.title)}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#55555d]">
                      {t(deliv.desc)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── 2. CLEAN 3-PLAN PRICING GRID ── */}
        <section id="formules" className="border-b border-black/[0.08] bg-[#eeebe3]/65 py-16 sm:py-24 scroll-mt-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#b6925c]" />
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8f6e3c]">
                {c.plansEyebrow}
              </p>
            </div>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em] text-[#101114] sm:text-5xl">
              {c.plansTitle}
            </h2>

            {/* Mobile-First 1-Tap Plan Switcher (avoids 4-screen scroll on smartphone) */}
            {service.plans.length > 1 && (
              <div className="mt-7 grid grid-cols-3 gap-1.5 rounded-2xl border border-black/10 bg-white/90 p-1.5 shadow-sm lg:hidden">
                {service.plans.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setMobilePlanIdx(i)}
                    className={cn(
                      "rounded-xl px-2 py-2.5 text-center text-xs font-semibold transition cursor-pointer",
                      mobilePlanIdx === i
                        ? "bg-[#101114] text-white shadow-sm"
                        : "text-[#55555d] hover:bg-black/5",
                    )}
                  >
                    <span className="block truncate">{t(p.name)}</span>
                    {p.popular && (
                      <span className={cn("mt-0.5 block font-mono text-[9px] uppercase", mobilePlanIdx === i ? "text-[#E5C696]" : "text-[#8f6e3c]")}>
                        ★ Top
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-6 lg:mt-10 grid gap-6 lg:grid-cols-3">
              {service.plans.map((p, i) => {
                const isInst = installmentMap[i] ?? false;
                const useInstallment = service.id === "websites" && isInst && p.period === "once";
                const displayPrice = useInstallment ? Math.round((p.eur * 1.4) / 12) : p.eur;
                const displayPeriod = (useInstallment ? "month" : p.period) as "once" | "month" | "year";
                const planWa = `${CONTACT.whatsapp}?text=${encodeURIComponent(
                  `${t(service.title)} — ${t(p.name)} (${price(displayPrice)} ${t(PERIOD_LABEL[displayPeriod])})`,
                )}`;
                const hiddenOnMobile = service.plans.length > 1 && i !== mobilePlanIdx;

                return (
                  <article
                    data-mobile-hidden={hiddenOnMobile ? "true" : "false"}
                    key={i}
                    className={cn(
                      hiddenOnMobile ? "hidden lg:flex" : "flex",
                      "flex-col justify-between rounded-[24px] border p-7 transition duration-300",
                      p.popular
                        ? "border-[#c5a880]/60 bg-[#111215] text-white shadow-[0_24px_60px_-20px_rgba(16,17,20,0.38)]"
                        : "border-black/[0.08] bg-white text-[#101114] shadow-[0_10px_30px_-20px_rgba(16,17,20,0.14)] hover:border-[#c5a880]/50",
                    )}
                  >
                    <div>
                      <span
                        className={cn(
                          "inline-block rounded-full px-3 py-1 text-xs font-medium",
                          p.popular ? "bg-[#c5a880]/20 text-[#e5cba4]" : "bg-[#f8f6f0] text-[#666670]",
                        )}
                      >
                        {p.popular ? c.popular : i === 0 ? c.starter : c.complete}
                      </span>

                      <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight">{t(p.name)}</h3>
                      {p.audience && (
                        <p className={cn("mt-2 text-sm leading-relaxed", p.popular ? "text-white/75" : "text-[#55555d]")}>
                          {t(p.audience)}
                        </p>
                      )}

                      {service.id === "websites" && p.period === "once" && (
                        <div
                          className={cn(
                            "mt-5 flex rounded-full border p-1",
                            p.popular ? "border-white/20 bg-white/10" : "border-black/10 bg-[#f8f6f0]",
                          )}
                        >
                          <button
                            type="button"
                            onClick={() => setInstallmentMap((m) => ({ ...m, [i]: false }))}
                            className={cn(
                              "flex-1 cursor-pointer rounded-full py-1.5 text-xs font-medium transition",
                              !isInst
                                ? p.popular
                                  ? "bg-[#c5a880] text-[#111215]"
                                  : "bg-[#111215] text-white"
                                : p.popular
                                  ? "text-white/70"
                                  : "text-[#666670]",
                            )}
                          >
                            {c.onceToggle}
                          </button>
                          <button
                            type="button"
                            onClick={() => setInstallmentMap((m) => ({ ...m, [i]: true }))}
                            className={cn(
                              "flex-1 cursor-pointer rounded-full py-1.5 text-xs font-medium transition",
                              isInst
                                ? p.popular
                                  ? "bg-[#c5a880] text-[#111215]"
                                  : "bg-[#111215] text-white"
                                : p.popular
                                  ? "text-white/70"
                                  : "text-[#666670]",
                            )}
                          >
                            {c.monthlyToggle}
                          </button>
                        </div>
                      )}

                      <div
                        className={cn(
                          "my-6 border-y py-4",
                          p.popular ? "border-white/15" : "border-black/[0.08]",
                        )}
                      >
                        <span className="font-display text-4xl font-semibold tracking-tight">
                          {price(displayPrice)}
                        </span>
                        <span className={cn("ml-2 text-sm", p.popular ? "text-white/70" : "text-[#666670]")}>
                          {t(PERIOD_LABEL[displayPeriod])}
                        </span>
                      </div>

                      <ul className="space-y-3 text-sm">
                        {p.features.slice(0, 6).map((feat, fi) => (
                          <li key={fi} className="flex items-start gap-2.5">
                            <Check className={cn("mt-0.5 h-4 w-4 shrink-0", p.popular ? "text-[#c5a880]" : "text-[#8f6e3c]")} />
                            <span className={p.popular ? "text-white/90" : "text-[#3A3A3C]"}>
                              {t(feat)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-8 space-y-2.5">
                      {!isCustomMaps && !p.isQuoteOnly && (
                        <AddToCartBtn
                          item={{
                            id: `${service.id}-${i}${useInstallment ? "-monthly" : ""}`,
                            serviceId: service.id,
                            serviceName: t(service.title),
                            planName: t(p.name),
                            priceEur: displayPrice,
                            period: displayPeriod,
                            periodLabel: t(PERIOD_LABEL[displayPeriod]),
                          }}
                          className={cn(
                            "w-full justify-center rounded-full py-3.5 text-sm font-medium",
                            p.popular
                              ? "bg-[#c5a880] text-[#111215] hover:bg-[#d8be98]"
                              : "bg-[#111215] text-white hover:bg-black/85",
                          )}
                        />
                      )}
                      <a
                        href={planWa}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          "inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-medium transition",
                          isCustomMaps || p.isQuoteOnly
                            ? p.popular
                              ? "bg-[#c5a880] text-[#111215] hover:bg-[#d8be98]"
                              : "bg-[#111215] text-white hover:bg-black/85"
                            : p.popular
                              ? "border border-white/25 text-white hover:bg-white/10"
                              : "border border-black/15 text-[#101114] hover:border-[#b6925c]",
                        )}
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>{c.orderWa}</span>
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>

            {SERVICE_COMPARISON[service.id] && (
              <div className="mt-12 overflow-x-auto rounded-[24px] border border-black/[0.08] bg-white p-6 shadow-[0_12px_36px_-22px_rgba(16,17,20,0.14)] sm:p-8">
                <h3 className="font-display text-2xl font-semibold tracking-tight text-[#101114]">
                  {c.compareTitle}
                </h3>
                <table className="mt-6 w-full min-w-[540px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-black/[0.08] text-xs font-semibold uppercase tracking-wider text-[#666670]">
                      <th className="py-3 pr-4"></th>
                      {service.plans.map((pl, pi) => (
                        <th key={pi} className="px-3 py-3 text-center text-[#101114]">
                          {t(pl.name)} ({price(pl.eur)})
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.06]">
                    {SERVICE_COMPARISON[service.id].map((row, rowIdx) => (
                      <tr key={rowIdx}>
                        <td className="py-3.5 pr-4 text-xs font-medium text-[#101114] sm:text-sm">
                          {t(row.label)}
                        </td>
                        {[row.p1, row.p2, row.p3].map((included, ci) => (
                          <td key={ci} className="px-3 py-3.5 text-center">
                            {included ? (
                              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#111215] text-[#e5cba4]">
                                <Check className="h-3.5 w-3.5" />
                              </span>
                            ) : (
                              <span className="inline-flex h-6 w-6 items-center justify-center text-black/20">
                                <Minus className="h-4 w-4" />
                              </span>
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* ── 3. 3 CLEAN STEPS ── */}
        <section className="border-b border-black/[0.08] bg-[#f8f6f0] py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#b6925c]" />
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8f6e3c]">
                {c.stepsEyebrow}
              </p>
            </div>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.02em] text-[#101114] sm:text-4xl">
              {c.stepsTitle}
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {steps.map((st, idx) => (
                <div key={idx} className="rounded-2xl border border-black/[0.08] bg-white p-6 shadow-[0_8px_24px_-18px_rgba(16,17,20,0.12)]">
                  <span className="font-mono text-xs font-semibold text-[#8f6e3c]">0{idx + 1}</span>
                  <h3 className="mt-3 font-display text-xl font-semibold text-[#101114]">{t(st.title)}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#55555d]">{t(st.desc)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── 4. FAQ ── */}
        <section className="border-b border-black/[0.08] bg-[#eeebe3]/65 py-16">
          <div className="mx-auto max-w-4xl px-5 sm:px-8">
            <h2 className="font-display text-3xl font-semibold tracking-[-0.02em] text-[#101114]">{c.faqTitle}</h2>
            <div className="mt-6 divide-y divide-black/[0.08] border-y border-black/[0.08]">
              {faqItems.map((item, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={idx} className="py-4">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : idx)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 text-left"
                    >
                      <span className="text-base font-medium text-[#101114]">{t(item.q)}</span>
                      <ChevronDown className={cn("h-5 w-5 shrink-0 text-[#8f6e3c] transition-transform", open && "rotate-180")} />
                    </button>
                    {open && <p className="mt-2.5 text-sm leading-relaxed text-[#55555d]">{t(item.a)}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── 5. OTHER SERVICES ── */}
        <section className="bg-[#f8f6f0] py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#101114] sm:text-3xl">
              {c.otherTitle}
            </h2>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {others.map((o) => {
                const s = SERVICES.find((x) => x.id === o.id);
                if (!s) return null;
                const thumb = (XR_PHOTOS as Record<string, string>)[o.id] ?? "/photos/websites.jpg";
                return (
                  <Link
                    key={o.id}
                    to={o.href as any}
                    className="group overflow-hidden rounded-2xl border border-black/[0.08] bg-white transition hover:-translate-y-1 hover:border-[#c5a880]/60 hover:shadow-md"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-[#eeebe3]">
                      <img src={thumb} alt={t(s.title)} loading="lazy" className="h-full w-full object-cover" />
                    </div>
                    <div className="p-4">
                      <p className="text-xs font-medium text-[#8f6e3c]">
                        {c.from} {price(s.fromEur)} {s.fromPeriod === "once" ? "" : t(PERIOD_LABEL[s.fromPeriod])}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-semibold text-[#101114]">{t(s.title)}</h3>
                      <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#101114] group-hover:text-[#8f6e3c]">
                        {c.discover} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Contact />

      {/* Editorial Sticky Bottom Conversion Bar */}
      {showSticky && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-black/[0.08] bg-[#f8f6f0]/95 backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-semibold text-[#101114]">{t(service.title)}</p>
              <p className="text-xs text-[#666670]">
                {c.from} {price(service.fromEur)}{" "}
                {service.fromPeriod === "once" ? "" : t(PERIOD_LABEL[service.fromPeriod])}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <a
                href="#formules"
                className="inline-flex h-10 items-center rounded-full bg-[#111215] px-5 text-xs font-medium text-white transition hover:bg-black/85"
              >
                {c.viewPlans}
              </a>
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden h-10 items-center gap-1.5 rounded-full border border-black/15 bg-white px-4 text-xs font-medium text-[#101114] transition hover:border-[#b6925c] sm:inline-flex"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#8f6e3c]" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
