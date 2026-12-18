import { useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  Globe,
  Hotel,
  Layers,
  MapPin,
  MessageCircle,
  Palette,
  Search,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Stethoscope,
  UtensilsCrossed,
} from "lucide-react";
import { useLang, type Lang } from "@/lib/i18n";
import { CONTACT } from "@/lib/content";
import { cn } from "@/lib/utils";

const T = (lang: Lang, m: Record<Lang, string>) => m[lang] ?? m.fr;

const SECTORS = [
  { id: "restaurant", icon: UtensilsCrossed, label: { fr: "Restaurant & Café", en: "Restaurant & Café", vi: "Nhà hàng & Café", ar: "مطعم ومقهى", ru: "Ресторан и кафе" } },
  { id: "hospitality", icon: Hotel, label: { fr: "Hôtel & Spa", en: "Hotel & Spa", vi: "Khách sạn & Spa", ar: "فندق وسبا", ru: "Отель и SPA" } },
  { id: "health", icon: Stethoscope, label: { fr: "Clinique & Beauté", en: "Clinic & Beauty", vi: "Phòng khám & Làm đẹp", ar: "عيادة وتجميل", ru: "Клиника и бьюти" } },
  { id: "realestate", icon: Building2, label: { fr: "Immobilier", en: "Real Estate", vi: "Bất động sản", ar: "عقارات", ru: "Недвижимость" } },
  { id: "ecommerce", icon: ShoppingBag, label: { fr: "E-commerce & Boutique", en: "E-commerce & Retail", vi: "Thương mại điện tử", ar: "متجر إلكتروني", ru: "Интернет-магазин" } },
  { id: "business", icon: Briefcase, label: { fr: "Cabinet & Services", en: "Agency & Advisory", vi: "Dịch vụ & Tư vấn", ar: "استشارات وأعمال", ru: "Услуги и консалтинг" } },
] as const;

const GOALS = [
  {
    id: "sell_site",
    recommended: ["websites", "maps"],
    title: { fr: "Avoir un site qui attire et vend", en: "Get a website that sells", vi: "Có website thu hút và bán hàng", ar: "موقع يجذب العملاء ويبيع", ru: "Сайт, который продаёт" },
    desc: { fr: "Vitrine, réservation ou e-commerce rapide sur téléphone.", en: "Fast mobile-first showcase, booking or store.", vi: "Website nhanh, chuẩn di động, tăng đơn hàng.", ar: "موقع سريع ومتجاوب لزيادة المبيعات.", ru: "Быстрый сайт с высокой конверсией." },
  },
  {
    id: "top_maps",
    recommended: ["maps", "seo"],
    title: { fr: "Être N°1 sur Google & Google Maps", en: "Rank #1 on Google & Maps", vi: "Lên Top 1 Google & Google Maps", ar: "تصدر Google وخرائط Google", ru: "Топ-1 в Google и на картах" },
    desc: { fr: "Capter les appels et trajets de votre ville chaque semaine.", en: "Capture local calls and directions every week.", vi: "Nhận cuộc gọi và khách địa phương mỗi ngày.", ar: "استقطاب المكالمات والعملاء المحليين يومياً.", ru: "Ежедневные звонки и визиты клиентов." },
  },
  {
    id: "brand_social",
    recommended: ["branding", "social"],
    title: { fr: "Sublimer mon image de marque", en: "Elevate my brand image", vi: "Nâng tầm hình ảnh thương hiệu", ar: "الارتقاء بهوية العلامة التجارية", ru: "Премиальный брендинг и соцсети" },
    desc: { fr: "Logo haute couture, charte et réseaux sociaux gérés clé en main.", en: "Bespoke logo, guidelines & managed social media.", vi: "Logo cao cấp, bộ nhận diện & quản trị mạng xã hội.", ar: "شعار فاخر وهوية بصرية وإدارة حسابات.", ru: "Логотип, фирменный стиль и соцсети." },
  },
  {
    id: "automate",
    recommended: ["crm", "websites"],
    title: { fr: "Tout centraliser & automatiser", en: "Automate & scale with a CRM", vi: "Tự động hóa & quản trị với CRM", ar: "أتمتة كاملة بنظام CRM مخصص", ru: "Автоматизация и свой CRM" },
    desc: { fr: "CRM 100 % votre propriété sans abonnement captif.", en: "100% owned custom CRM with zero recurring lock-in.", vi: "Phần mềm CRM sở hữu trọn đời, không phí ẩn.", ar: "نظام CRM مملوك لك 100% بدون اشتراكات.", ru: "Своя CRM-система без ежемесячной платы." },
  },
] as const;

const SERVICES_LIST = [
  { id: "websites", icon: Globe, once: 499, month: 0, label: { fr: "Site Web Sur-Mesure", en: "Bespoke Website", vi: "Website Thiết Kế Riêng", ar: "موقع إلكتروني مخصص", ru: "Сайт под ключ" }, benefit: { fr: "Livré en 10–15 jours · Mobile-first", en: "Delivered in 10–15 days · Mobile-first", vi: "Bàn giao 10–15 ngày · Chuẩn di động", ar: "تسليم خلال 10-15 يوماً", ru: "Запуск за 10–15 дней" } },
  { id: "maps", icon: MapPin, once: 999, month: 0, label: { fr: "Google Maps Top 3 (Garanti 1 an)", en: "Google Maps Top 3 (1-Yr Guarantee)", vi: "Google Maps Top 3 (Bảo hành 1 năm)", ar: "خرائط Google Top 3 (ضمان عام)", ru: "Google Maps Топ-3 (гарантия 1 год)" }, benefit: { fr: "+150 appels & trajets locaux / mois", en: "+150 local calls & routes / month", vi: "+150 cuộc gọi & chỉ đường / tháng", ar: "+150 اتصال محلي شهرياً", ru: "+150 звонков и визитов в месяц" } },
  { id: "branding", icon: Palette, once: 199, month: 0, label: { fr: "Branding & Identité Visuelle", en: "Branding & Visual Identity", vi: "Thương hiệu & Nhận diện", ar: "الهوية البصرية والشعار", ru: "Брендинг и логотип" }, benefit: { fr: "Logo + Charte + Fichiers 300 DPI", en: "Logo + Brand Book + 300 DPI Files", vi: "Logo + Bộ nhận diện + File in ấn", ar: "شعار + دليل هوية + ملفات طباعة", ru: "Логотип + брендбук + исходники" } },
  { id: "seo", icon: Search, once: 0, month: 299, label: { fr: "SEO Google Organique", en: "Google Organic SEO", vi: "SEO Google Tự nhiên", ar: "سيو Google العضوي", ru: "Органическое SEO Google" }, benefit: { fr: "Trafic durable sans budget pub", en: "Sustainable traffic with zero ad spend", vi: "Khách tự nhiên bền vững mỗi tháng", ar: "زيارات مستدامة بدون إعلانات مدفوعة", ru: "Стабильный трафик без рекламы" } },
  { id: "social", icon: Share2, once: 0, month: 399, label: { fr: "Social Media Clé en Main", en: "Managed Social Media", vi: "Quản trị Mạng Xã Hội", ar: "إدارة التواصل الاجتماعي", ru: "Ведение соцсетей под ключ" }, benefit: { fr: "Instagram, TikTok & LinkedIn gérés", en: "Instagram, TikTok & LinkedIn managed", vi: "Quản trị trọn gói Instagram & TikTok", ar: "إدارة كاملة لحساباتك شهرياً", ru: "Контент и рост аудитории" } },
  { id: "webcare", icon: ShieldCheck, once: 0, month: 29, label: { fr: "WebCare & Sécurité 24/7", en: "WebCare & 24/7 Security", vi: "Bảo trì & Bảo mật 24/7", ar: "صيانة وأمان 24/7", ru: "Поддержка и защита 24/7" }, benefit: { fr: "Sauvegardes, mises à jour & SSL", en: "Backups, updates & SSL monitoring", vi: "Sao lưu, cập nhật & bảo mật mỗi ngày", ar: "نسخ احتياطي وتحديثات مستمرة", ru: "Бэкапы, SSL и мониторинг 24/7" } },
  { id: "crm", icon: Layers, once: 1490, month: 0, label: { fr: "CRM & Logiciel Métier Cédé", en: "100% Owned Custom CRM", vi: "CRM Thiết Kế Riêng Trọn Đời", ar: "نظام CRM مخصص مملوك بالكامل", ru: "Своя CRM без абонплаты" }, benefit: { fr: "Zéro abonnement mensuel captif", en: "Zero monthly SaaS lock-in", vi: "Không phí thuê bao hàng tháng", ar: "بدون اشتراكات شهرية متكررة", ru: "0 ₽ ежемесячных платежей" } },
  { id: "robotics", icon: Bot, once: 0, month: 0, label: { fr: "Robotique & IA Physique", en: "Autonomous Robotics & AI", vi: "Robot Tự Hành & AI", ar: "الروبوتات والذكاء الاصطناعي", ru: "Робототехника и ИИ" }, benefit: { fr: "Étude d'intégration sur devis", en: "Custom deployment audit", vi: "Khảo sát & triển khai riêng", ar: "دراسة دمج مخصصة", ru: "Интеграция под ключ" } },
] as const;

export function QuoteWizard() {
  const { lang, price } = useLang();
  const locale = (lang || "fr") as Lang;

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [sector, setSector] = useState<string>("restaurant");
  const [goal, setGoal] = useState<string>("sell_site");
  const [selected, setSelected] = useState<string[]>(["websites", "maps"]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const toggleService = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const totalOnce = selected.reduce((sum, id) => sum + (SERVICES_LIST.find((s) => s.id === id)?.once ?? 0), 0);
  const totalMonth = selected.reduce((sum, id) => sum + (SERVICES_LIST.find((s) => s.id === id)?.month ?? 0), 0);

  const selectedNames = selected
    .map((id) => T(locale, SERVICES_LIST.find((s) => s.id === id)?.label ?? SERVICES_LIST[0].label))
    .join(", ");

  const waMessage = encodeURIComponent(
    `Bonjour XR Agency ! Je souhaite une estimation & maquette gratuite.\n• Secteur : ${sector}\n• Services : ${selectedNames || "À définir"}\n• Estimation affichée : ${totalOnce > 0 ? price(totalOnce) : "Sur devis"}${totalMonth > 0 ? ` + ${price(totalMonth)}/mois` : ""}${name ? `\n• Nom : ${name}` : ""}`,
  );
  const waUrl = `${CONTACT.whatsapp}?text=${waMessage}`;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || (!phone.trim() && !email.trim())) return;
    setSending(true);
    try {
      await fetch("/api/send-quote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          sector,
          goal,
          services: selected,
          totalOnceEur: totalOnce,
          totalMonthEur: totalMonth,
          lang: locale,
        }),
      });
      setSent(true);
    } catch {
      setSent(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <section
      id="quote"
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="relative border-t border-[#1A1815]/10 bg-[#FAF8F5] py-20 sm:py-28 text-[#1A1815] scroll-mt-16"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-8">
        {/* Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#C5A880]/50 bg-white px-4 py-1.5 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-[#A67C40]" />
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#8F6E3C]">
              {T(locale, { fr: "DEVIS INTERACTIF · 30 SECONDES", en: "INTERACTIVE QUOTE · 30 SECONDS", vi: "BÁO GIÁ TƯƠNG TÁC · 30 GIÂY", ar: "عرض سعر تفاعلي · 30 ثانية", ru: "ИНТЕРАКТИВНЫЙ РАСЧЁТ · 30 СЕК" })}
            </span>
          </div>
          <h2 className="mt-4 font-serif text-3xl sm:text-5xl font-medium tracking-[-0.025em] text-[#171613]">
            {T(locale, { fr: "Construisez votre projet en 4 clics.", en: "Build your project in 4 clicks.", vi: "Xây dựng dự án của bạn trong 4 bước.", ar: "صمّم مشروعك في 4 خطوات بسيطة.", ru: "Соберите свой проект за 4 шага." })}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-[#5C554B]">
            {T(locale, { fr: "Tarif transparent instantané et maquette interactive offerte — sans aucun engagement.", en: "Instant transparent pricing and free interactive mockup — zero commitment.", vi: "Báo giá minh bạch tức thì & tặng bản mẫu tương tác — không ràng buộc.", ar: "سعر شفاف فوري ونموذج تفاعلي مجاني — بدون أي التزام.", ru: "Мгновенная прозрачная смета и бесплатный макет без обязательств." })}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mt-8 mb-6 flex items-center justify-center gap-2">
          {([1, 2, 3, 4] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStep(s)}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold transition cursor-pointer",
                step === s
                  ? "bg-[#171613] text-white shadow-sm"
                  : step > s
                    ? "bg-[#E5C696]/35 text-[#171613]"
                    : "bg-[#EFEAE1] text-[#8C8274]",
              )}
            >
              {step > s ? <Check className="h-3.5 w-3.5 text-[#8F6E3C]" /> : <span>{s}</span>}
              <span className="hidden sm:inline">
                {s === 1
                  ? T(locale, { fr: "Activité", en: "Industry", vi: "Ngành", ar: "النشاط", ru: "Сфера" })
                  : s === 2
                    ? T(locale, { fr: "Objectif", en: "Goal", vi: "Mục tiêu", ar: "الهدف", ru: "Цель" })
                    : s === 3
                      ? T(locale, { fr: "Services", en: "Services", vi: "Dịch vụ", ar: "الخدمات", ru: "Услуги" })
                      : T(locale, { fr: "Estimation", en: "Estimate", vi: "Báo giá", ar: "العرض", ru: "Смета" })}
              </span>
            </button>
          ))}
        </div>

        {/* Main Card */}
        <div className="rounded-[2rem] border border-[#E5DED2] bg-white p-5 sm:p-8 lg:p-10 shadow-[0_24px_60px_-24px_rgba(23,22,19,0.14)]">
          {/* STEP 1 */}
          {step === 1 && (
            <div>
              <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#171613]">
                {T(locale, { fr: "1. Quel est votre secteur d'activité ?", en: "1. What is your industry?", vi: "1. Lĩnh vực kinh doanh của bạn?", ar: "1. ما هو مجال عملك؟", ru: "1. Ваша сфера бизнеса?" })}
              </h3>
              <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
                {SECTORS.map((item) => {
                  const Icon = item.icon;
                  const active = sector === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSector(item.id);
                        setStep(2);
                      }}
                      className={cn(
                        "flex flex-col items-start gap-3 rounded-2xl border p-4 sm:p-5 text-left transition-all duration-200 cursor-pointer hover:border-[#A67C40]",
                        active
                          ? "border-[#171613] bg-[#171613] text-white shadow-md"
                          : "border-[#E5DED2] bg-[#FAF8F5] text-[#171613]",
                      )}
                    >
                      <span className={cn("grid h-10 w-10 place-items-center rounded-xl", active ? "bg-white/15 text-[#E5C696]" : "bg-white text-[#A67C40] shadow-sm")}>
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="text-sm font-semibold leading-snug">{T(locale, item.label)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div>
              <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#171613]">
                {T(locale, { fr: "2. Quelle est votre priorité numéro 1 ?", en: "2. What is your #1 priority?", vi: "2. Mục tiêu ưu tiên số 1 của bạn?", ar: "2. ما هي أولويتك الأولى؟", ru: "2. Ваша главная цель?" })}
              </h3>
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {GOALS.map((g) => {
                  const active = goal === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setGoal(g.id);
                        setSelected([...g.recommended]);
                        setStep(3);
                      }}
                      className={cn(
                        "flex flex-col justify-between rounded-2xl border p-5 text-left transition-all cursor-pointer hover:border-[#A67C40]",
                        active
                          ? "border-[#171613] bg-[#171613] text-white shadow-md"
                          : "border-[#E5DED2] bg-[#FAF8F5] text-[#171613]",
                      )}
                    >
                      <div className="font-serif text-xl font-medium">{T(locale, g.title)}</div>
                      <p className={cn("mt-2 text-xs sm:text-sm leading-relaxed", active ? "text-white/80" : "text-[#5C554B]")}>
                        {T(locale, g.desc)}
                      </p>
                    </button>
                  );
                })}
              </div>
              <button type="button" onClick={() => setStep(1)} className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C554B] hover:text-[#171613] cursor-pointer">
                <ArrowLeft className="h-3.5 w-3.5" /> {T(locale, { fr: "Retour", en: "Back", vi: "Quay lại", ar: "رجوع", ru: "Назад" })}
              </button>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#171613]">
                    {T(locale, { fr: "3. Ajustez vos services recommandés", en: "3. Customize your recommended services", vi: "3. Tùy chỉnh dịch vụ đề xuất", ar: "3. عدّل الخدمات المقترحة لك", ru: "3. Настройте выбранные услуги" })}
                  </h3>
                  <p className="mt-1 text-xs sm:text-sm text-[#5C554B]">
                    {T(locale, { fr: "Cliquez pour ajouter ou retirer — le tarif s'actualise en direct.", en: "Tap to add or remove — pricing updates live.", vi: "Chạm để thêm hoặc bớt — giá cập nhật ngay.", ar: "اضغط للإضافة أو الإزالة — يتحدث السعر فوراً.", ru: "Нажимайте для выбора — цена обновляется сразу." })}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#171613] px-4 py-2.5 text-right text-white">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#E5C696]">
                    {T(locale, { fr: "Estimation en direct", en: "Live estimate", vi: "Ước tính", ar: "التقدير الفوري", ru: "Оценка" })}
                  </div>
                  <div className="font-mono text-lg font-bold">
                    {totalOnce > 0 ? price(totalOnce) : T(locale, { fr: "Sur devis", en: "Custom", vi: "Báo giá", ar: "مخصص", ru: "По запросу" })}
                    {totalMonth > 0 && <span className="text-xs font-normal text-white/75"> + {price(totalMonth)}/m</span>}
                  </div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SERVICES_LIST.map((svc) => {
                  const Icon = svc.icon;
                  const on = selected.includes(svc.id);
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => toggleService(svc.id)}
                      className={cn(
                        "flex items-center justify-between gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer",
                        on
                          ? "border-[#A67C40] bg-[#FAF6F0] shadow-sm"
                          : "border-[#E5DED2] bg-white hover:border-[#C5A880]",
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", on ? "bg-[#171613] text-[#E5C696]" : "bg-[#FAF8F5] text-[#8F6E3C]")}>
                          <Icon className="h-5 w-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-[#171613]">{T(locale, svc.label)}</div>
                          <div className="truncate text-xs text-[#6E655A]">{T(locale, svc.benefit)}</div>
                        </div>
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="font-mono text-xs font-bold text-[#171613]">
                          {svc.once > 0 ? price(svc.once) : svc.month > 0 ? `${price(svc.month)}/m` : "Devis"}
                        </div>
                        <span className={cn("mt-1 inline-grid h-5 w-5 place-items-center rounded-full border", on ? "border-[#171613] bg-[#171613] text-white" : "border-[#D5CEC2]")}>
                          {on && <Check className="h-3 w-3" />}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[#EFEAE1] pt-5">
                <button type="button" onClick={() => setStep(2)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C554B] hover:text-[#171613] cursor-pointer">
                  <ArrowLeft className="h-3.5 w-3.5" /> {T(locale, { fr: "Retour", en: "Back", vi: "Quay lại", ar: "رجوع", ru: "Назад" })}
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-[#171613] px-7 text-sm font-semibold text-white shadow-md transition hover:bg-black active:scale-[0.98] cursor-pointer"
                >
                  <span>{T(locale, { fr: "Valider mon estimation", en: "Get my estimate", vi: "Nhận báo giá ngay", ar: "احصل على العرض الآن", ru: "Получить смету" })}</span>
                  <ArrowRight className="h-4 w-4 text-[#E5C696] rtl:rotate-180" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4 */}
          {step === 4 && (
            <div>
              {sent ? (
                <div className="py-6 text-center">
                  <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-8 w-8" />
                  </div>
                  <h3 className="mt-4 font-serif text-3xl font-medium text-[#171613]">
                    {T(locale, { fr: "C'est envoyé ! Réponse garantie sous 24h.", en: "Sent! Guaranteed reply within 24h.", vi: "Đã gửi! Phản hồi trong 24 giờ.", ar: "تم الإرسال! نرد خلال 24 ساعة.", ru: "Отправлено! Ответ в течение 24ч." })}
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm text-[#5C554B]">
                    {T(locale, { fr: "Vous voulez accélérer ? Cliquez ci-dessous pour ouvrir directement votre récapitulatif sur WhatsApp.", en: "Want faster feedback? Open your summary directly on WhatsApp.", vi: "Muốn nhanh hơn? Nhắn trực tiếp qua WhatsApp ngay bên dưới.", ar: "تريد رداً أسرع؟ افتح ملخصك مباشرة على واتساب.", ru: "Хотите быстрее? Откройте заявку сразу в WhatsApp." })}
                  </p>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-emerald-600 px-7 text-sm font-semibold text-white shadow-md transition hover:bg-emerald-700"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>{T(locale, { fr: "Ouvrir sur WhatsApp direct", en: "Open on WhatsApp", vi: "Mở WhatsApp trực tiếp", ar: "افتح في واتساب", ru: "Открыть в WhatsApp" })}</span>
                  </a>
                </div>
              ) : (
                <form onSubmit={handleSubmit}>
                  <div className="rounded-2xl bg-[#171613] p-5 text-white flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="font-mono text-[10px] uppercase tracking-widest text-[#E5C696]">
                        {T(locale, { fr: "VOTRE RÉCAPITULATIF", en: "YOUR SUMMARY", vi: "TÓM TẮT DỰ ÁN", ar: "ملخص مشروعك", ru: "ВАШ ПРОЕКТ" })}
                      </span>
                      <div className="mt-1 text-sm font-medium text-white/90">{selectedNames || "Projet sur mesure"}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-2xl font-bold text-[#E5C696]">
                        {totalOnce > 0 ? price(totalOnce) : T(locale, { fr: "Sur devis", en: "Custom", vi: "Báo giá", ar: "مخصص", ru: "По запросу" })}
                      </div>
                      {totalMonth > 0 && <div className="font-mono text-xs text-white/75">+ {price(totalMonth)} / mois</div>}
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={T(locale, { fr: "Votre nom / entreprise *", en: "Your name / company *", vi: "Tên / Doanh nghiệp *", ar: "الاسم / الشركة *", ru: "Имя / компания *" })}
                      className="h-12 rounded-xl border border-[#D5CEC2] bg-[#FAF8F5] px-4 text-sm text-[#171613] outline-none focus:border-[#171613]"
                    />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={T(locale, { fr: "WhatsApp / Téléphone *", en: "WhatsApp / Phone *", vi: "Số điện thoại / Zalo *", ar: "واتساب / الهاتف *", ru: "Телефон / WhatsApp *" })}
                      className="h-12 rounded-xl border border-[#D5CEC2] bg-[#FAF8F5] px-4 text-sm text-[#171613] outline-none focus:border-[#171613]"
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={T(locale, { fr: "Email (optionnel)", en: "Email (optional)", vi: "Email (tùy chọn)", ar: "البريد الإلكتروني", ru: "Email (опционально)" })}
                      className="h-12 rounded-xl border border-[#D5CEC2] bg-[#FAF8F5] px-4 text-sm text-[#171613] outline-none focus:border-[#171613]"
                    />
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                    <button type="button" onClick={() => setStep(3)} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C554B] hover:text-[#171613] cursor-pointer">
                      <ArrowLeft className="h-3.5 w-3.5" /> {T(locale, { fr: "Modifier mes services", en: "Edit services", vi: "Chỉnh sửa dịch vụ", ar: "تعديل الخدمات", ru: "Изменить услуги" })}
                    </button>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex h-12 items-center gap-2 rounded-full border border-emerald-600/35 bg-emerald-50 px-5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>WhatsApp</span>
                      </a>
                      <button
                        type="submit"
                        disabled={sending}
                        className="inline-flex h-12 items-center gap-2 rounded-full bg-[#171613] px-7 text-sm font-semibold text-white shadow-md transition hover:bg-black disabled:opacity-60 cursor-pointer"
                      >
                        <span>{sending ? "..." : T(locale, { fr: "Recevoir ma maquette gratuite", en: "Get my free mockup", vi: "Nhận bản mẫu miễn phí", ar: "احصل على نموذج مجاني", ru: "Получить бесплатный макет" })}</span>
                        <ArrowRight className="h-4 w-4 text-[#E5C696] rtl:rotate-180" />
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
