import React from 'react';
import {HUNTER} from '../../../../components/characters/looks';
import {mix as mixHex} from '../../../../components/characters/parts/color';
import {capsule} from '../../../../components/signals/GloveHand';

/**
 * Shared drawing kit of the T-CLOCS close-ups (panel units: 818 × 700, origin top-left).
 * Line weights follow the edu4 control close-ups at the size they are shown here: contour 5, inner detail 3.
 * Light comes from the upper right (the garage door): one lit edge and one shadow edge on every raised part.
 */
export const INK = '#161516';
export const W = 5;
export const D = 3;
export const STEEL = '#B9BEC5';
export const STEEL_SH = '#7E848C';
export const STEEL_HI = '#E9ECEF';
export const RUBBER = '#1B1C1F';
export const RUBBER_HI = '#3A3D43';
export const BLACK = '#232528';
export const BLACK_HI = '#4A4E55';
export const CASE = '#2B2D32';
export const WALL = '#E6E0D4';
export const FLOOR = '#8C8A86';
export const FLOOR_SH = '#6F6D69';
export type XY = readonly [number, number];
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const pol = (c: XY, r: number, deg: number): [number, number] => [c[0] + r * Math.cos((deg * Math.PI) / 180), c[1] + r * Math.sin((deg * Math.PI) / 180)];
export const pt = (p: XY) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
/** ring sector between radii r0 < r1 from angle a0 to a1 (deg, clockwise on screen) */
export const sector = (c: XY, r0: number, r1: number, a0: number, a1: number) => {
  const big = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return `M ${pt(pol(c, r1, a0))} A ${r1} ${r1} 0 ${big} 1 ${pt(pol(c, r1, a1))} L ${pt(pol(c, r0, a1))} A ${r0} ${r0} 0 ${big} 0 ${pt(pol(c, r0, a0))} Z`;
};
export const arc = (c: XY, r: number, a0: number, a1: number) => `M ${pt(pol(c, r, a0))} A ${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${pt(pol(c, r, a1))}`;
export {capsule};

/** Newbie's gloves and sleeve, the same tones as the lever close-ups of Ep04 */
const L = HUNTER;
export const GLOVE = mixHex(L.gloves.base, '#3A3C41', 0.14);
export const GLOVE_HI = mixHex(GLOVE, '#FFFFFF', 0.22);
export const GLOVE_SH = mixHex(GLOVE, '#000000', 0.38);
export const ARMOUR = mixHex(L.gloves.knuckle, '#FFFFFF', 0.1);
export const ARMOUR_HI = mixHex(ARMOUR, '#FFFFFF', 0.4);
export const SEAM = mixHex(GLOVE, '#FFFFFF', 0.34);
export const SLEEVE = L.jacket.base;
export const SLEEVE_HI = mixHex(SLEEVE, '#FFFFFF', 0.22);
export const PIPING = L.jacket.panel;
export const BOOT = mixHex(L.boots.base, '#3A3C41', 0.16);
export const BOOT_HI = mixHex(BOOT, '#FFFFFF', 0.3);
export const BOOT_SH = mixHex(BOOT, '#000000', 0.42);
export const JEANS = mixHex(L.pants, '#4A4C52', 0.18);

/** forearm in the jacket sleeve from the wrist `a` away to `b` (usually off the panel), with the grey piping */
export const Sleeve: React.FC<{a: XY; b: XY; wa?: number; wb?: number}> = ({a, b, wa = 96, wb = 128}) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={capsule([a[0], a[1]], [b[0], b[1]], wa, wb)} fill={SLEEVE} stroke={INK} strokeWidth={W} />
      <path d={`M ${a[0] + nx * wa * 0.3} ${a[1] + ny * wa * 0.3} L ${b[0] + nx * wb * 0.3} ${b[1] + ny * wb * 0.3}`} stroke={PIPING} strokeWidth={5} opacity={0.85} />
      <path d={`M ${a[0] - nx * wa * 0.36} ${a[1] - ny * wa * 0.36} L ${b[0] - nx * wb * 0.36} ${b[1] - ny * wb * 0.36}`} stroke={SLEEVE_HI} strokeWidth={4} opacity={0.6} />
    </g>
  );
};

/**
 * A gloved hand pointing with its index finger. Local units: the fingertip is at 0,0 and the finger points along −y;
 * the wrist is at about (24, 300). `curl` 0..1 bends the finger a little (pushing).
 */
export const PointHand: React.FC<{curl?: number}> = ({curl = 0}) => {
  const tipY = 6 * curl;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* cuff and wrist */}
      <path d="M -40 268 L 92 268 C 100 292 104 318 104 342 L -52 342 C -52 318 -48 292 -40 268 Z" fill={GLOVE} stroke={INK} strokeWidth={W} />
      <path d="M -47 304 L 101 304 L 102 322 L -50 322 Z" fill={GLOVE_SH} stroke={INK} strokeWidth={D} />
      <rect x={18} y={300} width={30} height={24} rx={4} fill={STEEL} stroke={INK} strokeWidth={D} /><path d="M 23 306 H 43" stroke="#FFFFFF" strokeWidth={3} />
      {/* back of the hand */}
      <path d="M -40 150 C -44 130 -30 118 -10 118 L 74 122 C 92 124 100 138 98 158 C 96 200 94 240 90 268 C 88 280 78 286 66 286 L -14 286 C -28 286 -38 280 -40 266 C -44 228 -42 190 -40 150 Z" fill={GLOVE} stroke={INK} strokeWidth={W} />
      <path d="M 70 150 C 84 154 92 152 97 158 C 95 200 93 240 90 268 C 88 280 78 286 66 286 L 30 286 C 58 268 68 220 70 150 Z" fill={GLOVE_SH} opacity={0.7} />
      <path d="M -24 214 C 0 206 44 206 70 214 L 68 240 C 44 232 2 232 -22 242 Z" fill={mixHex(GLOVE, '#000000', 0.2)} stroke={INK} strokeWidth={2.4} />
      <path d="M -34 160 C -36 200 -36 236 -32 266" stroke={GLOVE_HI} strokeWidth={5} fill="none" opacity={0.8} />
      {/* three curled fingers: knuckles on top, the folded tips below them */}
      {[[36, 124], [62, 130], [84, 142]].map(([x, y], i) => (
        <g key={i}>
          <path d={capsule([x, y + 34], [x, y], 30 - i * 2, 28 - i * 2)} fill={GLOVE} stroke={INK} strokeWidth={W} />
          <path d={`M ${x - 8} ${y + 30} L ${x - 8} ${y + 2}`} stroke={GLOVE_HI} strokeWidth={4} opacity={0.7} />
        </g>
      ))}
      {/* knuckle shell */}
      <path d="M -36 164 C -38 140 -26 132 -10 134 C -2 124 18 124 26 134 C 34 126 52 128 58 138 C 66 132 82 136 86 148 C 96 154 96 168 92 178 C 60 166 0 162 -36 164 Z" fill={ARMOUR} stroke={INK} strokeWidth={D + 0.6} />
      <path d="M -28 146 C -22 138 -12 138 -6 142 M 8 136 C 14 130 22 132 26 138 M 40 138 C 46 134 54 136 58 142 M 68 144 C 74 142 82 146 84 152" stroke={ARMOUR_HI} strokeWidth={3} fill="none" />
      {/* index finger, two joints, pad at the tip */}
      <g transform={`rotate(${(-7 * curl).toFixed(2)} -8 130)`}>
        <path d={capsule([-8, 136], [-6, 66], 40, 36)} fill={GLOVE} stroke={INK} strokeWidth={W} />
        <path d={capsule([-6, 70], [0, 18 + tipY], 36, 30)} fill={GLOVE} stroke={INK} strokeWidth={W} />
        <path d="M -6 122 L -5 74" stroke={GLOVE} strokeWidth={30} />
        <path d="M -20 124 L -16 26" stroke={GLOVE_HI} strokeWidth={5} opacity={0.8} />
        <path d="M 9 124 L 11 30" stroke={GLOVE_SH} strokeWidth={6} opacity={0.6} />
        <rect x={-16} y={84} width={20} height={32} rx={6} fill={ARMOUR} stroke={INK} strokeWidth={2.4} />
        <path d={`M -12 ${68} Q -4 ${62} 6 ${68}`} stroke={INK} strokeWidth={2.6} fill="none" opacity={0.7} />
        <path d={`M -10 ${22 + tipY} Q 0 ${14 + tipY} 10 ${22 + tipY}`} stroke={SEAM} strokeWidth={2.6} fill="none" opacity={0.8} />
      </g>
      {/* thumb folded across the fist */}
      <path d={capsule([-30, 236], [14, 186], 40, 32)} fill={GLOVE} stroke={INK} strokeWidth={W} />
      <path d="M -34 224 L 4 182" stroke={GLOVE_HI} strokeWidth={4} opacity={0.7} />
    </g>
  );
};

/** a four-point glint that grows and fades over about 9 frames from `at` */
export const Glint: React.FC<{f: number; at: number; x: number; y: number; r?: number; color?: string}> = ({f, at, x, y, r = 26, color = '#FFFFFF'}) => {
  const t = (f - at) / 10;
  if (t <= 0 || t >= 1) return null;
  const s = Math.sin(Math.PI * t) * r;
  return <path d={`M ${x} ${y - s} Q ${x} ${y} ${x + s} ${y} Q ${x} ${y} ${x} ${y + s} Q ${x} ${y} ${x - s} ${y} Q ${x} ${y} ${x} ${y - s} Z`} fill={color} opacity={0.95} />;
};

/** hex bolt head seen square-on */
export const Bolt: React.FC<{x: number; y: number; r?: number; fill?: string}> = ({x, y, r = 14, fill = STEEL}) => (
  <g>
    <path d={`M ${Array.from({length: 6}, (_, i) => pt(pol([x, y], r, i * 60 + 30))).join(' L ')} Z`} fill={fill} stroke={INK} strokeWidth={D} strokeLinejoin="round" />
    <circle cx={x} cy={y} r={r * 0.42} fill="none" stroke={STEEL_SH} strokeWidth={2.4} /><path d={arc([x, y], r * 0.7, 200, 290)} stroke="#FFFFFF" strokeWidth={2.6} fill="none" strokeLinecap="round" />
  </g>
);

/** the garage behind a close-up: the wall, and from `floorY` down the concrete with a soft contact shadow */
export const Backdrop: React.FC<{floorY?: number; shadow?: readonly [number, number, number]}> = ({floorY, shadow}) => (
  <g>
    <rect x={0} y={0} width={818} height={700} fill={WALL} />
    <rect x={0} y={0} width={818} height={700} fill="url(#gc-wallshade)" />
    <defs><linearGradient id="gc-wallshade" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF6E0" stopOpacity={0.5} /><stop offset="1" stopColor="#B9AF9C" stopOpacity={0.45} /></linearGradient></defs>
    {floorY !== undefined ? (
      <g>
        <rect x={0} y={floorY - 26} width={818} height={26} fill="#A69D8C" />
        <rect x={0} y={floorY} width={818} height={700 - floorY} fill={FLOOR} /><rect x={0} y={floorY} width={818} height={6} fill={FLOOR_SH} />
        {shadow ? <ellipse cx={shadow[0]} cy={floorY + 10} rx={shadow[1]} ry={shadow[2]} fill="#000000" opacity={0.3} /> : null}
      </g>
    ) : null}
  </g>
);
