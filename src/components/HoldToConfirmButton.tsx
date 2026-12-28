import { useEffect, useRef, useState, type ReactNode } from "react";

type HoldToConfirmButtonProps = {
  onConfirm: () => void;
  children: ReactNode;
  hint: string;
  holdMs?: number;
  className?: string;
};

/**
 * A destructive button that runs only after the user holds it down.
 * Releasing early cancels. Keyboard users hold Space or Enter.
 */
export function HoldToConfirmButton({ onConfirm, children, hint, holdMs = 800, className }: HoldToConfirmButtonProps) {
  const [progress, setProgress] = useState(0);
  const frame = useRef<number | null>(null);
  const startedAt = useRef<number | null>(null);
  const confirmRef = useRef(onConfirm);
  confirmRef.current = onConfirm;

  const stop = () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    startedAt.current = null;
    setProgress(0);
  };

  const start = () => {
    if (startedAt.current !== null) return;
    startedAt.current = performance.now();
    const tick = (now: number) => {
      const ratio = Math.min(1, (now - (startedAt.current ?? now)) / holdMs);
      setProgress(ratio);
      if (ratio >= 1) {
        stop();
        confirmRef.current();
        return;
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  useEffect(() => stop, []);

  return (
    <button
      type="button"
      className={`relative isolate overflow-hidden select-none ${className ?? ""}`}
      aria-describedby={`hold-hint-${holdMs}`}
      onPointerDown={e => { if (e.button === 0) start(); }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onBlur={stop}
      onKeyDown={e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); start(); } }}
      onKeyUp={e => { if (e.key === " " || e.key === "Enter") stop(); }}
      onContextMenu={e => e.preventDefault()}
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 -z-10 bg-destructive/25"
        style={{ width: `${progress * 100}%` }} />
      <span className="inline-flex items-center gap-1.5">{children}</span>
      <span id={`hold-hint-${holdMs}`} className="sr-only">{hint}</span>
    </button>
  );
}
