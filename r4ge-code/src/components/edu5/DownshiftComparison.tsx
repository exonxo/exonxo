import React, {useId} from 'react';
import {LOOK, Place} from '../../episodes/ep03b/scenes/common';
import {RigBike} from '../../episodes/ep03b/scenes/b_rig';
import {EASE, ramp} from '../../lib/anim';
import {VerdictMark} from '../hud/ep03/common';
import {poseOf} from '../edu4/ControlledStopDemonstration';
import {POSE_HEAD_TILT} from '../moto/poses';
import {C4, T, pk} from '../edu4/kit';
import {diveOf, revAt, type ShiftSpec} from './rev';
import {AnimatedGearIndicator, BLUE, GREEN_INK, Meter, RPMComparisonGraph, Tachometer} from './instruments';

/** One card (936 x 446): bike, tachometer, gear, speed, clutch, rpm graph. All read from the same time `t`. */
export const DownshiftCard: React.FC<{f: number; t: number; spec: ShiftSpec; y: number; kind: 'good' | 'bad'; title: string; k: number; done: number; rc: string}> = ({f, t, spec, y, kind, title, k, done, rc}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  if (k <= 0) return null;
  const s = revAt(spec, t);
  const col = kind === 'good' ? C4.good : C4.red;
  const S = 1.5;
  const surge = kind === 'bad' ? Math.max(0, s.g - 0.3) * 16 : 0;
  return (
    <g transform={`translate(${72 + 60 * (1 - k)} ${y})`} opacity={k}>
      <clipPath id={id}><rect width={936} height={446} rx={24} /></clipPath>
      <rect width={936} height={446} rx={24} fill="#FFFFFF" />
      <g clipPath={`url(#${id})`}>
        <rect width={420} height={446} fill="#EAF2F8" />
        <rect y={392} width={420} height={54} fill={C4.road} />
        <path d="M -200 420 H 700" stroke="#F2EFE4" strokeWidth={6} strokeDasharray="60 50" strokeDashoffset={s.dist * 0.12} opacity={0.7} />
        <Place x={96 - surge} y={392} s={S}><RigBike variant="ronin" look={LOOK.CAPTAIN} frame={f} distCm={s.dist * 0.4} dive={diveOf(s.g)} load={Math.max(0, Math.min(0.8, (s.g - 0.28) * 1.6))} pose={poseOf('CAPTAIN')} headTilt={POSE_HEAD_TILT.seatedRelaxed} headlight={false} /></Place>
      </g>
      <T x={92} y={56} t={title} size={40} anchor="start" face="head" maxW={320} fill={kind === 'good' ? GREEN_INK : C4.red} rc={`${rc}-t`} />
      <VerdictMark x={52} y={42} r={28} kind={kind} k={pk(done, 0, 9)} />
      <Tachometer cx={532} cy={122} r={88} rpm={s.rpm} target={s.target} tone={col} rc={`${rc}-tc`} />
      <AnimatedGearIndicator x={692} y={94} s={0.84} gear={s.gear} since={t >= spec.shiftAt ? (t - spec.shiftAt) * 40 : -1} rc={rc} />
      <T x={692} y={194} t={`${Math.round(s.v)} km/h`} size={29} face="mono" rc={`${rc}-v`} />
      <Meter x={768} y={76} w={146} v={s.clutch} t="CLUTCH IN" color={BLUE} rc={`${rc}-c`} />
      <Meter x={768} y={156} w={146} v={s.throttle} t="THROTTLE" color={C4.amber} rc={`${rc}-h`} />
      <RPMComparisonGraph x={440} y={240} w={474} h={186} spec={spec} t={t} t0={0.1} T1={1.7} color={col} rc={`${rc}-g`} />
      <rect width={936} height={446} rx={24} fill="none" stroke={col} strokeWidth={9} />
    </g>
  );
};

export const DownshiftComparison: React.FC<{f: number; at: number; t: number; bad: ShiftSpec; good: ShiftSpec; doneAt: number}> = ({f, at, t, bad, good, doneAt}) => (
  <g>
    <DownshiftCard f={f} t={t} spec={bad} y={248} kind="bad" title="NOT MATCHED" k={ramp(f, at, at + 7, EASE.out)} done={f - doneAt} rc="dc-a" />
    <DownshiftCard f={f} t={t} spec={good} y={714} kind="good" title="REV MATCHED" k={ramp(f, at + 3, at + 10, EASE.out)} done={f - doneAt} rc="dc-b" />
    <T x={540} y={1198} t="ILLUSTRATIVE RPM. NO BLIP? A SLOWER CLUTCH RELEASE ALSO SOFTENS IT." size={25} maxW={936} fill={C4.ink} rc="dc-n" />
  </g>
);
