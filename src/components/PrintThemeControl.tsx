import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useTx } from "@/lib/lang";

type PrintTheme = "light" | "dark";

/** Selects the paper palette used by every printable exam sheet. */
export function PrintThemeControl() {
  const tx = useTx();
  const [theme, setTheme] = useState<PrintTheme>("light");

  useEffect(() => {
    document.documentElement.dataset.printTheme = theme;
    return () => { delete document.documentElement.dataset.printTheme; };
  }, [theme]);

  return (
    <div className="no-print inline-flex items-center gap-1 rounded-xl border bg-background p-1"
      role="group" aria-label={tx("Տպվող թեստի գունային տարբերակ")}>
      <Button type="button" size="sm" variant={theme === "light" ? "default" : "ghost"}
        aria-pressed={theme === "light"} onClick={() => setTheme("light")}>
        {tx("Սպիտակ")}
      </Button>
      <Button type="button" size="sm" variant={theme === "dark" ? "default" : "ghost"}
        aria-pressed={theme === "dark"} onClick={() => setTheme("dark")}>
        {tx("Մուգ")}
      </Button>
    </div>
  );
}
