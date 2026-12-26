import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {BW_FILTER} from '../../components/fx/BrandTexture';
import {AudioManager} from '../../audio/AudioManager';
import {COLORS} from '../../brand/tokens';
import {SCENES, SCENE_ORDER, type SceneKey} from './timeline';
import {isFrozen} from './freeze';
import {END} from './cues';
import {MUSIC, VO, sfxFor} from './sound';
import {Ep02Overlays} from './Overlays';
import {S1Plan} from './scenes/S1Plan';
import {S2Latif} from './scenes/S2Latif';
import {S3Chaprii} from './scenes/S3Chaprii';
import {S4Creator} from './scenes/S4Creator';
import {S5Fix} from './scenes/S5Fix';
import {S6Nomad} from './scenes/S6Nomad';
import {S7Dhaba} from './scenes/S7Dhaba';

export type Ep02Props = {bgm: boolean; captions: boolean; grain: boolean};
export const EP02_DEFAULTS: Ep02Props = {bgm: true, captions: true, grain: true};

export const GRADE = 'contrast(1.06) saturate(1.04)';

const SCENE_C: Record<SceneKey, React.FC> = {plan: S1Plan, latif: S2Latif, chaprii: S3Chaprii, creator: S4Creator, fix: S5Fix, nomad: S6Nomad, dhaba: S7Dhaba};

/** The scenes, graded; B&W while an intro card (freeze) is up and on the final laugh freeze. */
const Picture: React.FC = () => {
  const f = useCurrentFrame();
  const bw = isFrozen(f) || f >= END.laugh;
  return (
    <AbsoluteFill style={{filter: bw ? BW_FILTER : GRADE}}>
      {SCENE_ORDER.map((key) => {
        const C = SCENE_C[key];
        return (
          <Sequence key={key} name={key} from={SCENES[key].from} durationInFrames={SCENES[key].dur}>
            <C />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * Episode 02 "Every Riding Group Has These 5 Guys" (90 s). One Sunday breakfast ride out of
 * Kolkata; the Captain narrates, the crew interrupts. Timing: ./timeline.ts (real take lengths),
 * gags/overlays: ./cues.ts, sound: ./sound.ts.
 */
export const Episode02: React.FC<Ep02Props> = (props) => (
  <AbsoluteFill style={{background: COLORS.bg}}>
    <SvgDefs />
    <Picture />
    <Ep02Overlays captions={props.captions} grain={props.grain} />
    <AudioManager sfx={sfxFor(props.bgm)} music={MUSIC} vo={VO} bgm={props.bgm} />
  </AbsoluteFill>
);
