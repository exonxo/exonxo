import {kitOf} from './kit';
import {Mood, RiderLook} from '../looks';
import type {HandType} from '../parts/HandFront';
import type {HeldProp} from '../parts/props';
import {V} from '../parts/geom';
import {hash01, skelOf} from './build';

/**
 * ART-V3 acting for the standing front rig. Helmets never come off and NOTHING is visible behind a
 * visor, so a rider acts only with: helmet tilt / turn / nod, shoulders, spine, hips, hands, and a
 * small personal idle habit. Everything here is a pure function of (look, frame).
 */

/** Same shape as RiderFront's ArmDef (angles from straight down, or a wrist target `to`). */
export type GestureArm = {
  u: number;
  f: number;
  uf?: number;
  ff?: number;
  hand: HandType;
  hr?: number;
  habs?: number;
  hs?: number;
  z?: number;
  to?: V;
  follow?: number;
  prop?: HeldProp;
  behind?: boolean;
  pocket?: boolean;
  /** which garment the pocket belongs to (default: trousers) */
  pocketFill?: 'jacket' | 'pants';
  /** `to` is in this rider's own coordinates (no build warp) */
  abs?: boolean;
  /** two-bone IK, elbow out (ignores `u`) */
  ik?: boolean;
};

export type Act = {
  /** helmet: added nod (+ = down), turn, tilt (deg), extra drop (cm) */
  pitch: number;
  turn: number;
  tilt: number;
  drop: number;
  /** shoulders up (same unit as the `shrug` prop) */
  shrug: number;
  /** upper body + pelvis shift (cm): px sideways, py down (knees give) */
  px: number;
  py: number;
  /** extra spine tilt in degrees and extra pelvis side shift in cm */
  spine: number;
  hipShift: number;
  /** arm gestures blended over the resting arms (idle pose only): viewer-left = a, viewer-right = b */
  a?: {def: GestureArm; w: number};
  b?: {def: GestureArm; w: number};
  /** 0..1 pulse for visor attitude (Chaprii's colour sweep after the flick) */
  visorPulse: number;
};

const ZERO = (): Act => ({pitch: 0, turn: 0, tilt: 0, drop: 0, shrug: 0, px: 0, py: 0, spine: 0, hipShift: 0, visorPulse: 0});

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
/** 0→1 between a and b */
const up = (t: number, a: number, b: number) => ease((t - a) / (b - a));
/** rise a→b, hold, fall c→d */
const hold = (t: number, a: number, b: number, c: number, d: number) => up(t, a, b) * (1 - up(t, c, d));
/** one smooth bump over [a, b] */
const bump = (t: number, a: number, b: number) => (t <= a || t >= b ? 0 : Math.sin((Math.PI * (t - a)) / (b - a)) ** 2);
const mod = (t: number, p: number) => ((t % p) + p) % p;

/**
 * How each character stands when simply standing (viewer-left a, viewer-right b). This is the
 * personality in the resting silhouette: nobody just lets both arms hang.
 */
export const restArms = (look: RiderLook, frame = 0): {a: GestureArm; b: GestureArm} => {
  const sk = skelOf(look);
  const S = sk.shoulderY;
  const H = sk.hipY;
  const kit = kitOf(look);
  const hemY = H + kit.hem;
  const hang = (u: number, f: number): GestureArm => ({u, f, hand: 'fist'});
  switch (look.traits?.idle) {
    case 'slow-nod': // Captain: hands loosely clasped in front at the belt, dead still
      return {
        a: {u: 4, f: 0, to: [2.6, H + 0.6], abs: true, ik: true, hand: 'fist', habs: -34, z: 1},
        b: {u: 4, f: 0, to: [3.2, H - 1.4], abs: true, ik: true, hand: 'fist', habs: 30, z: 2},
      };
    case 'check-watch':
    case 'adjust-glasses': // Plan: one fist planted on the first-aid pouch, the watch arm hanging ready
      return {a: {u: 30, f: 0, to: [sk.waist * 0.5 + 2.4, hemY - 9.6], abs: true, ik: true, hand: 'fist', habs: 8, z: 1}, b: hang(12, -5)};
    case 'check-camera': {
      // Creator: one hand hooked on the pack strap, the other forever fiddling with the chest camera
      // (elbows stay down: the short forearms are foreshortening, hands toward the lens)
      const fid = Math.sin(frame * 0.31) * 0.7;
      return {
        a: {u: 15, uf: 0.94, f: 0, to: [12.2, S + 21], abs: true, hand: 'fist', habs: -168, z: 1},
        b: {u: 13, uf: 0.94, f: 0, to: [7.6 - fid * 0.5, S + 15.4 + fid * 0.5], abs: true, hand: 'fist', habs: 124, hs: 0.96, z: 2},
      };
    }
    case 'yawn-stretch': // Latif: both hands buried in the jacket pockets, elbows loose
      return {
        a: {u: 17, uf: 0.92, f: 0, to: [sk.waist * 0.78, S + (H - S) * 0.8], abs: true, hand: 'fist', pocket: true, pocketFill: 'jacket'},
        b: {u: 17, uf: 0.92, f: 0, to: [sk.waist * 0.78, S + (H - S) * 0.8], abs: true, hand: 'fist', pocket: true, pocketFill: 'jacket'},
      };
    case 'swagger-bounce': // Chaprii: thumbs hooked in the belt, elbows way out
      return {
        a: {u: 40, f: 0, to: [sk.waist * 0.66, hemY - 0.6], abs: true, ik: true, hand: 'fist', habs: 14, z: 1},
        b: {u: 40, f: 0, to: [sk.waist * 0.66, hemY - 0.6], abs: true, ik: true, hand: 'fist', habs: -14, z: 1},
      };
    case 'nervous-fidget': // Newbie: arms held close, both hands fiddling together in front of the belt
      return {
        a: {u: 7, uf: 0.96, f: 0, to: [2.2, S + (H - S) * 0.86], abs: true, ik: true, hand: 'fist', habs: -56, z: 1},
        b: {u: 7, uf: 0.96, f: 0, to: [2.8 + Math.sin(frame * 0.27) * 0.7, S + (H - S) * 0.81 + Math.cos(frame * 0.27) * 0.5], abs: true, ik: true, hand: 'fist', habs: 52, z: 2},
      };
    case 'weight-shift': // Nomad: one arm hanging heavy, the other hand shoved in his trouser pocket
      return {a: hang(9, 2), b: {u: 15, uf: 0.95, f: 0, to: [sk.pelvis - 3.4, H + 1.2], abs: true, hand: 'fist', pocket: true}};
    case 'easy-stance': // Priya (Ep09): one arm hanging loose, the other hand resting on her hip, elbow out
      return {a: hang(8, 3), b: {u: 32, f: 0, to: [sk.hem + 0.6, hemY - 4.6], abs: true, ik: true, hand: 'fist', habs: -18, z: 1}};
    default:
      return {a: hang(9, 4), b: hang(9, 4)};
  }
};

/** Per-character phase offset so a line-up never moves in sync. */
export const ticSeed = (look: RiderLook) => Math.round(hash01(look.id, 7) * 97);

/**
 * The character's idle habit at `frame`. `amp` scales the body motion (0 = frozen). Parts are
 * deliberately a few frames apart: the hand leads, the helmet follows, the shoulders settle last.
 */
export const idleTic = (look: RiderLook, frame: number, amp = 1): Act => {
  const act = ZERO();
  const kind = look.traits?.idle;
  if (!kind || amp <= 0) return act;
  const f = frame + ticSeed(look);
  switch (kind) {
    case 'slow-nod': {
      // one slow, deliberate nod every ~5 s. Otherwise perfectly still.
      const t = mod(f, 160);
      act.pitch = 0.3 * bump(t, 66, 112);
      act.drop = 0.8 * bump(t, 66, 112);
      act.shrug = -0.05 * bump(t, 72, 120);
      break;
    }
    case 'check-watch':
    case 'adjust-glasses': {
      const t = mod(f, 236);
      // A: checks the watch (wrist up across the chest, helmet drops to it, tiny impatient tilt)
      const wa = hold(t, 58, 72, 112, 128);
      const head = hold(t, 62, 76, 108, 124);
      act.b = {def: {u: 26, uf: 0.9, f: 0, to: [3.4, -121], hand: 'fist', z: 1}, w: wa};
      act.pitch = 0.56 * head;
      act.turn = 0.26 * head;
      act.tilt = 5 * head + 2.4 * bump(t, 90, 104);
      act.shrug = 0.12 * hold(t, 66, 80, 110, 128);
      // B: pats the tool roll on his hip twice, glances down at it
      const wb = hold(t, 168, 180, 204, 218);
      const pat = wb * Math.abs(Math.sin((Math.PI * (t - 180)) / 12)) * 1.6;
      if (wb > 0) act.b = {def: {u: 22, uf: 0.95, f: 0, to: [12 + pat * 0.3, -96 - pat], hand: 'flat', habs: -8, hs: 0.96, z: 1}, w: wb};
      const hb = hold(t, 172, 184, 200, 216);
      act.pitch += 0.34 * hb;
      act.turn += 0.34 * hb;
      act.tilt += 4 * hb;
      break;
    }
    case 'check-camera': {
      const t = mod(f, 196);
      // bounces on his heels (three quick dips), always a little restless
      const env = hold(t, 14, 20, 50, 58);
      act.py = 1.5 * env * Math.abs(Math.sin((Math.PI * (t - 14)) / 12));
      act.shrug = 0.1 * env * Math.abs(Math.sin((Math.PI * (t - 17)) / 12));
      act.tilt = 1.6 * Math.sin(f / 19);
      // reaches up to check the helmet cam is still recording
      const w = hold(t, 96, 110, 138, 152);
      const fid = w * Math.sin((t - 110) * 0.55) * 0.8;
      act.b = {def: {u: 150, uf: 0.78, f: 0, to: [7.4 + fid, -181.6], follow: 1, hand: 'fist', habs: 202, hs: 0.98, z: 2}, w};
      const head = hold(t, 100, 114, 134, 150);
      act.pitch -= 0.14 * head;
      act.tilt += -5 * head;
      act.shrug += 0.16 * hold(t, 104, 118, 136, 154);
      break;
    }
    case 'yawn-stretch': {
      const t = mod(f, 252);
      // the yawn: shoulders climb, helmet tips back, a fist comes up to the chin bar, then it all collapses
      const y = hold(t, 60, 84, 108, 128);
      const arm = hold(t, 64, 82, 106, 122);
      act.shrug = 0.85 * y - 0.25 * bump(t, 124, 150);
      act.pitch = -0.5 * hold(t, 66, 88, 106, 126);
      act.tilt = -4 * y;
      act.b = {def: {u: 6, uf: 0.82, f: 0, to: [5.4, -136.5], hand: 'fist', habs: 178, z: 2}, w: arm};
      act.a = {def: {u: 34, f: 26, ff: 1.04, hand: 'flat', hs: 0.96}, w: hold(t, 70, 90, 104, 124) * 0.8};
      // nodding off: the helmet sinks, sinks... then jerks awake
      const d = up(t, 158, 226) * (1 - up(t, 229, 234));
      const jerk = bump(t, 229, 246);
      act.pitch += 0.55 * d - 0.2 * jerk;
      act.drop = 3.2 * d;
      act.tilt += 6 * d;
      act.shrug += -0.3 * d + 0.25 * jerk;
      act.py = 0.8 * d;
      break;
    }
    case 'swagger-bounce': {
      // never stands still: rocks side to side on the balls of his feet, shoulders leading, helmet late
      const ph = (2 * Math.PI * f) / 46;
      act.px = 1.2 * Math.sin(ph);
      act.py = 0.8 * (0.5 - 0.5 * Math.cos(2 * ph));
      act.spine = 1.7 * Math.sin(ph - 0.25);
      act.tilt = -2.6 * Math.sin(ph - 0.7);
      act.shrug = 0.06 * Math.sin(2 * ph);
      const t = mod(f, 214);
      // flicks his visor with one finger so it catches the light
      const w = hold(t, 118, 127, 136, 148);
      act.b = {def: {u: 60, uf: 0.8, f: 0, to: [15, -165.5], follow: 1, hand: 'point', habs: 152, hs: 0.95, z: 2}, w};
      act.tilt += 4.5 * bump(t, 128, 142);
      act.pitch = -0.1 * hold(t, 122, 130, 138, 150);
      act.visorPulse = bump(t, 129, 168);
      break;
    }
    case 'nervous-fidget': {
      const t = mod(f, 210);
      // rocks on his feet, shoulders up; a quick look left, then right, then a keen little nod to himself
      act.shrug = 0.16 + 0.05 * Math.sin(f / 9);
      act.px = 0.7 * Math.sin(f / 21);
      act.py = 0.6 * hold(t, 150, 156, 176, 184) * Math.abs(Math.sin((Math.PI * (t - 150)) / 13));
      act.turn = -0.42 * hold(t, 24, 32, 48, 56) + 0.46 * hold(t, 58, 68, 90, 100);
      act.tilt = 2.2 * Math.sin(f / 33) + 3 * hold(t, 60, 70, 88, 98);
      act.pitch = 0.1 + 0.24 * bump(t, 152, 164) + 0.24 * bump(t, 166, 178);
      break;
    }
    case 'weight-shift': {
      const t = mod(f, 300);
      // shifts his weight from one leg to the other: hips first, spine and helmet follow
      const s = up(t, 128, 170) - up(t, 266, 300);
      const s2 = up(t, 134, 178) - up(t, 270, 300);
      const drop = look.traits?.posture.hipDrop ?? -3;
      act.hipShift = 2 * 1.05 * drop * s;
      act.spine = 2 * 0.6 * drop * s2;
      act.py = 0.9 * (bump(t, 128, 170) + bump(t, 266, 300));
      // looks off at the horizon for a while
      const look2 = hold(t, 36, 60, 100, 122);
      act.turn = 0.46 * look2;
      act.pitch = -0.1 * hold(t, 40, 64, 98, 120);
      act.tilt = 2.5 * hold(t, 44, 66, 96, 118) + 2 * s2;
      break;
    }
    case 'easy-stance': {
      // Priya (Ep09): calm. A slow weight shift every ten seconds, and now and then the helmet tips a few
      // degrees to one side and holds: amused, never coy
      const t = mod(f, 300);
      const s = up(t, 150, 196) - up(t, 262, 300);
      const s2 = up(t, 156, 204) - up(t, 266, 300);
      const drop = look.traits?.posture.hipDrop ?? 1.8;
      act.hipShift = 2 * 1.05 * drop * s;
      act.spine = 2 * 0.6 * drop * s2;
      act.py = 0.6 * (bump(t, 150, 196) + bump(t, 262, 300));
      act.tilt = 4.6 * hold(t, 40, 56, 104, 122) + 1.4 * s2;
      act.turn = 0.16 * hold(t, 36, 54, 106, 124);
      break;
    }
    default:
      break;
  }
  const k = Math.min(1.5, amp);
  act.pitch *= k;
  act.turn *= k;
  act.tilt *= k;
  act.drop *= k;
  act.shrug *= k;
  act.px *= k;
  act.py *= k;
  act.spine *= k;
  act.hipShift *= k;
  return act;
};

/**
 * Body language for a mood. `gesture` = true lets the mood also take the hands (idle pose only).
 * Static offsets first, then one small move per mood so a held frame still reads and a moving one
 * has a beat:
 *  worried  shoulders up, helmet down and tilted, hands together, small fidget
 *  proud    chest out, chin up, fists on hips
 *  sleepy   helmet droops … then jerks up
 *  happy    small bounce, helmet tilt
 *  surprised helmet snaps back, shoulders up, hands open
 *  deadpan  perfectly still, then one slow helmet tilt
 *  focused  helmet down a touch, shoulders set, dead still
 */
export const moodAct = (look: RiderLook, mood: Mood, frame: number, gesture: boolean, motion = 1): Act => {
  const act = ZERO();
  const f = frame + ticSeed(look) * 2;
  // `motion` 0 freezes the mood's own little move (used for a character's implicit resting mood)
  const mo = Math.max(0, Math.min(1, motion));
  switch (mood) {
    case 'happy': {
      const b = Math.abs(Math.sin((Math.PI * f) / 13)) * mo;
      act.py = 1.1 * b;
      act.shrug = 0.12 + 0.1 * b;
      act.tilt = 6 + 1.5 * Math.sin(f / 9) * mo;
      act.pitch = -0.1;
      if (gesture) {
        act.a = {def: {u: 20, f: -34, ff: 0.95, hand: 'flat', hs: 1}, w: 1};
        act.b = {def: {u: 20, f: -34, ff: 0.95, hand: 'flat', hs: 1}, w: 1};
      }
      break;
    }
    case 'worried': {
      const fid = Math.sin(f * 0.32) * mo;
      act.shrug = 0.55;
      act.pitch = 0.24;
      act.tilt = -7 + 1.2 * Math.sin(f / 21) * mo;
      act.drop = 1;
      if (gesture) {
        act.a = {def: {u: 14, uf: 0.92, f: 0, to: [3.2 + 0.5 * fid, -106.5], hand: 'fist', z: 1}, w: 1};
        act.b = {def: {u: 14, uf: 0.92, f: 0, to: [3.6 - 0.5 * fid, -104.4 - 0.5 * fid], hand: 'fist', z: 2}, w: 1};
      }
      break;
    }
    case 'deadpan': {
      const t = mod(f, 180);
      act.tilt = 8 * hold(t, 60, 82, 140, 158) * mo;
      break;
    }
    case 'surprised': {
      act.pitch = -0.36;
      act.drop = -1.6;
      act.shrug = 0.75;
      act.py = -0.6;
      act.tilt = 2;
      if (gesture) {
        act.a = {def: {u: 26, f: 30, ff: 0.95, hand: 'open', hs: 1.02}, w: 1};
        act.b = {def: {u: 26, f: 30, ff: 0.95, hand: 'open', hs: 1.02}, w: 1};
      }
      break;
    }
    case 'proud': {
      act.pitch = -0.3;
      act.drop = -0.8;
      act.shrug = -0.18;
      act.tilt = -4;
      act.spine = -1;
      if (gesture) {
        act.a = {def: {u: 44, f: -50, ff: 0.96, hand: 'fist', hr: -10}, w: 1};
        act.b = {def: {u: 44, f: -50, ff: 0.96, hand: 'fist', hr: -10}, w: 1};
      }
      break;
    }
    case 'sleepy': {
      const t = mod(f, 132);
      const d = up(t, 6, 96) * (1 - up(t, 100, 105)) * mo;
      const jerk = bump(t, 100, 118) * mo;
      act.pitch = 0.2 + 0.6 * d - 0.3 * jerk;
      act.drop = 1 + 3.4 * d;
      act.tilt = 5 + 5 * d;
      act.shrug = -0.5 - 0.2 * d + 0.5 * jerk;
      act.py = 0.9 * d;
      if (gesture) {
        act.a = {def: {u: 2, f: 3, ff: 1.03, hand: 'flat', hs: 0.96}, w: 1};
        act.b = {def: {u: 2, f: 3, ff: 1.03, hand: 'flat', hs: 0.96}, w: 1};
      }
      break;
    }
    case 'focused': {
      act.pitch = 0.2;
      act.shrug = 0.14;
      act.drop = 0.6;
      if (gesture) {
        act.a = {def: {u: 12, f: -12, ff: 0.97, hand: 'fist'}, w: 1};
        act.b = {def: {u: 12, f: -12, ff: 0.97, hand: 'fist'}, w: 1};
      }
      break;
    }
    default:
      break;
  }
  return act;
};

/** Sum two acts; `k` scales the second. Arm gestures of the second win when present. */
export const addAct = (p: Act, q: Act, k = 1): Act => ({
  pitch: p.pitch + q.pitch * k,
  turn: p.turn + q.turn * k,
  tilt: p.tilt + q.tilt * k,
  drop: p.drop + q.drop * k,
  shrug: p.shrug + q.shrug * k,
  px: p.px + q.px * k,
  py: p.py + q.py * k,
  spine: p.spine + q.spine * k,
  hipShift: p.hipShift + q.hipShift * k,
  a: q.a ? {def: q.a.def, w: q.a.w * k} : p.a,
  b: q.b ? {def: q.b.def, w: q.b.w * k} : p.b,
  visorPulse: Math.max(p.visorPulse, q.visorPulse * k),
});

export const NO_ACT = ZERO;

/** `gaze` prop → where the helmet points. Accepts [x, y] or {x, y}, each −1…1 (+x = viewer's right, +y = down). */
export type Gaze = [number, number] | {x?: number; y?: number};
export const gazeXY = (g?: Gaze): V => {
  if (!g) return [0, 0];
  const v: V = Array.isArray(g) ? [g[0], g[1]] : [g.x ?? 0, g.y ?? 0];
  return [Math.max(-1, Math.min(1, v[0])), Math.max(-1, Math.min(1, v[1]))];
};
