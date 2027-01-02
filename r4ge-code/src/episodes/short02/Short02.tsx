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
import {All, Body, Follow, Grab, Hook, Practice, Steps} from './scenes/Shots';

export type Short02Props = {bgm: boolean};
export const SHORT02_DEFAULTS: Short02Props = {bgm: true};
const SCENE_C: Record<SceneKey, React.FC> = {hook: Hook, grab: Grab, steps: Steps, body: Body, follow: Follow, all: All, practice: Practice};
const Overlay: React.FC = () => { const f = useCurrentFrame(); return <><Vignette strength={0.18} inner={0.68} /><KineticCaptions frame={f} words={CAPTION_WORDS} y={1340} /><Grain frame={f} opacity={0.02} rate={2} /></>; };

/** Short 02 "How to stop fast": one lesson, the controlled emergency stop. No logo card; ends on the last action. */
export const Short02: React.FC<Short02Props> = ({bgm}) => (
  <AbsoluteFill style={{background: COLORS.bg}}>
    <SvgDefs />
    <AbsoluteFill style={{filter: 'contrast(1.05) saturate(1.05)'}}>
      {SCENE_ORDER.map((k) => { const C = SCENE_C[k]; return <Sequence key={k} name={k} from={SCENES[k].from} durationInFrames={SCENES[k].dur}><C /></Sequence>; })}
    </AbsoluteFill>
    <Overlay />
    <Short02Audio bgm={bgm} />
  </AbsoluteFill>
);
export const Short02Audio: React.FC<Short02Props> = ({bgm}) => <AudioManager sfx={SFX_CUES} music={bgm ? MUSIC : MUSIC.filter((m) => m.kind === 'ambience')} vo={VO} bgm={bgm} />;
