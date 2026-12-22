import {sfx, type SfxCue} from '../../../audio/AudioManager';
import {TEASER, TIP} from '../cues';
import {at, B, lWordOf} from '../timeline';

/** Scene SFX for 'hesitation' (GLOBAL frames). Mirrors S1Hesitation's beat maths. Quiet under VO. */
const H = B.hesitation;
const L = (l: number) => at('hesitation', l);
const w = (id: string, word: string) => lWordOf('hesitation', id, word);
const STOP_F = TEASER.open + 12; // Plan's tyre stops on the broken edge
const K0 = H.e3_k00_bought.from;
const C1 = H.e3_c01_skills.from;
const LIFT0 = C1 + 8;
const PARK1 = C1 + 56 + 12;

export const SFX_hesitation: SfxCue[] = [
  // cold open: the thud (the rewind whoosh is global)
  sfx('dry_percussion_hit', TEASER.tip, 0.55),
  sfx('deep_hit', TEASER.tip, 0.3, {duration: 16, fadeOut: 10}),
  // Plan rolls up, stops at the edge, foot down
  sfx('engine_slow_roll_loop', L(TEASER.open - 2), 0.32, {duration: STOP_F - TEASER.open + 6, loop: true, fadeOut: 6}),
  sfx('boots_dry_ground', L(STOP_F + 2), 0.3, {duration: 14, fadeOut: 4}),
  sfx('bubble_pop', L(STOP_F + 3), 0.18), // sweat mark
  sfx('comedic_perc', L(w('e3_p01_notadv', 'ADV') + 12), 0.3),
  sfx('whoosh_dir', L(w('e3_p01_notadv', "I'M") - 2), 0.2),
  // the Creator rolls past, onto the dirt
  sfx('engine_passby', L(K0 + 12), 0.26),
  sfx('dirt_roll_loop', L(K0 + 24), 0.2, {duration: TIP - 14 - L(K0 + 24), loop: true, fadeOut: 6}),
  sfx('bubble_pop', L(K0 + 8), 0.14), // sparkle
  // the tip-over: slow putter, foot dab, thud (the music stops dead here), dry ba-dum in the silence
  sfx('engine_slow_roll_loop', L(H.uturn.from - 2), 0.3, {duration: TIP - L(H.uturn.from - 2), loop: true, fadeOut: 3}),
  sfx('bubble_pop', TIP - 15, 0.22), // !
  sfx('boots_dry_ground', TIP - 16, 0.4, {duration: 13, fadeOut: 4}),
  sfx('dry_percussion_hit', TIP, 0.65),
  sfx('deep_hit', TIP, 0.34, {duration: 22, fadeOut: 14}),
  sfx('comedic_perc', TIP + 6, 0.36),
  // the Captain; behind him the Creator walks in, heaves it up, sets it on the stand
  sfx('bubble_pop', L(C1 - 5), 0.2), // …
  sfx('boots_dry_ground', L(LIFT0), 0.18, {duration: 34, fadeOut: 8}),
  sfx('cone_place', L(PARK1), 0.22),
  // "Okay, okay."
  sfx('bubble_pop', L(H.e3_p01b_point.from + 1), 0.16),
];
