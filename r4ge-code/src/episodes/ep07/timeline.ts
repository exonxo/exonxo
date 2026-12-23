import {OUTRO} from '../../components/hud/series';
import {sec} from '../../lib/time';
import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * Ep07 "The Worst Place for a New Rider" master timeline (30 fps). Every scene is a list of STEPS (a VO line `gap`
 * frames after the previous step, or a named silent BEAT). Lengths come from the real takes in vo-timings.json.
 */
export type VoLine = (typeof script.lines)[number];
export const VO_LINES: VoLine[] = script.lines;
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));

const FPS = 30;
/** Length of the shared series outro. */
export const END_LEN = OUTRO.LEN;

export const SCENE_ORDER = ['volunteer', 'dropped', 'excuses', 'accordion', 'apology', 'fix', 'rules', 'redemption', 'mirror', 'outro'] as const;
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
  // 1. The volunteer: the R15 rider presents Newbie (name card, his new gear), the sweep checks him over, the promise; every helmet turns
  volunteer: [{beat: 'hello', len: 16}, {line: 'e7_c01_who', gap: 0}, {line: 'e7_r05_intro', gap: 6}, {beat: 'card', len: 44}, {beat: 'gear', len: 100}, {line: 'e7_h03_sleep', gap: 5}, {line: 'e7_p06_notgood', gap: 9}, {beat: 'check', len: 84}, {line: 'e7_r01_leave', gap: 4}, {line: 'e7_h04_promise', gap: 5}, {beat: 'turn', len: 34}, {beat: 'stare', len: 26}, {line: 'e7_p01_sake', gap: 0}, {beat: 'watch', len: 20}],
  // 2. Five kilometres later: the order, the R15 leaves, Newbie sees him vanish, the intercom, freeze + title
  dropped: [{beat: 'lineup', len: 56}, {beat: 'pull', len: 56}, {beat: 'pov', len: 205}, {line: 'e7_h01_slow', gap: 0}, {line: 'e7_p02_no', gap: 7}, {beat: 'freeze', len: 50}],
  // 3. The agreed breakfast stop: everyone waits, "Where is your buddy?", time passes, the last two roll in, then the excuse
  excuses: [{beat: 'wait', len: 40}, {line: 'e7_c10_buddy', gap: 0}, {beat: 'silence', len: 46}, {beat: 'time', len: 84}, {beat: 'roll', len: 84}, {line: 'e7_r02_fast', gap: 0}, {beat: 'slowturn', len: 32}, {line: 'e7_p03_attention', gap: 0}, {beat: 'camera', len: 26}],
  // 4. The accordion effect: the SAME ride rewound and seen from above
  accordion: [{beat: 'rewind', len: 28}, {line: 'e7_c02_accordion', gap: 2}, {beat: 'dontchase', len: 66}],
  // 5. The apology
  apology: [{beat: 'sit', len: 8}, {line: 'e7_h02_sorry', gap: 0}, {line: 'e7_p04_nothing', gap: 7}, {beat: 'quiet', len: 30}, {line: 'e7_p05_remember', gap: 0}, {beat: 'after', len: 16}],
  // 6a. Fix the formation, PT-teacher style
  fix: [{beat: 'whole', len: 8}, {line: 'e7_c03_order', gap: 0}, {beat: 'settle', len: 12}, {line: 'e7_r03_why', gap: 0}, {line: 'e7_c04_super', gap: 7}, {beat: 'stare', len: 18}],
  // 6b. The four rules, shown on the corrected ride
  rules: [{beat: 'go', len: 10}, {line: 'e7_c05_front', gap: 0}, {line: 'e7_c06_sweep', gap: 10}, {line: 'e7_c07_single', gap: 10}, {beat: 'two', len: 22}, {line: 'e7_c08_regroup', gap: 0}, {beat: 'stop', len: 14}],
  // 7. The redemption, sunset
  redemption: [{beat: 'sunset', len: 34}, {line: 'e7_h05_nobody', gap: 0}, {beat: 'glow', len: 16}, {line: 'e7_c09_failed', gap: 6}, {beat: 'pause', len: 28}, {line: 'e7_r04_faster', gap: 0}, {beat: 'breath', len: 7}, {group: ['e7_x01_shut', 'e7_x02_shut', 'e7_x03_shut'], stagger: [0, 1, 3]}],
  // 7b. The closing message: his buddy in the mirror, then not in the mirror; tell the lead; the crew stops off the road
  mirror: [{beat: 'look', len: 14}, {line: 'e7_c11_mirrors', gap: 0}, {beat: 'gone', len: 24}, {line: 'e7_c12_tell', gap: 0}, {beat: 'call', len: 20}, {line: 'e7_c13_pull', gap: 0}, {beat: 'safe', len: 62}],
  // 8. Series outro (shared)
  outro: [{beat: 'end', len: END_LEN}],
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
export const EP07_DURATION = BUILT.total;

/** Scene windows in global frames. */
export const SCENES = BUILT.scenes;
/** Named beats and lines per scene, in LOCAL frames: B.fix.settle.from … */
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
