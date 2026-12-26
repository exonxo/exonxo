import {sfx, type SfxCue} from '../../../audio/AudioManager';
import {at} from '../timeline';
import {D8, D8_EDGE} from '../scenes/S8Trail';

/** Scene SFX for 'trail' (GLOBAL frames; built with sfx() + at('trail', localFrame)). Quiet under VO. */
const g = (l: number) => at('trail', l);

export const SFX_trail: SfxCue[] = [
  // A: over the broken lip he refused in the hook (front tyre, rear tyre), into the dirt
  sfx('engine_slow_roll_loop', g(0), 0.34, {duration: D8.stop - 40, loop: true, fadeOut: 14}),
  sfx('dry_percussion_hit', g(D8_EDGE.front), 0.2, {duration: 10, fadeOut: 6}),
  sfx('dry_percussion_hit', g(D8_EDGE.rear), 0.16, {duration: 10, fadeOut: 6}),
  sfx('gravel_roll_loop', g(D8_EDGE.rear), 0.26, {duration: D8.stop - D8_EDGE.rear, loop: true, fadeOut: 8}),
  // C: the stop on the music's downbeat, foot down; "Arre!"
  sfx('engine_stop_settle', g(D8.stop), 0.4),
  sfx('completion_chime', g(D8.stop + 2), 0.3),
  sfx('boots_dry_ground', g(D8.stop + 8), 0.22, {duration: 12, fadeOut: 4}),
  sfx('bubble_pop', g(D8.arre), 0.18),
  // E: "Better rider."
  sfx('whoosh_short', g(D8.better - 4), 0.18),
  sfx('check_tick', g(D8.better + 8), 0.28),
  // F: the crew claps
  sfx('group_cheer', g(D8.cheer + 3), 0.42, {duration: 34, fadeOut: 14}),
  // G: camera up, the focus locks, the shutter
  sfx('bubble_pop', g(D8.creator + 2), 0.16),
  sfx('check_tick', g(D8.lock), 0.3),
  sfx('camera_shutter', g(D8.snap), 0.6),
];
