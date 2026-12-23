import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {AudioManager} from '../../audio/AudioManager';
import {COLORS} from '../../brand/tokens';
import {Grain} from '../../components/fx/Grain';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {Vignette} from '../../components/fx/Vignette';
import {KineticCaptions} from '../../components/hud/KineticCaptions';
import {CAPTION_WORDS} from './captions';
import {MUSIC, SFX_CUES, VO} from './sound';
import {SCENES, SCENE_ORDER, type SceneKey} from './timeline';
import {Again, Look, Open, Practice, Press, Roll, Save, Slow, Why} from './scenes/Scenes';

export type Episode06Props = {bgm: boolean};
export const EPISODE06_DEFAULTS: Episode06Props = {bgm: true};
const SCENE_C: Record<SceneKey, React.FC> = {open: Open, why: Why, slow: Slow, look: Look, press: Press, roll: Roll, save: Save, practice: Practice, again: Again};
const Overlay: React.FC = () => { const f = useCurrentFrame(); return <><Vignette strength={0.16} inner={0.7} /><KineticCaptions frame={f} words={CAPTION_WORDS} y={1440} /><Grain frame={f} opacity={0.02} rate={2} /></>; };

/** Ep06 "Cornering 101": the mistake in the first three seconds, four steps, the same corner again. */
export const Episode06: React.FC<Episode06Props> = ({bgm}) => (
  <AbsoluteFill style={{background: COLORS.bg}}>
    <SvgDefs />
    <AbsoluteFill style={{filter: 'contrast(1.04) saturate(1.05)'}}>
      {SCENE_ORDER.map((k) => { const C = SCENE_C[k]; return <Sequence key={k} name={k} from={SCENES[k].from} durationInFrames={SCENES[k].dur}><C /></Sequence>; })}
    </AbsoluteFill>
    <Overlay />
    <Episode06Audio bgm={bgm} />
  </AbsoluteFill>
);
export const Episode06Audio: React.FC<Episode06Props> = ({bgm}) => <AudioManager sfx={SFX_CUES} music={bgm ? MUSIC : MUSIC.filter((m) => m.kind === 'ambience')} vo={VO} bgm={bgm} />;
