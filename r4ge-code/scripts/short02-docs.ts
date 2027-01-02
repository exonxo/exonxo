/** Short 02 VO placement for the subtitles: npx tsx scripts/short02-docs.ts && node scripts/make-subs.mjs short02 */
import fs from 'node:fs';
import path from 'node:path';
import {VO_LINES, VO_PLACEMENT, voEnd} from '../src/episodes/short02/timeline';
fs.writeFileSync(path.resolve(__dirname, '../src/episodes/short02/vo-placement.json'), JSON.stringify(VO_PLACEMENT, null, 2) + '\n');
for (const l of VO_LINES) console.log(`| ${(VO_PLACEMENT[l.id] / 30).toFixed(1)}–${(voEnd(l.id) / 30).toFixed(1)} | ${l.who === 'CAPTAIN' ? 'Captain' : 'R15 rider'} | ${l.text} |`);
