import {BIKE, BikePose, BikeVariant, bend} from './geometry';

/**
 * Ep03 body-position presets (side view, cm, rear-axle origin, facing right; same space as BIKE[v].pose).
 * Pass the result to `<MotoRider pose={...} headTilt={...}/>` (or `MotoRiderAbsorb` in
 * characters/ep03/AbsorbRider.tsx for the bump demo).
 *
 * Every preset keeps the gloves on the bike's grips (BIKE[v].pose.hand, where the bike art draws its grip)
 * and the balls of the feet on the pegs (BIKE[v].pose.foot), except `footDab`. Elbows / knees are solved
 * with real two-bone IK from fixed bone lengths (arms are a touch longer than the legacy seated rig so the
 * elbows can actually bend on tall ADV bars; see LIMB).
 *
 * MSF ("Tips & Practice Guide for the Off-Highway Motorcyclist"): stand with "knees and elbows slightly
 * bent", "legs and arms as shock absorbers", "Look well ahead". Standing is NOT always better: it is
 * offered only where the bike suits it (`canStand`).
 *
 * Side view note: the bikes are drawn from their RIGHT side (peashooter / silencer visible), so the "near"
 * limbs RiderSide draws are the rider's right arm and right leg. For a left-foot dab, mirror the shot.
 */

type V2 = [number, number];

/** Bone lengths (cm) used by every Ep03 preset. */
export const LIMB = {torso: 53, upperArm: 31, forearm: 27, thigh: 42, shin: 52} as const;
const REACH = LIMB.upperArm + LIMB.forearm;
const LEG = LIMB.thigh + LIMB.shin;

/** helmet tilt (deg, + = nod down) to pair with each preset (RiderSide / MotoRider `headTilt`). */
export const POSE_HEAD_TILT = {
  /** eyes level, looking well ahead */
  seatedRelaxed: -2,
  /** helmet pitched down at the front wheel (the classic beginner stare) */
  seatedStiff: 24,
  /** chin up, eyes up the trail */
  standing: -6,
  /** stiff and tall, looking down over the bars */
  standingLocked: 16,
  /** staring at the ground beside the front wheel while dabbing */
  footDab: 16,
} as const;
/** = POSE_HEAD_TILT.seatedStiff */
export const STIFF_HEAD_TILT = POSE_HEAD_TILT.seatedStiff;

/** Variants with tuned Ep03 presets. Any BikeVariant works (falls back to generic tuning). */
export const POSE_VARIANTS: BikeVariant[] = ['ronin', 'classic', 'himalayan', 'xpulse210', 'cb350rs', 'hunter350', 'scrambler400x', 'guerrilla450', 'rtr310'];

/** Bikes it makes sense to show standing on the pegs (dual-sport / ADV; the Ronin as an option).
 *  The Classic, CB350RS and Hunter 350 are NOT offered a standing pose. */
export const canStand = (v: BikeVariant) => v === 'himalayan' || v === 'xpulse210' || v === 'ronin' || v === 'ktm390adv' || v === 'adventure';

type Tune = {
  /** seated: hip shift along the seat (cm, + = forward) */
  seatDx: number;
  /** seated relaxed: shoulder→grip distance as a fraction of full arm reach (lower = more elbow bend) */
  relaxArm: number;
  /** standing: hip x relative to the peg (cm, − = behind the balls of the feet) */
  standDx: number;
  /** standing: extra lean added to the solved lean (deg) */
  standLean: number;
};
const TUNE: Partial<Record<BikeVariant, Tune>> = {
  ronin: {seatDx: 0, relaxArm: 0.86, standDx: -3, standLean: 0},
  classic: {seatDx: 3, relaxArm: 0.88, standDx: -3, standLean: 0},
  himalayan: {seatDx: 1, relaxArm: 0.86, standDx: -2, standLean: 0},
  xpulse210: {seatDx: 1, relaxArm: 0.86, standDx: -2, standLean: 0},
  cb350rs: {seatDx: 1, relaxArm: 0.86, standDx: -3, standLean: 0},
  hunter350: {seatDx: 1, relaxArm: 0.86, standDx: -3, standLean: 0},
  scrambler400x: {seatDx: 1, relaxArm: 0.86, standDx: -2, standLean: 0},
  guerrilla450: {seatDx: 1, relaxArm: 0.86, standDx: -3, standLean: 0},
  rtr310: {seatDx: 0, relaxArm: 0.88, standDx: -3, standLean: 0},
};
const tune = (v: BikeVariant): Tune => TUNE[v] ?? {seatDx: 0, relaxArm: 0.86, standDx: -3, standLean: 0};

const r1 = (n: number) => Math.round(n * 10) / 10;
const P = (p: V2): V2 => [r1(p[0]), r1(p[1])];
const dist = (a: V2, b: V2) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const rad = (d: number) => (d * Math.PI) / 180;
/** standing: torso lean above which the knees bend deeper instead (deg) */
const MAX_STAND_LEAN = 42;
const shoulderOf = (hip: V2, lean: number, T: number = LIMB.torso): V2 => [hip[0] + Math.sin(rad(lean)) * T, hip[1] - Math.cos(rad(lean)) * T];

/** Lean (deg forward of vertical) that puts the shoulder `target` cm from the grip (bisection). */
const solveLean = (hip: V2, hand: V2, target: number, lo = -6, hi = 62) => {
  const f = (a: number) => dist(shoulderOf(hip, a), hand) - target;
  if (f(lo) <= 0) return lo;
  if (f(hi) >= 0) return hi;
  let a = lo;
  let b = hi;
  for (let i = 0; i < 40; i++) {
    const m = (a + b) / 2;
    if (f(m) > 0) a = m;
    else b = m;
  }
  return (a + b) / 2;
};

/** Helmet centre for a torso lean: the neck carries the head forward as the torso tips, but the
 *  head stays up (riders keep the eyes level), `drop` sinks it into the shoulders (hunch). */
const headFor = (shoulder: V2, lean: number, drop = 0, fwd = 0): V2 => {
  const s = Math.sin(rad(Math.max(0, lean)));
  return [shoulder[0] + 5 + s * 11 + fwd, shoulder[1] - 17.5 + s * 4 + drop];
};

const build = (o: {hip: V2; lean: number; hand: V2; foot: V2; torso?: number; head?: V2; elbow?: V2; knee?: V2; dHead?: number; fwdHead?: number}): BikePose => {
  const shoulder = shoulderOf(o.hip, o.lean, o.torso);
  const head = o.head ?? headFor(shoulder, o.lean, o.dHead, o.fwdHead);
  return {
    hip: P(o.hip),
    shoulder: P(shoulder),
    head: P(head),
    elbow: P(o.elbow ?? bend(shoulder, o.hand, LIMB.upperArm, LIMB.forearm, 1)),
    hand: P(o.hand),
    knee: P(o.knee ?? bend(o.hip, o.foot, LIMB.thigh, LIMB.shin, -1)),
    foot: P(o.foot),
  };
};

/** Point `k` of the way from a to b (a dead-straight, locked limb). */
const along = (a: V2, b: V2, k: number): V2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

const anchors = (v: BikeVariant) => {
  const p = BIKE[v].pose;
  return {hip: p.hip as V2, hand: p.hand as V2, foot: p.foot as V2};
};

// ------------------------------------------------------------------------------------------ seated

/** ✓ Seated, relaxed: upright, elbows bent and low, light hands, eyes ahead. Pair with POSE_HEAD_TILT.seatedRelaxed. */
export const seatedRelaxed = (v: BikeVariant): BikePose => {
  const {hip: h0, hand, foot} = anchors(v);
  const t = tune(v);
  const hip: V2 = [h0[0] + t.seatDx, h0[1]];
  const lean = solveLean(hip, hand, REACH * t.relaxArm);
  return build({hip, lean, hand, foot});
};

/**
 * ✗ Seated, stiff: elbows locked straight, shoulders hunched up and forward, weight on the bars,
 * helmet sunk into the shoulders. Pair with `STIFF_HEAD_TILT` (looking down at the front wheel).
 */
export const seatedStiff = (v: BikeVariant): BikePose => {
  const {hip: h0, hand, foot} = anchors(v);
  const t = tune(v);
  const relaxHip: V2 = [h0[0] + t.seatDx, h0[1]];
  // torso tipped a little further forward than relaxed, shoulders shrugged up (longer-looking torso),
  // elbows locked: the straight arms push the rider back on the seat until the gloves meet the grips
  const lean = solveLean(relaxHip, hand, REACH * t.relaxArm) + 5;
  const torso = LIMB.torso + 2.5;
  const arm = REACH * 0.95;
  let lo = -14;
  let hi = 4;
  const gap = (dx: number) => dist(shoulderOf([relaxHip[0] + dx, relaxHip[1]], lean, torso), hand) - arm;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (gap(m) > 0) lo = m;
    else hi = m;
  }
  const hip: V2 = [relaxHip[0] + (lo + hi) / 2, relaxHip[1]];
  const shoulder = shoulderOf(hip, lean, torso);
  // helmet sunk between the raised shoulders and jutting forward (chin toward the bars)
  const head: V2 = [shoulder[0] + 8.5 + Math.sin(rad(lean)) * 7, shoulder[1] - 13];
  return build({hip, lean, torso, hand, foot, head, elbow: along(shoulder, hand, LIMB.upperArm / REACH)});
};

// ------------------------------------------------------------------------------------------ standing

/** Hip point when standing on the pegs with a given knee flex (0 = tall, 1 = deep). */
const standHip = (v: BikeVariant, crouch: number, dx: number): V2 => {
  const {foot} = anchors(v);
  // hip→ball-of-foot distance shrinks as knees bend ("slightly bent" ≈ crouch 0.5)
  const d = LEG * (0.975 - 0.2 * crouch);
  const x = foot[0] + dx;
  return [x, foot[1] - Math.sqrt(Math.max(0, d * d - dx * dx))];
};

/**
 * ✓ Standing on the pegs: balls of the feet on the pegs, hips up off the seat and over the pegs, knees
 * bent (and in against the tank), elbows bent and a little out, torso slightly forward, eyes up.
 * `crouch` 0..1 (0.5 = MSF "slightly bent"; animate it for absorbing terrain). Pair with POSE_HEAD_TILT.standing.
 * Only meaningful where `canStand(v)`; for other bikes it returns `seatedRelaxed(v)`.
 */
export const standing = (v: BikeVariant, crouch = 0.5): BikePose => {
  if (!canStand(v)) return seatedRelaxed(v);
  const {hand, foot} = anchors(v);
  const t = tune(v);
  const solve = (c: number) => {
    // hips drift back a little as the knees bend (keeps the weight centred over the pegs)
    const hip = standHip(v, c, t.standDx - c * 3);
    // elbows bend more as the rider sinks: shoulder→grip ≈ 0.93 → 0.83 of full reach
    return {hip, lean: solveLean(hip, hand, REACH * (0.93 - 0.1 * Math.min(1, c)), 4, 60) + t.standLean};
  };
  let c = Math.max(0, Math.min(1, crouch));
  let s = solve(c);
  // low bars (roadsters): bend the knees deeper instead of folding the torso flat over the tank
  for (let i = 0; i < 12 && s.lean > MAX_STAND_LEAN && c < crouch + 0.7; i++) {
    c += 0.06;
    s = solve(c);
  }
  return build({hip: s.hip, lean: Math.min(s.lean, MAX_STAND_LEAN + 6), hand, foot});
};

/**
 * ✗ Standing, locked: knees locked straight, elbows locked, standing tall and stiff (bent only at the
 * hips to reach the bars). Pair with POSE_HEAD_TILT.standingLocked. Same `canStand` rule as `standing`.
 */
export const standingLocked = (v: BikeVariant): BikePose => {
  if (!canStand(v)) return seatedStiff(v);
  const {hand, foot} = anchors(v);
  const dx = tune(v).standDx - 4;
  const hip: V2 = [foot[0] + dx, foot[1] - Math.sqrt(LEG * LEG - dx * dx)];
  const lean = solveLean(hip, hand, REACH - 0.4, 0, 70);
  const shoulder = shoulderOf(hip, lean);
  return build({hip, lean, hand, foot, elbow: along(shoulder, hand, LIMB.upperArm / REACH), knee: along(hip, foot, LIMB.thigh / LEG), dHead: 2});
};

// ------------------------------------------------------------------------------------------ foot dab

/**
 * Walking-pace wobble: the near (visible) foot leaves the peg and reaches for the ground beside the
 * front of the footpeg, toes first. `reach` 0 = foot on the peg, 1 = toe on the ground (animate it).
 * Arms stay on the grips but tense (less elbow bend), torso a little upright. Pair with POSE_HEAD_TILT.footDab.
 */
export const footDab = (v: BikeVariant, reach = 1): BikePose => {
  const {hip: h0, hand, foot: peg} = anchors(v);
  const t = tune(v);
  const r = Math.max(0, Math.min(1, reach));
  const hip: V2 = [h0[0] + t.seatDx - 1, h0[1] + 0.5];
  // ground target: a little ahead of the peg, sole on the ground (sole is 3.4 below the foot anchor);
  // pulled back toward the hip if the leg can't reach (tall ADV seat → tiptoe)
  let ground: V2 = [peg[0] + 8, -3.6];
  const dd = dist(hip, ground);
  if (dd > LEG - 1.5) {
    const k = (LEG - 1.5) / dd;
    ground = [hip[0] + (ground[0] - hip[0]) * k, hip[1] + (ground[1] - hip[1]) * k];
  }
  // arc out and down (not through the peg)
  const mid: V2 = [peg[0] + 14, (peg[1] + ground[1]) / 2];
  const s = r * r * (3 - 2 * r);
  const q = 1 - s;
  const foot: V2 = [q * q * peg[0] + 2 * q * s * mid[0] + s * s * ground[0], q * q * peg[1] + 2 * q * s * mid[1] + s * s * ground[1]];
  const lean = solveLean(hip, hand, REACH * 0.93) - 2;
  return build({hip, lean, hand, foot});
};

/** 0→1→0 envelope for a dab: foot goes down over `down` frames from `at`, holds `hold`, returns over `up`. */
export const dabReach = (frame: number, at: number, down = 8, hold = 14, up = 10) => {
  const sm = (x: number) => {
    const c = Math.max(0, Math.min(1, x));
    return c * c * (3 - 2 * c);
  };
  if (frame < at + down + hold) return sm((frame - at) / down);
  return 1 - sm((frame - at - down - hold) / up);
};

// ------------------------------------------------------------------------------------------ animation

/**
 * Blend two presets (t 0 = a, 1 = b). Hip / shoulder / head / grips / feet interpolate; knees and elbows
 * are re-solved with IK from the interpolated bone lengths, so limbs never stretch or shrink mid-blend.
 */
export const blendPose = (a: BikePose, b: BikePose, t: number): BikePose => {
  const k = Math.max(0, Math.min(1, t));
  const L = (p: V2, q: V2): V2 => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  const n = (x: number, y: number) => x + (y - x) * k;
  const pa = a as {[K in keyof BikePose]: V2};
  const pb = b as {[K in keyof BikePose]: V2};
  const hip = L(pa.hip, pb.hip);
  const shoulder = L(pa.shoulder, pb.shoulder);
  const hand = L(pa.hand, pb.hand);
  const foot = L(pa.foot, pb.foot);
  const ua = n(dist(pa.shoulder, pa.elbow), dist(pb.shoulder, pb.elbow));
  const fa = n(dist(pa.elbow, pa.hand), dist(pb.elbow, pb.hand));
  const th = n(dist(pa.hip, pa.knee), dist(pb.hip, pb.knee));
  const sh = n(dist(pa.knee, pa.foot), dist(pb.knee, pb.foot));
  return {
    hip: P(hip),
    shoulder: P(shoulder),
    head: P(L(pa.head, pb.head)),
    elbow: P(bend(shoulder, hand, ua, fa, 1)),
    hand: P(hand),
    knee: P(bend(hip, foot, th, sh, -1)),
    foot: P(foot),
  };
};

export type BumpState = {
  /** deg, MotoRider `lean` convention (+ = nose down, about the mid-wheelbase ground point) */
  bikePitch: number;
  /** cm, + = up: lift of the mid-wheelbase ground point (translate the bike by (0, −bikeLift)) */
  bikeLift: number;
  /** extra `standing()` crouch that keeps the head (nearly) level for a rigid MotoRider (≥ 0) */
  crouchDelta: number;
  /** cm, + = up: how high the bump has lifted each tyre's contact patch (draw the bump under them) */
  front: number;
  rear: number;
  /** cm, + = body down: suspension compression to add to the bob */
  compress: number;
  /** cm, + = up: extra bounce a RIGID (locked-knee) rider gets thrown up off the pegs after each hit */
  jolt: number;
};

const hump = (x: number) => (x <= 0 || x >= 1 ? 0 : 0.5 - 0.5 * Math.cos(2 * Math.PI * x));

/**
 * A small bump ridden over standing up. The front tyre starts to climb at frame `at`; `size` = bump height (cm,
 * 6–12 reads well). The rear tyre follows one wheelbase later at `speedKmh`. Returns bike pitch / lift for the
 * chassis and `crouchDelta` (how much the knees and elbows flex so the head stays level).
 * For the full effect (rider's torso stays level while the bike moves under it) draw with
 * `MotoRiderAbsorb` (characters/ep03/AbsorbRider.tsx), which uses these numbers directly.
 */
export const bumpAbsorb = (frame: number, at: number, size: number, v: BikeVariant = 'himalayan', speedKmh = 5): BumpState => {
  const wb = BIKE[v].wheelbase;
  // contact patch rolls over a bump ~45 cm long
  const cmPerFrame = (speedKmh * 100000) / 3600 / 30;
  const over = 45 / cmPerFrame;
  const delay = wb / cmPerFrame;
  const front = size * hump((frame - at) / over);
  const rear = size * hump((frame - at - delay) / over);
  const bikeLift = (front + rear) / 2;
  const bikePitch = (Math.asin(Math.max(-1, Math.min(1, (rear - front) / wb))) * 180) / Math.PI;
  const compress = 0.35 * Math.max(front, rear);
  // how far the pegs rise (cm) → crouch needed to keep the head level
  const pegX = BIKE[v].pose.foot[0];
  const pegRise = bikeLift - compress - (pegX - wb / 2) * Math.sin((bikePitch * Math.PI) / 180);
  const headAt = (c: number) => standing(v, c).head[1];
  const gain = Math.abs(headAt(0.6) - headAt(0.4)) / 0.2 || 30; // cm of head drop per unit crouch
  const crouchDelta = Math.max(0, (pegRise * 0.85) / gain);
  // locked legs pass the hit straight into the body: a short upward kick just after each tyre hit
  const kick = (x: number) => (x <= 0 ? 0 : Math.sin(Math.min(1, x) * Math.PI) * Math.exp(-x * 0.8));
  const jolt = size * 0.55 * (kick((frame - at - over * 0.35) / (over * 1.1)) + kick((frame - at - delay - over * 0.35) / (over * 1.1)));
  return {bikePitch, bikeLift, crouchDelta, front, rear, compress, jolt};
};
