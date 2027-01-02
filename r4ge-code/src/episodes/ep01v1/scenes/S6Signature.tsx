import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {SignatureStage, STAGE} from '../../../components/env/SignatureStage';
import {Motorcycle} from '../../../components/moto';
import {RiderFront} from '../../../components/characters/RiderFront';
import {CAPTAIN} from '../../../components/characters/looks';
import {Headline} from '../../../components/hud/Headline';
import {COLORS} from '../../../brand/tokens';
import {EASE, ramp} from '../../../lib/anim';
import {local, voEnd, voStart} from '../timeline';
import {Cam, Place} from './common';

const L = (g: number) => local('signature', g);
export const S6 = {
  pause: L(voEnd('12_throttle')) + 4, // deliberate beat between the two lines: small helmet tilt
  headline: L(voEnd('13_ride')) + 4, // "DISCIPLINE OVER EGO." + deep hit
} as const;

const CAP_X = 790;

export const S6Signature: React.FC = () => {
  const f = useCurrentFrame();
  const s = STAGE.pxPerCm;
  const helmetY = STAGE.groundY - 172 * s;
  // Slow push toward the helmet, then settle when the headline lands.
  const push = 1 + ramp(f, 0, S6.headline, EASE.inOut) * 0.75;
  const tilt = ramp(f, S6.pause, S6.pause + 10, EASE.out) * 5 - ramp(f, L(voStart('13_ride')) + 20, L(voStart('13_ride')) + 34, EASE.inOut) * 5;
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <Cam s={push} fx={CAP_X} fy={helmetY + 60}>
        <SignatureStage frame={f} intensity={0.6 + ramp(f, 0, 40) * 0.4}>
          <Place x={40} y={STAGE.groundY} s={s * 0.92}>
            <Motorcycle variant="ronin" frame={0} headlight={false} />
          </Place>
          <Place x={CAP_X} y={STAGE.groundY} s={s}>
            <RiderFront look={CAPTAIN} frame={f} pose="idle" headTilt={tilt} lighting="rim-red" rimKey={0.55} />
          </Place>
        </SignatureStage>
      </Cam>
      <Headline frame={f - S6.headline} lines={['DISCIPLINE', 'OVER EGO.']} highlight={[1]} y={480} maxSize={130} burst="splat" />
    </AbsoluteFill>
  );
};
