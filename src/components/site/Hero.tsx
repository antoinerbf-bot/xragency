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
  mobileImage: string;
  focalClass: string;
  role: Record<Lang, string>;
  description: Record<Lang, string>;
}

const STUDIOS: StudioScene[] = [
  {
    id: "paris",
    city: { fr: "Paris", en: "Paris", vi: "Paris", ar: "باريس", ru: "Париж" },
    landmark: "Tour Eiffel & Trocadéro · Paris",
    country: { fr: "France", en: "France", vi: "Pháp", ar: "فرنسا", ru: "Франция" },
    timezone: "Europe/Paris",
    image: "/photos/paris.webp?v=24",
    mobileImage: "/photos/paris-mobile.webp?v=24",
    focalClass: "object-[center_35%] sm:object-[center_42%]",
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
    landmark: "Burj Al Arab & Burj Khalifa · Dubaï",
    country: { fr: "Émirats arabes unis", en: "UAE", vi: "UAE", ar: "الإمارات", ru: "ОАЭ" },
    timezone: "Asia/Dubai",
    image: "/photos/dubai.webp?v=24",
    mobileImage: "/photos/dubai-mobile.webp?v=24",
    focalClass: "object-[center_42%] sm:object-[48%_52%]",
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
    landmark: "5th Avenue · États-Unis",
    country: { fr: "États-Unis", en: "USA", vi: "Hoa Kỳ", ar: "أمريكا", ru: "США" },
    timezone: "America/New_York",
    image: "/photos/newyork.webp?v=24",
    mobileImage: "/photos/newyork-mobile.webp?v=24",
    focalClass: "object-[center_50%] sm:object-[center_48%]",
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
    id: "london",
    city: { fr: "Londres", en: "London", vi: "London", ar: "لندن", ru: "Лондон" },
    landmark: "Tower Bridge & Tamise · Londres",
    country: { fr: "Royaume-Uni", en: "United Kingdom", vi: "Vương quốc Anh", ar: "المملكة المتحدة", ru: "Великобритания" },
    timezone: "Europe/London",
    image: "/photos/london.webp?v=24",
    mobileImage: "/photos/london-mobile.webp?v=24",
    focalClass: "object-[36%_65%] sm:object-[center_62%]",
    role: {
      fr: "Stratégie & Architecture Web Europe",
      en: "European Strategy & Web Architecture",
      vi: "Chiến lược & Kiến trúc Web Châu Âu",
      ar: "الاستراتيجية وهندسة الويب في أوروبا",
      ru: "Европейская стратегия и веб-архитектура",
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
    id: "switzerland",
    city: { fr: "Lucerne", en: "Lucerne", vi: "Lucerne", ar: "لوسيرن", ru: "Люцерн" },
    landmark: "Lac & Alpes · Suisse",
    country: { fr: "Suisse", en: "Switzerland", vi: "Thụy Sĩ", ar: "سويسرا", ru: "Швейцария" },
    timezone: "Europe/Zurich",
    image: "/photos/switzerland.webp?v=24",
    mobileImage: "/photos/switzerland-mobile.webp?v=24",
    focalClass: "object-[32%_42%] sm:object-[center_45%]",
    role: {
      fr: "Excellence & Précision Suisse",
      en: "Swiss Precision & Luxury Digital",
      vi: "Chuẩn mực & Độ chính xác Thụy Sĩ",
      ar: "الدقة والتميز السويسري",
      ru: "Швейцарская точность и премиум-диджитал",
    },
    description: {
      fr: "Sites haute couture, branding et acquisition qualifiée pour Genève, Zurich et la Romandie.",
      en: "Haute couture websites, branding and qualified acquisition for Geneva and Zurich.",
      vi: "Website cao cấp và nhận diện thương hiệu cho thị trường Thụy Sĩ.",
      ar: "مواقع فاخرة وهوية تجارية لسوق سويسرا.",
      ru: "Премиальные сайты и брендинг для Швейцарии.",
    },
  },
  {
    id: "sydney",
    city: { fr: "Sydney", en: "Sydney", vi: "Sydney", ar: "سيدني", ru: "Сидней" },
    landmark: "Opéra de Sydney · Australie",
    country: { fr: "Australie", en: "Australia", vi: "Úc", ar: "أستراليا", ru: "Австралия" },
    timezone: "Australia/Sydney",
    image: "/photos/sydney.webp?v=24",
    mobileImage: "/photos/sydney-mobile.webp?v=24",
    focalClass: "object-[center_48%] sm:object-[center_45%]",
    role: {
      fr: "Hub Digital Asie-Pacifique",
      en: "Asia-Pacific Digital Hub",
      vi: "Trung tâm số Châu Á - Thái Bình Dương",
      ar: "المركز الرقمي لآسيا والمحيط الهادئ",
      ru: "Цифровой хаб Азиатско-Тихоокеанского региона",
    },
    description: {
      fr: "Plateformes digitales haute couture, branding et expansion en Asie-Pacifique.",
      en: "Haute couture digital platforms, branding and Asia-Pacific expansion.",
      vi: "Nền tảng số cao cấp, thương hiệu và mở rộng Châu Á - Thái Bình Dương.",
      ar: "منصات رقمية فاخرة وتوسع في آسيا والمحيط الهادئ.",
      ru: "Премиальные платформы и масштабирование в АТР.",
    },
  },
  {
    id: "tokyo",
    city: { fr: "Mont Fuji", en: "Mount Fuji", vi: "Núi Phú Sĩ", ar: "جبل فوجي", ru: "Фудзи" },
    landmark: "Mont Fuji & Cerisiers · Japon",
    country: { fr: "Japon", en: "Japan", vi: "Nhật Bản", ar: "اليابان", ru: "Япония" },
    timezone: "Asia/Tokyo",
    image: "/photos/tokyo.webp?v=24",
    mobileImage: "/photos/tokyo-mobile.webp?v=24",
    focalClass: "object-[center_80%] sm:object-[center_78%]",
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
    city: { fr: "Hanoï", en: "Hanoi", vi: "Hà Nội", ar: "هانوي", ru: "Ханой" },
    landmark: "Hanoï · Vietnam",
    country: { fr: "Vietnam", en: "Vietnam", vi: "Việt Nam", ar: "فيتنام", ru: "Вьетнам" },
    timezone: "Asia/Ho_Chi_Minh",
    image: "/photos/hochiminh.webp?v=24",
    mobileImage: "/photos/hochiminh-mobile.webp?v=24",
    focalClass: "object-[46%_45%] sm:object-[center_45%]",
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
  const [isPaused, setIsPaused] = useState<boolean>(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveStudioIndex((prev) => (prev + 1) % STUDIOS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const activeStudio = STUDIOS[activeStudioIndex];
  const activeTime = useCityTime(activeStudio.timezone);

  return (
    <>
      <section
        id="hero"
        aria-label="XR Agency Hero"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="xr-hero-refined relative isolate flex min-h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#100E0C] px-4 pt-20 pb-6 text-[#FAF7F2] sm:px-8 sm:pt-24 sm:pb-8 lg:px-10"
      >
        {/* ── Background: 100% Real Natural Daylight Landmark Photographs (Optimized WebP) ── */}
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
                <picture className="block h-full w-full">
                  <source media="(max-width: 767px)" srcSet={studio.mobileImage} type="image/webp" />
                  <img
                    src={studio.image}
                    alt={`${studio.city.fr} - ${studio.landmark}`}
                    loading={idx === 0 ? "eager" : "lazy"}
                    decoding={idx === 0 ? "sync" : "async"}
                    className={cn(
                      "h-full w-full object-cover transform transition-transform duration-[4500ms] ease-out will-change-transform",
                      studio.focalClass,
                      isActive ? "scale-[1.03]" : "scale-100",
                    )}
                  />
                </picture>
              </div>
            );
          })}

          {/* Clean top & bottom scrim + soft top-left readability halo so headline stays 100% legible on bright skies (e.g. Mount Fuji) */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/62 pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_62%_44%_at_18%_14%,rgba(0,0,0,0.58)_0%,rgba(0,0,0,0.22)_55%,transparent_80%)] pointer-events-none" />
        </div>

        {/* ── Top Row: Sleek Compact Header (Unobstructed 85%+ Photo View) ── */}
        <div className="relative z-20 mx-auto flex w-full max-w-[1540px] flex-col-reverse gap-2.5 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-md">
            <div className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-white/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                {c.eyebrow}
              </span>
            </div>
            <h1 className="mt-1.5 font-serif text-2xl sm:text-3xl lg:text-[2.45rem] font-light leading-[1.08] tracking-[-0.02em] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)]">
              <span>{c.titlePart1}</span>
              <span className="font-serif italic font-normal text-white underline decoration-[#E5C696]/70 decoration-1 underline-offset-4">
                {c.titleItalic}
              </span>{" "}
              <span>{c.titlePart2}</span>
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setActiveStudioIndex((prev) => (prev + 1) % STUDIOS.length)}
            className="inline-flex w-fit shrink-0 cursor-pointer items-center gap-2.5 self-start rounded-full border border-white/25 bg-black/45 px-4 py-2 backdrop-blur-md text-white shadow-lg transition hover:border-white/50 hover:bg-black/60"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white">
              {activeStudio.city[lang] ?? activeStudio.city.fr}
            </span>
            <span className="hidden sm:inline font-mono text-[11px] text-white/70">
              · {activeStudio.country[lang] ?? activeStudio.country.fr}
            </span>
            <span className="font-mono text-[11px] font-medium text-[#E5C696]">{activeTime}</span>
          </button>
        </div>

        {/* ── Bottom Center Dock: Ultra-Clean 1-Line Subtitle & 2 Balanced CTAs ── */}
        <div className="relative z-20 mx-auto mt-auto flex w-full max-w-lg flex-col items-center pt-16 text-center">
          <p className="text-sm sm:text-base font-medium text-white/95 drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
            {lang === "en"
              ? "Bespoke websites, branding & acquisition built to convert."
              : lang === "vi"
                ? "Thiết kế web, thương hiệu và tăng trưởng khách hàng."
                : lang === "ar"
                  ? "مواقع مخصصة وهوية تجارية مصممة لزيادة مبيعاتك."
                  : lang === "ru"
                    ? "Сайты под ключ, брендинг и привлечение клиентов."
                    : "Sites web sur mesure, branding et acquisition conçus pour vendre."}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#commerce"
              className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-7 text-sm font-semibold text-black shadow-[0_8px_30px_rgba(0,0,0,0.3)] transition-all duration-300 hover:bg-white/95 hover:scale-[1.02] active:scale-[0.98]"
            >
              <Sparkles className="h-4 w-4 text-[#A67C40] shrink-0" />
              <span>{lang === "en" ? "Explore plans & pricing" : lang === "vi" ? "Xem gói và giá" : lang === "ar" ? "استعرض الخطط والأسعار" : lang === "ru" ? "Тарифы и цены" : "Voir les offres et tarifs"}</span>
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1 text-black rtl:rotate-180" />
            </a>

            <a
              href="#services"
              className="inline-flex h-12 items-center gap-2 rounded-full border border-white/45 bg-black/35 px-6 text-sm font-medium text-white backdrop-blur-md transition-all duration-300 hover:bg-white/15 hover:border-white/75"
            >
              <span>{c.scroll}</span>
              <ArrowRight className="h-4 w-4 text-white/85 rtl:rotate-180" />
            </a>
          </div>

          {/* Discreet clickable destination dots */}
          <div className="mt-5 flex items-center justify-center gap-1.5" role="tablist" aria-label="Destinations">
            {STUDIOS.map((studio, idx) => {
              const active = idx === activeStudioIndex;
              return (
                <button
                  key={studio.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={studio.city[lang] ?? studio.city.fr}
                  onClick={() => setActiveStudioIndex(idx)}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300 cursor-pointer",
                    active ? "w-7 bg-[#E5C696]" : "w-1.5 bg-white/45 hover:bg-white/80",
                  )}
                />
              );
            })}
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
