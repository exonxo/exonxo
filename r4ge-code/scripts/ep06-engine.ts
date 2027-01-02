/** Writes the per-frame engine state (rpm, throttle, level) of Ep06 for gen_audio_ep06.py. */
import fs from 'node:fs';
import path from 'node:path';
import {engineAt} from '../src/episodes/ep06/beats';
import {EP06_DURATION} from '../src/episodes/ep06/timeline';
const out = Array.from({length: EP06_DURATION}, (_, f) => { const e = engineAt(f); return [Math.round(e.rpm), +e.thr.toFixed(3), +e.vol.toFixed(3)]; });
fs.writeFileSync(path.resolve(__dirname, '../src/episodes/ep06/engine-track.json'), JSON.stringify(out));
console.log('engine-track.json', out.length, 'frames');
