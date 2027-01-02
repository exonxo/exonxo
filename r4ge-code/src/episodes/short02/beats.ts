import {B, SCENES, lWordOf, type SceneKey} from './timeline';
import {PRACTICE_RUN, STOP_RUN} from '../../components/edu4/ControlledStopDemonstration';
export const bt = (s: SceneKey, n: string) => { const b = B[s][n] ?? B[s][`s2_${n}`]; if (!b) throw new Error(`No beat ${s}.${n}`); return {...b, end: b.from + b.len}; };
const w = (s: SceneKey, id: string, p: string, a = 0) => lWordOf(s, `s2_${id}`, p, a);
export const HOOK = {LIGHTS: 5, ASK: w('hook', 'c01_ahead', 'WHAT')};
export const GRAB = {SNAP: w('grab', 'r01_grab', 'FRONT') - 2, WHEEL: bt('grab', 'c02_lock').from + 12, LOCK: w('grab', 'c02_lock', 'WHEEL'), REAR: bt('grab', 'c02b_lift').from - 2, LIFT: w('grab', 'c02b_lift', 'ABS') + 4, BODY: bt('grab', 'c02c_weight').from - 2, THROWN: w('grab', 'c02c_weight', 'WEIGHT')};
const c3 = bt('steps', 'c03_throttle'); const c4 = bt('steps', 'c04_both'); const c5 = bt('steps', 'c05_clutch');
export const ST = {THR: w('steps', 'c03_throttle', 'THROTTLE'), BOTH: c4.from, SQ: w('steps', 'c04_both', 'SQUEEZE'), HARD: w('steps', 'c04_both', 'PRESS'), HARDEND: c4.end, CL: c5.from, CLEND: c5.end, C3: c3.from};
const b = bt('body', 'c06_body');
export const BD = {EYES: w('body', 'c06_body', 'EYES'), KNEES: w('body', 'c06_body', 'KNEES'), UP: w('body', 'c06_body', 'KEEP'), END: b.end};
export const FO = {ABS: w('follow', 'c07_follow', 'ABS') - 2, CANT: w('follow', 'c07_follow', "CAN'T")};
/** the whole stop plays in real time; it comes to rest just before the scene ends */
export const ALL = {BRAKE: SCENES.all.dur - 8 - STOP_RUN.stopAt};
export const PR = {SLOW: w('practice', 'c09_practice', 'SLOWLY') - 2, SAFE: w('practice', 'c09_practice', 'EMPTY') - 2, SAVE: w('practice', 'c10_save', 'SAVE') - 3, SEND: w('practice', 'c10_save', 'SEND') - 2, BRAKE: SCENES.practice.dur - 26 - PRACTICE_RUN.stopAt};
export {STOP_RUN, PRACTICE_RUN};
