import {sfx, type SfxCue} from '../../../audio/AudioManager';
import {at, B, lWordOf} from '../timeline';

/** Scene SFX for 'body' (GLOBAL frames). Mirrors S3Body's beat maths. Quiet under VO. */
const Y = B.body;
const L = (l: number) => at('body', l);
const w = (id: string, word: string) => lWordOf('body', id, word);
const wLOOSE = w('e3_c05_loose', 'LOOSE');
const wFAR = w('e3_c05_loose', 'FAR');
const wKNEES = w('e3_c05_stand', 'KNEES');
const wELBOWS = w('e3_c05_stand', 'ELBOWS');
const twoAt = Y.e3_p04_stand.from - 4;
const END = Y.bump.from + Y.bump.len;
const hitAt = Y.bump.from + 1;
const REAR = 27; // frames from the front tyre to the rear tyre at walking pace
const MARK = 14;

export const SFX_body: SfxCue[] = [
  // Plan on the hardpack: ✗ locked arms → ✓ loose → ✓ eyes far ahead
  sfx('engine_slow_roll_loop', L(0), 0.24, {duration: twoAt + 2, loop: true, fadeOut: 8}),
  sfx('dirt_roll_loop', L(0), 0.18, {duration: twoAt + 2, loop: true, fadeOut: 8}),
  sfx('error_soft', L(4), 0.28),
  sfx('confirm_chime', L(wLOOSE + 3), 0.28),
  sfx('check_tick', L(wFAR - 1), 0.4),
  // the trail: Plan behind, the Creator up on the pegs
  sfx('whoosh_dir', L(twoAt), 0.2),
  sfx('engine_slow_roll_loop', L(twoAt), 0.28, {duration: END - twoAt, loop: true, fadeOut: 10}),
  sfx('dirt_roll_loop', L(twoAt), 0.2, {duration: END - twoAt, loop: true, fadeOut: 10}),
  sfx('bubble_pop', L(w('e3_p04_stand', 'STAND') - 4), 0.15), // ?
  sfx('ui_tick', L(Y.e3_c05_stand.from + 2 + 10), 0.3), // STAY SEATED
  sfx('check_tick', L(w('e3_c05_stand', 'ALLOWS') - 4 + MARK), 0.4), // CAN STAND
  sfx('check_tick', L(wKNEES - 5 + MARK), 0.35),
  sfx('check_tick', L(wELBOWS - 5 + MARK), 0.35),
  // the bump: front tyre, rear tyre, ✓
  sfx('dry_percussion_hit', L(hitAt + 3), 0.22),
  sfx('dry_percussion_hit', L(hitAt + 3 + REAR), 0.18),
  sfx('confirm_chime', L(hitAt + 16), 0.36),
];
