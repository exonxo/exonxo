import {sec} from '../../lib/time';
import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * Episode 05 "Engine Braking & Rev Matching" master timeline (30 fps). Same architecture as
 * Ep02-Ep04: every scene is a list of STEPS (a VO line `gap` frames after the previous step, or a named
 * silent BEAT). Lengths come from the real takes in vo-timings.json; nothing is hard-coded elsewhere.
 */
export type VoLine = (typeof script.lines)[number];
export const VO_LINES: VoLine[] = script.lines;
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));

const FPS = 30;
/** Last beat: the end card (EP06 teaser card). */
export const END_LEN = 120;

export const SCENE_ORDER = ['why', 'how', 'when', 'jerk', 'fix', 'mistakes', 'practice', 'teaser'] as const;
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
  // 1. WHY DOES YOUR BIKE JERK?
  why: [
    {line: 'e5_r01_what', gap: 8},
    {beat: 'demo', len: 82}, // the R15 rider's poorly matched downshift; freeze on the jerk
    {line: 'e5_c01_smooth', gap: 0},
    {beat: 'title', len: 48}, // ENGINE BRAKING & REV MATCHING
  ],
  // 2. HOW ENGINE BRAKING WORKS (cutaway)
  how: [
    {beat: 'drive', len: 72}, // A: engine -> transmission -> rear wheel
    {line: 'e5_c02_close', gap: 0},
    {line: 'e5_c03_resist', gap: 8},
    {beat: 'cut', len: 62}, // clutch in: the connection is interrupted
  ],
  // 3. WHEN TO USE IT
  when: [
    {line: 'e5_c04_when', gap: 8},
    {line: 'e5_c05_light', gap: 8},
    {beat: 'hold', len: 18},
  ],
  // 4. WHY YOUR BIKE JERKS
  jerk: [
    {line: 'e5_c06_rpm', gap: 8},
    {beat: 'read', len: 24},
    {line: 'e5_c07_mismatch', gap: 4},
    {line: 'e5_c08_jerk', gap: 6},
    {beat: 'hold', len: 14},
  ],
  // 5. HOW TO REV MATCH (hero) + synchronized comparison
  fix: [
    {line: 'e5_c09_fix', gap: 8},
    {line: 'e5_c10_steps', gap: 8},
    {beat: 'replay', len: 126}, // uninterrupted slow-motion replay
    {beat: 'versus', len: 112}, // A / B, same clock
    {line: 'e5_c11_noise', gap: 0},
    {beat: 'hold', len: 16},
  ],
  // 6. COMMON MISTAKES
  mistakes: [
    {beat: 'lead', len: 26},
    {line: 'e5_c12_mistakes', gap: 0},
    {line: 'e5_c13_range', gap: 6},
    {beat: 'brakes', len: 84}, // mistake 04 + SMOOTHNESS OVER AGGRESSION.
  ],
  // 7. PRACTICE AND REDEMPTION
  practice: [
    {line: 'e5_c14_practice', gap: 8},
    {beat: 'smooth', len: 88}, // the R15 rider's smooth downshift
    {line: 'e5_r02_arre', gap: 0},
    {line: 'e5_c15_congrats', gap: 8},
    {beat: 'hold', len: 10},
  ],
  // 8. NEXT EPISODE TEASER
  teaser: [
    {line: 'e5_r03_newrider', gap: 6},
    {line: 'e5_c16_hardest', gap: 9},
    {beat: 'pause', len: 18},
    {line: 'e5_c17_next', gap: 0},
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
export const EP05_DURATION = BUILT.total;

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
