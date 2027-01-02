import React from 'react';
import {hash} from '../../../lib/anim';
import {f1, rnd} from './kit3';

/**
 * ROUGH-SURFACE KIT (Ep03 v3 detail pass): bad-road + trail surface detail drawn ON THE GROUND
 * PLANE and projected through a set's own perspective, so the same pothole / rut / rock cluster
 * works in the side-scroll sets, the depth sets and the chase camera.
 *
 * A `GMap` maps ground cm (a = along the direction of travel, b = across it) to a screen point
 * {x, y} and the local px-per-cm `s`. Every set builds its own GMap (see sideMap below and the
 * sets' headers). Shading is done in SCREEN space with the series key light (upper right): holes
 * and grooves are dark on their upper-right inner side with a lit lower-left lip; stones have a lit
 * upper-right facet, a shaded lower-left facet and a flat cut shadow falling to the left.
 *
 * ART-V3 §1: flat cut shadows (no blur), contact shadow under every stone, a second (thin, dark)
 * line weight only on NEAR objects (s above `NEAR_S`). Everything is deterministic (seeded hash).
 * Scatter is batched into a handful of <path> nodes per feature to keep per-frame SVG node counts
 * low (a 2-minute video is ~4000 frames).
 */
export type GPt = {x: number; y: number; s: number};
export type GMap = (a: number, b: number) => GPt;
export type XY = {x: number; y: number};

/** px/cm above which an object counts as "near" and gets the thin contour line */
export const NEAR_S = 2.0;

export const R3 = {
  // worn village tarmac (sun-bleached, dusty) + repairs
  tar: '#8C8E90',
  tarLight: '#A4A5A3',
  tarShade: '#75787C',
  tarPatch: '#5C5F65', // newer bitumen patch
  tarPatchOld: '#6E7175',
  tarEdge: '#35363A', // broken edge / crack
  tarBroken: '#A9A398', // crumbled rim, exposed aggregate
  tarDust: '#C2B297',
  // old concrete
  conc: '#B7B2A8',
  concLight: '#C9C4B8',
  concShade: '#9C978C',
  // hard-packed dirt
  hardpack: '#C9A377',
  hardLight: '#DEBE92',
  hardShade: '#A8845A',
  hardDeep: '#8A6844',
  // gravel + rock
  gravelLit: '#EFE7D6',
  gravel: '#CBC1AE',
  gravelMid: '#A59A87',
  gravelDark: '#7A6E5D',
  rock: '#A9A092',
  rockLit: '#DCD4C4',
  rockShade: '#756C5F',
  rockLine: '#3A332B',
  // soft sand
  sand: '#E7D3A4',
  sandLit: '#F5E8C8',
  sandShade: '#C9B07E',
  // holes
  holeDirt: '#5E4632',
  floorDirt: '#8E6E4C',
  holeTar: '#2E2B2A',
  floorTar: '#7C6650',
  /** cut-shadow colour: one flat, slightly cool dark shape (use at 0.16–0.3 opacity) */
  cut: '#14202C',
  paintWorn: '#E8E5D9',
  lime: '#F3F0E6',
};

const p2 = (p: XY) => `${f1(p.x)} ${f1(p.y)}`;
export const polyD = (pts: XY[]) => (pts.length ? `M ${pts.map(p2).join(' L ')} Z` : '');
export const lineD = (pts: XY[]) => (pts.length ? `M ${pts.map(p2).join(' L ')}` : '');

/**
 * Side-scroll ground map (PracticeLane / EasyTrail / RoughRoadShowcase): a = WORLD cm along the lane
 * (world px / pxPerCm), b = cm across it, + toward the camera. Rows converge on (vpx, horizon) with
 * true perspective; `zl` is the camera's distance (cm) to the lane line.
 */
export const SIDE_ZL = 500;
export const sideMap = (horizon: number, laneY: number, pxPerCm: number, vpx: number, scroll: number, yOff: (worldPx: number) => number = () => 0): GMap => (a, b) => {
  const k = SIDE_ZL / Math.max(80, SIDE_ZL - b);
  const wx = a * pxPerCm;
  return {x: vpx + (wx - scroll - vpx) * k, y: horizon + (laneY - horizon) * k + yOff(wx) * k, s: pxPerCm * k};
};
/** across-lane cm (b) of a ground row at screen y, for sideMap */
export const sideB = (horizon: number, laneY: number, y: number) => SIDE_ZL * (1 - (laneY - horizon) / Math.max(1, y - horizon));

/** irregular closed outline on the ground (centre a,b; radii ra along, rb across), projected */
export const blob = (G: GMap, a: number, b: number, ra: number, rb: number, seed: number, n = 16, jit = 0.16): XY[] =>
  Array.from({length: n}, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    const r = 1 + jit * hash(seed * 1.31 + i * 1.7) + jit * 0.5 * hash(seed * 0.7 + i * 5.3);
    return G(a + ra * r * Math.cos(t), b + rb * r * Math.sin(t));
  });

const extent = (pts: XY[]) => {
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = Infinity;
  let y1 = -Infinity;
  for (const p of pts) {
    x0 = Math.min(x0, p.x);
    x1 = Math.max(x1, p.x);
    y0 = Math.min(y0, p.y);
    y1 = Math.max(y1, p.y);
  }
  return {cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0};
};
/** scale a screen polygon about its bbox centre and shift it (hole floors, inner faces) */
const inset = (pts: XY[], kx: number, ky: number, dx = 0, dy = 0): XY[] => {
  const e = extent(pts);
  return pts.map((p) => ({x: e.cx + (p.x - e.cx) * kx + dx, y: e.cy + (p.y - e.cy) * ky + dy}));
};
/** the lower-left run of a closed screen outline (where the key light catches a hole's lip) */
const lowerLeft = (pts: XY[], thr = 0.25): XY[] => {
  const e = extent(pts);
  const on = pts.map((p) => -(p.x - e.cx) / Math.max(1, e.w) + (p.y - e.cy) / Math.max(1, e.h) > thr);
  const start = on.findIndex((v, i) => v && !on[(i - 1 + on.length) % on.length]);
  if (start < 0) return [];
  const out: XY[] = [];
  for (let i = 0; i < pts.length; i++) {
    const j = (start + i) % pts.length;
    if (!on[j]) break;
    out.push(pts[j]);
  }
  return out;
};

/* ------------------------------------------------------------------ pebbles + rocks (batched) */

/** one angular pebble as a path fragment (screen px) */
export const pebbleD = (x: number, y: number, rx: number, ry: number, v = 0) =>
  v > 0.5
    ? `M ${f1(x - rx)} ${f1(y + ry * 0.2)} L ${f1(x - rx * 0.3)} ${f1(y - ry)} L ${f1(x + rx)} ${f1(y - ry * 0.4)} L ${f1(x + rx * 0.5)} ${f1(y + ry)} Z`
    : `M ${f1(x - rx)} ${f1(y - ry * 0.3)} L ${f1(x + rx * 0.2)} ${f1(y - ry)} L ${f1(x + rx)} ${f1(y + ry * 0.1)} L ${f1(x + rx * 0.1)} ${f1(y + ry)} L ${f1(x - rx * 0.7)} ${f1(y + ry * 0.7)} Z`;

export type Gravel3 = [lit: string, mid: string, dark: string];

/**
 * Gravel scattered over a ground rectangle (a0..a1 × b0..b1), batched into 3 tone paths.
 * `bAt` (0..1 → b) replaces the uniform spread across the lane (pass a map that is uniform in
 * SCREEN y to keep the near ground from looking sparse); `maxPx` caps pebble size near the camera.
 */
export const gravelD = (G: GMap, a0: number, a1: number, b0: number, b1: number, n: number, seed: number, r0 = 0.8, r1 = 2.2, minPx = 0.5, o: {maxPx?: number; bAt?: (t: number) => number} = {}): Gravel3 => {
  const out: [string[], string[], string[]] = [[], [], []];
  const maxPx = o.maxPx ?? 1e9;
  for (let i = 0; i < n; i++) {
    const s0 = seed * 3.17 + i * 1.913;
    const tb = rnd(s0 * 2.31 + 1);
    const p = G(a0 + rnd(s0) * (a1 - a0), o.bAt ? o.bAt(tb) : b0 + tb * (b1 - b0));
    const r = Math.min(maxPx * (0.55 + 0.45 * rnd(s0 * 9.3)), (r0 + rnd(s0 * 3.7 + 2) ** 2 * (r1 - r0)) * p.s);
    if (r < minPx) continue;
    const t = rnd(s0 * 5.1 + 3);
    out[t < 0.3 ? 0 : t < 0.68 ? 1 : 2].push(pebbleD(p.x, p.y, r * 1.35, r * 0.7, rnd(s0 * 7.7)));
  }
  return [out[0].join(' '), out[1].join(' '), out[2].join(' ')];
};

export const GravelPaths: React.FC<{d: Gravel3; opacity?: number; fills?: [string, string, string]}> = ({d, opacity = 1, fills = [R3.gravelLit, R3.gravel, R3.gravelDark]}) => (
  <g opacity={opacity}>
    {d[2] && <path d={d[2]} fill={fills[2]} opacity={0.6} />}
    {d[1] && <path d={d[1]} fill={fills[1]} />}
    {d[0] && <path d={d[0]} fill={fills[0]} />}
  </g>
);

export type RockSpec = {x: number; y: number; r: number; seed: number};
export type RockD = {shadow: string; body: string; lit: string; shade: string};

/** faceted stones (screen px; (x, y) = contact point, r = half width) as 4 batched paths */
export const rocksD = (rocks: RockSpec[]): RockD => {
  const sh: string[] = [];
  const body: string[] = [];
  const lit: string[] = [];
  const shade: string[] = [];
  for (const k of rocks) {
    const n = 7;
    const hgt = 0.56 + 0.2 * rnd(k.seed * 2.9);
    const cy = k.y - k.r * hgt;
    const pts: XY[] = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2 + hash(k.seed + i * 3.1) * 0.25;
      const rr = k.r * (0.82 + 0.3 * rnd(k.seed * 1.7 + i * 2.3));
      pts.push({x: k.x + rr * Math.cos(t), y: Math.min(k.y, cy - rr * hgt * 1.05 * Math.sin(t))});
    }
    const c = {x: k.x - k.r * 0.12, y: cy + k.r * 0.05};
    body.push(polyD(pts));
    // i = 0 is the right-most point, angles run counter-clockwise on screen (y up): 0,1,2 = upper right
    lit.push(polyD([pts[6], pts[0], pts[1], pts[2], c]));
    shade.push(polyD([pts[3], pts[4], pts[5], c]));
    const rx = k.r * 1.25;
    const ry = k.r * 0.3;
    sh.push(`M ${f1(k.x - k.r * 0.75 - rx)} ${f1(k.y)} a ${f1(rx)} ${f1(ry)} 0 1 0 ${f1(rx * 2)} 0 a ${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-rx * 2)} 0 Z`);
  }
  return {shadow: sh.join(' '), body: body.join(' '), lit: lit.join(' '), shade: shade.join(' ')};
};

/** Draw batched rocks. `line` adds the thin near-object contour (ART-V3 second line weight). */
export const RockPaths: React.FC<{d: RockD; line?: number; tone?: string; lit?: string; shade?: string}> = ({d, line = 0, tone = R3.rock, lit = R3.rockLit, shade = R3.rockShade}) =>
  d.body ? (
    <g>
      <path d={d.shadow} fill={R3.cut} opacity={0.26} />
      <path d={d.body} fill={tone} stroke={line ? R3.rockLine : 'none'} strokeWidth={line} strokeLinejoin="round" />
      <path d={d.shade} fill={shade} opacity={0.75} />
      <path d={d.lit} fill={lit} />
    </g>
  ) : null;

/** rocks scattered in an ellipse on the ground, sorted far → near; returns specs for rocksD */
export const rockCluster = (G: GMap, a: number, b: number, ra: number, rb: number, n: number, seed: number, r0 = 4, r1 = 10): RockSpec[] => {
  const out: (RockSpec & {s: number})[] = [];
  for (let i = 0; i < n; i++) {
    const s0 = seed * 2.3 + i * 4.71;
    const t = rnd(s0) * Math.PI * 2;
    const d = Math.sqrt(rnd(s0 * 1.9 + 1));
    const p = G(a + ra * d * Math.cos(t), b + rb * d * Math.sin(t));
    out.push({x: p.x, y: p.y, r: (r0 + rnd(s0 * 3.3 + 2) ** 1.6 * (r1 - r0)) * p.s, seed: s0, s: p.s});
  }
  return out.sort((p, q) => p.y - q.y);
};

/* ------------------------------------------------------------------ holes, ruts, ripples, cracks */

/** A pothole / shallow dip seen from the side-top: crumbled rim, dark far wall, sunken floor, lit lip. */
export const Pothole: React.FC<{G: GMap; a: number; b: number; w?: number; d?: number; seed?: number; ground?: 'tar' | 'dirt'; crumbs?: boolean}> = ({
  G, a, b, w = 60, d, seed = 1, ground = 'dirt', crumbs = true,
}) => {
  const tar = ground === 'tar';
  const ra = w / 2;
  const rb = (d ?? w * 0.62) / 2;
  const jit = tar ? 0.2 : 0.11;
  const rim = blob(G, a, b, ra * 1.2, rb * 1.28, seed + 3, 18, jit * 1.2);
  const hole = blob(G, a, b, ra, rb, seed, 18, jit);
  const e = extent(hole);
  const floor = inset(hole, 0.8, 0.6, -e.w * 0.05, e.h * 0.15);
  const c = G(a, b);
  const lip = lowerLeft(hole, 0.2);
  const cr = crumbs ? gravelD(G, a - ra * 1.7, a + ra * 1.7, b - rb * 1.9, b + rb * 1.9, tar ? 26 : 16, seed + 9, 0.9, 2.6) : null;
  const inside = gravelD((x, y) => G(a + (x - 0.5) * ra * 1.1 - ra * 0.08, b + (y - 0.5) * rb * 0.8 + rb * 0.22), 0, 1, 0, 1, 7, seed + 21, 1, 2.4);
  return (
    <g>
      <path d={polyD(rim)} fill={tar ? R3.tarBroken : R3.hardLight} opacity={tar ? 0.95 : 0.7} />
      {cr && <GravelPaths d={cr} fills={tar ? [R3.gravelLit, R3.tarBroken, R3.tarEdge] : undefined} />}
      <path d={polyD(hole)} fill={tar ? R3.holeTar : R3.holeDirt} stroke={c.s > NEAR_S ? R3.rockLine : 'none'} strokeWidth={0.9} strokeLinejoin="round" />
      <path d={polyD(floor)} fill={tar ? R3.floorTar : R3.floorDirt} />
      <GravelPaths d={inside} opacity={0.8} />
      {lip.length > 1 && <path d={lineD(lip)} fill="none" stroke={tar ? '#D6D2C8' : '#F1DDB8'} strokeWidth={Math.max(1, 1.1 * c.s)} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />}
    </g>
  );
};

/** A wheel rut / groove running along `a` from a0..a1 at across-offset b (may wobble). */
export const rutD = (G: GMap, a0: number, a1: number, b: number | ((a: number) => number), w: number, seed: number, step = 20, taperEnds = true) => {
  const bf = typeof b === 'number' ? () => b : b;
  const L: XY[] = [];
  const R: XY[] = [];
  const n = Math.max(2, Math.ceil((a1 - a0) / step));
  let score = 0;
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n;
    const taper = taperEnds ? Math.min(1, Math.min(i, n - i) / 2 + 0.25) : 1;
    const bb = bf(a) + (taperEnds ? 2.2 * hash(seed + i * 0.37) : 0) + 3 * Math.sin(a / 61 + seed);
    const ww = w * (taperEnds ? 0.8 + 0.3 * rnd(seed * 1.9 + i * 0.53) : 0.92 + 0.12 * Math.sin(a / 23 + seed)) * taper * 0.5;
    const l = G(a, bb - ww);
    const r = G(a, bb + ww);
    L.push(l);
    R.push(r);
    score += -r.x + r.y + l.x - l.y;
  }
  // the floor sits toward the screen's lower-left; the dark gap is the shaded upper-right wall
  const [t0, t1] = score > 0 ? [0.4, 1] : [0, 0.6];
  const at = (i: number, t: number) => ({x: L[i].x + (R[i].x - L[i].x) * t, y: L[i].y + (R[i].y - L[i].y) * t});
  const idx = L.map((_, i) => i);
  const outer = polyD([...L, ...R.slice().reverse()]);
  const floor = polyD([...idx.map((i) => at(i, t0)), ...idx.slice().reverse().map((i) => at(i, t1))]);
  const lip = lineD(idx.map((i) => at(i, score > 0 ? 1.06 : -0.06)));
  return {outer, floor, lip};
};

export const Rut: React.FC<{d: ReturnType<typeof rutD>; s?: number; opacity?: number; wall?: string; floor?: string; lip?: string}> = ({
  d, s = 2, opacity = 1, wall = R3.hardDeep, floor = R3.hardShade, lip = R3.hardLight,
}) => (
  <g opacity={opacity}>
    <path d={d.outer} fill={wall} />
    <path d={d.floor} fill={floor} />
    <path d={d.lip} fill="none" stroke={lip} strokeWidth={Math.max(1, 1.3 * s)} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
  </g>
);

/** Washboard ripples: short ridges ACROSS the lane (b0..b1) every `pitch` cm between a0..a1; 2 batched paths. */
export const washboardD = (G: GMap, a0: number, a1: number, b0: number, b1: number, pitch = 16, seed = 1) => {
  const dark: string[] = [];
  const lit: string[] = [];
  const n = Math.floor((a1 - a0) / pitch);
  for (let i = 0; i <= n; i++) {
    const a = a0 + i * pitch + hash(seed + i * 1.3) * pitch * 0.18;
    const fade = Math.min(1, Math.min(i, n - i) / 3 + 0.35);
    const c0 = b0 + rnd(seed * 2.1 + i) * (b1 - b0) * 0.18;
    const c1 = b1 - rnd(seed * 3.3 + i) * (b1 - b0) * 0.18;
    const th = pitch * 0.2 * fade;
    const lens = (off: number, t: number) => {
      const fw: XY[] = [];
      const bk: XY[] = [];
      for (let j = 0; j <= 6; j++) {
        const u = j / 6;
        const bb = c0 + (c1 - c0) * u;
        const wv = Math.sin(u * 9 + i) * pitch * 0.06;
        const hw = t * Math.sin(Math.PI * Math.min(1, Math.max(0, u * 0.9 + 0.05)));
        fw.push(G(a + off + wv - hw, bb));
        bk.push(G(a + off + wv + hw, bb));
      }
      return polyD([...fw, ...bk.reverse()]);
    };
    dark.push(lens(0, th));
    lit.push(lens(pitch * 0.42, th * 0.8));
  }
  return {dark: dark.join(' '), lit: lit.join(' ')};
};

export const Washboard: React.FC<{d: ReturnType<typeof washboardD>; opacity?: number}> = ({d, opacity = 1}) => (
  <g opacity={opacity}>
    <path d={d.dark} fill={R3.hardShade} opacity={0.6} />
    <path d={d.lit} fill={R3.hardLight} opacity={0.8} />
  </g>
);

/** A jagged crack with a couple of branches, starting at (a, b) and heading `dir` (rad, ground). */
export const crackD = (G: GMap, a: number, b: number, len: number, dir: number, seed: number, branches = 2): string => {
  const out: string[] = [];
  const walk = (a0: number, b0: number, L: number, th: number, sd: number, depth: number) => {
    const n = Math.max(3, Math.round(L / 9));
    const pts: XY[] = [G(a0, b0)];
    let x = a0;
    let y = b0;
    let t = th;
    for (let i = 1; i <= n; i++) {
      t += hash(sd + i * 2.7) * 0.55;
      t = th + (t - th) * 0.7;
      x += (Math.cos(t) * L) / n;
      y += (Math.sin(t) * L) / n;
      pts.push(G(x, y));
      if (depth > 0 && (i === Math.round(n * 0.35) || i === Math.round(n * 0.7))) {
        walk(x, y, L * 0.45, t + (hash(sd + i) > 0 ? 1 : -1) * (0.7 + 0.5 * rnd(sd * 1.3 + i)), sd * 1.7 + i, depth - 1);
      }
    }
    out.push(lineD(pts));
  };
  walk(a, b, len, dir, seed, branches > 0 ? 1 : 0);
  return out.join(' ');
};

/** Cracks drawn dark with a thin light edge below-left (reads as a real fissure, not a pen line). */
export const Cracks: React.FC<{d: string; s?: number; color?: string; lit?: string; opacity?: number}> = ({d, s = 2, color = R3.tarEdge, lit = '#C9C7C0', opacity = 0.8}) => (
  <g opacity={opacity} fill="none" strokeLinejoin="round" strokeLinecap="round">
    <path d={d} stroke={lit} strokeWidth={Math.max(0.6, 0.55 * s)} transform={`translate(${f1(-0.5 * s)} ${f1(0.5 * s)})`} opacity={0.55} />
    <path d={d} stroke={color} strokeWidth={Math.max(0.7, 0.6 * s)} />
  </g>
);

/** A tar / concrete repair patch: a slightly irregular rectangle on the ground. */
export const patchPts = (G: GMap, a0: number, a1: number, b0: number, b1: number, seed: number): XY[] => {
  const pts: XY[] = [];
  const edge = (ax: number, bx: number, ay: number, by: number, n: number, k: number) => {
    for (let i = 0; i < n; i++) {
      const u = i / n;
      const j = hash(seed * 1.9 + k * 7.1 + i * 2.3) * 2.2;
      pts.push(G(ax + (bx - ax) * u + (ay === by ? 0 : j), ay + (by - ay) * u + (ay === by ? j : 0)));
    }
  };
  edge(a0, a1, b0, b0, 6, 0);
  edge(a1, a1, b0, b1, 3, 1);
  edge(a1, a0, b1, b1, 6, 2);
  edge(a0, a0, b1, b0, 3, 3);
  return pts;
};

/** A worn painted line on the ground: segments with seeded gaps, as [solid, faint] paths. */
export const wornLineD = (G: GMap, a0: number, a1: number, b: number, w: number, seed: number, seg = 22, wear = 0.35): [string, string] => {
  const solid: string[] = [];
  const faint: string[] = [];
  const n = Math.ceil((a1 - a0) / seg);
  for (let i = 0; i < n; i++) {
    const r = rnd(seed * 1.3 + i * 0.77);
    if (r < wear * 0.45) continue;
    const s0 = a0 + i * seg + (r < 0.6 ? rnd(seed + i) * seg * 0.3 : 0);
    const s1 = Math.min(a1, a0 + (i + 1) * seg - (rnd(seed * 2.2 + i) < wear ? seg * 0.25 : -0.4));
    const hw = (w / 2) * (0.75 + 0.25 * rnd(seed * 3.1 + i));
    const q = [G(s0, b - hw), G(s1, b - hw * 0.9), G(s1, b + hw), G(s0, b + hw * 0.9)];
    (r < wear * 1.4 ? faint : solid).push(polyD(q));
  }
  return [solid.join(' '), faint.join(' ')];
};

/** A painted line ACROSS the lane (at a, from b0..b1, width w cm), worn into chips. */
export const wornCrossD = (G: GMap, a: number, b0: number, b1: number, w: number, seed: number, seg = 14, wear = 0.3): [string, string] => {
  const solid: string[] = [];
  const faint: string[] = [];
  const n = Math.max(1, Math.ceil((b1 - b0) / seg));
  for (let i = 0; i < n; i++) {
    const r = rnd(seed * 1.7 + i * 0.91);
    if (r < wear * 0.4) continue;
    const s0 = b0 + ((b1 - b0) * i) / n;
    const s1 = b0 + ((b1 - b0) * (i + 1)) / n + 0.3;
    const hw = (w / 2) * (0.75 + 0.25 * rnd(seed * 2.3 + i));
    (r < wear * 1.3 ? faint : solid).push(polyD([G(a - hw, s0), G(a + hw, s0), G(a + hw * 0.9, s1), G(a - hw * 0.9, s1)]));
  }
  return [solid.join(' '), faint.join(' ')];
};

export const WornPaint: React.FC<{d: [string, string]; color?: string; opacity?: number}> = ({d, color = R3.paintWorn, opacity = 0.85}) => (
  <g opacity={opacity}>
    {d[1] && <path d={d[1]} fill={color} opacity={0.4} />}
    {d[0] && <path d={d[0]} fill={color} />}
  </g>
);

/** Grass tufts as 3 batched paths (dark blades, lit blades, cut shadow). (x, y) = base, h = px height. */
export const tuftsD = (list: {x: number; y: number; h: number; seed: number}[]) => {
  const dark: string[] = [];
  const lit: string[] = [];
  const sh: string[] = [];
  for (const t of list) {
    const n = 5;
    for (let i = 0; i < n; i++) {
      const ang = -0.9 + (i / (n - 1)) * 1.8 + hash(t.seed + i) * 0.25;
      const L = t.h * (0.7 + 0.35 * rnd(t.seed + i * 3.3));
      const tx = Math.sin(ang) * L * 0.75;
      const ty = -Math.cos(ang) * L;
      const bw = t.h * 0.09;
      (i >= 2 ? lit : dark).push(
        `M ${f1(t.x - bw)} ${f1(t.y)} Q ${f1(t.x + tx * 0.35)} ${f1(t.y + ty * 0.6)} ${f1(t.x + tx)} ${f1(t.y + ty)} Q ${f1(t.x + tx * 0.35 + bw)} ${f1(t.y + ty * 0.55)} ${f1(t.x + bw)} ${f1(t.y)} Z`,
      );
    }
    const rx = t.h * 0.5;
    const ry = t.h * 0.07;
    sh.push(`M ${f1(t.x - t.h * 0.32 - rx)} ${f1(t.y + ry * 0.4)} a ${f1(rx)} ${f1(ry)} 0 1 0 ${f1(rx * 2)} 0 a ${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-rx * 2)} 0 Z`);
  }
  return {dark: dark.join(' '), lit: lit.join(' '), shadow: sh.join(' ')};
};

export const TuftPaths: React.FC<{d: ReturnType<typeof tuftsD>; dry?: boolean; color?: string; hi?: string}> = ({d, dry, color, hi}) =>
  d.dark ? (
    <g>
      <path d={d.shadow} fill={R3.cut} opacity={0.16} />
      <path d={d.dark} fill={color ?? (dry ? '#8F8A4A' : '#5E8A3A')} />
      <path d={d.lit} fill={hi ?? (dry ? '#C9B96A' : '#9CC25E')} />
    </g>
  ) : null;

/* ------------------------------------------------------------------ cut shadows (ART-V3 rule 4) */

/** Flat cast shadow of a tree canopy on the ground, falling to the lower left. Screen px. */
export const TreeShadow: React.FC<{x: number; y: number; w: number; h?: number; seed?: number; opacity?: number}> = ({x, y, w, h, seed = 1, opacity = 0.2}) => {
  const hh = h ?? w * 0.12;
  const pts = Array.from({length: 18}, (_, i) => {
    const t = (i / 18) * Math.PI * 2;
    const r = 1 + 0.16 * hash(seed * 1.3 + i * 2.1);
    return {x: x - w * 0.3 + (w / 2) * r * Math.cos(t), y: y + hh * 0.25 + (hh / 2) * r * Math.sin(t)};
  });
  return <path d={polyD(pts)} fill={R3.cut} opacity={opacity} />;
};

/** Flat cast shadow of a pole / post (base x, y; height h px), falling to the lower left. */
export const PoleShadow: React.FC<{x: number; y: number; h: number; w?: number; opacity?: number; slope?: number}> = ({x, y, h, w = 5, opacity = 0.2, slope = 0.1}) => (
  <path d={`M ${f1(x - w / 2)} ${f1(y)} L ${f1(x + w / 2)} ${f1(y)} L ${f1(x - h * 0.42 + w * 0.3)} ${f1(y + h * slope * 0.42 + w * 0.5)} L ${f1(x - h * 0.42 - w * 0.4)} ${f1(y + h * slope * 0.42)} Z`} fill={R3.cut} opacity={opacity} />
);

/* ------------------------------------------------------------------ hazards (scene-placed) */

export type HazardKind = 'pothole' | 'rocks' | 'rut' | 'gravel' | 'washboard' | 'sand';

/**
 * One hazard on the ground at (a, b) cm, `w` cm long/wide along the direction of travel.
 * Used by EasyTrail / TrailChase / RoughRoadShowcase `hazards` props and by the sets' own dressing.
 */
export const Hazard: React.FC<{G: GMap; kind: HazardKind; a: number; b: number; w?: number; seed?: number; ground?: 'tar' | 'dirt'}> = ({G, kind, a, b, w, seed = 1, ground = 'dirt'}) => {
  const c = G(a, b);
  const near = c.s > NEAR_S;
  if (kind === 'pothole') return <Pothole G={G} a={a} b={b} w={w ?? 60} seed={seed} ground={ground} />;
  if (kind === 'rocks') {
    const ww = w ?? 90;
    const n = Math.max(5, Math.round(ww / 7));
    const rocks = rockCluster(G, a, b, ww / 2, Math.min(34, ww * 0.3), n, seed, 3.5, 9.5);
    const grit = gravelD(G, a - ww * 0.65, a + ww * 0.65, b - ww * 0.36, b + ww * 0.36, n * 3, seed + 5, 0.9, 2.4);
    return (
      <g>
        <path d={polyD(blob(G, a, b, ww * 0.62, Math.min(40, ww * 0.36), seed + 2, 16, 0.14))} fill={R3.hardShade} opacity={0.28} />
        <GravelPaths d={grit} />
        <RockPaths d={rocksD(rocks)} line={near ? 0.9 : 0} />
      </g>
    );
  }
  if (kind === 'rut') {
    const ww = w ?? 320;
    return <Rut d={rutD(G, a - ww / 2, a + ww / 2, b, 17, seed)} s={c.s} />;
  }
  if (kind === 'gravel') {
    const ww = w ?? 170;
    const rb = Math.min(46, ww * 0.3);
    return (
      <g>
        <path d={polyD(blob(G, a, b, ww / 2, rb, seed, 18, 0.18))} fill="#D8CBB2" opacity={0.75} />
        <path d={polyD(blob(G, a - ww * 0.04, b + rb * 0.12, ww * 0.4, rb * 0.72, seed + 4, 16, 0.2))} fill="#E6DCC6" opacity={0.6} />
        <GravelPaths d={gravelD(G, a - ww * 0.5, a + ww * 0.5, b - rb, b + rb, Math.round(ww * 0.9), seed + 7, 1, 3)} />
      </g>
    );
  }
  if (kind === 'sand') {
    const ww = w ?? 200;
    const rb = Math.min(50, ww * 0.3);
    const rip: string[] = [];
    for (let i = 0; i < 5; i++) {
      const bb = b - rb * 0.7 + (i / 4) * rb * 1.4;
      const half = (ww / 2) * Math.sqrt(Math.max(0.05, 1 - ((bb - b) / rb) ** 2)) * 0.85;
      const pts: XY[] = [];
      for (let j = 0; j <= 12; j++) {
        const aa = a - half + (j / 12) * half * 2;
        pts.push(G(aa, bb + 2.2 * Math.sin(aa / 14 + i * 1.7 + seed)));
      }
      rip.push(lineD(pts));
    }
    return (
      <g>
        <path d={polyD(blob(G, a, b, ww / 2, rb, seed, 20, 0.1))} fill={R3.sandShade} opacity={0.85} />
        <path d={polyD(inset(blob(G, a, b, ww / 2, rb, seed, 20, 0.1), 0.95, 0.86, -1.5 * c.s, 2 * c.s))} fill={R3.sand} />
        <path d={rip.join(' ')} fill="none" stroke={R3.sandShade} strokeWidth={Math.max(0.8, 0.9 * c.s)} strokeLinecap="round" opacity={0.7} />
        <path d={rip.join(' ')} fill="none" stroke={R3.sandLit} strokeWidth={Math.max(0.8, 0.8 * c.s)} strokeLinecap="round" opacity={0.8} transform={`translate(0 ${f1(1.2 * c.s)})`} />
      </g>
    );
  }
  const ww = w ?? 220;
  return <Washboard d={washboardD(G, a - ww / 2, a + ww / 2, b - 62, b + 62, 15, seed)} />;
};

/* ------------------------------------------------------------------ skewed world tiles (side-scroll) */

/** world tile indices (period px on the lane line) visible down to the far row with ratio kMin */
export const visibleTiles = (scroll: number, period: number, vpx: number, kMin: number, margin = 80, width = 1080) => {
  const x0 = vpx + (-margin - vpx) / kMin + scroll;
  const x1 = vpx + (width + margin - vpx) / kMin + scroll;
  const out: number[] = [];
  for (let n = Math.floor(x0 / period); n <= Math.floor(x1 / period); n++) out.push(n);
  return out;
};

const tileCache = new Map<string, React.ReactNode>();
/**
 * Flat ground dressing for the side-scroll sets, built ONCE per world tile and cached for the
 * whole render: `build(n, G)` draws tile n (world px n*period … (n+1)*period on the lane line) with
 * the side map at the reference scroll n*period. A point on the ground plane moves by
 * -Δscroll * (y - horizon) / (refY - horizon) when the camera travels, which is exactly an SVG skew,
 * so each frame only sets one matrix per visible tile (true perspective, no per-frame geometry).
 * Only FLAT things belong in a tile; upright things (stones, tufts, cones) are projected per frame.
 */
export const SkewTiles: React.FC<{
  /** cache namespace: must change with anything `build` depends on besides n */
  id: string; scroll: number; period: number; horizon: number; refY: number; pxPerCm: number; vpx?: number; kMin?: number;
  build: (n: number, G: GMap) => React.ReactNode;
}> = ({id, scroll, period, horizon, refY, pxPerCm, vpx = 540, kMin = 0.6, build}) => (
  <g>
    {visibleTiles(scroll, period, vpx, kMin).map((n) => {
      const key = `${id}:${n}`;
      let node = tileCache.get(key);
      if (node === undefined) {
        node = build(n, sideMap(horizon, refY, pxPerCm, vpx, n * period));
        tileCache.set(key, node);
      }
      const c = -(scroll - n * period) / (refY - horizon);
      return (
        <g key={n} transform={`matrix(1 0 ${c.toFixed(5)} 1 ${(-c * horizon).toFixed(2)} 0)`}>
          {node}
        </g>
      );
    })}
  </g>
);

const specCache = new Map<string, unknown>();
/** per-tile seeded spec, computed once (module cache) */
export const tileSpec = <T,>(id: string, n: number, make: (n: number) => T): T => {
  const key = `${id}:${n}`;
  if (!specCache.has(key)) specCache.set(key, make(n));
  return specCache.get(key) as T;
};

/** seeded notch ("bite") in an edge at absolute position a (cm): broken chunks of tarmac */
export const bite = (a: number, per: number, seed: number, depth: number, share = 0.42) => {
  const i = Math.floor(a / per);
  const r = rnd(i * 3.7 + seed);
  if (r > share) return 0;
  const t = a / per - i;
  const c = 0.3 + 0.4 * rnd(i * 1.9 + seed);
  const w = 0.12 + 0.14 * rnd(i * 2.9 + seed);
  const u = Math.abs(t - c) / w;
  return u < 1 ? depth * (0.5 + r / share * 0.5) * (1 - u * u) : 0;
};
