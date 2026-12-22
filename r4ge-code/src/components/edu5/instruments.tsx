import React from 'react';
import {EASE, ramp} from '../../lib/anim';
import {ClutchLeverCloseup, BrakeLeverCloseup} from '../edu4/Closeups';
import {C4, T} from '../edu4/kit';
import type {RiderLook} from '../characters/looks';
import {PedalArt} from '../../episodes/ep03b/scenes/b_insets';
import {REDLINE, revAt, type ShiftSpec} from './rev';

export const BLUE = '#5B9BFF';
export const GREEN_INK = '#12874A';
const MAX = 10000;
const polar = (r: number, deg: number): [number, number] => [r * Math.sin((deg * Math.PI) / 180), -r * Math.cos((deg * Math.PI) / 180)];
const aOf = (rpm: number) => -130 + 260 * Math.max(0, Math.min(1, rpm / MAX));
const arc = (r: number, a: number, b: number) => {
  const [x0, y0] = polar(r, a);
  const [x1, y1] = polar(r, b);
  return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
};
export const fmtRpm = (r: number) => (Math.round(r / 50) * 50).toLocaleString('en-US');

/** Tachometer with an optional target marker (RPMTargetIndicator). Designed at r = 100. */
export const Tachometer: React.FC<{cx: number; cy: number; r: number; rpm: number; target?: number; targetK?: number; tone?: string; k?: number; rc: string; num?: boolean}> = ({cx, cy, r, rpm, target, targetK = 1, tone = C4.amber, k = 1, rc, num = true}) => {
  if (k <= 0.01) return null;
  const a = aOf(rpm);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${((r / 100) * k).toFixed(4)})`}>
      <circle r={112} fill={C4.ink} />
      <circle r={104} fill="#26282D" />
      <path d={arc(88, aOf(0), aOf(MAX))} stroke="#4A4D55" strokeWidth={12} fill="none" />
      <path d={arc(88, aOf(REDLINE), aOf(MAX))} stroke={C4.red} strokeWidth={12} fill="none" />
      <path d={arc(88, aOf(0), Math.max(aOf(0) + 0.1, a))} stroke={tone} strokeWidth={12} fill="none" />
      {Array.from({length: 11}, (_, i) => {
        const [x0, y0] = polar(80, aOf(i * 1000));
        const [x1, y1] = polar(i % 2 ? 74 : 68, aOf(i * 1000));
        const [tx, ty] = polar(53, aOf(i * 1000));
        return <g key={i}><path d={`M ${x0} ${y0} L ${x1} ${y1}`} stroke="#E9E5DB" strokeWidth={i % 2 ? 2 : 4} />{i % 2 === 0 ? <text x={tx} y={ty + 5} textAnchor="middle" fontSize={18} fill="#E9E5DB" style={{fontFamily: 'JetBrains Mono, monospace', fontWeight: 800}}>{i}</text> : null}</g>;
      })}
      {target !== undefined && targetK > 0.01 ? (
        <g transform={`rotate(${aOf(target).toFixed(2)})`} opacity={targetK}>
          <path d="M 0 -78 L 0 -98" stroke={C4.good} strokeWidth={8} />
          <path d="M -13 -128 L 13 -128 L 0 -104 Z" fill={C4.good} stroke={C4.ink} strokeWidth={4} strokeLinejoin="round" />
        </g>
      ) : null}
      <g transform={`rotate(${a.toFixed(2)})`}>
        <path d="M -5 12 L 0 -80 L 5 12 Z" fill="#FFFFFF" stroke={C4.ink} strokeWidth={2} />
      </g>
      <circle r={11} fill={C4.red} stroke={C4.ink} strokeWidth={3} />
      {num ? <T x={0} y={72} t={fmtRpm(rpm)} size={28} face="mono" fill="#FFFFFF" rc={`${rc}-n`} /> : null}
      <T x={0} y={91} t="RPM" size={16} fill="#B8BCC2" rc={`${rc}-u`} />
    </g>
  );
};

/** Gear display: flashes amber for a few frames after a change (`since` = frames since the change). */
export const AnimatedGearIndicator: React.FC<{x: number; y: number; s?: number; gear: number; since?: number; k?: number; rc: string}> = ({x, y, s = 1, gear, since = 99, k = 1, rc}) => (k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${(s * k * (1 + 0.14 * (1 - ramp(since, 0, 9, EASE.out)) * (since >= 0 ? 1 : 0))).toFixed(3)})`}>
    <rect x={-52} y={-62} width={104} height={124} rx={20} fill={C4.ink} />
    <rect x={-45} y={-55} width={90} height={110} rx={15} fill="#26282D" />
    <T x={0} y={24} t={`${gear}`} size={78} face="mono" fill={since >= 0 && since < 14 ? C4.amber : '#FFFFFF'} rc={`${rc}-g`} />
    <T x={0} y={47} t="GEAR" size={17} fill="#B8BCC2" rc={`${rc}-l`} />
  </g>
));

/** Two clutch plates edge-on. `aE`/`aG` = shaft angles (deg); `gap` 0 closed..1 open; `hot` = slip glow. */
export const ClutchEngagement: React.FC<{x: number; y: number; s?: number; aE: number; aG: number; gap: number; hot?: number; rc: string; labels?: boolean; toneE?: string}> = ({x, y, s = 1, aE, aG, gap, hot = 0, rc, labels = true, toneE = C4.amber}) => {
  const plate = (cx: number, a: number, col: string) => (
    <g>
      <rect x={cx - 17} y={-100} width={34} height={200} rx={8} fill={col} stroke={C4.ink} strokeWidth={6} />
      {Array.from({length: 10}, (_, j) => {
        const q = ((a + j * 36) * Math.PI) / 180;
        if (Math.sin(q) <= 0.05) return null;
        const yy = -92 * Math.cos(q);
        return <path key={j} d={`M ${cx - 13} ${yy.toFixed(1)} H ${cx + 13}`} stroke={C4.ink} strokeWidth={2 + 5 * Math.sin(q)} opacity={0.75} />;
      })}
    </g>
  );
  const shaft = (x0: number, x1: number, a: number) => (
    <g>
      <rect x={x0} y={-24} width={x1 - x0} height={48} fill="#B9BEC5" stroke={C4.ink} strokeWidth={6} />
      {[0, 120, 240].map((o) => { const q = ((a + o) * Math.PI) / 180; return Math.sin(q) > 0 ? <path key={o} d={`M ${x0 + 5} ${(-20 * Math.cos(q)).toFixed(1)} H ${x1 - 5}`} stroke={C4.ink} strokeWidth={4} opacity={0.5} /> : null; })}
    </g>
  );
  const d = 19 + 30 * gap;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {shaft(-220, -d - 14, aE)}
      {shaft(d + 14, 220, aG)}
      {hot > 0.02 && gap < 0.45 ? <rect x={-34} y={-116} width={68} height={232} rx={26} fill={C4.red} opacity={0.55 * hot} /> : null}
      {plate(-d, aE, toneE)}
      {plate(d, aG, BLUE)}
      {labels ? <><T x={-160} y={-52} t="ENGINE" size={29} rc={`${rc}-e`} /><T x={160} y={-52} t="GEARBOX" size={29} rc={`${rc}-w`} /></> : null}
    </g>
  );
};

/** Engine rpm (solid) against what the selected gear needs (dashed). Drawn up to time t, same clock as the bike. */
export const RPMComparisonGraph: React.FC<{x: number; y: number; w: number; h: number; spec: ShiftSpec; t: number; t0?: number; T1?: number; lo?: number; hi?: number; color: string; rc: string}> = ({x, y, w, h, spec, t, t0 = 0, T1 = 1.7, lo = 1500, hi = 4600, color, rc}) => {
  const X = (q: number) => x + ((q - t0) / (T1 - t0)) * w;
  const Y = (r: number) => y + h - ((Math.min(hi, Math.max(lo, r)) - lo) / (hi - lo)) * h;
  const tt = Math.max(t0, Math.min(T1, t));
  const ts: number[] = [];
  for (let q = t0; q < tt; q += 0.012) ts.push(q);
  ts.push(tt);
  const S = ts.map((q) => revAt(spec, q));
  const p = (m: 'rpm' | 'target') => S.map((r, i) => `${i ? 'L' : 'M'} ${X(ts[i]).toFixed(1)} ${Y(r[m]).toFixed(1)}`).join(' ');
  const last = S[S.length - 1];
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill="#F7F4EC" stroke={C4.ink} strokeWidth={4} />
      {S.length > 1 ? <path d={p('target')} stroke={C4.ink} strokeWidth={5} strokeDasharray="12 9" fill="none" opacity={0.75} /> : null}
      {S.length > 1 ? <path d={p('rpm')} stroke={color} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" fill="none" /> : null}
      <circle cx={X(tt)} cy={Y(last.rpm)} r={11} fill={color} stroke={C4.ink} strokeWidth={4} />
      <T x={x + 14} y={y + 32} t="ENGINE RPM" size={24} anchor="start" fill={color} rc={`${rc}-a`} />
      <T x={x + 14} y={y + h - 12} t="- - NEEDED BY GEAR" size={24} anchor="start" rc={`${rc}-b`} />
    </g>
  );
};

/** Horizontal 0..1 meter with a label. */
export const Meter: React.FC<{x: number; y: number; w: number; v: number; t: string; color: string; rc: string; size?: number}> = ({x, y, w, v, t, color, rc, size = 26}) => (
  <g>
    <T x={x} y={y - 8} t={t} size={size} anchor="start" rc={rc} maxW={w} />
    <rect x={x} y={y} width={w} height={24} rx={8} fill="#DAD4C6" stroke={C4.ink} strokeWidth={3} />
    {v > 0.02 ? <rect x={x} y={y} width={w * Math.min(1, v)} height={24} rx={8} fill={color} stroke={C4.ink} strokeWidth={3} /> : null}
  </g>
);

/* ---- control close-ups, all in a ±100 box for <Inset> ---- */
export const ClutchHandAnimation: React.FC<{look: RiderLook; pull: number; reach?: number}> = ({look, pull, reach = 1}) => <ClutchLeverCloseup look={look} reach={reach} pull={pull} />;

/** Right hand: the wrist rolls the grip open and shut (curved arrow shows the direction while it moves). */
export const ThrottleHandAnimation: React.FC<{look: RiderLook; open: number}> = ({look, open}) => (
  <g>
    <g transform={`rotate(${(-7 * open).toFixed(2)} 30 30) translate(0 ${(5 * open).toFixed(2)})`}><BrakeLeverCloseup look={look} throttle={0} reach={0} squeeze={0} dial={false} /></g>
    <g transform="translate(-54 -56)">
      <circle r={27} fill={C4.ink} />
      <path d={arc(18, -120, 120)} stroke="#4A4D55" strokeWidth={8} fill="none" />
      {open > 0.02 ? <path d={arc(18, -120, -120 + 240 * Math.min(1, open))} stroke={open > 0.75 ? C4.red : C4.amber} strokeWidth={8} fill="none" /> : null}
    </g>
  </g>
);

/** Left boot: one press down on the gear lever (seen from the left side of the bike). */
export const GearLeverFootAnimation: React.FC<{look: RiderLook; press: number}> = ({look, press}) => (
  <g>
    <g transform="scale(-1 1)"><PedalArt look={look} reach={1} press={press * 1.3} /></g>
    {press > 0.03 ? <path d="M -72 -62 V -30 M -88 -44 L -72 -26 L -56 -44" stroke={C4.amber} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={Math.min(1, press * 2)} /> : null}
  </g>
);

/** Tail light: off / on, with a glow. */
export const BrakeLightIndicator: React.FC<{x: number; y: number; on: number; rc: string}> = ({x, y, on, rc}) => (
  <g transform={`translate(${x} ${y})`}>
    {on > 0.02 ? <ellipse rx={150} ry={84} fill="#FF2A1A" opacity={0.3 * on} /> : null}
    <rect x={-92} y={-34} width={184} height={68} rx={26} fill={on > 0.5 ? '#FF2A1A' : '#5A1D1A'} stroke={C4.ink} strokeWidth={7} />
    <T x={0} y={14} t={on > 0.5 ? 'ON' : 'OFF'} size={40} fill="#FFFFFF" rc={rc} />
  </g>
);
