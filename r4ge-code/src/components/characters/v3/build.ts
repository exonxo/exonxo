import {RiderLook} from '../looks';
import {V} from '../parts/geom';

/**
 * ART-V3 front-rig skeleton. `SKEL0` is the Ep01/Ep02 body every look used to share (cm, origin on
 * the ground between the feet). `skelOf(look)` bends it by `look.traits` (build + posture) so each
 * rider has their own silhouette. Looks without traits get SKEL0 back, untouched.
 */
export type Skel = {
  v3: boolean;
  headY: number;
  helmetScale: number;
  shoulderX: number;
  shoulderY: number;
  upper: number;
  fore: number;
  hipX: number;
  hipY: number;
  /** half distance between the ankles */
  feet: number;
  /** toe-out (cm the toe caps splay outward) */
  toe: number;
  /** resting pelvis side shift (+ = viewer's right): weight on one leg */
  hipShift: number;
  /** half widths of the jacket: shoulder tip, waist, hem; and of the pelvis */
  chest: number;
  waist: number;
  hem: number;
  pelvis: number;
  belly: number;
  slump: number;
  /** limb thickness multipliers */
  limb: number;
  arm: number;
  /** built-in helmet attitude from posture */
  basePitch: number;
  baseTilt: number;
  /** resting spine tilt of the whole upper body, degrees (+ = clockwise on screen) */
  spine: number;
};

export const SKEL0: Skel = {
  v3: false,
  headY: -164,
  helmetScale: 1.08,
  shoulderX: 20.5,
  shoulderY: -141,
  upper: 28,
  fore: 25,
  hipX: 9,
  hipY: -91,
  feet: 14.6,
  toe: 1.2,
  hipShift: 0,
  chest: 24.4,
  waist: 16.6,
  hem: 18,
  pelvis: 17.6,
  belly: 0,
  slump: 0,
  limb: 1,
  arm: 1,
  basePitch: 0,
  baseTilt: 0,
  spine: 0,
};

const cache = new Map<string, Skel>();

export const skelOf = (look: RiderLook): Skel => {
  const tr = look.traits;
  if (!tr) return SKEL0;
  const key = look.id + JSON.stringify(tr.build) + JSON.stringify(tr.posture);
  const hit = cache.get(key);
  if (hit) return hit;
  const b = tr.build;
  const p = tr.posture;
  const belly = b.belly ?? 0;
  const waistK = b.waist ?? 1;
  const limb = b.limbs ?? 1;
  const neck = b.neck ?? 0;
  const hips = b.hips ?? 1;
  const hipDrop = p.hipDrop ?? 0;
  const legLen = 91 * b.height * b.legs;
  const torsoLen = 50 * b.height * b.torso * (1 - 0.003 * Math.abs(p.lean));
  const hipY = -legLen;
  const shoulderY = hipY - torsoLen + p.slump * 3.4 - Math.max(0, p.chin) * 0.1;
  // the head sinks between slumped shoulders, rides higher on a long neck or a lifted chin
  const headY = shoulderY - 23 - neck + p.slump * 3.2 - Math.max(0, p.chin) * 0.12;
  const armK = b.height * (0.4 + 0.3 * b.legs + 0.3 * b.torso);
  const sk: Skel = {
    v3: true,
    headY,
    helmetScale: 1.08 * Math.max(0.94, Math.min(1.03, Math.pow(b.height, 0.45))),
    shoulderX: 20.5 * b.shoulders * (1 - 0.08 * p.slump),
    shoulderY,
    upper: 28 * armK,
    fore: 25 * armK,
    hipX: 9 * (0.4 + 0.6 * waistK) * (0.7 + 0.3 * limb) * hips + belly * 1.2,
    hipY,
    feet: p.feet ?? 14.6,
    toe: p.toeOut ?? 1.2,
    hipShift: -hipDrop * 1.05,
    chest: 24.4 * b.shoulders * (1 - 0.06 * p.slump),
    waist: 16.6 * waistK + belly * 5.4,
    hem: 18 * (0.35 + 0.65 * waistK) * hips + belly * 3.6,
    pelvis: 17.6 * (0.4 + 0.6 * waistK) * hips + belly * 2.4,
    belly,
    slump: p.slump,
    limb,
    arm: limb,
    basePitch: -p.chin * 0.03 - p.lean * 0.012 + p.slump * 0.24,
    baseTilt: p.slump * 5 - p.chin * 0.45,
    spine: -hipDrop * 0.6,
  };
  cache.set(key, sk);
  return sk;
};

const smooth = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Map a y written for the shared Ep01/Ep02 body (pose wrist targets, prop positions) onto this
 * rider's body: below the hip it scales with the legs, hip→shoulder with the torso, and near the
 * chin/visor it rides rigidly with the head. Seated, low targets ride rigidly with the hip so hands
 * still land on the table.
 */
export const warpY = (sk: Skel, y: number, seated = false): number => {
  if (!sk.v3) return y;
  const dHead = sk.headY - SKEL0.headY;
  const yHead = y + dHead;
  let yLow: number;
  if (seated) yLow = y + (sk.hipY - SKEL0.hipY);
  else if (y >= SKEL0.hipY) yLow = (y * sk.hipY) / SKEL0.hipY;
  else if (y >= SKEL0.shoulderY) yLow = sk.hipY + ((y - SKEL0.hipY) * (sk.shoulderY - sk.hipY)) / (SKEL0.shoulderY - SKEL0.hipY);
  else yLow = sk.shoulderY + (y - SKEL0.shoulderY);
  const w = smooth(-116, -131, y);
  return yLow + (yHead - yLow) * w;
};

export type GearKey = 'helmet' | 'gloves' | 'jacket' | 'pants' | 'boots';

/**
 * Anchor points for a look on the standing front rig (cm, origin on the ground between the feet,
 * resting idle stance, no tic). Scene code that pins labels or props to a rider should read these
 * instead of the fixed FRONT / GEAR_ANCHORS numbers, because V3 builds differ in height and width.
 * `seated: true` gives the SeatedFront values (origin = floor under the seat centre).
 */
export const frontAnchors = (look: RiderLook, opts: {seated?: boolean} = {}) => {
  const sk = skelOf(look);
  const dy = opts.seated ? 38 + (SKEL0.hipY - sk.hipY) : 0;
  // standing, the upper body leans from the hips (weight on one leg): the head ends up off-centre
  const lean = opts.seated ? 0 : (sk.spine * Math.PI) / 180;
  const dx = opts.seated ? 0 : sk.hipShift - Math.sin(lean) * (sk.headY - sk.hipY);
  const helmetR = 16.2 * sk.helmetScale;
  // resting wrist of the hanging arm (viewer-right)
  const wrist: V = [sk.shoulderX + 6 + dx, sk.shoulderY + (sk.upper + sk.fore) * 0.985 + dy];
  return {
    /** helmet centre */
    head: [dx, sk.headY + dy] as V,
    headY: sk.headY + dy,
    helmetTop: sk.headY - helmetR + dy,
    /** bottom edge of the chin bar */
    chinY: sk.headY + 17.4 * sk.helmetScale + dy,
    /** centre of the visor */
    visor: [dx, sk.headY - 1.6 * sk.helmetScale + dy] as V,
    shoulderY: sk.shoulderY + dy,
    shoulderX: sk.shoulderX,
    /** widest half width of the figure at the shoulders (armour included) */
    halfWidth: sk.shoulderX + 9 * sk.arm,
    chest: [dx, sk.shoulderY + 14 + dy] as V,
    hipY: sk.hipY + dy,
    belt: [dx, sk.hipY - 4 + dy] as V,
    /** centre of the hanging glove, viewer-right and viewer-left */
    handR: [wrist[0], wrist[1] + 5] as V,
    handL: [-wrist[0] + 2 * dx, wrist[1] + 5] as V,
    kneeY: sk.hipY * 0.56,
    feet: sk.feet,
    /** total standing height (ground to helmet top), cm */
    height: -(sk.headY - helmetR),
  };
};

/** Per-look replacement for hud/ep03 GEAR_ANCHORS (same keys, same meaning). */
export const gearAnchors = (look: RiderLook, hand?: V): Record<GearKey, V> => {
  const a = frontAnchors(look);
  const sk = skelOf(look);
  return {
    helmet: [a.head[0] - 10, a.headY - 6],
    gloves: hand ?? [a.handR[0], a.handR[1] - 3],
    jacket: [a.chest[0] - sk.chest * 0.45, sk.shoulderY + 17],
    pants: [sk.feet * 0.78, sk.hipY * 0.66],
    boots: [-sk.feet, -8],
  };
};

/**
 * Where an Emote (v3/Emote.tsx) sits for a look: just above and beside the helmet, clear of whatever
 * that rider carries up there (the Creator's tripod is on the viewer's right, so his default side is
 * the left). Rig units (cm), same origin as the rider. RiderFront's `emote` prop uses this and also
 * follows the live helmet (tics, slump, weight shift); use this helper to place one by hand.
 */
export const emoteAnchor = (look: RiderLook, opts: {side?: -1 | 0 | 1; seated?: boolean} = {}) => {
  const a = frontAnchors(look, {seated: opts.seated});
  const sk = skelOf(look);
  const acc = look.traits?.accessories ?? [];
  const side: -1 | 0 | 1 = opts.side ?? (acc.includes('tripod') ? -1 : 1);
  const r = 16.2 * sk.helmetScale;
  return {x: a.head[0] + side * r * 0.5, y: a.helmetTop + 3.4, side};
};

/** Stable 0..1 hash (per-character seeds for blinks, tics, scuffs). */
export const hash01 = (s: string, n = 0) => {
  let h = 2166136261 ^ n;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 13;
  h = Math.imul(h, 0x5bd1e995);
  h ^= h >>> 15;
  return ((h >>> 0) % 100000) / 100000;
};
