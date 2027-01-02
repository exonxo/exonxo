import {sfx, type SfxCue} from '../../../audio/AudioManager';
import {at} from '../timeline';
import {D1, D1_SHOTS} from '../scenes/S4Drill1';

/** Scene SFX for 'drill1' (GLOBAL frames; built with sfx() + at('drill1', localFrame)). */
const g = (l: number) => at('drill1', l);
const {THROTTLE_IN, REPEAT_IN, DIRT_IN, DIRT_STOP, PLACE_AT, BAD_AT, GOOD_AT, TAKE_AT} = D1_SHOTS;

export const SFX_drill1: SfxCue[] = [
  // A: Plan already rolling into the corridor; the Captain sets the last cone; DRILL 01 slab
  sfx('engine_slow_roll_loop', g(0), 0.3, {duration: D1.tense.from, loop: true, fadeOut: 6}),
  sfx('whoosh_dir', g(3), 0.4),
  sfx('cone_place', g(PLACE_AT), 0.6),
  sfx('check_tick', g(D1.straight + 2), 0.32), // the straight line draws
  // B / C: throttle gauge, friction zone
  sfx('check_tick', g(THROTTLE_IN + 5), 0.3),
  sfx('check_tick', g(D1.clutch - 5), 0.34),
  // D: tense, surging (louder, uneven), ✗
  sfx('engine_slow_roll_loop', g(D1.tense.from), 0.46, {duration: D1.tense.len, loop: true, fadeOut: 5}),
  sfx('hazard_soft', g(D1.tense.from + 4), 0.24),
  sfx('error_soft', g(BAD_AT), 0.28),
  // E: stopped, the Captain calms him down
  sfx('engine_idle_single', g(D1.relax.from), 0.16, {duration: REPEAT_IN - D1.relax.from, loop: true, fadeOut: 6}),
  // F: the smooth repeat ✓
  sfx('engine_slow_roll_loop', g(REPEAT_IN), 0.3, {duration: DIRT_STOP - 40 - REPEAT_IN, loop: true, fadeOut: 14}),
  sfx('confirm_chime', g(GOOD_AT), 0.26),
  // G: onto firm dirt, stops in the box
  sfx('dirt_roll_loop', g(DIRT_IN), 0.26, {duration: DIRT_STOP - DIRT_IN, loop: true, fadeOut: 8}),
  sfx('engine_stop_settle', g(DIRT_STOP), 0.42),
  sfx('completion_chime', g(DIRT_STOP + 1), 0.34),
  // H: SMOOTH INPUTS.
  sfx('whoosh_dir', g(TAKE_AT - 3), 0.28),
  sfx('check_tick', g(TAKE_AT + 1), 0.4),
];
