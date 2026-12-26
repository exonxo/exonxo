import React from 'react';
import {AbsoluteFill} from 'remotion';
import {hash} from '../../../lib/anim';
import {useSvgId} from '../common';
import {ConeSide, coneFall} from './Cones';
import {BambooClump, CoconutPalm, H, Neem, P3, Shrub, SideBackdrop, Tuft, W, f1, mix, rnd, scatter} from './kit3';
import {
  Cracks, GMap, GravelPaths, Pothole, R3, RockPaths, RockSpec, SkewTiles, TreeShadow, TuftPaths, Washboard, WornPaint, XY, bite, blob, crackD, gravelD, lineD,
  patchPts, polyD, rocksD, sideB, sideMap, tileSpec, tuftsD, visibleTiles, washboardD, wornCrossD, wornLineD,
} from './rough';

/**
 * PRACTICE LANE — side-scrolling strip of the practice ground for side-view riding demos at
 * walking pace (slow-speed control, braking drill). The camera looks straight across the lane;
 * riders travel to the RIGHT and the world slides left by `scroll` px (1:1 on the lane line).
 *
 * The whole ground is hard-packed dirt + gravel (v3: "more bad roads, less solid surface"):
 *  surface 'paved' : an old, worn strip of village tarmac laid over the dirt: crumbling edges with
 *                    bites out of them, patch repairs, cracks, a pothole or two off the riding
 *                    line, gravel washed over the edges, faded/chipped paint lines.
 *  surface 'asphalt': (Ep04) a clean, dry, closed training pad: flat fresh asphalt edge to edge, crisp
 *                    paint, no gravel, stones, cracks or weeds.
 *  surface 'dirt'  : firm, dry hard-packed dirt: gravel, tread marks, dry cracks, small stones,
 *                    tufts; markers are rough lime-powder lines (what you would chalk on dirt).
 *  surface 'gravel': loose gravel over the hardpack: a swept riding line with gravel windrows
 *                    either side, denser stones.
 * `rough` 0..1 (default 0.5) scales stones, cracks, ripples and potholes. The riding line itself
 * always stays firm and flat: this is where beginners practise.
 *
 * WORLD x is measured on the lane line (laneY) in px: a thing at world x is on screen at
 * x - scroll. Things nearer / farther than laneY use toScreen(worldX, scroll, y) (true perspective:
 * lines across the lane converge on the vanishing point at the frame centre).
 * Cones with y > laneY are drawn in FRONT of `children` (riders), the others behind.
 */
const HORIZON = 900;
const LANE_Y = 1300;
const LANE_FAR = 1226;
const LANE_NEAR = 1378;
const PX = 2.4; // px per cm on the lane line
const VPX = W / 2;
const BACK_Y = 1150; // far edge of the practice ground (fence)

/** parallax factor / scale ratio of a ground row at screen y relative to the lane line */
const depthK = (y: number) => (y - HORIZON) / (LANE_Y - HORIZON);
const toScreen = (worldX: number, scroll: number, y: number = LANE_Y) => {
  const k = depthK(y);
  const xs = worldX - scroll; // screen x on the lane line
  return {x: VPX + (xs - VPX) * k, y, s: PX * k};
};

export const PRACTICE_LANE = {
  horizonY: HORIZON,
  /** tyre-contact line for bikes riding the lane (facing right) */
  laneY: LANE_Y,
  /** px per cm at laneY (bikes/riders on the lane) */
  pxPerCm: PX,
  scale: PX,
  /** painted lane edges (px) */
  laneTop: LANE_FAR,
  laneBottom: LANE_NEAR,
  backY: BACK_Y,
  /** world x (on the lane line) → screen {x, y, s} at ground row y (default laneY) */
  toScreen,
  /** scale ratio of a ground row y relative to the lane line */
  depthK,
} as const;

export type LaneSurface = 'paved' | 'dirt' | 'gravel' | 'asphalt';

export type LaneCone = {
  /** world x (px on the lane line) */
  x: number;
  /** ground row: 'far' / 'near' lane edge, 'lane' (= laneY) or a px y. Default 'far'. */
  row?: 'far' | 'near' | 'lane' | number;
  /** frame at which the cone is hit and falls (coneFall); omit for a standing cone */
  knockAt?: number;
  dir?: 1 | -1;
};

export type LaneMarkers = {
  /** world x of a start line across the lane */
  start?: number;
  /** world x range of a shaded braking zone */
  brakeZone?: [number, number];
  /** world x range of a stop box */
  stopBox?: [number, number];
  /** optional tint for the braking zone (e.g. an EDU highlight); default neutral paint/lime */
  brakeTint?: string;
};

const rowY = (r: LaneCone['row']) => (r === undefined || r === 'far' ? LANE_FAR + 6 : r === 'near' ? LANE_NEAR - 4 : r === 'lane' ? LANE_Y : r);

/* ------------------------------------------------------------------ ground dressing (world tiles) */

const TP = 960; // world tile on the lane line, px (= 400 cm)
const TPC = TP / PX;
const bOf = (y: number) => sideB(HORIZON, LANE_Y, y);
const B_FAR = bOf(BACK_Y + 2); // ≈ -297 cm (fence side)
const B_NEAR = bOf(H + 40); // ≈ +307 cm (camera side)
const B_LT = bOf(LANE_FAR); // lane edge lines, cm across
const B_LB = bOf(LANE_NEAR);
const TAR_FAR = -180; // the tarmac strip, cm across (far / near edge before breakage)
const TAR_NEAR = 156;
const tarFarB = (a: number) => TAR_FAR + 5 * Math.sin(a / 47 + 1) + 3 * Math.sin(a / 13) + 2 * hash(Math.round(a / 10) * 0.37) + bite(a, 95, 3, 17);
const tarNearB = (a: number) => TAR_NEAR + 5 * Math.sin(a / 53 + 2) + 3 * Math.sin(a / 11 + 1) + 2 * hash(Math.round(a / 10) * 0.53 + 9) - bite(a, 110, 7, 20);

/** across-lane position that is uniform in SCREEN y between rows y0..y1 (for gravel density) */
const rowsB = (y0: number, y1: number) => (t: number) => bOf(y0 + t * (y1 - y0));
const Y_TAR_FAR = HORIZON + ((LANE_Y - HORIZON) * 500) / (500 - TAR_FAR); // ≈ 1194
const Y_TAR_NEAR = HORIZON + ((LANE_Y - HORIZON) * 500) / (500 - TAR_NEAR); // ≈ 1481

/** evenly spaced samples from a to b (inclusive), at most `step` apart */
const span = (a: number, b: number, step: number) => {
  const n = Math.max(1, Math.ceil((b - a) / step));
  return Array.from({length: n + 1}, (_, i) => a + ((b - a) * i) / n);
};

const SEED: Record<LaneSurface, number> = {paved: 1, dirt: 31, gravel: 61, asphalt: 91};

/**
 * Flat ground detail of a stretch a0..a1 (world cm) of one surface, drawn through G. Shared with
 * RoughRoadShowcase (same camera). `lines` draws the lane edge lines (paint / lime powder).
 */
export const laneGround = (surface: LaneSurface, rough: number, a0: number, a1: number, G: GMap, lines = true, part: 'all' | 'base' | 'top' = 'all'): React.ReactNode => {
  const TPC = a1 - a0;
  const sd = (a0 / 400) * 7.13 + SEED[surface];
  const at = (t: number) => a0 + t * TPC;
  const s0 = G(a0, 0).s;
  const dn0 = TPC / 400; // scatter counts below are per 400 cm
  const cnt = (v: number) => Math.max(1, Math.round(v * dn0));
  // `base` = the opaque sheets (drawn for ALL tiles first, so one tile's sheet never cuts off a neighbour's dressing)
  const base: React.ReactNode[] = [];
  const out: React.ReactNode[] = [];
  let cur = base;
  const band = (key: string, bA: (a: number) => number, bB: (a: number) => number, fill: string, opacity: number, step = 20) => {
    const A: XY[] = [];
    const B: XY[] = [];
    for (const a of span(a0 - 0.15, a1 + 0.15, step)) {
      A.push(G(a, bA(a)));
      B.push(G(a, bB(a)));
    }
    cur.push(<path key={key} d={polyD([...A, ...B.reverse()])} fill={fill} opacity={opacity} />);
  };
  const tones = (key: string, k: number, b0: number, b1: number, fills: string[], op: number[]) => {
    for (let i = 0; i < k; i++) {
      const r = rnd(sd * 1.7 + i * 3.3 + key.length);
      const c = i % fills.length;
      cur.push(<path key={`${key}${i}`} d={polyD(blob(G, at(rnd(sd + i * 2.1 + key.length)), b0 + r * (b1 - b0), 70 + r * 110, 9 + rnd(sd * 2.3 + i) * 16, sd + i, 16, 0.2))} fill={fills[c]} opacity={op[c]} />);
    }
  };

  if (surface === 'asphalt') {
    // paving seams, faint tone changes and fine aggregate; crisp continuous edge paint
    cur = out;
    band('t1', () => -150, () => -62, '#4A4D53', 0.35, 200);
    band('t2', () => -14, () => 10, '#3B3E44', 0.35, 200);
    const seam = (b: number) => lineD([G(a0 - 0.5, b), G(a1 + 0.5, b)]);
    out.push(<path key="sm" d={`${seam(-62)} ${seam(150)}`} stroke="#2C2E33" strokeWidth={2} opacity={0.55} fill="none" />);
    out.push(<path key="sj" d={lineD([G(a0 + 3, B_FAR), G(a0 + 3, B_NEAR)])} stroke="#2C2E33" strokeWidth={2} opacity={0.35} fill="none" />);
    out.push(<g key="ag" opacity={0.4}><GravelPaths d={gravelD(G, a0, a1, 0, 0, cnt(420), sd + 3, 0.25, 0.6, 0.5, {maxPx: 2.4, bAt: rowsB(BACK_Y + 10, H + 30)})} fills={['#6A6E75', '#2E3035', '#5A5D64']} /></g>);
    if (lines) {
      band('l1', () => B_LT - 2.4, () => B_LT + 2.4, '#F2EFE4', 0.92, 200);
      band('l2', () => bOf(1486) - 2.4, () => bOf(1486) + 2.4, '#F2EFE4', 0.92, 200);
    }
  } else if (surface === 'paved') {
    // dirt shoulders (the strip sits on the hardpack)
    tones('sh', 4, B_FAR + 30, B_NEAR - 60, [R3.hardShade, R3.hardLight], [0.2, 0.4]);
    // the tarmac strip: near side face (thickness) + top
    const farE: XY[] = [];
    const nearE: XY[] = [];
    for (const a of span(a0 - 1, a1 + 1, 10)) {
      farE.push(G(a, tarFarB(a)));
      nearE.push(G(a, tarNearB(a)));
    }
    base.push(<path key="lip" d={polyD([...nearE, ...nearE.slice().reverse().map((p) => ({x: p.x - 2, y: p.y + 9}))])} fill={R3.tarEdge} />);
    base.push(<path key="slab" d={polyD([...farE, ...nearE.slice().reverse()])} fill={R3.tar} />);
    base.push(<path key="farhl" d={lineD(farE)} fill="none" stroke={R3.tarLight} strokeWidth={1.6} opacity={0.8} />);
    base.push(<path key="nearhl" d={lineD(nearE)} fill="none" stroke={R3.tarBroken} strokeWidth={2.4} opacity={0.75} />);
    cur = out;
    // worn tone: bleached patches, a darker polished riding line, dust drifting in from the edges
    tones('tl', 3, -150, 120, [R3.tarLight, R3.tarShade], [0.45, 0.35]);
    band('polish', (a) => -17 + 3 * Math.sin(a / 60), (a) => 12 + 3 * Math.sin(a / 45 + 2), R3.tarShade, 0.22);
    tones('du', 2, 118, 150, [R3.tarDust], [0.5]);
    tones('df', 2, -175, -150, [R3.tarDust], [0.45]);
    // patch repairs
    if (rnd(sd * 1.1) < 0.75) {
      const pa = at(0.12 + rnd(sd * 2.7) * 0.5);
      const far = rnd(sd * 3.9) > 0.5;
      const pb = far ? -96 - rnd(sd) * 30 : 24 + rnd(sd) * 30;
      const pts = patchPts(G, pa, pa + 70 + rnd(sd * 4.3) * 70, pb, pb + 38 + rnd(sd * 5.1) * 26, sd);
      out.push(<path key="p1" d={polyD(pts)} fill={R3.tarPatch} stroke={R3.tarEdge} strokeWidth={0.8} strokeOpacity={0.5} />);
      out.push(<path key="p1h" d={lineD(pts.slice(9, 15))} fill="none" stroke="#8D9094" strokeWidth={1.4} opacity={0.7} />);
    }
    if (rnd(sd * 1.9) < 0.45) {
      const pa = at(0.55 + rnd(sd * 6.1) * 0.3);
      const pts = patchPts(G, pa, pa + 46 + rnd(sd * 7.7) * 40, -62, -28, sd + 4);
      out.push(<path key="p2" d={polyD(pts)} fill={R3.tarPatchOld} opacity={0.9} />);
    }
    // cracks
    const nc = 3 + Math.round(rough * 4);
    const cr: string[] = [];
    for (let i = 0; i < nc; i++) {
      const r = rnd(sd * 2.9 + i * 5.3);
      cr.push(crackD(G, at(rnd(sd * 1.3 + i * 2.1)), -150 + rnd(sd * 4.7 + i) * 280, 35 + r * 85, r < 0.65 ? hash(sd + i) * 0.5 + (r < 0.3 ? Math.PI : 0) : Math.PI / 2 + hash(sd + i) * 0.4, sd + i * 3.1));
    }
    out.push(<Cracks key="cr" d={cr.join(' ')} s={s0 * 0.5} />);
    // a pothole off the riding line (far side), more with rough
    if (rnd(sd * 3.3) < 0.2 + rough * 0.6) out.push(<Pothole key="ph" G={G} a={at(0.2 + rnd(sd * 8.3) * 0.6)} b={-146 + hash(sd) * 10} w={38 + rnd(sd * 9.1) * 22} seed={sd} ground="tar" />);
    // gravel washed over both edges + along the shoulders
    out.push(<GravelPaths key="gf" d={gravelD(G, a0, a1, B_FAR, TAR_FAR + 22, cnt(200), sd + 2, 0.6, 1.9)} />);
    out.push(<GravelPaths key="gn" d={gravelD(G, a0, a1, 0, 0, cnt(420), sd + 3, 0.6, 1.8, 0.5, {maxPx: 5, bAt: rowsB(Y_TAR_NEAR - 14, H + 30)})} />);
    out.push(<GravelPaths key="gn2" d={gravelD(G, a0, a1, 0, 0, cnt(150), sd + 5, 0.7, 2, 0.5, {maxPx: 5, bAt: rowsB(Y_TAR_NEAR + 6, Y_TAR_NEAR + 70)})} />);
    out.push(<GravelPaths key="ge" d={gravelD(G, a0, a1, TAR_NEAR - 10, TAR_NEAR + 14, cnt(60), sd + 4, 0.6, 1.6)} fills={[R3.tarBroken, R3.tarShade, R3.tarEdge]} />);
    // faded, chipped lane edge lines
    if (lines) {
      out.push(<WornPaint key="l1" d={wornLineD(G, a0, a1, B_LT, 3.9, sd + 50, 21, 0.4)} opacity={0.8} />);
      out.push(<WornPaint key="l2" d={wornLineD(G, a0, a1, B_LB, 3.9, sd + 51, 21, 0.4)} opacity={0.8} />);
    }
  } else {
    const loose = surface === 'gravel';
    tones('t', 5, B_FAR + 20, B_NEAR - 50, [R3.hardShade, R3.hardLight, R3.hardShade], [0.2, 0.42, 0.14]);
    if (loose) {
      // a loose gravel sheet with a swept riding line and windrows pushed up either side of it
      band('sheet', () => B_FAR, () => B_NEAR, '#D6C9AF', 0.55, 200);
      cur = out;
      band('swept', (a) => -21 + 4 * Math.sin(a / 70), (a) => 15 + 4 * Math.sin(a / 55 + 1), R3.hardpack, 0.75);
      band('w1', (a) => -33 + 4 * Math.sin(a / 70), (a) => -21 + 4 * Math.sin(a / 70), '#E9E0CB', 0.7);
      band('w2', (a) => 15 + 4 * Math.sin(a / 55 + 1), (a) => 27 + 4 * Math.sin(a / 55 + 1), '#E9E0CB', 0.6);
      band('w1s', (a) => -36 + 4 * Math.sin(a / 70), (a) => -33 + 4 * Math.sin(a / 70), R3.cut, 0.14);
    } else {
      cur = out;
      // compacted riding line (lighter, smoother)
      band('comp', (a) => -24 + 4 * Math.sin(a / 80) + 2 * Math.sin(a / 23), (a) => 17 + 4 * Math.sin(a / 61 + 1) + 2 * Math.sin(a / 19), R3.hardLight, 0.5);
    }
    // dry cracks off the riding line
    const cr: string[] = [];
    for (let i = 0; i < 2 + Math.round(rough * 3); i++) {
      const far = rnd(sd * 2.2 + i) > 0.45;
      cr.push(crackD(G, at(rnd(sd * 1.3 + i * 2.1)), far ? -80 - rnd(sd * 4.7 + i) * 180 : 50 + rnd(sd * 4.7 + i) * 180, 40 + rnd(sd + i * 1.7) * 60, rnd(sd * 3.1 + i) * 6.3, sd + i * 3.1));
    }
    out.push(<Cracks key="cr" d={cr.join(' ')} s={s0 * 0.5} color={R3.hardDeep} lit={R3.hardLight} opacity={loose ? 0.3 : 0.55} />);
    // faint washboard ripples beside the riding line
    if (rnd(sd * 3.7) < rough * 0.9) {
      const c = at(0.2 + rnd(sd * 5.9) * 0.6);
      out.push(<Washboard key="wb" d={washboardD(G, c - 55, c + 55, -100, -44, 13, sd)} opacity={0.55} />);
    }
    // gravel: sparse on the riding line, denser either side
    const dn = loose ? 2.4 : 1;
    const mx = loose ? 6.5 : 5;
    out.push(<GravelPaths key="gf" d={gravelD(G, a0, a1, 0, 0, cnt(Math.round(240 * dn)), sd + 2, 0.6, loose ? 2.4 : 2, 0.5, {maxPx: mx, bAt: rowsB(BACK_Y + 2, 1279)})} />);
    out.push(<GravelPaths key="gl" d={gravelD(G, a0, a1, -28, 22, cnt(loose ? 80 : 40), sd + 3, 0.5, 1.2)} />);
    out.push(<GravelPaths key="gn" d={gravelD(G, a0, a1, 0, 0, cnt(Math.round(460 * dn)), sd + 4, 0.6, loose ? 2.4 : 1.9, 0.5, {maxPx: mx, bAt: rowsB(1318, H + 30)})} />);
    // tread marks along the riding line + an older track wandering off it
    out.push(<WornPaint key="tr1" d={wornLineD(G, a0, a1, -3, 6.5, sd + 40, 6.5, 0.5)} color={R3.hardShade} opacity={loose ? 0.25 : 0.4} />);
    band('tr2', (a) => 46 + 26 * Math.sin(a / 310) - 4, (a) => 46 + 26 * Math.sin(a / 310) + 4, R3.hardShade, 0.2);
    // lime-powder lane edges
    if (lines) {
      out.push(<WornPaint key="l1" d={wornLineD(G, a0, a1, B_LT, 4.4, sd + 50, 15, 0.5)} color={R3.lime} opacity={0.85} />);
      out.push(<WornPaint key="l2" d={wornLineD(G, a0, a1, B_LB, 4.4, sd + 51, 15, 0.5)} color={R3.lime} opacity={0.85} />);
    }
  }
  return part === 'base' ? <g>{base}</g> : part === 'top' ? <g>{out}</g> : <g>{base}{out}</g>;
};
const buildTile = (surface: LaneSurface, rough: number, part: 'base' | 'top') => (n: number, G: GMap) => laneGround(surface, rough, n * TPC, (n + 1) * TPC, G, true, part);

/** the worn tarmac strip's edges, cm across, at world cm a (far / near), incl. the bites */
export const TAR_EDGES = {far: tarFarB, near: tarNearB, farBase: TAR_FAR, nearBase: TAR_NEAR};

type Upright = {a: number; b: number; r: number; seed: number; kind: 0 | 1 | 2};
/** upright scatter of one world tile (stones, green tufts, dry tufts), ground cm; never on the riding line */
const tileUprights = (surface: LaneSurface, rough: number) => (n: number): Upright[] => {
  const sd = n * 5.71 + SEED[surface] * 3;
  const out: Upright[] = [];
  if (surface === 'asphalt') return out;
  const paved = surface === 'paved';
  const nStones = Math.round((surface === 'gravel' ? 5 : 3) + rough * 6);
  for (let i = 0; i < nStones; i++) {
    const far = rnd(sd + i * 2.9) > 0.4;
    const b = paved ? (far ? B_FAR + 8 + rnd(sd * 1.7 + i) * (TAR_FAR - B_FAR - 4) : TAR_NEAR + 12 + rnd(sd * 1.7 + i) * 110) : far ? -44 - rnd(sd * 1.7 + i) * 240 : 40 + rnd(sd * 1.7 + i) * 190;
    out.push({a: (n + rnd(sd * 2.3 + i * 1.1)) * TPC, b, r: 2.2 + rnd(sd * 3.1 + i) ** 2 * (b > 80 ? 2.2 : 4), seed: sd + i, kind: 0});
  }
  const nTufts = surface === 'gravel' ? 4 : 8;
  for (let i = 0; i < nTufts; i++) {
    const r = rnd(sd * 4.1 + i * 3.7);
    const a = (n + rnd(sd * 5.3 + i * 1.9)) * TPC;
    // paved: grass grows along the broken tarmac edges; dirt: toward the fence and the camera
    const b = paved ? (r > 0.45 ? tarFarB(a) - 4 - rnd(sd + i) * 60 : tarNearB(a) + 8 + rnd(sd + i) * 110) : r > 0.45 ? -120 - rnd(sd + i) * 170 : 100 + rnd(sd + i) * 180;
    out.push({a, b, r: 9 + rnd(sd * 6.7 + i) * 9, seed: sd * 2 + i, kind: rnd(sd * 7.9 + i) > 0.5 ? 2 : 1});
  }
  return out;
};

export const PracticeLane: React.FC<{
  frame: number;
  surface: LaneSurface;
  /** px travelled (world slides left) */
  scroll: number;
  cones?: LaneCone[];
  markers?: LaneMarkers;
  /** 0..1 amount of stones / cracks / ripples / potholes off the riding line (default 0.5) */
  rough?: number;
  children?: React.ReactNode;
}> = ({frame, surface, scroll, cones = [], markers = {}, rough = 0.5, children}) => {
  const id = useSvgId('pl');
  const clean = surface === 'asphalt';
  const paved = surface === 'paved' || clean;
  const rq = Math.round(Math.max(0, Math.min(1, rough)) * 4) / 4;
  const G = sideMap(HORIZON, LANE_Y, PX, VPX, scroll);
  const zoneQuad = (x0: number, x1: number, y0: number, y1: number) => {
    const a = toScreen(x0, scroll, y0);
    const b = toScreen(x1, scroll, y0);
    const c = toScreen(x1, scroll, y1);
    const d = toScreen(x0, scroll, y1);
    return `M ${f1(a.x)} ${f1(y0)} L ${f1(b.x)} ${f1(y0)} L ${f1(c.x)} ${f1(y1)} L ${f1(d.x)} ${f1(y1)} Z`;
  };
  const paint = paved ? R3.paintWorn : R3.lime;
  const accent = paved ? P3.paintYellow : R3.lime;
  const wear = clean ? 0.02 : paved ? 0.3 : 0.45;
  // a marker line across the lane at world px x, between ground rows y0..y1 (chipped paint / powder)
  const cross = (key: string, wx: number, w: number, y0: number, y1: number, color: string, opacity = 0.92) => (
    <WornPaint key={key} d={wornCrossD(G, wx / PX, bOf(y0), bOf(y1), w, wx * 0.013 + key.length, paved ? 11 : 8, wear)} color={color} opacity={opacity} />
  );
  const along = (key: string, x0: number, x1: number, y: number, w: number, color: string) => (
    <WornPaint key={key} d={wornLineD(G, x0 / PX, x1 / PX, bOf(y), w, x0 * 0.017 + key.length, paved ? 14 : 10, wear)} color={color} opacity={0.92} />
  );

  const coneNode = (c: LaneCone, i: number) => {
    const y = rowY(c.row);
    const p = toScreen(c.x, scroll, y);
    if (p.x < -200 || p.x > W + 200) return null;
    const st = c.knockAt !== undefined ? coneFall(frame, c.knockAt, c.dir ?? 1) : null;
    return (
      <g key={`cone${i}`} transform={`translate(${f1(p.x)} ${f1(p.y)}) scale(${p.s.toFixed(3)})`}>
        <ConeSide angle={st?.angle} lift={st?.lift} dx={st?.dx} squash={st?.squash} dir={c.dir ?? 1} />
      </g>
    );
  };
  const backCones = cones.filter((c) => rowY(c.row) <= LANE_Y);
  const frontCones = cones.filter((c) => rowY(c.row) > LANE_Y);

  // upright scatter (stones + tufts), projected per frame and batched
  const stones: RockSpec[] = [];
  const nearStones: RockSpec[] = [];
  const tufts: {x: number; y: number; h: number; seed: number}[][] = [[], []];
  const mkUp = tileUprights(surface, rq);
  for (const n of visibleTiles(scroll, TP, VPX, 0.62, 60)) {
    for (const u of tileSpec(`pl-up-${surface}-${rq}`, n, mkUp)) {
      const p = G(u.a, u.b);
      if (p.x < -60 || p.x > W + 60) continue;
      if (u.kind === 0) (p.s > 3 ? nearStones : stones).push({x: p.x, y: p.y, r: u.r * p.s, seed: u.seed});
      else tufts[u.kind - 1].push({x: p.x, y: p.y, h: u.r * p.s, seed: u.seed});
    }
  }

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <linearGradient id={`${id}-ground`} x1={0} y1={BACK_Y} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={clean ? '#6B6F76' : mix(R3.hardLight, P3.haze, 0.22)} />
            <stop offset={0.3} stopColor={clean ? '#50535A' : R3.hardLight} />
            <stop offset={1} stopColor={clean ? '#3C3F45' : R3.hardpack} />
          </linearGradient>
          <linearGradient id={`${id}-air`} x1={0} y1={BACK_Y} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#EAF2F8" stopOpacity={0.3} />
            <stop offset={0.25} stopColor="#EAF2F8" stopOpacity={0} />
            <stop offset={0.62} stopColor={R3.cut} stopOpacity={0} />
            <stop offset={1} stopColor={R3.cut} stopOpacity={0.2} />
          </linearGradient>
          <linearGradient id={`${id}-bank`} x1={0} y1={1080} x2={0} y2={BACK_Y} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#8DB35A" />
            <stop offset={0.7} stopColor="#7FA650" />
            <stop offset={1} stopColor="#A9A66A" />
          </linearGradient>
          <filter id={`${id}-fg`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
        </defs>

        <SideBackdrop id={id} frame={frame} scroll={scroll} horizon={HORIZON} fieldsTo={1085} seed={2} />

        {/* far edge of the practice ground: grass bank, shrubs, a few trees, bamboo fence */}
        <g>
          <rect x={-20} y={1080} width={W + 40} height={BACK_Y - 1076} fill={`url(#${id}-bank)`} />
          {scatter(scroll, 0.7, 330, 71, 400).map(({k, x, r, r2}) =>
            r < 0.55 ? <TreeShadow key={`ts${k}`} x={x} y={1096} w={r < 0.4 && r >= 0.25 ? 150 : 230 + r2 * 60} h={16} seed={k} opacity={0.22} /> : null,
          )}
          {scatter(scroll, 0.7, 330, 71, 400).map(({k, x, r, r2}) =>
            r < 0.25 ? <Neem key={`n${k}`} x={x} y={1092} size={260 + r2 * 90} seed={k * 3} haze={0.12} /> :
            r < 0.4 ? <BambooClump key={`b${k}`} x={x} y={1096} s={170 + r2 * 60} seed={k * 5} haze={0.1} /> :
            r < 0.55 ? <CoconutPalm key={`p${k}`} x={x} y={1094} h={320 + r2 * 120} seed={k * 7} haze={0.1} /> : null,
          )}
          {scatter(scroll, 0.8, 190, 13, 300).map(({k, x, r, r2}) => (r < 0.6 ? <Shrub key={`s${k}`} x={x} y={1128 + r2 * 8} w={70 + r * 70} seed={k * 9} haze={0.04} flowers={r2 > 0.7} /> : null))}
          {/* dusty foot of the bank + fence (0.85) with its cut shadow */}
          <rect x={-20} y={BACK_Y - 9} width={W + 40} height={11} fill={R3.hardShade} opacity={0.5} />
          {(() => {
            const fy = 1138;
            const posts = scatter(scroll, 0.85, 120, 5, 200).map((p) => p.k);
            const off = scroll * 0.85;
            return (
              <g>
                <rect x={-20} y={fy + 1} width={W + 40} height={5} fill={R3.cut} opacity={0.2} />
                {[0.36, 0.72].map((t) => (
                  <g key={t}>
                    <rect x={-20} y={f1(fy - 50 * t - 3)} width={W + 40} height={5} rx={2.5} fill="#B89A62" />
                    <rect x={-20} y={f1(fy - 50 * t + 0.6)} width={W + 40} height={1.4} fill="#7E653C" opacity={0.7} />
                  </g>
                ))}
                {posts.map((k) => {
                  const x = k * 120 - off;
                  return (
                    <g key={k}>
                      <path d={`M ${f1(x - 4)} ${fy + 2} L ${f1(x + 4)} ${fy + 2} L ${f1(x - 22)} ${fy + 9} L ${f1(x - 30)} ${fy + 9} Z`} fill={R3.cut} opacity={0.2} />
                      <rect x={f1(x - 4)} y={fy - 52} width={8} height={54} rx={2} fill="#B89A62" />
                      <rect x={f1(x - 4)} y={fy - 52} width={3} height={54} fill="#7E653C" opacity={0.75} />
                      <rect x={f1(x + 2.4)} y={fy - 52} width={1.2} height={54} fill="#E6D2A0" opacity={0.7} />
                      {[0.36, 0.72].map((t) => (
                        <rect key={t} x={f1(x - 5)} y={f1(fy - 50 * t - 4)} width={10} height={1.6} fill="#6A5230" opacity={0.75} />
                      ))}
                    </g>
                  );
                })}
              </g>
            );
          })()}
          {scatter(scroll, 0.9, 60, 91, 100).map(({k, x, r}) => (
            clean && r > 0.35 ? null : <Tuft key={`gt${k}`} x={x} y={BACK_Y - 2 + r * 4} h={10 + r * 10} seed={k} dry={r > 0.45} />
          ))}
        </g>

        {/* GROUND: hard-packed dirt everywhere, then the surface's own dressing in world tiles */}
        <rect x={-20} y={BACK_Y} width={W + 40} height={H - BACK_Y} fill={`url(#${id}-ground)`} />
        <SkewTiles id={`pl-b-${surface}-${rq}`} scroll={scroll} period={TP} horizon={HORIZON} refY={LANE_Y} pxPerCm={PX} vpx={VPX} kMin={0.62} build={buildTile(surface, rq, 'base')} />
        <SkewTiles id={`pl-${surface}-${rq}`} scroll={scroll} period={TP} horizon={HORIZON} refY={LANE_Y} pxPerCm={PX} vpx={VPX} kMin={0.62} build={buildTile(surface, rq, 'top')} />
        <TuftPaths d={tuftsD(tufts[0])} />
        <TuftPaths d={tuftsD(tufts[1])} dry />
        <RockPaths d={rocksD(stones)} />
        <RockPaths d={rocksD(nearStones)} line={0.9} />
        {/* aerial depth: a touch of haze at the fence, a slow falloff toward the camera */}
        <rect x={-20} y={BACK_Y} width={W + 40} height={H - BACK_Y} fill={`url(#${id}-air)`} />

        {/* MARKERS */}
        {markers.brakeZone && (
          <g>
            <path d={zoneQuad(markers.brakeZone[0], markers.brakeZone[1], LANE_FAR, LANE_NEAR)} fill={markers.brakeTint ?? (paved ? P3.paintYellow : '#FFFFFF')} opacity={markers.brakeTint ? 0.28 : paved ? 0.16 : 0.12} />
            {/* diagonal hatching */}
            {(() => {
              const [z0, z1] = markers.brakeZone;
              const n = Math.max(2, Math.floor((z1 - z0) / 70));
              return Array.from({length: n}).map((_, i) => {
                const xa = z0 + ((i + 0.5) / n) * (z1 - z0);
                const a = toScreen(xa - 18, scroll, LANE_FAR + 4);
                const b = toScreen(xa + 18, scroll, LANE_NEAR - 4);
                return <path key={i} d={`M ${f1(a.x)} ${LANE_FAR + 4} L ${f1(b.x)} ${LANE_NEAR - 4}`} stroke={markers.brakeTint ?? accent} strokeWidth={6} strokeDasharray={paved ? '26 5 14 4' : '14 6 22 5'} opacity={0.5} />;
              });
            })()}
            {markers.brakeZone.map((x, i) => cross(`bz${i}`, x, 3.4, LANE_FAR, LANE_NEAR, accent))}
          </g>
        )}
        {markers.start !== undefined && cross('start', markers.start, 5.8, LANE_FAR, LANE_NEAR, paint, 0.95)}
        {markers.stopBox && (
          <g>
            <path d={zoneQuad(markers.stopBox[0], markers.stopBox[1], LANE_FAR + 14, LANE_NEAR - 14)} fill={accent} opacity={0.14} />
            {cross('sb0', markers.stopBox[0], 4.2, LANE_FAR + 14, LANE_NEAR - 14, accent)}
            {cross('sb1', markers.stopBox[1], 4.2, LANE_FAR + 14, LANE_NEAR - 14, accent)}
            {along('sbt', markers.stopBox[0], markers.stopBox[1], LANE_FAR + 17, 2.6, accent)}
            {along('sbb', markers.stopBox[0], markers.stopBox[1], LANE_NEAR - 17, 2.6, accent)}
          </g>
        )}

        {backCones.map(coneNode)}
        {children}
        {frontCones.map(coneNode)}

        {/* soft out-of-focus grass at the very bottom (well below the caption band) */}
        {!clean && <g filter={`url(#${id}-fg)`} opacity={0.95}>
          {scatter(scroll, 1.6, 150, 7, 300).map(({k, x, r}) =>
            r < (paved ? 0.4 : 0.55) ? <Tuft key={k} x={x} y={H + 30} h={120 + r * 120} seed={k * 5 + 200} color="#5E8A3C" hi="#8DB65A" dry={r > 0.3} /> : null,
          )}
        </g>}
      </svg>
    </AbsoluteFill>
  );
};
