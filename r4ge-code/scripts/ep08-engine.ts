/** Writes rpm, throttle and level per rider and frame for Ep08 (gen_audio_ep08.py turns them into five different engines). */
import fs from 'node:fs';
import path from 'node:path';
import {find, sampleOf} from '../src/episodes/ep07/group';
import {FIVE, ORDER8, RIDE_SHOT, rideClock} from '../src/episodes/ep08/scenes/Late';
import {B, EP08_DURATION, SCENES, SCENE_ORDER} from '../src/episodes/ep08/timeline';
type W = (typeof ORDER8)[number];
const IDLE: Record<string, number> = {CAPTAIN: 1400, LATIF: 1200, CREATOR: 1300, HUNTER: 1150, PLAN: 1050};
type V = [number, number, number];
const cl = (v: number) => Math.max(0, Math.min(1, v));
/** a bike rolling in and switching off: p = frames since it appeared, stop = frames until it stands */
const rollIn = (who: W, p: number, stop: number, len: number): V => {
  if (p < -18 || p > len) return [IDLE[who], 0.05, 0];
  const k = cl(p / stop);
  return [IDLE[who] + 1300 * (1 - k) ** 2, 0.06, 0.55 * cl((p + 18) / 18) * cl((len - p) / 6)];
};
const at = (who: W, scene: string, f: number): V => {
  const off: V = [IDLE[who], 0.05, 0];
  const b = (n: string) => B[scene as 'reality'][n];
  if (scene === 'reality') {
    if (who === 'LATIF') return rollIn(who, f - b('arrive').from, 38, 46);
    if (who === 'HUNTER' || who === 'CREATOR') return rollIn(who, f - b('two').from, 42, b('two').len - 1);
    return off;
  }
  if (scene === 'enough') {
    const l = f - b('start').from;
    if (l < 0) return off;
    const i = ORDER8.indexOf(who);
    if (f < b('ride').from) { const k = cl((l - 4 - i * 6) / 30) ** 2; return [IDLE[who] + 2600 * k, 0.1 + 0.5 * k, 0.42 * cl((l - i * 2) / 6)]; }
    const r = f - b('ride').from;
    const s = sampleOf(find(FIVE, who), rideClock(r));
    const vol = r < RIDE_SHOT ? 0.4 : r < 2 * RIDE_SHOT ? (who === 'PLAN' ? 0.7 : 0.22) : who === 'CAPTAIN' ? 0.62 : who === 'HUNTER' ? 0.4 : 0.14;
    return [s.rpm, s.thr, vol * cl((b('ride').len - r) / 8)];
  }
  return off;
};
const out = Object.fromEntries(ORDER8.map((who) => [who, [] as V[]])) as Record<string, V[]>;
for (let g = 0; g < EP08_DURATION; g++) {
  const scene = [...SCENE_ORDER].reverse().find((k) => g >= SCENES[k].from)!;
  for (const who of ORDER8) { const [r, t, v] = at(who, scene, g - SCENES[scene].from); out[who].push([Math.round(r), +t.toFixed(3), +v.toFixed(3)]); }
}
fs.writeFileSync(path.resolve(__dirname, '../src/episodes/ep08/engine-track.json'), JSON.stringify(out));
console.log('engine-track.json', EP08_DURATION, 'frames x', ORDER8.length);
