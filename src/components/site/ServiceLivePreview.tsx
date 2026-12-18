import { useState } from "react";
import {
  Bot,
  CheckCircle2,
  Globe,
  Heart,
  Layers,
  Lock,
  MapPin,
  Monitor,
  Phone,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";
import { useLang, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const T = (lang: Lang, map: Record<Lang, string>) => map[lang] ?? map.fr;

/* ── 01 · SITES WEB: Interactive Desktop / Mobile Switcher ── */
function WebsitesLiveDemo({ lang }: { lang: Lang }) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  return (
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#F7F3EC] via-[#EFE9DE] to-[#E6DCCB] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 font-mono text-[11px] font-semibold text-[#171613] shadow-sm">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          99/100 Google Speed
        </span>
        <div className="inline-flex rounded-full bg-[#171613]/10 p-0.5">
          <button
            type="button"
            onClick={() => setDevice("desktop")}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer",
              device === "desktop" ? "bg-[#171613] text-white shadow-sm" : "text-[#5C554B]",
            )}
          >
            <Monitor className="h-3 w-3" /> PC
          </button>
          <button
            type="button"
            onClick={() => setDevice("mobile")}
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer",
              device === "mobile" ? "bg-[#171613] text-white shadow-sm" : "text-[#5C554B]",
            )}
          >
            <Smartphone className="h-3 w-3" /> Mobile
          </button>
        </div>
      </div>

      <div className="my-4 flex flex-1 items-center justify-center">
        <div
          className={cn(
            "overflow-hidden rounded-2xl border border-[#171613]/15 bg-white shadow-[0_18px_40px_-14px_rgba(23,22,19,0.28)] transition-all duration-500",
            device === "desktop" ? "w-full max-w-[340px]" : "w-[185px]",
          )}
        >
          <div className="flex items-center justify-between border-b border-[#EFEAE1] bg-[#FAF8F5] px-3 py-2">
            <div className="flex gap-1">
              <span className="h-2 w-2 rounded-full bg-[#E5C696]" />
              <span className="h-2 w-2 rounded-full bg-[#D5CEC2]" />
              <span className="h-2 w-2 rounded-full bg-[#D5CEC2]" />
            </div>
            <span className="font-mono text-[10px] text-[#8C8274]">votre-marque.com</span>
            <Lock className="h-3 w-3 text-emerald-600" />
          </div>
          <div className="p-4">
            <div className="rounded-xl bg-[#171613] p-3.5 text-white">
              <span className="font-mono text-[9px] uppercase tracking-widest text-[#E5C696]">
                {T(lang, { fr: "MAISON D'EXCEPTION", en: "BESPOKE BRAND", vi: "THƯƠNG HIỆU CAO CẤP", ar: "علامة فاخرة", ru: "ПРЕМИУМ-БРЕНД" })}
              </span>
              <p className="mt-1 font-serif text-base leading-tight">
                {T(lang, { fr: "Votre vitrine qui convertit 24h/24.", en: "Your flagship built to convert 24/7.", vi: "Website chuyển đổi khách hàng 24/7.", ar: "موقعك الذي يحوّل الزوار 24/7.", ru: "Сайт, который продаёт 24/7." })}
              </p>
              <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#E5C696] px-3 py-1 text-[10px] font-bold text-[#171613]">
                {T(lang, { fr: "Réserver en 1 clic →", en: "Book in 1 click →", vi: "Đặt lịch 1 chạm →", ar: "احجز بنقرة →", ru: "Записаться →" })}
              </div>
            </div>
            <div className={cn("mt-3 grid gap-2", device === "desktop" ? "grid-cols-3" : "grid-cols-1")}>
              {[
                { k: "0,4s", l: "Chargement" },
                { k: "+180%", l: "Demandes" },
                { k: "100%", l: "Mobile-First" },
              ].map((stat) => (
                <div key={stat.l} className="rounded-lg bg-[#FAF8F5] px-2.5 py-2 text-center border border-[#EFEAE1]">
                  <div className="font-mono text-xs font-bold text-[#171613]">{stat.k}</div>
                  <div className="text-[10px] text-[#6E655A]">{stat.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="text-center font-mono text-[11px] text-[#6E655A]">
        {T(lang, { fr: "Cliquez PC / Mobile pour tester le responsive", en: "Tap PC / Mobile to preview responsive design", vi: "Chọn PC / Mobile để xem giao diện", ar: "جرّب العرض على الكمبيوتر والهاتف", ru: "Переключайте ПК / Мобильный" })}
      </div>
    </div>
  );
}

/* ── 02 · BRANDING: Interactive Luxury Palette & Card Switcher ── */
function BrandingLiveDemo({ lang }: { lang: Lang }) {
  const palettes = [
    { name: "Or & Espresso", bg: "bg-[#171613]", text: "text-[#FAF8F5]", accent: "#E5C696", swatches: ["#171613", "#E5C696", "#FAF8F5", "#8F6E3C"] },
    { name: "Ivoire Couture", bg: "bg-[#FAF6F0]", text: "text-[#171613]", accent: "#A67C40", swatches: ["#FAF6F0", "#171613", "#A67C40", "#E5DED2"] },
    { name: "Émeraude Royal", bg: "bg-[#0F261F]", text: "text-[#F4EFE6]", accent: "#D4AF37", swatches: ["#0F261F", "#D4AF37", "#F4EFE6", "#2B5B4C"] },
  ];
  const [idx, setIdx] = useState(0);
  const p = palettes[idx];

  return (
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#F6F1E9] to-[#E9DFCE] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#8F6E3C]">
          Brand Kit Studio
        </span>
        <div className="flex gap-1.5">
          {palettes.map((pal, i) => (
            <button
              key={pal.name}
              type="button"
              onClick={() => setIdx(i)}
              className={cn(
                "rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer",
                idx === i ? "bg-[#171613] text-white" : "bg-white/80 text-[#5C554B] hover:bg-white",
              )}
            >
              {pal.name}
            </button>
          ))}
        </div>
      </div>

      <div className="my-4 flex flex-1 flex-col items-center justify-center gap-4">
        <div
          className={cn(
            "w-full max-w-[300px] rounded-2xl border border-black/10 p-6 shadow-[0_20px_45px_-16px_rgba(23,22,19,0.35)] transition-all duration-500",
            p.bg,
            p.text,
          )}
        >
          <div className="flex items-center justify-between">
            <span className="font-serif text-xl tracking-wide font-semibold">MAISON AURELIA</span>
            <Sparkles className="h-4 w-4" style={{ color: p.accent }} />
          </div>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.22em] opacity-70">
            PARIS · GENÈVE · DUBAÏ
          </p>
          <div className="mt-6 flex items-end justify-between border-t border-current/15 pt-3">
            <div>
              <div className="text-xs font-medium">Directeur Général</div>
              <div className="font-mono text-[10px] opacity-65">contact@votre-maison.com</div>
            </div>
            <span
              className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#171613]"
              style={{ backgroundColor: p.accent }}
            >
              300 DPI
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 shadow-sm">
          {p.swatches.map((hex) => (
            <span
              key={hex}
              className="h-5 w-5 rounded-full border border-black/15 shadow-inner"
              style={{ backgroundColor: hex }}
              title={hex}
            />
          ))}
          <span className="ml-1 font-mono text-[11px] font-semibold text-[#171613]">
            Logo · Charte · Print
          </span>
        </div>
      </div>

      <div className="text-center font-mono text-[11px] text-[#6E655A]">
        {T(lang, { fr: "Testez 3 directions artistiques en 1 clic", en: "Switch art direction palettes in 1 click", vi: "Thử 3 bảng màu thương hiệu chỉ với 1 chạm", ar: "جرّب 3 هويات بصرية بنقرة واحدة", ru: "Переключайте палитры бренда в 1 клик" })}
      </div>
    </div>
  );
}

/* ── 03 · SEO: Interactive Month 1 -> Month 6 Growth Simulator ── */
function SeoLiveDemo({ lang }: { lang: Lang }) {
  const [month, setMonth] = useState(6);
  const rank = month === 1 ? 24 : month === 2 ? 14 : month === 3 ? 8 : month === 4 ? 4 : month === 5 ? 2 : 1;
  const visits = [280, 640, 1290, 2450, 3900, 5800][month - 1];

  return (
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#F7F4EE] to-[#ECE4D6] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 font-mono text-[11px] font-semibold text-[#171613] shadow-sm">
          <Search className="h-3.5 w-3.5 text-[#A67C40]" />
          Google Organique
        </span>
        <span className="rounded-full bg-emerald-600 px-3 py-1 font-mono text-[11px] font-bold text-white">
          Position #{rank}
        </span>
      </div>

      <div className="my-4 rounded-2xl border border-[#E5DED2] bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-[#F2EDE4] pb-3">
          <div>
            <div className="text-xs font-semibold text-[#1A0DAB]">votre-entreprise.com — Leader dans votre ville</div>
            <div className="mt-0.5 text-[11px] text-[#5C554B]">
              ★★★★★ 4,9 · Devis en ligne · Réponse sous 24h
            </div>
          </div>
          <TrendingUp className="h-5 w-5 text-emerald-600 shrink-0" />
        </div>

        <div className="mt-4 flex items-end justify-between gap-1.5 h-24 px-1">
          {[18, 30, 46, 65, 82, 100].map((h, i) => {
            const active = i + 1 <= month;
            return (
              <button
                key={i}
                type="button"
                onClick={() => setMonth(i + 1)}
                className="flex flex-1 flex-col items-center gap-1 cursor-pointer group"
              >
                <div
                  className={cn(
                    "w-full rounded-t-lg transition-all duration-300",
                    active ? "bg-[#171613] group-hover:bg-[#A67C40]" : "bg-[#E5DED2]",
                  )}
                  style={{ height: `${h}%` }}
                />
                <span className="font-mono text-[10px] text-[#6E655A]">M{i + 1}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-between rounded-xl bg-[#FAF8F5] px-3 py-2">
          <span className="text-xs text-[#5C554B]">
            {T(lang, { fr: `Mois ${month} · Visiteurs qualifiés`, en: `Month ${month} · Qualified visits`, vi: `Tháng ${month} · Lượt truy cập`, ar: `الشهر ${month} · زيارات مستهدفة`, ru: `Месяц ${month} · Трафик` })}
          </span>
          <span className="font-mono text-sm font-bold text-[#171613]">
            +{visits.toLocaleString()} / mois
          </span>
        </div>
      </div>

      <div className="text-center font-mono text-[11px] text-[#6E655A]">
        {T(lang, { fr: "Cliquez sur M1 → M6 pour voir la progression Google", en: "Click M1 → M6 to see Google ranking growth", vi: "Chạm M1 → M6 để xem tăng trưởng Google", ar: "اضغط M1 إلى M6 لمشاهدة النمو", ru: "Нажмите M1 → M6 для просмотра роста" })}
      </div>
    </div>
  );
}

/* ── 04 · GOOGLE MAPS: Interactive Before vs After Top 3 Card ── */
function MapsLiveDemo({ lang }: { lang: Lang }) {
  const [after, setAfter] = useState(true);
  return (
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#F4F1EA] to-[#E6DEC9] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#8F6E3C]">
          <MapPin className="h-3.5 w-3.5" /> Google Maps Top 3
        </span>
        <div className="inline-flex rounded-full bg-[#171613]/10 p-0.5">
          <button
            type="button"
            onClick={() => setAfter(false)}
            className={cn(
              "rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer",
              !after ? "bg-[#171613] text-white" : "text-[#5C554B]",
            )}
          >
            {T(lang, { fr: "Avant", en: "Before", vi: "Trước", ar: "قبل", ru: "До" })}
          </button>
          <button
            type="button"
            onClick={() => setAfter(true)}
            className={cn(
              "rounded-full px-3 py-1 text-[11px] font-semibold transition cursor-pointer",
              after ? "bg-emerald-600 text-white" : "text-[#5C554B]",
            )}
          >
            {T(lang, { fr: "Après XR", en: "With XR", vi: "Sau XR", ar: "مع XR", ru: "С XR" })}
          </button>
        </div>
      </div>

      <div className="my-4 space-y-2.5">
        {after ? (
          <div className="rounded-2xl border-2 border-emerald-500/60 bg-white p-4 shadow-md">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                N°1 · TOP 3 GOOGLE MAPS
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-amber-600">
                4.9 <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" /> (248)
              </span>
            </div>
            <div className="mt-2 font-serif text-lg font-semibold text-[#171613]">
              {T(lang, { fr: "Votre Établissement", en: "Your Business", vi: "Thương hiệu của bạn", ar: "نشاطك التجاري", ru: "Ваш бизнес" })}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="flex items-center justify-center gap-1.5 rounded-xl bg-[#171613] py-2 text-xs font-semibold text-white">
                <Phone className="h-3.5 w-3.5 text-[#E5C696]" /> +190 appels/m
              </div>
              <div className="flex items-center justify-center gap-1.5 rounded-xl bg-[#FAF8F5] border border-[#E5DED2] py-2 text-xs font-semibold text-[#171613]">
                <MapPin className="h-3.5 w-3.5 text-[#A67C40]" /> +340 trajets/m
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#D8D1C4] bg-white/75 p-4 opacity-85">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-rose-700">
                Position #14 · Invisible
              </span>
              <span className="font-mono text-xs text-[#6E655A]">3.8 ★ (12 avis)</span>
            </div>
            <div className="mt-2 font-serif text-lg text-[#5C554B]">
              {T(lang, { fr: "Votre fiche actuelle", en: "Your current listing", vi: "Hồ sơ hiện tại", ar: "بطاقتك الحالية", ru: "Текущая карточка" })}
            </div>
            <p className="mt-2 text-xs text-[#6E655A]">
              {T(lang, { fr: "92 % des clients choisissent les 3 premiers résultats et appellent vos concurrents.", en: "92% of local buyers pick the Top 3 and call your competitors instead.", vi: "92% khách hàng chọn Top 3 và gọi cho đối thủ của bạn.", ar: "92% من العملاء يتصلون بأول 3 نتائج فقط.", ru: "92% клиентов звонят только в Топ-3." })}
            </p>
          </div>
        )}
      </div>

      <div className="text-center font-mono text-[11px] text-[#6E655A]">
        {T(lang, { fr: "Garantie écrite Top 3 pendant 1 an", en: "Written 1-year Top 3 guarantee", vi: "Cam kết Top 3 trong 1 năm", ar: "ضمان Top 3 لمدة عام كامل", ru: "Письменная гарантия Топ-3 на 1 год" })}
      </div>
    </div>
  );
}

/* ── 05 · SOCIAL MEDIA: Interactive Channel Growth Feed ── */
function SocialLiveDemo({ lang }: { lang: Lang }) {
  const [channel, setChannel] = useState<"Instagram" | "TikTok" | "LinkedIn">("Instagram");
  const stats = {
    Instagram: { reach: "+340%", posts: "12 posts / mois", engagement: "8,4 %", tag: "Reels · Carrousels · Stories" },
    TikTok: { reach: "+620%", posts: "16 formats courts / mois", engagement: "11,2 %", tag: "Tendances locales · Scripts" },
    LinkedIn: { reach: "+210%", posts: "8 articles experts / mois", engagement: "6,1 %", tag: "Autorité dirigeant · B2B" },
  }[channel];

  return (
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#F8F3EC] to-[#EAE0D0] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#8F6E3C]">
          Social Studio
        </span>
        <div className="flex gap-1">
          {(["Instagram", "TikTok", "LinkedIn"] as const).map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => setChannel(ch)}
              className={cn(
                "rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer",
                channel === ch ? "bg-[#171613] text-white" : "bg-white/80 text-[#5C554B]",
              )}
            >
              {ch}
            </button>
          ))}
        </div>
      </div>

      <div className="my-4 rounded-2xl border border-[#E5DED2] bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-serif text-lg font-semibold text-[#171613]">{channel}</div>
            <div className="text-xs text-[#6E655A]">{stats.tag}</div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 font-mono text-xs font-bold text-rose-600">
            <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" /> {stats.reach}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-[#FAF8F5] p-3 border border-[#EFEAE1]">
            <div className="font-mono text-[10px] uppercase text-[#8C8274]">Cadence clé en main</div>
            <div className="mt-1 text-sm font-bold text-[#171613]">{stats.posts}</div>
          </div>
          <div className="rounded-xl bg-[#FAF8F5] p-3 border border-[#EFEAE1]">
            <div className="font-mono text-[10px] uppercase text-[#8C8274]">Taux d'engagement</div>
            <div className="mt-1 text-sm font-bold text-emerald-700">{stats.engagement}</div>
          </div>
        </div>
      </div>

      <div className="text-center font-mono text-[11px] text-[#6E655A]">
        {T(lang, { fr: "Gestion complète · Calendrier validé · Zéro charge mentale", en: "Full management · Approved calendar · Zero stress", vi: "Quản lý trọn gói · Lịch nội dung chuẩn", ar: "إدارة كاملة لحساباتك بدون عناء", ru: "Полное ведение соцсетей под ключ" })}
      </div>
    </div>
  );
}

/* ── 06 · WEBCARE: Live 24/7 Security & Uptime Shield ── */
function WebCareLiveDemo({ lang }: { lang: Lang }) {
  const [checked, setChecked] = useState(false);
  return (
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#1A1815] to-[#2B2620] p-5 sm:p-6 text-[#FAF8F5]">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold text-emerald-400">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          MONITORING 24/7 ACTIF
        </span>
        <ShieldCheck className="h-5 w-5 text-[#E5C696]" />
      </div>

      <div className="my-4 space-y-2.5">
        {[
          { label: "Disponibilité serveur", val: "99,98 %" },
          { label: "Certificat SSL & Pare-feu", val: "Protégé" },
          { label: "Sauvegarde quotidienne", val: "03:00 OK" },
        ].map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5"
          >
            <span className="text-xs text-white/80">{row.label}</span>
            <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" /> {row.val}
            </span>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setChecked(true)}
        className="w-full rounded-xl border border-[#E5C696]/40 bg-[#E5C696]/15 py-2.5 font-mono text-xs font-semibold text-[#E5C696] transition hover:bg-[#E5C696]/25 cursor-pointer"
      >
        {checked
          ? T(lang, { fr: "✓ 0 faille détectée · Site protégé", en: "✓ 0 vulnerabilities · Site protected", vi: "✓ 0 lỗ hổng · Website an toàn", ar: "✓ لا توجد ثغرات · الموقع محمي", ru: "✓ 0 угроз · Сайт защищён" })
          : T(lang, { fr: "Lancer un diagnostic sécurité", en: "Run live security check", vi: "Kiểm tra bảo mật ngay", ar: "فحص الأمان المباشر", ru: "Проверить защиту" })}
      </button>
    </div>
  );
}

/* ── 07 · CRM: Interactive Lead Pipeline Card ── */
function CrmLiveDemo({ lang }: { lang: Lang }) {
  const stages = ["Nouveau lead", "Devis envoyé", "Client signé ✓"];
  const [stage, setStage] = useState(1);

  return (
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#F5F1EA] to-[#E7DFD0] p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#8F6E3C]">
          <Layers className="h-3.5 w-3.5" /> CRM 100 % Cédé
        </span>
        <span className="rounded-full bg-[#171613] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#E5C696]">
          0 €/mois
        </span>
      </div>

      <div className="my-4 rounded-2xl border border-[#E5DED2] bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-serif text-base font-semibold text-[#171613]">Hôtel Le Rivage · Paris</div>
            <div className="text-xs text-[#6E655A]">Refonte site + Google Maps · 2 490 €</div>
          </div>
          <span
            className={cn(
              "rounded-full px-2.5 py-1 font-mono text-[10px] font-bold",
              stage === 2 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800",
            )}
          >
            {stages[stage]}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-1.5">
          {stages.map((st, i) => (
            <button
              key={st}
              type="button"
              onClick={() => setStage(i)}
              className={cn(
                "rounded-lg py-2 text-[11px] font-semibold transition cursor-pointer",
                i <= stage ? "bg-[#171613] text-white" : "bg-[#FAF8F5] text-[#6E655A] border border-[#E5DED2]",
              )}
            >
              {i + 1}. {st.split(" ")[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="text-center font-mono text-[11px] text-[#6E655A]">
        {T(lang, { fr: "Cliquez une étape pour faire avancer le client", en: "Tap a stage to move the deal forward", vi: "Chạm để chuyển trạng thái khách hàng", ar: "اضغط لتحريك الصفقة في المسار", ru: "Нажмите этап для перевода сделки" })}
      </div>
    </div>
  );
}

/* ── 08 · ROBOTICS: Interactive Sector ROI Toggle ── */
function RoboticsLiveDemo({ lang }: { lang: Lang }) {
  const [mode, setMode] = useState<"hotel" | "resto">("hotel");
  return (
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-[#F5F2EB] to-[#E4DAC8] p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#8F6E3C]">
          <Bot className="h-3.5 w-3.5" /> Robotique Korben
        </span>
        <div className="inline-flex rounded-full bg-[#171613]/10 p-0.5">
          <button
            type="button"
            onClick={() => setMode("hotel")}
            className={cn(
              "rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer",
              mode === "hotel" ? "bg-[#171613] text-white" : "text-[#5C554B]",
            )}
          >
            Hôtel
          </button>
          <button
            type="button"
            onClick={() => setMode("resto")}
            className={cn(
              "rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer",
              mode === "resto" ? "bg-[#171613] text-white" : "text-[#5C554B]",
            )}
          >
            Restaurant
          </button>
        </div>
      </div>

      <div className="my-4 rounded-2xl border border-[#E5DED2] bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <img
            src="/photos/robotics.webp?v=4"
            alt="Robot accueil autonome"
            loading="lazy"
            className="h-16 w-16 rounded-xl object-cover shrink-0 border border-[#EFEAE1]"
          />
          <div>
            <div className="font-serif text-base font-semibold text-[#171613]">
              {mode === "hotel" ? "Concierge d'accueil 24/7" : "Assistant service en salle"}
            </div>
            <div className="mt-0.5 text-xs text-[#6E655A]">
              {mode === "hotel" ? "Check-in multilingue · Guidage VIP" : "Livraison plats · Débarrassage fluide"}
            </div>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-[#FAF8F5] p-2.5 text-center border border-[#EFEAE1]">
            <div className="font-mono text-sm font-bold text-[#171613]">{mode === "hotel" ? "24h / 24" : "+35 %"}</div>
            <div className="text-[10px] text-[#6E655A]">{mode === "hotel" ? "Disponibilité" : "Rotation tables"}</div>
          </div>
          <div className="rounded-xl bg-[#FAF8F5] p-2.5 text-center border border-[#EFEAE1]">
            <div className="font-mono text-sm font-bold text-emerald-700">12 mois</div>
            <div className="text-[10px] text-[#6E655A]">Retour investissement</div>
          </div>
        </div>
      </div>

      <div className="text-center font-mono text-[11px] text-[#6E655A]">
        <Globe className="inline h-3 w-3 mr-1" />
        {T(lang, { fr: "Déploiement clé en main & formation équipes", en: "Turnkey deployment & team training", vi: "Triển khai trọn gói & đào tạo", ar: "تركيب متكامل وتدريب الفريق", ru: "Внедрение под ключ и обучение" })}
      </div>
    </div>
  );
}

export function ServiceLivePreview({ serviceId }: { serviceId: string }) {
  const { lang } = useLang();
  const locale = (lang || "fr") as Lang;

  switch (serviceId) {
    case "websites":
    case "refonte":
      return <WebsitesLiveDemo lang={locale} />;
    case "branding":
      return <BrandingLiveDemo lang={locale} />;
    case "seo":
      return <SeoLiveDemo lang={locale} />;
    case "maps":
      return <MapsLiveDemo lang={locale} />;
    case "social":
    case "ads":
      return <SocialLiveDemo lang={locale} />;
    case "maintenance":
    case "webcare":
      return <WebCareLiveDemo lang={locale} />;
    case "crm":
    case "strategy":
      return <CrmLiveDemo lang={locale} />;
    case "robotics":
    case "ai":
      return <RoboticsLiveDemo lang={locale} />;
    default:
      return <WebsitesLiveDemo lang={locale} />;
  }
}
