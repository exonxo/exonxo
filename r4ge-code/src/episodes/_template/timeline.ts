import {sec} from '../../lib/time';
import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * EPISODE TEMPLATE timeline (30 fps). Copy this folder to src/episodes/epXX/ and:
 *   1. fit SCENES to the REAL VO durations (vo-timings.json, written by scripts/align_vo.py),
 *   2. place every VO line in VO_PLACEMENT_SEC (gaps = comedic timing),
 *   3. express every visual beat and sound cue relative to these helpers. Never hard-code a global frame.
 * Series rule (council, Ep01 review): ONE safe behaviour per episode, title on screen in the first second.
 */
export const SCENES = {
  hook: {from: 0, dur: sec(4)}, //        title on screen by 1 s
  lesson: {from: sec(4), dur: sec(4)}, //  the one behaviour: bad → AURA −1000 → good → +1000
  outro: {from: sec(8), dur: sec(6)}, //   CTA, then logo + @r4ge.crew (keep it minimal)
} as const;
export type SceneKey = keyof typeof SCENES;
export const EPISODE_DURATION = SCENES.outro.from + SCENES.outro.dur;

export const VO_PLACEMENT_SEC: Record<string, number> = {
  '01_hook': 0.2,
  '02_lesson': 4.2,
};

export type VoLine = (typeof script.lines)[number];
export const VO_LINES: VoLine[] = script.lines;
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));
export const voStart = (id: string) => sec(VO_PLACEMENT_SEC[id]);
export const voEnd = (id: string) => voStart(id) + VO_TIMINGS[id].durationFrames;
export const voWord = (id: string, i: number) => voStart(id) + Math.round(VO_TIMINGS[id].words[i].startSec * 30);
export const at = (scene: SceneKey, l: number) => SCENES[scene].from + l;
export const local = (scene: SceneKey, g: number) => g - SCENES[scene].from;
