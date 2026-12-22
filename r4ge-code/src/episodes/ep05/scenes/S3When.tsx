import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C4, Header, Pill, Stage, T, pk} from '../../../components/edu4/kit';
import {BrakeLightIndicator} from '../../../components/edu5/instruments';
import {HIGHWAY, HighwaySide} from '../../../components/env/HighwaySide';
import {TopDownRoad, topDownHeading, topDownLaneX} from '../../../components/env/TopDownRoad';
import {MotoTopDown} from '../../../components/moto/MotoTopDown';
import {POSE_HEAD_TILT} from '../../../components/moto/poses';
import {poseOf} from '../../../components/edu4/ControlledStopDemonstration';
import {RiderRear} from '../../../components/signals/RiderRear';
import {EASE, ramp} from '../../../lib/anim';
import {RigBike} from '../../ep03b/scenes/b_rig';
import {WHEN} from '../maps';
import {Cam, FrameSvg, LOOK, Place, useSF} from './common';

const HS = HIGHWAY.pxPerCm * HIGHWAY.farScale;
const LY = HIGHWAY.laneY.far;
const Signal: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-7} y={-330} width={14} height={330} fill="#5B5F67" stroke={C4.ink} strokeWidth={4} />
    <rect x={-42} y={-470} width={84} height={190} rx={16} fill="#1F2125" stroke={C4.ink} strokeWidth={6} />
    <circle cy={-430} r={40} fill="#FF2A1A" opacity={0.28} />
    <circle cy={-430} r={23} fill="#FF2A1A" /><circle cy={-375} r={21} fill="#4A3B12" /><circle cy={-321} r={21} fill="#12371F" />
  </g>
);

/** Side road, riding right, slowing. `tilt` deg makes a gentle descent. */
const SideRoad: React.FC<{t: number; f: number; tilt?: number; signal?: boolean; brake: boolean}> = ({t, f, tilt = 0, signal, brake}) => {
  const dist = 34 * t - (signal ? 0.21 : 0.1) * t * t; // px, slowing smoothly
  return (
    <AbsoluteFill style={{transform: tilt ? `rotate(${tilt}deg) scale(1.2)` : undefined, transformOrigin: '430px 1240px'}}>
      <Cam s={1.06} fx={540} fy={(1228 - LY * 1.06) / (1 - 1.06)}>
        <HighwaySide frame={f} scroll={3200 + dist} speedBlur={0} dhabaSign={false} noMilestones condition={signal ? 'village' : 'highway'}>
          {signal ? <Signal x={1500 - dist * 0.9} y={LY - 62} s={1.5} /> : null}
          <Place x={210} y={LY} s={HS}><RigBike variant="ronin" look={LOOK.CAPTAIN} frame={f} distCm={dist / HS} dive={brake ? 2.2 : 1} load={brake ? 0.25 : 0.1} brake={brake} pose={poseOf('CAPTAIN')} headTilt={POSE_HEAD_TILT.seatedRelaxed} /></Place>
        </HighwaySide>
      </Cam>
    </AbsoluteFill>
  );
};

const Bend: React.FC<{t: number; f: number}> = ({t, f}) => {
  const y = 1130 - 3.2 * t;
  const curve = 1.5;
  const x = topDownLaneX('our', 0.55, y, curve);
  return (
    <TopDownRoad frame={f} scroll={t * 9 - 0.035 * t * t} curve={curve}>
      <Place x={x} y={y} s={2.1} rot={topDownHeading(y, curve)}><MotoTopDown variant="ronin" look={LOOK.CAPTAIN} frame={f} brakeLight={t > 14} headYaw={16} /></Place>
    </TopDownRoad>
  );
};

export const S3When: React.FC = () => {
  const f = useSF();
  if (f < WHEN.REAR) {
    const i = f < WHEN.DOWN ? 0 : f < WHEN.BEND ? 1 : 2;
    const a = [0, WHEN.DOWN, WHEN.BEND][i];
    const t = f - a;
    return (
      <AbsoluteFill>
        {i === 0 ? <SideRoad t={t} f={f} signal brake={t > 34} /> : i === 1 ? <SideRoad t={t} f={f} tilt={5} brake={t > 24} /> : <Bend t={t} f={f} />}
        <FrameSvg>
          <Pill x={540} y={322} t={['APPROACHING A SIGNAL', 'CONTROLLING DOWNHILL SPEED', 'BEFORE A CORNER'][i]} size={41} face="head" k={pk(f, a + 3, 9)} rc={`s3-t${i}`} />
          <Pill x={540} y={420} t="ENGINE BRAKING + LIGHT BRAKES" size={34} bg={C4.good} fg={C4.ink} k={pk(f, a + [34, 24, 14][i], 9)} rc={`s3-b${i}`} />
        </FrameSvg>
      </AbsoluteFill>
    );
  }
  const on = f >= WHEN.BRAKE;
  return (
    <Stage roadY={1236} scroll={0}>
      <Header f={f} at={WHEN.REAR} t={on ? 'USE YOUR BRAKES' : 'ENGINE BRAKING ONLY'} rc={`s3-h${on}`} fill={on ? '#12874A' : C4.ink} />
      <path d="M 372 1236 L 486 560 M 1020 1236 L 700 560" stroke={C4.grid} strokeWidth={8} />
      <Place x={700} y={1232} s={4.25}><RiderRear frame={f} pose="grip" view="rear" brake={on} shadow={false} /></Place>
      <T x={236} y={560} t="TRAFFIC BEHIND" size={34} rc="s3-tb" k={ramp(f, WHEN.REAR + 6, WHEN.REAR + 13)} />
      <T x={236} y={602} t="SEES THIS:" size={34} rc="s3-tb2" k={ramp(f, WHEN.REAR + 6, WHEN.REAR + 13)} />
      <g opacity={ramp(f, WHEN.LIGHT - 14, WHEN.LIGHT - 6)}><BrakeLightIndicator x={236} y={690} on={on ? 1 : 0} rc="s3-l" /></g>
      <T x={236} y={784} t="BRAKE LIGHT" size={34} rc="s3-bl" k={ramp(f, WHEN.LIGHT - 14, WHEN.LIGHT - 6)} />
      <T x={236} y={826} t={on ? 'WARNS THEM' : 'MAY STAY OFF'} size={30} fill={on ? '#12874A' : C4.red} rc={`s3-ms${on}`} k={ramp(f, WHEN.LIGHT, WHEN.LIGHT + 7)} maxW={320} />
      <Pill x={540} y={422} t="ENGINE BRAKING SUPPLEMENTS YOUR BRAKES." size={35} bg={C4.red} k={pk(f, WHEN.NOT, 9)} rc="s3-sup" />
    </Stage>
  );
};
