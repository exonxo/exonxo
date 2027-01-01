import {sfx, type MusicCue, type SfxCue, type VoCue} from '../../audio/AudioManager';
import {OUTRO} from '../../components/hud/series';
import {END} from './scenes/Breakfast';
import {DARK} from './scenes/Excuses';
import {STAMP_REAL} from './scenes/Meet';
import {PICK} from './scenes/Pickup';
import {PROMISE} from './scenes/Promise';
import {RAID} from './scenes/Raid';
import {B, EP08_DURATION, SCENES, VO_LINES, VO_TIMINGS, at, voStart} from './timeline';

/**
 * Ep08 sound map (fifth cut). The jokes live in the pauses, so music is CUT dead (never faded) before each punchline.
 * Music (all original, synthesised): ep08_funk (114 BPM), ep08_docu, ep08_spy. The dark moment has no music: three switches,
 * a low hit, a drone and one slow pulse; the ride cuts it off.
 */
export const VO: VoCue[] = VO_LINES.map((l) => ({id: l.id, from: voStart(l.id), src: `audio/vo/fx/${l.id}.wav`, durationInFrames: VO_TIMINGS[l.id].durationFrames + 2}));
const BAR = (4 * 60 * 30) / 114;
const funk = (from: number, to: number, bar: number, volume: number, fadeIn = 0, fadeOut = 1, duck = 0.3): MusicCue => ({from: Math.round(from), to: Math.round(to), src: 'audio/music/ep08_funk.wav', volume, offset: Math.round(bar * BAR), fadeIn, fadeOut, duck});
const amb = (src: string, from: number, to: number, volume: number): MusicCue => ({from, to, src: `audio/sfx/${src}.wav`, volume, kind: 'ambience', loop: true, fadeIn: 2, fadeOut: 4});
const b = (s: keyof typeof SCENES, n: string) => at(s, B[s][n].from);
const S = SCENES;
const end = (s: keyof typeof SCENES) => S[s].from + S[s].dur;
const N = S.note.from, R = S.raid.from, U = S.pickup.from, K = S.breakfast.from, OUT = S.outro.from;
export const MUSIC: MusicCue[] = [
  amb('crickets', 0, S.reality.from, 0.26), amb('morning_ambience', S.reality.from, S.pending.from, 0.34), amb('morning_ambience', S.pending.from, b('pending', 'e8_h26_theek') - 12, 0.13), amb('morning_ambience', b('pending', 'e8_h26_theek') - 12, N, 0.34), amb('morning_ambience', b('note', 'e8_h11_start') + 34, N + DARK.steps[0], 0.34),
  amb('morning_ambience', R + RAID.arrive, K, 0.32), amb('engine_group_ambience', U + PICK.roll - 6, K, 0.6), amb('dhaba_ambience', K, K + END.steps[0], 0.34), amb('dhaba_ambience', K + END.light, OUT + 16, 0.34), amb('drone_hum', K + END.steps[2], K + END.light, 0.1),
  amb('drone_hum', N + DARK.steps[2], N + DARK.end, 0.1), // the dark moment: everything else has stopped
  amb('engine_group_ambience', R, R + RAID.off, 0.62), amb('engine_idle_single', R + RAID.fire + 6, b('raid', 'e8_h17_theek'), 0.3),
  funk(0, b('promise', 'e8_h03b_confirm') - 5, 0, 0.3), // two cheerful promises; out for the whisper
  funk(b('promise', 'stamp'), end('promise'), 4, 0.34), // the flood; cut dead on the cut to Sunday
  {from: S.scientist.from, to: b('scientist', 'pause'), src: 'audio/music/ep08_docu.wav', volume: 0.3, fadeIn: 3, fadeOut: 1, duck: 0.42}, // cut for the moon
  {from: S.pending.from, to: b('pending', 'e8_h08_kahan') - 1, src: 'audio/music/ep08_spy.wav', volume: 0.5, fadeOut: 1, duck: 1}, // cut by the voice from the next room
  funk(N, b('note', 'e8_h12_ruk') - 8, 12, 0.2, 4), // under the voice note
  funk(R, R + RAID.key, 28, 0.48, 1, 1, 0.22), // the ride and the arrival; out for the key
  funk(U, b('pickup', 'e8_h24_doodhbhi') - 2, 8, 0.44, 1, 1, 0.22), funk(U + PICK.roll - 2, K, 28, 0.46, 1, 1, 0.22), // the pick-up run, cut for his wife
  funk(K, K + END.freeze - 4, 20, 0.34, 3), // breakfast; cut dead as five helmets turn
  funk(K + END.wish, OUT + OUTRO.LOGO, 36, 0.4, 1, 6, 0.2), // the wish; resolves on the logo
];
const POP = ['ep08_pop_a', 'ep08_pop_b', 'ep08_pop_c', 'ep08_pop_d'] as const;
export const SFX_CUES: SfxCue[] = [
  // 1. the promises: a pop as each person appears, the shadow, the flood
  ...PROMISE.cuts.map((f, i) => sfx(POP[i], f + 1, 0.34)), sfx('suspense_riser', PROMISE.shadow - 8, 0.3, {duration: 42}), ...PROMISE.flood.map((f, i) => sfx(POP[i % 4], f, 0.3 + 0.02 * i)), sfx('rubber_stamp', PROMISE.stamp, 0.5),
  // 2. Sunday
  sfx('rubber_stamp', S.reality.from + STAMP_REAL, 0.45), sfx('timer_tick', S.reality.from + 24, 0.34), sfx('timer_tick', S.reality.from + 36, 0.34),
  // 3. the clear sky
  sfx('whoosh_short', S.scientist.from + 20, 0.2), sfx('ui_tick', S.scientist.from + 30, 0.3),
  // 4. only the hallway clock once the music is cut
  ...Array.from({length: 5}, (_, i) => sfx('timer_tick', b('pending', 'e8_h08_kahan') + 6 + i * 30, 0.14)), sfx('ep08_pop_c', b('pending', 'e8_h21_nahi') - 6, 0.4), sfx('rubber_stamp', b('pending', 'no') - 2, 0.45), sfx('descending_tone', b('pending', 'caught') + 14, 0.3),
  // 5. the voice note; then the light goes in three steps
  sfx('ep08_pop_b', N + 4, 0.42), sfx('camera_shutter', b('note', 'e8_h11_start') + 34, 0.24), sfx('soft_chime', b('note', 'e8_h11_start') + 46, 0.2),
  ...DARK.steps.map((f, i) => sfx('clutch_click', N + f, 0.5 + 0.1 * i)), sfx('deep_hit', N + DARK.steps[2], 0.34, {duration: 24}), ...[0, 1, 2].map((i) => sfx('dry_percussion_hit', N + DARK.line + 20 + i * 36, 0.16)),
  // 6. the raid: key, starter, first try; the curtain
  sfx('clutch_click', R + RAID.off, 0.4), sfx('boots_dry_ground', R + RAID.key - 12, 0.3, {duration: 12}), sfx('nyr27_ignition', R + RAID.key, 0.42), sfx('nyr27_starter', R + RAID.press, 0.42, {duration: 9}), sfx('engine_rev', R + RAID.fire - 2, 0.5),
  sfx('ep09_cloth', R + RAID.curtain, 0.5), sfx('clutch_click', b('raid', 'e8_h17_theek') - 1, 0.3),
  // 6b. the pick-up run; the patience meter drops under each of the Captain's answers
  sfx('whoosh_short', U + 1, 0.24), sfx('ep09_cloth', U + PICK.umbrella, 0.5), sfx('ep08_latch', U + PICK.door - 2, 0.45), sfx('ep08_pop_d', U + PICK.roll + 4, 0.3),
  sfx('bass_pluck_comedic', b('scientist', 'e8_h25_koibaat') + 18, 0.3), sfx('bass_pluck_comedic', b('pending', 'e8_h26_theek') + 24, 0.36), sfx('sensor_tick', b('note', 'e8_h12_ruk') + 4, 0.3), sfx('error_soft', b('note', 'e8_h14_hum') + 8, 0.34),
  // 7. breakfast, the freeze, the lights out and on again, the wish
  sfx('tea_clink', K + 8, 0.3), sfx('timer_tick', K + END.freeze + 10, 0.34), sfx('timer_tick', K + END.freeze + 24, 0.34), sfx('tea_clink', b('breakfast', 'after') + 8, 0.3),
  ...END.steps.map((f, i) => sfx('clutch_click', K + f, 0.5 + 0.1 * i)), sfx('deep_hit', K + END.steps[2], 0.34, {duration: 24}), sfx('clutch_click', K + END.light, 0.6), sfx('rubber_stamp', K + END.wish + 3, 0.45), sfx('tea_clink', K + END.wish + 8, 0.36), sfx('tea_clink', K + END.wish + 15, 0.3), sfx('group_cheer', K + END.wish + 4, 0.34, {duration: 62}),
  // 8. the series outro
  sfx('r4ge_sting', OUT + OUTRO.LOGO, 0.55), sfx('ui_tick', OUT + OUTRO.LINK, 0.36),
];
void EP08_DURATION;
