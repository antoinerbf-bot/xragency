import { useEffect, useState } from "react";
import { ArrowRight, Calculator, MessageCircle, X } from "lucide-react";
import { useLang, type Lang } from "@/lib/i18n";
import { useFunnel } from "@/lib/funnel";
import { CONTACT } from "@/lib/content";

const COPY: Record<
  Lang,
  {
    estimate: string;
    selectedLabel: (n: number) => string;
    whatsapp: string;
    close: string;
  }
> = {
  fr: {
    estimate: "Estimer mon projet",
    selectedLabel: (n) => (n > 0 ? `${n} service${n > 1 ? "s" : ""} sélectionné${n > 1 ? "s" : ""}` : "Devis en 30 sec"),
    whatsapp: "WhatsApp",
    close: "Masquer la barre",
  },
  en: {
    estimate: "Estimate my project",
    selectedLabel: (n) => (n > 0 ? `${n} service${n > 1 ? "s" : ""} selected` : "30-sec quote"),
    whatsapp: "WhatsApp",
    close: "Hide bar",
  },
  vi: {
    estimate: "Báo giá dự án",
    selectedLabel: (n) => (n > 0 ? `Đã chọn ${n} dịch vụ` : "Báo giá 30 giây"),
    whatsapp: "WhatsApp",
    close: "Ẩn thanh",
  },
  ar: {
    estimate: "احسب تكلفة مشروعك",
    selectedLabel: (n) => (n > 0 ? `تم اختيار ${n} خدمات` : "عرض سعر في 30 ثانية"),
    whatsapp: "واتساب",
    close: "إخفاء",
  },
  ru: {
    estimate: "Рассчитать проект",
    selectedLabel: (n) => (n > 0 ? `Выбрано услуг: ${n}` : "Расчёт за 30 сек"),
    whatsapp: "WhatsApp",
    close: "Скрыть",
  },
};

export function StickyFunnelCTA() {
  const { lang, price } = useLang();
  const locale = (lang in COPY ? lang : "fr") as Lang;
  const c = COPY[locale];
  const { selectedServices, computedPricing, scrollToSection, buildWhatsAppUrl } = useFunnel();

  const [visible, setVisible] = useState(false);
  const [minimized, setMinimized] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrolledPastHero = window.scrollY > window.innerHeight * 0.72;
      const nearBottom = window.innerHeight + window.scrollY >= document.body.offsetHeight - 360;
      setVisible(scrolledPastHero && !nearBottom);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!visible || minimized) return null;

  const waHref = selectedServices.length > 0 ? buildWhatsAppUrl(locale) : CONTACT.whatsapp;

  return (
    <div
      dir={locale === "ar" ? "rtl" : "ltr"}
      className="fixed bottom-3 inset-x-3 z-40 sm:bottom-5 sm:right-5 sm:left-auto sm:w-[390px] pointer-events-none"
    >
      <div className="pointer-events-auto rounded-2xl border border-[#C5A880]/35 bg-[#171613]/95 px-3.5 py-3 text-[#FAF8F5] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-white/10 pb-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 animate-pulse" />
            <span className="truncate font-mono text-[11px] font-semibold uppercase tracking-wider text-[#E5C696]">
              {c.selectedLabel(selectedServices.length)}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {selectedServices.length > 0 && computedPricing.totalOnce > 0 && (
              <span className="font-mono text-xs font-bold text-white">
                {price(computedPricing.totalOnce)}
                {computedPricing.totalMonth > 0 && (
                  <span className="text-[11px] font-normal text-white/70">
                    {" "}+ {price(computedPricing.totalMonth)}/m
                  </span>
                )}
              </span>
            )}
            <button
              type="button"
              onClick={() => setMinimized(true)}
              aria-label={c.close}
              className="grid h-6 w-6 place-items-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-[1.35fr_1fr] gap-2">
          <button
            type="button"
            onClick={() => scrollToSection("#quote")}
            className="flex h-11 items-center justify-center gap-2 rounded-xl bg-[#FAF8F5] px-3.5 text-xs font-semibold text-[#171613] shadow-sm transition hover:bg-white active:scale-[0.98] cursor-pointer"
          >
            <Calculator className="h-3.5 w-3.5 text-[#A67C40] shrink-0" />
            <span className="truncate">{c.estimate}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 rtl:rotate-180" />
          </button>

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25 active:scale-[0.98]"
          >
            <MessageCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{c.whatsapp}</span>
          </a>
        </div>
      </div>
    </div>
  );
}
