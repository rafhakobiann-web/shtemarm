import { isChristmasSeason } from "@/lib/seasonal";

/** A decorative, realistic tree that appears at the end of the page during the Christmas season. */
export function ChristmasTree() {
  if (!isChristmasSeason()) return null;
  return (
    <svg
      className="christmas-tree"
      viewBox="0 0 120 160"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="tree-green" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2f8f63" />
          <stop offset=".55" stopColor="#1f6b4a" />
          <stop offset="1" stopColor="#14503a" />
        </linearGradient>
        <linearGradient id="tree-trunk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a6849" />
          <stop offset="1" stopColor="#5a3f28" />
        </linearGradient>
      </defs>
      <rect x="54" y="138" width="12" height="18" rx="2" fill="url(#tree-trunk)" />
      <polygon points="60.0,-1.5 61.6,2.7 66.2,3.0 62.7,5.9 63.8,10.3 60.0,7.8 56.2,10.3 57.3,5.9 53.8,3.0 58.4,2.7" fill="#ffd166" stroke="#f4a261" strokeWidth="0.6" />
      <path d="M60.0 10.0 L54.6 16.9 L52.8 23.7 L48.1 30.6 L44.5 37.4 L38.8 44.3 L34.8 51.1 L30.0 58.0 L40.0 60.6 L50.0 58.4 L60.0 60.6 L70.0 58.4 L80.0 60.6 L90.0 58.0 L85.2 51.1 L81.2 44.3 L75.5 37.4 L71.9 30.6 L67.2 23.7 L65.4 16.9 Z" fill="url(#tree-green)" />
      <path d="M60.0 32.0 L51.5 40.0 L48.5 48.0 L39.9 56.0 L37.4 64.0 L28.7 72.0 L27.3 80.0 L20.0 88.0 L33.3 90.6 L46.7 88.4 L60.0 90.6 L73.3 88.4 L86.7 90.6 L100.0 88.0 L92.7 80.0 L91.3 72.0 L82.6 64.0 L80.1 56.0 L71.5 48.0 L68.5 40.0 Z" fill="url(#tree-green)" />
      <path d="M60.0 60.0 L52.7 68.3 L45.0 76.6 L37.0 84.9 L33.6 93.1 L26.5 101.4 L17.1 109.7 L12.0 118.0 L28.0 120.6 L44.0 118.4 L60.0 120.6 L76.0 118.4 L92.0 120.6 L108.0 118.0 L102.9 109.7 L93.5 101.4 L86.4 93.1 L83.0 84.9 L75.0 76.6 L67.3 68.3 Z" fill="url(#tree-green)" />
      <path d="M60.0 88.0 L52.8 95.4 L45.0 102.9 L39.9 110.3 L30.9 117.7 L23.7 125.1 L14.5 132.6 L6.0 140.0 L24.0 142.6 L42.0 140.4 L60.0 142.6 L78.0 140.4 L96.0 142.6 L114.0 140.0 L105.5 132.6 L96.3 125.1 L89.1 117.7 L80.1 110.3 L75.0 102.9 L67.2 95.4 Z" fill="url(#tree-green)" />
      <path d="M34.5 54.4 L39.6 56.8 L44.7 54.4 L49.8 56.8 L54.9 54.4 L60.0 56.8 L65.1 54.4 L70.2 56.8 L75.3 54.4 L80.4 56.8 L85.5 54.4" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" opacity=".92" />
      <path d="M26.0 84.4 L32.8 86.8 L39.6 84.4 L46.4 86.8 L53.2 84.4 L60.0 86.8 L66.8 84.4 L73.6 86.8 L80.4 84.4 L87.2 86.8 L94.0 84.4" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" opacity=".92" />
      <path d="M19.2 114.4 L27.4 116.8 L35.5 114.4 L43.7 116.8 L51.8 114.4 L60.0 116.8 L68.2 114.4 L76.3 116.8 L84.5 114.4 L92.6 116.8 L100.8 114.4" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" opacity=".92" />
      <path d="M14.1 136.4 L23.3 138.8 L32.5 136.4 L41.6 138.8 L50.8 136.4 L60.0 138.8 L69.2 136.4 L78.4 138.8 L87.5 136.4 L96.7 138.8 L105.9 136.4" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" opacity=".92" />
      <circle cx="45" cy="46" r="2.9" fill="#e63946" /><circle cx="44.1" cy="45.0" r="0.9" fill="#fff" opacity=".8" />
      <circle cx="74" cy="52" r="2.9" fill="#ffd166" /><circle cx="73.1" cy="51.0" r="0.9" fill="#fff" opacity=".8" />
      <circle cx="52" cy="74" r="2.9" fill="#8ecae6" /><circle cx="51.1" cy="73.0" r="0.9" fill="#fff" opacity=".8" />
      <circle cx="80" cy="84" r="2.9" fill="#e63946" /><circle cx="79.1" cy="83.0" r="0.9" fill="#fff" opacity=".8" />
      <circle cx="40" cy="98" r="2.9" fill="#ffd166" /><circle cx="39.1" cy="97.0" r="0.9" fill="#fff" opacity=".8" />
      <circle cx="63" cy="104" r="2.9" fill="#8ecae6" /><circle cx="62.1" cy="103.0" r="0.9" fill="#fff" opacity=".8" />
      <circle cx="90" cy="120" r="2.9" fill="#ffd166" /><circle cx="89.1" cy="119.0" r="0.9" fill="#fff" opacity=".8" />
      <circle cx="30" cy="122" r="2.9" fill="#e63946" /><circle cx="29.1" cy="121.0" r="0.9" fill="#fff" opacity=".8" />
      <circle cx="58" cy="132" r="2.9" fill="#8ecae6" /><circle cx="57.1" cy="131.0" r="0.9" fill="#fff" opacity=".8" />
    </svg>
  );
}
