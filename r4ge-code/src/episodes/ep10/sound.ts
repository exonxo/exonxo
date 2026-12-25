import {sfx, type MusicCue, type SfxCue, type SfxName, type VoCue} from '../../audio/AudioManager';
import {CUES_GARAGE} from './scenes/Garage';
import {CUES_PREP} from './scenes/Prep';
import {CUES_ROAD} from './scenes/Road';
import {CUES_STALL} from './scenes/Stall';
import {B, EP10_DURATION, SCENES, VO_LINES, VO_TIMINGS, at, voStart, type SceneKey} from './timeline';

/**
 * Ep10 sound map (the client's brief): light funk while the two talk, the sparse technical bed while the Captain
 * teaches, the travel theme from the departure along the highway, the calm theme for the night and the arrival, and
 * the travel theme's tune under the checklist. Narration stays on top: every bed ducks under the voices.
 * Voices come from audio/vo/fx (Newbie's pitch, the phone speaker): scripts/ep10_vo_fx.py.
 * Music is original and synthesised: ep10_travel (100 BPM), ep10_calm (72 BPM): scripts/gen_audio_ep10.py.
 */
export const VO: VoCue[] = VO_LINES.map((l) => ({id: l.id, from: voStart(l.id), src: `audio/vo/fx/${l.id}.wav`, durationInFrames: VO_TIMINGS[l.id].durationFrames + 2}));
const S = SCENES;
const b = (s: SceneKey, n: string) => at(s, (B[s][n] ?? B[s][`e10_${n}`]).from);
const e = (s: SceneKey, n: string) => { const x = B[s][n] ?? B[s][`e10_${n}`]; return at(s, x.from + x.len); };
const end = (s: SceneKey) => S[s].from + S[s].dur;
const FUNK_BAR = (4 * 60 * 30) / 116;
const TRAVEL_BAR = (4 * 60 * 30) / 100; // 72 frames
const funk = (from: number, to: number, bar: number, volume = 0.22, fadeIn = 3, fadeOut = 2): MusicCue => ({from: Math.round(from), to: Math.round(to), src: 'audio/music/ep09_funk.wav', volume, offset: Math.round(bar * FUNK_BAR), fadeIn, fadeOut});
const tech = (from: number, to: number, volume = 0.2, offset = 0): MusicCue => ({from, to, src: 'audio/music/ep04_tech.wav', volume, offset, fadeIn: 12, fadeOut: 12, duck: 0.4});
const amb = (src: string, from: number, to: number, volume: number, extra: Partial<MusicCue> = {}): MusicCue => ({from, to, src: `audio/sfx/${src}.wav`, volume, kind: 'ambience', loop: true, fadeIn: 6, fadeOut: 8, ...extra});

/** the travel theme: its kit comes in on bar 4, so the film joins it late enough for that bar to land on the first highway frame */
const TRAVEL_IN = S.depart.from + 6;
const TRAVEL_OFFSET = Math.round(4 * TRAVEL_BAR - (S.highway.from - TRAVEL_IN));
export const MUSIC: MusicCue[] = [
  // rooms
  amb('dhaba_ambience', 0, end('stall'), 0.34),
  amb('morning_ambience', S.garage.from, end('plan'), 0.16),
  amb('morning_ambience', S.depart.from, b('depart', 'rollout') + 20, 0.34),
  amb('ep10_wind', b('depart', 'rollout'), b('rest', 'pullin') + 30, 0.2, {fadeIn: 20, fadeOut: 24, duck: 0.4}),
  amb('rest_area_ambience', S.rest.from + 16, end('rest'), 0.34),
  amb('ep10_wind', b('rest', 'straps') + 10, b('night', 'dusk') + 44, 0.2, {fadeIn: 16, fadeOut: 20}),
  amb('crickets', b('night', 'dusk') + 30, end('night'), 0.24),
  amb('morning_ambience', S.arrive.from, end('arrive'), 0.3),
  // his engine, built from the frames in which he rides (scripts/ep10-engine.ts): silent everywhere else
  {from: S.depart.from, to: Math.min(EP10_DURATION, end('arrive')), src: 'audio/sfx/ep10_engine.wav', volume: 0.4, kind: 'ambience', duck: 0.28, offset: S.depart.from, fadeIn: 0, fadeOut: 0},
  // 1. the stall: the theme under his boast, cut dead for "Tyres, checked?"; back under the list, cut for the cab line
  funk(0, b('stall', 'p01_tyres') - 3, 0, 0.24, 0, 0),
  funk(b('stall', 'p02_list') + 4, b('stall', 'p03_cab') - 4, 6, 0.2, 3, 0),
  // 2. the garage: the sparse bed only
  tech(b('stall', 'after') + 6, end('garage') - 4),
  // 3-5. packing joke, gear, the plan
  funk(S.pack.from + 2, b('pack', 'c09_pack') - 4, 10, 0.22),
  tech(b('pack', 'c09_pack') - 8, b('plan', 'h03_maps') - 2, 0.2, 1200),
  funk(b('plan', 'h03_maps') - 4, b('plan', 'c11_plan') - 4, 14, 0.2),
  tech(b('plan', 'c11_plan') - 8, end('plan') - 2, 0.2, 1800),
  // 6-7. he leaves: the travel theme, through the highway, down as he pulls in
  {from: TRAVEL_IN, to: b('rest', 'pullin') + 36, src: 'audio/music/ep10_travel.wav', volume: 0.5, offset: TRAVEL_OFFSET, fadeIn: 24, fadeOut: 36, duck: 0.24},
  // 8. the rest stop: the place only; the theme again as he straps up
  {from: b('rest', 'straps') + 4, to: b('night', 'dusk') + 40, src: 'audio/music/ep10_travel.wav', volume: 0.4, offset: Math.round(20 * TRAVEL_BAR), fadeIn: 14, fadeOut: 30, duck: 0.34},
  // 9-10. the night and the arrival: the calm theme
  {from: b('night', 'dusk') + 16, to: b('arrive', 'c18_screenshot') + 6, src: 'audio/music/ep10_calm.wav', volume: 0.44, fadeIn: 30, fadeOut: 24, duck: 0.36},
  // 11. the checklist: the travel theme's tune, from "Screenshot this" to the logo
  {from: b('arrive', 'c18_screenshot') - 6, to: b('checklist', 'logo') + 26, src: 'audio/music/ep10_travel.wav', volume: 0.56, offset: Math.round(12 * TRAVEL_BAR), fadeIn: 18, fadeOut: 24, duck: 0.26},
];

/** the scenes hand over {at (local frame), kind}; this is what each kind sounds like */
const KIND: Record<string, [SfxName, number, Partial<SfxCue>?]> = {
  whoosh: ['whoosh_short', 0.3], band: ['whoosh_short', 0.18], chip: ['ui_tick', 0.3], crickets: ['crickets', 0.44, {duration: 22, fadeOut: 8}],
  // the garage: workshop sounds, switchgear clicks, a soft tick per list item, a chime as each letter turns green
  cloth: ['ep09_cloth', 0.36], click: ['clutch_click', 0.4], gauge: ['ep10_gauge', 0.44], horn: ['ep10_horn', 0.3], snap: ['ep10_snap', 0.44], lever: ['brake_squeeze', 0.3, {duration: 16, fadeOut: 6}],
  drip: ['bubble_pop', 0.18], chain: ['gear_click', 0.3], squeak: ['fork_compress', 0.4], boot: ['boots_dry_ground', 0.34, {duration: 12, fadeOut: 4}], spring: ['ep09_stand', 0.44],
  tick: ['check_tick', 0.24], done: ['confirm_chime', 0.22], alert: ['error_soft', 0.2], spanner: ['ratchet_clicks', 0.24, {duration: 26, fadeOut: 6}],
  // the road: buckles, his phone, the stand, the helmet, a bottle, traffic going by
  strap: ['ep10_snap', 0.36], message: ['notification_ping', 0.4], engine_start: ['gear_click', 0.34], pass_by: ['engine_passby', 0.24], stand: ['ep09_stand', 0.44],
  helmet: ['ep10_helmet', 0.42], bottle: ['water_bottle_open', 0.36],
  // packing, gear, the plan, the checklist
  roll: ['tyre_roll_loop', 0.2, {duration: 30, fadeOut: 8}], thud: ['rubber_stamp', 0.26], buckle: ['ep08_latch', 0.42], zip: ['ep10_zip', 0.36], chime: ['soft_chime', 0.22, {duration: 40, fadeOut: 14}],
  map_tick: ['ui_tick', 0.26], shutter: ['camera_shutter', 0.42],
};
/** kinds that need no file of their own: the engine bed and the morning birds already cover them; counts, indicators and rings are placed below */
const SILENT = new Set(['engine_off', 'birds', 'count', 'indicator', 'phone_ring']);
const ROAD_KEYS = ['depart', 'highway', 'rest', 'night', 'arrive'] as const;
const PREP_KEYS = ['pack', 'gear', 'plan', 'checklist'] as const;
const firstLineAfter = (g: number) => Math.min(...VO_LINES.map((l) => voStart(l.id)).filter((x) => x > g));
const roadExtras: SfxCue[] = ROAD_KEYS.flatMap((k) => {
  const list = CUES_ROAD[k];
  const counts = list.filter((c) => c.kind === 'count');
  return [
    // one, two, three: three rising ticks
    ...counts.map((c, i) => sfx((['signal_tick_1', 'signal_tick_2', 'signal_tick_3'] as const)[Math.min(i, 2)], at(k, c.at), 0.26)),
    // an indicator: three relay ticks
    ...list.filter((c) => c.kind === 'indicator').flatMap((c) => [0, 10, 20].map((d) => sfx('timer_tick', at(k, c.at) + d, 0.22))),
    // his phone rings out until somebody speaks
    ...list.filter((c) => c.kind === 'phone_ring').map((c) => sfx('ep09_ring', at(k, c.at), 0.34, {duration: Math.max(8, Math.min(48, firstLineAfter(at(k, c.at)) - at(k, c.at) - 3)), fadeOut: 4})),
  ];
});
const cues = (s: SceneKey, list: {at: number; kind: string}[]): SfxCue[] => list.flatMap((c) => { const k = KIND[c.kind]; return k ? [sfx(k[0], at(s, c.at), k[1], k[2] ?? {})] : []; });
/** kinds a scene asked for that have no sound yet (must print nothing): npx tsx scripts/ep10-times.ts sound */
export const UNMAPPED = [...CUES_STALL, ...CUES_GARAGE, ...ROAD_KEYS.flatMap((k) => CUES_ROAD[k]), ...PREP_KEYS.flatMap((k) => CUES_PREP[k] ?? [])].filter((c) => !KIND[c.kind] && !SILENT.has(c.kind)).map((c) => c.kind);
export const SFX_CUES: SfxCue[] = [
  sfx('tea_clink', 4, 0.3), sfx('music_stop', b('stall', 'p01_tyres') - 4, 0.26),
  ...cues('stall', CUES_STALL),
  ...cues('garage', CUES_GARAGE),
  ...PREP_KEYS.flatMap((k) => cues(k, CUES_PREP[k] ?? [])),
  ...ROAD_KEYS.flatMap((k) => cues(k, CUES_ROAD[k])), ...roadExtras,
  sfx('r4ge_sting', b('checklist', 'logo') + 4, 0.5),
];
void e;
