import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {AudioManager} from '../../audio/AudioManager';
import {COLORS} from '../../brand/tokens';
import {SCENES, SCENE_ORDER, type SceneKey} from './timeline';
import {MUSIC, VO, sfxFor} from './sound';
import {Ep05Overlays} from './Overlays';
import {S1Why} from './scenes/S1Why';
import {S2How} from './scenes/S2How';
import {S3When} from './scenes/S3When';
import {S4Jerk} from './scenes/S4Jerk';
import {S5Fix} from './scenes/S5Fix';
import {S6Mistakes} from './scenes/S6Mistakes';
import {S7Practice} from './scenes/S7Practice';
import {S8Teaser} from './scenes/S8Teaser';

export type Ep05Props = {bgm: boolean; captions: boolean; grain: boolean};
export const EP05_DEFAULTS: Ep05Props = {bgm: true, captions: true, grain: true};
export const GRADE = 'contrast(1.05) saturate(1.05)';

const SCENE_C: Record<SceneKey, React.FC> = {
  why: S1Why,
  how: S2How,
  when: S3When,
  jerk: S4Jerk,
  fix: S5Fix,
  mistakes: S6Mistakes,
  practice: S7Practice,
  teaser: S8Teaser,
};

/**
 * Episode 05 "Engine Braking & Rev Matching". Timing: ./timeline.ts (real take
 * lengths), overlays: ./cues.ts + ./Overlays.tsx, sound: ./sound.ts + ./sfx/<scene>.ts.
 */
export const Episode05: React.FC<Ep05Props> = (props) => (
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
    <Ep05Overlays captions={props.captions} grain={props.grain} />
    <AudioManager sfx={sfxFor(props.bgm)} music={props.bgm ? MUSIC : MUSIC.filter((m) => m.kind === 'ambience')} vo={VO} bgm={props.bgm} />
  </AbsoluteFill>
);

/** Sound only (blank picture): renders the full mix in a minute or two, for alternative soundtracks. */
export const Episode05Audio: React.FC<Ep05Props> = ({bgm}) => (
  <AudioManager sfx={sfxFor(bgm)} music={bgm ? MUSIC : MUSIC.filter((m) => m.kind === 'ambience')} vo={VO} bgm={bgm} />
);
