// Pointer feedback: the soft highlight and the small icon drift follow the
// finger or cursor. Sets --mx / --my (percent) and --follow-x / --follow-y
// (unitless -1..1) on the hovered or pressed control. CSS does the drawing.
export function initShtemthemeTouch(): () => void {
  if (typeof document === "undefined") return () => {};
  const SELECTOR = 'button, [role="button"], a.sht-btn, .sht-follow, header a, details > summary';
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  if (reduce?.matches) return () => {};

  const track = (event: PointerEvent) => {
    const target = (event.target as Element | null)?.closest?.(SELECTOR) as HTMLElement | null;
    if (!target || target.hasAttribute("disabled")) return;
    const rect = target.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    const followX = Math.max(-1, Math.min(1, ((event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2))));
    const followY = Math.max(-1, Math.min(1, ((event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2))));
    target.style.setProperty("--mx", `${Math.min(100, Math.max(0, x)).toFixed(1)}%`);
    target.style.setProperty("--my", `${Math.min(100, Math.max(0, y)).toFixed(1)}%`);
    target.style.setProperty("--follow-x", followX.toFixed(3));
    target.style.setProperty("--follow-y", followY.toFixed(3));
  };

  const onDown = (event: PointerEvent) => { if (!reduce?.matches) track(event); };
  const onMove = (event: PointerEvent) => { if (!reduce?.matches) track(event); };

  document.addEventListener("pointerdown", onDown, { passive: true });
  document.addEventListener("pointermove", onMove, { passive: true });
  return () => {
    document.removeEventListener("pointerdown", onDown);
    document.removeEventListener("pointermove", onMove);
  };
}
