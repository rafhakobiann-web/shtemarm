import { createFileRoute } from "@tanstack/react-router";
import { Calculator } from "@/components/icons";
import { ScientificCalc } from "@/components/ScientificCalc";
import { useTx } from "@/lib/lang";

export const Route = createFileRoute("/calc")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Գիտական հաշվիչ · Shtemarm" },
      { name: "description", content: "Գիտական հաշվիչ՝ եռանկյունաչափական, լոգարիթմական և այլ հաշվարկների համար։" },
      { property: "og:title", content: "Գիտական հաշվիչ · Shtemarm" },
    ],
  }),
  component: CalcPage,
});

function CalcPage() {
  const tx = useTx();
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6 sm:px-6">
      <header className="space-y-1">
        <h1 className="flex items-center gap-2 text-2xl font-black sm:text-3xl">
          <Calculator className="size-7 text-primary" aria-hidden="true" /> {tx("Գիտական հաշվիչ")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {tx("Կատարիր հաշվարկներ, արմատներ, աստիճաններ և եռանկյունաչափական ֆունկցիաներ։")}
        </p>
      </header>
      <section className="shadow-card glass rounded-3xl p-5 sm:p-6">
        <ScientificCalc />
      </section>
    </div>
  );
}
