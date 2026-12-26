import {ramp} from '../../lib/anim';
import {B, SCENES, at, lWordOf, type SceneKey} from './timeline';
export const bt = (s: SceneKey, n: string) => { const b = B[s][n] ?? B[s][`s1_${n}`]; if (!b) throw new Error(`No beat ${s}.${n}`); return {...b, end: b.from + b.len}; };
const w = (s: SceneKey, id: string, p: string, a = 0) => lWordOf(s, `s1_${id}`, p, a);
/** brake lights of the car ahead come on while the eyes are on the phone */
export const HOOK = {LIGHTS: 22};
/** the one second, in slow motion: metres run 0 -> 16.7 exactly between these frames */
export const MET = {A: 3, B: w('metres', 'c02_metres', 'SEVENTEEN') + 10, SEV: w('metres', 'c02_metres', 'SEVENTEEN'), NOT: w('metres', 'c02_metres', 'WITHOUT')};
export const metresAt = (f: number) => 16.7 * ramp(f, MET.A, MET.B);
export const LEV = {NOT: w('lever', 'c03_brakes', 'BRAKES')};
const c4 = bt('two', 'c04_same');
export const TWO = {CUE: 14, S0: w('two', 'c04_same', 'BRAKES') - 4, S1: w('two', 'c04_same', 'RIDER') + 8, M: c4.end - 8, STOP: bt('two', 'run').end - 8};
export const ABS = {RIDER: 0, CAP: bt('abs', 'c05_after').from - 3, WORKS: w('abs', 'c05_after', 'WORKS'), AFTER: w('abs', 'c05_after', 'AFTER'), GIVE: w('abs', 'c05_after', 'GIVE') - 4};
export const FOL = {F: w('follow', 'c06_follow', 'FOLLOW'), NEXT: w('follow', 'c06_follow', "THAT'S")};
export const EYES = {AWAY: w('eyes', 'c07_eyes', 'PHONE') - 2, UP: w('eyes', 'c07_eyes', 'EYES') - 2, BUZZ: bt('eyes', 'c08_send').from - 4, SEND: w('eyes', 'c08_send', 'SEND'), END: SCENES.eyes.dur};
export {at, w as word};
