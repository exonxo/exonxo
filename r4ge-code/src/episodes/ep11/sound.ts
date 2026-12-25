import {type MusicCue, type SfxCue, type VoCue} from '../../audio/AudioManager';
import {VO_LINES, VO_TIMINGS, voStart} from './timeline';

/** Ep11 sound map (first pass: the voice only; beds and effects are added once the scenes are in). */
export const VO: VoCue[] = VO_LINES.map((l) => ({id: l.id, from: voStart(l.id), src: `audio/vo/${l.id}.wav`, durationInFrames: VO_TIMINGS[l.id].durationFrames + 2}));
export const MUSIC: MusicCue[] = [];
export const SFX_CUES: SfxCue[] = [];
