import { isChristmasSeason } from "@/lib/seasonal";

/** A small decorative tree that appears only during the Christmas season. */
export function ChristmasTree() {
  if (!isChristmasSeason()) return null;
  return (
    <svg
      className="christmas-tree"
      viewBox="0 0 80 110"
      aria-hidden="true"
      focusable="false"
    >
      <polygon points="40,6 62,44 52,44 70,72 10,72 28,44 18,44" fill="#2f7d5b" />
      <polygon points="40,30 58,60 22,60" fill="#3b9470" opacity=".55" />
      <rect x="35" y="72" width="10" height="14" rx="2" fill="#8a6849" />
      <circle cx="40" cy="6" r="3.5" fill="#ffd166" />
      <g>
        <circle cx="32" cy="52" r="2.6" fill="#ff6b6b" />
        <circle cx="50" cy="60" r="2.6" fill="#ffd166" />
        <circle cx="38" cy="78" r="2.6" fill="#7ac7ff" />
        <circle cx="56" cy="82" r="2.6" fill="#ff6b6b" />
        <circle cx="26" cy="84" r="2.6" fill="#ffd166" />
      </g>
    </svg>
  );
}
