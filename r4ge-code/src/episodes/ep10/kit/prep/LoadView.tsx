import React from 'react';
import {C4, Stage} from '../../../../components/edu4/kit';
import {Motorcycle} from '../../../../components/moto';
import {BikeView} from '../../../../components/moto/views/BikeView';
import {HunterLuggage, LUG} from '../luggage';

/**
 * Scene 3, the lesson: the Hunter seen through from the side, on the drawing board. The luggage is the episode's own
 * (kit/luggage: one tail bag on the pillion seat, two equal saddlebags) and it moves from the wrong place to the right one:
 *   the tail bag comes DOWN from where the pile stood, the saddlebags come FORWARD to the rider, a rear view shows them EQUAL.
 * Wrong places are dashed and carry a red cross: a bag on the handlebar, a strap hanging at the chain.
 * No numbers anywhere: the load limit is in each bike's own manual.
 */
const INK = C4.ink;
export const LOAD = {x: 280, y: 1236, s: 5.8} as const;
const c01 = (v: number) => Math.max(0, Math.min(1, v));
const popS = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 0.16 * Math.sin(Math.PI * t) - (1 - t) ** 3);
const px = (cx: number, cy: number): [number, number] => [LOAD.x + cx * LOAD.s, LOAD.y + cy * LOAD.s];

export const Mark: React.FC<{x: number; y: number; k: number; ok?: boolean; r?: number}> = ({x, y, k, ok, r = 34}) =>
  k <= 0.01 ? null : (
    <g transform={`translate(${x} ${y}) scale(${popS(c01(k)).toFixed(3)})`}>
      <circle r={r} fill={ok ? C4.good : C4.red} stroke={INK} strokeWidth={5} />
      {ok ? <path d={`M ${-r * 0.46} ${r * 0.02} L ${-r * 0.12} ${r * 0.38} L ${r * 0.48} ${-r * 0.34}`} fill="none" stroke={INK} strokeWidth={r * 0.24} strokeLinecap="round" strokeLinejoin="round" />
        : <path d={`M ${-r * 0.38} ${-r * 0.38} L ${r * 0.38} ${r * 0.38} M ${r * 0.38} ${-r * 0.38} L ${-r * 0.38} ${r * 0.38}`} fill="none" stroke="#FFFFFF" strokeWidth={r * 0.24} strokeLinecap="round" />}
    </g>
  );

/** a dashed outline where a bag must NOT be (cm, in the bike's space) */
const Ghost: React.FC<{d: string; k?: number}> = ({d, k = 1}) => (k <= 0.01 ? null : <path d={d} fill={C4.red} fillOpacity={0.12 * k} stroke={C4.red} strokeWidth={0.9} strokeDasharray="2.4 1.8" strokeLinejoin="round" opacity={k} />);
/** where the pile stood: the tail bag starts up there */
const HIGH = [-20, -34] as const;
const TAIL_BOX = 'M -15 -89 C -16.6 -96 -16.4 -104 -14.4 -109.6 Q -13 -112.6 -9 -112.4 L 14 -110.6 Q 18.4 -110 19 -105.6 C 19.8 -98 19.6 -91 18.6 -85.4 Z';
const BAR_BAG = 'M 82 -91 H 100 L 101.4 -68 Q 101.4 -65.4 98.8 -65.4 H 83.2 Q 80.6 -65.4 80.6 -68 Z M 86 -91 L 90.4 -102 M 96 -91 L 91.6 -102';

/** the drive chain, seen through the bike: grey, amber while a strap is near it */
const Chain: React.FC<{warn: number}> = ({warn}) => {
  const c = warn > 0.02 ? C4.amber : '#6B7078';
  return (
    <g fill="none" strokeLinecap="round">
      {warn > 0.02 ? <path d="M -6 -47 L 60 -45 L 62 -29 L -6 -17 Q -15 -31 -6 -47 Z" fill={C4.amber} opacity={0.2 * warn} /> : null}
      {['M 0 -40.6 L 58 -40.6', 'M 0 -22.2 L 58 -33.4'].map((d) => <g key={d}><path d={d} stroke={INK} strokeWidth={2.6} /><path d={d} stroke={c} strokeWidth={1.4} strokeDasharray="1.2 0.7" /></g>)}
      <circle cx={0} cy={-31.4} r={9.2} stroke={INK} strokeWidth={2.4} /><circle cx={0} cy={-31.4} r={9.2} stroke={c} strokeWidth={1.2} strokeDasharray="1.2 0.9" />
      <circle cx={58} cy={-37} r={3.6} fill={c} stroke={INK} strokeWidth={0.7} />
    </g>
  );
};
/** the loose end of a saddlebag strap: `len` cm of it hang down from the buckle towards the chain */
const StrapEnd: React.FC<{len: number; f: number}> = ({len, f}) => {
  const sway = Math.sin(f / 5) * 0.06 * len;
  const d = `M -2.6 -63 C ${(-2.6 + sway * 0.4).toFixed(2)} ${(-63 + len * 0.4).toFixed(2)} ${(-3.4 - sway).toFixed(2)} ${(-63 + len * 0.7).toFixed(2)} ${(-2.2 + sway).toFixed(2)} ${(-63 + len).toFixed(2)}`;
  return <g fill="none" strokeLinecap="round"><path d={d} stroke={INK} strokeWidth={3.5} /><path d={d} stroke={LUG.strap} strokeWidth={2.4} /><path d={d} stroke="#4A4E55" strokeWidth={0.5} strokeDasharray="1 1.2" /></g>;
};

/**
 * The rear view: the same bike from behind with the same luggage. One saddlebag starts fuller than the other and the bike
 * hangs to that side; it comes down to the size of its twin, the bike stands straight and the sign between them turns to "=".
 */
const RearInset: React.FC<{x: number; y: number; r: number; k: number; level: number}> = ({x, y, r, k, level}) => {
  if (k <= 0.01) return null;
  const s = (r * 2) / 126, un = 1 - level, lean = un * -4.5, eq = level > 0.94;
  const bag = (side: number, grow: number) => (
    <g key={side} transform={`translate(${side * 12.4} -86) scale(${(side * (1 + grow * 0.42)).toFixed(3)} ${(1 + grow * 0.34).toFixed(3)})`}>
      <rect x={0} y={0} width={17.6} height={31} rx={3.6} fill={LUG.body} stroke={INK} strokeWidth={1.1} />
      <path d="M 0 21 H 17.6 V 27.4 Q 17.6 31 14 31 H 3.6 Q 0 31 0 27.4 Z" fill={LUG.shade} opacity={0.75} />
      <path d="M 0 3.6 Q 0 0 3.6 0 H 14 Q 17.6 0 17.6 3.6 V 10 Q 9 12.6 0 10 Z" fill={LUG.flap} stroke={INK} strokeWidth={0.7} />
      <rect x={7} y={0} width={3.6} height={19} fill={LUG.strap} /><rect x={6.2} y={12.6} width={5.2} height={3.6} rx={0.6} fill={LUG.buckle} stroke={INK} strokeWidth={0.5} />
      <path d="M 3 26.6 H 14.6" stroke={LUG.band} strokeWidth={1.6} strokeLinecap="round" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${popS(c01(k)).toFixed(3)})`}>
      <circle r={r} fill="#FFFFFF" stroke={INK} strokeWidth={6} />
      <clipPath id="e10-rear-clip"><circle r={r - 3} /></clipPath>
      <g clipPath="url(#e10-rear-clip)">
        <g transform={`translate(0 ${(77 * s).toFixed(1)}) scale(${s.toFixed(3)}) rotate(${lean.toFixed(2)})`}>
          <g style={{filter: 'grayscale(1) contrast(0.6) brightness(1.4)'}} opacity={0.7}><BikeView variant="hunter350" view="rear" headlight={false} shadow={false} /></g>
          {/* the yoke over the seat, the two saddlebags, the tail bag on top */}
          <rect x={-22} y={-93} width={44} height={5.4} rx={2} fill={LUG.strap} stroke={INK} strokeWidth={0.7} />
          {bag(-1, un)}{bag(1, 0)}
          <rect x={-17} y={-120} width={34} height={27.6} rx={4.6} fill={LUG.body} stroke={INK} strokeWidth={1.1} />
          <path d="M -17 -101 H 17 V -97 Q 17 -92.4 12.4 -92.4 H -12.4 Q -17 -92.4 -17 -97 Z" fill={LUG.shade} opacity={0.75} />
          <path d="M -16.4 -111 H 16.4" stroke={INK} strokeWidth={0.6} />
          {[-9, 9].map((bx) => <g key={bx}><rect x={bx - 1.8} y={-120} width={3.6} height={27.6} fill={LUG.strap} /><rect x={bx - 2.6} y={-108} width={5.2} height={3.4} rx={0.6} fill={LUG.buckle} stroke={INK} strokeWidth={0.5} /></g>)}
          <path d="M -13 -103.6 H 13" stroke={LUG.band} strokeWidth={1.6} strokeLinecap="round" />
          <path d="M -6 -120 C -5 -125 5 -125 6 -120" fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
        </g>
      </g>
      {/* equal or not: the sign between the two bags */}
      <g transform={`translate(0 ${(36 * s).toFixed(1)})`}>
        <circle r={25} fill={eq ? C4.good : C4.amber} stroke={INK} strokeWidth={5} />
        <path d="M -12 -6.4 H 12 M -12 6.4 H 12" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        {eq ? null : <path d="M 8 -15 L -8 15" stroke={INK} strokeWidth={5} strokeLinecap="round" />}
      </g>
    </g>
  );
};

export type LoadK = {
  /** the tail bag: 0 = high and far back (where the pile stood), 1 = low on the pillion seat */
  tail: number;
  /** the saddlebags: 0 = hanging far behind the axle, 1 = forward, beside the rider's seat */
  bags: number;
  /** the rear view pops in */
  rear: number;
  /** the level in the rear view settles flat */
  level: number;
  /** 0..1 of the loose strap end hanging at the chain */
  loose: number;
  /** red cross at the chain */
  strapBad: number;
  /** green tick at the chain */
  strapOk: number;
};
export const LoadView: React.FC<{f: number; k: LoadK}> = ({f, k}) => {
  const e = (t: number) => t * t * (3 - 2 * t);
  const tl = e(c01(k.tail)), bg = e(c01(k.bags));
  const tdx = (1 - tl) * HIGH[0], tdy = (1 - tl) * HIGH[1], bdx = (1 - bg) * -17, bdy = (1 - bg) * 4;
  const [hx, hy] = px(105, -101), [gx, gy] = px(HIGH[0] + 19, HIGH[1] - 111), [tx, ty] = px(27, -113), [sx, sy] = px(-26, -60), [cx, cy] = px(22, -17);
  return (
    <Stage roadY={LOAD.y}>
      {/* the bike, seen through */}
      <g transform={`translate(${LOAD.x} ${LOAD.y}) scale(${LOAD.s})`}>
        <g style={{filter: 'grayscale(1) contrast(0.55) brightness(1.45)'}} opacity={0.62}><Motorcycle variant="hunter350" frame={0} speed={0} headlight={false} shadow={false} /></g>
        <Chain warn={Math.max(k.loose, k.strapBad * (1 - k.strapOk))} />
        {/* where a bag must not be: up where the pile was, and on the handlebar */}
        <g transform={`translate(${HIGH[0]} ${HIGH[1]})`}><Ghost d={TAIL_BOX} k={1 - c01(k.tail * 1.4 - 0.4) * 0.45} /></g>
        {/* what it stood on: the pile, as a faint stack */}
        <g fill="none" stroke="#9AA0A8" strokeWidth={0.8} strokeDasharray="2.4 2" strokeLinejoin="round" opacity={0.9}><rect x={-44} y={-106} width={62} height={18} rx={3} /><rect x={-40} y={-124} width={52} height={18} rx={3} /></g>
        <Ghost d={BAR_BAG} />
        {/* the path each piece takes */}
        <path d={`M ${HIGH[0] + 2} ${HIGH[1] - 99} L 2 -103`} stroke={C4.good} strokeWidth={1.6} strokeDasharray="1 3.2" strokeLinecap="round" opacity={c01(k.tail * 4) * (1 - c01((k.tail - 0.85) / 0.15)) * 0.9} />
        <g transform={`translate(${bdx.toFixed(2)} ${bdy.toFixed(2)})`}><HunterLuggage tail={false} /><StrapEnd len={3.4 + 27 * c01(k.loose)} f={f} /></g>
        <g transform={`translate(${tdx.toFixed(2)} ${tdy.toFixed(2)})`}><HunterLuggage bags={false} /></g>
      </g>
      {/* marks, in frame pixels */}
      <Mark x={gx} y={gy} k={1} r={26} />
      <Mark x={hx} y={hy} k={1} r={30} />
      <Mark x={tx} y={ty} k={c01((k.tail - 0.9) / 0.1)} ok r={30} />
      <Mark x={sx} y={sy} k={c01((k.bags - 0.9) / 0.1)} ok r={30} />
      <Mark x={cx} y={cy} k={k.strapBad * (1 - c01(k.strapOk * 3))} r={30} />
      <Mark x={cx} y={cy} k={k.strapOk} ok r={30} />
      <RearInset x={756} y={486} r={148} k={k.rear} level={c01(k.level)} />
    </Stage>
  );
};
