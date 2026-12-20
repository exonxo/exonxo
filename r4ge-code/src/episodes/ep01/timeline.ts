import {sec} from '../../lib/time';
import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * Episode 01 v2 "How to Actually Ride in a Group" master timeline (30 fps, 60.0 s).
 * One Sarvam "aditya" take per scene (v1 lesson: line-by-line takes sound robotic). Each scene is
 * fitted to its REAL take: ~5 f lead-in + take + a short tail (longer where a diagram must be read).
 * Takes are auditioned in scripts/gen_vo.py --takes (closest to ~160 wpm among accurate takes).
 */
const LEAD = 5; // frames from scene start to the VO
export const SCENES = {
  hook: {from: 0, dur: 192}, //          0.00 –  6.40  VO 5.92 s
  crew: {from: 192, dur: 201}, //        6.40 – 13.10  VO 6.33 s
  pace: {from: 393, dur: 222}, //       13.10 – 20.50  VO 7.05 s
  stagger: {from: 615, dur: 252}, //    20.50 – 28.90  VO 7.89 s (+ diagram hold)
  single: {from: 867, dur: 240}, //     28.90 – 36.90  VO 7.62 s
  signals: {from: 1107, dur: 249}, //   36.90 – 45.20  VO 7.85 s
  regroup: {from: 1356, dur: 210}, //   45.20 – 52.20  VO 6.58 s
  outro: {from: 1566, dur: 234}, //     52.20 – 60.00  VO 6.06 s + logo hold
} as const;
export type SceneKey = keyof typeof SCENES;

export const EP01_DURATION = SCENES.outro.from + SCENES.outro.dur; // 1800 f = 60.0 s

/** VO line -> scene. Global start = scene start + LEAD (hook: 8 f so the first word lands at ~0.3 s). */
const LINE_SCENE: Record<string, SceneKey> = {
  e1_s1_hook: 'hook',
  e1_s2_crew: 'crew',
  e1_s3_pace: 'pace',
  e1_s4_stagger: 'stagger',
  e1_s5_single: 'single',
  e1_s6_signals: 'signals',
  e1_s7_regroup: 'regroup',
  e1_s8_outro: 'outro',
};
export const VO_PLACEMENT: Record<string, number> = Object.fromEntries(
  Object.entries(LINE_SCENE).map(([id, s]) => [id, SCENES[s].from + (s === 'hook' ? 8 : LEAD)]),
);

export type VoLine = (typeof script.lines)[number];
export const VO_LINES: VoLine[] = script.lines;
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));

export const voStart = (id: string) => {
  const s = VO_PLACEMENT[id];
  if (s === undefined) throw new Error(`Unknown VO line ${id}`);
  return s;
};
export const voEnd = (id: string) => voStart(id) + VO_TIMINGS[id].durationFrames;
/** Global frame at which caption word `index` of line `id` starts. */
export const voWord = (id: string, index: number) => voStart(id) + Math.round(VO_TIMINGS[id].words[index].startSec * 30);
/** Same, by the first caption word whose text starts with `prefix` (after word `after`). */
export const voWordOf = (id: string, prefix: string, after = 0) => {
  const i = VO_TIMINGS[id].words.findIndex((w, k) => k >= after && w.text.startsWith(prefix.toUpperCase()));
  if (i < 0) throw new Error(`No word "${prefix}" in ${id}`);
  return voWord(id, i);
};

/** Local frame (inside a scene) -> global frame. */
export const at = (scene: SceneKey, local: number) => SCENES[scene].from + local;
/** Global frame -> a scene's local frame. */
export const local = (scene: SceneKey, global: number) => global - SCENES[scene].from;
export {sec};
