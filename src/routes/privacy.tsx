import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "@/components/icons";
import { useLang } from "@/lib/lang";

export const Route = createFileRoute("/privacy")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Shtemarm · Privacy" },
      { name: "description", content: "How Shtemarm handles account, study and feedback data." },
    ],
  }),
  component: PrivacyPage,
});

const sections = [
  {
    title: "What we store",
    body: [
      "Sign-in: when you create an account, the sign-in service stores your account details.",
      "Study progress: answers and results are kept in your browser. When you are signed in they are also saved to our database so they follow you between devices.",
      "AI tutor: the questions and text you send to the tutor are processed by Google's Gemini service to produce an answer.",
      "Feedback: messages you send through the feedback form are stored so we can respond to them.",
    ],
  },
  {
    title: "What we do not do",
    body: [
      "The current website does not include analytics or advertising trackers.",
    ],
  },
  {
    title: "Your choices",
    body: [
      "[To be completed: how to view, correct or delete your data, and how to contact us about it.]",
    ],
  },
  {
    title: "Retention and security",
    body: [
      "[To be completed: how long each kind of data is kept and the security measures in place.]",
    ],
  },
];

function PrivacyPage() {
  const lang = useLang();
  const en = lang === "en";
  const ru = lang === "ru";
  return (
    <main className="mx-auto max-w-2xl px-5 py-12 sm:py-16">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" />{en ? "Back to home" : ru ? "На главную" : "Վերադառնալ գլխավոր էջ"}
      </Link>
      <div role="note" className="mt-6 border border-border bg-muted/50 p-4 text-sm leading-relaxed">
        <strong>DRAFT.</strong> This text has not been reviewed by a lawyer and is not yet a complete privacy notice. It must be reviewed and completed before publication.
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
