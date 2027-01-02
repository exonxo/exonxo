/**
 * Formation maths shared by FormationDiagram, TimingMarker and FormationMini.
 *
 * UNITS
 * - World px: the TopDownRoad coordinate system (1080x1920 frame, 1 px = 1 cm ACROSS the road, so a lane
 *   is 360 px wide). Along the road the diagram is NOT to scale: following time is drawn as
 *   `secondPx` px per second (real 2 s @ 60 km/h ≈ 33 m would never fit 9:16).
 * - Gaps are in SECONDS of following time, measured front wheel to front wheel (the same point on each
 *   bike), exactly how the fixed-roadside-marker count works: when the rider ahead's front wheel passes
 *   the marker you start counting, and stop when your own front wheel passes it.
 * - The group travels UP the screen; the road scrolls DOWN at `secondPx / fps` px per frame, so a marker
 *   needs exactly `fps` frames (1 s) to travel `secondPx` px = from one rider to a rider 1 s behind.
 *
 * SAFETY CONTENT (MSF group-riding guidance, mirrored for India's LEFT-hand traffic)
 * - Staggered stays inside ONE lane (ours = the LEFT lane): leader in the RIGHT third (toward the centre
 *   line), next rider in the LEFT third, alternating. ≥ 1 s to the diagonal rider, ≥ 2 s in the same track.
 * - Single file: ≥ 2 s between riders, more when needed (`extra`).
 * - Staggered -> single file: every follower FIRST drops back (all gaps stretch together, so the gap to the
 *   rider ahead never shrinks below 1 s), THEN slides laterally into line, front to back. Nobody cuts in.
 */
import {Easing} from 'remotion';
import {VIDEO} from '../../brand/tokens';
import {EASE} from '../../lib/anim';
import {TOPDOWN, topDownHeading, topDownLaneX} from '../env/TopDownRoad';
import {BIKE} from '../moto';
import type {BikeVariant} from '../moto';
import type {RiderLook} from '../characters/looks';
import {BRO, CAPTAIN, RIDER_ADV, RIDER_TOUR} from '../characters/looks';

export type FormationRider = {variant: BikeVariant; look: RiderLook | null};

export const DEFAULT_RIDERS: FormationRider[] = [
  {variant: 'ronin', look: CAPTAIN}, // 1 leader
  {variant: 'himalayan', look: RIDER_ADV}, // 2 offset (diagonal) rider
  {variant: 'ktm390adv', look: RIDER_TOUR}, // 3 same track as the leader
  {variant: 'sport', look: BRO}, // 4 the Bro, last
];

export const FORMATION = {
  fps: VIDEO.fps,
  /** on-screen px per second of following time (same-track gap = 2 * secondPx) */
  secondPx: 250,
  /** MotoTopDown scale (1 = 1 px per cm). Bikes are slightly shrunk so the gaps read as long. */
  bikeScale: 0.78,
  /** world y of the leader's FRONT WHEEL */
  leaderY: 340,
  /** lane fractions (0 = left edge line side, 1 = centre line side) */
  fracLeaderTrack: 0.75, // middle of the right third -> toward the centre line
  fracOffsetTrack: 0.25, // middle of the left third
  /** single-file track (lane centre: clear of the centre line in bends) */
  fracSingle: 0.5,
  /** `extra` = 1 adds this many seconds to every single-file gap (2 s -> 3 s) */
  extraSec: 1,
  /** minimums (s) */
  offsetMin: 1,
  sameTrackMin: 2,
  singleMin: 2,
  /** world x of the roadside km stones TopDownRoad draws on the left verge (curve = 0) */
  markerX: TOPDOWN.ourLane.left - 46 - 30,
  /** TopDownRoad km-stone tiling (period, phase) - used to make our timing marker one of its stones */
  kmStone: {period: 1300, phase: 300},
  /** label safe box (screen px): burned-in captions sit at y ~1170-1345, Instagram UI below / right */
  safe: {x0: 90, x1: 900, y0: 260, y1: 1150},
} as const;

/** px per frame the world scrolls for a given secondPx (the ONLY speed that keeps the stopwatch honest). */
export const scrollSpeed = (secondPx: number) => secondPx / FORMATION.fps;

/** Bike centre -> front-tyre leading edge, in cm (MotoTopDown local units, bike faces -y). */
export const frontOffsetCm = (v: BikeVariant) => {
  const b = BIKE[v];
  return b.wheelbase + b.frontR - (b.rearX + b.frontX) / 2;
};
/** Bike centre -> rearmost point, in cm. */
export const rearOffsetCm = (v: BikeVariant) => (BIKE[v].frontX - BIKE[v].rearX) / 2;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const sat = (t: number) => Math.max(0, Math.min(1, t));
const smooth = Easing.bezier(0.45, 0, 0.25, 1);

export type LayoutInput = {
  riders: FormationRider[];
  secondPx: number;
  leaderY: number;
  bikeScale: number;
  /** 0 = staggered, 1 = single file. [0, 0.5] drop back, [0.5, 1] lateral, front to back. */
  single: number;
  /** 0..1 extra single-file gap (adds extraSec * extra seconds to each single-file gap) */
  extra: number;
  extraSec: number;
  /** 0..1 bad example: rider `pair[0]` rides up alongside rider `pair[1]` */
  sideBySide: number;
  pair: [number, number];
  curve: number;
  fracLeader: number;
  fracOffset: number;
  fracSingle: number;
};

export type RiderPos = {
  i: number;
  /** seconds of following time behind the leader (front wheel to front wheel) */
  gapSec: number;
  frac: number;
  /** world px: front tyre leading edge */
  frontY: number;
  /** world px: bike centre (MotoTopDown origin) */
  x: number;
  y: number;
  /** world px: rear-most point */
  rearY: number;
  rot: number;
  /** world px x of the front wheel (differs from x on bends) */
  frontX: number;
  /** true while dropping back during the staggered -> single morph */
  dropping: boolean;
};

/** Split of the `single` morph: drop-back phase and lateral phase never overlap. */
export const morphPhases = (single: number) => ({drop: smooth(sat(single / 0.5)), lateral: sat((single - 0.5) / 0.5)});

export const formationLayout = (o: LayoutInput): RiderPos[] => {
  const n = o.riders.length;
  const {drop, lateral} = morphPhases(o.single);
  const singleGap = FORMATION.singleMin + o.extraSec * o.extra;
  const gaps = o.riders.map((_, i) => lerp(i * FORMATION.offsetMin, i * singleGap, drop));
  // bad example: pair[0] closes up until it is level with pair[1]
  const [a, b] = o.pair;
  if (o.sideBySide > 0 && a < n && b < n) gaps[a] = lerp(gaps[a], gaps[b], smooth(sat(o.sideBySide)));
  const stagger = 0.14;
  return o.riders.map((r, i) => {
    const fracStag = i % 2 === 0 ? o.fracLeader : o.fracOffset;
    // lateral slide: leader first, then each follower in turn (front to back)
    const w = 1 - stagger * (n - 1);
    const lp = EASE.inOut(sat((lateral - i * stagger) / w));
    const frac = lerp(fracStag, o.fracSingle, lp);
    const frontY = o.leaderY + gaps[i] * o.secondPx;
    const y = frontY + frontOffsetCm(r.variant) * o.bikeScale;
    const rot = topDownHeading(y, o.curve);
    const x = topDownLaneX('our', frac, y, o.curve);
    const fo = frontOffsetCm(r.variant) * o.bikeScale;
    const rad = (rot * Math.PI) / 180;
    return {
      i,
      gapSec: gaps[i],
      frac,
      frontY: y - fo * Math.cos(rad),
      frontX: x + fo * Math.sin(rad),
      x,
      y,
      rearY: y + rearOffsetCm(r.variant) * o.bikeScale,
      rot,
      dropping: i > 0 && o.single > 0.01 && o.single < 0.5,
    };
  });
};

/** Camera: world point (fx, fy) stays put, everything scales by s about it, then moves by (x, y). */
export type FormationCamera = {s: number; fx: number; fy: number; x?: number; y?: number};
export const IDENTITY_CAM: FormationCamera = {s: 1, fx: 540, fy: 960};
export const toScreen = (c: FormationCamera, wx: number, wy: number) => ({
  x: c.fx + (c.x ?? 0) + (wx - c.fx) * c.s,
  y: c.fy + (c.y ?? 0) + (wy - c.fy) * c.s,
});
export const toWorld = (c: FormationCamera, sx: number, sy: number) => ({
  x: c.fx + (sx - c.fx - (c.x ?? 0)) / c.s,
  y: c.fy + (sy - c.fy - (c.y ?? 0)) / c.s,
});

/**
 * Camera that keeps the leader's front wheel where it is and scales the formation so its last rear wheel
 * lands at `bottom` (screen px). Never zooms in past 1. Pivot x = our lane centre, so the lane stays put.
 */
export const fitCamera = (pos: RiderPos[], bottom = 1230): FormationCamera => {
  const top = pos[0].frontY;
  const last = Math.max(...pos.map((p) => p.rearY));
  const s = Math.min(1, (bottom - top) / Math.max(1, last - top));
  return {s, fx: (TOPDOWN.ourLane.left + TOPDOWN.ourLane.right) / 2, fy: top};
};

export const lerpCam = (a: FormationCamera, b: FormationCamera, t: number): FormationCamera => ({
  s: lerp(a.s, b.s, t),
  fx: lerp(a.fx, b.fx, t),
  fy: lerp(a.fy, b.fy, t),
  x: lerp(a.x ?? 0, b.x ?? 0, t),
  y: lerp(a.y ?? 0, b.y ?? 0, t),
});

