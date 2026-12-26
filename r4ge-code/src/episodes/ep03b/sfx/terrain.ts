import {sfx, type SfxCue} from '../../../audio/AudioManager';
import {at} from '../timeline';
import {D7, D7_SHOTS} from '../scenes/S7Terrain';

/** Scene SFX for 'terrain' (GLOBAL frames; built with sfx() + at('terrain', localFrame)). Quiet under VO. */
const g = (l: number) => at('terrain', l);
const {CLOSE_IN, STOP_IN, PAN_AT, NOTYET_AT, BACK_IN, FORCE_AT, RED_AT, OK_AT, STOP} = D7_SHOTS;

export const SFX_terrain: SfxCue[] = [
  // A: READ THE ROAD, rolling along the rough trail
  sfx('whoosh_dir', g(3), 0.36),
  sfx('engine_slow_roll_loop', g(0), 0.24, {duration: STOP_IN, loop: true, fadeOut: 6}),
  sfx('gravel_roll_loop', g(0), 0.18, {duration: STOP_IN, loop: true, fadeOut: 6}),
  sfx('check_tick', g(D7.ahead), 0.26), // the gaze line lands far ahead
  sfx('whoosh_short', g(CLOSE_IN), 0.18),
  // B: one soft warning per hazard, on its word
  sfx('hazard_soft', g(D7.gravel + 2), 0.24),
  sfx('hazard_soft', g(D7.ruts + 2), 0.24),
  sfx('hazard_soft', g(D7.potholes + 2), 0.24),
  // the line through the worst of it ✗, the firmer line ✓
  sfx('error_soft', g(RED_AT + 10), 0.24),
  sfx('confirm_chime', g(OK_AT + 1), 0.28),
  // C: NOT SURE? he stops short of the rough section
  sfx('bubble_pop', g(D7.not), 0.2),
  sfx('dirt_roll_loop', g(STOP_IN), 0.24, {duration: STOP - STOP_IN, loop: true, fadeOut: 6}),
  sfx('engine_stop_settle', g(STOP), 0.36),
  sfx('check_tick', g(D7.stop + 3), 0.32),
  sfx('whoosh_dir', g(PAN_AT + 4), 0.2),
  sfx('hazard_soft', g(NOTYET_AT + 1), 0.28),
  // D: turned back, riding out; DON'T FORCE IT.
  sfx('whoosh_short', g(BACK_IN), 0.24),
  sfx('engine_slow_roll_loop', g(BACK_IN), 0.28, {duration: D7.end - BACK_IN, loop: true, fadeOut: 5}),
  sfx('confirm_chime', g(D7.turn + 5), 0.24),
  sfx('whoosh_dir', g(FORCE_AT), 0.26),
  sfx('check_tick', g(FORCE_AT + 3), 0.36),
];
