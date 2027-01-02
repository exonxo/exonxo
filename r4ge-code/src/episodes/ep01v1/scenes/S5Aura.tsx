import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {TopDownRoad, topDownHeading, topDownLaneX} from '../../../components/env/TopDownRoad';
import {GhatRoad, GHAT} from '../../../components/env/GhatRoad';
import {MotoRider, MotoTopDown, BIKE} from '../../../components/moto';
import {BRO, CAPTAIN, RIDER_ADV, RIDER_TOUR, RiderLook} from '../../../components/characters/looks';
import {HudLabel} from '../../../components/hud/Label';
import {Headline} from '../../../components/hud/Headline';
import {CinematicTransition} from '../../../components/hud/CinematicTransition';
import {COLORS} from '../../../brand/tokens';
import {EASE, noise1, ramp} from '../../../lib/anim';
import {local, voWord} from '../timeline';
import {Cam, Place, toPx} from './common';
import type {BikeVariant} from '../../../components/moto';

const L = (g: number) => local('aura', g);
export const S5 = {
  chipSpacing: 26,
  chipStagger: 60,
  ghat: L(voWord('11_predictably', 0)) - 8, // cut to the ghat road as the answer starts
  chipPredictable: L(voWord('11_predictably', 1)),
  chipRespect: L(voWord('11_predictably', 2)),
  chipBoys: L(voWord('11_predictably', 6)),
  headline: L(voWord('11_predictably', 10)) + 10,
} as const;

// Gentle sweeper only: MSF says go single file for real corners.
const CURVE = 0.25;
const FORMATION: {variant: BikeVariant; look: RiderLook; frac: number; y: number}[] = [
  // Staggered: 1 s to the diagonal rider, 2 s to the rider in the same track. Bikes drawn at 0.72 scale so
  // the gaps keep the same proportion as the S3 lesson (tyre gap ≥ 2.4 bike lengths in the same track).
  {variant: 'ronin', look: CAPTAIN, frac: 0.67, y: 342}, // lead, right third (toward centre line)
  {variant: 'himalayan', look: RIDER_ADV, frac: 0.33, y: 642}, // 1 s diagonal
  {variant: 'sport', look: BRO, frac: 0.67, y: 942}, // 2 s behind the leader, same track
  {variant: 'ktm390adv', look: RIDER_TOUR, frac: 0.33, y: 1242}, // sweep rider
];
const AERIAL_BIKE_SCALE = 0.72;

const Aerial: React.FC<{f: number}> = ({f}) => {
  const rot = -7 + ramp(f, 0, S5.ghat, EASE.inOut) * 10;
  const zoom = 1.12 + ramp(f, 0, S5.ghat, EASE.inOut) * 0.12;
  return (
    <Cam s={zoom} r={rot} fx={540} fy={860}>
      <TopDownRoad frame={f} scroll={f * 18} time="golden" curve={CURVE}>
        {FORMATION.map((b, i) => (
          <Place key={i} x={topDownLaneX('our', b.frac, b.y, CURVE) + noise1(f / 24, i) * 3} y={b.y} s={AERIAL_BIKE_SCALE} rot={topDownHeading(b.y, CURVE)}>
            <MotoTopDown variant={b.variant} look={b.look} frame={f} />
          </Place>
        ))}
      </TopDownRoad>
    </Cam>
  );
};

const CAP = {x: 520, g: GHAT.groundY - 40, s: 2.35};
const BRO_P = {x: 60, g: GHAT.groundY + 45, s: 2.6};

const Ghat: React.FC<{f: number}> = ({f}) => {
  const mirrorCheck = f > S5.chipBoys - 6 && f < S5.chipBoys + 30 ? -12 : 0;
  return (
    <Cam s={1 + ramp(f, S5.ghat, S5.ghat + 170) * 0.05} fx={540} fy={1300}>
      <GhatRoad frame={f} scroll={f * 70} chevrons={false}>
        <Place x={CAP.x} y={CAP.g} s={CAP.s}>
          <MotoRider variant="ronin" look={CAPTAIN} frame={f} speed={50} motionBlur headTilt={mirrorCheck} />
        </Place>
        <Place x={BRO_P.x} y={BRO_P.g} s={BRO_P.s}>
          <MotoRider variant="sport" look={BRO} frame={f} speed={50} motionBlur headTilt={-2} />
        </Place>
      </GhatRoad>
    </Cam>
  );
};

export const S5Aura: React.FC = () => {
  const f = useCurrentFrame();
  const capHead = toPx(CAP.x, CAP.g, CAP.s, BIKE.ronin.pose.head as [number, number]);
  const broHead = toPx(BRO_P.x, BRO_P.g, BRO_P.s, BIKE.sport.pose.head as [number, number]);
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      {f < S5.ghat ? <Aerial f={f} /> : <Ghat f={f} />}
      {f < S5.ghat && (
        <>
          <HudLabel kind="good" text="+ SPACING" frame={f - S5.chipSpacing} x={500} y={520} exitAt={S5.ghat - S5.chipSpacing - 4} />
          <HudLabel kind="good" text="+ STAGGERED" frame={f - S5.chipSpacing - S5.chipStagger / 2} x={90} y={690} exitAt={S5.ghat - S5.chipSpacing - 34} />
          <HudLabel kind="good" text="+ SWEEP RIDER" frame={f - S5.chipSpacing - S5.chipStagger} x={500} y={1120} exitAt={S5.ghat - S5.chipSpacing - 64} />
        </>
      )}
      {f >= S5.ghat && (
        <>
          <HudLabel kind="good" text="+ PREDICTABLE" frame={f - S5.chipPredictable} x={90} y={690} />
          <HudLabel kind="good" text="+ RESPECTS THE ROAD" frame={f - S5.chipRespect} x={90} y={790} />
          <HudLabel kind="good" text="+ CHECKS ON THE BOYS" frame={f - S5.chipBoys} x={90} y={890} />
        </>
      )}
      <Headline frame={f - S5.headline} lines={['REAL AURA', 'FARMING.']} highlight={[1]} y={470} maxSize={130} burst="dots" burstColor={COLORS.green} />
      <CinematicTransition frame={f - (S5.ghat - 4)} type="flash" duration={8} color={COLORS.white} />
    </AbsoluteFill>
  );
};
