import type {
  MuseumEpochMeta,
  MuseumPlanData,
  MuseumStageController,
  MuseumThemeMode,
} from "./types";

export interface WebGLMuseumWorkInput {
  image: string;
  title: string;
  discipline: string;
  year: string;
}

export interface WebGLMuseumOptions {
  theme?: MuseumThemeMode;
  projects: WebGLMuseumWorkInput[];
  wall: string;
  floor: string;
  stone: string;
  frame: string;
  accent: string;
  ink: string;
  mount: string;
  rooms: string[];
  epochs?: MuseumEpochMeta[];
  closing: string;
  fontFamily: string;
  onReady?: () => void;
  onActive?: (index: number) => void;
  onRoomChange?: (roomIndex: number) => void;
  onMove?: (progress: number, x: number, z: number, yaw: number) => void;
}

interface FrameAnchor {
  c: [number, number, number];
  n: [number, number, number];
  w: number;
  h: number;
  m: number;
  label: "side" | "below";
  side: number;
  cam: [number, number];
}

interface WorkRenderItem extends FrameAnchor {
  i: number;
  src: string;
  title: string;
  meta: string;
  obj: [number, number, number];
  tex: WebGLTexture | null;
  aspect: number;
  labelTex: WebGLTexture | null;
  s: number;
}

interface WallSegment {
  c: [number, number, number];
  r: [number, number, number];
  u: [number, number, number];
  a: number;
  b: number;
}

interface WallInscription {
  tex: WebGLTexture | null;
  segs: WallSegment[];
}

interface SplinePoint {
  x: number;
  z: number;
  yaw: number;
  stop?: number;
  s: number;
}

interface CameraPose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
}

const MAT = {
  WALL: 0,
  FLOOR: 1,
  CEIL: 2,
  PORTAL: 3,
  FRAME: 4,
  BENCH: 5,
  ROCK: 6,
  RING: 7,
  SCULPT: 8,
  SKY: 9,
  BRONZE: 10,
  FIN: 11,
  GARDEN: 12,
  PLINTH: 13,
  WOOD: 14,
  TECH: 15,
  EMIT: 16,
} as const;

function parseCssColor(color: string): [number, number, number] {
  const rgbMatch = /rgba?\(([^)]+)\)/.exec(color || "");
  if (rgbMatch) {
    const parts = rgbMatch[1]
      .split(",")
      .slice(0, 3)
      .map((v) => parseFloat(v) / 255);
    return [parts[0] ?? 0.5, parts[1] ?? 0.5, parts[2] ?? 0.5];
  }
  const hex = (color || "#888").replace("#", "");
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((ch) => ch + ch)
          .join("")
      : hex;
  return [
    parseInt(full.slice(0, 2), 16) / 255 || 0.5,
    parseInt(full.slice(2, 4), 16) / 255 || 0.5,
    parseInt(full.slice(4, 6), 16) / 255 || 0.5,
  ];
}

function toLinear(rgb: [number, number, number]): [number, number, number] {
  return [rgb[0] ** 2.2, rgb[1] ** 2.2, rgb[2] ** 2.2];
}

function toGlslVec3(rgb: [number, number, number]): string {
  return `vec3(${rgb.map((v) => v.toFixed(4)).join(",")})`;
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

const catmull = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 *
  (2 * b +
    (c - a) * t +
    (2 * a - 5 * b + 4 * c - d) * t * t +
    (3 * b - a - 3 * c + d) * t * t * t);

const cross2D = (n: [number, number, number]): [number, number, number] => [
  n[2],
  0,
  -n[0],
];

export function createWebGLMuseum(
  canvas: HTMLCanvasElement,
  options: WebGLMuseumOptions,
): MuseumStageController | null {
  const gl = canvas.getContext("webgl2", {
    antialias: !matchMedia?.("(pointer: coarse)").matches,
    alpha: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;

  const H = 7.2;
  const EYE_Y = 1.62;
  const isFuturistic = (options.theme ?? "futuristic") === "futuristic";

  const wallCol = toGlslVec3(toLinear(parseCssColor(options.wall)));
  const floorCol = toGlslVec3(toLinear(parseCssColor(options.floor)));
  const stoneCol = toGlslVec3(toLinear(parseCssColor(options.stone)));
  const frameCol = toGlslVec3(toLinear(parseCssColor(options.frame)));
  const accentCol = toGlslVec3(
    toLinear(parseCssColor(options.accent || (isFuturistic ? "#F4CA5E" : "#C8913F"))),
  );
  const mountRgb = parseCssColor(options.mount || "#F5F3EE");

  const sunGlsl = isFuturistic
    ? "vec3(.88,.95,1.)*6.4"
    : "vec3(1.,.84,.6)*5.4";
  const skyGlsl = isFuturistic
    ? "vec3(.72,.84,1.)"
    : "vec3(.92,.88,.82)";
  const bounceGlsl = isFuturistic
    ? "vec3(.58,.66,.84)"
    : "vec3(.92,.74,.52)";
  const fadeGlsl = isFuturistic
    ? "vec3(.08,.12,.22)"
    : "vec3(.97,.93,.86)";
  const fogGlsl = isFuturistic
    ? "vec3(.16,.24,.40)"
    : "vec3(.8,.68,.53)";
  const shaftGlsl = isFuturistic
    ? "vec3(.58,.88,1.)"
    : "vec3(1.,.86,.64)";
  const haloGlsl = isFuturistic
    ? "vec3(.52,.88,1.)"
    : "vec3(1.,.88,.68)";
  const reflClear: [number, number, number] = isFuturistic
    ? [0.10, 0.16, 0.28]
    : [0.9, 0.82, 0.7];

  // Curved gallery wall profiles along Z for 4 separate 10-year epoch rooms (2006–2046)
  // Partitions with portal doors sit at z = -18, -46, -74
  const doorZs = [-18, -46, -74] as const;
  const DOOR_HALF_W = 2.2;
  const DOOR_H = 4.4;

  const profiles: Record<string, Array<[number, number]>> = {
    "1": [
      [12, 11],
      [0, 11],
      [-5, 11.2],
      [-13.5, 9.8],
      [-18, 6.6],
      [-23, 10.4],
      [-32, 11.0],
      [-41, 10.2],
      [-46, 6.6],
      [-51, 10.4],
      [-60, 11.0],
      [-69, 10.2],
      [-74, 6.6],
      [-80, 10.8],
      [-92, 10.8],
      [-101.8, 6.5],
      [-104, 6.5],
    ],
    "-1": [
      [12, 11],
      [0, 11.2],
      [-13.5, 9.8],
      [-18, 6.6],
      [-23, 10.4],
      [-32, 11.0],
      [-41, 10.2],
      [-46, 6.6],
      [-51, 10.4],
      [-60, 11.0],
      [-69, 10.2],
      [-74, 6.6],
      [-80, 10.8],
      [-92, 10.8],
      [-101.8, 6.5],
      [-104, 6.5],
    ],
  };

  const wallX = (side: number, z: number): number => {
    const pts = profiles[String(side)];
    if (z >= pts[0][0]) return pts[0][1];
    for (let i = 0; i < pts.length - 1; i++) {
      if (z >= pts[i + 1][0]) {
        const t = (pts[i][0] - z) / (pts[i][0] - pts[i + 1][0]);
        const s = 0.5 - 0.5 * Math.cos(Math.PI * t);
        return pts[i][1] + (pts[i + 1][1] - pts[i][1]) * s;
      }
    }
    return pts[pts.length - 1][1];
  };

  const wallSlope = (side: number, z: number): number =>
    (wallX(side, z + 0.02) - wallX(side, z - 0.02)) / 0.04;

  const wallAt = (side: number, z: number) => {
    const x = wallX(side, z);
    const slope = wallSlope(side, z);
    const len = Math.hypot(1, slope);
    return {
      x: side * x,
      z,
      l: len,
      n: [-side / len, 0, slope / len] as [number, number, number],
      t: [(side * slope) / len, 0, 1 / len] as [number, number, number],
    };
  };

  const apseCorner = { x: 4.3, z: -101.8, r: 2.2 };
  const hasWall = (side: number, z: number) => side < 0 || z <= -4;

  const solidBoxes: Array<[number, number, number, number, number, number, number]> = [
    [-12, 12, 12, 13, 0, H, MAT.WALL],
    [-12, 12, -105, -104, 0, H, MAT.WALL],
    [11, 12, -4.6, -4, 0, H, MAT.WALL],
  ];
  // Add full room partition walls at each epoch threshold with central doorway opening
  for (const zd of doorZs) {
    solidBoxes.push(
      [-7.6, -DOOR_HALF_W, zd - 0.34, zd + 0.34, 0, H, MAT.WALL],
      [DOOR_HALF_W, 7.6, zd - 0.34, zd + 0.34, 0, H, MAT.WALL],
    );
  }

  const portalColumns: Array<[number, number, number]> = [];
  // Sculpted organic stone monoliths exclusively in Epoch III (2026-2036 Bio-Digital Sanctuary)
  const rockColumns: Array<[number, number, number, number]> = [
    [-8.4, -52.5, 1.25, 0.72],
    [8.4, -67.5, 1.15, -0.68],
  ];
  const plinths: Array<[number, number, number, number]> = [
    [0.5, -9.5, 2.35, 0.52],
    [0.0, -32.0, 2.25, 0.46],
    [0.0, -60.0, 2.35, 0.48],
  ];
  const oculi: Array<[number, number, number, number]> = [
    [0.5, -8, 6.5, 8.2],
    [0, -32, 5.6, 7.4],
    [0, -60, 5.6, 7.4],
    [0, -88, 5.6, 7.2],
  ];

  const allBoxes = solidBoxes.slice();
  // Door lintels, metallic portal jambs & luminous floor thresholds
  for (const zd of doorZs) {
    allBoxes.push(
      [-DOOR_HALF_W, DOOR_HALF_W, zd - 0.34, zd + 0.34, DOOR_H, H, MAT.WALL],
      [-DOOR_HALF_W - 0.14, -DOOR_HALF_W + 0.02, zd - 0.42, zd + 0.42, 0, DOOR_H + 0.14, MAT.PORTAL],
      [DOOR_HALF_W - 0.02, DOOR_HALF_W + 0.14, zd - 0.42, zd + 0.42, 0, DOOR_H + 0.14, MAT.PORTAL],
      [-DOOR_HALF_W - 0.14, DOOR_HALF_W + 0.14, zd - 0.42, zd + 0.42, DOOR_H - 0.04, DOOR_H + 0.16, MAT.FIN],
      [-DOOR_HALF_W, DOOR_HALF_W, zd - 0.24, zd + 0.24, 0.002, 0.026, MAT.FIN],
    );
  }

  // Bronze garden window mullions (Epoch I foyer garden)
  for (let z = -4; z <= 12.01; z += 3.2) {
    allBoxes.push([10.94, 11.08, z - 0.07, z + 0.07, 0, H, MAT.BRONZE]);
  }
  for (const y of [0.06, 2.9, 7.12]) {
    allBoxes.push([10.94, 11.08, -4, 12, y - 0.05, y + 0.05, MAT.BRONZE]);
  }
  // Exterior timber sun fins
  for (let i = 0; i < 23; i++) {
    const z = -3.7 + i * 0.7;
    const bottom = 1.3 + 2.5 * (0.5 + 0.5 * Math.sin(i * 2.4 + 1));
    allBoxes.push([11.32, 11.62, z - 0.09, z + 0.09, bottom, 7.6, MAT.WOOD]);
  }

  // =========================================================================
  // EPOCH I (2006 — 2016) EXCLUSIVE ASSETS: Vintage Studio, CRT Terminal, Bookcase & Timber Rafters
  // =========================================================================
  // Classic oak ceiling rafters across Epoch I
  for (const zr of [8.5, 4.0, -0.5, -5.0, -10.5, -14.8]) {
    allBoxes.push([-8.5, 8.5, zr - 0.14, zr + 0.14, 6.72, 7.18, MAT.WOOD]);
  }
  // Wooden bench + stacked vintage encyclopedia volumes + brass reading lamp
  allBoxes.push(
    [7.8, 9.0, -1.0, 3.2, 0.34, 0.47, MAT.WOOD],
    [7.9, 8.9, -0.8, -0.55, 0, 0.34, MAT.BRONZE],
    [7.9, 8.9, 2.75, 3.0, 0, 0.34, MAT.BRONZE],
    // Stacked books & archival crate next to bench
    [7.95, 8.65, 3.45, 4.15, 0, 0.55, MAT.WOOD],
    [8.02, 8.58, 3.55, 4.05, 0.55, 0.72, MAT.BENCH],
    [8.08, 8.52, 3.60, 3.98, 0.72, 0.86, MAT.WALL],
    // Warm brass floor lamp
    [8.35, 8.45, -1.75, -1.65, 0, 1.85, MAT.BRONZE],
    [8.12, 8.68, -1.98, -1.42, 1.78, 2.15, MAT.EMIT],
  );
  // Vintage 2006 CRT Computer Workstation & Beige Tower at (-6.3, 0.8)
  allBoxes.push(
    // Oak drafting desk & legs
    [-7.15, -5.45, -0.25, 1.85, 0.76, 0.86, MAT.WOOD],
    [-7.08, -6.96, -0.18, -0.06, 0, 0.76, MAT.BRONZE],
    [-5.58, -5.46, -0.18, -0.06, 0, 0.76, MAT.BRONZE],
    [-7.08, -6.96, 1.66, 1.78, 0, 0.76, MAT.BRONZE],
    [-5.58, -5.46, 1.66, 1.78, 0, 0.76, MAT.BRONZE],
    // Chunky desktop tower chassis + 5.25" drive slots
    [-6.95, -6.48, 0.02, 0.62, 0.86, 1.48, MAT.PLINTH],
    [-6.50, -6.46, 0.12, 0.52, 1.26, 1.34, MAT.TECH],
    [-6.50, -6.46, 0.12, 0.52, 1.12, 1.20, MAT.TECH],
    [-6.50, -6.46, 0.18, 0.24, 0.94, 0.99, MAT.EMIT],
    // Bulky CRT monitor body + glowing amber phosphor screen
    [-6.95, -6.12, 0.78, 1.56, 0.98, 1.68, MAT.PLINTH],
    [-6.60, -6.22, 0.96, 1.38, 0.86, 0.98, MAT.TECH],
    [-6.12, -6.06, 0.86, 1.48, 1.08, 1.58, MAT.EMIT],
    // Vintage mechanical keyboard tray
    [-5.98, -5.66, 0.76, 1.48, 0.86, 0.92, MAT.PLINTH],
  );
  // Epoch I central bronze/marble monument is sculpted parametrically on plinths[0] (0.5, -9.5)

  // =========================================================================
  // EPOCH II (2016 — 2026) EXCLUSIVE ASSETS: Cloud Data Racks & Telemetry Hub
  // =========================================================================
  // Suspended linear studio LED fixtures
  for (const zl of [-23.5, -32.0, -40.5]) {
    allBoxes.push(
      [-4.2, 4.2, zl - 0.12, zl + 0.12, 6.72, 6.88, MAT.TECH],
      [-4.1, 4.1, zl - 0.07, zl + 0.07, 6.69, 6.73, MAT.EMIT],
    );
  }
  // Twin Cloud Server Cabinets with LED telemetry blades
  for (const [rx, rz] of [
    [6.15, -23.2],
    [-6.2, -43.2],
  ] as const) {
    allBoxes.push(
      [rx - 0.65, rx + 0.65, rz - 0.55, rz + 0.55, 0, 2.75, MAT.TECH],
      [rx - 0.72, rx + 0.72, rz - 0.60, rz + 0.60, 0, 0.14, MAT.PORTAL],
    );
    for (let k = 0; k < 6; k++) {
      const ly = 0.42 + k * 0.36;
      allBoxes.push([
        rx - 0.68,
        rx + 0.68,
        rz - 0.42,
        rz + 0.42,
        ly,
        ly + 0.055,
        MAT.EMIT,
      ]);
    }
  }
  // Epoch II central Neural Cloud Spire is sculpted parametrically on plinths[1] (0, -32)

  // =========================================================================
  // EPOCH III (2026 — 2036) EXCLUSIVE ASSETS: Bio-Timber Louvers & Solar Totems
  // =========================================================================
  // Bioclimatic warm timber ceiling louver canopy
  for (const zb of [-51.0, -54.5, -58.0, -62.0, -65.5, -69.0]) {
    allBoxes.push([-6.5, 6.5, zb - 0.11, zb + 0.11, 6.76, 7.12, MAT.WOOD]);
  }
  // Epoch III Tiered Lotus Basin & Living Canopy is sculpted parametrically on plinths[2] (0, -60)
  // Solar Micro-Grid Totem (left spacious bay away from Exhibit 07 sightline) & Organic Bench
  allBoxes.push(
    [-5.8, -4.4, -65.4, -64.4, 0, 0.44, MAT.WOOD],
    [-7.65, -7.25, -51.65, -51.25, 0, 2.4, MAT.WOOD],
    [-8.15, -6.75, -52.0, -50.9, 2.38, 2.52, MAT.TECH],
    [-8.05, -6.85, -51.9, -51.0, 2.52, 2.58, MAT.EMIT],
  );

  // =========================================================================
  // EPOCH IV (2036 — 2046) EXCLUSIVE ASSETS: Robotic Sentinels, Telemetry Rails & Aerospace Ribs
  // =========================================================================
  // Overhead futuristic aerospace hull ribs + glowing energy strips (unobstructed side aisles)
  for (const zf of [-79.5, -85.5, -91.5, -97.5]) {
    allBoxes.push(
      [-8.6, 8.6, zf - 0.14, zf + 0.14, 6.75, 7.18, MAT.TECH],
      [-6.2, 6.2, zf - 0.05, zf + 0.05, 6.71, 6.77, MAT.EMIT],
    );
  }
  // Glowing floor quantum waveguide conduits leading toward the 2046 finale mural
  allBoxes.push(
    [-1.95, -1.85, -102.0, -74.5, 0.002, 0.024, MAT.EMIT],
    [1.85, 1.95, -102.0, -74.5, 0.002, 0.024, MAT.EMIT],
    // Sleek futuristic levitating bench in front of 2046 apse
    [-1.9, 1.9, -96.5, -95.7, 0.34, 0.48, MAT.TECH],
    [-1.75, 1.75, -96.42, -95.78, 0.28, 0.34, MAT.EMIT],
  );
  // Epoch IV Articulated Humanoid Sentinel Sculptures are sculpted parametrically at [-4.9,-78.5], [4.9,-78.5], [-5.3,-96.5], [5.3,-96.5]

  const placeOnWall = (
    side: number,
    z: number,
    y: number,
    w: number,
    h: number,
  ): FrameAnchor => {
    const wInfo = wallAt(side, z);
    const n = wInfo.n;
    const tangent = cross2D(n);
    let offset = 0;
    for (const frac of [-0.5, -0.25, 0.25, 0.5]) {
      const px = wInfo.x + tangent[0] * frac * w;
      const pz = wInfo.z + tangent[2] * frac * w;
      const probe = wallAt(side, pz);
      offset = Math.max(offset, (-(probe.x - px) * side) / probe.l);
    }
    offset += 0.012;
    return {
      c: [wInfo.x + n[0] * offset, y, wInfo.z + n[2] * offset],
      n,
      w,
      h,
      m: 0.08,
      label: "side",
      side,
      cam: [
        wInfo.x + n[0] * 4.8 + wInfo.t[0] * 2.2,
        wInfo.z + n[2] * 4.8 + wInfo.t[2] * 2.2,
      ],
    };
  };

  // 3 works per 10-year room (total 12):
  // Room 0 (2006-2016): z in [12, -18] -> 0, 1, 2
  // Room 1 (2016-2026): z in [-18, -46] -> 3, 4, 5
  // Room 2 (2026-2036): z in [-46, -74] -> 6, 7, 8
  // Room 3 (2036-2046): z in [-74, -104] -> 9, 10, 11
  const anchors: FrameAnchor[] = [
    placeOnWall(1, -5.5, 2.55, 2.3, 2.7),
    placeOnWall(-1, -9.5, 2.45, 2.7, 2.2),
    placeOnWall(1, -12.8, 2.55, 2.8, 2.4),
    placeOnWall(-1, -26.5, 2.55, 2.6, 2.4),
    placeOnWall(1, -32.0, 2.5, 2.9, 2.3),
    placeOnWall(-1, -37.5, 2.55, 2.6, 2.5),
    placeOnWall(1, -54.5, 2.5, 2.9, 2.4),
    placeOnWall(-1, -60.0, 2.55, 2.7, 2.4),
    placeOnWall(1, -65.5, 2.55, 2.6, 2.5),
    placeOnWall(1, -83.5, 2.5, 3.0, 2.4),
    placeOnWall(-1, -88.5, 2.5, 3.1, 2.5),
    {
      c: [0, 2.95, -104],
      n: [0, 0, 1],
      w: 8,
      h: 4.6,
      m: 0,
      label: "below",
      side: 0,
      cam: [0, -91.5],
    },
  ];

  const works: WorkRenderItem[] = options.projects
    .slice(0, anchors.length)
    .map((p, idx) => {
      const a = anchors[idx];
      const obj: [number, number, number] = a.side
        ? [a.c[0] + a.n[0] * 1.18, 0, a.c[2] + a.n[2] * 1.18]
        : [0, 0, -101.2];
      return {
        ...a,
        i: idx,
        src: p.image,
        title: p.title || "",
        meta: [p.discipline, p.year].filter(Boolean).join(", "),
        obj,
        tex: null,
        aspect: 1,
        labelTex: null,
        s: 0,
      };
    });

  const yawToFrame = (a: FrameAnchor) =>
    Math.atan2(a.c[0] - a.cam[0], -(a.c[2] - a.cam[1]));

  const stopPoint = (idx: number): [number, number, number, number] => [
    anchors[idx].cam[0],
    anchors[idx].cam[1],
    yawToFrame(anchors[idx]),
    idx,
  ];

  const waypoints: Array<[number, number, number, number?]> = [
    [-2.8, 10.5, 0.2],
    [2.4, 3.5, 0.45],
    stopPoint(0),
    stopPoint(1),
    stopPoint(2),
    [0.0, -15.4, 0.0],
    [0.0, -18.0, 0.0],
    [0.0, -21.2, -0.15],
    stopPoint(3),
    stopPoint(4),
    stopPoint(5),
    [0.0, -43.4, 0.0],
    [0.0, -46.0, 0.0],
    [0.0, -49.2, 0.15],
    stopPoint(6),
    stopPoint(7),
    stopPoint(8),
    [0.0, -71.4, 0.0],
    [0.0, -74.0, 0.0],
    [0.0, -77.2, 0.1],
    stopPoint(9),
    stopPoint(10),
    [-1.4, -90.0, -0.15],
    stopPoint(11),
  ];

  const route: SplinePoint[] = [];
  for (let i = 0; i < waypoints.length - 1; i++) {
    const p0 = waypoints[Math.max(0, i - 1)];
    const p1 = waypoints[i];
    const p2 = waypoints[i + 1];
    const p3 = waypoints[Math.min(waypoints.length - 1, i + 2)];
    for (let step = 0; step < 28; step++) {
      const t = step / 28;
      route.push({
        x: catmull(p0[0], p1[0], p2[0], p3[0], t),
        z: catmull(p0[1], p1[1], p2[1], p3[1], t),
        yaw: catmull(p0[2], p1[2], p2[2], p3[2], t),
        stop: step === 0 ? p1[3] : undefined,
        s: 0,
      });
    }
  }
  const lastWp = waypoints[waypoints.length - 1];
  route.push({
    x: lastWp[0],
    z: lastWp[1],
    yaw: lastWp[2],
    stop: lastWp[3],
    s: 0,
  });

  for (let i = 1; i < route.length; i++) {
    route[i].s =
      route[i - 1].s +
      Math.hypot(route[i].x - route[i - 1].x, route[i].z - route[i - 1].z);
  }
  for (const pt of route) {
    if (pt.stop !== undefined && works[pt.stop]) {
      works[pt.stop].s = pt.s;
    }
  }

  const maxS = route[route.length - 1].s;
  const workStops = works.map((w) => w.s);

  const sampleRoute = (s: number) => {
    let lo = 0;
    let hi = route.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (route[mid].s <= s) lo = mid;
      else hi = mid;
    }
    const a = route[lo];
    const b = route[hi];
    const k =
      b.s > a.s ? Math.min(1, Math.max(0, (s - a.s) / (b.s - a.s))) : 0;
    return {
      x: a.x + (b.x - a.x) * k,
      z: a.z + (b.z - a.z) * k,
      yaw: a.yaw + (b.yaw - a.yaw) * k,
    };
  };

  const marchWall = (side: number, startZ: number, arcDist: number) => {
    let z = startZ;
    const step = arcDist / 24;
    for (let i = 0; i < 24; i++) {
      z += side * step * wallAt(side, z).t[2];
    }
    return wallAt(side, z);
  };

  // Geometry builder
  const meshVerts: number[] = [];

  const pushQuad = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    d: [number, number, number],
    n: [number, number, number],
    mat: number,
  ) => {
    for (const v of [a, b, c, a, c, d]) {
      meshVerts.push(v[0], v[1], v[2], n[0], n[1], n[2], mat, 0);
    }
  };

  const pushBox = (
    x0: number,
    x1: number,
    z0: number,
    z1: number,
    y0: number,
    y1: number,
    mat: number,
  ) => {
    pushQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], mat);
    pushQuad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], mat);
    pushQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], mat);
    pushQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], mat);
    pushQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], mat);
    pushQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], mat);
  };

  const pushParametric = (
    fn: (u: number, v: number) => [number, number, number],
    nu: number,
    nv: number,
    mat: number,
    outwardCenter?: (u: number, v: number) => [number, number, number],
    eps = 0.004,
  ) => {
    const sample = (u: number, v: number): number[] => {
      const p = fn(u, v);
      const pu1 = fn(u + eps, v);
      const pu0 = fn(u - eps, v);
      const pv1 = fn(u, Math.min(1, v + eps));
      const pv0 = fn(u, Math.max(0, v - eps));
      const du = [pu1[0] - pu0[0], pu1[1] - pu0[1], pu1[2] - pu0[2]];
      const dv = [pv1[0] - pv0[0], pv1[1] - pv0[1], pv1[2] - pv0[2]];
      let n: [number, number, number] = [
        du[1] * dv[2] - du[2] * dv[1],
        du[2] * dv[0] - du[0] * dv[2],
        du[0] * dv[1] - du[1] * dv[0],
      ];
      const len = Math.hypot(n[0], n[1], n[2]) || 1;
      n = [n[0] / len, n[1] / len, n[2] / len];
      if (outwardCenter) {
        const c = outwardCenter(u, v);
        if (
          n[0] * (p[0] - c[0]) + n[1] * (p[1] - c[1]) + n[2] * (p[2] - c[2]) <
          0
        ) {
          n = [-n[0], -n[1], -n[2]];
        }
      }
      return [...p, ...n, mat, 0];
    };

    for (let iv = 0; iv < nv; iv++) {
      for (let iu = 0; iu < nu; iu++) {
        const quad = [
          sample(iu / nu, iv / nv),
          sample((iu + 1) / nu, iv / nv),
          sample((iu + 1) / nu, (iv + 1) / nv),
          sample(iu / nu, (iv + 1) / nv),
        ];
        for (const idx of [0, 1, 2, 0, 2, 3]) {
          meshVerts.push(...quad[idx]);
        }
      }
    }
  };

  solidBoxes.forEach((b) => pushBox(...b));

  // Curved gallery side walls
  for (const side of [1, -1]) {
    let uAcc = 200 * side;
    for (let z = side > 0 ? -4 : 12; z > -104; z -= 0.25) {
      const zNext = Math.max(-104, z - 0.25);
      const a = wallAt(side, z);
      const b = wallAt(side, zNext);
      const segLen = Math.hypot(a.x - b.x, a.z - b.z);
      const uNext = uAcc + segLen;
      for (const [w, y, uVal] of [
        [a, 0, uAcc],
        [b, 0, uNext],
        [b, 7.22, uNext],
        [a, 0, uAcc],
        [b, 7.22, uNext],
        [a, 7.22, uAcc],
      ] as const) {
        meshVerts.push(w.x, y, w.z, w.n[0], 0, w.n[2], MAT.WALL, uVal);
      }
      uAcc = uNext;
    }
  }

  allBoxes.slice(solidBoxes.length).forEach((b) => pushBox(...b));

  const TAU = Math.PI * 2;

  for (const [cx, cz, rad] of portalColumns) {
    pushParametric(
      (u, v) => [cx + rad * Math.cos(u * TAU), v * H, cz + rad * Math.sin(u * TAU)],
      36,
      1,
      MAT.PORTAL,
      (_u, v) => [cx, v * H, cz],
    );
  }

  // Sculpted stone monolith rocks
  for (const [cx, cz, baseR, lean] of rockColumns) {
    const radAt = (u: number, v: number) => {
      const a = u * TAU;
      return (
        baseR * (1.12 - 0.42 * v) +
        0.16 * Math.sin(a * 3 + v * 5 + cx) +
        0.1 * Math.sin(a * 7 - v * 9 + cz) +
        0.06 * Math.sin(a * 13 + v * 17)
      );
    };
    const spine = (v: number): [number, number, number] => [
      cx + lean * v * v,
      v * 7.4,
      cz + 0.3 * v,
    ];
    pushParametric(
      (u, v) => {
        const sp = spine(v);
        const rad = radAt(u, v);
        return [sp[0] + rad * Math.cos(u * TAU), sp[1], sp[2] + rad * Math.sin(u * TAU)];
      },
      44,
      26,
      MAT.ROCK,
      (_u, v) => spine(v),
    );
  }

  // Circular stepped stone plinths
  for (const [cx, cz, rad, height] of plinths) {
    const profile: Array<[number, number]> = [
      [0, height],
      [rad - 0.06, height],
      [rad, height - 0.05],
      [rad, 0.06],
      [rad - 0.08, 0.05],
      [rad - 0.08, 0],
    ];
    const sampleProfile = (v: number): [number, number] => {
      const scaled = v * (profile.length - 1);
      const idx = Math.min(profile.length - 2, Math.floor(scaled));
      const f = scaled - idx;
      return [
        profile[idx][0] + (profile[idx + 1][0] - profile[idx][0]) * f,
        profile[idx][1] + (profile[idx + 1][1] - profile[idx][1]) * f,
      ];
    };
    pushParametric(
      (u, v) => {
        const [pr, py] = sampleProfile(v);
        return [cx + pr * Math.cos(u * TAU), py, cz + pr * Math.sin(u * TAU)];
      },
      72,
      10,
      MAT.PLINTH,
      (_u, v) => [cx, Math.min(sampleProfile(v)[1], height * 0.5), cz],
      0.001,
    );
  }

  // =========================================================================
  // PARAMETRIC SCULPTING HELPERS & HERO STATUES EXCLUSIVE TO EACH ÉPOQUE
  // =========================================================================
  type Vec3 = [number, number, number];

  const pushTorusRing = (
    cx: number,
    cy: number,
    cz: number,
    majR: number,
    minR: number,
    rx: number,
    rz: number,
    mat: number,
  ) => {
    const sx = Math.sin(rx);
    const cxR = Math.cos(rx);
    const sz = Math.sin(rz);
    const czR = Math.cos(rz);
    const rotPt = (px: number, py: number, pz: number): Vec3 => {
      const y1 = py * cxR - pz * sx;
      const z1 = py * sx + pz * cxR;
      const x2 = px * czR - y1 * sz;
      const y2 = px * sz + y1 * czR;
      return [cx + x2, cy + y2, cz + z1];
    };
    pushParametric(
      (u, v) => {
        const a = u * TAU;
        const b = v * TAU;
        const r = majR + minR * Math.cos(b);
        return rotPt(r * Math.cos(a), minR * Math.sin(b), r * Math.sin(a));
      },
      36,
      10,
      mat,
      (u) => {
        const a = u * TAU;
        return rotPt(majR * Math.cos(a), 0, majR * Math.sin(a));
      },
      0.002,
    );
  };

  const pushEllipsoid = (
    cx: number,
    cy: number,
    cz: number,
    rx: number,
    ry: number,
    rz: number,
    mat: number,
    rxTilt = 0,
    rzTilt = 0,
    ryYaw = 0,
    nu = 24,
    nv = 16,
  ) => {
    const sx = Math.sin(rxTilt);
    const cxR = Math.cos(rxTilt);
    const sz = Math.sin(rzTilt);
    const czR = Math.cos(rzTilt);
    const sy = Math.sin(ryYaw);
    const cyR = Math.cos(ryYaw);
    const rot = (px: number, py: number, pz: number): Vec3 => {
      const y1 = py * cxR - pz * sx;
      const z1 = py * sx + pz * cxR;
      const x2 = px * czR - y1 * sz;
      const y2 = px * sz + y1 * czR;
      return [cx + x2 * cyR + z1 * sy, cy + y2, cz - x2 * sy + z1 * cyR];
    };
    pushParametric(
      (u, v) => {
        const th = v * Math.PI;
        const ph = u * TAU;
        return rot(
          rx * Math.sin(th) * Math.cos(ph),
          ry * Math.cos(th),
          rz * Math.sin(th) * Math.sin(ph),
        );
      },
      nu,
      nv,
      mat,
      () => [cx, cy, cz],
    );
  };

  const pushLathe = (
    cx: number,
    cz: number,
    profile: Array<[number, number]>,
    nu: number,
    mat: number,
    sx = 1,
    sz = 1,
    fluteAmp = 0,
    fluteCount = 0,
    yaw = 0,
  ) => {
    const minY = Math.min(...profile.map((p) => p[1]));
    const maxY = Math.max(...profile.map((p) => p[1]));
    const spanY = Math.max(0.01, maxY - minY);
    const cyR = Math.cos(yaw);
    const syR = Math.sin(yaw);
    const sampleP = (v: number): [number, number] => {
      const scaled = v * (profile.length - 1);
      const idx = Math.min(profile.length - 2, Math.floor(scaled));
      const f = scaled - idx;
      return [
        profile[idx][0] + (profile[idx + 1][0] - profile[idx][0]) * f,
        profile[idx][1] + (profile[idx + 1][1] - profile[idx][1]) * f,
      ];
    };
    pushParametric(
      (u, v) => {
        const [pr, py] = sampleP(v);
        const a = u * TAU;
        const flute = fluteAmp > 0 ? 1 + fluteAmp * Math.cos(a * fluteCount) : 1;
        const lx = pr * flute * sx * Math.cos(a);
        const lz = pr * flute * sz * Math.sin(a);
        return [cx + lx * cyR + lz * syR, py, cz - lx * syR + lz * cyR];
      },
      nu,
      Math.max(8, profile.length * 2),
      mat,
      (_u, v) => [cx, minY + (0.1 + 0.8 * v) * spanY, cz],
      0.002,
    );
  };

  const pushCapsuleLimb = (
    p0: Vec3,
    p1: Vec3,
    r0: number,
    r1: number,
    mat: number,
    nu = 16,
    nv = 8,
    capEnds = false,
  ) => {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const dz = p1[2] - p0[2];
    const len = Math.hypot(dx, dy, dz) || 1;
    const T: Vec3 = [dx / len, dy / len, dz / len];
    const ref: Vec3 = Math.abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const b1x = T[1] * ref[2] - T[2] * ref[1];
    const b1y = T[2] * ref[0] - T[0] * ref[2];
    const b1z = T[0] * ref[1] - T[1] * ref[0];
    const b1Len = Math.hypot(b1x, b1y, b1z) || 1;
    const B1: Vec3 = [b1x / b1Len, b1y / b1Len, b1z / b1Len];
    const B2: Vec3 = [
      T[1] * B1[2] - T[2] * B1[1],
      T[2] * B1[0] - T[0] * B1[2],
      T[0] * B1[1] - T[1] * B1[0],
    ];
    pushParametric(
      (u, v) => {
        const a = u * TAU;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const rad = r0 + (r1 - r0) * v;
        return [
          p0[0] + dx * v + rad * (B1[0] * ca + B2[0] * sa),
          p0[1] + dy * v + rad * (B1[1] * ca + B2[1] * sa),
          p0[2] + dz * v + rad * (B1[2] * ca + B2[2] * sa),
        ];
      },
      nu,
      nv,
      mat,
      (_u, v) => [p0[0] + dx * v, p0[1] + dy * v, p0[2] + dz * v],
      0.002,
    );
    if (capEnds) {
      pushEllipsoid(p0[0], p0[1], p0[2], r0, r0, r0, mat, 0, 0, 0, 14, 10);
      pushEllipsoid(p1[0], p1[1], p1[2], r1, r1, r1, mat, 0, 0, 0, 14, 10);
    }
  };

  // Epoch I (2006-2016): Neoclassical Fluted Marble Pedestal + Brass Armillary Astrolabe Statue at (0.5, -9.5)
  pushLathe(
    0.5,
    -9.5,
    [
      [0.82, 0.52],
      [0.82, 0.60],
      [0.64, 0.68],
      [0.44, 0.74],
      [0.42, 1.38],
      [0.52, 1.46],
      [0.62, 1.54],
      [0.34, 1.56],
      [0.01, 1.56],
    ],
    44,
    MAT.SCULPT,
    1,
    1,
    0.055,
    16,
  );
  pushTorusRing(0.5, 0.68, -9.5, 0.64, 0.045, 0, 0, MAT.FIN);
  pushTorusRing(0.5, 1.48, -9.5, 0.56, 0.042, 0, 0, MAT.FIN);
  pushCapsuleLimb([0.5, 1.56, -9.5], [0.5, 1.72, -9.5], 0.22, 0.14, MAT.BRONZE, 20, 6);
  // Armillary globe rings + diagonal polar brass spear + luminous knowledge sphere
  pushTorusRing(0.5, 2.75, -9.5, 1.10, 0.068, 0.42, 0.22, MAT.FIN);
  pushTorusRing(0.5, 2.75, -9.5, 0.86, 0.055, -0.58, 0.72, MAT.WOOD);
  pushTorusRing(0.5, 2.75, -9.5, 0.62, 0.042, 1.05, -0.35, MAT.FIN);
  pushTorusRing(0.5, 2.75, -9.5, 1.06, 0.052, Math.PI * 0.5, 0, MAT.BRONZE);
  pushCapsuleLimb([0.10, 1.72, -9.90], [0.92, 3.82, -9.08], 0.036, 0.022, MAT.FIN, 14, 6, true);
  pushEllipsoid(0.5, 2.75, -9.5, 0.28, 0.28, 0.28, MAT.EMIT, 0, 0, 0, 26, 18);

  // Epoch II (2016-2026): Sculpted Hyperbolic Neural Totem & Orbiting Synapses at (0, -32)
  pushLathe(
    0,
    -32,
    [
      [0.88, 0.46],
      [0.84, 0.58],
      [0.54, 0.78],
      [0.32, 1.35],
      [0.24, 1.78],
      [0.34, 2.28],
      [0.58, 2.72],
      [0.28, 2.86],
      [0.01, 2.88],
    ],
    44,
    MAT.TECH,
    1,
    1,
    0.04,
    12,
  );
  pushTorusRing(0, 1.20, -32, 0.40, 0.038, 0, 0, MAT.EMIT);
  pushTorusRing(0, 2.38, -32, 0.44, 0.038, 0, 0, MAT.EMIT);
  pushTorusRing(0, 2.45, -32, 1.56, 0.065, 0.36, -0.28, MAT.EMIT);
  pushTorusRing(0, 2.45, -32, 1.24, 0.050, -0.44, 0.52, MAT.PORTAL);
  // Sculpted floating neural crystal crown & 6 tethered synaptic spheres
  pushEllipsoid(0, 3.45, -32, 0.34, 0.62, 0.34, MAT.PORTAL, 0.14, 0.08, 0, 12, 10);
  for (let s = 0; s < 6; s++) {
    const a = (s / 6) * TAU;
    const rad = 0.92;
    const ny = 1.65 + (s % 2) * 0.85;
    const nx = Math.cos(a) * rad;
    const nz = -32 + Math.sin(a) * rad;
    pushCapsuleLimb([Math.cos(a) * 0.28, ny - 0.18, -32 + Math.sin(a) * 0.28], [nx, ny, nz], 0.032, 0.022, MAT.PORTAL, 12, 4);
    pushEllipsoid(nx, ny, nz, 0.13, 0.13, 0.13, MAT.EMIT, 0, 0, 0, 18, 12);
  }

  // Epoch III (2026-2036): Sculpted Lotus Basin, Helical Bio-Tree & Leaf Canopy at (0, -60)
  pushLathe(
    0,
    -60,
    [
      [1.56, 0.48],
      [1.58, 0.68],
      [1.46, 0.72],
      [1.22, 0.62],
      [1.06, 0.88],
      [0.86, 0.94],
      [0.54, 1.04],
      [0.01, 1.04],
    ],
    48,
    MAT.WOOD,
    1,
    1,
    0.03,
    10,
  );
  pushTorusRing(0, 0.72, -60, 1.50, 0.042, 0, 0, MAT.EMIT);
  for (const phase of [0, Math.PI]) {
    pushParametric(
      (u, v) => {
        const y = 0.82 + v * 3.85;
        const twist = phase + v * TAU * 1.15;
        const spiralR = 0.56 * (1 - 0.50 * v);
        const cx = spiralR * Math.cos(twist);
        const cz = -60 + spiralR * Math.sin(twist);
        const tubeR = 0.17 * (1 - 0.36 * v);
        const a = u * TAU;
        return [cx + tubeR * Math.cos(a), y, cz + tubeR * Math.sin(a)];
      },
      24,
      36,
      MAT.WOOD,
      (_u, v) => {
        const y = 0.82 + v * 3.85;
        const twist = phase + v * TAU * 1.15;
        const spiralR = 0.56 * (1 - 0.50 * v);
        return [spiralR * Math.cos(twist), y, -60 + spiralR * Math.sin(twist)];
      },
    );
  }
  // 8 sweeping organic canopy limbs with sculpted botanical pods & dew spheres
  for (let b = 0; b < 8; b++) {
    const a = (b / 8) * TAU;
    const pStart: Vec3 = [Math.cos(a) * 0.24, 3.25 + (b % 2) * 0.35, -60 + Math.sin(a) * 0.24];
    const pMid: Vec3 = [Math.cos(a) * 0.92, 4.02 + (b % 2) * 0.22, -60 + Math.sin(a) * 0.92];
    const pTip: Vec3 = [Math.cos(a) * 1.48, 4.34 + (b % 2) * 0.14, -60 + Math.sin(a) * 1.48];
    pushCapsuleLimb(pStart, pMid, 0.095, 0.062, MAT.WOOD, 14, 6);
    pushCapsuleLimb(pMid, pTip, 0.062, 0.028, MAT.WOOD, 14, 6);
    pushEllipsoid(pTip[0], pTip[1] + 0.06, pTip[2], 0.34, 0.08, 0.18, MAT.SCULPT, 0.22, 0, a, 18, 12);
    pushEllipsoid(pTip[0] * 0.94, pTip[1] - 0.14, pTip[2] - 0.06 * Math.sin(a), 0.065, 0.085, 0.065, MAT.EMIT, 0, 0, 0, 14, 10);
  }
  pushTorusRing(0, 4.45, -60, 1.48, 0.12, 0.08, -0.05, MAT.SCULPT);

  // Epoch IV (2036-2046): 4 Sculpted Articulated Humanoid Android Sentinels
  const pushRobotSentinelStatue = (sx: number, sz: number, faceYaw: number) => {
    const cy = Math.cos(faceYaw);
    const sy = Math.sin(faceYaw);
    const pt = (lx: number, ly: number, lz: number): Vec3 => [
      sx + lx * cy + lz * sy,
      ly,
      sz - lx * sy + lz * cy,
    ];
    // Stepped circular titanium pedestal + illuminated perimeter ring
    pushLathe(
      sx,
      sz,
      [
        [0.92, 0.0],
        [0.92, 0.14],
        [0.82, 0.24],
        [0.80, 0.40],
        [0.74, 0.44],
        [0.01, 0.44],
      ],
      40,
      MAT.TECH,
    );
    pushTorusRing(sx, 0.41, sz, 0.81, 0.028, 0, 0, MAT.EMIT);

    // Sculpted boots, calves, spherical knee joints & athletic thighs in graceful contrapposto stance
    for (const sideSign of [-1, 1]) {
      const zShift = sideSign > 0 ? 0.06 : -0.06;
      const foot: Vec3 = pt(sideSign * 0.24, 0.50, zShift);
      const knee: Vec3 = pt(sideSign * 0.23, 1.06, zShift + 0.06);
      const hip: Vec3 = pt(sideSign * 0.20, 1.62, 0);
      pushEllipsoid(foot[0], 0.49, foot[2], 0.12, 0.075, 0.20, MAT.TECH, 0, 0, faceYaw, 18, 12);
      pushCapsuleLimb(foot, knee, 0.082, 0.118, MAT.SCULPT, 18, 6);
      pushEllipsoid(knee[0], knee[1], knee[2], 0.115, 0.11, 0.12, MAT.PORTAL, 0, 0, faceYaw, 18, 12);
      pushCapsuleLimb(knee, hip, 0.115, 0.145, MAT.TECH, 18, 6);
    }

    // Articulated pelvis + contoured armored chest torso
    pushLathe(
      sx,
      sz,
      [
        [0.36, 1.54],
        [0.39, 1.68],
        [0.29, 1.84],
        [0.27, 2.02],
        [0.42, 2.38],
        [0.47, 2.66],
        [0.32, 2.78],
        [0.14, 2.82],
        [0.01, 2.82],
      ],
      36,
      MAT.TECH,
      1.18,
      0.70,
      0.02,
      10,
      faceYaw,
    );
    // Illuminated sternum arc-reactor chest core & clavicle bridge plates
    const chestCore = pt(0, 2.40, 0.31);
    pushEllipsoid(chestCore[0], chestCore[1], chestCore[2], 0.15, 0.18, 0.075, MAT.EMIT, 0, 0, faceYaw, 20, 14);
    for (const sideSign of [-1, 1]) {
      pushCapsuleLimb(pt(sideSign * 0.14, 2.54, 0.22), pt(sideSign * 0.50, 2.66, 0.06), 0.048, 0.068, MAT.FIN, 12, 4);
    }
    const beltCore = pt(0, 1.72, 0.25);
    pushEllipsoid(beltCore[0], beltCore[1], beltCore[2], 0.12, 0.055, 0.06, MAT.PORTAL, 0, 0, faceYaw, 16, 10);

    // Sculpted neck, tilted aerodynamic helmet head, luminous visor & posterior crown halo
    pushCapsuleLimb(pt(0, 2.78, 0), pt(0, 2.98, 0.02), 0.13, 0.105, MAT.PORTAL, 16, 5);
    const headPos = pt(0, 3.16, 0.03);
    pushEllipsoid(headPos[0], headPos[1], headPos[2], 0.19, 0.24, 0.23, MAT.SCULPT, -0.08, 0, faceYaw, 24, 16);
    const visorPos = pt(0, 3.17, 0.17);
    pushEllipsoid(visorPos[0], visorPos[1], visorPos[2], 0.165, 0.055, 0.11, MAT.EMIT, -0.06, 0, faceYaw, 20, 12);
    pushCapsuleLimb(pt(0, 3.35, 0.08), pt(0, 3.42, -0.18), 0.028, 0.042, MAT.PORTAL, 12, 5, true);
    const haloPt = pt(0, 3.22, -0.18);
    pushTorusRing(haloPt[0], haloPt[1], haloPt[2], 0.42, 0.024, Math.PI * 0.5 - 0.12, faceYaw, MAT.FIN);

    // Sculpted shoulder pauldrons, articulated arms & fanned sculptural hands
    for (const sideSign of [-1, 1]) {
      const shoulder = pt(sideSign * 0.56, 2.60, 0);
      const elbow = pt(sideSign * 0.72, 2.08, sideSign > 0 ? 0.08 : -0.02);
      const wrist = pt(
        sideSign * (sideSign > 0 ? 0.62 : 0.74),
        sideSign > 0 ? 2.18 : 1.66,
        sideSign > 0 ? 0.42 : 0.14,
      );
      pushEllipsoid(shoulder[0], shoulder[1] + 0.05, shoulder[2], 0.20, 0.15, 0.19, MAT.SCULPT, 0, sideSign * -0.35, faceYaw, 20, 14);
      pushCapsuleLimb(shoulder, elbow, 0.115, 0.088, MAT.PORTAL, 16, 6);
      pushEllipsoid(elbow[0], elbow[1], elbow[2], 0.095, 0.095, 0.095, MAT.TECH, 0, 0, faceYaw, 16, 12);
      pushCapsuleLimb(elbow, wrist, 0.088, 0.068, MAT.SCULPT, 16, 6);
      pushEllipsoid(wrist[0], wrist[1], wrist[2], 0.072, 0.082, 0.062, MAT.PORTAL, 0, 0, faceYaw, 14, 10);
      // Articulated finger tips extending subtly from wrist palm
      for (const fOff of [-0.036, 0, 0.036]) {
        const fTip = pt(
          sideSign * (sideSign > 0 ? 0.62 + fOff * 0.8 : 0.74 + fOff * 0.8),
          sideSign > 0 ? 2.26 : 1.54,
          sideSign > 0 ? 0.52 : 0.18,
        );
        pushCapsuleLimb(wrist, fTip, 0.020, 0.011, MAT.SCULPT, 8, 4, true);
      }

      // Sweeping dorsal aero-wing blades rising behind shoulders
      const wingRoot = pt(sideSign * 0.26, 2.48, -0.22);
      const wingMid = pt(sideSign * 0.64, 2.88, -0.36);
      const wingTip = pt(sideSign * 0.96, 3.46, -0.44);
      pushCapsuleLimb(wingRoot, wingMid, 0.055, 0.036, MAT.PORTAL, 12, 5);
      pushCapsuleLimb(wingMid, wingTip, 0.036, 0.012, MAT.EMIT, 12, 5, true);
    }
  };

  pushRobotSentinelStatue(-4.9, -78.5, 0.28);
  pushRobotSentinelStatue(4.9, -78.5, -0.28);
  pushRobotSentinelStatue(-5.3, -96.5, 0.24);
  pushRobotSentinelStatue(5.3, -96.5, -0.24);

  // Epoch IV (2036-2046): Overhead Levitating Quantum Gyroscope & Energy Core at (0, 5.15, -90)
  pushTorusRing(0, 5.15, -90, 1.85, 0.09, 0.38, 0.24, MAT.TECH);
  pushTorusRing(0, 5.15, -90, 1.42, 0.065, -0.52, -0.45, MAT.EMIT);
  pushTorusRing(0, 5.15, -90, 0.96, 0.055, 0.85, -0.30, MAT.FIN);
  pushEllipsoid(0, 5.15, -90, 0.38, 0.38, 0.38, MAT.EMIT, 0, 0, 0, 32, 20);

  // Camouflaged architectural pillar in Epoch IV apse corner [3.1, -99.6]:
  // Blends with MAT.WALL limestone geometry, betrayed only by a recessed dark-bronze seam & pinhole gleam.
  const SECRET_VAULT_POS: [number, number] = [3.1, -99.6];
  pushLathe(
    SECRET_VAULT_POS[0],
    SECRET_VAULT_POS[1],
    [
      [0.60, 0.0],
      [0.60, 0.14],
      [0.44, 0.18],
      [0.42, 0.36],
      [0.24, 0.44],
      [0.21, 1.88],
      [0.16, 2.08],
      [0.01, 2.14],
    ],
    20,
    MAT.WALL,
    1,
    1,
    0.03,
    6,
  );
  pushTorusRing(SECRET_VAULT_POS[0], 1.28, SECRET_VAULT_POS[1], 0.23, 0.016, 0, 0, MAT.BRONZE);
  pushTorusRing(SECRET_VAULT_POS[0], 2.26, SECRET_VAULT_POS[1], 0.14, 0.014, 0.36, -0.28, MAT.BRONZE);
  pushEllipsoid(SECRET_VAULT_POS[0], 2.26, SECRET_VAULT_POS[1], 0.042, 0.056, 0.042, MAT.EMIT, 0, 0, 0, 14, 10);

  // Stepped skylight oculi rings
  const oculusProfile: Array<[number, number]> = [
    [1.42, 0],
    [1.37, 0],
    [1.34, 0.05],
    [1.32, 0.22],
    [1.27, 0.26],
    [1.21, 0.26],
    [1.18, 0.31],
    [1.16, 0.5],
    [1.11, 0.54],
    [1.06, 0.54],
    [1.03, 0.6],
    [1, 1.05],
  ];
  for (const [cx, cz, rx, rz] of oculi) {
    const sampleRing = (v: number): [number, number] => {
      const scaled = v * (oculusProfile.length - 1);
      const idx = Math.min(oculusProfile.length - 2, Math.floor(scaled));
      const f = scaled - idx;
      const s = f * f * (3 - 2 * f);
      return [
        oculusProfile[idx][0] +
          (oculusProfile[idx + 1][0] - oculusProfile[idx][0]) * s,
        oculusProfile[idx][1] +
          (oculusProfile[idx + 1][1] - oculusProfile[idx][1]) * s,
      ];
    };
    pushParametric(
      (u, v) => {
        const [pr, py] = sampleRing(v);
        const a = u * TAU;
        return [cx + rx * pr * Math.cos(a), H + py, cz + rz * pr * Math.sin(a)];
      },
      84,
      33,
      MAT.RING,
      (u, v) => {
        const [pr, py] = sampleRing(v);
        const a = u * TAU;
        return [
          cx + rx * (pr + 0.4) * Math.cos(a),
          H + py + 1,
          cz + rz * (pr + 0.4) * Math.sin(a),
        ];
      },
      0.003,
    );
  }

  // Wooden frames for all works
  const pushOrientedBox = (
    origin: [number, number, number],
    tangent: [number, number, number],
    normal: [number, number, number],
    u0: number,
    u1: number,
    y0: number,
    y1: number,
    d0: number,
    d1: number,
    mat: number,
  ) => {
    const pt = (u: number, y: number, d: number): [number, number, number] => [
      origin[0] + tangent[0] * u + normal[0] * d,
      origin[1] + y,
      origin[2] + tangent[2] * u + normal[2] * d,
    ];
    const tp: [number, number, number] = [tangent[0], 0, tangent[2]];
    const tn: [number, number, number] = [-tangent[0], 0, -tangent[2]];
    const np: [number, number, number] = [normal[0], 0, normal[2]];
    const nn: [number, number, number] = [-normal[0], 0, -normal[2]];

    pushQuad(pt(u0, y0, d1), pt(u1, y0, d1), pt(u1, y1, d1), pt(u0, y1, d1), np, mat);
    pushQuad(pt(u1, y0, d0), pt(u0, y0, d0), pt(u0, y1, d0), pt(u1, y1, d0), nn, mat);
    pushQuad(pt(u1, y0, d1), pt(u1, y0, d0), pt(u1, y1, d0), pt(u1, y1, d1), tp, mat);
    pushQuad(pt(u0, y0, d0), pt(u0, y0, d1), pt(u0, y1, d1), pt(u0, y1, d0), tn, mat);
    pushQuad(pt(u0, y1, d1), pt(u1, y1, d1), pt(u1, y1, d0), pt(u0, y1, d0), [0, 1, 0], mat);
    pushQuad(pt(u0, y0, d0), pt(u1, y0, d0), pt(u1, y0, d1), pt(u0, y0, d1), [0, -1, 0], mat);
  };

  // Replace flat 2D wall frames ("tableaux") with 12 bespoke 3D museum exhibit objects on pedestals
  works.forEach((w, idx) => {
    const tan = cross2D(w.n);
    const origin = w.obj;
    const isHero = w.side === 0;
    const pw = isHero ? 2.4 : 0.92;
    const pd = isHero ? 1.35 : 0.62;
    const toLocal = (u: number, y: number, d: number): [number, number, number] => [
      origin[0] + tan[0] * u + w.n[0] * d,
      y,
      origin[2] + tan[2] * u + w.n[2] * d,
    ];
    const pushObjCylinder = (
      cu: number,
      cy0: number,
      cy1: number,
      cd: number,
      r: number,
      mat: number,
    ) => {
      pushParametric(
        (u, v) => {
          const a = u * TAU;
          return toLocal(cu + r * Math.cos(a), cy0 + v * (cy1 - cy0), cd + r * Math.sin(a));
        },
        24,
        2,
        mat,
        (_u, v) => toLocal(cu, cy0 + v * (cy1 - cy0), cd),
      );
    };
    const pushObjSphere = (
      cu: number,
      cy: number,
      cd: number,
      r: number,
      mat: number,
      hemi = false,
    ) => {
      pushParametric(
        (u, v) => {
          const th = v * (hemi ? Math.PI * 0.52 : Math.PI);
          const ph = u * TAU;
          return toLocal(
            cu + r * Math.sin(th) * Math.cos(ph),
            cy + r * Math.cos(th),
            cd + r * Math.sin(th) * Math.sin(ph),
          );
        },
        18,
        10,
        mat,
        () => toLocal(cu, cy, cd),
      );
    };
    const pushObjTorus = (
      cu: number,
      cy: number,
      cd: number,
      majR: number,
      minR: number,
      rx: number,
      mat: number,
    ) => {
      const sr = Math.sin(rx);
      const cr = Math.cos(rx);
      pushParametric(
        (u, v) => {
          const a = u * TAU;
          const b = v * TAU;
          const r = majR + minR * Math.cos(b);
          const lu = r * Math.cos(a);
          const ly = minR * Math.sin(b);
          const ld = r * Math.sin(a);
          return toLocal(cu + lu, cy + ly * cr - ld * sr, cd + ly * sr + ld * cr);
        },
        28,
        9,
        mat,
        (u) => {
          const a = u * TAU;
          const lu = majR * Math.cos(a);
          const ld = majR * Math.sin(a);
          return toLocal(cu + lu, cy - ld * sr, cd + ld * cr);
        },
      );
    };

    const pushHexMirror = (cu: number, cy: number, cd: number, rad: number, depth: number, mat: number) => {
      pushParametric(
        (u, v) => {
          const hexIdx = Math.floor(u * 6);
          const hexFrac = u * 6 - hexIdx;
          const a0 = (hexIdx / 6) * TAU + Math.PI / 6;
          const a1 = ((hexIdx + 1) / 6) * TAU + Math.PI / 6;
          const lu = rad * (Math.cos(a0) * (1 - hexFrac) + Math.cos(a1) * hexFrac);
          const ly = rad * (Math.sin(a0) * (1 - hexFrac) + Math.sin(a1) * hexFrac);
          const scale = v < 0.05 ? v / 0.05 : v > 0.95 ? (1 - v) / 0.05 : 1;
          return toLocal(cu + lu * scale, cy + ly * scale, cd + (v - 0.5) * depth);
        },
        18,
        8,
        mat,
        () => toLocal(cu, cy, cd),
        0.002,
      );
    };

    // Stepped chamfered museum display pedestal with brass plinth reveal
    pushOrientedBox(origin, tan, w.n, -pw * 1.04, pw * 1.04, 0, 0.08, -pd * 1.04, pd * 1.04, MAT.TECH);
    pushOrientedBox(origin, tan, w.n, -pw, pw, 0.08, 0.94, -pd, pd, MAT.PLINTH);
    pushOrientedBox(origin, tan, w.n, -pw * 0.96, pw * 0.96, 0.94, 0.98, -pd * 0.96, pd * 0.96, MAT.EMIT);
    pushOrientedBox(origin, tan, w.n, -pw * 1.03, pw * 1.03, 0.98, 1.05, -pd * 1.03, pd * 1.03, MAT.TECH);

    if (idx === 0) {
      // 2006-2008 · Le basculement tactile: Nokia-era Keypad Handset vs 2007 Multi-Touch Smartphone + Sculpted Touch Hand
      // Left: tilted classic physical-keypad handset with stub antenna & D-pad wheel
      pushCapsuleLimb(toLocal(-0.62, 1.05, -0.10), toLocal(-0.62, 1.24, 0.02), 0.05, 0.04, MAT.BRONZE, 12, 4);
      pushCapsuleLimb(toLocal(-0.62, 1.20, 0.14), toLocal(-0.62, 1.62, -0.06), 0.145, 0.135, MAT.TECH, 18, 6, true);
      pushCapsuleLimb(toLocal(-0.54, 1.64, -0.06), toLocal(-0.54, 1.76, -0.08), 0.022, 0.015, MAT.BRONZE, 10, 4, true);
      pushOrientedBox(origin, tan, w.n, -0.70, -0.54, 1.38, 1.56, 0.02, 0.08, MAT.EMIT);
      pushObjTorus(-0.62, 1.32, 0.14, 0.045, 0.014, 0.42, MAT.FIN);
      for (let r = 0; r < 3; r++) {
        for (let col = 0; col < 3; col++) {
          pushObjSphere(-0.67 + col * 0.05, 1.18 + r * 0.045, 0.16 - r * 0.02, 0.016, MAT.SCULPT);
        }
      }
      // Right: iconic 2007 multi-touch monolith on museum chrome stand with sculpted touching fingertip
      pushCapsuleLimb(toLocal(0.24, 1.05, -0.18), toLocal(0.24, 1.44, -0.14), 0.055, 0.04, MAT.FIN, 14, 4);
      pushOrientedBox(origin, tan, w.n, -0.16, 0.64, 1.16, 2.48, -0.09, 0.08, MAT.TECH);
      pushCapsuleLimb(toLocal(-0.16, 1.16, 0), toLocal(-0.16, 2.48, 0), 0.085, 0.085, MAT.FIN, 16, 5, true);
      pushCapsuleLimb(toLocal(0.64, 1.16, 0), toLocal(0.64, 2.48, 0), 0.085, 0.085, MAT.FIN, 16, 5, true);
      pushOrientedBox(origin, tan, w.n, -0.10, 0.58, 1.30, 2.34, -0.08, 0.10, MAT.PORTAL);
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 3; col++) {
          pushObjSphere(0.02 + col * 0.21, 1.46 + row * 0.22, 0.11, 0.062, MAT.EMIT);
        }
      }
      pushObjTorus(0.24, 1.23, 0.10, 0.048, 0.012, 0, MAT.FIN);
      // Sculpted alabaster museum hand gracefully touching the multi-touch display
      const handBase = toLocal(0.68, 1.48, 0.56);
      const knuckle = toLocal(0.42, 1.72, 0.36);
      const fingerTip = toLocal(0.24, 1.88, 0.14);
      pushCapsuleLimb(handBase, knuckle, 0.065, 0.052, MAT.SCULPT, 14, 5, true);
      pushCapsuleLimb(knuckle, fingerTip, 0.036, 0.018, MAT.SCULPT, 12, 5, true);
    } else if (idx === 1) {
      // 2010-2014 · Concours Lépine & Inventeurs Frugaux:
      // Oak workbench + Interlocking brass clockwork gears + Olfactory alarm bell dome + 3D-printed articulated prosthetic hand
      pushOrientedBox(origin, tan, w.n, -0.76, 0.76, 1.05, 1.13, -0.32, 0.32, MAT.WOOD);
      // Center-back interlocking Lépine brass gears on twin bronze uprights
      pushCapsuleLimb(toLocal(-0.34, 1.13, -0.10), toLocal(-0.34, 1.84, -0.10), 0.036, 0.030, MAT.BRONZE, 12, 4);
      pushCapsuleLimb(toLocal(0.10, 1.13, -0.08), toLocal(0.10, 1.50, -0.08), 0.030, 0.024, MAT.BRONZE, 12, 4);
      // Main large brass cog wheel
      pushObjTorus(-0.34, 1.84, -0.06, 0.34, 0.038, 0, MAT.FIN);
      pushObjTorus(-0.34, 1.84, -0.06, 0.14, 0.022, 0, MAT.BRONZE);
      pushObjSphere(-0.34, 1.84, -0.06, 0.065, MAT.EMIT);
      for (let t = 0; t < 10; t++) {
        const a = (t / 10) * TAU;
        pushCapsuleLimb(
          toLocal(-0.34 + Math.cos(a) * 0.14, 1.84 + Math.sin(a) * 0.14, -0.06),
          toLocal(-0.34 + Math.cos(a) * 0.42, 1.84 + Math.sin(a) * 0.42, -0.06),
          0.022,
          0.026,
          MAT.FIN,
          8,
          3,
          true,
        );
      }
      // Secondary meshing cog wheel
      pushObjTorus(0.10, 1.50, -0.05, 0.21, 0.030, 0, MAT.BRONZE);
      pushObjSphere(0.10, 1.50, -0.05, 0.048, MAT.FIN);
      for (let t = 0; t < 8; t++) {
        const a = (t / 8) * TAU + Math.PI / 8;
        pushCapsuleLimb(
          toLocal(0.10 + Math.cos(a) * 0.05, 1.50 + Math.sin(a) * 0.05, -0.05),
          toLocal(0.10 + Math.cos(a) * 0.27, 1.50 + Math.sin(a) * 0.27, -0.05),
          0.018,
          0.022,
          MAT.BRONZE,
          8,
          3,
          true,
        );
      }
      // Left-front: Olfactory Aroma Diffuser Bell Dome + Concours Lépine Medallion
      const bellLoc = toLocal(-0.34, 0, 0.16);
      pushLathe(
        bellLoc[0],
        bellLoc[2],
        [
          [0.20, 1.13],
          [0.21, 1.17],
          [0.19, 1.24],
          [0.18, 1.38],
          [0.12, 1.48],
          [0.03, 1.52],
          [0.0, 1.525],
        ],
        22,
        MAT.PORTAL,
      );
      pushObjTorus(-0.34, 1.16, 0.16, 0.20, 0.024, Math.PI * 0.5, MAT.FIN);
      pushObjSphere(-0.34, 1.29, 0.16, 0.095, MAT.EMIT);
      pushObjSphere(-0.34, 1.54, 0.16, 0.036, MAT.FIN);
      // Right: Open-source 3D-Printed Articulated Prosthetic Hand ("Main Solidaire")
      pushCapsuleLimb(toLocal(0.48, 1.13, 0.12), toLocal(0.48, 1.42, 0.12), 0.088, 0.078, MAT.BRONZE, 16, 5);
      pushOrientedBox(origin, tan, w.n, 0.36, 0.60, 1.40, 1.72, 0.06, 0.18, MAT.SCULPT);
      // Glowing articulated joint axle across knuckles
      pushCapsuleLimb(toLocal(0.37, 1.72, 0.12), toLocal(0.59, 1.70, 0.12), 0.024, 0.024, MAT.EMIT, 10, 4, true);
      // Thumb + 4 multi-segment mechanical fingers in open wave
      const fingerSpecs: Array<[number, number, number, number]> = [
        [0.34, 1.48, -0.09, 0.18],
        [0.39, 1.73, -0.02, 0.28],
        [0.45, 1.74, 0.0, 0.32],
        [0.52, 1.73, 0.02, 0.29],
        [0.58, 1.70, 0.04, 0.23],
      ];
      for (const [fx, fy, tiltU, len] of fingerSpecs) {
        const midU = fx + tiltU * 0.55;
        const midY = fy + len * 0.55;
        const tipU = fx + tiltU;
        const tipY = fy + len;
        pushCapsuleLimb(toLocal(fx, fy, 0.12), toLocal(midU, midY, 0.12), 0.022, 0.019, MAT.TECH, 10, 4, true);
        pushObjSphere(midU, midY, 0.12, 0.023, MAT.FIN);
        pushCapsuleLimb(toLocal(midU, midY, 0.12), toLocal(tipU, tipY, 0.10), 0.018, 0.014, MAT.SCULPT, 10, 4, true);
      }
    } else if (idx === 2) {
      // 2012-2016 · Hasards Heureux & Sérendipité:
      // Lab stand + Lathe crystal catalyst flask + Ascending plastic-to-life enzyme helix + Graphene hexagonal ribbon
      pushOrientedBox(origin, tan, w.n, -0.74, 0.74, 1.05, 1.12, -0.32, 0.32, MAT.TECH);
      // Lab retort vertical support rod + clamp ring on left
      pushCapsuleLimb(toLocal(-0.56, 1.12, -0.14), toLocal(-0.56, 2.28, -0.14), 0.028, 0.024, MAT.FIN, 12, 4);
      pushCapsuleLimb(toLocal(-0.56, 1.76, -0.14), toLocal(-0.28, 1.76, 0.02), 0.022, 0.020, MAT.BRONZE, 10, 4);
      pushObjTorus(-0.28, 1.76, 0.02, 0.11, 0.020, Math.PI * 0.5, MAT.FIN);
      // Central translucent Erlenmeyer catalyst flask sculpted via lathe
      const flaskLoc = toLocal(-0.28, 0, 0.02);
      pushLathe(
        flaskLoc[0],
        flaskLoc[2],
        [
          [0.32, 1.12],
          [0.34, 1.18],
          [0.29, 1.38],
          [0.14, 1.66],
          [0.085, 1.88],
          [0.12, 1.94],
          [0.095, 1.96],
        ],
        28,
        MAT.PORTAL,
      );
      // Luminous bio-enzyme catalyst bath glowing inside the flask
      pushObjSphere(-0.28, 1.30, 0.02, 0.21, MAT.EMIT);
      // Serendipity spiral: ascending gold & cyan beads rising from the flask mouth to transform a polymer ring
      let prevBead = toLocal(-0.28, 1.92, 0.02);
      for (let step = 0; step < 12; step++) {
        const f = step / 11;
        const su = -0.28 + f * 0.62 + Math.sin(f * Math.PI * 2.5) * 0.11;
        const sy = 1.96 + f * 0.56;
        const sd = 0.02 + Math.cos(f * Math.PI * 2.5) * 0.11;
        const pt = toLocal(su, sy, sd);
        pushCapsuleLimb(prevBead, pt, 0.016, 0.016, step % 2 === 0 ? MAT.FIN : MAT.EMIT, 8, 3);
        pushObjSphere(su, sy, sd, 0.036 + (1 - f) * 0.014, step % 3 === 0 ? MAT.FIN : MAT.EMIT);
        prevBead = pt;
      }
      // Tilted polymer ring undergoing enzymatic transformation + clean crystal orb above right
      pushObjTorus(0.36, 2.22, 0.02, 0.24, 0.036, 0.52, MAT.SCULPT);
      pushObjSphere(0.36, 2.48, 0.02, 0.11, MAT.EMIT);
      pushObjTorus(0.36, 2.48, 0.02, 0.22, 0.018, -0.38, MAT.FIN);
      // Right pedestal detail: Tape-peeled single-atom Graphene honeycomb ribbon
      pushCapsuleLimb(toLocal(0.36, 1.12, -0.06), toLocal(0.36, 1.46, 0.06), 0.026, 0.022, MAT.BRONZE, 10, 4);
      pushHexMirror(0.24, 1.48, 0.10, 0.13, 0.024, MAT.TECH);
      pushHexMirror(0.42, 1.56, 0.12, 0.13, 0.024, MAT.FIN);
      pushHexMirror(0.33, 1.70, 0.10, 0.13, 0.024, MAT.EMIT);
    } else if (idx === 3) {
      // 2016-2019 · Cloud mondial & Transformers: Twin Glass Server Rack Pillars + Parallel Self-Attention Arch
      pushOrientedBox(origin, tan, w.n, -0.78, 0.78, 1.05, 1.16, -0.34, 0.34, MAT.TECH);
      // Left & Right translucent blue glass cloud server rack towers (echoing datacenter corridor image)
      for (const sideU of [-0.52, 0.52]) {
        pushOrientedBox(origin, tan, w.n, sideU - 0.17, sideU + 0.17, 1.16, 2.38, -0.22, 0.22, MAT.PORTAL);
        pushOrientedBox(origin, tan, w.n, sideU - 0.19, sideU + 0.19, 1.16, 2.40, -0.24, -0.18, MAT.TECH);
        for (let b = 0; b < 5; b++) {
          const by = 1.32 + b * 0.22;
          pushCapsuleLimb(toLocal(sideU - 0.14, by, 0.22), toLocal(sideU + 0.14, by, 0.22), 0.016, 0.016, b % 2 === 0 ? MAT.EMIT : MAT.FIN, 8, 3);
        }
      }
      // Central parallel Multi-Head Self-Attention matrix bridging both server racks
      const headsY = [1.46, 1.84, 2.22];
      for (let r = 0; r < headsY.length; r++) {
        for (const tu of [-0.18, 0, 0.18]) {
          pushObjSphere(tu, headsY[r], 0, 0.048, r === 1 ? MAT.FIN : MAT.EMIT);
          if (r < 2) {
            for (const nu of [-0.18, 0, 0.18]) {
              pushCapsuleLimb(toLocal(tu, headsY[r], 0), toLocal(nu, headsY[r + 1], 0), 0.011, 0.011, MAT.EMIT, 6, 3);
            }
          }
        }
      }
      pushObjTorus(0, 2.58, 0, 0.30, 0.028, 0.38, MAT.FIN);
      pushObjSphere(0, 2.58, 0, 0.11, MAT.EMIT);
    } else if (idx === 4) {
      // 2020-2022 · ARN messager, AlphaFold & James-Webb: Gold JWST Hex Mirror + Tripod + mRNA Nanoparticle
      for (let k = 0; k < 4; k++) {
        const sy = 1.18 + k * 0.085;
        pushOrientedBox(origin, tan, w.n, -0.18 + k * 0.05, 0.72 - k * 0.05, sy, sy + 0.028, -0.34 + k * 0.045, 0.34 - k * 0.045, MAT.TECH);
      }
      pushCapsuleLimb(toLocal(0.26, 1.48, -0.16), toLocal(0.26, 2.22, -0.02), 0.055, 0.042, MAT.TECH, 14, 5);
      const hexOffsets: Array<[number, number]> = [
        [0, 0],
        [-0.21, 0],
        [0.21, 0],
        [-0.105, 0.185],
        [0.105, 0.185],
        [-0.105, -0.185],
        [0.105, -0.185],
      ];
      for (const [hu, hy] of hexOffsets) {
        pushHexMirror(0.26 + hu, 2.22 + hy, 0.05, 0.108, 0.065, MAT.FIN);
      }
      const secPt = toLocal(0.26, 2.24, 0.56);
      for (const [bu, by] of [[0.26, 2.52], [0.02, 1.98], [0.50, 1.98]] as const) {
        pushCapsuleLimb(toLocal(bu, by, 0.08), secPt, 0.018, 0.014, MAT.TECH, 10, 4);
      }
      pushObjCylinder(0.26, 2.20, 2.28, 0.56, 0.055, MAT.FIN);
      pushObjSphere(0.26, 2.24, 0.60, 0.032, MAT.EMIT);
      for (let step = 0; step < 7; step++) {
        const ang = step * 0.9;
        const yS = 1.18 + step * 0.21;
        const aPt = toLocal(-0.56 + Math.cos(ang) * 0.13, yS, Math.sin(ang) * 0.13);
        const bPt = toLocal(-0.56 - Math.cos(ang) * 0.13, yS, -Math.sin(ang) * 0.13);
        pushCapsuleLimb(aPt, bPt, 0.018, 0.018, MAT.PORTAL, 10, 4);
        pushObjSphere(-0.56 + Math.cos(ang) * 0.13, yS, Math.sin(ang) * 0.13, 0.058, MAT.EMIT);
        pushObjSphere(-0.56 - Math.cos(ang) * 0.13, yS, -Math.sin(ang) * 0.13, 0.048, MAT.SCULPT);
      }
      // Sculpted spiked mRNA lipid nanoparticle sphere on foreground left
      pushObjSphere(-0.56, 1.22, 0.28, 0.12, MAT.PORTAL);
      for (let sp = 0; sp < 6; sp++) {
        const a = (sp / 6) * TAU;
        pushCapsuleLimb(toLocal(-0.56, 1.22, 0.28), toLocal(-0.56 + Math.cos(a) * 0.19, 1.22 + Math.sin(a) * 0.19, 0.28), 0.014, 0.022, MAT.FIN, 8, 3, true);
      }
    } else if (idx === 5) {
      // 2023-2026 · IA generative & Web inclusif: 3-Ring Geodesic AI Prism + Tactile Waveform & Condenser Mic
      pushCapsuleLimb(toLocal(0, 1.05, 0), toLocal(0, 1.56, 0), 0.16, 0.06, MAT.TECH, 18, 5);
      pushObjSphere(0, 1.98, 0, 0.26, MAT.EMIT);
      pushObjTorus(0, 1.98, 0, 0.44, 0.036, 0.45, MAT.PORTAL);
      pushObjTorus(0, 1.98, 0, 0.54, 0.030, -0.58, MAT.FIN);
      pushObjTorus(0, 1.98, 0, 0.62, 0.026, 1.15, MAT.TECH);
      // Left: Tactile Braille / acoustic soundwave bronze reed sculpture
      [0.34, 0.56, 0.78, 0.62, 0.40].forEach((h, i) => {
        const bu = -0.76 + i * 0.085;
        pushCapsuleLimb(toLocal(bu, 1.05, 0.10), toLocal(bu, 1.05 + h, 0.10), 0.028, 0.022, i === 2 ? MAT.FIN : MAT.EMIT, 10, 4, true);
      });
      // Right: Sculpted Inclusive Voice Studio Microphone
      pushCapsuleLimb(toLocal(0.64, 1.05, 0.12), toLocal(0.64, 1.52, 0.12), 0.08, 0.03, MAT.BRONZE, 14, 4);
      pushObjSphere(0.64, 1.66, 0.12, 0.13, MAT.SCULPT);
      pushObjTorus(0.64, 1.66, 0.12, 0.17, 0.018, 0.35, MAT.FIN);
    } else if (idx === 6) {
      // 2026-2029 · Solaire massif, sodium-ion & reseaux: Ribbed Sodium-Ion Cells, Tracked PV Array & Helical Wind
      for (const [bi, bu] of [[-0.54, -0.52], [1, -0.08], [2, 0.36]] as const) {
        const cellU = bi < 0 ? bu : bu;
        pushObjCylinder(cellU, 1.06, 1.84, -0.10, 0.16, MAT.TECH);
        pushObjTorus(cellU, 1.32, -0.10, 0.175, 0.022, Math.PI * 0.5, MAT.EMIT);
        pushObjTorus(cellU, 1.58, -0.10, 0.175, 0.022, Math.PI * 0.5, MAT.EMIT);
        pushObjCylinder(cellU, 1.84, 1.94, -0.10, 0.065, MAT.FIN);
      }
      // Curved bronze power busbar conduits linking the 3 sodium-ion battery towers
      pushCapsuleLimb(toLocal(-0.52, 1.92, -0.10), toLocal(-0.08, 1.96, -0.10), 0.024, 0.024, MAT.FIN, 10, 4);
      pushCapsuleLimb(toLocal(-0.08, 1.96, -0.10), toLocal(0.36, 1.92, -0.10), 0.024, 0.024, MAT.FIN, 10, 4);
      // Articulated gimbal solar PV array braced on twin space-frame struts
      pushCapsuleLimb(toLocal(-0.44, 1.84, -0.18), toLocal(-0.34, 2.24, -0.02), 0.036, 0.028, MAT.BRONZE, 12, 4);
      pushCapsuleLimb(toLocal(0.28, 1.84, -0.18), toLocal(0.18, 2.24, -0.02), 0.036, 0.028, MAT.BRONZE, 12, 4);
      pushOrientedBox(origin, tan, w.n, -0.78, 0.44, 2.20, 2.27, -0.34, 0.36, MAT.TECH);
      pushOrientedBox(origin, tan, w.n, -0.72, 0.38, 2.27, 2.31, -0.29, 0.31, MAT.PORTAL);
      // Helical vertical-axis Darrieus micro wind turbine on right flank
      pushCapsuleLimb(toLocal(0.68, 1.05, 0.18), toLocal(0.68, 2.26, 0.18), 0.030, 0.018, MAT.TECH, 12, 4);
      for (let hb = 0; hb < 3; hb++) {
        const a0 = (hb / 3) * TAU;
        const a1 = a0 + 1.8;
        pushCapsuleLimb(
          toLocal(0.68 + Math.cos(a0) * 0.16, 1.48, 0.18 + Math.sin(a0) * 0.16),
          toLocal(0.68 + Math.cos(a1) * 0.16, 2.18, 0.18 + Math.sin(a1) * 0.16),
          0.018,
          0.014,
          MAT.FIN,
          10,
          4,
          true,
        );
      }
    } else if (idx === 7) {
      // 2030-2033 · Jumeaux climatiques & villes-eponges: Cylindrical Bio-Towers, Arched Canal Bridge, Turbine & Lidar Twin
      pushOrientedBox(origin, tan, w.n, -0.84, 0.84, 1.05, 1.11, -0.12, 0.14, MAT.EMIT);
      for (let b = 0; b < 4; b++) {
        const dA = -0.22 + b * 0.11;
        const dB = dA + 0.11;
        const yA = 1.14 + Math.sin((b / 4) * Math.PI) * 0.18;
        const yB = 1.14 + Math.sin(((b + 1) / 4) * Math.PI) * 0.18;
        pushCapsuleLimb(toLocal(0, yA, dA), toLocal(0, yB, dB), 0.055, 0.055, MAT.WOOD, 12, 4, true);
      }
      const bioTowers: Array<[number, number, number, number]> = [
        [-0.54, -0.28, 0.14, 0.86],
        [-0.08, -0.32, 0.17, 1.24],
        [0.44, -0.28, 0.15, 0.96],
        [-0.42, 0.28, 0.16, 1.02],
        [0.34, 0.28, 0.14, 0.74],
      ];
      for (const [bu, bd, rad, bh] of bioTowers) {
        pushObjCylinder(bu, 1.05, 1.05 + bh * 0.65, bd, rad, MAT.SCULPT);
        pushObjCylinder(bu, 1.05 + bh * 0.65, 1.05 + bh, bd, rad * 0.78, MAT.PORTAL);
        pushObjTorus(bu, 1.05 + bh * 0.66, bd, rad * 1.15, 0.028, Math.PI * 0.5, MAT.WOOD);
        pushObjSphere(bu, 1.05 + bh + 0.06, bd, rad * 0.72, MAT.EMIT, true);
      }
      pushCapsuleLimb(toLocal(0.72, 1.05, 0.05), toLocal(0.72, 2.18, 0.05), 0.032, 0.018, MAT.TECH, 12, 4);
      const hub = toLocal(0.72, 2.18, 0.09);
      for (let bl = 0; bl < 3; bl++) {
        const a = (bl / 3) * TAU + 0.2;
        pushCapsuleLimb(hub, toLocal(0.72 + Math.cos(a) * 0.28, 2.18 + Math.sin(a) * 0.28, 0.11), 0.022, 0.008, MAT.SCULPT, 10, 4, true);
      }
      pushObjTorus(0, 2.52, 0, 0.76, 0.025, Math.PI * 0.5, MAT.PORTAL);
      pushObjTorus(0, 2.52, 0, 0.64, 0.018, 0.22, MAT.EMIT);
      for (const lu of [-0.52, 0.52]) {
        pushCapsuleLimb(toLocal(lu, 2.50, 0), toLocal(lu * 0.7, 1.85, 0), 0.012, 0.008, MAT.EMIT, 8, 3);
      }
    } else if (idx === 8) {
      // 2034-2036 · Acier vert & fusion pilote: Magnetic Confinement Tokamak + 10 D-Coils + Green H2 Tanks
      // Central cryostat support base & vertical solenoid stack
      pushCapsuleLimb(toLocal(0.14, 1.05, 0), toLocal(0.14, 1.48, 0), 0.46, 0.34, MAT.TECH, 24, 5);
      pushCapsuleLimb(toLocal(0.14, 1.48, 0), toLocal(0.14, 2.38, 0), 0.18, 0.16, MAT.FIN, 18, 5, true);
      // Glowing plasma torus
      pushObjTorus(0.14, 1.94, 0, 0.52, 0.14, Math.PI * 0.5, MAT.EMIT);
      // 10 radially oriented D-shaped superconducting field coils around the torus
      for (let c = 0; c < 10; c++) {
        const a = (c / 10) * TAU;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const cr = 0.52;
        const pBot = toLocal(0.14 + ca * (cr - 0.19), 1.66, sa * (cr - 0.19));
        const pOutB = toLocal(0.14 + ca * (cr + 0.21), 1.72, sa * (cr + 0.21));
        const pOutT = toLocal(0.14 + ca * (cr + 0.21), 2.16, sa * (cr + 0.21));
        const pTop = toLocal(0.14 + ca * (cr - 0.19), 2.22, sa * (cr - 0.19));
        pushCapsuleLimb(pBot, pOutB, 0.028, 0.028, MAT.TECH, 10, 3, true);
        pushCapsuleLimb(pOutB, pOutT, 0.028, 0.028, MAT.TECH, 10, 3, true);
        pushCapsuleLimb(pOutT, pTop, 0.028, 0.028, MAT.TECH, 10, 3, true);
        pushCapsuleLimb(pTop, pBot, 0.028, 0.028, MAT.PORTAL, 10, 3, true);
      }
      // Twin Green Hydrogen (H2) electrolyzer tanks flanking left side
      for (const hd of [-0.18, 0.18]) {
        pushObjCylinder(-0.62, 1.05, 1.88, hd, 0.11, MAT.SCULPT);
        pushObjSphere(-0.62, 1.88, hd, 0.11, MAT.FIN, true);
      }
      pushCapsuleLimb(toLocal(-0.62, 1.72, -0.18), toLocal(-0.62, 1.72, 0.18), 0.024, 0.024, MAT.EMIT, 10, 4);
      pushCapsuleLimb(toLocal(-0.56, 1.56, 0), toLocal(-0.24, 1.68, 0), 0.022, 0.022, MAT.EMIT, 10, 4);
      // Bioclimatic glulam timber dome arch ribs spanning over the tokamak (matching painting 09)
      for (const rz of [-0.30, 0, 0.30]) {
        let prevArch = toLocal(-0.78, 1.05, rz);
        for (let seg = 1; seg <= 6; seg++) {
          const ang = (seg / 6) * Math.PI;
          const pt = toLocal(-Math.cos(ang) * 0.78, 1.05 + Math.sin(ang) * 1.52, rz);
          pushCapsuleLimb(prevArch, pt, 0.026, 0.026, MAT.WOOD, 10, 4);
          prevArch = pt;
        }
      }
    } else if (idx === 9) {
      // 2036-2039 · Robotique frugale & regeneration: Sculpted Solar Agro-Robot Rover + Stereo Sensor Head
      for (const wu of [-0.42, 0.42]) {
        pushCapsuleLimb(toLocal(wu, 1.19, -0.34), toLocal(wu, 1.19, 0.34), 0.035, 0.035, MAT.TECH, 12, 4);
        for (const wd of [-0.30, 0.30]) {
          const wDir = wd > 0 ? 0.08 : -0.08;
          pushCapsuleLimb(toLocal(wu, 1.19, wd), toLocal(wu, 1.19, wd + wDir), 0.135, 0.135, MAT.TECH, 20, 4, true);
          pushObjSphere(wu, 1.19, wd + wDir * 0.6, 0.06, MAT.FIN);
        }
      }
      pushCapsuleLimb(toLocal(-0.46, 1.38, 0), toLocal(0.46, 1.38, 0), 0.18, 0.21, MAT.PORTAL, 20, 6, true);
      const shPt = toLocal(0.18, 1.54, 0.06);
      const elPt = toLocal(0.32, 1.98, 0.18);
      const hdPt = toLocal(0.06, 1.66, 0.38);
      pushCapsuleLimb(shPt, elPt, 0.048, 0.036, MAT.TECH, 14, 5, true);
      pushCapsuleLimb(elPt, hdPt, 0.036, 0.028, MAT.SCULPT, 14, 5, true);
      pushObjSphere(0.06, 1.66, 0.38, 0.085, MAT.EMIT);
      // Stereo optical/acoustic sensor eye lenses
      pushCapsuleLimb(toLocal(0.01, 1.68, 0.44), toLocal(-0.01, 1.64, 0.51), 0.024, 0.024, MAT.FIN, 10, 4, true);
      pushCapsuleLimb(toLocal(0.11, 1.68, 0.44), toLocal(0.13, 1.64, 0.51), 0.024, 0.024, MAT.FIN, 10, 4, true);
      pushCapsuleLimb(toLocal(-0.28, 1.50, -0.10), toLocal(-0.28, 2.22, -0.04), 0.038, 0.028, MAT.TECH, 12, 4);
      pushCapsuleLimb(toLocal(0.08, 1.50, -0.10), toLocal(0.08, 2.22, -0.04), 0.038, 0.028, MAT.TECH, 12, 4);
      pushOrientedBox(origin, tan, w.n, -0.70, 0.56, 2.20, 2.26, -0.42, 0.30, MAT.TECH);
      pushOrientedBox(origin, tan, w.n, -0.64, 0.50, 2.26, 2.30, -0.37, 0.25, MAT.FIN);
      for (const [fu, fh] of [[-0.14, 0.22], [0.06, 0.28], [0.24, 0.20]] as const) {
        pushCapsuleLimb(toLocal(fu, 1.05, 0.38), toLocal(fu, 1.05 + fh, 0.39), 0.022, 0.012, MAT.WOOD, 10, 4);
        pushObjSphere(fu, 1.07 + fh, 0.39, 0.062, MAT.EMIT);
      }
    } else if (idx === 10) {
      // 2040-2043 · Medecine CRISPR & interfaces sans barrieres: Sculpted 3D DNA Helix + Cas9 Molecular Scissor Clamp
      for (const phase of [0, Math.PI]) {
        pushParametric(
          (u, v) => {
            const y = 1.08 + v * 1.85;
            const ang = phase + v * TAU * 1.4;
            const cu = 0.36 * Math.cos(ang);
            const cd = 0.36 * Math.sin(ang);
            const r = 0.065;
            const a = u * TAU;
            return toLocal(cu + r * Math.cos(a), y, cd + r * Math.sin(a));
          },
          18,
          36,
          phase === 0 ? MAT.PORTAL : MAT.SCULPT,
          (_u, v) => {
            const ang = phase + v * TAU * 1.4;
            return toLocal(0.36 * Math.cos(ang), 1.08 + v * 1.85, 0.36 * Math.sin(ang));
          },
        );
      }
      // Sculpted cylindrical CRISPR nucleotide base-pair rungs with center bond spheres
      for (let r = 0; r < 8; r++) {
        const y = 1.2 + r * 0.22;
        const ang = (r / 8) * TAU * 1.4;
        const cu = Math.cos(ang) * 0.34;
        const cd = Math.sin(ang) * 0.34;
        pushCapsuleLimb(toLocal(-cu, y, -cd), toLocal(cu, y, cd), 0.024, 0.024, r === 4 ? MAT.FIN : MAT.EMIT, 10, 4, true);
        pushObjSphere(0, y, 0, r === 4 ? 0.085 : 0.048, r === 4 ? MAT.FIN : MAT.EMIT);
      }
      // Molecular Cas9 Precision Editing Clamp Ring surrounding active site (y = 2.08)
      pushObjTorus(0, 2.08, 0, 0.52, 0.045, 0.35, MAT.FIN);
      // Barrier-free spiral museum ramp wrapping gently around base (matching inclusive rotunda image 11)
      let prevRamp = toLocal(-0.64, 1.06, 0);
      for (let rs = 1; rs <= 12; rs++) {
        const rf = rs / 12;
        const rAng = Math.PI + rf * Math.PI * 1.35;
        const pt = toLocal(Math.cos(rAng) * 0.64, 1.06 + rf * 0.42, Math.sin(rAng) * 0.64);
        pushCapsuleLimb(prevRamp, pt, 0.036, 0.036, MAT.WOOD, 10, 4);
        prevRamp = pt;
      }
    } else {
      // 2044-2046 · Grand Finale Diorama: Lunar South-Pole Outpost, Bioreactor, Rover & Parabolic Relay
      pushObjTorus(0, 1.07, 0, 1.98, 0.12, Math.PI * 0.5, MAT.PLINTH);
      pushObjSphere(-0.98, 1.05, -0.12, 0.68, MAT.SCULPT, true);
      pushObjTorus(-0.98, 1.08, -0.12, 0.69, 0.032, 0, MAT.TECH);
      pushObjTorus(-0.98, 1.08, -0.12, 0.69, 0.032, Math.PI * 0.5, MAT.FIN);
      pushObjSphere(0.98, 1.05, 0.14, 0.56, MAT.SCULPT, true);
      pushObjTorus(0.98, 1.08, 0.14, 0.57, 0.028, 0, MAT.TECH);
      // Closed-loop algae photobioreactor tower next to left dome
      pushObjCylinder(-1.62, 1.05, 1.92, 0.18, 0.16, MAT.PORTAL);
      pushObjTorus(-1.62, 1.48, 0.18, 0.175, 0.025, Math.PI * 0.5, MAT.EMIT);
      pushObjSphere(-1.62, 1.94, 0.18, 0.14, MAT.EMIT, true);
      // Cylindrical pressurized airlock tunnel connecting both domes
      pushCapsuleLimb(toLocal(-0.56, 1.28, -0.02), toLocal(0.56, 1.28, 0.02), 0.22, 0.22, MAT.TECH, 20, 6);
      pushObjTorus(-0.18, 1.28, 0, 0.235, 0.022, 0, MAT.EMIT);
      pushObjTorus(0.18, 1.28, 0, 0.235, 0.022, 0, MAT.EMIT);
      // Miniature 6-wheel lunar regolith exploration rover beside front airlock
      pushCapsuleLimb(toLocal(0.16, 1.20, 0.55), toLocal(0.56, 1.20, 0.55), 0.075, 0.085, MAT.SCULPT, 12, 4, true);
      for (const rwu of [0.18, 0.36, 0.54]) {
        for (const rwd of [0.46, 0.64]) {
          pushObjSphere(rwu, 1.11, rwd, 0.048, MAT.FIN);
        }
      }
      // Sculpted Parabolic Deep-Space Dish Antenna above right plateau
      pushCapsuleLimb(toLocal(0.98, 1.60, 0.14), toLocal(0.98, 1.96, 0.14), 0.06, 0.045, MAT.TECH, 12, 4);
      pushCapsuleLimb(toLocal(0.98, 1.96, 0.14), toLocal(1.18, 2.26, 0.28), 0.08, 0.34, MAT.PORTAL, 24, 6, true);
      pushCapsuleLimb(toLocal(1.06, 2.08, 0.20), toLocal(1.30, 2.42, 0.36), 0.018, 0.014, MAT.FIN, 10, 4, true);
      // Central optical lunar relay spire & dual orbital communications halos
      pushCapsuleLimb(toLocal(0, 1.32, -0.45), toLocal(0, 3.25, -0.45), 0.14, 0.055, MAT.TECH, 18, 6);
      pushObjTorus(0, 2.86, -0.45, 0.60, 0.036, 0.38, MAT.EMIT);
      pushObjTorus(0, 2.86, -0.45, 0.44, 0.028, -0.52, MAT.FIN);
      pushObjSphere(0, 3.38, -0.45, 0.17, MAT.EMIT);
      // Sleek closed-loop solar radiator wings
      pushOrientedBox(origin, tan, w.n, -2.02, -1.58, 1.38, 1.44, -0.42, 0.42, MAT.PORTAL);
      pushOrientedBox(origin, tan, w.n, 1.58, 2.02, 1.38, 1.44, -0.42, 0.42, MAT.PORTAL);
    }

    // Architectural overhead museum track-spotlight housing aimed at each exhibit
    const spotBase: Vec3 = [w.obj[0] + w.n[0] * 0.65, H - 0.14, w.obj[2] + w.n[2] * 0.65];
    const spotStemEnd: Vec3 = [w.obj[0] + w.n[0] * 0.65, H - 0.58, w.obj[2] + w.n[2] * 0.65];
    const spotLensEnd: Vec3 = [w.obj[0] + w.n[0] * 0.46, H - 0.90, w.obj[2] + w.n[2] * 0.46];
    pushCapsuleLimb(spotBase, spotStemEnd, 0.028, 0.024, MAT.TECH, 10, 4);
    pushCapsuleLimb(spotStemEnd, spotLensEnd, 0.085, 0.105, MAT.TECH, 14, 4, true);
    pushEllipsoid(spotLensEnd[0], spotLensEnd[1], spotLensEnd[2], 0.082, 0.06, 0.082, MAT.EMIT, 0, 0, 0, 12, 8);
  });

  // Floor, ceiling, sky dome, garden backdrop
  pushQuad([-14, 0, 16], [34, 0, 16], [34, 0, -108], [-14, 0, -108], [0, 1, 0], MAT.FLOOR);
  pushQuad([-14, H, -108], [14, H, -108], [14, H, 16], [-14, H, 16], [0, -1, 0], MAT.CEIL);
  pushQuad([-14, 8.25, 16], [14, 8.25, 16], [14, 8.25, -108], [-14, 8.25, -108], [0, -1, 0], MAT.SKY);
  pushQuad([34, -1, 40], [34, -1, -40], [34, 22, -40], [34, 22, 40], [-1, 0, 0], MAT.GARDEN);

  // Curved rear apse corners
  for (const side of [1, -1]) {
    let uAcc = 900 * side;
    for (let i = 0; i < 20; i++) {
      const sampleCorner = (idx: number) => {
        const ang = (idx / 20) * (Math.PI / 2);
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        return {
          x: side * (apseCorner.x + apseCorner.r * ca),
          z: apseCorner.z - apseCorner.r * sa,
          n: [-side * ca, 0, sa] as [number, number, number],
        };
      };
      const a = sampleCorner(i);
      const b = sampleCorner(i + 1);
      const uNext = uAcc + Math.hypot(a.x - b.x, a.z - b.z);
      for (const [pt, y, uVal] of [
        [a, 0, uAcc],
        [b, 0, uNext],
        [b, 7.22, uNext],
        [a, 0, uAcc],
        [b, 7.22, uNext],
        [a, 7.22, uAcc],
      ] as const) {
        meshVerts.push(pt.x, y, pt.z, pt.n[0], 0, pt.n[2], MAT.WALL, uVal);
      }
      uAcc = uNext;
    }
  }

  // Floor light-pool + contact-shadow quads beneath each 3D exhibit pedestal
  const haloVerts: number[] = [];
  for (const w of works) {
    const t = cross2D(w.n);
    const pw = (w.side ? 1.84 : 4.8) + 1.4;
    const ph = (w.side ? 1.24 : 2.7) + 1.4;
    const sw = w.side ? 1.84 : 4.8;
    const sh = w.side ? 1.24 : 2.7;
    const ptAt = (lx: number, ly: number): number[] => [
      w.obj[0] + t[0] * lx + w.n[0] * ly,
      0.014,
      w.obj[2] + t[2] * lx + w.n[2] * ly,
      lx,
      ly,
      sw,
      sh,
    ];
    for (const [u, v] of [
      [-0.5 * pw, -0.5 * ph],
      [0.5 * pw, -0.5 * ph],
      [0.5 * pw, 0.5 * ph],
      [-0.5 * pw, -0.5 * ph],
      [0.5 * pw, 0.5 * ph],
      [-0.5 * pw, 0.5 * ph],
    ] as const) {
      haloVerts.push(...ptAt(u, v));
    }
  }

  const haloVao = gl.createVertexArray();
  const haloVbo = gl.createBuffer();
  const haloCount = haloVerts.length / 7;
  gl.bindVertexArray(haloVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, haloVbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(haloVerts), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 28, 12);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 28, 20);

  const meshCount = meshVerts.length / 8;
  const meshVao = gl.createVertexArray();
  const meshVbo = gl.createBuffer();
  gl.bindVertexArray(meshVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, meshVbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(meshVerts), gl.STATIC_DRAW);
  meshVerts.length = 0;
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 32, 24);
  gl.enableVertexAttribArray(3);
  gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 32, 28);

  const quadVao = gl.createVertexArray();
  const quadVbo = gl.createBuffer();
  gl.bindVertexArray(quadVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  // Build 2D signed distance field texture for soft shadows & AO (168 x 744 covering z in [-108, 16])
  const sdfData = new Float32Array(168 * 744);
  for (let iz = 0; iz < 744; iz++) {
    for (let ix = 0; ix < 168; ix++) {
      const px = -14 + ((ix + 0.5) / 168) * 28;
      const pz = -108 + ((iz + 0.5) / 744) * 124;
      let d = 1e9;
      for (const b of solidBoxes) {
        const dx = Math.abs(px - (b[0] + b[1]) / 2) - (b[1] - b[0]) / 2;
        const dz = Math.abs(pz - (b[2] + b[3]) / 2) - (b[3] - b[2]) / 2;
        const bd =
          Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) +
          Math.min(Math.max(dx, dz), 0);
        if (bd < d) d = bd;
      }
      for (const side of [1, -1]) {
        if (hasWall(side, pz)) {
          const w = wallAt(side, Math.max(-104, Math.min(12, pz)));
          d = Math.min(d, (wallX(side, pz) - side * px) / w.l);
        }
      }
      for (const rk of rockColumns) {
        d = Math.min(d, Math.hypot(px - rk[0], pz - rk[1]) - rk[2]);
      }
      d = Math.min(
        d,
        Math.hypot(px - SECRET_VAULT_POS[0], pz - SECRET_VAULT_POS[1]) - 0.72,
      );
      if (Math.abs(px) > apseCorner.x && pz < apseCorner.z) {
        d = Math.min(
          d,
          apseCorner.r - Math.hypot(Math.abs(px) - apseCorner.x, pz - apseCorner.z),
        );
      }
      sdfData[iz * 168 + ix] = d;
    }
  }

  const sdfTex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D, sdfTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, 168, 744, 0, gl.RED, gl.FLOAT, sdfData);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.activeTexture(gl.TEXTURE0);

  const compileProgram = (vsSrc: string, fsSrc: string): WebGLProgram => {
    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(sh));
      }
      return sh;
    };
    const prog = gl.createProgram()!;
    const vs = compile(gl.VERTEX_SHADER, vsSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(prog));
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return prog;
  };

  const getUniforms = <T extends string>(
    prog: WebGLProgram,
    names: readonly T[],
  ): Record<T, WebGLUniformLocation | null> => {
    const out = {} as Record<T, WebGLUniformLocation | null>;
    for (const name of names) {
      out[name] = gl.getUniformLocation(prog, name);
    }
    return out;
  };

  const ocGlsl = oculi
    .map((o) => `vec4(${o.map((v) => v.toFixed(2)).join(",")})`)
    .join(",");

  const archProg = compileProgram(
    `#version 300 es
    precision highp float;
    layout(location=0) in vec3 a_p;
    layout(location=1) in vec3 a_n;
    layout(location=2) in float a_m;
    layout(location=3) in float a_u;
    uniform mat4 u_vp;
    uniform float u_my;
    out vec3 v_p;
    out vec3 v_n;
    out float v_u;
    flat out int v_m;
    void main(){
      v_p=a_p; v_n=a_n; v_u=a_u; v_m=int(a_m+.5);
      gl_Position=u_vp*vec4(a_p.x,a_p.y*u_my,a_p.z,1.);
    }`,
    `#version 300 es
    precision highp float;
    in vec3 v_p; in vec3 v_n; in float v_u; flat in int v_m;
    out vec4 o;
    uniform sampler2D u_sdf, u_refl;
    uniform vec3 u_eye;
    uniform vec2 u_res;
    uniform float u_my, u_fade, u_q, u_time;
    const float H=${H.toFixed(2)};
    const vec4 OC[4]=vec4[4](${ocGlsl});
    const vec3 L=normalize(vec3(.72,.66,.34)), L2=normalize(vec3(-.74,.86,.3));
    const vec3 SUN=${sunGlsl}, SKY=${skyGlsl}, BOUNCE=${bounceGlsl};
    float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float a=.5,v=0.; for(int i=0;i<3;i++){ v+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; a*=.5; } return v; }
    float sdf(vec2 q){ return texture(u_sdf,vec2((q.x+14.)/28.,(q.y+108.)/124.)).r; }
    float ov(vec2 q){ float m=9.; for(int i=0;i<4;i++) m=min(m,length((q-OC[i].xy)/OC[i].zw)); return m; }
    float g_w=0.;
    float mull(vec2 q){ vec2 a=vec2(.82,.57); float u=abs(fract(dot(q,a)/1.75)-.5)*1.75, v=abs(fract(dot(q,vec2(-a.y,a.x))/5.2)-.5)*5.2, w=.022+g_w; return mix(smoothstep(.047-w,.047+w,min(u,v)),.92,smoothstep(.1,.42,g_w)); }
    float roofLight(vec3 p,vec3 d){ vec2 r=p.xz+d.xz/d.y*(H+.6-p.y); float e=ov(r), b=.025+(H-p.y)*.008; float a=1.-smoothstep(1.-b,1.+b,e); if(a<.002) return 0.;
      return a*(.62+.38*smoothstep(.34,.58,fbm(r*.85+4.)))*mull(r); }
    float roofBeamFast(vec3 p,vec3 d){ vec2 r=p.xz+d.xz/d.y*(H+.6-p.y); float e=ov(r), b=.04+(H-p.y)*.01; float a=1.-smoothstep(1.-b,1.+b,e); if(a<.004) return 0.;
      return a*mull(r); }
    float wideLight(vec3 p,vec3 d){ vec2 r=p.xz+d.xz/d.y*(H+.6-p.y); float e=ov(r), b=.05+(H-p.y)*.012; float a=1.-smoothstep(1.-b,1.+b,e); if(a<.002) return 0.;
      float bars=smoothstep(.18,.5,abs(sin(dot(r,vec2(.82,.57))*1.05))); return a*bars*(.6+.4*smoothstep(.34,.6,fbm(r*.7+4.))); }
    float glassLight(vec3 p){ float t=(11.-p.x)/L.x; if(t<0.) return 0.; vec3 q=p+L*t; if(q.z>12.||q.z<-4.||q.y>H) return 0.;
      float f=abs(fract((q.z+3.7)/.7+.5)-.5)*.7, b=abs(fract((q.z+4.)/3.2+.5)-.5)*3.2, y=abs(q.y-2.9);
      return smoothstep(.1-g_w,.17+g_w,f)*smoothstep(.06-g_w,.1+g_w,b)*smoothstep(.04-g_w,.08+g_w,y); }
    float shadow(vec3 p){ float r=1.,t=.06; for(int i=0;i<8;i++){ vec3 q=p+L*t; if(q.y>H||q.x>11.) break; float d=sdf(q.xz); r=min(r,8.*d/t); if(r<.01) return 0.; t+=clamp(d,.12,.95); } return clamp(r,0.,1.); }
    float caster(vec3 p,vec2 c,float rad,float top){ vec2 l=L.xz; float t=dot(c-p.xz,l)/dot(l,l); if(t<0.) return 1.; vec3 q=p+L*t; if(q.y>top) return 1.; float soft=.12+t*.06; return smoothstep(rad-soft,rad+soft,length(q.xz-c)); }
    vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
    vec3 finish(vec3 c){ c=aces(c*.9); c=mix(c,c*c*(3.-2.*c),.34); c=pow(c,vec3(1./2.2));
      c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.; return mix(${fadeGlsl},c,u_fade); }
    void main(){
      vec3 p=v_p, n=normalize(v_n); if(u_my<0. && p.y<.002) discard;
      g_w=min(length(fwidth(p))*.7,.8); float fineK=1.-smoothstep(.012,.05,g_w);
      if(v_m==2 && ov(p.xz)<1.42) discard;
      if(v_m==9){
        vec2 q=p.xz;
        ${
          isFuturistic
            ? `vec3 s=mix(vec3(.02,.04,.11),vec3(.08,.18,.34),smoothstep(.2,.85,fbm(q*.12+2.)));
        float aur=smoothstep(.48,.82,fbm(q*.22+vec2(3.,1.)));
        s+=mix(vec3(.06,.35,.48),vec3(.78,.60,.22),vn(q*.35))*aur*.55;
        vec2 st=floor(q*3.6); float sp=h21(st);
        float star=smoothstep(.972,.998,sp)*smoothstep(.45,.05,length(fract(q*3.6)-.5));
        s+=vec3(.92,.96,1.)*star*2.2;
        s=mix(vec3(.03,.04,.07),s*1.2,mull(q));`
            : `vec3 s=mix(vec3(.62,.8,1.05),vec3(1.5,1.55,1.6),smoothstep(.42,.74,fbm(q*.13+2.)));
        float leaf=smoothstep(.56-g_w*.4,.62+g_w*.4,fbm(q*.95+vec2(1.,7.))+.17*sin(q.x*.33+q.y*.2)); vec3 lc=mix(vec3(.52,.5,.14),vec3(1.15,.98,.42),vn(q*5.));
        s=mix(s,lc,leaf*.92); s=mix(vec3(.08,.07,.06),s*1.25,mull(q));`
        }
        o=vec4(finish(s),1.); return;
      }
      if(v_m==12){
        float y=p.y;
        ${
          isFuturistic
            ? `vec3 s=mix(vec3(.05,.10,.22),vec3(.015,.03,.09),clamp(y/18.,0.,1.));
        float moonD=length(vec2(p.z-3.5,y-13.2));
        float moon=1.-smoothstep(2.4,2.58,moonD);
        float crater=fbm(vec2(p.z,y)*.9);
        s=mix(s,vec3(1.25,1.06,.56)*(.85+.25*crater),moon);
        s+=vec3(.35,.28,.12)*exp(-moonD*.35)*.45;
        float skyGlow=exp(-abs(y-1.2)*.35); s+=vec3(.08,.26,.42)*skyGlow*.55;
        float bTop=5.2+2.6*sin(p.z*.31)+1.4*cos(p.z*.73);
        float b=(1.-step(bTop,y))*step(-16.,-abs(p.z-2.)+1.);
        vec3 bld=vec3(.04,.07,.15);
        float win=step(.88,h21(floor(vec2(p.z*2.6,y*2.2))));
        bld+=mix(vec3(.18,.78,.95),vec3(.98,.80,.36),step(.55,h21(floor(vec2(p.z,y)))))*win*.9;
        s=mix(s,bld,b);`
            : `vec3 s=mix(vec3(1.25,1.3,1.32),vec3(.55,.76,1.02),clamp(y/15.,0.,1.));
        vec3 bld=vec3(1.25,1.14,.98)*(.86+.14*step(.5,fract(p.z*.42))); float b=(1.-step(4.6+1.4*sin(p.z*.19),y))*step(-9.,-abs(p.z-14.)+1.); s=mix(s,bld,b);
        float tr=smoothstep(.5,.6,fbm(vec2(p.z*.2,y*.24)+3.)+(3.4-y)*.1+.08*sin(p.z*.4)); vec3 tc=mix(vec3(.3,.34,.13),vec3(.86,.78,.34),vn(vec2(p.z,y)*1.6));
        s=mix(s,tc,tr); s=mix(s,vec3(1.18,1.05,.86),smoothstep(.6,.1,y));`
        }
        o=vec4(finish(s),1.); return;
      }
      // Distinct per-epoch architectural palette, surface motif & material evolution (2006 -> 2046)
      vec3 epWall=${wallCol};
      vec3 epFloor=${floorCol};
      vec3 epStone=${stoneCol};
      vec3 epAccent=${accentCol};
      vec3 epShaft=${shaftGlsl};
      int epIdx=3;
      if(p.z>-18.05){ epIdx=0; }
      else if(p.z>-46.05){ epIdx=1; }
      else if(p.z>-74.05){ epIdx=2; }
      else { epIdx=3; }
      ${
        isFuturistic
          ? `if(epIdx==0){
        epWall=vec3(.62,.54,.43);
        epFloor=vec3(.20,.14,.09);
        epStone=vec3(.68,.60,.50);
        epAccent=vec3(.96,.62,.16);
        epShaft=vec3(1.,.88,.64);
      }else if(epIdx==1){
        epWall=vec3(.22,.32,.50);
        epFloor=vec3(.07,.12,.22);
        epStone=vec3(.38,.52,.72);
        epAccent=vec3(.22,.78,.98);
        epShaft=vec3(.50,.88,1.);
      }else if(epIdx==2){
        epWall=vec3(.26,.43,.37);
        epFloor=vec3(.08,.15,.12);
        epStone=vec3(.44,.62,.52);
        epAccent=vec3(.28,.88,.54);
        epShaft=vec3(.74,1.,.78);
      }else{
        epWall=vec3(.52,.60,.78);
        epFloor=vec3(.06,.09,.19);
        epStone=vec3(.70,.78,.94);
        epAccent=vec3(.96,.80,.36);
        epShaft=vec3(.72,.92,1.);
      }`
          : ""
      }
      vec3 alb=epWall; float gloss=0.; vec3 glow=vec3(0.);
      float specMat=0.; float roughMod=1.;
      vec3 tb=normalize(abs(n.y)<.9?cross(vec3(0.,1.,0.),n):vec3(1.,0.,0.));
      vec3 bb=cross(n,tb);
      if(v_m==0||v_m==3){
        vec2 w=vec2(abs(v_u)>.5?v_u:p.x+p.z,p.y);
        float row=floor(w.y/.92); vec2 c=vec2(w.x/1.84+.5*mod(row,2.),w.y/.92); vec2 id=floor(c), f=fract(c);
        float tone=h21(id*.137+1.3); float jt=min(min(f.x,1.-f.x)*1.84,min(f.y,1.-f.y)*.92);
        float pore=fbm(w*vec2(5.5,9.5)+tone*7.);
        float stoneG=fbm(w*vec2(1.4,6.)+tone*9.);
        alb*=(.94+.10*tone)*(.90+.18*stoneG);
        alb*=mix(1.,.96+.07*smoothstep(.38,.72,pore),fineK);
        alb*=mix(1.,mix(.72,1.,smoothstep(0.,.014+g_w*.8,jt)),mix(.35,1.,fineK));
        // Subtle physical travertine relief bump (main pass & nearby surfaces only)
        if(fineK > 0.05 && u_my > 0.){
          float poreX=fbm((w+vec2(.025,0.))*vec2(5.5,9.5)+tone*7.);
          float poreY=fbm((w+vec2(0.,.025))*vec2(5.5,9.5)+tone*7.);
          n=normalize(n-(tb*(poreX-pore)+bb*(poreY-pore))*1.6*fineK);
        }
        // Architectural museum skirting baseboard (y < 0.20) & upper crown cornice cove (y > 6.86)
        if(v_m==0 && p.x<11.1){
          float sk=1.-smoothstep(.16,.21,p.y);
          float skLip=exp(-abs(p.y-.20)*52.);
          alb=mix(alb,epFloor*.75,sk*.72);
          alb=mix(alb,epAccent*.7,skLip*.45);
          float cov=smoothstep(6.82,6.96,p.y);
          alb=mix(alb,alb*.80,cov*.55);
          glow+=epShaft*smoothstep(6.92,7.18,p.y)*.08;
        }
        ${
          isFuturistic
            ? `if(v_m==0){
          if(epIdx==0){
            // Vintage framed oak wainscoting dado + brushed brass rail + linen plaster above
            float dado=1.-smoothstep(1.06,1.12,p.y);
            float rail=exp(-abs(p.y-1.12)*36.);
            float slat=abs(fract(w.x*3.2)-.5);
            float panelU=abs(fract(w.x*.85)-.5);
            float panelV=abs((p.y-.62)/.36);
            float mldg=exp(-abs(max(panelU/.40,panelV)-.86)*28.)*dado;
            float wGrain=fbm(vec2(w.x*3.2,p.y*16.));
            vec3 woodDado=vec3(.28,.17,.09)*(.84+.30*wGrain)*mix(.76,1.,smoothstep(0.,.04,slat));
            woodDado*=1.-mldg*.35;
            alb=mix(alb,woodDado,dado);
            alb=mix(alb,epAccent*.95,rail*.9);
            specMat=max(specMat,max(rail*.9,dado*.35));
            // Fine woven museum linen weave on upper plaster
            float weave=(sin(w.x*38.)*sin(w.y*38.))*.03*fineK*(1.-dado);
            alb*=1.+weave;
          }else if(epIdx==1){
            // Board-formed fluted acoustic concrete ribs with real vertical bump
            float phase=w.x*11.;
            float rib=smoothstep(.15,.85,abs(sin(phase)));
            float dRib=cos(phase)*sign(sin(phase));
            n=normalize(n-tb*dRib*.14*fineK);
            float rev=exp(-abs(fract(w.y/1.84)-.5)*75.);
            alb*=mix(.84,1.08,rib);
            alb=mix(alb,epStone*1.2,rev*.55);
            specMat=max(specMat,rev*.6);
          }else if(epIdx==2){
            // Rammed earth organic horizontal geological strata + sandstone relief
            float strataP=p.y*5.6+fbm(w*1.4)*3.2;
            float strata=sin(strataP)*.5+.5;
            alb*=mix(.84,1.10,strata);
            n=normalize(n-bb*cos(strataP)*.10*fineK);
          }else{
            // Chamfered aerospace ceramic & anodized hull plates with beveled seams
            float pat=fract(w.x*.42+abs(fract(w.y*.45)-.5)*.32)-.5;
            float hull=abs(pat);
            float seam=1.-smoothstep(.008,.025,hull);
            alb=mix(alb,epStone*1.12,smoothstep(.12,.22,hull)*.35);
            n=normalize(n-tb*sign(pat)*(1.-smoothstep(.0,.06,hull))*.16*fineK);
            glow+=epAccent*seam*.24;
            specMat=.35;
          }
        }
        if(v_m==3){ alb=mix(epStone,epAccent,.24); glow=epAccent*.24; specMat=.45; }`
            : `if(v_m==0){
          float weave=(sin(w.x*34.)*sin(w.y*34.))*.025*fineK;
          alb*=1.+weave;
        }`
        }
      }
      else if(v_m==1){
        if(p.x>11.15){
          alb=${isFuturistic ? "vec3(.24,.32,.48)" : "vec3(.86,.76,.6)"}*(.84+.24*fbm(p.xz*.7));
          float g=abs(fract(p.x/1.6+.5)-.5)*1.6;
          alb*=mix(1.,mix(.76,1.,smoothstep(0.,.02+g_w,g)),mix(.3,1.,fineK));
        } else {
          float f=fbm(p.xz*.42);
          alb=epFloor*(.88+.24*f);
          float jointMask=0.;
          // Brushed brass/metal threshold inlays beneath the 3 epoch doorways
          float doorZDist=min(min(abs(p.z+18.),abs(p.z+46.)),abs(p.z+74.));
          float thresh=1.-smoothstep(.34,.42,doorZDist);
          float threshGroove=sin(p.x*22.)*.06;
          ${
            isFuturistic
              ? `if(epIdx==0){
            // Staggered herringbone oak parquet + classic museum crimson runner carpet
            float cellX=floor(p.x*1.6), cellZ=floor(p.z*1.6);
            float alt=mod(cellX+cellZ,2.);
            vec2 pq=alt<.5?vec2(p.x+p.z,p.x-p.z):vec2(p.x-p.z,p.x+p.z);
            pq*=1.55;
            float strip=fract(pq.x*2.);
            float endSeam=fract(pq.y*.65);
            float edge=min(min(strip,1.-strip),min(endSeam,1.-endSeam)*.65);
            float plank=h21(floor(vec2(pq.x*2.,pq.y*.65)));
            float grain=fbm(vec2(pq.x*4.5,pq.y*22.)+plank*5.);
            alb=vec3(.25,.15,.085)*(.76+.36*plank+.20*grain)*mix(.74,1.,smoothstep(0.,.045,edge));
            n=normalize(n+vec3(cos(pq.x*12.56)*(1.-smoothstep(.0,.05,edge)),0.,sin(pq.y*4.08)*(1.-smoothstep(.0,.05,edge)))*.08*fineK);
            jointMask=1.-smoothstep(.0,.05,edge);
            // Woven crimson museum gallery carpet runner down center aisle
            float crp=1.-smoothstep(1.36,1.42,abs(p.x));
            float trim=smoothstep(1.26,1.31,abs(p.x))*(1.-smoothstep(1.35,1.38,abs(p.x)));
            float weaveC=(fbm(p.xz*28.)-.5)*.22+(sin(p.x*75.)*sin(p.z*75.))*.05;
            vec3 carpetCol=mix(vec3(.26,.045,.065),vec3(.78,.58,.20),trim)*(1.+weaveC);
            float crpMask=crp*smoothstep(11.,9.5,p.z)*smoothstep(-17.4,-16.8,p.z);
            alb=mix(alb,carpetCol,crpMask);
            roughMod=mix(roughMod,0.12,crpMask);
          }else if(epIdx==1){
            // Dark basalt-slate terrazzo tiles with quartz sparkle + brushed titanium joints
            vec2 tc=fract(p.xz*.55);
            float tj=min(min(tc.x,1.-tc.x),min(tc.y,1.-tc.y));
            float tLine=1.-smoothstep(.008,.024,tj);
            float flecks=smoothstep(.64,.88,vn(p.xz*34.))+smoothstep(.76,.94,vn(p.xz*58.+7.))*.6;
            alb=mix(alb,epStone*.48,flecks*.28);
            alb=mix(alb,vec3(.22,.28,.38),tLine*.7);
            float gx=abs(fract(p.x*.5)-.5), gz=abs(fract(p.z*.5)-.5);
            float grid=(1.-smoothstep(.008,.024,min(gx,gz)))*smoothstep(5.5,1.5,abs(p.x));
            glow+=epAccent*grid*.15;
            jointMask=tLine;
          }else if(epIdx==2){
            // Honed limestone courtyard flagstones with moss-tinted mortar joints
            vec2 gp=fract(p.xz*.48+vec2(.15*floor(p.z*.48),0.));
            float tj=min(min(gp.x,1.-gp.x),min(gp.y,1.-gp.y));
            float grout=1.-smoothstep(.012,.042,tj);
            float trav=fbm(p.xz*4.2);
            alb*=mix(.86,1.12,trav);
            alb=mix(alb,vec3(.11,.28,.17),grout*.72);
            jointMask=grout;
          }else{
            // Satin-matte graphite & brass/cyan geometric museum floor tiles
            float qx=abs(fract(p.x*.65+p.z*.25)-.5), qz=abs(fract(p.z*.65-p.x*.25)-.5);
            float seamD=min(qx,qz);
            float hexLine=(1.-smoothstep(.008,.022,seamD))*smoothstep(6.2,1.5,abs(p.x));
            float plateVar=h21(floor(vec2(p.x*.65+p.z*.25,p.z*.65-p.x*.25)));
            alb*=.86+.22*plateVar;
            glow+=mix(vec3(.22,.82,1.),epAccent,.5)*hexLine*.22;
            jointMask=1.-smoothstep(.0,.028,seamD);
          }`
              : `vec2 tc=fract(p.xz*.52);
          float tj=min(min(tc.x,1.-tc.x),min(tc.y,1.-tc.y));
          float grout=1.-smoothstep(.008,.024,tj);
          float flecks=smoothstep(.66,.90,vn(p.xz*36.));
          alb*=mix(1.,.90,flecks*.18);
          alb=mix(alb,alb*.72,grout*.65);
          jointMask=grout;`
          }
          if(abs(p.x)<2.25){
            vec3 metalThresh=mix(vec3(.34,.28,.18),epStone*.7,float(epIdx>0))*(1.+threshGroove);
            alb=mix(alb,metalThresh,thresh*.85);
            roughMod=mix(roughMod,1.25,thresh);
          }
          float near=1.-smoothstep(4.,13.,length(u_eye-p));
          if(near > 0.02 && u_my > 0.){
            float sp=fbm(p.xz*19.), sp2=fbm(p.xz*33.+3.);
            alb*=1.+near*(.06*smoothstep(.50,.70,sp)-.05*smoothstep(.56,.72,sp2));
          }
          gloss=(1.-jointMask*.82)*roughMod;
        }
      }
      else if(v_m==2){
        // Coffered architectural concrete/acoustic ceiling bays
        vec2 cf=fract(p.xz/3.6);
        float cEdge=min(min(cf.x,1.-cf.x),min(cf.y,1.-cf.y));
        float coffer=smoothstep(.04,.12,cEdge);
        float cNoise=fbm(p.xz*2.8);
        alb=epWall*mix(.86,1.06,coffer)*(.92+.14*cNoise);
      }
      else if(v_m==4){ alb=${frameCol}*(.78+.44*fbm(vec2(p.x+p.z,p.y)*vec2(3.,48.))); }
      else if(v_m==5){
        // Rich woven fabric / hammered patina accent
        float pat=fbm(vec2(p.x*18.,p.z*18.+p.y*12.));
        alb=epAccent*(.58+.36*pat);
        specMat=.55;
      }
      else if(v_m==6){ vec2 w=vec2(atan(n.z,n.x)*1.5+p.x*.2,p.y); float e=.035; float hA=fbm(w*1.5)+.42*fbm(w*5.2), hX=fbm((w+vec2(e,0.))*1.5)+.42*fbm((w+vec2(e,0.))*5.2), hY=fbm((w+vec2(0.,e))*1.5)+.42*fbm((w+vec2(0.,e))*5.2);
        vec3 t=normalize(cross(vec3(0.,1.,0.),n)); n=normalize(n-(t*(hX-hA)+vec3(0.,1.,0.)*(hY-hA))/e*.26); alb=epStone*(.48+.60*hA); }
      else if(v_m==7){ float riser=1.-abs(n.y); float rPulse=.88+.12*sin(u_time*1.4); alb=epWall*(.84+.2*abs(n.y)); glow=${isFuturistic ? "epAccent*pow(riser,2.0)*1.35*rPulse" : "vec3(1.,.72,.42)*pow(riser,3.)*.95"}; }
      else if(v_m==8){
        // Museum Carrara / alabaster marble with multi-octave veins & crystal grain bump
        vec2 mp=vec2(p.x+p.z*1.2,p.y*1.3);
        float warp=fbm(mp*2.2);
        float vein=abs(sin((mp.x+mp.y*.6)*3.2+warp*5.5));
        float fineVein=abs(fbm(mp*7.5)-.5);
        float cGrain=fbm(mp*24.);
        alb=epStone*(.84+.20*fbm(mp*1.5))*mix(.76,1.06,smoothstep(.04,.22,vein))*mix(.90,1.02,smoothstep(.0,.035,fineVein));
        n=normalize(n+(tb*(cGrain-.5)+bb*(vein-.5))*.12*fineK);
        specMat=.42;
      }
      else if(v_m==10){
        // Cast museum bronze with warm brushed micro-grain & subtle oxidized patina
        float br=fbm(vec2((p.x+p.z)*14.,p.y*36.));
        alb=mix(${isFuturistic ? "vec3(.11,.085,.055)" : "vec3(.045,.035,.028)"},vec3(.24,.18,.10),br*.55);
        specMat=.72;
      }
      else if(v_m==11){
        // Burnished brushed museum brass / champagne metal
        float br=fbm(vec2(p.z*22.+p.x*14.,p.y*2.));
        alb=epAccent*(.86+.32*br); glow=epAccent*.38;
        specMat=.88;
      }
      else if(v_m==13){
        // Honed Travertine / Limestone museum pedestals + brushed reveal band
        vec2 mp=p.xz*1.6+vec2(p.y*.8,p.y*1.4);
        float pores=fbm(mp*8.);
        float strata=fbm(vec2(p.x+p.z,p.y*3.2));
        float band=exp(-abs(p.y-.90)*56.);
        alb=epStone*(.88+.22*strata)*mix(.93,1.04,pores);
        alb=mix(alb,epAccent*.85,band*.42);
        n=normalize(n+(tb*(pores-.5)+bb*(strata-.5))*.10*fineK);
        specMat=.28;
      }
      else if(v_m==14){
        // Satin carved walnut & oak wood cathedral rings
        vec2 w=vec2(p.x+p.z,p.y);
        float ring=sin(fbm(w*vec2(2.6,8.))*9.+w.x*3.5)*.5+.5;
        float fiber=fbm(vec2(w.x*6.,w.y*32.));
        alb=mix(vec3(.22,.12,.06),vec3(.38,.22,.11),ring*.65+fiber*.35);
        n=normalize(n+tb*(fiber-.5)*.11*fineK);
        specMat=.24;
      }
      else if(v_m==15){
        // Brushed anodized titanium chassis & precision machined seams
        vec2 w=vec2(p.x+p.z,p.y);
        float seam=1.-smoothstep(.008,.026,abs(fract(w.y*1.4)-.5));
        float brush=fbm(vec2(w.x*28.,w.y*5.));
        alb=mix(vec3(.07,.10,.16),epStone,.26)*(.84+.28*brush);
        n=normalize(n+bb*(brush-.5)*.10*fineK);
        glow+=epAccent*seam*.08;
        specMat=.68;
      }
      else if(v_m==16){
        float livePulse=1.;
        if(epIdx==0){ livePulse=.84+.16*sin(p.y*42.-u_time*7.); }
        else if(epIdx==1){ livePulse=.78+.22*sin(u_time*2.6+p.y*4.); }
        else if(epIdx==2){ livePulse=.84+.16*sin(u_time*1.6+p.x*2.+p.z); }
        else { livePulse=.78+.22*sin(u_time*3.+p.z*.5+p.y*2.2); }
        alb=epAccent*1.25*livePulse;
        glow=epAccent*1.35*livePulse;
      }
      float d0=sdf(p.xz+n.xz*.5);
      float ao= n.y>.5 ? smoothstep(-.02,1.1,sdf(p.xz)) : n.y<-.5 ? smoothstep(-.02,1.8,sdf(p.xz)) : clamp(d0/.5,0.,1.)*smoothstep(-.1,.7,p.y)*smoothstep(-.1,.8,H-p.y);
      if(v_m>=6 && v_m<=8 || v_m>=13) ao=.72+.28*smoothstep(0.,1.2,p.y);
      ao=${isFuturistic ? ".58+.42*ao" : ".36+.64*ao"};
      if(v_m==1&&p.x<11.){ ao*=mix(.58,1.,smoothstep(2.35,2.75,length(p.xz-vec2(.5,-9.5))))*mix(.58,1.,smoothstep(2.25,2.65,length(p.xz-vec2(0.,-32.))))*mix(.58,1.,smoothstep(2.35,2.75,length(p.xz-vec2(0.,-60.)))); }
      float pool=1.-smoothstep(.72,2.3,ov(p.xz));
      vec3 amb=mix(BOUNCE,SKY,n.y*.5+.5)*(${isFuturistic ? ".64" : ".43"}+.4*pool)*ao;
      float ndl=max(dot(n,L),0.), s=0.;
      if(ndl>0.){
        s=max(roofLight(p,L),glassLight(p));
        if(s>.004 && u_my>0.){
          s*=shadow(p+n*.05);
          if(v_m!=8) s*=caster(p,vec2(.5,-9.5),1.1,5.4)*caster(p,vec2(0.,-32.),1.15,3.4)*caster(p,vec2(0.,-60.),1.15,4.5);
        }
      }
      // Soft marble/skin subsurface wrap lighting on sculpted statues
      float lightTerm=v_m==8?max((dot(n,L)+.32)/1.32,0.)*max(s,.35):ndl*s;
      vec3 c=alb*(amb+SUN*lightTerm*.68);
      if(n.x<-.5 && v_m!=4){ c+=alb*epShaft*wideLight(p,L2)*max(dot(n,L2),0.)*1.9; }
      vec3 V=normalize(u_eye*vec3(1.,u_my,1.)-vec3(p.x,p.y*u_my,p.z));
      if(specMat>0.01){
        vec3 Hvec=normalize(L+V);
        float specPow=v_m==13?18.:(v_m==8?26.:(v_m==10||v_m==11?36.:24.));
        float specGain=specMat*.52;
        vec3 specCol=(v_m==5||v_m==10||v_m==11)?epAccent:epStone;
        c+=specCol*pow(max(dot(n,Hvec),0.),specPow)*specGain;
      }
      c+=glow;
      if(gloss>.05 && u_my>0.){
        vec2 uv=gl_FragCoord.xy/u_res; float dist=length(u_eye-p);
        float wob=(vn(p.xz*2.2)-.5)*.0045;
        vec3 r=pow(texture(u_refl,uv+vec2(wob,wob*.6)).rgb,vec3(2.2));
        c=mix(c,r,(${isFuturistic ? ".10+.52" : ".055+.5"}*pow(1.-max(V.y,0.),4.2))*clamp(gloss,0.,1.));
      }
      float dist=length(u_eye-p); c=mix(c,${fogGlsl},(1.-exp(-dist*.0066))*.24);
      if(u_q>.62 && u_my>0.){ g_w=.04; vec3 ro=u_eye, rd=(p-ro)/dist; float span=min(dist,20.), st=span/4., a=0.;
        float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        for(int i=0;i<4;i++){ vec3 q=ro+rd*(float(i)+j)*st; a+=roofBeamFast(q,L); }
        c+=epShaft*a*.25*(span/20.)*${isFuturistic ? ".20" : ".13"}; }
      o=vec4(finish(c),1.);
    }`,
  );
  const archUni = getUniforms(archProg, [
    "u_vp",
    "u_my",
    "u_sdf",
    "u_refl",
    "u_eye",
    "u_res",
    "u_fade",
    "u_q",
    "u_time",
  ]);

  const quadVs = `#version 300 es
    precision highp float;
    layout(location=0) in vec2 a_q;
    uniform mat4 u_vp;
    uniform vec3 u_c,u_r,u_u;
    uniform float u_my;
    out vec2 v;
    out float v_y;
    void main(){
      v=a_q*.5+.5;
      vec3 p=u_c+a_q.x*u_r+a_q.y*u_u;
      v_y=p.y;
      gl_Position=u_vp*vec4(p.x,p.y*u_my,p.z,1.);
    }`;

  const workProg = compileProgram(
    quadVs,
    `#version 300 es
    precision highp float;
    in vec2 v; in float v_y;
    uniform sampler2D u_t;
    uniform vec2 u_cover,u_inset;
    uniform float u_fade,u_my;
    uniform vec3 u_mount;
    out vec4 o;
    void main(){
      if(u_my<0. && v_y<.002) discard;
      vec2 e=(v-.5)/(.5-u_inset); vec2 b=abs(e)-1.;
      float bev=max(b.x*(.5-u_inset.x),b.y*(.5-u_inset.y));
      float aa=max(fwidth(bev),.0004);
      vec3 pic=texture(u_t,clamp(e,-1.,1.)*.5*u_cover+.5).rgb*(.97+.05*(1.-dot(e,e)*.3));
      vec3 mnt=u_mount*(.94+.06*v.y)*mix(.76,1.,smoothstep(0.,max(.006,aa*2.),bev));
      vec3 c=u_inset.x>0.?mix(pic,mnt,smoothstep(-aa,aa,bev)):pic;
      o=vec4(mix(${fadeGlsl},c,u_fade),1.);
    }`,
  );
  const workUni = getUniforms(workProg, [
    "u_vp",
    "u_c",
    "u_r",
    "u_u",
    "u_my",
    "u_t",
    "u_cover",
    "u_inset",
    "u_fade",
    "u_mount",
  ]);

  const haloProg = compileProgram(
    `#version 300 es
    precision highp float;
    layout(location=0) in vec3 a_p;
    layout(location=1) in vec2 a_l;
    layout(location=2) in vec2 a_s;
    uniform mat4 u_vp;
    out vec2 v_l;
    out vec2 v_s;
    void main(){ v_l=a_l; v_s=a_s; gl_Position=u_vp*vec4(a_p,1.); }`,
    `#version 300 es
    precision highp float;
    in vec2 v_l; in vec2 v_s;
    uniform float u_fade;
    out vec4 o;
    float box(vec2 p,vec2 b){ vec2 d=abs(p)-b; return length(max(d,0.))+min(max(d.x,d.y),0.); }
    void main(){
      vec2 p=v_l, u_size=v_s;
      float sh=(1.-smoothstep(-.02,.18,box(p+vec2(0.,.06),u_size*.5)))*.3;
      float r=length(p*vec2(.82,1.)/(u_size*.5+.75));
      float pool=pow(max(1.-r,0.),1.8)*.16*u_fade;
      o=vec4(${haloGlsl}*pool*(1.-sh),sh*u_fade);
    }`,
  );
  const haloUni = getUniforms(haloProg, ["u_vp", "u_fade"]);

  const textProg = compileProgram(
    quadVs,
    `#version 300 es
    precision highp float;
    in vec2 v;
    uniform sampler2D u_t;
    uniform vec2 u_span;
    uniform float u_fade;
    out vec4 o;
    void main(){
      vec4 t=texture(u_t,vec2(mix(u_span.x,u_span.y,v.x),1.-v.y));
      o=t*u_fade;
    }`,
  );
  const textUni = getUniforms(textProg, [
    "u_vp",
    "u_c",
    "u_r",
    "u_u",
    "u_my",
    "u_t",
    "u_fade",
    "u_span",
  ]);

  // Period-specific sliding portal doors (vintage -> bio -> futuristic robotic airlock)
  const doorProg = compileProgram(
    quadVs,
    `#version 300 es
    precision highp float;
    in vec2 v; in float v_y;
    uniform vec3 u_accent;
    uniform float u_fade, u_my, u_side, u_open, u_doorIdx, u_time;
    out vec4 o;
    void main(){
      if(u_my<0. && v_y<.002) discard;
      float edgeX=min(v.x,1.-v.x);
      float edgeY=min(v.y,1.-v.y);
      float border=1.-smoothstep(.016,.040,min(edgeX,edgeY));
      float seamEdge=u_side<0. ? 1.-v.x : v.x;
      float seam=exp(-seamEdge*24.)*.95;
      vec3 base=vec3(.07,.12,.22);
      float detail=0.;
      float alphaK=.78;
      if(u_doorIdx<.5){
        // Door 0 (2006-2016 -> 2016-2026): Classic architectural mullion grid door
        float gx=smoothstep(.03,.05,abs(fract(v.x*2.+.5)-.5));
        float gy=smoothstep(.02,.04,abs(fract(v.y*4.+.5)-.5));
        float bars=1.-min(gx,gy);
        base=mix(vec3(.18,.14,.10),u_accent,.18+bars*.22);
        detail=bars*.55;
        alphaK=.80;
      }else if(u_doorIdx<1.5){
        // Door 1 (2016-2026 -> 2026-2036): Bio-timber vertical louver curtain door
        float slats=smoothstep(.86,.98,abs(sin(v.x*28.)));
        float leafVein=smoothstep(.90,.98,1.-abs(fract(v.y*3.+v.x*.6)-.5));
        base=mix(vec3(.08,.18,.14),u_accent,.24+slats*.18+leafVein*.2);
        detail=slats*.35+leafVein*.4;
        alphaK=.80;
      }else{
        // Door 2 (2026-2036 -> 2036-2046 Robotic Horizon): Heavy sci-fi airlock hatch
        float chev=smoothstep(.90,.98,1.-abs(abs(v.y-.5)-.22*abs(seamEdge-.32))*4.2);
        float rib=smoothstep(.82,.96,abs(sin(v.y*22.+seamEdge*6.)));
        float core=exp(-length(vec2(seamEdge*1.4, (v.y-.5)*2.2))*7.);
        base=mix(vec3(.05,.08,.16),vec3(.12,.16,.28),rib);
        base=mix(base,u_accent,.28+chev*.45);
        detail=chev*.9+core*1.4;
        alphaK=.88;
      }
      float dPulse=.90+.10*sin(u_time*3.2+v.y*8.);
      vec3 col=base+u_accent*(border*1.15+seam*1.35*dPulse+detail*.6*dPulse);
      float alpha=(alphaK+.14*border)*(1.-u_open*.12)*u_fade;
      o=vec4(col*alpha,alpha);
    }`,
  );
  const doorUni = getUniforms(doorProg, [
    "u_vp",
    "u_c",
    "u_r",
    "u_u",
    "u_my",
    "u_accent",
    "u_fade",
    "u_side",
    "u_open",
    "u_doorIdx",
    "u_time",
  ]);

  // Holographic "CLICK ME" pointing hand shader above each clickable statue
  const holoCueProg = compileProgram(
    quadVs,
    `#version 300 es
    precision highp float;
    in vec2 v;
    uniform sampler2D u_t;
    uniform vec3 u_accent;
    uniform float u_fade, u_time, u_alpha;
    out vec4 o;
    void main(){
      vec4 t=texture(u_t,vec2(v.x,1.-v.y));
      if(t.a<0.01) discard;
      float scan=.86+.14*sin(v.y*110.-u_time*6.5);
      float sweep=exp(-pow(fract(v.y-u_time*.45)-.5,2.)*42.)*.28;
      float pulse=.90+.10*sin(u_time*3.6);
      vec3 holoCol=(t.rgb+u_accent*sweep*t.a)*scan*pulse;
      float a=t.a*u_alpha*u_fade;
      o=vec4(holoCol*a,a);
    }`,
  );
  const holoCueUni = getUniforms(holoCueProg, [
    "u_vp",
    "u_c",
    "u_r",
    "u_u",
    "u_my",
    "u_t",
    "u_accent",
    "u_fade",
    "u_time",
    "u_alpha",
  ]);

  let destroyed = false;
  let dirty = true;
  const createdTextures: WebGLTexture[] = [];
  const anisoExt = gl.getExtension("EXT_texture_filter_anisotropic");

  const uploadTexture = (
    source: TexImageSource,
    flipY: boolean,
  ): WebGLTexture | null => {
    const tex = gl.createTexture();
    if (!tex) return null;
    createdTextures.push(tex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flipY);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !flipY);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (anisoExt) {
      gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    }
    gl.activeTexture(gl.TEXTURE0);
    return tex;
  };

  let firstFrameDone = false;
  let logoDone = typeof Image === "undefined";
  let readyFired = false;

  const notifyReadyIfDone = () => {
    if (!destroyed && !readyFired && firstFrameDone && logoDone) {
      readyFired = true;
      options.onReady?.();
    }
  };

    const fontFamily = options.fontFamily || "Inter, Helvetica, Arial, sans-serif";
  const inkColor = options.ink || "#141311";
  const wallInscriptions: WallInscription[] = [];
  interface DoorSign {
    tex: WebGLTexture | null;
    z: number;
  }
  const doorSigns: DoorSign[] = [];

  // Framed museum brand plaque rendered from /logo.png onto every room wall
  let wallLogoTex: WebGLTexture | null = null;
  const roomWallLogos: Array<{
    c: [number, number, number];
    r: [number, number, number];
    u: [number, number, number];
  }> = [
    { c: [4.4, 2.95, doorZs[0] + 0.36], r: [1.22, 0, 0], u: [0, 0.42, 0] },
    { c: [4.4, 2.95, doorZs[1] + 0.36], r: [1.22, 0, 0], u: [0, 0.42, 0] },
    { c: [4.4, 2.95, doorZs[2] + 0.36], r: [1.22, 0, 0], u: [0, 0.42, 0] },
    { c: [0, 5.05, -103.93], r: [1.45, 0, 0], u: [0, 0.50, 0] },
  ];

  if (typeof Image !== "undefined") {
    const logoImg = new Image();
    logoImg.decoding = "async";
    logoImg.onload = () => {
      if (destroyed) return;
      const w = 1280;
      const h = 440;
      const r = 28;
      const logoCanvas = document.createElement("canvas");
      logoCanvas.width = w;
      logoCanvas.height = h;
      const ctx = logoCanvas.getContext("2d");
      if (!ctx) return;

      const drawRoundedRect = (x: number, y: number, rw: number, rh: number, rad: number) => {
        ctx.beginPath();
        ctx.moveTo(x + rad, y);
        ctx.lineTo(x + rw - rad, y);
        ctx.quadraticCurveTo(x + rw, y, x + rw, y + rad);
        ctx.lineTo(x + rw, y + rh - rad);
        ctx.quadraticCurveTo(x + rw, y + rh, x + rw - rad, y + rh);
        ctx.lineTo(x + rad, y + rh);
        ctx.quadraticCurveTo(x, y + rh, x, y + rh - rad);
        ctx.lineTo(x, y + rad);
        ctx.quadraticCurveTo(x, y, x + rad, y);
        ctx.closePath();
      };

      drawRoundedRect(6, 6, w - 12, h - 12, r);
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, "rgba(11, 19, 44, 0.94)");
      bgGrad.addColorStop(1, "rgba(6, 11, 27, 0.92)");
      ctx.fillStyle = bgGrad;
      ctx.fill();

      ctx.strokeStyle = "rgba(244, 202, 94, 0.72)";
      ctx.lineWidth = 4;
      ctx.stroke();

      drawRoundedRect(18, 18, w - 36, h - 36, r - 8);
      ctx.strokeStyle = "rgba(244, 202, 94, 0.20)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Subtle brass corner mounting studs
      ctx.fillStyle = "rgba(244, 202, 94, 0.75)";
      for (const [px, py] of [
        [36, 36],
        [w - 36, 36],
        [36, h - 36],
        [w - 36, h - 36],
      ]) {
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      const maxW = w - 130;
      const maxH = h - 72;
      const aspect = (logoImg.naturalWidth || 1024) / (logoImg.naturalHeight || 341);
      let drawW = maxW;
      let drawH = drawW / aspect;
      if (drawH > maxH) {
        drawH = maxH;
        drawW = drawH * aspect;
      }
      ctx.drawImage(logoImg, (w - drawW) * 0.5, (h - drawH) * 0.5, drawW, drawH);

      if (wallLogoTex) gl.deleteTexture(wallLogoTex);
      wallLogoTex = uploadTexture(logoCanvas, false);
      logoDone = true;
      dirty = true;
      notifyReadyIfDone();
    };
    logoImg.onerror = () => {
      logoDone = true;
      notifyReadyIfDone();
    };
    logoImg.src = "/logo.png";
  }

  const drawCanvas = (
    width: number,
    height: number,
    draw: (ctx: CanvasRenderingContext2D) => void,
  ) => {
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.fillStyle = inkColor;
      ctx.textBaseline = "top";
      draw(ctx);
    }
    return c;
  };

  const fitFontSize = (
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number,
    startSize: number,
    weight: number,
  ) => {
    let size = startSize;
    do {
      ctx.font = `${weight} ${size}px ${fontFamily}`;
      if (ctx.measureText(text).width <= maxWidth) break;
      size -= 2;
    } while (size > 14);
    return size;
  };

  const buildTextTextures = () => {
    if (destroyed) return;
    for (const w of works) {
      const plaque = drawCanvas(640, 280, (ctx) => {
        if (isFuturistic) {
          ctx.fillStyle = "rgba(9, 16, 36, 0.82)";
          ctx.fillRect(0, 0, 640, 220);
          ctx.fillStyle = options.accent || "#F4CA5E";
          ctx.fillRect(0, 0, 640, 6);
          ctx.fillStyle = inkColor;
          const size = fitFontSize(ctx, w.title, 580, 58, 500);
          ctx.font = `500 ${size}px ${fontFamily}`;
          ctx.fillText(w.title, 26, 26);
          ctx.fillStyle = options.accent || "#F4CA5E";
          ctx.font = `500 34px ${fontFamily}`;
          ctx.fillText(w.meta, 26, size + 46);
        } else {
          const size = fitFontSize(ctx, w.title, 620, 64, 500);
          ctx.font = `500 ${size}px ${fontFamily}`;
          ctx.fillText(w.title, 4, 8);
          ctx.globalAlpha = 0.68;
          ctx.font = `400 40px ${fontFamily}`;
          ctx.fillText(w.meta, 4, size + 30);
        }
      });
      if (w.labelTex) gl.deleteTexture(w.labelTex);
      w.labelTex = uploadTexture(plaque, false);
    }

    for (const ins of wallInscriptions) {
      if (ins.tex) gl.deleteTexture(ins.tex);
    }
    wallInscriptions.length = 0;

    const addCurvedText = (
      tex: WebGLTexture | null,
      side: number,
      zCenter: number,
      halfArc: number,
      height: number,
      yCenter: number,
    ) => {
      const segs: WallSegment[] = [];
      for (let i = 0; i < 16; i++) {
        const a = marchWall(side, zCenter, -halfArc + (2 * halfArc * i) / 16);
        const b = marchWall(
          side,
          zCenter,
          -halfArc + (2 * halfArc * (i + 1)) / 16,
        );
        const lift = 0.03;
        segs.push({
          c: [
            (a.x + b.x) / 2 + ((a.n[0] + b.n[0]) / 2) * lift,
            yCenter,
            (a.z + b.z) / 2 + ((a.n[2] + b.n[2]) / 2) * lift,
          ],
          r: [(b.x - a.x) / 2, 0, (b.z - a.z) / 2],
          u: [0, height, 0],
          a: i / 16,
          b: (i + 1) / 16,
        });
      }
      wallInscriptions.push({ tex, segs });
    };

    const addRoomHeading = (
      text: string | undefined,
      side: number,
      zCenter: number,
    ) => {
      if (!text) return;
      const c = drawCanvas(1600, 260, (ctx) => {
        ctx.textAlign = "center";
        if (isFuturistic) {
          ctx.shadowColor = "rgba(7, 12, 26, 0.72)";
          ctx.shadowBlur = 18;
          ctx.shadowOffsetY = 4;
        }
        const size = fitFontSize(ctx, text, 1540, 190, 500);
        ctx.font = `500 ${size}px ${fontFamily}`;
        ctx.fillText(text, 800, (260 - size) / 2);
      });
      addCurvedText(uploadTexture(c, false), side, zCenter, 1.75, 455 / 1600, 4.85);
    };

    for (const ds of doorSigns) {
      if (ds.tex) gl.deleteTexture(ds.tex);
    }
    doorSigns.length = 0;

    const rooms = options.rooms || ["", "", "", ""];
    addRoomHeading(rooms[1], 1, -26.5);
    addRoomHeading(rooms[2], 1, -54.5);
    addRoomHeading(rooms[3], -1, -83.0);

    // Overhead portal lintel plaques above each sliding door
    const doorPalette = ["#38BDF8", "#4ADE80", "#F4CA5E"];
    doorZs.forEach((zd, idx) => {
      const label = rooms[idx + 1] || `Époque ${idx + 2}`;
      const badgeColor = options.epochs?.[idx + 1]?.accent || doorPalette[idx] || "#F4CA5E";
      const plaque = drawCanvas(1400, 220, (ctx) => {
        ctx.fillStyle = "rgba(8, 14, 30, 0.86)";
        ctx.fillRect(0, 0, 1400, 220);
        ctx.fillStyle = badgeColor;
        ctx.fillRect(0, 0, 1400, 10);
        ctx.fillRect(0, 210, 1400, 10);
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#EEF4FF";
        const size = fitFontSize(ctx, label, 1280, 92, 600);
        ctx.font = `600 ${size}px ${fontFamily}`;
        ctx.fillText(label, 700, 112);
      });
      doorSigns.push({ tex: uploadTexture(plaque, false), z: zd });
    });

    if (options.closing) {
      const words = options.closing.split(" ");
      const lines: string[] = [];
      let line = "";
      const c = drawCanvas(1600, 1000, (ctx) => {
        if (isFuturistic) {
          ctx.shadowColor = "rgba(7, 12, 26, 0.72)";
          ctx.shadowBlur = 18;
          ctx.shadowOffsetY = 4;
        }
        ctx.font = `500 150px ${fontFamily}`;
        for (const word of words) {
          const next = line ? `${line} ${word}` : word;
          if (ctx.measureText(next).width > 1520 && line) {
            lines.push(line);
            line = word;
          } else {
            line = next;
          }
        }
        lines.push(line);
        lines.slice(0, 5).forEach((ln, idx) => ctx.fillText(ln, 20, 30 + idx * 172));
      });
      addCurvedText(uploadTexture(c, false), 1, -93, 2.5, 1.56, 2.75);
    }

    dirty = true;
  };

  buildTextTextures();
  if (typeof document !== "undefined" && document.fonts?.ready) {
    void document.fonts.ready.then(buildTextTextures);
  }

  // Minimal translucent "CLICK ME" + clean pointing-down hand hologram cue
  const holoCueTex: WebGLTexture | null = (() => {
    if (typeof document === "undefined") return null;
    const cw = 384;
    const ch = 300;
    const c = document.createElement("canvas");
    c.width = cw;
    c.height = ch;
    const ctx = c.getContext("2d");
    if (!ctx) return null;

    // 1) Simple minimal pill badge ("CLICK ME")
    const px = 48;
    const py = 20;
    const pw = cw - 96;
    const ph = 74;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, ph * 0.5);
    ctx.fillStyle = "rgba(10, 20, 40, 0.72)";
    ctx.fill();
    ctx.strokeStyle = "rgba(224, 242, 254, 0.85)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#F8FAFC";
    ctx.font = `600 36px ${fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("CLICK ME", cw * 0.5, py + ph * 0.52);
    ctx.restore();

    // 2) Clean minimalist cursor-style pointing-down hand icon
    ctx.save();
    ctx.translate(cw * 0.5, 118);
    ctx.shadowColor = "rgba(125, 211, 252, 0.65)";
    ctx.shadowBlur = 14;

    ctx.beginPath();
    // Clean single minimalist pointer hand silhouette pointing down
    ctx.moveTo(-24, 4);
    ctx.lineTo(24, 4);
    ctx.quadraticCurveTo(34, 4, 34, 16);
    ctx.lineTo(34, 60);
    ctx.quadraticCurveTo(34, 72, 22, 72);
    ctx.lineTo(10, 72);
    ctx.lineTo(10, 128);
    ctx.quadraticCurveTo(10, 140, 0, 140);
    ctx.quadraticCurveTo(-10, 140, -10, 128);
    ctx.lineTo(-10, 72);
    ctx.lineTo(-28, 72);
    ctx.quadraticCurveTo(-44, 72, -44, 56);
    ctx.quadraticCurveTo(-44, 42, -26, 42);
    ctx.lineTo(-24, 42);
    ctx.closePath();

    ctx.fillStyle = "rgba(186, 230, 253, 0.34)";
    ctx.fill();
    ctx.strokeStyle = "#F0F9FF";
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.stroke();

    ctx.restore();
    return uploadTexture(c, false);
  })();

  // Half-resolution reflection framebuffer
  let reflTex: WebGLTexture | null = null;
  const reflFbo = gl.createFramebuffer();
  const reflRbo = gl.createRenderbuffer();
  let reflW = 0;
  let reflH = 0;

  const allocReflTarget = (w: number, h: number) => {
    reflW = Math.max(2, w >> 2);
    reflH = Math.max(2, h >> 2);
    if (reflTex) gl.deleteTexture(reflTex);
    reflTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, reflTex);
    gl.texStorage2D(
      gl.TEXTURE_2D,
      1,
      gl.RGBA8,
      reflW,
      reflH,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindRenderbuffer(gl.RENDERBUFFER, reflRbo);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, reflW, reflH);
    gl.bindFramebuffer(gl.FRAMEBUFFER, reflFbo);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      reflTex,
      0,
    );
    gl.framebufferRenderbuffer(
      gl.FRAMEBUFFER,
      gl.DEPTH_ATTACHMENT,
      gl.RENDERBUFFER,
      reflRbo,
    );
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  let reducedMotion =
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarsePointer =
    typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
  let animTime = 0;
  let lastAmbientDraw = 0;

  let targetS = 0;
  let midS = 0;
  let currS = 0;
  let ptrX = 0;
  let ptrY = 0;
  let smoothPtrX = 0;
  let smoothPtrY = 0;
  let lookYaw = 0;
  let lookPitch = 0;
  let goalYaw = 0;
  let goalPitch = 0;
  let fadeStart = 0;
  let viewW = 1;
  let viewH = 1;
  let resScale = isCoarsePointer ? 0.72 : 0.92;
  let avgDt = 0.016;
  let lastScaleDrop = 0;
  let rafId = 0;
  let prevTime = 0;
  let visible = true;
  let activeWork = -2;
  let activeRoom = -1;
  const doorState = [0, 0, 0];
  let forcedDoor = -1;
  let forcedDoorUntil = 0;
  const findSForZ = (targetZ: number) => {
    let bestS = 0;
    let bestD = 1e9;
    for (const pt of route) {
      const d = Math.abs(pt.z - targetZ);
      if (d < bestD) {
        bestD = d;
        bestS = pt.s;
      }
    }
    return bestS;
  };
  const roomEntryS = [0, findSForZ(-21.2), findSForZ(-49.2), findSForZ(-77.2)];
  const doorAccents: Array<[number, number, number]> = [
    toLinear(parseCssColor(options.epochs?.[1]?.accent || "#38BDF8")),
    toLinear(parseCssColor(options.epochs?.[2]?.accent || "#4ADE80")),
    toLinear(parseCssColor(options.epochs?.[3]?.accent || "#F4CA5E")),
  ];
  let fadeK = reducedMotion ? 1 : 0;
  let flingVel = 0;
  let allowFastStep = true;
  let focusFrom: CameraPose | null = null;
  let shiftX = 0;
  let targetShiftX = 0;
  let focusStart = 0;
  let focusDur = 1;
  let focusedIdx = -1;
  let blendK = 0;
  let blendStartK = 0;
  let blendEndK = 0;
  let blendStart = 0;
  let blendDur = 1;
  let releaseFrom: CameraPose | null = null;
  let pendingResolve: (() => void) | null = null;

  const cam: CameraPose = { x: 0, y: EYE_Y, z: 11, yaw: 0, pitch: 0 };
  let freeWalk = false;
  let freeX = 0;
  let freeZ = 11;
  let freeYaw = 0;
  let freePitch = 0.035;
  let freeVx = 0;
  let freeVz = 0;
  let freeBob = 0;
  let freeFwd = 0;
  let freeStrafe = 0;
  let freeTurn = 0;
  let freeSprint = false;

  const sampleSdf = (px: number, pz: number): number => {
    const fx = ((px + 14) / 28) * 168 - 0.5;
    const fz = ((pz + 108) / 124) * 744 - 0.5;
    const ix = clamp(Math.round(fx), 0, 167);
    const iz = clamp(Math.round(fz), 0, 743);
    return sdfData[iz * 168 + ix] ?? 0;
  };

  const nearestRouteS = (px: number, pz: number): number => {
    let bestD2 = 1e9;
    let bestS = currS;
    for (let i = 0; i < route.length; i += 2) {
      const pt = route[i];
      const d2 = (pt.x - px) ** 2 + (pt.z - pz) ** 2;
      if (d2 < bestD2) {
        bestD2 = d2;
        bestS = pt.s;
      }
    }
    return clamp(bestS, 0, maxS);
  };

  const syncFreeToS = (s: number) => {
    const targetPt = sampleRoute(clamp(s, 0, maxS));
    freeX = targetPt.x;
    freeZ = targetPt.z;
    freeYaw = targetPt.yaw;
    freePitch = 0.035;
    freeVx = 0;
    freeVz = 0;
    currS = midS = targetS = clamp(s, 0, maxS);
  };
  let vpMat = new Float32Array(16);
  let fov = 1.05;
  let aspect = 1;

  const resizeCanvas = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, isCoarsePointer ? 1.0 : 1.18) * resScale;
    const w = Math.max(2, Math.round(rect.width * dpr));
    const h = Math.max(2, Math.round(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h || !reflTex) {
      canvas.width = w;
      canvas.height = h;
      viewW = w;
      viewH = h;
      allocReflTarget(w, h);
    }
    dirty = true;
  };

  const focusPoseFor = (w: WorkRenderItem): CameraPose => {
    const isHero = w.side === 0;
    const dist = isHero ? 5.6 : 3.5;
    const yaw = Math.atan2(-w.n[0], w.n[2]);
    return {
      x: w.obj[0] + w.n[0] * dist,
      y: isHero ? 2.05 : 1.85,
      z: w.obj[2] + w.n[2] * dist,
      yaw,
      pitch: -0.05,
    };
  };

  const basis = () => {
    const cp = Math.cos(cam.pitch);
    const f: [number, number, number] = [
      Math.sin(cam.yaw) * cp,
      Math.sin(cam.pitch),
      -Math.cos(cam.yaw) * cp,
    ];
    const lenXZ = Math.hypot(f[2], f[0]);
    const r: [number, number, number] = [-f[2] / lenXZ, 0, f[0] / lenXZ];
    const u: [number, number, number] = [
      r[1] * f[2] - r[2] * f[1],
      r[2] * f[0] - r[0] * f[2],
      r[0] * f[1] - r[1] * f[0],
    ];
    return { f, r, u };
  };

  const buildVP = (): Float32Array<ArrayBuffer> => {
    const { f, r, u } = basis();
    const eye = [cam.x, cam.y, cam.z];
    const dot3 = (a: number[], b: number[]) =>
      a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const k = 1 / Math.tan(fov / 2);
    const proj = [
      k / aspect,
      0,
      0,
      0,
      0,
      k,
      0,
      0,
      shiftX,
      0,
      140.22 / -139.78,
      -1,
      0,
      0,
      61.6 / -139.78,
      0,
    ];
    const view = [
      r[0],
      u[0],
      -f[0],
      0,
      r[1],
      u[1],
      -f[1],
      0,
      r[2],
      u[2],
      -f[2],
      0,
      -dot3(r, eye),
      -dot3(u, eye),
      dot3(f, eye),
      1,
    ];
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let rIdx = 0; rIdx < 4; rIdx++) {
        let sum = 0;
        for (let m = 0; m < 4; m++) {
          sum += proj[m * 4 + rIdx] * view[c * 4 + m];
        }
        out[c * 4 + rIdx] = sum;
      }
    }
    return out;
  };

  const drawQuad = (
    uni: {
      u_c: WebGLUniformLocation | null;
      u_r: WebGLUniformLocation | null;
      u_u: WebGLUniformLocation | null;
    },
    c: [number, number, number],
    r: [number, number, number],
    u: [number, number, number],
  ) => {
    gl.uniform3fv(uni.u_c, c);
    gl.uniform3fv(uni.u_r, r);
    gl.uniform3fv(uni.u_u, u);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const renderPass = (isRefl: boolean) => {
    const mirrorY = isRefl ? -1 : 1;
    gl.useProgram(archProg);
    gl.bindVertexArray(meshVao);
    gl.uniformMatrix4fv(archUni.u_vp, false, vpMat);
    gl.uniform1f(archUni.u_my, mirrorY);
    gl.uniform1i(archUni.u_sdf, 2);
    gl.uniform1i(archUni.u_refl, 0);
    gl.uniform3f(archUni.u_eye, cam.x, cam.y, cam.z);
    gl.uniform2f(archUni.u_res, viewW, viewH);
    gl.uniform1f(archUni.u_fade, fadeK);
    gl.uniform1f(archUni.u_q, isRefl || isCoarsePointer ? 0 : resScale);
    gl.uniform1f(archUni.u_time, animTime);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, isRefl ? null : reflTex);
    gl.drawArrays(gl.TRIANGLES, 0, meshCount);

    gl.bindVertexArray(quadVao);

    if (!isRefl) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(-1, -2);
      gl.useProgram(haloProg);
      gl.uniformMatrix4fv(haloUni.u_vp, false, vpMat);
      gl.uniform1f(haloUni.u_fade, fadeK);
      gl.bindVertexArray(haloVao);
      gl.drawArrays(gl.TRIANGLES, 0, haloCount);
      gl.bindVertexArray(quadVao);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }

    if (!isRefl) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(-1, -2);
      gl.useProgram(textProg);
      gl.uniformMatrix4fv(textUni.u_vp, false, vpMat);
      gl.uniform1f(textUni.u_my, 1);
      gl.uniform1i(textUni.u_t, 0);
      gl.uniform1f(textUni.u_fade, fadeK);
      gl.uniform2f(textUni.u_span, 0, 1);

      // Front pedestal identification plaques directly on every 3D exhibit plinth
      for (const w of works) {
        if (!w.labelTex) continue;
        const tan = cross2D(w.n);
        const pd = w.side === 0 ? 1.35 : 0.62;
        const lw = w.side === 0 ? 0.66 : 0.44;
        const lh = (lw * 280) / 640;
        gl.bindTexture(gl.TEXTURE_2D, w.labelTex);
        drawQuad(
          textUni,
          [
            w.obj[0] + w.n[0] * (pd + 0.025),
            0.58,
            w.obj[2] + w.n[2] * (pd + 0.025),
          ],
          [tan[0] * lw, 0, tan[2] * lw],
          [0, lh, 0],
        );
      }

      for (const ins of wallInscriptions) {
        if (!ins.tex) continue;
        gl.bindTexture(gl.TEXTURE_2D, ins.tex);
        for (const seg of ins.segs) {
          gl.uniform2f(textUni.u_span, seg.a, seg.b);
          drawQuad(textUni, seg.c, seg.r, seg.u);
        }
      }

      // Lintel epoch plaques above each doorway (front & back faces)
      gl.uniform2f(textUni.u_span, 0, 1);
      for (const ds of doorSigns) {
        if (!ds.tex) continue;
        gl.bindTexture(gl.TEXTURE_2D, ds.tex);
        drawQuad(textUni, [0, 5.45, ds.z + 0.36], [1.9, 0, 0], [0, 0.30, 0]);
        drawQuad(textUni, [0, 5.45, ds.z - 0.36], [-1.9, 0, 0], [0, 0.30, 0]);
      }

      if (wallLogoTex) {
        gl.bindTexture(gl.TEXTURE_2D, wallLogoTex);
        for (const logo of roomWallLogos) {
          drawQuad(textUni, logo.c, logo.r, logo.u);
        }
      }

      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }

    // Animated frosted portal double doors at epoch thresholds
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.useProgram(doorProg);
    gl.uniformMatrix4fv(doorUni.u_vp, false, vpMat);
    gl.uniform1f(doorUni.u_my, mirrorY);
    gl.uniform1f(doorUni.u_fade, fadeK);
    gl.uniform1f(doorUni.u_time, animTime);
    doorZs.forEach((zd, idx) => {
      const open = doorState[idx] ?? 0;
      const slide = open * (DOOR_HALF_W * 0.96);
      const leafHalfW = DOOR_HALF_W * 0.5;
      const leafHalfH = DOOR_H * 0.5;
      gl.uniform3fv(doorUni.u_accent, doorAccents[idx] ?? doorAccents[0]);
      gl.uniform1f(doorUni.u_open, open);
      gl.uniform1f(doorUni.u_doorIdx, idx);
      // Left sliding leaf
      gl.uniform1f(doorUni.u_side, -1);
      drawQuad(
        doorUni,
        [-leafHalfW - slide, leafHalfH, zd],
        [leafHalfW, 0, 0],
        [0, leafHalfH, 0],
      );
      // Right sliding leaf
      gl.uniform1f(doorUni.u_side, 1);
      drawQuad(
        doorUni,
        [leafHalfW + slide, leafHalfH, zd],
        [leafHalfW, 0, 0],
        [0, leafHalfH, 0],
      );
    });
    gl.depthMask(true);
    gl.disable(gl.BLEND);

    // Floating holographic "CLICK ME" pointing-hand cues hovering over every clickable statue
    if (!isRefl && holoCueTex) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.useProgram(holoCueProg);
      gl.uniformMatrix4fv(holoCueUni.u_vp, false, vpMat);
      gl.uniform1f(holoCueUni.u_my, 1);
      gl.uniform1i(holoCueUni.u_t, 0);
      gl.uniform1f(holoCueUni.u_fade, fadeK);
      gl.uniform1f(holoCueUni.u_time, animTime);
      gl.bindTexture(gl.TEXTURE_2D, holoCueTex);
      const holoHeights = [3.18, 3.18, 3.38, 3.34, 3.24, 3.20, 3.02, 3.26, 3.06, 3.02, 3.56, 4.26];
      const epAccents: Array<[number, number, number]> = [
        toLinear(parseCssColor(options.epochs?.[0]?.accent || "#F4CA5E")),
        toLinear(parseCssColor(options.epochs?.[1]?.accent || "#38BDF8")),
        toLinear(parseCssColor(options.epochs?.[2]?.accent || "#4ADE80")),
        toLinear(parseCssColor(options.epochs?.[3]?.accent || "#F4CA5E")),
      ];
      for (const w of works) {
        if (focusedIdx === w.i) continue;
        const hx = w.obj[0];
        const hz = w.obj[2];
        const dx = cam.x - hx;
        const dz = cam.z - hz;
        const dist = Math.hypot(dx, dz) || 1;
        if (dist > 34) continue;
        const alphaDist = Math.min(1, Math.max(0, (34 - dist) / 10));
        const toCam: [number, number, number] = [dx / dist, 0, dz / dist];
        const rightDir = cross2D(toCam);
        const bob = reducedMotion ? 0 : Math.sin(animTime * 2.8 + w.i * 0.85) * 0.055;
        const hw = w.side === 0 ? 0.44 : 0.32;
        const hh = (hw * 300) / 384;
        const baseY = holoHeights[w.i] ?? 3.2;
        const epIdx = w.i < 3 ? 0 : w.i < 6 ? 1 : w.i < 9 ? 2 : 3;
        gl.uniform3fv(holoCueUni.u_accent, epAccents[epIdx] ?? epAccents[0]);
        gl.uniform1f(holoCueUni.u_alpha, alphaDist * 0.88);
        drawQuad(
          holoCueUni,
          [hx, baseY + bob, hz],
          [rightDir[0] * hw, 0, rightDir[2] * hw],
          [0, hh, 0],
        );
      }
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
  };

  const tick = (now: number) => {
    rafId = requestAnimationFrame(tick);
    const rawDt = (now - prevTime) / 1000 || 0.016;
    const dt = Math.min(0.1, rawDt);
    prevTime = now;
    if (!visible) return;

    if (rawDt < 0.6 && (dirty || Math.abs(targetS - currS) > 0.001)) {
      avgDt += (rawDt - avgDt) * 0.12;
      if (avgDt > 0.022 && resScale > 0.54 && now - lastScaleDrop > 450) {
        resScale = Math.max(0.54, resScale * 0.85);
        lastScaleDrop = now;
        avgDt = 0.016;
        resizeCanvas();
      }
    }

    let resolveNow: (() => void) | null = null;
    let clearFocus = false;

    if (flingVel) {
      const nextS = clamp(targetS + flingVel * dt, 0, maxS);
      flingVel =
        focusedIdx >= 0 || nextS === 0 || nextS === maxS
          ? 0
          : flingVel * Math.exp(-dt * 2.6);
      if (Math.abs(flingVel) < 0.25) flingVel = 0;
      targetS = nextS;
      dirty = true;
    }

    if (reducedMotion) {
      midS = currS = targetS;
      smoothPtrX = ptrX;
      smoothPtrY = ptrY;
    } else {
      midS += (targetS - midS) * (1 - Math.exp(-dt * 20));
      const diff = Math.abs(midS - currS);
      const maxStep =
        (allowFastStep ? Math.min(10, 5 + diff * 2.4) : Math.min(4.6, 2.9 + diff * 0.2)) *
        dt;
      currS += clamp(
        (midS - currS) * (1 - Math.exp(-dt * 14)),
        -maxStep,
        maxStep,
      );
      smoothPtrX += (ptrX - smoothPtrX) * (1 - Math.exp(-dt * 3));
      smoothPtrY += (ptrY - smoothPtrY) * (1 - Math.exp(-dt * 3));
      if (fadeK < 1) {
        fadeStart ||= now;
        fadeK = Math.min(1, (now - fadeStart) / 1500);
        dirty = true;
      }
    }

    lookYaw += (goalYaw - lookYaw) * (1 - Math.exp(-dt * 6));
    lookPitch += (goalPitch - lookPitch) * (1 - Math.exp(-dt * 6));
    if (Math.abs(targetS - currS) > 0.04) {
      goalYaw *= Math.exp(-dt * 1.8);
      goalPitch *= Math.exp(-dt * 1.8);
    }

    if (shiftX !== targetShiftX) {
      shiftX = reducedMotion
        ? targetShiftX
        : shiftX + (targetShiftX - shiftX) * (1 - Math.exp(-dt * 5.2));
      if (Math.abs(targetShiftX - shiftX) < 6e-4) shiftX = targetShiftX;
      dirty = true;
    }

    let focusBlend = 1;
    let focusDone = false;
    if (focusFrom) {
      const k = reducedMotion
        ? 1
        : clamp((now - focusStart) / (focusDur * 1000), 0, 1);
      focusBlend = easeInOutCubic(k);
      dirty = true;
      focusDone = k >= 1;
    }

    if (blendStart) {
      const k = reducedMotion
        ? 1
        : clamp((now - blendStart) / (blendDur * 1000), 0, 1);
      blendK = blendStartK + (blendEndK - blendStartK) * easeInOutCubic(k);
      dirty = true;
      if (k >= 1) {
        blendStart = 0;
        blendK = blendEndK;
        resolveNow = pendingResolve;
        pendingResolve = null;
        clearFocus = blendEndK === 0;
      }
    }

    if (now > forcedDoorUntil) forcedDoor = -1;
    let bobOffset = 0;
    if (freeWalk && focusedIdx < 0) {
      if (fadeK < 1) {
        fadeK = 1;
        dirty = true;
      }
      if (freeTurn !== 0) {
        freeYaw += freeTurn * 2.1 * dt;
        dirty = true;
      }
      const mag = Math.hypot(freeFwd, freeStrafe);
      const nf = mag > 1 ? freeFwd / mag : freeFwd;
      const ns = mag > 1 ? freeStrafe / mag : freeStrafe;
      const speed = freeSprint ? 7.6 : 4.8;
      const fx = Math.sin(freeYaw);
      const fz = -Math.cos(freeYaw);
      const rx = Math.cos(freeYaw);
      const rz = Math.sin(freeYaw);
      const targetVx = (fx * nf + rx * ns) * speed;
      const targetVz = (fz * nf + rz * ns) * speed;
      const damp = reducedMotion ? 1 : 1 - Math.exp(-dt * 11);
      freeVx += (targetVx - freeVx) * damp;
      freeVz += (targetVz - freeVz) * damp;

      if (Math.hypot(freeVx, freeVz) > 0.015) {
        const minClear = 0.56;
        const candX = clamp(freeX + freeVx * dt, -12.6, 12.6);
        const candZ = clamp(freeZ + freeVz * dt, -103.4, 11.2);
        if (sampleSdf(candX, candZ) >= minClear) {
          freeX = candX;
          freeZ = candZ;
        } else {
          if (sampleSdf(candX, freeZ) >= minClear) freeX = candX;
          else freeVx = 0;
          if (sampleSdf(freeX, candZ) >= minClear) freeZ = candZ;
          else freeVz = 0;
        }
        currS = midS = targetS = nearestRouteS(freeX, freeZ);
        if (!reducedMotion) {
          freeBob += Math.hypot(freeVx, freeVz) * dt * 2.1;
          bobOffset = Math.sin(freeBob) * 0.022;
        }
        dirty = true;
      } else {
        freeVx = 0;
        freeVz = 0;
      }
    }

    const goalPoseZ = freeWalk ? freeZ : sampleRoute(clamp(targetS, 0, maxS)).z;
    let doorsMoving = false;
    doorZs.forEach((zd, idx) => {
      const nearCam = Math.abs(cam.z - zd) < 8.0;
      const nearGoal = Math.abs(goalPoseZ - zd) < 7.0;
      const crossingDoor =
        (cam.z > zd && goalPoseZ < zd) || (cam.z < zd && goalPoseZ > zd);
      const targetOpen =
        nearCam || nearGoal || crossingDoor || forcedDoor === idx ? 1 : 0;
      if (reducedMotion) {
        doorState[idx] = targetOpen;
      } else if (Math.abs(targetOpen - doorState[idx]) > 0.004) {
        doorState[idx] += (targetOpen - doorState[idx]) * (1 - Math.exp(-dt * 4.5));
        doorsMoving = true;
        dirty = true;
      } else {
        doorState[idx] = targetOpen;
      }
    });

    const settled = freeWalk
      ? !doorsMoving &&
        Math.abs(freeVx) < 0.01 &&
        Math.abs(freeVz) < 0.01 &&
        freeTurn === 0 &&
        freeFwd === 0 &&
        freeStrafe === 0
      : !doorsMoving &&
        Math.abs(targetS - currS) < 8e-4 &&
        Math.abs(ptrX - smoothPtrX) < 0.001 &&
        Math.abs(ptrY - smoothPtrY) < 0.001 &&
        Math.abs(goalYaw - lookYaw) < 0.001 &&
        Math.abs(goalPitch - lookPitch) < 0.001;

    const ambientDue =
      !reducedMotion && resScale > 0.55 && now - lastAmbientDraw > 85;
    if (!dirty && settled && !ambientDue) return;
    dirty = false;
    if (!reducedMotion) {
      animTime = now * 0.001;
      lastAmbientDraw = now;
    }

    aspect = viewW / viewH;
    fov = aspect < 0.6 ? 1.44 : aspect < 0.8 ? 1.32 : aspect < 1.2 ? 1.16 : 1.04;

    const sp = sampleRoute(clamp(currS, 0, maxS));
    const walkPose: CameraPose = freeWalk
      ? {
          x: freeX,
          y: EYE_Y + bobOffset,
          z: freeZ,
          yaw: freeYaw,
          pitch: freePitch,
        }
      : {
          x: sp.x,
          y: EYE_Y,
          z: sp.z,
          yaw: sp.yaw - smoothPtrX * 0.13 + lookYaw,
          pitch: 0.035 + smoothPtrY * 0.05 + lookPitch,
        };

    if (focusedIdx >= 0 && releaseFrom) {
      const w = 1 - blendK;
      cam.x = releaseFrom.x + (walkPose.x - releaseFrom.x) * w;
      cam.y = releaseFrom.y + (walkPose.y - releaseFrom.y) * w;
      cam.z = releaseFrom.z + (walkPose.z - releaseFrom.z) * w;
      cam.yaw = releaseFrom.yaw + (walkPose.yaw - releaseFrom.yaw) * w;
      cam.pitch = releaseFrom.pitch + (walkPose.pitch - releaseFrom.pitch) * w;
    } else if (focusedIdx >= 0 && works[focusedIdx]) {
      const targetPose = focusPoseFor(works[focusedIdx]);
      const base = focusFrom || walkPose;
      const k = focusFrom ? focusBlend : blendK;
      const arc = Math.sin(k * Math.PI) * 0.08;
      cam.x = base.x + (targetPose.x - base.x) * k;
      cam.y = base.y + (targetPose.y - base.y) * k + arc;
      cam.z = base.z + (targetPose.z - base.z) * k;
      cam.yaw = base.yaw + (targetPose.yaw - base.yaw) * k;
      cam.pitch = base.pitch + (targetPose.pitch - base.pitch) * k;
    } else {
      Object.assign(cam, walkPose);
    }

    vpMat = buildVP();

    let nextActive = -2;
    if (freeWalk) {
      let bestDist = 4.6;
      for (const w of works) {
        const d = Math.hypot(freeX - w.obj[0], freeZ - w.obj[2]);
        if (d < bestDist) {
          bestDist = d;
          nextActive = w.i;
        }
      }
    } else {
      let bestDist = 2.4;
      if (currS < 1.1) {
        nextActive = -1;
      } else {
        for (const w of works) {
          const d = Math.abs(currS - w.s);
          if (d < bestDist) {
            bestDist = d;
            nextActive = w.i;
          }
        }
      }
    }
    if (nextActive !== activeWork) {
      activeWork = nextActive;
      options.onActive?.(nextActive);
    }
    const nextRoom =
      cam.z > doorZs[0]
        ? 0
        : cam.z > doorZs[1]
          ? 1
          : cam.z > doorZs[2]
            ? 2
            : 3;
    if (nextRoom !== activeRoom) {
      activeRoom = nextRoom;
      options.onRoomChange?.(nextRoom);
    }
    options.onMove?.(
      clamp(currS / maxS, 0, 1),
      freeWalk ? freeX : sp.x,
      freeWalk ? freeZ : sp.z,
      cam.yaw,
    );

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);

    // Reflection pass
    gl.bindFramebuffer(gl.FRAMEBUFFER, reflFbo);
    gl.viewport(0, 0, reflW, reflH);
    gl.clearColor(reflClear[0], reflClear[1], reflClear[2], 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    renderPass(true);

    // Main pass
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, reflTex);
    gl.viewport(0, 0, viewW, viewH);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    renderPass(false);

    if (!firstFrameDone) {
      firstFrameDone = true;
      notifyReadyIfDone();
    }

    if (focusDone) {
      focusFrom = null;
      resolveNow = pendingResolve;
      pendingResolve = null;
    }
    if (clearFocus) {
      focusedIdx = -1;
      releaseFrom = null;
      dirty = true;
    }
    if (resolveNow) resolveNow();
  };

  const resizeObs =
    typeof ResizeObserver !== "undefined"
      ? new ResizeObserver(resizeCanvas)
      : null;
  resizeObs?.observe(canvas);

  const interObs =
    typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver((entries) => {
          visible = entries[0]?.isIntersecting ?? true;
          dirty = true;
        })
      : null;
  interObs?.observe(canvas);

  resizeCanvas();
  rafId = requestAnimationFrame(tick);

  const rayBox = (
    o: [number, number, number],
    d: [number, number, number],
    b: readonly [number, number, number, number, number, number, number?],
  ) => {
    let tmin = 0;
    let tmax = 1e9;
    const axes: Array<[number, number, number]> = [
      [0, b[0], b[1]],
      [1, b[4], b[5]],
      [2, b[2], b[3]],
    ];
    for (const [axis, lo, hi] of axes) {
      if (Math.abs(d[axis]) < 1e-6) {
        if (o[axis] < lo || o[axis] > hi) return 1e9;
        continue;
      }
      let t0 = (lo - o[axis]) / d[axis];
      let t1 = (hi - o[axis]) / d[axis];
      if (t0 > t1) [t0, t1] = [t1, t0];
      tmin = Math.max(tmin, t0);
      tmax = Math.min(tmax, t1);
      if (tmin > tmax) return 1e9;
    }
    return tmin;
  };

  const rayCyl = (
    o: [number, number, number],
    d: [number, number, number],
    cyl: readonly [number, number, number, number?],
  ) => {
    const ox = o[0] - cyl[0];
    const oz = o[2] - cyl[1];
    const a = d[0] * d[0] + d[2] * d[2];
    const b = 2 * (ox * d[0] + oz * d[2]);
    const c = ox * ox + oz * oz - cyl[2] * cyl[2];
    const disc = b * b - 4 * a * c;
    if (disc < 0 || a < 1e-8) return 1e9;
    const t = (-b - Math.sqrt(disc)) / (2 * a);
    return t > 0 ? t : 1e9;
  };

  const screenRay = (nx: number, ny: number) => {
    const { f, r, u } = basis();
    const halfTan = Math.tan(fov / 2);
    const sx = (nx + shiftX) * halfTan * aspect;
    const sy = ny * halfTan;
    const dir: [number, number, number] = [
      f[0] + r[0] * sx + u[0] * sy,
      f[1] + r[1] * sx + u[1] * sy,
      f[2] + r[2] * sx + u[2] * sy,
    ];
    const len = Math.hypot(...dir);
    return {
      o: [cam.x, cam.y, cam.z] as [number, number, number],
      d: [dir[0] / len, dir[1] / len, dir[2] / len] as [number, number, number],
    };
  };

  const rayOccluded = (
    o: [number, number, number],
    d: [number, number, number],
    maxDist: number,
  ) => {
    for (const b of solidBoxes) {
      if (rayBox(o, d, b) < maxDist - 0.2) return true;
    }
    for (const c of portalColumns) {
      if (rayCyl(o, d, c) < maxDist - 0.2) return true;
    }
    for (const rk of rockColumns) {
      if (rayCyl(o, d, rk) < maxDist - 0.2) return true;
    }
    for (let dist = 0.3; dist < maxDist - 0.3; dist += 0.25) {
      const px = o[0] + d[0] * dist;
      const pz = o[2] + d[2] * dist;
      const side = px > 0 ? 1 : -1;
      if (hasWall(side, pz) && Math.abs(px) > wallX(side, pz) + 0.02) {
        return true;
      }
    }
    const sculptT = rayCyl(o, d, [0.5, -9.5, 1.2]);
    return sculptT < maxDist - 0.2 && o[1] + d[1] * sculptT < 5.4;
  };

  const pickDoor = (nx: number, ny: number): number => {
    const { o, d } = screenRay(nx, ny);
    if (Math.abs(d[2]) < 1e-4) return -1;
    let bestDoor = -1;
    let bestT = 1e9;
    doorZs.forEach((zd, idx) => {
      const t = (zd - o[2]) / d[2];
      if (t <= 0.4 || t >= bestT) return;
      const hx = o[0] + d[0] * t;
      const hy = o[1] + d[1] * t;
      if (Math.abs(hx) <= DOOR_HALF_W + 0.2 && hy >= 0 && hy <= 5.8) {
        bestDoor = idx;
        bestT = t;
      }
    });
    if (bestDoor < 0 || rayOccluded(o, d, bestT)) return -1;
    return bestDoor;
  };

  const pick = (nx: number, ny: number) => {
    const { o, d } = screenRay(nx, ny);
    let bestIdx = -1;
    let bestT = 1e9;
    for (const w of works) {
      const tan = cross2D(w.n);
      const halfU = w.side === 0 ? 2.5 : 1.02;
      const halfD = w.side === 0 ? 1.5 : 0.76;
      const minY = 0;
      const maxY = w.side === 0 ? 4.85 : 4.05;
      const rel: [number, number, number] = [
        o[0] - w.obj[0],
        o[1],
        o[2] - w.obj[2],
      ];
      const loO: [number, number, number] = [
        rel[0] * tan[0] + rel[2] * tan[2],
        rel[1],
        rel[0] * w.n[0] + rel[2] * w.n[2],
      ];
      const loD: [number, number, number] = [
        d[0] * tan[0] + d[2] * tan[2],
        d[1],
        d[0] * w.n[0] + d[2] * w.n[2],
      ];
      const t = rayBox(loO, loD, [-halfU, halfU, -halfD, halfD, minY, maxY]);
      if (t > 0 && t < bestT) {
        bestIdx = w.i;
        bestT = t;
      }
    }
    if (bestIdx < 0 || rayOccluded(o, d, bestT)) return -1;
    return bestIdx;
  };

  const pickSecretVault = (nx: number, ny: number): boolean => {
    const { o, d } = screenRay(nx, ny);
    const t = rayCyl(o, d, [SECRET_VAULT_POS[0], SECRET_VAULT_POS[1], 0.72]);
    if (t <= 0.4 || t >= 1e8) return false;
    const hy = o[1] + d[1] * t;
    if (hy < 0 || hy > 3.25) return false;
    return !rayOccluded(o, d, t);
  };

  const walkToS = (s: number) => {
    flingVel = 0;
    allowFastStep = false;
    if (freeWalk) {
      syncFreeToS(s);
      dirty = true;
      return;
    }
    targetS = clamp(s, 0, maxS);
    goalYaw = 0;
    goalPitch = 0;
    dirty = true;
  };

  const plan = (): MuseumPlanData => {
    const wallLine = (side: number): Array<[number, number]> => {
      const pts: Array<[number, number]> = [];
      for (let z = side > 0 ? -4 : 12; z >= -104; --z) {
        pts.push([side * wallX(side, z), z]);
      }
      if (side) {
        const filtered = pts.filter((p) => p[1] >= apseCorner.z);
        for (let i = 0; i <= 8; i++) {
          const ang = (i / 8) * (Math.PI / 2);
          filtered.push([
            side * (apseCorner.x + apseCorner.r * Math.cos(ang)),
            apseCorner.z - apseCorner.r * Math.sin(ang),
          ]);
        }
        return filtered;
      }
      return pts;
    };
    const partitionSolids: Array<[number, number, number, number]> = [];
    for (const zd of doorZs) {
      partitionSolids.push(
        [-6.6, -DOOR_HALF_W, zd - 0.35, zd + 0.35],
        [DOOR_HALF_W, 6.6, zd - 0.35, zd + 0.35],
      );
    }
    return {
      walls: [wallLine(1), wallLine(-1)],
      solids: [
        [-11, 11, 12, 12.6],
        [-4.3, 4.3, -104.4, -104],
        ...partitionSolids,
      ],
      circles: [
        ...portalColumns,
        ...rockColumns.map((r): [number, number, number] => [r[0], r[1], r[2]]),
        [SECRET_VAULT_POS[0], SECRET_VAULT_POS[1], 0.72],
      ],
      plinths: plinths.map((p): [number, number, number] => [p[0], p[1], p[2]]),
      doors: doorZs.map((zd, idx) => ({
        z: zd,
        width: DOOR_HALF_W * 2,
        roomIndex: idx + 1,
        label: options.rooms[idx + 1] || `Époque ${idx + 2}`,
      })),
      route: route
        .filter((_, idx) => idx % 4 === 0)
        .map((pt): [number, number] => [pt.x, pt.z]),
      works: works.map((w) => ({
        x: w.c[0],
        z: w.c[2],
        nx: w.n[0],
        nz: w.n[2],
        w: w.w,
        s: w.s,
      })),
    };
  };

  return {
    nudge(delta: number, unclamped = false, maxOffset = 2.4) {
      if (focusedIdx < 0) {
        const next = targetS + delta;
        allowFastStep = true;
        targetS = clamp(
          unclamped ? next : clamp(next, currS - maxOffset, currS + maxOffset),
          0,
          maxS,
        );
        dirty = true;
      }
    },
    fling(velocity: number) {
      if (!reducedMotion && focusedIdx < 0) {
        allowFastStep = true;
        flingVel = clamp(velocity, -7, 7);
        dirty = true;
      }
    },
    hold() {
      if (flingVel || Math.abs(targetS - currS) > 0.2) {
        flingVel = 0;
        targetS = clamp(targetS, currS - 0.2, currS + 0.2);
        dirty = true;
      }
    },
    pointer(nx: number, ny: number) {
      if (!reducedMotion) {
        ptrX = nx;
        ptrY = ny;
      }
    },
    look(dyaw: number, dpitch: number) {
      if (focusedIdx < 0) {
        if (freeWalk) {
          freeYaw += dyaw;
          freePitch = clamp(freePitch + dpitch, -0.52, 0.52);
        } else {
          goalYaw = clamp(goalYaw + dyaw, -1.25, 1.25);
          goalPitch = clamp(goalPitch + dpitch, -0.32, 0.32);
        }
        dirty = true;
      }
    },
    jump(s: number) {
      flingVel = 0;
      if (freeWalk) {
        syncFreeToS(s);
      } else {
        targetS = midS = currS = clamp(s, 0, maxS);
      }
      fadeK = 1;
      dirty = true;
    },
    goTo(index: number) {
      if (works[index]) walkToS(works[index].s);
    },
    goToRoom(roomIndex: number) {
      const clamped = clamp(roomIndex, 0, roomEntryS.length - 1);
      if (clamped > 0) {
        forcedDoor = clamped - 1;
        forcedDoorUntil = performance.now() + 3600;
      }
      if (clamped === 0) {
        walkToS(works[0]?.s ?? 0);
      } else {
        walkToS(roomEntryS[clamped] ?? 0);
      }
    },
    openDoor(doorIndex: number) {
      if (doorIndex < 0 || doorIndex >= doorZs.length) return;
      forcedDoor = doorIndex;
      forcedDoorUntil = performance.now() + 3600;
      // Walk forward through the door, or back if standing just beyond it
      const zd = doorZs[doorIndex];
      const nextRoom = cam.z > zd ? doorIndex + 1 : doorIndex;
      walkToS(
        nextRoom > doorIndex
          ? roomEntryS[nextRoom] ?? 0
          : findSForZ(zd + 3.4),
      );
    },
    jumpWork(index: number) {
      if (works[index]) {
        flingVel = 0;
        if (freeWalk) {
          syncFreeToS(works[index].s);
        } else {
          targetS = midS = currS = works[index].s;
          goalYaw = 0;
          goalPitch = 0;
          lookYaw = 0;
          lookPitch = 0;
        }
        dirty = true;
      }
    },
    goToStart() {
      walkToS(0);
    },
    goToEnd() {
      walkToS(maxS);
    },
    stepWork(dir: -1 | 1) {
      if (!workStops.length) return -1;
      let idx = -1;
      if (dir > 0) {
        idx = workStops.findIndex((s) => s > targetS + 0.6);
        if (idx < 0) idx = workStops.length - 1;
      } else {
        for (let i = workStops.length - 1; i >= 0; i--) {
          if (workStops[i] < targetS - 0.6) {
            idx = i;
            break;
          }
        }
        if (idx < 0) {
          walkToS(0);
          return -1;
        }
      }
      walkToS(workStops[idx]);
      return idx;
    },
    walkTo(nx: number, ny: number) {
      const { o, d } = screenRay(nx, ny);
      if (d[1] >= -0.04) return false;
      const t = -o[1] / d[1];
      if (t <= 0 || t > 14) return false;
      const hx = o[0] + d[0] * t;
      const hz = o[2] + d[2] * t;
      if (hx > 11 || rayOccluded(o, d, t)) return false;
      // Keep click-to-walk inside the visitor's current room unless walking through an open doorway
      const currRoomStart = activeRoom <= 0 ? 12 : doorZs[activeRoom - 1];
      const currRoomEnd = activeRoom >= doorZs.length ? -104 : doorZs[activeRoom];
      let bestDist2 = 1e9;
      let bestS = targetS;
      for (const pt of route) {
        if (pt.z > currRoomStart + 0.5 || pt.z < currRoomEnd - 0.5) continue;
        const d2 = (pt.x - hx) ** 2 + (pt.z - hz) ** 2;
        if (d2 < bestDist2) {
          bestDist2 = d2;
          bestS = pt.s;
        }
      }
      flingVel = 0;
      allowFastStep = false;
      targetS = clamp(bestS, 0, maxS);
      dirty = true;
      return true;
    },
    pick,
    pickDoor,
    pickSecretVault,
    focus(index: number) {
      return new Promise<void>((resolve) => {
        if (!works[index]) {
          resolve();
          return;
        }
        if (pendingResolve) {
          const prev = pendingResolve;
          pendingResolve = null;
          prev();
        }
        const target = focusPoseFor(works[index]);
        const dist = Math.hypot(target.x - cam.x, target.z - cam.z);
        focusFrom = { ...cam };
        focusStart = performance.now();
        focusDur = clamp(dist / 7, 1, 2.6);
        releaseFrom = null;
        blendStart = 0;
        focusedIdx = index;
        blendK = 1;
        blendStartK = 1;
        blendEndK = 1;
        targetS = midS = currS = works[index].s;
        goalYaw = 0;
        goalPitch = 0;
        lookYaw = 0;
        lookPitch = 0;
        pendingResolve = resolve;
        dirty = true;
      });
    },
    setInset(ratio: number) {
      targetShiftX = clamp(ratio || 0, 0, 0.7);
      dirty = true;
    },
    setReducedMotion(enabled: boolean) {
      reducedMotion = enabled;
      if (enabled) {
        animTime = 0;
        ptrX = ptrY = smoothPtrX = smoothPtrY = 0;
      }
      dirty = true;
    },
    setFreeWalk(enabled: boolean) {
      if (freeWalk === enabled) return;
      freeWalk = enabled;
      freeVx = 0;
      freeVz = 0;
      freeFwd = 0;
      freeStrafe = 0;
      freeTurn = 0;
      freeSprint = false;
      flingVel = 0;
      if (enabled) {
        const startS = Math.max(currS, 1.8);
        if (currS < 1.8) {
          syncFreeToS(startS);
        } else {
          freeX = cam.x;
          freeZ = cam.z;
          freeYaw = cam.yaw;
          freePitch = cam.pitch;
        }
        fadeK = 1;
      } else {
        const s = nearestRouteS(freeX, freeZ);
        const sp = sampleRoute(s);
        currS = midS = targetS = s;
        let dYaw = freeYaw - sp.yaw;
        while (dYaw > Math.PI) dYaw -= TAU;
        while (dYaw < -Math.PI) dYaw += TAU;
        lookYaw = goalYaw = clamp(dYaw, -1.25, 1.25);
        lookPitch = goalPitch = clamp(freePitch - 0.035, -0.32, 0.32);
      }
      dirty = true;
    },
    setFreeInput(input: {
      forward?: number;
      strafe?: number;
      turn?: number;
      sprint?: boolean;
    }) {
      if (input.forward !== undefined) freeFwd = clamp(input.forward, -1, 1);
      if (input.strafe !== undefined) freeStrafe = clamp(input.strafe, -1, 1);
      if (input.turn !== undefined) freeTurn = clamp(input.turn, -1, 1);
      if (input.sprint !== undefined) freeSprint = Boolean(input.sprint);
      if (freeFwd || freeStrafe || freeTurn) dirty = true;
    },
    release() {
      return new Promise<void>((resolve) => {
        if (focusedIdx < 0) {
          resolve();
          return;
        }
        if (pendingResolve) {
          const prev = pendingResolve;
          pendingResolve = null;
          prev();
        }
        focusFrom = null;
        releaseFrom = { ...cam };
        blendK = 1;
        targetS = midS = currS = clamp(works[focusedIdx].s, 0, maxS);
        goalYaw = 0;
        goalPitch = 0;
        lookYaw = 0;
        lookPitch = 0;
        blendStartK = 1;
        blendEndK = 0;
        blendDur = 0.9;
        blendStart = performance.now();
        pendingResolve = resolve;
        dirty = true;
      });
    },
    plan,
    position: () => currS,
    max: maxS,
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      resizeObs?.disconnect();
      interObs?.disconnect();
      for (const tex of createdTextures) gl.deleteTexture(tex);
      if (reflTex) gl.deleteTexture(reflTex);
      gl.deleteTexture(sdfTex);
      gl.deleteFramebuffer(reflFbo);
      gl.deleteRenderbuffer(reflRbo);
      gl.deleteBuffer(meshVbo);
      gl.deleteBuffer(haloVbo);
      gl.deleteBuffer(quadVbo);
      gl.deleteVertexArray(meshVao);
      gl.deleteVertexArray(haloVao);
      gl.deleteVertexArray(quadVao);
      gl.deleteProgram(archProg);
      gl.deleteProgram(workProg);
      gl.deleteProgram(haloProg);
      gl.deleteProgram(textProg);
      gl.deleteProgram(doorProg);
      gl.deleteProgram(holoCueProg);
    },
  };
}
