import {sfx, type MusicCue, type SfxCue, type VoCue} from '../../audio/AudioManager';
import {END, END_HIT, END_LOGO, TITLE} from './cues';
import {FIX, HOW, JERK, MIS, PRA, WHEN, WHY} from './maps';
import {EP05_DURATION, SCENES, VO_LINES, VO_TIMINGS, at, voEnd, voStart, type SceneKey} from './timeline';

/**
 * Ep05 sound map. VO first (everything ducks under it). `ep05_engine.wav` is generated from the SAME rpm
 * function that moves the tachometers (maps.ts -> scripts/ep05-engine.ts -> gen_audio_ep05.py), one file for
 * the whole episode, so pitch always equals picture. Music: the original 118 BPM pair from Ep04.
 */
export const VO: VoCue[] = VO_LINES.map((l) => ({id: l.id, from: voStart(l.id), src: `audio/vo/${l.id}.wav`, durationInFrames: VO_TIMINGS[l.id].durationFrames + 2, volume: 1}));

const BAR = 61.0169;
const DUCK = 0.33;
const M = (file: string, from: number, to: number, offset: number, fadeIn: number, fadeOut: number, volume = 0.4): MusicCue => ({from: Math.round(from), to: Math.round(to), src: `audio/music/${file}.wav`, volume, offset: Math.round(offset), fadeIn, fadeOut, duck: DUCK});
const g = (s: SceneKey) => (l: number) => at(s, l);
const T0 = TITLE.hit;
const A = BAR * 4;
const bar = (f: number) => T0 + Math.ceil((f - T0) / BAR) * BAR;
const TECH = bar(SCENES.how.from);
const TECH2 = bar(at('fix', FIX.VS) - 20);
const WIN = at('practice', PRA.OK);
const CUTOFF = voEnd('e5_c16_hardest') + 2;

export const MUSIC: MusicCue[] = [
  {from: 0, to: END.card, src: 'audio/sfx/outdoor_ambience_loop.wav', volume: 0.16, kind: 'ambience', loop: true, fadeIn: 6, fadeOut: 3},
  {from: 0, to: EP05_DURATION, src: 'audio/sfx/ep05_engine.wav', volume: 0.42, kind: 'ambience', duck: 0.42},
  M('ep04_groove', 0, at('why', WHY.FREEZE), 0, 0, 1),
  M('ep04_groove', T0, TECH + 16, A, 0, 16),
  M('ep04_tech', TECH, TECH2 + 8, A + TECH - T0, 16, 8, 0.36),
  M('ep04_tech', TECH2, WIN + 6, A, 8, 6, 0.36),
  M('ep04_groove', WIN, CUTOFF, BAR * 12, 2, 2),
  M('ep04_resolve', END_LOGO - 122.03, EP05_DURATION, 0, 30, 12, 0.5),
];

const g1 = g('why');
const g2 = g('how');
const g3 = g('when');
const g4 = g('jerk');
const g5 = g('fix');
const g6 = g('mistakes');
const g7 = g('practice');
const shift = (o: (l: number) => number, clu: number, sel: number): SfxCue[] => [sfx('clutch_click', o(clu), 0.75), sfx('gear_click', o(sel), 0.5)];

export const SFX_CUES: SfxCue[] = [
  // 1 why: idle, mismatched downshift, clunk, freeze, title
  sfx('engine_idle_single', g1(0), 0.12, {duration: WHY.DEMO, loop: true, fadeOut: 6}),
  sfx('whoosh_short', g1(WHY.DEMO), 0.24),
  ...shift(g1, WHY.DEMO + 22, WHY.DEMO + 36),
  sfx('drivetrain_clunk', g1(WHY.JERK), 0.5),
  sfx('record_scratch', g1(WHY.FREEZE), 0.45),
  sfx('comedic_perc', g1(WHY.C01 - 6), 0.3),
  sfx('whoosh_short', TITLE.at + 2, 0.3),
  sfx('bass_impact', TITLE.hit, 0.45),
  sfx('whoosh_short', TITLE.out, 0.2),
  // 2 how
  sfx('whoosh_short', g2(1), 0.22),
  sfx('throttle_rolloff', g2(HOW.CLOSE + 2), 0.36),
  sfx('ui_tick', g2(HOW.CLOSE + 6), 0.3),
  sfx('ui_tick', g2(HOW.GEAR + 4), 0.3),
  sfx('ui_tick', g2(HOW.CLU + 4), 0.3),
  sfx('whoosh_dir', g2(HOW.WHEEL), 0.26),
  sfx('ui_tick', g2(HOW.RES + 4), 0.28),
  sfx('ui_tick', g2(HOW.FRIC + 8), 0.28),
  sfx('check_tick', g2(HOW.NAME + 4), 0.32),
  sfx('clutch_click', g2(HOW.CUT + 5), 0.8),
  // 3 when
  ...[0, WHEN.DOWN, WHEN.BEND, WHEN.REAR].map((f) => sfx('whoosh_short', g3(f + 1), 0.22)),
  sfx('hazard_soft', g3(WHEN.LIGHT), 0.24),
  sfx('brake_squeeze', g3(WHEN.BRAKE), 0.36),
  sfx('check_tick', g3(WHEN.BRAKE + 4), 0.36),
  // 4 jerk
  sfx('whoosh_short', g4(1), 0.22),
  sfx('ui_tick', g4(8), 0.3),
  sfx('ui_tick', g4(JERK.R3 + 4), 0.3),
  sfx('confirm_chime', g4(JERK.HI + 4), 0.2),
  ...shift(g4, JERK.B + 10, JERK.REL + 4),
  sfx('drivetrain_clunk', g4(JERK.SNAP), 0.55),
  sfx('error_soft', g4(JERK.NAME), 0.24),
  // 5 fix
  sfx('whoosh_short', g5(1), 0.22),
  sfx('slowmo_in', g5(FIX.CLU - 8), 0.32),
  ...shift(g5, FIX.CLU + 14, FIX.GEAR + 2),
  sfx('ui_tick', g5(FIX.BLIP), 0.3),
  sfx('clutch_click', g5(FIX.REL + 4), 0.45),
  sfx('check_tick', g5(FIX.RP - 8), 0.34),
  sfx('whoosh_short', g5(FIX.RP), 0.22),
  ...shift(g5, FIX.RP0 + 32, FIX.RP0 + 42),
  sfx('confirm_chime', g5(FIX.RP1 - 16), 0.34),
  sfx('whoosh_short', g5(FIX.VS), 0.24),
  sfx('drivetrain_clunk', g5(FIX.VS0 + 66), 0.4),
  sfx('error_soft', g5(FIX.VS0 + 80), 0.2),
  sfx('check_tick', g5(FIX.VS0 + 86), 0.36),
  // 6 mistakes
  ...([[MIS.A, MIS.A2], [MIS.B, MIS.B2], [MIS.C, MIS.C2], [MIS.D, MIS.D2]] as const).flatMap(([a, b]) => [sfx('whoosh_short', g6(a), 0.22), sfx('error_soft', g6(a + 9), 0.22), sfx('check_tick', g6(b + 9), 0.36)]),
  sfx('bass_impact', g6(MIS.TAG), 0.24),
  // 7 practice
  sfx('clutch_click', g7(18), 0.5),
  sfx('clutch_click', g7(70), 0.5),
  sfx('whoosh_short', g7(PRA.RIDE), 0.22),
  sfx('ui_tick', g7(PRA.RIDE + 6), 0.28),
  sfx('ui_tick', g7(PRA.RIDE + 33), 0.28),
  sfx('check_tick', g7(PRA.SMO + 3), 0.32),
  ...shift(g7, PRA.T0 + 18, PRA.T0 + 25),
  sfx('completion_chime', g7(PRA.OK + 2), 0.36),
  // 8 teaser: music interruption, impact, sting
  sfx('music_stop', CUTOFF + 2, 0.3),
  sfx('bass_impact', END_HIT, 0.5),
  sfx('r4ge_impact', END_LOGO, 0.36),
];
export const sfxFor = (_bgm: boolean): SfxCue[] => SFX_CUES;
