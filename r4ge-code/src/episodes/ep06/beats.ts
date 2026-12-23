import {ARC_LEN, ROAD, RUN_LATIF_BAD, RUN_LATIF_GOOD, sampleRun, type RunDef, type Sample} from '../../components/corner/motion';
import {B, SCENES, lWordOf, type SceneKey} from './timeline';

export const bt = (s: SceneKey, n: string) => {
  const b = B[s][n] ?? B[s][`e6_${n}`];
  if (!b) throw new Error(`No beat ${s}.${n}`);
  return {...b, end: b.from + b.len};
};
/** local frame of a spoken word */
const w = (s: SceneKey, id: string, p: string, a = 0) => lWordOf(s, `e6_${id}`, p, a);
const T = (f: number) => f / 30;

/* ---------- 1. cold open ---------- */
export const OPEN = {
  TAGS: [14, 30, 46],
  FREEZE: bt('open', 'stamp').from,
  STAMP: bt('open', 'stamp').from + 1,
  CAPTAIN: bt('open', 'c01_late').from,
  BRAKES: w('open', 'c01_late', 'BRAKES'),
  EYES: w('open', 'c01_late', 'EYES'),
  NOTE: w('open', 'c01_late', 'LATE') + 10,
};

/* ---------- 2. why ---------- */
export const WHY = {
  LOOK: w('why', 'c02_two', 'LOOK'),
  HANDS: w('why', 'c02_two', 'HANDS'),
  WRONG: w('why', 'c02_two', 'GET'),
  WIDE: w('why', 'c02_two', 'WIDE'),
  FIX: bt('why', 'c03_four').from,
  STEP: [w('why', 'c03_four', 'SLOW'), w('why', 'c03_four', 'LOOK'), w('why', 'c03_four', 'PRESS'), w('why', 'c03_four', 'ROLL')],
};

/* ---------- 3. SLOW ---------- */
const s4 = bt('slow', 'c04_slow');
export const SLOW = {
  ROLLOFF: w('slow', 'c04_slow', 'ROLL'),
  BRAKES: w('slow', 'c04_slow', 'BOTH'),
  GEAR: w('slow', 'c04_slow', 'GEAR'),
  RELEASE: s4.end - 2,
  GRIP: bt('slow', 'c05_grip').from,
  LIMITED: w('slow', 'c05_grip', 'LIMITED'),
  LEAN: w('slow', 'c05_grip', 'LEANING'),
  LEFT: w('slow', 'c05_grip', "WHAT'S"),
  UPRIGHT: bt('slow', 'c06_upright').from - 4,
};
/** the Captain on the straight: roll off, both brakes, one downshift, all before the bend. Timed to the words. */
export const RUN_SLOW: RunDef = {
  id: 'e6-slow', bike: 'ronin', seconds: 17, startS: ROAD.straight - 107,
  speed: [[0, 60], [T(SLOW.ROLLOFF), 60], [T(SLOW.BRAKES), 57], [T(SLOW.RELEASE), 40], [17, 40]],
  gear: [[0, 4], [T(SLOW.GEAR) + 0.12, 3]],
  throttle: [[0, 0.3], [T(SLOW.ROLLOFF), 0.3], [T(SLOW.ROLLOFF) + 0.3, 0], [T(SLOW.RELEASE) + 0.9, 0], [T(SLOW.RELEASE) + 1.8, 0.18], [17, 0.2]],
  brake: [[0, 0], [T(SLOW.BRAKES), 0], [T(SLOW.BRAKES) + 0.4, 0.6], [T(SLOW.RELEASE) - 0.4, 0.5], [T(SLOW.RELEASE), 0]],
  clutch: [[0, 0], [T(SLOW.GEAR) - 0.1, 0], [T(SLOW.GEAR), 1], [T(SLOW.GEAR) + 0.25, 1], [T(SLOW.GEAR) + 0.5, 0]],
  headYaw: [[0, 0], [T(SLOW.RELEASE) + 0.2, 3], [T(SLOW.RELEASE) + 1.0, 24], [17, 22]],
  stiff: [[0, 0.1]],
  leanMax: 25,
};
/** 3.3 picks the same run up just as the brakes come off (run frame for a local scene frame) */
export const slowReplayFrame = (f: number) => SLOW.RELEASE - 10 + (f - SLOW.UPRIGHT);

/* ---------- 4. LOOK ---------- */
export const LOOK = {
  TURN: w('look', 'c07_look', 'TURN'),
  THROUGH: w('look', 'c07_look', 'THROUGH'),
  VIEW: w('look', 'c07_look', 'TO', 2) - 6,
  SEE: bt('look', 'c08_see').from - 2,
  STAY: w('look', 'c08_see', 'STAY'),
  STOP: w('look', 'c08_see', 'STOP'),
};
const turnIn = T(LOOK.TURN) + 0.75; // the bike starts to lean a beat AFTER the head turns
export const RUN_LOOK: RunDef = {
  id: 'e6-look', bike: 'ronin', seconds: 9, startS: ROAD.straight - (40 / 3.6) * turnIn,
  speed: [[0, 40]],
  gear: [[0, 3]],
  throttle: [[0, 0.05], [turnIn, 0.05], [turnIn + 0.8, 0.18]],
  brake: [[0, 0]],
  headYaw: [[0, 0], [T(LOOK.TURN) - 0.1, 2], [T(LOOK.TURN) + 0.45, 26], [9, 22]],
  stiff: [[0, 0.1]],
  leanMax: 25,
};
/** 4.2 the blind bend from above: eases off, sees the stopped tractor, stops with room. Local time 0 = LOOK.SEE. */
export const TRACTOR_S = ROAD.straight + ARC_LEN * 0.82;
export const RUN_SEE: RunDef = {
  id: 'e6-see', bike: 'ronin', seconds: 5, startS: ROAD.straight - 8,
  speed: [[0, 40], [0.9, 30], [2.3, 30], [3.7, 1], [5, 1]],
  gear: [[0, 3], [2.9, 2]],
  throttle: [[0, 0], [5, 0]],
  brake: [[0, 0.15], [0.9, 0], [2.3, 0], [2.6, 0.5], [3.6, 0.5], [3.8, 0.2]],
  headYaw: [[0, 22]],
  stiff: [[0, 0.1]],
  leanMax: 25,
};

/* ---------- 5. PRESS ---------- */
export const PRESS = {
  LEFT: w('press', 'c09_press', 'LEFT'),
  RIGHT: w('press', 'c09_press', 'RIGHT'),
  LATIF: bt('press', 'l02_back').from - 4,
  QUIET: bt('press', 'quiet').from,
  SPLIT: bt('press', 'c10_counter').from - 2,
  LEANS: w('press', 'c10_counter', "THAT'S"),
  NAME: w('press', 'c10_counter', 'COUNTERSTEERING'),
  ARMS: bt('press', 'c11_arms').from - 3,
  RELAXED: w('press', 'c11_arms', 'RELAXED'),
};
/** 5.1 the handlebar demonstration: a press, the brief opposite deflection, the lean, the path. Then mirrored. */
export const pressDemo = (f: number): {press: number; bar: number; lean: number; curve: number} => {
  const one = (t0: number, hold: number) => {
    const sm = (x: number) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
    const lean = (g: number) => 17 * (sm((g - t0 - 4) / 20) - sm((g - t0 - hold) / 18));
    const rate = (lean(f + 0.5) - lean(f - 0.5)) * 30;
    const press = sm((f - t0) / 5) * (1 - sm((f - t0 - 20) / 8)) - 0.6 * sm((f - t0 - hold + 2) / 5) * (1 - sm((f - t0 - hold - 12) / 8));
    return {lean: lean(f), rate, press};
  };
  const l = one(PRESS.LEFT, PRESS.RIGHT - PRESS.LEFT - 26);
  const r = one(PRESS.RIGHT, 70);
  const lean = l.lean - r.lean;
  const rate = l.rate - r.rate;
  return {press: l.press - r.press, lean, bar: Math.max(-3, Math.min(3, -0.085 * rate + 0.1 * lean)), curve: (9.81 * Math.tan((lean * Math.PI) / 180)) / (11.1 * 11.1)};
};
/** 5.2 Latif, slowly along the straight, looking at his own left hand */
export const RUN_LATIF_SLOW: RunDef = {
  id: 'e6-latif-slow', bike: 'cb350rs', seconds: 5, startS: -30,
  speed: [[0, 26]], gear: [[0, 2]], throttle: [[0, 0.12]], brake: [[0, 0]],
  headYaw: [[0, 0], [0.5, 14], [2.2, 14], [2.8, 0]],
  stiff: [[0, 0.5]], leanMax: 20,
};
/** 5.3 / 5.4 the bars and the bike in sync: turn-in lands on "that's how every motorcycle leans". Local time 0 = PRESS.SPLIT. */
const leansAt = T(PRESS.LEANS - PRESS.SPLIT);
export const RUN_COUNTER: RunDef = {
  id: 'e6-counter', bike: 'ronin', seconds: 10, startS: ROAD.straight - (40 / 3.6) * leansAt + 3,
  speed: [[0, 40]], gear: [[0, 3]],
  throttle: [[0, 0.05], [leansAt + 0.6, 0.05], [leansAt + 1.4, 0.18]],
  brake: [[0, 0]],
  headYaw: [[0, 2], [leansAt - 0.7, 4], [leansAt - 0.2, 24], [10, 22]],
  stiff: [[0, 0.1]], leanMax: 25,
};
/** 5.4 re-enters the same run mid-bend so the whole line plays while he is leaned */
export const armsFrame = (f: number) => Math.round((leansAt + 1.3) * 30) + (f - PRESS.ARMS);

/* ---------- 6. ROLL ---------- */
export const ROLL = {
  EASE: w('roll', 'c12_roll', 'EASE'),
  HOLD: w('roll', 'c12_roll', 'HOLD'),
  NO1: w('roll', 'c12_roll', 'NO'),
  NO2: w('roll', 'c12_roll', 'NO', 16),
  BLIND: bt('roll', 'c13_blind').from - 4,
  STEADY: w('roll', 'c13_blind', 'STEADY'),
  EXIT: w('roll', 'c13_blind', 'UNTIL'),
};
export const RUN_ROLL: RunDef = {
  id: 'e6-roll', bike: 'ronin', seconds: 8, startS: ROAD.straight - 14,
  speed: [[0, 40]], gear: [[0, 3]],
  throttle: [[0, 0], [T(ROLL.EASE), 0], [T(ROLL.EASE) + 1.3, 0.2], [8, 0.2]],
  brake: [[0, 0]],
  headYaw: [[0, 6], [0.9, 24], [8, 22]],
  stiff: [[0, 0.1]], leanMax: 25,
};
/** 6.2 exit hidden: throttle steady; it opens only once the straight is in view. Local time 0 = ROLL.BLIND. */
const exitAt = T(ROLL.EXIT - ROLL.BLIND);
export const RUN_BLIND: RunDef = {
  id: 'e6-blind', bike: 'ronin', seconds: 6, startS: ROAD.straight + ARC_LEN - (40 / 3.6) * exitAt - 6,
  speed: [[0, 40], [exitAt + 0.5, 40], [6, 52]], gear: [[0, 3]],
  throttle: [[0, 0.2], [exitAt, 0.2], [exitAt + 1.2, 0.42]],
  brake: [[0, 0]],
  headYaw: [[0, 22], [exitAt + 0.4, 18], [exitAt + 1.4, 3]],
  stiff: [[0, 0.1]], leanMax: 25,
};

/* ---------- 7. too fast mid-corner; the lane ---------- */
export const SAVE = {
  DONT: w('save', 'c14_fast', "DON'T"),
  SQUEEZE: w('save', 'c14_fast', 'SQUEEZE'),
  SLOWS: w('save', 'c14_fast', 'SLOWS'),
  UP: w('save', 'c14_fast', 'STANDS'),
  MORE: w('save', 'c14_fast', 'BRAKE', 12),
  LANE: bt('save', 'c15_lane').from - 4,
  ALL: w('save', 'c15_lane', 'ALL'),
  HELMET: w('save', 'c15_lane', 'HELMET'),
  TYRES: w('save', 'c15_lane', 'TYRES'),
};
const sq = T(SAVE.SQUEEZE) - 0.4;
export const RUN_MID: RunDef = {
  id: 'e6-mid', bike: 'ronin', seconds: 8, startS: ROAD.straight - 10,
  speed: [[0, 48], [sq, 48], [T(SAVE.UP) + 0.2, 33], [T(SAVE.MORE) + 1.2, 14], [8, 12]],
  gear: [[0, 3]],
  throttle: [[0, 0.22], [sq - 0.4, 0.22], [sq - 0.1, 0]],
  brake: [[0, 0], [sq, 0], [sq + 0.5, 0.22], [T(SAVE.UP), 0.3], [T(SAVE.MORE) + 0.2, 0.62], [T(SAVE.MORE) + 1.1, 0.5], [T(SAVE.MORE) + 1.5, 0.1]],
  headYaw: [[0, 8], [0.6, 24], [8, 18]],
  stiff: [[0, 0.1]], leanMax: 27,
};

/* ---------- 8. practice pad ---------- */
export const PRACTICE = {CLOSED: w('practice', 'c16_practise', 'CLOSED'), DRY: w('practice', 'c16_practise', 'DRY'), LEVEL: w('practice', 'c16_practise', 'LEVEL'), TRAFFIC: w('practice', 'c16_practise', 'NO')};

/* ---------- 9. the same corner ---------- */
const g = RUN_LATIF_GOOD;
const first = (fn: (s: Sample) => boolean) => { for (let i = 0; i < 330; i++) if (fn(sampleRun(g, i))) return i; return 0; };
export const AGAIN = {
  /** tags tick as each action actually happens in the run */
  SLOW: first((s) => s.brake > 0.3),
  LOOK: first((s) => s.headYaw > 14),
  PRESS: first((s) => s.lean > 4),
  ROLL: first((s) => s.lean > 10 && s.throttle > 0.1),
  STAMP: bt('again', 'l03_smooth').from + 25, // lands in the gap after "Arre!"
  LATIF: bt('again', 'l03_smooth').from,
  END: bt('again', 'end').from,
  LINE2: bt('again', 'end').from + 26,
  HANDLE: bt('again', 'end').from + 50,
};

/* ---------- engine: which run is heard on each global frame ---------- */
type Seg = {scene: SceneKey; from: number; to: number; run: RunDef; runFrame: (f: number) => number; vol?: number};
const sg = (scene: SceneKey, from: number, to: number, run: RunDef, runFrame: (f: number) => number = (f) => f - from, vol = 1): Seg => ({scene, from, to, run, runFrame, vol});
export const ENGINE_SEGS: Seg[] = [
  sg('open', 0, OPEN.FREEZE, RUN_LATIF_BAD, (f) => f),
  sg('slow', 0, SLOW.GRIP - 4, RUN_SLOW, (f) => f),
  sg('slow', SLOW.UPRIGHT, SCENES.slow.dur, RUN_SLOW, slowReplayFrame),
  sg('look', 0, LOOK.SEE, RUN_LOOK, (f) => f),
  sg('look', LOOK.SEE, SCENES.look.dur, RUN_SEE, (f) => f - LOOK.SEE, 0.7),
  sg('press', PRESS.LATIF, PRESS.QUIET, RUN_LATIF_SLOW, (f) => f - PRESS.LATIF, 0.7),
  sg('press', PRESS.SPLIT, PRESS.ARMS, RUN_COUNTER, (f) => f - PRESS.SPLIT),
  sg('press', PRESS.ARMS, SCENES.press.dur, RUN_COUNTER, armsFrame),
  sg('roll', 0, ROLL.BLIND, RUN_ROLL, (f) => f),
  sg('roll', ROLL.BLIND, SCENES.roll.dur, RUN_BLIND, (f) => f - ROLL.BLIND),
  sg('save', 0, SAVE.LANE, RUN_MID, (f) => f),
  sg('again', 0, AGAIN.END, RUN_LATIF_GOOD, (f) => f),
];
/** rpm, throttle and level of the engine on a global frame (level 0 = no bike on screen) */
export const engineAt = (gf: number): {rpm: number; thr: number; vol: number} => {
  for (const s of ENGINE_SEGS) {
    const a = SCENES[s.scene].from + s.from;
    const b = SCENES[s.scene].from + s.to;
    if (gf >= a && gf < b) {
      const m = sampleRun(s.run, s.runFrame(gf - SCENES[s.scene].from));
      const edge = Math.min(1, (gf - a + 1) / 4, (b - gf) / 6);
      return {rpm: m.rpm, thr: m.throttle, vol: (s.vol ?? 1) * edge};
    }
  }
  // the practice pad: one slow bike in the distance
  const p = SCENES.practice;
  if (gf >= p.from && gf < p.from + p.dur) return {rpm: 2100, thr: 0.12, vol: 0.45 * Math.min(1, (gf - p.from + 1) / 6, (p.from + p.dur - gf) / 6)};
  return {rpm: 1300, thr: 0, vol: 0};
};
