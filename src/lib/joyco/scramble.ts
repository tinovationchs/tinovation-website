const DEFAULT_CHARS = "!<>-_\\/[]{}—=+*^?#________";

export interface ScrambleOptions {
  /** Final text to reveal. */
  text: string;
  /** Character pool used during scrambling (repeated chars increase probability). */
  chars?: string;
  /** Duration in seconds. 0 auto-scales with text length. */
  duration?: number;
  /** Randomization cycles per character before resolving. */
  cycles?: number;
  /** Probability (0-1) that a character scrambles. */
  chance?: number;
  /** Show all character positions from the start rather than growing in. */
  overflow?: boolean;
  /** Skip prefers-reduced-motion check. */
  ignoreReducedMotion?: boolean;
}

export interface ScrambleHandle {
  kill: () => void;
}

function randomChar(chars: string): string {
  return chars[Math.floor(Math.random() * chars.length)] ?? "*";
}

/**
 * Character-by-character text decode animation ported from JOYCO Hub's scramble effect.
 */
export function scrambleElement(el: HTMLElement, options: ScrambleOptions): ScrambleHandle {
  const finalText = options.text;
  const chars = options.chars ?? DEFAULT_CHARS;
  const cycles = options.cycles ?? 2;
  const chance = options.chance ?? 1;
  const overflow = options.overflow ?? true;

  if (
    !options.ignoreReducedMotion &&
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    el.textContent = finalText;
    return {
      kill: () => undefined,
    };
  }

  const autoDuration = Math.min(1.2, Math.max(0.3, finalText.length * 0.05));
  const durationSec = options.duration && options.duration > 0 ? options.duration : autoDuration;
  const durationMs = durationSec * 1000;

  const len = finalText.length;
  const schedule: number[] = [];
  for (let i = 0; i < len; i++) {
    const base = len <= 1 ? 0.5 : i / (len - 1);
    const jitter = (Math.random() - 0.5) * 0.3;
    schedule.push(Math.max(0, Math.min(1, base + jitter)));
  }

  const frameCounts = new Array<number>(len).fill(0);
  const resolved = new Array<boolean>(len).fill(false);
  for (let i = 0; i < len; i++) {
    if (Math.random() >= chance) resolved[i] = true;
  }

  let rafId = 0;
  let cancelled = false;
  const startTime = performance.now();

  const tick = (now: number) => {
    if (cancelled) return;
    const progress = Math.min(1, (now - startTime) / durationMs);
    const visibleCount = overflow ? len : Math.round(progress * len);

    let display = "";
    for (let i = 0; i < len; i++) {
      if (i >= visibleCount) break;
      if (finalText[i] === " ") {
        display += " ";
        continue;
      }
      if (resolved[i]) {
        display += finalText[i];
        continue;
      }
      if (progress >= schedule[i] && frameCounts[i] >= cycles) {
        resolved[i] = true;
        display += finalText[i];
        continue;
      }
      if (progress >= schedule[i]) {
        frameCounts[i]++;
      }
      display += randomChar(chars);
    }

    el.textContent = display;

    if (progress < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      el.textContent = finalText;
    }
  };

  rafId = requestAnimationFrame(tick);

  return {
    kill: () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
    },
  };
}

/**
 * Svelte action that scrambles an element's text when hovered or focused.
 */
export function scrambleOnHover(node: HTMLElement, customText?: string) {
  const originalText = customText ?? node.textContent ?? "";
  let handle: ScrambleHandle | null = null;

  const start = () => {
    handle?.kill();
    handle = scrambleElement(node, { text: originalText });
  };

  const reset = () => {
    handle?.kill();
    handle = null;
    node.textContent = originalText;
  };

  node.addEventListener("mouseenter", start);
  node.addEventListener("focus", start);
  node.addEventListener("mouseleave", reset);
  node.addEventListener("blur", reset);

  return {
    destroy() {
      handle?.kill();
      node.removeEventListener("mouseenter", start);
      node.removeEventListener("focus", start);
      node.removeEventListener("mouseleave", reset);
      node.removeEventListener("blur", reset);
    },
  };
}
