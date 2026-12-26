import {sfx, type MusicCue, type SfxCue, type VoCue} from '../../audio/AudioManager';
import {OUTRO} from '../../components/hud/series';
import {AGAIN, ENGINE_SEGS, OPEN, PRESS, SLOW, WHY} from './beats';
import {EP06_DURATION, SCENES, VO_LINES, VO_TIMINGS, at, voStart} from './timeline';

/**
 * Ep06 sound map. Voice first. `ep06_engine.wav` is generated from the SAME motion tracks that move the bikes
 * (beats.ts engineAt -> scripts/ep06-engine.ts -> gen_audio_ep06.py), so pitch always equals picture.
 * Music: the 118 BPM pair from Ep04, cut dead on the stamp, thinned under Latif's question, lifted for the finish.
 * No laughter, boings, buzzers or whooshes.
 */
export const VO: VoCue[] = VO_LINES.map((l) => ({id: l.id, from: voStart(l.id), src: `audio/vo/${l.id}.wav`, durationInFrames: VO_TIMINGS[l.id].durationFrames + 2, volume: 1}));
const BAR = 61.0169;
const M = (file: string, from: number, to: number, offset: number, fadeIn: number, fadeOut: number, volume = 0.38): MusicCue => ({from: Math.round(from), to: Math.round(to), src: `audio/music/${file}.wav`, volume, offset: Math.round(offset), fadeIn, fadeOut, duck: 0.27});
const BACK = at('open', OPEN.CAPTAIN + 148); // the bed returns low as the Captain finishes naming the cause
const THIN = at('press', PRESS.LATIF) - 8;
const FULL = at('press', PRESS.SPLIT) - 6;
const LIFT = SCENES.practice.from - 4;
const CARD = at('again', AGAIN.END);
const LOGO = CARD + OUTRO.LOGO; // the shared outro: the music resolves on the logo, with the R4GE sting (as in Ep01)
const off = (g: number) => BAR * 2 + (g - BACK); // one continuous bar grid from BACK onwards
export const MUSIC: MusicCue[] = [
  {from: 0, to: CARD + 20, src: 'audio/sfx/outdoor_ambience_loop.wav', volume: 0.1, kind: 'ambience', loop: true, fadeIn: 2, fadeOut: 12},
  {from: 0, to: EP06_DURATION, src: 'audio/sfx/ep06_engine.wav', volume: 0.4, kind: 'ambience', duck: 0.42},
  M('ep04_groove', 0, at('open', OPEN.STAMP), BAR * 4, 0, 1, 0.42),
  M('ep04_groove', BACK, THIN + 8, off(BACK), 14, 8),
  M('ep04_tech', THIN, FULL + 6, off(THIN), 8, 6, 0.34),
  M('ep04_groove', FULL, LIFT + 6, off(FULL), 6, 6),
  M('ep04_groove', LIFT, LOGO - 2 * BAR + 10, off(LIFT), 6, 8, 0.44),
  M('ep04_resolve', LOGO - 2 * BAR, EP06_DURATION, 0, 6, 10, 0.42),
];
const tyre = ENGINE_SEGS.map((s) => { const a = SCENES[s.scene].from + s.from; const b = SCENES[s.scene].from + s.to; return sfx('tyre_roll_loop', a, 0.08, {duration: b - a, loop: true, fadeOut: 6}); });
const note = (i: number, g: number, v = 0.3) => sfx(`ep06_step_${i + 1}` as 'ep06_step_1', g, v);
export const SFX_CUES: SfxCue[] = [
  ...tyre,
  sfx('rubber_stamp', at('open', OPEN.STAMP), 0.5),
  sfx('ep06_press', at('why', WHY.HANDS), 0.3),
  ...WHY.STEP.map((f, i) => note(i, at('why', f), 0.15)), // under the spoken words: felt, not heard over them
  note(0, at('slow', 20)),
  sfx('brake_squeeze', at('slow', SLOW.BRAKES), 0.16),
  sfx('clutch_click', at('slow', SLOW.GEAR - 3), 0.22),
  sfx('gear_click', at('slow', SLOW.GEAR + 3), 0.26),
  note(1, at('look', 31)),
  note(2, at('press', 20)),
  sfx('ep06_press', at('press', PRESS.LEFT), 0.34),
  sfx('ep06_press', at('press', PRESS.RIGHT), 0.34),
  sfx('ep06_press', at('press', PRESS.LEANS), 0.3),
  note(3, at('roll', 28)),
  sfx('brake_squeeze', at('again', AGAIN.SLOW), 0.14),
  sfx('gear_click', at('again', 62), 0.22),
  note(0, at('again', AGAIN.SLOW), 0.3),
  note(1, at('again', AGAIN.LOOK), 0.3),
  note(2, at('again', AGAIN.PRESS), 0.22),
  note(3, at('again', AGAIN.ROLL), 0.16), // lands on Latif's "Arre!"
  sfx('rubber_stamp', at('again', AGAIN.STAMP), 0.34),
  sfx('r4ge_sting', LOGO, 0.55),
  sfx('ui_tick', CARD + OUTRO.LINK, 0.36),
];
