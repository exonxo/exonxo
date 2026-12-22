import {sfx, type SfxCue} from '../../../audio/AudioManager';
import {at} from '../timeline';
import {D2, D2_SHOTS} from '../scenes/S5Drill2';

/** Scene SFX for 'drill2' (GLOBAL frames; built with sfx() + at('drill2', localFrame)). */
const g = (l: number) => at('drill2', l);
const {FIG_IN, DRONE_IN, FIX_LOOK, KNOCK, TURN_OK} = D2_SHOTS;

export const SFX_drill2: SfxCue[] = [
  // A: drone, Plan rolls up to start the 8; DRILL 02 slab
  sfx('engine_slow_roll_loop', g(0), 0.3, {duration: DRONE_IN, loop: true, fadeOut: 8}),
  sfx('whoosh_dir', g(3), 0.4),
  sfx('whoosh_short', g(FIG_IN), 0.24),
  // B: the wide 8: label on LOOK, ✗ NOT AT THE CONE
  sfx('check_tick', g(D2.look + 2), 0.36),
  sfx('error_soft', g(D2.not + 4), 0.24),
  // C: the Creator's turn from above; his gaze snaps onto the cone
  sfx('engine_slow_roll_loop', g(DRONE_IN), 0.4, {duration: KNOCK + 4 - DRONE_IN, loop: true, fadeOut: 6}),
  sfx('hazard_soft', g(FIX_LOOK + 2), 0.28),
  // D: walking-pace nudge: the soft cone tips over (landing = sync), then the comic beat in the gap
  sfx('cone_fall', g(KNOCK + 10), 0.82),
  sfx('engine_idle_single', g(KNOCK + 4), 0.16, {duration: D2.k02.from - KNOCK - 4, loop: true, fadeOut: 10}),
  // realise: dead silence, one small pop for the dots; ba-dum only AFTER "…The cone."
  sfx('bubble_pop', g(D2.realise.from + 3), 0.18),
  sfx('comedic_perc', g(D2.k02b.from + D2.k02b.len - 17), 0.5),
  // H: Plan's wide turn + takeaways
  sfx('engine_slow_roll_loop', g(D2.planTurn.from), 0.4, {duration: D2.planTurn.len, loop: true, fadeOut: 6}),
  sfx('whoosh_dir', g(D2.planTurn.from + 1), 0.34),
  sfx('check_tick', g(D2.planTurn.from + 3), 0.44), // START WIDE.
  sfx('check_tick', g(D2.planTurn.from + 18), 0.44), // LOOK THROUGH THE TURN.
  sfx('confirm_chime', g(TURN_OK + 1), 0.28),
];
