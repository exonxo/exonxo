import {OUTRO} from '../../components/hud/series';
import {sec} from '../../lib/time';
import mouth from './mouth.json';
import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * Ep12 "Can Traffic Police Fine You for Using an Intercom?" master timeline (30 fps). Every scene is a list of STEPS
 * (a VO line `gap` frames after the previous step, or a named silent BEAT). Lengths come from the real takes in
 * vo-timings.json. Second cut: dialogue approved by the client on 26 December 2026 (docs/SCRIPT-EP12.md).
 */
export type VoLine = (typeof script.lines)[number];
export const VO_LINES: VoLine[] = script.lines;
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));

const FPS = 30;
export const SCENE_ORDER = ['argue', 'question', 'earlier', 'three', 'central', 'states', 'challan', 'back', 'verdict', 'roast', 'summary'] as const;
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

const STEPS: Record<SceneKey, Step[]> = {
  // 1. Cold open at the checkpoint, no title; the freeze to grey, only the intercom keeps its colour
  argue: [{beat: 'in', len: 4}, {line: 'e12_a1_switch'}, {line: 'e12_a2_why', gap: 4}, {line: 'e12_a3_phone', gap: 3}, {line: 'e12_a4_show', gap: 3}, {line: 'e12_a5_law', gap: 3}, {line: 'e12_a6_allday', gap: 15}, {beat: 'freeze', len: 42}],
  // 2. The question; the red series band carries the title for the whole scene; brand names only on "You spent fifteen thousand rupees"
  question: [{beat: 'rewind', len: 14}, {line: 'e12_b1_fifteen'}, {line: 'e12_b2_sell', gap: 12}, {beat: 'title', len: 34}],
  // 3. The ride towards the checkpoint; the officer signals, two stop, R15 Guy sees it late and stops safely
  earlier: [{beat: 'ride', len: 20}, {line: 'e12_c1_ahead'}, {line: 'e12_c2_hear', gap: 20}, {beat: 'stop', len: 54}, {line: 'e12_c3_signal'}, {line: 'e12_c4_music', gap: 9}, {line: 'e12_c5_riding', gap: 8}, {line: 'e12_c6_bluetooth', gap: 8}, {line: 'e12_c7_who', gap: 6}, {beat: 'stare', len: 28}],
  // 4. Buy, mount, use
  three: [{beat: 'in', len: 6}, {line: 'e12_d1_three'}, {line: 'e12_d2_first', gap: 9}, {beat: 'hold', len: 15}],
  // 5. The central law: the Act, then regulation 37
  central: [{beat: 'in', len: 6}, {line: 'e12_e1_buying'}, {line: 'e12_e2_handheld', gap: 9}, {line: 'e12_e3_other', gap: 12}, {beat: 'hold', len: 26}],
  // 6. The map: the earphone layer, West Bengal's rule 218(2), earphone and helmet speaker
  states: [{beat: 'in', len: 12}, {line: 'e12_f2_rule218'}, {line: 'e12_f3_speakers', gap: 12}, {beat: 'hold', len: 24}],
  // 7. The challan; the recorded warning of 2026 stands on it as text
  challan: [{beat: 'in', len: 8}, {line: 'e12_h1_challan'}, {beat: 'hold', len: 66}],
  // 8. The freeze breaks; the Captain asks politely, everybody calms down, the officer explains; R15 Guy asks for the verdict
  back: [{beat: 'unfreeze', len: 14}, {line: 'e12_i1_calm'}, {beat: 'calm', len: 26}, {line: 'e12_i3_loud'}, {line: 'e12_i4_itself', gap: 14}, {line: 'e12_i5_court', gap: 9}, {line: 'e12_i6_stop', gap: 9}, {line: 'e12_i7_sorry', gap: 9}, {line: 'e12_v1_verdict', gap: 14}, {beat: 'hold', len: 8}],
  // 9. The verdict: the three questions of scene 4 answered; why not earphones; music low; set it up first
  verdict: [{beat: 'in', len: 8}, {line: 'e12_v2_answer'}, {line: 'e12_v3_earphones', gap: 24}, {line: 'e12_v4_low', gap: 26}, {line: 'e12_v5_setup', gap: 28}, {beat: 'hold', len: 28}],
  // 10. Two jokes: the Captain's length, R15 Guy's helmet; nobody touches the intercom
  roast: [{beat: 'in', len: 6}, {line: 'e12_v6_talk'}, {beat: 'glance', len: 22}, {beat: 'step', len: 10}, {line: 'e12_j1_confiscate'}, {line: 'e12_j2_works', gap: 27}, {beat: 'silence', len: 48}, {line: 'e12_j3_bhai'}, {beat: 'cut', len: 10}],
  // 11. Two still cards under the last line (each about 4.3 s), then the series outro. No silence over about a second (client, Ep11)
  summary: [{beat: 'lead', len: 28}, {line: 'e12_k1_check'}, {beat: 'hold', len: 45}, {beat: 'outro', len: OUTRO.LEN}],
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
export const EP12_DURATION = BUILT.total;

/** Scene windows in global frames. */
export const SCENES = BUILT.scenes;
/** Named beats and lines per scene, in LOCAL frames: B.uses.tiles.from … */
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
/** Global frame on which the first still summary card stands: no captions, grain or vignette from here on. */
export const CARD_FROM = SCENES.summary.from;
/** Summary, local frames: the second card replaces the first here (a hard cut); the outro starts at B.summary.outro.from. */
export const CARD2 = Math.round(B.summary.outro.from / 2);
/** How far the officer's mouth is open, 0..1, from the loudness of his recorded lines (mouth.json), by GLOBAL frame. */
export const officerMouth = (g: number) => {
  for (const [id, v] of Object.entries(mouth as Record<string, number[]>)) {
    const k = g - VO_PLACEMENT[id];
    if (k >= 0 && k < v.length) return v[k];
  }
  return 0;
};
/** True while this line is being spoken (GLOBAL frame). */
export const speaking = (id: string, g: number) => g >= voStart(id) && g < voEnd(id);
export {sec, lineLen};
