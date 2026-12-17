import { useState, useMemo } from "react";
import {
  ArrowRight,
  Globe,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Search,
  Star,
  TrendingUp,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useLang, type Lang } from "@/lib/i18n";
import { CONTACT } from "@/lib/content";
import { cn } from "@/lib/utils";

const CITIES = ["Paris", "Dubaï", "Genève", "Lyon", "Da Nang", "New York"];

const SECTORS = [
  {
    id: "resto",
    label: { fr: "Restaurant", en: "Restaurant", vi: "Nhà hàng", ar: "مطعم", ru: "Ресторан" },
    query: { fr: "Meilleur restaurant", en: "Best restaurant", vi: "Nhà hàng ngon", ar: "أفضل مطعم", ru: "Лучший ресторан" },
    yours: { fr: "Votre Restaurant", en: "Your Restaurant", vi: "Nhà hàng của bạn", ar: "مطعمك", ru: "Ваш ресторан" },
    comp2: "Bistrot Saint-Germain",
    comp3: "Le Relais Gourmand",
    calls: 190,
    routes: 340,
    clients: 45,
    defaultBasket: 85,
  },
  {
    id: "hotel",
    label: { fr: "Hôtel & Spa", en: "Hotel & Spa", vi: "Khách sạn & Spa", ar: "فندق وسبا", ru: "Отель и SPA" },
    query: { fr: "Boutique hôtel", en: "Boutique hotel", vi: "Khách sạn cao cấp", ar: "فندق فاخر", ru: "Бутик-отель" },
    yours: { fr: "Votre Hôtel & Spa", en: "Your Hotel & Spa", vi: "Khách sạn của bạn", ar: "فندقك", ru: "Ваш отель" },
    comp2: "Hôtel du Parc",
    comp3: "Maison Lumière",
    calls: 145,
    routes: 260,
    clients: 32,
    defaultBasket: 280,
  },
  {
    id: "clinic",
    label: { fr: "Clinique & Beauté", en: "Clinic & Beauty", vi: "Phòng khám & Làm đẹp", ar: "عيادة وتجميل", ru: "Клиника и бьюти" },
    query: { fr: "Clinique esthétique", en: "Aesthetic clinic", vi: "Thẩm mỹ viện", ar: "عيادة تجميل", ru: "Клиника эстетики" },
    yours: { fr: "Votre Clinique", en: "Your Clinic", vi: "Phòng khám của bạn", ar: "عيادتك", ru: "Ваша клиника" },
    comp2: "Institut Éclat",
    comp3: "Centre Médical Central",
    calls: 130,
    routes: 210,
    clients: 28,
    defaultBasket: 350,
  },
  {
    id: "immo",
    label: { fr: "Immobilier", en: "Real Estate", vi: "Bất động sản", ar: "عقارات", ru: "Недвижимость" },
    query: { fr: "Agence immobilière", en: "Real estate agency", vi: "Công ty bất động sản", ar: "وكالة عقارية", ru: "Агентство недвижимости" },
    yours: { fr: "Votre Agence", en: "Your Agency", vi: "Công ty của bạn", ar: "وكالتك", ru: "Ваше агентство" },
    comp2: "Prestige Immobilier",
    comp3: "Atelier Habitat",
    calls: 95,
    routes: 140,
    clients: 12,
    defaultBasket: 1200,
  },
  {
    id: "shop",
    label: { fr: "Commerce & Service", en: "Retail & Local", vi: "Cửa hàng & Dịch vụ", ar: "متجر وخدمات", ru: "Магазин и сервис" },
    query: { fr: "Boutique spécialisée", en: "Local specialist", vi: "Cửa hàng uy tín", ar: "متجر متخصص", ru: "Локальный бизнес" },
    yours: { fr: "Votre Établissement", en: "Your Business", vi: "Cửa hàng của bạn", ar: "نشاطك التجاري", ru: "Ваш бизнес" },
    comp2: "Maison Concurrente",
    comp3: "Atelier du Quartier",
    calls: 160,
    routes: 290,
    clients: 38,
    defaultBasket: 120,
  },
];

const COPY: Record<
  Lang,
  {
    eyebrow: string;
    title: string;
    sub: string;
    step1: string;
    step2: string;
    step3: string;
    cityPlaceholder: string;
    topBadge: string;
    openNow: string;
    callBtn: string;
    dirBtn: string;
    webBtn: string;
    invisibleNote: string;
    callsLabel: string;
    routesLabel: string;
    revLabel: string;
    perMonth: string;
    whyTitle: string;
    whyDesc: string;
    ctaPrimary: string;
    ctaSecondary: string;
  }
> = {
  fr: {
    eyebrow: "SIMULATEUR GOOGLE MAPS · TOP 3 LOCAL",
    title: "Voyez ce que la 1ère place Google Maps vous rapporte.",
    sub: "Choisissez votre activité, votre ville et votre panier moyen : le simulateur calcule votre potentiel réel en direct.",
    step1: "1. Votre secteur",
    step2: "2. Votre ville",
    step3: "3. Panier moyen par client",
    cityPlaceholder: "Ou tapez votre ville...",
    topBadge: "N°1 · TOP 3 GOOGLE MAPS",
    openNow: "Ouvert · Réponse rapide",
    callBtn: "Appeler",
    dirBtn: "Itinéraire",
    webBtn: "Site Web",
    invisibleNote: "En dessous du Top 3, 75 % des clients ne vous voient jamais.",
    callsLabel: "Appels directs / mois",
    routesLabel: "Itinéraires GPS / mois",
    revLabel: "Chiffre d'affaires potentiel",
    perMonth: "/ mois",
    whyTitle: "Pourquoi le Top 3 change tout ?",
    whyDesc: "3 clients sur 4 cliquent uniquement sur les 3 premiers résultats Google Maps. Passer N°1 capte des clients prêts à acheter aujourd'hui, sans payer de publicité au clic.",
    ctaPrimary: "Passer dans le Top 3 sur WhatsApp",
    ctaSecondary: "Voir l'offre Google Maps",
  },
  en: {
    eyebrow: "GOOGLE MAPS SIMULATOR · LOCAL TOP 3",
    title: "See what ranking #1 on Google Maps brings you.",
    sub: "Select your industry, city and average order value to estimate your real local revenue upside.",
    step1: "1. Your industry",
    step2: "2. Your city",
    step3: "3. Average client value",
    cityPlaceholder: "Or type your city...",
    topBadge: "#1 · GOOGLE MAPS TOP 3",
    openNow: "Open now · Fast reply",
    callBtn: "Call",
    dirBtn: "Directions",
    webBtn: "Website",
    invisibleNote: "Below Top 3, 75% of local buyers never scroll down to see you.",
    callsLabel: "Direct calls / month",
    routesLabel: "GPS directions / month",
    revLabel: "Estimated extra revenue",
    perMonth: "/ mo",
    whyTitle: "Why Top 3 changes everything",
    whyDesc: "3 out of 4 local customers click only the top 3 Google Maps listings. Ranking #1 brings high-intent buyers every day without paying per ad click.",
    ctaPrimary: "Claim Top 3 on WhatsApp",
    ctaSecondary: "Explore Google Maps offer",
  },
  vi: {
    eyebrow: "MÔ PHỎNG GOOGLE MAPS · TOP 3 ĐỊA PHƯƠNG",
    title: "Xem vị trí Top 1 Google Maps mang lại bao nhiêu khách.",
    sub: "Chọn ngành nghề, thành phố và giá trị đơn trung bình để ước tính doanh thu tăng thêm mỗi tháng.",
    step1: "1. Ngành nghề",
    step2: "2. Thành phố",
    step3: "3. Giá trị đơn trung bình",
    cityPlaceholder: "Hoặc nhập thành phố...",
    topBadge: "TOP 1 · GOOGLE MAPS",
    openNow: "Đang mở cửa",
    callBtn: "Gọi ngay",
    dirBtn: "Chỉ đường",
    webBtn: "Website",
    invisibleNote: "Ngoài Top 3, 75% khách hàng không bao giờ cuộn xuống để thấy bạn.",
    callsLabel: "Cuộc gọi / tháng",
    routesLabel: "Lượt chỉ đường / tháng",
    revLabel: "Doanh thu ước tính thêm",
    perMonth: "/ tháng",
    whyTitle: "Vì sao Top 3 tạo ra khác biệt?",
    whyDesc: "3/4 khách tìm kiếm chỉ bấm vào 3 kết quả đầu tiên trên Google Maps. Lên Top 1 giúp đón khách có nhu cầu thực mỗi ngày mà không tốn tiền quảng cáo.",
    ctaPrimary: "Đưa doanh nghiệp lên Top 3",
    ctaSecondary: "Xem gói Google Maps",
  },
  ar: {
    eyebrow: "محاكي خرائط GOOGLE · صدارة TOP 3",
    title: "شاهد ما تحققه لك المرتبة الأولى في Google Maps.",
    sub: "اختر نشاطك ومدينتك ومتوسط قيمة العميل لحساب العائد الشهري المتوقع مباشرة.",
    step1: "1. نشاطك التجاري",
    step2: "2. مدينتك",
    step3: "3. متوسط قيمة العميل",
    cityPlaceholder: "أو اكتب مدينتك...",
    topBadge: "المرتبة #1 · TOP 3",
    openNow: "مفتوح الآن",
    callBtn: "اتصال",
    dirBtn: "الاتجاهات",
    webBtn: "الموقع",
    invisibleNote: "خارج المراكز الثلاثة الأولى، 75% من العملاء لا يرون نشاطك أبدًا.",
    callsLabel: "مكالمات مباشرة / شهر",
    routesLabel: "طلبات اتجاهات / شهر",
    revLabel: "الإيراد الشهري المتوقع",
    perMonth: "/ شهر",
    whyTitle: "لماذا يغيّر Top 3 كل شيء؟",
    whyDesc: "3 من كل 4 عملاء يختارون من أول 3 نتائج فقط. تصدّر النتائج يجلب عملاء جاهزين للشراء يوميًا دون إعلانات مدفوعة.",
    ctaPrimary: "تصدّر Top 3 عبر واتساب",
    ctaSecondary: "عرض باقة Google Maps",
  },
  ru: {
    eyebrow: "СИМУЛЯТОР GOOGLE MAPS · ТОП-3",
    title: "Узнайте, сколько клиентов приносит 1-е место в Google Maps.",
    sub: "Выберите сферу, город и средний чек — симулятор сразу рассчитает ваш потенциал выручки.",
    step1: "1. Ваша сфера",
    step2: "2. Ваш город",
    step3: "3. Средний чек клиента",
    cityPlaceholder: "Или введите город...",
    topBadge: "№1 · ТОП-3 GOOGLE MAPS",
    openNow: "Открыто сейчас",
    callBtn: "Позвонить",
    dirBtn: "Маршрут",
    webBtn: "Сайт",
    invisibleNote: "Ниже Топ-3 вас не видят 75% локальных клиентов.",
    callsLabel: "Звонков в месяц",
    routesLabel: "Маршрутов в месяц",
    revLabel: "Потенциал доп. выручки",
    perMonth: "/ мес",
    whyTitle: "Почему Топ-3 решает всё?",
    whyDesc: "3 из 4 клиентов выбирают только среди первых трёх компаний на карте. 1-е место даёт горячих клиентов каждый день без оплаты за клики.",
    ctaPrimary: "Выйти в Топ-3 через WhatsApp",
    ctaSecondary: "Смотреть тариф Google Maps",
  },
};

export function GoogleMapsShowcase() {
  const { lang, price } = useLang();
  const c = COPY[lang] ?? COPY.fr;
  const [sectorId, setSectorId] = useState("resto");
  const [city, setCity] = useState("Paris");
  const [customCity, setCustomCity] = useState("");
  const [basketEur, setBasketEur] = useState(85);

  const sector = useMemo(
    () => SECTORS.find((s) => s.id === sectorId) ?? SECTORS[0],
    [sectorId],
  );
  const activeCity = customCity.trim() || city;
  const estRevenueEur = sector.clients * basketEur;

  const waUrl = `${CONTACT.whatsapp}?text=${encodeURIComponent(
    `XR Agency — Google Maps Top 3 (${sector.label.fr} à ${activeCity}, panier moyen ${price(basketEur)})`,
  )}`;

  return (
    <section
      id="maps-simulator"
      dir={lang === "ar" ? "rtl" : "ltr"}
      className="border-t border-[#1A1815]/10 bg-[#FAF8F5] py-20 text-[#171613] sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Header */}
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2.5">
            <span className="h-px w-8 bg-[#A67C40]" />
            <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#A67C40]">
              {c.eyebrow}
            </span>
          </div>
          <h2 className="mt-3 font-serif text-3xl font-medium leading-[1.08] tracking-[-0.02em] text-[#171613] sm:text-5xl">
            {c.title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-[#5C554B]">{c.sub}</p>
        </div>

        {/* Big Interactive Control Bar */}
        <div className="mt-10 rounded-[24px] border border-[#E5DED2] bg-white p-6 shadow-sm sm:p-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* 1. Sector */}
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8C8274]">
                {c.step1}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {SECTORS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setSectorId(s.id);
                      setBasketEur(s.defaultBasket);
                    }}
                    className={cn(
                      "cursor-pointer rounded-full px-4 py-2 text-sm font-medium transition",
                      sectorId === s.id
                        ? "bg-[#171613] text-white shadow-sm"
                        : "border border-[#E5DED2] bg-[#FAF8F5] text-[#3A352F] hover:border-[#A67C40]",
                    )}
                  >
                    {s.label[lang] ?? s.label.fr}
                  </button>
                ))}
              </div>
            </div>

            {/* 2. City */}
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8C8274]">
                {c.step2}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {CITIES.map((ct) => (
                  <button
                    key={ct}
                    type="button"
                    onClick={() => {
                      setCity(ct);
                      setCustomCity("");
                    }}
                    className={cn(
                      "cursor-pointer rounded-full px-3.5 py-2 text-sm font-medium transition",
                      !customCity && city === ct
                        ? "bg-[#171613] text-white"
                        : "border border-[#E5DED2] bg-[#FAF8F5] text-[#3A352F] hover:border-[#A67C40]",
                    )}
                  >
                    {ct}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={customCity}
                onChange={(e) => setCustomCity(e.target.value)}
                placeholder={c.cityPlaceholder}
                className="mt-3 h-10 w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F5] px-4 text-sm text-[#171613] placeholder:text-[#8C8274] outline-none focus:border-[#171613]"
              />
            </div>

            {/* 3. Average Basket Slider */}
            <div className="lg:col-span-3 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8C8274]">
                  {c.step3}
                </p>
                <p className="mt-2 font-serif text-3xl font-semibold text-[#171613]">
                  {price(basketEur)}
                </p>
              </div>
              <div className="mt-4">
                <input
                  type="range"
                  min={30}
                  max={1500}
                  step={10}
                  value={basketEur}
                  onChange={(e) => setBasketEur(Number(e.target.value))}
                  className="w-full accent-[#A67C40] cursor-pointer"
                />
                <div className="mt-1 flex justify-between font-mono text-xs text-[#8C8274]">
                  <span>{price(30)}</span>
                  <span>{price(1500)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Giant Side-by-Side Visual Preview & Live ROI */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* LEFT: BIG, CRYSTAL-CLEAR GOOGLE MAPS TOP 3 PREVIEW */}
          <div className="rounded-[24px] border border-[#E5DED2] bg-white p-6 shadow-md sm:p-8 lg:col-span-7">
            {/* Search Bar */}
            <div className="flex items-center gap-3 rounded-full border border-[#E5DED2] bg-[#FAF8F5] px-5 py-3">
              <Search className="h-5 w-5 shrink-0 text-[#A67C40]" />
              <span className="truncate text-base font-medium text-[#171613]">
                {sector.query[lang] ?? sector.query.fr}{" "}
                <strong className="text-[#A67C40]">{activeCity}</strong>
              </span>
            </div>

            {/* Result #1 — YOUR BUSINESS (BIG & HIGHLIGHTED) */}
            <div className="mt-6 rounded-2xl border-2 border-[#A67C40] bg-[#FAF6F0]/70 p-5 sm:p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#171613] px-3.5 py-1 font-mono text-xs font-bold text-[#E5C696]">
                  <MapPin className="h-3.5 w-3.5" />
                  {c.topBadge}
                </span>
                <span className="text-xs font-semibold text-emerald-700">{c.openNow}</span>
              </div>

              <h3 className="mt-3 font-serif text-2xl font-semibold text-[#171613] sm:text-3xl">
                {sector.yours[lang] ?? sector.yours.fr} — {activeCity}
              </h3>

              <div className="mt-2 flex items-center gap-2 text-sm font-semibold text-[#171613]">
                <span>4,9</span>
                <span className="flex items-center gap-0.5 text-amber-500">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </span>
                <span className="font-normal text-[#5C554B]">(340+ avis vérifiés)</span>
              </div>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#171613] px-4 py-2 text-xs font-semibold text-white">
                  <Phone className="h-3.5 w-3.5 text-[#E5C696]" />
                  {c.callBtn}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#D5CEC2] bg-white px-4 py-2 text-xs font-semibold text-[#171613]">
                  <Navigation className="h-3.5 w-3.5 text-[#A67C40]" />
                  {c.dirBtn}
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#D5CEC2] bg-white px-4 py-2 text-xs font-semibold text-[#171613]">
                  <Globe className="h-3.5 w-3.5 text-[#A67C40]" />
                  {c.webBtn}
                </span>
              </div>
            </div>

            {/* Results #2 & #3 — Competitors dimmed */}
            <div className="mt-4 space-y-3">
              {[
                { rank: "#2", name: sector.comp2, rating: "4,3", reviews: 84 },
                { rank: "#3", name: sector.comp3, rating: "4,1", reviews: 52 },
              ].map((comp) => (
                <div
                  key={comp.rank}
                  className="flex items-center justify-between rounded-xl border border-[#EFEAE1] bg-[#FAF8F5]/70 px-5 py-3.5 opacity-70"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#3A352F]">
                      {comp.rank} · {comp.name} ({activeCity})
                    </p>
                    <p className="mt-0.5 text-xs text-[#8C8274]">
                      {comp.rating} ★ ({comp.reviews} avis)
                    </p>
                  </div>
                  <MapPin className="h-4 w-4 text-[#B5ACA0]" />
                </div>
              ))}
            </div>

            <p className="mt-5 text-xs font-medium text-[#8C8274]">{c.invisibleNote}</p>
          </div>

          {/* RIGHT: BIG PEDAGOGICAL ROI DASHBOARD */}
          <div className="flex flex-col justify-between rounded-[24px] border border-[#D8B788]/30 bg-[#12100D] p-6 text-white shadow-xl sm:p-8 lg:col-span-5">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E5C696]/30 bg-[#E5C696]/10 px-3.5 py-1 text-xs font-semibold text-[#E5C696]">
                <TrendingUp className="h-3.5 w-3.5" />
                <span>{activeCity} · {sector.label[lang] ?? sector.label.fr}</span>
              </div>

              <div className="mt-6 border-b border-white/10 pb-6">
                <p className="text-xs font-medium uppercase tracking-wider text-white/60">
                  {c.revLabel}
                </p>
                <p className="mt-2 font-serif text-4xl font-semibold text-[#E5C696] sm:text-5xl">
                  +{price(estRevenueEur)}{" "}
                  <span className="font-sans text-base font-normal text-white/65">
                    {c.perMonth}
                  </span>
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="font-serif text-3xl font-semibold text-white">+{sector.calls}</p>
                  <p className="mt-1 text-xs text-white/70">{c.callsLabel}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="font-serif text-3xl font-semibold text-white">+{sector.routes}</p>
                  <p className="mt-1 text-xs text-white/70">{c.routesLabel}</p>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <h4 className="text-sm font-semibold text-[#E5C696]">{c.whyTitle}</h4>
                <p className="mt-2 text-sm leading-relaxed text-white/80">{c.whyDesc}</p>
              </div>
            </div>

            <div className="mt-8 space-y-3">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#E5C696] px-6 text-sm font-bold text-[#14110E] transition hover:bg-[#F2D7B0]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>{c.ctaPrimary}</span>
              </a>
              <Link
                to={"/services/maps" as any}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                <span>{c.ctaSecondary}</span>
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
