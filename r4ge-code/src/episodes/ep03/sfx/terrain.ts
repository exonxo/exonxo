import {sfx, type SfxCue} from '../../../audio/AudioManager';
import {at, B} from '../timeline';
import {TERRAIN_BEATS, TERRAIN_SHOTS} from '../scenes/S7Terrain';

/**
 * Scene SFX for 'terrain' (GLOBAL frames via at('terrain', local)). `at` = where the sound's peak lands.
 * Quiet under the Captain's VO; every cue sits on a picture event in S7Terrain.
 */
const T = TERRAIN_BEATS;
const g = (l: number) => at('terrain', l);
const C11 = B.terrain.e3_c11_unsure;
const HOLD = B.terrain.hold;

export const SFX_terrain: SfxCue[] = [
  // the overhead lands (the swell starts under the end of drill 03's hold)
  sfx('terrain_reveal', g(T.reveal + 10), 0.4),
  // cut behind Plan, looking down the trail
  sfx('whoosh_dir', g(TERRAIN_SHOTS.hazards), 0.14),
  // LOOSE ROCKS / RUTS / DEEP PATCHES: the ✗ lands 14 f after each callout starts
  ...T.hazard.map((h) => sfx('hazard_soft', g(h + 14), 0.32)),
  // ✓ the easier, firmer line · ✗ staring at the obstacle
  sfx('confirm_chime', g(T.green + 18), 0.32),
  sfx('error_soft', g(T.red + 18), 0.26),
  // 'choose': the attention cone locks onto the green line, the Classic rolls onto it
  sfx('whoosh_dir', g(T.pick + 4), 0.18),
  sfx('engine_slow_roll_loop', g(T.ride), 0.3, {duration: C11.from - T.ride, loop: true, fadeOut: 10}),
  // c11: stopped at the dirt edge, Plan's Classic idling behind the Captain
  sfx('engine_idle_single', g(C11.from), 0.14, {duration: HOLD.from + HOLD.len - C11.from, loop: true, fadeOut: 12}),
  // NO GOOD LINE? TURN BACK. (the U-turn arrow draws)
  sfx('whoosh_dir', g(T.inset + 10), 0.18),
  // DON'T FORCE IT.
  sfx('bass_impact', g(HOLD.from), 0.22),
];
