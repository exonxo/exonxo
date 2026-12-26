import React from 'react';
import {C4} from '../../../../components/edu4/kit';
import {HelmetSideV3} from '../../../../components/characters/v3ride/HelmetSideV3';
import {IntercomUnit} from '../Intercom';
import {CAP} from '../looks';

/** Ep12, small plain things for the law cards. No brand, no lettering on any of them. */
const INK = C4.ink;
const S = {stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/** An open carton with an intercom unit in it. Origin = middle of its floor, about 460 wide and 330 high; `lift` 0..1 raises the unit. */
export const OpenBox: React.FC<{x: number; y: number; s?: number; lift: number}> = ({x, y, s = 1, lift}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...S} strokeWidth={6}>
    <ellipse cx={14} cy={38} rx={260} ry={30} fill="rgba(22,21,22,0.2)" stroke="none" />
    <path d="M -64 -236 L 206 -212 L 238 -286 L -44 -314 Z" fill="#A87A48" />
    <path d="M -190 -200 L -64 -236 L -132 -296 L -262 -252 Z" fill="#C79A64" />
    <path d="M -190 -200 L 92 -170 L 206 -212 L -64 -236 Z" fill="#4E3820" />
    <g stroke="none"><IntercomUnit variant={1} x={8} y={-206 - 96 * lift} s={0.94} rot={-8} on={lift} /></g>
    <path d="M -190 -200 L 92 -170 L 92 58 L -190 20 Z" fill="#C2935C" />
    <path d="M 92 -170 L 206 -212 L 206 2 L 92 58 Z" fill="#9C7040" />
    <path d="M -74 -188 L -24 -183 L -24 42 L -74 35 Z" fill="#D9B788" strokeWidth={3} />
    <path d="M -190 -200 L 92 -170 L 78 -104 L -214 -138 Z" fill="#D3A670" />
    <path d="M 92 -170 L 206 -212 L 256 -164 L 134 -114 Z" fill="#B4854E" />
    <path d="M -180 -190 L 86 -161" stroke="#EBCB9C" strokeWidth={4} fill="none" />
  </g>
);

/** A gloved hand holding a phone, the screen towards us. Box about ±100. */
export const PhoneInHand: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const g = '#2E3136', hi = '#565B64';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} {...S} strokeWidth={4}>
      {/* forearm and palm, behind the phone */}
      <path d="M -34 104 L -40 58 C -58 40 -62 8 -52 -16 L 46 -16 C 60 10 58 44 40 62 L 38 104 Z" fill={g} />
      <path d="M -40 74 L 40 74 M -38 88 L 39 88" stroke={hi} strokeWidth={3} fill="none" />
      <g transform="rotate(-7)">
        <rect x={-42} y={-96} width={84} height={150} rx={13} fill="#17181B" />
        <rect x={-35} y={-87} width={70} height={132} rx={7} fill="#DCEBFA" strokeWidth={2.5} />
        <circle cx={0} cy={-48} r={17} fill="#8FA3B8" strokeWidth={2.5} />
        <path d="M -24 -18 H 24 M -16 -6 H 16" stroke="#8FA3B8" strokeWidth={6} />
        <circle cx={-15} cy={24} r={9} fill={C4.red} strokeWidth={2.5} />
        <circle cx={15} cy={24} r={9} fill={C4.good} strokeWidth={2.5} />
      </g>
      {/* fingers round the far edge, thumb along the near one */}
      {[-22, 0, 22, 43].map((yy, i) => (
        <g key={yy}>
          <path d={`M ${-58 + i} ${yy - 2} H ${-30 + i * 2}`} stroke={INK} strokeWidth={24} />
          <path d={`M ${-58 + i} ${yy - 2} H ${-30 + i * 2}`} stroke={g} strokeWidth={16.5} />
          <path d={`M ${-56 + i} ${yy - 7} H ${-38 + i * 2}`} stroke={hi} strokeWidth={3} />
        </g>
      ))}
      <path d="M 50 58 C 60 34 58 10 38 -8" fill="none" stroke={INK} strokeWidth={29} />
      <path d="M 50 58 C 60 34 58 10 38 -8" fill="none" stroke={g} strokeWidth={21} />
      <path d="M 57 34 C 58 18 53 6 42 -5" fill="none" stroke={hi} strokeWidth={3} />
    </g>
  );
};

/** A helmet from the side, with an intercom on its shell. Box about ±100. */
export const HelmetUnit: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s * 5.6})`}><HelmetSideV3 look={CAP} frame={0} /></g>
);

/** One in-ear earphone, no cable. Box about ±100. */
export const Earbud: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(14)`} {...S} strokeWidth={4.5}>
    <path d="M -4 -14 H 28 C 34 24 32 58 28 88 C 26 98 4 98 1 88 C -4 58 -6 24 -4 -14 Z" fill="#E9EBEE" />
    <path d="M 24 0 C 27 30 26 58 23 84" fill="none" stroke="#B7BCC4" strokeWidth={5} />
    <path d="M 2 84 H 28" stroke="#8E949D" strokeWidth={5} />
    {/* the soft tip that goes into the ear, then the body */}
    <path d="M -34 -66 C -58 -74 -84 -62 -88 -40 C -90 -20 -70 -8 -48 -12 Z" fill="#8E949D" />
    <ellipse cx={-77} cy={-38} rx={9} ry={17} fill="#4B5058" strokeWidth={3} transform="rotate(14 -77 -38)" />
    <path d="M 8 -88 C 38 -88 56 -66 54 -40 C 52 -10 30 8 4 6 C -26 4 -48 -12 -48 -40 C -48 -66 -24 -88 8 -88 Z" fill="#F7F8F9" />
    <ellipse cx={20} cy={-46} rx={13} ry={20} fill="#3A3E45" strokeWidth={3} transform="rotate(-16 20 -46)" />
    <path d="M -30 -58 C -22 -72 -8 -78 8 -78" fill="none" stroke="#FFFFFF" strokeWidth={6} />
  </g>
);

/** Magnifier sign for the search rows. */
export const SearchIcon: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = INK}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={color} strokeWidth={8} strokeLinecap="round"><circle cx={-5} cy={-5} r={18} /><path d="M 9 9 L 24 24" /></g>
);
/** A loudspeaker with sound coming out of it. Box about ±60. */
export const LoudIcon: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...S} strokeWidth={5}>
    <path d="M -58 -20 H -32 L 2 -50 V 50 L -32 20 H -58 Z" fill={INK} />
    {[[18, 20], [34, 36], [50, 52]].map(([a, r], i) => <path key={a} d={`M ${a} ${-r * 0.72} C ${a + r * 0.42} ${-r * 0.3} ${a + r * 0.42} ${r * 0.3} ${a} ${r * 0.72}`} fill="none" stroke={C4.red} strokeWidth={9} opacity={Math.max(0, Math.min(1, k * 3 - i))} />)}
  </g>
);
/** A message bell: something that wants your attention. Box about ±60. */
export const BellIcon: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} {...S} strokeWidth={5}>
    <path d="M -38 28 C -26 16 -28 -2 -26 -16 C -24 -38 -12 -48 0 -48 C 12 -48 24 -38 26 -16 C 28 -2 26 16 38 28 Z" fill={INK} />
    <path d="M -12 38 A 12 12 0 0 0 12 38 Z" fill={INK} />
    <g opacity={Math.max(0, Math.min(1, k))}><circle cx={28} cy={-34} r={19} fill={C4.red} /><path d="M -50 -34 C -58 -20 -58 -6 -52 6 M 58 0 C 60 8 58 16 54 22" fill="none" stroke={C4.red} strokeWidth={8} /></g>
  </g>
);
