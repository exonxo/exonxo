import React from 'react';
import {LOOK, Place} from '../../episodes/ep03b/scenes/common';
import {RigBike, rigPt} from '../../episodes/ep03b/scenes/b_rig';
import {EASE, ramp} from '../../lib/anim';
import {VerdictMark} from '../hud/ep03/common';
import {BIKE} from '../moto';
import {seatedRelaxed} from '../moto/poses';
import {Arrow, C4, Pill, T, pk} from './kit';

const V = 'ronin' as const;
const WB = BIKE[V].wheelbase;
const POSE = seatedRelaxed(V);

/** Centre-of-mass symbol. */
export const CoM: React.FC<{x: number; y: number; r?: number; k?: number}> = ({x, y, r = 24, k = 1}) => (k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <circle r={r + 4} fill={C4.ink} />
    <circle r={r} fill="#FFFFFF" />
    <path d={`M 0 0 L 0 ${-r} A ${r} ${r} 0 0 1 ${r} 0 Z M 0 0 L 0 ${r} A ${r} ${r} 0 0 1 ${-r} 0 Z`} fill={C4.ink} />
  </g>
));

/**
 * Tyre loading: `b` 0 = steady speed, 1 = controlled deceleration. The arrows under the tyres are the
 * load on each tyre (their sum stays constant); qualitative, no ratios.
 */
export const LoadTransferAnimation: React.FC<{f: number; b: number; roll: number; showCom: number; moreAt: number; lessAt: number; frontAt?: number}> = ({f, b, roll, showCom, moreAt, lessAt, frontAt}) => {
  const Y = 1070;
  const s = 3.1;
  const x0 = 262;
  const xf = x0 + WB * s;
  const com = rigPt(V, x0, Y, s, [66, -74], 4.6 * b);
  const lr = 84 - 44 * b;
  const lf = 84 + 44 * b;
  const load = (x: number, len: number, col: string) => <Arrow a={[x, Y + 10 + len]} b={[x, Y + 8]} w={18 + 10 * (len / 84)} color={col} outline="#FFFFFF" />;
  return (
    <g>
      <Pill x={b < 0.3 ? 218 : 306} y={400} t={b < 0.3 ? 'A  STEADY SPEED' : 'B  CONTROLLED BRAKING'} size={34} bg={b < 0.3 ? C4.ink : C4.red} rc="lt-state" />
      <Place x={x0} y={Y} s={s}>
        <RigBike variant={V} look={LOOK.CAPTAIN} frame={f} distCm={roll} dive={4.6 * b} load={0.6 * b} brake={b > 0.05} pose={POSE} headlight={false} />
      </Place>
      {load(x0, lr, C4.steel)}
      {load(xf, lf, b > 0.05 ? C4.good : C4.steel)}
      {/* direction of travel / braking force at the contact patches / inertia at the centre of mass */}
      <Arrow a={[868, 850]} b={[1010, 850]} w={20} color="#FFFFFF" k={showCom} />
      <T x={938} y={815} t="TRAVEL" size={30} rc="lt-travel" k={showCom} />
      <Arrow a={[xf - 16, Y - 14]} b={[xf - 16 - 170 * b, Y - 14]} w={18} color={C4.red} k={b} />
      <Arrow a={[x0 - 16, Y - 14]} b={[x0 - 16 - 84 * b, Y - 14]} w={14} color={C4.red} k={b} />
      <T x={1008} y={Y + 62} t="BRAKING FORCE" size={28} fill="#FF8A7E" anchor="end" rc="lt-force" k={ramp(b, 0.5, 1)} />
      <Arrow a={com} b={[com[0] + 60 + 120 * b, com[1]]} w={20} color={C4.amber} k={ramp(b, 0.1, 0.8)} />
      <CoM x={com[0]} y={com[1]} k={showCom} />
      <T x={com[0] - 150} y={com[1] - 190} t="CENTRE OF MASS" size={28} rc="lt-com" k={showCom * (1 - ramp(b, 0, 0.4))} />
      {showCom > 0 && b < 0.4 ? <path d={`M ${com[0] - 150} ${com[1] - 180} L ${com[0] - 22} ${com[1] - 20}`} stroke={C4.ink} strokeWidth={4} opacity={showCom * (1 - ramp(b, 0, 0.4))} /> : null}
      <g>
        <T x={820} y={500} t="MORE LOAD" size={46} face="head" fill="#12874A" rc="lt-more" k={pk(f, moreAt, 8)} maxW={330} />
        <T x={820} y={542} t="AT THE FRONT" size={34} rc="lt-more2" k={pk(f, moreAt + 2, 8)} />
        <T x={228} y={500} t="LESS LOAD" size={46} face="head" fill={C4.muted} rc="lt-less" k={pk(f, lessAt, 8)} maxW={330} />
        <T x={228} y={542} t="AT THE REAR" size={34} rc="lt-less2" k={pk(f, lessAt + 2, 8)} />
      </g>
      {frontAt !== undefined && f >= frontAt ? <circle cx={xf} cy={Y - BIKE[V].frontR * s} r={(BIKE[V].frontR + 5) * s} fill="none" stroke={C4.good} strokeWidth={10} opacity={0.55 + 0.45 * Math.sin((f - frontAt) / 4)} /> : null}
    </g>
  );
};

/** Rear only / front only / both together: which tyre's grip is being used. Concept, not a timed test. */
export const BrakeUseComparison: React.FC<{f: number; at: [number, number, number]}> = ({f, at}) => {
  const rows = [
    {t: 'REAR ONLY', sub: 'FRONT GRIP UNUSED', r: 1, fr: 0, kind: 'bad' as const},
    {t: 'FRONT ONLY', sub: 'REAR GRIP UNUSED', r: 0, fr: 1, kind: 'bad' as const},
    {t: 'BOTH TOGETHER', sub: 'COORDINATED', r: 1, fr: 1, kind: 'good' as const},
  ];
  const s = 1.38;
  return (
    <g>
      {rows.map((o, i) => {
        const k = ramp(f, at[i], at[i] + 8, EASE.out);
        if (k <= 0) return null;
        const y = 610 + i * 282;
        const x = 130 - 60 * (1 - k);
        const d = 1.2 + 2 * o.r * 0.4 + 2.4 * o.fr;
        const wheel = (cx: number, r: number, on: number, key: string) => <circle key={key} cx={cx} cy={y - r * s} r={(r + 5) * s} fill="none" stroke={on ? C4.good : C4.steel} strokeWidth={on ? 9 : 5} strokeDasharray={on ? undefined : '9 9'} />;
        return (
          <g key={o.t} opacity={k}>
            <rect x={40} y={y} width={1000} height={9} fill={C4.ink} />
            <Place x={x} y={y} s={s}>
              <RigBike variant={V} look={LOOK.CAPTAIN} frame={f} distCm={f * 9} dive={d} load={0.3} brake pose={POSE} headlight={false} shadow={false} />
            </Place>
            {wheel(x, BIKE[V].rearR, o.r, 'r')}
            {wheel(x + WB * s, BIKE[V].frontR, o.fr, 'f')}
            <T x={440} y={y - 104} t={o.t} size={54} face="head" anchor="start" maxW={450} rc={`bu-${i}`} />
            <T x={440} y={y - 56} t={o.sub} size={34} anchor="start" fill={o.kind === 'good' ? '#12874A' : C4.muted} rc={`bu-s${i}`} />
            <VerdictMark x={960} y={y - 104} r={44} kind={o.kind} k={pk(f, at[i] + 6, 9)} />
          </g>
        );
      })}
      <T x={1008} y={1224} t="CONCEPT ONLY, NOT A TIMED TEST" size={26} fill={C4.muted} anchor="end" rc="bu-note" k={ramp(f, at[0], at[0] + 8)} />
    </g>
  );
};
