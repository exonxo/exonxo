import {sfx, type MusicCue, type SfxCue, type VoCue} from '../../audio/AudioManager';
import {ABS, EYES, FOL, HOOK, LEV, MET, TWO} from './beats';
import {SCENES, SHORT01_DURATION, VO_LINES, VO_TIMINGS, at, voStart} from './timeline';

/** Short 01 sound map: voice first, original 118 BPM groove under it, road and engine loops with the picture. */
export const VO: VoCue[] = VO_LINES.map((l) => ({id: l.id, from: voStart(l.id), src: `audio/vo/${l.id}.wav`, durationInFrames: VO_TIMINGS[l.id].durationFrames + 2, volume: 1}));
const BAR = 61.0169;
const M = (file: string, from: number, to: number, offset: number, fadeIn: number, fadeOut: number, volume = 0.4): MusicCue => ({from: Math.round(from), to: Math.round(to), src: `audio/music/${file}.wav`, volume, offset: Math.round(offset), fadeIn, fadeOut, duck: 0.27});
const T0 = SCENES.metres.from;
const END = SHORT01_DURATION;
export const MUSIC: MusicCue[] = [
  {from: 0, to: END, src: 'audio/sfx/outdoor_ambience_loop.wav', volume: 0.1, kind: 'ambience', loop: true, fadeIn: 2, fadeOut: 6},
  M('ep04_tech', 0, T0 + 4, BAR * 8 - T0, 0, 4),
  M('ep04_groove', T0, END, BAR * 4, 2, 8),
];
const h = (l: number) => at('hook', l);
export const SFX_CUES: SfxCue[] = [
  sfx('engine_slow_roll_loop', 0, 0.13, {duration: SCENES.two.from, loop: true, fadeOut: 8}),
  sfx('tyre_roll_loop', 0, 0.11, {duration: SCENES.two.from, loop: true, fadeOut: 8}),
  sfx('notification_ping', h(1), 0.24),
  sfx('hazard_soft', h(HOOK.LIGHTS), 0.16),
  sfx('whoosh_dir', at('metres', 1), 0.3),
  sfx('distance_grow', at('metres', MET.A + 8), 0.15),
  sfx('bass_impact', at('metres', MET.B), 0.24),
  sfx('whoosh_short', at('lever', 1), 0.26),
  sfx('error_soft', at('lever', LEV.NOT), 0.26),
  sfx('whoosh_short', at('two', 1), 0.24),
  sfx('signal_tick_1', at('two', TWO.CUE), 0.4),
  sfx('brake_squeeze', at('two', TWO.S0 + 4), 0.36),
  sfx('timer_tick', at('two', TWO.S0), 0.32),
  sfx('timer_tick', at('two', Math.round((TWO.S0 + TWO.S1) / 2)), 0.32),
  sfx('brake_squeeze', at('two', TWO.S1 + 4), 0.36),
  sfx('bass_impact', at('two', TWO.M + 2), 0.3),
  sfx('comedic_perc', at('abs', 3), 0.3),
  sfx('whoosh_short', at('abs', ABS.CAP), 0.24),
  sfx('error_soft', at('abs', ABS.CAP + 6), 0.2),
  sfx('check_tick', at('abs', ABS.AFTER + 3), 0.34),
  sfx('whoosh_short', at('follow', 1), 0.24),
  sfx('brake_squeeze', at('follow', 20), 0.4),
  sfx('confirm_chime', at('follow', FOL.F + 2), 0.28),
  sfx('whoosh_short', at('eyes', 1), 0.24),
  sfx('engine_slow_roll_loop', SCENES.eyes.from, 0.13, {duration: SCENES.eyes.dur, loop: true, fadeOut: 8}),
  sfx('tyre_roll_loop', SCENES.eyes.from, 0.11, {duration: SCENES.eyes.dur, loop: true, fadeOut: 8}),
  sfx('ui_tick', at('eyes', EYES.AWAY + 12), 0.34),
  sfx('check_tick', at('eyes', EYES.UP + 4), 0.38),
  sfx('hazard_soft', at('eyes', EYES.UP + 13), 0.18),
  sfx('brake_squeeze', at('eyes', EYES.UP + 18), 0.28),
];
