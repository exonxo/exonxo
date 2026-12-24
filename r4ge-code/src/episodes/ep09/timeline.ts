import {sec} from '../../lib/time';
import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * Ep09 "When a Female Rider Joins the Group" master timeline (30 fps). A sketch with no fixed length (client: record
 * first, time the picture to the performances, keep the silences). Every scene is a list of STEPS: a VO line `gap`
 * frames after the previous step, or a named silent BEAT. Reading beats follow the rule from Ep08: half a second plus
 * about a third of a second per word. Cold open (no intro band), a title card after scene 2, the outro's logo page.
 */
export type VoLine = (typeof script.lines)[number];
export const VO_LINES: VoLine[] = script.lines;
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));

const FPS = 30;
export const SCENE_ORDER = ['chat', 'meet', 'arrival', 'connection', 'expert', 'ride', 'shoot', 'concierge', 'breaking', 'twist', 'support'] as const;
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
  // Second draft (client, 23 December 2026): every scene ends on a turn; no pause longer than about half a second
  // except the freeze after the call. Messages in the chat are SPOKEN by their senders.
  // 0. Saturday night chat: the notice, three keen replies, "It's Saturday night."
  chat: [{beat: 'idle', len: 8}, {line: 'e9_c00_notice', gap: 0}, {line: 'e9_r00_five', gap: 4}, {line: 'e9_k00_side', gap: 4}, {line: 'e9_l00_here', gap: 4}, {line: 'e9_c00b_saturday', gap: 10}, {beat: 'beat', len: 14}],
  // 1. 5:30 AM: Latif asleep on his bike
  meet: [{beat: 'card', len: 40}, {beat: 'first', len: 40}, {beat: 'cap', len: 44}, {line: 'e9_c03_before', gap: 0}, {line: 'e9_p01_ontime', gap: 8}, {beat: 'others', len: 50}, {beat: 'wait', len: 76},
    {beat: 'engine', len: 22}, {line: 'e9_r11_her', gap: 0}, {beat: 'milk', len: 44}, {line: 'e9_p13_milkman', gap: 0}, {beat: 'sag', len: 26}],
  // 2. The arrival (kept from the first cut, tightened), the two new lines, the title
  arrival: [{beat: 'approach', len: 30}, {beat: 'details', len: 130}, {beat: 'park', len: 36}, {line: 'e9_y01_morning', gap: 0}, {beat: 'snap', len: 14}, {beat: 'phone', len: 60}, {line: 'e9_k01_million', gap: 0},
    {line: 'e9_r04_million', gap: 6}, {line: 'e9_p08_unread', gap: 8}, {beat: 'preen', len: 40}, {line: 'e9_p02_auditions', gap: 0}, {beat: 'stare', len: 20}, {beat: 'title', len: 100}],
  // 3. Same bike: the coincidence, the tyre pressure, the cloth, the chain
  connection: [{beat: 'twoshot', len: 16}, {line: 'e9_r01_coincidence', gap: 0}, {line: 'e9_y02_common', gap: 10}, {beat: 'cloth', len: 34}, {line: 'e9_r10_inside', gap: 0}, {line: 'e9_y09_pressure', gap: 12}, {line: 'e9_r05_full', gap: 16}, {line: 'e9_y10_low', gap: 10},
    {beat: 'tyre', len: 30}, {line: 'e9_p03_chain', gap: 6}, {beat: 'glance', len: 30}],
  // 4. The expert
  expert: [{beat: 'gather', len: 20}, {line: 'e9_r02_teach', gap: 0}, {line: 'e9_y03_formation', gap: 10}, {line: 'e9_r03_exactly', gap: 14}, {beat: 'chaos', len: 30}, {line: 'e9_c01_briefing', gap: 0}, {beat: 'attend', len: 16}],
  // 5. The ride: "stay behind me", five set-ups, he arrives last
  ride: [{line: 'e9_r07_lines', gap: 6}, {beat: 'leave', len: 30}, {beat: 'r1', len: 56}, {beat: 'r2', len: 50}, {beat: 'r3', len: 60}, {beat: 'r4', len: 54}, {beat: 'r5', len: 50}, {beat: 'stop', len: 50},
    {beat: 'last', len: 40}, {line: 'e9_r06_twice', gap: 0}, {line: 'e9_c02_sweep', gap: 10}, {beat: 'react', len: 24}],
  // 6. The photo: she hands him the reflector and shoots the bike herself
  shoot: [{beat: 'park', len: 20}, {line: 'e9_k03_shot', gap: 0}, {line: 'e9_y11_hold', gap: 8}, {beat: 'hand', len: 30}, {line: 'e9_y12_left', gap: 0}, {beat: 'snap', len: 30}, {line: 'e9_y17_posted', gap: 0},
    {beat: 'buzz', len: 64}, {line: 'e9_k06_likes', gap: 0}, {line: 'e9_p12_why', gap: 8}, {beat: 'still', len: 30}],
  // 7. Breakfast: the menu, three chais, "I don't drink chai", the Classic takes all three
  concierge: [{beat: 'arrive', len: 24}, {line: 'e9_l01_menu', gap: 0}, {beat: 'chais', len: 60}, {line: 'e9_y13_chai', gap: 0}, {beat: 'slide', len: 44}, {line: 'e9_p05_forty', gap: 0}, {beat: 'sip', len: 30}],
  // 8. Breaking point: the luggage, the tissue, the rant, "get him a tissue", the pakoras
  breaking: [{beat: 'struggle', len: 30}, {line: 'e9_p06_hand', gap: 0}, {beat: 'ignored', len: 30}, {line: 'e9_y06_tissue', gap: 0}, {beat: 'rush', len: 44}, {beat: 'turn', len: 50}, {line: 'e9_p07_rant', gap: 0},
    {beat: 'freeze', len: 30}, {line: 'e9_y14_gethim', gap: 0}, {beat: 'serve', len: 50}, {line: 'e9_p10_pakoras', gap: 0}, {beat: 'grin', len: 30}],
  // 9. The call: the one long silence of the episode
  twist: [{beat: 'table', len: 30}, {beat: 'ring', len: 60}, {line: 'e9_y07_boyfriend', gap: 0}, {beat: 'scratch', len: 12}, {beat: 'freeze', len: 70}, {line: 'e9_r08_ride', gap: 0}, {line: 'e9_y15_sunday', gap: 12}, {beat: 'sink', len: 36}],
  // 10. The mirror: each man takes back what he gave; three excuses; the lead and the Classic laugh; black; the logo page
  support: [{beat: 'chain', len: 70}, {beat: 'bill', len: 40}, {line: 'e9_l02_share', gap: 0}, {beat: 'pack', len: 24}, {line: 'e9_k04_storage', gap: 0}, {beat: 'ask', len: 20}, {line: 'e9_y16_next', gap: 0},
    {line: 'e9_r09_rain', gap: 10}, {line: 'e9_k05_service', gap: 6}, {line: 'e9_l03_late', gap: 6}, {beat: 'look', len: 24}, {beat: 'laugh', len: 60}, {line: 'e9_p11_back', gap: 0}, {beat: 'pays', len: 60}, {beat: 'rideout', len: 50},
    {beat: 'black', len: 8}, {beat: 'logo', len: 90}],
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
export const EP09_DURATION = BUILT.total;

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
