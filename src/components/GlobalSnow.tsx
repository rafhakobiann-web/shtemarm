import type { CSSProperties } from "react";

const FLAKE_COUNT = 48;

const flakes = Array.from({ length: FLAKE_COUNT }, (_, index) => {
  const depth = index % 3;
  const duration = 17 + ((index * 11) % 19);
  const size = depth === 0 ? 3.2 : depth === 1 ? 2.3 : 1.5;

  return {
    id: index,
    depth,
    style: {
      left: `${(index * 37.7) % 100}%`,
      width: `${size}px`,
      height: `${size}px`,
      opacity: depth === 0 ? 0.82 : depth === 1 ? 0.64 : 0.46,
      animationDuration: `${duration}s`,
      animationDelay: `-${(index * 5.3) % duration}s`,
      "--snow-drift": `${((index * 17) % 81) - 40}px`,
      "--snow-blur": depth === 0 ? "0px" : depth === 1 ? "0.35px" : "0.8px",
    } as CSSProperties,
  };
});

/** Lightweight decorative snowfall shared by every route. */
export function GlobalSnow() {
  return (
    <div className="global-snow" aria-hidden="true">
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className={`global-snowflake global-snowflake-depth-${flake.depth}`}
          style={flake.style}
        />
      ))}
    </div>
  );
}
