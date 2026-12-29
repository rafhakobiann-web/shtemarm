import { useEffect } from "react";
import { isChristmasSeason } from "@/lib/seasonal";

/** Decorative Christmas tree shown at the end of every page during the Christmas season. */
export function ChristmasTree() {
  useEffect(() => {
    if (!isChristmasSeason()) return;
    document.documentElement.classList.add("christmas-season");
    return () => document.documentElement.classList.remove("christmas-season");
  }, []);

  if (!isChristmasSeason()) return null;
  const lights = [
    [40, 48, "#ffd166"], [59, 43, "#ff7b7b"], [78, 48, "#8fd3ff"],
    [34, 64, "#8fd3ff"], [50, 60, "#ffd166"], [68, 62, "#ffe9a8"],
    [84, 65, "#ff7b7b"], [28, 82, "#ffd166"], [45, 78, "#ff7b7b"],
    [62, 80, "#8fd3ff"], [79, 84, "#ffd166"], [92, 86, "#8fd3ff"],
    [24, 102, "#ff7b7b"], [40, 98, "#ffe9a8"], [57, 101, "#ffd166"],
    [74, 99, "#8fd3ff"], [90, 103, "#ff7b7b"], [101, 108, "#ffd166"],
    [19, 122, "#ffd166"], [35, 118, "#8fd3ff"], [52, 121, "#ff7b7b"],
    [69, 118, "#ffe9a8"], [86, 122, "#ffd166"], [102, 119, "#8fd3ff"],
  ] as const;
  const ornaments = [
    [47, 56, "#e63946"], [72, 57, "#ffd166"], [38, 74, "#8ecae6"],
    [60, 72, "#e63946"], [82, 76, "#ffd166"], [32, 93, "#ffd166"],
    [50, 90, "#8ecae6"], [68, 93, "#e63946"], [88, 96, "#8ecae6"],
    [27, 113, "#e63946"], [46, 110, "#ffd166"], [64, 113, "#8ecae6"],
    [82, 111, "#e63946"], [98, 115, "#ffd166"], [38, 128, "#8ecae6"],
    [58, 126, "#ffd166"], [78, 129, "#e63946"], [94, 126, "#8ecae6"],
  ] as const;

  return (
    <svg
      className="christmas-tree"
      viewBox="-6 -12 132 178"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="tree-green" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3aa574" />
          <stop offset=".5" stopColor="#237a56" />
          <stop offset="1" stopColor="#14503a" />
        </linearGradient>
        <linearGradient id="tree-trunk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9a7550" />
          <stop offset="1" stopColor="#5a3f28" />
        </linearGradient>
        <radialGradient id="tree-star-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff6c7" stopOpacity=".95" />
          <stop offset=".55" stopColor="#ffd166" stopOpacity=".45" />
          <stop offset="1" stopColor="#ffd166" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="tree-snow" cx="50%" cy="30%" r="70%">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d7e6f2" />
        </radialGradient>
      </defs>

      <ellipse cx="60" cy="148" rx="46" ry="10" fill="url(#tree-snow)" opacity=".92" />
      <ellipse cx="60" cy="150" rx="38" ry="6" fill="#b9d2e6" opacity=".45" />

      <rect x="53" y="134" width="14" height="20" rx="2.5" fill="url(#tree-trunk)" />

      <circle cx="60" cy="2" r="17" fill="url(#tree-star-glow)" />
      <polygon
        className="christmas-star"
        points="60,-9 62.2,-3.4 68.2,-3 63.5,0.9 64.9,6.8 60,3.6 55.1,6.8 56.5,0.9 51.8,-3 57.8,-3.4"
        fill="#ffe27a"
        stroke="#f4a261"
        strokeWidth="0.7"
      />

      <path d="M60 10 L53.4 18.4 L51.2 26.8 L45.6 35.2 L41.3 43.6 L34.8 52 L30.1 60.4 L24.5 68.8 L37.5 69.4 L50.5 67.2 L60 69.4 L69.5 67.2 L82.5 69.4 L95.5 68.8 L89.9 60.4 L85.2 52 L78.7 43.6 L74.4 35.2 L68.8 26.8 L66.6 18.4 Z" fill="url(#tree-green)" />
      <path d="M60 34 L50.4 43 L47 52 L37.5 61 L34.6 70 L24.8 79 L22.8 88 L14.5 97 L30.5 99.2 L45.2 96.8 L60 99.2 L74.8 96.8 L89.5 99.2 L105.5 97 L97.2 88 L95.2 79 L85.4 70 L82.5 61 L73 52 L69.6 43 Z" fill="url(#tree-green)" />
      <path d="M60 66 L51.2 75.4 L42.4 84.8 L33.6 94.2 L29 103.6 L20.2 113 L10.4 122.4 L4 132 L23 134.6 L41.5 132.2 L60 134.6 L78.5 132.2 L97 134.6 L116 132 L109.6 122.4 L99.8 113 L91 103.6 L86.4 94.2 L77.6 84.8 L68.8 75.4 Z" fill="url(#tree-green)" />

      {/* Snow resting on each bough edge. */}
      <path d="M35 52.5 L41 55.2 L47 52.5 L53 55.2 L60 52.8 L67 55.2 L73 52.5 L79 55.2 L85 52.5" fill="none" stroke="#ffffff" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" opacity=".95" />
      <path d="M25 81 L32.5 83.7 L40 81 L47.5 83.7 L55 81 L62.5 83.7 L70 81 L77.5 83.7 L85 81 L92.5 83.7 L100 81" fill="none" stroke="#ffffff" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" opacity=".95" />
      <path d="M17 114 L26 116.8 L35 114 L44 116.8 L53 114 L62 116.8 L71 114 L80 116.8 L89 114 L98 116.8 L107 114" fill="none" stroke="#ffffff" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" opacity=".95" />

      {/* Warm fairy lights strung along the branches. */}
      {lights.map(([x, y, color], index) => (
        <g key={`light-${x}-${y}`} className="christmas-light" style={{ animationDelay: `${(index % 7) * 0.32}s` }}>
          <circle cx={x} cy={y} r="4.2" fill={color} opacity=".2" />
          <circle cx={x} cy={y} r="2.1" fill={color} />
          <circle cx={x - 0.7} cy={y - 0.7} r="0.7" fill="#ffffff" opacity=".85" />
        </g>
      ))}

      {/* Glossy baubles. */}
      {ornaments.map(([x, y, color]) => (
        <g key={`ornament-${x}-${y}`}>
          <circle cx={x} cy={y} r="3.6" fill={color} stroke="#7f1d1d" strokeOpacity=".18" strokeWidth=".5" />
          <circle cx={x - 1.1} cy={y - 1.2} r="1" fill="#ffffff" opacity=".8" />
        </g>
      ))}

      {/* A gift box under the tree. */}
      <g>
        <rect x="64" y="142" width="25" height="15" rx="2.5" fill="#2f6f9f" />
        <rect x="64" y="142" width="25" height="5" rx="1.5" fill="#4a8fbd" />
        <rect x="74" y="142" width="5" height="15" fill="#ffd166" />
        <path d="M76.5 140.5 C71 137 68 139.5 71.5 141.5 C74 142.6 76.5 142 76.5 142 C76.5 142 79 142.6 81.5 141.5 C85 139.5 82 137 76.5 140.5 Z" fill="#ffd166" />
      </g>
    </svg>
  );
}
