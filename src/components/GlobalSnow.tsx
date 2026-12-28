import { useEffect, useRef } from "react";
import { isWinterSeason } from "@/lib/seasonal";

type Flake = {
  x: number; // base horizontal position, px (wind drift accumulates here)
  y: number; // vertical position, px
  vx: number; // horizontal velocity from the breeze, px/s
  vy: number; // fall speed, px/s; eases toward terminalSpeed
  depth: number; // 0 = far and small, 1 = near and large
  size: number; // sprite diameter in CSS pixels
  terminalSpeed: number; // px/s the flake settles to while falling
  swayAmplitude: number; // px, side-to-side pendulum swing
  swayRate: number; // rad/s; small, light flakes swing faster
  swayPhase: number;
  tilt: number; // slow tumble, radians
  opacity: number;
  soft: boolean; // far flakes use the softer sprite
};

type Ledge = {
  element: Element;
  left: number;
  right: number;
  top: number;
  bins: Float32Array; // snow depth per horizontal bin, px
};

const MAX_FLAKES = 70;
const MIN_FLAKES = 18;
const FLAKES_PER_PIXEL_AREA = 1 / 22000;
const MAX_FRAME_SECONDS = 0.05; // avoid large jumps after the tab wakes up
const SPRITE_SIZE = 48;
const FALL_RESPONSE = 1.4; // how quickly a flake reaches its terminal speed, 1/s
const BREEZE_STRENGTH = 16; // px/s of sideways push at the peak of a gust
const PILE_BIN = 6; // px width of each snow-depth bin along a menu item's top edge
const PILE_MAX = 5; // px, deepest a pile may grow
const PILE_PER_FLAKE = 0.35; // px a landing flake adds to its bin
const PILE_MELT = 0.08; // px per second the snow thins away
const LEDGE_SELECTOR = "[data-snow-ledge] > a";

function random(min: number, max: number) {
  return min + Math.random() * (max - min);
}

/** A flake sprite: a bright core fading to a feathered edge. Soft ones are hazier, for distant flakes. */
function createSprite(soft: boolean): HTMLCanvasElement | null {
  const sprite = document.createElement("canvas");
  sprite.width = SPRITE_SIZE;
  sprite.height = SPRITE_SIZE;
  const context = sprite.getContext("2d");
  if (!context) return null;
  const center = SPRITE_SIZE / 2;
  const gradient = context.createRadialGradient(center, center, 0, center, center, center);
  if (soft) {
    gradient.addColorStop(0, "rgba(255, 255, 255, 0.85)");
    gradient.addColorStop(0.3, "rgba(255, 255, 255, 0.55)");
    gradient.addColorStop(0.7, "rgba(255, 255, 255, 0.18)");
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
  } else {
    gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
    gradient.addColorStop(0.45, "rgba(255, 255, 255, 0.85)");
    gradient.addColorStop(0.8, "rgba(255, 255, 255, 0.25)");
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
  }
  context.fillStyle = gradient;
  context.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);
  return sprite;
}

function createFlake(width: number, height: number, fromTop: boolean): Flake {
  const depth = Math.random() ** 1.5; // most flakes are far away, a few are close
  // Small, light flakes have a large surface relative to their weight: they fall more slowly and sway faster.
  const terminalSpeed = 14 + depth * 46 + random(-4, 4);
  return {
    x: random(-20, width + 20),
    y: fromTop ? random(-height * 0.12, -4) : random(-10, height),
    vx: 0,
    // Start below full fall speed so flakes visibly accelerate instead of snapping to speed.
    vy: terminalSpeed * random(0.3, 0.7),
    depth,
    size: 3 + depth * 12 + random(-0.8, 0.8),
    terminalSpeed,
    swayAmplitude: random(2, 9) * (0.6 + depth * 0.6),
    swayRate: random(0.9, 1.9) * (1.5 - depth * 0.7),
    swayPhase: random(0, Math.PI * 2),
    tilt: random(0, Math.PI * 2),
    opacity: 0.35 + depth * 0.5,
    soft: depth < 0.3,
  };
}

/**
 * The shared breeze: a few slow, uneven gusts layered together, so the wind
 * never repeats a neat wave. Returns a value roughly between -1 and 1.
 */
function breezeAt(time: number) {
  return (
    Math.sin(time * 0.13) * 0.55 +
    Math.sin(time * 0.31 + 1.7) * 0.3 +
    Math.sin(time * 0.73 + 0.4) * 0.15
  );
}

/**
 * Decorative, passive snowfall on one canvas. Each flake has weight and
 * inertia: it accelerates up to a terminal speed as it falls, is pushed
 * sideways by gusts (light flakes follow the air more closely than heavy
 * ones), and sways like a pendulum as it drops. Wind is slightly stronger
 * near the top of the screen. Flakes that land on the top edge of a menu item
 * (marked with data-snow-ledge) build up a thin, melting drift there. Motion
 * is time-based, so it looks the same at any frame rate. Nothing renders for
 * reduced-motion users, and the animation pauses while the tab is hidden.
 */
export function GlobalSnow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isWinterSeason()) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const sprite = createSprite(false);
    const softSprite = createSprite(true);
    if (!sprite || !softSprite) return;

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
    // Snow depth per menu item, kept by element so it clears when the menu closes.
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

    /** Visible menu items that can hold snow, measured fresh each frame so scrolling and the menu's slide-in are followed. */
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
      const ledges = collectLedges();
      context.clearRect(0, 0, width, height);

      for (const flake of flakes) {
        // Wind is a little stronger higher up, and pushes light flakes harder than heavy ones.
        const shear = 1.2 - (flake.y / height) * 0.4;
        const breezeTarget = gust * BREEZE_STRENGTH * shear * (0.5 + flake.depth * 0.5);
        // Inertia: sideways speed eases toward the breeze, so flakes lag behind sudden gusts.
        const lateralResponse = 1 - Math.exp(-dt * (1.2 + (1 - flake.depth) * 0.8));
        flake.vx += (breezeTarget - flake.vx) * lateralResponse;

        // Fall speed eases toward the flake's terminal speed.
        flake.vy += (flake.terminalSpeed - flake.vy) * (1 - Math.exp(-dt * FALL_RESPONSE));

        const previousY = flake.y;
        flake.x += flake.vx * dt;
        flake.y += flake.vy * dt;

        // Pendulum-like sway. Each flake's rate drifts slightly so no two move in step.
        flake.swayPhase += flake.swayRate * dt * (1 + 0.12 * Math.sin(elapsed * 0.4 + flake.tilt));
        const sway = Math.sin(flake.swayPhase) * flake.swayAmplitude;
        flake.tilt += dt * 0.25 * (0.5 + flake.depth * 0.5);

        // A flake that comes down onto a menu item's top edge settles there and adds to the drift.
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
        if (flake.x < -20) flake.x += width + 40;
        if (flake.x > width + 20) flake.x -= width + 40;

        const half = flake.size / 2;
        context.globalAlpha = flake.opacity;
        context.save();
        context.translate(flake.x + sway, flake.y);
        context.rotate(flake.tilt + Math.sin(flake.swayPhase) * 0.35);
        context.drawImage(flake.soft ? softSprite : sprite, -half, -half, flake.size, flake.size);
        context.restore();
      }

      // Drifts on menu items: slowly thin away, then draw as soft mounds sitting on the top edge.
      context.globalAlpha = 1;
      for (const ledge of ledges) {
        const { bins } = ledge;
        for (let i = 0; i < bins.length; i++) {
          bins[i] = Math.max(0, bins[i] - PILE_MELT * dt);
        }
        const binWidth = (ledge.right - ledge.left) / bins.length;
        context.beginPath();
        context.moveTo(ledge.left, ledge.top + 1);
        context.lineTo(ledge.left, ledge.top - bins[0]);
        for (let i = 0; i < bins.length; i++) {
          const x = ledge.left + (i + 0.5) * binWidth;
          context.lineTo(x, ledge.top - bins[i]);
        }
        context.lineTo(ledge.right, ledge.top - bins[bins.length - 1]);
        context.lineTo(ledge.right, ledge.top + 1);
        context.closePath();
        context.fillStyle = "rgba(255, 255, 255, 0.94)";
        context.fill();
      }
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
