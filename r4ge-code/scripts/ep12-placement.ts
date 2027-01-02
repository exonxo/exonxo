/** Writes each recorded line's start frame of Ep12 for the subtitle maker. Run after any re-timing, before make-subs. */
import fs from 'node:fs';
import path from 'node:path';
import {VO_LINES, voStart} from '../src/episodes/ep12/timeline';
fs.writeFileSync(path.resolve(__dirname, '../src/episodes/ep12/vo-placement.json'), JSON.stringify(Object.fromEntries(VO_LINES.map((l) => [l.id, voStart(l.id)])), null, 1));
console.log('vo-placement.json', VO_LINES.length);
