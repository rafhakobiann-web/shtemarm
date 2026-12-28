import type { ReactNode } from "react";
import { ClipboardCheck, Layers3, SlidersHorizontal, Timer } from "@/components/icons";
import { useTx } from "@/lib/lang";

/** Shared, restrained exam setup header used by every subject workspace. */
export function ExamHero({
  title, description, subject, available, sources, icon,
}: {
  title: string;
  description: string;
  subject: string;
  available?: number | undefined;
  sources: string;
  icon: ReactNode;
}) {
  const tx = useTx();
  return (
    <header className="academy-card sht-exam-hero relative overflow-hidden p-5 sm:p-7">
      <div className="flex flex-wrap items-center gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-primary/20 bg-primary/8 text-primary">{icon}</span>
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">{subject} · Shtemarm</p>
          <h1 className="mt-1 text-balance text-2xl font-black tracking-tight sm:text-3xl">{title}</h1>
        </div>
      </div>
      <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">{description}</p>
      <div className="sht-exam-metrics mt-5 grid gap-2 sm:grid-cols-3">
        <Metric icon={<Layers3 className="size-4" />} value={available === undefined ? "—" : available.toLocaleString("hy-AM")} label={tx("Հասանելի առաջադրանքներ")} />
        <Metric icon={<ClipboardCheck className="size-4" />} value={sources} label={tx("Հարցերի աղբյուրներ")} />
        <Metric icon={<Timer className="size-4" />} value={tx("Քո ընտրությամբ")} label={tx("Ժամանակ և ռեժիմ")} />
      </div>
    </header>
  );
}

function Metric({ icon, value, label }: { icon: ReactNode; value: string; label: string }) {
  return (
    <div className="sht-exam-metric flex min-w-0 items-center gap-2.5 rounded-xl border border-border bg-muted/25 p-3">
      <span aria-hidden="true" className="shrink-0 text-primary">{icon}</span>
      <div className="min-w-0">
        <p className="break-words text-sm font-extrabold sm:text-base">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export function ExamBuilderTitle() {
  const tx = useTx();
  return (
    <div className="sht-exam-builder-title border-b pb-4">
      <h2 className="flex items-center gap-2 text-xl font-black">
        <SlidersHorizontal aria-hidden="true" className="size-5 text-primary" />
        {tx("Կազմել անհատական թեստ")}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {tx("Ընտրիր աղբյուրը, բաժիններն ու առաջադրանքների տեսակները, ապա կարգավորիր քանակը, ժամանակը և քննության ռեժիմը։")}
      </p>
    </div>
  );
}
