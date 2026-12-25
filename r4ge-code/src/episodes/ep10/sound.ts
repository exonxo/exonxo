import type {MusicCue, SfxCue, VoCue} from '../../audio/AudioManager';
import {VO_LINES, VO_TIMINGS, voStart} from './timeline';

/** Ep10 sound map. Voices come from audio/vo/fx (Newbie's pitch, the phone speaker): scripts/ep10_vo_fx.py. */
export const VO: VoCue[] = VO_LINES.map((l) => ({id: l.id, from: voStart(l.id), src: `audio/vo/fx/${l.id}.wav`, durationInFrames: VO_TIMINGS[l.id].durationFrames + 2}));
export const MUSIC: MusicCue[] = [];
export const SFX_CUES: SfxCue[] = [];
