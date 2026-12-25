import { TINOVATION_PALETTE } from "$lib/joyco/tinovationColors";

type ParticleShape = "ribbon" | "circle" | "diamond" | "sprite";

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  rotationSpeed: number;
  tiltPhase: number;
  tiltSpeed: number;
  flutterAmp: number;
  gravity: number;
  drag: number;
  life: number;
  maxLife: number;
  shape: ParticleShape;
  sprite?: HTMLImageElement;
}

const CONFETTI_COLORS = TINOVATION_PALETTE;

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let particles: ConfettiParticle[] = [];
let rafId = 0;
let lastTimestamp = 0;
let resizeHandler: (() => void) | null = null;
let cachedTinoSprite: HTMLImageElement | null = null;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function resizeCanvas() {
  if (!canvas || !ctx || typeof window === "undefined") return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function ensureCanvas(): CanvasRenderingContext2D | null {
  if (typeof window === "undefined" || typeof document === "undefined") return null;

  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.id = "confetti-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.position = "fixed";
    canvas.style.inset = "0";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "9999";
    document.body.appendChild(canvas);

    ctx = canvas.getContext("2d");
    resizeCanvas();

    resizeHandler = () => resizeCanvas();
    window.addEventListener("resize", resizeHandler);
  }

  return ctx;
}

function tearDownCanvas() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
  lastTimestamp = 0;

  if (resizeHandler && typeof window !== "undefined") {
    window.removeEventListener("resize", resizeHandler);
    resizeHandler = null;
  }

  if (canvas) {
    canvas.remove();
    canvas = null;
  }
  ctx = null;
}

function startLoop() {
  if (rafId) return;
  lastTimestamp = performance.now();

  const tick = (now: number) => {
    const dt = Math.min((now - lastTimestamp) / 1000, 0.05);
    lastTimestamp = now;

    if (!ctx || !canvas) {
      tearDownCanvas();
      return;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    ctx.clearRect(0, 0, width, height);

    const alive: ConfettiParticle[] = [];
    const frameScale = dt * 60;

    for (const p of particles) {
      p.life += dt;
      if (p.life >= p.maxLife || p.y - p.size > height + 40) {
        continue;
      }

      const dragFactor = Math.pow(p.drag, frameScale);
      p.vx *= dragFactor;
      p.vy = p.vy * dragFactor + p.gravity * frameScale;
      p.tiltPhase += p.tiltSpeed * frameScale;
      p.rotation += p.rotationSpeed * frameScale;

      p.x += (p.vx + Math.sin(p.tiltPhase) * p.flutterAmp) * frameScale;
      p.y += p.vy * frameScale;

      const lifeRatio = p.life / p.maxLife;
      const alpha = lifeRatio > 0.7 ? Math.max(0, 1 - (lifeRatio - 0.7) / 0.3) : 1;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      if (p.shape === "sprite" && p.sprite && p.sprite.complete && p.sprite.naturalWidth > 0) {
        const half = p.size / 2;
        ctx.drawImage(p.sprite, -half, -half, p.size, p.size);
      } else if (p.shape === "circle") {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === "diamond") {
        ctx.fillStyle = p.color;
        const s = p.size * 0.55;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.7, 0);
        ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.7, 0);
        ctx.closePath();
        ctx.fill();
      } else {
        // 3D-like fluttering ribbon
        const tiltScale = Math.cos(p.tiltPhase);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.55, -p.size * 0.28 * tiltScale, p.size * 1.1, p.size * 0.56);
      }

      ctx.restore();
      alive.push(p);
    }

    particles = alive;

    if (particles.length > 0) {
      rafId = requestAnimationFrame(tick);
    } else {
      tearDownCanvas();
    }
  };

  rafId = requestAnimationFrame(tick);
}

function getTinoSprite(): HTMLImageElement | undefined {
  if (typeof Image === "undefined") return undefined;
  if (!cachedTinoSprite) {
    cachedTinoSprite = new Image();
    cachedTinoSprite.src = "/website/cupertino_c.png";
  }
  return cachedTinoSprite;
}

/**
 * Fires a lightweight Canvas 2D celebratory confetti burst from the upper-center viewport.
 */
export function popConfettiBurst() {
  if (typeof window === "undefined" || prefersReducedMotion()) return;
  if (!ensureCanvas()) return;

  const originX = window.innerWidth * 0.5;
  const originY = Math.min(window.innerHeight * 0.28, 240);
  const shapes: ParticleShape[] = ["ribbon", "ribbon", "circle", "diamond"];

  for (let i = 0; i < 90; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
    const speed = 6 + Math.random() * 14;
    particles.push({
      x: originX + (Math.random() - 0.5) * 32,
      y: originY + (Math.random() - 0.5) * 20,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2,
      size: 8 + Math.random() * 7,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.22,
      tiltPhase: Math.random() * Math.PI * 2,
      tiltSpeed: 0.08 + Math.random() * 0.12,
      flutterAmp: 0.4 + Math.random() * 0.9,
      gravity: 0.32 + Math.random() * 0.14,
      drag: 0.985,
      life: 0,
      maxLife: 2.4 + Math.random() * 1.1,
      shape: shapes[i % shapes.length],
    });
  }

  startLoop();
}

/**
 * Launches Cupertino C sprites from both lower corners (used by the "tino" keyboard easter egg).
 */
export function popTinoCs() {
  if (typeof window === "undefined" || prefersReducedMotion()) return;
  if (!ensureCanvas()) return;

  const sprite = getTinoSprite();
  const width = window.innerWidth;
  const height = window.innerHeight;

  for (let i = 0; i < 48; i++) {
    const fromLeft = i % 2 === 0;
    const x = fromLeft ? 20 : width - 20;
    const y = height - 20;
    const speed = 12 + Math.random() * 11;
    const spread = (Math.random() - 0.5) * 0.55;
    const angle = fromLeft ? -Math.PI / 3 + spread : (-Math.PI * 2) / 3 + spread;

    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 26 + Math.random() * 16,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.18,
      tiltPhase: Math.random() * Math.PI * 2,
      tiltSpeed: 0.06,
      flutterAmp: 0.25,
      gravity: 0.36,
      drag: 0.988,
      life: 0,
      maxLife: 2.8 + Math.random() * 0.9,
      shape: sprite ? "sprite" : "circle",
      sprite,
    });
  }

  startLoop();
}
