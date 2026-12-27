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
export const SCENE_ORDER = ['tease', 'night', 'chat', 'meet', 'arrival', 'connection', 'ride', 'shoot', 'concierge', 'breaking', 'twist', 'support'] as const;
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
  // Sixth cut (client, 27 December 2026): a dramatic opening before the chat, a hero entry, hearts on the visors.
  // A flash of the morning: she rides out of the light; three visors with hearts; the picture freezes
  tease: [{beat: 'out', len: 34}, {beat: 'hearts', len: 30}, {beat: 'freeze', len: 10}],
  // "Earlier that night": the Captain alone in a storm, the phone, her text (spoken by her), "Oh no."
  night: [{beat: 'card', len: 38}, {beat: 'buzz', len: 30}, {line: 'e9_h01_join', gap: 6}, {beat: 'push', len: 10}, {line: 'e9_h02_ohno', gap: 0}, {beat: 'thunder', len: 12}],
  // 0. The notice in the chat; then each reply is heard over its sender's own midnight; a cheer; cut dead for the Captain
  chat: [{beat: 'idle', len: 4}, {line: 'e9_c00_notice', gap: 0}, {line: 'e9_r00_five', gap: 4}, {line: 'e9_k00_wedding', gap: 5}, {line: 'e9_l00_here', gap: 4}, {beat: 'party', len: 42}, {line: 'e9_c00b_saturday', gap: 0}, {beat: 'beat', len: 4}],
  // 1. 5:30 AM: Latif asleep on his bike
  meet: [{beat: 'card', len: 40}, {beat: 'first', len: 24}, {beat: 'cap', len: 36}, {line: 'e9_c03_before', gap: 0}, {line: 'e9_p01_ontime', gap: 8}, {beat: 'others', len: 40}, {beat: 'wait', len: 32},
    {beat: 'engine', len: 22}, {line: 'e9_r11_her', gap: 0}, {beat: 'milk', len: 36}, {line: 'e9_p13_milkman', gap: 0}, {beat: 'sag', len: 14}],
  // 2. The arrival (kept from the first cut, tightened), the two new lines, the title
  arrival: [{beat: 'approach', len: 30}, {beat: 'hero', len: 96}, {beat: 'details', len: 26}, {beat: 'park', len: 36}, {line: 'e9_y01_morning', gap: 0}, {beat: 'snap', len: 14}, {beat: 'phone', len: 48}, {line: 'e9_k01_million', gap: 0},
    {line: 'e9_r04_million', gap: 6}, {line: 'e9_p08_unread', gap: 8}, {beat: 'preen', len: 24}, {line: 'e9_p02_auditions', gap: 0}, {beat: 'stare', len: 10}, {beat: 'title', len: 48}],
  // 3. Same bike: the coincidence, the tyre pressure, the cloth, the chain
  connection: [{beat: 'twoshot', len: 8}, {line: 'e9_r01_coincidence', gap: 0}, {line: 'e9_y02_common', gap: 10}, {beat: 'cloth', len: 34}, {line: 'e9_r10_inside', gap: 0}, {line: 'e9_y09_pressure', gap: 12}, {line: 'e9_r05_full', gap: 16}, {line: 'e9_y10_low', gap: 10},
    {beat: 'tyre', len: 24}, {line: 'e9_p03_chain', gap: 6}, {beat: 'glance', len: 22}],
  // 5. The ride: "stay behind me", five set-ups, he arrives last
  ride: [{line: 'e9_r07_lines', gap: 6}, {beat: 'leave', len: 24}, {beat: 'r1', len: 56}, {beat: 'stop', len: 40},
    {beat: 'last', len: 34}, {line: 'e9_r06_twice', gap: 0}, {line: 'e9_c02_sweep', gap: 10}, {beat: 'react', len: 16}],
  // 6. The photo: she hands him the reflector and shoots the bike herself
  shoot: [{beat: 'park', len: 12}, {line: 'e9_k03_shot', gap: 0}, {line: 'e9_y11_hold', gap: 8}, {beat: 'hand', len: 30}, {line: 'e9_y12_left', gap: 0}, {beat: 'snap', len: 30}, {line: 'e9_y17_posted', gap: 0},
    {beat: 'buzz', len: 62}, {line: 'e9_k06_likes', gap: 0}, {line: 'e9_p12_why', gap: 8}, {beat: 'still', len: 18}],
  // 7. Breakfast: the menu, three chais, "I don't drink chai", the Classic takes all three
  concierge: [{beat: 'arrive', len: 12}, {line: 'e9_l01_menu', gap: 0}, {beat: 'chais', len: 60}, {line: 'e9_y13_chai', gap: 0}, {beat: 'slide', len: 44}, {beat: 'sip', len: 16}],
  // 8. Breaking point: the luggage, the tissue, the rant, "get him a tissue", the pakoras
  breaking: [{beat: 'struggle', len: 18}, {line: 'e9_p06_hand', gap: 0}, {beat: 'ignored', len: 18}, {line: 'e9_y06_tissue', gap: 0}, {beat: 'rush', len: 44}, {beat: 'turn', len: 36}, {line: 'e9_p07_rant', gap: 0},
    {beat: 'freeze', len: 18}, {line: 'e9_y14_gethim', gap: 0}, {beat: 'serve', len: 50}, {line: 'e9_p10_pakoras', gap: 0}, {beat: 'grin', len: 16}],
  // 9. The call: the one long silence of the episode
  twist: [{beat: 'table', len: 14}, {beat: 'ring', len: 40}, {line: 'e9_y07_boyfriend', gap: 0}, {beat: 'scratch', len: 12}, {beat: 'freeze', len: 54}, {line: 'e9_r08_ride', gap: 0}, {line: 'e9_y15_sunday', gap: 12}, {beat: 'sink', len: 28}],
  // 10. The mirror: each man takes back what he gave; three excuses; the lead and the Classic laugh; black; the logo page
  support: [{beat: 'chain', len: 54}, {beat: 'bill', len: 40}, {line: 'e9_l02_share', gap: 0}, {beat: 'ask', len: 12}, {line: 'e9_y16_next', gap: 0},
    {line: 'e9_r09_rain', gap: 10}, {line: 'e9_k05_service', gap: 6}, {line: 'e9_l03_late', gap: 6}, {beat: 'look', len: 16}, {beat: 'laugh', len: 60}, {line: 'e9_p11_back', gap: 0}, {beat: 'pays', len: 44}, {beat: 'rideout', len: 40},
    {beat: 'black', len: 8}, {beat: 'logo', len: 72}],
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
