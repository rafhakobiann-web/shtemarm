import type { CSSProperties } from "react";

const FLAKE_COUNT = 24;

const flakes = Array.from({ length: FLAKE_COUNT }, (_, index) => {
  const depth = index % 3;
  const duration = 30 + ((index * 11) % 17);
  const size = depth === 0 ? 2 : depth === 1 ? 1.6 : 1.2;
  const staticTop = (index * 37.7) % 96;

  return {
    id: index,
    depth,
    style: {
      left: `${(index * 41.7) % 100}%`,
      top: `${staticTop}%`,
      width: `${size}px`,
      height: `${size}px`,
      opacity: depth === 0 ? 0.32 : depth === 1 ? 0.22 : 0.14,
      "--snow-static-top": `${staticTop}%`,
      animationDuration: `${duration}s`,
      animationDelay: `-${(index * 5.3) % duration}s`,
      "--snow-drift": `${((index * 13) % 35) - 17}px`,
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
