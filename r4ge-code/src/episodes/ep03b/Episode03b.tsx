import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {AudioManager} from '../../audio/AudioManager';
import {COLORS} from '../../brand/tokens';
import {SCENES, SCENE_ORDER, type SceneKey} from './timeline';
import {MUSIC, VO, sfxFor} from './sound';
import {Ep03Overlays} from './Overlays';
import {S1Hesitation} from './scenes/S1Hesitation';
import {S2Know} from './scenes/S2Know';
import {S3Body} from './scenes/S3Body';
import {S4Drill1} from './scenes/S4Drill1';
import {S5Drill2} from './scenes/S5Drill2';
import {S6Drill3} from './scenes/S6Drill3';
import {S7Terrain} from './scenes/S7Terrain';
import {S8Trail} from './scenes/S8Trail';

export type Ep03bProps = {bgm: boolean; captions: boolean; grain: boolean};
export const EP03B_DEFAULTS: Ep03bProps = {bgm: true, captions: true, grain: true};
export const GRADE = 'contrast(1.05) saturate(1.05)';

const SCENE_C: Record<SceneKey, React.FC> = {
  hesitation: S1Hesitation,
  know: S2Know,
  body: S3Body,
  drill1: S4Drill1,
  drill2: S5Drill2,
  drill3: S6Drill3,
  terrain: S7Terrain,
  trail: S8Trail,
};

/**
 * Episode 03 "Off-Roading 101: Start With the Bike You Own". Timing: ./timeline.ts (real take
 * lengths), overlays: ./cues.ts + ./Overlays.tsx, sound: ./sound.ts + ./sfx/<scene>.ts.
 */
export const Episode03b: React.FC<Ep03bProps> = (props) => (
  <AbsoluteFill style={{background: COLORS.bg}}>
    <SvgDefs />
    <AbsoluteFill style={{filter: GRADE}}>
      {SCENE_ORDER.map((key) => {
        const C = SCENE_C[key];
        return (
          <Sequence key={key} name={key} from={SCENES[key].from} durationInFrames={SCENES[key].dur}>
            <C />
          </Sequence>
        );
      })}
    </AbsoluteFill>
    <Ep03Overlays captions={props.captions} grain={props.grain} />
    <AudioManager sfx={sfxFor(props.bgm)} music={props.bgm ? MUSIC : MUSIC.filter((m) => m.kind === 'ambience')} vo={VO} bgm={props.bgm} />
  </AbsoluteFill>
);
