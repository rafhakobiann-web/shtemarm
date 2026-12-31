import { useEffect, useState } from "react";
import { AlertTriangle, Loader2 } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { submitFeedback } from "@/lib/feedback.functions";
import { useTx } from "@/lib/lang";

const CLIENT_KEY = "shtemarm-client-id";

function getClientId(): string {
  const existing = window.localStorage.getItem(CLIENT_KEY);
  if (existing) return existing;
  const id =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  window.localStorage.setItem(CLIENT_KEY, id);
  return id;
}

export function ReportQuestionError(props: {
  unitId?: string;
  questionNumber?: string;
  questionText?: string;
  extra?: string;
}) {
  const tx = useTx();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [clientId, setClientId] = useState<string | null>(null);

  useEffect(() => {
    try {
      setClientId(getClientId());
    } catch {
      setClientId(null);
    }
  }, []);

  const submit = async () => {
    if (!clientId || busy) return;
    const base = `Սխալ է հայտնաբերվել հարցում։\nUnit: ${props.unitId ?? "?"}\nՀարց: ${props.questionNumber ?? "?"}\n${
      props.questionText ? `Տեքստ: ${props.questionText.slice(0, 500)}\n` : ""
    }${props.extra ? `${props.extra}\n` : ""}`.trim();
    const text = (message.trim() ? `${base}\n\nՄանրամասներ: ${message.trim()}` : base).slice(0, 2000);
    setBusy(true);
    try {
      await submitFeedback({ data: { message: text, clientId } });
      toast.success(tx("Շնորհակալություն։ Սխալի մասին հաղորդագրությունը ուղարկված է։"));
      setOpen(false);
      setMessage("");
    } catch (error) {
      const reason = error instanceof Error ? error.message : "";
      const note = reason.includes("rate_limited")
        ? tx("Սպասեք մեկ րոպե՝ հաջորդ հաղորդագրությունն ուղարկելուց առաջ։")
        : tx("Չհաջողվեց ուղարկել։");
      toast.error(note);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-2" data-testid="report-question-error">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-border/60 px-2.5 py-1 text-xs font-semibold text-muted-foreground hover:border-primary/40 hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary"
          aria-label={tx("Զեկուցել սխալ")}
        >
          <AlertTriangle className="size-3.5" /> {tx("Զեկուցել սխալ")}
        </button>
      ) : (
        <div className="space-y-2 rounded-xl border bg-card p-3">
          <Textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={tx("Նկարագրեք սխալը (ոչ պարտադիր)…")}
            rows={3}
            maxLength={1500}
            aria-label={tx("Սխալի նկարագրություն")}
          />
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" disabled={busy || !clientId} onClick={() => void submit()}>
              {busy ? <Loader2 className="animate-spin" /> : null} {tx("Ուղարկել")}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setOpen(false)} disabled={busy}>
              {tx("Չեղարկել")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
