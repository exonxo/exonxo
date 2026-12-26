import {sfx, type MusicCue, type SfxCue, type VoCue} from '../../audio/AudioManager';
import {OUTRO_LOGO_HIT} from '../../components/hud/R4GEOutro';
import {SH} from './scenes/SHook';
import {at} from './timeline';

/**
 * Sound map. Every cue is pinned to a scene beat so retiming moves the sound with it.
 * VO: fill in once scripts/gen_vo.py has written public/audio/vo/<id>.wav, e.g.
 *   VO_LINES.map((l) => ({id: l.id, from: voStart(l.id), src: `audio/vo/${l.id}.wav`, durationInFrames: VO_TIMINGS[l.id].durationFrames + 2}))
 */
export const VO: VoCue[] = [];

export const SFX_CUES: SfxCue[] = [
  sfx('engine_group_ambience', 0, 0.45, {duration: at('hook', SH.headline), loop: true, fadeOut: 2}),
  sfx('bass_impact', at('hook', SH.headline), 0.7),
  sfx('r4ge_impact', at('outro', OUTRO_LOGO_HIT), 0.8),
];

export const MUSIC: MusicCue[] = [];
