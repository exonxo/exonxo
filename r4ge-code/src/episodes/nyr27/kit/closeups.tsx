import React from 'react';
import {CAPTAIN, PLAN} from '../../../components/characters/looks';
import {H, W} from '../../../components/corner/road/camera';
import {useSafeId} from '../../../components/moto/ink';
import {HandArt} from '../../../components/signals/GloveHand';
import {EASE, ramp} from '../../../lib/anim';
import {Breath, Motes} from './fx';
import {rnd} from './world';

/** Two close-ups of getting ready, drawn large: the chin strap of the Captain's red helmet, and a glove being closed. */
const L = '#050812';
/** street lamps out of focus behind a close-up */
const Bokeh: React.FC<{f: number; spots: [number, number, number][]}> = ({f, spots}) => {
  const id = useSafeId();
  return (
    <g>
      <radialGradient id={id}><stop offset="0" stopColor="#FFD9A0" stopOpacity={0.62} /><stop offset="0.72" stopColor="#FFC078" stopOpacity={0.44} /><stop offset="0.86" stopColor="#FFB566" stopOpacity={0.5} /><stop offset="1" stopColor="#FFB566" stopOpacity={0} /></radialGradient>
      {spots.map(([x, y, r], i) => <circle key={i} cx={x + Math.sin(f / 40 + i) * 6} cy={y} r={r} fill={`url(#${id})`} opacity={0.32 + 0.3 * rnd(i)} />)}
    </g>
  );
};
const Back: React.FC<{f: number; spots: [number, number, number][]}> = ({f, spots}) => {
  const id = useSafeId();
  return <><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0C1734" /><stop offset="0.55" stopColor="#223A66" /><stop offset="1" stopColor="#0B1226" /></linearGradient><rect width={W} height={H} fill={`url(#${id})`} /><Bokeh f={f} spots={spots} /></>;
};
/** the cold of the hour over warm-coloured art: a blue filter, then a little lift */
const Cold: React.FC<{children: React.ReactNode; k?: number}> = ({children, k = 0}) => {
  const id = useSafeId();
  return <><filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={`${0.62 + k} 0 0 0 0.015 0 ${0.68 + k * 0.4} 0 0 0.03 0 0 ${0.98 - k * 0.4} 0 0.075 0 0 0 1 0`} /></filter><g filter={`url(#${id})`}>{children}</g></>;
};

/** The chin strap goes through its ratchet: three pulls, three clicks. `click` = frames of the clicks. */
export const StrapShot: React.FC<{f: number; click: readonly number[]}> = ({f, click}) => {
  const id = useSafeId();
  const tight = click.reduce((s, c) => s + ramp(f, c - 3, c, EASE.out) / click.length, 0), jerk = Math.max(0, ...click.map((c) => (f >= c ? Math.exp(-(f - c) / 2.4) : 0)));
  const sag = 74 * (1 - tight), z = 1 + f * 0.0022, tail = 96 + 130 * tight, sweep = ramp(f, 0, 30, (t) => t);
  // buckle on the strap, right of the chin; the tail leaves it towards the lower right
  const bx = 676, by = 1130 + sag * 0.72, a = 24, c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180), hx = bx + (62 + tail) * c, hy = by + (62 + tail) * s;
  const shell = 'M-60 -40 C-40 420 60 760 250 930 C330 1000 430 1040 540 1040 C650 1040 750 1000 830 930 C1020 760 1120 420 1140 -40 Z';
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <defs>
        <clipPath id={id + 's'}><path d={shell} /></clipPath>
        <linearGradient id={id + 'v'} x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stopColor="#0A1120" /><stop offset="0.5" stopColor="#1C3157" /><stop offset="1" stopColor="#0D1730" /></linearGradient>
        <linearGradient id={id + 'm'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E4EDF8" /><stop offset="0.45" stopColor="#8EA0B8" /><stop offset="1" stopColor="#46546C" /></linearGradient>
      </defs>
      <Back f={f} spots={[[120, 1240, 120], [960, 860, 96], [60, 980, 70], [1010, 1180, 60], [240, 1420, 54]]} />
      <g transform={`translate(${540 * (1 - z)} ${1000 * (1 - z) + jerk * 5}) scale(${z})`} strokeLinejoin="round" strokeLinecap="round">
        {/* shoulders and collar */}
        <path d="M-80 2000 V1560 C80 1440 230 1400 330 1370 L750 1370 C850 1400 1000 1440 1160 1560 V2000 Z" fill="#10182B" stroke={L} strokeWidth={12} />
        <path d="M750 1372 C850 1402 1000 1442 1160 1562" fill="none" stroke="#7FA6DA" strokeWidth={9} opacity={0.75} />
        <path d="M540 1420 V2000" stroke="#33456A" strokeWidth={10} /><path d="M552 1420 V2000" stroke={L} strokeWidth={5} />
        {/* neck tube */}
        <path d="M322 900 C318 1080 300 1260 268 1410 C420 1480 660 1480 812 1410 C780 1260 762 1080 758 900 Z" fill="#141D33" stroke={L} strokeWidth={12} />
        {[1190, 1262, 1334].map((y, i) => <path key={y} d={`M${316 - i * 12} ${y} C430 ${y + 50} 650 ${y + 50} ${764 + i * 12} ${y}`} fill="none" stroke="#0A1020" strokeWidth={9} />)}
        <path d="M752 1010 C762 1160 780 1280 802 1400" fill="none" stroke="#86ACDF" strokeWidth={10} opacity={0.6} />
        {/* the strap: from both sides of the shell, under the chin */}
        <path d={`M250 860 C300 ${1010 + sag * 0.5} 400 ${1128 + sag} 520 ${1152 + sag} C590 ${1160 + sag} 640 ${1146 + sag * 0.8} ${bx} ${by}`} fill="none" stroke={L} strokeWidth={76} />
        <path d={`M250 860 C300 ${1010 + sag * 0.5} 400 ${1128 + sag} 520 ${1152 + sag} C590 ${1160 + sag} 640 ${1146 + sag * 0.8} ${bx} ${by}`} fill="none" stroke="#26324E" strokeWidth={56} />
        <path d={`M262 890 C310 ${1022 + sag * 0.5} 406 ${1126 + sag} 522 ${1146 + sag} C590 ${1154 + sag} 640 ${1140 + sag * 0.8} ${bx} ${by - 6}`} fill="none" stroke="#4A6190" strokeWidth={5} strokeDasharray="13 11" opacity={0.8} />
        <path d={`M848 850 C820 930 772 1030 ${bx + 26} ${by - 20}`} fill="none" stroke={L} strokeWidth={76} /><path d={`M848 850 C820 930 772 1030 ${bx + 26} ${by - 20}`} fill="none" stroke="#2C3A5A" strokeWidth={56} />
        {/* shell: red, the pale sky from above right, the dark under the chin bar */}
        <path d={shell} fill="#A3201F" stroke={L} strokeWidth={16} />
        <g clipPath={`url(#${id}s)`}>
          <path d="M-60 -40 C0 460 120 800 420 1060 L-80 1060 Z" fill="#5C141D" />
          <path d="M180 890 C330 990 740 990 900 880 L900 1080 L180 1080 Z" fill="#3E0F1A" opacity={0.85} />
          <path d="M800 -40 C840 300 800 640 690 900 C900 800 1060 520 1100 -40 Z" fill="#D8372E" />
          <path d="M1010 -40 C1010 330 950 640 840 850" fill="none" stroke="#FFC7B4" strokeWidth={16} opacity={0.75} />
          {/* visor: opaque glass, one lamp sliding over it */}
          <path d="M-80 -60 H1160 V330 C960 420 760 452 540 452 C320 452 120 420 -80 330 Z" fill={L} />
          <path d="M-80 -60 H1160 V300 C960 392 760 424 540 424 C320 424 120 392 -80 300 Z" fill={`url(#${id}v)`} />
          <path d={`M${300 + sweep * 240} -60 L${200 + sweep * 240} 430 H${290 + sweep * 240} L${400 + sweep * 240} -60 Z`} fill="#A9C8F0" opacity={0.2} />
          <path d={`M${440 + sweep * 240} -60 L${346 + sweep * 240} 430 H${372 + sweep * 240} L${468 + sweep * 240} -60 Z`} fill="#A9C8F0" opacity={0.26} />
          <path d="M-80 318 C120 408 320 440 540 440 C760 440 960 408 1160 318" fill="none" stroke="#C8433A" strokeWidth={9} opacity={0.9} />
          {/* vent and lower seam */}
          <path d="M392 640 H688 L664 736 H416 Z" fill="#1A0A12" stroke={L} strokeWidth={9} />{[0, 1, 2].map((i) => <path key={i} d={`M${410 + i * 5} ${664 + i * 24} H${670 - i * 5}`} stroke="#6E2A2C" strokeWidth={8} />)}
          <path d="M120 610 C260 830 420 900 540 900 C660 900 820 830 960 610" fill="none" stroke="#4C1018" strokeWidth={8} />
        </g>
        {/* the toothed tail, the ratchet, the hand */}
        <g transform={`translate(${bx} ${by}) rotate(${a})`}>
          <rect x={20} y={-22} width={60 + tail + 60} height={44} rx={8} fill="#1B253D" stroke={L} strokeWidth={9} />
          {Array.from({length: 18}, (_, i) => { const x = 66 + tail - i * 17; return x > 62 ? <path key={i} d={`M${x} -15 l9 30`} stroke="#8FA6C9" strokeWidth={6} /> : null; })}
          <rect x={-66} y={-46} width={128} height={92} rx={16} fill={`url(#${id}m)`} stroke={L} strokeWidth={11} />
          <rect x={-44} y={-26} width={62} height={52} rx={8} fill="#5C6B86" stroke={L} strokeWidth={7} />
          <path d={`M28 -42 h26 v84 h-26 z`} fill="#C9352C" stroke={L} strokeWidth={7} transform={`rotate(${jerk * -14} 40 40)`} />
        </g>
        <Cold>
          <g transform={`translate(${hx + 176} ${hy + 250}) rotate(-34) scale(35)`}>
            <path d="M-4.6 5.6 L-6.4 26 H7 L4.8 5.6 Z" fill="#23262C" stroke={L} strokeWidth={0.36} />
            <path d="M3 7 L4.8 26" stroke="#B9CFEA" strokeWidth={0.5} opacity={0.6} />
            <HandArt kind="fist" look={CAPTAIN} lw={0.34} dw={0.2} />
          </g>
        </Cold>
        <Breath x={540} y={730} f={f} at={[-12, 12]} s={3} vx={-3.4} vy={1.4} k={0.9} />
      </g>
      <Motes f={f} k={0.4} col="#CFE0F6" />
    </svg>
  );
};

/** The wrist strap of a brown glove (Classic Guy's): two tugs. */
export const GloveShot: React.FC<{f: number; pull: readonly number[]}> = ({f, pull}) => {
  const k = pull.reduce((s, c) => s + ramp(f, c - 3, c + 1, EASE.out) / pull.length, 0), jerk = Math.max(0, ...pull.map((c) => (f >= c ? Math.exp(-(f - c) / 2.2) : 0)));
  const z = 1 + f * 0.0028, x1 = 8.4 + k * 3.4;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <Back f={f + 60} spots={[[180, 420, 130], [420, 250, 74], [940, 380, 104], [760, 180, 60], [80, 760, 66]]} />
      <g transform={`translate(${540 * (1 - z)} ${960 * (1 - z)}) scale(${z})`}>
        <Cold>
          <g transform={`translate(${400 + jerk * 7} ${1010 - jerk * 4}) rotate(24) scale(52)`} strokeLinejoin="round" strokeLinecap="round">
            {/* sleeve of the brown jacket */}
            <path d="M-5.6 5.4 C-6.6 10 -7.4 18 -7.8 30 H7.6 C7.4 18 6.6 10 5.6 5.4 Z" fill="#5A3622" stroke={L} strokeWidth={0.3} />
            <path d="M-5.6 5.4 C-6.6 10 -7.4 18 -7.8 30 H-3.6 C-3.4 18 -3 10 -2.4 5.4 Z" fill="#3A2218" />
            <path d="M4.6 7 C5.6 12 6.2 20 6.4 30" fill="none" stroke="#F0D3B4" strokeWidth={0.26} opacity={0.7} />
            <path d="M-5.9 8 C-2 9.2 2 9.2 5.9 8" fill="none" stroke={L} strokeWidth={0.2} />
            <HandArt kind="flat" look={PLAN} lw={0.27} dw={0.15} />
            {/* the closing strap over the cuff, its end in the other hand */}
            <path d={`M-4.5 1.2 C-2 2.1 2 2.1 4.3 1.2 L${x1} ${0.7 - k * 0.3} V${3.5 - k * 0.3} L4.6 4.2 C2 5.1 -2 5.1 -4.9 4.2 Z`} fill="#8A4F28" stroke={L} strokeWidth={0.27} />
            <path d={`M-4.3 1.7 C-2 2.6 2 2.6 4.2 1.7 L${x1} ${1.2 - k * 0.3} M-4.7 3.8 C-2 4.6 2 4.6 4.5 3.7 L${x1} ${3 - k * 0.3}`} fill="none" stroke="#E0A873" strokeWidth={0.12} strokeDasharray="0.36 0.3" />
            <path d="M-4.6 1.5 L-4.9 3.9" stroke="#E0A873" strokeWidth={0.2} />
            <g transform={`translate(${x1 + 9.8} ${4.6 - k * 0.3}) rotate(-68)`}>
              <path d="M-4.9 5.6 C-6 12 -7 20 -7.4 32 H7.2 C7 20 6 12 5 5.6 Z" fill="#5A3622" stroke={L} strokeWidth={0.3} />
              <HandArt kind="fist" look={PLAN} lw={0.27} dw={0.15} />
            </g>
          </g>
        </Cold>
      </g>
      <Motes f={f} k={0.4} col="#CFE0F6" seed={5} />
    </svg>
  );
};
