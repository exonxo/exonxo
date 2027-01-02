import React, {useId} from 'react';
import {FONTS} from '../../../brand/tokens';
import {BIKE, BikeVariant} from '../../moto/geometry';
import {svgId} from '../metrics';
import {E, drawOn} from './common';

/**
 * Close-up parts for the "know your motorcycle" beat. All return SVG <g> (compose them in any SVG).
 * Qualitative only: no numbers anywhere. Words are SVG <text> with data-rc.
 */

export type TreadPattern = 'road' | 'dualPurpose' | 'knobby';
export const TREAD_WORD: Record<TreadPattern, string> = {road: 'ROAD', dualPurpose: 'DUAL-PURPOSE', knobby: 'KNOBBY'};

/**
 * Tyre tread close-up: the tread face of a tyre seen head-on, drawn as a drum (rows compress toward
 * the top/bottom edges), rolling slowly with `frame` (`roll` px/frame, 0 = still).
 *   road         near-slick rubber, a centre groove + fine shallow sipes (little void)
 *   dualPurpose  staggered medium blocks, moderate voids
 *   knobby       tall square knobs with big voids, reaching the shoulders
 * (x, y) = top-left, w × h px.
 */
export const TyreTread: React.FC<{pattern: TreadPattern; x?: number; y?: number; w?: number; h?: number; frame?: number; roll?: number}> = ({pattern, x = 0, y = 0, w = 300, h = 170, frame = 0, roll = 0.012}) => {
  const id = svgId(useId(), 'tt');
  // row pitch at the drum's centre line (px) and column pitch: blocks keep their size on any swatch
  const pitchY = pattern === 'road' ? 24 : pattern === 'dualPurpose' ? 40 : 58;
  const rows = Math.max(3, Math.round((Math.PI * h) / 2 / pitchY));
  const phase = (frame * roll) % 1;
  const els: React.ReactNode[] = [];
  // map a row coordinate u (0..1 around the visible half drum) to y
  const Y = (u: number) => h / 2 - (h / 2) * Math.cos(Math.PI * u);
  const colsAt = (pitch: number, off: number) => {
    const n = Math.floor(w / pitch) + 2;
    const x0 = (w - (n - 1) * pitch) / 2 + off * pitch;
    return Array.from({length: n}, (_, i) => x0 + i * pitch).filter((c) => c > -pitch * 0.3 && c < w + pitch * 0.3);
  };
  for (let r = -1; r <= rows; r++) {
    const u0 = (r + phase) / rows;
    const u1 = (r + 1 + phase) / rows;
    if (u1 <= 0 || u0 >= 1) continue;
    const y0 = Y(Math.max(0, u0));
    const y1 = Y(Math.min(1, u1));
    const rh = y1 - y0;
    if (rh < 1) continue;
    const odd = ((r % 2) + 2) % 2 === 1;
    if (pattern === 'road') {
      const yc = (y0 + y1) / 2;
      const sx = odd ? 1 : -1;
      els.push(<path key={`a${r}`} d={`M${w / 2 + sx * 18} ${yc - rh * 0.3} L${w / 2 + sx * Math.min(w * 0.34, 90)} ${yc + rh * 0.3}`} stroke="#0A0A0B" strokeWidth={Math.max(1.5, rh * 0.16)} strokeLinecap="round" />);
    } else {
      const knob = pattern === 'knobby';
      const pitchX = knob ? 84 : 60;
      const bw = knob ? 52 : 40;
      const fillH = knob ? 0.62 : 0.56;
      colsAt(pitchX, odd ? 0.5 : 0).forEach((c, i) => {
        const by = y0 + rh * (1 - fillH) * 0.5;
        const bh = rh * fillH;
        const rr = Math.min(knob ? 7 : 5, bh * 0.2);
        els.push(
          <g key={`b${r}-${i}`}>
            {/* side wall of the block (depth), then the worn top face with a lit leading edge */}
            <rect x={c - bw / 2} y={by + Math.min(knob ? 7 : 4, bh * 0.2)} width={bw} height={bh} rx={rr} fill="#1E1F23" />
            <rect x={c - bw / 2} y={by} width={bw} height={bh} rx={rr} fill={knob ? '#4A4C54' : '#40424A'} />
            <rect x={c - bw / 2} y={by} width={bw} height={Math.max(1.5, bh * 0.2)} rx={rr} fill={knob ? '#6A6C76' : '#5C5E68'} />
          </g>,
        );
      });
    }
  }
  const base = pattern === 'road' ? '#3A3B41' : '#0B0B0D';
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <clipPath id={id + 'c'}>
          <rect width={w} height={h} rx={h * 0.16} />
        </clipPath>
        <linearGradient id={id + 's'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity={0.7} />
          <stop offset="0.28" stopColor="#000" stopOpacity={0} />
          <stop offset="0.62" stopColor="#FFF" stopOpacity={0.06} />
          <stop offset="1" stopColor="#000" stopOpacity={0.75} />
        </linearGradient>
        <linearGradient id={id + 'x'} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity={0.55} />
          <stop offset="0.16" stopColor="#000" stopOpacity={0} />
          <stop offset="0.84" stopColor="#000" stopOpacity={0} />
          <stop offset="1" stopColor="#000" stopOpacity={0.55} />
        </linearGradient>
      </defs>
      <rect x={4} y={8} width={w} height={h} rx={h * 0.16} fill="rgba(0,0,0,0.25)" />
      <g clipPath={`url(#${id}c)`}>
        <rect width={w} height={h} fill={base} />
        {pattern === 'road' ? <rect x={w * 0.5 - 4} y={0} width={8} height={h} fill="#0B0B0C" /> : null}
        {els}
        <rect width={w} height={h} fill={`url(#${id}s)`} />
        <rect width={w} height={h} fill={`url(#${id}x)`} />
        {/* key-light sheen */}
        <rect x={0} y={h * 0.36} width={w} height={h * 0.08} fill="#FFFFFF" opacity={0.05} />
      </g>
      <rect width={w} height={h} rx={h * 0.16} fill="none" stroke={E.ink} strokeWidth={3} />
    </g>
  );
};

export type ClearanceLevel = 'low' | 'medium' | 'high';
export const CLEARANCE_WORD: Record<ClearanceLevel, string> = {low: 'LOW', medium: 'MEDIUM', high: 'HIGH'};

/**
 * Ground-clearance gap marker under a bike (px space): a double-headed bracket from the ground
 * (x, groundY) up to the belly (x, bellyY), with the gap washed in.
 */
export const ClearanceBracket: React.FC<{x: number; groundY: number; bellyY: number; k?: number; color?: string; halfW?: number}> = ({x, groundY, bellyY, k = 1, color = E.ink, halfW = 46}) => {
  if (k <= 0.001) return null;
  const top = groundY - (groundY - bellyY) * k;
  return (
    <g>
      <rect x={x - halfW} y={top} width={halfW * 2} height={groundY - top} fill={color} opacity={0.12} />
      <path d={`M${x - halfW} ${bellyY} L${x + halfW} ${bellyY}`} stroke={color} strokeWidth={2.5} strokeDasharray="6 5" opacity={k} />
      <path d={`M${x} ${groundY - 3} L${x} ${top + 3}`} stroke={color} strokeWidth={4} strokeLinecap="round" />
      <path d={`M${x - 8} ${top + 11} L${x} ${top + 2} L${x + 8} ${top + 11}`} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${x - 8} ${groundY - 11} L${x} ${groundY - 2} L${x + 8} ${groundY - 11}`} fill="none" stroke={color} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/**
 * Qualitative 3-step clearance gauge (px): three rising bars that fill up to `level`, with the word
 * (LOW / MEDIUM / HIGH) after them. (x, y) = left end of the baseline. k = fill progress 0..1.
 */
export const ClearanceGauge: React.FC<{x: number; y: number; level: ClearanceLevel; k?: number; size?: number; rc?: string; dark?: boolean; word?: boolean}> = ({x, y, level, k = 1, size = 1, rc = 'clearance', dark = false, word = true}) => {
  const n = level === 'low' ? 1 : level === 'medium' ? 2 : 3;
  const ink = dark ? E.paper : E.ink;
  const track = dark ? 'rgba(255,255,255,0.16)' : 'rgba(22,21,22,0.13)';
  const fill = dark ? E.paper : E.ink;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {[0, 1, 2].map((i) => {
        const bh = 22 + i * 20;
        const on = Math.max(0, Math.min(1, k * 3 - i)) * (i < n ? 1 : 0);
        return (
          <g key={i}>
            <rect x={i * 34} y={-bh} width={26} height={bh} rx={5} fill={track} />
            <rect x={i * 34} y={-bh * on} width={26} height={bh * on} rx={5} fill={fill} />
          </g>
        );
      })}
      {word ? (
      <text data-rc={rc} x={3 * 34 + 14} y={-4} fontFamily={FONTS.body} fontWeight={900} fontSize={34} letterSpacing="0.04em" fill={ink} opacity={Math.min(1, k * 2)}>
        {CLEARANCE_WORD[level]}
      </text>
      ) : null}
    </g>
  );
};

export type ErgoKind = 'sit' | 'stand';
export const ERGO_WORD: Record<ErgoKind, string> = {sit: 'SIT-FRIENDLY', stand: 'STAND-FRIENDLY'};

/**
 * Seat–peg–bar triangle over a SIDE-VIEW bike, in the bike's cm space (rear-axle origin, ground y 0):
 * put it in the same transform as the Motorcycle / MotoRider. Vertices come from BIKE[variant].pose
 * (hip = seat, foot = peg, hand = bar). 'stand' adds a dashed rise from the peg up to bar height
 * (room to stand up over the pegs); 'sit' fills the seat corner. k = draw-on 0..1.
 * Optional label (SVG text) above the bars; `pxPerCm` keeps the label at `textPx` on screen.
 */
export const ErgoTriangle: React.FC<{variant: BikeVariant; kind: ErgoKind; k?: number; color?: string; label?: boolean; pxPerCm?: number; textPx?: number; rc?: string}> = ({
  variant,
  kind,
  k = 1,
  color = E.paper,
  label = false,
  pxPerCm = 3,
  textPx = 30,
  rc = 'ergo',
}) => {
  if (k <= 0.001) return null;
  const p = BIKE[variant].pose;
  const seat = p.hip;
  const peg = p.foot;
  const bar = p.hand;
  const u = 1 / pxPerCm; // 1 screen px in cm
  const d = `M${seat[0]} ${seat[1]} L${bar[0]} ${bar[1]} L${peg[0]} ${peg[1]} Z`;
  const v = (q: [number, number], i: number) => {
    const kk = Math.max(0, Math.min(1, k * 3 - i * 0.6));
    return (
      <g key={i} transform={`translate(${q[0]} ${q[1]}) scale(${kk})`}>
        <circle r={11 * u} fill={E.ink} />
        <circle r={7 * u} fill={color} />
      </g>
    );
  };
  const rise = Math.max(0, Math.min(1, k * 1.6 - 0.6));
  return (
    <g>
      {kind === 'sit' ? <path d={d} fill={color} opacity={0.18 * k} /> : <path d={d} fill={color} opacity={0.1 * k} />}
      <path d={d} fill="none" stroke={E.ink} strokeWidth={9 * u} strokeLinejoin="round" strokeLinecap="round" opacity={0.6} {...drawOn(k)} />
      <path d={d} fill="none" stroke={color} strokeWidth={5 * u} strokeLinejoin="round" strokeLinecap="round" {...drawOn(k)} />
      {kind === 'stand' && rise > 0 ? (
        <g opacity={rise}>
          <path d={`M${peg[0]} ${peg[1]} L${peg[0]} ${peg[1] - (peg[1] - bar[1] + 6) * rise}`} stroke={color} strokeWidth={5 * u} strokeDasharray={`${10 * u} ${8 * u}`} strokeLinecap="round" />
          <path d={`M${peg[0] - 9 * u} ${bar[1] + 6} l${9 * u} ${-11 * u} l${9 * u} ${11 * u}`} transform={`translate(0 ${(1 - rise) * 20})`} fill="none" stroke={color} strokeWidth={5 * u} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
      {v(seat, 0)}
      {v(bar, 1)}
      {v(peg, 2)}
      {label ? (
        <text data-rc={rc} x={(seat[0] + bar[0]) / 2} y={Math.min(seat[1], bar[1]) - 26 * u} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={textPx * u} letterSpacing="0.04em" fill={color} opacity={Math.min(1, k * 1.5)} style={{paintOrder: 'stroke'}} stroke={E.ink} strokeWidth={6 * u} strokeLinejoin="round">
          {ERGO_WORD[kind]}
        </text>
      ) : null}
    </g>
  );
};
