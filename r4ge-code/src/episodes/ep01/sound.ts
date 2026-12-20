import {sfx, type MusicCue, type SfxCue, type VoCue} from '../../audio/AudioManager';
import {S1} from './scenes/S1Hook';
import {S2} from './scenes/S2Crew';
import {S3} from './scenes/S3Pace';
import {S4} from './scenes/S4Stagger';
import {S5} from './scenes/S5Single';
import {S6} from './scenes/S6Signals';
import {S7} from './scenes/S7Regroup';
import {S8} from './scenes/S8Outro';
import {at, EP01_DURATION, SCENES, VO_LINES, VO_TIMINGS, voStart} from './timeline';

/**
 * Episode 01 v2 sound map. Every cue is pinned to a scene beat (S1..S8), so retiming a scene moves
 * its sound with it. `at` = frame where the sound's designed PEAK lands.
 * Brief rules: VO dominant; one consistent groove under everything (subtle ducking); a sound only
 * where it supports an action; UI sounds soft and consistent; ONE achievement sound.
 */
const A = at;

export const VO: VoCue[] = VO_LINES.map((l) => ({
  id: l.id,
  from: voStart(l.id),
  src: `audio/vo/${l.id}.wav`,
  durationInFrames: VO_TIMINGS[l.id].durationFrames + 2,
  volume: 1,
}));

export const SFX_CUES: SfxCue[] = [
  // ── S1 hook: engines, freeze, title ──────────────────────
  sfx('engine_group_ambience', 0, 0.4, {duration: S1.freeze, loop: true, fadeOut: 3}),
  sfx('camera_shutter', A('hook', S1.freeze + 1), 0.55),
  sfx('bass_impact', A('hook', S1.title + 4), 0.45),
  sfx('whoosh_short', A('hook', S1.whip + 4), 0.3),
  // ── S2 crew briefing ─────────────────────────────────────
  sfx('dhaba_ambience', A('crew', 0), 0.25, {duration: S2.whip + 10, loop: true, fadeOut: 8}),
  sfx('ui_tick', A('crew', S2.captain + 2), 0.45),
  sfx('ui_tick', A('crew', S2.sweep + 2), 0.45),
  sfx('whoosh_long', A('crew', S2.map + 4), 0.28),
  sfx('ui_tick', A('crew', S2.fuel + 2), 0.4),
  sfx('ui_tick', A('crew', S2.regroup + 2), 0.4),
  // (no chime on the pre-ride checklist: removed on client note "remove the chime sound on the intro")
  // ── S3 pace ──────────────────────────────────────────────
  sfx('engine_group_ambience', A('pace', 0), 0.28, {duration: SCENES.pace.dur, loop: true, fadeOut: 6}),
  ...S3.speedoTicks.map((f) => sfx('speedo_tick', A('pace', f), 0.5)),
  sfx('perc_fill', A('pace', S3.lap), 0.5),
  // ── S4 staggered ─────────────────────────────────────────
  sfx('whoosh_short', A('stagger', 2), 0.3),
  sfx('ui_tick', A('stagger', S4.crossAt), 0.4),
  sfx('ui_tick', A('stagger', S4.crossAt + 30), 0.45),
  sfx('ui_tick', A('stagger', S4.crossAt + 60), 0.5),
  sfx('soft_chime', A('stagger', S4.twoSec + 10), 0.32),
  // ── S5 single file ───────────────────────────────────────
  sfx('whoosh_short', A('single', 2), 0.3),
  sfx('whoosh_long', A('single', S5.morph + 20), 0.22),
  sfx('ui_tick', A('single', S5.two + 2), 0.4),
  sfx('soft_chime', A('single', S5.increase + 24), 0.3),
  // ── S6 hand signals: four consistent UI sounds ───────────
  ...S6.signals.map((f, i) => sfx((['signal_tick_1', 'signal_tick_2', 'signal_tick_3', 'signal_tick_4'] as const)[i], A('signals', f), 0.42)),
  // ── S7 don't chase / regroup ─────────────────────────────
  sfx('whoosh_long', A('regroup', S7.map), 0.26),
  sfx('ui_tick', A('regroup', S7.map + 10), 0.4),
  sfx('achievement_unlocked', A('regroup', S7.aura), 0.4), // the ONE achievement sound
  // ── S8 outro ─────────────────────────────────────────────
  sfx('camera_shutter', A('outro', S8.broCam + 1), 0.5),
  sfx('whoosh_short', A('outro', S8.crew - 3), 0.28),
  sfx('r4ge_sting', A('outro', S8.logo), 0.55),
  sfx('ui_tick', A('outro', S8.link), 0.4), // "LINK IN BIO" pill
];

/** groove_bed: 116 BPM, resolve hit on bar 29 at 58.9655 s (frame 1769 of the file), file 60.47 s long.
 *  The offset puts that resolve on "LINK in bio" (the last ask), which also lets the file run to the
 *  last frame. (Resolving on the logo instead would end the bed ~1 s early.) */
const GROOVE_OFFSET = Math.round(58.9655 * 30) - (SCENES.outro.from + S8.link);
export const MUSIC: MusicCue[] = [
  {from: 0, to: EP01_DURATION, src: 'audio/music/groove_bed.wav', volume: 0.4, duck: 0.45, offset: GROOVE_OFFSET, fadeIn: 1, fadeOut: 8},
];
