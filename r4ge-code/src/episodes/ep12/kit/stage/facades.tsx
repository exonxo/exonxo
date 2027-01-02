import React from 'react';
import {hash} from '../../../../lib/anim';
import {VGrad, mix, rnd, useSvgId} from '../../../../components/env/common';
import {SkyGrad, SoftCloud2, Streak2} from '../../../../components/env/kit2';

/**
 * The far layers of the Ep12 checkpoint: a clear-day sky and the row of old Kolkata house fronts across the avenue.
 * Stage pixels at zoom 1. Everything here is washed out on purpose: the people in front carry the colour and contrast.
 */
export const FAR_BASE = 786;
const HAZE = '#DDE9F0';

export const Sky: React.FC = React.memo(() => {
  const id = useSvgId('e12sky');
  return (
    <g>
      <defs>
        <SkyGrad id={`${id}-g`} stops={[[0, '#5E9ADD'], [0.35, '#86B6E8'], [0.65, '#B7D4F0'], [0.85, '#DCE9F2'], [1, '#F4ECDD']]} y0={-200} y1={820} />
        <filter id={`${id}-c`} x="-50%" y="-150%" width="200%" height="400%"><feGaussianBlur stdDeviation={8} /></filter>
        <filter id={`${id}-s`} x="-30%" y="-600%" width="160%" height="1300%"><feGaussianBlur stdDeviation="22 6" /></filter>
      </defs>
      <rect x={-900} y={-700} width={2900} height={1700} fill={`url(#${id}-g)`} />
      <Streak2 x={820} y={120} w={560} filter={`url(#${id}-s)`} opacity={0.6} />
      <Streak2 x={130} y={60} w={420} filter={`url(#${id}-s)`} opacity={0.45} />
      <SoftCloud2 x={60} y={230} w={300} seed={4} filter={`url(#${id}-c)`} opacity={0.85} />
      <SoftCloud2 x={700} y={215} w={230} seed={9} filter={`url(#${id}-c)`} opacity={0.8} />
    </g>
  );
});

type Pal = {wall: string; trim: string; shutter: string; rail: string};
const PALS = {
  ochre: {wall: '#E3BB72', trim: '#F5ECDA', shutter: '#5C9078', rail: '#4F6158'},
  cream: {wall: '#EEDDBB', trim: '#FBF6EA', shutter: '#6A9A84', rail: '#5A6A62'},
  rose: {wall: '#D9A08B', trim: '#F5E9DC', shutter: '#5C8C77', rail: '#54605C'},
  sage: {wall: '#BACFB8', trim: '#F7F4EA', shutter: '#4F8570', rail: '#4E615A'},
  gold: {wall: '#E9C987', trim: '#F8F0DF', shutter: '#55886F', rail: '#4F6158'},
} satisfies Record<string, Pal>;

/** a green louvred window, flat or arched, closed or folded open */
const Win: React.FC<{x: number; y: number; w: number; h: number; p: Pal; arch?: boolean; open?: boolean}> = ({x, y, w, h, p, arch, open}) => {
  const r = arch ? w / 2 : 0, n = Math.floor((h - r) / 6), dk = mix(p.shutter, '#1E3A32', 0.3);
  const shape = arch ? `M ${x} ${y + h} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} L ${x + w} ${y + h} Z` : `M ${x} ${y} h ${w} v ${h} h ${-w} Z`;
  return (
    <g>
      <path d={shape} fill={p.trim} stroke={p.trim} strokeWidth={9} strokeLinejoin="miter" />
      {!arch && <rect x={x - 9} y={y - 13} width={w + 18} height={6} fill={p.trim} />}
      {!arch && <rect x={x - 9} y={y - 7} width={w + 18} height={3} fill="#6B4A20" opacity={0.18} />}
      <path d={shape} fill={open ? '#6E7F86' : p.shutter} />
      {arch && <path d={`M ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} Z`} fill={mix(p.shutter, '#DCEBF2', 0.6)} />}
      {arch && <path d={`M ${x + w / 2} ${y + r} L ${x + w / 2} ${y} M ${x + w / 2} ${y + r} L ${x + w * 0.16} ${y + r * 0.36} M ${x + w / 2} ${y + r} L ${x + w * 0.84} ${y + r * 0.36}`} stroke={p.trim} strokeWidth={1.6} />}
      {!open && Array.from({length: n}, (_, i) => <rect key={i} x={x + 2} y={y + r + 3 + i * 6} width={w - 4} height={1.4} fill={dk} opacity={0.4} />)}
      {!open && <rect x={x + w / 2 - 1} y={y + r} width={2} height={h - r} fill={dk} opacity={0.6} />}
      {open && [-1, 1].map((d) => <g key={d}><rect x={d < 0 ? x - w * 0.36 : x + w * 1.02} y={y + r} width={w * 0.34} height={h - r} fill={p.shutter} />{Array.from({length: n}, (_, i) => <rect key={i} x={(d < 0 ? x - w * 0.36 : x + w * 1.02) + 1} y={y + r + 3 + i * 6} width={w * 0.34 - 2} height={1.4} fill={dk} opacity={0.4} />)}</g>)}
      {open && <path d={`M ${x + w * 0.33} ${y + r} v ${h - r} M ${x + w * 0.66} ${y + r} v ${h - r} M ${x} ${y + r + (h - r) * 0.5} h ${w}`} stroke={p.trim} strokeWidth={1.8} opacity={0.8} />}
      <rect x={x - 6} y={y + h} width={w + 12} height={5} fill={p.trim} />
      <rect x={x - 6} y={y + h + 5} width={w + 12} height={3} fill="#6B4A20" opacity={0.16} />
    </g>
  );
};
const Balcony: React.FC<{x: number; w: number; y: number; p: Pal; seed: number}> = ({x, w, y, p, seed}) => {
  const n = Math.round(w / 10), h = 44, dx = w / n;
  return (
    <g>
      <rect x={x - 7} y={y} width={w + 14} height={8} fill={p.trim} />
      <rect x={x - 7} y={y + 8} width={w + 14} height={12} fill="#6B4A20" opacity={0.16} />
      {[0.04, 0.35, 0.65, 0.96].map((t) => <path key={t} d={`M ${x + t * w - 4} ${y + 8} h 8 q -1 13 -8 17 Z`} fill={mix(p.trim, '#8A6A40', 0.25)} />)}
      <path d={Array.from({length: n + 1}, (_, i) => `M ${(x + i * dx).toFixed(1)} ${y} v ${-h}`).join(' ')} stroke={p.rail} strokeWidth={1.5} />
      <path d={Array.from({length: n}, (_, i) => `M ${(x + i * dx).toFixed(1)} ${y - h + 6} q ${dx / 2} 9 ${dx} 0`).join(' ')} stroke={p.rail} strokeWidth={1.2} fill="none" />
      <rect x={x - 4} y={y - h - 3} width={w + 8} height={4} rx={1} fill={p.rail} />
      <rect x={x - 4} y={y - 8} width={w + 8} height={2} fill={p.rail} />
      {[0.16, 0.82].map((t, i) => hash(seed + i) > -0.3 && (
        <g key={t} transform={`translate(${x + w * t} ${y})`}>
          <path d="M -8 0 L -7 -11 L 7 -11 L 8 0 Z" fill="#C08163" />
          <circle cx={-5} cy={-17} r={7} fill="#7FA873" /><circle cx={5} cy={-19} r={7.5} fill="#8DB57E" /><circle cx={0} cy={-26} r={6} fill="#9CC189" />
        </g>
      ))}
    </g>
  );
};
/** ground floor: a rolling shutter or an open shop under a plain cloth awning; no lettering anywhere */
const Shop: React.FC<{x: number; w: number; base: number; h: number; p: Pal; kind: 'shutter' | 'awning' | 'door'; tint: string}> = ({x, w, base, h, p, kind, tint}) => {
  if (kind === 'door') return (
    <g>
      <path d={`M ${x + w * 0.22} ${base} L ${x + w * 0.22} ${base - h * 0.52} A ${w * 0.28} ${w * 0.28} 0 0 1 ${x + w * 0.78} ${base - h * 0.52} L ${x + w * 0.78} ${base} Z`} fill={mix(p.shutter, '#22413A', 0.25)} stroke={p.trim} strokeWidth={8} />
      <path d={`M ${x + w / 2} ${base} L ${x + w / 2} ${base - h * 0.52}`} stroke={p.trim} strokeWidth={2} opacity={0.6} />
    </g>
  );
  const top = base - h * 0.72, stripes = 6;
  return (
    <g>
      <rect x={x + 8} y={top} width={w - 16} height={base - top} fill={kind === 'shutter' ? '#A9B7B8' : '#8B7A66'} />
      {kind === 'shutter' && Array.from({length: 13}, (_, i) => <rect key={i} x={x + 8} y={top + 6 + i * ((base - top) / 13)} width={w - 16} height={1.8} fill="#5E6E72" opacity={0.35} />)}
      {kind === 'awning' && (
        <g>
          <rect x={x + 8} y={base - h * 0.27} width={w - 16} height={h * 0.27} fill="#B79C74" />
          {Array.from({length: 7}, (_, i) => <rect key={i} x={x + 14 + i * ((w - 30) / 7)} y={base - h * 0.27 - 14 - 8 * rnd(i + x)} width={(w - 40) / 8} height={15 + 8 * rnd(i + x)} rx={3} fill={['#D9A25E', '#A7BC95', '#D88F78', '#E8D8B0'][i % 4]} />)}
          <path d={`M ${x + 2} ${top - 10} L ${x + w - 2} ${top - 10} L ${x + w + 10} ${top + 24} L ${x - 10} ${top + 24} Z`} fill={tint} />
          {Array.from({length: stripes}, (_, i) => i % 2 ? <path key={i} d={`M ${x + 2 + (i * (w - 4)) / stripes} ${top - 10} l ${(w - 4) / stripes} 0 L ${x - 10 + ((i + 1) * (w + 20)) / stripes} ${top + 24} l ${-(w + 20) / stripes} 0 Z`} fill="#FBF5E8" /> : null)}
          <rect x={x - 10} y={top + 24} width={w + 20} height={9} fill="#5B4630" opacity={0.2} />
        </g>
      )}
    </g>
  );
};
type Spec = {x: number; w: number; floors: number; p: Pal; bays: number; arch?: boolean; balcony: number[]; seed: number; shops: ('shutter' | 'awning' | 'door')[]; tint: string};
const FH = 150, GF = 166;
const House: React.FC<{s: Spec}> = ({s: {x, w, floors, p, bays, arch, balcony, seed, shops, tint}}) => {
  const top = FAR_BASE - GF - floors * FH, bw = w / bays, sw = w / shops.length;
  return (
    <g>
      <rect x={x} y={top} width={w} height={FAR_BASE - top + 40} fill={p.wall} />
      {Array.from({length: 5}, (_, i) => <rect key={i} x={x + w * rnd(seed + i * 1.7) * 0.94} y={top + 10} width={10 + 16 * rnd(seed + i)} height={(FAR_BASE - top) * (0.2 + 0.35 * rnd(seed + i * 4.1))} fill="#7A4E22" opacity={0.05} />)}
      {Array.from({length: floors}, (_, fi) => {
        const yb = FAR_BASE - GF - fi * FH;
        return (
          <g key={fi}>
            {Array.from({length: bays}, (_, b) => <Win key={b} x={x + b * bw + (bw - 46) / 2} y={yb - FH + 34} w={46} h={balcony.includes(fi) ? 112 : 88} p={p} arch={arch} open={rnd(seed + fi * 5.3 + b * 2.9) > 0.66} />)}
            <rect x={x - 3} y={yb - 6} width={w + 6} height={7} fill={p.trim} />
            <rect x={x - 3} y={yb + 1} width={w + 6} height={5} fill="#6B4A20" opacity={0.14} />
            {balcony.includes(fi) && <Balcony x={x + bw * 0.12} w={w - bw * 0.24} y={yb - 6} p={p} seed={seed + fi} />}
          </g>
        );
      })}
      {/* parapet with balusters */}
      <rect x={x - 8} y={top - 14} width={w + 16} height={14} fill={p.trim} />
      <rect x={x - 8} y={top} width={w + 16} height={7} fill="#6B4A20" opacity={0.18} />
      <path d={Array.from({length: Math.floor(w / 13)}, (_, i) => `M ${x + 9 + i * 13} ${top - 14} v -20`).join(' ')} stroke={p.trim} strokeWidth={5.5} />
      <rect x={x - 5} y={top - 41} width={w + 10} height={8} fill={p.trim} />
      {[0, 0.5, 1].map((t) => <rect key={t} x={x + t * (w - 14)} y={top - 48} width={14} height={36} fill={p.trim} />)}
      {/* ground floor */}
      <rect x={x} y={FAR_BASE - GF} width={w} height={GF} fill={mix(p.wall, '#7A5228', 0.1)} />
      <rect x={x - 5} y={FAR_BASE - GF - 5} width={w + 10} height={10} fill={p.trim} />
      {shops.map((k, i) => <Shop key={i} x={x + i * sw} w={sw} base={FAR_BASE} h={GF} p={p} kind={k} tint={tint} />)}
      {/* key light from the upper right: the left edge in shade, the right edge lit */}
      <rect x={x} y={top - 41} width={14} height={FAR_BASE - top + 41} fill="#5B4630" opacity={0.12} />
      <rect x={x + w - 7} y={top - 41} width={7} height={FAR_BASE - top + 41} fill="#FFF4D8" opacity={0.45} />
    </g>
  );
};
const ROW: Spec[] = [
  {x: -760, w: 300, floors: 2, p: PALS.sage, bays: 3, balcony: [0], seed: 41, shops: ['shutter', 'door', 'awning'], tint: '#D8A08C'},
  {x: -460, w: 300, floors: 3, p: PALS.gold, bays: 3, balcony: [0, 1], seed: 33, shops: ['awning', 'shutter'], tint: '#9DBBA8'},
  {x: -160, w: 316, floors: 2, p: PALS.rose, bays: 3, arch: true, balcony: [0], seed: 3, shops: ['door', 'awning', 'shutter'], tint: '#9FB8C6'},
  {x: 156, w: 322, floors: 3, p: PALS.ochre, bays: 3, balcony: [0, 1], seed: 11, shops: ['shutter', 'awning'], tint: '#A3C0AE'},
  {x: 590, w: 290, floors: 2, p: PALS.sage, bays: 3, arch: true, balcony: [0], seed: 19, shops: ['awning', 'door', 'shutter'], tint: '#E0B07A'},
  {x: 880, w: 330, floors: 3, p: PALS.ochre, bays: 3, balcony: [0, 1], seed: 27, shops: ['shutter', 'awning'], tint: '#D8A08C'},
  {x: 1210, w: 310, floors: 2, p: PALS.cream, bays: 3, arch: true, balcony: [0], seed: 7, shops: ['door', 'shutter', 'awning'], tint: '#9FB8C6'},
  {x: 1520, w: 320, floors: 3, p: PALS.rose, bays: 3, balcony: [0], seed: 14, shops: ['awning', 'shutter'], tint: '#9DBBA8'},
];

export const Facades: React.FC = React.memo(() => {
  const id = useSvgId('e12fac');
  return (
    <g>
      <defs>
        <VGrad id={`${id}-h`} stops={[[0, HAZE, 0.12], [0.6, HAZE, 0.24], [1, '#F3E7D2', 0.4]]} />
        <VGrad id={`${id}-l`} stops={[[0, '#EAF1F5', 0], [1, '#F7EBD3', 0.9]]} />
      </defs>
      {/* the side lane, very pale: more fronts going away, then light */}
      <g>
        <rect x={470} y={420} width={62} height={420} fill="#DCC9A6" />
        <rect x={530} y={470} width={66} height={370} fill="#D3DAD2" />
        {[450, 520, 590, 660].map((y) => <g key={y} fill="#A9BFB2"><rect x={486} y={y} width={12} height={30} /><rect x={508} y={y} width={12} height={30} />{y > 480 && <><rect x={544} y={y + 8} width={12} height={28} /><rect x={568} y={y + 8} width={12} height={28} /></>}</g>)}
        <rect x={466} y={412} width={68} height={9} fill="#F3EBDA" /><rect x={528} y={462} width={70} height={9} fill="#F0F0E8" />
        <rect x={466} y={400} width={132} height={440} fill={`url(#${id}-l)`} />
      </g>
      {ROW.map((s) => <House key={s.x} s={s} />)}
      <rect x={-900} y={0} width={2900} height={860} fill={`url(#${id}-h)`} style={{mixBlendMode: 'normal'}} clipPath={`url(#${id}-clip)`} />
      <clipPath id={`${id}-clip`}>
        {ROW.map((s) => <rect key={s.x} x={s.x - 6} y={FAR_BASE - GF - s.floors * FH - 48} width={s.w + 12} height={GF + s.floors * FH + 90} />)}
      </clipPath>
    </g>
  );
});
