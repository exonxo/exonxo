import React from 'react';
import {BrakingMistakeComparison} from '../../../components/edu4/BrakingMistakeComparison';
import {C4, Pill, Stage, T, pk} from '../../../components/edu4/kit';
import {shaftAngles} from '../../../components/edu5/DownshiftDemonstration';
import {AnimatedGearIndicator, BrakeLightIndicator, ClutchEngagement, ClutchHandAnimation, GREEN_INK, Tachometer, ThrottleHandAnimation} from '../../../components/edu5/instruments';
import {MATCHED, MISMATCH, OVERBLIP, REDLINE, revAt, rpmFor, type ShiftSpec} from '../../../components/edu5/rev';
import {RiderRear} from '../../../components/signals/RiderRear';
import {ramp} from '../../../lib/anim';
import {Inset} from '../../ep03b/scenes/b_insets';
import {MIS, lowGearRpm, misT, okSpeed} from '../maps';
import {LOOK, Place, useSF} from './common';

const Blip: React.FC<{t: number; spec: ShiftSpec; bad?: boolean; rc: string}> = ({t, spec, bad, rc}) => {
  const s = revAt(spec, t);
  return (
    <g>
      <Inset cx={236} cy={240} r={104} k={1} gauge={s.throttle} gaugeColor={bad ? C4.red : C4.good}><ThrottleHandAnimation look={LOOK.CAPTAIN} open={s.throttle} /></Inset>
      <Tachometer cx={640} cy={240} r={122} rpm={s.rpm} target={s.target} tone={bad ? C4.red : C4.good} rc={rc} />
    </g>
  );
};
const Release: React.FC<{t: number; spec: ShiftSpec; bad?: boolean; rc: string}> = ({t, spec, bad, rc}) => {
  const s = revAt(spec, t);
  const {e, g} = shaftAngles(spec, t, 0.16);
  return (
    <g>
      <Inset cx={206} cy={240} r={104} k={1} gauge={s.clutch} gaugeColor={bad ? C4.red : C4.good}><ClutchHandAnimation look={LOOK.CAPTAIN} pull={s.clutch} /></Inset>
      <ClutchEngagement x={640} y={240} s={1.05} aE={e} aG={g} gap={s.clutch} hot={bad ? ramp(t, 1.0, 1.04) * (1 - ramp(t, 1.2, 1.5)) : 0} rc={rc} />
    </g>
  );
};
const LowGear: React.FC<{gear: number; rpm: number; speed: number; bad?: boolean; since: number; rc: string}> = ({gear, rpm, speed, bad, since, rc}) => (
  <g>
    <AnimatedGearIndicator x={180} y={226} s={1.35} gear={gear} since={since} rc={rc} />
    <T x={386} y={218} t={`${Math.round(speed)}`} size={92} face="mono" rc={`${rc}-v`} />
    <T x={386} y={262} t="KM/H" size={32} rc={`${rc}-k`} />
    <Tachometer cx={690} cy={240} r={122} rpm={rpm} tone={bad && rpm > REDLINE * 0.8 ? C4.red : bad ? C4.amber : C4.good} rc={`${rc}-t`} num={!bad || rpm < REDLINE} />
  </g>
);
const Tail: React.FC<{f: number; on: boolean; rc: string}> = ({f, on, rc}) => (
  <g>
    <Place x={230} y={374} s={1.4}><RiderRear frame={f} pose="grip" view="rear" ride={false} brake={on} shadow={false} /></Place>
    <BrakeLightIndicator x={640} y={210} on={on ? 1 : 0} rc={`${rc}-l`} />
    <T x={640} y={300} t={on ? 'TRAFFIC BEHIND IS WARNED' : 'NO WARNING BEHIND'} size={33} fill={on ? GREEN_INK : C4.red} maxW={480} rc={`${rc}-t`} />
  </g>
);

export const S6Mistakes: React.FC = () => {
  const f = useSF();
  const M = BrakingMistakeComparison;
  return (
    <Stage roadY={1236}>
      {f < MIS.B ? <M f={f} at={MIS.A} fixAt={MIS.A2} ground={false} n="01" title="TOO MUCH THROTTLE" wrong="BIG BLIP" right="SMALL BLIP TOWARD TARGET" bad={<Blip t={misT.a(f)} spec={OVERBLIP} bad rc="m1-a" />} good={<Blip t={misT.a2(f)} spec={MATCHED} rc="m1-b" />} />
      : f < MIS.C ? <M f={f} at={MIS.B} fixAt={MIS.B2} ground={false} n="02" title="ABRUPT RELEASE" wrong="CLUTCH DUMPED" right="RELEASE IT SMOOTHLY" bad={<Release t={misT.b(f)} spec={MISMATCH} bad rc="m2-a" />} good={<Release t={misT.b2(f)} spec={MATCHED} rc="m2-b" />} />
      : f < MIS.D ? <M f={f} at={MIS.C} fixAt={MIS.C2} ground={false} n="03" title="GEAR TOO LOW" wrong="PAST SAFE RPM" right="SLOW DOWN FIRST" bad={<LowGear gear={f < MIS.C + 12 ? 4 : 1} since={f - MIS.C - 12} rpm={lowGearRpm(f)} speed={60} bad rc="m3-a" />} good={<LowGear gear={f < MIS.C2 + 24 ? 4 : 3} since={f - MIS.C2 - 24} speed={okSpeed(f)} rpm={rpmFor(f < MIS.C2 + 24 ? 4 : 3, okSpeed(f))} rc="m3-b" />} />
      : <M f={f} at={MIS.D} fixAt={MIS.D2} n="04" title="ENGINE BRAKING ONLY" wrong="NEVER TOUCHING THE BRAKES" right="USE THE BRAKES WHEN NEEDED" bad={<Tail f={f} on={false} rc="m4-a" />} good={<Tail f={f} on rc="m4-b" />} />}
      <Pill x={540} y={1330} t="SMOOTHNESS OVER AGGRESSION." size={43} face="head" bg={C4.red} k={pk(f, MIS.TAG, 9)} rc="m-tag" />
    </Stage>
  );
};
