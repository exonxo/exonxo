import {sfx, type SfxCue} from '../../../audio/AudioManager';
import {at} from '../timeline';
import {D1, D1_SHOTS} from '../scenes/S4Drill1';

/**
 * Scene SFX for 'drill1' (GLOBAL frames; built with sfx() + at('drill1', localFrame)).
 * The VO (c06) runs 54..301: engine beds stay low under it; tonal UI cues sit between words where possible.
 */
const g = (l: number) => at('drill1', l);
const {PLACE_AT, DIRT_IN, DIRT_STOP, TAKE_AT} = D1_SHOTS;

export const SFX_drill1: SfxCue[] = [
  // A — Plan idling at the start; the DRILL 01 slab slides in; the Captain sets a soft cone
  sfx('engine_idle_single', g(0), 0.16, {duration: D1.c06.from + 4, loop: true, fadeOut: 8}),
  sfx('whoosh_dir', g(4), 0.4),
  sfx('cone_place', g(PLACE_AT[0]), 0.6),
  // B–E — walking-pace putter under the c06 line (side shots + the top-down ride)
  sfx('engine_slow_roll_loop', g(D1.c06.from - 4), 0.22, {duration: D1.tense.from - D1.c06.from + 4, loop: true, fadeOut: 6}),
  sfx('check_tick', g(D1.friction + 2), 0.35), // FRICTION ZONE band lights
  sfx('error_soft', g(D1.sudden), 0.2), // ✗ SUDDEN INPUTS
  sfx('check_tick', g(D1.sudden + 4), 0.42), // ✓ SMOOTH INPUTS
  // F — tense run: snatchy putter, ✗ EYES DOWN
  sfx('engine_slow_roll_loop', g(D1.tense.from), 0.42, {duration: D1.tense.len, loop: true, fadeOut: 4}),
  sfx('error_soft', g(D1.tense.from + 17), 0.28),
  // G — relax: idle while the Captain gestures
  sfx('engine_idle_single', g(D1.relax.from), 0.18, {duration: D1.relax.len + 2, loop: true, fadeOut: 4}),
  // H — smooth repeat (✓ EYES UP), then firm dirt into the box
  sfx('engine_slow_roll_loop', g(D1.smooth.from), 0.36, {duration: DIRT_STOP - D1.smooth.from - 6, loop: true, fadeOut: 10}),
  sfx('confirm_chime', g(D1.smooth.from + 15), 0.26),
  sfx('dirt_roll_loop', g(DIRT_IN), 0.3, {duration: DIRT_STOP - DIRT_IN, loop: true, fadeOut: 8}),
  sfx('completion_chime', g(DIRT_STOP + 1), 0.34),
  // I — SMOOTH INPUTS. takeaway slam (lands as he settles in the box, just before the chime)
  sfx('whoosh_dir', g(TAKE_AT - 3), 0.3),
  sfx('check_tick', g(TAKE_AT + 1), 0.45),
];
