// Shtemtheme button feedback: the soft highlight follows the finger or pointer.
// Sets --mx / --my (percent) on the pressed or hovered control. CSS does the drawing.
export function initShtemthemeTouch(): () => void {
  if (typeof document === "undefined") return () => {};
  const SELECTOR = 'button, [role="button"], a.sht-btn';
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const track = (event: PointerEvent) => {
    const target = (event.target as Element | null)?.closest?.(SELECTOR) as HTMLElement | null;
    if (!target || target.hasAttribute("disabled")) return;
    const rect = target.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    target.style.setProperty("--mx", `${Math.min(100, Math.max(0, x)).toFixed(1)}%`);
    target.style.setProperty("--my", `${Math.min(100, Math.max(0, y)).toFixed(1)}%`);
  };

  const onDown = (event: PointerEvent) => { if (!reduce) track(event); };
  const onMove = (event: PointerEvent) => { if (!reduce) track(event); };

  document.addEventListener("pointerdown", onDown, { passive: true });
  document.addEventListener("pointermove", onMove, { passive: true });
  return () => {
    document.removeEventListener("pointerdown", onDown);
    document.removeEventListener("pointermove", onMove);
  };
}
