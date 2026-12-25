// Ep11 scene and beat times.  npx tsx scripts/ep11-times.ts [scene]
import {B, EP11_DURATION, SCENES, SCENE_ORDER} from '../src/episodes/ep11/timeline';
const t = (f: number) => `${Math.floor(f / 1800)}:${((f / 30) % 60).toFixed(1).padStart(4, '0')}`;
for (const k of SCENE_ORDER) console.log(k.padEnd(10), 'starts at global frame', String(SCENES[k].from).padStart(5), t(SCENES[k].from), ' length', SCENES[k].dur, `(${(SCENES[k].dur / 30).toFixed(1)} s)`);
console.log('TOTAL', EP11_DURATION, t(EP11_DURATION));
const s = process.argv[2] as keyof typeof B | undefined;
if (s) { console.log(`\n${s}: beats and lines in LOCAL frames (from, length)`); for (const [n, b] of Object.entries(B[s])) console.log('  ', n.padEnd(22), String(b.from).padStart(5), String(b.len).padStart(5)); }
