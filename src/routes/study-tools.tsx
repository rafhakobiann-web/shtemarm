import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, BookOpen } from "lucide-react";
import { StudyTools } from "@/components/StudyTools";
import { useLang, useTx } from "@/lib/lang";
import { STUDY_TOOL_GROUPS } from "@/lib/study-tool-links";

export const Route = createFileRoute("/study-tools")({
  staticData: { sitemap: true },
  head: () => ({ meta: [
      { property: "og:title", content: "Shtemarm · Ուսումնական գործիքներ" },
      { property: "og:description", content: "Ուսումնական առաջընթացի տվյալներ և անհատական ուսումնական գործիքներ։" },
    { title: "Shtemarm · Ուսումնական գործիքներ" },
    { name: "description", content: "Ուսումնական առաջընթացի տվյալներ և անհատական ուսումնական գործիքներ։" },
  ] }),
  component: StudyToolsPage,
});

function StudyToolsPage() {
  const tx = useTx();
  const lang = useLang();
  return (
    <div className="sht-tools-workspace mx-auto max-w-4xl space-y-6 py-4">
      <Link to="/explore" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="size-4" />{tx("Գլխավոր էջ")}
      </Link>
      <header className="sht-tools-hero space-y-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-sm font-bold text-primary"><BookOpen className="size-4" />{tx("Ուսումնական կենտրոն")}</span>
        <h1 className="text-3xl font-black sm:text-4xl">{tx("Ուսումնական գործիքներ և առաջընթաց")}</h1>
        <p className="max-w-2xl leading-relaxed text-muted-foreground">{tx("Հետևիր քո առաջընթացին, կրկնիր սխալ պատասխանները և օգտվիր հիշողության քարտերից ու մինի խաղերից։")}</p>
      </header>
      <nav aria-label={lang === "en" ? "Learning tools" : lang === "ru" ? "Учебные инструменты" : "Ուսումնական գործիքներ"} className="space-y-7">
        {STUDY_TOOL_GROUPS.map(group => (
          <section key={group.id} aria-labelledby={`study-tools-${group.id}`} className="space-y-3">
            <h2 id={`study-tools-${group.id}`} className="text-lg font-black">{group.title[lang]}</h2>
            <div className="sht-tools-grid grid gap-3 sm:grid-cols-2">
              {group.items.map(({to,title,description,Icon}) => (
                <Link key={to} to={to} className="sht-tool-link group flex min-w-0 items-start gap-3 rounded-2xl border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-primary">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5"/></span>
                  <span className="min-w-0">
                    <span className="block font-bold">{title[lang]}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{description[lang]}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </nav>
      <StudyTools />
      <Link to="/explore" className="inline-flex items-center gap-2 rounded-xl border bg-card px-4 py-3 text-sm font-bold transition-colors hover:bg-muted"><BookOpen className="size-4" />{tx("Ընտրել շտեմարան")}</Link>
    </div>
  );
}
