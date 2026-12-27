import { useEffect, useRef, type CSSProperties } from "react";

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

/** Shared snowfall that reacts to pointer/touch movement and scroll velocity. */
export function GlobalSnow() {
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;

    let lastX = 0;
    let lastY = window.scrollY;
    let gustTimer = 0;
    let blurTimer = 0;

    const setGust = (amount: number) => {
      layer.style.setProperty("--snow-gust-x", `${Math.max(-72, Math.min(72, amount))}px`);
      window.clearTimeout(gustTimer);
      gustTimer = window.setTimeout(() => {
        layer.style.setProperty("--snow-gust-x", "0px");
      }, 520);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (lastX) {
        const movement = event.clientX - lastX;
        if (Math.abs(movement) > 1) setGust(movement * 2.4);
      }
      lastX = event.clientX;
    };

    const onPointerDown = (event: PointerEvent) => {
      const direction = event.clientX < window.innerWidth / 2 ? 1 : -1;
      setGust(direction * 64);
    };

    const onScroll = () => {
      const currentY = window.scrollY;
      const distance = currentY - lastY;
      lastY = currentY;
      const blur = Math.min(1.15, Math.abs(distance) * 0.035);
      document.documentElement.style.setProperty("--site-motion-blur", `${blur.toFixed(2)}px`);
      window.clearTimeout(blurTimer);
      blurTimer = window.setTimeout(() => {
        document.documentElement.style.setProperty("--site-motion-blur", "0px");
      }, 140);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(gustTimer);
      window.clearTimeout(blurTimer);
      document.documentElement.style.removeProperty("--site-motion-blur");
      layer.style.removeProperty("--snow-gust-x");
    };
  }, []);

  return (
    <div ref={layerRef} className="global-snow" aria-hidden="true">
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
