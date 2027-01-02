import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {AudioManager} from '../../audio/AudioManager';
import {COLORS} from '../../brand/tokens';
import {SCENES, SCENE_ORDER, type SceneKey} from './timeline';
import {MUSIC, VO, sfxFor} from './sound';
import {Ep04Overlays} from './Overlays';
import {S1Reality} from './scenes/S1Reality';
import {S2Distance} from './scenes/S2Distance';
import {S3Speed} from './scenes/S3Speed';
import {S4Load} from './scenes/S4Load';
import {S5Hero} from './scenes/S5Hero';
import {S6Abs} from './scenes/S6Abs';
import {S7Mistakes} from './scenes/S7Mistakes';
import {S8Practice} from './scenes/S8Practice';

export type Ep04Props = {bgm: boolean; captions: boolean; grain: boolean};
export const EP04_DEFAULTS: Ep04Props = {bgm: true, captions: true, grain: true};
export const GRADE = 'contrast(1.05) saturate(1.05)';

const SCENE_C: Record<SceneKey, React.FC> = {
  reality: S1Reality,
  distance: S2Distance,
  speed: S3Speed,
  load: S4Load,
  hero: S5Hero,
  abs: S6Abs,
  mistakes: S7Mistakes,
  practice: S8Practice,
};

/**
 * Episode 04 "Everyone Can Accelerate. Can You Stop?". Timing: ./timeline.ts (real take
 * lengths), overlays: ./cues.ts + ./Overlays.tsx, sound: ./sound.ts + ./sfx/<scene>.ts.
 */
export const Episode04: React.FC<Ep04Props> = (props) => (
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
    <Ep04Overlays captions={props.captions} grain={props.grain} />
    <AudioManager sfx={sfxFor(props.bgm)} music={props.bgm ? MUSIC : MUSIC.filter((m) => m.kind === 'ambience')} vo={VO} bgm={props.bgm} />
  </AbsoluteFill>
);

/** Sound only (blank picture): renders the full mix in a minute or two, for alternative soundtracks. */
export const Episode04Audio: React.FC<Ep04Props> = ({bgm}) => (
  <AudioManager sfx={sfxFor(bgm)} music={bgm ? MUSIC : MUSIC.filter((m) => m.kind === 'ambience')} vo={VO} bgm={bgm} />
);
