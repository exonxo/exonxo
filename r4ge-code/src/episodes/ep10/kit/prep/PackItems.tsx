import React from 'react';
import {C4} from '../../../../components/edu4/kit';

/**
 * Scene 3: what he actually packs, laid out on a groundsheet and seen from straight above.
 * Three rows: BIKE (tool roll, pressure gauge, inflator, puncture kit, chain lube, torch, cable ties, fuses),
 * YOU (first aid, medicines, water, snacks, rainwear, charger) and PAPERS (licence, registration, insurance, PUC,
 * emergency contacts, as blank cards and sheets: nothing on them can be read, no name, no number, no mark).
 * Every item is drawn about its own centre in frame pixels, roughly 170 wide.
 */
const INK = C4.ink;
const S = {stroke: INK, strokeWidth: 4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const L = {stroke: INK, strokeWidth: 2.6, fill: 'none', strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const hi = (d: string, o = 0.7, w = 3) => <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={w} strokeLinecap="round" opacity={o} />;

/* ------------------------------------------------------------------ BIKE */
const ToolRoll: React.FC = () => (
  <g>
    <rect x={-84} y={-46} width={168} height={92} rx={10} fill="#3F4B3A" {...S} />
    <path d="M -84 10 H 84 V 36 Q 84 46 74 46 H -74 Q -84 46 -84 36 Z" fill="#2E382B" {...S} />
    {[-50, -16, 18, 52].map((x) => <path key={x} d={`M ${x - 17} 10 V 44`} {...L} opacity={0.6} />)}
    {/* spanner, spanner, screwdriver, pliers in their pockets */}
    <g {...S} strokeWidth={3}>
      <path d="M -58 20 V -24 M -64 -30 a 7 7 0 1 1 12 0" fill="none" stroke={INK} strokeWidth={9} /><path d="M -58 20 V -24 M -64 -30 a 7 7 0 1 1 12 0" fill="none" stroke="#C9CED3" strokeWidth={4.4} />
      <path d="M -26 20 V -22" stroke={INK} strokeWidth={9} /><path d="M -26 20 V -22" stroke="#C9CED3" strokeWidth={4.4} /><circle cx={-26} cy={-28} r={8} fill="#C9CED3" /><circle cx={-26} cy={-28} r={3} fill="#3F4B3A" strokeWidth={2} />
      <rect x={3} y={-36} width={12} height={30} rx={5} fill={C4.amber} /><path d="M 9 -6 V 22" stroke={INK} strokeWidth={7} /><path d="M 9 -6 V 22" stroke="#C9CED3" strokeWidth={3} />
      <path d="M 40 22 L 44 -6 L 38 -34 M 52 22 L 48 -6 L 54 -34" fill="none" stroke={INK} strokeWidth={9} /><path d="M 40 22 L 44 -6" fill="none" stroke="#2E6FB7" strokeWidth={5} /><path d="M 52 22 L 48 -6" fill="none" stroke="#2E6FB7" strokeWidth={5} /><path d="M 44 -6 L 38 -34 M 48 -6 L 54 -34" fill="none" stroke="#C9CED3" strokeWidth={4.4} />
    </g>
    <path d="M 84 -8 H 100 M 84 2 H 98" {...L} stroke="#2E382B" strokeWidth={5} />
    {hi('M -76 -38 H 70', 0.25)}
  </g>
);
const Gauge: React.FC = () => (
  <g>
    <path d="M 0 30 Q -4 52 22 56 Q 44 58 52 44" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" /><path d="M 0 30 Q -4 52 22 56 Q 44 58 52 44" fill="none" stroke="#33363B" strokeWidth={5} strokeLinecap="round" />
    <rect x={44} y={30} width={18} height={18} rx={4} fill="#C9A24A" {...S} strokeWidth={3} />
    <circle cx={0} cy={-8} r={42} fill="#2A2C31" {...S} />
    <circle cx={0} cy={-8} r={31} fill="#F4F1EA" {...S} strokeWidth={3} />
    {[-120, -80, -40, 0, 40, 80, 120].map((a) => <path key={a} d="M 0 -31 V -24" transform={`translate(0 -8) rotate(${a})`} stroke={INK} strokeWidth={3} strokeLinecap="round" />)}
    <path d="M 0 -8 L 16 -24" stroke={C4.red} strokeWidth={5} strokeLinecap="round" /><circle cx={0} cy={-8} r={5} fill={INK} />
    {hi('M -30 -32 A 38 38 0 0 1 -8 -46', 0.5)}
  </g>
);
const Inflator: React.FC = () => (
  <g>
    <path d="M 52 -6 Q 84 -10 82 22 Q 80 48 50 44 Q 28 40 30 22" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" /><path d="M 52 -6 Q 84 -10 82 22 Q 80 48 50 44 Q 28 40 30 22" fill="none" stroke="#3A3D42" strokeWidth={4.6} strokeLinecap="round" />
    <rect x={22} y={12} width={16} height={14} rx={3} fill="#C9A24A" {...S} strokeWidth={3} />
    <rect x={-80} y={-40} width={134} height={72} rx={14} fill="#F2A33A" {...S} />
    <path d="M -80 10 H 54 V 18 Q 54 32 40 32 H -66 Q -80 32 -80 18 Z" fill="#C97F1F" opacity={0.8} />
    <rect x={-66} y={-28} width={52} height={34} rx={6} fill="#1E2A2A" {...S} strokeWidth={3} />
    <path d="M -56 -6 h 8 v -12 h 8 v 12 h 8" fill="none" stroke="#7CE0B0" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    {[2, 20, 38].map((x) => <circle key={x} cx={x} cy={-12} r={6} fill="#2A2C31" stroke={INK} strokeWidth={2.6} />)}
    {[-4, 8, 20, 32, 44].map((x) => <path key={x} d={`M ${x} 14 V 26`} {...L} opacity={0.5} />)}
    {hi('M -70 -34 H 40', 0.6)}
  </g>
);
const PunctureKit: React.FC = () => (
  <g>
    <rect x={-80} y={-42} width={160} height={84} rx={12} fill="#34373D" {...S} />
    <rect x={-70} y={-32} width={140} height={64} rx={7} fill="#4A4E56" stroke={INK} strokeWidth={2.6} />
    {/* the two T-handled tools, a strip of plugs, a blade */}
    {[-44, -8].map((x, i) => (
      <g key={x}>
        <rect x={x - 17} y={-26} width={34} height={13} rx={6} fill={i ? '#2E6FB7' : C4.red} {...S} strokeWidth={3} />
        <path d={`M ${x} -13 V 24`} stroke={INK} strokeWidth={8} strokeLinecap="round" /><path d={`M ${x} -13 V ${i ? 22 : 24}`} stroke="#D5D9DD" strokeWidth={3.6} strokeLinecap="round" />
        {i ? <circle cx={x} cy={20} r={3.4} fill="#4A4E56" stroke={INK} strokeWidth={2} /> : null}
      </g>
    ))}
    {[24, 34, 44, 54].map((x) => <rect key={x} x={x} y={-24} width={7} height={46} rx={3} fill="#8A5A3A" stroke={INK} strokeWidth={2.4} />)}
    {hi('M -72 -36 H 60', 0.3)}
  </g>
);
const ChainLube: React.FC = () => (
  <g transform="rotate(-10)">
    <path d="M 58 -6 H 86" stroke={INK} strokeWidth={7} strokeLinecap="round" /><path d="M 58 -6 H 86" stroke={C4.red} strokeWidth={3} strokeLinecap="round" />
    <rect x={40} y={-18} width={22} height={24} rx={5} fill="#2A2C31" {...S} strokeWidth={3} />
    <rect x={-78} y={-28} width={120} height={56} rx={12} fill="#3C7FC0" {...S} />
    <path d="M -78 8 H 42 V 16 Q 42 28 30 28 H -66 Q -78 28 -78 16 Z" fill="#2A5E94" opacity={0.85} />
    <rect x={-52} y={-28} width={58} height={56} fill="#F4F1EA" opacity={0.92} />
    {/* a chain link as the label: no words */}
    <g fill="none" stroke={INK} strokeWidth={3.4}><rect x={-44} y={-9} width={24} height={16} rx={8} /><rect x={-26} y={-9} width={24} height={16} rx={8} /></g>
    <path d="M -78 -28 h 0" /><rect x={-82} y={-22} width={8} height={44} rx={3} fill="#C9CED3" {...S} strokeWidth={3} />
    {hi('M -68 -21 H 32', 0.55)}
  </g>
);
const Torch: React.FC = () => (
  <g transform="rotate(8)">
    <path d="M 48 -22 L 78 -30 V 30 L 48 22 Z" fill="#3A3D42" {...S} />
    <rect x={76} y={-27} width={8} height={54} rx={3} fill="#FFE9A6" {...S} strokeWidth={3} />
    <rect x={-80} y={-17} width={130} height={34} rx={8} fill="#2A2C31" {...S} />
    {[-58, -46, -34, -22, -10].map((x) => <path key={x} d={`M ${x} -15 V 15`} {...L} stroke="#55595F" />)}
    <rect x={8} y={-9} width={22} height={12} rx={5} fill={C4.amber} {...S} strokeWidth={3} />
    <path d="M -80 0 H -96 a 8 8 0 1 0 0 0.1" fill="none" stroke={INK} strokeWidth={3} />
    {hi('M -72 -11 H 40', 0.35)}
  </g>
);
const CableTies: React.FC = () => (
  <g>
    {[-14, -5, 4, 13, 22].map((y, i) => (
      <g key={y} transform={`rotate(${-6 + i * 3})`}>
        <path d={`M -78 ${y} H 66`} stroke={INK} strokeWidth={9} strokeLinecap="round" /><path d={`M -78 ${y} H 66`} stroke={i % 2 ? '#E9E6DE' : '#D6D2C8'} strokeWidth={4.6} strokeLinecap="round" />
        <rect x={62} y={y - 7} width={15} height={14} rx={3} fill="#E9E6DE" stroke={INK} strokeWidth={2.6} />
      </g>
    ))}
    {/* the rubber band that keeps the bundle together */}
    <rect x={-20} y={-26} width={16} height={60} rx={6} fill={C4.red} {...S} strokeWidth={3} />
  </g>
);
const Fuses: React.FC = () => (
  <g>
    <rect x={-64} y={-40} width={128} height={80} rx={12} fill="#DDE7EE" opacity={0.9} {...S} />
    <path d="M -64 -14 H 64" {...L} opacity={0.5} />
    {[[-38, '#E0483A'], [0, '#3C7FC0'], [38, '#F2C230']].map(([x, c]) => (
      <g key={x as number} transform={`translate(${x} 8)`}>
        <path d="M -8 10 V 26 M 8 10 V 26" stroke={INK} strokeWidth={7} strokeLinecap="round" /><path d="M -8 10 V 26 M 8 10 V 26" stroke="#C9CED3" strokeWidth={3} strokeLinecap="round" />
        <path d="M -14 -14 H 14 L 15 12 H -15 Z" fill={c as string} {...S} strokeWidth={3} />
        <path d="M -8 4 V -4 Q -8 -8 -3 -8 H 3 Q 8 -8 8 -4 V 4" {...L} strokeWidth={2.2} opacity={0.7} />
      </g>
    ))}
    {hi('M -54 -32 H 40', 0.8)}
  </g>
);

/* ------------------------------------------------------------------ YOU */
const FirstAid: React.FC = () => (
  <g>
    <rect x={-74} y={-48} width={148} height={96} rx={16} fill="#2F9E62" {...S} />
    <path d="M -74 14 H 74 V 32 Q 74 48 58 48 H -58 Q -74 48 -74 32 Z" fill="#217A49" opacity={0.85} />
    <path d="M -66 -22 H 66" {...L} strokeDasharray="7 6" opacity={0.7} />
    <rect x={60} y={-28} width={18} height={12} rx={4} fill="#C9CED3" {...S} strokeWidth={3} />
    <path d="M -11 -14 H 11 V 0 H 25 V 22 H 11 V 36 H -11 V 22 H -25 V 0 H -11 Z" fill="#FFFFFF" {...S} strokeWidth={3.4} />
    {hi('M -62 -40 H 50', 0.45)}
  </g>
);
const Medicines: React.FC = () => (
  <g>
    <g transform="rotate(-8)">
      <rect x={-82} y={-36} width={96} height={64} rx={8} fill="#D9DEE3" {...S} />
      {[-64, -42, -20, 2].map((x) => [-18, 10].map((y) => <rect key={`${x}${y}`} x={x - 7} y={y - 9} width={14} height={18} rx={7} fill="#FFFFFF" stroke={INK} strokeWidth={2.4} />))}
    </g>
    <rect x={28} y={-24} width={50} height={66} rx={9} fill="#E58A2A" {...S} />
    <rect x={24} y={-44} width={58} height={24} rx={6} fill="#FFFFFF" {...S} />
    <rect x={36} y={-4} width={34} height={28} rx={3} fill="#FFFFFF" opacity={0.9} />
    <path d="M 42 4 H 64 M 42 13 H 58" {...L} strokeWidth={3} opacity={0.5} />
    {[34, 46, 58, 70].map((x) => <path key={x} d={`M ${x} -40 V -24`} {...L} opacity={0.4} />)}
  </g>
);
const Water: React.FC = () => (
  <g transform="rotate(-6)">
    <rect x={56} y={-16} width={24} height={32} rx={7} fill="#2A2C31" {...S} />
    <path d="M 38 -23 H 52 Q 58 -23 58 -15 V 15 Q 58 23 52 23 H 38 Z" fill="#9FB4C7" {...S} />
    <rect x={-80} y={-31} width={120} height={62} rx={20} fill="#3C7FC0" {...S} />
    <path d="M -80 8 H 40 V 11 Q 40 31 20 31 H -60 Q -80 31 -80 11 Z" fill="#2A5E94" opacity={0.85} />
    <path d="M -44 -30 V 30 M -8 -30 V 30" {...L} opacity={0.35} />
    {hi('M -64 -21 H 24', 0.6, 4)}
  </g>
);
const Snacks: React.FC = () => (
  <g>
    <g transform="rotate(-10) translate(-14 -18)">
      <path d="M -62 -18 L -54 -22 L -46 -18 H 46 L 54 -22 L 62 -18 V 18 L 54 22 L 46 18 H -46 L -54 22 L -62 18 Z" fill="#8A5A3A" {...S} />
      <rect x={-34} y={-18} width={56} height={36} fill="#F2C230" opacity={0.95} />
      <path d="M -24 -4 H 10 M -24 6 H 0" {...L} strokeWidth={3} opacity={0.45} />
    </g>
    <g transform="rotate(7) translate(12 22)">
      <path d="M -60 -17 L -52 -21 L -44 -17 H 44 L 52 -21 L 60 -17 V 17 L 52 21 L 44 17 H -44 L -52 21 L -60 17 Z" fill="#2F9E62" {...S} />
      <rect x={-30} y={-17} width={50} height={34} fill="#F4F1EA" opacity={0.95} />
      <circle cx={-6} cy={0} r={9} fill="#C97F1F" stroke={INK} strokeWidth={2.4} /><circle cx={-12} cy={2} r={6} fill="#E0A04A" stroke={INK} strokeWidth={2.4} />
    </g>
  </g>
);
const Rainwear: React.FC = () => (
  <g>
    {/* a rain suit folded square, hood on top, a reflective band */}
    <path d="M -72 -44 H 72 Q 82 -44 82 -34 V 38 Q 82 48 72 48 H -72 Q -82 48 -82 38 V -34 Q -82 -44 -72 -44 Z" fill="#F2D024" {...S} />
    <path d="M -82 14 H 82 V 38 Q 82 48 72 48 H -72 Q -82 48 -82 38 Z" fill="#C9A814" opacity={0.85} />
    <path d="M -34 -44 Q -30 -12 0 -10 Q 30 -12 34 -44" fill="#E3BE1B" {...S} />
    <path d="M 0 -10 V 48" {...L} strokeDasharray="6 6" />
    <rect x={-82} y={16} width={164} height={13} fill="#D6DBE1" stroke={INK} strokeWidth={2.6} />
    <path d="M -58 -30 l 6 12 M 54 -30 l -5 11" {...L} opacity={0.4} />
    {hi('M -70 -37 H -42', 0.7)}
  </g>
);
const Charger: React.FC = () => (
  <g>
    <rect x={-80} y={-34} width={96} height={62} rx={12} fill="#2A2C31" {...S} />
    <path d="M -80 6 H 16 V 14 Q 16 28 4 28 H -68 Q -80 28 -80 14 Z" fill="#121315" opacity={0.7} />
    {[-62, -50, -38, -26].map((x, i) => <circle key={x} cx={x} cy={-18} r={4} fill={i < 3 ? '#35D07F' : '#55595F'} />)}
    <path d="M 16 -4 H 28 Q 52 -4 50 18 Q 48 38 30 34 Q 20 32 23 20 Q 27 9 42 12 Q 62 17 66 -2 Q 68 -14 62 -22" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
    <path d="M 16 -4 H 28 Q 52 -4 50 18 Q 48 38 30 34 Q 20 32 23 20 Q 27 9 42 12 Q 62 17 66 -2 Q 68 -14 62 -22" fill="none" stroke="#F4F1EA" strokeWidth={4.6} strokeLinecap="round" />
    <rect x={50} y={-44} width={22} height={24} rx={5} fill="#F4F1EA" {...S} strokeWidth={3} transform="rotate(-14 61 -32)" />
    {hi('M -70 -27 H 2', 0.3)}
  </g>
);

/* ------------------------------------------------------------------ PAPERS (nothing readable on any of them) */
const Sleeve: React.FC<{w: number; h: number; children: React.ReactNode}> = ({w, h, children}) => (
  <g>
    {children}
    {/* the clear pouch over it */}
    <rect x={-w / 2 - 9} y={-h / 2 - 9} width={w + 18} height={h + 18} rx={12} fill="#BFE1F4" opacity={0.28} stroke={INK} strokeWidth={3} />
    {hi(`M ${-w / 2 - 1} ${-h / 2 - 2} H ${w / 2 - 22}`, 0.85)}
    <path d={`M ${w / 2 - 6} ${-h / 2 - 9} V ${-h / 2 + 4}`} stroke={C4.red} strokeWidth={5} strokeLinecap="round" />
  </g>
);
const bars = (x: number, y: number, ws: number[], gap = 13, c = '#9AA0A8') => ws.map((w, i) => <rect key={i} x={x} y={y + i * gap} width={w} height={6} rx={3} fill={c} />);
const Card: React.FC<{tint: string; children?: React.ReactNode}> = ({tint, children}) => (
  <Sleeve w={150} h={96}>
    <rect x={-75} y={-48} width={150} height={96} rx={10} fill="#F8F6F0" {...S} strokeWidth={3.4} />
    <rect x={-75} y={-48} width={150} height={22} rx={10} fill={tint} /><rect x={-75} y={-36} width={150} height={10} fill={tint} />
    {children}
  </Sleeve>
);
const Licence: React.FC = () => (
  <Card tint="#3C7FC0">
    {/* a blank portrait box and bars: a card with a photo on it */}
    <rect x={-62} y={-14} width={40} height={50} rx={5} fill="#D5D9DD" stroke={INK} strokeWidth={2.6} />
    <circle cx={-42} cy={2} r={8} fill="#9AA0A8" /><path d="M -56 30 Q -56 14 -42 14 Q -28 14 -28 30 Z" fill="#9AA0A8" />
    {bars(-10, -10, [70, 56, 64, 40])}
  </Card>
);
const Registration: React.FC = () => (
  <Card tint="#2F9E62">
    {/* a small motorcycle outline: the vehicle's card */}
    <g fill="none" stroke="#6B7078" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round"><circle cx={-50} cy={22} r={10} /><circle cx={-16} cy={22} r={10} /><path d="M -50 22 L -40 6 H -24 L -16 22 M -40 6 L -44 0 M -26 4 L -20 -4 H -14" /></g>
    {bars(6, -10, [56, 44, 56, 30])}
  </Card>
);
const Sheet: React.FC<{children: React.ReactNode}> = ({children}) => (
  <Sleeve w={124} h={150}>
    <rect x={-62} y={-75} width={124} height={150} rx={6} fill="#F8F6F0" {...S} strokeWidth={3.4} />
    <path d="M 62 -47 L 34 -75 V -53 Q 34 -47 40 -47 Z" fill="#D5D9DD" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
    {children}
  </Sleeve>
);
const Insurance: React.FC = () => (
  <Sheet>
    <path d="M 0 -52 L 26 -42 V -20 Q 26 0 0 12 Q -26 0 -26 -20 V -42 Z" fill="#3C7FC0" {...S} strokeWidth={3.4} />
    <path d="M -11 -22 L -3 -13 L 13 -31" fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
    {bars(-44, 28, [88, 70, 80], 14)}
  </Sheet>
);
const Puc: React.FC = () => (
  <Sheet>
    {/* an exhaust puff inside a tick ring: the emission slip */}
    <circle cx={0} cy={-24} r={27} fill="#EAF6EE" stroke="#2F9E62" strokeWidth={5} />
    <path d="M -15 -18 q -2 -11 9 -11 q 3 -8 12 -5 q 9 3 6 12 q 6 4 0 10 H -9 q -8 0 -6 -6 Z" fill="#9AA0A8" />
    <path d="M 12 -4 L 19 4 L 33 -14" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /><path d="M 12 -4 L 19 4 L 33 -14" fill="none" stroke={C4.good} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    {bars(-44, 28, [80, 88, 56], 14)}
  </Sheet>
);
const Contacts: React.FC = () => (
  <Card tint={C4.red}>
    {/* a handset and three lines to ring */}
    <path d="M -58 -8 q 0 -6 6 -6 h 6 l 4 12 l -6 5 q 5 12 16 18 l 6 -6 l 11 5 v 6 q 0 6 -7 6 q -32 -3 -36 -40 Z" fill="#33363B" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
    {[0, 1, 2].map((i) => <g key={i}><circle cx={2} cy={-7 + i * 17} r={5} fill={C4.red} />{bars(14, -10 + i * 17, [52 - i * 8])}</g>)}
  </Card>
);

export type PackRow = {title: string; items: React.FC[]};
export const PACK_ROWS: PackRow[] = [
  {title: 'BIKE', items: [ToolRoll, Gauge, Inflator, PunctureKit, ChainLube, Torch, CableTies, Fuses]},
  {title: 'YOU', items: [FirstAid, Medicines, Water, Snacks, Rainwear, Charger]},
  {title: 'PAPERS', items: [Licence, Registration, Insurance, Puc, Contacts]},
];
