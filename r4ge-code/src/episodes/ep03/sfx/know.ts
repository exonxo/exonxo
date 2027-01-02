import {sfx, type SfxCue} from '../../../audio/AudioManager';
import {at, B, lWordOf} from '../timeline';

/** Scene SFX for 'know' (GLOBAL frames; build with sfx() + at('know', localFrame)). Owned by the scene author. */
const K = B.know;
const L = (l: number) => at('know', l);
const w = (id: string, word: string) => lWordOf('know', id, word);
// mirrors S2Know's beat maths
const BOARD = w('e3_c03_basics', 'BUT') + 8;
const ERGO = Math.round((w('e3_c03_basics', "BIKE'S") + w('e3_c03_basics', 'LIMITS')) / 2);
const GEAR = K.e3_c04_gearup.from - 15;
const FIND = w('e3_c04_gearup', 'FIND');
const START = w('e3_c04_gearup', 'START') - 6;
const CHECK = K.check.from - 10;
/** a Callout's ✓ lands 14 f after its `at` */
const MARK = 14;

export const SFX_know: SfxCue[] = [
  // NO MODS NEEDED slab
  sfx('whoosh_dir', L(w('e3_c03_basics', 'MODIFICATIONS') + 2), 0.3),
  sfx('check_tick', L(w('e3_c03_basics', 'MODIFICATIONS') + 6), 0.45),
  // the capability board: in, then one soft tick per metric (TYRES → CLEARANCE → LIMITS)
  sfx('whoosh_dir', L(BOARD), 0.35),
  sfx('check_tick', L(w('e3_c03_basics', 'TYRES') - 2), 0.35),
  sfx('check_tick', L(w('e3_c03_basics', 'GROUND') - 2), 0.35),
  sfx('check_tick', L(ERGO), 0.35),
  // gear callouts: helmet, gloves, jacket, pants, boots
  ...[0, 1, 2, 3, 4].map((i) => sfx('check_tick', L(GEAR + 4 + i * 6 + MARK), 0.32)),
  // the practice ground, then Plan rolls onto the firm dirt
  sfx('whoosh_dir', L(FIND), 0.35),
  sfx('check_tick', L(w('e3_c04_gearup', 'SAFE') - 10 + MARK), 0.42),
  sfx('engine_slow_roll_loop', L(START), 0.32, {duration: CHECK - START + 6, loop: true, fadeOut: 10}),
  sfx('dirt_roll_loop', L(START + 22), 0.25, {duration: CHECK - START - 16, loop: true, fadeOut: 10}),
  sfx('check_tick', L(w('e3_c04_gearup', 'FIRM') - 12 + MARK), 0.42),
  // CHECK YOUR: one tick per row
  ...[12, 20, 28, 36].map((d) => sfx('check_tick', L(CHECK + d), 0.5)),
];
