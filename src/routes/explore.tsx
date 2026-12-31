import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { reportLovableError } from "@/lib/lovable-error-reporting";
import { useEffect } from "react";
import { ExplorePage } from "@/components/ExplorePage";
import { useTx } from "@/lib/lang";

export const Route = createFileRoute("/explore")({
  staticData: { sitemap: false },
  head: () => ({
    meta: [
      { title: "Explore subjects, exams and study tools | Shtemarm" },
      {
        name: "description",
        content:
          "Find Shtemarm question books, practice exams and learning tools in one searchable place.",
      },
      { property: "og:title", content: "Explore subjects, exams and study tools | Shtemarm" },
      { property: "og:description", content: "Find Shtemarm question books, practice exams and learning tools in one searchable place." },
    ],
  }),
  component: ExplorePage,
  errorComponent: ExploreError,
});

function ExploreError({ error, reset }: ErrorComponentProps) {
  const tx = useTx();
  useEffect(() => {
    reportLovableError(error, { boundary: "explore_subjects_exams" });
  }, [error]);
  return (
    <section
      role="alert"
      className="mx-auto max-w-xl space-y-4 rounded-2xl border bg-card p-6 text-foreground"
    >
      <h2 className="text-xl font-bold">{tx("Չհաջողվեց բացել առարկաներն ու թեստերը")}</h2>
      <p className="text-sm text-muted-foreground">
        {tx("Փորձիր կրկին։ Եթե խնդիրը շարունակվի, վերադարձիր վահանակ և հաղորդիր խնդրի մասին։")}
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-lg bg-primary px-4 py-3 text-primary-foreground"
        >
          {tx("Կրկին փորձել")}
        </button>
        <Link to="/dashboard" className="rounded-lg border px-4 py-3">
          {tx("Վերադառնալ վահանակ")}
        </Link>
      </div>
    </section>
  );
}
