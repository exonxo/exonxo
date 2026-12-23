import {sec} from '../../lib/time';
import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * Ep09 "When a Female Rider Joins the Group" master timeline (30 fps). A sketch with no fixed length (client: record
 * first, time the picture to the performances, keep the silences). Every scene is a list of STEPS: a VO line `gap`
 * frames after the previous step, or a named silent BEAT. Reading beats follow the rule from Ep08: half a second plus
 * about a third of a second per word. Cold open (no intro band), a title card after scene 2, the outro's logo page.
 */
export type VoLine = (typeof script.lines)[number];
export const VO_LINES: VoLine[] = script.lines;
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));

const FPS = 30;
export const SCENE_ORDER = ['chat', 'meet', 'arrival', 'connection', 'expert', 'ride', 'shoot', 'concierge', 'breaking', 'twist', 'support'] as const;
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
  // 1a. The chat miracle: an unanswered ride notice, "Her name is Priya", three replies one by one, then the flood
  chat: [{beat: 'idle', len: 24}, {beat: 'priya', len: 64}, {beat: 'r15', len: 34}, {beat: 'latif', len: 34}, {beat: 'creator', len: 38}, {beat: 'flood', len: 52}],
  // 1b. 5:30 AM: three already waiting, the Classic rolls in, watch, Latif, watch again, the line, Latif looks away
  meet: [{beat: 'card', len: 66}, {beat: 'arrive', len: 50}, {beat: 'watch', len: 70}, {line: 'e9_p01_ontime', gap: 0}, {beat: 'away', len: 40}],
  // 2. The arrival: her bike, six details, she parks and greets, the profile, the whisper, the preening, the line, the stare, the title
  arrival: [{beat: 'approach', len: 40}, {beat: 'details', len: 162}, {beat: 'park', len: 50}, {line: 'e9_y01_morning', gap: 0}, {beat: 'snap', len: 26}, {beat: 'phone', len: 70}, {line: 'e9_k01_million', gap: 0},
    {beat: 'preen', len: 64}, {beat: 'cut', len: 12}, {line: 'e9_p02_auditions', gap: 0}, {beat: 'stare', len: 40}, {beat: 'title', len: 112}],
  // 3. The special connection
  connection: [{beat: 'twoshot', len: 30}, {line: 'e9_r01_coincidence', gap: 0}, {beat: 'look', len: 36}, {line: 'e9_y02_common', gap: 0}, {beat: 'silence', len: 44}, {beat: 'cloth', len: 100},
    {line: 'e9_p03_chain', gap: 0}, {beat: 'glance', len: 30}],
  // 4. The self-proclaimed expert
  expert: [{beat: 'gather', len: 44}, {line: 'e9_r02_teach', gap: 0}, {beat: 'turn', len: 20}, {line: 'e9_y03_formation', gap: 0}, {beat: 'pause', len: 28}, {line: 'e9_r03_exactly', gap: 0}, {beat: 'nod', len: 36},
    {beat: 'chaos', len: 46}, {line: 'e9_c01_briefing', gap: 0}, {beat: 'attend', len: 28}],
  // 5. The ride: leaving, five camera set-ups, the nod at the stop
  ride: [{beat: 'leave', len: 54}, {beat: 'r1', len: 64}, {beat: 'r2', len: 58}, {beat: 'r3', len: 72}, {beat: 'r4', len: 64}, {beat: 'r5', len: 58}, {beat: 'stop', len: 54}],
  // 6. The photoshoot
  shoot: [{beat: 'park', len: 36}, {line: 'e9_k02_pose', gap: 0}, {beat: 'fuss', len: 120}, {beat: 'waiting', len: 54}, {line: 'e9_y04_breakfast', gap: 0}, {beat: 'cut', len: 12}, {line: 'e9_p04_prewedding', gap: 0},
    {beat: 'laugh', len: 38}, {beat: 'oblivious', len: 32}],
  // 7. The personal concierge
  concierge: [{beat: 'arrive', len: 36}, {line: 'e9_l01_menu', gap: 0}, {line: 'e9_y05_good', gap: 8}, {beat: 'gone', len: 34}, {beat: 'tray', len: 96}, {beat: 'helpers', len: 54}, {line: 'e9_p05_forty', gap: 6},
    {beat: 'react', len: 60}],
  // 8. The breaking point
  breaking: [{beat: 'struggle', len: 44}, {line: 'e9_p06_hand', gap: 0}, {beat: 'ignored', len: 40}, {beat: 'again', len: 44}, {line: 'e9_y06_tissue', gap: 6}, {beat: 'rush', len: 48}, {beat: 'trio', len: 42},
    {beat: 'turn', len: 90}, {line: 'e9_p07_rant', gap: 0}, {beat: 'freeze', len: 84}],
  // 9. The plot twist: the call, the record scratch, three reactions, the glass, three looks, the slow clap
  twist: [{beat: 'table', len: 60}, {beat: 'ring', len: 40}, {line: 'e9_y07_boyfriend', gap: 0}, {beat: 'scratch', len: 16}, {beat: 'r15', len: 38}, {beat: 'latif', len: 38}, {beat: 'creator', len: 44},
    {beat: 'glass', len: 34}, {beat: 'looks', len: 78}, {beat: 'clap', len: 130}, {beat: 'hold', len: 30}],
  // 10. Customer support unavailable, then black and the outro's logo page
  support: [{beat: 'packup', len: 44}, {line: 'e9_y08_backpack', gap: 0}, {beat: 'silence', len: 26}, {beat: 'r15', len: 50}, {beat: 'latif', len: 46}, {beat: 'creator', len: 46}, {beat: 'scan', len: 64},
    {beat: 'heads', len: 48}, {beat: 'hold', len: 54}, {beat: 'black', len: 8}, {beat: 'logo', len: 90}],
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
export const EP09_DURATION = BUILT.total;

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
