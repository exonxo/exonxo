import {Mood, RiderLook} from '../looks';
import {noise1} from '../../../lib/anim';
import {lookSeed, moodDelta} from './acting';
import {BIKE} from '../../moto/geometry';

/**
 * ART-V3 riding build + posture.
 *
 * `ridePose(look, pose)` re-fits any side-view pose (BIKE[v].pose, the poses.ts presets, blends, the
 * MotoRiderAbsorb world pose) to the rider's own body: torso / leg / arm lengths from `traits.build`
 * and a riding posture per character. Hands stay EXACTLY on the grips and feet EXACTLY on the pegs
 * (`hand` and `foot` are never moved); elbows and knees are re-solved with two-bone IK, and locked
 * limbs (seatedStiff / standingLocked) stay locked. Looks without traits get the pose back untouched.
 */
type V2 = [number, number];
export type RideSidePose = {hip: V2; shoulder: V2; head: V2; elbow: V2; hand: V2; knee: V2; foot: V2};

export type RideBuild = {
  /** length multipliers */
  torso: number;
  legs: number;
  arms: number;
  /** limb thickness */
  limb: number;
  /** torso depth (chest → back) */
  depth: number;
  /** shoulder / armour size */
  pad: number;
  belly: number;
  /** waist depth multiplier (V-shape < 1 < barrel) */
  waist: number;
  /** extra neck length, cm */
  neck: number;
};

export const rideBuild = (look: RiderLook): RideBuild => {
  const b = look.traits?.build;
  if (!b) return {torso: 1, legs: 1, arms: 1, limb: 1, depth: 1, pad: 1, belly: 0, waist: 1, neck: 0};
  const belly = b.belly ?? 0;
  const bulk = Math.pow(b.shoulders, 1.25) * (1 + belly * 0.1);
  return {
    torso: b.height * b.torso,
    // seated, the pegs and seat are fixed: a share of the leg length shows as a higher / lower knee
    legs: 1 + (b.height * b.legs - 1) * 0.85,
    arms: b.height * (0.5 + 0.25 * (b.legs + b.torso)),
    limb: b.limbs ?? 1 + (bulk - 1) * 0.95,
    // side view: wide shoulders read as a deep chest and big shoulder armour
    depth: 1 + (b.shoulders - 1) * 0.85,
    pad: 1 + (b.shoulders - 1) * 1.25,
    belly,
    waist: b.waist ?? 1,
    neck: b.neck ?? 0,
  };
};

/** Riding posture personality (side view). Subtle on purpose: nobody may look unsafe on the bike. */
export type RidePosture = {
  /** torso lean added to the pose, deg (+ = forward over the tank, − = sat back / upright) */
  lean: number;
  /** rounded spine 0..1: back bows out, chest caves, head sinks forward */
  slump: number;
  /** helmet nod, deg (+ = down) */
  chin: number;
  /** helmet offset from the shoulders, cm (+x = forward, +y = down) */
  head: V2;
  /** shoulder→grip reach ratio bias (− = elbows more bent / tucked in, + = straighter, looser arms) */
  elbow: number;
  /** seated hip shift along the seat, cm (+ = forward) */
  hipDx: number;
  /** idle energy: how much this rider moves at rest (0 = statue) */
  energy: number;
  /** idle character */
  idle: 'still' | 'careful' | 'bouncy' | 'nodoff' | 'swagger' | 'sway';
};

const POSTURE: Record<string, RidePosture> = {
  // tall and square: chest out, chin level, elbows relaxed. The reference everyone else is compared with
  captain: {lean: -11, slump: 0, chin: -2, head: [-1, -0.8], elbow: 0, hipDx: 0, energy: 0.2, idle: 'still'},
  // bolt upright, elbows tucked in, careful
  plan: {lean: -5, slump: 0.1, chin: 1.5, head: [0.4, 0.6], elbow: -0.1, hipDx: 3, energy: 0.5, idle: 'careful'},
  // craning forward over the bars on a long neck, chin up, looking around for the shot
  creator: {lean: 11, slump: 0.1, chin: -7, head: [5.4, -1.2], elbow: -0.03, hipDx: 2, energy: 1.2, idle: 'bouncy'},
  // rounded, slumped back; the head hangs
  latif: {lean: 7, slump: 1, chin: 15, head: [6.4, 6.6], elbow: 0.04, hipDx: -2.5, energy: 0.7, idle: 'nodoff'},
  // folded over the R15's tank: flat back, chin on the tank, peeking up under the screen
  chaprii: {lean: 14, slump: 0.25, chin: -13, head: [3.4, 4.6], elbow: -0.1, hipDx: -3, energy: 0.9, idle: 'swagger'},
  // leaned right back and loose, long straight arms, chin up
  nomad: {lean: -13, slump: 0.25, chin: -5, head: [-2.6, 0.4], elbow: 0.09, hipDx: -5, energy: 0.8, idle: 'sway'},
  // a touch hunched and forward, elbows close, scanning the road and the mirrors like he was told to
  hunter: {lean: 3, slump: 0.36, chin: 2, head: [2.4, 1.4], elbow: -0.04, hipDx: 3, energy: 0.8, idle: 'careful'},
  // Ep08. Canceller: sat back and easy, long arms, a tall man taking it slow
  canceller: {lean: -8, slump: 0.2, chin: -2, head: [-1, 0.2], elbow: 0.06, hipDx: -2, energy: 0.4, idle: 'sway'},
  // Scientist: bolt upright, chin level, elbows in: riding by the book
  scientist: {lean: -9, slump: 0, chin: 0, head: [-0.6, -0.4], elbow: -0.08, hipDx: 2, energy: 0.3, idle: 'still'},
  // Pending: forward over the wide bar, elbows out, chin up
  pending: {lean: 6, slump: 0.05, chin: -8, head: [2.4, 0.6], elbow: 0.08, hipDx: 0, energy: 0.7, idle: 'still'},
  // Clatic: tall and still, chest up
  clatic: {lean: -5, slump: 0, chin: -2, head: [-0.6, -0.8], elbow: 0.04, hipDx: -1, energy: 0.25, idle: 'still'},
  // Ep09 Priya on the R15: a composed sport crouch, back flat but not folded, chin level, elbows soft, hardly moves
  priya: {lean: 9, slump: 0.1, chin: -9, head: [2.2, 2.4], elbow: -0.04, hipDx: -1, energy: 0.35, idle: 'still'},
};

export const ridePosture = (look: RiderLook): RidePosture => {
  const hit = POSTURE[look.id];
  if (hit) return hit;
  const p = look.traits?.posture;
  if (!p) return {lean: 0, slump: 0, chin: 0, head: [0, 0], elbow: 0, hipDx: 0, energy: 0, idle: 'still'};
  // unknown trait look: derive from the standing posture (standing lean back = sat back on the bike)
  return {lean: -p.lean * 0.8, slump: p.slump, chin: -p.chin * 0.5, head: [p.slump * 3, p.slump * 3.5], elbow: 0, hipDx: -p.lean * 0.3, energy: 0.6, idle: 'still'};
};

/** Is this one of the bikes' own cruising poses (BIKE[v].pose)? Those are hand-authored with short,
 *  almost straight arms; a V3 rider relaxes them (real arm length, elbows bent). Presets from poses.ts
 *  and any custom pose keep their own elbow bend / locked limbs. */
const CRUISE = Object.values(BIKE).map((s) => s.pose);
const isCruise = (p: RideSidePose) => CRUISE.some((q) => q === p || (q.hip[0] === p.hip[0] && q.hip[1] === p.hip[1] && q.shoulder[0] === p.shoulder[0] && q.shoulder[1] === p.shoulder[1] && q.hand[0] === p.hand[0] && q.hand[1] === p.hand[1] && q.foot[0] === p.foot[0] && q.foot[1] === p.foot[1]));
/** real-proportion arm (cm), as poses.ts LIMB */
const REAL_ARM = 58;

const rad = (d: number) => (d * Math.PI) / 180;
const dist = (a: V2, b: V2) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const sm = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** two-bone joint; `side` as geometry.bend (+1 = left of a→b on screen). Out of reach → straight. */
export const bend2 = (a: V2, b: V2, l1: number, l2: number, side: number): V2 => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const ux = dx / L;
  const uy = dy / L;
  if (L >= l1 + l2 - 0.01) return [a[0] + ux * L * (l1 / (l1 + l2)), a[1] + uy * L * (l1 / (l1 + l2))];
  const t = (l1 * l1 - l2 * l2 + L * L) / (2 * L);
  const h = Math.sqrt(Math.max(0, l1 * l1 - t * t));
  return [a[0] + ux * t - uy * h * side, a[1] + uy * t + ux * h * side];
};
export const sideOf = (a: V2, b: V2, j: V2, dflt: number) => {
  const c = (b[0] - a[0]) * (j[1] - a[1]) - (b[1] - a[1]) * (j[0] - a[0]);
  // joint (nearly) on the line = a straight limb: use the natural bend side
  return Math.abs(c) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1) < 2.5 ? dflt : Math.sign(c);
};

export type RideIdle = {
  /** torso lean wobble, deg */
  lean: number;
  /** body bob, cm (+ = down) */
  bob: number;
  /** helmet nod, deg */
  nod: number;
  /** helmet yaw −1..1 (+ = toward the rider's right): looking around */
  turn: number;
};

/** Built-in idle habit while riding (pure function of frame, phase seeded per character). */
export const rideIdle = (look: RiderLook, frame: number, scale = 1, mood?: Mood): RideIdle => {
  if (!look.traits) return {lean: 0, bob: 0, nod: 0, turn: 0};
  const p = ridePosture(look);
  const md = moodDelta(look, mood);
  const s = lookSeed(look);
  const t = (frame + s * 3) / 30;
  const e = p.energy * md.energy * scale;
  const w = Math.PI * 2;
  let lean = Math.sin(t * w * 0.28) * 0.35;
  let bob = 0;
  let nod = noise1((frame + s) / 13, s) * 0.5;
  let turn = 0;
  switch (p.idle) {
    case 'careful': // a small, regular scan: up at the road, down at the clocks
      nod += Math.sin(t * w * 0.22) * 1.4;
      turn = Math.max(0, Math.sin(t * w * 0.12)) * 0.35; // mirror check
      break;
    case 'bouncy': // can't sit still
      bob += Math.sin(t * w * 1.15) * 0.45;
      nod += Math.sin(t * w * 1.15 + 0.9) * 1.6 + Math.sin(t * w * 0.31) * 1.2;
      lean += Math.sin(t * w * 0.5) * 0.8;
      turn = Math.sin(t * w * 0.19) * 0.7; // looking around for the shot
      break;
    case 'nodoff': {
      // helmet sinks slowly, then a small jerk back up
      const ph = (t * 0.26) % 1;
      const droop = ph < 0.78 ? sm(0, 0.78, ph) : 1 - sm(0.78, 0.9, ph);
      nod += droop * 7 - 2;
      lean += droop * 1.2;
      break;
    }
    case 'swagger': // head bobs to a beat only he can hear
      nod += Math.sin(t * w * 1.6) * 1.8;
      bob += Math.abs(Math.sin(t * w * 0.8)) * 0.3;
      break;
    case 'sway': // slow, heavy weight shift
      lean += Math.sin(t * w * 0.17) * 1.3;
      nod += Math.sin(t * w * 0.17 + 1.2) * 1.0;
      break;
    default:
      break;
  }
  if (md.bounce) bob += Math.sin(t * w * 1.3) * md.bounce * scale;
  return {lean: lean * e, bob: bob * e, nod: nod * e, turn: turn * Math.min(1, e)};
};

export type RideOpts = {frame?: number; idle?: number; mood?: Mood};

/** How "standing on the pegs" a pose is (0 = seated, 1 = standing): the hips are well above seat height. */
const standingOf = (hip: V2) => sm(100, 113, -hip[1]);

type Fit = RideSidePose & {lean: number; lean0: number; T: number; standing: number};

const fit = (look: RiderLook, pose: RideSidePose, o: RideOpts = {}): Fit => {
  const b = rideBuild(look);
  const p = ridePosture(look);
  const md = moodDelta(look, o.mood);
  const idle = o.frame === undefined ? {lean: 0, bob: 0, nod: 0, turn: 0} : rideIdle(look, o.frame, o.idle ?? 1, o.mood);
  const {hip: hip0, shoulder: sh0, head: head0, elbow: el0, hand, knee: kn0, foot} = pose;
  const ws = standingOf(hip0);

  // ---- hips: on the seat when seated; carried by the legs when standing (longer legs = higher hips)
  const hip: V2 = [foot[0] + (hip0[0] - foot[0]) * (1 + (b.legs - 1) * ws) + p.hipDx * (1 - ws), foot[1] + (hip0[1] - foot[1]) * (1 + (b.legs - 1) * ws) + idle.bob * 0.4];

  // ---- torso
  const v0: V2 = [sh0[0] - hip0[0], sh0[1] - hip0[1]];
  const T0 = Math.hypot(v0[0], v0[1]);
  const lean0 = (Math.atan2(v0[0], -v0[1]) * 180) / Math.PI;
  const T = T0 * b.torso;
  let lean = lean0 + (p.lean + md.lean) * (1 - 0.45 * ws) + idle.lean;
  const shoulderAt = (a: number): V2 => [hip[0] + Math.sin(rad(a)) * T, hip[1] - Math.cos(rad(a)) * T];

  // ---- arms: keep the pose's elbow bend (reach ratio), biased by the character; locked stays locked
  const ua0 = dist(sh0, el0);
  const fa0 = dist(el0, hand);
  const A0 = ua0 + fa0;
  const r0 = Math.min(1, dist(sh0, hand) / A0);
  const cruise = isCruise(pose);
  const locked = r0 > 0.975 && !cruise;
  const rBase = cruise ? Math.min(r0, 0.9) : r0;
  const rT = locked ? r0 : Math.max(0.6, Math.min(0.965, rBase + (p.elbow + md.elbow) * (1 - 0.5 * ws)));
  // the bikes' cruising poses were authored with short arms: a V3 rider gets real ones (elbows drop)
  const base = cruise ? Math.max(A0, REAL_ARM) : A0;
  const Amin = base * b.arms * (cruise ? 0.96 : 0.93);
  let Amax = base * b.arms * 1.08;
  let shoulder = shoulderAt(lean);
  // a short rider on far bars may borrow a little sleeve rather than ride with locked elbows
  if (!locked) Amax = Math.max(Amax, Math.min(dist(shoulder, hand) / 0.93, base * 1.12));
  let A = Math.max(Amin, Math.min(Amax, dist(shoulder, hand) / rT));
  const reach = locked ? 0.9995 : 0.985;
  if (dist(shoulder, hand) > A * reach) {
    // arms too short for this spine angle: tip the torso toward the bars until the gloves reach
    let lo = lean;
    let hi = lean + 45;
    for (let i = 0; i < 30; i++) {
      const m = (lo + hi) / 2;
      if (dist(shoulderAt(m), hand) > Amax * reach) lo = m;
      else hi = m;
    }
    lean = hi;
    shoulder = shoulderAt(lean);
    A = Amax;
  } else if (locked && dist(shoulder, hand) < Amin * 0.9995) {
    // a locked arm must stay straight: sit the torso back until it is
    let lo = lean - 30;
    let hi = lean;
    if (dist(shoulderAt(lo), hand) > Amin) {
      for (let i = 0; i < 30; i++) {
        const m = (lo + hi) / 2;
        if (dist(shoulderAt(m), hand) > Amin) lo = m;
        else hi = m;
      }
      lean = lo;
      shoulder = shoulderAt(lean);
    }
    A = Amin;
  }
  shoulder = [shoulder[0], shoulder[1] - md.shrug * 0.6];
  // cruising poses: natural upper-arm / forearm split (the authored elbows sit too close to the shoulder)
  const uaR = cruise ? 0.52 : ua0 / A0;
  const elbow = bend2(shoulder, hand, A * uaR, A * (1 - uaR), sideOf(sh0, hand, el0, 1));

  // ---- legs
  const th0 = dist(hip0, kn0);
  const sn0 = dist(kn0, foot);
  // short legs on a tall bike still reach the pegs (the leg just straightens), never stretch
  const lk = Math.max(b.legs, Math.min(1, (dist(hip, foot) * 1.02) / (th0 + sn0)));
  const knee = bend2(hip, foot, th0 * lk, sn0 * lk, sideOf(hip0, foot, kn0, -1));

  // ---- head: rides on the shoulders, stays level; sinks forward with the slump
  const dl = Math.sin(rad(Math.max(0, lean))) - Math.sin(rad(Math.max(0, lean0)));
  const neck = 0.5 + 0.5 * b.torso;
  const head: V2 = [
    shoulder[0] + (head0[0] - sh0[0]) * neck + p.head[0] + dl * 9 + md.slump * 2 + b.neck * 0.3,
    shoulder[1] + (head0[1] - sh0[1]) * neck + p.head[1] + dl * 3 + md.slump * 2.5 + md.shrug * 0.45 - b.neck * 0.8,
  ];
  return {hip, shoulder, head, elbow, hand, knee, foot, lean, lean0, T, standing: ws};
};

const round = (p: V2): V2 => [Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100];

/**
 * The pose this look is actually drawn in (same space as the input pose). `opts.frame` adds the
 * character's idle motion; leave it out for stable anchors (callouts, camera targets).
 */
export const ridePose = (look: RiderLook, pose: RideSidePose, opts: RideOpts = {}): RideSidePose => {
  if (!look.traits) return pose;
  const f = fit(look, pose, opts);
  return {hip: round(f.hip), shoulder: round(f.shoulder), head: round(f.head), elbow: round(f.elbow), hand: pose.hand, knee: round(f.knee), foot: pose.foot};
};

/** Helmet centre for a look in a pose (stable, no idle): use for callouts / camera targets. */
export const rideHead = (look: RiderLook, pose: RideSidePose): V2 => ridePose(look, pose).head;

/** Helmet nod the character adds on top of the scene's `headTilt` (deg, + = down). */
export const rideHeadTilt = (look: RiderLook, opts: RideOpts & {gaze?: [number, number]} = {}): number => {
  if (!look.traits) return 0;
  const p = ridePosture(look);
  const md = moodDelta(look, opts.mood);
  const idle = opts.frame === undefined ? 0 : rideIdle(look, opts.frame, opts.idle ?? 1, opts.mood).nod;
  return p.chin + md.nod + idle + (opts.gaze ? opts.gaze[1] * 14 : 0);
};

/** Effective spine slump 0..1 for the torso drawing. */
export const rideSlump = (look: RiderLook, mood?: Mood) => Math.max(0, Math.min(1, ridePosture(look).slump + moodDelta(look, mood).slump));
