import {OUTRO} from '../../components/hud/series';
import {sec} from '../../lib/time';
import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * Ep08 "100% Coming, Bro." master timeline (30 fps). A comedy sketch: every scene is a list of STEPS (a VO line `gap`
 * frames after the previous step, or a named silent BEAT). Lengths come from the real takes in vo-timings.json.
 * The pauses before the Classic rider's lines are beats of their own, so re-recording never eats them.
 * Third cut: the opening chat is spoken, the ending is new, and the episode ends on the series outro like every other
 * (the loop of the second cut is gone, by the client's decision; the second cut is commit c3f4e5c).
 */
export type VoLine = (typeof script.lines)[number];
export const VO_LINES: VoLine[] = script.lines;
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));

const FPS = 30;
export const SCENE_ORDER = ['chat', 'reality', 'canceller', 'scientist', 'pending', 'enough', 'code', 'again', 'six', 'outro'] as const;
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
  // Third cut (client, December 2026: "voice over slow, with context intro", "a better funny ending"):
  // 1. Saturday night, SPOKEN: each message pops as its sender says it (the ride, then the three promises);
  //    then a short background flood, 25 CONFIRMED, and the Classic rider at the tea stall with the first dry line.
  //    Shortened from 27 s to 15 s at the client's choice (24 December 2026): the Captain's vote line and the Latif
  //    exchange are out, so a rider is on screen before the average viewer leaves.
  chat: [{beat: 'open', len: 6}, {line: 'e8_c05_ride', gap: 0}, {line: 'e8_s02_hundred', gap: 6}, {line: 'e8_w02_checked', gap: 4}, {line: 'e8_g02_stop', gap: 4},
    {beat: 'flood', len: 22}, {beat: 'stamp', len: 30}, {beat: 'stall', len: 8}, {line: 'e8_p05_count', gap: 0}, {beat: 'after', len: 16}],
  // 2. Sunday morning reality: empty meetup, Latif is early, two more arrive, 5 of 25 (the second title stamp is gone: the band carries the title)
  reality: [{beat: 'empty', len: 50}, {beat: 'arrive', len: 46}, {beat: 'watch', len: 50}, {line: 'e8_c01_early', gap: 0}, {line: 'e8_l01_wrong', gap: 9}, {beat: 'look', len: 36}, {beat: 'two', len: 80}],
  // 3. The Serial Canceller: voice note over phone, parked bike and bedroom; the polite reply; pause; the Classic rider
  canceller: [{beat: 'note', len: 40}, {line: 'e8_s01_bike', gap: 0}, {beat: 'bike', len: 38}, {beat: 'sleep', len: 70}, {line: 'e8_c02_noworries', gap: 6}, {beat: 'pause', len: 20}, {line: 'e8_p01_owner', gap: 0}, {beat: 'after', len: 20}],
  // 4. The Weather Scientist: seven screenshots, the forecast under a clear sky, the same polite reply, pause, the Classic rider
  scientist: [{beat: 'shots', len: 84}, {line: 'e8_w01_radar', gap: 0}, {beat: 'reply', len: 54}, {beat: 'pause', len: 16}, {line: 'e8_p02_launch', gap: 0}, {beat: 'after', len: 18}],
  // 5. Permission pending: last night's message, the sneak, the voice from the other room, the door, the boots, the message, the stare
  pending: [{beat: 'flash', len: 52}, {beat: 'sneak', len: 84}, {beat: 'latch', len: 22}, {line: 'e8_f01_where', gap: 0}, {beat: 'hold', len: 24}, {line: 'e8_g01_nowhere', gap: 0}, {beat: 'close', len: 40}, {beat: 'boots', len: 54}, {beat: 'msg', len: 66}, {beat: 'stare', len: 30}, {line: 'e8_p03_confirm', gap: 0}, {beat: 'after', len: 14}],
  // 6. The Captain has had enough: more cancellations, mechanical replies, phone away, five leave, three riding shots
  enough: [{beat: 'montage', len: 165}, {beat: 'watch', len: 40}, {beat: 'pocket', len: 26}, {line: 'e8_c03_leaving', gap: 0}, {beat: 'start', len: 50}, {beat: 'ride', len: 138}],
  // 7. Breakfast: the Captain types a new rule into the group; the Classic rider doubts it
  code: [{beat: 'dhaba', len: 56}, {beat: 'sit', len: 18}, {line: 'e8_c08_rule', gap: 0}, {beat: 'pause', len: 14}, {line: 'e8_p06_advanced', gap: 0}, {beat: 'nod', len: 26}],
  // 8. One week later: the same chat; the three follow the rule to the letter; the poll stops at 5; the Classic rider at the tea stall
  again: [{beat: 'later', len: 38}, {beat: 'chat', len: 16}, {line: 'e8_c09_who', gap: 0}, {line: 'e8_s03_asleep', gap: 12}, {line: 'e8_w03_clear', gap: 10}, {line: 'e8_g03_home', gap: 10}, {beat: 'poll', len: 84},
    {beat: 'stall', len: 22}, {line: 'e8_p07_honest', gap: 0}, {beat: 'after', len: 12}],
  // 9. Sunday again: five confirmed, five arrived; a sixth engine; "Now it starts."; six helmets counted; the closing line
  six: [{beat: 'morning', len: 46}, {beat: 'count', len: 50}, {line: 'e8_c10_five', gap: 0}, {beat: 'engine', len: 30}, {beat: 'roll', len: 78}, {beat: 'greet', len: 14}, {line: 'e8_s04_started', gap: 0}, {beat: 'pause', len: 30},
    {line: 'e8_p08_now', gap: 0}, {beat: 'hold', len: 16}, {line: 'e8_c11_fallin', gap: 0}, {beat: 'flip', len: 72}, {line: 'e8_c12_close', gap: 0}, {beat: 'end', len: 14}],
  // 10. The series outro (Episode 1's), with the closing line as its two lines
  outro: [{beat: 'end', len: OUTRO.LEN}],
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
