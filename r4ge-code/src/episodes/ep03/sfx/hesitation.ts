import {sfx, type SfxCue} from '../../../audio/AudioManager';
import {at, B, lWordOf} from '../timeline';

/** Scene SFX for 'hesitation' (GLOBAL frames; build with sfx() + at('hesitation', localFrame)). Owned by the scene author. */
const H = B.hesitation;
const STOP = 14; // Plan's Classic stops at the dirt edge (S1Hesitation STOP_F)
const CUT = H.cut.from;
const DAB = H.dab.from;
const C01_END = H.e3_c01_see.from + H.e3_c01_see.len;
const L = (l: number) => at('hesitation', l);

export const SFX_hesitation: SfxCue[] = [
  // hook: the crew rolls up, Plan brakes to a stop right at the dirt edge, boot down, ba-dum
  sfx('engine_slow_roll_loop', L(0), 0.4, {duration: STOP + 4, loop: true, fadeOut: 5}),
  sfx('engine_stop_settle', L(STOP), 0.55),
  sfx('comedic_perc', L(STOP + 5), 0.5),
  sfx('engine_idle_single', L(STOP + 2), 0.15, {duration: CUT - STOP - 2, loop: true, fadeOut: 10}),
  // hard cut to the practice pad (overhead): Creator's slow, wobbly U-turn
  sfx('whoosh_dir', L(CUT), 0.4),
  sfx('engine_slow_roll_loop', L(CUT), 0.35, {duration: DAB - CUT + 2, loop: true, fadeOut: 3}),
  // the foot dab: boot slams down, the groove has just stopped dead
  sfx('boots_dry_ground', L(DAB + 1), 0.65, {duration: 12, fadeOut: 4}),
  sfx('comedic_perc', L(DAB + 3), 0.55),
  sfx('engine_idle_single', L(DAB + 2), 0.14, {duration: C01_END - DAB, loop: true, fadeOut: 12}),
  // "…adventure bike ✓ … riding skills ✗"
  sfx('check_tick', L(lWordOf('hesitation', 'e3_c01_see', 'BIKE') + 2), 0.45),
  sfx('error_soft', L(lWordOf('hesitation', 'e3_c01_see', 'RIDING') + 4), 0.22),
];
