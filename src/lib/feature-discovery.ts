import { useEffect, useState } from "react";

export const FEATURE_DISCOVERY_ID = "math-video-lessons";
const STORAGE_KEY = `shtemarm:feature-seen:${FEATURE_DISCOVERY_ID}`;
const ANNOUNCEMENT_KEY = `shtemarm:feature-announcement-dismissed:${FEATURE_DISCOVERY_ID}`;
export const FEATURE_DISCOVERY_EVENT = "shtemarm:feature-discovery-updated";

export function isFeatureSeen(): boolean {
  try { return window.localStorage.getItem(STORAGE_KEY) === "1"; }
  catch { return false; }
}

export function isAnnouncementDismissed(): boolean {
  try { return window.localStorage.getItem(ANNOUNCEMENT_KEY) === "1"; }
  catch { return false; }
}

export function dismissFeatureAnnouncement(): void {
  try { window.localStorage.setItem(ANNOUNCEMENT_KEY, "1"); } catch { /* Storage may be unavailable. */ }
}

export function markFeatureSeen(): void {
  try { window.localStorage.setItem(STORAGE_KEY, "1"); } catch { /* Storage may be unavailable. */ }
  window.dispatchEvent(new Event(FEATURE_DISCOVERY_EVENT));
}

export function useFeatureSeen(): boolean {
  const [seen, setSeen] = useState(true);
  useEffect(() => {
    const refresh = () => setSeen(isFeatureSeen());
    refresh();
    window.addEventListener(FEATURE_DISCOVERY_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(FEATURE_DISCOVERY_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  return seen;
}
