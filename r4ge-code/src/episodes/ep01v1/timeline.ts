import {sec} from '../../lib/time';
import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * Episode 01 master timeline (30 fps). Scene boundaries are fitted to the
 * REAL voiceover durations (Sarvam "aditya"), with deliberate deadpan gaps.
 * Everything else (VO, captions, SFX, music) is expressed relative to these.
 */
export const SCENES = {
  hook: {from: 0, dur: sec(6.3)}, //               0.0 –  6.3 s
  reality: {from: sec(6.3), dur: sec(7.6)}, //      6.3 – 13.9 s
  space: {from: sec(13.9), dur: sec(12.7)}, //     13.9 – 26.6 s
  furious: {from: sec(26.6), dur: sec(9)}, //      26.6 – 35.6 s
  aura: {from: sec(35.6), dur: sec(9.8)}, //       35.6 – 45.4 s
  signature: {from: sec(45.4), dur: sec(6.6)}, //  45.4 – 52.0 s
  outro: {from: sec(52), dur: sec(6)}, //          52.0 – 58.0 s
} as const;
export type SceneKey = keyof typeof SCENES;

export const EP01_DURATION = SCENES.outro.from + SCENES.outro.dur; // 1740 f = 58 s

/** Global VO start times (seconds). Gaps are comedic timing — edit here to retime. */
export const VO_PLACEMENT_SEC: Record<string, number> = {
  '01_hook': 0.2,
  '02_valentino': 8.8,
  '03_parathas': 10.65,
  '04_thisguy': 14.1,
  '05_onebad': 15.6,
  '06_backoff': 22.0, // after ~1.6 s of Captain's silent stare
  '07_lost': 26.9,
  '08_furious': 28.4,
  '09_plan': 32.3,
  '10_aura': 36.0,
  '11_predictably': 39.2,
  '12_throttle': 45.8,
  '13_ride': 48.4, // deliberate 0.7 s pause after "throttle."
  '14_send': 52.3,
  '15_who': 54.0,
};

export type VoLine = (typeof script.lines)[number];
export const VO_LINES: VoLine[] = script.lines;
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));

export const voStart = (id: string) => {
  const s = VO_PLACEMENT_SEC[id];
  if (s === undefined) throw new Error(`Unknown VO line ${id}`);
  return sec(s);
};
export const voEnd = (id: string) => voStart(id) + VO_TIMINGS[id].durationFrames;
/** Global frame at which caption word `index` of line `id` starts. */
export const voWord = (id: string, index: number) => voStart(id) + Math.round(VO_TIMINGS[id].words[index].startSec * 30);

/** Local frame (inside a scene) -> global frame. */
export const at = (scene: SceneKey, local: number) => SCENES[scene].from + local;
/** Global frame -> a scene's local frame. */
export const local = (scene: SceneKey, global: number) => global - SCENES[scene].from;
