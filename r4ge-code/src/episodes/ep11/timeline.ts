import {OUTRO} from '../../components/hud/series';
import {sec} from '../../lib/time';
import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * Ep11 "Clutch In or Clutch Out?" master timeline (30 fps). Every scene is a list of STEPS (a VO line `gap` frames
 * after the previous step, or a named silent BEAT). Lengths come from the real takes in vo-timings.json.
 * The client approved about 2:05, then asked on 26 December 2026 for the comments themselves and an answer to the
 * follow-up comment: the claim scenes and `reply` were added without changing the other scenes (docs/SCRIPT-EP11.md).
 */
export type VoLine = (typeof script.lines)[number];
export const VO_LINES: VoLine[] = script.lines;
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));

const FPS = 30;
export const SCENE_ORDER = ['comments', 'claim1', 'clutch', 'claim2', 'grip', 'claim3', 'research', 'technique', 'handbooks', 'reply', 'summary'] as const;
export type SceneKey = (typeof SCENE_ORDER)[number];

type Step = {line: string; gap?: number} | {beat: string; len: number};

/** Line end in frames relative to its start. */
const lineLen = (id: string) => {
  const t = VO_TIMINGS[id];
  if (!t) throw new Error(`No VO timing for ${id}`);
  const lastWord = t.words.length ? Math.ceil(t.words[t.words.length - 1].endSec * FPS) : 0;
  return Math.max(t.durationFrames, lastWord);
};
const wordAt = (id: string, prefix: string) => {
  const w = VO_TIMINGS[id].words.find((x) => x.text.startsWith(prefix.toUpperCase()));
  if (!w) throw new Error(`No word "${prefix}" in ${id}`);
  return Math.round(w.startSec * FPS);
};

/** The summary card must stand perfectly still at least this long (the brief: long enough to screenshot; Ep10 used 8 s). */
export const CARD_STILL = 246;
/** The card slides in on "Sources…" of the last line and is still 10 frames later; the rest of that line plays over it. */
export const CARD_IN = wordAt('e11_c14_close', 'SOURCES') - 4;
const CARD_SETTLE = 10;
const HOLD_AFTER = Math.max(30, CARD_STILL - (lineLen('e11_c14_close') - CARD_IN - CARD_SETTLE));

const STEPS: Record<SceneKey, Step[]> = {
  // 1. The comments under Ep04, redrawn; the red series band carries the title from frame 1
  comments: [{beat: 'cards', len: 10}, {line: 'e11_c01_question'}, {beat: 'title', len: 14}],
  // The comment behind each claim, in the commenter's own words, just before the claim is tested (client, 26 December 2026)
  claim1: [{beat: 'in', len: 10}, {line: 'e11_s1_accelerate'}, {beat: 'read', len: 44}],
  claim2: [{beat: 'in', len: 10}, {line: 'e11_s2_stall'}, {beat: 'read', len: 24}],
  claim3: [{beat: 'in', len: 10}, {line: 'e11_s3_must'}, {beat: 'read', len: 60}],
  // 2. Myth 01: the clutch makes the bike accelerate. The see-through drivetrain, then three coasting lanes
  clutch: [{beat: 'myth', len: 40}, {line: 'e11_c02_disconnect'}, {line: 'e11_c03_downhill', gap: 10}, {beat: 'verdict', len: 60}],
  // 3. Myth 02: clutch in means less braking. Load transfer, then the rear tyre's one ring of grip
  grip: [{beat: 'myth', len: 36}, {line: 'e11_c04_grip'}, {line: 'e11_c05_share', gap: 8}, {beat: 'verdict', len: 50}],
  // 4. Myths 03 and 04: the paper, the test track, the limits
  research: [{beat: 'myth', len: 40}, {line: 'e11_c06_study'}, {beat: 'track', len: 20}, {line: 'e11_c07_result'}, {beat: 'result', len: 60}, {line: 'e11_c08_limits'}, {beat: 'limits', len: 60}],
  // 5. The technique: slow motion with three insets, the timing chart, the commenter's line, the engine still running
  technique: [{beat: 'setup', len: 24}, {line: 'e11_c09_steps'}, {line: 'e11_c10_never', gap: 8}, {beat: 'chart', len: 24}, {line: 'e11_c11_credit'}, {line: 'e11_c12_stall', gap: 8}, {beat: 'stopped', len: 40}],
  // 6. Two official handbooks, two moments, one thing in common; the silent beat is reading time for the quotations
  handbooks: [{beat: 'in', len: 12}, {line: 'e11_c13_handbooks'}, {beat: 'both', len: 75}],
  // The commenter's follow-up (brakes first; at higher speeds let engine braking assist, then clutch in), answered fairly
  reply: [{beat: 'in', len: 14}, {line: 'e11_r1_added'}, {line: 'e11_r2_evidence', gap: 12}, {line: 'e11_r3_agree', gap: 14}, {beat: 'agree', len: 56}],
  // 7. The last line's first half over a two-row statement; the screenshot card comes in on "Sources…" and stands still; the series outro
  summary: [{beat: 'lead', len: 6}, {line: 'e11_c14_close'}, {beat: 'hold', len: HOLD_AFTER}, {beat: 'outro', len: OUTRO.LEN}],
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
export const EP11_DURATION = BUILT.total;

/** Scene windows in global frames. */
export const SCENES = BUILT.scenes;
/** Named beats and lines per scene, in LOCAL frames: B.research.result.from … */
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
/** Global frame on which the screenshot card starts to come in: no captions, grain or vignette from here on. */
export const CARD_FROM = voStart('e11_c14_close') + CARD_IN;
export {sec, lineLen};
