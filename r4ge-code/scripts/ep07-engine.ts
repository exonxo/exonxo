/** Writes rpm, throttle and level per rider and frame for Ep07 (gen_audio_ep07.py turns them into six different engines). */
import fs from 'node:fs';
import path from 'node:path';
import {FIRST, FIXED, LOST, ORDER_BAD, SUNSET, accordionClock, droppedClock, find, sampleOf, type GroupRider} from '../src/episodes/ep07/group';
import {FIX_AT, ROLL} from '../src/episodes/ep07/scenes/Stand';
import {PULLED, PASS_A, PASS_B, RULES, rulesClock} from '../src/episodes/ep07/scenes/Ride';
import {B, EP07_DURATION, SCENES, SCENE_ORDER} from '../src/episodes/ep07/timeline';
type W = (typeof ORDER_BAD)[number];
const IDLE: Record<W, number> = {CAPTAIN: 1400, LATIF: 1200, CREATOR: 1300, CHAPRII: 1500, HUNTER: 1150, PLAN: 1050};
type V = [number, number, number];
const cl = (v: number) => Math.max(0, Math.min(1, v));
const on = (g: GroupRider[], who: W, c: number, vol: number): V => { const s = sampleOf(find(g, who), c); return [s.rpm, s.thr, vol]; };
const at = (who: W, scene: string, f: number): V => {
  const idle = (v: number): V => [IDLE[who], 0.05, v];
  const b = (n: string) => B[scene as 'dropped'][n];
  if (scene === 'volunteer') return idle(f < b('turn').from ? 0.3 : 0.2);
  if (scene === 'dropped') {
    if (f >= b('freeze').from) return idle(0);
    const p = f - b('pov').from;
    if (p >= 0 && p < b('pov').len) {
      // through his visor: his own engine close, the R15's dying away, the sweep's faint behind him
      if (who === 'HUNTER') return on(LOST, who, p, 0.62);
      if (who === 'CHAPRII') return on(LOST, who, p, 0.75 * (1 - p / 130) ** 2 * (p < 130 ? 1 : 0));
      return who === 'PLAN' ? on(FIRST, who, droppedClock(f), 0.12) : idle(0);
    }
    const c = droppedClock(f);
    const v = f < b('pull').from ? 0.5 : who === 'CHAPRII' ? 1.15 * cl(1 - (f - b('pull').from - 20) / 34) + 0.04 : who === 'HUNTER' ? (f >= b('e7_h01_slow').from - 4 ? 0.2 : 0.55) : who === 'PLAN' ? (f >= b('e7_p02_no').from ? 0.36 : 0.2) : 0.05;
    return on(FIRST, who, c, v);
  }
  if (scene === 'excuses') {
    // only the two late ones have their engines running
    const p = f - b('roll').from;
    if ((who !== 'HUNTER' && who !== 'PLAN') || p < -24 || p > b('roll').len) return idle(0);
    const k = cl(p / 72);
    const vol = 0.55 * cl((p + 24) / 24) * cl((b('roll').len - p) / 10);
    return [IDLE[who] + 1300 * (1 - k) ** 2, 0.06, vol];
  }
  if (scene === 'mirror') {
    if (f >= PULLED) return idle(0.14 * cl(1 - (f - PULLED) / 20));
    return on(SUNSET, who, 330 + f, who === 'CHAPRII' ? 0.55 : 0.08);
  }
  if (scene === 'accordion') {
    if (f < b('rewind').len) return idle(0);
    return on(FIRST, who, accordionClock(f), who === 'CHAPRII' ? 0.75 : who === 'HUNTER' ? 0.6 : who === 'PLAN' ? 0.4 : 0.25);
  }
  if (scene === 'fix') {
    if (f >= b('e7_r03_why').from - 3) return idle(0);
    const t = (f - FIX_AT[who]) / ROLL;
    const k = who !== 'CAPTAIN' && t > 0 && t < 1 ? Math.sin(Math.PI * t) : 0;
    return [IDLE[who] + 900 * k, 0.05 + 0.25 * k, 0.12 + 0.55 * k];
  }
  if (scene === 'rules') {
    const c = rulesClock(Math.min(f, RULES.REGROUP - 1));
    if (f < RULES.R2) return on(FIXED, who, c, who === 'CAPTAIN' ? 0.6 : who === 'HUNTER' ? 0.45 : 0.15);
    if (f < RULES.R3) return on(FIXED, who, c, who === 'PLAN' ? 0.7 : 0.2);
    if (f < RULES.TWO) return on(FIXED, who, c, 0.35);
    if (f < RULES.R4) { const p = who === 'CAPTAIN' ? PASS_A : who === 'HUNTER' ? PASS_B : 0; return on(FIXED, who, c, p ? 1.0 / (1 + ((c - p) / 14) ** 2) : 0.05); }
    if (f < RULES.REGROUP) return on(FIXED, who, c, who === 'HUNTER' ? 0.55 : who === 'PLAN' ? 0.4 : 0);
    const k = cl((f - RULES.REGROUP) / 40);
    return who === 'HUNTER' ? [2600 - 1450 * k, 0.1, 0.5 - 0.25 * k] : idle(0);
  }
  if (scene === 'redemption') {
    const v = f >= b('group').from ? 0.45 : f >= b('pause').from ? (who === 'CHAPRII' ? 0.65 : 0.18) : who === 'CAPTAIN' ? 0.5 : 0.25;
    return on(SUNSET, who, f, v);
  }
  return idle(0);
};
const out = Object.fromEntries(ORDER_BAD.map((who) => [who, [] as V[]])) as Record<W, V[]>;
for (let g = 0; g < EP07_DURATION; g++) {
  const scene = [...SCENE_ORDER].reverse().find((k) => g >= SCENES[k].from)!;
  for (const who of ORDER_BAD) { const [r, t, v] = at(who, scene, g - SCENES[scene].from); out[who].push([Math.round(r), +t.toFixed(3), +v.toFixed(3)]); }
}
fs.writeFileSync(path.resolve(__dirname, '../src/episodes/ep07/engine-track.json'), JSON.stringify(out));
console.log('engine-track.json', EP07_DURATION, 'frames x', ORDER_BAD.length);
