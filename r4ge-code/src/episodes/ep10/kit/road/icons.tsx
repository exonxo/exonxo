import React from 'react';
import {C4, T, faceWidth, pk} from '../../../../components/edu4/kit';

/** The six early signs of fatigue as plain pictograms (frame px, each in a 96 px box round 0 0), and the clock chip. */
const W = '#FFFFFF', A = C4.amber;
const L = {fill: 'none', stroke: W, strokeWidth: 7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
const ICONS: Record<string, React.ReactNode> = {
  // an open mouth and the breath going in
  yawn: <g><ellipse cx={-6} cy={4} rx={26} ry={34} {...L} /><ellipse cx={-6} cy={8} rx={12} ry={18} fill={A} /><path d="M 30 -30 q 10 6 4 16 M 40 -8 q 8 6 2 14" {...L} strokeWidth={5} /></g>,
  // a drooping eyelid
  eyes: <g><path d="M -44 4 C -22 -26 22 -26 44 4 C 22 30 -22 30 -44 4 Z" {...L} /><path d="M -44 4 C -22 -26 22 -26 44 4 C 20 -2 -20 -2 -44 4 Z" fill={W} /><path d="M -14 10 a 14 12 0 0 0 28 0" fill={A} /><path d="M -30 24 l -6 12 M 0 30 v 13 M 30 24 l 6 12" {...L} strokeWidth={5} /></g>,
  // a target seen double
  focus: <g><circle cx={-10} cy={0} r={26} {...L} /><circle cx={12} cy={0} r={26} {...L} stroke={A} strokeDasharray="10 9" /><path d="M -10 -44 v 14 M -10 30 v 14 M -54 0 h 14" {...L} strokeWidth={5} /><circle cx={-10} cy={0} r={6} fill={W} /></g>,
  // a stopwatch running late
  slow: <g><circle cx={0} cy={8} r={32} {...L} /><path d="M -9 -38 h 18 M 0 -38 v 12" {...L} /><path d="M 0 8 L 16 -8" {...L} stroke={A} /><path d="M -48 -14 a 52 52 0 0 0 0 44" {...L} strokeWidth={5} strokeDasharray="2 12" /></g>,
  // a road sign already behind him
  signs: <g><path d="M -14 -40 L 22 22 L -50 22 Z" {...L} strokeDasharray="12 10" /><path d="M -14 22 v 22" {...L} /><path d="M 8 -30 h 36 m -14 -13 l 14 13 l -14 13" {...L} stroke={A} /></g>,
  // an empty thought
  zoned: <g><path d="M -34 12 a 20 20 0 0 1 4 -38 a 26 26 0 0 1 48 -4 a 22 22 0 0 1 16 42 Z" {...L} /><circle cx={-12} cy={-8} r={5} fill={A} /><circle cx={4} cy={-8} r={5} fill={A} /><circle cx={20} cy={-8} r={5} fill={A} /><circle cx={-30} cy={30} r={6} {...L} strokeWidth={5} /><circle cx={-42} cy={44} r={3} fill={W} /></g>,
};
const SIGNS: [string, string][] = [['yawn', 'YAWNING'], ['eyes', 'HEAVY EYES'], ['focus', 'POOR FOCUS'], ['slow', 'SLOW REACTIONS'], ['signs', 'MISSED SIGNS'], ['zoned', 'ZONED OUT']];

/** The panel: 936 wide, 328 high, top left at (x, y). `f` − `at` drives the pop of the panel and then of each sign; `out` 0..1 takes it away. */
export const FatiguePanel: React.FC<{f: number; at: number; out?: number; x?: number; y?: number}> = ({f, at, out = 0, x = 72, y = 272}) => {
  const k = pk(f, at, 8) * (1 - out);
  if (k <= 0.01) return null;
  const w = 936, h = 328, cw = w / 3;
  return (
    <g opacity={Math.min(1, k)} transform={`translate(0 ${((1 - Math.min(1, k)) * -20).toFixed(1)})`}>
      <rect x={x} y={y} width={w} height={h} rx={38} fill={C4.ink} />
      {SIGNS.map(([id, label], i) => {
        const cx = x + cw * (i % 3) + cw / 2, cy = y + 76 + Math.floor(i / 3) * 156;
        const kk = pk(f, at + 3 + i * 2, 8);
        return (
          <g key={id} opacity={Math.min(1, kk)}>
            <g transform={`translate(${cx} ${cy}) scale(${(0.86 * (0.7 + 0.3 * kk)).toFixed(3)})`}>{ICONS[id]}</g>
            <T x={cx} y={cy + 76} t={label} size={32} fill="#FFFFFF" rc={`fat-${id}`} />
          </g>
        );
      })}
    </g>
  );
};

/** The clock chip: an amber pill with a small clock and one line of text, centred on (x, y). */
export const ClockChip: React.FC<{x: number; y: number; t: string; k: number; size?: number; rc: string}> = ({x, y, t, k, size = 44, rc}) => {
  if (k <= 0.01) return null;
  const tw = faceWidth(t, 'label', size), h = size * 1.62, w = tw + h * 1.5 + size * 0.5;
  const kk = Math.min(1, k);
  return (
    <g transform={`translate(${x} ${y}) scale(${(0.8 + 0.2 * k).toFixed(3)})`} opacity={kk}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={C4.amber} stroke={C4.ink} strokeWidth={6} />
      <g transform={`translate(${-w / 2 + h * 0.56} 0)`}>
        <circle r={h * 0.3} fill="#FFFFFF" stroke={C4.ink} strokeWidth={5} />
        <path d={`M 0 ${-h * 0.18} V 0 L ${h * 0.13} ${h * 0.08}`} fill="none" stroke={C4.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <T x={-w / 2 + h * 1.02} y={size * 0.36} t={t} size={size} anchor="start" fill={C4.ink} rc={rc} />
    </g>
  );
};
