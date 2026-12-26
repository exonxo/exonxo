import {sfx, type MusicCue, type SfxCue, type VoCue} from '../../audio/AudioManager';
import {ALL, BD, FO, GRAB, HOOK, PR, ST} from './beats';
import {SCENES, SHORT02_DURATION, VO_LINES, VO_TIMINGS, at, voStart} from './timeline';

/** Short 02 sound map: voice first (every line at least 7 dB over the rest), 118 BPM groove under it. */
export const VO: VoCue[] = VO_LINES.map((l) => ({id: l.id, from: voStart(l.id), src: `audio/vo/${l.id}.wav`, durationInFrames: VO_TIMINGS[l.id].durationFrames + 2, volume: 1}));
const BAR = 61.0169;
const M = (file: string, from: number, to: number, offset: number, fadeIn: number, fadeOut: number, volume = 0.4): MusicCue => ({from: Math.round(from), to: Math.round(to), src: `audio/music/${file}.wav`, volume, offset: Math.round(offset), fadeIn, fadeOut, duck: 0.27});
const T0 = SCENES.steps.from;
const END = SHORT02_DURATION;
export const MUSIC: MusicCue[] = [
  {from: 0, to: END, src: 'audio/sfx/outdoor_ambience_loop.wav', volume: 0.1, kind: 'ambience', loop: true, fadeIn: 2, fadeOut: 6},
  M('ep04_tech', 0, T0 + 4, BAR * 8 - T0, 0, 4),
  M('ep04_groove', T0, END, BAR * 4, 2, 8),
];
const loop = (from: number, to: number) => [sfx('engine_slow_roll_loop', from, 0.13, {duration: to - from, loop: true, fadeOut: 8}), sfx('tyre_roll_loop', from, 0.11, {duration: to - from, loop: true, fadeOut: 8})];
export const SFX_CUES: SfxCue[] = [
  ...loop(0, at('grab', GRAB.WHEEL)),
  sfx('hazard_soft', at('hook', HOOK.LIGHTS), 0.18),
  sfx('whoosh_short', at('grab', 1), 0.2),
  sfx('bass_impact', at('grab', GRAB.SNAP), 0.22),
  sfx('error_soft', at('grab', GRAB.LOCK), 0.22),
  sfx('whoosh_short', at('grab', GRAB.LIFT), 0.18),
  sfx('bass_impact', at('grab', GRAB.THROWN), 0.18),
  sfx('whoosh_dir', at('steps', 1), 0.22),
  sfx('check_tick', at('steps', ST.THR + 12), 0.28),
  sfx('brake_squeeze', at('steps', ST.SQ), 0.26),
  sfx('ui_tick', at('steps', ST.CL + 14), 0.28),
  sfx('ui_tick', at('body', BD.EYES), 0.24),
  sfx('ui_tick', at('body', BD.KNEES), 0.24),
  sfx('ui_tick', at('body', BD.UP), 0.24),
  sfx('confirm_chime', at('follow', 3), 0.18),
  sfx('whoosh_short', at('follow', FO.ABS), 0.18),
  ...loop(SCENES.all.from, SCENES.all.from + SCENES.all.dur - 8),
  sfx('signal_tick_1', at('all', ALL.BRAKE - 7), 0.28),
  sfx('brake_squeeze', at('all', ALL.BRAKE), 0.3),
  sfx('check_tick', SCENES.practice.from - 10, 0.34),
  ...loop(SCENES.practice.from, END - 24),
  sfx('brake_squeeze', at('practice', PR.BRAKE), 0.22),
  sfx('check_tick', END - 24, 0.34),
];
