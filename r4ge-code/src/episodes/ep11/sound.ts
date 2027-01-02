import {sfx, type MusicCue, type SfxCue, type SfxName, type VoCue} from '../../audio/AudioManager';
import {OUTRO} from '../../components/hud/series';
import {CUES_CARDS} from './scenes/Cards';
import {CUES_CLUTCH} from './scenes/Clutch';
import {CUES_GRIP} from './scenes/Grip';
import {CUES_REPLY} from './scenes/Reply';
import {CUES_RESEARCH} from './scenes/Research';
import {CUES_SAID} from './scenes/Said';
import {CUES_TECHNIQUE} from './scenes/Technique';
import {B, CARD_FROM, SCENES, VO_LINES, VO_TIMINGS, at, voStart, type SceneKey} from './timeline';

/**
 * Ep11 sound map (the client's brief): a low documentary bed (Ep04's sparse technical bed) under the whole lesson,
 * soft clicks as figures and labels land, the clutch lever, the engine note falling, the brakes, one restrained low
 * note on each answer and on the study's result. No screech. The Captain stays on top: the bed ducks under him.
 */
export const VO: VoCue[] = VO_LINES.map((l) => ({id: l.id, from: voStart(l.id), src: `audio/vo/${l.id}.wav`, durationInFrames: VO_TIMINGS[l.id].durationFrames + 2}));
const OUTRO_FROM = at('summary', B.summary.outro.from);
export const MUSIC: MusicCue[] = [
  {from: 6, to: CARD_FROM + 20, src: 'audio/music/ep04_tech.wav', volume: 0.2, fadeIn: 20, fadeOut: 20, duck: 0.4},
  {from: CARD_FROM + 6, to: OUTRO_FROM + OUTRO.PAGE1_OUT, src: 'audio/music/ep04_resolve.wav', volume: 0.2, fadeIn: 18, fadeOut: 20, duck: 0.4},
];

/** the scenes hand over {at (local frame), kind}; this is what each kind sounds like */
const KIND: Record<string, [SfxName, number, Partial<SfxCue>?]> = {
  whoosh: ['whoosh_short', 0.2], tick: ['ui_tick', 0.24], clutch: ['clutch_click', 0.4], rpm_drop: ['throttle_rolloff', 0.3], brake: ['brake_squeeze', 0.3, {duration: 20, fadeOut: 8}],
  bass: ['deep_hit', 0.26], done: ['confirm_chime', 0.22], strike: ['rubber_stamp', 0.2], page: ['whoosh_short', 0.16], notify: ['notification_ping', 0.26],
  roll: ['tyre_roll_loop', 0.16, {duration: 60, fadeOut: 20}],
};
const ALL: [SceneKey, {at: number; kind: string}[]][] = [['comments', CUES_CARDS.comments], ['claim1', CUES_SAID.claim1], ['clutch', CUES_CLUTCH], ['claim2', CUES_SAID.claim2], ['grip', CUES_GRIP], ['claim3', CUES_SAID.claim3], ['research', CUES_RESEARCH], ['technique', CUES_TECHNIQUE], ['handbooks', CUES_CARDS.handbooks], ['reply', CUES_REPLY], ['summary', CUES_CARDS.summary]];
/** kinds a scene asked for that have no sound yet (must be empty) */
export const UNMAPPED = ALL.flatMap(([, l]) => l).filter((c) => !KIND[c.kind]).map((c) => c.kind);
export const SFX_CUES: SfxCue[] = [
  ...ALL.flatMap(([s, list]) => list.flatMap((c) => { const k = KIND[c.kind]; return k ? [sfx(k[0], at(s, c.at), k[1], k[2] ?? {})] : []; })),
  sfx('r4ge_sting', OUTRO_FROM + OUTRO.LOGO, 0.55),
];
void SCENES;
