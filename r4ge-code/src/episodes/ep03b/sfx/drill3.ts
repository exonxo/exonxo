import {sfx, type SfxCue} from '../../../audio/AudioManager';
import {at} from '../timeline';
import {D3_SHOTS} from '../scenes/S6Drill3';

/** Scene SFX for 'drill3' (GLOBAL frames; built with sfx() + at('drill3', localFrame)). */
const g = (l: number) => at('drill3', l);
const {CAP_STOP, INSETS_AT, GRAB_IN, GRAB_X, TAKE1_AT, P06_IN, STACK_IN, TAR_STOP, DIRT_STOP, SLIDE_AT, BOTH_OK, REAL_IN, PLAN_STOP, TAKE2_AT} = D3_SHOTS;

export const SFX_drill3: SfxCue[] = [
  // A: the Captain rolls in on the tarmac strip; DRILL 03 slab
  sfx('engine_slow_roll_loop', g(0), 0.3, {duration: CAP_STOP - 44, loop: true, fadeOut: 12}),
  sfx('whoosh_dir', g(3), 0.4),
  // lever + pedal insets pop on BOTH; the squeeze, the stop in the box ✓
  sfx('check_tick', g(INSETS_AT + 1), 0.34),
  sfx('engine_stop_settle', g(CAP_STOP), 0.42),
  sfx('confirm_chime', g(CAP_STOP + 2), 0.26),
  // DON'T GRAB: the aside inset, the lever snaps, the tyre locks ✗
  sfx('whoosh_short', g(GRAB_IN), 0.22),
  sfx('error_soft', g(GRAB_X), 0.28),
  // BOTH BRAKES.
  sfx('whoosh_dir', g(TAKE1_AT - 3), 0.28),
  sfx('check_tick', g(TAKE1_AT + 1), 0.4),
  // Plan at the dirt start line: "Same on dirt?"
  sfx('engine_idle_single', g(P06_IN), 0.16, {duration: STACK_IN - P06_IN, loop: true, fadeOut: 4}),
  // stacked lanes: same brake point; tarmac stops on the line ✓, dirt rolls past it (MORE ROOM)
  sfx('whoosh_short', g(STACK_IN), 0.26),
  sfx('engine_slow_roll_loop', g(STACK_IN), 0.24, {duration: DIRT_STOP - STACK_IN, loop: true, fadeOut: 10}),
  sfx('check_tick', g(TAR_STOP + 1), 0.34),
  sfx('hazard_soft', g(DIRT_STOP + 2), 0.26),
  // BRAKE EARLIER: the marker slides back, both stop on the line ✓
  sfx('whoosh_short', g(SLIDE_AT + 2), 0.3),
  sfx('confirm_chime', g(BOTH_OK + 1), 0.26),
  // Plan's real run on dirt: brakes at the earlier marker, stops in the box
  sfx('engine_slow_roll_loop', g(REAL_IN), 0.3, {duration: PLAN_STOP - 44 - REAL_IN, loop: true, fadeOut: 12}),
  sfx('dirt_roll_loop', g(REAL_IN), 0.26, {duration: PLAN_STOP - REAL_IN, loop: true, fadeOut: 8}),
  sfx('engine_stop_settle', g(PLAN_STOP), 0.42),
  sfx('completion_chime', g(PLAN_STOP + 1), 0.34),
  // BRAKE EARLIER ON DIRT.
  sfx('check_tick', g(TAKE2_AT + 1), 0.4),
];
