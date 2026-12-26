import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HighwaySide, HIGHWAY} from '../../../components/env/HighwaySide';
import {MotoRider} from '../../../components/moto';
import {BRO, CAPTAIN} from '../../../components/characters/looks';
import {Headline} from '../../../components/hud/Headline';
import {EpisodeCard} from '../../../components/hud/EpisodeCard';
import {HeadlineScrim, Place} from '../../ep01/scenes/common';
import {ramp} from '../../../lib/anim';

/** Beats (local frames), shared with sound.ts so SFX move with the picture. */
export const SH = {headline: 20} as const;

/** Example hook: Bro + Captain on the NH16 highway, episode title within the first second. */
export const SHook: React.FC = () => {
  const f = useCurrentFrame();
  const fs = HIGHWAY.pxPerCm * HIGHWAY.farScale;
  return (
    <AbsoluteFill>
      <HighwaySide frame={f} scroll={f * 95} time="morning" dhabaSign={false}>
        <Place x={640} y={HIGHWAY.laneY.far} s={fs}>
          <MotoRider variant="ronin" look={CAPTAIN} frame={f} speed={60} motionBlur />
        </Place>
        <Place x={70} y={HIGHWAY.laneY.near} s={3.6}>
          <MotoRider variant="sport" look={BRO} frame={f} speed={60} motionBlur />
        </Place>
      </HighwaySide>
      <HeadlineScrim k={ramp(f, SH.headline - 6, SH.headline)} top={210} height={520} />
      <Headline frame={f - SH.headline} lines={['EPISODE TITLE', 'GOES HERE']} highlight={[1]} y={450} maxSize={120} burst="none" />
      <EpisodeCard frame={f} episode="XX" exitAt={SH.headline - 6} />
    </AbsoluteFill>
  );
};
