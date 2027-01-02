import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONTS} from '../../brand/tokens';
import {hash} from '../../lib/anim';
import {H, VGrad, W, mix, useSvgId} from './common';
import {f1, groundScale} from './kit2';

/**
 * LATIF'S ROOM — 6 AM, a Kolkata bedroom in dim blue-grey dawn light (Ep02 scene 2).
 * Front-on view of the back wall: curtained window with an iron grille leaking pale light,
 * ceiling fan turning, tube light (off), wall calendar, two framed posters (a mountain-road
 * landscape and a typographic "5 MORE MINUTES" print — no brands), a bedside cabinet with a
 * digital alarm clock (digits drawn from `time`) and a phone, a chair heaped with clothes,
 * red-oxide floor with a rug. The bed area is EMPTY: the cast workstream draws the bed with
 * Latif in it (`LatifAsleep`) at ROOM.bed.
 */
const HORIZON = 700;
const CAM_H = 180;
const scaleAt = groundScale(HORIZON, CAM_H);
const WALL_Y = 1180; // wall / floor junction (skirting)
const FLOOR_Y = 1300; // near line of the bed / cabinet legs

export const ROOM = {
  horizonY: HORIZON,
  camH: CAM_H,
  scaleAt,
  /** wall/floor junction (things standing against the wall) */
  wallY: WALL_Y,
  wallPxPerCm: scaleAt(WALL_Y), // ≈ 2.67
  /** floor line of the bed's near legs and the bedside cabinet */
  floorY: FLOOR_Y,
  pxPerCm: scaleAt(FLOOR_Y), // ≈ 3.33
  /**
   * Bed anchor (side view, head end on the LEFT next to the cabinet): headX = x of the head
   * end, footX = x of the foot end, y = floor line under the near legs, s = px/cm. Free area
   * x 300–1000.
   */
  bed: {headX: 330, footX: 990, x: 653, y: FLOOR_Y, s: scaleAt(FLOOR_Y)},
  /** digital alarm clock screen rect (px) on the bedside cabinet + its centre */
  clock: {x: 106, y: 1046, w: 104, h: 40, cx: 158, cy: 1066},
  /** phone lying on the cabinet (screen centre) */
  phone: {x: 252, y: 1088},
  /** window centre (light source) */
  window: {x: 790, y: 760},
} as const;

/** 7-segment digit path set. */
const SEG: Record<string, string> = {
  '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg', ' ': '',
};
const Digit: React.FC<{ch: string; x: number; y: number; w: number; h: number; on: string; off: string}> = ({ch, x, y, w, h, on, off}) => {
  const t = Math.max(1.6, w * 0.17);
  const segs: Record<string, [number, number, number, number]> = {
    a: [x + t * 0.6, y, w - t * 1.2, t],
    b: [x + w - t, y + t * 0.6, t, h / 2 - t * 0.9],
    c: [x + w - t, y + h / 2 + t * 0.3, t, h / 2 - t * 0.9],
    d: [x + t * 0.6, y + h - t, w - t * 1.2, t],
    e: [x, y + h / 2 + t * 0.3, t, h / 2 - t * 0.9],
    f: [x, y + t * 0.6, t, h / 2 - t * 0.9],
    g: [x + t * 0.6, y + h / 2 - t / 2, w - t * 1.2, t],
  };
  const lit = SEG[ch] ?? '';
  return (
    <g transform={`translate(${x} ${y + h}) skewX(-6) translate(${-x} ${-(y + h)})`}>
      {Object.entries(segs).map(([k, [sx, sy, sw, sh]]) => (
        <rect key={k} x={sx} y={sy} width={sw} height={sh} rx={t * 0.4} fill={lit.includes(k) ? on : off} />
      ))}
    </g>
  );
};

/** Clothes chair: wooden chair with a hoodie, jeans and a towel heaped on it. ground (0,0), cm units. */
const ClothesChair: React.FC = () => {
  const wood = '#5B4636';
  const woodHi = '#7A604A';
  return (
    <g>
      <ellipse cx={0} cy={2} rx={34} ry={5} fill="#000" opacity={0.3} />
      {/* back legs + backrest */}
      <rect x={-22} y={-92} width={4} height={92} fill={wood} />
      <rect x={18} y={-92} width={4} height={92} fill={wood} />
      <rect x={-22} y={-92} width={44} height={6} rx={2} fill={woodHi} />
      <rect x={-22} y={-78} width={44} height={3} fill={wood} />
      {/* seat + front legs */}
      <rect x={-26} y={-46} width={52} height={5} rx={1.5} fill={woodHi} />
      <rect x={-24} y={-41} width={4} height={41} fill={wood} />
      <rect x={20} y={-41} width={4} height={41} fill={wood} />
      {/* jeans hanging over the seat front */}
      <path d="M -20 -48 Q -6 -52 14 -48 L 16 -20 L 8 -20 L 4 -40 L -2 -18 L -12 -18 Z" fill="#3E5A7E" />
      <path d="M -20 -48 Q -6 -52 14 -48 L 12 -44 Q -6 -47 -19 -44 Z" fill="#4B6A92" />
      {/* khaki hoodie heaped on the backrest */}
      <path d="M -30 -84 Q -24 -100 -6 -98 Q 14 -104 28 -92 Q 34 -80 26 -66 Q 30 -56 22 -50 Q 4 -46 -14 -50 Q -30 -54 -28 -66 Q -36 -74 -30 -84 Z" fill="#8F8463" />
      <path d="M -28 -66 Q -12 -60 4 -64 Q 18 -60 26 -66 Q 30 -56 22 -50 Q 4 -46 -14 -50 Q -30 -54 -28 -66 Z" fill="#000" opacity={0.18} />
      <path d="M 10 -98 Q 22 -96 24 -86 Q 16 -84 8 -90 Z" fill="#7B7154" />
      {/* hood string + sleeve */}
      <path d="M -2 -90 L -4 -76 M 4 -90 L 5 -77" stroke="#D9D2BE" strokeWidth={1} />
      <path d="M 24 -70 Q 34 -58 30 -34 L 25 -34 Q 26 -54 20 -64 Z" fill="#857A5A" />
      {/* towel */}
      <path d="M -26 -92 L -18 -92 L -16 -62 L -24 -60 Z" fill="#C9483A" />
      <path d="M -26 -72 L -17 -72 M -26 -68 L -17 -68" stroke="#F1E6D4" strokeWidth={1} />
    </g>
  );
};

export const LatifRoom: React.FC<{
  frame: number;
  /** clock digits, e.g. "6:20" (default "6:00"); colon blinks each second */
  time?: string;
  /** 0 = 6 AM dim … 1 = later, brighter morning leaking through the curtains */
  light?: number;
  /** phone screen lit (notification) */
  phoneLit?: boolean;
  /** turn the ceiling fan off */
  fanOff?: boolean;
  children?: React.ReactNode;
}> = ({frame, time = '6:00', light = 0, phoneLit = false, fanOff = false, children}) => {
  const id = useSvgId('lr');
  const L = Math.max(0, Math.min(1, light));
  const sW = ROOM.wallPxPerCm;
  const ceil = WALL_Y - 285 * sW; // ≈ 419
  const wall = mix('#6F8396', '#9FB2BE', L * 0.6);
  const wallLow = mix('#56687B', '#7E92A2', L * 0.6);
  const win = {x0: 630, x1: 950, y0: WALL_Y - 215 * sW, y1: WALL_Y - 92 * sW};
  const dawn = mix('#BFD2E6', '#F4E6CC', L);
  // curtain gap breathes a little
  const gap = 26 + Math.sin(frame * 0.03) * 3;
  const cx = (win.x0 + win.x1) / 2;
  // clock
  const [hh, mm] = time.split(':');
  const digits = `${(hh ?? '6').padStart(2, ' ')}${(mm ?? '00').padStart(2, '0')}`;
  const colon = Math.floor(frame / 15) % 2 === 0;
  const C = ROOM.clock;
  const ledOn = '#FF4A3A';
  const ledOff = '#3A1E1E';
  const fanA = fanOff ? 0.4 : frame * 0.55;

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <VGrad id={`${id}-wall`} stops={[[0, mix(wall, '#3C4A5A', 0.25)], [0.5, wall], [1, wallLow]]} />
          <VGrad id={`${id}-ceil`} stops={[[0, '#3A4554'], [1, mix('#5F7183', '#8FA3B3', L * 0.5)]]} />
          <VGrad id={`${id}-floor`} stops={[[0, mix('#5A3A36', '#7A4A3E', L * 0.5)], [1, '#2E2224']]} />
          <VGrad id={`${id}-sky`} stops={[[0, mix('#8FA9C8', '#9CC2EA', L)], [1, dawn]]} />
          <VGrad id={`${id}-curt`} x2={1} y2={0} stops={[[0, '#3D5468'], [0.3, '#4F6A80'], [0.55, '#3A5064'], [0.8, '#52708A'], [1, '#3D5468']]} />
          <radialGradient id={`${id}-winGlow`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor={dawn} stopOpacity={0.55 + 0.25 * L} />
            <stop offset={1} stopColor={dawn} stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${id}-led`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor="#FF5A40" stopOpacity={0.5} />
            <stop offset={1} stopColor="#FF5A40" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${id}-phone`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor="#CFE6FF" stopOpacity={0.6} />
            <stop offset={1} stopColor="#CFE6FF" stopOpacity={0} />
          </radialGradient>
          <linearGradient id={`${id}-shaft`} x1={0} y1={0} x2={0} y2={1}>
            <stop offset={0} stopColor={dawn} stopOpacity={0.22 + 0.18 * L} />
            <stop offset={1} stopColor={dawn} stopOpacity={0} />
          </linearGradient>
          <filter id={`${id}-blur`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={10} />
          </filter>
          <filter id={`${id}-blurSm`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={3} />
          </filter>
          <radialGradient id={`${id}-vig`} cx={0.55} cy={0.45} r={0.75}>
            <stop offset={0.45} stopColor="#0B1018" stopOpacity={0} />
            <stop offset={1} stopColor="#0B1018" stopOpacity={0.55} />
          </radialGradient>
        </defs>

        {/* CEILING + WALL --------------------------------------------------------- */}
        <rect x={0} y={0} width={W} height={ceil} fill={`url(#${id}-ceil)`} />
        <rect x={0} y={ceil} width={W} height={WALL_Y - ceil} fill={`url(#${id}-wall)`} />
        {/* cornice */}
        <rect x={0} y={ceil} width={W} height={10} fill={mix(wall, '#FFFFFF', 0.18)} />
        <rect x={0} y={ceil + 10} width={W} height={8} fill="#000" opacity={0.12} />
        {/* faint distemper texture */}
        {Array.from({length: 18}).map((_, i) => (
          <ellipse key={i} cx={(hash(i * 3.1) * 0.5 + 0.5) * W} cy={ceil + (hash(i * 7.3) * 0.5 + 0.5) * (WALL_Y - ceil)} rx={60 + 40 * Math.abs(hash(i))} ry={30} fill="#FFFFFF" opacity={0.025} />
        ))}

        {/* window glow on the wall */}
        <ellipse cx={cx} cy={(win.y0 + win.y1) / 2} rx={420} ry={360} fill={`url(#${id}-winGlow)`} />

        {/* WINDOW ---------------------------------------------------------------- */}
        <rect x={win.x0 - 16} y={win.y0 - 16} width={win.x1 - win.x0 + 32} height={win.y1 - win.y0 + 32} fill={mix(wall, '#FFFFFF', 0.12)} />
        <rect x={win.x0} y={win.y0} width={win.x1 - win.x0} height={win.y1 - win.y0} fill={`url(#${id}-sky)`} />
        {/* neighbour's house outside */}
        <path d={`M ${win.x0} ${win.y1} L ${win.x0} ${win.y0 + 160} L ${win.x0 + 120} ${win.y0 + 160} L ${win.x0 + 120} ${win.y0 + 120} L ${win.x0 + 230} ${win.y0 + 120} L ${win.x0 + 230} ${win.y1} Z`} fill={mix('#6C7E92', dawn, 0.35)} />
        {Array.from({length: 3}).map((_, i) => (
          <rect key={i} x={win.x0 + 30 + i * 60} y={win.y0 + 190} width={22} height={34} fill={mix('#4B5C6E', dawn, 0.2)} />
        ))}
        {/* iron grille */}
        <g stroke="#2B3440" strokeWidth={4}>
          {Array.from({length: 7}).map((_, i) => (
            <line key={i} x1={win.x0 + ((i + 1) * (win.x1 - win.x0)) / 8} y1={win.y0} x2={win.x0 + ((i + 1) * (win.x1 - win.x0)) / 8} y2={win.y1} />
          ))}
          <line x1={win.x0} y1={(win.y0 + win.y1) / 2} x2={win.x1} y2={(win.y0 + win.y1) / 2} />
        </g>
        {/* curtain rod + curtains (nearly closed, a bright gap off-centre) */}
        <rect x={win.x0 - 60} y={win.y0 - 40} width={win.x1 - win.x0 + 120} height={7} rx={3} fill="#2C2A2A" />
        {[0, 1].map((side) => {
          const xa = side === 0 ? win.x0 - 56 : cx + gap * 0.5 + 18;
          const xb = side === 0 ? cx - gap * 0.5 + 18 : win.x1 + 56;
          const y0 = win.y0 - 34;
          const y1 = win.y1 + 70;
          const folds = 6;
          return (
            <g key={side}>
              <path d={`M ${xa} ${y0} L ${xb} ${y0} L ${xb + (side ? 6 : -4)} ${y1} L ${xa + (side ? 10 : -6)} ${y1} Z`} fill={`url(#${id}-curt)`} />
              {Array.from({length: folds}).map((_, i) => {
                const fx = xa + ((i + 0.5) / folds) * (xb - xa);
                return <path key={i} d={`M ${fx} ${y0} Q ${fx + 6} ${(y0 + y1) / 2} ${fx + (side ? 4 : -2)} ${y1}`} stroke="#22313F" strokeWidth={9} opacity={0.35} fill="none" />;
              })}
              {Array.from({length: folds}).map((_, i) => {
                const fx = xa + ((i + 0.15) / folds) * (xb - xa);
                return <path key={`h${i}`} d={`M ${fx} ${y0} Q ${fx + 4} ${(y0 + y1) / 2} ${fx + (side ? 2 : -3)} ${y1}`} stroke={dawn} strokeWidth={4} opacity={0.12 + 0.08 * L} fill="none" />;
              })}
              {/* translucent glow through the fabric near the gap */}
              <rect x={side ? xa : xb - 60} y={y0} width={60} height={y1 - y0} fill={dawn} opacity={0.12 + 0.1 * L} filter={`url(#${id}-blurSm)`} />
            </g>
          );
        })}

        {/* light shaft from the curtain gap down across the bed area + floor */}
        <path d={`M ${cx - gap * 0.4 + 18} ${win.y0} L ${cx + gap * 0.6 + 18} ${win.y0} L ${cx - 80} 1600 L ${cx - 260} 1600 Z`} fill={`url(#${id}-shaft)`} filter={`url(#${id}-blur)`} />

        {/* POSTERS --------------------------------------------------------------- */}
        {/* mountain-road landscape print */}
        <g transform={`translate(${320} ${WALL_Y - 205 * sW})`}>
          <rect x={4} y={6} width={150} height={204} fill="#000" opacity={0.25} />
          <rect x={0} y={0} width={150} height={204} fill="#1F242B" />
          <rect x={8} y={8} width={134} height={188} fill={mix('#E9D6B4', '#8FA3B6', 0.35)} />
          <path d="M 8 120 L 40 70 L 60 96 L 92 46 L 142 112 L 142 196 L 8 196 Z" fill={mix('#3F5C77', '#8FA3B6', 0.3)} />
          <path d="M 80 60 L 92 46 L 104 62 L 96 58 L 90 66 Z" fill="#E8EEF3" opacity={0.85} />
          <path d="M 8 150 Q 60 130 142 148 L 142 196 L 8 196 Z" fill={mix('#2F4A3E', '#8FA3B6', 0.25)} />
          <path d="M 30 196 Q 70 168 76 148 Q 82 132 100 124" stroke={mix('#E9D6B4', '#8FA3B6', 0.2)} strokeWidth={4} fill="none" />
          <circle cx={112} cy={40} r={12} fill={mix('#F2B66A', '#8FA3B6', 0.3)} />
        </g>
        {/* typographic print: the joke is on Latif */}
        <g transform={`translate(${492} ${WALL_Y - 196 * sW})`}>
          <rect x={4} y={6} width={118} height={160} fill="#000" opacity={0.25} />
          <rect x={0} y={0} width={118} height={160} fill={mix('#E6E2D8', '#8FA3B6', 0.3)} />
          <rect x={0} y={0} width={118} height={160} fill="none" stroke="#1F242B" strokeWidth={6} />
          <text x={59} y={62} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={56} fill={mix('#C8392E', '#8FA3B6', 0.25)}>5</text>
          <text x={59} y={94} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={17} fill="#262A30">MORE</text>
          <text x={59} y={116} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={17} fill="#262A30">MINUTES</text>
          <rect x={30} y={130} width={58} height={3} fill="#262A30" opacity={0.6} />
        </g>
        {/* wall calendar (landscape photo + date grid) */}
        <g transform={`translate(${70} ${WALL_Y - 222 * sW})`}>
          <rect x={46} y={-14} width={4} height={14} fill="#2A2A2A" />
          <rect x={3} y={4} width={92} height={136} fill="#000" opacity={0.22} />
          <rect x={0} y={0} width={92} height={136} fill={mix('#ECEAE4', '#8FA3B6', 0.3)} />
          <rect x={6} y={6} width={80} height={52} fill={mix('#6FA052', '#8FA3B6', 0.35)} />
          <rect x={6} y={6} width={80} height={24} fill={mix('#9CC2EA', '#8FA3B6', 0.3)} />
          {Array.from({length: 20}).map((_, i) => (
            <rect key={i} x={10 + (i % 5) * 15} y={68 + Math.floor(i / 5) * 15} width={10} height={8} fill="#3A3E44" opacity={i === 13 ? 0.9 : 0.35} />
          ))}
          <rect x={6} y={64} width={80} height={3} fill={mix('#C8392E', '#8FA3B6', 0.3)} />
        </g>
        {/* tube light (off) + switchboard */}
        <g transform={`translate(${330} ${ceil + 60})`}>
          <rect x={0} y={0} width={300} height={14} rx={4} fill="#D9DEE2" opacity={0.85} />
          <rect x={0} y={10} width={300} height={6} rx={3} fill="#000" opacity={0.15} />
        </g>
        <g transform={`translate(${250} ${WALL_Y - 120 * sW})`}>
          <rect x={0} y={0} width={54} height={70} rx={3} fill={mix('#E8E6E0', wall, 0.35)} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={8 + i * 14} y={10} width={9} height={16} rx={1.5} fill={mix('#FFFFFF', wall, 0.3)} />
          ))}
          <rect x={14} y={38} width={26} height={22} rx={2} fill={mix('#FFFFFF', wall, 0.4)} />
          <path d="M 27 0 L 27 -120" stroke="#2A2A2A" strokeWidth={2} />
        </g>

        {/* skirting + FLOOR ------------------------------------------------------- */}
        <rect x={0} y={WALL_Y - 18} width={W} height={18} fill={mix(wallLow, '#3A2A28', 0.5)} />
        <rect x={0} y={WALL_Y} width={W} height={H - WALL_Y} fill={`url(#${id}-floor)`} />
        {/* polished red-oxide sheen + the window light pooled on the floor */}
        <ellipse cx={cx - 160} cy={1560} rx={330} ry={90} fill={dawn} opacity={0.08 + 0.08 * L} filter={`url(#${id}-blur)`} />
        {Array.from({length: 5}).map((_, i) => (
          <rect key={i} x={0} y={1230 + i * i * 34} width={W} height={1.5} fill="#000" opacity={0.18} />
        ))}
        {/* rug in front of the bed */}
        <g>
          <path d="M 250 1560 L 930 1560 L 1010 1760 L 160 1760 Z" fill="#3E4C66" />
          <path d="M 268 1572 L 914 1572 L 986 1748 L 182 1748 Z" fill="none" stroke="#A9895A" strokeWidth={5} opacity={0.6} />
          <path d="M 300 1600 L 880 1600 L 940 1720 L 230 1720 Z" fill="none" stroke="#7C3A3A" strokeWidth={4} opacity={0.55} />
          {Array.from({length: 22}).map((_, i) => (
            <line key={i} x1={160 + i * 40} y1={1760} x2={160 + i * 40} y2={1772} stroke="#A9895A" strokeWidth={2} opacity={0.5} />
          ))}
        </g>
        {/* brown shoes left by the rug */}
        <g transform="translate(860 1700)">
          <ellipse cx={20} cy={6} rx={70} ry={8} fill="#000" opacity={0.3} />
          <path d="M -30 0 Q -32 -24 -6 -26 L 20 -24 Q 30 -12 44 -8 Q 52 -4 50 2 Z" fill="#6A4630" />
          <path d="M 6 6 Q 4 -18 30 -20 L 56 -18 Q 66 -6 80 -2 Q 88 2 86 8 Z" fill="#7A5236" />
          <path d="M -24 -16 Q -8 -22 12 -20" stroke="#A07A58" strokeWidth={2} fill="none" />
        </g>

        {/* chair with clothes in the corner beyond the bed */}
        <g transform={`translate(1010 ${WALL_Y + 40}) scale(${scaleAt(WALL_Y + 40)})`}>
          <ClothesChair />
        </g>

        {/* BEDSIDE CABINET + CLOCK + PHONE --------------------------------------- */}
        {(() => {
          const s = ROOM.pxPerCm;
          const x0 = 46;
          const w = 76 * s;
          const top = FLOOR_Y - 58 * s;
          return (
            <g>
              <ellipse cx={x0 + w / 2} cy={FLOOR_Y + 2} rx={w * 0.6} ry={12} fill="#000" opacity={0.35} />
              {/* top surface (seen slightly from above) */}
              <path d={`M ${x0 + 8} ${top - 34} L ${x0 + w - 8} ${top - 34} L ${x0 + w} ${top} L ${x0} ${top} Z`} fill="#6E5440" />
              <rect x={x0} y={top} width={w} height={FLOOR_Y - top - 8} fill="#4E3A2C" />
              <rect x={x0} y={top} width={w} height={6} fill="#7E624B" />
              <rect x={x0 + 10} y={top + 18} width={w - 20} height={56} rx={3} fill="#5A4433" />
              <rect x={x0 + w / 2 - 14} y={top + 42} width={28} height={6} rx={3} fill="#B8A07A" />
              <rect x={x0 + 10} y={top + 88} width={w - 20} height={FLOOR_Y - top - 110} rx={3} fill="#5A4433" />
              <rect x={x0 + w / 2 - 14} y={top + 120} width={28} height={6} rx={3} fill="#B8A07A" />
              <rect x={x0 + 6} y={FLOOR_Y - 10} width={10} height={10} fill="#3A2B20" />
              <rect x={x0 + w - 16} y={FLOOR_Y - 10} width={10} height={10} fill="#3A2B20" />
              {/* a glass of water */}
              <g transform={`translate(${x0 + 28} ${top - 14})`}>
                <path d="M -9 0 L -11 -34 L 11 -34 L 9 0 Z" fill="#A9C4D8" opacity={0.45} />
                <path d="M -9 0 L -10 -18 L 10 -18 L 9 0 Z" fill="#7FA2BE" opacity={0.5} />
                <path d="M 6 -30 L 5 -4" stroke="#FFFFFF" strokeWidth={2} opacity={0.5} />
              </g>
            </g>
          );
        })()}
        {/* digital alarm clock */}
        <g>
          <ellipse cx={C.cx} cy={C.cy} rx={120} ry={70} fill={`url(#${id}-led)`} />
          <path d={`M ${C.x - 20} ${C.y + C.h + 14} L ${C.x - 14} ${C.y - 12} Q ${C.x - 12} ${C.y - 18} ${C.x - 4} ${C.y - 18} L ${C.x + C.w + 4} ${C.y - 18} Q ${C.x + C.w + 12} ${C.y - 18} ${C.x + C.w + 14} ${C.y - 12} L ${C.x + C.w + 20} ${C.y + C.h + 14} Z`} fill="#24262B" />
          <path d={`M ${C.x - 14} ${C.y - 12} Q ${C.x - 12} ${C.y - 18} ${C.x - 4} ${C.y - 18} L ${C.x + C.w + 4} ${C.y - 18} Q ${C.x + C.w + 12} ${C.y - 18} ${C.x + C.w + 14} ${C.y - 12} Z`} fill="#3A3D44" />
          <rect x={C.x} y={C.y} width={C.w} height={C.h} rx={3} fill="#120C0C" />
          {/* digits */}
          {digits.split('').map((ch, i) => {
            const dw = 18;
            const dx = C.x + 8 + i * 22 + (i >= 2 ? 8 : 0);
            return <Digit key={i} ch={ch} x={dx} y={C.y + 6} w={dw} h={C.h - 12} on={ledOn} off={ledOff} />;
          })}
          <circle cx={C.x + C.w / 2 + 2} cy={C.y + 15} r={2.2} fill={colon ? ledOn : ledOff} />
          <circle cx={C.x + C.w / 2 + 1} cy={C.y + 26} r={2.2} fill={colon ? ledOn : ledOff} />
          <rect x={C.x + C.w - 12} y={C.y - 24} width={14} height={6} rx={2} fill="#4A4D54" />
          <rect x={C.x} y={C.y} width={C.w} height={C.h * 0.4} fill="#FFFFFF" opacity={0.05} />
        </g>
        {/* phone face-up */}
        <g transform={`translate(${ROOM.phone.x} ${ROOM.phone.y})`}>
          {phoneLit && <ellipse cx={0} cy={0} rx={110} ry={50} fill={`url(#${id}-phone)`} />}
          <path d="M -34 -6 L 30 -10 L 36 8 L -28 12 Z" fill="#15171B" />
          <path d="M -30 -5 L 27 -8.5 L 32 6.5 L -25 10 Z" fill={phoneLit ? '#DDEBFF' : '#262A31'} />
          {phoneLit && <path d="M -22 -1 L 18 -3.5 M -20 3 L 10 1" stroke="#5A7FB8" strokeWidth={2} />}
        </g>

        {/* the cast's bed + Latif go here */}
        {children}

        {/* CEILING FAN (in front of everything at the top) ------------------------- */}
        <g transform={`translate(${560} ${0})`}>
          <rect x={-5} y={0} width={10} height={250} fill="#3D454F" />
          <path d="M -26 250 Q -28 230 0 226 Q 28 230 26 250 Q 26 270 0 272 Q -26 270 -26 250 Z" fill="#5C6670" />
          <path d="M -26 250 Q -28 230 0 226 L 0 272 Q -26 270 -26 250 Z" fill="#000" opacity={0.18} />
          {[0, 1, 2].map((i) => {
            const a = fanA + (i * Math.PI * 2) / 3;
            const ex = Math.cos(a) * 300;
            const ey = Math.sin(a) * 34;
            const front = Math.sin(a) > 0;
            const w = 26 + 12 * Math.abs(Math.sin(a));
            return (
              <path key={i} d={`M ${f1(Math.cos(a) * 30)} ${f1(258 + Math.sin(a) * 4)} L ${f1(ex - Math.sin(a) * 4)} ${f1(258 + ey - w / 2)} Q ${f1(ex * 1.04)} ${f1(258 + ey)} ${f1(ex)} ${f1(258 + ey + w / 2)} Z`}
                fill={front ? '#56606B' : '#434B55'} opacity={fanOff ? 1 : 0.92} />
            );
          })}
          {!fanOff && <ellipse cx={0} cy={260} rx={300} ry={36} fill="#6A7682" opacity={0.12} />}
          <ellipse cx={0} cy={274} rx={14} ry={6} fill="#2E353D" />
        </g>

        {/* dim room vignette */}
        <rect x={0} y={0} width={W} height={H} fill={`url(#${id}-vig)`} />
      </svg>
    </AbsoluteFill>
  );
};
