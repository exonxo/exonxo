import {OUTRO} from '../../components/hud/series';
import {sec} from '../../lib/time';
import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * Ep08 "100% Coming, Bro." master timeline (30 fps). A comedy sketch: every scene is a list of STEPS (a VO line `gap`
 * frames after the previous step, or a named silent BEAT). Lengths come from the real takes in vo-timings.json.
 * Fifth cut (client, January 2027): Hinglish voices with English captions, about 80 s, the sender shown behind each message,
 * the crew raids the Canceller's house. Earlier cuts: second c3f4e5c, third (delivered) 63e5acb.
 */
export type VoLine = (typeof script.lines)[number];
export const VO_LINES: VoLine[] = script.lines;
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));

const FPS = 30;
export const SCENE_ORDER = ['promise', 'reality', 'scientist', 'pending', 'note', 'raid', 'pickup', 'breakfast', 'outro'] as const;
export type SceneKey = (typeof SCENE_ORDER)[number];

type Step =
  | {line: string; gap?: number}
  | {beat: string; len: number};

/** Line end in frames relative to its start. */
const lineLen = (id: string) => {
  const t = VO_TIMINGS[id];
  if (!t) throw new Error(`No VO timing for ${id}`);
  const lastWord = t.words.length ? Math.ceil(t.words[t.words.length - 1].endSec * FPS) : 0;
  return Math.max(t.durationFrames, lastWord);
};

const STEPS: Record<SceneKey, Step[]> = {
  // 1. Saturday night: each promise is heard over the person who makes it (as in Ep09's chat); then 25 CONFIRMED
  promise: [{beat: 'open', len: 6}, {line: 'e8_h01_pakka', gap: 0}, {line: 'e8_h02_checked', gap: 9}, {line: 'e8_h03b_confirm', gap: 9}, {beat: 'shadow', len: 34}, {beat: 'stamp', len: 40}],
  // 2. Sunday, 6 AM: 25 confirmed, 5 arrived
  reality: [{beat: 'empty', len: 44}, {line: 'e8_h04_pachees', gap: 0}, {line: 'e8_h05_paanch', gap: 12}, {beat: 'after', len: 16}],
  // 3.-5. Three excuses; after each one the Captain's patience drops (client: "gradually the captain is losing patience"): calm, tight, gone
  // 3. The Weather Scientist
  scientist: [{beat: 'sky', len: 18}, {line: 'e8_h06_baadal', gap: 0}, {beat: 'pause', len: 14}, {line: 'e8_h07_chaand', gap: 0}, {beat: 'after', len: 10}, {line: 'e8_h25_koibaat', gap: 8}, {beat: 'calm', len: 16}],
  // 4. Permission pending: caught in full gear
  pending: [{beat: 'sneak', len: 46}, {line: 'e8_h08_kahan', gap: 0}, {beat: 'hold', len: 16}, {line: 'e8_h09_doodh', gap: 0}, {beat: 'hold2', len: 14}, {line: 'e8_h10_helmet', gap: 0}, {beat: 'caught', len: 34}, {line: 'e8_h21_nahi', gap: 8}, {beat: 'no', len: 26}, {line: 'e8_h26_theek', gap: 12}, {beat: 'boil', len: 22}],
  // 5. The Canceller's voice note, the mechanic, and the dark moment
  note: [{beat: 'pop', len: 18}, {line: 'e8_h11_start', gap: 0}, {line: 'e8_h12_ruk', gap: 14}, {line: 'e8_h13_kaun', gap: 6}, {line: 'e8_h14_hum', gap: 10}, {beat: 'dark', len: 44}, {line: 'e8_h15_list', gap: 0}, {beat: 'stare', len: 24}],
  // 6. The raid
  raid: [{beat: 'ride', len: 48}, {beat: 'arrive', len: 62}, {beat: 'key', len: 34}, {beat: 'start', len: 44}, {line: 'e8_h16_chamatkar', gap: 0}, {beat: 'curtain', len: 34}, {line: 'e8_h17_theek', gap: 0}, {line: 'e8_h18_owner', gap: 12}, {beat: 'after', len: 18}],
  // 6b. The others, quickly: the Scientist under an umbrella he does not need, the RTR rider with his wife's blessing, eight bikes leave
  pickup: [{beat: 'sky', len: 58}, {beat: 'door', len: 26}, {line: 'e8_h24_doodhbhi', gap: 0}, {beat: 'go', len: 16}, {beat: 'roll', len: 56}],
  // 7. Breakfast for eight: the New Year promise, the address, the lights go out once more, he gives in, the wish
  breakfast: [{beat: 'table', len: 36}, {line: 'e8_h19_newyear', gap: 0}, {beat: 'freeze', len: 34}, {line: 'e8_h20_address', gap: 0}, {beat: 'after', len: 14}, {beat: 'dark', len: 34}, {line: 'e8_h22_pakka', gap: 0}, {beat: 'stare', len: 26}, {line: 'e8_h23_paanch', gap: 8}, {beat: 'wish', len: 66}],
  // 8. The series outro (Episode 1's), with the dark line as its two lines
  outro: [{beat: 'end', len: OUTRO.LEN}],
};

type Beat = {from: number; len: number};
const build = () => {
  const scenes = {} as Record<SceneKey, {from: number; dur: number}>;
  const beats = {} as Record<SceneKey, Record<string, Beat>>;
  const place: Record<string, number> = {};
  let from = 0;
  for (const k of SCENE_ORDER) {
    let cur = 0;
    beats[k] = {};
    for (const s of STEPS[k]) {
      if ('beat' in s) {
        beats[k][s.beat] = {from: cur, len: s.len};
        cur += s.len;
      } else {
        cur += s.gap ?? 0;
        place[s.line] = from + cur;
        beats[k][s.line] = {from: cur, len: lineLen(s.line)};
        cur += lineLen(s.line);
      }
    }
    scenes[k] = {from, dur: cur};
    from += cur;
  }
  return {scenes, beats, place, total: from};
};
const BUILT = build();
/** Episode length = sum of all scenes. */
export const EP08_DURATION = BUILT.total;

/** Scene windows in global frames. */
export const SCENES = BUILT.scenes;
/** Named beats and lines per scene, in LOCAL frames: B.fix.settle.from … */
export const B = BUILT.beats;
/** Global VO start frame per line. */
export const VO_PLACEMENT: Record<string, number> = BUILT.place;

export const voStart = (id: string) => {
  const s = VO_PLACEMENT[id];
  if (s === undefined) throw new Error(`Unknown VO line ${id}`);
  return s;
};
export const voEnd = (id: string) => voStart(id) + lineLen(id);
export const voWord = (id: string, index: number) => voStart(id) + Math.round(VO_TIMINGS[id].words[index].startSec * FPS);
export const voWordOf = (id: string, prefix: string, after = 0) => {
  const i = VO_TIMINGS[id].words.findIndex((w, k) => k >= after && w.text.startsWith(prefix.toUpperCase()));
  if (i < 0) throw new Error(`No word "${prefix}" in ${id}`);
  return voWord(id, i);
};
/** Local frame of a line's word inside its scene. */
export const lWordOf = (scene: SceneKey, id: string, prefix: string, after = 0) => voWordOf(id, prefix, after) - SCENES[scene].from;

/** Local frame (inside a scene) -> global frame. */
export const at = (scene: SceneKey, l: number) => SCENES[scene].from + l;
/** Global frame -> a scene's local frame. */
export const local = (scene: SceneKey, g: number) => g - SCENES[scene].from;
export {sec, lineLen};
