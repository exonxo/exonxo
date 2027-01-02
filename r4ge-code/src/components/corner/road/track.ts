import {ARC_LEN, ROAD, laneCurvature, roadPoint, toRoad} from '../motion';
import type {Pose} from '../motion';
import type {RoadCam, WorldPoint} from './camera';
import type {Item} from './scenery';

/**
 * A road the road kit can draw. The kit was built round ONE road (motion.ts: straight, left bend, straight); a track is
 * the same four questions asked of any other centre line, so cameras, painter and riders can work on a different road
 * without a second engine. Lane distance `s` in metres, offsets in metres to the riders' RIGHT of the lane centre,
 * headings in degrees (0 = +y, positive = turned LEFT), as everywhere in motion.ts. Lane width is ROAD.lane on every track.
 */
export type RoadTrack = {
  id: string;
  /** the painter never draws road outside this range of lane distance */
  sMin: number;
  sMax: number;
  point: (s: number, offset?: number) => Pose;
  toRoad: (x: number, y: number) => {s: number; offset: number};
  /** lane curvature, 1/m, left positive */
  curvature: (s: number) => number;
  /** lane distances between s0 and s1 (both included) where the road outline needs a corner: sparse on straights, dense in bends */
  stations: (s0: number, s1: number) => number[];
};

const BEND0 = ROAD.straight, BEND1 = ROAD.straight + ARC_LEN;
/** The Ep06 road, exactly as the kit has always drawn it. */
export const EP06_TRACK: RoadTrack = {
  id: 'ep06',
  sMin: -520,
  sMax: 900,
  point: roadPoint,
  toRoad,
  curvature: laneCurvature,
  // the straights need only their ends, the bend one point a metre
  stations: (s0, s1) => {
    const out = [s0];
    for (let s = Math.max(s0 + 1, BEND0 - 1); s <= Math.min(s1 - 1, BEND1 + 1); s += 1) out.push(s);
    out.push(s1);
    return out;
  },
};

export type TrackSection = {
  /** metres of road */
  len: number;
  /** radius of the bend in metres: positive = LEFT-hand bend, negative = right-hand, 0 or omitted = straight */
  radius?: number;
};
/**
 * A road made of straights and bends, starting at s = 0 on the origin heading +y. Each bend's curvature eases in and out
 * over `ease` metres (a transition curve), so a rider's lean builds up instead of snapping. The centre line is worked out
 * once, half a metre at a time; before s = 0 and after the last section the road runs on straight for `run` metres.
 */
export const makeTrack = (id: string, sections: TrackSection[], {ease = 24, run = 700}: {ease?: number; run?: number} = {}): RoadTrack => {
  const STEP = 0.5;
  const bounds: {a: number; b: number; k: number}[] = [];
  let at = 0;
  for (const sec of sections) { bounds.push({a: at, b: at + sec.len, k: sec.radius ? 1 / sec.radius : 0}); at += sec.len; }
  const total = at;
  const sm = (t: number) => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };
  const curvature = (s: number) => {
    let k = 0;
    for (const b of bounds) if (b.k) k += b.k * sm((s - b.a) / ease + 0.5) * sm((b.b - s) / ease + 0.5);
    return k;
  };
  const s0 = -run, n = Math.ceil((total + 2 * run) / STEP);
  const xs = new Float64Array(n + 1), ys = new Float64Array(n + 1), hs = new Float64Array(n + 1);
  // integrate forwards from the start of the table, then shift so that s = 0 sits on the origin heading +y
  let x = 0, y = 0, h = 0;
  for (let i = 0; i <= n; i++) {
    xs[i] = x; ys[i] = y; hs[i] = h;
    const s = s0 + i * STEP, hm = h + curvature(s + STEP / 2) * STEP * 0.5;
    x += -Math.sin(hm) * STEP; y += Math.cos(hm) * STEP;
    h += curvature(s + STEP / 2) * STEP;
  }
  const i0 = Math.round(run / STEP), ox = xs[i0], oy = ys[i0], oh = hs[i0], co = Math.cos(-oh), si = Math.sin(-oh);
  for (let i = 0; i <= n; i++) { const dx = xs[i] - ox, dy = ys[i] - oy; xs[i] = dx * co - dy * si; ys[i] = dx * si + dy * co; hs[i] -= oh; }
  const deg = (r: number) => (r * 180) / Math.PI;
  const point = (s: number, offset = 0): Pose => {
    const f = (s - s0) / STEP, i = Math.max(0, Math.min(n - 1, Math.floor(f))), t = f - i;
    const hd = hs[i] + (hs[i + 1] - hs[i]) * Math.max(0, Math.min(1, t));
    // outside the table the road simply runs on straight
    const px = xs[i] + (xs[i + 1] - xs[i]) * t, py = ys[i] + (ys[i + 1] - ys[i]) * t;
    return {x: px + Math.cos(hd) * offset, y: py + Math.sin(hd) * offset, heading: deg(hd)};
  };
  const d2 = (i: number, px: number, py: number) => (xs[i] - px) ** 2 + (ys[i] - py) ** 2;
  const toRoadOf = (px: number, py: number) => {
    let best = 0, bd = Infinity;
    for (let i = 0; i <= n; i += 16) { const d = d2(i, px, py); if (d < bd) { bd = d; best = i; } }
    for (let i = Math.max(0, best - 16); i <= Math.min(n, best + 16); i++) { const d = d2(i, px, py); if (d < bd) { bd = d; best = i; } }
    const hd = hs[best], fx = -Math.sin(hd), fy = Math.cos(hd), dx = px - xs[best], dy = py - ys[best];
    return {s: s0 + best * STEP + dx * fx + dy * fy, offset: dx * fy - dy * fx};
  };
  // corners of the outline: wherever the heading has turned 0.7 degrees since the last one, and at least every 60 m
  const marks: number[] = [];
  let lastH = hs[0], lastS = s0;
  for (let i = 0; i <= n; i++) {
    const s = s0 + i * STEP;
    if (i === 0 || i === n || Math.abs(hs[i] - lastH) > 0.012 || s - lastS >= 60) { marks.push(s); lastH = hs[i]; lastS = s; }
  }
  return {
    id, sMin: s0, sMax: s0 + n * STEP, point, toRoad: toRoadOf, curvature,
    stations: (a, b) => [a, ...marks.filter((s) => s > a + 0.25 && s < b - 0.25), b],
  };
};

type Stops = readonly (readonly [number, string])[];
/** Colours of one time of day. `ridges` = more hill lines behind the two standard ones: [height in px at focal 1500, phase, colour], far to near. */
export type RoadPalette = {
  sky: Stops; hillFar: string; hillNear: string; haze: string; grass: Stops; tar: Stops; dirt: Stops;
  paint: string; cloud: string; shade: string; pale: string; deep: string;
  ridges?: readonly (readonly [number, number, string])[];
};
/**
 * Everything the painter needs to know about a road and the country it runs through. Leave `world` off a scene and it
 * draws the Ep06 road with its own trees, as before.
 */
export type RoadWorld = {
  track: RoadTrack;
  /** trees, bushes and marker posts, each at a fixed place */
  items: Item[];
  /** per item: metres from the tarmac (a drone view shrinks what stands close), and whether it stands inside a bend (shrunk most) */
  clear: number[];
  inside: boolean[];
  /** soft patches of paler and darker grass */
  patches: {pts: WorldPoint[]; pale: boolean}[];
  /** colours, if not those of the scene's `time` */
  palette?: RoadPalette;
  /** SVG text painted on the ground UNDER the road: fields, water, a bridge deck */
  ground?: (cam: RoadCam, pal: RoadPalette) => string;
  /** more things that stand up (milestones, parapets, signs), sorted by depth with the trees and the riders */
  standing?: (cam: RoadCam, pal: RoadPalette) => {depth: number; svg: string}[];
};
