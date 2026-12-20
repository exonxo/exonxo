import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {Grain} from '../../components/fx/Grain';
import {Vignette} from '../../components/fx/Vignette';
import {AudioManager} from '../../audio/AudioManager';
import {COLORS} from '../../brand/tokens';
import {GRADE} from '../ep01/Episode01';
import {SCENES} from './timeline';
import {MUSIC, SFX_CUES, VO} from './sound';
import {SHook} from './scenes/SHook';
import {SOutro} from './scenes/SOutro';

/**
 * Episode template: same overlays, grade and audio pipeline as Ep01.
 * Add KineticCaptions (see ep01/captions.ts) once real VO timings exist.
 */
export const EpisodeTemplate: React.FC<{bgm?: boolean}> = ({bgm = true}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <SvgDefs />
      <AbsoluteFill style={{filter: GRADE}}>
        <Sequence name="hook" from={SCENES.hook.from} durationInFrames={SCENES.hook.dur}>
          <SHook />
        </Sequence>
        {/* <Sequence name="lesson" ...> your lesson scene </Sequence> */}
      </AbsoluteFill>
      <Sequence name="outro" from={SCENES.outro.from} durationInFrames={SCENES.outro.dur}>
        <SOutro />
      </Sequence>
      <Vignette strength={0.42} inner={0.55} />
      <Grain frame={f} opacity={0.025} rate={2} />
      <AudioManager sfx={SFX_CUES} music={MUSIC} vo={VO} bgm={bgm} />
    </AbsoluteFill>
  );
};
