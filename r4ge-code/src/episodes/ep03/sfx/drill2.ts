import {sfx, type SfxCue} from '../../../audio/AudioManager';
import {at} from '../timeline';
import {D2, D2_SHOTS} from '../scenes/S5Drill2';

/** Scene SFX for 'drill2' (GLOBAL frames; built with sfx() + at('drill2', localFrame)). */
const g = (l: number) => at('drill2', l);
const {KNOCK, FIX_LOOK} = D2_SHOTS;

export const SFX_drill2: SfxCue[] = [
  // A — drone: Plan rolls up to start the 8; DRILL 02 slab
  sfx('engine_slow_roll_loop', g(0), 0.32, {duration: D2.c07.from + 2, loop: true, fadeOut: 8}),
  sfx('whoosh_dir', g(4), 0.4),
  // B — the wide 8 (diagram): label on LOOK, ✗ NOT AT THE CONE
  sfx('check_tick', g(D2.look + 2), 0.38),
  sfx('error_soft', g(D2.not + 12), 0.24),
  // C — Creator's turn from above; his gaze snaps onto the cone
  sfx('engine_slow_roll_loop', g(D2.path.from - 2), 0.4, {duration: KNOCK + 6 - D2.path.from, loop: true, fadeOut: 6}),
  sfx('hazard_soft', g(FIX_LOOK + 3), 0.28),
  // D — walking-pace nudge: the soft cone tips over (landing = sync), then the comic beat in the gap
  sfx('cone_fall', g(KNOCK + 10), 0.82),
  sfx('engine_idle_single', g(KNOCK + 4), 0.16, {duration: D2.k02.from - KNOCK - 4, loop: true, fadeOut: 10}),
  sfx('comedic_perc', g(D2.c08.from - 14), 0.42),
  // G — the disappointed look (no VO): restrained ba-dum
  sfx('comedic_perc', g(D2.lookB.from + 6), 0.5),
  // H — Plan's wide turn + takeaways
  sfx('engine_slow_roll_loop', g(D2.planTurn.from), 0.4, {duration: D2.planTurn.len, loop: true, fadeOut: 6}),
  sfx('whoosh_dir', g(D2.planTurn.from + 2), 0.35),
  sfx('check_tick', g(D2.planTurn.from + 4), 0.45), // START WIDE.
  sfx('check_tick', g(D2.planTurn.from + 27), 0.45), // LOOK THROUGH THE TURN.
  sfx('confirm_chime', g(D2.planTurn.from + 37), 0.28), // ✓ on the exit
];
