import React, {useId} from 'react';
import {LOOK, Place} from '../../episodes/ep03b/scenes/common';
import {RigBike, rigPt} from '../../episodes/ep03b/scenes/b_rig';
import {Inset} from '../../episodes/ep03b/scenes/b_insets';
import {EASE, ramp} from '../../lib/anim';
import {VerdictMark} from '../hud/ep03/common';
import {RiderRear} from '../signals/RiderRear';
import {BIKE} from '../moto';
import {POSE_HEAD_TILT, STIFF_HEAD_TILT, seatedRelaxed, seatedStiff} from '../moto/poses';
import {BrakePressureVisualization, PRESSURE} from './BrakePressureVisualization';
import {BrakeLeverCloseup} from './Closeups';
import {C4, T, pk} from './kit';

/** Two stacked cards: wrong (red) then right (green). Children draw in a 936 x 400 card, ground at y 372. */
export const BrakingMistakeComparison: React.FC<{f: number; at: number; fixAt: number; n: string; title: string; wrong: string; right: string; bad: React.ReactNode; good: React.ReactNode; ground?: boolean}> = ({f, at, fixAt, n, title, wrong, right, bad, good, ground = true}) => {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const card = (y: number, k: number, kind: 'good' | 'bad', text: string, node: React.ReactNode, mAt: number) => (k <= 0 ? null : (
    <g transform={`translate(${72 + 60 * (1 - k)} ${y})`} opacity={k}>
      <clipPath id={`${id}${kind}`}><rect width={936} height={400} rx={24} /></clipPath>
      <rect width={936} height={400} rx={24} fill="#FFFFFF" />
      <g clipPath={`url(#${id}${kind})`}>
        {ground ? <rect y={372} width={936} height={28} fill={C4.road} /> : null}
        {node}
      </g>
      <rect width={936} height={400} rx={24} fill="none" stroke={kind === 'good' ? C4.good : C4.red} strokeWidth={9} />
      <VerdictMark x={62} y={62} r={36} kind={kind} k={pk(f, mAt, 9)} />
      <T x={118} y={77} t={text} size={42} anchor="start" maxW={780} rc={`mk-${n}-${kind}`} />
    </g>
  ));
  return (
    <g>
      <T x={72} y={326} t={n} size={70} face="mono" anchor="start" fill={C4.red} rc={`mk-n${n}`} k={ramp(f, at, at + 6)} />
      <T x={180} y={326} t={title} size={66} face="head" anchor="start" maxW={828} rc={`mk-t${n}`} k={ramp(f, at + 2, at + 8)} />
      {card(368, ramp(f, at, at + 7, EASE.out), 'bad', wrong, bad, at + 8)}
      {card(796, ramp(f, fixAt, fixAt + 7, EASE.out), 'good', right, good, fixAt + 8)}
    </g>
  );
};

const V = 'ronin' as const;
const POSE = seatedRelaxed(V);
const S = 1.62;
const glow = (x: number, r: number, on: boolean) => <circle cx={x} cy={372 - r * S} r={(r + 5) * S} fill="none" stroke={on ? C4.good : C4.red} strokeWidth={on ? 9 : 5} strokeDasharray={on ? undefined : '9 9'} />;

/** Rear-only vs both-brakes side view. */
export const BrakeWheelsArt: React.FC<{f: number; both: boolean}> = ({f, both}) => {
  const x = 330;
  return (
    <g>
      <Place x={x} y={372} s={S}><RigBike variant={V} look={LOOK.CAPTAIN} frame={f} distCm={f * 8} dive={both ? 4 : 1} load={both ? 0.4 : 0.1} brake pose={POSE} headTilt={POSE_HEAD_TILT.seatedRelaxed} headlight={false} /></Place>
      {glow(x, BIKE[V].rearR, true)}
      {glow(x + BIKE[V].wheelbase * S, BIKE[V].frontR, both)}
    </g>
  );
};

/** Lever snapped vs squeezed, with the pressure curve. */
export const GrabArt: React.FC<{f: number; at: number; grab: boolean}> = ({f, at, grab}) => {
  const k = ramp(f, at + 6, at + 46, (x) => x);
  const fn = grab ? PRESSURE.grab : PRESSURE.progressive;
  return (
    <g>
      <Inset cx={250} cy={236} r={112} k={1} gauge={fn(k)} gaugeColor={grab ? C4.red : C4.good}>
        <BrakeLeverCloseup look={LOOK.CAPTAIN} throttle={0} reach={1} squeeze={fn(k)} hot={grab && k > 0.15} dial={false} />
      </Inset>
      <BrakePressureVisualization x={500} y={116} w={360} h={180} k={k} shape={fn} color={grab ? C4.red : C4.good} title="BRAKE PRESSURE" rc={`gr-${grab}`} />
    </g>
  );
};

/** Locked elbows vs relaxed arms, legs supporting. */
export const RiderPostureComparison: React.FC<{f: number; stiff: boolean}> = ({f, stiff}) => (
  <g>
  <Place x={330} y={552} s={2.55}>
    <RigBike variant={V} look={LOOK.CAPTAIN} frame={f} distCm={f * 8} dive={3} load={stiff ? 1 : 0.2} brake pose={stiff ? seatedStiff(V) : POSE} headTilt={stiff ? STIFF_HEAD_TILT : POSE_HEAD_TILT.seatedRelaxed} headlight={false} />
  </Place>
  {(() => {
    // ring on the elbow: the thing to look at
    const p = stiff ? seatedStiff(V) : POSE;
    const [ex, ey] = rigPt(V, 330, 552, 2.55, p.elbow, 3);
    return <g><circle cx={ex} cy={ey} r={34} fill="none" stroke={stiff ? C4.red : C4.good} strokeWidth={9} /><path d={`M ${ex + 34} ${ey - 8} L 690 178`} stroke={stiff ? C4.red : C4.good} strokeWidth={6} /><T x={700} y={164} t={stiff ? 'LOCKED' : 'BENT'} size={40} face="head" anchor="start" fill={stiff ? C4.red : '#12874A'} rc={`ps-${stiff}`} maxW={210} /></g>;
  })()}
  </g>
);

/** Grip budget: leaning uses part of the grip, so less is left for braking. Qualitative. */
export const LeanGripArt: React.FC<{f: number; lean: number; share: number; rc: string}> = ({f, lean, share, rc}) => {
  const W = 420;
  const used = W * share;
  return (
    <g>
      <Place x={250 + lean * 1.2} y={374} s={1.62} rot={-lean}><RiderRear frame={f} pose="grip" view="rear" ride={false} brake shadow={false} /></Place>
      <T x={470} y={164} t="AVAILABLE GRIP" size={32} anchor="start" rc={`${rc}-h`} />
      <rect x={470} y={184} width={W} height={64} rx={10} fill={C4.good} stroke={C4.ink} strokeWidth={5} />
      <rect x={470} y={184} width={used} height={64} rx={10} fill={C4.amber} stroke={C4.ink} strokeWidth={5} />
      <circle cx={484} cy={288} r={13} fill={C4.amber} stroke={C4.ink} strokeWidth={3} />
      <T x={508} y={299} t="USED BY LEANING" size={30} anchor="start" rc={`${rc}-a`} />
      <circle cx={484} cy={334} r={13} fill={C4.good} stroke={C4.ink} strokeWidth={3} />
      <T x={508} y={345} t="LEFT FOR BRAKING" size={30} anchor="start" rc={`${rc}-b`} />
    </g>
  );
};
