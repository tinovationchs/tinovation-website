import { TINOVATION_ACCENTS } from "$lib/joyco/tinovationColors";
import type { ChalkColorKey, CraftSupplyKind, CuttingMatTool } from "$lib/joyco/siteState";

export type CraftSceneMode =
  | "cuttingmat"
  | "halftone"
  | "pegs"
  | "blueprint"
  | "circuits"
  | "metro"
  | "pixels";

export const PEG_STEP = 32;
export const PCB_STEP = 28;
export const METRO_STEP = 36;
export const PIXEL_CELL = 26;

export const CRAFT_PALETTE = [
  TINOVATION_ACCENTS.gold,
  TINOVATION_ACCENTS.rose,
  TINOVATION_ACCENTS.sky,
  TINOVATION_ACCENTS.emerald,
];

const STICKY_COLORS = ["#fef08a", "#bae6fd", "#fecdd3", "#bbf7d0"];
const CHALK_RGB: Record<ChalkColorKey, [string, string]> = {
  white: ["248, 250, 252", "254, 249, 195"],
  gold: ["255, 213, 29", "254, 240, 138"],
  sky: ["125, 211, 252", "224, 242, 254"],
  rose: ["253, 164, 175", "255, 228, 230"],
};

interface MatScrew {
  x: number;
  y: number;
  bornAt: number;
  angle: number;
}

interface ChalkStroke {
  points: { x: number; y: number }[];
  color: ChalkColorKey;
  bornAt: number;
}

interface KnifeCut {
  points: { x: number; y: number }[];
  bornAt: number;
}

interface TapeStrip {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  bornAt: number;
}

interface StickyNote {
  x: number;
  y: number;
  colorIdx: number;
  tilt: number;
  bornAt: number;
}

export interface UiLedge {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

interface GluePoint {
  x: number;
  y: number;
  thickness: number;
  dripLen: number;
  maxDrip: number;
  pinchedCount: number;
  hangingFromBottom: number | null;
}

interface GlueRibbon {
  points: GluePoint[];
  bornAt: number;
}

interface FallingGlueDroplet {
  x: number;
  y: number;
  vy: number;
  r: number;
  bornAt: number;
}

interface CraftSupplyItem {
  px: number;
  py: number;
  kind: CraftSupplyKind;
  colorIdx: number;
  baseScale: number;
  tilt: number;
  vx: number;
  vy: number;
  spin: number;
  glued: boolean;
  bornAt: number;
}

interface PegCap {
  c: number;
  r: number;
  colorIdx: number;
  bornAt: number;
}

interface CircuitNode {
  c: number;
  r: number;
  colorIdx: number;
  bornAt: number;
}

interface TransitStation {
  c: number;
  r: number;
  bornAt: number;
}

interface TransitLine {
  colorIdx: number;
  stations: TransitStation[];
}

interface DraftPin {
  x: number;
  y: number;
  bornAt: number;
}

export interface CraftCanvasState {
  targetPointer: { x: number; y: number; active: boolean };
  smoothPointer: { x: number; y: number; vx: number; vy: number; energy: number };
  matScrews: MatScrew[];
  chalkStrokes: ChalkStroke[];
  knifeCuts: KnifeCut[];
  tapeStrips: TapeStrip[];
  stickyNotes: StickyNote[];
  glueRibbons: GlueRibbon[];
  fallingDroplets: FallingGlueDroplet[];
  craftSupplies: CraftSupplyItem[];
  pendingTape: { x1: number; y1: number; x2: number; y2: number } | null;
  pegs: Map<string, PegCap>;
  circuitNodes: CircuitNode[];
  metroLines: TransitLine[];
  activeMetroLineIdx: number;
  draftPins: DraftPin[];
  pixelTrail: Map<string, { energy: number; hueIdx: number }>;
  isDragging: boolean;
  isGluing: boolean;
  lastGlueSampleAt: number;
  lastStampAt: number;
}

export function createCraftCanvasState(): CraftCanvasState {
  return {
    targetPointer: { x: 0.5, y: 0.45, active: false },
    smoothPointer: { x: 0.5, y: 0.45, vx: 0, vy: 0, energy: 0 },
    matScrews: [],
    chalkStrokes: [],
    knifeCuts: [],
    tapeStrips: [],
    stickyNotes: [],
    glueRibbons: [],
    fallingDroplets: [],
    craftSupplies: [],
    pendingTape: null,
    pegs: new Map(),
    circuitNodes: [],
    metroLines: [],
    activeMetroLineIdx: 0,
    draftPins: [],
    pixelTrail: new Map(),
    isDragging: false,
    isGluing: false,
    lastGlueSampleAt: 0,
    lastStampAt: 0,
  };
}

export function clearCuttingMatWork(state: CraftCanvasState) {
  state.matScrews = [];
  state.chalkStrokes = [];
  state.knifeCuts = [];
  state.tapeStrips = [];
  state.stickyNotes = [];
  state.glueRibbons = [];
  state.fallingDroplets = [];
  state.craftSupplies = [];
  state.pendingTape = null;
}

function maybeSnapMat(
  nx: number,
  ny: number,
  width: number,
  height: number,
  snap: boolean
): { nx: number; ny: number } {
  if (!snap) return { nx, ny };
  const step = 24;
  const sx = Math.round((nx * width) / step) * step;
  const sy = Math.round((ny * height) / step) * step;
  return {
    nx: Math.max(0, Math.min(1, sx / Math.max(width, 1))),
    ny: Math.max(0, Math.min(1, sy / Math.max(height, 1))),
  };
}

export function stepCraftPointer(state: CraftCanvasState, _now: number, idleEnergy = 0.22) {
  const prevX = state.smoothPointer.x;
  const prevY = state.smoothPointer.y;
  state.smoothPointer.x += (state.targetPointer.x - state.smoothPointer.x) * 0.14;
  state.smoothPointer.y += (state.targetPointer.y - state.smoothPointer.y) * 0.14;
  state.smoothPointer.vx = state.smoothPointer.x - prevX;
  state.smoothPointer.vy = state.smoothPointer.y - prevY;

  const targetEnergy = state.targetPointer.active ? 1 : idleEnergy;
  state.smoothPointer.energy += (targetEnergy - state.smoothPointer.energy) * 0.08;
}

function addPeg(
  state: CraftCanvasState,
  nx: number,
  ny: number,
  width: number,
  height: number,
  now: number,
  toggleIfExisting: boolean
) {
  const c = Math.floor((nx * width) / PEG_STEP);
  const r = Math.floor((ny * height) / PEG_STEP);
  const key = `${c},${r}`;
  if (toggleIfExisting && state.pegs.has(key)) {
    state.pegs.delete(key);
    return;
  }
  if (!state.pegs.has(key)) {
    state.pegs.set(key, {
      c,
      r,
      colorIdx: Math.abs(c + r + state.pegs.size) % CRAFT_PALETTE.length,
      bornAt: now,
    });
  }
}

function addCircuitNode(
  state: CraftCanvasState,
  nx: number,
  ny: number,
  width: number,
  height: number,
  now: number
) {
  const c = Math.floor((nx * width) / PCB_STEP);
  const r = Math.floor((ny * height) / PCB_STEP);
  const existing = state.circuitNodes.find((n) => n.c === c && n.r === r);
  if (existing) {
    existing.bornAt = now;
    return;
  }
  state.circuitNodes = [
    ...state.circuitNodes.slice(-26),
    {
      c,
      r,
      colorIdx: state.circuitNodes.length % CRAFT_PALETTE.length,
      bornAt: now,
    },
  ];
}

function addMetroStation(
  state: CraftCanvasState,
  nx: number,
  ny: number,
  width: number,
  height: number,
  now: number,
  isNewClick: boolean
) {
  const c = Math.floor((nx * width) / METRO_STEP);
  const r = Math.floor((ny * height) / METRO_STEP);

  const clickedExistingStation = state.metroLines.some((line) =>
    line.stations.some((st) => st.c === c && st.r === r)
  );

  const current = state.metroLines[state.activeMetroLineIdx];
  const needBranch =
    !current ||
    (isNewClick && clickedExistingStation && current.stations.length >= 2) ||
    current.stations.length >= 6;

  if (needBranch) {
    const colorIdx = state.metroLines.length % CRAFT_PALETTE.length;
    const nextLine: TransitLine = {
      colorIdx,
      stations: [{ c, r, bornAt: now }],
    };
    state.metroLines = [...state.metroLines.slice(-5), nextLine];
    state.activeMetroLineIdx = state.metroLines.length - 1;
    return;
  }

  const last = current.stations[current.stations.length - 1];
  if (last && last.c === c && last.r === r) {
    last.bornAt = now;
    return;
  }
  current.stations.push({ c, r, bornAt: now });
}

function addDraftPin(state: CraftCanvasState, nx: number, ny: number, now: number) {
  state.draftPins = [...state.draftPins.slice(-11), { x: nx, y: ny, bornAt: now }];
}

function splashPixels(
  state: CraftCanvasState,
  nx: number,
  ny: number,
  width: number,
  height: number
) {
  const cx = Math.floor((nx * width) / PIXEL_CELL);
  const cy = Math.floor((ny * height) / PIXEL_CELL);
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const dist = Math.hypot(dc, dr);
      if (dist <= 2.4) {
        state.pixelTrail.set(`${cx + dc},${cy + dr}`, {
          energy: 1 - dist * 0.25,
          hueIdx: Math.floor(Math.random() * CRAFT_PALETTE.length),
        });
      }
    }
  }
}

function eraseNearPoint(
  state: CraftCanvasState,
  nx: number,
  ny: number,
  width: number,
  height: number
) {
  const px = nx * width;
  const py = ny * height;
  const radius = 34;

  state.matScrews = state.matScrews.filter(
    (s) => Math.hypot(s.x * width - px, s.y * height - py) > radius
  );
  state.chalkStrokes = state.chalkStrokes.filter(
    (stroke) =>
      !stroke.points.some((pt) => Math.hypot(pt.x * width - px, pt.y * height - py) <= radius)
  );
  state.knifeCuts = state.knifeCuts.filter(
    (cut) => !cut.points.some((pt) => Math.hypot(pt.x * width - px, pt.y * height - py) <= radius)
  );
  state.tapeStrips = state.tapeStrips.filter((strip) => {
    const mx = (strip.x1 + strip.x2) * 0.5 * width;
    const my = (strip.y1 + strip.y2) * 0.5 * height;
    const dMid = Math.hypot(mx - px, my - py);
    const d1 = Math.hypot(strip.x1 * width - px, strip.y1 * height - py);
    const d2 = Math.hypot(strip.x2 * width - px, strip.y2 * height - py);
    return Math.min(dMid, d1, d2) > radius;
  });
  state.stickyNotes = state.stickyNotes.filter(
    (note) => Math.hypot(note.x * width - px, note.y * height - py) > radius + 12
  );
  state.glueRibbons = state.glueRibbons.filter(
    (ribbon) => !ribbon.points.some((pt) => Math.hypot(pt.x - px, pt.y - py) <= radius)
  );
  state.fallingDroplets = state.fallingDroplets.filter(
    (d) => Math.hypot(d.x - px, d.y - py) > radius
  );
  state.craftSupplies = state.craftSupplies.filter(
    (item) => Math.hypot(item.px - px, item.py - py) > radius
  );
}

function pointToSegmentDist(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function findAdhesiveAt(
  state: CraftCanvasState,
  px: number,
  py: number,
  width: number,
  height: number
): { glueRibbon: GlueRibbon | null; hasTape: boolean } {
  const glueRibbon =
    state.glueRibbons.find((ribbon) =>
      ribbon.points.some((pt, idx) => {
        const clampedY = Math.max(pt.y, Math.min(pt.y + pt.dripLen, py));
        if (Math.hypot(pt.x - px, clampedY - py) <= Math.max(18, pt.thickness + 10)) {
          return true;
        }
        if (idx === 0) return false;
        const prev = ribbon.points[idx - 1];
        return pointToSegmentDist(px, py, prev.x, prev.y, pt.x, pt.y) <= 18;
      })
    ) ?? null;

  const hasTape = state.tapeStrips.some(
    (strip) =>
      pointToSegmentDist(
        px,
        py,
        strip.x1 * width,
        strip.y1 * height,
        strip.x2 * width,
        strip.y2 * height
      ) <= 16
  );

  return { glueRibbon, hasTape };
}

function createGluePoint(
  gx: number,
  gy: number,
  thickness: number,
  allowDrip: boolean,
  ledges: UiLedge[]
): GluePoint {
  const ledge = ledges.find(
    (l) => gx >= l.left - 4 && gx <= l.right + 4 && gy >= l.top - 10 && gy <= l.bottom + 12
  );
  const canDrip = allowDrip && (thickness > 6.2 || Boolean(ledge));
  return {
    x: gx,
    y: gy,
    thickness,
    dripLen: 0,
    maxDrip: canDrip ? (ledge ? 26 + Math.random() * 26 : 12 + Math.random() * 24) : 0,
    pinchedCount: 0,
    hangingFromBottom: ledge ? ledge.bottom : null,
  };
}

function startGlueLine(
  state: CraftCanvasState,
  gx: number,
  gy: number,
  now: number,
  ledges: UiLedge[]
) {
  state.isGluing = true;
  state.lastGlueSampleAt = now;
  state.glueRibbons = [
    ...state.glueRibbons.slice(-28),
    {
      points: [createGluePoint(gx, gy, 6.4, false, ledges)],
      bornAt: now,
    },
  ];
}

function extendGlueLine(
  state: CraftCanvasState,
  gx: number,
  gy: number,
  now: number,
  ledges: UiLedge[]
) {
  const current = state.glueRibbons[state.glueRibbons.length - 1];
  if (!current) return;
  const last = current.points[current.points.length - 1];
  const dist = last ? Math.hypot(gx - last.x, gy - last.y) : 999;
  if (dist < 4) return;

  const dt = Math.max(8, now - state.lastGlueSampleAt);
  const speed = dist / dt; // px per ms
  state.lastGlueSampleAt = now;

  // Fast movement -> thin crisp bead line (3.4px, never drips); slow squeeze -> thick line that drips!
  const slowRatio = Math.max(0, Math.min(1, 1 - speed / 0.95));
  const thickness = 3.4 + slowRatio * 7.6;

  // Space drip emitters along slow/thick sections so drips look natural
  const hasRecentDrip = current.points
    .slice(-5)
    .some((pt) => pt.maxDrip > 0 && Math.hypot(pt.x - gx, pt.y - gy) < 20);
  current.points.push(createGluePoint(gx, gy, thickness, !hasRecentDrip, ledges));
  current.bornAt = now;
}

function spawnCraftSupply(
  state: CraftCanvasState,
  nx: number,
  ny: number,
  width: number,
  height: number,
  now: number,
  kind: CraftSupplyKind
) {
  const px = nx * width;
  const py = ny * height;
  const { glueRibbon, hasTape } = findAdhesiveAt(state, px, py, width, height);
  if (glueRibbon) {
    glueRibbon.bornAt = now;
  }
  const glued = Boolean(glueRibbon || hasTape);

  state.craftSupplies = [
    ...state.craftSupplies.slice(-49),
    {
      px,
      py,
      kind,
      colorIdx: state.craftSupplies.length % CRAFT_PALETTE.length,
      baseScale: 0.65 + Math.random() * 0.83,
      tilt: (Math.random() - 0.5) * 0.45,
      vx: glued ? 0 : (Math.random() - 0.5) * 1.4,
      vy: glued ? 0 : -0.8,
      spin: glued ? 0 : (Math.random() - 0.5) * 0.14,
      glued,
      bornAt: now,
    },
  ];
}

export function handleCraftPointerMove(
  state: CraftCanvasState,
  nx: number,
  ny: number,
  width: number,
  height: number,
  now: number,
  prefersReducedMotion: boolean,
  mode: CraftSceneMode,
  allowInteractiveDrag = true,
  matTool: CuttingMatTool = "screwdriver",
  snapToGrid = false,
  ledges: UiLedge[] = []
) {
  const matCoord =
    mode === "cuttingmat" &&
    (matTool === "screwdriver" ||
      matTool === "tape" ||
      matTool === "knife" ||
      matTool === "note" ||
      matTool === "craft")
      ? maybeSnapMat(nx, ny, width, height, snapToGrid)
      : { nx, ny };

  state.targetPointer = { x: matCoord.nx, y: matCoord.ny, active: true };

  if (!state.isDragging || prefersReducedMotion || !allowInteractiveDrag) return;

  if (mode === "cuttingmat") {
    if (matTool === "screwdriver" && now - state.lastStampAt > 120) {
      state.lastStampAt = now;
      const nearby = state.matScrews.find(
        (s) => Math.hypot((s.x - matCoord.nx) * width, (s.y - matCoord.ny) * height) < 18
      );
      if (nearby) {
        nearby.bornAt = now;
        nearby.angle += Math.PI * 0.4;
      } else {
        state.matScrews = [
          ...state.matScrews.slice(-58),
          { x: matCoord.nx, y: matCoord.ny, bornAt: now, angle: matCoord.nx * 6 },
        ];
      }
    } else if (matTool === "chalk") {
      const current = state.chalkStrokes[state.chalkStrokes.length - 1];
      if (current) {
        const last = current.points[current.points.length - 1];
        if (!last || Math.hypot((nx - last.x) * width, (ny - last.y) * height) > 3) {
          current.points.push({ x: nx, y: ny });
          current.bornAt = now;
        }
      }
    } else if (matTool === "knife") {
      const current = state.knifeCuts[state.knifeCuts.length - 1];
      if (current) {
        const last = current.points[current.points.length - 1];
        if (
          !last ||
          Math.hypot((matCoord.nx - last.x) * width, (matCoord.ny - last.y) * height) > 4
        ) {
          current.points.push({ x: matCoord.nx, y: matCoord.ny });
          current.bornAt = now;
        }
      }
    } else if (matTool === "tape" && state.pendingTape) {
      state.pendingTape.x2 = matCoord.nx;
      state.pendingTape.y2 = matCoord.ny;
    } else if (matTool === "glue") {
      extendGlueLine(state, nx * width, ny * height, now, ledges);
    } else if (matTool === "eraser") {
      eraseNearPoint(state, nx, ny, width, height);
    }
    return;
  }

  if (mode === "pegs") {
    addPeg(state, nx, ny, width, height, now, false);
  } else if (mode === "circuits" && now - state.lastStampAt > 90) {
    state.lastStampAt = now;
    addCircuitNode(state, nx, ny, width, height, now);
  } else if (mode === "metro" && now - state.lastStampAt > 110) {
    state.lastStampAt = now;
    addMetroStation(state, nx, ny, width, height, now, false);
  }
}

export function handleCraftPointerDown(
  state: CraftCanvasState,
  nx: number,
  ny: number,
  width: number,
  height: number,
  now: number,
  mode: CraftSceneMode,
  matTool: CuttingMatTool = "screwdriver",
  chalkColor: ChalkColorKey = "white",
  snapToGrid = false,
  supplyKind: CraftSupplyKind = "button",
  ledges: UiLedge[] = []
) {
  state.isDragging = true;
  state.lastStampAt = now;

  if (mode === "cuttingmat") {
    const matCoord =
      matTool === "screwdriver" ||
      matTool === "tape" ||
      matTool === "knife" ||
      matTool === "note" ||
      matTool === "craft"
        ? maybeSnapMat(nx, ny, width, height, snapToGrid)
        : { nx, ny };

    if (matTool === "screwdriver") {
      const nearby = state.matScrews.find(
        (s) => Math.hypot((s.x - matCoord.nx) * width, (s.y - matCoord.ny) * height) < 18
      );
      if (nearby) {
        nearby.bornAt = now;
        nearby.angle += Math.PI * 0.5;
      } else {
        state.matScrews = [
          ...state.matScrews.slice(-58),
          { x: matCoord.nx, y: matCoord.ny, bornAt: now, angle: Math.random() * Math.PI },
        ];
      }
    } else if (matTool === "chalk") {
      state.chalkStrokes = [
        ...state.chalkStrokes.slice(-48),
        { points: [{ x: nx, y: ny }], color: chalkColor, bornAt: now },
      ];
    } else if (matTool === "knife") {
      state.knifeCuts = [
        ...state.knifeCuts.slice(-36),
        { points: [{ x: matCoord.nx, y: matCoord.ny }], bornAt: now },
      ];
    } else if (matTool === "tape") {
      state.pendingTape = { x1: matCoord.nx, y1: matCoord.ny, x2: matCoord.nx, y2: matCoord.ny };
    } else if (matTool === "note") {
      const idx = state.stickyNotes.length;
      state.stickyNotes = [
        ...state.stickyNotes.slice(-23),
        {
          x: matCoord.nx,
          y: matCoord.ny,
          colorIdx: idx % STICKY_COLORS.length,
          tilt: (Math.random() - 0.5) * 0.16,
          bornAt: now,
        },
      ];
    } else if (matTool === "glue") {
      startGlueLine(state, nx * width, ny * height, now, ledges);
    } else if (matTool === "craft") {
      spawnCraftSupply(state, matCoord.nx, matCoord.ny, width, height, now, supplyKind);
    } else if (matTool === "eraser") {
      eraseNearPoint(state, nx, ny, width, height);
    }
  } else if (mode === "pegs") {
    addPeg(state, nx, ny, width, height, now, true);
  } else if (mode === "circuits") {
    addCircuitNode(state, nx, ny, width, height, now);
  } else if (mode === "metro") {
    addMetroStation(state, nx, ny, width, height, now, true);
  } else if (mode === "blueprint") {
    addDraftPin(state, nx, ny, now);
  } else if (mode === "pixels") {
    splashPixels(state, nx, ny, width, height);
  }
}

export function handleCraftPointerUp(
  state: CraftCanvasState,
  width: number,
  height: number,
  now: number
) {
  state.isDragging = false;
  state.isGluing = false;
  if (!state.pendingTape) return;

  const { x1, y1, x2, y2 } = state.pendingTape;
  const distPx = Math.hypot((x2 - x1) * width, (y2 - y1) * height);
  let finalX2 = x2;
  let finalY2 = y2;
  if (distPx < 18) {
    const halfSpanX = 36 / Math.max(width, 1);
    const tiltY = ((Math.random() - 0.5) * 14) / Math.max(height, 1);
    finalX2 = Math.min(0.98, x1 + halfSpanX);
    finalY2 = y1 + tiltY;
  }
  state.tapeStrips = [
    ...state.tapeStrips.slice(-38),
    {
      x1: distPx < 18 ? Math.max(0.02, x1 - 36 / Math.max(width, 1)) : x1,
      y1,
      x2: finalX2,
      y2: finalY2,
      bornAt: now,
    },
  ];
  state.pendingTape = null;
}

function drawStickyNote(
  ctx: CanvasRenderingContext2D,
  note: StickyNote,
  width: number,
  height: number,
  now: number
) {
  const age = (now - note.bornAt) / 1000;
  const alpha = age > 115 ? Math.max(0, (120 - age) / 5) : 0.96;
  const pop = Math.min(1, age / 0.16);
  const scale = pop < 1 ? 0.65 + Math.sin(pop * Math.PI * 0.65) * 0.45 : 1;
  const nx = note.x * width;
  const ny = note.y * height;
  const w = 66;
  const h = 58;
  const fold = 11;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(nx, ny);
  ctx.rotate(note.tilt);
  ctx.scale(scale, scale);

  // Subtle paper shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
  ctx.fillRect(-w / 2 + 2, -h / 2 + 3, w, h);

  // Sticky body with bottom-right folded corner
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h / 2);
  ctx.lineTo(w / 2, -h / 2);
  ctx.lineTo(w / 2, h / 2 - fold);
  ctx.lineTo(w / 2 - fold, h / 2);
  ctx.lineTo(-w / 2, h / 2);
  ctx.closePath();
  ctx.fillStyle = STICKY_COLORS[note.colorIdx];
  ctx.fill();
  ctx.strokeStyle = "rgba(35, 34, 34, 0.45)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Folded corner flap
  ctx.beginPath();
  ctx.moveTo(w / 2 - fold, h / 2);
  ctx.lineTo(w / 2 - fold, h / 2 - fold);
  ctx.lineTo(w / 2, h / 2 - fold);
  ctx.closePath();
  ctx.fillStyle = "rgba(0, 0, 0, 0.12)";
  ctx.fill();

  // Minimal handwritten ink marks on note
  ctx.strokeStyle = "rgba(35, 34, 34, 0.55)";
  ctx.lineWidth = 1.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-20, -11);
  ctx.lineTo(14, -11);
  ctx.moveTo(-20, -1);
  ctx.lineTo(18, -1);
  ctx.moveTo(-20, 9);
  ctx.lineTo(4, 9);
  ctx.stroke();
  ctx.restore();
}

function drawTapeStrip(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  alpha: number
) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 4) return;
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const halfH = 10;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x1, y1);
  ctx.rotate(angle);

  ctx.beginPath();
  ctx.moveTo(0, -halfH);
  ctx.lineTo(len, -halfH);
  ctx.lineTo(len - 2.5, -halfH * 0.35);
  ctx.lineTo(len + 1.5, halfH * 0.35);
  ctx.lineTo(len - 1.5, halfH);
  ctx.lineTo(0, halfH);
  ctx.lineTo(2, halfH * 0.35);
  ctx.lineTo(-1.5, -halfH * 0.35);
  ctx.closePath();

  ctx.fillStyle = "rgba(254, 243, 199, 0.72)";
  ctx.fill();
  ctx.strokeStyle = "rgba(217, 119, 6, 0.35)";
  ctx.lineWidth = 1;
  ctx.stroke();

  // Subtle paper fiber sheen
  ctx.strokeStyle = "rgba(255, 255, 255, 0.3)";
  ctx.beginPath();
  ctx.moveTo(4, -halfH + 2.5);
  ctx.lineTo(len - 4, -halfH + 2.5);
  ctx.stroke();
  ctx.restore();
}

function renderCuttingMatScene(
  ctx: CanvasRenderingContext2D,
  state: CraftCanvasState,
  width: number,
  height: number,
  now: number
) {
  const matGrad = ctx.createRadialGradient(
    width * 0.5,
    height * 0.4,
    60,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.85
  );
  matGrad.addColorStop(0, "#0e5c43");
  matGrad.addColorStop(1, "#063325");
  ctx.fillStyle = matGrad;
  ctx.fillRect(0, 0, width, height);

  const minor = 24;
  const major = 96;

  ctx.strokeStyle = "rgba(220, 252, 231, 0.1)";
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += minor) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += minor) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  ctx.strokeStyle = "rgba(220, 252, 231, 0.24)";
  ctx.lineWidth = 1.25;
  for (let x = 0; x < width; x += major) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += major) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  ctx.save();
  ctx.strokeStyle = "rgba(255, 213, 29, 0.12)";
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(0, height);
  ctx.lineTo(height, 0);
  ctx.moveTo(width - height, 0);
  ctx.lineTo(width, height);
  ctx.stroke();
  ctx.restore();

  // Crisp inset mat border + bright legible numbered metric graduations
  ctx.strokeStyle = "rgba(220, 252, 231, 0.32)";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(10, 10, Math.max(1, width - 20), Math.max(1, height - 20));

  ctx.fillStyle = "rgba(236, 253, 245, 0.82)";
  ctx.strokeStyle = "rgba(236, 253, 245, 0.68)";
  ctx.font = "600 11px 'JetBrains Mono', monospace";
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  for (let x = 0; x < width; x += minor) {
    const isMajor = x % major === 0;
    ctx.beginPath();
    ctx.moveTo(x, height - 10);
    ctx.lineTo(x, height - (isMajor ? 21 : 15));
    ctx.stroke();
    if (isMajor && x > 24 && x < width - 48) {
      ctx.fillText(String(x / minor), x + 4, height - 18);
    }
  }

  ctx.textAlign = "right";
  for (let y = 0; y < height; y += minor) {
    const isMajor = y % major === 0;
    ctx.beginPath();
    ctx.moveTo(width - 10, y);
    ctx.lineTo(width - (isMajor ? 21 : 15), y);
    ctx.stroke();
    if (isMajor && y > 24 && y < height - 40) {
      ctx.fillText(String(y / minor), width - 24, y + 4);
    }
  }
  ctx.textAlign = "left";

  const mx = state.smoothPointer.x * width;
  const my = state.smoothPointer.y * height;
  if (state.smoothPointer.energy > 0.25) {
    ctx.save();
    ctx.strokeStyle = `rgba(255, 213, 29, ${0.22 * state.smoothPointer.energy})`;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(mx, 0);
    ctx.lineTo(mx, height);
    ctx.moveTo(0, my);
    ctx.lineTo(width, my);
    ctx.stroke();
    ctx.restore();
  }

  // Self-healing knife score grooves (35s slow heal)
  state.knifeCuts = state.knifeCuts.filter((cut) => now - cut.bornAt < 35000);
  for (let ci = 0; ci < state.knifeCuts.length; ci++) {
    const cut = state.knifeCuts[ci];
    if (cut.points.length < 2) continue;
    const age = (now - cut.bornAt) / 1000;
    const alpha = age > 30 ? Math.max(0, (35 - age) / 5) : 0.9;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.strokeStyle = "#032218";
    ctx.lineWidth = 2;
    ctx.beginPath();
    cut.points.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x * width, pt.y * height);
      else ctx.lineTo(pt.x * width, pt.y * height);
    });
    ctx.stroke();

    ctx.strokeStyle = "rgba(167, 243, 208, 0.28)";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    cut.points.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x * width + 1, pt.y * height + 1);
      else ctx.lineTo(pt.x * width + 1, pt.y * height + 1);
    });
    ctx.stroke();

    // Live cut length tag while actively scoring the current cut
    if (state.isDragging && ci === state.knifeCuts.length - 1) {
      let totalPx = 0;
      for (let i = 1; i < cut.points.length; i++) {
        totalPx += Math.hypot(
          (cut.points[i].x - cut.points[i - 1].x) * width,
          (cut.points[i].y - cut.points[i - 1].y) * height
        );
      }
      const last = cut.points[cut.points.length - 1];
      ctx.fillStyle = "rgba(255, 213, 29, 0.92)";
      ctx.font = "600 10px 'JetBrains Mono', monospace";
      ctx.fillText(`${Math.round(totalPx * 0.42)}mm`, last.x * width + 12, last.y * height - 10);
    }
    ctx.restore();
  }

  // Dusty multi-color chalk strokes (2 min)
  state.chalkStrokes = state.chalkStrokes.filter((c) => now - c.bornAt < 120000);
  for (const stroke of state.chalkStrokes) {
    if (stroke.points.length === 0) continue;
    const age = (now - stroke.bornAt) / 1000;
    const alpha = age > 114 ? Math.max(0, (120 - age) / 6) : 0.82;
    const [coreRgb, haloRgb] = CHALK_RGB[stroke.color] ?? CHALK_RGB.white;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = `rgba(${coreRgb}, ${alpha * 0.82})`;
    ctx.lineWidth = 5;
    ctx.setLineDash([4, 2.2, 8, 1.5]);
    ctx.beginPath();
    stroke.points.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x * width, pt.y * height);
      else ctx.lineTo(pt.x * width, pt.y * height);
    });
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(${haloRgb}, ${alpha * 0.34})`;
    ctx.lineWidth = 9;
    ctx.beginPath();
    stroke.points.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x * width, pt.y * height);
      else ctx.lineTo(pt.x * width, pt.y * height);
    });
    ctx.stroke();
    ctx.restore();
  }

  // Sticky notes placed on workbench (2 min)
  state.stickyNotes = state.stickyNotes.filter((n) => now - n.bornAt < 120000);
  for (const note of state.stickyNotes) {
    drawStickyNote(ctx, note, width, height, now);
  }

  // Masking tape strips (2 min committed + live preview with dimension readout)
  state.tapeStrips = state.tapeStrips.filter((strip) => now - strip.bornAt < 120000);
  for (const strip of state.tapeStrips) {
    const age = (now - strip.bornAt) / 1000;
    const alpha = age > 114 ? Math.max(0, (120 - age) / 6) : 1;
    drawTapeStrip(
      ctx,
      strip.x1 * width,
      strip.y1 * height,
      strip.x2 * width,
      strip.y2 * height,
      alpha
    );
  }
  if (state.pendingTape) {
    const x1 = state.pendingTape.x1 * width;
    const y1 = state.pendingTape.y1 * height;
    const x2 = state.pendingTape.x2 * width;
    const y2 = state.pendingTape.y2 * height;
    drawTapeStrip(ctx, x1, y1, x2, y2, 0.7);
    const lenMm = Math.round(Math.hypot(x2 - x1, y2 - y1) * 0.42);
    const deg = Math.round((Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI);
    ctx.fillStyle = "rgba(255, 213, 29, 0.92)";
    ctx.font = "600 10px 'JetBrains Mono', monospace";
    ctx.fillText(`${lenMm}mm · ${deg}°`, x2 + 12, y2 - 10);
  }

  state.matScrews = state.matScrews.filter((s) => now - s.bornAt < 120000);
  for (const screw of state.matScrews) {
    const ageSec = (now - screw.bornAt) / 1000;
    const alpha = ageSec > 115 ? Math.max(0, (120 - ageSec) / 5) : 1;
    const cinchScale = ageSec < 0.25 ? 1.18 - (ageSec / 0.25) * 0.18 : 1;
    const spin = screw.angle + Math.min(ageSec * 7, Math.PI * 2);
    const sx = screw.x * width;
    const sy = screw.y * height;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(sx, sy);
    ctx.scale(cinchScale, cinchScale);
    ctx.rotate(spin);

    // Flat washer collar beneath screw head (scaled to match the screwdriver)
    ctx.fillStyle = "rgba(156, 163, 175, 0.55)";
    ctx.strokeStyle = "#1f2937";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Brushed steel pan-head cap
    ctx.fillStyle = "#e5e7eb";
    ctx.strokeStyle = "#232222";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 11.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Metallic rim highlight
    ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 8.8, -Math.PI * 0.85, -Math.PI * 0.15);
    ctx.stroke();

    // Proportional Phillips cross drive
    ctx.strokeStyle = "#374151";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-5.5, 0);
    ctx.lineTo(5.5, 0);
    ctx.moveTo(0, -5.5);
    ctx.lineTo(0, 5.5);
    ctx.stroke();
    ctx.restore();
  }
}

function renderHalftone2dScene(
  ctx: CanvasRenderingContext2D,
  state: CraftCanvasState,
  width: number,
  height: number,
  now: number,
  prefersReducedMotion: boolean
) {
  const mx = state.smoothPointer.x * width;
  const my = state.smoothPointer.y * height;
  const step = 24;
  const t = prefersReducedMotion ? 0 : now * 0.0012;

  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      const dist = Math.hypot(x - mx, y - my);
      const hover = Math.exp(-dist / 135) * state.smoothPointer.energy;
      const ambient = 0.5 + 0.5 * Math.sin(x * 0.015 + y * 0.012 - t);
      const r = 1.4 + ambient * 0.7 + hover * 4.4;
      ctx.fillStyle =
        hover > 0.14
          ? `rgba(255, 213, 29, ${0.24 + hover * 0.68})`
          : `rgba(236, 232, 224, ${0.11 + ambient * 0.07})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function renderPegboardScene(
  ctx: CanvasRenderingContext2D,
  state: CraftCanvasState,
  width: number,
  height: number,
  now: number
) {
  const mx = state.smoothPointer.x * width;
  const my = state.smoothPointer.y * height;
  const cols = Math.ceil(width / PEG_STEP);
  const rows = Math.ceil(height / PEG_STEP);
  const hoverCol = Math.floor(mx / PEG_STEP);
  const hoverRow = Math.floor(my / PEG_STEP);

  for (let r = 0; r < rows; r++) {
    const cy = r * PEG_STEP + PEG_STEP / 2;
    for (let c = 0; c < cols; c++) {
      const cx = c * PEG_STEP + PEG_STEP / 2;
      const dist = Math.hypot(cx - mx, cy - my);
      const focus = Math.exp(-dist / 120) * state.smoothPointer.energy;
      const isHovered = c === hoverCol && r === hoverRow && state.targetPointer.active;

      ctx.fillStyle = `rgba(0, 0, 0, ${0.26 + focus * 0.14})`;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.4 + focus * 1.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isHovered
        ? "rgba(255, 213, 29, 0.72)"
        : `rgba(236, 232, 224, ${0.09 + focus * 0.22})`;
      ctx.lineWidth = isHovered ? 1.5 : 1;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.6 + focus * 1.1, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  for (const [key, peg] of state.pegs.entries()) {
    const ageSec = (now - peg.bornAt) / 1000;
    if (ageSec > 60) {
      state.pegs.delete(key);
      continue;
    }
    const alpha = ageSec > 55 ? Math.max(0, (60 - ageSec) / 5) : 1;
    const pop = Math.min(1, ageSec / 0.18);
    const scale = pop < 1 ? 0.5 + Math.sin(pop * Math.PI * 0.65) * 0.65 : 1;
    const cx = peg.c * PEG_STEP + PEG_STEP / 2;
    const cy = peg.r * PEG_STEP + PEG_STEP / 2;
    const dist = Math.hypot(cx - mx, cy - my);
    const swell = 1 + Math.exp(-dist / 90) * 0.18 * state.smoothPointer.energy;

    ctx.save();
    ctx.globalAlpha = alpha * 0.92;
    ctx.translate(cx, cy);
    ctx.scale(scale * swell, scale * swell);

    ctx.fillStyle = CRAFT_PALETTE[peg.colorIdx];
    ctx.beginPath();
    ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(0, 0, 0, 0.38)";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
    ctx.beginPath();
    ctx.arc(-2.5, -2.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function renderBlueprintScene(
  ctx: CanvasRenderingContext2D,
  state: CraftCanvasState,
  width: number,
  height: number,
  now: number
) {
  const mx = state.smoothPointer.x * width;
  const my = state.smoothPointer.y * height;
  const lensRadius = 104 + state.smoothPointer.energy * 32;
  const step = 36;

  // Quiet outer architectural vellum grid
  ctx.strokeStyle = "rgba(186, 230, 253, 0.065)";
  ctx.lineWidth = 1;
  for (let x = 0; x < width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Optical drafting loupe revealing hidden architectural construction lines
  ctx.save();
  ctx.beginPath();
  ctx.arc(mx, my, lensRadius, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = "rgba(14, 116, 144, 0.14)";
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = "rgba(186, 230, 253, 0.22)";
  ctx.lineWidth = 0.9;
  for (let x = 0; x < width; x += 12) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += 12) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Subtle architectural drafting arcs & centerlines locked to paper coordinates
  const cellSpan = step * 5;
  ctx.strokeStyle = "rgba(240, 249, 255, 0.3)";
  ctx.font = "500 10px 'JetBrains Mono', monospace";
  ctx.fillStyle = "rgba(240, 249, 255, 0.45)";
  for (let gy = cellSpan / 2; gy < height; gy += cellSpan) {
    for (let gx = cellSpan / 2; gx < width; gx += cellSpan) {
      ctx.beginPath();
      ctx.arc(gx, gy, 32, 0, Math.PI * 1.5);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(gx - 42, gy);
      ctx.lineTo(gx + 42, gy);
      ctx.moveTo(gx, gy - 42);
      ctx.lineTo(gx, gy + 42);
      ctx.stroke();

      ctx.fillText("R32", gx + 10, gy - 10);
    }
  }
  ctx.restore();

  // Subtle physical loupe glass rim with 4 delicate compass notches
  ctx.strokeStyle = "rgba(240, 249, 255, 0.55)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(mx, my, lensRadius, 0, Math.PI * 2);
  ctx.stroke();

  for (const ang of [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2]) {
    const ix = mx + Math.cos(ang) * (lensRadius - 6);
    const iy = my + Math.sin(ang) * (lensRadius - 6);
    const ox = mx + Math.cos(ang) * (lensRadius + 3);
    const oy = my + Math.sin(ang) * (lensRadius + 3);
    ctx.beginPath();
    ctx.moveTo(ix, iy);
    ctx.lineTo(ox, oy);
    ctx.stroke();
  }

  // Click-to-place architectural dimension pins & distance span labels (45s)
  state.draftPins = state.draftPins.filter((p) => now - p.bornAt < 45000);
  ctx.font = "500 10px 'JetBrains Mono', monospace";
  for (let i = 0; i < state.draftPins.length; i++) {
    const p = state.draftPins[i];
    const age = (now - p.bornAt) / 1000;
    const alpha = age > 41 ? Math.max(0, (45 - age) / 4) : 0.9;
    const px = p.x * width;
    const py = p.y * height;

    if (i > 0) {
      const prev = state.draftPins[i - 1];
      const ax = prev.x * width;
      const ay = prev.y * height;
      const distMm = Math.round(Math.hypot(px - ax, py - ay) * 0.4);
      ctx.save();
      ctx.globalAlpha = alpha * 0.7;
      ctx.strokeStyle = "rgba(240, 249, 255, 0.85)";
      ctx.setLineDash([3, 3]);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "rgba(240, 249, 255, 0.85)";
      ctx.fillText(`${distMm}mm`, (ax + px) * 0.5 + 6, (ay + py) * 0.5 - 6);
      ctx.restore();
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#f0f9ff";
    ctx.strokeStyle = "#0c1e3a";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(px, py, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function getOctilinearMidpoint(ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax;
  const dy = by - ay;
  const diag = Math.min(Math.abs(dx), Math.abs(dy));
  return {
    mx: ax + Math.sign(dx) * diag,
    my: ay + Math.sign(dy) * diag,
  };
}

function renderMetroScene(
  ctx: CanvasRenderingContext2D,
  state: CraftCanvasState,
  width: number,
  height: number,
  now: number,
  prefersReducedMotion: boolean
) {
  const mx = state.smoothPointer.x * width;
  const my = state.smoothPointer.y * height;
  const time = prefersReducedMotion ? 0 : now * 0.001;

  // Quiet transit schematic map grid
  ctx.strokeStyle = "rgba(203, 213, 225, 0.06)";
  ctx.lineWidth = 1;
  for (let x = METRO_STEP / 2; x < width; x += METRO_STEP) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = METRO_STEP / 2; y < height; y += METRO_STEP) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Prune expired metro stations & empty lines (75s)
  for (const line of state.metroLines) {
    line.stations = line.stations.filter((st) => now - st.bornAt < 75000);
  }
  state.metroLines = state.metroLines.filter((line) => line.stations.length > 0);
  if (state.activeMetroLineIdx >= state.metroLines.length) {
    state.activeMetroLineIdx = Math.max(0, state.metroLines.length - 1);
  }

  // Snapped hover cursor station preview + octilinear dashed track preview
  const snapC = Math.floor(mx / METRO_STEP);
  const snapR = Math.floor(my / METRO_STEP);
  const sx = snapC * METRO_STEP + METRO_STEP / 2;
  const sy = snapR * METRO_STEP + METRO_STEP / 2;

  if (state.smoothPointer.energy > 0.2) {
    const activeLine = state.metroLines[state.activeMetroLineIdx];
    const previewColor = activeLine ? CRAFT_PALETTE[activeLine.colorIdx] : CRAFT_PALETTE[0];
    if (activeLine && activeLine.stations.length > 0) {
      const last = activeLine.stations[activeLine.stations.length - 1];
      const lx = last.c * METRO_STEP + METRO_STEP / 2;
      const ly = last.r * METRO_STEP + METRO_STEP / 2;
      const mid = getOctilinearMidpoint(lx, ly, sx, sy);
      ctx.save();
      ctx.strokeStyle = previewColor;
      ctx.globalAlpha = 0.35;
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(mid.mx, mid.my);
      ctx.lineTo(sx, sy);
      ctx.stroke();
      ctx.restore();
    }

    ctx.strokeStyle = previewColor;
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(sx, sy, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Draw transit lines & gliding mini metro trains
  const stationCounts = new Map<string, number>();
  for (const line of state.metroLines) {
    const color = CRAFT_PALETTE[line.colorIdx];
    for (const st of line.stations) {
      const key = `${st.c},${st.r}`;
      stationCounts.set(key, (stationCounts.get(key) ?? 0) + 1);
    }

    if (line.stations.length < 2) continue;
    const newest = line.stations[line.stations.length - 1];
    const age = (now - newest.bornAt) / 1000;
    const lineAlpha = age > 70 ? Math.max(0, (75 - age) / 5) : 0.88;

    ctx.save();
    ctx.globalAlpha = lineAlpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = 4.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const segPoints: { x: number; y: number }[] = [];
    ctx.beginPath();
    for (let i = 0; i < line.stations.length; i++) {
      const stX = line.stations[i].c * METRO_STEP + METRO_STEP / 2;
      const stY = line.stations[i].r * METRO_STEP + METRO_STEP / 2;
      if (i === 0) {
        ctx.moveTo(stX, stY);
        segPoints.push({ x: stX, y: stY });
      } else {
        const prev = segPoints[segPoints.length - 1];
        const mid = getOctilinearMidpoint(prev.x, prev.y, stX, stY);
        ctx.lineTo(mid.mx, mid.my);
        ctx.lineTo(stX, stY);
        segPoints.push({ x: mid.mx, y: mid.my }, { x: stX, y: stY });
      }
    }
    ctx.stroke();

    // Cute mini train gliding back and forth along stations
    if (!prefersReducedMotion && segPoints.length >= 2) {
      const segTotal = segPoints.length - 1;
      const rawPhase = (time * 0.45 + line.colorIdx * 0.31) % 2;
      const pingPong = rawPhase <= 1 ? rawPhase : 2 - rawPhase;
      const scaled = pingPong * segTotal;
      const segIdx = Math.min(segTotal - 1, Math.floor(scaled));
      const frac = scaled - segIdx;
      const p0 = segPoints[segIdx];
      const p1 = segPoints[segIdx + 1];
      const tx = p0.x + (p1.x - p0.x) * frac;
      const ty = p0.y + (p1.y - p0.y) * frac;
      const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x);

      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(angle);
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-7, -3.6, 14, 7.2, 2.8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.fillRect(-3.5, -1.6, 7, 3.2);
      ctx.restore();
    }
    ctx.restore();
  }

  // Draw crisp Mini-Metro style white circular stations (interchanges slightly larger)
  for (const line of state.metroLines) {
    for (const st of line.stations) {
      const age = (now - st.bornAt) / 1000;
      const alpha = age > 70 ? Math.max(0, (75 - age) / 5) : 1;
      const isInterchange = (stationCounts.get(`${st.c},${st.r}`) ?? 1) > 1;
      const stX = st.c * METRO_STEP + METRO_STEP / 2;
      const stY = st.r * METRO_STEP + METRO_STEP / 2;
      const r = isInterchange ? 7.8 : 5.8;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = "#f8fafc";
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(stX, stY, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}

function renderCircuitsScene(
  ctx: CanvasRenderingContext2D,
  state: CraftCanvasState,
  width: number,
  height: number,
  now: number,
  prefersReducedMotion: boolean
) {
  const mx = state.smoothPointer.x * width;
  const my = state.smoothPointer.y * height;
  const cols = Math.ceil(width / PCB_STEP);
  const rows = Math.ceil(height / PCB_STEP);
  const time = prefersReducedMotion ? 0 : now * 0.001;

  ctx.strokeStyle = "rgba(236, 232, 224, 0.055)";
  ctx.lineWidth = 1;
  for (let c = 0; c < cols; c++) {
    const x = c * PCB_STEP + PCB_STEP / 2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let r = 0; r < rows; r++) {
    const y = r * PCB_STEP + PCB_STEP / 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  for (let r = 0; r < rows; r += 2) {
    const py = r * PCB_STEP + PCB_STEP / 2;
    for (let c = 0; c < cols; c += 2) {
      const px = c * PCB_STEP + PCB_STEP / 2;
      const dist = Math.hypot(px - mx, py - my);
      const focus = Math.exp(-dist / 130) * state.smoothPointer.energy;
      if (focus > 0.06 || (c + r) % 6 === 0) {
        ctx.strokeStyle =
          focus > 0.18 ? `rgba(255, 213, 29, ${0.2 + focus * 0.65})` : "rgba(255, 213, 29, 0.12)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(px, py, 3.2 + focus * 2.4, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  if (state.smoothPointer.energy > 0.25) {
    const snapX = Math.floor(mx / PCB_STEP) * PCB_STEP + PCB_STEP / 2;
    const snapY = Math.floor(my / PCB_STEP) * PCB_STEP + PCB_STEP / 2;
    ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(snapX, snapY, 6.5, 0, Math.PI * 2);
    ctx.stroke();
  }

  state.circuitNodes = state.circuitNodes.filter((n) => now - n.bornAt < 55000);
  for (let i = 0; i < state.circuitNodes.length; i++) {
    const a = state.circuitNodes[i];
    const ax = a.c * PCB_STEP + PCB_STEP / 2;
    const ay = a.r * PCB_STEP + PCB_STEP / 2;

    if (i + 1 < state.circuitNodes.length) {
      const b = state.circuitNodes[i + 1];
      const bx = b.c * PCB_STEP + PCB_STEP / 2;
      const by = b.r * PCB_STEP + PCB_STEP / 2;
      const ageA = (now - a.bornAt) / 1000;
      const ageB = (now - b.bornAt) / 1000;
      const edgeAlpha =
        Math.min(
          ageA > 50 ? Math.max(0, (55 - ageA) / 5) : 1,
          ageB > 50 ? Math.max(0, (55 - ageB) / 5) : 1
        ) * 0.55;

      const midX = bx;
      const midY = ay;
      ctx.strokeStyle = `rgba(52, 211, 153, ${edgeAlpha})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(midX, midY);
      ctx.lineTo(bx, by);
      ctx.stroke();

      if (!prefersReducedMotion) {
        const t = (time * 0.55 + i * 0.27) % 1;
        const sx = t < 0.5 ? ax + (midX - ax) * (t * 2) : midX + (bx - midX) * ((t - 0.5) * 2);
        const sy = t < 0.5 ? ay + (midY - ay) * (t * 2) : midY + (by - midY) * ((t - 0.5) * 2);
        ctx.fillStyle = CRAFT_PALETTE[a.colorIdx];
        ctx.globalAlpha = edgeAlpha * 1.4;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
  }

  for (const node of state.circuitNodes) {
    const ageSec = (now - node.bornAt) / 1000;
    const alpha = ageSec > 50 ? Math.max(0, (55 - ageSec) / 5) : 0.95;
    const pulse = prefersReducedMotion ? 0 : Math.sin(time * 3 + node.c + node.r) * 1.2;
    const nx = node.c * PCB_STEP + PCB_STEP / 2;
    const ny = node.r * PCB_STEP + PCB_STEP / 2;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = CRAFT_PALETTE[node.colorIdx];
    ctx.strokeStyle = "#232222";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(nx, ny, 5.2 + pulse * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
    ctx.beginPath();
    ctx.arc(nx, ny, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function renderPixelsScene(
  ctx: CanvasRenderingContext2D,
  state: CraftCanvasState,
  width: number,
  height: number,
  now: number,
  prefersReducedMotion: boolean,
  themeWhiteColor: string
) {
  const cols = Math.ceil(width / PIXEL_CELL);
  const rows = Math.ceil(height / PIXEL_CELL);

  if (state.targetPointer.active && !prefersReducedMotion) {
    const hoverCol = Math.floor((state.targetPointer.x * width) / PIXEL_CELL);
    const hoverRow = Math.floor((state.targetPointer.y * height) / PIXEL_CELL);
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const c = hoverCol + dc;
        const r = hoverRow + dr;
        if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
        const key = `${c},${r}`;
        const boost = dr === 0 && dc === 0 ? 1 : 0.48;
        const prev = state.pixelTrail.get(key);
        state.pixelTrail.set(key, {
          energy: Math.max(prev?.energy ?? 0, boost),
          hueIdx: prev?.hueIdx ?? Math.abs(c + r) % CRAFT_PALETTE.length,
        });
      }
    }
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const key = `${c},${r}`;
      const cell = state.pixelTrail.get(key);
      const x = c * PIXEL_CELL + 3;
      const y = r * PIXEL_CELL + 3;
      const size = PIXEL_CELL - 6;

      if (cell && cell.energy > 0.02) {
        ctx.globalAlpha = cell.energy * 0.82;
        ctx.fillStyle = CRAFT_PALETTE[cell.hueIdx];
        ctx.beginPath();
        ctx.roundRect(x, y, size, size, 4);
        ctx.fill();

        cell.energy *= 0.968;
        if (cell.energy <= 0.02) {
          state.pixelTrail.delete(key);
        }
      } else {
        ctx.globalAlpha = 0.08;
        ctx.strokeStyle = themeWhiteColor;
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, size, size);
      }
    }
  }
  ctx.globalAlpha = 1;
}

export function renderGlueOverlayScene(
  ctx: CanvasRenderingContext2D,
  state: CraftCanvasState,
  width: number,
  height: number,
  now: number,
  prefersReducedMotion: boolean
) {
  // Holding still while squeezing glue thickens the active nozzle tip so it starts dripping
  if (state.isGluing && !prefersReducedMotion && state.glueRibbons.length > 0) {
    const activeRibbon = state.glueRibbons[state.glueRibbons.length - 1];
    const tip = activeRibbon.points[activeRibbon.points.length - 1];
    if (tip && now - state.lastGlueSampleAt > 80) {
      tip.thickness = Math.min(12.5, tip.thickness + 0.14);
      if (tip.thickness > 6.4 && tip.maxDrip === 0) {
        tip.maxDrip = tip.hangingFromBottom !== null ? 36 : 22;
      }
      activeRibbon.bornAt = now;
    }
  }

  // Update and draw continuous pearlescent glue ribbons + drips from slow/thick segments
  state.glueRibbons = state.glueRibbons.filter((r) => now - r.bornAt < 120000);
  for (const ribbon of state.glueRibbons) {
    if (ribbon.points.length === 0) continue;
    const age = (now - ribbon.bornAt) / 1000;
    const alpha = age > 114 ? Math.max(0, (120 - age) / 6) : 0.92;

    if (!prefersReducedMotion) {
      for (const pt of ribbon.points) {
        if (pt.hangingFromBottom !== null && pt.y < pt.hangingFromBottom) {
          pt.y = Math.min(pt.hangingFromBottom, pt.y + 0.4);
        } else if (pt.maxDrip > 0 && pt.dripLen < pt.maxDrip) {
          pt.dripLen += pt.hangingFromBottom !== null ? 0.22 : 0.12;
        } else if (
          pt.maxDrip > 0 &&
          pt.pinchedCount < 2 &&
          pt.dripLen >= pt.maxDrip &&
          Math.random() < 0.012
        ) {
          pt.pinchedCount += 1;
          pt.dripLen *= 0.45;
          state.fallingDroplets = [
            ...state.fallingDroplets.slice(-30),
            {
              x: pt.x,
              y: pt.y + pt.dripLen,
              vy: 0.7,
              r: Math.max(2.2, pt.thickness * 0.28),
              bornAt: now,
            },
          ];
        }
      }
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Draw continuous variable-width glue bead
    if (ribbon.points.length === 1) {
      const p = ribbon.points[0];
      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      ctx.strokeStyle = "rgba(15, 23, 42, 0.18)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.thickness * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      for (let i = 1; i < ribbon.points.length; i++) {
        const a = ribbon.points[i - 1];
        const b = ribbon.points[i];
        const w = (a.thickness + b.thickness) * 0.5;

        ctx.strokeStyle = "rgba(15, 23, 42, 0.16)";
        ctx.lineWidth = w + 1.8;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y + 0.6);
        ctx.lineTo(b.x, b.y + 0.6);
        ctx.stroke();

        ctx.strokeStyle = "rgba(255, 255, 255, 0.86)";
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        ctx.strokeStyle = "rgba(255, 255, 255, 0.96)";
        ctx.lineWidth = Math.max(1.2, w * 0.28);
        ctx.beginPath();
        ctx.moveTo(a.x - 0.8, a.y - 0.8);
        ctx.lineTo(b.x - 0.8, b.y - 0.8);
        ctx.stroke();
      }
    }

    // Draw viscous hanging glue drips off slow/thick portions & button ledges
    for (const pt of ribbon.points) {
      if (pt.dripLen <= 2) continue;
      const halfW = pt.thickness * 0.36;
      const tailY = pt.y + pt.dripLen;
      const bulbR = Math.max(2.2, pt.thickness * 0.3);

      ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
      ctx.strokeStyle = "rgba(15, 23, 42, 0.16)";
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(pt.x + halfW, pt.y);
      ctx.bezierCurveTo(
        pt.x + halfW * 0.7,
        pt.y + pt.dripLen * 0.35,
        pt.x + bulbR,
        tailY - bulbR,
        pt.x + bulbR,
        tailY
      );
      ctx.arc(pt.x, tailY, bulbR, 0, Math.PI);
      ctx.bezierCurveTo(
        pt.x - bulbR,
        tailY - bulbR,
        pt.x - halfW * 0.7,
        pt.y + pt.dripLen * 0.35,
        pt.x - halfW,
        pt.y
      );
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Falling glue droplets dripping off heavy drips
  state.fallingDroplets = state.fallingDroplets.filter(
    (d) => now - d.bornAt < 8000 && d.y < height + 20
  );
  for (const droplet of state.fallingDroplets) {
    if (!prefersReducedMotion) {
      droplet.vy = Math.min(7.5, droplet.vy + 0.14);
      droplet.y += droplet.vy;
    }
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.86)";
    ctx.strokeStyle = "rgba(15, 23, 42, 0.2)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(droplet.x, droplet.y, droplet.r * 0.8, droplet.r * 1.35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Craft supplies stuck onto wet glue/tape, or tumbling & falling off without adhesive
  const mx = state.smoothPointer.x * width;
  const my = state.smoothPointer.y * height;
  for (const item of state.craftSupplies) {
    if (!item.glued && !prefersReducedMotion) {
      item.vy = Math.min(11, item.vy + 0.38);
      item.px += item.vx;
      item.py += item.vy;
      item.tilt += item.spin;

      if (item.vy > 0) {
        const { glueRibbon, hasTape } = findAdhesiveAt(state, item.px, item.py, width, height);
        if (glueRibbon || hasTape) {
          item.glued = true;
          item.vx = 0;
          item.vy = 0;
          item.spin = 0;
          item.bornAt = now;
          if (glueRibbon) glueRibbon.bornAt = now;
        }
      }
    }
  }

  state.craftSupplies = state.craftSupplies.filter(
    (item) => item.py < height + 36 && now - item.bornAt < 120000
  );
  for (const item of state.craftSupplies) {
    const age = (now - item.bornAt) / 1000;
    const alpha = age > 115 ? Math.max(0, (120 - age) / 5) : 0.96;
    const pop = Math.min(1, age / 0.16);
    const popScale = pop < 1 ? 0.5 + Math.sin(pop * Math.PI * 0.65) * 0.6 : 1;
    const scale = popScale * item.baseScale;
    const sx = item.px;
    const sy = item.py;
    const color = CRAFT_PALETTE[item.colorIdx];

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(sx, sy);
    ctx.scale(scale, scale);

    if (item.kind === "button") {
      ctx.rotate(item.tilt);
      ctx.fillStyle = color;
      ctx.strokeStyle = "#232222";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = "rgba(0, 0, 0, 0.25)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, 8.8, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#232222";
      for (const [hx, hy] of [
        [-2.8, -2.8],
        [2.8, -2.8],
        [-2.8, 2.8],
        [2.8, 2.8],
      ]) {
        ctx.beginPath();
        ctx.arc(hx, hy, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (item.kind === "eye") {
      // Googly eye with pupil tracking the pointer
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#232222";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const lookAngle = Math.atan2(my - sy, mx - sx);
      const px = Math.cos(lookAngle) * 3.4;
      const py = Math.sin(lookAngle) * 3.4;
      ctx.fillStyle = "#111827";
      ctx.beginPath();
      ctx.arc(px, py, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(px - 1.3, py - 1.3, 1.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (item.kind === "pom") {
      ctx.fillStyle = color;
      ctx.strokeStyle = "rgba(35, 34, 34, 0.35)";
      ctx.lineWidth = 1;
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI * 2) / 10 + item.tilt;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 6.5, Math.sin(a) * 6.5, 5.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Faceted craft gem star
      ctx.rotate(item.tilt);
      ctx.fillStyle = color;
      ctx.strokeStyle = "#232222";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 11 : 4.8;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function renderCraftScene(
  ctx: CanvasRenderingContext2D,
  state: CraftCanvasState,
  mode: CraftSceneMode,
  width: number,
  height: number,
  now: number,
  prefersReducedMotion: boolean,
  themeWhiteColor: string
) {
  if (mode === "cuttingmat") {
    renderCuttingMatScene(ctx, state, width, height, now);
  } else if (mode === "halftone") {
    renderHalftone2dScene(ctx, state, width, height, now, prefersReducedMotion);
  } else if (mode === "pegs") {
    renderPegboardScene(ctx, state, width, height, now);
  } else if (mode === "blueprint") {
    renderBlueprintScene(ctx, state, width, height, now);
  } else if (mode === "circuits") {
    renderCircuitsScene(ctx, state, width, height, now, prefersReducedMotion);
  } else if (mode === "metro") {
    renderMetroScene(ctx, state, width, height, now, prefersReducedMotion);
  } else {
    renderPixelsScene(ctx, state, width, height, now, prefersReducedMotion, themeWhiteColor);
  }
}
