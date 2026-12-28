import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "@/components/icons";
import { useLang } from "@/lib/lang";

export const Route = createFileRoute("/terms")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Shtemarm · Terms" },
      { name: "description", content: "Terms for using the Shtemarm study website." },
    ],
  }),
  component: TermsPage,
});

const sections = [
  {
    title: "Using the service",
    body: [
      "Shtemarm provides study materials, practice questions and an AI tutor to help you prepare for exams.",
      "[To be completed: acceptable use rules.]",
    ],
  },
  {
    title: "Accounts",
    body: [
      "[To be completed: account creation, responsibility for keeping sign-in details safe, and closing an account.]",
    ],
  },
  {
    title: "Study materials",
    body: [
      "[To be completed: the licence or permission under which the books and questions are published, and how rights holders can raise concerns.]",
    ],
  },
  {
    title: "AI tutor",
    body: [
      "AI answers may contain mistakes. Check important answers against the source material.",
    ],
  },
  {
    title: "Changes and contact",
    body: [
      "[To be completed: how changes to these terms are announced, and how to contact us.]",
    ],
  },
];

function TermsPage() {
  const lang = useLang();
  const en = lang === "en";
  const ru = lang === "ru";
  return (
    <main className="mx-auto max-w-2xl px-5 py-12 sm:py-16">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" />{en ? "Back to home" : ru ? "На главную" : "Վերադառնալ գլխավոր էջ"}
      </Link>
      <div role="note" className="mt-6 border border-border bg-muted/50 p-4 text-sm leading-relaxed">
        <strong>DRAFT.</strong> This text has not been reviewed by a lawyer and is not yet a complete set of terms. It must be reviewed and completed before publication.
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
