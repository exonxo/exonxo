import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HighwaySide, HIGHWAY} from '../../../components/env/HighwaySide';
import {MotoRider} from '../../../components/moto';
import {RiderFront} from '../../../components/characters/RiderFront';
import {BRO, CAPTAIN, RIDER_ADV, RIDER_TOUR} from '../../../components/characters/looks';
import {RidePlanMap} from '../../../components/hud/RidePlanMap';
import {TeachTitle} from '../../../components/hud/Teach';
import {AuraCounter} from '../../../components/hud/AuraCounter';
import {CinematicTransition} from '../../../components/hud/CinematicTransition';
import {COLORS} from '../../../brand/tokens';
import {EASE, noise1, ramp} from '../../../lib/anim';
import {local, voWordOf} from '../timeline';
import {HeadlineScrim, Place} from './common';
import {Bay, BAY} from './Bay';

const L = (g: number) => local('regroup', g);
const ID = 'e1_s7_regroup';
/** Beats (local frames) — shared with the sound map. */
export const S7 = {
  lost: 4,
  dontChase: L(voWordOf(ID, "DON'T")) - 2,
  map: L(voWordOf(ID, 'RIDE')) - 8,
  arrive: L(voWordOf(ID, 'MEET')) + 4,
  aura: L(voWordOf(ID, 'REGROUP')) - 4,
} as const;

/** Bro alone on the highway: the group is out of sight. He holds a steady, legal pace. */
const Alone: React.FC<{f: number}> = ({f}) => (
  <HighwaySide frame={f + 900} scroll={(f + 900) * 80} time="morning" dhabaSign={false}>
    <Place x={250} y={HIGHWAY.laneY.near} s={2.6}>
      <MotoRider variant="sport" look={BRO} frame={f} speed={50} motionBlur headTilt={-6 + Math.sin(f / 7) * 5} />
    </Place>
  </HighwaySide>
);

/** The group waits in the bay, off the road; Bro rolls in slowly and stops. */
const Arrival: React.FC<{f: number}> = ({f}) => {
  const {ground, pxPerCm: s, standY, scaleAt} = BAY;
  const roll = ramp(f, S7.arrive, S7.arrive + 46, EASE.out);
  return (
    <Bay frame={f}>
      <Place x={520} y={ground - 40} s={scaleAt(ground - 40)}>
        <MotoRider variant="ronin" look={null} frame={0} speed={0} />
      </Place>
      <Place x={300} y={ground - 46} s={scaleAt(ground - 46)}>
        <MotoRider variant="himalayan" look={null} frame={0} speed={0} />
      </Place>
      <Place x={720} y={standY - 16} s={scaleAt(standY - 16)}>
        <RiderFront look={RIDER_TOUR} frame={f + 9} pose="idle" headTurn={-0.35} />
      </Place>
      <Place x={830} y={standY - 8} s={scaleAt(standY - 8)}>
        <RiderFront look={RIDER_ADV} frame={f + 4} pose={roll > 0.8 ? 'thumbsUp' : 'idle'} poseFrom="idle" poseMix={ramp(f, S7.arrive + 36, S7.arrive + 46)} headTurn={-0.4} />
      </Place>
      <Place x={-420 + 610 * roll} y={ground} s={s}>
        <MotoRider variant="sport" look={BRO} frame={f} speed={(1 - roll) * 25} brakeLight={roll > 0.5 && roll < 0.98} headTilt={4} />
      </Place>
      <Place x={612} y={standY} s={scaleAt(standY)}>
        <RiderFront look={CAPTAIN} frame={f} pose={roll > 0.9 ? 'thumbsUp' : 'crossed'} poseFrom="crossed" poseMix={ramp(f, S7.arrive + 40, S7.arrive + 50)} headTurn={-0.45} headTilt={noise1(f / 20, 2) * 2} />
      </Place>
    </Bay>
  );
};

export const S7Regroup: React.FC = () => {
  const f = useCurrentFrame();
  const phase = f < S7.map ? 'alone' : f < S7.arrive ? 'map' : 'arrive';
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      {phase === 'alone' && (
        <>
          <Alone f={f} />
          <HeadlineScrim k={ramp(f, S7.dontChase - 4, S7.dontChase + 2)} top={250} height={430} />
          <TeachTitle frame={f - S7.dontChase} lines={["DON'T CHASE."]} colors={[COLORS.red]} kicker="LOST THE GROUP?" kickerColor={COLORS.white} y={340} maxSize={120} />
        </>
      )}
      {phase === 'map' && (
        <AbsoluteFill style={{background: '#101113'}}>
          <RidePlanMap
            frame={f - S7.map}
            x={170}
            y={262}
            w={740}
            h={960}
            title="RIDE PLAN"
            routeFrom={-20}
            routeTo={-10}
            stops={[
              {u: 0, kind: 'start', title: 'START', at: -20, side: 'right'},
              {u: 0.42, kind: 'fuel', title: 'FUEL STOP', sub: 'KM 38', at: -20},
              {u: 1, kind: 'regroup', title: 'REGROUP POINT', sub: 'KM 64 · after the toll plaza', at: -20, side: 'left'},
            ]}
            groupWaitingAt={0}
            rider={{from: 6, to: S7.arrive - S7.map + 30, uFrom: 0.55, uTo: 1, label: 'YOU · OWN PACE'}}
            footer="STEADY, LEGAL PACE · NO CHASING"
          />
        </AbsoluteFill>
      )}
      {phase === 'arrive' && (
        <>
          <Arrival f={f} />
          <HeadlineScrim k={ramp(f, S7.arrive, S7.arrive + 8) * (1 - ramp(f, S7.aura - 6, S7.aura))} top={250} height={380} />
          <TeachTitle frame={f - S7.arrive - 4} lines={['REGROUP SAFELY.']} colors={[COLORS.green]} y={330} maxSize={100} exitAt={S7.aura - S7.arrive - 10} />
          <AuraCounter frame={f - S7.aura} delta={1000} from={0.5} to={0.9} y={330} achievement="DIDN'T CHASE · REGROUPED SAFELY" />
        </>
      )}
      <CinematicTransition frame={f - (S7.map - 4)} type="whip" duration={8} />
      <CinematicTransition frame={f - (S7.arrive - 4)} type="whip" duration={8} />
    </AbsoluteFill>
  );
};
