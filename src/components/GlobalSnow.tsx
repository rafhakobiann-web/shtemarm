import type { CSSProperties } from "react";

const FLAKE_COUNT = 64;

const flakes = Array.from({ length: FLAKE_COUNT }, (_, index) => {
  const depth = index % 3;
  const duration = 18 + ((index * 7) % 18);
  const size = depth === 0 ? 3.4 : depth === 1 ? 2.5 : 1.8;
  const staticTop = (index * 37.7) % 96;

  return {
    id: index,
    depth,
    style: {
      left: `${(index * 37.7) % 100}%`,
      top: `${staticTop}%`,
      width: `${size}px`,
      height: `${size}px`,
      opacity: depth === 0 ? 0.95 : depth === 1 ? 0.82 : 0.68,
      animationDuration: `${duration}s`,
      animationDelay: `-${(index * 5.3) % duration}s`,
      "--snow-drift": `${((index * 17) % 81) - 40}px`,
    } as CSSProperties,
  };
});

/** Decorative snowfall stays passive and appears above every route. */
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
