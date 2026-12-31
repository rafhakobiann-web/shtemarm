import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "@/components/icons";
import { useLang } from "@/lib/lang";

export const Route = createFileRoute("/terms")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Shtemarm · Terms" },
      { name: "description", content: "Terms for using the Shtemarm study website." },
      { property: "og:title", content: "Shtemarm · Terms" },
      { property: "og:description", content: "Terms for using the Shtemarm study website." },
    ],
  }),
  component: TermsPage,
});

const SECTIONS = [
  {
    hy: {
      title: "Ծառայության օգտագործում",
      body: [
        "Shtemarm-ը տրամադրում է ուսումնական նյութեր, վարժություններ և AI ուսուցիչ՝ քննություններին պատրաստվելու համար։",
        "[Լրացվում է՝ թույլատրելի օգտագործման կանոնները։]",
      ],
    },
    en: {
      title: "Using the service",
      body: [
        "Shtemarm provides study materials, practice questions and an AI tutor to help you prepare for exams.",
        "[To be completed: acceptable use rules.]",
      ],
    },
    ru: {
      title: "Использование сервиса",
      body: [
        "Shtemarm предоставляет учебные материалы, тренировочные вопросы и ИИ-учителя для подготовки к экзаменам.",
        "[Будет дополнено: правила допустимого использования.]",
      ],
    },
  },
  {
    hy: {
      title: "Հաշիվներ",
      body: [
        "[Լրացվում է՝ հաշվի ստեղծումը, մուտքի տվյալների անվտանգ պահպանման պատասխանատվությունը և հաշիվը փակելը։]",
      ],
    },
    en: {
      title: "Accounts",
      body: [
        "[To be completed: account creation, responsibility for keeping sign-in details safe, and closing an account.]",
      ],
    },
    ru: {
      title: "Аккаунты",
      body: [
        "[Будет дополнено: создание аккаунта, ответственность за сохранность данных входа и закрытие аккаунта.]",
      ],
    },
  },
  {
    hy: {
      title: "Ուսումնական նյութեր",
      body: [
        "[Լրացվում է՝ գրքերի և հարցերի հրապարակման լիցենզիան կամ թույլտվությունը, և ինչպես կարող են իրավատերերը բարձրացնել իրենց հարցերը։]",
      ],
    },
    en: {
      title: "Study materials",
      body: [
        "[To be completed: the licence or permission under which the books and questions are published, and how rights holders can raise concerns.]",
      ],
    },
    ru: {
      title: "Учебные материалы",
      body: [
        "[Будет дополнено: лицензия или разрешение, по которому опубликованы книги и вопросы, и порядок обращения правообладателей.]",
      ],
    },
  },
  {
    hy: {
      title: "AI ուսուցիչ",
      body: [
        "AI-ի պատասխանները կարող են սխալներ պարունակել։ Կարևոր պատասխանները ստուգիր աղբյուր նյութերի հետ։",
      ],
    },
    en: {
      title: "AI tutor",
      body: [
        "AI answers may contain mistakes. Check important answers against the source material.",
      ],
    },
    ru: {
      title: "ИИ-учитель",
      body: [
        "Ответы ИИ могут содержать ошибки. Важные ответы сверяйте с исходными материалами.",
      ],
    },
  },
  {
    hy: {
      title: "Փոփոխություններ և կոնտակտ",
      body: [
        "[Լրացվում է՝ ինչպես են հայտարարվում այս պայմանների փոփոխությունները և ինչպես կապվել մեզ հետ։]",
      ],
    },
    en: {
      title: "Changes and contact",
      body: [
        "[To be completed: how changes to these terms are announced, and how to contact us.]",
      ],
    },
    ru: {
      title: "Изменения и контакты",
      body: [
        "[Будет дополнено: как объявляется об изменениях условий и как с нами связаться.]",
      ],
    },
  },
];

function TermsPage() {
  const lang = useLang();
  const en = lang === "en";
  const ru = lang === "ru";
  const sections = SECTIONS.map((section) => section[lang]);
  return (
    <main className="mx-auto max-w-2xl px-5 py-12 sm:py-16">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" />{en ? "Back to home" : ru ? "На главную" : "Վերադառնալ գլխավոր էջ"}
      </Link>
      <div role="note" className="mt-6 border border-border bg-muted/50 p-4 text-sm leading-relaxed">
        {en ? (
          <><strong>DRAFT.</strong> This text has not been reviewed by a lawyer and is not yet a complete set of terms. It must be reviewed and completed before publication.</>
        ) : ru ? (
          <><strong>ЧЕРНОВИК.</strong> Этот текст не проверен юристом и не является полным набором условий. Он должен быть проверен и дополнен до публикации.</>
        ) : (
          <><strong>ՍԵՎԱԳԻՐ։</strong> Այս տեքստը չի ստուգվել իրավաբանի կողմից և դեռ պայմանների ամբողջական փաթեթ չէ։ Այն պետք է ստուգվի և լրացվի հրապարակելուց առաջ։</>
        )}
      </div>
      <h1 className="mt-8 text-3xl font-black tracking-tight">{en ? "Terms" : ru ? "Условия" : "Պայմաններ"}</h1>
      <div className="mt-8 space-y-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-lg font-bold">{section.title}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
              {section.body.map((line) => <li key={line}>{line}</li>)}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
