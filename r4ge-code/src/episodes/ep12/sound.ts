import {sfx, sfxDurationFrames, type MusicCue, type SfxCue, type SfxName, type VoCue} from '../../audio/AudioManager';
import {OUTRO} from '../../components/hud/series';
import {CUES as ARGUE} from './scenes/Argue';
import {CUES as QUESTION} from './scenes/Question';
import {CUES as EARLIER} from './scenes/Earlier';
import {CUES as THREE} from './scenes/Three';
import {CUES as CENTRAL} from './scenes/Central';
import {CUES as STATES} from './scenes/States';
import {CUES as USES} from './scenes/Uses';
import {CUES as CHALLAN} from './scenes/Challan';
import {CUES as BACK} from './scenes/Back';
import {CUES as ROAST} from './scenes/Roast';
import {CUES as SUMMARY} from './scenes/Summary';
import {RIDE, STOP_CUES} from './kit/ride/shots';
import {B, CARD_FROM, SCENES, VO_LINES, VO_TIMINGS, at, voEnd, voStart, type SceneKey} from './timeline';

/**
 * Ep12 sound map. All of it is original and synthesised: scripts/ep12_audio.py. The music is composed to this timeline
 * (scene cuts are bar lines), so run that script again after any re-timing; scripts/ep12_mixcheck.py measures the result.
 *   argue      a low pulse under the shouting, cut dead on the freeze together with the street
 *   question   the pulse turns into a groove; its hook (E G A Bb, a question) lands on the title
 *   earlier    R15 Guy's song: thin through his helmet, full when we are close to him, dead when he sees the officer
 *   three..challan   one calm bed. back: the pulse again, quiet, relaxing. roast: stops dead. summary: the hook answered
 * The Captain's c1 and Classic Guy's c2 come over the intercom (audio/vo/fx, a light radio filter); everybody else is direct.
 */
const RADIO = new Set(['e12_c1_ahead', 'e12_c2_hear']);
export const VO: VoCue[] = VO_LINES.map((l) => ({id: l.id, from: voStart(l.id), src: `audio/vo/${RADIO.has(l.id) ? 'fx/' : ''}${l.id}.wav`, durationInFrames: VO_TIMINGS[l.id].durationFrames + 2}));

const S = SCENES;
const end = (s: SceneKey) => S[s].from + S[s].dur;
const g = (s: SceneKey, beat: string, d = 0) => at(s, B[s][beat].from + d);
const OUTRO_FROM = g('summary', 'outro');
const FREEZE = g('argue', 'freeze');
const mus = (name: string, from: number, to: number, volume: number, x: Partial<MusicCue> = {}): MusicCue => ({from, to, src: `audio/music/${name}.wav`, volume, duck: 0.5, ...x});
/**
 * A place's sound for as long as it is needed: the loop file laid end to end as separate cues. Not `loop: true`: Remotion starts
 * the volume curve (fades, ducking) again with every turn of a loop, and repeats from the offset, not from the file's start.
 */
const amb = (name: SfxName, from: number, to: number, volume: number, {fadeIn = 0, fadeOut = 0, duck = 0.6}: {fadeIn?: number; fadeOut?: number; duck?: number} = {}): MusicCue[] => {
  const len = sfxDurationFrames(name), n = Math.ceil((to - from) / len);
  return Array.from({length: n}, (_, i) => ({from: from + i * len, to: Math.min(to, from + (i + 1) * len), src: `audio/sfx/${name}.wav`, volume, kind: 'ambience' as const, duck, fadeIn: i ? 0 : fadeIn, fadeOut: i === n - 1 ? fadeOut : 0}));
};

/**
 * R15 Guy's song: 120 BPM, 60 frames a bar, always the same bars whichever version plays. His helmet nods to a 15-frame beat
 * whose lowest point is at 7.5 (kit/ride/shots.tsx), so the file starts 127 frames in: there the beat falls on the nod.
 * It belongs to the story, so it is an 'ambience' cue: the version of the film without music keeps it.
 */
const RIDE_AT = S.earlier.from;
const song = (name: string, a: number, b: number, volume: number, x: Partial<MusicCue> = {}): MusicCue => mus(name, RIDE_AT + a, RIDE_AT + b, volume, {offset: 127 + a, kind: 'ambience', duck: 0.4, ...x});

export const MUSIC: MusicCue[] = [
  // the places: the street stops dead with the picture, and comes back with it
  ...amb('ep12_street', 0, FREEZE, 0.2),
  ...amb('ep12_street', S.back.from + 6, g('roast', 'silence', 4), 0.2, {fadeIn: 10, fadeOut: 8}),
  ...amb('ep12_street', g('roast', 'silence', -4), end('roast'), 0.1, {fadeIn: 8, fadeOut: 6}), // the silence of the roast: only the street, further away
  // 1. the cold open
  mus('ep12_pulse', 0, FREEZE, 0.5),
  // 2. the question, from the Captain's first word to the cut
  mus('ep12_question', g('question', 'e12_b1_fifteen'), end('question'), 0.42, {duck: 0.44}),
  // 3. the ride: his song leaks out of the helmet, a little more of it when he is next in the picture, all of it from behind him; dead as he looks up
  song('ep12_party_helmet', 0, RIDE.stop, 0.42),
  song('ep12_party', RIDE.music, RIDE.stop, 0.12, {fadeIn: 4}),
  song('ep12_party', RIDE.stop, STOP_CUES.notice, 0.62),
  ...amb('ep12_engines', S.earlier.from, end('earlier'), 0.2, {duck: 0.5}),
  ...amb('ep10_wind', S.earlier.from, at('earlier', STOP_CUES.halt), 0.09, {fadeOut: 40, duck: 0.5}),
  ...amb('ep12_street', at('earlier', RIDE.stop), end('earlier'), 0.2, {fadeIn: 24}),
  // the pulse of the cold open creeps back in under "While riding?"
  mus('ep12_pulse', g('earlier', 'e12_c5_riding'), end('earlier'), 0.3, {offset: 90, fadeIn: 20}),
  // 4-8. the explainer, one piece from cut to cut
  mus('ep12_curious', S.three.from, end('challan'), 0.47, {fadeIn: 3}),
  // 9-10. back at the checkpoint; dead at the end of the punchline
  mus('ep12_ease', S.back.from, g('roast', 'silence'), 0.44, {fadeIn: 8}),
  // 11. the summary, home on the first frame of the outro, gone before the logo
  mus('ep12_resolve', CARD_FROM, OUTRO_FROM + OUTRO.LOGO, 0.44, {fadeIn: 6}),
];

/** the scenes hand over {at (local frame), kind}; this is what each kind sounds like */
type Def = [SfxName, number, Partial<SfxCue>?];
const KIND: Record<string, Def> = {
  whoosh: ['whoosh_short', 0.2], tick: ['ep12_tick', 0.34], click: ['clutch_click', 0.26], type: ['tick_typing', 0.2], page: ['ep12_paper', 0.3], marker: ['ep12_marker', 0.2], stamp: ['ep12_stamp', 0.34],
  pen: ['ep12_pen', 0.24, {duration: 14, fadeOut: 4}], thud: ['ep12_thud', 0.24], freeze: ['ep12_freeze', 0.6], blip: ['ep12_unit_on', 0.2], rewind: ['ep12_rewind', 0.34],
  footstep: ['ep12_step', 0.32], crickets: ['crickets', 0.2, {duration: 20, fadeOut: 8}], crow: ['ep12_caw', 0.34],
  // the ride
  ride_by: ['ep12_passby', 0.12], radio: ['ep12_unit_on', 0.05], whistle: ['ep12_whistle', 0.24], music_stop: ['music_stop', 0.16, {duration: 8, fadeOut: 5}], brake: ['brake_squeeze', 0.26, {duration: 22, fadeOut: 8}], feet_down: ['ep12_step', 0.34],
  // not asked for yet, ready for a scene that wants them
  step: ['ep12_step', 0.32], cloth: ['ep12_cloth', 0.22], horn: ['ep12_horns', 0.1], tram: ['ep12_tram', 0.12], tea: ['ep12_tea', 0.18], swell: ['ep12_map', 0.26], beep_on: ['ep12_unit_on', 0.16], beep_off: ['ep12_unit_off', 0.16],
};
/** the same word can mean something else in one scene */
const KIND_IN: Partial<Record<SceneKey, Record<string, Def>>> = {
  back: {whoosh: ['ep12_unfreeze', 0.4]},
  question: {click: ['ep12_unit_on', 0.15]},
  states: {whoosh: ['ep12_map', 0.26], click: ['ep12_tick', 0.34]},
  three: {page: ['ep12_box', 0.34], click: ['ep12_mount', 0.42]},
};
const ALL: [SceneKey, {at: number; kind: string}[]][] = [['argue', ARGUE], ['question', QUESTION], ['earlier', EARLIER], ['three', THREE], ['central', CENTRAL], ['states', STATES], ['uses', USES], ['challan', CHALLAN], ['back', BACK], ['roast', ROAST], ['summary', SUMMARY]];
/** the six uses light up on six notes: the hook up and back down, no answer */
const TILES = ['ep12_tile_1', 'ep12_tile_2', 'ep12_tile_3', 'ep12_tile_4', 'ep12_tile_5', 'ep12_tile_6'] as const;
const def = (s: SceneKey, kind: string, nth = 0): Def | undefined => (s === 'uses' && kind === 'tick' ? [TILES[nth % 6], 0.2] : KIND_IN[s]?.[kind] ?? KIND[kind]);
/** kinds that need no file of their own: his song is placed in MUSIC */
const COVERED = new Set(['helmet_music']);
/** kinds a scene asked for that have no sound yet (must be empty) */
export const UNMAPPED = ALL.flatMap(([s, l]) => l.filter((c) => !def(s, c.kind) && !COVERED.has(c.kind)).map((c) => `${s}:${c.kind}`));

export const SFX_CUES: SfxCue[] = [
  ...ALL.flatMap(([s, list]) => list.flatMap((c, i) => { const k = def(s, c.kind, list.slice(0, i).filter((q) => q.kind === c.kind).length); return k ? [sfx(k[0], at(s, c.at), k[1], k[2] ?? {})] : []; })),
  // the street behind the shouting; the bell of a tram far away in the pause before "Bro"
  sfx('ep12_horns', g('argue', 'e12_a2_why', 40), 0.07), sfx('ep12_tram', voEnd('e12_a5_law') + 2, 0.12, {duration: 60, fadeOut: 20}), sfx('ep12_cloth', voEnd('e12_a5_law') + 5, 0.2),
  // back at the checkpoint: life goes on around them
  sfx('ep12_tea', g('back', 'calm', 2), 0.16), sfx('ep12_horns', g('back', 'e12_i4_itself', -12), 0.06), sfx('ep12_passby', g('back', 'e12_i5_court', 60), 0.1),
  // after BHAI
  sfx('ep12_pluck', voEnd('e12_j3_bhai') + 2, 0.36),
  sfx('r4ge_sting', OUTRO_FROM + OUTRO.LOGO, 0.55), sfx('ui_tick', OUTRO_FROM + OUTRO.LINK, 0.24),
];
