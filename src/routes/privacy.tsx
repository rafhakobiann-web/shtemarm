import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "@/components/icons";
import { useLang } from "@/lib/lang";

export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Shtemarm · Privacy" },
      { name: "description", content: "How Shtemarm handles account, study and feedback data." },
      { property: "og:title", content: "Shtemarm · Privacy" },
      { property: "og:description", content: "How Shtemarm handles account, study and feedback data." },
    ],
  }),
  component: PrivacyPage,
});

const SECTIONS = [
  {
    hy: {
      title: "Ինչ ենք պահում",
      body: [
        "Մուտք․ հաշիվ ստեղծելիս մուտքի ծառայությունը պահպանում է քո հաշվի տվյալները։",
        "Ուսումնական առաջընթաց․ պատասխաններն ու արդյունքները պահվում են քո դիտարկիչում։ Երբ մուտք ես գործել, դրանք պահվում են նաև մեր տվյալների բազայում՝ սարքերի միջև հասանելի լինելու համար։",
        "AI ուսուցիչ․ ուսուցչին ուղարկված հարցերն ու տեքստերը մշակվում են Google-ի Gemini ծառայության կողմից՝ պատասխան ստանալու համար։",
        "Հետադարձ կապ․ հետադարձ կապի ձևով ուղարկված հաղորդագրությունները պահվում են, որպեսզի կարողանանք պատասխանել։",
      ],
    },
    en: {
      title: "What we store",
      body: [
        "Sign-in: when you create an account, the sign-in service stores your account details.",
        "Study progress: answers and results are kept in your browser. When you are signed in they are also saved to our database so they follow you between devices.",
        "AI tutor: the questions and text you send to the tutor are processed by Google's Gemini service to produce an answer.",
        "Feedback: messages you send through the feedback form are stored so we can respond to them.",
      ],
    },
    ru: {
      title: "Что мы храним",
      body: [
        "Вход: при создании аккаунта сервис входа сохраняет данные вашего аккаунта.",
        "Учебный прогресс: ответы и результаты хранятся в вашем браузере. После входа они также сохраняются в нашей базе данных, чтобы быть доступными на разных устройствах.",
        "ИИ-учитель: вопросы и текст, отправленные учителю, обрабатываются сервисом Google Gemini для подготовки ответа.",
        "Обратная связь: сообщения из формы обратной связи сохраняются, чтобы мы могли на них ответить.",
      ],
    },
  },
  {
    hy: {
      title: "Ինչ չենք անում",
      body: [
        "Ընթացիկ կայքը չի ներառում վերլուծական կամ գովազդային հետագծիչներ։",
      ],
    },
    en: {
      title: "What we do not do",
      body: [
        "The current website does not include analytics or advertising trackers.",
      ],
    },
    ru: {
      title: "Чего мы не делаем",
      body: [
        "Текущий сайт не содержит аналитических или рекламных трекеров.",
      ],
    },
  },
  {
    hy: {
      title: "Քո ընտրությունները",
      body: [
        "[Լրացվում է՝ ինչպես դիտել, ուղղել կամ ջնջել տվյալներդ, և ինչպես կապվել մեզ հետ այդ հարցով։]",
      ],
    },
    en: {
      title: "Your choices",
      body: [
        "[To be completed: how to view, correct or delete your data, and how to contact us about it.]",
      ],
    },
    ru: {
      title: "Ваши возможности",
      body: [
        "[Будет дополнено: как просмотреть, исправить или удалить ваши данные и как связаться с нами по этому вопросу.]",
      ],
    },
  },
  {
    hy: {
      title: "Պահպանում և անվտանգություն",
      body: [
        "[Լրացվում է՝ յուրաքանչյուր տեսակի տվյալի պահպանման ժամկետը և առկա անվտանգության միջոցները։]",
      ],
    },
    en: {
      title: "Retention and security",
      body: [
        "[To be completed: how long each kind of data is kept and the security measures in place.]",
      ],
    },
    ru: {
      title: "Хранение и безопасность",
      body: [
        "[Будет дополнено: сроки хранения каждого вида данных и действующие меры безопасности.]",
      ],
    },
  },
];

function PrivacyPage() {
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
          <><strong>DRAFT.</strong> This text has not been reviewed by a lawyer and is not yet a complete privacy notice. It must be reviewed and completed before publication.</>
        ) : ru ? (
          <><strong>ЧЕРНОВИК.</strong> Этот текст не проверен юристом и не является полным уведомлением о конфиденциальности. Он должен быть проверен и дополнен до публикации.</>
        ) : (
          <><strong>ՍԵՎԱԳԻՐ։</strong> Այս տեքստը չի ստուգվել իրավաբանի կողմից և դեռ ամբողջական գաղտնիության ծանուցում չէ։ Այն պետք է ստուգվի և լրացվի հրապարակելուց առաջ։</>
        )}
      </div>
      <h1 className="mt-8 text-3xl font-black tracking-tight">{en ? "Privacy" : ru ? "Конфиденциальность" : "Գաղտնիություն"}</h1>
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
