import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useLocation,
  useNavigate,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import adaptiveDesignCss from "../adaptive-design-2026.css?url";
import interactionMotionCss from "../interaction-motion-2026.css?url";
import studyComfortCss from "../study-comfort.css?url";
import landingV3Css from "../landing-v3.css?url";
import dashboardFocusCss from "../dashboard-focus.css?url";
import exploreCss from "../explore-2026.css?url";
import explanationLessonCss from "../explanation-lesson.css?url";
import minimalLayoutCss from "../minimal-layout-2026.css?url";
import modernWorkspaceCss from "../modern-workspace-2026.css?url";
import editorialFormsCss from "../editorial-forms-2026.css?url";
import editorialLearningCss from "../editorial-learning-2026.css?url";
import solutionsLibraryCss from "../solutions-library.css?url";
import quietLearningCss from "../quiet-learning-2026.css?url";
import siteExperienceCss from "../site-experience-2026.css?url";
import atlasSelectableCss from "../styles/atlas-selectable.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AppHeader } from "@/components/AppHeader";
import { RelaunchScreen } from "@/components/RelaunchScreen";
import { MobileNav } from "@/components/MobileNav";
import { PersonalizationControls } from "@/components/PersonalizationControls";
import { Toaster } from "@/components/ui/sonner";
import { supabase, hasSupabaseConfig, ensureBrowserSupabaseConfig } from "@/integrations/supabase/client";
import { readOnboarding, ONBOARDING_CHANGED } from "@/lib/onboarding";
import type { Session } from "@supabase/supabase-js";
import { useState } from "react";
import { pullAndMerge } from "@/lib/progress";
import { TranslationProvider } from "@/components/EnglishText";
import { THEME_INIT_SCRIPT, initAppearance } from "@/lib/theme";
import { useLang } from "@/lib/lang";

function NotFoundComponent() {
  const lang = useLang();
  const words = lang === "en" ? {
    title: "Page not found", help: "This page does not exist or may have moved.", home: "Back to home",
  } : lang === "ru" ? {
    title: "Страница не найдена", help: "Страница не существует или её адрес изменился.", home: "На главную",
  } : {
    title: "Էջը չի գտնվել", help: "Այս էջը գոյություն չունի կամ դրա հասցեն փոխվել է։", home: "Գլխավոր էջ",
  };
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">{words.title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {words.help}
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {words.home}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const lang = useLang();
  const words = lang === "en" ? {
    title: "This page didn't load", message: "Something went wrong. Please try again or return home.", retry: "Try again", home: "Go home",
  } : lang === "ru" ? {
    title: "Не удалось загрузить страницу", message: "Произошла ошибка. Попробуйте снова или вернитесь на главную.", retry: "Повторить", home: "На главную",
  } : {
    title: "Էջը չհաջողվեց բեռնել", message: "Տեղի է ունեցել սխալ։ Փորձիր կրկին կամ վերադարձիր գլխավոր էջ։", retry: "Կրկին փորձել", home: "Գլխավոր էջ",
  };
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {words.title}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {words.message}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {words.retry}
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            {words.home}
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { name: "theme-color", content: "#141e42" },
      { name: "application-name", content: "Shtemarm" },
      { name: "google-site-verification", content: "InvqhMBgY6g8r9G17BLWthQsPSKpetfpNqSguZ_km6E" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Shtemarm" },
      { property: "og:locale", content: "hy_AM" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "stylesheet",
        href: adaptiveDesignCss,
      },
      {
        rel: "stylesheet",
        href: interactionMotionCss,
      },
      { rel: "stylesheet", href: studyComfortCss },
      { rel: "stylesheet", href: landingV3Css },
      { rel: "stylesheet", href: dashboardFocusCss },
      { rel: "stylesheet", href: exploreCss },
      { rel: "stylesheet", href: explanationLessonCss },
      { rel: "stylesheet", href: minimalLayoutCss },
      { rel: "stylesheet", href: modernWorkspaceCss },
      { rel: "stylesheet", href: editorialFormsCss },
      { rel: "stylesheet", href: editorialLearningCss },
      { rel: "stylesheet", href: solutionsLibraryCss },
      { rel: "stylesheet", href: atlasSelectableCss },
      { rel: "stylesheet", href: quietLearningCss },
      { rel: "stylesheet", href: siteExperienceCss },
      { rel: "icon", href: "/shtemarm-logo.svg", type: "image/svg+xml" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "alternate icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Noto+Sans+Armenian:wght@400;500;600;700;800&family=Noto+Sans:wght@400;500;600;700;800&family=Noto+Serif+Armenian:wght@400;600&family=Literata:opsz,wght@7..72,400;7..72,600&family=JetBrains+Mono:wght@400;600&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const lang = useLang();
  return (
    <html lang={lang}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

const maintenanceMode = import.meta.env.VITE_MAINTENANCE_MODE === "true";

function RootComponent() {
  if (maintenanceMode) return <RelaunchScreen />;
  return <ActiveApp />;
}

const PUBLIC_PATHS = new Set(["/", "/auth", "/about", "/privacy", "/terms", "/download"]);
// Signed-out visitors may open the dashboard, book and section pages for a short
// answer trial (see src/lib/guest-trial.ts). Every other page still needs sign-in.
const GUEST_TRIAL_PATH = /^\/(dashboard|book\/\d+|study\/\d+\/\d+)$/;
function AuthBoundary({children}:{children:ReactNode}) {
  const lang = useLang();
  const location=useLocation();
  const navigate=useNavigate();
  const [status,setStatus]=useState<"loading"|"signed-in"|"signed-out"|"unavailable">("loading");
  const [userId,setUserId]=useState("");
  const [onboardingVersion,setOnboardingVersion]=useState(0);
  const pathname=location.pathname === "/" ? "/" : location.pathname.replace(/\/+$/, "");
  const isPublic=PUBLIC_PATHS.has(pathname);
  const isGuestTrial=GUEST_TRIAL_PATH.test(pathname);
  useEffect(()=>{
    let active=true;
    let subscription: {unsubscribe:()=>void}|undefined;
    const check=async()=>{
      try {
        const ready=await ensureBrowserSupabaseConfig();
        if(!active)return;
        if(!ready){setStatus("unavailable");return;}
        const {data,error}=await supabase.auth.getSession();
        if(!active)return;
        if(error){setStatus("unavailable");return;}
        setUserId(data.session?.user.id??"");
        setStatus(data.session?"signed-in":"signed-out");
        const listener=supabase.auth.onAuthStateChange((_event,session:Session|null)=>{
          if(!active)return;
          setUserId(session?.user.id??"");
          setStatus(session?"signed-in":"signed-out");
        });
        subscription=listener.data.subscription;
      }catch{if(active)setStatus("unavailable");}
    };
    void check();
    return()=>{active=false;subscription?.unsubscribe()};
  },[]);
  useEffect(()=>{
    const update=()=>setOnboardingVersion(v=>v+1);
    window.addEventListener(ONBOARDING_CHANGED,update);
    return()=>window.removeEventListener(ONBOARDING_CHANGED,update);
  },[]);
  useEffect(()=>{
    if(status==="loading"||status==="unavailable")return;
    if(status==="signed-out"&&!isPublic&&!isGuestTrial){void navigate({to:"/auth",replace:true});return;}
    if(status==="signed-in"&&userId){
      const onboarded=!!readOnboarding(userId);
      if(!onboarded&&!isPublic&&pathname!=="/onboarding"){void navigate({to:"/onboarding",replace:true});return;}
      if(onboarded&&pathname==="/onboarding"){void navigate({to:"/dashboard",replace:true});return;}
    }
  },[status,userId,isPublic,pathname,navigate,onboardingVersion]);
  // The landing page and auth are public. All study pages fail closed while
  // the auth service is loading or unavailable. Never render protected content first.
  if(isPublic||(isGuestTrial&&(status==="signed-out"||status==="unavailable")))return <>{children}</>;
  const statusCopy = lang === "en"
    ? { loading: "Checking your sign-in…", unavailable: "Sign-in is temporarily unavailable. Please try again later.", auth: "Opening sign-in…", onboarding: "Opening setup…", dashboard: "Opening your dashboard…" }
    : lang === "ru"
      ? { loading: "Проверяем вход…", unavailable: "Сервис входа временно недоступен. Попробуй позже.", auth: "Переход ко входу…", onboarding: "Открываем настройку профиля…", dashboard: "Открываем панель обучения…" }
      : { loading: "Ստուգվում է մուտքը…", unavailable: "Մուտքի ծառայությունը ժամանակավորապես անհասանելի է։ Փորձիր կրկին ավելի ուշ։", auth: "Անցում մուտքի էջ…", onboarding: "Անցում ծանոթացման էջ…", dashboard: "Բացվում է Dashboard-ը…" };
  if(status==="loading"||status==="unavailable")return <div role="status" aria-live="polite" className="mx-auto max-w-lg rounded-2xl border bg-card p-6 text-sm text-muted-foreground">
    {status==="loading" ? statusCopy.loading : statusCopy.unavailable}
  </div>;
  if(status!=="signed-in"||!userId)return <div role="status" aria-live="polite" className="p-6 text-sm text-muted-foreground">{statusCopy.auth}</div>;
  if(!readOnboarding(userId)&&pathname!=="/onboarding")return <div role="status" aria-live="polite" className="p-6 text-sm text-muted-foreground">{statusCopy.onboarding}</div>;
  if(readOnboarding(userId)&&pathname==="/onboarding")return <div role="status" aria-live="polite" className="p-6 text-sm text-muted-foreground">{statusCopy.dashboard}</div>;
  return <>{children}</>;
}
function ActiveApp() {
  const { queryClient } = Route.useRouteContext();
  const lang = useLang();
  const location=useLocation();
  const publicView=location.pathname==="/";
  const practiceView=/^\/(?:study|test|exam|level-test|history|biology|physics)(?:[/.]|$)/.test(location.pathname) || location.pathname==="/math/play";
  useEffect(() => {
    return initAppearance();
  }, []);
  useEffect(() => {
    // Offline study pages are usable without a configured cloud account.
    if (!hasSupabaseConfig()) return;
    void pullAndMerge().catch((error) => console.warn("[Shtemarm] Progress sync unavailable", error));
    try {
      const { data } = supabase.auth.onAuthStateChange((event) => {
        if (event === "SIGNED_IN") {
          void pullAndMerge().catch((error) => console.warn("[Shtemarm] Progress sync unavailable", error));
        }
      });
      return () => data.subscription.unsubscribe();
    } catch (error) {
      console.warn("[Shtemarm] Auth not available; offline library remains accessible", error);
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <a className="skip-link" href="#main-content">
        {lang === "en" ? "Skip to content" : lang === "ru" ? "Перейти к содержимому" : "Անցնել հիմնական բովանդակությանը"}
      </a>
      {!publicView && <AppHeader />}
      {!publicView && <PersonalizationControls inline />}
      <main id="main-content" data-study-focus={practiceView ? "true" : undefined} tabIndex={-1} className="mx-auto box-border w-full min-w-0 max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pt-10">
        <TranslationProvider><AuthBoundary><Outlet /></AuthBoundary></TranslationProvider>
      </main>
      {!publicView && <MobileNav />}
      <Toaster />
    </QueryClientProvider>
  );
}


