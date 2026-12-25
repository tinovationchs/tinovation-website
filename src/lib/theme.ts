import { writable } from "svelte/store";
import type { CraftSceneMode } from "$lib/joyco/craftCanvas";

export interface Theme {
  name: string;
  displayName: string;
  colors: {
    black: string;
    gray: string;
    lightgray: string;
    white: string;
  };
  cursor: string;
  badge: string;
  availableRange: string;
  terminalOnly?: boolean;
}

export const defaultTheme: Theme = {
  name: "default",
  displayName: "Default (OG)",
  colors: {
    black: "#232222",
    gray: "#545B64",
    lightgray: "rgb(201,199,196)",
    white: "#ECE8E0",
  },
  cursor: "💡",
  badge: "",
  availableRange: "Always available",
};

export const halloweenTheme: Theme = {
  name: "halloween",
  displayName: "Halloween",
  colors: {
    black: "#0c0a0f",
    gray: "#1d112b",
    lightgray: "#4c1d95",
    white: "#f97316",
  },
  cursor: "🎃",
  badge: "",
  availableRange: "Oct 24 - Nov 1",
};

export const christmasTheme: Theme = {
  name: "christmas",
  displayName: "Winter",
  colors: {
    black: "#0c1713",
    gray: "#0b4632",
    lightgray: "#b91c1c",
    white: "#f3f4f6",
  },
  cursor: "❄️",
  badge: "",
  availableRange: "Dec 10 - Dec 31",
};

export const patrioticTheme: Theme = {
  name: "july4th",
  displayName: "July 4th",
  colors: {
    black: "#0b132b",
    gray: "#1c3d5a",
    lightgray: "#e53e3e",
    white: "#f7fafc",
  },
  cursor: "🎆",
  badge: "",
  availableRange: "July 3 - July 5",
};

export const summerTheme: Theme = {
  name: "summer",
  displayName: "Summer",
  colors: {
    black: "#1c1917",
    gray: "#0284c7",
    lightgray: "#38bdf8",
    white: "#fef08a",
  },
  cursor: "🌴",
  badge: "",
  availableRange: "June 1 - Aug 31",
};

export const cuttingmatTheme: Theme = {
  name: "cuttingmat",
  displayName: "Cutting Mat",
  colors: {
    black: "#063828",
    gray: "#0d5740",
    lightgray: "#a7f3d0",
    white: "#ecfdf5",
  },
  cursor: "🪛",
  badge: "",
  availableRange: "Always available",
};

export const halftoneTheme: Theme = {
  name: "halftone",
  displayName: "Halftone",
  colors: {
    black: "#1c1b1a",
    gray: "#3a3836",
    lightgray: "#d8d2c7",
    white: "#f5f1e8",
  },
  cursor: "🟡",
  badge: "",
  availableRange: "Unlock via Terminal ('hack')",
  terminalOnly: true,
};

export const pegsTheme: Theme = {
  name: "pegs",
  displayName: "Pegboard",
  colors: {
    black: "#1f242d",
    gray: "#394252",
    lightgray: "#cbd5e1",
    white: "#f3f4f6",
  },
  cursor: "⭕",
  badge: "",
  availableRange: "Unlock via Terminal ('hack')",
  terminalOnly: true,
};

export const blueprintTheme: Theme = {
  name: "blueprint",
  displayName: "Blueprint",
  colors: {
    black: "#0c1e3a",
    gray: "#173766",
    lightgray: "#bae6fd",
    white: "#f0f9ff",
  },
  cursor: "📐",
  badge: "",
  availableRange: "Unlock via Terminal ('hack')",
  terminalOnly: true,
};

export const circuitsTheme: Theme = {
  name: "circuits",
  displayName: "Mini Circuits",
  colors: {
    black: "#121e1c",
    gray: "#213834",
    lightgray: "#b8dfd3",
    white: "#edf7f3",
  },
  cursor: "⚡",
  badge: "",
  availableRange: "Unlock via Terminal ('hack')",
  terminalOnly: true,
};

export const pixelsTheme: Theme = {
  name: "pixels",
  displayName: "Pixel Trail",
  colors: {
    black: "#191825",
    gray: "#323047",
    lightgray: "#d8d5e5",
    white: "#f4f2f8",
  },
  cursor: "👾",
  badge: "",
  availableRange: "Unlock via Terminal ('hack')",
  terminalOnly: true,
};

export const metroTheme: Theme = {
  name: "metro",
  displayName: "Metro Lines",
  colors: {
    black: "#111827",
    gray: "#1e293b",
    lightgray: "#cbd5e1",
    white: "#f8fafc",
  },
  cursor: "🚇",
  badge: "",
  availableRange: "Unlock via Terminal ('hack')",
  terminalOnly: true,
};

export const CRAFT_THEME_MODES: CraftSceneMode[] = [
  "cuttingmat",
  "halftone",
  "pegs",
  "blueprint",
  "circuits",
  "metro",
  "pixels",
];

export function getThemeCraftMode(themeName: string): CraftSceneMode | null {
  return (CRAFT_THEME_MODES as string[]).includes(themeName) ? (themeName as CraftSceneMode) : null;
}

export const allThemes: Record<string, Theme> = {
  default: defaultTheme,
  cuttingmat: cuttingmatTheme,
  halftone: halftoneTheme,
  pegs: pegsTheme,
  blueprint: blueprintTheme,
  circuits: circuitsTheme,
  metro: metroTheme,
  pixels: pixelsTheme,
  summer: summerTheme,
  halloween: halloweenTheme,
  christmas: christmasTheme,
  july4th: patrioticTheme,
};

// Check if a theme is active for the current calendar date
export function isThemeActiveForDate(themeName: string, date: Date): boolean {
  if (themeName === "default" || themeName === "cuttingmat") return true;
  if (allThemes[themeName]?.terminalOnly) return false;

  const month = date.getMonth(); // 0 = Jan, 11 = Dec
  const day = date.getDate();

  if (themeName === "july4th") {
    return month === 6 && day >= 3 && day <= 5;
  }
  if (themeName === "halloween") {
    return (month === 9 && day >= 24) || (month === 10 && day === 1);
  }
  if (themeName === "christmas") {
    return month === 11 && day >= 10;
  }
  if (themeName === "summer") {
    return month >= 5 && month <= 7;
  }

  return false;
}

export const activeTheme = writable<Theme>(defaultTheme);
export const themesUnlocked = writable<boolean>(false);

export function initTheme() {
  if (typeof window !== "undefined") {
    const savedTheme = localStorage.getItem("tino-preferred-theme");
    const overrideUnlocked = localStorage.getItem("tino-themes-unlocked") === "true";
    if (overrideUnlocked) {
      themesUnlocked.set(true);
    }

    if (savedTheme && savedTheme in allThemes) {
      const theme = allThemes[savedTheme];
      // If not unlocked and not available for date, fallback to default
      if (overrideUnlocked || isThemeActiveForDate(savedTheme, new Date())) {
        activeTheme.set(theme);
        return theme;
      }
    }
  }

  // Fallback to OG theme by default as requested
  activeTheme.set(defaultTheme);
  return defaultTheme;
}
