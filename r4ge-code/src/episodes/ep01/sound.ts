import {type MusicCue, type SfxCue, type VoCue} from '../../audio/AudioManager';
import {VO_LINES, VO_TIMINGS, voStart} from './timeline';

export const VO: VoCue[] = VO_LINES.map((l) => ({
  id: l.id,
  from: voStart(l.id),
  src: `audio/vo/${l.id}.wav`,
  durationInFrames: VO_TIMINGS[l.id].durationFrames + 2,
  volume: 1,
}));

export const SFX_CUES: SfxCue[] = [];
export const MUSIC: MusicCue[] = [];
