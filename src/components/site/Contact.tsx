import {
  Mail,
  MapPin,
  Instagram,
  Linkedin,
  ArrowUpRight,
  Send,
  ArrowRight,
  ShieldCheck,
  Clock,
  Lock,
  Award,
  Sparkles,
  Globe2,
  CheckCircle2,
} from "lucide-react";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useLang, type L } from "@/lib/i18n";
import { UI } from "@/lib/copy";
import { CONTACT } from "@/lib/content";
import { Logo } from "./primitives";

const WA_DIRECT = `https://wa.me/33767566783`;
const l = (fr: string, en: string, vi: string, ar: string, ru: string): L => ({
  fr,
  en,
  vi,
  ar,
  ru,
});

const CONTACT_COPY = {
  fr: {
    eyebrow: "CONTACT & LIGNE DIRECTE",
    title: "Parlons de votre projet — réponse garantie sous 24h.",
    whatsappDescription:
      "Un site qui vend, le Top 3 Google Maps ou une refonte complète ? Écrivez-nous en 30 secondes pour recevoir une estimation claire et une maquette gratuite.",
    book: "Échanger avec un expert",
    noCommitment: "Sans engagement",
    success: "Demande transmise avec succès",
    successText:
      "Merci pour votre confiance. Nos spécialistes étudient votre projet et reviennent vers vous sous 24h ouvrées avec une analyse personnalisée.",
    chat: "Retour à l'accueil",
    another: "Envoyer un autre message",
    error:
      "Une erreur est survenue lors de l’envoi. Veuillez réessayer ou nous contacter par e-mail.",
    project: "Présentez brièvement votre établissement, vos objectifs et vos délais...",
    sending: "Transmission en cours...",
    submitBtn: "Transmettre ma demande d'étude",
    footer:
      "XR AGENCY · Studio d'Ingénierie & de Haute Performance Digitale — Création de sites web d'exception, identité de marque, SEO & IA, Google Maps, réseaux sociaux et automatisation.",
    legal: "Mentions légales & Confidentialité RGPD",
    rights: "Tous droits réservés.",
    hosting: "Hébergement certifié haute sécurité CDN mondial 300+ PoPs",
    cities: "Paris, France · Dubaï, EAU · Da Nang, Vietnam · Genève, Suisse",
  },
  en: {
    eyebrow: "CONTACT & PROJECT SCOPING",
    title: "Bringing your vision to life with precision.",
    whatsappDescription:
      "Every engagement starts with rigorous scoping. Complete the form below to receive a detailed technical review from our team within 24 working hours.",
    book: "Talk to a specialist",
    noCommitment: "No obligation",
    success: "Enquiry submitted successfully",
    successText:
      "Thank you for reaching out. Our specialists will review your project and return with tailored recommendations within 24h.",
    chat: "Back to Home",
    another: "Send another message",
    error:
      "Something went wrong while sending your request. Please try again or reach out by email.",
    project: "Briefly outline your business, goals, and anticipated timeline...",
    sending: "Submitting...",
    submitBtn: "Submit Project Enquiry",
    footer:
      "XR AGENCY · Digital Engineering & High Performance Studio — Bespoke web engineering, brand art direction, AI & SEO, Google Maps, social media and cloud automation.",
    legal: "Legal notice & GDPR Compliance",
    rights: "All rights reserved.",
    hosting: "Enterprise global CDN hosting across 300+ PoPs",
    cities: "Paris, France · Dubai, UAE · Da Nang, Vietnam · Geneva, Switzerland",
  },
  vi: {
    eyebrow: "LIÊN HỆ & TƯ VẤN DỰ ÁN",
    title: "Hiện thực hóa tầm nhìn số chuẩn xác.",
    whatsappDescription:
      "Mọi hợp tác bắt đầu bằng việc xác định rõ mục tiêu kỹ thuật. Điền thông tin bên dưới để nhận phân tích chi tiết trong 24 giờ làm việc.",
    book: "Trao đổi với chuyên gia",
    noCommitment: "Không ràng buộc",
    success: "Gửi yêu cầu thành công",
    successText:
      "Cảm ơn sự tin tưởng của bạn. Chuyên gia của chúng tôi sẽ phản hồi kèm đề xuất phù hợp trong vòng 24 giờ.",
    chat: "Về trang chủ",
    another: "Gửi yêu cầu khác",
    error:
      "Đã xảy ra lỗi khi gửi. Vui lòng thử lại hoặc gửi email cho chúng tôi.",
    project: "Mô tả cơ sở kinh doanh, mục tiêu và thời hạn dự kiến...",
    sending: "Đang gửi...",
    submitBtn: "Gửi yêu cầu tư vấn",
    footer:
      "XR AGENCY · Studio Kỹ thuật & Hiệu năng Số — Thiết kế website cao cấp, bộ nhận diện thương hiệu, SEO & AI, Google Maps, truyền thông xã hội và tự động hóa.",
    legal: "Pháp lý & Quy chuẩn GDPR",
    rights: "Đã đăng ký bản quyền.",
    hosting: "Lưu trữ CDN toàn cầu bảo mật cao trên 300+ cụm máy chủ",
    cities: "Paris, Pháp · Dubai, UAE · Đà Nẵng, Việt Nam · Geneva, Thụy Sĩ",
  },
  ar: {
    eyebrow: "التواصل ودراسة المشروع",
    title: "تجسيد رؤيتك الرقمية بدقة متناهية.",
    whatsappDescription:
      "يبدأ كل مشروع ناجح بدراسة تقنية دقيقة. املأ النموذج أدناه لتستلم تقريراً مخصصاً من خبرائنا خلال 24 ساعة عمل.",
    book: "تحدث مع خبير",
    noCommitment: "دون التزام",
    success: "تم إرسال الطلب بنجاح",
    successText: "شكراً لثقتكم. يقوم خبراؤنا بدراسة مشروعكم وسنتواصل معكم بخطة عمل دقيقة خلال 24 ساعة.",
    chat: "العودة للرئيسية",
    another: "إرسال طلب جديد",
    error: "حدث خطأ أثناء الإرسال. يرجى المحاولة مجدداً أو مراسلتنا بالبريد الإلكتروني.",
    project: "صف نشاطك التجاري وأهدافك والجدول الزمني المتوقع...",
    sending: "جارٍ الإرسال...",
    submitBtn: "إرسال طلب الاستشارة",
    footer:
      "XR AGENCY · استوديو الهندسة الرقمية والأداء العالي — تطوير المواقع الفاخرة، الهوية البصرية، السيو والذكاء الاصطناعي، خرائط جوجل، والأتمتة السحابية.",
    legal: "الإشعارات القانونية وحماية البيانات GDPR",
    rights: "جميع الحقوق محفوظة.",
    hosting: "استضافة شبكة CDN عالمية عالية الأمان عبر أكثر من 300 نقطة توزيع",
    cities: "باريس، فرنسا · دبي، الإمارات · دا نانغ، فيتنام · جنيف، سويسرا",
  },
  ru: {
    eyebrow: "КОНТАКТЫ И АНАЛИЗ ПРОЕКТА",
    title: "Воплощаем ваши цели с безупречной точностью.",
    whatsappDescription:
      "Каждое сотрудничество начинается с чёткого технического задания. Заполните форму ниже, чтобы получить подробную оценку в течение 24 рабочих часов.",
    book: "Консультация эксперта",
    noCommitment: "Без обязательств",
    success: "Заявка успешно отправлена",
    successText:
      "Благодарим за обращение. Наши эксперты подготовят для вас индивидуальный план в течение 24 часов.",
    chat: "На главную",
    another: "Отправить ещё одно сообщение",
    error:
      "Произошла ошибка при отправке. Пожалуйста, попробуйте снова или напишите на email.",
    project: "Расскажите о вашей компании, задачах и желаемых сроках...",
    sending: "Отправка...",
    submitBtn: "Отправить заявку на аудит",
    footer:
      "XR AGENCY · Студия цифровой инженерии и высокой эффективности — разработка сайтов под ключ, брендинг, SEO и ИИ, Google Maps, соцсети и облачная автоматизация.",
    legal: "Правовая информация и GDPR",
    rights: "Все права защищены.",
    hosting: "Глобальный CDN-хостинг на 300+ узлах с максимальной защитой",
    cities: "Париж, Франция · Дубай, ОАЭ · Дананг, Вьетнам · Женева, Швейцария",
  },
} as const;

export function Contact({ showFooter = true }: { showFooter?: boolean }) {
  const { t, lang } = useLang();
  const c = CONTACT_COPY[lang] ?? CONTACT_COPY.fr;
  const [need, setNeed] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const NEED_OPTIONS = [
    UI.contactFormNeedSite,
    UI.contactFormNeedRedesign,
    UI.contactFormNeedSeo,
    UI.contactFormNeedAi,
    UI.contactFormNeedStrategy,
    UI.contactFormNeedOther,
  ];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");
    const fd = new FormData(e.currentTarget);
    const payload = {
      name: fd.get("name") as string,
      email: fd.get("email") as string,
      company: fd.get("company") as string,
      website: fd.get("website") as string,
      need: fd.get("need") as string,
      message: fd.get("message") as string,
      hp: fd.get("hp") as string,
    };
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || c.error);
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : c.error);
    }
  };

  return (
    <section
      id="contact"
      className="relative bg-[#FAF9F5] py-16 text-[#171613] sm:py-24 border-t border-[#E8E6E0]"
      dir={lang === "ar" ? "rtl" : "ltr"}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        {/* 2-Column Editorial Contact Split */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Column: Studio Quality Guarantees & Credentials */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="font-mono text-[10.5px] font-bold uppercase tracking-[0.24em] text-[#1A73E8]">
                {c.eyebrow}
              </p>
              <h2 className="mt-2.5 font-serif text-[clamp(2.2rem,4vw,3.4rem)] font-normal leading-[1.08] tracking-tight text-[#171613]">
                {c.title}
              </h2>
              <p className="mt-4 text-xs leading-relaxed text-[#5C574F] sm:text-sm">
                {c.whatsappDescription}
              </p>
            </div>

            {/* 3 Concise Luxury Guarantees (Zero Clutter) */}
            <div className="space-y-2.5 border-y border-[#12110E]/10 py-5 text-sm text-[#171613]">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#A67C40]" />
                <span>{t(l("100 % propriétaire du code, du design et du domaine", "100% ownership of code, design & domain", "Sở hữu 100% mã nguồn, thiết kế & tên miền", "ملكية كاملة 100% للكود والتصميم والنطاق", "100% права на код, дизайн и домен"))}</span>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-[#A67C40]" />
                <span>{t(l("Réponse & proposition chiffrée sous 24h ouvrées", "Clear proposal within 24 working hours", "Đề xuất chi tiết trong vòng 24 giờ làm việc", "عرض واضح خلال 24 ساعة عمل", "Чёткое предложение в течение 24 часов"))}</span>
              </div>
              <div className="flex items-center gap-3">
                <Globe2 className="h-4 w-4 shrink-0 text-[#A67C40]" />
                <span>Paris · Dubaï · Singapour · Tokyo</span>
              </div>
            </div>

            {/* Direct Professional Channels */}
            <div className="pt-2 flex flex-col gap-2.5 sm:flex-row">
              <a
                href={`mailto:${CONTACT.email}`}
                className="flex flex-1 items-center gap-3 rounded-2xl border border-[#E5E5E0] bg-white p-3.5 shadow-sm transition hover:border-[#12110E]"
              >
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#F0F5FF] text-[#1A73E8]">
                  <Mail className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-[#5C574F]">Email</span>
                  <strong className="block truncate text-xs font-semibold text-[#171613]">{CONTACT.email}</strong>
                </div>
              </a>

              <div className="flex flex-1 items-center gap-3 rounded-2xl border border-[#E5E5E0] bg-white p-3.5 shadow-sm">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#FAF6F0] text-[#A67C40]">
                  <MapPin className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <span className="block font-mono text-[11px] uppercase tracking-wider text-[#5C574F]">Hubs</span>
                  <strong className="block truncate text-xs font-semibold text-[#171613]">Paris · Dubaï · Da Nang · Genève</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Elevated White Form Card */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-[#E5E5E0] bg-white p-6 shadow-xl sm:p-8">
              {status === "success" ? (
                <div className="py-10 text-center space-y-3 animate-fade-in">
                  <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#171613] text-[#E5C696] text-2xl shadow-lg">
                    ✓
                  </div>
                  <h3 className="font-serif text-2xl font-medium text-[#171613]">{c.success}</h3>
                  <p className="mx-auto max-w-md text-xs leading-relaxed text-[#5C574F]">{c.successText}</p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setStatus("idle")}
                      className="inline-flex items-center gap-2 rounded-full border border-[#D5D5CF] px-5 py-2.5 text-xs font-semibold text-[#171613] hover:bg-[#FAF9F5]"
                    >
                      {c.another}
                    </button>
                    <Link
                      to="/"
                      className="inline-flex items-center gap-2 rounded-full bg-[#12110E] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#2B2925]"
                    >
                      {c.chat}
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    name="hp"
                    tabIndex={-1}
                    autoComplete="off"
                    style={{ display: "none" }}
                    aria-hidden="true"
                  />
                  {status === "error" && (
                    <div className="sm:col-span-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-center text-xs text-red-700">
                      {errorMessage || c.error}
                    </div>
                  )}

                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold text-[#2B2925]">
                      {t(UI.contactFormName)} *
                    </label>
                    <input
                      name="name"
                      required
                      className="w-full rounded-xl border border-[#D5D5CF] bg-[#FAF9F5] px-3.5 py-3 text-xs text-[#171613] outline-none transition focus:border-[#12110E] focus:bg-white"
                      placeholder={
                        lang === "fr"
                          ? "Jean Dupont"
                          : lang === "vi"
                            ? "Nguyễn Văn An"
                            : lang === "ru"
                              ? "Иван Иванов"
                              : lang === "ar"
                                ? "الاسم الكامل"
                                : "John Doe"
                      }
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold text-[#2B2925]">
                      {t(UI.contactFormEmail)} *
                    </label>
                    <input
                      name="email"
                      type="email"
                      required
                      className="w-full rounded-xl border border-[#D5D5CF] bg-[#FAF9F5] px-3.5 py-3 text-xs text-[#171613] outline-none transition focus:border-[#12110E] focus:bg-white"
                      placeholder="contact@entreprise.com"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold text-[#2B2925]">
                      {t(UI.contactFormCompany)}
                    </label>
                    <input
                      name="company"
                      className="w-full rounded-xl border border-[#D5D5CF] bg-[#FAF9F5] px-3.5 py-3 text-xs text-[#171613] outline-none transition focus:border-[#12110E] focus:bg-white"
                      placeholder="Entreprise / Établissement"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[11px] font-semibold text-[#2B2925]">
                      {t(UI.contactFormNeed)}
                    </label>
                    <select
                      name="need"
                      value={need}
                      onChange={(e) => setNeed(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-[#D5D5CF] bg-[#FAF9F5] px-3.5 py-3 text-xs text-[#171613] outline-none transition focus:border-[#12110E] focus:bg-white"
                    >
                      <option value="">— {t(l("Sélectionnez votre besoin", "Select your requirement", "Chọn nhu cầu", "اختر احتياجك", "Выберите задачу"))} —</option>
                      {NEED_OPTIONS.map((key, i) => (
                        <option key={i} value={t(key)}>
                          {t(key)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-[11px] font-semibold text-[#2B2925]">
                      {t(UI.contactFormMessage)} *
                    </label>
                    <textarea
                      name="message"
                      rows={4}
                      required
                      className="w-full resize-none rounded-xl border border-[#D5D5CF] bg-[#FAF9F5] px-3.5 py-3 text-xs text-[#171613] outline-none transition focus:border-[#12110E] focus:bg-white"
                      placeholder={c.project}
                    />
                  </div>

                  <div className="sm:col-span-2 pt-1">
                    <button
                      type="submit"
                      disabled={status === "loading"}
                      className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#12110E] px-7 py-3.5 text-xs font-semibold text-white shadow-md transition hover:bg-[#2B2925] hover:scale-[1.005] disabled:opacity-50"
                    >
                      <span>{status === "loading" ? c.sending : c.submitBtn}</span>
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════════════
            LUXURY DARK ESPRESSO EDITORIAL FOOTER — CLEAN, AIRY & ESSENTIAL
           ════════════════════════════════════════════════════════════════════ */}
        {showFooter ? (
          <footer className="mt-20 overflow-hidden rounded-[2rem] border border-[#D8B788]/20 bg-[#12100D] px-6 py-12 text-white shadow-[0_24px_60px_-20px_rgba(16,17,20,0.45)] sm:px-12 sm:py-14">
            <div className="grid gap-10 md:grid-cols-12">
              {/* Brand */}
              <div className="md:col-span-5">
                <p className="font-sans text-lg font-black uppercase tracking-[0.22em] text-white">
                  XRAGENCY<span className="text-[#E5C696]">.</span>
                </p>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/65">
                  {c.footer}
                </p>
                <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-[#E5C696]">
                  Paris · Dubaï · Singapour · Tokyo
                </p>
              </div>

              {/* Services */}
              <div className="md:col-span-3">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E5C696]">
                  {t(l("Services", "Services", "Dịch vụ", "الخدمات", "Услуги"))}
                </p>
                <ul className="mt-4 space-y-2.5 text-sm text-white/75">
                  <li><Link to={"/services/websites" as any} className="hover:text-white transition">{t(l("Sites Web", "Websites", "Thiết kế Web", "المواقع", "Сайты"))}</Link></li>
                  <li><Link to={"/services/branding" as any} className="hover:text-white transition">{t(l("Branding & Identité", "Branding", "Thương hiệu", "الهوية البصرية", "Брендинг"))}</Link></li>
                  <li><Link to="/services/seo" className="hover:text-white transition">SEO Google</Link></li>
                  <li><Link to={"/services/maps" as any} className="hover:text-white transition">Google Maps</Link></li>
                  <li><Link to={"/services/social" as any} className="hover:text-white transition">Social Media</Link></li>
                  <li><Link to="/services" className="text-[#E5C696] hover:underline">{t(l("Tous nos services →", "All services →", "Tất cả dịch vụ →", "جميع الخدمات →", "Все услуги →"))}</Link></li>
                </ul>
              </div>

              {/* Agence & Direct */}
              <div className="md:col-span-4 space-y-6">
                <div>
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E5C696]">
                    {t(l("Agence", "Agency", "Về chúng tôi", "الوكالة", "Агентство"))}
                  </p>
                  <ul className="mt-4 space-y-2.5 text-sm text-white/75">
                    <li><Link to="/realisations" className="hover:text-white transition">{t(l("Nos réalisations", "Our work", "Dự án tiêu biểu", "أعمالنا", "Проекты"))}</Link></li>
                    <li><Link to="/notre-histoire" className="hover:text-white transition">{t(l("Notre histoire", "Our story", "Câu chuyện", "قصتنا", "О нас"))}</Link></li>
                    <li><Link to="/crm" className="hover:text-white transition">{t(l("Espace client / CRM", "Client portal / CRM", "Cổng khách hàng / CRM", "بوابة العملاء / CRM", "Кабинет / CRM"))}</Link></li>
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-4 border-t border-white/10 pt-4 text-xs text-white/75">
                  <a href={WA_DIRECT} target="_blank" rel="noreferrer" className="font-mono font-semibold text-[#E5C696] hover:underline">
                    +33 7 67 56 67 83
                  </a>
                  <a href={CONTACT.instagram} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-white">
                    <Instagram className="h-3.5 w-3.5" />
                    <span>@xragency_</span>
                  </a>
                  <a href={CONTACT.linkedin} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-white">
                    <Linkedin className="h-3.5 w-3.5" />
                    <span>LinkedIn</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Bottom Bar */}
            <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
              <p>© {new Date().getFullYear()} XR Agency. {c.rights}</p>
              <div className="flex items-center gap-5">
                <Link to="/mentions-legales" className="hover:text-white transition">
                  {c.legal}
                </Link>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] text-white/85 hover:border-[#E5C696] hover:text-white transition"
                >
                  <span>
                    {lang === "en" ? "TOP" : lang === "vi" ? "ĐẦU TRANG" : lang === "ar" ? "الأعلى" : lang === "ru" ? "НАВЕРХ" : "RETOUR HAUT"}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </footer>
        ) : null}
      </div>
    </section>
  );
}
