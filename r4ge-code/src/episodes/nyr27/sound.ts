import {sfx, type MusicCue, type SfxCue, type VoCue} from '../../audio/AudioManager';
import {CUT, HIT, NYR_DURATION, SCENES, VO_LINES, VO_TIMINGS, at, voStart} from './timeline';

/**
 * Sound map. The voice stands at least 9 dB over everything else; engines and drums carry the rest. One theme runs through
 * the film and has its own dead stop written in (scripts/gen_audio_nyr27.py); in that gap only the engines idle, because
 * they lie on their own track.
 */
export const VO: VoCue[] = VO_LINES.map((l) => ({id: l.id, from: voStart(l.id), src: `audio/vo/${l.id}.wav`, durationInFrames: VO_TIMINGS[l.id].durationFrames + 2, volume: 1}));
const END = NYR_DURATION, T0 = at('crew', CUT.crew.line);
export const MUSIC: MusicCue[] = [
  {from: 0, to: END, src: 'audio/music/nyr27_theme.wav', volume: 0.62, fadeIn: 0, fadeOut: 14, duck: 0.19},
  {from: 0, to: END, src: 'audio/sfx/nyr27_engines.wav', volume: 0.42, kind: 'ambience', fadeIn: 0, fadeOut: 8, duck: 0.3},
  {from: SCENES.journey.from - 4, to: SCENES.meetup.from + 4, src: 'audio/sfx/ep10_wind.wav', volume: 0.12, kind: 'ambience', loop: true, fadeIn: 8, fadeOut: 8, duck: 0.4},
  {from: SCENES.end.from, to: END, src: 'audio/sfx/ep10_wind.wav', volume: 0.06, kind: 'ambience', loop: true, fadeIn: 8, fadeOut: 14},
];
export const SFX_CUES: SfxCue[] = [
  // the hook is heard from its first frames: three teeth of the strap, the key, the starter, the engine
  ...HIT.click.map((f, i) => sfx('nyr27_click', f, 0.62 + 0.1 * i)), sfx('ep08_strap', 1, 0.4), sfx('nyr27_breath', 16, 0.26),
  sfx('nyr27_ignition', HIT.ignition + 1, 0.62), sfx('nyr27_starter', HIT.starter, 0.44, {duration: 15}),
  ...HIT.lamps.map((f, i) => sfx('nyr27_lamp', f, i ? 0.11 : 0.36)), sfx('bass_impact', HIT.fire, 0.2),
  // getting ready
  ...HIT.pull.map((f) => sfx('ep08_strap', at('crew', f), 0.25)), sfx('boots_dry_ground', at('crew', HIT.boot), 0.26, {duration: 12}), sfx('nyr27_breath', at('crew', 14), 0.2),
  sfx('deep_hit', T0, 0.14), sfx('whoosh_short', SCENES.journey.from, 0.2),
  sfx('engine_passby', at('journey', CUT.journey.side + 4), 0.14),
  sfx('whoosh_short', SCENES.meetup.from, 0.14),
  // the stop, a breath in the quiet, and the hit the end card lands on
  sfx('nyr27_breath', at('invite', CUT.invite.stop + 9), 0.13),
  sfx('r4ge_impact', SCENES.end.from, 0.42), sfx('deep_hit', SCENES.end.from, 0.34), sfx('dry_percussion_hit', SCENES.join.from, 0.24),
];
