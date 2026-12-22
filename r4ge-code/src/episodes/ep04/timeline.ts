import {sec} from '../../lib/time';
import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * Episode 04 "Everyone Can Accelerate. Can You Stop?" master timeline (30 fps). Same architecture as
 * Ep02/Ep03: every scene is a list of STEPS (a VO line `gap` frames after the previous step, or a named
 * silent BEAT). Lengths come from the real takes in vo-timings.json; nothing is hard-coded elsewhere.
 */
export type VoLine = (typeof script.lines)[number];
export const VO_LINES: VoLine[] = script.lines;
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));

const FPS = 30;
/** Last beat: the end card (CONTROL BEFORE SPEED → logo → handle → tagline). */
export const END_LEN = 138;

export const SCENE_ORDER = ['reality', 'distance', 'speed', 'load', 'hero', 'abs', 'mistakes', 'practice'] as const;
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
  // 1. THE REALITY CHECK
  reality: [
    {line: 'e4_r01_easy', gap: 8},
    {line: 'e4_c01_visor', gap: 7},
    {beat: 'exercise', len: 112}, // both get the cue: the Captain stops, the R15 rider reacts late and uneven
    {beat: 'freeze', len: 16}, // record scratch
    {line: 'e4_c02_right', gap: 0},
    {beat: 'title', len: 46}, // EMERGENCY BRAKING 101
  ],
  // 2. STOPPING DISTANCE = REACTION + BRAKING
  distance: [
    {line: 'e4_c03_moving', gap: 10},
    {beat: 'total', len: 74}, // bike comes to rest; total bracket + formula
    {line: 'e4_c04_sixty', gap: 8},
    {beat: 'compare', len: 66},
  ],
  // 3. 2x speed, 4x braking distance
  speed: [
    {line: 'e4_c05_double', gap: 10},
    {beat: 'four', len: 24},
    {line: 'e4_c06_twice', gap: 6},
    {beat: 'nod', len: 12},
  ],
  // 4. LOAD TRANSFER
  load: [
    {line: 'e4_c07_load', gap: 10},
    {beat: 'shift', len: 18},
    {line: 'e4_c08_both', gap: 4},
    {beat: 'both', len: 42},
  ],
  // 5. THE HERO DEMONSTRATION
  hero: [
    {line: 'e4_c09_here', gap: 12},
    {beat: 'cue', len: 34}, // red cue board, time freezes
    {line: 'e4_c10_steps', gap: 4},
    {line: 'e4_c11_body', gap: 16},
    {line: 'e4_c12_together', gap: 12},
    {beat: 'replay', len: 150}, // uninterrupted slow-motion replay, everything in sync
  ],
  // 6. ABS
  abs: [
    {line: 'e4_c13_abs', gap: 10},
    {beat: 'modulate', len: 34},
    {line: 'e4_c14_channels', gap: 6},
    {beat: 'which', len: 16},
    {line: 'e4_c15_pump', gap: 6},
    {line: 'e4_c16_grip', gap: 12},
    {beat: 'truth', len: 22},
  ],
  // 7. COMMON MISTAKES
  mistakes: [
    {line: 'e4_c17_wrong', gap: 12},
    {line: 'e4_c18_lean', gap: 16},
    {beat: 'lean', len: 34},
  ],
  // 8. PRACTICE AND REDEMPTION
  practice: [
    {line: 'e4_c19_practice', gap: 10},
    {beat: 'stop', len: 96}, // the R15 rider's supervised stop
    {line: 'e4_r02_control', gap: 4},
    {beat: 'pause', len: 26},
    {line: 'e4_c20_yes', gap: 0},
    {beat: 'smile', len: 16},
    // teaser for the next reel: a question and a one-line hint, no technique
    {line: 'e4_r03_engine', gap: 0},
    {line: 'e4_c21_next', gap: 8},
    {beat: 'tease', len: 26},
    {beat: 'freeze', len: 14},
    {beat: 'end', len: END_LEN},
  ],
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
export const EP04_DURATION = BUILT.total;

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
