import { useEffect, useRef } from "react";
import { isChristmasSeason } from "@/lib/seasonal";

type Flake = {
  x: number;
  y: number;
  radius: number;
  depth: number; // 0 = far and small, 1 = near and large
  fallSpeed: number; // px per second
  swayAmplitude: number;
  swayPhase: number;
  swaySpeed: number;
  opacity: number;
};

const MAX_FLAKES = 70;
const MIN_FLAKES = 18;
const FLAKES_PER_PIXEL_AREA = 1 / 22000;
const MAX_FRAME_SECONDS = 0.05; // avoid large jumps after the tab wakes up

function random(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function createFlake(width: number, height: number, fromTop: boolean): Flake {
  const depth = Math.random() ** 1.6; // most flakes are far away, a few are close
  return {
    x: random(0, width),
    y: fromTop ? random(-height * 0.1, 0) : random(0, height),
    radius: 0.6 + depth * 2.6,
    depth,
    // Near flakes fall a little faster, as in real perspective.
    fallSpeed: 22 + depth * 58 + random(-4, 4),
    swayAmplitude: 6 + random(0, 14),
    swayPhase: random(0, Math.PI * 2),
    swaySpeed: random(0.35, 0.8),
    opacity: 0.35 + depth * 0.5,
  };
}

/**
 * Decorative, passive snowfall drawn on one canvas. Flakes fall at
 * depth-based speeds, sway gently on their own rhythm and share a slow
 * wind. Motion is time-based so it looks the same at every frame rate.
 * Nothing renders for reduced-motion users, and the animation pauses
 * while the tab is hidden.
 */
export function GlobalSnow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isChristmasSeason()) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const isUserReduced = () => document.documentElement.classList.contains("user-reduced-motion");
    if (reducedMotion.matches || isUserReduced()) {
      canvas.style.display = "none";
      return;
    }

    let width = 0;
    let height = 0;
    let flakes: Flake[] = [];
    let frame = 0;
    let lastTime = 0;
    let elapsed = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const target = Math.round(
        Math.min(MAX_FLAKES, Math.max(MIN_FLAKES, width * height * FLAKES_PER_PIXEL_AREA)),
      );
      flakes = Array.from({ length: target }, () => createFlake(width, height, false));
    };

    const step = (time: number) => {
      const dt = lastTime ? Math.min((time - lastTime) / 1000, MAX_FRAME_SECONDS) : 0;
      lastTime = time;
      elapsed += dt;

      // A slow, shared wind that gusts gently over time.
      const wind = Math.sin(elapsed * 0.13) * 10 + Math.sin(elapsed * 0.047 + 1.3) * 6;

      context.clearRect(0, 0, width, height);
      context.fillStyle = "#ffffff";

      for (const flake of flakes) {
        flake.y += flake.fallSpeed * dt;
        const sway = Math.sin(elapsed * flake.swaySpeed + flake.swayPhase) * flake.swayAmplitude;
        flake.x += (wind * (0.3 + flake.depth * 0.7) * dt) + sway * dt * 0.6;

        if (flake.y - flake.radius > height) {
          Object.assign(flake, createFlake(width, height, true));
        }
        if (flake.x < -10) flake.x += width + 20;
        if (flake.x > width + 10) flake.x -= width + 20;

        context.globalAlpha = flake.opacity;
        context.beginPath();
        context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      frame = requestAnimationFrame(step);
    };

    const start = () => {
      if (!frame) {
        lastTime = 0;
        frame = requestAnimationFrame(step);
      }
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const onVisibility = () => (document.hidden ? stop() : start());

    let resizeTimer: number | undefined;
    const onResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    };

    resize();
    start();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("resize", onResize);

    return () => {
      stop();
      window.clearTimeout(resizeTimer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  if (!isChristmasSeason()) return null;
  return <canvas ref={canvasRef} className="global-snow" aria-hidden="true" />;
}
