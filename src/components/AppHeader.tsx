import shtemthemeLogo from "@/assets/shtemtheme-logo.svg";
import { Link, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowRight, BookOpen, Clapperboard, Compass, Download, GraduationCap, HeartHandshake,
  Bot, History, House, Languages, Menu, MessageCircle, Moon, Search, Settings, Sun, UserRound, Wrench,
} from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { initLang, setLang, useLang, type Lang } from "@/lib/lang";
import { resolvedTheme, setAppearance, useAppearance } from "@/lib/theme";
import { supabase, hasSupabaseConfig } from "@/integrations/supabase/client";
import { markFeatureSeen, useFeatureSeen } from "@/lib/feature-discovery";
import { getMobileNavIndex } from "@/components/MobileNav";
import { SiteSearchDialog } from "@/components/SiteSearch";

const LANG_NAMES: Record<Lang,string> = {hy:"Հայերեն",en:"English",ru:"Русский"};

const COPY = {
  hy: {
    nav:"Հիմնական նավարկում", home:"Գլխավոր", explore:"Բացահայտել", exams:"Քննություններ",
    tools:"Գործիքներ", profile:"Իմ պրոֆիլը", more:"Ավելին", menu:"Նավարկում",
    account:"Հաշիվ", dark:"Մուգ տեսք", language:"Լեզու", browse:"Գտիր անհրաժեշտը",
    resources:"Այլ հղումներ", ai:"AI ուսուցիչ", videos:"Մաթեմատիկայի տեսադասեր", download:"Ներբեռնել հավելվածը", updates:"Թարմացումներ",
    support:"Աջակցություն", feedback:"Գրել մեզ", landing:"Ներկայացման էջ",
    examHint:"Քննություններ և վարժանքներ՝ ըստ առարկայի", newLabel:"Նոր",
  },
  en: {
    nav:"Main navigation", home:"Home", explore:"Explore", exams:"Exams", tools:"Tools",
    profile:"My Profile", more:"More",menu:"Navigation",account:"Account",
    dark:"Dark mode",language:"Language",browse:"Find what you need",
    resources:"Other links", ai:"AI teacher",videos:"Math video lessons",download:"Download app",updates:"Updates",
    support:"Support",feedback:"Contact us",landing:"About Shtemarm",
    examHint:"Exams and practice by subject", newLabel:"New",
  },
  ru: {
    nav:"Основное меню",home:"Главная",explore:"Обзор",exams:"Экзамены",tools:"Инструменты",
    profile:"Мой профиль",more:"Ещё",menu:"Навигация",account:"Аккаунт",
    dark:"Тёмная тема",language:"Язык",browse:"Найди нужное",
    resources:"Другие ссылки", ai:"AI-учитель",videos:"Видеоуроки по математике",download:"Скачать приложение",updates:"Обновления",
    support:"Поддержка",feedback:"Связаться",landing:"О Shtemarm",
    examHint:"Экзамены и задания по предметам", newLabel:"Новое",
  },
} as const;

export function AppHeader() {
  const [searchOpen, setSearchOpen] = useState(false);
  const lang = useLang();
  const t = COPY[lang];
  const location = useLocation();
  const appearance = useAppearance();
  const [hydrated,setHydrated] = useState(false);
  const [open,setOpen] = useState(false);
  const [email,setEmail] = useState<string|null>(null);
  const featureSeen = useFeatureSeen();

  useEffect(() => {
    if (location.pathname === "/math-videos") markFeatureSeen();
  }, [location.pathname]);

  useEffect(() => {initLang();setHydrated(true);}, []);
  useEffect(() => {
    if (!hasSupabaseConfig()) {setEmail(null);return;}
    let active = true;
    let eventReceived = false;
    try {
      const {data} = supabase.auth.onAuthStateChange((_event,session) => {
        eventReceived = true;
        if(active) setEmail(session?.user?.email??null);
      });
      void supabase.auth.getUser().then(({data,error}) => {
        if(active&&!eventReceived) setEmail(error?null:data.user?.email??null);
      }).catch(() => {if(active&&!eventReceived)setEmail(null);});
      return () => {active=false;data.subscription.unsubscribe();};
    } catch {setEmail(null);}
  }, []);

  const close = () => setOpen(false);
  const navClass = "sht-follow inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-bold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary lg:px-3.5";
  const menuClass = "sht-follow flex min-h-12 min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary";
  const route = location.pathname;
  const navSection = getMobileNavIndex(route, typeof location.hash === "string" ? location.hash : "");
  const examActive = navSection === 2;
  const exploreActive = navSection === 1;
  const profileActive = route === "/profile";
  const studyFocus = /^\/(?:study|test|exam|level-test|history|biology|physics)(?:[/.]|$)/.test(route) || route === "/math/play";
  const current = (yes:boolean) => yes ? "bg-primary/10 text-primary" : "";

  return (
    <header data-study-focus={studyFocus ? "true" : undefined} className="site-header sht-explore-header sticky top-0 z-30 border-b bg-card/95">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-3 py-2.5 sm:px-5">
        <Link to="/dashboard" aria-label="Shtemarm" className="inline-flex min-h-11 min-w-0 shrink-0 items-center gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-primary">
          <img src={shtemthemeLogo} alt="" aria-hidden="true" className="size-10 object-contain" />
          <span className="truncate text-base font-black tracking-tight text-foreground sm:text-lg">Shtemarm</span>
        </Link>

        <nav aria-label={t.nav} className="hidden items-center gap-0.5 lg:flex lg:gap-1">
          <Link to="/dashboard" aria-current={route==="/dashboard"?"page":undefined} className={navClass+" "+current(route==="/dashboard")}><House className="size-4 shrink-0"/><span className="whitespace-nowrap">{t.home}</span></Link>
          <Link to="/explore" aria-current={exploreActive?"page":undefined} className={navClass+" "+current(exploreActive)}><Compass className="size-4 shrink-0"/><span className="whitespace-nowrap">{t.explore}</span></Link>
          <Link to="/explore" hash="exams" aria-current={examActive?"page":undefined} className={navClass+" "+current(examActive)}><GraduationCap className="size-4 shrink-0"/><span className="whitespace-nowrap">{t.exams}</span></Link>
          <Link to="/study-tools" aria-current={navSection===4?"page":undefined} className={navClass+" "+current(navSection===4)}><Wrench className="size-4 shrink-0"/><span className="whitespace-nowrap">{t.tools}</span></Link>
          <Link to="/profile" aria-current={profileActive?"page":undefined} className={navClass+" "+current(profileActive)}><UserRound className="size-4 shrink-0"/><span className="whitespace-nowrap">{t.profile}</span></Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={()=>setSearchOpen(true)} aria-label={lang==="hy"?"Որոնել":lang==="ru"?"Поиск":"Search"}
            className="sht-follow grid size-11 place-items-center rounded-xl border bg-card text-primary transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary">
            <Search className="size-5" aria-hidden="true"/>
          </button>
          <SiteSearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
          <Link to="/profile" hash="settings" aria-label={lang==="hy"?"Կարգավորումներ":lang==="ru"?"Настройки":"Settings"}
            className="sht-follow inline-flex size-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary">
            <Settings className="size-5" aria-hidden="true" />
          </Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <Button variant="outline" size="icon" className="sht-menu-trigger sht-follow relative size-11 rounded-xl" aria-label={t.more} onClick={() => setOpen(true)}>
              <Menu className="size-5" aria-hidden="true" />
              {!featureSeen && <span aria-label={t.newLabel} className="absolute right-2 top-2 size-2 rounded-full bg-destructive" />}
            </Button>
            <SheetContent side="right" className="site-menu-sheet flex w-[min(22rem,92vw)] flex-col gap-5 overflow-y-auto border-foreground/15">
              <SheetHeader>
                <SheetTitle className="text-lg font-black">{t.menu}</SheetTitle>
                <SheetDescription className="text-sm">{t.browse}</SheetDescription>
              </SheetHeader>

              <div className="space-y-1">
                <p className="px-3 pb-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">{lang === "hy" ? "Հիմնական" : lang === "ru" ? "Основное" : "Core"}</p>
                <nav aria-label={t.nav} className="grid gap-1">
                <Link to="/dashboard" onClick={close} className={menuClass}><House className="size-5 text-primary"/>{t.home}<ArrowRight className="ml-auto size-4 text-muted-foreground"/></Link>
                <Link to="/explore" onClick={close} className={menuClass}><Compass className="size-5 text-primary"/>{t.explore}<ArrowRight className="ml-auto size-4 text-muted-foreground"/></Link>
                <Link to="/explore" hash="exams" onClick={close} className={menuClass}><GraduationCap className="size-5 text-primary"/>{t.exams}<ArrowRight className="ml-auto size-4 text-muted-foreground"/></Link>
                <Link to="/study-tools" onClick={close} className={menuClass}><Wrench className="size-5 text-primary"/>{t.tools}<ArrowRight className="ml-auto size-4 text-muted-foreground"/></Link>
                <Link to="/chat" onClick={close} className={menuClass}><Bot className="size-5 text-primary"/>{t.ai}<ArrowRight className="ml-auto size-4 text-muted-foreground"/></Link>
              </nav>
              </div>

              <div className="space-y-1 border-t border-border pt-4">
                <p className="px-3 pb-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">{lang === "hy" ? "Ուսումնական գործիքներ" : lang === "ru" ? "Учебные инструменты" : "Study tools"}</p>
                <Link to="/math-videos" onClick={() => { markFeatureSeen(); close(); }} className={menuClass}>
                  <Clapperboard className="size-4"/><span className="min-w-0 flex-1">{t.videos}</span>
                  {!featureSeen && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-extrabold text-primary">{t.newLabel}</span>}
                </Link>
                <Link to="/download" onClick={close} className={menuClass}><Download className="size-4"/>{t.download}</Link>
                <Link to="/changelog" onClick={close} className={menuClass}><History className="size-4"/>{t.updates}</Link>
              </div>

              <div className="space-y-1 border-t border-border pt-4">
                <p className="px-3 pb-1 text-xs font-bold uppercase tracking-wide text-muted-foreground">{lang === "hy" ? "Հաշիվ և տեղեկություն" : lang === "ru" ? "Аккаунт и информация" : "Account & info"}</p>
                {email && <Link to="/profile" onClick={close} className={menuClass}><UserRound className="size-5 text-primary"/>{t.profile}<ArrowRight className="ml-auto size-4 text-muted-foreground"/></Link>}
                <Link to="/feedback" onClick={close} className={menuClass}><MessageCircle className="size-4"/>{t.feedback}</Link>
                <Link to="/support" onClick={close} className={menuClass}><HeartHandshake className="size-4"/>{t.support}</Link>
                <Link to="/" onClick={close} className={menuClass}><BookOpen className="size-4"/>{t.landing}</Link>
              </div>

              <div className="mt-auto space-y-4 border-t border-border pt-4">
                <div className="flex min-h-11 items-center justify-between gap-3 px-3">
                  <span className="flex items-center gap-2 text-sm font-bold"><Moon className="size-4"/>{t.dark}</span>
                  <Switch checked={hydrated&&resolvedTheme(appearance)==="dark"}
                    onCheckedChange={enabled=>setAppearance({mode:enabled?"dark":"light"})}
                    aria-label={t.dark} />
                </div>
                <div className="space-y-2">
                  <p className="flex items-center gap-2 px-3 text-sm font-bold"><Languages className="size-4"/>{t.language}</p>
                  <div role="group" aria-label={t.language} className="grid grid-cols-3 gap-2">
                    {(["hy","en","ru"] as const).map(code=><button key={code} type="button" aria-pressed={lang===code}
                      onClick={()=>setLang(code)} className={"sht-follow min-h-11 rounded-xl border px-1.5 text-xs font-bold focus-visible:outline-2 focus-visible:outline-primary "+
                      (lang===code?"border-primary bg-primary/10 text-primary":"bg-card text-foreground hover:bg-muted")}>
                      {LANG_NAMES[code]}
                    </button>)}
                  </div>
                </div>
                <Link to="/auth" onClick={close} className={menuClass}>
                  <UserRound className="size-4"/>
                  <span className="min-w-0 flex-1 truncate">{t.account}</span>
                  <ArrowRight className="size-4 text-muted-foreground"/>
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

