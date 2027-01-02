/** Writes the per-frame engine state (rpm, throttle, level) of Ep05 for gen_audio_ep05.py. */
import fs from 'node:fs';
import path from 'node:path';
import {engineAt} from '../src/episodes/ep05/maps';
import {EP05_DURATION} from '../src/episodes/ep05/timeline';
const out = Array.from({length: EP05_DURATION}, (_, f) => { const e = engineAt(f); return [Math.round(e.rpm), +e.thr.toFixed(3), +e.vol.toFixed(3)]; });
fs.writeFileSync(path.resolve(__dirname, '../src/episodes/ep05/engine-track.json'), JSON.stringify(out));
console.log('engine-track.json', out.length, 'frames');
