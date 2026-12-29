import { useEffect, useRef } from "react";
import { isWinterSeason } from "@/lib/seasonal";

/**
 * Three visual layers of snow:
 *   0 = distant, tiny and hazy
 *   1 = mid-air soft flakes
 *   2 = close six-point crystals with gentle bokeh glow
 */
type Flake = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  depth: number;
  layer: 0 | 1 | 2;
  size: number;
  terminalSpeed: number;
  swayAmplitude: number;
  swayRate: number;
  swayPhase: number;
  tilt: number;
  flutterPhase: number;
  flutterRate: number;
  opacity: number;
};

type Ledge = {
  element: Element;
  left: number;
  right: number;
  top: number;
  bins: Float32Array;
};

const MAX_FLAKES = 120;
const MIN_FLAKES = 26;
const FLAKES_PER_PIXEL_AREA = 1 / 11500;
const MAX_FRAME_SECONDS = 0.05;
const SPRITE_SIZE = 64;
const FALL_RESPONSE = 1.35;
const BREEZE_STRENGTH = 22;
const PILE_BIN = 6;
const PILE_MAX = 5;
const PILE_PER_FLAKE = 0.35;
const PILE_MELT = 0.08;
const LEDGE_SELECTOR = "[data-snow-ledge] > a";

function random(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function spriteColor(tint: "light" | "dark", alpha: number) {
  return tint === "light"
    ? `rgba(104, 139, 173, ${alpha})`
    : `rgba(255, 255, 255, ${alpha})`;
}

/** A soft round flake: bright core fading to a feathered edge. */
function createSoftSprite(tint: "light" | "dark"): HTMLCanvasElement | null {
  const sprite = document.createElement("canvas");
  sprite.width = SPRITE_SIZE;
  sprite.height = SPRITE_SIZE;
  const context = sprite.getContext("2d");
  if (!context) return null;
  const center = SPRITE_SIZE / 2;
  const gradient = context.createRadialGradient(center, center, 0, center, center, center);
  const strong = tint === "dark" ? 1 : 0.78;
  gradient.addColorStop(0, spriteColor(tint, 0.95 * strong));
  gradient.addColorStop(0.32, spriteColor(tint, 0.62 * strong));
  gradient.addColorStop(0.68, spriteColor(tint, 0.2 * strong));
  gradient.addColorStop(1, spriteColor(tint, 0));
  context.fillStyle = gradient;
  context.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  return sprite;
}

/** A larger close-up flake with six arms, like a real snow crystal catching light. */
function createCrystalSprite(tint: "light" | "dark"): HTMLCanvasElement | null {
  const sprite = document.createElement("canvas");
  sprite.width = SPRITE_SIZE;
  sprite.height = SPRITE_SIZE;
  const context = sprite.getContext("2d");
  if (!context) return null;
  const center = SPRITE_SIZE / 2;
  const glow = context.createRadialGradient(center, center, 0, center, center, center);
  const strength = tint === "dark" ? 1 : 0.72;
  glow.addColorStop(0, spriteColor(tint, 0.55 * strength));
  glow.addColorStop(0.42, spriteColor(tint, 0.2 * strength));
  glow.addColorStop(1, spriteColor(tint, 0));
  context.fillStyle = glow;
  context.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);

  context.translate(center, center);
  context.strokeStyle = spriteColor(tint, 0.95 * strength);
  context.lineCap = "round";
  const radius = SPRITE_SIZE * 0.42;
  for (let arm = 0; arm < 6; arm += 1) {
    context.save();
    context.rotate((Math.PI / 3) * arm);
    context.lineWidth = arm % 2 === 0 ? 1.9 : 1.5;
    context.beginPath();
    context.moveTo(0, 0);
    context.lineTo(0, -radius);
    for (const branch of [0.5, 0.72]) {
      const base = -radius * branch;
      const length = radius * (branch === 0.5 ? 0.42 : 0.3);
      context.moveTo(0, base);
      context.lineTo(length * 0.72, base - length);
      context.moveTo(0, base);
      context.lineTo(-length * 0.72, base - length);
    }
    context.stroke();
    context.restore();
  }
  return sprite;
}

function createFlake(width: number, height: number, fromTop: boolean): Flake {
  const depth = Math.random() ** 1.6;
  const layer: 0 | 1 | 2 = depth > 0.78 ? 2 : depth > 0.34 ? 1 : 0;
  const terminalSpeed = 11 + depth * 58 + random(-4, 4);
  return {
    x: random(-20, width + 20),
    y: fromTop ? random(-height * 0.16, -4) : random(-10, height),
    vx: 0,
    vy: terminalSpeed * random(0.3, 0.7),
    depth,
    layer,
    size: (layer === 0 ? 2.1 : layer === 1 ? 4.6 : 8.5) + depth * (layer === 2 ? 10 : 6) + random(-0.6, 0.6),
    terminalSpeed,
    swayAmplitude: random(2, 10) * (0.55 + (1 - depth) * 0.7),
    swayRate: random(0.85, 2.05) * (1.45 - depth * 0.65),
    swayPhase: random(0, Math.PI * 2),
    tilt: random(0, Math.PI * 2),
    flutterPhase: random(0, Math.PI * 2),
    flutterRate: random(0.8, 2.6),
    opacity: 0.26 + depth * 0.62,
  };
}

/** Several uneven slow gusts layered together so the wind never looks like a regular wave. */
function breezeAt(time: number) {
  return (
    Math.sin(time * 0.11) * 0.5 +
    Math.sin(time * 0.29 + 1.7) * 0.28 +
    Math.sin(time * 0.71 + 0.4) * 0.16 +
    Math.sin(time * 1.63 + 2.2) * 0.06
  );
}

/**
 * Passive site-wide snowfall on a single canvas. Three depth layers give real
 * depth: distant specks drift slowly, near six-point crystals tumble and
 * flutter, and wind gusts move light flakes more than heavy ones. Flakes that
 * touch a menu item marked data-snow-ledge add to a small melting drift.
 *
 * Colours adapt to the light and dark themes, reduced-motion users get no
 * animation, and the loop pauses while the tab is hidden. It never captures clicks.
 */
export function GlobalSnow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isWinterSeason()) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const sprites = {
      light: { soft: createSoftSprite("light"), crystal: createCrystalSprite("light") },
      dark: { soft: createSoftSprite("dark"), crystal: createCrystalSprite("dark") },
    };
    if (!sprites.light.soft || !sprites.dark.soft || !sprites.light.crystal || !sprites.dark.crystal) return;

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
    const piles = new WeakMap<Element, Float32Array>();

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

    const collectLedges = (): Ledge[] => {
      const ledges: Ledge[] = [];
      document.querySelectorAll(LEDGE_SELECTOR).forEach((element) => {
        const rect = element.getBoundingClientRect();
        if (rect.width < 1 || rect.bottom < 0 || rect.top > height) return;
        const binCount = Math.max(1, Math.ceil(rect.width / PILE_BIN));
        let bins = piles.get(element);
        if (!bins || bins.length !== binCount) {
          bins = new Float32Array(binCount);
          piles.set(element, bins);
        }
        ledges.push({ element, left: rect.left, right: rect.right, top: rect.top, bins });
      });
      return ledges;
    };

    const step = (time: number) => {
      const dt = lastTime ? Math.min((time - lastTime) / 1000, MAX_FRAME_SECONDS) : 0;
      lastTime = time;
      elapsed += dt;

      const gust = breezeAt(elapsed);
      const tint: "light" | "dark" = document.documentElement.classList.contains("dark") ? "dark" : "light";
      const palette = sprites[tint];
      const ledges = collectLedges();
      context.clearRect(0, 0, width, height);

      // Far flakes first so closer crystals drift in front of them.
      const ordered = [...flakes].sort((a, b) => a.depth - b.depth);
      for (const flake of ordered) {
        const shear = 1.25 - (flake.y / Math.max(height, 1)) * 0.45;
        const breezeTarget = gust * BREEZE_STRENGTH * shear * (0.45 + flake.depth * 0.75);
        const lateralResponse = 1 - Math.exp(-dt * (1.1 + (1 - flake.depth) * 0.9));
        flake.vx += (breezeTarget - flake.vx) * lateralResponse;

        // Small turbulent eddy keeps flakes from sliding in straight lines.
        flake.vx += Math.sin(elapsed * 1.9 + flake.flutterPhase) * 5 * (0.3 + flake.depth) * dt;
        flake.vy += (flake.terminalSpeed - flake.vy) * (1 - Math.exp(-dt * FALL_RESPONSE));

        const previousY = flake.y;
        flake.x += flake.vx * dt;
        flake.y += flake.vy * dt;

        flake.swayPhase += flake.swayRate * dt * (1 + 0.12 * Math.sin(elapsed * 0.4 + flake.tilt));
        flake.flutterPhase += flake.flutterRate * dt * (0.7 + flake.depth * 0.8);
        flake.tilt += dt * 0.25 * (0.5 + flake.depth * 0.5);
        const sway = Math.sin(flake.swayPhase) * flake.swayAmplitude;
        const drawX = flake.x + sway;

        let landed = false;
        for (const ledge of ledges) {
          if (drawX < ledge.left || drawX >= ledge.right) continue;
          const bin = Math.min(ledge.bins.length - 1, Math.floor((drawX - ledge.left) / PILE_BIN));
          const surface = ledge.top - ledge.bins[bin];
          if (previousY <= surface && flake.y >= surface) {
            const amount = PILE_PER_FLAKE * (0.5 + flake.depth);
            ledge.bins[bin] = Math.min(PILE_MAX, ledge.bins[bin] + amount);
            if (bin > 0) ledge.bins[bin - 1] = Math.min(PILE_MAX, ledge.bins[bin - 1] + amount * 0.4);
            if (bin < ledge.bins.length - 1) {
              ledge.bins[bin + 1] = Math.min(PILE_MAX, ledge.bins[bin + 1] + amount * 0.4);
            }
            landed = true;
            break;
          }
        }

        if (landed || flake.y - flake.size > height) {
          Object.assign(flake, createFlake(width, height, true));
        }
        if (flake.x < -28) flake.x += width + 56;
        if (flake.x > width + 28) flake.x -= width + 56;

        const half = flake.size / 2;
        // Real crystals turn edge-on as they tumble, so their width breathes.
        const flutter = 0.46 + 0.54 * Math.abs(Math.cos(flake.flutterPhase));
        context.globalAlpha = flake.opacity;
        context.save();
        context.translate(flake.x + sway, flake.y);
        context.rotate(flake.tilt + Math.sin(flake.swayPhase) * 0.25);
        context.scale(flutter, 1);
        const image = flake.layer === 2 ? palette.crystal : palette.soft;
        if (!image) continue;
        context.drawImage(image, -half, -half, flake.size, flake.size);
        context.restore();
      }

      // Small melting drifts on menu items marked with data-snow-ledge.
      context.globalAlpha = 1;
      const driftColor = tint === "dark" ? "rgba(255, 255, 255, 0.9)" : "rgba(255, 255, 255, 0.96)";
      const driftEdge = tint === "dark" ? "rgba(203, 225, 246, 0.55)" : "rgba(132, 166, 197, 0.35)";
      for (const ledge of ledges) {
        const { bins } = ledge;
        for (let i = 0; i < bins.length; i += 1) bins[i] = Math.max(0, bins[i] - PILE_MELT * dt);
        const binWidth = (ledge.right - ledge.left) / bins.length;
        context.beginPath();
        context.moveTo(ledge.left, ledge.top + 1);
        context.lineTo(ledge.left, ledge.top - bins[0]);
        for (let i = 0; i < bins.length; i += 1) {
          const x = ledge.left + (i + 0.5) * binWidth;
          context.lineTo(x, ledge.top - bins[i]);
        }
        context.lineTo(ledge.right, ledge.top - bins[bins.length - 1]);
        context.lineTo(ledge.right, ledge.top + 1);
        context.closePath();
        context.fillStyle = driftColor;
        context.fill();
        context.strokeStyle = driftEdge;
        context.lineWidth = 0.5;
        context.stroke();
      }

      // A soft, thin snow lip along the bottom edge grounds the scene.
      const lip = context.createLinearGradient(0, height - 16, 0, height);
      lip.addColorStop(0, tint === "dark" ? "rgba(255, 255, 255, 0)" : "rgba(120, 152, 184, 0)");
      lip.addColorStop(1, tint === "dark" ? "rgba(255, 255, 255, 0.16)" : "rgba(120, 152, 184, 0.14)");
      context.fillStyle = lip;
      context.beginPath();
      context.moveTo(0, height);
      for (let x = 0; x <= width; x += 24) {
        const wave = Math.sin(x * 0.012 + elapsed * 0.25) * 3 + Math.sin(x * 0.031) * 1.5;
        context.lineTo(x, height - 8 - wave);
      }
      context.lineTo(width, height);
      context.closePath();
      context.fill();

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
