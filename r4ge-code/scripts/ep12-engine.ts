/**
 * Writes rpm, throttle and level per frame of scene "earlier" for the three bikes of Ep12, from the numbers that move them in
 * the picture (kit/ride/shots.tsx). scripts/ep12_audio.py turns the file into ep12_engines.wav.
 *   npx tsx scripts/ep12-engine.ts && python3 scripts/ep12_audio.py engines
 */
import fs from 'node:fs';
import path from 'node:path';
import {RIDE, STOP_CUES} from '../src/episodes/ep12/kit/ride/shots';
import {B, SCENES} from '../src/episodes/ep12/timeline';
type V = [number, number, number];
const cl = (v: number) => Math.max(0, Math.min(1, v)), ease = (t: number) => { const x = cl(t); return x * x * (3 - 2 * x); };
const STOP = B.earlier.stop.from, N = SCENES.earlier.dur;
/** idle and cruising revs; `slow`..`halt` = rolling to a stop; `off` = the engine is switched off */
const BIKES = {
  CAPTAIN: {idle: 1400, cruise: 3500, slow: STOP - 34, halt: STOP + 20, off: STOP + 40, level: [1, 0.35, 0.4]},
  PLAN: {idle: 950, cruise: 2350, slow: STOP - 14, halt: STOP + 36, off: STOP + 54, level: [0.6, 1, 0.4]},
  CHAPRII: {idle: 1500, cruise: 4100, slow: STOP_CUES.brake, halt: STOP_CUES.halt, off: RIDE.stage + 12, level: [0.35, 0.7, 1]},
};
const out: Record<string, V[]> = {};
for (const [who, b] of Object.entries(BIKES)) {
  out[who] = Array.from({length: N}, (_, f) => {
    const k = 1 - ease((f - b.slow) / (b.halt - b.slow)); // 1 = riding, 0 = standing
    // on the way down the revs fall, and jump up once as he takes a lower gear
    const gear = 420 * Math.exp(-(((f - (b.slow + 0.45 * (b.halt - b.slow))) / 5) ** 2));
    const rpm = b.idle + (b.cruise - b.idle) * k + 70 * Math.sin(f / 21) * k + gear, thr = 0.06 + (f < b.slow ? 0.3 + 0.05 * Math.sin(f / 27) : 0.02);
    const near = f < RIDE.music ? b.level[0] : f < RIDE.stop ? b.level[1] : b.level[2]; // how close the shot is to him; the cuts are softened by the engine model
    const vol = near * (0.45 + 0.55 * k) * (1 - ease((f - b.off) / 7));
    return [Math.round(rpm), +thr.toFixed(3), +vol.toFixed(3)] as V;
  });
}
fs.writeFileSync(path.resolve(__dirname, '../src/episodes/ep12/engine-track.json'), JSON.stringify(out));
console.log('engine-track.json', N, 'frames; stops at', Object.entries(BIKES).map(([w, b]) => `${w} ${Math.round(b.halt)}`).join(', '), '(local frames of scene earlier)');
