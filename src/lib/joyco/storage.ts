/**
 * Safely reads a numeric high score from localStorage.
 */
export function readHighScore(key: string): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

/**
 * Safely persists a numeric high score to localStorage.
 */
export function writeHighScore(key: string, score: number): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, String(score));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
