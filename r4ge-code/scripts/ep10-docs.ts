/** Ep10 VO placement for the subtitles: npx tsx scripts/ep10-docs.ts && node scripts/make-subs.mjs ep10 */
import fs from 'node:fs';
import path from 'node:path';
import {VO_LINES, VO_PLACEMENT, voEnd} from '../src/episodes/ep10/timeline';
fs.writeFileSync(path.resolve(__dirname, '../src/episodes/ep10/vo-placement.json'), JSON.stringify(VO_PLACEMENT, null, 2) + '\n');
const tc = (f: number) => `${Math.floor(f / 1800)}:${(((f % 1800) / 30)).toFixed(1).padStart(4, '0')}`;
const NAME: Record<string, string> = {HUNTER: 'Newbie', PLAN: 'Classic', CAPTAIN: 'Captain'};
for (const l of VO_LINES) console.log(`| ${tc(VO_PLACEMENT[l.id])}–${tc(voEnd(l.id))} | ${l.scene} | ${NAME[l.who]} | ${l.text} |`);
