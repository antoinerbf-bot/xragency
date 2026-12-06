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

  // Optional Microsoft Clarity (video replays & heatmaps) if VITE_CLARITY_PROJECT_ID is configured
  useEffect(() => {
    const clarityId = import.meta.env.VITE_CLARITY_PROJECT_ID as string | undefined;
    if (!clarityId || typeof window === "undefined") return;
    if (document.getElementById("xr-clarity-script")) return;
    const script = document.createElement("script");
    script.id = "xr-clarity-script";
    script.async = true;
    script.textContent = `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "${clarityId}");`;
    document.head.appendChild(script);
  }, []);

  // Track route changes + time on previous page
  useEffect(() => {
    const nextPath = location.pathname || "/";
    if (nextPath.startsWith("/crm") || nextPath.startsWith("/dashboard")) return;

    if (pathRef.current && pathRef.current !== nextPath) {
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

    trackPageView(nextPath);

    // Observe major sections with id="..." for section visibility drop-off
    const timer = setTimeout(() => {
      if (typeof IntersectionObserver === "undefined") return;
      const sections = Array.from(document.querySelectorAll("section[id]"));
      if (sections.length === 0) return;

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const id = entry.target.getAttribute("id");
              if (id && !sectionsSeenRef.current.has(id)) {
                sectionsSeenRef.current.add(id);
                trackEvent("section_view", `Section #${id}`, {
                  section: id,
                  scrollDepth: maxPageScrollRef.current,
                });
              }
            }
          }
        },
        { threshold: 0.25 },
      );

      sections.forEach((el) => observer.observe(el));
      return () => observer.disconnect();
    }, 600);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  // Global scroll depth, CTA/WhatsApp/Tel/Email clicks, Rage clicks & pagehide beacon
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) return;
      const pct = Math.min(100, Math.max(0, Math.round((window.scrollY / docHeight) * 100)));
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

    let lastClickTarget: Element | null = null;
    let clickTimes: number[] = [];

    const handleClick = (e: MouseEvent) => {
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
        const timeSpent = Math.max(1, Math.round((Date.now() - pageEnteredAtRef.current) / 1000));
        trackEvent("page_exit", `Fermeture ${pathRef.current || "/"}`, {
          scrollDepth: maxPageScrollRef.current,
          timeOnPageSec: timeSpent,
        });
        flushAnalytics(true);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    document.addEventListener("click", handleClick, true);
    document.addEventListener("visibilitychange", handleVisibilityOrExit);
    window.addEventListener("pagehide", handleVisibilityOrExit);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      document.removeEventListener("click", handleClick, true);
      document.removeEventListener("visibilitychange", handleVisibilityOrExit);
      window.removeEventListener("pagehide", handleVisibilityOrExit);
    };
  }, []);

  return null;
}
