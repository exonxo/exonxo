import script from './vo-script.json';
import timings from './vo-timings.json';

/**
 * NEW YEAR RIDE 2027, master timeline (30 fps). The film is cut to its own music: 120 BPM, so one beat = 15 frames and
 * one bar = 60. Scene lengths are whole beats (the last card stays until it is read); each line is placed inside its scene and checked to fit.
 */
export type VoLine = {id: string; scene: string; text: string; highlight?: string[]; spare?: boolean; subtitles?: boolean};
export const VO_LINES: VoLine[] = (script.lines as VoLine[]).filter((l) => !l.spare);
type Timing = (typeof timings.lines)[number];
export const VO_TIMINGS: Record<string, Timing> = Object.fromEntries(timings.lines.map((l) => [l.id, l]));
export const FPS = 30, BEAT = 15, BAR = 60;

export const SCENE_ORDER = ['hook', 'crew', 'journey', 'meetup', 'invite', 'end', 'join'] as const;
export type SceneKey = (typeof SCENE_ORDER)[number];
const LEN: Record<SceneKey, number> = {hook: 165, crew: 120, journey: 210, meetup: 180, invite: 180, end: 195, join: 216};
/** where each line starts, in frames of its scene */
const PLACE: Record<string, [SceneKey, number]> = {
  ny_1_sunday: ['hook', 49], ny_2_presents: ['crew', 6], ny_3_journey: ['journey', 9], ny_4_meetup: ['meetup', 16], ny_5_viikaara: ['invite', 52], ny_6_areyou: ['invite', 146],
};
let sum = 0;
export const SCENES = Object.fromEntries(SCENE_ORDER.map((k) => { const from = sum; sum += LEN[k]; return [k, {from, dur: LEN[k]}]; })) as Record<SceneKey, {from: number; dur: number}>;
export const NYR_DURATION = sum;
/** the first of the two still end cards: no captions, no grain from here */
export const CARD_FROM = SCENES.end.from;

/** Shots and moments, in frames of their scene. */
export const CUT = {
  hook: {strap: 0, dash: 22, front: 45},
  crew: {glove: 0, boot: 22, line: 45},
  journey: {front: 0, side: 68, sun: 128},
  /** the music stops dead at `stop`; only idling engines until the end card */
  invite: {arrive: 0, wall: 60, stop: 120},
} as const;
/** clicks of the strap, ignition, starter, the engine catching (hook); lamps come on in time with the music */
export const HIT = {click: [3, 8, 13], ignition: 22, starter: 30, fire: 45, lamps: [48, 67, 82, 97, 112, 120], pull: [4, 11], boot: 28} as const;

const lineLen = (id: string) => { const t = VO_TIMINGS[id]; return Math.max(t.durationFrames, Math.ceil((t.words[t.words.length - 1]?.endSec ?? 0) * FPS)); };
export const VO_PLACEMENT: Record<string, number> = Object.fromEntries(VO_LINES.map(({id}) => {
  const [s, l] = PLACE[id];
  if (l + lineLen(id) > SCENES[s].dur) throw new Error(`${id} does not fit into ${s}: ${l + lineLen(id)} > ${SCENES[s].dur}`);
  return [id, SCENES[s].from + l];
}));
export const voStart = (id: string) => VO_PLACEMENT[id];
export const voEnd = (id: string) => voStart(id) + lineLen(id);
/** frame of a word (by its start, any case) inside its scene */
export const wordAt = (scene: SceneKey, id: string, prefix: string) => {
  const w = VO_TIMINGS[id].words.find((q) => q.text.startsWith(prefix.toUpperCase()));
  if (!w) throw new Error(`No word "${prefix}" in ${id}`);
  return voStart(id) + Math.round(w.startSec * FPS) - SCENES[scene].from;
};
export const at = (scene: SceneKey, l: number) => SCENES[scene].from + l;
