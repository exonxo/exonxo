import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C4, T, faceWidth} from '../../../../components/edu4/kit';
import {drawOn, popK} from '../../../../components/hud/ep03/common';
import {Motorcycle} from '../../../../components/moto';
import {EASE, ramp} from '../../../../lib/anim';
import {GARAGE} from '../GarageSet';

/**
 * The T-CLOCS check board of Ep10 scene 2 (frame px). Layout, fixed for the whole check:
 *   header   y 262–372   the letter's word, and a small map of the bike with a ring on the part being checked
 *   column   x 72–172    the six letters: the current one red, finished ones green with a tick
 *   panel    PANEL       the close-up (drawn in panel units, origin at its top-left corner, clipped)
 *   list     y 1118–1280 the letter's three items; each box fills green when its check has been shown
 * Nothing sits between y 1300 and 1520: the spoken words are burned in there.
 */
export const PANEL = {x: 190, y: 392, w: 818, h: 700} as const;
export const LETTERS = ['T', 'C', 'L', 'O', 'C', 'S'] as const;
export const WORDS = ['TYRES', 'CONTROLS', 'LIGHTS', 'OIL', 'CHASSIS', 'STANDS'] as const;
export const INK = C4.ink;
export const GOOD = '#1FA35C'; // a deeper green than C4.good: white letters and ticks read on it
export const GOOD_HI = C4.good;
export const RED = C4.red;
const mixN = (a: number, b: number, k: number) => a + (b - a) * k;

/** the calm backdrop of the board: the garage's own wall and floor, out of focus (flat) */
export const Board: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: GARAGE.wall}}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="gb-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#CFC7B7" /><stop offset="0.2" stopColor="#DDD6C9" /><stop offset="0.85" stopColor="#D6CFC1" /><stop offset="1" stopColor="#C6BDAC" /></linearGradient>
        <linearGradient id="gb-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7C7A76" /><stop offset="0.12" stopColor={GARAGE.floor} /><stop offset="0.5" stopColor="#7A7874" /><stop offset="1" stopColor="#5F5D5A" /></linearGradient>
      </defs>
      <rect x={0} y={0} width={1080} height={GARAGE.wallY + 152} fill="url(#gb-wall)" />
      <rect x={0} y={GARAGE.wallY + 130} width={1080} height={22} fill="#A69D8C" />
      <rect x={0} y={GARAGE.wallY + 152} width={1080} height={1920} fill="url(#gb-floor)" />
      <rect x={0} y={GARAGE.wallY + 152} width={1080} height={5} fill="#5E5C59" />
    </svg>
    {children}
  </AbsoluteFill>
);

/** a tick that draws itself (k 0..1), centred on 0,0, about 2·s wide */
export const TickMark: React.FC<{k: number; s?: number; color?: string; w?: number}> = ({k, s = 20, color = '#FFFFFF', w = 7}) => (
  <path d={`M ${-s * 0.62} ${s * 0.04} L ${-s * 0.18} ${s * 0.5} L ${s * 0.68} ${-s * 0.48}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" {...drawOn(k)} />
);
export const CrossMark: React.FC<{k: number; s?: number; color?: string; w?: number}> = ({k, s = 20, color = '#FFFFFF', w = 7}) => (
  <g fill="none" stroke={color} strokeWidth={w} strokeLinecap="round">
    <path d={`M ${-s * 0.5} ${-s * 0.5} L ${s * 0.5} ${s * 0.5}`} {...drawOn(k * 2)} /><path d={`M ${s * 0.5} ${-s * 0.5} L ${-s * 0.5} ${s * 0.5}`} {...drawOn(k * 2 - 1)} />
  </g>
);
/** a round green tick or red cross badge that pops in at `at` */
export const Badge: React.FC<{f: number; at: number; x: number; y: number; kind: 'good' | 'bad'; r?: number; out?: number}> = ({f, at, x, y, kind, r = 30, out}) => {
  const k = popK(f, at, 8) * (out === undefined ? 1 : 1 - ramp(f, out, out + 6, EASE.in));
  if (k <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${k.toFixed(3)})`}>
      <circle r={r} fill={kind === 'good' ? GOOD : RED} stroke="#FFFFFF" strokeWidth={5} />
      {kind === 'good' ? <TickMark k={ramp(f, at + 3, at + 9)} s={r * 0.62} w={r * 0.24} /> : <CrossMark k={ramp(f, at + 3, at + 9)} s={r * 0.74} w={r * 0.24} />}
    </g>
  );
};
/** a ring drawn round something: green = good, red = defect. It draws on from `at` and stays. */
export const Ring: React.FC<{f: number; at: number; x: number; y: number; r: number; ry?: number; color: string; w?: number; out?: number; rot?: number}> = ({f, at, x, y, r, ry = r, color, w = 9, out, rot = 0}) => {
  const k = ramp(f, at, at + 9, EASE.out);
  const o = out === undefined ? 1 : 1 - ramp(f, out, out + 6, EASE.in);
  if (k <= 0.001 || o <= 0.01) return null;
  const d = `M ${-ry} 0 A ${ry} ${r} 0 1 1 ${ry} 0 A ${ry} ${r} 0 1 1 ${-ry} 0`; // drawn turned a quarter, so that it starts at the top
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot - 90})`} opacity={o} fill="none" strokeLinecap="round">
      <path d={d} stroke="#FFFFFF" strokeWidth={w + 6} {...drawOn(k)} /><path d={d} stroke={color} strokeWidth={w} {...drawOn(k)} />
    </g>
  );
};

export type TileState = 'slot' | 'idle' | 'now' | 'done' | 'bad';
/** where tile i sits: in the row over the bikes (0) or in the column at the left edge (1) */
const ROW = {x: 137, y: 292, s: 116, pitch: 138};
const COL = {x: 72, y: PANEL.y, s: 100, pitch: 120};
export const tileAt = (i: number, col: number) => ({x: mixN(ROW.x + i * ROW.pitch, COL.x, col), y: mixN(ROW.y, COL.y + i * COL.pitch, col), s: mixN(ROW.s, COL.s, col)});
/**
 * The six letters. `col` 0 = a row across the top, 1 = the column at the left edge (anything between is the move).
 * `state(i)` gives each tile's look; `tickAt[i]` is the frame at which its tick starts to draw (for 'done' tiles).
 */
export const Letters: React.FC<{f: number; col: number | ((i: number) => number); state: (i: number) => TileState; popAt?: (i: number) => number; letterAt?: (i: number) => number; tickAt?: (i: number) => number; nowAt?: (i: number) => number; k?: number}> = ({f, col, state, popAt, letterAt, tickAt, nowAt, k = 1}) => (
  <g opacity={k}>
    {LETTERS.map((ch, i) => {
      const c = typeof col === 'function' ? col(i) : col;
      const p = tileAt(i, c);
      const st = state(i);
      const pk = popAt ? popK(f, popAt(i), 8) : 1;
      if (pk <= 0.01) return null;
      const lk = letterAt ? popK(f, letterAt(i), 7) : 1;
      const nk = st === 'now' && nowAt ? ramp(f, nowAt(i), nowAt(i) + 6, EASE.out) : st === 'now' ? 1 : 0;
      const tk = st === 'done' ? (tickAt ? ramp(f, tickAt(i), tickAt(i) + 8) : 1) : 0;
      const fill = st === 'done' ? GOOD : st === 'bad' ? RED : st === 'now' ? RED : st === 'slot' ? '#C9C1B1' : INK;
      const sc = pk * (1 + 0.08 * nk + (st === 'done' && tickAt ? 0.1 * Math.sin(Math.PI * ramp(f, tickAt(i), tickAt(i) + 8)) : 0));
      const s = p.s;
      return (
        <g key={i} transform={`translate(${(p.x + s / 2).toFixed(1)} ${(p.y + s / 2).toFixed(1)}) scale(${sc.toFixed(3)})`}>
          <rect x={-s / 2 + 4} y={-s / 2 + 6} width={s} height={s} rx={s * 0.2} fill="rgba(0,0,0,0.2)" />
          <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.2} fill={fill} stroke={INK} strokeWidth={5} />
          {st !== 'slot' && lk > 0.01 ? (
            <g transform={`scale(${lk.toFixed(3)})`}>
              <T x={0} y={s * 0.255} t={ch} size={s * 0.7} face="head" fill="#FFFFFF" rc={`tile-${i}`} />
            </g>
          ) : null}
          {st === 'done' && tk > 0.01 ? (
            <g transform={`translate(${s * 0.36} ${s * 0.36})`}>
              <circle r={s * 0.2} fill="#FFFFFF" stroke={INK} strokeWidth={4} /><TickMark k={tk} s={s * 0.13} color={GOOD} w={s * 0.06} />
            </g>
          ) : null}
          {st === 'bad' ? (
            <g transform={`translate(${s * 0.36} ${s * 0.36})`}>
              <circle r={s * 0.2} fill="#FFFFFF" stroke={INK} strokeWidth={4} /><path d={`M 0 ${-s * 0.11} V ${s * 0.03}`} stroke={RED} strokeWidth={s * 0.07} strokeLinecap="round" /><circle cx={0} cy={s * 0.1} r={s * 0.04} fill={RED} />
            </g>
          ) : null}
        </g>
      );
    })}
  </g>
);

/** parts of the Hunter in its side view (cm from the rear axle's ground point), for the small map in the header */
export const SPOT = {
  frontWheel: [137, -18], grip: [91, -103], bar: [93, -103], lampFront: [124, -88], lampRear: [-17, -80], engine: [80, -32], brakeRes: [98, -104], under: [76, -12],
  chain: [28, -33], sprocket: [0, -31], shock: [10, -56], stand: [46, -14], pedal: [60, -30], rearWheel: [0, -31], all: [64, -60],
} as const;
export type SpotKey = keyof typeof SPOT;

/**
 * Header of a letter: its word (the letter itself in red) and the small map of the bike with a ring on the part in view.
 * `at` = frame the letter starts; `spots` = [frame, spot] list, the ring glides from one to the next.
 */
export const MAP = {x: 806, y: 372, s: 0.92};
export const Header: React.FC<{f: number; i: number; at: number; spots: readonly (readonly [number, SpotKey])[]; map?: boolean; out?: number}> = ({f, i, at, spots, map = true, out}) => {
  const word = WORDS[i];
  const k = ramp(f, at, at + 7, EASE.out) * (out === undefined ? 1 : 1 - ramp(f, out, out + 6, EASE.in));
  const size = Math.min(92, (92 * 520) / faceWidth(word, 'head', 92));
  const w1 = faceWidth(word[0], 'head', size);
  // the ring's position: glide between spots over 8 frames
  let p: readonly [number, number] = SPOT[spots[0][1]];
  for (let n = 1; n < spots.length; n++) {
    const u = ramp(f, spots[n][0], spots[n][0] + 8, EASE.inOut);
    const q = SPOT[spots[n][1]];
    p = [mixN(p[0], q[0], u), mixN(p[1], q[1], u)];
  }
  const ms = MAP.s, mx = MAP.x, my = MAP.y;
  const pulse = 1 + 0.08 * Math.sin(f / 4);
  return (
    <g>
      <g opacity={k} transform={`translate(${((1 - k) * -24).toFixed(1)} 0)`}>
        <T x={PANEL.x} y={352} t={word[0]} size={size} face="head" anchor="start" fill={RED} rc={`head-a-${i}`} />
        <T x={PANEL.x + w1 + size * 0.02} y={352} t={word.slice(1)} size={size} face="head" anchor="start" fill={INK} rc={`head-b-${i}`} />
        <rect x={PANEL.x} y={366} width={150 * k} height={9} fill={RED} />
      </g>
      {/* the map: the bike in quiet greys, the ring in red */}
      {map ? <g transform={`translate(${mx} ${my}) scale(${ms})`}>
        <g style={{filter: 'grayscale(1) contrast(0.8) brightness(1.15)'}}><Motorcycle variant="hunter350" frame={0} detail="low" shadow={false} headlight={false} /></g>
        <path d="M -44 0.5 H 172" stroke="#8E8674" strokeWidth={3} strokeLinecap="round" />
        <g transform={`translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) scale(${(k * pulse).toFixed(3)})`}>
          <circle r={19} fill="rgba(255,59,42,0.22)" stroke="#FFFFFF" strokeWidth={8} /><circle r={19} fill="none" stroke={RED} strokeWidth={5} />
        </g>
      </g> : null}
    </g>
  );
};

export type Item = {t: string; at: number};
/** The letter's three items under the panel: each box fills green and gets its tick at `at`. `from` = frame the list appears. */
export const TickList: React.FC<{f: number; id: string; from: number; items: readonly Item[]}> = ({f, id, from, items}) => (
  <g>
    {items.map((it, n) => {
      const y = 1158 + n * 58;
      const k = ramp(f, from + n * 2, from + n * 2 + 6, EASE.out);
      if (k <= 0.01) return null;
      const d = ramp(f, it.at, it.at + 6, EASE.out);
      const pop = 1 + 0.16 * Math.sin(Math.PI * ramp(f, it.at, it.at + 9));
      return (
        <g key={n} opacity={k} transform={`translate(${((1 - k) * -18).toFixed(1)} 0)`}>
          <g transform={`translate(94 ${y - 14}) scale(${pop.toFixed(3)})`}>
            <rect x={-22} y={-22} width={44} height={44} rx={10} fill={d > 0.01 ? GOOD : '#EFEADF'} stroke={INK} strokeWidth={5} />
            <TickMark k={ramp(f, it.at + 2, it.at + 9)} s={19} w={7} />
          </g>
          <T x={134} y={y} t={it.t} size={40} anchor="start" fill={INK} rc={`${id}-item-${n}`} />
        </g>
      );
    })}
  </g>
);

/** A label on a pill with a short leader line to what it names. Frame px. */
export const Callout: React.FC<{f: number; at: number; out?: number; x: number; y: number; t: string; to?: readonly [number, number]; bg?: string; fg?: string; size?: number; rc: string}> = ({f, at, out, x, y, t, to, bg = INK, fg = '#FFFFFF', size = 34, rc}) => {
  const k = ramp(f, at, at + 6, EASE.out) * (out === undefined ? 1 : 1 - ramp(f, out, out + 5, EASE.in));
  if (k <= 0.01) return null;
  const w = faceWidth(t, 'label', size) + size * 1.2, h = size * 1.7;
  return (
    <g opacity={k}>
      {to ? <g><path d={`M ${x} ${y} L ${to[0]} ${to[1]}`} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" /><path d={`M ${x} ${y} L ${to[0]} ${to[1]}`} stroke={bg} strokeWidth={5} strokeLinecap="round" /><circle cx={to[0]} cy={to[1]} r={9} fill={bg} stroke="#FFFFFF" strokeWidth={4} /></g> : null}
      <g transform={`translate(${x} ${y + (1 - k) * 10})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.26} fill={bg} stroke="#FFFFFF" strokeWidth={4} />
        <T x={0} y={size * 0.36} t={t} size={size} fill={fg} rc={rc} />
      </g>
    </g>
  );
};

/** A two-line chip in the corner under the panel (right of the list): a red warning or a quiet side note. */
export const Chip: React.FC<{f: number; at: number; out?: number; lines: readonly [string, string]; kind: 'bad' | 'note'; rc: string; size?: number}> = ({f, at, out, lines, kind, rc, size = 34}) => {
  const k = ramp(f, at, at + 6, EASE.out) * (out === undefined ? 1 : 1 - ramp(f, out, out + 5, EASE.in));
  if (k <= 0.01) return null;
  const w = Math.max(faceWidth(lines[0], 'label', size), faceWidth(lines[1], 'label', size)) + size * 1.5, h = size * 3.1;
  const x1 = 1008, y0 = 1140;
  const bad = kind === 'bad';
  return (
    <g opacity={k} transform={`translate(${((1 - k) * 22).toFixed(1)} 0)`}>
      <rect x={x1 - w} y={y0} width={w} height={h} rx={16} fill={bad ? RED : '#F4F0E6'} stroke={INK} strokeWidth={5} />
      {bad ? null : <rect x={x1 - w + 5} y={y0 + 10} width={9} height={h - 20} rx={4} fill="#3D8FD1" />}
      <T x={x1 - w / 2 + (bad ? 0 : 6)} y={y0 + size * 1.22} t={lines[0]} size={size} fill={bad ? '#FFFFFF' : INK} rc={`${rc}-a`} />
      <T x={x1 - w / 2 + (bad ? 0 : 6)} y={y0 + size * 2.5} t={lines[1]} size={size} fill={bad ? '#FFFFFF' : INK} rc={`${rc}-b`} />
    </g>
  );
};

/**
 * The close-up panel. Children are drawn in panel units (0..818 × 0..700) and clipped to it. `grow` 0..1 opens the panel
 * out of the point `from` (frame px): the push-in from the whole bike to the first close-up, and back out at the end.
 */
export const Panel: React.FC<{grow?: number; from?: readonly [number, number]; bg?: string; children: React.ReactNode; over?: React.ReactNode}> = ({grow = 1, from = [PANEL.x + PANEL.w / 2, PANEL.y + PANEL.h / 2], bg = '#E6E0D4', children, over}) => {
  if (grow <= 0.01) return null;
  const g = Math.min(1, grow);
  const x = mixN(from[0], PANEL.x, g), y = mixN(from[1], PANEL.y, g), sc = Math.max(0.02, g);
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${sc.toFixed(4)})`}>
      <rect x={6} y={10} width={PANEL.w} height={PANEL.h} rx={30} fill="rgba(0,0,0,0.22)" />
      <clipPath id="gar-panel-clip"><rect x={0} y={0} width={PANEL.w} height={PANEL.h} rx={28} /></clipPath>
      <g clipPath="url(#gar-panel-clip)">
        <rect x={0} y={0} width={PANEL.w} height={PANEL.h} fill={bg} />
        {children}
      </g>
      <rect x={0} y={0} width={PANEL.w} height={PANEL.h} rx={28} fill="none" stroke={INK} strokeWidth={6} />
      {over}
    </g>
  );
};
