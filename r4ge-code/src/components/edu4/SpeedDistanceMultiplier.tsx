import React from 'react';
import {brakeRun, runAt} from '../../episodes/ep03b/scenes/b_motion';
import {EASE, ramp} from '../../lib/anim';
import {C4, Pill, T, pk, pw} from './kit';
import {DiagramBike} from './StoppingDistanceDiagram';

/**
 * 40 vs 80 km/h with the SAME deceleration: v doubles, braking distance is exactly 4x (d = v²/2a).
 * Both runs use one deceleration (short identical squeeze), so the bars are measured, not drawn by hand.
 */
const UNIT = 196; // px of braking distance at 40 km/h
const V40 = 4;
const BR = 30;
const slow = brakeRun({t0: 0, v0: V40, brakeAt: BR, rise: 1, dist: UNIT, len: 320, diveCm: 3.4});
const fast = brakeRun({t0: 0, v0: V40 * 2, brakeAt: BR, rise: 1, dist: UNIT * 4, len: 320, diveCm: 3.4});
const LINE = 150; // both brake from this line

export const SpeedDistanceMultiplier: React.FC<{f: number; brakeAt: number; stopAt: number; fourAt: number; whyAt: number}> = ({f, brakeAt, stopAt, fourAt, whyAt}) => {
  const sim = pw(f, [[brakeAt - 40, BR - 34], [brakeAt, BR], [stopAt, fast.stopAt]]);
  const row = (y: number, r: typeof slow, v0: number, kmh: string, n: number, rc: string) => {
    const x0 = LINE - v0 * BR;
    const front = x0 + runAt(r, sim).x;
    const done = f >= stopAt;
    return (
      <g>
        <rect x={0} y={y} width={1080} height={104} fill={C4.road} />
        <rect x={0} y={y} width={1080} height={6} fill={C4.ink} />
        <path d={`M ${LINE} ${y + 6} V ${y + 98}`} stroke="#FFFFFF" strokeWidth={6} />
        {front > LINE ? <rect x={LINE} y={y + 22} width={front - LINE} height={58} fill={C4.red} stroke={C4.ink} strokeWidth={4} /> : null}
        {Array.from({length: n}, (_, i) => {
          const bx = LINE + UNIT * (i + 0.5);
          return front >= LINE + UNIT * (i + 1) - 2 ? <T key={i} x={bx} y={y + 64} t={n === 1 ? '1×' : `${i + 1}`} size={38} face="mono" fill="#FFFFFF" rc={`${rc}-u${i}`} /> : null;
        })}
        {Array.from({length: n - 1}, (_, i) => (front > LINE + UNIT * (i + 1) ? <path key={i} d={`M ${LINE + UNIT * (i + 1)} ${y + 22} v 58`} stroke={C4.ink} strokeWidth={4} /> : null))}
        <DiagramBike f={f} who="CAPTAIN" run={r} sim={sim} frontX0={x0} y={y} s={1.12} rider />
        <T x={1008} y={y - 150} t={kmh} size={84} face="mono" anchor="end" rc={`${rc}-v`} />
        <T x={1008} y={y - 110} t="KM/H" size={32} anchor="end" fill={C4.muted} rc={`${rc}-kmh`} />
        {done && n === 1 ? <Pill x={LINE + UNIT + 150} y={y + 52} t="1× DISTANCE" size={30} bg="#FFFFFF" fg={C4.ink} k={pk(f, stopAt, 8)} rc={`${rc}-one`} /> : null}
      </g>
    );
  };
  const big = pk(f, fourAt, 9);
  return (
    <g>
      <T x={72} y={326} t="2× SPEED" size={92} face="head" anchor="start" rc="sp-2" k={ramp(f, brakeAt - 40, brakeAt - 32, EASE.out)} />
      <T x={72} y={420} t="4× BRAKING DISTANCE*" size={92} face="head" anchor="start" maxW={936} fill={C4.red} rc="sp-4" k={big} />
      {row(710, slow, V40, '40', 1, 'sp-a')}
      {row(1040, fast, V40 * 2, '80', 4, 'sp-b')}
      <T x={540} y={1196} t="*AT THE SAME DECELERATION." size={30} fill={C4.ink} rc="sp-n1" k={ramp(f, whyAt, whyAt + 8)} />
      <T x={540} y={1230} t="EXCLUDES REACTION DISTANCE." size={30} fill={C4.ink} rc="sp-n2" k={ramp(f, whyAt, whyAt + 8)} />
    </g>
  );
};
