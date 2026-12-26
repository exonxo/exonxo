import {sec} from '../../lib/time';
import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * Episode 03 "Off-Roading 101: Start With the Bike You Own" master timeline (30 fps).
 * Same architecture as Ep02: every scene is a list of STEPS (a VO line placed `gap` frames after
 * the previous step, a named silent BEAT, or a staggered group). Scene length = sum of its steps,
 * computed from the REAL take durations in vo-timings.json. Episode length = sum of scenes.
 *
 * Pacing (explainer-video director playbook + the approved Ep02 v2 feel): ~0.4 s between speakers,
 * a hold after every takeaway, every drill gets a real demonstration beat (never rushed to fit a
 * duration), a new framing/diagram state every 3.5–5 s.
 */
export type VoLine = (typeof script.lines)[number];
export const VO_LINES: VoLine[] = script.lines;
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));

const FPS = 30;
/** Last beat: the end card (CONTROL BEFORE SPEED → logo → handle → tagline). */
export const END_LEN = 150;

export const SCENE_ORDER = ['hesitation', 'know', 'body', 'drill1', 'drill2', 'drill3', 'terrain', 'trail'] as const;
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
  // 1. THE HESITATION — cold open on the Creator's slow tip-over, rewind, then the story.
  hesitation: [
    {beat: 'teaser', len: 44}, // cold open: the ADV tips over at walking pace. "THIS IS HOW NOT TO START."
    {beat: 'open', len: 16}, // rewind → Plan brakes to a stop at the broken edge of the road
    {line: 'e3_p01_notadv', gap: 0},
    {line: 'e3_k00_bought', gap: 6}, // Creator rolls past on the ADV, smug
    {beat: 'uturn', len: 38}, // slow U-turn, wobble, gentle tip-over (crash guards, nobody hurt)
    {line: 'e3_k01_heavy', gap: 4},
    {line: 'e3_c01_skills', gap: 6}, // Captain, deadpan
    {line: 'e3_p01b_point', gap: 8},
    {line: 'e3_c02_start', gap: 8},
    {beat: 'title', len: 42}, // OFF-ROADING 101 / SKILL BEFORE CC.
  ],
  // 2. KNOW YOUR MOTORCYCLE — on the real bikes, one callout at a time (no spec board)
  know: [
    {beat: 'arrive', len: 14},
    {line: 'e3_p02_classic', gap: 0},
    {line: 'e3_c03_know', gap: 8}, // tyres → ground clearance → limits, shown ON the Classic vs the Himalayan
    {line: 'e3_c04_gear', gap: 10}, // gear ticks on Plan → the practice ground
    {beat: 'check', len: 34},
  ],
  // 3. BODY POSITION
  body: [
    {line: 'e3_c05_loose', gap: 10}, // stiff ✗ → loose ✓ on Plan
    {line: 'e3_p04_stand', gap: 10}, // Plan points at the Creator standing on his pegs
    {line: 'e3_c05_stand', gap: 6}, // Himalayan can, Classic stays seated; knees + elbows soak up the bump
    {beat: 'bump', len: 46},
  ],
  // 4. DRILL 01 — SLOW-SPEED CONTROL (the card slams in over the action, no silent card)
  drill1: [
    {line: 'e3_c06_drill1', gap: 12},
    {beat: 'tense', len: 34}, // Plan rides it stiff
    {line: 'e3_c06_relax', gap: 0},
    {beat: 'smooth', len: 40}, // repeat: smooth
    {line: 'e3_p05_easier', gap: 4},
  ],
  // 5. DRILL 02 — FIGURE EIGHTS
  drill2: [
    {line: 'e3_c07_drill2', gap: 12},
    {beat: 'fixate', len: 50}, // Creator stares at the cone… and finds it
    {line: 'e3_c08_looking', gap: 5},
    {line: 'e3_k02_cone', gap: 5},
    {line: 'e3_c08b_hit', gap: 0},
    {beat: 'realise', len: 32}, // the pause IS the joke: he works it out
    {line: 'e3_k02b_cone', gap: 20},
    {beat: 'planTurn', len: 58}, // Plan: wide, controlled, looking through
  ],
  // 6. DRILL 03 — CONTROLLED BRAKING (side-on, lever + pedal insets, pavement vs dirt)
  drill3: [
    {line: 'e3_c09_drill3', gap: 12},
    {beat: 'demo', len: 40}, // Captain: both brakes, smooth squeeze, forks dip, stops in the box
    {line: 'e3_p06_dirt', gap: 4},
    {line: 'e3_c09_room', gap: 8}, // dirt: same brake point, needs more room; a grab locks the tyre (inset ✗)
    {beat: 'dirt', len: 60}, // Plan repeats on dirt, brakes earlier, stops in the box
  ],
  // 7. READ THE ROAD
  terrain: [
    {beat: 'reveal', len: 16},
    {line: 'e3_c10_read', gap: 0}, // gravel → ruts → potholes on the real road, then the firmer line
    {beat: 'choose', len: 30},
    {line: 'e3_c11_stop', gap: 8}, // stop and look; no good line → turn back
    {beat: 'hold', len: 32},
  ],
  // 8. THE FIRST TRAIL — callback: the exact broken edge Plan refused in the hook
  trail: [
    {beat: 'ride', len: 96},
    {beat: 'stop', len: 20},
    {line: 'e3_p03_arre', gap: 0},
    {line: 'e3_c12_better', gap: 12},
    {beat: 'cheer', len: 32},
    {line: 'e3_k03_hold', gap: 0},
    {beat: 'snap', len: 22},
    {beat: 'end', len: END_LEN},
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
export const EP03_DURATION = BUILT.total;

/** Scene windows in global frames. */
export const SCENES = BUILT.scenes;
/** Named beats and lines per scene, in LOCAL frames: B.drill1.tense.from, B.drill1.e3_c06_slow.len … */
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
