import {sfx, type SfxCue} from '../../../audio/AudioManager';
import {at, B, lWordOf} from '../timeline';

/** Scene SFX for 'know' (GLOBAL frames). Mirrors S2Know's beat maths. Quiet under VO. */
const K = B.know;
const L = (l: number) => at('know', l);
const w = (id: string, word: string) => lWordOf('know', id, word);
const wTYRES = w('e3_c03_know', 'TYRES');
const wLIMITS = w('e3_c03_know', 'LIMITS');
const wGEAR = w('e3_c04_gear', 'GEAR');
const wFLAT = w('e3_c04_gear', 'FLAT');
const tyresAt = wTYRES - 12;
const gapAt = w('e3_c03_know', 'GROUND') - 4;
const limitsAt = wLIMITS - 14;
const stopF = wLIMITS + 2;
const placeAt = w('e3_c04_gear', 'PICK') - 3;
const firmAt = w('e3_c04_gear', 'FIRM') - 8;
const END = K.check.from + K.check.len;
/** a Callout's ✓ lands 14 f after its `at` */
const MARK = 14;

export const SFX_know: SfxCue[] = [
  sfx('bubble_pop', L(K.e3_p02_classic.from + 22), 0.15), // ?
  // TYRES: the two tread insets
  sfx('whoosh_dir', L(tyresAt), 0.22),
  sfx('ui_tick', L(wTYRES - 1), 0.3),
  sfx('ui_tick', L(wTYRES + 7), 0.3),
  // GROUND CLEARANCE: LOW / HIGH
  sfx('ui_tick', L(gapAt + 8), 0.3),
  sfx('ui_tick', L(gapAt + 14), 0.3),
  // LIMITS: rolls up to where the easy trail ends, stops; ✓ behind, ✗ ahead
  sfx('engine_slow_roll_loop', L(limitsAt), 0.3, {duration: stopF - limitsAt + 3, loop: true, fadeOut: 5}),
  sfx('boots_dry_ground', L(stopF + 2), 0.25, {duration: 13, fadeOut: 4}),
  sfx('check_tick', L(wLIMITS - 8 + MARK), 0.4),
  sfx('error_soft', L(wLIMITS + 4 + MARK), 0.3),
  // GEAR: helmet, jacket, gloves, pants, boots
  ...[0, 1, 2, 3, 4].map((i) => sfx('check_tick', L(wGEAR - 22 + i * 5), 0.32)),
  sfx('confirm_chime', L(wGEAR + 2), 0.28),
  // SAFE PLACE → FIRM, FLAT GROUND: he trundles across the practice ground
  sfx('whoosh_dir', L(placeAt), 0.22),
  sfx('engine_slow_roll_loop', L(placeAt), 0.26, {duration: END - placeAt, loop: true, fadeOut: 10}),
  sfx('dirt_roll_loop', L(firmAt), 0.22, {duration: END - firmAt, loop: true, fadeOut: 10}),
  sfx('check_tick', L(w('e3_c04_gear', 'SAFE') - 6 + MARK), 0.4),
  sfx('check_tick', L(firmAt + 4 + MARK), 0.4),
  sfx('check_tick', L(wFLAT + 3), 0.4),
  // recap: BIKE ✓ GEAR ✓ GROUND ✓
  ...[0, 1, 2].map((i) => sfx('check_tick', L(K.check.from + 3 + i * 6), 0.5)),
];
