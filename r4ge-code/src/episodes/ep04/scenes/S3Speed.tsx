import React from 'react';
import {AbsoluteFill} from 'remotion';
import {RiderFront} from '../../../components/characters';
import {frontAnchors} from '../../../components/characters/RiderFront';
import {PracticeLane} from '../../../components/env/ep03/PracticeLane';
import {C4, Stage, T, pk} from '../../../components/edu4/kit';
import {SpeedDistanceMultiplier} from '../../../components/edu4/SpeedDistanceMultiplier';
import {VerdictMark} from '../../../components/hud/ep03/common';
import {EASE, ramp} from '../../../lib/anim';
import {FrameSvg, LOOK, bt, useSF, wd} from './common';

const four = bt('speed', 'four');
const c06 = bt('speed', 'c06_twice');
export const SPD = {BRAKE: wd('speed', 'c05_double', 'SAME') - 18, STOP: wd('speed', 'c05_double', 'BRAKING', 11), FOUR: wd('speed', 'c05_double', 'ROUGHLY') + 6, WHY: wd('speed', 'c05_double', 'SAME'), CAP: c06.from - 4, X: wd('speed', 'c06_twice', 'MEAN') + 4};

/** Captain, big, in front of the blurred training pad. */
export const CaptainPad: React.FC<{f: number; x?: number; y?: number; s?: number; children?: React.ReactNode; front: React.ReactNode; scroll?: number}> = ({f, x = 540, y = 720, s = 10.4, children, front, scroll = 200}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{filter: 'blur(5px)', transform: 'scale(1.3)', transformOrigin: '540px 1150px'}}><PracticeLane frame={f} surface="asphalt" scroll={scroll} /></AbsoluteFill>
    <FrameSvg>
      <g transform={`translate(${x} ${y - frontAnchors(LOOK.CAPTAIN).head[1] * s}) scale(${s})`}>{front}</g>
      {children}
    </FrameSvg>
  </AbsoluteFill>
);

export const S3Speed: React.FC = () => {
  const f = useSF();
  if (f < SPD.CAP) return <Stage roadY={1244}><SpeedDistanceMultiplier f={f} brakeAt={SPD.BRAKE} stopAt={Math.min(SPD.STOP, four.from)} fourAt={SPD.FOUR} whyAt={SPD.WHY} /></Stage>;
  const nope = Math.sin((f - c06.from) / 3.4) * 0.32 * ramp(f, c06.from, c06.from + 6) * (1 - ramp(f, c06.from + 30, c06.from + 40));
  const k = pk(f, wd('speed', 'c06_twice', 'TWICE'), 9);
  return (
    <CaptainPad f={f} s={10.2 + 0.4 * ramp(f, SPD.CAP, c06.end)} y={800} front={<RiderFront look={LOOK.CAPTAIN} frame={f} pose="shrug" poseFrom="crossed" poseMix={ramp(f, SPD.X - 6, SPD.X + 6, EASE.inOut)} headTurn={nope} headTilt={3} mood="deadpan" />}>
      {k > 0 ? (
        <g>
          <rect x={72} y={262} width={936} height={236} rx={18} fill="rgba(22,21,22,0.92)" />
          <T x={108} y={350} t="2× SPEED" size={62} face="head" anchor="start" fill="#FFFFFF" rc="s3-a" k={k} />
          <T x={108} y={444} t="2× DISTANCE" size={62} face="head" anchor="start" fill={f >= SPD.X ? C4.steel : '#FFFFFF'} rc="s3-b" k={pk(f, wd('speed', 'c06_twice', 'TWICE', 6), 9)} />
          <VerdictMark x={920} y={424} r={48} kind="bad" k={pk(f, SPD.X, 9)} />
        </g>
      ) : null}
    </CaptainPad>
  );
};
