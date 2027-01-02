import {sfx, type MusicCue, type SfxCue, type VoCue} from '../../audio/AudioManager';
import {HIT, M1_DURATION, SCENES, VO_LINES, at, lineLen, voStart, wordAt} from './timeline';

/** Sound map. The theme has its own silence written in (lid) and its drop on the first frame of `drop` (scripts/gen_audio_merch01.py). */
export const VO: VoCue[] = VO_LINES.map((l) => ({id: l.id, from: voStart(l.id), src: `audio/vo/${l.id}.wav`, durationInFrames: lineLen(l.id) + 2, volume: l.scene === 'open' ? 0.8 : 1}));
export const MUSIC: MusicCue[] = [
  {from: 0, to: M1_DURATION, src: 'audio/music/merch01_theme.wav', volume: 0.6, fadeIn: 0, fadeOut: 10, duck: 0.26},
  {from: 0, to: SCENES.drop.from, src: 'audio/sfx/morning_ambience.wav', volume: 0.14, kind: 'ambience', loop: true, fadeIn: 0, fadeOut: 4},
];
/** the version without music keeps a quiet street under the red stage, so that no part of the film is dead silent */
export const QUIET_BED: MusicCue = {from: SCENES.drop.from, to: M1_DURATION, src: 'audio/sfx/outdoor_ambience_loop.wav', volume: 0.12, kind: 'ambience', loop: true, fadeIn: 6, fadeOut: 14};
export const SFX_CUES: SfxCue[] = [
  sfx('motorcycle_arrival', at('arrive', 40), 0.34, {duration: 78, fadeOut: 12}),
  sfx('whoosh_short', at('arrive', wordAt('m1_c01_clatic', 1)), 0.2), sfx('dry_percussion_hit', at('arrive', wordAt('m1_c01_clatic', 1) + 2), 0.3),
  ...[2, 7, 12].map((f) => sfx('boots_dry_ground', at('box', f), 0.22, {duration: 12})), sfx('ep12_box', at('box', 4), 0.5),
  sfx('ep12_paper', at('open', HIT.lid + 2), 0.45), sfx('soft_chime', at('open', 14), 0.16),
  sfx('bass_impact', at('drop', 0), 0.42), sfx('group_cheer', at('drop', 34), 0.3), sfx('group_cheer', at('hero', HIT.close + 8), 0.16), sfx('whoosh_short', at('drop', 15), 0.18), sfx('whoosh_short', at('drop', 30), 0.18),
  sfx('whoosh_long', at('sleeve', 46), 0.2), sfx('ui_tick', at('sleeve', wordAt('m1_k01_dots', 4)), 0.3),
  sfx('ep12_cloth', at('hero', HIT.turn + 5), 0.4), sfx('deep_hit', at('hero', HIT.close), 0.3),
  ...[4, 16, 28, 40].map((f) => sfx('boots_dry_ground', at('order', f), 0.16, {duration: 10})), sfx('ep12_thud', at('order', HIT.bump), 0.4),
  sfx('bubble_pop', at('order', HIT.join), 0.35), sfx('bubble_pop', at('custom', HIT.handle), 0.35), sfx('r4ge_impact', at('card', 0), 0.36),
];
