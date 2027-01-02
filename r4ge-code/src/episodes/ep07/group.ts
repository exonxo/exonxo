import {ARC_LEN, ROAD, roadPoint, laneCurvature} from '../../components/corner/motion';
import type {ChaseWho} from '../../components/corner/road';
import {B, lWordOf} from './timeline';

/**
 * Ep07: ONE motion model for the whole group. Input = each rider's speed over time; distance, gaps, lean, wheel spin,
 * revs and every number on screen are read from here, so picture, overlays and engine sound cannot disagree.
 * Metres, seconds, km/h. All speeds and gaps are illustration values, not riding advice.
 */
const FPS = 30;
const deg = (r: number) => (r * 180) / Math.PI;
const smooth = (t: number) => t * t * (3 - 2 * t);
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const BEND_END = ROAD.straight + ARC_LEN;

/** illustration gearing: km/h per 1000 rpm in each gear, idle rpm */
const GEARS: Record<ChaseWho, {k: number[]; idle: number; up: number}> = {
  CAPTAIN: {k: [0, 6.6, 10.4, 14.2, 17.6], idle: 1400, up: 4300},
  LATIF: {k: [0, 8.2, 12.6, 17.0, 21.4], idle: 1200, up: 3300},
  CREATOR: {k: [0, 6.9, 10.7, 14.6, 18.4], idle: 1300, up: 4000},
  CHAPRII: {k: [0, 4.9, 7.4, 9.9, 12.2], idle: 1500, up: 6800},
  PRIYA: {k: [0, 4.9, 7.4, 9.9, 12.2], idle: 1500, up: 6800},
  HUNTER: {k: [0, 7.7, 12.0, 16.2, 20.3], idle: 1150, up: 3300},
  PLAN: {k: [0, 8.0, 12.4, 16.8, 21.2], idle: 1050, up: 3000},
  GUEST: {k: [0, 7.7, 12.0, 16.2, 20.3], idle: 1150, up: 3300},
};
type Key = [t: number, kmh: number];
const speedAt = (keys: Key[], t: number) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) return keys[i - 1][1] + (keys[i][1] - keys[i - 1][1]) * smooth((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]));
  return keys[keys.length - 1][1];
};
export type GroupSample = {x: number; y: number; heading: number; s: number; offset: number; kmh: number; acc: number; lean: number; bar: number; headYaw: number; stiff: number; press: number; spinRear: number; brakeLight: boolean; rpm: number; thr: number};
export type GroupRider = {who: ChaseWho; s0: number; speed: Key[]; /** staggered position on the straight, metres (+ = right third) */ side: number; frames: GroupSample[]};
/** 0 on the straight, 1 in the bend: the stagger closes to single file before the bend and opens again after it */
const inBend = (s: number) => smooth(cl((s - (ROAD.straight - 34)) / 26)) * (1 - smooth(cl((s - BEND_END - 8) / 30)));

export const ride = (who: ChaseWho, s0: number, speed: Key[], side: number, seconds: number): GroupRider => {
  const g = GEARS[who];
  let s = s0;
  let gear = 2;
  const frames: GroupSample[] = [];
  for (let i = 0; i <= seconds * FPS; i++) {
    const t = i / FPS;
    const kmh = speedAt(speed, t);
    const acc = (speedAt(speed, t + 0.1) - speedAt(speed, t - 0.1)) / 3.6 / 0.2;
    const offset = side * (1 - inBend(s));
    const p = roadPoint(s, offset);
    const v = kmh / 3.6;
    const k = laneCurvature(s);
    while (gear < 4 && (kmh / g.k[gear]) * 1000 > g.up) gear++;
    while (gear > 1 && (kmh / g.k[gear]) * 1000 < g.up * 0.5) gear--;
    // slight yaw while the stagger opens or closes, so nobody slides sideways
    const slip = side ? deg(Math.atan((side * (1 - inBend(s + 0.5)) - side * (1 - inBend(s - 0.5))) / 1)) : 0;
    frames.push({
      x: p.x, y: p.y, heading: p.heading - slip, s, offset, kmh, acc,
      lean: deg(Math.atan((v * v * k) / 9.81)), bar: deg(k * 1.38), headYaw: 20 * cl(laneCurvature(s + v * 1.1) * ROAD.radius), stiff: 0.1, press: 0,
      spinRear: deg((s - s0) / 0.31), brakeLight: acc < -0.4, rpm: Math.max(g.idle, (kmh / g.k[gear]) * 1000), thr: kmh < 1 ? 0 : cl(0.16 + acc * 0.42),
    });
    s += v / FPS;
  }
  return {who, s0, speed, side, frames};
};
/** state at a (fractional) frame: in between, everything is interpolated so slow motion stays smooth */
export const sampleOf = (r: GroupRider, frame: number): GroupSample => {
  const x = Math.max(0, Math.min(r.frames.length - 1, frame));
  const a = r.frames[Math.floor(x)];
  const k = x - Math.floor(x);
  if (k < 1e-4) return a;
  const b = r.frames[Math.ceil(x)];
  const out = {...a};
  (Object.keys(a) as (keyof GroupSample)[]).forEach((key) => { if (typeof a[key] === 'number') (out[key] as number) = (a[key] as number) + ((b[key] as number) - (a[key] as number)) * k; });
  return out;
};
export const find = (g: GroupRider[], who: ChaseWho) => g.find((r) => r.who === who)!;
/** metres of road between two riders (centre to centre) */
export const gapM = (g: GroupRider[], a: ChaseWho, b: ChaseWho, f: number) => sampleOf(find(g, a), f).s - sampleOf(find(g, b), f).s;

/* ---------- the first ride (scenes 2 and 4): 30 in the bend, 45 after it; everyone exits at a different time ---------- */
export const PACE = 30;
export const AWAY = 45;
const V = PACE / 3.6;
const PULL = 1.5; // seconds from 30 to 45
const SPACING = 17.5; // 2.1 s at 30 km/h
export const ORDER_BAD: ChaseWho[] = ['CAPTAIN', 'LATIF', 'CREATOR', 'CHAPRII', 'HUNTER', 'PLAN'];
export const ORDER_GOOD: ChaseWho[] = ['CAPTAIN', 'HUNTER', 'LATIF', 'CHAPRII', 'CREATOR', 'PLAN'];
const EXIT_S = BEND_END + 2;
/** the R15-to-Hunter gap is set so it is exactly 20.0 m at the moment the R15 reaches 45 km/h */
const GAP_START = 20 - ((AWAY - PACE) / 3.6) * PULL * 0.5;
const S0_BAD = [0, 1, 2, 3].map((i) => EXIT_S - i * SPACING);
S0_BAD.push(S0_BAD[3] - GAP_START, S0_BAD[3] - GAP_START - 19);
export const FIRST: GroupRider[] = ORDER_BAD.map((who, i) => {
  const te = (EXIT_S - S0_BAD[i]) / V;
  // Newbie keeps his own pace, and the sweep keeps it with him
  const keys: Key[] = i >= 4 ? [[0, PACE]] : [[0, PACE], [te, PACE], [te + PULL, AWAY]];
  return ride(who, S0_BAD[i], keys, i % 2 ? -0.6 : 0.6, 22);
});
/** clock (seconds) at which the R15 leaves the bend, and at which it reaches 45 with a gap of exactly 20 m */
export const T_LEAVE = (EXIT_S - S0_BAD[3]) / V;
export const T_COUNT = T_LEAVE + PULL;

/** Scene 2: the ride clock (frame of FIRST) for a local frame: line-up, then a cut to the R15 leaving the bend */
const pull = B.dropped.pull.from;
export const FREEZE = B.dropped.freeze.from;
const POV = B.dropped.pov;
/** the ride clock stands still while we look through Newbie's visor at the next bend (LOST, below) */
export const droppedClock = (f: number) => (f < pull ? 6 + f : Math.round((T_LEAVE - 0.5) * FPS) + Math.min(f, FREEZE) - pull - cl(f - POV.from, 0, POV.len));
/**
 * The next bend, as Newbie sees it: the R15 is already doing 45, goes round the corner and is gone. Newbie is tempted,
 * opens the throttle a little, thinks better of it and settles back to his own 30.
 */
export const LOST: GroupRider[] = [
  ride('CREATOR', 59, [[0, AWAY]], 0.6, 9),
  ride('CHAPRII', 35, [[0, AWAY]], -0.6, 9),
  ride('HUNTER', 15, [[0, PACE], [4, PACE], [4.9, 34], [5.2, 34], [6.4, PACE]], 0.6, 9),
];
/** Scene 4: rewind, then real time; the four-second count starts on "the FRONT accelerates" */
export const COUNT_F = lWordOf('accordion', 'e7_c02_accordion', 'FRONT');
export const REWIND_LEN = B.accordion.rewind.len;
export const COUNT_END = COUNT_F + 4 * FPS;
const SLOWMO = 0.06;
export const accordionClock = (f: number) => {
  const at = (l: number) => Math.round(T_COUNT * FPS) + l - COUNT_F;
  if (f > COUNT_END) return at(COUNT_END) + (f - COUNT_END) * SLOWMO; // the count is over: time almost stops, so the picture keeps the number
  if (f >= REWIND_LEN) return at(f);
  const k = cl((f - 5) / (REWIND_LEN - 6));
  return Math.round(droppedClock(FREEZE) + (at(REWIND_LEN) - droppedClock(FREEZE)) * k);
};
/** seconds since the count started, 0..4 */
export const countT = (f: number) => cl((f - COUNT_F) / FPS, 0, 4);

/* ---------- the corrected ride (scenes 6 and 7): everyone at Newbie's pace, 2.4 s apart ---------- */
export const GOOD_GAP = 20;
export const FIXED: GroupRider[] = ORDER_GOOD.map((who, i) => ride(who, 10 - i * GOOD_GAP, [[0, PACE]], i % 2 ? -0.6 : 0.6, 40));
/** sunset cruise: a little quicker on the open straight, still 2.4 s apart */
export const SUNSET_KMH = 40;
export const SUNSET: GroupRider[] = ORDER_GOOD.map((who, i) => ride(who, BEND_END + 210 - (i * SUNSET_KMH * 2.4) / 3.6, [[0, SUNSET_KMH]], i % 2 ? -0.6 : 0.6, 24));
