import { useEffect, useState } from "react";
import { ArrowRight, BarChart3, Layers3, Play, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLang, type Lang } from "@/lib/i18n";

interface StudioScene {
  id: string;
  city: Record<Lang, string>;
  landmark: string;
  country: Record<Lang, string>;
  timezone: string;
  image: string;
  role: Record<Lang, string>;
  description: Record<Lang, string>;
}

const STUDIOS: StudioScene[] = [
  {
    id: "paris",
    city: { fr: "Paris", en: "Paris", vi: "Paris", ar: "باريس", ru: "Париж" },
    landmark: "Tour Eiffel · France",
    country: { fr: "France", en: "France", vi: "Pháp", ar: "فرنسا", ru: "Франция" },
    timezone: "Europe/Paris",
    image: "/photos/paris.jpg?v=3",
    role: {
      fr: "Direction Artistique & Architecture Web",
      en: "Art Direction & Web Architecture",
      vi: "Định hướng nghệ thuật & Kiến trúc Web",
      ar: "الإدارة الفنية وهندسة الويب",
      ru: "Арт-дирекшн и веб-архитектура",
    },
    description: {
      fr: "Direction artistique parisienne, identité de marque et sites sur mesure.",
      en: "Parisian art direction, brand identity and bespoke websites.",
      vi: "Định hướng nghệ thuật Paris, thương hiệu và website cao cấp.",
      ar: "إدارة فنية باريسية وهوية ومواقع مصممة خصيصًا.",
      ru: "Парижский арт-дирекшн, брендинг и сайты под ключ.",
    },
  },
  {
    id: "dubai",
    city: { fr: "Dubaï", en: "Dubai", vi: "Dubai", ar: "دبي", ru: "Дубай" },
    landmark: "Downtown · Burj Khalifa",
    country: { fr: "Émirats arabes unis", en: "UAE", vi: "UAE", ar: "الإمارات", ru: "ОАЭ" },
    timezone: "Asia/Dubai",
    image: "/photos/dubai.jpg?v=3",
    role: {
      fr: "Croissance & E-commerce International",
      en: "Global Growth & E-Commerce",
      vi: "Tăng trưởng & E-commerce quốc tế",
      ar: "النمو والتجارة الإلكترونية",
      ru: "Международный рост и e-commerce",
    },
    description: {
      fr: "Acquisition, e-commerce et positionnement haut de gamme pour le Golfe et l'international.",
      en: "Acquisition, e-commerce and premium positioning for the Gulf and global markets.",
      vi: "Tăng trưởng, thương mại điện tử và định vị cao cấp quốc tế.",
      ar: "استحواذ وتجارة إلكترونية وتموضع فاخر.",
      ru: "Привлечение клиентов и премиальное позиционирование.",
    },
  },
  {
    id: "newyork",
    city: { fr: "New York", en: "New York", vi: "New York", ar: "نيويورك", ru: "Нью-Йорк" },
    landmark: "Manhattan · États-Unis",
    country: { fr: "États-Unis", en: "USA", vi: "Hoa Kỳ", ar: "أمريكا", ru: "США" },
    timezone: "America/New_York",
    image: "/photos/newyork.jpg?v=3",
    role: {
      fr: "Acquisition & Plateformes Nord-Américaines",
      en: "North American Growth & Platforms",
      vi: "Tăng trưởng & Nền tảng Bắc Mỹ",
      ar: "النمو والمنصات الرقمية في أمريكا",
      ru: "Платформы и рост на рынке США",
    },
    description: {
      fr: "Sites haute conversion et positionnement premium pour le marché américain.",
      en: "High-conversion websites and premium positioning for the US market.",
      vi: "Website chuyển đổi cao cho thị trường Hoa Kỳ.",
      ar: "مواقع عالية التحويل للسوق الأمريكي.",
      ru: "Сайты с высокой конверсией для рынка США.",
    },
  },
  {
    id: "singapore",
    city: { fr: "Singapour", en: "Singapore", vi: "Singapore", ar: "سنغافورة", ru: "Сингапур" },
    landmark: "Marina Bay · Asie-Pacifique",
    country: { fr: "Singapour", en: "Singapore", vi: "Singapore", ar: "سنغافورة", ru: "Сингапур" },
    timezone: "Asia/Singapore",
    image: "/photos/singapore.jpg?v=3",
    role: {
      fr: "Systèmes CRM & Ingénierie Digitale",
      en: "CRM Systems & Digital Engineering",
      vi: "Hệ thống CRM & Kỹ thuật số",
      ar: "أنظمة CRM والهندسة الرقمية",
      ru: "CRM-системы и цифровая инженерия",
    },
    description: {
      fr: "Performance web, SEO international et logiciels métier sur mesure.",
      en: "Web performance, international SEO and custom business software.",
      vi: "Hiệu năng web, SEO quốc tế và phần mềm quản trị riêng.",
      ar: "أداء فائق وSEO دولي وبرمجيات مخصصة.",
      ru: "Производительность, международное SEO и CRM.",
    },
  },
  {
    id: "tokyo",
    city: { fr: "Tokyo", en: "Tokyo", vi: "Tokyo", ar: "طوكيو", ru: "Токио" },
    landmark: "Shibuya · Japon",
    country: { fr: "Japon", en: "Japan", vi: "Nhật Bản", ar: "اليابان", ru: "Япония" },
    timezone: "Asia/Tokyo",
    image: "/photos/tokyo.jpg?v=3",
    role: {
      fr: "Design Minimaliste & Expérience Utilisateur",
      en: "Minimalist Design & UX Precision",
      vi: "Thiết kế tối giản & Trải nghiệm UX",
      ar: "تصميم نقي وتجربة مستخدم دقيقة",
      ru: "Минимализм и точность UX",
    },
    description: {
      fr: "Interfaces fluides, précision absolue et conversion sans friction.",
      en: "Fluid interfaces, precision craft and frictionless conversion.",
      vi: "Giao diện mượt mà, chuẩn xác và tối ưu chuyển đổi.",
      ar: "واجهات سلسة ودقة عالية لتحويل الزوار إلى عملاء.",
      ru: "Безупречные интерфейсы и высокая конверсия.",
    },
  },
  {
    id: "hochiminh",
    city: { fr: "Saïgon", en: "Ho Chi Minh", vi: "TP. HCM", ar: "هوشي منه", ru: "Хошимин" },
    landmark: "Landmark 81 · Vietnam",
    country: { fr: "Vietnam", en: "Vietnam", vi: "Việt Nam", ar: "فيتنام", ru: "Вьетнам" },
    timezone: "Asia/Ho_Chi_Minh",
    image: "/photos/hochiminh.jpg?v=3",
    role: {
      fr: "Expansion Asie du Sud-Est & Ingénierie",
      en: "Southeast Asia Expansion & Engineering",
      vi: "Phát triển Đông Nam Á & Kỹ thuật",
      ar: "التوسع في جنوب شرق آسيا",
      ru: "Развитие в Юго-Восточной Азии",
    },
    description: {
      fr: "Présence digitale locale, tarification adaptée et exécution rapide en Asie du Sud-Est.",
      en: "Local digital presence, regional pricing and rapid delivery across Southeast Asia.",
      vi: "Hiện diện số địa phương, chi phí tối ưu và triển khai nhanh tại Việt Nam.",
      ar: "حضور رقمي محلي وتنفيذ سريع في آسيا.",
      ru: "Локальный запуск и быстрая разработка в Азии.",
    },
  },
  {
    id: "danang",
    city: { fr: "Da Nang", en: "Da Nang", vi: "Đà Nẵng", ar: "دا نانغ", ru: "Дананг" },
    landmark: "Dragon Bridge · Vietnam",
    country: { fr: "Vietnam", en: "Vietnam", vi: "Việt Nam", ar: "فيتنام", ru: "Вьетнам" },
    timezone: "Asia/Ho_Chi_Minh",
    image: "/photos/danang.jpg?v=3",
    role: {
      fr: "Studio Ingénierie & Innovation 24/7",
      en: "24/7 Engineering & Innovation Studio",
      vi: "Studio Kỹ thuật & Đổi mới 24/7",
      ar: "استوديو الهندسة والابتكار 24/7",
      ru: "Студия разработки и инноваций 24/7",
    },
    description: {
      fr: "Notre pôle technique au cœur du Vietnam pour une réactivité permanente Europe–Asie.",
      en: "Our engineering hub in coastal Vietnam powering seamless Europe–Asia delivery.",
      vi: "Trung tâm kỹ thuật tại Đà Nẵng đảm bảo tiến độ nhanh chóng và hỗ trợ liên tục.",
      ar: "مركزنا التقني في فيتنام لدعم متواصل بين أوروبا وآسيا.",
      ru: "Наш технический центр во Вьетнаме для бесперебойной работы.",
    },
  },
];

const COPY = {
  fr: {
    eyebrow: "AGENCE DIGITALE INTERNATIONALE",
    hubsTitle: "PARIS · DUBAÏ · SINGAPOUR · NEW YORK · TOKYO",
    titlePart1: "L’art du ",
    titleItalic: "digital",
    titlePart2: "sur mesure.",
    sub: "Architecture web haute performance, stratégie de marque et acquisition ciblée. Nous concevons votre écosystème digital pour convertir durablement vos prospects en clients.",
    ctaPrimary: "Réserver un appel stratégique (15 min)",
    ctaPrimarySub: "Diagnostic direct · Ligne associée",
    ctaSecondary: "Estimer mon budget en direct",
    ctaAgency: "Nos 8 pôles & tarifs",
    guarantee: "Maquette interactive sur-mesure · Analyse SEO & performance incluse",
    scroll: "Découvrir nos expertises",
  },
  en: {
    eyebrow: "INTERNATIONAL DIGITAL AGENCY",
    hubsTitle: "PARIS · DUBAI · SINGAPORE · NEW YORK · TOKYO",
    titlePart1: "The art of ",
    titleItalic: "bespoke",
    titlePart2: "digital craft.",
    sub: "High-performance web architecture, brand strategy and targeted acquisition. We sculpt your digital presence to convert high-value prospects into clients.",
    ctaPrimary: "Request my free mockup",
    ctaPrimarySub: "Within 24-48h · No commitment",
    ctaSecondary: "Free digital audit",
    ctaAgency: "Selected work",
    guarantee: "Bespoke interactive mockup · SEO & performance audit included",
    scroll: "Discover our services",
  },
  vi: {
    eyebrow: "AGENCY KỸ THUẬT SỐ QUỐC TẾ",
    hubsTitle: "PARIS · DUBAI · SINGAPORE · NEW YORK · TOKYO",
    titlePart1: "Nghệ thuật ",
    titleItalic: "số",
    titlePart2: "đo ni đóng giày.",
    sub: "Kiến trúc web hiệu năng cao, chiến lược thương hiệu và tăng trưởng. Chúng tôi xây dựng sự hiện diện số để chuyển đổi khách hàng bền vững.",
    ctaPrimary: "Yêu cầu bản demo miễn phí",
    ctaPrimarySub: "Trong 24-48h · Không ràng buộc",
    ctaSecondary: "Đánh giá digital miễn phí",
    ctaAgency: "Dự án tiêu biểu",
    guarantee: "Demo tương tác riêng · Đánh giá SEO & chuyển đổi",
    scroll: "Khám phá chuyên môn",
  },
  ar: {
    eyebrow: "وكالة رقمية دولية",
    hubsTitle: "باريس · دبي · سنغافورة · نيويورك · طوكيو",
    titlePart1: "فن الحلول ",
    titleItalic: "الرقمية",
    titlePart2: "المصممة خصيصًا.",
    sub: "بنية ويب عالية الأداء، استراتيجية العلامة التجارية والنمو الرقمي لبناء حضور يحول الزوار إلى عملاء دائمين.",
    ctaPrimary: "طلب نموذج أولي مجاني",
    ctaPrimarySub: "خلال 24-48 ساعة · بدون التزام",
    ctaSecondary: "تدقيق رقمي مجاني",
    ctaAgency: "أعمال مختارة",
    guarantee: "نموذج تفاعلي مخصص · تدقيق شامل لتحسين محركات البحث والأداء",
    scroll: "استكشف خدماتنا",
  },
  ru: {
    eyebrow: "МЕЖДУНАРОДНОЕ DIGITAL-АГЕНТСТВО",
    hubsTitle: "ПАРИЖ · ДУБАЙ · СИНГАПУР · НЬЮ-ЙОРК · ТОКИО",
    titlePart1: "Искусство ",
    titleItalic: "digital",
    titlePart2: "под ваши задачи.",
    sub: "Высокопроизводительная веб-архитектура, стратегия бренда и целевой трафик для стабильной конверсии клиентов.",
    ctaPrimary: "Запросить бесплатный макет",
    ctaPrimarySub: "За 24-48ч · Без обязательств",
    ctaSecondary: "Бесплатный digital-аудит",
    ctaAgency: "Избранные проекты",
    guarantee: "Интерактивный макет · SEO и аудит производительности",
    scroll: "Смотреть услуги",
  },
};

const PILLARS = [
  {
    icon: BarChart3,
    label: {
      fr: "Stratégie & Conseil",
      en: "Strategy & Advisory",
      vi: "Chiến lược & Tư vấn",
      ar: "الاستراتيجية والاستشارات",
      ru: "Стратегия и консалтинг",
    },
  },
  {
    icon: Play,
    label: {
      fr: "Production Créative",
      en: "Creative Production",
      vi: "Sản xuất Sáng tạo",
      ar: "الإنتاج الإبداعي",
      ru: "Креативное производство",
    },
  },
  {
    icon: Layers3,
    label: {
      fr: "Acquisition & Visibilité",
      en: "Acquisition & SEO",
      vi: "Thu hút & Hiển thị",
      ar: "الاستحواذ والظهور",
      ru: "Привлечение и видимость",
    },
  },
  {
    icon: Sparkles,
    label: {
      fr: "Automatisation & IA",
      en: "Automation & AI",
      vi: "Tự động hóa & AI",
      ar: "الأتمتة والذكاء",
      ru: "Автоматизация и ИИ",
    },
  },
];

function useCityTime(timezone: string) {
  const [time, setTime] = useState<string>(() => {
    try {
      return new Intl.DateTimeFormat("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: timezone,
      }).format(new Date());
    } catch {
      return "--:--";
    }
  });

  useEffect(() => {
    const update = () => {
      try {
        const str = new Intl.DateTimeFormat("fr-FR", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: timezone,
        }).format(new Date());
        setTime(str);
      } catch {
        setTime("--:--");
      }
    };
    update();
    const interval = setInterval(update, 15000);
    return () => clearInterval(interval);
  }, [timezone]);
  return time;
}

export function Hero() {
  const { lang } = useLang();
  const c = COPY[lang] ?? COPY.fr;
  const [activeStudioIndex, setActiveStudioIndex] = useState<number>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStudioIndex((prev) => (prev + 1) % STUDIOS.length);
    }, 3200);
    return () => clearInterval(timer);
  }, []);

  const activeStudio = STUDIOS[activeStudioIndex];
  const activeTime = useCityTime(activeStudio.timezone);

  return (
    <>
      <section
        id="hero"
        aria-label="XR Agency Hero"
        className="xr-hero-refined relative isolate min-h-[100svh] w-full overflow-hidden bg-[#100E0C] pt-20 text-[#FAF7F2]"
      >
        {/* ── Background: Luminous, Charming International Studios & Real Creative Teams ── */}
        <div className="absolute inset-0 -z-10 overflow-hidden bg-[#100E0C]">
          {STUDIOS.map((studio, idx) => {
            const isActive = idx === activeStudioIndex;
            return (
              <div
                key={studio.id}
                className={cn(
                  "absolute inset-0 transition-opacity duration-700 ease-in-out",
                  isActive ? "opacity-100 z-0" : "opacity-0 -z-10 pointer-events-none",
                )}
              >
                <img
                  src={studio.image}
                  alt={`${studio.city.fr} - ${studio.landmark}`}
                  className={cn(
                    "h-full w-full object-cover object-center transform transition-transform duration-[4000ms] ease-out will-change-transform",
                    isActive ? "scale-[1.04]" : "scale-100",
                  )}
                />
              </div>
            );
          })}

          {/* Haute Couture Soft Light Scrim: Preserves broad daylight, genuine facial warmth and iconic skylines */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#100E0C]/85 via-black/10 to-black/35 pointer-events-none" />
        </div>

        {/* ── Top-Left: Architectural Branding & Headline ── */}
        <div className="absolute top-20 sm:top-24 left-4 sm:left-8 lg:left-12 z-30 pointer-events-auto max-w-[320px] sm:max-w-xl">
          <div className="inline-flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-[9px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] sm:tracking-[0.24em] text-white/95">
              {c.eyebrow}
            </span>
          </div>
          <h1 className="mt-2 font-serif text-2xl sm:text-4xl lg:text-[3.2rem] font-light leading-[1.08] tracking-[-0.03em] text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.95)]">
            <span>{c.titlePart1}</span>
            <span className="font-serif italic font-normal text-white underline decoration-[#E5C696]/60 decoration-1 underline-offset-4">
              {c.titleItalic}
            </span>{" "}
            <span>{c.titlePart2}</span>
          </h1>
        </div>

        {/* ── Top-Right: Interactive Real City Switcher ── */}
        <div className="hidden md:flex absolute top-20 sm:top-24 right-4 sm:right-8 lg:right-12 z-30 pointer-events-auto items-center gap-1.5 rounded-full border border-white/20 bg-black/45 p-1.5 backdrop-blur-md text-white shadow-xl">
          {STUDIOS.map((st, idx) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setActiveStudioIndex(idx)}
              className={cn(
                "cursor-pointer rounded-full px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider transition",
                idx === activeStudioIndex
                  ? "bg-white text-black shadow-sm"
                  : "text-white/75 hover:text-white",
              )}
            >
              {st.city[lang] ?? st.city.fr}
            </button>
          ))}
          <span className="px-2 font-mono text-[10px] text-[#E5C696]">{activeTime}</span>
        </div>

        {/* ── Bottom Center Dock: Subtitle & 2 Clean Complementary CTAs ── */}
        <div className="relative z-20 pointer-events-none mx-auto flex min-h-[calc(100svh-5rem)] max-w-3xl flex-col items-center justify-end px-4 sm:px-6 pb-8 sm:pb-12 text-center">
          <div className="pointer-events-auto w-full max-w-xl flex flex-col items-center">
            <p className="text-sm sm:text-base leading-relaxed text-white/95 font-light drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
              {c.sub}
            </p>

            {/* 2 Clean, Non-Redundant Actions */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#quote"
                className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-7 text-sm font-semibold text-black shadow-[0_0_25px_rgba(255,255,255,0.3)] transition-all duration-300 hover:bg-white/95 hover:scale-[1.02] active:scale-[0.98]"
              >
                <Sparkles className="h-4 w-4 text-[#A67C40] shrink-0" />
                <span>{lang === "en" ? "Start my project" : lang === "vi" ? "Bắt đầu dự án" : lang === "ar" ? "ابدأ مشروعك" : lang === "ru" ? "Начать проект" : "Démarrer mon projet"}</span>
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1 text-black rtl:rotate-180" />
              </a>

              <a
                href="#services"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/40 bg-black/35 px-6 text-sm font-medium text-white backdrop-blur-md transition-all duration-300 hover:bg-white/15 hover:border-white/70"
              >
                <span>{c.scroll}</span>
                <ArrowRight className="h-4 w-4 text-white/80 rtl:rotate-180" />
              </a>
            </div>

            <p className="mt-4 font-mono text-[11px] text-white/80 drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
              {c.guarantee}
            </p>
          </div>
        </div>
      </section>

      {/* ── Pillars Ribbon (Moved below Hero to keep Hero 100% focused on immersion) ── */}
      <div className="relative z-30 border-y border-white/10 bg-[#120F0D]/95 backdrop-blur-md py-4 px-5 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-[1540px] flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-8 flex-1">
            {PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.label.fr} className="flex items-center gap-3 text-white/90">
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/20 bg-white/10 text-white shadow-sm">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-medium tracking-wide sm:text-[13px]">
                    {pillar.label[lang] ?? pillar.label.fr}
                  </span>
                </div>
              );
            })}
          </div>

          <a
            href="#services"
            className="hidden items-center gap-2 text-xs font-mono uppercase tracking-widest text-white/70 transition hover:text-white lg:inline-flex shrink-0"
          >
            <span>{c.scroll}</span>
            <span className="inline-block animate-bounce">↓</span>
          </a>
        </div>
      </div>
    </>
  );
}
