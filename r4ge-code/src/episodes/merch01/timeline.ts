import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * THE DROP (jersey promo, made by Clatic): master timeline, 30 fps, cut to its own 120 BPM music: a beat = 15 frames.
 * The music stops when the lid opens and comes back on the first frame of `drop`.
 */
export type VoLine = {id: string; scene: string; text: string; highlight?: string[]};
export const VO_LINES = script.lines as VoLine[];
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));
export const SCENE_ORDER = ['arrive', 'box', 'open', 'drop', 'sleeve', 'hero', 'order', 'custom', 'card'] as const;
export type SceneKey = (typeof SCENE_ORDER)[number];
const LEN: Record<SceneKey, number> = {arrive: 126, box: 84, open: 60, drop: 90, sleeve: 120, hero: 120, order: 150, custom: 90, card: 90};
const PLACE: Record<string, [SceneKey, number]> = {
  m1_l01_who: ['arrive', 9], m1_c01_clatic: ['arrive', 37], m1_r01_mine: ['box', 14], m1_a01_ohh: ['open', 22], m1_a02_ohh: ['open', 24], m1_a03_ohh: ['open', 27],
  m1_k01_dots: ['sleeve', 8], m1_r02_five: ['order', 8], m1_c03_join: ['order', 62], m1_c04_custom: ['custom', 4],
};
let sum = 0;
export const SCENES = Object.fromEntries(SCENE_ORDER.map((k) => { const from = sum; sum += LEN[k]; return [k, {from, dur: LEN[k]}]; })) as Record<SceneKey, {from: number; dur: number}>;
export const M1_DURATION = sum;
/** moments inside their scene */
export const HIT = {stop: 68, lid: 8, turn: 8, close: 30, bump: 46, join: 80, handle: 30} as const;
export const lineLen = (id: string) => VO_TIMINGS[id].durationFrames;
export const voStart = (id: string) => {
  const [s, l] = PLACE[id];
  if (l + lineLen(id) > SCENES[s].dur) throw new Error(`${id} does not fit into ${s}`);
  return SCENES[s].from + l;
};
export const voEnd = (id: string) => voStart(id) + lineLen(id);
/** frame of the n-th word of a line, inside its scene */
export const wordAt = (id: string, n: number) => PLACE[id][1] + Math.round(VO_TIMINGS[id].words[n].startSec * 30);
export const at = (s: SceneKey, l: number) => SCENES[s].from + l;
