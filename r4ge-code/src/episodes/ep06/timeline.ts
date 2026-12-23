import {OUTRO} from '../../components/hud/series';
import {sec} from '../../lib/time';
import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * Ep06 "Cornering 101" master timeline (30 fps). Every scene is a list of STEPS (a VO line `gap` frames after the
 * previous step, or a named silent BEAT). Lengths come from the real takes in vo-timings.json.
 */
export type VoLine = (typeof script.lines)[number];
export const VO_LINES: VoLine[] = script.lines;
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));

const FPS = 30;
/** Last beat: the end card (RIDE WITH SKILL. NOT EGO.). */
export const END_LEN = OUTRO.LEN;

export const SCENE_ORDER = ['open', 'why', 'slow', 'look', 'press', 'roll', 'save', 'practice', 'again'] as const;
export type SceneKey = (typeof SCENE_ORDER)[number];

type Step =
  | {line: string; gap?: number}
  | {group: string[]; gap?: number; stagger: number[]}
  | {beat: string; len: number};

/** Line end in frames relative to its start. */
const lineLen = (id: string) => {
  const t = VO_TIMINGS[id];
  if (!t) throw new Error(`No VO timing for ${id}`);
  const lastWord = t.words.length ? Math.ceil(t.words[t.words.length - 1].endSec * FPS) : 0;
  return Math.max(t.durationFrames, lastWord);
};

const STEPS: Record<SceneKey, Step[]> = {
  // 1. cold open: the mistake is on screen from frame 0, stamp at 3 s, the Captain names the cause
  open: [{line: 'e6_l01_turn', gap: 9}, {beat: 'drift', len: 24}, {beat: 'stamp', len: 18}, {line: 'e6_c01_late', gap: 0}, {beat: 'hold', len: 4}],
  // 2. eyes + hands = path; the four steps
  why: [{line: 'e6_c02_two', gap: 4}, {line: 'e6_c03_four', gap: 5}, {beat: 'hold', len: 6}],
  // 3. SLOW
  slow: [{line: 'e6_c04_slow', gap: 4}, {line: 'e6_c05_grip', gap: 6}, {line: 'e6_c06_upright', gap: 5}, {beat: 'hold', len: 8}],
  // 4. LOOK
  look: [{line: 'e6_c07_look', gap: 4}, {line: 'e6_c08_see', gap: 6}, {beat: 'hold', len: 12}],
  // 5. PRESS
  press: [{line: 'e6_c09_press', gap: 4}, {line: 'e6_l02_back', gap: 6}, {beat: 'quiet', len: 7}, {line: 'e6_c10_counter', gap: 0}, {line: 'e6_c11_arms', gap: 5}, {beat: 'hold', len: 6}],
  // 6. ROLL
  roll: [{line: 'e6_c12_roll', gap: 4}, {line: 'e6_c13_blind', gap: 6}, {beat: 'hold', len: 8}],
  // 7. too fast mid-corner; the whole rider inside the lane
  save: [{line: 'e6_c14_fast', gap: 4}, {line: 'e6_c15_lane', gap: 6}, {beat: 'hold', len: 6}],
  // 8. where to practise
  practice: [{line: 'e6_c16_practise', gap: 4}, {beat: 'hold', len: 6}],
  // 9. the same corner, same camera; then the end lines
  again: [{beat: 'ride', len: 112}, {line: 'e6_l03_smooth', gap: 0}, {beat: 'quiet', len: 7}, {line: 'e6_c17_time', gap: 0}, {beat: 'hold', len: 8}, {beat: 'end', len: END_LEN}],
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
      } else if ('line' in s) {
        cur += s.gap ?? 0;
        place[s.line] = from + cur;
        beats[k][s.line] = {from: cur, len: lineLen(s.line)};
        cur += lineLen(s.line);
      } else {
        cur += s.gap ?? 0;
        let end = cur;
        s.group.forEach((id, i) => {
          place[id] = from + cur + s.stagger[i];
          end = Math.max(end, cur + s.stagger[i] + lineLen(id));
        });
        beats[k].group = {from: cur, len: end - cur};
        cur = end;
      }
    }
    scenes[k] = {from, dur: cur};
    from += cur;
  }
  return {scenes, beats, place, total: from};
};
const BUILT = build();
/** Episode length = sum of all scenes. */
export const EP06_DURATION = BUILT.total;

/** Scene windows in global frames. */
export const SCENES = BUILT.scenes;
/** Named beats and lines per scene, in LOCAL frames: B.hero.replay.from, B.hero.e4_c10_steps.len … */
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
