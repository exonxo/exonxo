import React from 'react';
import {brakeRun, runAt} from '../../episodes/ep03b/scenes/b_motion';
import {EASE, ramp} from '../../lib/anim';
import {Bracket, C4, Pill, T, pk, pw} from './kit';
import {CueBoard, DiagramBike, DistanceBar} from './StoppingDistanceDiagram';

/**
 * Attentive vs distracted at the SAME speed: the second rider starts braking exactly one second later,
 * which is the 16.7 m he covers at 60 km/h (px scale: METRE px per metre along the road; bikes are not
 * to scale). Both then need the same braking distance.
 */
const METRE = 18;
const GAP = 16.7 * METRE; // px
const V0 = 6;
const BRAKE_A = 40;
const BRAKE_B = BRAKE_A + Math.round(GAP / V0); // sim frames in the one second
const DIST = 250;
const runA = brakeRun({t0: 0, v0: V0, brakeAt: BRAKE_A, rise: 14, dist: DIST, len: 260, diveCm: 4});
const runB = brakeRun({t0: 0, v0: V0, brakeAt: BRAKE_B, rise: 14, dist: DIST, len: 260, diveCm: 4});
const XA = 300; // front tyre where the attentive rider brakes
const X0 = XA - V0 * BRAKE_A;

export const Stopwatch: React.FC<{x: number; y: number; r: number; t: number; k: number}> = ({x, y, r, t, k}) => (k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <rect x={-13} y={-r - 34} width={26} height={24} rx={5} fill={C4.ink} />
    <circle r={r + 10} fill={C4.ink} />
    <circle r={r} fill="#FFFFFF" />
    <path d={`M 0 0 L 0 ${-r + 4} A ${r - 4} ${r - 4} 0 ${t > 0.5 ? 1 : 0} 1 ${((r - 4) * Math.sin(Math.min(0.9999, t) * 2 * Math.PI)).toFixed(2)} ${(-(r - 4) * Math.cos(Math.min(0.9999, t) * 2 * Math.PI)).toFixed(2)} Z`} fill={C4.amber} />
    <circle r={r * 0.64} fill="#FFFFFF" />
    <T x={0} y={17} t={`${t.toFixed(1)} s`} size={46} face="mono" rc="rt-watch" />
  </g>
));

export const ReactionTimeComparison: React.FC<{f: number; cueAt: number; secFrom: number; secTo: number; stopAt: number; metresAt: number; alertAt: number}> = ({f, cueAt, secFrom, secTo, stopAt, metresAt, alertAt}) => {
  const sim = pw(f, [[cueAt - 60, -22], [cueAt, 14], [secFrom, BRAKE_A], [secTo, BRAKE_B], [stopAt, runB.stopAt]]);
  const sec = Math.max(0, Math.min(1, (sim - BRAKE_A) / (BRAKE_B - BRAKE_A)));
  const YA = 690;
  const YB = 1060;
  const xBrakeB = XA + V0 * (BRAKE_B - BRAKE_A);
  const cueX = X0 + V0 * 14;
  const front = (r: typeof runA) => X0 + runAt(r, sim).x;
  const lane = (y: number) => <g><rect x={0} y={y} width={1080} height={84} fill={C4.road} /><rect x={0} y={y} width={1080} height={6} fill={C4.ink} /></g>;
  const al = ramp(f, alertAt, alertAt + 8, EASE.out);
  const on = f >= cueAt ? 1 : 0;
  return (
    <g>
      {al < 1 ? <g opacity={1 - al}><T x={72} y={330} t="SAME SPEED: 60 KM/H" size={66} face="head" anchor="start" maxW={760} rc="rt-head" /></g> : null}
      <T x={540} y={320} t="LOOK AHEAD." size={84} face="head" rc="rt-look" k={al} maxW={880} />
      <T x={540} y={404} t="STAY ALERT." size={84} face="head" fill={C4.red} rc="rt-alert" k={ramp(f, alertAt + 7, alertAt + 15, EASE.out)} maxW={880} />
      {lane(YA)}
      {lane(YB)}
      <CueBoard x={1010} y={YA + 4} s={0.8} on={on} />
      <CueBoard x={1010} y={YB + 4} s={0.8} on={on} />
      <DistanceBar x0={cueX} xBrake={XA} front={front(runA)} y={YA + 14} h={26} />
      <DistanceBar x0={cueX} xBrake={xBrakeB} front={front(runB)} y={YB + 14} h={26} />
      <DiagramBike f={f} who="CAPTAIN" run={runA} sim={sim} frontX0={X0} y={YA} s={1.2} />
      <DiagramBike f={f} who="CHAPRII" run={runB} sim={sim} frontX0={X0} y={YB} s={1.2} />
      <T x={72} y={YA + 74} t="ATTENTIVE" size={32} anchor="start" fill="#FFFFFF" rc="rt-a" />
      <T x={72} y={YB + 74} t="DISTRACTED: BRAKES 1 SECOND LATER" size={32} anchor="start" fill={C4.amber} rc="rt-b" k={ramp(f, secFrom, secFrom + 8)} />
      <Stopwatch x={850} y={al > 0 ? 540 : 480} r={82} t={sec} k={pk(f, secFrom - 4, 9) * (1 - al)} />
      {/* the extra distance, measured between the two brake points */}
      {f >= metresAt - 14 ? (
        <g>
          <Bracket x0={XA} x1={xBrakeB} y={YB + 104} color={C4.ink} k={ramp(f, metresAt - 14, metresAt - 4)} tick={-16} />
          <Pill x={(XA + xBrakeB) / 2} y={YB + 138} t="≈ 17 m FURTHER" size={40} bg={C4.amber} fg={C4.ink} k={pk(f, metresAt, 9)} rc="rt-metres" />
        </g>
      ) : null}
      <T x={1008} y={1226} t="ILLUSTRATION. REACTION TIMES VARY." size={24} fill={C4.muted} anchor="end" rc="rt-note" k={f >= metresAt - 14 ? 0 : 1} />
      <T x={540} y={YA + 128} t="1 s IS AN EXAMPLE. REACTION TIMES VARY." size={28} fill={C4.muted} rc="rt-note2" k={f >= metresAt - 14 ? 1 : 0} />
    </g>
  );
};
