import React from 'react';
import {C4, Header, Pill, Stage, T, pk} from '../../../components/edu4/kit';
import {Gear} from '../../../components/edu5/DrivetrainCutaway';
import {shaftAngles} from '../../../components/edu5/DownshiftDemonstration';
import {AnimatedGearIndicator, BLUE, ClutchEngagement, GREEN_INK, Tachometer} from '../../../components/edu5/instruments';
import {MISMATCH, diveOf, revAt} from '../../../components/edu5/rev';
import {poseOf} from '../../../components/edu4/ControlledStopDemonstration';
import {EASE, ramp, shake} from '../../../lib/anim';
import {RigBike} from '../../ep03b/scenes/b_rig';
import {JERK, jerkT} from '../maps';
import {LOOK, Place, useSF} from './common';

/** Same output (road) speed, two ratios: the input (engine) gear must turn faster in the lower gear. */
const GearCard: React.FC<{f: number; x: number; k: number; gear: number; rpm: string; rpmN: number; sub: string; hot: number; rc: string}> = ({f, x, k, gear, rpm, rpmN, sub, hot, rc}) => {
  if (k <= 0) return null;
  const inR = gear === 4 ? 78 : 64;
  const outR = gear === 4 ? 88 : 102;
  const out = f * 3;
  return (
    <g transform={`translate(${x} ${430 + 40 * (1 - k)})`} opacity={k}>
      <rect width={452} height={746} rx={26} fill="#FFFFFF" stroke={hot > 0.5 ? C4.good : C4.ink} strokeWidth={8} />
      <T x={226} y={74} t={gear === 4 ? '4TH GEAR' : '3RD GEAR'} size={58} face="head" maxW={400} rc={`${rc}-g`} />
      <Tachometer cx={226} cy={222} r={112} rpm={rpmN} target={gear === 3 ? rpmN : undefined} tone={gear === 4 ? C4.amber : C4.good} rc={`${rc}-t`} num={false} />
      <T x={226} y={404} t={rpm} size={74} face="mono" rc={`${rc}-r`} fill={gear === 4 ? C4.ink : GREEN_INK} />
      <T x={226} y={446} t={sub} size={34} rc={`${rc}-s`} />
      <Gear x={226 - outR} y={576} r={inR} a={(out * outR) / inR} fill={C4.amber} />
      <Gear x={226 - outR + inR + outR - 9} y={576} r={outR} a={-out} fill={BLUE} />
      <T x={120} y={718} t="ENGINE SIDE" size={27} rc={`${rc}-a`} />
      <T x={328} y={718} t="WHEEL SIDE" size={27} rc={`${rc}-b`} />
    </g>
  );
};

export const S4Jerk: React.FC = () => {
  const f = useSF();
  if (f < JERK.B) {
    return (
      <Stage roadY={1236}>
        <Header f={f} at={2} t="SAME ROAD SPEED" rc="s4-h" />
        <Pill x={540} y={392} t="LOWER GEAR = HIGHER TARGET RPM" size={34} bg={C4.good} fg={C4.ink} k={pk(f, JERK.HI, 9)} rc="s4-p" />
        <GearCard f={f} x={72} k={ramp(f, 4, 12, EASE.out)} gear={4} rpm="3,000" rpmN={3000} sub="RPM" hot={0} rc="s4-4" />
        <GearCard f={f} x={556} k={ramp(f, JERK.R3, JERK.R3 + 8, EASE.out)} gear={3} rpm="4,000" rpmN={3000 + 1000 * ramp(f, JERK.HI - 6, JERK.HI + 12, EASE.inOut)} sub="RPM TARGET" hot={ramp(f, JERK.HI, JERK.HI + 6)} rc="s4-3" />
        <T x={540} y={1216} t="ILLUSTRATIVE RPM VALUES" size={28} fill={C4.muted} rc="s4-i" />
      </Stage>
    );
  }
  const t = jerkT(f);
  const s = revAt(MISMATCH, t);
  const {e, g} = shaftAngles(MISMATCH, t, 0.16);
  const snap = f >= JERK.SNAP - 6;
  const sh = snap ? shake(f, JERK.SNAP, 12, 5, 6) : {x: 0, y: 0};
  const slip = snap ? 1 - ramp(f, JERK.SNAP + 14, JERK.SNAP + 26) : 0;
  const state = s.clutch < 0.05 && !snap ? 'CLUTCH ENGAGED' : !snap ? 'CLUTCH IN: ENGINE SLOWS DOWN' : f < JERK.NAME ? 'WHEEL FORCES THE ENGINE UP' : 'RPM MISMATCH = ABRUPT ENGAGEMENT';
  return (
    <Stage roadY={1236} scroll={s.dist * 1.2}>
      <Header f={f} at={JERK.B} t="RPM MISMATCH" rc="s4-h2" fill={snap ? C4.red : C4.ink} />
      <Pill x={540} y={404} t={state} size={37} bg={snap ? C4.red : C4.ink} k={1} rc={`s4-st${state.length}`} />
      <g transform={`translate(${sh.x.toFixed(1)} ${sh.y.toFixed(1)})`}>
        <ClutchEngagement x={540} y={612} s={1.5} aE={e} aG={g} gap={s.clutch} hot={slip} rc="s4-c" />
      </g>
      <T x={212} y={690} t={`${(Math.round(s.rpm / 50) * 50).toLocaleString('en-US')} RPM`} size={42} face="mono" rc="s4-er" fill={snap ? C4.red : C4.ink} />
      <T x={868} y={690} t={`${(Math.round(s.target / 50) * 50).toLocaleString('en-US')} RPM`} size={42} face="mono" rc="s4-wr" />
      <T x={868} y={724} t="NEEDED" size={26} rc="s4-nd" />
      <Tachometer cx={214} cy={966} r={150} rpm={s.rpm} target={s.target} tone={snap ? C4.red : C4.amber} rc="s4-t" />
      <AnimatedGearIndicator x={420} y={860} s={0.86} gear={s.gear} since={t >= MISMATCH.shiftAt ? (t - MISMATCH.shiftAt) * 90 : -1} rc="s4-gi" />
      <Place x={500 - (snap ? Math.max(0, s.g - 0.3) * 26 : 0)} y={1236} s={2.35}><RigBike variant="r15" look={LOOK.CHAPRII} frame={f} distCm={s.dist * 0.4} dive={diveOf(s.g)} load={Math.max(0, Math.min(0.8, (s.g - 0.28) * 1.6))} pose={poseOf('CHAPRII')} /></Place>
    </Stage>
  );
};
