import {OUTRO} from '../../components/hud/series';
import {sec} from '../../lib/time';
import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * Ep10 "Your First Long-Distance Solo Ride" master timeline (30 fps). Every scene is a list of STEPS (a VO line `gap`
 * frames after the previous step, or a named silent BEAT). Lengths come from the real takes in vo-timings.json.
 * Hard limit: 2:59 (docs/DESIGN-SYSTEM.md section 8).
 */
export type VoLine = (typeof script.lines)[number];
export const VO_LINES: VoLine[] = script.lines;
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));

const FPS = 30;
/** The outro's logo page only (the checklist takes the place of the two closing lines). */
export const LOGO_LEN = OUTRO.LEN - OUTRO.PAGE1_OUT;
/** The checklist must stand still at least this long (client: 8 seconds). */
export const CHECKLIST_HOLD = 246;

export const SCENE_ORDER = ['stall', 'garage', 'pack', 'gear', 'plan', 'depart', 'highway', 'rest', 'night', 'arrive', 'checklist'] as const;
export type SceneKey = (typeof SCENE_ORDER)[number];

type Step = {line: string; gap?: number} | {beat: string; len: number};

/** Line end in frames relative to its start. */
const lineLen = (id: string) => {
  const t = VO_TIMINGS[id];
  if (!t) throw new Error(`No VO timing for ${id}`);
  const lastWord = t.words.length ? Math.ceil(t.words[t.words.length - 1].endSec * FPS) : 0;
  return Math.max(t.durationFrames, lastWord);
};

const STEPS: Record<SceneKey, Step[]> = {
  // 1. The chai stall: Newbie announces the ride, the Classic rider asks five questions he cannot answer
  stall: [{beat: 'hello', len: 8}, {line: 'e10_h01_solo'}, {beat: 'smug', len: 12}, {line: 'e10_p01_tyres'}, {line: 'e10_h02_umm', gap: 9}, {beat: 'blank', len: 16}, {line: 'e10_p02_list'}, {beat: 'sink', len: 12}, {line: 'e10_p03_cab'}, {beat: 'after', len: 22}],
  // 2. The garage: T-CLOCS on any bike, one letter at a time, each check demonstrated in close-up
  garage: [{beat: 'polish', len: 30}, {line: 'e10_p04_clean'}, {line: 'e10_c01_tclocs', gap: 10}, {beat: 'letters', len: 14},
    {line: 'e10_c02_tyres'}, {beat: 'doneT', len: 16}, {line: 'e10_c03_controls'}, {beat: 'doneC', len: 16}, {line: 'e10_c04_lights'}, {beat: 'doneL', len: 16},
    {line: 'e10_c05_oil'}, {beat: 'doneO', len: 40}, {line: 'e10_c06_chassis'}, {beat: 'doneH', len: 16}, {line: 'e10_c07_stands'}, {beat: 'doneS', len: 20},
    {line: 'e10_c08_defect'}, {beat: 'ticks', len: 12}, {line: 'e10_p05_patience'}, {beat: 'handback', len: 24}],
  // 3. Packing: the overloaded bike, then the floor layout and the loaded bike seen through
  pack: [{beat: 'overload', len: 44}, {line: 'e10_p06_shift'}, {beat: 'unpack', len: 20}, {line: 'e10_c09_pack'}, {beat: 'packed', len: 26}],
  // 4. Riding gear, piece by piece
  gear: [{beat: 'kit', len: 10}, {line: 'e10_c10_gear'}, {beat: 'suited', len: 28}],
  // 5. The plan: the phone says one day, the route card says otherwise
  plan: [{beat: 'phone', len: 12}, {line: 'e10_h03_maps'}, {line: 'e10_p07_back', gap: 9}, {beat: 'card', len: 14}, {line: 'e10_c11_plan'}, {beat: 'shared', len: 40}],
  // 6. Departure at first light, the Classic rider's message on screen (no speech)
  depart: [{beat: 'dawn', len: 54}, {beat: 'message', len: 78}, {beat: 'rollout', len: 42}],
  // 7. The highway: four demonstrations
  highway: [{beat: 'open', len: 30}, {line: 'e10_c12_pace'}, {beat: 'pace', len: 20}, {line: 'e10_c13_gap'}, {beat: 'count', len: 36}, {line: 'e10_c14_overtake'}, {beat: 'pass', len: 70}, {line: 'e10_c15_trucks'}, {beat: 'village', len: 40}],
  // 8. The rest stop: helmet off with his back to us, water, a stretch, the call
  rest: [{beat: 'pullin', len: 40}, {line: 'e10_c16_rest'}, {beat: 'call', len: 26}, {line: 'e10_h06_well'}, {line: 'e10_p10_race', gap: 8}, {beat: 'straps', len: 30}],
  // 9. The night: he decides to stop, the mentor approves, a lodge at dusk
  night: [{beat: 'dusk', len: 50}, {line: 'e10_h04_night'}, {line: 'e10_p08_record', gap: 9}, {beat: 'grin', len: 12}, {line: 'e10_c17_stop'}, {beat: 'lodge', len: 50}],
  // 10. Siliguri, the next morning
  arrive: [{beat: 'morning', len: 50}, {beat: 'hills', len: 50}, {line: 'e10_h05_reached'}, {line: 'e10_p09_family', gap: 9}, {beat: 'proud', len: 24}, {line: 'e10_c18_screenshot'}, {beat: 'tocard', len: 10}],
  // 11. The screenshot checklist, perfectly still, then the series logo page
  checklist: [{beat: 'in', len: 10}, {beat: 'hold', len: CHECKLIST_HOLD}, {beat: 'logo', len: LOGO_LEN}],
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
export const EP10_DURATION = BUILT.total;

/** Scene windows in global frames. */
export const SCENES = BUILT.scenes;
/** Named beats and lines per scene, in LOCAL frames: B.garage.doneT.from … */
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
