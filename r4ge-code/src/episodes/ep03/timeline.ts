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
export const END_LEN = 210;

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
  // 1. THE HESITATION — hook: Plan brakes to a stop right at the dirt edge (0–1 s), then his line.
  hesitation: [
    {beat: 'open', len: 26}, // crew rolls up the paved road; Plan stops at the dirt edge (comic hit ~f16)
    {line: 'e3_p01_notadv', gap: 0},
    {beat: 'cut', len: 18}, // cut: Creator in the practice area, slow U-turn, wobbling
    {line: 'e3_k01_heavy', gap: 0},
    {beat: 'dab', len: 18}, // foot dab, music hiccup
    {line: 'e3_c01_see', gap: 8}, // Captain watching, arms crossed
    {line: 'e3_c02_start', gap: 12}, // beside his Ronin
    {beat: 'title', len: 66}, // OFF-ROADING 101 / SKILL BEFORE CC.
  ],
  // 2. KNOW YOUR MOTORCYCLE
  know: [
    {beat: 'arrive', len: 30}, // the training area, four bikes side by side
    {line: 'e3_p02_classic', gap: 0},
    {line: 'e3_c03_basics', gap: 12}, // tyre tread → ground clearance → limits (keyed to words)
    {beat: 'hold', len: 22},
    {line: 'e3_c04_gearup', gap: 0}, // gear callouts on a rider, then firm flat ground
    {beat: 'check', len: 48}, // CHECK YOUR: tyres / brakes / riding gear / limits
  ],
  // 3. BODY POSITION
  body: [
    {beat: 'intro', len: 14},
    {line: 'e3_c05_body', gap: 0}, // ✗/✓ split, seated (Captain) → standing (Creator)
    {beat: 'bump', len: 48}, // standing over a small bump: knees + elbows absorb it
    {beat: 'hold', len: 22}, // RELAX · LOOK AHEAD · STAY BALANCED
  ],
  // 4. DRILL 01 — SLOW-SPEED CONTROL
  drill1: [
    {beat: 'cones', len: 54}, // DRILL 01 card; Captain sets soft cones
    {line: 'e3_c06_slow', gap: 0}, // top-down corridor diagram
    {beat: 'tense', len: 40}, // Plan rides it tense: stiff arms, eyes down
    {beat: 'relax', len: 26}, // Captain: calm-down gesture
    {beat: 'smooth', len: 60}, // repeat: smoother, paved → firm dirt, completion chime
    {beat: 'hold', len: 22}, // SMOOTH INPUTS.
  ],
  // 5. DRILL 02 — FIGURE EIGHTS
  drill2: [
    {beat: 'card', len: 48},
    {line: 'e3_c07_eights', gap: 0}, // wide figure 8, gaze leads the path
    {beat: 'path', len: 40},
    {beat: 'fixate', len: 44}, // Creator stares at the cone… and finds it
    {line: 'e3_c08_located', gap: 8},
    {line: 'e3_k02_moved', gap: 12},
    {beat: 'look', len: 24}, // the disappointed look
    {beat: 'planTurn', len: 56}, // Plan completes a wide, controlled turn
  ],
  // 6. DRILL 03 — CONTROLLED BRAKING
  drill3: [
    {beat: 'card', len: 48},
    {line: 'e3_c09_brake', gap: 0}, // braking lane + grip illustration
    {beat: 'demo', len: 56}, // Captain stops; Plan repeats on firm dirt
    {beat: 'hold', len: 22}, // BOTH BRAKES. SMOOTH APPLICATION.
  ],
  // 7. READ THE TERRAIN
  terrain: [
    {beat: 'reveal', len: 26}, // overhead trail
    {line: 'e3_c10_read', gap: 0}, // red line vs green line, attention cone
    {beat: 'choose', len: 32}, // commit to the green line
    {line: 'e3_c11_unsure', gap: 8}, // Captain stopped, assessing
    {beat: 'hold', len: 30}, // DON'T FORCE IT.
  ],
  // 8. THE FIRST TRAIL
  trail: [
    {beat: 'ride', len: 126}, // Plan rides the easy trail (chase → side), uplifting build
    {beat: 'stop', len: 24}, // stops safely beside Captain
    {line: 'e3_p03_arre', gap: 0},
    {line: 'e3_c12_better', gap: 14},
    {beat: 'cheer', len: 30}, // crew celebrates
    {line: 'e3_k03_hold', gap: 0},
    {beat: 'snap', len: 24}, // photo flash → freeze
    {beat: 'end', len: END_LEN}, // end card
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
