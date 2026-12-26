import React from 'react';
import {FONTS} from '../../brand/tokens';

/**
 * Indian highway guide sign (green, white border + legend, bilingual), roadside on two
 * galvanised posts. Units are CM: post feet at (0,0), board 360 × 210 cm, bottom edge 250 cm
 * up. Scale it to the scene (e.g. HighwaySide far shoulder ≈ 1.35 px/cm). No logos.
 */
export type SignRow = {place: string; km: number; arrow?: 'up' | 'left' | 'right'};

export const EXPRESSWAY_SIGN = {width: 360, height: 210, bottom: 250, top: 460} as const;

const Arrow: React.FC<{dir: 'up' | 'left' | 'right'; x: number; y: number; s: number; color: string}> = ({dir, x, y, s, color}) => {
  const rot = dir === 'up' ? 0 : dir === 'left' ? -90 : 90;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M 0 -12 L 10 0 L 3.5 0 L 3.5 12 L -3.5 12 L -3.5 0 L -10 0 Z" fill={color} />
    </g>
  );
};

export const ExpresswaySign: React.FC<{
  title?: string;
  /** optional native-script line above the title (Bengali) */
  subtitle?: string;
  rows?: SignRow[];
  /** draw the posts (default true) */
  posts?: boolean;
  /** contact-shadow colour under the posts */
  shadow?: string;
}> = ({title = 'KALYANI EXPRESSWAY', subtitle = 'কল্যাণী এক্সপ্রেসওয়ে', rows = [{place: 'KALYANI', km: 28}, {place: 'BARRACKPORE', km: 9}], posts = true, shadow = 'rgba(18,28,40,0.22)'}) => {
  const {width: bw, height: bh, bottom, top} = EXPRESSWAY_SIGN;
  const x0 = -bw / 2;
  const y0 = -top;
  const green = '#0B6B3A';
  const greenDark = '#075530';
  const white = '#F7F9F6';
  return (
    <g>
      {posts && (
        <g>
          <ellipse cx={-30} cy={2} rx={210} ry={10} fill={shadow} />
          {[-120, 120].map((x) => (
            <g key={x}>
              <rect x={x - 6} y={-bottom - 10} width={12} height={bottom + 10} fill="#C3CAD0" />
              <rect x={x - 6} y={-bottom - 10} width={4} height={bottom + 10} fill="#8A939B" />
              <rect x={x - 12} y={-8} width={24} height={8} fill="#B9BEC2" />
            </g>
          ))}
        </g>
      )}
      {/* board */}
      <rect x={x0 + 4} y={y0 + 6} width={bw} height={bh} rx={10} fill="#000" opacity={0.15} />
      <rect x={x0} y={y0} width={bw} height={bh} rx={10} fill={green} />
      <rect x={x0} y={y0 + bh * 0.55} width={bw} height={bh * 0.45} rx={10} fill={greenDark} opacity={0.35} />
      <rect x={x0 + 5} y={y0 + 5} width={bw - 10} height={bh - 10} rx={7} fill="none" stroke={white} strokeWidth={3.5} />
      {/* legend */}
      {subtitle && (
        <text x={0} y={y0 + 36} textAnchor="middle" fontFamily="FreeSans, Inter, sans-serif" fontWeight={700} fontSize={24} fill={white}>{subtitle}</text>
      )}
      <text x={0} y={y0 + (subtitle ? 74 : 56)} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={30} textLength={bw - 44} lengthAdjust="spacingAndGlyphs" fill={white}>{title}</text>
      <rect x={x0 + 18} y={y0 + (subtitle ? 88 : 72)} width={bw - 36} height={2.5} fill={white} opacity={0.9} />
      {rows.map((r, i) => {
        const y = y0 + (subtitle ? 126 : 112) + i * 38;
        return (
          <g key={r.place}>
            <Arrow dir={r.arrow ?? 'up'} x={x0 + 36} y={y - 10} s={1.25} color={white} />
            <text x={x0 + 62} y={y} fontFamily={FONTS.body} fontWeight={800} fontSize={26} fill={white}>{r.place}</text>
            <text x={-x0 - 22} y={y} textAnchor="end" fontFamily={FONTS.body} fontWeight={800} fontSize={26} fill={white}>{r.km}</text>
          </g>
        );
      })}
      {/* sheeting sheen */}
      <path d={`M ${x0 + 20} ${y0 + 8} L ${x0 + 120} ${y0 + 8} L ${x0 + 60} ${y0 + bh - 8} L ${x0 + 8} ${y0 + bh - 8} Z`} fill="#FFFFFF" opacity={0.05} />
    </g>
  );
};
