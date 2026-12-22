import {sfx, type SfxCue} from '../../../audio/AudioManager';
import {at, B, type SceneKey} from '../timeline';
import {REAL} from '../scenes/S1Reality';
import {DIST} from '../scenes/S2Distance';
import {SPD} from '../scenes/S3Speed';
import {LD} from '../scenes/S4Load';
import {HERO} from '../scenes/S5Hero';
import {ABS} from '../scenes/S6Abs';
import {MIS} from '../scenes/S7Mistakes';
import {PR} from '../scenes/S8Practice';

/** Ep04 scene SFX in GLOBAL frames. All frames come from the scenes' own beat tables. */
const on = (s: SceneKey) => (l: number) => at(s, l);

const g1 = on('reality');
/** 1. Reality check: ambience, two bikes, late reaction, record scratch. */
export const SFX_reality: SfxCue[] = [
  sfx('engine_idle_single', g1(0), 0.13, {duration: REAL.EX, loop: true, fadeOut: 6}),
  sfx('comedic_perc', g1(B.reality.e4_c01_visor.from + 74), 0.32),
  sfx('whoosh_short', g1(REAL.EX), 0.26),
  sfx('engine_slow_roll_loop', g1(REAL.EX), 0.3, {duration: REAL.C_STOP - REAL.EX, loop: true, fadeOut: 14}),
  sfx('tyre_roll_loop', g1(REAL.EX), 0.3, {duration: REAL.FREEZE - REAL.EX, loop: true, fadeOut: 10}),
  sfx('signal_tick_1', g1(REAL.CUE), 0.4),
  sfx('brake_squeeze', g1(REAL.CUE + 10), 0.4),
  sfx('brake_squeeze', g1(REAL.R_BRAKE), 0.5),
  sfx('fork_compress', g1(REAL.R_BRAKE + 6), 0.4),
  sfx('hazard_soft', g1(REAL.R_BRAKE + 3), 0.24),
  sfx('record_scratch', g1(REAL.FREEZE), 0.55),
];

const g2 = on('distance');
const secTicks = [0, 1, 2, 3, 4].map((i) => sfx('timer_tick', g2(DIST.SEC0 + Math.round(((DIST.SEC1 + 14 - DIST.SEC0) * i) / 4)), 0.55));
/** 2. Stopping distance: stage ticks, the one-second stopwatch, 17 m. */
export const SFX_distance: SfxCue[] = [
  sfx('whoosh_short', g2(1), 0.24),
  sfx('signal_tick_1', g2(DIST.CUE_F), 0.35),
  sfx('ui_tick', g2(DIST.BRAIN_F), 0.34),
  sfx('ui_tick', g2(DIST.REACT_F), 0.34),
  sfx('brake_squeeze', g2(DIST.BRAKE_F), 0.36),
  sfx('check_tick', g2(DIST.STOP_F + 7), 0.36),
  sfx('whoosh_short', g2(DIST.CMP), 0.24),
  ...secTicks,
  sfx('distance_grow', g2(DIST.SEC1 + 14), 0.22),
  sfx('check_tick', g2(DIST.M), 0.4),
  sfx('whoosh_dir', g2(DIST.ALERT), 0.24),
];

const g3 = on('speed');
/** 3. Speed multiplier: the bar grows, the 4x lands. */
export const SFX_speed: SfxCue[] = [
  sfx('whoosh_short', g3(1), 0.24),
  sfx('speedo_tick', g3(SPD.BRAKE - 34), 0.3),
  sfx('distance_grow', g3(SPD.STOP), 0.3),
  sfx('bass_impact', g3(SPD.FOUR), 0.24),
  sfx('whoosh_short', g3(SPD.CAP), 0.22),
  sfx('error_soft', g3(SPD.X), 0.26),
];

const g4 = on('load');
/** 4. Load transfer: fork, load arrows, both brakes. */
export const SFX_load: SfxCue[] = [
  sfx('whoosh_short', g4(1), 0.24),
  sfx('tyre_roll_loop', g4(0), 0.2, {duration: LD.CMP, loop: true, fadeOut: 14}),
  sfx('brake_squeeze', g4(LD.BRAKE + 2), 0.36),
  sfx('fork_compress', g4(LD.BRAKE + 13), 0.55),
  sfx('ui_tick', g4(LD.MORE), 0.34),
  sfx('ui_tick', g4(LD.LESS), 0.34),
  sfx('whoosh_short', g4(LD.CMP), 0.22),
  sfx('error_soft', g4(LD.CMP + 11), 0.18),
  sfx('error_soft', g4(LD.CMP + 23), 0.18),
  sfx('confirm_chime', g4(B.load.both.from - 6), 0.26),
];

const g5 = on('hero');
/** 5. Hero stop: ride in, freeze, one sound per action, then the uninterrupted replay. No tyre screech. */
export const SFX_hero: SfxCue[] = [
  sfx('engine_slow_roll_loop', g5(0), 0.32, {duration: HERO.FREEZE, loop: true, fadeOut: 6}),
  sfx('tyre_roll_loop', g5(0), 0.36, {duration: HERO.FREEZE, loop: true, fadeOut: 6}),
  sfx('signal_tick_1', g5(HERO.CUE), 0.42),
  sfx('slowmo_in', g5(HERO.FREEZE + 4), 0.42),
  sfx('throttle_rolloff', g5(HERO.THR), 0.4),
  sfx('check_tick', g5(HERO.THR + 12), 0.3),
  sfx('brake_squeeze', g5(HERO.BOTH + 4), 0.5),
  sfx('fork_compress', g5(HERO.BOTH + 22), 0.42),
  sfx('clutch_click', g5(HERO.CLU + 8), 0.8),
  sfx('check_tick', g5(HERO.CLU + 26), 0.3),
  sfx('whoosh_short', g5(B.hero.e4_c11_body.from - 4), 0.2),
  sfx('ui_tick', g5(HERO.EYES + 12), 0.34),
  sfx('ui_tick', g5(HERO.KNEES + 12), 0.34),
  sfx('ui_tick', g5(HERO.ARMS + 12), 0.34),
  sfx('ui_tick', g5(HERO.UP + 12), 0.34),
  sfx('whoosh_short', g5(HERO.TL), 0.24),
  sfx('error_soft', g5(HERO.GRAB + 6), 0.24),
  sfx('error_soft', g5(HERO.STOMP + 6), 0.24),
  sfx('error_soft', g5(HERO.GEARS + 6), 0.24),
  sfx('slowmo_in', g5(HERO.RP + 8), 0.36),
  sfx('engine_slow_roll_loop', g5(HERO.RP), 0.22, {duration: HERO.RP_BRAKE - HERO.RP, loop: true, fadeOut: 6}),
  sfx('tyre_roll_loop', g5(HERO.RP), 0.34, {duration: HERO.RP_STOP - HERO.RP, loop: true, fadeOut: 30}),
  sfx('signal_tick_1', g5(HERO.RP_CUE), 0.4),
  sfx('throttle_rolloff', g5(HERO.RP_BRAKE + 1), 0.38),
  sfx('brake_squeeze', g5(HERO.RP_BRAKE + 8), 0.5),
  sfx('clutch_click', g5(HERO.RP_BRAKE + 18), 0.8),
  sfx('fork_compress', g5(HERO.RP_BRAKE + 24), 0.46),
  sfx('engine_stop_settle', g5(HERO.RP_STOP), 0.36),
  sfx('confirm_chime', g5(HERO.RP_STOP + 4), 0.32),
];

const g6 = on('abs');
/** 6. ABS: sensor blips, hydraulic modulation. */
export const SFX_abs: SfxCue[] = [
  sfx('whoosh_short', g6(1), 0.24),
  ...[0, 8, 16, 24].map((d) => sfx('sensor_tick', g6(ABS.SENSOR + d), 0.34)),
  sfx('hazard_soft', g6(ABS.LOCK + 8), 0.24),
  sfx('abs_modulate', g6(ABS.ACT), 0.42),
  sfx('confirm_chime', g6(ABS.ACT + 12), 0.2),
  sfx('whoosh_short', g6(ABS.CH), 0.22),
  sfx('ui_tick', g6(ABS.CH + 4), 0.3),
  sfx('ui_tick', g6(ABS.SINGLE + 10), 0.3),
  sfx('ui_tick', g6(ABS.DUAL + 4), 0.3),
  sfx('whoosh_short', g6(ABS.HOLD), 0.22),
  sfx('abs_modulate', g6(ABS.HOLD + 26), 0.3),
  sfx('check_tick', g6(ABS.HOLD + 24), 0.32),
  sfx('error_soft', g6(ABS.DONT + 8), 0.26),
  sfx('whoosh_short', g6(ABS.CAP), 0.22),
  sfx('bass_impact', g6(ABS.SYS), 0.2),
  sfx('bass_impact', g6(ABS.NOT), 0.26),
];

const g7 = on('mistakes');
/** 7. Mistakes: restrained error tone, confirmation tick, per pair. */
export const SFX_mistakes: SfxCue[] = ([[MIS.A, MIS.A2], [MIS.B, MIS.B2], [MIS.C, MIS.C2], [MIS.D, MIS.D2]] as const).flatMap(([a, b]) => [
  sfx('whoosh_short', g7(a), 0.22),
  sfx('error_soft', g7(a + 9), 0.24),
  sfx('check_tick', g7(b + 9), 0.38),
]);

const g8 = on('practice');
/** 8. Practice: a calm supervised stop, the callback. */
export const SFX_practice: SfxCue[] = [
  sfx('engine_slow_roll_loop', g8(0), 0.26, {duration: PR.BRAKE, loop: true, fadeOut: 8}),
  sfx('tyre_roll_loop', g8(0), 0.26, {duration: PR.STOP, loop: true, fadeOut: 20}),
  sfx('ui_tick', g8(PR.LOW), 0.3),
  sfx('ui_tick', g8(PR.SAFE), 0.3),
  sfx('ui_tick', g8(PR.SAFE + 37), 0.3),
  sfx('check_tick', g8(PR.BUILD + 3), 0.36),
  sfx('signal_tick_1', g8(PR.CUE), 0.4),
  sfx('throttle_rolloff', g8(PR.BRAKE), 0.36),
  sfx('brake_squeeze', g8(PR.BRAKE + 4), 0.46),
  sfx('clutch_click', g8(PR.BRAKE + 8), 0.7),
  sfx('engine_stop_settle', g8(PR.STOP), 0.36),
  sfx('completion_chime', g8(PR.STOP + 5), 0.36),
  sfx('comedic_perc', g8(PR.YES + 14), 0.34),
  sfx('ui_tick', g8(PR.TEASE + 4), 0.3),
  sfx('ui_tick', g8(PR.TEASE + 10), 0.3),
];
