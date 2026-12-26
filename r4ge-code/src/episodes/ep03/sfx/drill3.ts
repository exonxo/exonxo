import {sfx, type SfxCue} from '../../../audio/AudioManager';
import {brakingTiming} from '../../../components/hud/ep03/BrakingDemonstration';
import {at} from '../timeline';
import {D3, D3_SHOTS} from '../scenes/S6Drill3';

/** Scene SFX for 'drill3' (GLOBAL frames; built with sfx() + at('drill3', localFrame)). */
const g = (l: number) => at('drill3', l);
const {BRAKE_IN, BD, GR, CAP_STOP, PLAN_IN, PLAN_STOP, ROLL_AT, TAKE_AT, TAKE2_AT} = D3_SHOTS;
const {pavedStop, dirtStop} = brakingTiming(BD.rideAt, BD.brakeAt);

export const SFX_drill3: SfxCue[] = [
  // A — Captain idling at the start line; DRILL 03 slab; he rolls off
  sfx('engine_idle_single', g(0), 0.2, {duration: ROLL_AT + 4, loop: true, fadeOut: 6}),
  sfx('whoosh_dir', g(4), 0.4),
  sfx('engine_slow_roll_loop', g(ROLL_AT), 0.26, {duration: BRAKE_IN - ROLL_AT, loop: true, fadeOut: 8}),
  // C — STAY UPRIGHT ✓
  sfx('check_tick', g(D3.upright + 12), 0.4),
  // D — braking lanes: ✓ pavement stop, ✓ firm-dirt stop
  sfx('check_tick', g(pavedStop + 1), 0.4),
  sfx('check_tick', g(dirtStop + 1), 0.4),
  // E — grip budget: ✓ smooth squeeze, ✗ sudden grab
  sfx('check_tick', g(GR.smoothMarkAt + 1), 0.4),
  sfx('error_soft', g(GR.grabMarkAt), 0.26),
  // F — demo: Captain stops in the box; Plan repeats on firm dirt
  sfx('engine_slow_roll_loop', g(D3.demo.from - 2), 0.34, {duration: CAP_STOP - D3.demo.from + 2, loop: true, fadeOut: 10}),
  sfx('engine_idle_single', g(CAP_STOP), 0.2, {duration: PLAN_IN - CAP_STOP, loop: true, fadeOut: 4}),
  sfx('engine_slow_roll_loop', g(PLAN_IN), 0.34, {duration: PLAN_STOP - PLAN_IN, loop: true, fadeOut: 10}),
  sfx('dirt_roll_loop', g(PLAN_IN), 0.28, {duration: PLAN_STOP - PLAN_IN, loop: true, fadeOut: 8}),
  // G — BOTH BRAKES. / SMOOTH APPLICATION. + drill complete
  sfx('whoosh_dir', g(TAKE_AT - 3), 0.3),
  sfx('check_tick', g(TAKE_AT + 1), 0.42),
  sfx('check_tick', g(TAKE2_AT + 1), 0.42),
  sfx('completion_chime', g(PLAN_STOP + 1), 0.34),
];
