import {EASE, ramp} from '../../lib/anim';
import {IDLE, MATCHED, MISMATCH, OVERBLIP, REDLINE, revAt, rpmFor, type ShiftSpec} from '../../components/edu5/rev';
import {B, SCENES, lWordOf, type SceneKey} from './timeline';

/**
 * Ep05: every scene's key frames (LOCAL) and display-frame -> simulation-time maps. Scenes draw from these,
 * the SFX map and the generated engine track read the same functions, so picture and sound stay locked.
 */
const bt = (s: SceneKey, n: string) => { const b = B[s][n] ?? B[s][`e5_${n}`]; if (!b) throw new Error(`No beat ${s}.${n}`); return {...b, end: b.from + b.len}; };
const w = (s: SceneKey, id: string, p: string, after = 0) => lWordOf(s, `e5_${id}`, p, after);
const pw = (f: number, pts: [number, number][]) => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (f <= pts[i][0]) { const [a, va] = pts[i - 1]; const [b, vb] = pts[i]; return b === a ? vb : va + ((vb - va) * (f - a)) / (b - a); }
  return pts[pts.length - 1][1];
};

// 1 ─ why
const d1 = bt('why', 'demo');
export const WHY = {DEMO: d1.from, JERK: d1.from + 58, FREEZE: d1.from + 70, IN: d1.end - 7, C01: bt('why', 'c01_smooth').from, TITLE: bt('why', 'title').from};
export const whyT = (f: number) => pw(f, [[d1.from, -0.35], [d1.from + 20, 0.28], [d1.from + 56, 1.0], [d1.from + 62, 1.06], [WHY.FREEZE, 1.12]]);

// 2 ─ how
const dr = bt('how', 'drive');
const cut = bt('how', 'cut');
export const HOW = {
  CLOSE: w('how', 'c02_close', 'THROTTLE') - 4, GEAR: w('how', 'c02_close', 'GEAR') - 6, CLU: w('how', 'c02_close', 'GEAR') + 16,
  WHEEL: w('how', 'c02_close', 'REAR') - 2, RES: w('how', 'c03_resist', 'RESISTANCE'), FRIC: w('how', 'c03_resist', 'INSIDE'), NAME: w('how', 'c03_resist', "THAT'S"), CUT: cut.from + 8, END: cut.end, DRIVE: dr.from,
};
export const howRpm = (f: number) => {
  const up = 3000 + 1500 * ramp(f, 10, HOW.CLOSE, EASE.inOut);
  const down = up - 1700 * ramp(f, HOW.CLOSE, HOW.CUT, (x) => x);
  return f < HOW.CUT ? down : IDLE + (down - IDLE) * Math.exp(-(f - HOW.CUT) / 16);
};
export const howOpen = (f: number) => 0.15 + 0.75 * ramp(f, 6, 22, EASE.inOut) - 0.9 * ramp(f, HOW.CLOSE, HOW.CLOSE + 9, EASE.inOut);
export const howClutch = (f: number) => ramp(f, HOW.CUT, HOW.CUT + 8, EASE.inOut);
/** wheel speed falls slowly while engine-braking, stays when the clutch is in */
export const howWheel = (f: number) => (f < HOW.CUT ? howRpm(f) : howRpm(HOW.CUT - 0.01));

// 3 ─ when
export const WHEN = {SIG: 0, DOWN: w('when', 'c04_when', 'CONTROLLING') - 5, BEND: w('when', 'c04_when', 'PREPARING') - 5, REAR: bt('when', 'c05_light').from - 5, LIGHT: w('when', 'c05_light', 'LIGHT,') - 8, NOT: w('when', 'c05_light', 'NOT') - 2, BRAKE: w('when', 'c05_light', 'REPLACEMENT') + 4};

// 4 ─ jerk
const rd = bt('jerk', 'read');
export const JERK = {R4: w('jerk', 'c06_rpm', 'SAME'), R3: w('jerk', 'c06_rpm', 'LOWER') - 4, HI: w('jerk', 'c06_rpm', 'HIGHER') - 3, B: rd.end - 4, REL: w('jerk', 'c07_mismatch', 'RELEASE'), SNAP: w('jerk', 'c07_mismatch', 'SUDDENLY'), NAME: bt('jerk', 'c08_jerk').from};
export const jerkT = (f: number) => pw(f, [[JERK.B, 0.2], [JERK.B + 12, 0.42], [JERK.REL + 10, 0.62], [JERK.SNAP - 6, 0.995], [JERK.SNAP + 14, 1.07], [JERK.NAME, 1.25], [JERK.NAME + 40, 1.4]]);

// 5 ─ fix
const c10 = bt('fix', 'c10_steps');
const rp = bt('fix', 'replay');
const vs = bt('fix', 'versus');
const x = (p: string, a = 0) => w('fix', 'c10_steps', p, a);
export const FIX = {C10: c10.from, CLU: x('CLUTCH') - 6, SEL: x('SELECT') - 2, GEAR: x('GEAR'), GIVE: x('GIVE'), BLIP: x('BLIP'), REL: x('SMOOTHLY'), RP: rp.from, RP0: rp.from + 8, RP1: rp.from + 116, VS: vs.from, VS0: vs.from + 16, VS1: vs.end + 6, C11: bt('fix', 'c11_noise').from};
export const fixT = (f: number) =>
  f >= FIX.RP
    ? pw(f, [[FIX.RP0, -0.1], [FIX.RP1, 1.6]])
    : pw(f, [[0, -1.1], [FIX.CLU, 0.24], [FIX.CLU + 20, 0.47], [FIX.SEL + 10, 0.49], [FIX.GEAR + 4, 0.6], [FIX.GIVE + 8, 0.63], [FIX.BLIP + 8, 0.84], [FIX.REL, 0.87], [c10.end - 2, 1.31], [c10.end + 6, 1.36]]);
export const vsT = (f: number) => pw(f, [[FIX.VS0, 0.05], [FIX.VS1, 1.7]]);

// 6 ─ mistakes
const br = bt('mistakes', 'brakes');
const m = (p: string) => w('mistakes', 'c12_mistakes', p);
export const MIS = {A: 2, A2: m('THROTTLE,') - 2, B: m('RELEASING') - 4, B2: m('ABRUPTLY') + 2, C: m('SELECTING') - 5, C2: w('mistakes', 'c13_range', 'NEVER') + 34, D: br.from - 2, D2: br.from + 26, TAG: br.from + 34};
const at = (f: number, a: number, rate: number, t0: number) => t0 + Math.max(0, f - a) * rate;
export const misT = {a: (f: number) => at(f, MIS.A, 0.024, 0.45), a2: (f: number) => at(f, MIS.A2, 0.024, 0.55), b: (f: number) => at(f, MIS.B, 0.02, 0.62), b2: (f: number) => at(f, MIS.B2, 0.02, 0.6)};
/** 60 km/h: first gear would need far beyond the redline; slowing down first makes third suitable */
export const lowGearRpm = (f: number) => { const k = ramp(f, MIS.C + 12, MIS.C + 40, EASE.in); return rpmFor(4, 60) + (Math.min(9900, rpmFor(1, 60)) - rpmFor(4, 60)) * k; };
export const okSpeed = (f: number) => 60 - 15 * ramp(f, MIS.C2 + 4, MIS.C2 + 22, EASE.inOut);

// 7 ─ practice
const sm = bt('practice', 'smooth');
const c14 = bt('practice', 'c14_practice');
export const PRA = {RIDE: w('practice', 'c14_practice', 'CLOSED') - 8, SMO: w('practice', 'c14_practice', 'FOCUS') - 4, DO: sm.from - 4, T0: sm.from + 6, T1: sm.from + 66, OK: sm.from + 62, TALK: sm.end - 4, C14: c14.from};
export const EASY: ShiftSpec = {...MATCHED, v0: 36};
export const praT = (f: number) => (f < PRA.T0 ? -3 + ((f - PRA.RIDE) * 2.9) / (PRA.T0 - PRA.RIDE) : pw(f, [[PRA.T0, -0.1], [PRA.T1, 1.5], [PRA.T1 + 30, 2.3]]));

/* ------------------------------------------------------------ engine sound: rpm + load + level per frame */
export type EngineSample = {rpm: number; thr: number; vol: number};
const OFF: EngineSample = {rpm: IDLE, thr: 0, vol: 0};
const sim = (s: ShiftSpec, t: number, vol: number): EngineSample => { const r = revAt(s, t); return {rpm: r.rpm, thr: Math.max(r.throttle, t < 0 ? 0.12 : 0), vol}; };
const local: Record<SceneKey, (f: number) => EngineSample> = {
  why: (f) => (f >= WHY.DEMO && f < WHY.FREEZE ? sim(MISMATCH, whyT(f), 1) : OFF),
  how: (f) => ({rpm: howRpm(f), thr: Math.max(0, howOpen(f)), vol: 0.85 - 0.35 * ramp(f, HOW.CLOSE + 10, HOW.CLOSE + 40) - 0.5 * ramp(f, HOW.END - 10, HOW.END)}),
  when: (f) => {
    if (f < WHEN.REAR) { const a = f < WHEN.DOWN ? 0 : f < WHEN.BEND ? WHEN.DOWN : WHEN.BEND; return {rpm: 3500 - (f - a) * 16, thr: 0, vol: 0.5}; }
    return {rpm: 2700 - (f - WHEN.REAR) * 4, thr: 0, vol: 0.32};
  },
  jerk: (f) => (f < JERK.B ? OFF : sim(MISMATCH, jerkT(f), 0.75)),
  fix: (f) => (f < FIX.VS ? sim(MATCHED, fixT(f), f < FIX.RP ? 0.7 : 1) : sim(MATCHED, vsT(f), 0.7)),
  mistakes: (f) => (f < MIS.A2 ? sim(OVERBLIP, misT.a(f), 0.7) : f < MIS.B ? sim(MATCHED, misT.a2(f), 0.6) : f < MIS.B2 ? sim(MISMATCH, misT.b(f), 0.65) : f < MIS.C ? sim(MATCHED, misT.b2(f), 0.55) : OFF),
  practice: (f) => (f < PRA.RIDE ? OFF : sim(EASY, praT(f), (f < PRA.DO ? 0.5 : 1) * (1 - ramp(f, PRA.TALK - 14, PRA.TALK)))),
  teaser: () => OFF,
};
export const engineAt = (g: number): EngineSample => {
  for (const k of Object.keys(SCENES) as SceneKey[]) { const s = SCENES[k]; if (g >= s.from && g < s.from + s.dur) return local[k](g - s.from); }
  return OFF;
};
export {REDLINE, bt as beat};
