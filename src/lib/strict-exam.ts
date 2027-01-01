import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Track leaving the exam tab/window during a no-help exam. The browser cannot
 * block tab changes, so the session reports them and warns the student.
 */
export function useTabSwitchGuard(enabled: boolean) {
  const [tabSwitches, setTabSwitches] = useState(0);
  const [warning, setWarning] = useState(false);
  const lastLeave = useRef(0);
  const left = useRef(false);
  const printing = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.dataset.strictExam = "true";
    left.current = false;
    const record = () => {
      if (left.current || printing.current) return;
      left.current = true;
      const now = Date.now();
      if (now - lastLeave.current < 1200) return;
      lastLeave.current = now;
      setTabSwitches((n) => n + 1);
      setWarning(true);
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") record();
      else left.current = false;
    };
    const onBlur = () => {
      if (!printing.current) record();
    };
    const onFocus = () => {
      left.current = false;
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
      delete document.documentElement.dataset.strictExam;
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) setWarning(false);
  }, [enabled]);

  const markPrinting = useCallback((value: boolean) => {
    printing.current = value;
    if (value) window.setTimeout(() => { printing.current = false; }, 2000);
  }, []);

  const dismissWarning = useCallback(() => setWarning(false), []);

  return { tabSwitches, warning, dismissWarning, markPrinting };
}
