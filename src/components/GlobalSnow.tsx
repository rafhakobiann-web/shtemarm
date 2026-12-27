import { useEffect, useRef } from "react";
import { isWinterSeason } from "@/lib/seasonal";

type Flake = {
  x: number;
  y: number;
  size: number; // sprite diameter in CSS pixels
  depth: number; // 0 = far and small, 1 = near and large
  fallSpeed: number; // px per second
  flutterAmplitude: number;
  flutterPhase: number;
  flutterSpeed: number;
  spin: number;
  opacity: number;
};

const MAX_FLAKES = 70;
const MIN_FLAKES = 18;
const FLAKES_PER_PIXEL_AREA = 1 / 22000;
const MAX_FRAME_SECONDS = 0.05; // avoid large jumps after the tab wakes up
const SPRITE_SIZE = 48;

function random(min: number, max: number) {
  return min + Math.random() * (max - min);
}

/** A soft, fluffy flake: a bright core that fades into a feathered edge. */
function createSprite(): HTMLCanvasElement | null {
  const sprite = document.createElement("canvas");
  sprite.width = SPRITE_SIZE;
  sprite.height = SPRITE_SIZE;
  const context = sprite.getContext("2d");
  if (!context) return null;
  const center = SPRITE_SIZE / 2;
  const gradient = context.createRadialGradient(center, center, 0, center, center, center);
  gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
  gradient.addColorStop(0.45, "rgba(255, 255, 255, 0.85)");
  gradient.addColorStop(0.8, "rgba(255, 255, 255, 0.25)");
  gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  return sprite;
}

function createFlake(width: number, height: number, fromTop: boolean): Flake {
  const depth = Math.random() ** 1.5; // most flakes are far away, a few are close
  return {
    x: random(0, width),
    y: fromTop ? random(-height * 0.1, 0) : random(0, height),
    size: 4 + depth * 12 + random(-1, 1),
    depth,
    // Fresh snow drifts down slowly; nearer flakes are a little quicker.
    fallSpeed: 12 + depth * 34 + random(-3, 3),
    flutterAmplitude: random(4, 16),
    flutterPhase: random(0, Math.PI * 2),
    flutterSpeed: random(0.6, 1.4),
    spin: random(0, Math.PI * 2),
    opacity: 0.45 + depth * 0.45,
  };
}

/**
 * Decorative, passive snowfall on one canvas. Fresh flakes are soft and
 * fluffy, fall slowly, and flutter irregularly as they drift on a shared,
 * gently gusting wind. Motion is time-based, so it looks the same at any frame
 * rate. Nothing renders for reduced-motion users, and the animation pauses
 * while the tab is hidden.
 */
export function GlobalSnow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isWinterSeason()) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const sprite = createSprite();
    if (!sprite) return;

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

      // A shared, slowly gusting breeze.
      const wind = Math.sin(elapsed * 0.11) * 8 + Math.sin(elapsed * 0.037 + 1.3) * 5;

      context.clearRect(0, 0, width, height);

      for (const flake of flakes) {
        flake.y += flake.fallSpeed * dt;
        const flutter = Math.sin(elapsed * flake.flutterSpeed + flake.flutterPhase) * flake.flutterAmplitude;
        flake.x += (wind * (0.4 + flake.depth * 0.6) + flutter) * dt;
        flake.spin += dt * 0.6;

        if (flake.y - flake.size > height) {
          Object.assign(flake, createFlake(width, height, true));
        }
        if (flake.x < -20) flake.x += width + 40;
        if (flake.x > width + 20) flake.x -= width + 40;

        const half = flake.size / 2;
        context.globalAlpha = flake.opacity;
        context.save();
        context.translate(flake.x, flake.y);
        context.rotate(flake.spin);
        context.drawImage(sprite, -half, -half, flake.size, flake.size);
        context.restore();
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

  if (!isWinterSeason()) return null;
  return <canvas ref={canvasRef} className="global-snow" aria-hidden="true" />;
}
