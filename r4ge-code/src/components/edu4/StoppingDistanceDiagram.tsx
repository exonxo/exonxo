import React from 'react';
import {LOOK, BIKE_OF, Place, type Who} from '../../episodes/ep03b/scenes/common';
import {RigBike} from '../../episodes/ep03b/scenes/b_rig';
import {brakeRun, runAt, type BrakeRun} from '../../episodes/ep03b/scenes/b_motion';
import {BIKE} from '../moto';
import {C4} from './kit';

/** One bike on a diagram road: position, wheel roll, dive and brake light all come from one simulation. */
export const DiagramBike: React.FC<{f: number; who: Who; run: BrakeRun; sim: number; frontX0: number; y: number; s: number; rider?: boolean}> = ({f, who, run, sim, frontX0, y, s, rider = true}) => {
  const v = BIKE_OF[who].variant;
  const m = runAt(run, sim);
  const front = frontX0 + m.x;
  const x = front - (BIKE[v].wheelbase + BIKE[v].frontR) * s;
  return (
    <Place x={x} y={y} s={s}>
      <RigBike variant={v} look={rider ? LOOK[who] : null} frame={f} distCm={m.x / s} dive={m.dive} load={m.load} brake={m.braking} pose={BIKE[v].pose} headlight={false} />
    </Place>
  );
};

/** Simulated hazard: a soft cue board on a pole; lights red on the cue. */
export const CueBoard: React.FC<{x: number; y: number; s?: number; on: number}> = ({x, y, s = 1, on}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={34} ry={7} fill="#0D0D0D" opacity={0.25} />
    <path d="M -24 0 L 24 0 L 7 -16 L -7 -16 Z" fill={C4.ink} />
    <rect x={-5} y={-170} width={10} height={160} fill="#8A8F97" stroke={C4.ink} strokeWidth={3} />
    {on > 0 ? <circle cx={0} cy={-206} r={62 + 18 * on} fill={C4.red} opacity={0.28 * on} /> : null}
    <rect x={-44} y={-250} width={88} height={88} rx={16} fill={C4.ink} stroke="#F4F1EA" strokeWidth={5} />
    <circle cx={0} cy={-206} r={29} fill={on > 0.5 ? C4.red : '#4A2622'} />
    {on > 0.5 ? <circle cx={-9} cy={-215} r={8} fill="#FFFFFF" opacity={0.55} /> : null}
  </g>
);

/** Yellow (reaction) and red (braking) distance painted on the road behind the front tyre. */
export const DistanceBar: React.FC<{x0: number; xBrake: number; front: number; y: number; h?: number}> = ({x0, xBrake, front, y, h = 30}) => {
  const a = Math.min(front, xBrake);
  return (
    <g>
      {front > x0 ? <rect x={x0} y={y} width={a - x0} height={h} fill={C4.amber} stroke={C4.ink} strokeWidth={4} /> : null}
      {front > xBrake ? <rect x={xBrake} y={y} width={front - xBrake} height={h} fill={C4.red} stroke={C4.ink} strokeWidth={4} /> : null}
    </g>
  );
};

export const StoppingDistanceDiagram: React.FC<{
  f: number; sim: number; run: BrakeRun; frontX0: number; cueX: number; brakeX: number; roadY: number; s?: number;
  who?: Who; cueOn: number; hazardX: number;
}> = ({f, sim, run, frontX0, cueX, brakeX, roadY, s = 1.62, who = 'CAPTAIN', cueOn, hazardX}) => {
  const front = frontX0 + runAt(run, sim).x;
  return (
    <g>
      <CueBoard x={hazardX} y={roadY + 4} s={1.15} on={cueOn} />
      <DistanceBar x0={cueX} xBrake={brakeX} front={front} y={roadY + 16} />
      <DiagramBike f={f} who={who} run={run} sim={sim} frontX0={frontX0} y={roadY} s={s} />
    </g>
  );
};
export {brakeRun, runAt};
