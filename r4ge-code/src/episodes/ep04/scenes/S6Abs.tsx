import React from 'react';
import {RiderFront} from '../../../components/characters';
import {ABSChannelComparison, ABSHoldVsPump, ABSWheelAnimation} from '../../../components/edu4/ABSWheelAnimation';
import {C4, Header, Stage, T, pk} from '../../../components/edu4/kit';
import {EASE, ramp} from '../../../lib/anim';
import {LOOK, bt, useSF, wd} from './common';
import {CaptainPad} from './S3Speed';

const w13 = (w: string, a = 0) => wd('abs', 'c13_abs', w, a);
const c14 = bt('abs', 'c14_channels');
const c15 = bt('abs', 'c15_pump');
const c16 = bt('abs', 'c16_grip');
export const ABS = {SENSOR: w13('DETECT') - 10, LOCK: w13('IMPENDING') - 2, ACT: w13('AUTOMATICALLY') + 6, CH: c14.from - 8, SINGLE: c14.from + 2, DUAL: wd('abs', 'c14_channels', 'DUAL') - 4, HOLD: c15.from - 6, DONT: wd('abs', 'c15_pump', "DON'T"), CAP: c16.from - 8, SYS: wd('abs', 'c16_grip', 'CANNOT') - 4, NOT: wd('abs', 'c16_grip', 'GUARANTEE') + 4};

export const S6Abs: React.FC = () => {
  const f = useSF();
  if (f < ABS.CH) {
    return (
      <Stage roadY={1190} scroll={f * 12}>
        <Header f={f} at={2} t="HOW ABS WORKS" rc="s6-head" size={84} />
        <ABSWheelAnimation f={f} at={10} sensorAt={ABS.SENSOR} lockAt={ABS.LOCK} actAt={ABS.ACT} groundY={1190} />
      </Stage>
    );
  }
  if (f < ABS.HOLD) {
    return (
      <Stage roadY={1246}>
        <Header f={f} at={ABS.CH} t="WHICH WHEELS?" rc="s6-ch" size={84} />
        <ABSChannelComparison f={f} at={[ABS.CH + 1, ABS.SINGLE + 6, ABS.DUAL]} />
      </Stage>
    );
  }
  if (f < ABS.CAP) {
    return (
      <Stage roadY={1236}>
        <Header f={f} at={ABS.HOLD} t="IF ABS ACTIVATES" rc="s6-if" size={76} />
        <ABSHoldVsPump f={f} at={ABS.HOLD + 6} dontAt={ABS.DONT} />
      </Stage>
    );
  }
  const sad = ramp(f, ABS.NOT, ABS.NOT + 14, EASE.inOut);
  return (
    <CaptainPad f={f} x={330} y={840} s={8.2} front={<RiderFront look={LOOK.CAPTAIN} frame={f} pose="crossed" headTurn={0.35 * (1 - ramp(f, ABS.SYS, ABS.SYS + 14))} mood="focused" />}>
      <g transform={`translate(800 ${2160}) scale(7.6)`}>
        <RiderFront look={LOOK.CHAPRII} frame={f + 11} pose="scolded" poseFrom="handsOnHips" poseMix={sad} headTurn={-0.3} emote={{kind: 'sweat', at: ABS.NOT + 6, dur: 60, side: 1, size: 0.9}} />
      </g>
      <g>
        <rect x={0} y={236} width={1080} height={pk(f, ABS.SYS, 7) > 0 ? 330 : 0} fill="rgba(22,21,22,0.93)" />
        <T x={540} y={338} t="ABS IS A SAFETY SYSTEM." size={80} face="head" maxW={930} fill="#FFFFFF" rc="s6-sys" k={ramp(f, ABS.SYS, ABS.SYS + 7)} />
        <T x={540} y={430} t="NOT A SUBSTITUTE" size={80} face="head" maxW={930} fill={C4.red} rc="s6-not" k={ramp(f, ABS.NOT, ABS.NOT + 7)} />
        <T x={540} y={518} t="FOR SKILL." size={80} face="head" maxW={930} fill={C4.red} rc="s6-not2" k={ramp(f, ABS.NOT + 4, ABS.NOT + 11)} />
      </g>
    </CaptainPad>
  );
};
