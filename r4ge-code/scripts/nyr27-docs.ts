/**
 * NEW YEAR RIDE 2027: carries a changed name or time from src/episodes/nyr27/constants.ts into the script, the word timings
 * (= the burned-in captions) and the VO placement for the subtitles, and prints the script with its times.
 *
 *   npx tsx scripts/nyr27-docs.ts && node scripts/make-subs.mjs nyr27
 *
 * It changes the words on screen only. If what is SPOKEN changes (another place, another time), record that line again
 * (scripts/gen_vo.py nyr27 --only <id>, then scripts/align_vo.py nyr27).
 */
import fs from 'node:fs';
import path from 'node:path';
import {RIDE} from '../src/episodes/nyr27/constants';
const DIR = path.resolve(__dirname, '../src/episodes/nyr27');
const read = (f: string) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8'));
const write = (f: string, d: unknown) => { const t = JSON.stringify(d, null, 1) + '\n', p = path.join(DIR, f); if (fs.readFileSync(p, 'utf8') !== t) fs.writeFileSync(p, t); };
const cap = (s: string) => s.toLowerCase().replace(/(^|[\s–-])([a-z])/g, (_m, a: string, b: string) => a + b.toUpperCase());
const short = (t: string) => t.replace(':00', '');
const TEXT: Record<string, string> = {
  ny_3_journey: `January 3rd. We're heading to ${cap(RIDE.place)}, ${cap(RIDE.town)}, for our first breakfast ride of the year.`,
  ny_4_meetup: `${cap(RIDE.meetA)}–${cap(RIDE.meetB)}. Reporting at ${short(RIDE.report)}. Departure at ${RIDE.leave.split(' ')[0]} sharp.`,
};
const script = read('vo-script.json'), timings = read('vo-timings.json');
for (const l of script.lines) {
  const text = TEXT[l.id];
  if (!text) continue;
  const words = text.toUpperCase().split(' '), t = timings.lines.find((q: {id: string}) => q.id === l.id);
  if (words.length !== t.words.length) throw new Error(`${l.id}: the new wording has ${words.length} words, the recording ${t.words.length}: record it again`);
  l.highlight = (l.highlight as string[]).map((h) => { const i = t.words.findIndex((w: {text: string}) => w.text === h); return i < 0 ? h : words[i]; });
  t.words.forEach((w: {text: string}, i: number) => { w.text = words[i]; });
  l.text = text; l.caption = text.toUpperCase();
}
write('vo-script.json', script); write('vo-timings.json', timings);
import('../src/episodes/nyr27/timeline').then(({VO_LINES, VO_PLACEMENT, voEnd, SCENES, NYR_DURATION}) => {
  fs.writeFileSync(path.join(DIR, 'vo-placement.json'), JSON.stringify(VO_PLACEMENT, null, 2) + '\n');
  const tc = (f: number) => (f / 30).toFixed(1);
  for (const l of VO_LINES) console.log(`| ${tc(VO_PLACEMENT[l.id])}–${tc(voEnd(l.id))} | ${l.scene} | ${l.text} |`);
  for (const [k, s] of Object.entries(SCENES)) console.log(`${k} ${tc(s.from)}-${tc(s.from + s.dur)}`);
  console.log('length', tc(NYR_DURATION));
});
