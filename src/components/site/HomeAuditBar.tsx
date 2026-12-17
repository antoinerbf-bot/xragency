import { useState, type FormEvent } from "react";
import { Check, Globe2, MessageCircle } from "lucide-react";
import { useLang, type Lang } from "@/lib/i18n";
import { CONTACT } from "@/lib/content";

const COPY: Record<
  Lang,
  {
    eyebrow: string;
    title: string;
    sub: string;
    placeholder: string;
    btn: string;
    loading: string;
    err: string;
    fixCta: string;
  }
> = {
  fr: {
    eyebrow: "Audit gratuit · 1 clic",
    title: "Vous avez déjà un site ? Testez-le instantanément.",
    sub: "Entrez votre adresse pour obtenir sa note sur 100 et les 3 points prioritaires qui freinent vos ventes.",
    placeholder: "https://votre-site.com",
    btn: "Analyser",
    loading: "Analyse...",
    err: "Vérifiez l'adresse de votre site et réessayez.",
    fixCta: "Corriger ces points avec un expert",
  },
  en: {
    eyebrow: "Free 1-Click Audit",
    title: "Already have a website? Test it instantly.",
    sub: "Enter your URL to get an instant /100 score and the top 3 issues holding back conversions.",
    placeholder: "https://your-website.com",
    btn: "Analyze",
    loading: "Analyzing...",
    err: "Please check your URL and try again.",
    fixCta: "Fix these points with an expert",
  },
  vi: {
    eyebrow: "Kiểm tra miễn phí · 1 nhấp chuột",
    title: "Đã có website? Kiểm tra ngay lập tức.",
    sub: "Nhập địa chỉ website để nhận điểm /100 và 3 điểm quan trọng cần tối ưu để tăng khách hàng.",
    placeholder: "https://website-cua-ban.com",
    btn: "Phân tích",
    loading: "Đang phân tích...",
    err: "Vui lòng kiểm tra lại địa chỉ website.",
    fixCta: "Tối ưu cùng chuyên gia",
  },
  ar: {
    eyebrow: "فحص مجاني بنقرة واحدة",
    title: "لديك موقع بالفعل؟ اختبره فورًا.",
    sub: "أدخل رابط موقعك للحصول على تقييم من 100 وأهم 3 نقاط تؤثر على مبيعاتك.",
    placeholder: "https://your-site.com",
    btn: "تحليل",
    loading: "جارٍ التحليل...",
    err: "يرجى التحقق من رابط الموقع والمحاولة مجددًا.",
    fixCta: "حسّن هذه النقاط مع خبير",
  },
  ru: {
    eyebrow: "Бесплатный аудит · 1 клик",
    title: "Уже есть сайт? Проверьте его за секунду.",
    sub: "Введите адрес сайта — получите оценку из 100 и 3 главные точки роста продаж.",
    placeholder: "https://vash-site.com",
    btn: "Проверить",
    loading: "Анализ...",
    err: "Проверьте адрес сайта и попробуйте ещё раз.",
    fixCta: "Исправить с экспертом",
  },
};

export function HomeAuditBar() {
  const { lang } = useLang();
  const c = COPY[lang] ?? COPY.fr;
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    score: number;
    url: string;
    findings: { label: string; detail: string }[];
  } | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const normalized = /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`;
      const res = await fetch("/api/audit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          url: normalized,
          types: ["design", "seo", "conversion"],
          sector: "other",
          budget: "1000_2500",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || c.err);
      setResult({
        score: data.score,
        url: data.url,
        findings: (data.findings ?? []).slice(0, 3),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : c.err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="audit"
      dir={lang === "ar" ? "rtl" : "ltr"}
      className="border-y border-[#1A1815]/10 bg-[#FAF8F5] py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="rounded-[28px] border border-[#D8B788]/30 bg-[#12100D] p-8 text-white shadow-[0_24px_60px_-20px_rgba(16,17,20,0.45)] sm:p-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <div className="flex items-center gap-2.5">
                <span className="h-px w-7 bg-[#E5C696]" />
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E5C696]">
                  {c.eyebrow}
                </p>
              </div>
              <h2 className="mt-3 font-serif text-3xl font-medium tracking-[-0.02em] text-white sm:text-4xl">
                {c.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-base">{c.sub}</p>
            </div>

            <div className="lg:col-span-6">
              <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Globe2 className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#E5C696]/70" />
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder={c.placeholder}
                    className="h-12 w-full rounded-full border border-white/20 bg-white/10 pl-11 pr-5 text-sm text-white placeholder:text-white/50 outline-none focus:border-[#E5C696]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!url.trim() || loading}
                  className="h-12 shrink-0 cursor-pointer rounded-full bg-[#E5C696] px-7 text-sm font-bold text-[#14110E] transition hover:bg-[#F2D7B0] disabled:opacity-50"
                >
                  {loading ? c.loading : c.btn}
                </button>
              </form>

              {error && <p className="mt-3 text-xs font-medium text-amber-300">{error}</p>}

              {result && (
                <div className="mt-5 rounded-2xl border border-[#E5C696]/30 bg-white/[0.06] p-5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="truncate text-sm font-medium text-white/80">{result.url}</span>
                    <span className="font-serif text-2xl font-semibold text-[#E5C696]">{result.score}/100</span>
                  </div>
                  <ul className="mt-3 space-y-2 text-sm text-white/80">
                    {result.findings.map((f, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-[#E5C696]" />
                        <span>
                          <strong className="text-white">{f.label} :</strong> {f.detail}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <a
                    href={`${CONTACT.whatsapp}?text=${encodeURIComponent(`Audit ${result.url} (${result.score}/100)`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#E5C696] px-5 py-2 text-xs font-bold text-[#14110E] transition hover:bg-[#F2D7B0]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>{c.fixCta}</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
