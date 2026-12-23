import {sec} from '../../lib/time';
import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * Ep08 "100% Coming, Bro." master timeline (30 fps). A comedy sketch: every scene is a list of STEPS (a VO line `gap`
 * frames after the previous step, or a named silent BEAT). Lengths come from the real takes in vo-timings.json.
 * The pauses before the Classic rider's lines are beats of their own, so re-recording never eats them.
 * The episode ends on a hard cut that loops into frame 0 (client's choice for this episode; no series outro).
 */
export type VoLine = (typeof script.lines)[number];
export const VO_LINES: VoLine[] = script.lines;
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));

const FPS = 30;
export const SCENE_ORDER = ['chat', 'reality', 'canceller', 'scientist', 'pending', 'enough', 'code', 'again'] as const;
export type SceneKey = (typeof SCENE_ORDER)[number];

type Step =
  | {line: string; gap?: number}
  | {beat: string; len: number};

/** Line end in frames relative to its start. */
const lineLen = (id: string) => {
  const t = VO_TIMINGS[id];
  if (!t) throw new Error(`No VO timing for ${id}`);
  const lastWord = t.words.length ? Math.ceil(t.words[t.words.length - 1].endSec * FPS) : 0;
  return Math.max(t.durationFrames, lastWord);
};

const STEPS: Record<SceneKey, Step[]> = {
  // 1. Saturday night warriors: the chat, already scrolling at frame 0; the poll runs up to 25; hard cut mid-pop
  chat: [{beat: 'flood', len: 150}, {beat: 'poll', len: 70}],
  // 2. Sunday morning reality: empty meetup, Latif is early, two more arrive, 5 of 25, the title
  reality: [{beat: 'empty', len: 50}, {beat: 'arrive', len: 46}, {beat: 'watch', len: 50}, {line: 'e8_c01_early', gap: 0}, {line: 'e8_l01_wrong', gap: 9}, {beat: 'look', len: 36}, {beat: 'two', len: 64}, {beat: 'title', len: 60}],
  // 3. The Serial Canceller: voice note over phone, parked bike and bedroom; the polite reply; pause; the Classic rider
  canceller: [{beat: 'note', len: 40}, {line: 'e8_s01_bike', gap: 0}, {beat: 'bike', len: 38}, {beat: 'sleep', len: 70}, {line: 'e8_c02_noworries', gap: 6}, {beat: 'pause', len: 20}, {line: 'e8_p01_owner', gap: 0}, {beat: 'after', len: 20}],
  // 4. The Weather Scientist: seven screenshots, the forecast under a clear sky, the same polite reply, pause, the Classic rider
  scientist: [{beat: 'shots', len: 84}, {line: 'e8_w01_radar', gap: 0}, {beat: 'reply', len: 54}, {beat: 'pause', len: 16}, {line: 'e8_p02_launch', gap: 0}, {beat: 'after', len: 18}],
  // 5. Permission pending: last night's message, the sneak, the voice from the other room, the door, the boots, the message, the stare
  pending: [{beat: 'flash', len: 52}, {beat: 'sneak', len: 84}, {beat: 'latch', len: 22}, {line: 'e8_f01_where', gap: 0}, {beat: 'hold', len: 24}, {line: 'e8_g01_nowhere', gap: 0}, {beat: 'close', len: 40}, {beat: 'boots', len: 54}, {beat: 'msg', len: 66}, {beat: 'stare', len: 30}, {line: 'e8_p03_confirm', gap: 0}, {beat: 'after', len: 14}],
  // 6. The Captain has had enough: more cancellations, mechanical replies, phone away, five leave, three riding shots
  enough: [{beat: 'montage', len: 165}, {beat: 'watch', len: 40}, {beat: 'pocket', len: 26}, {line: 'e8_c03_leaving', gap: 0}, {beat: 'start', len: 50}, {beat: 'ride', len: 138}],
  // 7. The R4GE Code: breakfast at the dhaba
  code: [{beat: 'dhaba', len: 56}, {line: 'e8_c04_code', gap: 0}, {beat: 'nod', len: 44}],
  // 8. One week later: the same chat, 25 again, the look at the camera, the line, the logo for one second, cut to frame 0
  again: [{beat: 'chat', len: 176}, {beat: 'look', len: 36}, {line: 'e8_p04_again', gap: 0}, {beat: 'logo', len: 36}],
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
export const EP08_DURATION = BUILT.total;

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
