import { useEffect, useRef } from "react";
import { useLocation } from "@tanstack/react-router";
import { flushAnalytics, trackEvent, trackPageView } from "@/lib/analytics/tracker";

const SCROLL_MILESTONES = [25, 50, 75, 90, 100];

export function SiteAnalyticsTracker() {
  const location = useLocation();
  const pathRef = useRef<string>("");
  const pageEnteredAtRef = useRef<number>(Date.now());
  const scrollMilestonesHitRef = useRef<Set<number>>(new Set());
  const maxPageScrollRef = useRef<number>(0);
  const sectionsSeenRef = useRef<Set<string>>(new Set());
  const activeSectionsRef = useRef<Map<string, number>>(new Map());
  const currentSectionRef = useRef<string | null>(null);
  const lastFocusedFieldRef = useRef<{ label: string; section: string | null } | null>(null);
  const formSubmittedRef = useRef<boolean>(false);
  const exitIntentSentRef = useRef<boolean>(false);

  const flushActiveSectionDwells = () => {
    const now = Date.now();
    for (const [id, enteredAt] of activeSectionsRef.current.entries()) {
      const dwellSec = Math.round((now - enteredAt) / 1000);
      if (dwellSec >= 2 && dwellSec <= 1800) {
        trackEvent("section_dwell", `Temps #${id} (${dwellSec}s)`, {
          section: id,
          timeOnPageSec: dwellSec,
          scrollDepth: maxPageScrollRef.current,
          metadata: { dwell_sec: dwellSec },
        });
      }
    }
    activeSectionsRef.current.clear();
  };

  // Microsoft Clarity (video replays & heatmaps) — auto-loaded from env OR Antoine's CRM Analytics settings
  useEffect(() => {
    if (typeof window === "undefined") return;
    const injectClarity = (id: string) => {
      if (!id || !/^[a-zA-Z0-9]{4,24}$/.test(id)) return;
      if (document.getElementById("xr-clarity-script")) return;
      const script = document.createElement("script");
      script.id = "xr-clarity-script";
      script.async = true;
      script.textContent = `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "${id}");`;
      document.head.appendChild(script);
    };

    const envClarityId = import.meta.env.VITE_CLARITY_PROJECT_ID as string | undefined;
    if (envClarityId) {
      injectClarity(envClarityId);
      return;
    }

    fetch("/api/analytics/clarity-config")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { clarityId?: string | null } | null) => {
        if (d?.clarityId) injectClarity(d.clarityId);
      })
      .catch(() => {});
  }, []);

  // Track route changes + time on previous page + per-section dwell time
  useEffect(() => {
    const nextPath = location.pathname || "/";
    if (nextPath.startsWith("/crm") || nextPath.startsWith("/dashboard")) return;

    if (pathRef.current && pathRef.current !== nextPath) {
      flushActiveSectionDwells();
      const timeSpent = Math.max(1, Math.round((Date.now() - pageEnteredAtRef.current) / 1000));
      trackEvent("page_exit", `Sortie ${pathRef.current}`, {
        scrollDepth: maxPageScrollRef.current,
        timeOnPageSec: timeSpent,
      });
    }

    pathRef.current = nextPath;
    pageEnteredAtRef.current = Date.now();
    scrollMilestonesHitRef.current = new Set();
    maxPageScrollRef.current = 0;
    sectionsSeenRef.current = new Set();
    activeSectionsRef.current = new Map();
    currentSectionRef.current = null;
    lastFocusedFieldRef.current = null;
    formSubmittedRef.current = false;
    exitIntentSentRef.current = false;

    trackPageView(nextPath);

    let observer: IntersectionObserver | null = null;
    const timer = setTimeout(() => {
      if (typeof IntersectionObserver === "undefined") return;
      const sections = Array.from(document.querySelectorAll("section[id], div[id][data-section]"));
      if (sections.length === 0) return;

      observer = new IntersectionObserver(
        (entries) => {
          const now = Date.now();
          for (const entry of entries) {
            const id = entry.target.getAttribute("id");
            if (!id) continue;
            if (entry.isIntersecting) {
              currentSectionRef.current = id;
              if (!activeSectionsRef.current.has(id)) {
                activeSectionsRef.current.set(id, now);
              }
              if (!sectionsSeenRef.current.has(id)) {
                sectionsSeenRef.current.add(id);
                trackEvent("section_view", `Section #${id}`, {
                  section: id,
                  scrollDepth: maxPageScrollRef.current,
                });
              }
            } else {
              const enteredAt = activeSectionsRef.current.get(id);
              if (enteredAt) {
                activeSectionsRef.current.delete(id);
                const dwellSec = Math.round((now - enteredAt) / 1000);
                if (dwellSec >= 2 && dwellSec <= 1800) {
                  trackEvent("section_dwell", `Temps #${id} (${dwellSec}s)`, {
                    section: id,
                    timeOnPageSec: dwellSec,
                    scrollDepth: maxPageScrollRef.current,
                    metadata: { dwell_sec: dwellSec },
                  });
                }
              }
            }
          }
        },
        { threshold: 0.25 },
      );

      sections.forEach((el) => observer?.observe(el));
    }, 600);

    return () => {
      clearTimeout(timer);
      observer?.disconnect();
    };
  }, [location.pathname]);

  // Global scroll depth, scroll-back, hover hesitation, form abandon, exit intent, CTA/WhatsApp/Tel/Email clicks & rage clicks
  useEffect(() => {
    if (typeof window === "undefined") return;

    let maxScrollY = 0;
    let lastScrollBackAt = 0;

    const handleScroll = () => {
      const y = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;

      if (y > maxScrollY) {
        maxScrollY = y;
      } else if (maxScrollY - y >= 450 && Date.now() - lastScrollBackAt > 12_000) {
        lastScrollBackAt = Date.now();
        const sec = currentSectionRef.current || pathRef.current || "/";
        trackEvent("scroll_back", `Relecture / retour arrière (#${sec})`, {
          section: currentSectionRef.current,
          elementText: `Retour vers #${sec}`,
          scrollDepth: maxPageScrollRef.current,
        });
      }

      const pct = Math.min(100, Math.max(0, Math.round((y / docHeight) * 100)));
      if (pct > maxPageScrollRef.current) {
        maxPageScrollRef.current = pct;
      }
      for (const m of SCROLL_MILESTONES) {
        if (pct >= m && !scrollMilestonesHitRef.current.has(m)) {
          scrollMilestonesHitRef.current.add(m);
          trackEvent("scroll", `Scroll ${m}%`, { scrollDepth: m });
        }
      }
    };

    // Hover hesitation detection (hovering a CTA/button >= 2.5s without clicking)
    let hoverTimer: number | null = null;
    let hoveredEl: HTMLElement | null = null;
    let hoverStartedAt = 0;
    const hoverSentSet = new WeakSet<HTMLElement>();

    const clearHover = () => {
      if (hoverTimer !== null) {
        window.clearTimeout(hoverTimer);
        hoverTimer = null;
      }
      hoveredEl = null;
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = (e.target as Element | null)?.closest("a, button") as HTMLElement | null;
      if (!target || target === hoveredEl || hoverSentSet.has(target)) return;
      clearHover();
      const text = (target.textContent || target.getAttribute("aria-label") || "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 80);
      if (!text || text.length < 3) return;
      hoveredEl = target;
      hoverStartedAt = Date.now();
      hoverTimer = window.setTimeout(() => {
        if (hoveredEl !== target) return;
        hoverSentSet.add(target);
        const sec = target.closest("section[id]")?.getAttribute("id") || currentSectionRef.current;
        const hoverSec = Math.max(3, Math.round((Date.now() - hoverStartedAt) / 1000));
        trackEvent("hover_hesitation", `Hésitation sur « ${text} » (${hoverSec}s sans clic)`, {
          section: sec,
          elementText: text,
          scrollDepth: maxPageScrollRef.current,
          metadata: { hover_sec: hoverSec },
        });
      }, 2500);
    };

    const handleMouseOut = (e: MouseEvent) => {
      if (!hoveredEl) return;
      const related = e.relatedTarget as Node | null;
      if (!related || !hoveredEl.contains(related)) {
        clearHover();
      }
    };

    // Track form field focus & submission to detect form abandonment
    const handleFocusIn = (e: FocusEvent) => {
      const el = e.target as HTMLElement | null;
      if (!el || !["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName)) return;
      const label =
        el.getAttribute("placeholder") ||
        el.getAttribute("aria-label") ||
        el.getAttribute("name") ||
        el.tagName;
      const sec = el.closest("section[id]")?.getAttribute("id") || currentSectionRef.current;
      lastFocusedFieldRef.current = { label: label.slice(0, 60), section: sec };
    };

    const handleSubmit = () => {
      formSubmittedRef.current = true;
      lastFocusedFieldRef.current = null;
    };

    // Desktop exit intent (cursor moving above top edge to close tab)
    const handleMouseLeaveDoc = (e: MouseEvent) => {
      if (exitIntentSentRef.current) return;
      if (e.clientY > 8) return;
      const timeSpent = Math.round((Date.now() - pageEnteredAtRef.current) / 1000);
      if (timeSpent < 5) return;
      exitIntentSentRef.current = true;
      const sec = currentSectionRef.current || pathRef.current || "/";
      trackEvent("exit_intent", `Intention de départ sur #${sec}`, {
        section: currentSectionRef.current,
        elementText: `Exit intent (#${sec})`,
        scrollDepth: maxPageScrollRef.current,
        timeOnPageSec: timeSpent,
      });
    };

    let lastClickTarget: Element | null = null;
    let clickTimes: number[] = [];

    const handleClick = (e: MouseEvent) => {
      clearHover();
      const target = e.target as Element | null;
      if (!target) return;

      // Rage click detection (3+ rapid clicks on same element within 1.5s)
      const now = Date.now();
      if (target === lastClickTarget) {
        clickTimes = clickTimes.filter((t) => now - t < 1500);
        clickTimes.push(now);
        if (clickTimes.length === 3) {
          const text = (target.textContent || target.getAttribute("aria-label") || target.tagName).trim().slice(0, 80);
          trackEvent("rage_click", `Rage click : ${text}`, {
            elementText: text,
            scrollDepth: maxPageScrollRef.current,
            immediate: true,
          });
        }
      } else {
        lastClickTarget = target;
        clickTimes = [now];
      }

      const interactive = target.closest("a, button") as HTMLElement | null;
      if (!interactive) return;

      const href = interactive.getAttribute("href") || "";
      const text = (interactive.textContent || interactive.getAttribute("aria-label") || "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 100);
      const sectionEl = interactive.closest("section[id]");
      const section = sectionEl?.getAttribute("id") || null;

      if (href.includes("wa.me") || href.includes("whatsapp.com")) {
        trackEvent("whatsapp_click", `Clic WhatsApp · ${text || "Direct"}`, {
          section,
          elementText: text || "WhatsApp",
          metadata: { href: href.slice(0, 200) },
          scrollDepth: maxPageScrollRef.current,
          immediate: true,
        });
        return;
      }

      if (href.startsWith("tel:")) {
        trackEvent("phone_click", `Appel téléphonique · ${text || href}`, {
          section,
          elementText: text || href,
          scrollDepth: maxPageScrollRef.current,
          immediate: true,
        });
        return;
      }

      if (href.startsWith("mailto:")) {
        trackEvent("email_click", `Clic Email · ${text || href}`, {
          section,
          elementText: text || href,
          scrollDepth: maxPageScrollRef.current,
          immediate: true,
        });
        return;
      }

      if (text && text.length >= 2) {
        trackEvent("cta_click", `Clic : ${text}`, {
          section,
          elementText: text,
          metadata: href ? { href: href.slice(0, 160) } : undefined,
          scrollDepth: maxPageScrollRef.current,
        });
      }
    };

    const handleVisibilityOrExit = () => {
      if (document.visibilityState === "hidden") {
        flushActiveSectionDwells();
        if (lastFocusedFieldRef.current && !formSubmittedRef.current) {
          trackEvent("form_abandon", `Abandon champ « ${lastFocusedFieldRef.current.label} »`, {
            section: lastFocusedFieldRef.current.section,
            elementText: lastFocusedFieldRef.current.label,
            scrollDepth: maxPageScrollRef.current,
          });
          lastFocusedFieldRef.current = null;
        }
        const timeSpent = Math.max(1, Math.round((Date.now() - pageEnteredAtRef.current) / 1000));
        trackEvent("page_exit", `Fermeture ${pathRef.current || "/"}`, {
          scrollDepth: maxPageScrollRef.current,
          timeOnPageSec: timeSpent,
        });
        flushAnalytics(true);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("mouseover", handleMouseOver, true);
    document.addEventListener("mouseout", handleMouseOut, true);
    document.addEventListener("focusin", handleFocusIn, true);
    document.addEventListener("submit", handleSubmit, true);
    document.addEventListener("mouseleave", handleMouseLeaveDoc);
    document.addEventListener("click", handleClick, true);
    document.addEventListener("visibilitychange", handleVisibilityOrExit);
    window.addEventListener("pagehide", handleVisibilityOrExit);

    return () => {
      clearHover();
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("mouseover", handleMouseOver, true);
      document.removeEventListener("mouseout", handleMouseOut, true);
      document.removeEventListener("focusin", handleFocusIn, true);
      document.removeEventListener("submit", handleSubmit, true);
      document.removeEventListener("mouseleave", handleMouseLeaveDoc);
      document.removeEventListener("click", handleClick, true);
      document.removeEventListener("visibilitychange", handleVisibilityOrExit);
      window.removeEventListener("pagehide", handleVisibilityOrExit);
    };
  }, []);

  return null;
}
