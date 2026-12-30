import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, CircleHelp, Mail, MessageCircle } from "@/components/icons";
import { useLang } from "@/lib/lang";
import { INSTAGRAM_URL, SUPPORT_EMAIL, TIKTOK_URL } from "@/lib/site";

export const Route = createFileRoute("/support")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
    { property: "og:title", content: "Shtemarm · Աջակցություն" },
    { property: "og:description", content: "Կապ Shtemarm-ի թիմի հետ կայքի խնդիրների դեպքում։" },
    { title: "Shtemarm · Աջակցություն" },
    { name: "description", content: "Կապ Shtemarm-ի թիմի հետ կայքի խնդիրների դեպքում։" },
  ] }),
  component: SupportPage,
});

const COPY = {
  hy: {
    back: "Գլխավոր էջ",
    title: "Աջակցություն",
    intro: "Եթե կայքի հետ խնդիր ունես՝ սխալ, չբացվող էջ, մուտքի խնդիր կամ այլ հարց, գրիր մեզ։ Կպատասխանենք հնարավորինս շուտ։",
    channels: "Ինչպես կապվել",
    email: "Էլ. փոստ",
    tiktok: "TikTok",
    instagram: "Instagram",
    direct: "TikTok-ում կամ Instagram-ում գրիր մեզ Direct հաղորդագրությամբ։",
    tipsTitle: "Օգտակար կլինի հետևյալը",
    tips: [
      "Նկարագրիր, թե ինչ էիր անում և ինչ եղավ։",
      "Նշիր՝ օգտագործում ես հեռախոս, պլանշետ, թե համակարգիչ, և ո՞ր դիտարկիչը։",
      "Եթե հնարավոր է, կցիր սքրինշոթ։",
    ],
    feedback: "Թողնել արձագանք",
  },
  en: {
    back: "Home",
    title: "Support",
    intro: "If something on the website is not working, such as an error, a page that will not open, or a sign-in problem, write to us. We will reply as soon as we can.",
    channels: "How to reach us",
    email: "Email",
    tiktok: "TikTok",
    instagram: "Instagram",
    direct: "Send us a direct message on TikTok or Instagram.",
    tipsTitle: "Helpful to include",
    tips: [
      "Describe what you were doing and what happened.",
      "Say whether you use a phone, tablet or computer, and which browser.",
      "If you can, attach a screenshot.",
    ],
    feedback: "Leave feedback",
  },
  ru: {
    back: "Главная",
    title: "Поддержка",
    intro: "Если на сайте что-то не работает: ошибка, страница не открывается или проблема со входом, напишите нам. Мы ответим как можно скорее.",
    channels: "Как с нами связаться",
    email: "Эл. почта",
    tiktok: "TikTok",
    instagram: "Instagram",
    direct: "Напишите нам личное сообщение в TikTok или Instagram.",
    tipsTitle: "Полезно указать",
    tips: [
      "Опишите, что вы делали и что произошло.",
      "Укажите, пользуетесь ли вы телефоном, планшетом или компьютером, и каким браузером.",
      "Если можете, приложите скриншот.",
    ],
    feedback: "Оставить отзыв",
  },
} as const;

function SupportPage() {
  const lang = useLang();
  const t = COPY[lang];
  const channelClass = "flex min-h-14 items-center gap-3 rounded-2xl border bg-card p-4 text-left transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-primary";
  return (
    <div className="mx-auto max-w-2xl space-y-6 py-5">
      <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" />{t.back}
      </Link>

      <section className="space-y-3">
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{t.title}</h1>
        <p className="leading-relaxed text-muted-foreground">{t.intro}</p>
      </section>

      <section aria-labelledby="support-channels" className="space-y-3">
        <h2 id="support-channels" className="text-sm font-black text-muted-foreground">{t.channels}</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <a href={`mailto:${SUPPORT_EMAIL}`} className={channelClass}>
            <Mail className="size-5 shrink-0 text-primary" aria-hidden="true" />
            <span className="min-w-0"><span className="block text-xs font-bold text-muted-foreground">{t.email}</span><span className="block break-all text-sm font-bold">{SUPPORT_EMAIL}</span></span>
          </a>
          <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer" className={channelClass}>
            <MessageCircle className="size-5 shrink-0 text-primary" aria-hidden="true" />
            <span className="min-w-0"><span className="block text-xs font-bold text-muted-foreground">{t.tiktok}</span><span className="block break-all text-sm font-bold">@shtemarm_official</span></span>
          </a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className={channelClass}>
            <MessageCircle className="size-5 shrink-0 text-primary" aria-hidden="true" />
            <span className="min-w-0"><span className="block text-xs font-bold text-muted-foreground">{t.instagram}</span><span className="block break-all text-sm font-bold">@shtemarm</span></span>
          </a>
        </div>
        <p className="text-sm text-muted-foreground">{t.direct}</p>
      </section>

      <section aria-labelledby="support-tips" className="space-y-3 rounded-2xl border bg-card p-5">
        <h2 id="support-tips" className="flex items-center gap-2 text-base font-black">
          <CircleHelp className="size-5 text-primary" aria-hidden="true" />{t.tipsTitle}
        </h2>
        <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
          {t.tips.map((tip) => <li key={tip}>{tip}</li>)}
        </ul>
      </section>

      <Link to="/feedback" className="inline-flex min-h-11 items-center gap-2 rounded-xl border bg-background px-4 py-3 text-sm font-bold transition-colors hover:bg-muted">
        <MessageCircle className="size-4" aria-hidden="true" />{t.feedback}
      </Link>
    </div>
  );
}
