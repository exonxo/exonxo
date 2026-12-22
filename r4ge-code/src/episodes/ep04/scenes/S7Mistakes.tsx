import React from 'react';
import {BrakeWheelsArt, BrakingMistakeComparison, GrabArt, LeanGripArt, RiderPostureComparison} from '../../../components/edu4/BrakingMistakeComparison';
import {Stage} from '../../../components/edu4/kit';
import {EASE, ramp} from '../../../lib/anim';
import {bt, useSF, wd} from './common';

const w = (s: string) => wd('mistakes', 'c17_wrong', s);
const c18 = bt('mistakes', 'c18_lean');
export const MIS = {A: 2, A2: w('NOT') - 2, B: w('GRABBING') - 6, B2: w('DANGEROUS') - 2, C: w('STIFF') - 6, C2: w('LESS') - 2, D: c18.from - 8, D2: wd('mistakes', 'c18_lean', 'LESS') + 14};

export const S7Mistakes: React.FC = () => {
  const f = useSF();
  const base = {f};
  return (
    <Stage roadY={1244}>
      {f < MIS.B ? <BrakingMistakeComparison {...base} at={MIS.A} fixAt={MIS.A2} n="01" title="REAR BRAKE ONLY" wrong="REAR ONLY" right="COORDINATE BOTH BRAKES" bad={<BrakeWheelsArt f={f} both={false} />} good={<BrakeWheelsArt f={f} both />} />
      : f < MIS.C ? <BrakingMistakeComparison {...base} at={MIS.B} fixAt={MIS.B2} n="02" title="FRONT BRAKE GRAB" wrong="SUDDEN GRAB" right="BUILD PRESSURE PROGRESSIVELY" bad={<GrabArt f={f} at={MIS.B} grab />} good={<GrabArt f={f} at={MIS.B2} grab={false} />} />
      : f < MIS.D ? <BrakingMistakeComparison {...base} at={MIS.C} fixAt={MIS.C2} ground={false} n="03" title="STIFF ARMS" wrong="LOCKED ELBOWS" right="RELAX ARMS, HOLD WITH LEGS" bad={<RiderPostureComparison f={f} stiff />} good={<RiderPostureComparison f={f} stiff={false} />} />
      : <BrakingMistakeComparison {...base} at={MIS.D} fixAt={MIS.D2} n="04" title="ABRUPT WHILE LEANED" wrong="LEANED: LESS LEFT FOR BRAKING" right="IF SAFE, REDUCE LEAN FIRST" bad={<LeanGripArt f={f} lean={24} share={0.62 * ramp(f, MIS.D + 6, MIS.D + 22, EASE.out)} rc="ln-a" />} good={<LeanGripArt f={f} lean={24 - 20 * ramp(f, MIS.D2 + 6, MIS.D2 + 34, EASE.inOut)} share={0.62 - 0.5 * ramp(f, MIS.D2 + 6, MIS.D2 + 34, EASE.inOut)} rc="ln-b" />} />}
    </Stage>
  );
};
