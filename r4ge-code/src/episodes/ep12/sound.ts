import {sfx, type MusicCue, type SfxCue, type SfxName, type VoCue} from '../../audio/AudioManager';
import {OUTRO} from '../../components/hud/series';
import {CUES as ARGUE} from './scenes/Argue';
import {CUES as QUESTION} from './scenes/Question';
import {CUES as EARLIER} from './scenes/Earlier';
import {CUES as THREE} from './scenes/Three';
import {CUES as CENTRAL} from './scenes/Central';
import {CUES as STATES} from './scenes/States';
import {CUES as USES} from './scenes/Uses';
import {CUES as CHALLAN} from './scenes/Challan';
import {CUES as BACK} from './scenes/Back';
import {CUES as ROAST} from './scenes/Roast';
import {CUES as SUMMARY} from './scenes/Summary';
import {B, SCENES, VO_LINES, VO_TIMINGS, at, voStart, type SceneKey} from './timeline';

/** Ep12 sound map (first version; the sound pass fills MUSIC and KIND). */
export const VO: VoCue[] = VO_LINES.map((l) => ({id: l.id, from: voStart(l.id), src: `audio/vo/${l.id}.wav`, durationInFrames: VO_TIMINGS[l.id].durationFrames + 2}));
const OUTRO_FROM = at('summary', B.summary.outro.from);
export const MUSIC: MusicCue[] = [];
const KIND: Record<string, [SfxName, number, Partial<SfxCue>?]> = {};
const ALL: [SceneKey, {at: number; kind: string}[]][] = [['argue', ARGUE], ['question', QUESTION], ['earlier', EARLIER], ['three', THREE], ['central', CENTRAL], ['states', STATES], ['uses', USES], ['challan', CHALLAN], ['back', BACK], ['roast', ROAST], ['summary', SUMMARY]];
/** kinds a scene asked for that have no sound yet (must be empty) */
export const UNMAPPED = ALL.flatMap(([, l]) => l).filter((c) => !KIND[c.kind]).map((c) => c.kind);
export const SFX_CUES: SfxCue[] = [
  ...ALL.flatMap(([s, list]) => list.flatMap((c) => { const k = KIND[c.kind]; return k ? [sfx(k[0], at(s, c.at), k[1], k[2] ?? {})] : []; })),
  sfx('r4ge_sting', OUTRO_FROM + OUTRO.LOGO, 0.55),
];
void SCENES;
