import React from 'react';
import {HUNTER} from '../../../../components/characters/looks';
import {Glow, INK, blinkOn} from '../../../../components/moto/ink';
import {RiderRear, riderRearAnchors} from '../../../../components/signals';
import {makeCam, type P3} from '../../../../components/signals/cam';
import {LUG, LUG_CM} from '../luggage';

/**
 * NEWBIE ON THE LOADED HUNTER, FROM BEHIND (the chase view). `RiderRear` draws him and the bike; the luggage of
 * kit/luggage.tsx is added here from the same sizes and colours (LUG, LUG_CM), through the same camera, so the tail bag
 * and the two saddlebags are plainly the bags of the side view. The rear indicators sit behind the bags, so they are
 * drawn again on top; the right one blinks with `indicator`.
 * Units cm, origin = the rear tyre's contact patch, like RiderRear.
 */
const cam = makeCam(0, 6);
const pt = (q: P3) => cam.p(q);
const f = (q: P3) => { const [x, y] = pt(q); return `${x.toFixed(2)} ${y.toFixed(2)}`; };
const S = {stroke: INK, strokeWidth: 0.95, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const T = LUG_CM.tail, B = LUG_CM.bag;
const HW = T.width / 2;
/** the saddlebags hang outside the shock absorbers: inner face 14.5 cm from the centre line */
const BAG_IN = 14.5, BAG_OUT = BAG_IN + B.thick;

export const RearLuggage: React.FC<{bob?: number}> = ({bob = 0}) => {
  const zT = T.x0, zTf = T.x1, zB = B.x0, zBf = B.x1;
  return (
    <g transform={`translate(0 ${bob.toFixed(2)})`}>
      {[-1, 1].map((s) => (
        <g key={s}>
          {/* yoke strap up over the seat, under the tail bag */}
          <path d={`M ${f([s * (BAG_IN + 2), B.top + 1, zB])} L ${f([s * (BAG_IN + 7), B.top + 1, zB])} L ${f([s * 13, T.base, zB])} L ${f([s * 9, T.base, zB])} Z`} fill={LUG.strap} {...S} strokeWidth={0.6} />
          {/* top face, rear face */}
          <path d={`M ${f([s * BAG_IN, B.top, zB])} L ${f([s * BAG_OUT, B.top, zB])} L ${f([s * BAG_OUT, B.top, zBf])} L ${f([s * BAG_IN, B.top, zBf])} Z`} fill={LUG.flap} {...S} />
          <path d={`M ${f([s * (BAG_IN + 0.6), B.top, zB])} L ${f([s * (BAG_OUT - 0.8), B.top, zB])} Q ${f([s * BAG_OUT, B.top, zB])} ${f([s * BAG_OUT, B.top + 2, zB])} L ${f([s * (BAG_OUT - 0.6), B.bottom - 3, zB])} Q ${f([s * (BAG_OUT - 0.8), B.bottom, zB])} ${f([s * (BAG_OUT - 3.4), B.bottom, zB])} L ${f([s * (BAG_IN + 2.6), B.bottom, zB])} Q ${f([s * BAG_IN, B.bottom, zB])} ${f([s * BAG_IN, B.bottom - 3, zB])} Z`} fill={LUG.body} {...S} />
          <path d={`M ${f([s * BAG_IN, B.bottom - 7, zB])} L ${f([s * (BAG_OUT - 0.5), B.bottom - 7, zB])} L ${f([s * (BAG_OUT - 0.7), B.bottom - 3, zB])} Q ${f([s * (BAG_OUT - 0.8), B.bottom, zB])} ${f([s * (BAG_OUT - 3.4), B.bottom, zB])} L ${f([s * (BAG_IN + 2.6), B.bottom, zB])} Q ${f([s * BAG_IN, B.bottom, zB])} ${f([s * BAG_IN, B.bottom - 3, zB])} Z`} fill={LUG.shade} opacity={0.7} />
          {/* flap edge, reflective band */}
          <path d={`M ${f([s * BAG_IN, B.top, zB])} L ${f([s * BAG_OUT, B.top, zB])} L ${f([s * (BAG_OUT - 0.2), B.top + 9.4, zB])} L ${f([s * (BAG_IN + 0.1), B.top + 8.6, zB])} Z`} fill={LUG.flap} {...S} strokeWidth={0.5} />
          <path d={`M ${f([s * (BAG_IN + 2.4), B.bottom - 4.6, zB])} L ${f([s * (BAG_OUT - 2.6), B.bottom - 4.6, zB])}`} stroke={LUG.band} strokeWidth={1.5} strokeLinecap="round" />
        </g>
      ))}
      {/* tail bag: top face, rear face, lid seam, the strap over it, reflective band, red pull tab */}
      <path d={`M ${f([-HW + 1, T.top, zT])} L ${f([HW - 1, T.top, zT])} L ${f([HW - 1.6, T.top + 1.6, zTf])} L ${f([-HW + 1.6, T.top + 1.6, zTf])} Z`} fill={LUG.flap} {...S} />
      <path d={`M ${f([-HW + 3, T.top, zT])} L ${f([HW - 3, T.top, zT])} Q ${f([HW, T.top, zT])} ${f([HW, T.top + 3, zT])} L ${f([HW - 0.4, T.base - 2.4, zT])} Q ${f([HW - 0.6, T.base, zT])} ${f([HW - 3.4, T.base, zT])} L ${f([-HW + 3.4, T.base, zT])} Q ${f([-HW + 0.6, T.base, zT])} ${f([-HW + 0.4, T.base - 2.4, zT])} L ${f([-HW, T.top + 3, zT])} Q ${f([-HW, T.top, zT])} ${f([-HW + 3, T.top, zT])} Z`} fill={LUG.body} {...S} />
      <path d={`M ${f([-HW + 0.4, T.base - 6.4, zT])} L ${f([HW - 0.4, T.base - 6.4, zT])} L ${f([HW - 0.4, T.base - 2.4, zT])} Q ${f([HW - 0.6, T.base, zT])} ${f([HW - 3.4, T.base, zT])} L ${f([-HW + 3.4, T.base, zT])} Q ${f([-HW + 0.6, T.base, zT])} ${f([-HW + 0.4, T.base - 2.4, zT])} Z`} fill={LUG.shade} opacity={0.75} />
      <path d={`M ${f([-HW, T.top + 8, zT])} L ${f([HW, T.top + 8, zT])}`} stroke={INK} strokeWidth={0.5} fill="none" /><path d={`M ${f([-HW + 0.6, T.top + 9, zT])} L ${f([HW - 0.6, T.top + 9, zT])}`} stroke={LUG.flap} strokeWidth={0.7} fill="none" />
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${f([s * (HW - 4.6), T.top, zT])} L ${f([s * (HW - 1), T.top, zT])} Q ${f([s * (HW + 0.2), T.top, zT])} ${f([s * (HW + 0.2), T.top + 3, zT])} L ${f([s * (HW + 0.2), T.base - 1, zT])} L ${f([s * (HW - 3.2), T.base - 0.2, zT])} L ${f([s * (HW - 3.4), T.top + 3.6, zT])} Z`} fill={LUG.strap} {...S} strokeWidth={0.5} />
          <rect x={pt([s * (HW - 1.6), 0, zT])[0] - 2} y={pt([0, T.top + 11.4, zT])[1]} width={4} height={3} rx={0.5} fill={LUG.buckle} {...S} strokeWidth={0.5} />
        </g>
      ))}
      <path d={`M ${f([-HW + 4.6, T.top, zT])} L ${f([HW - 4.6, T.top, zT])} L ${f([HW - 4.6, T.top + 2.6, zT])} L ${f([-HW + 4.6, T.top + 2.6, zT])} Z`} fill={LUG.strap} opacity={0.9} />
      <path d={`M ${f([-HW + 6, T.base - 9.4, zT])} L ${f([HW - 6, T.base - 9.4, zT])}`} stroke={LUG.band} strokeWidth={2.2} strokeLinecap="round" />
      <path d={`M ${f([HW - 6.6, T.top + 8, zT])} l 2.8 3 l -2.2 1 z`} fill={LUG.tab} {...S} strokeWidth={0.4} />
      <path d={`M ${f([-HW + 3.4, T.top + 1.2, zT])} L ${f([HW - 7, T.top + 1.2, zT])}`} stroke="#7C8CA0" strokeWidth={0.6} strokeLinecap="round" opacity={0.8} />
    </g>
  );
};

export type NewbieRearProps = {
  f: number;
  brake?: boolean;
  /** the indicator that is switched on (it blinks by itself, 10 frames on, 10 off) */
  indicator?: 'left' | 'right' | null;
  /** −1…1, + = he looks to his right (a shoulder check) */
  headTurn?: number;
  /** deg, + = leaning to his right */
  lean?: number;
  shadow?: boolean;
};
export const NewbieRear: React.FC<NewbieRearProps> = ({f: fr, brake = false, indicator = null, headTurn = 0, lean = 0, shadow = true}) => {
  const an = riderRearAnchors({frame: fr, pose: 'grip', view: 'rear', bike: 'hunter350', look: HUNTER});
  const bob = Math.sin((fr / 30) * Math.PI * 2 * 1.3) * 0.18;
  const on = !!indicator && blinkOn(fr);
  const ind = (s: number) => pt([s * 14, -72.4 + bob, -23.6]);
  return (
    <g transform={`rotate(${lean.toFixed(2)})`}>
      <RiderRear frame={fr} pose="grip" look={HUNTER} bike="hunter350" view="rear" patch={false} brake={brake} headTurn={headTurn} shadow={shadow} idle={0} />
      <RearLuggage bob={bob} />
      {[-1, 1].map((s) => {
        const [x, y] = ind(s);
        const lit = on && ((s > 0 && indicator === 'right') || (s < 0 && indicator === 'left'));
        return (
          <g key={s}>
            {lit ? <Glow cx={x} cy={y} r={26} color="#FFB81F" o={0.95} /> : null}
            <path d={`M ${pt([s * 5, -73 + bob, -22])[0].toFixed(2)} ${(y + 0.3).toFixed(2)} L ${x.toFixed(2)} ${y.toFixed(2)}`} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
            <ellipse cx={x} cy={y} rx={3.3} ry={2.8} fill={lit ? '#FFE07A' : '#C97F16'} stroke={INK} strokeWidth={0.6} />
          </g>
        );
      })}
      {brake ? <Glow cx={an.tailLamp[0]} cy={an.tailLamp[1]} r={30} color="#FF3B2A" o={0.9} /> : null}
    </g>
  );
};
