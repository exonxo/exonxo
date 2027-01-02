import {sfx, type SfxCue} from '../../../audio/AudioManager';
import {at, B, lWordOf} from '../timeline';

/** Scene SFX for 'body' (GLOBAL frames; build with sfx() + at('body', localFrame)). Owned by the scene author. */
const BB = B.body;
const L = (l: number) => at('body', l);
const w = (word: string) => lWordOf('body', 'e3_c05_body', word);
// mirrors S3Body's beat maths
const SIT = w('SIT') - 2;
const IF = w('IF') - 4;
const BUMP0 = BB.bump.from - 4;
const HIT = BB.bump.from + 1;
const END = BB.hold.from + BB.hold.len;
const MARK = 14;

export const SFX_body: SfxCue[] = [
  // ✗ stiff (mark at 10) → ✓ relaxed (mark on ARMS)
  sfx('error_soft', L(10), 0.24),
  sfx('confirm_chime', L(w('ARMS') + 10), 0.22),
  // the Captain rolling on the smooth lane
  sfx('engine_slow_roll_loop', L(SIT), 0.3, {duration: IF - SIT + 4, loop: true, fadeOut: 4}),
  sfx('check_tick', L(w('SIT') + MARK), 0.4),
  // the easy trail: Plan + the Creator, then the Creator standing
  sfx('engine_slow_roll_loop', L(IF), 0.3, {duration: END - IF, loop: true, fadeOut: 12}),
  sfx('dirt_roll_loop', L(IF), 0.24, {duration: END - IF, loop: true, fadeOut: 12}),
  sfx('check_tick', L(w('ALLOWS') + MARK), 0.4),
  sfx('check_tick', L(w('KNEES') - 12 + MARK), 0.4),
  sfx('check_tick', L(w('ELBOWS') - 12 + MARK), 0.4),
  // the bump: suspension thump on each tyre, the ✓ as the knees and elbows soak it up
  sfx('boots_dry_ground', L(HIT + 4), 0.35, {duration: 10, fadeOut: 4}),
  sfx('confirm_chime', L(HIT + 6), 0.3),
  sfx('boots_dry_ground', L(HIT + 36), 0.3, {duration: 10, fadeOut: 4}),
  // RELAX · LOOK AHEAD · STAY BALANCED
  ...[13, 29, 45].map((d) => sfx('check_tick', L(HIT + d), 0.48)),
  sfx('whoosh_dir', L(BUMP0), 0.25),
];
