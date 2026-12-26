import type {OfficerPose, OfficerProps} from '../Officer';
import {V, add, angleOf, lerp, mul, sub} from '../parts/geom';
import {solveArm} from './rig';
import {clamp, smooth} from './shade';

/** Fingers index, middle, ring, little: 0 = straight, 1 = closed. `thumb` 0 = tucked, 1 = out. `roll` 0 = back of the hand to us, 1 = palm to us. */
export type HandShape = {c: readonly [number, number, number, number]; thumb: number; spread: number; roll: number};
/** `to` = wrist (cm, x from the centre line, y up negative); `e` = elbow: 1 full bend outwards, 0 pointing at us, -1 inwards; `wr` = wrist bend (deg). */
export type ArmP = {to: V; e: number; hand: HandShape; wr: number; hs: number; z: number; /** a blend: the elbow glides between the two poses' own elbows (`w` 1) or the arm swings out (`w` 0) */ mix?: {p: ArmP; q: ArmP; t: number; w: number}};
export type Pose = {a: ArmP; b: ArmP; lean: number; yaw: number; turn: number; tilt: number; pitch: number; sh: number; hip: number};

const H = {
  rest: {c: [0.34, 0.4, 0.46, 0.52], thumb: 0.35, spread: 0, roll: 0},
  flat: {c: [0, 0, 0, 0], thumb: 0.75, spread: 0.07, roll: 1},
  open: {c: [0.05, 0.1, 0.16, 0.22], thumb: 1, spread: 0.12, roll: 1},
  point: {c: [0, 0.94, 0.97, 1], thumb: 0.1, spread: 0, roll: 0},
  belt: {c: [0.2, 0.22, 0.26, 0.32], thumb: 0.9, spread: 0.02, roll: 0},
  fist: {c: [0.9, 0.93, 0.95, 0.97], thumb: 0.05, spread: 0, roll: 0},
  fan: {c: [0.02, 0.06, 0.5, 0.62], thumb: 0.9, spread: 0.13, roll: 1},
} satisfies Record<string, HandShape>;

/** An arm of a pose: `dir` = where the fingers point on screen (deg: 0 right, 90 down, -90 up); stored as a wrist bend, so blends bend like a wrist. */
export const arm = (s: 1 | -1, to: V, e: number, hand: HandShape, dir: number, hs = 1, z = 1): ArmP => {
  const r = solveArm(s, [s * 20, -139.6], to, e);
  const wr = ((((dir - angleOf(sub(r.W, r.E))) % 360) + 540) % 360) - 180;
  return {to, e, hand, wr, hs, z};
};
const rest = (s: 1 | -1) => arm(s, [s * 26, -90], 0.6, H.rest, 90 + s * 3);
const belt = (s: 1 | -1) => arm(s, [s * 22.6, -103.4], 0.92, H.belt, 90 + s * 34, 1, 2);
const base: Pose = {a: rest(-1), b: rest(1), lean: 0, yaw: 0, turn: 0, tilt: 0, pitch: 0, sh: 0, hip: 0};

/** `m` = how hard the voice is working right now (0..1): the talking hands beat with it. */
export const poseOf = (p: OfficerPose, f: number, m: number): Pose => {
  const w = (period: number, ph = 0) => Math.sin(((f + ph) * 2 * Math.PI) / period);
  switch (p) {
    case 'shout':
      return {...base, a: belt(-1), b: arm(1, [55 + w(17) * 1.4 + m * 1.5, -139 - w(17, 4) * 2.2 - m * 2.5], -0.8, H.open, -14 + w(17, 6) * 6, 1.14, 3), lean: 6, yaw: 0.42, turn: 0.42, tilt: 2, pitch: 0.06, sh: 0.5, hip: 1.5};
    case 'point':
      return {...base, a: belt(-1), b: arm(1, [56 + w(24) * 0.7 + m * 0.8, -149 + w(24, 5) * 0.7], -0.7, H.point, -12 + w(24, 3) * 2, 1.16, 3), lean: 4, yaw: 0.46, turn: 0.5, tilt: 1, sh: 0.3, hip: 1};
    case 'stop':
      return {...base, b: arm(1, [39.5, -155 + w(80) * 0.5], -0.96, H.flat, -91, 1.36, 3), lean: -1.5, sh: 0.15};
    case 'wave': {
      const k = 0.5 + 0.5 * w(44);
      return {...base, a: arm(-1, [-39 - 18 * k, -153 + 24 * k], -0.9 + 0.2 * k, H.flat, -98 - 78 * k, 1.14, 3), lean: -3, yaw: -0.3, turn: -0.42, tilt: -2, hip: -1};
    }
    case 'explain':
      return {...base, b: arm(1, [42.5 + w(50) * 1.6, -126 - w(50, 9) * 1.8 - m * 1.6], -0.74, H.open, -34 + w(50, 5) * 6, 1.16, 3), lean: 1, yaw: 0.16, turn: 0.2, tilt: 2, pitch: 0.06, sh: -0.2};
    case 'count': {
      const tap = Math.max(0, w(30)) ** 2;
      return {...base, a: arm(-1, [-9, -118.5], 0.72, H.fan, -58, 1.1, 2), b: arm(1, [18.5 + tap * 2, -124 - tap * 1.6], 0.5, H.point, 208 + tap * 4, 1, 3), lean: 0.5, turn: 0.12, tilt: -2, pitch: 0.24, sh: -0.1};
    }
    case 'hips':
      return {...base, a: belt(-1), b: belt(1), tilt: 1, sh: 0.1};
    case 'smirk':
      return {...base, a: arm(-1, [-13, -140.6 + w(9) * 0.25], 0.98, H.fist, -66, 1.04, 3), b: belt(1), lean: -4, yaw: -0.55, turn: -0.62, tilt: -5, pitch: 0.22, sh: 0.3 + w(9) * 0.12, hip: -1};
    default:
      return base;
  }
};

const mixHand = (p: HandShape, q: HandShape, t: number): HandShape => ({
  c: [0, 1, 2, 3].map((i) => lerp(p.c[i], q.c[i], t)) as [number, number, number, number],
  thumb: lerp(p.thumb, q.thumb, t), spread: lerp(p.spread, q.spread, t), roll: lerp(p.roll, q.roll, t),
});
const mixArm = (p: ArmP, q: ArmP, t: number): ArmP => {
  // the hand travels on a slight arc in front of the body, not on a ruler line
  const far = Math.hypot(q.to[0] - p.to[0], q.to[1] - p.to[1]);
  const side = (p.to[0] + q.to[0] || 1) < 0 ? -1 : 1;
  const fa = (r: ArmP) => { const o = solveArm(side, [side * 20, -139.6], r.to, r.e); return angleOf(sub(o.W, o.E)); };
  const apart = Math.abs(((((fa(q) - fa(p)) % 360) + 540) % 360) - 180);
  // elbow on the same side in both poses: it glides across, and a forearm that turns right over folds in front of the
  // body on the way. Elbow outside in one and low in the other (an arm raised sideways): the arm swings out.
  const w = p.e * q.e > 0 ? 1 : 0;
  const arc = Math.sin(Math.PI * t) * side * (w ? -13 * smooth((apart - 110) / 50) : far * 0.1);
  return {to: add([lerp(p.to[0], q.to[0], t), lerp(p.to[1], q.to[1], t)], mul([1, 0], arc)), e: lerp(p.e, q.e, t), hand: mixHand(p.hand, q.hand, t), wr: lerp(p.wr, q.wr, t), hs: lerp(p.hs, q.hs, t), z: t < 0.5 ? Math.max(p.z, q.z) : q.z, mix: {p, q, t, w}};
};
/** The same arm steered to another place: `k` 0..1 from the pose's own arm. */
export const reachArm = (s: 1 | -1, p: ArmP, r: {to: readonly [number, number]; elbow?: number; dir?: number; k?: number}): ArmP => {
  const own = solveArm(s, [s * 20, -139.6], p.to, p.e);
  const q = arm(s, [r.to[0], r.to[1]], r.elbow ?? p.e, p.hand, r.dir ?? angleOf(sub(own.W, own.E)) + p.wr, p.hs, p.z);
  return mixArm(p, q, clamp(r.k ?? 1));
};
export const mixPose = (p: Pose, q: Pose, t: number): Pose => {
  const l = (k: 'lean' | 'yaw' | 'turn' | 'tilt' | 'pitch' | 'sh' | 'hip') => lerp(p[k], q[k], t);
  return {a: mixArm(p.a, q.a, t), b: mixArm(p.b, q.b, t), lean: l('lean'), yaw: l('yaw'), turn: l('turn'), tilt: l('tilt'), pitch: l('pitch'), sh: l('sh'), hip: l('hip')};
};

/** What a mood does to the face and the body. y offsets in cm, + = down. */
export type MoodP = {browIn: number; browOut: number; corner: number; smirk: number; cheek: number; frown: number; tense: number; sh: number; fwd: number; wide: number};
export type Mood = NonNullable<OfficerProps['mood']>;
export const MOOD: Record<Mood, MoodP> = {
  angry: {browIn: 1.7, browOut: -1.1, corner: 0.9, smirk: 0, cheek: 0.25, frown: 1, tense: 1, sh: 0.9, fwd: 1, wide: 1},
  stern: {browIn: 0.8, browOut: -0.1, corner: 0.6, smirk: 0, cheek: 0, frown: 0.55, tense: 0.2, sh: 0.2, fwd: 0.2, wide: 0.2},
  calm: {browIn: -0.4, browOut: 0.1, corner: -0.1, smirk: 0, cheek: 0.1, frown: 0, tense: 0, sh: -0.5, fwd: 0, wide: 0},
  amused: {browIn: -1.5, browOut: -0.7, corner: -1, smirk: 1, cheek: 1, frown: 0, tense: 0, sh: -0.1, fwd: 0, wide: 0.5},
};
export const mixMood = (p: MoodP, q: MoodP, t: number): MoodP => Object.fromEntries((Object.keys(p) as (keyof MoodP)[]).map((k) => [k, lerp(p[k], q[k], clamp(t))])) as MoodP;
