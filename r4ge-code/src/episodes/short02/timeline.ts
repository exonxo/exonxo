import {sec} from '../../lib/time';
import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * Short 02 "How to Stop Fast" master timeline (30 fps). Same architecture as
 * Ep02-Ep04: every scene is a list of STEPS (a VO line `gap` frames after the previous step, or a named
 * silent BEAT). Lengths come from the real takes in vo-timings.json; nothing is hard-coded elsewhere.
 */
export type VoLine = (typeof script.lines)[number];
export const VO_LINES: VoLine[] = script.lines;
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));

const FPS = 30;
/** Last beat: the end card (EP06 teaser card). */
export const END_LEN = 16;

export const SCENE_ORDER = ['hook', 'grab', 'steps', 'body', 'follow', 'all', 'practice'] as const;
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
  // 1. HOOK: the car ahead brakes, the hands do nothing yet
  hook: [{line: 's2_c01_ahead', gap: 2}, {beat: 'wait', len: 4}],
  // 2. the instinct, and why it is wrong
  grab: [{line: 's2_r01_grab', gap: 2}, {line: 's2_c02_lock', gap: 3}, {line: 's2_c02b_lift', gap: 4}, {line: 's2_c02c_weight', gap: 4}, {beat: 'hold', len: 6}],
  // 3. hands and feet
  steps: [{line: 's2_c03_throttle', gap: 3}, {line: 's2_c04_both', gap: 5}, {line: 's2_c05_clutch', gap: 5}, {beat: 'hold', len: 5}],
  // 4. body
  body: [{line: 's2_c06_body', gap: 4}, {beat: 'hold', len: 8}],
  // 5. follow, tied to the next lesson
  follow: [{line: 's2_c07_follow', gap: 3}, {beat: 'hold', len: 4}],
  // 6. everything together
  all: [{line: 's2_c08_watch', gap: 3}, {beat: 'stop', len: 28}],
  // 7. how to practise + save line over the R15 rider's own stop (no end card)
  practice: [{line: 's2_c09_practice', gap: 3}, {line: 's2_c10_save', gap: 6}, {beat: 'end', len: END_LEN}],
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
export const SHORT02_DURATION = BUILT.total;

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
