import {sec} from '../../lib/time';
import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * Episode 01 v2 "How to Actually Ride in a Group" master timeline (30 fps, exactly 60.0 s).
 * One Sarvam "aditya" take per scene (v1 lesson: line-by-line takes sound robotic). Each scene is
 * fitted to its REAL take: LEAD frames + take + TAIL frames; the outro gets whatever is left of 60 s
 * (its end card holds after the last word). Takes are auditioned in scripts/gen_vo.py --takes and
 * long pauses are shortened with scripts/tighten_vo.py. Re-timing is automatic when a take changes.
 */
export type VoLine = (typeof script.lines)[number];
export const VO_LINES: VoLine[] = script.lines;
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));

const FPS = 30;
export const EP01_DURATION = 60 * FPS; // 1800 f
const LEAD = 4; // frames from scene start to the VO
const ORDER = ['hook', 'crew', 'pace', 'stagger', 'single', 'signals', 'regroup', 'outro'] as const;
export type SceneKey = (typeof ORDER)[number];
/** VO line -> scene */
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
const SCENE_LINE = Object.fromEntries(Object.entries(LINE_SCENE).map(([id, s]) => [s, id])) as Record<SceneKey, string>;
/** frames after the take before the cut (the next scene's LEAD adds to the gap) */
const TAIL: Record<Exclude<SceneKey, 'outro'>, number> = {hook: 1, crew: 1, pace: 1, stagger: 2, single: 1, signals: 1, regroup: 1};
const MIN_END_HOLD = 10; // end card holds at least this long after the last word

export const SCENES = (() => {
  const out = {} as Record<SceneKey, {from: number; dur: number}>;
  let from = 0;
  for (const k of ORDER) {
    const vo = VO_TIMINGS[SCENE_LINE[k]].durationFrames;
    const dur = k === 'outro' ? EP01_DURATION - from : LEAD + vo + TAIL[k];
    if (k === 'outro' && dur < LEAD + vo + MIN_END_HOLD) throw new Error(`Ep01 over 60 s: outro has ${dur} f for ${LEAD + vo + MIN_END_HOLD} f`);
    out[k] = {from, dur};
    from += dur;
  }
  return out;
})();

/** Global VO start frame per line = scene start + LEAD. */
export const VO_PLACEMENT: Record<string, number> = Object.fromEntries(
  Object.entries(LINE_SCENE).map(([id, s]) => [id, SCENES[s].from + LEAD]),
);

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
