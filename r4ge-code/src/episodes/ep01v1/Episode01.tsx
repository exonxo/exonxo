import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {Grain} from '../../components/fx/Grain';
import {Vignette} from '../../components/fx/Vignette';
import {KineticCaptions} from '../../components/hud/KineticCaptions';
import {AudioManager} from '../../audio/AudioManager';
import {COLORS} from '../../brand/tokens';
import {SCENES} from './timeline';
import {CAPTION_WORDS} from './captions';
import {MUSIC, SFX_CUES, VO} from './sound';
import {S1Hook} from './scenes/S1Hook';
import {S2Reality} from './scenes/S2Reality';
import {S3Space} from './scenes/S3Space';
import {S4Furious} from './scenes/S4Furious';
import {S5Aura} from './scenes/S5Aura';
import {S6Signature} from './scenes/S6Signature';
import {S7Outro} from './scenes/S7Outro';

export type Ep01Props = {bgm: boolean; captions: boolean; grain: boolean};
export const EP01_DEFAULTS: Ep01Props = {bgm: true, captions: true, grain: true};

/** Light cinematic grade: a touch of contrast. (v2.1: no desaturation; it read as vintage.) */
export const GRADE = 'contrast(1.06) saturate(1.04)';

const SCENE_LIST: [keyof typeof SCENES, React.FC][] = [
  ['hook', S1Hook],
  ['reality', S2Reality],
  ['space', S3Space],
  ['furious', S4Furious],
  ['aura', S5Aura],
  ['signature', S6Signature],
  ['outro', S7Outro],
];

const Overlays: React.FC<Ep01Props> = ({captions, grain}) => {
  const f = useCurrentFrame();
  return (
    <>
      <Vignette strength={0.42} inner={0.55} />
      {captions && <KineticCaptions frame={f} words={CAPTION_WORDS} y={1340} />}
      {grain && <Grain frame={f} opacity={0.025} rate={2} />}
    </>
  );
};

export const Episode01: React.FC<Ep01Props> = (props) => (
  <AbsoluteFill style={{background: COLORS.bg}}>
    <SvgDefs />
    {/* v2 premium grade on the story scenes (the outro keeps exact brand colours) */}
    <AbsoluteFill style={{filter: GRADE}}>
      {SCENE_LIST.filter(([key]) => key !== 'outro').map(([key, C]) => (
        <Sequence key={key} name={key} from={SCENES[key].from} durationInFrames={SCENES[key].dur}>
          <C />
        </Sequence>
      ))}
    </AbsoluteFill>
    <Sequence name="outro" from={SCENES.outro.from} durationInFrames={SCENES.outro.dur}>
      <S7Outro />
    </Sequence>
    <Overlays {...props} />
    <AudioManager sfx={SFX_CUES} music={MUSIC} vo={VO} bgm={props.bgm} />
  </AbsoluteFill>
);
