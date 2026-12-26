import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {Grain} from '../../components/fx/Grain';
import {Vignette} from '../../components/fx/Vignette';
import {KineticCaptions} from '../../components/hud/KineticCaptions';
import {AudioManager} from '../../audio/AudioManager';
import {COLORS} from '../../brand/tokens';
import {SCENES, type SceneKey} from './timeline';
import {CAPTION_WORDS} from './captions';
import {MUSIC, SFX_CUES, VO} from './sound';
import {S1Hook} from './scenes/S1Hook';
import {S2Crew} from './scenes/S2Crew';
import {S3Pace} from './scenes/S3Pace';
import {S4Stagger} from './scenes/S4Stagger';
import {S5Single} from './scenes/S5Single';
import {S6Signals} from './scenes/S6Signals';
import {S7Regroup} from './scenes/S7Regroup';
import {S8Outro} from './scenes/S8Outro';

export type Ep01Props = {bgm: boolean; captions: boolean; grain: boolean};
export const EP01_DEFAULTS: Ep01Props = {bgm: true, captions: true, grain: true};

/** Light grade: a touch of contrast (no desaturation; it read as vintage in v1 review). */
export const GRADE = 'contrast(1.06) saturate(1.04)';

const SCENE_LIST: [SceneKey, React.FC][] = [
  ['hook', S1Hook],
  ['crew', S2Crew],
  ['pace', S3Pace],
  ['stagger', S4Stagger],
  ['single', S5Single],
  ['signals', S6Signals],
  ['regroup', S7Regroup],
];

const Overlays: React.FC<Ep01Props> = ({captions, grain}) => {
  const f = useCurrentFrame();
  return (
    <>
      <Vignette strength={0.38} inner={0.58} />
      {captions && <KineticCaptions frame={f} words={CAPTION_WORDS} y={1340} />}
      {grain && <Grain frame={f} opacity={0.022} rate={2} />}
    </>
  );
};

/**
 * Episode 01 v2 "How to Actually Ride in a Group" (60 s). The previous cut ("Bro Thinks He's the
 * Main Character") is preserved as src/episodes/ep01v1 / composition Ep01V1.
 */
export const Episode01: React.FC<Ep01Props> = (props) => (
  <AbsoluteFill style={{background: COLORS.bg}}>
    <SvgDefs />
    <AbsoluteFill style={{filter: GRADE}}>
      {SCENE_LIST.map(([key, C]) => (
        <Sequence key={key} name={key} from={SCENES[key].from} durationInFrames={SCENES[key].dur}>
          <C />
        </Sequence>
      ))}
    </AbsoluteFill>
    {/* the outro keeps exact brand colours (no grade) */}
    <Sequence name="outro" from={SCENES.outro.from} durationInFrames={SCENES.outro.dur}>
      <S8Outro />
    </Sequence>
    <Overlays {...props} />
    <AudioManager sfx={SFX_CUES} music={MUSIC} vo={VO} bgm={props.bgm} />
  </AbsoluteFill>
);
