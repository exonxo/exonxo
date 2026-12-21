import {sec} from '../../lib/time';
import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * Episode 02 "Every Riding Group Has These 5 Guys" master timeline (30 fps, exactly 90.0 s).
 *
 * Unlike Ep01 (one take per scene), Ep02 is a conversation: every scene is a list of STEPS, each a
 * VO line (placed `gap` frames after the previous step ends) or a named silent BEAT (a gag, a card,
 * a reaction). Scene length = sum of its steps, computed from the REAL take durations in
 * vo-timings.json, so a new take re-flows everything after it. A line "ends" after its last caption
 * word, which includes the [BEEP] appended after the Bengali takes.
 * The last scene's `end` beat (end card) gets whatever is left of 90 s; it must hold >= END_MIN.
 */
export type VoLine = (typeof script.lines)[number];
export const VO_LINES: VoLine[] = script.lines;
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));

const FPS = 30;
export const EP02_DURATION = 90 * FPS; // 2700 f
const END_MIN = 66;

export const SCENE_ORDER = ['plan', 'latif', 'chaprii', 'creator', 'fix', 'nomad', 'dhaba'] as const;
export type SceneKey = (typeof SCENE_ORDER)[number];

type Step =
  | {line: string; gap?: number}
  | {group: string[]; gap?: number; stagger: number[]}
  | {beat: string; len: number};

/** Line end in frames relative to its start (take length, or later if a [BEEP] runs past the take). */
const lineLen = (id: string) => {
  const t = VO_TIMINGS[id];
  if (!t) throw new Error(`No VO timing for ${id}`);
  const lastWord = t.words.length ? Math.ceil(t.words[t.words.length - 1].endSec * FPS) : 0;
  return Math.max(t.durationFrames, lastWord);
};

const STEPS: Record<SceneKey, Step[]> = {
  // 1. The perfect plan: dawn meeting point, Captain + itinerary, then the title slam (music cut).
  plan: [
    {beat: 'open', len: 6},
    {line: 'e2_c01_plan', gap: 0},
    {beat: 'title', len: 38},
  ],
  // 2. The Late Latif
  latif: [
    {beat: 'watch', len: 12}, // crew waiting, Captain checks the watch: 6:05
    {beat: 'banner', len: 4}, // phone banner drops in
    {line: 'e2_l01_almost', gap: 0},
    {beat: 'asleep', len: 26}, // cut: Latif asleep in full gear
    {beat: 'skip', len: 26}, // clock 6:20 → 6:35 → 6:45
    {beat: 'arrive', len: 16}, // CB350RS rolls in → freeze card
    {line: 'e2_c02_legend', gap: 4},
    {line: 'e2_l02_chalo', gap: 5},
    {beat: 'turn', len: 10}, // everyone turns to Latif
    {line: 'e2_c03_unbelievable', gap: 0}, // Captain to camera
    {beat: 'stamp', len: 12}, // itinerary: DEPARTURE → DELAYED
  ],
  // 3. The Chaprii
  chaprii: [
    {beat: 'rev', len: 20}, // expressway, R15 revving, drifting out of formation → card
    {line: 'e2_c04_motogp', gap: 4},
    {beat: 'stop', len: 6}, // cut to the safe stop
    {line: 'e2_p01_racetrack', gap: 0},
    {line: 'e2_r01_control', gap: 2},
    {line: 'e2_p02_matha', gap: 4},
    {beat: 'nod', len: 8}, // scolded-schoolboy nod
    {line: 'e2_c05_terminated', gap: 0}, // to camera
    {beat: 'tail', len: 6},
  ],
  // 4. The Content Creator
  creator: [
    {beat: 'arrive', len: 10}, // loaded Himalayan → card
    {line: 'e2_c06_ladakh', gap: 0},
    {line: 'e2_k01_lastshot', gap: 4},
    {beat: 'montage', len: 14}, // pose / re-angle / pose / lighting / pose (continues under c07)
    {line: 'e2_c07_seven', gap: 0},
    {line: 'e2_k02_tonight', gap: 4},
    {beat: 'later', len: 22}, // THREE MONTHS LATER…
    {beat: 'chat', len: 34}, // group chat "Bro, photos?" — seen, no reply, crickets
  ],
  // 5. The Man With a Plan
  fix: [
    {beat: 'kit', len: 6}, // kit opens → card
    {line: 'e2_c08_patience', gap: 0},
    {beat: 'fix', len: 8}, // spanner turn, callback flash to the scolding
    {line: 'e2_c09_disaster', gap: 0},
    {beat: 'look', len: 16}, // Plan's silent look at the Captain
  ],
  // 6. The Nicotine Nomad
  nomad: [
    {beat: 'open', len: 4},
    {line: 'e2_c10_water', gap: 0},
    {beat: 'water', len: 10}, // everyone grabs water
    {beat: 'click', len: 36}, // lighter click → music cut → silence → heads turn slowly
    {beat: 'card', len: 30},
    {line: 'e2_p03_abar', gap: 0},
    {line: 'e2_n01_lastone', gap: 5},
    {beat: 'lapse', len: 14}, // time-lapse: everyone ready, Nomad still not
    {line: 'e2_c11_nicotine', gap: 0},
    {beat: 'stamp', len: 10}, // 5-MIN BREAK → EXTENDED
  ],
  // 7. Same time next Sunday?
  dhaba: [
    {beat: 'settle', len: 8},
    {line: 'e2_c12_recap', gap: 0},
    {beat: 'putaway', len: 6},
    {line: 'e2_c13_nextsunday', gap: 0},
    {
      group: ['e2_g01_done_plan', 'e2_g01_done_chaprii', 'e2_g01_done_creator', 'e2_g01_done_nomad', 'e2_g01_done_latif'],
      stagger: [0, 2, 1, 3, 4],
      gap: 5,
    },
    {line: 'e2_l03_sixsharp', gap: 5},
    {beat: 'look', len: 10}, // everyone looks at Latif
    {line: 'e2_c14_yeahright', gap: 0},
    {beat: 'laugh', len: 20}, // freeze on everyone laughing
    {beat: 'end', len: -1}, // end card: rest of the 90 s
  ],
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
        const len = s.len >= 0 ? s.len : EP02_DURATION - from - cur;
        if (s.len < 0 && len < END_MIN) throw new Error(`Ep02 over 90 s: end card has ${len} f (min ${END_MIN})`);
        beats[k][s.beat] = {from: cur, len};
        cur += len;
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
  return {scenes, beats, place};
};
const BUILT = build();

/** Scene windows in global frames. */
export const SCENES = BUILT.scenes;
/** Named beats and lines per scene, in LOCAL frames: B.latif.asleep.from, B.latif.e2_c02_legend.len … */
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
