import React from 'react';
import {C4, T, faceWidth} from '../../edu4/kit';

/**
 * Ep06 step furniture: the four tiles (SLOW, LOOK, PRESS, ROLL) and the small pinned tags.
 * Pure functions of their props.
 */
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const STEP_WORDS = ['SLOW', 'LOOK', 'PRESS', 'ROLL'] as const;

const Tick: React.FC<{x: number; y: number; s?: number; color?: string}> = ({x, y, s = 1, color = C4.ink}) => (
  <path d={`M ${x - 13 * s} ${y} l ${9 * s} ${10 * s} l ${17 * s} ${-20 * s}`} fill="none" stroke={color} strokeWidth={7 * s} strokeLinecap="round" strokeLinejoin="round" />
);

export type StepTilesProps = {
  /** 1..4 = the step being taught now (red, lifted); 0 = none */
  active: number;
  /** how many steps are finished (green with a tick), counted from the first */
  done: number;
  /** per-tile drop-in 0..1 (shot 2.2), or one number for all. Default 1 */
  drop?: number | number[];
  /** top of the row */
  y?: number;
  /** 'paper' for the cream diagram, 'dark' over a camera shot */
  on?: 'paper' | 'dark';
  id?: string;
};

export const StepTiles: React.FC<StepTilesProps> = ({active, done, drop = 1, y = 356, on = 'paper', id = 'steps'}) => {
  const gap = 12;
  const w = (936 - gap * 3) / 4;
  const h = 178;
  return (
    <g>
      {STEP_WORDS.map((word, i) => {
        const k = clamp(Array.isArray(drop) ? drop[i] ?? 0 : drop, 0, 1.2);
        if (k <= 0.01) return null;
        const isDone = i < done;
        const isActive = i + 1 === active && !isDone;
        const bg = isDone ? C4.good : isActive ? C4.red : on === 'paper' ? '#FFFFFF' : 'rgba(22,21,22,0.94)';
        const fg = isDone ? C4.ink : isActive ? '#FFFFFF' : on === 'paper' ? C4.ink : '#FFFFFF';
        const edge = on === 'paper' ? C4.ink : isActive || isDone ? C4.ink : 'rgba(255,255,255,0.35)';
        const cx = 72 + w / 2 + i * (w + gap);
        const cy = y + h / 2;
        const sc = (isActive ? 1.05 : 1) * (0.86 + 0.14 * Math.min(1, k) + (k > 1 ? (k - 1) * 0.5 : 0));
        return (
          <g key={word} opacity={Math.min(1, k * 1.6)} transform={`translate(${cx} ${cy - (1 - Math.min(1, k)) * 70}) scale(${sc.toFixed(3)})`}>
            {isActive ? <rect x={-w / 2 + 6} y={-h / 2 + 10} width={w} height={h} rx={22} fill={C4.ink} opacity={0.28} /> : null}
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill={bg} stroke={edge} strokeWidth={6} />
            {/* number plate */}
            <circle cx={0} cy={-36} r={36} fill={isDone ? C4.ink : isActive ? '#FFFFFF' : on === 'paper' ? C4.ink : '#FFFFFF'} />
            {isDone ? <Tick x={-2} y={-36} s={1.25} color={C4.good} /> : <T x={0} y={-18} t={`${i + 1}`} size={52} face="head" fill={isActive ? C4.red : on === 'paper' ? '#FFFFFF' : C4.ink} rc={`${id}-n${i}`} />}
            <T x={0} y={62} t={word} size={50} face="head" maxW={w - 22} fill={fg} rc={`${id}-w${i}`} />
          </g>
        );
      })}
    </g>
  );
};

export type StepTagProps = {
  x: number;
  y: number;
  text: string;
  color?: 'red' | 'green';
  /** 0..1(+overshoot) pop-in */
  k: number;
  size?: number;
  /** which part of the tag sits on (x, y) */
  anchor?: 'start' | 'middle' | 'end';
  /** point the tag refers to: a thin leader with a dot */
  to?: [number, number];
  /** green tags can carry a tick */
  tick?: boolean;
  /** 0..1 throb (shot 1.3: the tag being named) */
  pulse?: number;
  id?: string;
};

export const StepTag: React.FC<StepTagProps> = ({x, y, text, color = 'red', k, size = 42, anchor = 'start', to, tick = false, pulse = 0, id = 'tag'}) => {
  if (k <= 0.01) return null;
  const bg = color === 'red' ? C4.red : C4.good;
  const fg = color === 'red' ? '#FFFFFF' : C4.ink;
  const tw = faceWidth(text, 'head', size);
  const extra = tick ? size * 1.05 : 0;
  const w = tw + extra + size * 1.0;
  const h = size * 1.7;
  const x0 = anchor === 'start' ? x : anchor === 'middle' ? x - w / 2 : x - w;
  const cx = x0 + w / 2;
  const kk = Math.min(1.15, k);
  const p = clamp(pulse, 0, 1);
  const sc = kk * (1 + 0.08 * p);
  // leader leaves from the tag edge nearest the target
  const from: [number, number] | null = to ? [clamp(to[0], x0 + 18, x0 + w - 18), to[1] > y ? y + h / 2 : y - h / 2] : null;
  return (
    <g opacity={Math.min(1, k * 1.5)}>
      {to && from ? (
        <g opacity={Math.min(1, k)}>
          <path d={`M ${from[0]} ${from[1]} L ${to[0]} ${to[1]}`} stroke={C4.ink} strokeWidth={9} strokeLinecap="round" />
          <path d={`M ${from[0]} ${from[1]} L ${to[0]} ${to[1]}`} stroke={bg} strokeWidth={4} strokeLinecap="round" />
          <circle cx={to[0]} cy={to[1]} r={11} fill={bg} stroke={C4.ink} strokeWidth={4} />
        </g>
      ) : null}
      <g transform={`translate(${cx} ${y}) scale(${sc.toFixed(3)})`}>
        {p > 0.01 ? <rect x={-w / 2 - 9} y={-h / 2 - 9} width={w + 18} height={h + 18} rx={h * 0.3 + 6} fill="none" stroke={bg} strokeWidth={6} opacity={p * 0.8} /> : null}
        <rect x={-w / 2 + 4} y={-h / 2 + 7} width={w} height={h} rx={h * 0.26} fill={C4.ink} opacity={0.3} />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.26} fill={bg} stroke={C4.ink} strokeWidth={5} />
        {tick ? <Tick x={-w / 2 + size * 0.95} y={-1} s={size / 40} color={fg} /> : null}
        <T x={extra / 2} y={size * 0.36} t={text} size={size} face="head" fill={fg} rc={`${id}-t`} />
      </g>
    </g>
  );
};

export const MISTAKE_WORDS = ['TOO FAST IN', 'EYES OUTSIDE', 'STIFF ARMS'] as const;

export type MistakeTagsProps = {
  /** pop-in of each of the three tags */
  k: [number, number, number];
  /** tag positions (left edge, middle height). Default: a column on the left of the frame */
  at?: [number, number][];
  /** what each tag points at (dial, helmet, elbow) in screen px; omit for no leader */
  to?: ([number, number] | undefined)[];
  /** index of the tag being named and its throb 0..1 (shot 1.3) */
  pulse?: {i: number; k: number};
  size?: number;
  id?: string;
};

/** Shot 1.1 / 1.3: TOO FAST IN. EYES OUTSIDE. STIFF ARMS. */
export const MistakeTags: React.FC<MistakeTagsProps> = ({k, at = [[72, 470], [72, 570], [72, 670]], to = [], pulse, size = 42, id = 'mis'}) => (
  <g>
    {MISTAKE_WORDS.map((t, i) => (
      <StepTag key={t} x={at[i][0]} y={at[i][1]} text={t} color="red" k={k[i]} size={size} to={to[i]} pulse={pulse && pulse.i === i ? pulse.k : 0} id={`${id}${i}`} />
    ))}
  </g>
);

/** Shot 9.1: the four steps as green ticked tags. `k[i]` pops tag i. Positions as for MistakeTags. */
export const StepTicks: React.FC<{k: number[]; at?: [number, number][]; to?: ([number, number] | undefined)[]; size?: number; id?: string}> = ({k, at = [[72, 470], [72, 570], [72, 670], [72, 770]], to = [], size = 42, id = 'ok'}) => (
  <g>
    {STEP_WORDS.map((t, i) => (
      <StepTag key={t} x={at[i][0]} y={at[i][1]} text={t} color="green" tick k={k[i] ?? 0} size={size} to={to[i]} id={`${id}${i}`} />
    ))}
  </g>
);
