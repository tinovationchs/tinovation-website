import { get } from "svelte/store";
import { activeTheme } from "$lib/theme";

export const TINOVATION_ACCENTS = {
  gold: "#ffd51d",
  amber: "#cfb340",
  rose: "#fb7185",
  sky: "#38bdf8",
  emerald: "#34d399",
  purple: "#c084fc",
} as const;

export const TINOVATION_PALETTE = [
  TINOVATION_ACCENTS.gold,
  TINOVATION_ACCENTS.amber,
  TINOVATION_ACCENTS.rose,
  TINOVATION_ACCENTS.sky,
  TINOVATION_ACCENTS.emerald,
  TINOVATION_ACCENTS.purple,
] as const;

/**
 * Converts a CSS hex or rgb() string to normalized [r, g, b] floats (0..1) for WebGL.
 */
export function cssColorToRgb01(
  color: string,
  fallback: [number, number, number]
): [number, number, number] {
  const trimmed = color.trim();
  if (trimmed.startsWith("#")) {
    const hex = trimmed.slice(1);
    const full =
      hex.length === 3
        ? hex
            .split("")
            .map((c) => c + c)
            .join("")
        : hex;
    if (full.length === 6) {
      const n = Number.parseInt(full, 16);
      if (Number.isFinite(n)) {
        return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
      }
    }
  }

  const rgbMatch = trimmed.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbMatch) {
    return [Number(rgbMatch[1]) / 255, Number(rgbMatch[2]) / 255, Number(rgbMatch[3]) / 255];
  }

  return fallback;
}

/**
 * Returns the current active Tinovation theme colors for Canvas / WebGL rendering.
 */
export function getTinovationThemePalette() {
  const theme = get(activeTheme);
  return {
    black: theme.colors.black,
    gray: theme.colors.gray,
    lightgray: theme.colors.lightgray,
    white: theme.colors.white,
    ...TINOVATION_ACCENTS,
  };
}
