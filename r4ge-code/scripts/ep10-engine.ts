/** Writes rpm, throttle and level per frame for Newbie's Hunter in Ep10 (gen_audio_ep10.py turns it into ep10_engine.wav). */
import fs from 'node:fs';
import path from 'node:path';
import * as Road from '../src/episodes/ep10/scenes/Road';
import {EP10_DURATION, SCENES, type SceneKey} from '../src/episodes/ep10/timeline';
type V = [number, number, number];
const RIDING = (Road as unknown as {RIDING?: Partial<Record<SceneKey, [number, number][]>>}).RIDING;
if (!RIDING) { console.log('Road.tsx does not export RIDING yet: nothing written'); process.exit(0); }
const IDLE = 1100, CRUISE = 3300;
const cl = (v: number) => Math.max(0, Math.min(1, v));
const ease = (t: number) => { const x = cl(t); return x * x * (3 - 2 * x); };
/** the scenes' local ranges as global ones; ranges that meet across a cut become one run */
const runs: [number, number][] = [];
for (const [scene, list] of Object.entries(RIDING) as [SceneKey, [number, number][]][]) for (const [a, b] of list) runs.push([SCENES[scene].from + a, SCENES[scene].from + b]);
runs.sort((x, y) => x[0] - y[0]);
const merged: [number, number][] = [];
for (const r of runs) { const last = merged[merged.length - 1]; if (last && r[0] - last[1] <= 3) last[1] = Math.max(last[1], r[1]); else merged.push([...r]); }
const track: V[] = Array.from({length: EP10_DURATION}, () => [IDLE, 0.05, 0] as V);
for (const [a, b] of merged) {
  for (let g = Math.max(0, a - 6); g < Math.min(EP10_DURATION, b + 10); g++) {
    const up = ease((g - a) / 40), down = ease((b - g) / 30);
    const k = Math.min(up, down);
    const rpm = IDLE + (CRUISE - IDLE) * k + 90 * Math.sin(g / 23) * k + 40 * Math.sin(g / 7.3) * k;
    const thr = 0.08 + 0.34 * k + 0.05 * Math.sin(g / 31) * k;
    const vol = 0.5 * cl((g - (a - 6)) / 8) * cl((b + 10 - g) / 12);
    track[g] = [Math.round(rpm), +thr.toFixed(3), +vol.toFixed(3)];
  }
}
fs.writeFileSync(path.resolve(__dirname, '../src/episodes/ep10/engine-track.json'), JSON.stringify({HUNTER: track}));
console.log('engine-track.json', EP10_DURATION, 'frames; runs (global frames):', merged.map((r) => r.join('-')).join(', '));
