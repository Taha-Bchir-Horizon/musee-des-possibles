import type {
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
  rooms: [string, string, string];
  closing: string;
  fontFamily: string;
  onReady?: () => void;
  onActive?: (index: number) => void;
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
    antialias: true,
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

  // Curved gallery wall profiles along Z for right (+1) and left (-1) sides
  const profiles: Record<string, Array<[number, number]>> = {
    "1": [
      [10, 11],
      [-6, 11],
      [-14, 11.4],
      [-30, 5.5],
      [-42, 10.6],
      [-56, 5.5],
      [-68, 11],
      [-77.8, 6.5],
      [-80, 6.5],
    ],
    "-1": [
      [10, 11],
      [-8, 11.5],
      [-30, 5.5],
      [-42, 10.8],
      [-56, 5.5],
      [-68, 11],
      [-77.8, 6.5],
      [-80, 6.5],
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

  const apseCorner = { x: 4.3, z: -77.8, r: 2.2 };
  const hasWall = (side: number, z: number) => side < 0 || z <= -6;

  const solidBoxes: Array<[number, number, number, number, number, number, number]> = [
    [-12, 12, 10, 11, 0, H, MAT.WALL],
    [-12, 12, -81, -80, 0, H, MAT.WALL],
    [11, 12, -6.6, -6, 0, H, MAT.WALL],
  ];
  const portalColumns: Array<[number, number, number]> = [];
  const rockColumns: Array<[number, number, number, number]> = [
    [-8.7, 0.5, 1.5, 1.1],
    [-9.2, -14, 1.35, 0.8],
    [9.4, -41, 1.3, -0.8],
  ];
  const plinths: Array<[number, number, number, number]> = [
    [1, -8, 3.5, 0.58],
    [3.6, -42, 2.7, 0.46],
  ];
  const oculi: Array<[number, number, number, number]> = [
    [1, -8, 7, 9.5],
    [0, -42, 5.5, 7.5],
    [0, -68, 5.5, 7],
  ];

  const allBoxes = solidBoxes.slice();

  // Bronze garden window mullions
  for (let z = -6; z <= 10.01; z += 3.2) {
    allBoxes.push([10.94, 11.08, z - 0.07, z + 0.07, 0, H, MAT.BRONZE]);
  }
  for (const y of [0.06, 2.9, 7.12]) {
    allBoxes.push([10.94, 11.08, -6, 10, y - 0.05, y + 0.05, MAT.BRONZE]);
  }
  // Exterior wooden sun fins
  for (let i = 0; i < 23; i++) {
    const z = -5.7 + i * 0.7;
    const bottom = 1.3 + 2.5 * (0.5 + 0.5 * Math.sin(i * 2.4 + 1));
    allBoxes.push([11.32, 11.62, z - 0.09, z + 0.09, bottom, 7.6, MAT.FIN]);
  }
  // Gallery benches
  for (const [x0, x1, z0, z1] of [
    [8.1, 9.3, -3.2, 1.2],
    [-1.9, 1.9, -73.3, -72.5],
  ] as const) {
    allBoxes.push([x0, x1, z0, z1, 0.34, 0.47, MAT.BENCH]);
    const wideX = x1 - x0 > z1 - z0;
    for (const frac of [0.08, 0.92]) {
      if (wideX) {
        const cx = x0 + (x1 - x0) * frac;
        allBoxes.push([cx - 0.06, cx + 0.06, z0 + 0.05, z1 - 0.05, 0, 0.34, MAT.BENCH]);
      } else {
        const cz = z0 + (z1 - z0) * frac;
        allBoxes.push([x0 + 0.05, x1 - 0.05, cz - 0.06, cz + 0.06, 0, 0.34, MAT.BENCH]);
      }
    }
  }
  // Stacked geometric sculpture in Hall 2
  for (const [dx, dz, sx, sz, y0, h] of [
    [-1, 0.3, 1.3, 1, 0, 0.8],
    [0.45, -0.3, 1.2, 1.1, 0, 0.72],
    [-0.2, 0.75, 0.95, 0.75, 0, 0.55],
    [-0.55, 0.1, 0.9, 0.8, 0.8, 0.58],
    [0.5, -0.25, 0.75, 0.7, 0.72, 0.46],
    [0, 0, 0.55, 0.5, 1.38, 0.34],
  ] as const) {
    allBoxes.push([
      3.6 + dx - sx / 2,
      3.6 + dx + sx / 2,
      -42 + dz - sz / 2,
      -42 + dz + sz / 2,
      0.46 + y0,
      0.46 + y0 + h,
      MAT.SCULPT,
    ]);
  }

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
        wInfo.x + n[0] * 5 + wInfo.t[0] * 2.6,
        wInfo.z + n[2] * 5 + wInfo.t[2] * 2.6,
      ],
    };
  };

  const anchors: FrameAnchor[] = [
    placeOnWall(1, -9, 2.55, 2.2, 2.8),
    placeOnWall(1, -13.5, 2.45, 2.8, 2.2),
    placeOnWall(1, -18, 2.55, 3.2, 2.5),
    placeOnWall(1, -22.5, 2.55, 2.6, 2.6),
    placeOnWall(-1, -41, 2.45, 2.4, 2.1),
    placeOnWall(-1, -45, 2.55, 2.1, 2.7),
    placeOnWall(-1, -49, 2.55, 3, 2.4),
    placeOnWall(-1, -53, 2.45, 2.2, 2.1),
    placeOnWall(1, -66, 2.5, 3, 2.4),
    placeOnWall(1, -71, 2.5, 3, 2.4),
    placeOnWall(-1, -70, 2.5, 3.2, 2.5),
    {
      c: [0, 2.95, -80],
      n: [0, 0, 1],
      w: 8,
      h: 4.6,
      m: 0,
      label: "below",
      side: 0,
      cam: [0, -67.5],
    },
  ];

  const works: WorkRenderItem[] = options.projects
    .slice(0, anchors.length)
    .map((p, idx) => ({
      ...anchors[idx],
      i: idx,
      src: p.image,
      title: p.title || "",
      meta: [p.discipline, p.year].filter(Boolean).join(", "),
      tex: null,
      aspect: 1,
      labelTex: null,
      s: 0,
    }));

  const yawToFrame = (a: FrameAnchor) =>
    Math.atan2(a.c[0] - a.cam[0], -(a.c[2] - a.cam[1]));

  const stopPoint = (idx: number): [number, number, number, number] => [
    anchors[idx].cam[0],
    anchors[idx].cam[1],
    yawToFrame(anchors[idx]),
    idx,
  ];

  const waypoints: Array<[number, number, number, number?]> = [
    [-3.2, 9, 0.2],
    [2.6, 3, 0.5],
    stopPoint(0),
    stopPoint(1),
    stopPoint(2),
    stopPoint(3),
    [2.4, -26.5, 0.15],
    [-1.2, -31, -0.2],
    [-3.6, -36, -0.55],
    stopPoint(4),
    stopPoint(5),
    stopPoint(6),
    stopPoint(7),
    [-2, -52.5, -0.2],
    [1.2, -56, 0.15],
    [3.4, -60, 0.45],
    stopPoint(8),
    stopPoint(9),
    [0.2, -66.2, 0],
    stopPoint(10),
    [-2.2, -66.6, -0.3],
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
    for (let z = side > 0 ? -6 : 10; z > -80; z -= 0.25) {
      const zNext = Math.max(-80, z - 0.25);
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

  // Organic centerpiece sculpture in Hall 1
  (() => {
    const cx = 1;
    const cz = -8;
    const scale = 1.02;
    const rot = 0.5;
    const toWorld = (
      x: number,
      y: number,
      z: number,
    ): [number, number, number] => [
      cx + (x * Math.cos(rot) + z * Math.sin(rot)) * scale,
      0.56 + y * scale,
      cz + (-x * Math.sin(rot) + z * Math.cos(rot)) * scale,
    ];
    const curve = (a: number): [number, number, number] => [
      1.2 * Math.sin(a) + 0.16 * Math.sin(2 * a),
      2.42 + 2.05 * Math.cos(a),
      0.34 * Math.sin(2 * a),
    ];
    pushParametric(
      (u, v) => {
        const a = u * TAU;
        const p = curve(a);
        const r = 0.36 + 0.56 * (0.5 - 0.5 * Math.cos(a)) ** 2.4;
        const b = v * TAU;
        const dx = Math.sin(a);
        const dy = Math.cos(a) * 0.86;
        const len = Math.hypot(dx, dy);
        return toWorld(
          p[0] + (dx / len) * r * Math.cos(b),
          Math.max(-0.03, p[1] + (dy / len) * r * Math.cos(b)),
          p[2] + r * 1.1 * Math.sin(b),
        );
      },
      112,
      28,
      MAT.SCULPT,
      (u) => {
        const p = curve(u * TAU);
        return toWorld(p[0], p[1], p[2]);
      },
      0.002,
    );
  })();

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

  for (const w of works) {
    const tangent = cross2D(w.n);
    const hw = w.w / 2 + 0.035;
    const hh = w.h / 2 + 0.035;
    const bar = 0.041;
    const d0 = -0.3;
    const d1 = 0.085;
    pushOrientedBox(w.c, tangent, w.n, -hw, hw, hh - bar, hh, d0, d1, MAT.FRAME);
    pushOrientedBox(w.c, tangent, w.n, -hw, hw, -hh, -hh + bar, d0, d1, MAT.FRAME);
    pushOrientedBox(w.c, tangent, w.n, -hw, -hw + bar, -hh + bar, hh - bar, d0, d1, MAT.FRAME);
    pushOrientedBox(w.c, tangent, w.n, hw - bar, hw, -hh + bar, hh - bar, d0, d1, MAT.FRAME);
  }

  // Floor, ceiling, sky dome, garden backdrop
  pushQuad([-14, 0, 14], [34, 0, 14], [34, 0, -84], [-14, 0, -84], [0, 1, 0], MAT.FLOOR);
  pushQuad([-14, H, -84], [14, H, -84], [14, H, 14], [-14, H, 14], [0, -1, 0], MAT.CEIL);
  pushQuad([-14, 8.25, 14], [14, 8.25, 14], [14, 8.25, -84], [-14, 8.25, -84], [0, -1, 0], MAT.SKY);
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

  // Wall light-pool + contact-shadow quads behind frames
  const haloVerts: number[] = [];
  for (const w of works) {
    const pw = w.w + 1.7;
    const ph = w.h + 1.7;
    const cols = w.side ? 18 : 1;
    const sampleHalo = (iu: number, iv: number): number[] => {
      const lx = (iu / cols - 0.5) * pw;
      const ly = (iv - 0.5) * ph;
      if (!w.side) {
        const t = cross2D(w.n);
        return [
          w.c[0] + t[0] * lx + w.n[0] * 0.03,
          w.c[1] + ly,
          w.c[2] + t[2] * lx + w.n[2] * 0.03,
          lx,
          ly,
          w.w,
          w.h,
        ];
      }
      const m = marchWall(w.side, w.c[2], lx);
      return [m.x + m.n[0] * 0.03, w.c[1] + ly, m.z + m.n[2] * 0.03, lx, ly, w.w, w.h];
    };
    for (let iu = 0; iu < cols; iu++) {
      for (const [u, v] of [
        [iu, 0],
        [iu + 1, 0],
        [iu + 1, 1],
        [iu, 0],
        [iu + 1, 1],
        [iu, 1],
      ] as const) {
        haloVerts.push(...sampleHalo(u, v));
      }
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

  // Build 2D signed distance field texture for soft shadows & AO
  const sdfData = new Float32Array(168 * 588);
  for (let iz = 0; iz < 588; iz++) {
    for (let ix = 0; ix < 168; ix++) {
      const px = -14 + ((ix + 0.5) / 168) * 28;
      const pz = -84 + ((iz + 0.5) / 588) * 98;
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
          const w = wallAt(side, Math.max(-80, Math.min(10, pz)));
          d = Math.min(d, (wallX(side, pz) - side * px) / w.l);
        }
      }
      for (const rk of rockColumns) {
        d = Math.min(d, Math.hypot(px - rk[0], pz - rk[1]) - rk[2]);
      }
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
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, 168, 588, 0, gl.RED, gl.FLOAT, sdfData);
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
    uniform float u_my, u_fade, u_q;
    const float H=${H.toFixed(2)};
    const vec4 OC[3]=vec4[3](${ocGlsl});
    const vec3 L=normalize(vec3(.72,.66,.34)), L2=normalize(vec3(-.74,.86,.3));
    const vec3 SUN=${sunGlsl}, SKY=${skyGlsl}, BOUNCE=${bounceGlsl};
    float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float a=.5,v=0.; for(int i=0;i<4;i++){ v+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p+3.1; a*=.5; } return v; }
    float sdf(vec2 q){ return texture(u_sdf,vec2((q.x+14.)/28.,(q.y+84.)/98.)).r; }
    float ov(vec2 q){ float m=9.; for(int i=0;i<3;i++) m=min(m,length((q-OC[i].xy)/OC[i].zw)); return m; }
    float g_w=0.;
    float mull(vec2 q){ vec2 a=vec2(.82,.57); float u=abs(fract(dot(q,a)/1.75)-.5)*1.75, v=abs(fract(dot(q,vec2(-a.y,a.x))/5.2)-.5)*5.2, w=.022+g_w; return mix(smoothstep(.047-w,.047+w,min(u,v)),.92,smoothstep(.1,.42,g_w)); }
    float roofLight(vec3 p,vec3 d){ vec2 r=p.xz+d.xz/d.y*(H+.6-p.y); float e=ov(r), b=.025+(H-p.y)*.008; float a=1.-smoothstep(1.-b,1.+b,e); if(a<.002) return 0.;
      return a*(.62+.38*smoothstep(.34,.58,fbm(r*.85+4.)))*mull(r); }
    float wideLight(vec3 p,vec3 d){ vec2 r=p.xz+d.xz/d.y*(H+.6-p.y); float e=ov(r), b=.05+(H-p.y)*.012; float a=1.-smoothstep(1.-b,1.+b,e); if(a<.002) return 0.;
      float bars=smoothstep(.18,.5,abs(sin(dot(r,vec2(.82,.57))*1.05))); return a*bars*(.6+.4*smoothstep(.34,.6,fbm(r*.7+4.))); }
    float glassLight(vec3 p){ float t=(11.-p.x)/L.x; if(t<0.) return 0.; vec3 q=p+L*t; if(q.z>10.||q.z<-6.||q.y>H) return 0.;
      float f=abs(fract((q.z+5.7)/.7+.5)-.5)*.7, b=abs(fract((q.z+6.)/3.2+.5)-.5)*3.2, y=abs(q.y-2.9);
      return smoothstep(.1-g_w,.17+g_w,f)*smoothstep(.06-g_w,.1+g_w,b)*smoothstep(.04-g_w,.08+g_w,y); }
    float shadow(vec3 p){ float r=1.,t=.05; for(int i=0;i<12;i++){ vec3 q=p+L*t; if(q.y>H||q.x>11.) break; float d=sdf(q.xz); r=min(r,8.*d/t); if(r<.01) return 0.; t+=clamp(d,.07,.8); } return clamp(r,0.,1.); }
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
      vec3 alb=${wallCol}; float gloss=0.; vec3 glow=vec3(0.);
      if(v_m==0||v_m==3){ vec2 w=vec2(abs(v_u)>.5?v_u:p.x+p.z,p.y); float row=floor(w.y/.92); vec2 c=vec2(w.x/1.84+.5*mod(row,2.),w.y/.92); vec2 id=floor(c), f=fract(c);
        float tone=h21(id*.137+1.3); float jt=min(min(f.x,1.-f.x)*1.84,min(f.y,1.-f.y)*.92);
        alb*=(.95+.09*tone)*(.94+.14*fbm(w*vec2(1.2,6.)+tone*9.)); alb*=mix(1.,.975+.05*smoothstep(.42,.68,fbm(w*vec2(9.,17.)+tone*5.)),fineK); alb*=mix(1.,mix(.74,1.,smoothstep(0.,.012+g_w*.8,jt)),mix(.35,1.,fineK)); }
      else if(v_m==1){ if(p.x>11.15){ alb=${isFuturistic ? "vec3(.24,.32,.48)" : "vec3(.86,.76,.6)"}*(.86+.2*fbm(p.xz*.7)); float g=abs(fract(p.x/1.6+.5)-.5)*1.6; alb*=mix(1.,mix(.8,1.,smoothstep(0.,.02+g_w,g)),mix(.3,1.,fineK)); }
        else { float f=fbm(p.xz*.42); alb=${floorCol}*(.9+.2*f); float sp=fbm(p.xz*19.), sp2=fbm(p.xz*33.+3.); float near=1.-smoothstep(4.,13.,length(u_eye-p)); alb*=1.+near*(.05*smoothstep(.52,.7,sp)-.05*smoothstep(.56,.72,sp2)); gloss=1.; } }
      else if(v_m==2){ alb=${wallCol}*1.04; }
      else if(v_m==4){ alb=${frameCol}*(.8+.4*fbm(vec2(p.x+p.z,p.y)*vec2(3.,48.))); }
      else if(v_m==5){ alb=${accentCol}*(.62+.3*fbm(vec2(p.x*2.2+p.z*.2,p.z*24.+p.x*7.))); }
      else if(v_m==6){ vec2 w=vec2(atan(n.z,n.x)*1.5+p.x*.2,p.y); float e=.035; float hA=fbm(w*1.5)+.42*fbm(w*5.2), hX=fbm((w+vec2(e,0.))*1.5)+.42*fbm((w+vec2(e,0.))*5.2), hY=fbm((w+vec2(0.,e))*1.5)+.42*fbm((w+vec2(0.,e))*5.2);
        vec3 t=normalize(cross(vec3(0.,1.,0.),n)); n=normalize(n-(t*(hX-hA)+vec3(0.,1.,0.)*(hY-hA))/e*.24); alb=${stoneCol}*(.5+.56*hA); }
      else if(v_m==7){ float riser=1.-abs(n.y); alb=${wallCol}*(.84+.2*abs(n.y)); glow=${isFuturistic ? "mix(vec3(.32,.88,1.),vec3(.98,.82,.40),.3)*pow(riser,2.2)*1.5" : "vec3(1.,.72,.42)*pow(riser,3.)*.95"}; }
      else if(v_m==8){ float vein=abs(fbm(vec2(p.x+p.z,p.y)*2.6)-.5); alb=${stoneCol}*(.84+.16*fbm(vec2(p.x-p.z,p.y)*1.5))*mix(.91,1.,smoothstep(.0,.035,vein)); }
      else if(v_m==10){ alb=${isFuturistic ? "vec3(.04,.06,.11)" : "vec3(.035,.03,.026)"}; }
      else if(v_m==11){ alb=${accentCol}*(.9+.3*fbm(vec2(p.z*16.,p.y*.9))); glow=${accentCol}*.32; }
      else if(v_m==13){ alb=${stoneCol}*(.96+.18*fbm(p.xz*vec2(1.3,2.1)+p.y)); }
      float d0=sdf(p.xz+n.xz*.5);
      float ao= n.y>.5 ? smoothstep(-.02,1.1,sdf(p.xz)) : n.y<-.5 ? smoothstep(-.02,1.8,sdf(p.xz)) : clamp(d0/.5,0.,1.)*smoothstep(-.1,.7,p.y)*smoothstep(-.1,.8,H-p.y);
      if(v_m>=6 && v_m<=8 || v_m==13) ao=.72+.28*smoothstep(0.,1.2,p.y);
      ao=${isFuturistic ? ".56+.44*ao" : ".36+.64*ao"};
      if(v_m==1&&p.x<11.){ ao*=mix(.58,1.,smoothstep(3.5,3.86,length(p.xz-vec2(1.,-8.))))*mix(.58,1.,smoothstep(2.7,3.05,length(p.xz-vec2(3.6,-42.)))); }
      float pool=1.-smoothstep(.72,2.3,ov(p.xz));
      vec3 amb=mix(BOUNCE,SKY,n.y*.5+.5)*(${isFuturistic ? ".62" : ".43"}+.4*pool)*ao;
      float ndl=max(dot(n,L),0.), s=0.;
      if(ndl>0.){ s=max(roofLight(p,L),glassLight(p)); if(s>.004){ s*=shadow(p+n*.05); if(v_m!=8) s*=caster(p,vec2(1.,-8.),1.28,5.4)*caster(p,vec2(3.6,-42.),1.15,2.2); } }
      vec3 c=alb*(amb+SUN*ndl*s*.66);
      if(n.x<-.5 && v_m!=4){ c+=alb*${shaftGlsl}*wideLight(p,L2)*max(dot(n,L2),0.)*1.9; }
      c+=glow;
      vec3 V=normalize(u_eye*vec3(1.,u_my,1.)-vec3(p.x,p.y*u_my,p.z));
      if(gloss>.9 && u_my>0.){
        vec2 uv=gl_FragCoord.xy/u_res; float dist=length(u_eye-p);
        float wob=(fbm(p.xz*1.5)-.5)*.004, lod=clamp(.7+dist*.07,0.,3.2);
        vec3 r=pow(textureLod(u_refl,uv+vec2(wob,wob*.6),lod).rgb,vec3(2.2));
        c=mix(c,r,${isFuturistic ? ".10+.52" : ".055+.5"}*pow(1.-max(V.y,0.),4.2));
      }
      float dist=length(u_eye-p); c=mix(c,${fogGlsl},(1.-exp(-dist*.0066))*.24);
      if(u_q>.62 && u_my>0.){ g_w=.04; vec3 ro=u_eye, rd=(p-ro)/dist; float span=min(dist,20.), st=span/7., a=0.;
        float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        for(int i=0;i<7;i++){ vec3 q=ro+rd*(float(i)+j)*st; a+=roofLight(q,L); }
        c+=${shaftGlsl}*a/7.*(span/20.)*${isFuturistic ? ".20" : ".13"}; }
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

  let pendingFirstFour = works.filter((w) => w.src).slice(0, 4).length;
  let firstFrameDone = false;
  let readyFired = false;

  const notifyReadyIfDone = () => {
    if (!destroyed && !readyFired && firstFrameDone && pendingFirstFour <= 0) {
      readyFired = true;
      options.onReady?.();
    }
  };

  const makeFallbackTexture = (title: string): WebGLTexture | null => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.fillStyle = options.wall || "#E3D5C1";
      ctx.fillRect(0, 0, 512, 512);
      ctx.fillStyle = options.ink || "#1F1810";
      ctx.globalAlpha = 0.25;
      ctx.font = `500 28px ${options.fontFamily || "sans-serif"}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(title, 256, 256, 440);
    }
    return uploadTexture(c, true);
  };

  works.forEach((w, idx) => {
    if (!w.src) return;
    const image = new Image();
    image.crossOrigin = "anonymous";
    const settle = () => {
      if (idx < 4) {
        pendingFirstFour--;
        notifyReadyIfDone();
      }
    };
    image.onload = () => {
      if (destroyed) return;
      w.tex = uploadTexture(image, true);
      w.aspect = image.naturalWidth / Math.max(1, image.naturalHeight);
      dirty = true;
      settle();
    };
    image.onerror = () => {
      if (destroyed) return;
      w.tex = makeFallbackTexture(w.title);
      w.aspect = 1;
      dirty = true;
      settle();
    };
    image.src = w.src;
  });

  const fontFamily = options.fontFamily || "Inter, Helvetica, Arial, sans-serif";
  const inkColor = options.ink || "#141311";
  const wallInscriptions: WallInscription[] = [];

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

    const rooms = options.rooms || ["", "", ""];
    addRoomHeading(rooms[1], 1, -26.5);
    addRoomHeading(rooms[2], 1, -53);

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
      addCurvedText(uploadTexture(c, false), 1, -47, 2.7, 1.69, 2.75);
    }

    dirty = true;
  };

  buildTextTextures();
  if (typeof document !== "undefined" && document.fonts?.ready) {
    void document.fonts.ready.then(buildTextTextures);
  }

  // Half-resolution reflection framebuffer
  let reflTex: WebGLTexture | null = null;
  const reflFbo = gl.createFramebuffer();
  const reflRbo = gl.createRenderbuffer();
  let reflW = 0;
  let reflH = 0;

  const allocReflTarget = (w: number, h: number) => {
    reflW = Math.max(2, w >> 1);
    reflH = Math.max(2, h >> 1);
    if (reflTex) gl.deleteTexture(reflTex);
    reflTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, reflTex);
    gl.texStorage2D(
      gl.TEXTURE_2D,
      Math.floor(Math.log2(Math.max(reflW, reflH))) + 1,
      gl.RGBA8,
      reflW,
      reflH,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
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

  const reducedMotion =
    typeof matchMedia !== "undefined" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isCoarsePointer =
    typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;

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
  let resScale = isCoarsePointer ? 0.75 : 1;
  let avgDt = 0.016;
  let lastScaleDrop = 0;
  let rafId = 0;
  let prevTime = 0;
  let visible = true;
  let activeWork = -2;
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

  const cam: CameraPose = { x: 0, y: EYE_Y, z: 9, yaw: 0, pitch: 0 };
  let vpMat = new Float32Array(16);
  let fov = 1.05;
  let aspect = 1;

  const resizeCanvas = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.6) * resScale;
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
    const halfTan = Math.tan(fov / 2);
    const openFrac = Math.max(0.3, 1 - targetShiftX);
    const dist =
      Math.max(w.h / (2 * halfTan * 0.7), w.w / (2 * halfTan * aspect * openFrac * 0.76)) +
      0.1;
    const yaw = Math.atan2(-w.n[0], w.n[2]);
    return {
      x: w.c[0] + w.n[0] * dist,
      y: w.c[1],
      z: w.c[2] + w.n[2] * dist,
      yaw,
      pitch: 0,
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

    gl.useProgram(workProg);
    gl.uniformMatrix4fv(workUni.u_vp, false, vpMat);
    gl.uniform1f(workUni.u_my, mirrorY);
    gl.uniform1i(workUni.u_t, 0);
    gl.uniform1f(workUni.u_fade, fadeK);
    gl.uniform3fv(workUni.u_mount, mountRgb);

    for (const w of works) {
      if (!w.tex) continue;
      const tan = cross2D(w.n);
      const innerAspect = (w.w - w.m * 2) / (w.h - w.m * 2);
      gl.bindTexture(gl.TEXTURE_2D, w.tex);
      gl.uniform2f(
        workUni.u_cover,
        w.aspect > innerAspect ? innerAspect / w.aspect : 1,
        w.aspect > innerAspect ? 1 : w.aspect / innerAspect,
      );
      gl.uniform2f(workUni.u_inset, w.m / w.w, w.m / w.h);
      drawQuad(
        workUni,
        [w.c[0] + w.n[0] * 0.058, w.c[1], w.c[2] + w.n[2] * 0.058],
        [(tan[0] * w.w) / 2, 0, (tan[2] * w.w) / 2],
        [0, w.h / 2, 0],
      );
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

      for (const w of works) {
        if (!w.labelTex) continue;
        const tan = cross2D(w.n);
        const lw = 0.2;
        const lh = (lw * 280) / 640;
        const along = w.label === "side" ? w.w / 2 + 0.34 : lw - w.w / 2;
        const py =
          w.label === "side" ? w.c[1] - w.h / 2 + lh : w.c[1] - w.h / 2 - lh - 0.1;
        gl.bindTexture(gl.TEXTURE_2D, w.labelTex);
        if (w.side) {
          const m = marchWall(w.side, w.c[2], along);
          const mt = cross2D(m.n);
          drawQuad(
            textUni,
            [m.x + m.n[0] * 0.036, py, m.z + m.n[2] * 0.036],
            [mt[0] * lw, 0, mt[2] * lw],
            [0, lh, 0],
          );
        } else {
          drawQuad(
            textUni,
            [
              w.c[0] + tan[0] * along + w.n[0] * 0.036,
              py,
              w.c[2] + tan[2] * along + w.n[2] * 0.036,
            ],
            [tan[0] * lw, 0, tan[2] * lw],
            [0, lh, 0],
          );
        }
      }

      for (const ins of wallInscriptions) {
        if (!ins.tex) continue;
        gl.bindTexture(gl.TEXTURE_2D, ins.tex);
        for (const seg of ins.segs) {
          gl.uniform2f(textUni.u_span, seg.a, seg.b);
          drawQuad(textUni, seg.c, seg.r, seg.u);
        }
      }

      gl.disable(gl.POLYGON_OFFSET_FILL);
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

    if (rawDt < 0.6 && Math.abs(currS) >= 0 && Math.abs(targetS - currS) > 0.001) {
      avgDt += (rawDt - avgDt) * 0.08;
      if (avgDt > 0.026 && resScale > 0.5 && now - lastScaleDrop > 900) {
        resScale = Math.max(0.5, resScale * 0.84);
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

    const settled =
      Math.abs(targetS - currS) < 8e-4 &&
      Math.abs(ptrX - smoothPtrX) < 0.001 &&
      Math.abs(ptrY - smoothPtrY) < 0.001 &&
      Math.abs(goalYaw - lookYaw) < 0.001 &&
      Math.abs(goalPitch - lookPitch) < 0.001;

    if (!dirty && settled) return;
    dirty = false;

    aspect = viewW / viewH;
    fov = aspect < 0.8 ? 1.3 : aspect < 1.2 ? 1.16 : 1.04;

    const sp = sampleRoute(clamp(currS, 0, maxS));
    const walkPose: CameraPose = {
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
    if (nextActive !== activeWork) {
      activeWork = nextActive;
      options.onActive?.(nextActive);
    }
    options.onMove?.(clamp(currS / maxS, 0, 1), sp.x, sp.z, cam.yaw);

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
    gl.generateMipmap(gl.TEXTURE_2D);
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
    const sculptT = rayCyl(o, d, [1, -8, 1.3]);
    return sculptT < maxDist - 0.2 && o[1] + d[1] * sculptT < 5.4;
  };

  const pick = (nx: number, ny: number) => {
    const { o, d } = screenRay(nx, ny);
    let bestIdx = -1;
    let bestT = 1e9;
    for (const w of works) {
      const denom = d[0] * w.n[0] + d[2] * w.n[2];
      if (denom >= -1e-4) continue;
      const fx = w.c[0] + w.n[0] * 0.058;
      const fz = w.c[2] + w.n[2] * 0.058;
      const t = ((fx - o[0]) * w.n[0] + (fz - o[2]) * w.n[2]) / denom;
      if (t <= 0 || t >= bestT) continue;
      const dx = o[0] + d[0] * t - fx;
      const dy = o[1] + d[1] * t - w.c[1];
      const dz = o[2] + d[2] * t - fz;
      const tan = cross2D(w.n);
      if (
        Math.abs(dx * tan[0] + dz * tan[2]) <= w.w / 2 &&
        Math.abs(dy) <= w.h / 2
      ) {
        bestIdx = w.i;
        bestT = t;
      }
    }
    if (bestIdx < 0 || rayOccluded(o, d, bestT)) return -1;
    return bestIdx;
  };

  const walkToS = (s: number) => {
    flingVel = 0;
    allowFastStep = false;
    targetS = clamp(s, 0, maxS);
    goalYaw = 0;
    goalPitch = 0;
    dirty = true;
  };

  const plan = (): MuseumPlanData => {
    const wallLine = (side: number): Array<[number, number]> => {
      const pts: Array<[number, number]> = [];
      for (let z = side > 0 ? -6 : 10; z >= -80; --z) {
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
    return {
      walls: [wallLine(1), wallLine(-1)],
      solids: [
        [-11, 11, 10, 10.6],
        [-4.3, 4.3, -80.4, -80],
      ],
      circles: [
        ...portalColumns,
        ...rockColumns.map((r): [number, number, number] => [r[0], r[1], r[2]]),
      ],
      plinths: plinths.map((p): [number, number, number] => [p[0], p[1], p[2]]),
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
      if (flingVel) {
        flingVel = 0;
        targetS = clamp(targetS, currS - 0.35, currS + 0.35);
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
        goalYaw = clamp(goalYaw + dyaw, -1.25, 1.25);
        goalPitch = clamp(goalPitch + dpitch, -0.32, 0.32);
        dirty = true;
      }
    },
    jump(s: number) {
      flingVel = 0;
      targetS = midS = currS = clamp(s, 0, maxS);
      fadeK = 1;
      dirty = true;
    },
    goTo(index: number) {
      if (works[index]) walkToS(works[index].s);
    },
    jumpWork(index: number) {
      if (works[index]) {
        flingVel = 0;
        targetS = midS = currS = works[index].s;
        goalYaw = 0;
        goalPitch = 0;
        lookYaw = 0;
        lookPitch = 0;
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
      if (d[1] >= -0.02) return false;
      const t = -o[1] / d[1];
      const hx = o[0] + d[0] * t;
      const hz = o[2] + d[2] * t;
      if (hx > 11 || rayOccluded(o, d, t)) return false;
      let bestDist2 = 1e9;
      let bestS = targetS;
      for (const pt of route) {
        const d2 = (pt.x - hx) ** 2 + (pt.z - hz) ** 2;
        if (d2 < bestDist2) {
          bestDist2 = d2;
          bestS = pt.s;
        }
      }
      targetS = clamp(bestS, 0, maxS);
      dirty = true;
      return true;
    },
    pick,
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
    },
  };
}
