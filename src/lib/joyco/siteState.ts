import { writable } from "svelte/store";

export type CuttingMatTool =
  | "screwdriver"
  | "chalk"
  | "knife"
  | "tape"
  | "note"
  | "glue"
  | "craft"
  | "eraser";
export type ChalkColorKey = "white" | "gold" | "sky" | "rose";
export type CraftSupplyKind = "button" | "eye" | "pom" | "gem";
export type ArcadeGameId = "bricks" | "snake" | "invaders";

export const cuttingMatTool = writable<CuttingMatTool>("screwdriver");
export const cuttingMatChalkColor = writable<ChalkColorKey>("white");
export const cuttingMatSupplyKind = writable<CraftSupplyKind>("button");
export const cuttingMatSnap = writable<boolean>(false);
export const clearCuttingMatCount = writable<number>(0);
export const pendingArcadeGame = writable<ArcadeGameId | null>(null);
