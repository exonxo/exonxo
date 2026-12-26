import React from 'react';
import {INK, LD, LW} from '../../../../components/moto/ink';

/**
 * Scene 3, before he learns: everything Newbie owns tied onto the Hunter. Side view in the bike's own centimetres
 * (rear axle on the ground at 0 0, up is negative, the bike faces right), drawn straight after the bike.
 * A duffel on the pillion seat, a suitcase, a bedroll, a pillow on top, a table fan, a cricket bat, a bucket over the
 * tail light, a pressure cooker, a cloth bag on the handlebar. Nothing carries a name or a mark.
 *
 * The pile comes off in three jumps (`gone`: 0..1 each): 1 the top, 2 the middle, 3 the base.
 */
const S = {stroke: INK, strokeWidth: LW, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const D = {stroke: INK, strokeWidth: LD, fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
const P = {duffel: '#6E7B45', duffelDark: '#525E33', case: '#2E8C8A', caseDark: '#1F6765', roll: '#EDE3C8', rollStripe: '#4F7CAC', pillow: '#F6F3EA', pillowShade: '#D9D4C6', fan: '#C9D3DC', fanDark: '#7E8A96', bat: '#D9B77E', batDark: '#A8854E', bucket: '#4FA3D9', bucketDark: '#2F7FB3', mug: '#F28CA6', steel: '#C2C7CD', steelDark: '#8D949C', tote: '#E0B13A', toteDark: '#B5871F', rope: '#B98C55'} as const;

const Duffel: React.FC = () => (
  <g>
    <path d="M -46 -88.6 C -49.6 -92 -50 -108 -46.4 -112.4 Q -44 -114.6 -40 -114.4 L 20 -114 Q 25 -113.8 26.6 -110 C 29 -104 28.6 -93 25.6 -88.4 Q 12 -86.6 -10 -87.2 Q -34 -87.6 -46 -88.6 Z" fill={P.duffel} {...S} />
    <path d="M -46 -88.6 C -47.6 -91 -48.6 -94.6 -48.9 -98.6 L 28.3 -97.6 C 28 -94 27 -90.6 25.6 -88.4 Q 12 -86.6 -10 -87.2 Q -34 -87.6 -46 -88.6 Z" fill={P.duffelDark} opacity={0.8} />
    <path d="M -41 -106.6 L 21 -106" {...D} /><path d="M -41 -105.4 L 21 -104.8" stroke="#C9CFA8" strokeWidth={0.5} fill="none" />
    {[-30, 8].map((x) => <path key={x} d={`M ${x} -114.3 L ${x + 0.4} -87.6 L ${x + 4.4} -87.5 L ${x + 4} -114.2 Z`} fill="#2B2F22" stroke={INK} strokeWidth={LD} />)}
    <path d="M -17 -114.3 C -16 -119.6 -4 -119.6 -3 -114.2" fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" /><path d="M -17 -114.3 C -16 -119.6 -4 -119.6 -3 -114.2" fill="none" stroke="#2B2F22" strokeWidth={1.3} strokeLinecap="round" />
    <path d="M -42 -112.6 Q -41 -113.6 -38 -113.5 L 18 -113.1" stroke="#A9B47C" strokeWidth={0.6} fill="none" opacity={0.9} />
  </g>
);
const Suitcase: React.FC = () => (
  <g>
    {/* a hard case on its side: wheels to the back, the pull handle to the front */}
    <rect x={-44} y={-136} width={64} height={22} rx={3.4} fill={P.case} {...S} />
    <path d="M -44 -121 H 20 V -117.4 Q 20 -114 16.6 -114 H -40.6 Q -44 -114 -44 -117.4 Z" fill={P.caseDark} opacity={0.75} />
    {[-33, -22, -11, 0, 11].map((x) => <path key={x} d={`M ${x} -134.6 V -115.4`} {...D} opacity={0.55} />)}
    <path d="M -43 -125 H 19" {...D} />
    {[-128.6, -119.6].map((y) => <g key={y}><rect x={-48.4} y={y - 2.2} width={4.6} height={4.4} rx={1} fill="#26282C" stroke={INK} strokeWidth={LD} /><circle cx={-49.4} cy={y} r={2.2} fill="#3A3D42" stroke={INK} strokeWidth={LD} /></g>)}
    <path d="M 20 -131 H 25 V -119 H 20" fill="none" stroke={INK} strokeWidth={2.2} /><path d="M 20 -131 H 25 V -119 H 20" fill="none" stroke="#9AA0A8" strokeWidth={1.1} />
    <path d="M -41 -134.8 H 17" stroke="#7FD0CC" strokeWidth={0.6} opacity={0.9} />
  </g>
);
const Bedroll: React.FC = () => (
  <g>
    <path d="M -38 -157 H 9 Q 14.6 -157 14.6 -146.4 Q 14.6 -136 9 -136 H -38 Q -43 -136 -43 -146.4 Q -43 -157 -38 -157 Z" fill={P.roll} {...S} />
    {[-33, -24, -15, -6, 3].map((x) => <rect key={x} x={x} y={-156.6} width={3.6} height={20.2} fill={P.rollStripe} opacity={0.85} />)}
    <path d="M -43 -143 Q -43 -136 -38 -136 H 9 Q 14.6 -136 14.6 -143 Z" fill="#111A33" opacity={0.16} />
    <ellipse cx={10.4} cy={-146.5} rx={4.2} ry={10.4} fill="#D8CBA6" {...S} />
    <path d="M 10.4 -146.5 c 1 -1.6 2 0.4 0.8 1.8 c -1.8 1.6 -3 -1.6 -1.6 -4 c 1.8 -2.6 4.4 0.6 3.6 4.4 c -1 3.6 -4.8 2 -4.8 -2.6" {...D} />
    {[-28, -2].map((x) => <path key={x} d={`M ${x} -157.2 V -135.8`} stroke={INK} strokeWidth={1.7} />)}
    {[-28, -2].map((x) => <path key={x} d={`M ${x} -157.2 V -135.8`} stroke={P.rope} strokeWidth={0.9} />)}
  </g>
);
const Pillow: React.FC = () => (
  <g>
    {/* squeezed in the middle by the rope that holds it */}
    <path d="M -33 -160 Q -34.6 -166 -32 -172 Q -30 -175.4 -24 -174.4 Q -16 -172.4 -13.6 -168.6 Q -11 -172.6 -2 -174.6 Q 5 -175.6 6.6 -171 Q 8.6 -165 6.4 -159.6 Q 5 -156.4 -1 -157 Q -9 -158 -13.4 -161.4 Q -18 -158 -26 -157 Q -31.6 -156.4 -33 -160 Z" fill={P.pillow} {...S} />
    <path d="M -33 -160 Q -31.6 -156.4 -26 -157 Q -18 -158 -13.4 -161.4 Q -9 -158 -1 -157 Q 5 -156.4 6.4 -159.6 Q 7 -161.4 7.4 -163.4 C 0 -161 -6 -162.4 -13.4 -165 C -20 -162 -27 -161 -33.6 -163 Q -33.4 -161.4 -33 -160 Z" fill={P.pillowShade} opacity={0.9} />
    <path d="M -28 -171.6 Q -26 -166 -27.6 -160 M -22 -172.6 Q -20.4 -167 -21.6 -160.4 M -5 -172.6 Q -6.4 -167 -5.4 -160 M 1 -172.6 Q 0 -167 1 -160.4" stroke="#9DB7D6" strokeWidth={0.9} fill="none" />
    <path d="M -13.6 -176 V -156" stroke={INK} strokeWidth={1.8} /><path d="M -13.6 -176 V -156" stroke={P.rope} strokeWidth={0.9} />
  </g>
);
const TableFan: React.FC<{f: number}> = ({f}) => (
  <g>
    <path d="M 8 -136 Q 8 -139.6 12 -139.6 H 22 Q 26 -139.6 26 -136 Z" fill={P.fanDark} {...S} />
    <rect x={15.4} y={-149} width={3.2} height={10} fill={P.fan} {...S} />
    <circle cx={17} cy={-162} r={13.4} fill="#EEF2F5" opacity={0.55} {...S} />
    {/* blades, turning a little as the pile rocks */}
    <g transform={`translate(17 -162) rotate(${(f * 3) % 360})`}>{[0, 120, 240].map((a) => <path key={a} d="M 0 0 C 3 -4 7 -9 3.6 -11.6 C 0 -12.6 -2.6 -7 0 0 Z" transform={`rotate(${a})`} fill={P.fanDark} stroke={INK} strokeWidth={LD} />)}</g>
    <circle cx={17} cy={-162} r={2.6} fill={P.fan} stroke={INK} strokeWidth={LD} />
    <g {...D} opacity={0.75}><circle cx={17} cy={-162} r={8.6} /><circle cx={17} cy={-162} r={4.6} />{[0, 30, 60, 90, 120, 150].map((a) => <path key={a} d="M 0 -13.4 V 13.4" transform={`translate(17 -162) rotate(${a})`} />)}</g>
  </g>
);
const Bat: React.FC = () => (
  <g transform="translate(-10 -131) rotate(-47)">
    <rect x={-3.6} y={-44} width={7.2} height={44} rx={2} fill={P.bat} {...S} />
    <path d="M -3.6 -44 H 3.6 L 1.9 -50 H -1.9 Z" fill={P.batDark} {...S} />
    <rect x={-1.5} y={-70} width={3} height={20.4} rx={1.4} fill="#33363B" {...S} />
    {[-66, -62, -58, -54].map((y) => <path key={y} d={`M -1.5 ${y} L 1.5 ${y - 1.4}`} stroke="#8A9098" strokeWidth={0.5} />)}
    <path d="M 0 -43 V -3" stroke={P.batDark} strokeWidth={0.6} opacity={0.7} />
    <path d="M -2.6 -42 V -4" stroke="#F1DCB0" strokeWidth={0.6} opacity={0.9} />
  </g>
);
const Bucket: React.FC<{swing: number}> = ({swing}) => (
  <g transform={`translate(-47 -89) rotate(${swing.toFixed(2)})`}>
    {/* hung by its handle from the grab rail, over the tail light */}
    <path d="M -10.4 7 C -9 -3.4 9 -3.4 10.4 7" fill="none" stroke={INK} strokeWidth={1.7} /><path d="M -10.4 7 C -9 -3.4 9 -3.4 10.4 7" fill="none" stroke="#DADDE1" strokeWidth={0.8} />
    <path d="M -6.4 4.6 L -3 12 L 2.6 12 L 4 4.6 Z" fill={P.mug} {...S} />
    <path d="M 4 6.6 q 3.4 0.4 2.6 3.4 q -0.6 2 -3.4 1.6" fill="none" stroke={INK} strokeWidth={1.6} /><path d="M 4 6.6 q 3.4 0.4 2.6 3.4 q -0.6 2 -3.4 1.6" fill="none" stroke={P.mug} strokeWidth={0.8} />
    <path d="M -11.6 7 H 11.6 L 8.6 33 Q 8.2 35.6 5.4 35.6 H -5.4 Q -8.2 35.6 -8.6 33 Z" fill={P.bucket} {...S} />
    <path d="M -9.4 26 H 9.4 L 8.6 33 Q 8.2 35.6 5.4 35.6 H -5.4 Q -8.2 35.6 -8.6 33 Z" fill={P.bucketDark} opacity={0.8} />
    <rect x={-12.6} y={5.6} width={25.2} height={3.4} rx={1.6} fill={P.bucket} {...S} />
    <path d="M -8.4 12 L -6.8 30" stroke="#A9D6F2" strokeWidth={1.1} opacity={0.9} />
  </g>
);
const Cooker: React.FC<{swing: number}> = ({swing}) => (
  <g transform={`translate(3 -88) rotate(${(swing * 0.6).toFixed(2)})`}>
    <path d="M 0 0 V 5" stroke={INK} strokeWidth={1.6} /><path d="M 0 0 V 5" stroke={P.rope} strokeWidth={0.8} />
    <path d="M -9.6 8 H 9.6 V 20 Q 9.6 23.6 6 23.6 H -6 Q -9.6 23.6 -9.6 20 Z" fill={P.steel} {...S} />
    <path d="M -9.6 17 H 9.6 V 20 Q 9.6 23.6 6 23.6 H -6 Q -9.6 23.6 -9.6 20 Z" fill={P.steelDark} opacity={0.7} />
    <path d="M -10.6 8 Q -10.6 4.6 -6 4.6 H 6 Q 10.6 4.6 10.6 8 Z" fill="#DDE1E5" {...S} />
    <rect x={-1.6} y={1.4} width={3.2} height={3.4} rx={0.8} fill="#26282C" stroke={INK} strokeWidth={LD} />
    <path d="M 10.4 7 H 19 Q 21 7 21 8.6 Q 21 10.2 19 10.2 H 10.4 Z" fill="#26282C" {...S} />
    <path d="M -7.4 10 V 19" stroke="#FFFFFF" strokeWidth={1.1} opacity={0.75} />
  </g>
);
const Tote: React.FC<{swing: number}> = ({swing}) => (
  <g transform={`translate(91 -103) rotate(${(swing * 0.8).toFixed(2)})`}>
    {/* on the handlebar: exactly where nothing should hang */}
    <path d="M -1.6 0 L -6.6 13 M 1.6 0 L 6.6 13" stroke={INK} strokeWidth={1.9} /><path d="M -1.6 0 L -6.6 13 M 1.6 0 L 6.6 13" stroke={P.toteDark} strokeWidth={1} />
    <path d="M -3 9 L 1 3 L 5.6 9.6 Z" fill="#7DBB6A" {...S} strokeWidth={LD} />
    <path d="M -9.6 12.6 H 9.6 L 11 35 Q 11 37.6 8.4 37.6 H -8.4 Q -11 37.6 -11 35 Z" fill={P.tote} {...S} />
    <path d="M -10.6 29 H 10.6 L 11 35 Q 11 37.6 8.4 37.6 H -8.4 Q -11 37.6 -11 35 Z" fill={P.toteDark} opacity={0.75} />
    <path d="M -8 16.6 H 8" {...D} opacity={0.6} />
    <path d="M -7.6 15 L -8.6 33" stroke="#F4D989" strokeWidth={1} opacity={0.9} />
  </g>
);
/** the ropes over the top of the pile */
const Ropes: React.FC = () => (
  <g fill="none" strokeLinecap="round">
    {['M -40 -114 L -24 -157 L -13.6 -176 L 4 -157 L 16 -114', 'M -46 -100 L -36 -136 M 22 -100 L 14 -136'].map((d) => <g key={d}><path d={d} stroke={INK} strokeWidth={1.7} /><path d={d} stroke={P.rope} strokeWidth={0.85} strokeDasharray="1.6 0.7" /></g>)}
  </g>
);

const easeIn = (t: number) => t * t;
/** one piece leaving the pile: it lifts, flies off towards the back of the frame's left and is gone */
const Off: React.FC<{k: number; dx: number; dy: number; rot: number; delay?: number; children: React.ReactNode}> = ({k, dx, dy, rot, delay = 0, children}) => {
  const t = Math.max(0, Math.min(1, (k - delay) / (1 - delay)));
  if (t >= 1) return null;
  if (t <= 0) return <g>{children}</g>;
  const e = easeIn(t), hop = Math.sin(Math.min(1, t * 1.6) * Math.PI) * 16;
  return <g transform={`translate(${(dx * e).toFixed(2)} ${(dy * e - hop).toFixed(2)}) rotate(${(rot * e).toFixed(2)} -10 -130)`} opacity={t > 0.8 ? (1 - t) / 0.2 : 1}>{children}</g>;
};

export type PileProps = {
  f: number;
  /** degrees the pile rocks about the seat (settling after the bike stops) */
  wob?: number;
  /** the three jumps, 0..1 each: [top: pillow, fan, bat, ropes, handlebar bag] [middle: bedroll, suitcase, cooker] [base: duffel, bucket] */
  gone?: [number, number, number];
};
export const OverloadPile: React.FC<PileProps> = ({f, wob = 0, gone = [0, 0, 0]}) => {
  const [g1, g2, g3] = gone;
  const rock = (m: number) => `rotate(${(wob * m).toFixed(3)} -10 -88)`;
  const swing = wob * 3.2 + Math.sin(f / 9) * 1.2;
  return (
    <g>
      <Off k={g3} dx={-150} dy={34} rot={-24} delay={0.1}><Bucket swing={swing} /></Off>
      <Off k={g3} dx={-170} dy={20} rot={-18}><g transform={rock(0.35)}><Duffel /></g></Off>
      <Off k={g2} dx={-120} dy={60} rot={30} delay={0.15}><Cooker swing={swing} /></Off>
      <Off k={g2} dx={-180} dy={6} rot={-22}><g transform={rock(0.65)}><Suitcase /></g></Off>
      <Off k={g2} dx={-170} dy={-20} rot={-40} delay={0.1}><g transform={rock(1)}><Bedroll /></g></Off>
      <Off k={g1} dx={-150} dy={-30} rot={-70} delay={0.1}><g transform={rock(1.15)}><Bat /></g></Off>
      <Off k={g1} dx={-130} dy={-60} rot={-50}><g transform={rock(1.3)}><Pillow /></g></Off>
      <Off k={g1} dx={-110} dy={-50} rot={40} delay={0.2}><g transform={rock(1.2)}><TableFan f={f} /></g></Off>
      <Off k={g1} dx={-60} dy={-40} rot={0}><g transform={rock(1)}><Ropes /></g></Off>
      <Off k={g1} dx={-260} dy={-10} rot={-30} delay={0.25}><Tote swing={swing} /></Off>
    </g>
  );
};
