import {sfx, type SfxCue} from '../../../audio/AudioManager';
import {at, B} from '../timeline';
import {TRAIL_BEATS, TRAIL_SHOTS} from '../scenes/S8Trail';

/**
 * Scene SFX for 'trail' (GLOBAL frames via at('trail', local)). `at` = where the sound's peak lands.
 * The music build rises under the ride; its downbeat and the engine's settle both land on 'stop'.
 */
const g = (l: number) => at('trail', l);
const STOP = B.trail.stop;
const CHEER = B.trail.cheer;
/** the rolling loops hand over to engine_stop_settle's own slowing putter (it starts 60 f early) */
const ROLL_END = STOP.from - 44;

export const SFX_trail: SfxCue[] = [
  // the ride: slow single-cylinder putter + tyres on dry packed dirt
  sfx('engine_slow_roll_loop', g(0), 0.4, {duration: ROLL_END, loop: true, fadeOut: 16}),
  sfx('dirt_roll_loop', g(0), 0.28, {duration: ROLL_END, loop: true, fadeOut: 16}),
  // ✓ EYES UP · ✓ RELAXED
  ...TRAIL_BEATS.ticks.map((t) => sfx('check_tick', g(t), 0.36)),
  // Plan rolls to a gentle stop beside the Captain (sync = the suspension settle)
  sfx('engine_stop_settle', g(STOP.from), 0.5),
  // "Better rider." — a small ✓
  sfx('confirm_chime', g(TRAIL_BEATS.better + 10), 0.22),
  // the crew closes in and cheers (claps, no fists)
  sfx('boots_dry_ground', g(CHEER.from + 2), 0.3),
  sfx('group_cheer', g(CHEER.from + 1), 0.55),
  // "One photo!" → shutter
  sfx('camera_shutter', g(TRAIL_SHOTS.snap), 0.6),
];
