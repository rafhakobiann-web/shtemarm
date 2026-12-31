import { useEffect, useRef, useState, type MouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { BookOpen, Bot, ClipboardCheck, House, Wrench } from "@/components/icons";
import { useLang, useTx } from "@/lib/lang";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

/** Five stable destinations: Home → Subjects → Tests → AI teacher → Tools. Settings lives in the header. */
export const MOBILE_TAB_TARGETS = [
  { id: "home", to: "/dashboard", hash: "" },
  { id: "subjects", to: "/explore", hash: "" },
  { id: "tests", to: "/explore", hash: "exams" },
  { id: "ai", to: "/chat", hash: "" },
  { id: "tools", to: "/study-tools", hash: "" },
] as const;

/** Routes where a test or exercise is in progress; leaving them asks for confirmation. */
export const STUDY_FOCUS_PATTERN = /^\/(?:study|test|exam|level-test|history|biology|physics|chemistry|geography|russian)(?:[/.]|$)/;

export function isStudyFocusPath(pathname: string): boolean {
  return STUDY_FOCUS_PATTERN.test(pathname) || pathname === "/math/play";
}

export function getMobileNavIndex(pathname: string, hash = ""): number {
  const path = pathname.replace(/\/+$/, "") || "/";
  const anchor = hash.replace(/^#/, "");
  if (path === "/" || path === "/dashboard") return 0;
  if (path === "/explore") return anchor === "exams" ? 2 : 1;
  if (path === "/chat") return 3;
  if (["/profile", "/learning-insights", "/practice-history", "/onboarding", "/auth", "/about", "/download", "/changelog", "/feedback", "/support", "/admin/explanations", "/admin/feedback"].includes(path)) return -1;
  if ([
    "/study-tools", "/flashcards", "/mini-games", "/assessment-builder", "/calc",
    "/vocabulary", "/mistakes", "/english-grammar", "/english-tests",
    "/math-handbook", "/math-review", "/study-plan", "/study-preferences",
    "/study-library", "/solutions", "/formulas", "/math-videos",
    "/search", "/learn", "/math/play", "/achievements",
  ].includes(path)) return 4;
  if (
    path.startsWith("/book/") || path.startsWith("/study/") ||
    path.startsWith("/math/books") || path === "/history-book" ||
    path.startsWith("/physics/books") || path.startsWith("/physics/original") || path === "/biology/original" ||
    path.startsWith("/subject/")
  ) return 1;
  if (
    path.startsWith("/exam/") || path.startsWith("/test/") ||
    path.startsWith("/level-test/") || path === "/math" ||
    path === "/history" || path === "/biology" ||
    path.startsWith("/physics/scan-practice")
  ) return 2;
  return -1;
}

const COPY = {
  hy: {
    labels: ["Գլխավոր", "Առարկաներ", "Թեստեր", "AI ուսուցիչ", "Գործիքներ"],
    title: "Թեստը դեռ ընթացքի մեջ է",
    body: "Եթե հիմա դուրս գաս, ընթացիկ թեստը կընդհատվի։ Արդեն տրված պատասխանները կմնան պահպանված։",
    stay: "Մնալ թեստում", leave: "Դուրս գալ",
  },
  en: {
    labels: ["Home", "Subjects", "Tests", "AI teacher", "Tools"],
    title: "A test is still in progress",
    body: "If you leave now, the current test will stop. Answers you have already given stay saved.",
    stay: "Stay in test", leave: "Leave",
  },
  ru: {
    labels: ["Главная", "Предметы", "Тесты", "AI-учитель", "Инструменты"],
    title: "Тест ещё идёт",
    body: "Если вы уйдёте сейчас, текущий тест прервётся. Уже данные ответы сохранятся.",
    stay: "Остаться в тесте", leave: "Выйти",
  },
} as const;

type DragState = { pointerId: number; startX: number; startY: number; moved: boolean };

export function MobileNav() {
  const tx = useTx();
  const lang = useLang();
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const selected = getMobileNavIndex(pathname, typeof hash === "string" ? hash : "");
  const studyFocus = isStudyFocusPath(pathname);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [pendingTab, setPendingTab] = useState<(typeof MOBILE_TAB_TARGETS)[number] | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);
  const t = COPY[lang];

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const update = () => {
      const active = document.activeElement;
      const editing = active instanceof HTMLElement &&
        (active.matches("input,textarea") || active.isContentEditable);
      setKeyboardOpen(editing && window.innerHeight - viewport.height > 150);
    };
    viewport.addEventListener("resize", update);
    document.addEventListener("focusin", update);
    document.addEventListener("focusout", update);
    return () => {
      viewport.removeEventListener("resize", update);
      document.removeEventListener("focusin", update);
      document.removeEventListener("focusout", update);
    };
  }, []);

  useEffect(() => {
    const anchor = hash?.replace(/^#/, "");
    const dashboardAnchor = (pathname === "/" || pathname === "/dashboard") &&
      (anchor === "subjects" || anchor === "exams");
    const exploreAnchor = pathname === "/explore" &&
      (anchor === "subjects" || anchor === "exams" || anchor === "tools");
    if (!dashboardAnchor && !exploreAnchor) return;
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(anchor)?.scrollIntoView({
        behavior: window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ? "auto" : "smooth",
        block: "start",
      });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [pathname, hash]);

  const prefersReducedMotion = () =>
    typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.dataset.navActive = selected >= 0 ? "true" : "false";
    el.style.setProperty("--nav-pos", String(Math.max(0, selected)));
  }, [selected, pathname, hash]);

  const tabs = [
    { ...MOBILE_TAB_TARGETS[0], label: t.labels[0], icon: House },
    { ...MOBILE_TAB_TARGETS[1], label: t.labels[1], icon: BookOpen },
    { ...MOBILE_TAB_TARGETS[2], label: t.labels[2], icon: ClipboardCheck },
    { ...MOBILE_TAB_TARGETS[3], label: t.labels[3], icon: Bot },
    { ...MOBILE_TAB_TARGETS[4], label: t.labels[4], icon: Wrench },
  ] as const;

  const tabIndexAt = (clientX: number): number | null => {
    const el = trackRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (!rect.width) return null;
    return Math.max(0, Math.min(tabs.length - 1, Math.floor(((clientX - rect.left) / rect.width) * tabs.length)));
  };

  const clearPressedIcons = () => {
    trackRef.current?.querySelectorAll<HTMLAnchorElement>("a[data-pressing]").forEach((link) => {
      link.removeAttribute("data-pressing");
      link.style.removeProperty("--press-x");
    });
  };

  const followFinger = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    if (prefersReducedMotion()) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width) return;
    const pos = Math.max(0, Math.min(tabs.length - 1, ((clientX - rect.left) / rect.width) * tabs.length - 0.5));
    el.style.setProperty("--nav-pos", pos.toFixed(3));
    clearPressedIcons();
    const index = tabIndexAt(clientX);
    const link = index === null ? null : el.querySelectorAll<HTMLAnchorElement>("a")[index];
    if (link) {
      const linkRect = link.getBoundingClientRect();
      const dx = Math.max(-6, Math.min(6, clientX - (linkRect.left + linkRect.width / 2)));
      link.style.setProperty("--press-x", `${dx.toFixed(1)}px`);
      link.setAttribute("data-pressing", "true");
    }
  };

  const resetIndicator = () => {
    const el = trackRef.current;
    if (!el) return;
    el.dataset.dragging = "false";
    el.style.setProperty("--nav-pos", String(Math.max(0, selected)));
    clearPressedIcons();
  };

  const onTrackPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const link = (event.target as Element | null)?.closest?.("a");
    if (!link) return;
    suppressClickRef.current = false;
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, moved: false };
    // Keep receiving pointer events if a finger or mouse leaves the dock mid-drag.
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* detached during navigation */ }
    trackRef.current?.setAttribute("data-dragging", "true");
    followFinger(event.clientX);
  };

  const onTrackPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) {
      if (event.pointerType === "mouse" && !prefersReducedMotion()) {
        const index = tabIndexAt(event.clientX);
        const el = trackRef.current;
        if (index !== null && el) {
          el.dataset.dragging = "false";
          el.style.setProperty("--nav-pos", String(index));
        }
      }
      return;
    }
    if (drag.pointerId !== event.pointerId) return;
    if (!drag.moved) {
      const distance = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
      if (distance > 8) drag.moved = true;
    }
    if (drag.moved) followFinger(event.clientX);
  };

  const onTrackPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch { /* the browser may already have released capture */ }
    if (!drag.moved) {
      resetIndicator();
      // A plain tap uses the link's own click and route change.
      if (event.pointerType === "mouse") {
        const index = tabIndexAt(event.clientX);
        const el = trackRef.current;
        if (index !== null && el) {
          el.dataset.dragging = "false";
          el.style.setProperty("--nav-pos", String(index));
        }
      }
      return;
    }
    const index = tabIndexAt(event.clientX);
    suppressClickRef.current = true;
    resetIndicator();
    window.setTimeout(() => { suppressClickRef.current = false; }, 120);
    if (index === null || index === selected) return;
    const tab = MOBILE_TAB_TARGETS[index];
    if (studyFocus) {
      setPendingTab(tab);
    } else {
      void navigate({ to: tab.to, hash: tab.hash || undefined });
    }
  };

  const onTrackPointerCancel = (event: ReactPointerEvent<HTMLDivElement>) => {
    dragRef.current = null;
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch { /* the browser may already have released capture */ }
    resetIndicator();
  };

  const onTrackPointerLeave = () => {
    if (!dragRef.current) resetIndicator();
  };

  const onTabClick = (event: MouseEvent<HTMLAnchorElement>, tab: (typeof MOBILE_TAB_TARGETS)[number], index: number) => {
    if (suppressClickRef.current) {
      event.preventDefault();
      return;
    }
    // Warn only when a test or exercise is open and the person is about to leave it.
    if (!studyFocus || index === selected) return;
    event.preventDefault();
    setPendingTab(tab);
  };

  const confirmLeave = () => {
    const tab = pendingTab;
    setPendingTab(null);
    if (!tab) return;
    void navigate({ to: tab.to, hash: tab.hash || undefined });
  };

  return (
    <>
      <nav
        hidden={keyboardOpen}
        aria-label={tx("Արագ նավարկում")}
        className="site-mobile-nav sht-quiet-mobile-nav fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <div
          ref={trackRef}
          className="site-mobile-nav-dock relative mx-auto grid max-w-xl grid-cols-5"
          data-nav-active={selected >= 0 ? "true" : "false"}
          data-dragging="false"
          onPointerDown={onTrackPointerDown}
          onPointerMove={onTrackPointerMove}
          onPointerUp={onTrackPointerUp}
          onPointerCancel={onTrackPointerCancel}
          onPointerLeave={onTrackPointerLeave}
        >
          <span aria-hidden="true" className="site-mobile-nav-indicator" />
          {tabs.map(({ id, to, hash: tabHash, label, icon: Icon }, index) => (
            <Link
              key={id}
              to={to}
              {...(tabHash ? { hash: tabHash } : {})}
              onClick={(event) => onTabClick(event, MOBILE_TAB_TARGETS[index], index)}
              aria-current={selected === index ? "page" : undefined}
              aria-label={label}
              className={
                "sht-follow relative z-[1] flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-primary " +
                (selected === index ? "text-primary" : "text-muted-foreground hover:text-foreground")
              }
            >
              <Icon aria-hidden="true" className="size-5" stroke={selected === index ? 2.2 : 1.8} />
              <span className="block max-w-full truncate">{label}</span>
            </Link>
          ))}
        </div>
      </nav>

      <AlertDialog open={pendingTab !== null} onOpenChange={(open) => { if (!open) setPendingTab(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.title}</AlertDialogTitle>
            <AlertDialogDescription>{t.body}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t.stay}</AlertDialogCancel>
            <AlertDialogAction onClick={confirmLeave}>{t.leave}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
