import {sfx, type MusicCue, type SfxCue, type VoCue} from '../../audio/AudioManager';
import {END, END_LOGO, TITLE} from './cues';
import {at, B, EP04_DURATION, SCENES, VO_LINES, VO_TIMINGS, voStart} from './timeline';
import {SFX_abs, SFX_distance, SFX_hero, SFX_load, SFX_mistakes, SFX_practice, SFX_reality, SFX_speed} from './sfx';
import {REAL} from './scenes/S1Reality';
import {PR} from './scenes/S8Practice';

/**
 * Ep04 sound map. VO first (music ducks under every line). One 118 BPM original in two matched
 * mixes: `groove` (energy) and `tech` (sparse). Groove opens, dies on the record scratch, slams back on
 * the title, hands over to tech for the lessons and returns when the R15 rider's stop succeeds.
 */
export const VO: VoCue[] = VO_LINES.map((l) => ({id: l.id, from: voStart(l.id), src: `audio/vo/${l.id}.wav`, durationInFrames: VO_TIMINGS[l.id].durationFrames + 2, volume: 1}));

const BAR = 61.0169; // frames at 118 BPM; the files start on a downbeat
const DUCK = 0.355;
const VOL = 0.42;
const M = (file: string, from: number, to: number, offset: number, fadeIn: number, fadeOut: number, volume = VOL): MusicCue => ({from: Math.round(from), to: Math.round(to), src: `audio/music/${file}.wav`, volume, offset: Math.round(offset), fadeIn, fadeOut, duck: DUCK});

const A = BAR * 4; // section A
const T0 = TITLE.hit; // a bar line lands on the 101 slam
const barAfter = (f: number) => T0 + Math.ceil((f - T0) / BAR) * BAR;
const TECH = barAfter(SCENES.distance.from);
const TECH2 = barAfter(SCENES.abs.from - 20);
const WIN = at('practice', PR.STOP);
const RESOLVE = END_LOGO - 122.03;

export const MUSIC: MusicCue[] = [
  {from: 0, to: EP04_DURATION, src: 'audio/sfx/outdoor_ambience_loop.wav', volume: 0.18, kind: 'ambience', loop: true, fadeIn: 6, fadeOut: 24},
  M('ep04_groove', 0, at('reality', REAL.FREEZE), 0, 0, 1),
  M('ep04_groove', T0, TECH + 16, A, 0, 16),
  M('ep04_tech', TECH, TECH2 + 8, A + TECH - T0, 16, 8),
  M('ep04_tech', TECH2, WIN + 6, A, 8, 6),
  M('ep04_groove', WIN, RESOLVE + 40, BAR * 12, 2, 40),
  M('ep04_resolve', RESOLVE, EP04_DURATION, 0, 20, 12, 0.55),
];

export const SFX_GLOBAL: SfxCue[] = [
  sfx('whoosh_short', TITLE.at + 2, 0.3),
  sfx('bass_impact', TITLE.hit, 0.45),
  sfx('action_impact', TITLE.sub, 0.25),
  sfx('whoosh_short', TITLE.out, 0.2),
  sfx('bass_impact', END.card + 10, 0.3),
  sfx('r4ge_impact', END_LOGO, 0.35),
];
export const SFX_CUES: SfxCue[] = [...SFX_GLOBAL, ...SFX_reality, ...SFX_distance, ...SFX_speed, ...SFX_load, ...SFX_hero, ...SFX_abs, ...SFX_mistakes, ...SFX_practice];
export const sfxFor = (_bgm: boolean): SfxCue[] => SFX_CUES;
export {B};
