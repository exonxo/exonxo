import React from 'react';
import {COLORS, FONTS} from '../../brand/tokens';
import {EASE, ramp} from '../../lib/anim';

/**
 * Ride-plan map card (ep01 v2). One component for the briefing (scene 2: route, fuel stop, regroup
 * point reveal on their words) and for "lost the group?" (scene 7: a rider dot moving at a steady,
 * LINEAR pace to the planned regroup point where the group already waits — no chasing).
 * frame: local (0 = card starts entering). Positions in frame px. Stops sit at route fraction `u`.
 */

export type MapStop = {u: number; kind: 'start' | 'fuel' | 'regroup'; title: string; sub?: string; at: number; side?: 'left' | 'right'};

// Gentle Bengal-plains highway, bottom (start) to top (regroup). Normalised to the map box.
const ROUTE: [number, number][] = [
  [0.22, 0.95],
  [0.28, 0.8],
  [0.42, 0.68],
  [0.6, 0.6],
  [0.7, 0.47],
  [0.62, 0.33],
  [0.48, 0.22],
  [0.56, 0.08],
];

const sample = (w: number, h: number) => {
  const P = ROUTE.map(([u, v]) => [u * w, v * h] as [number, number]);
  const pts: [number, number][] = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)];
    const p1 = P[i];
    const p2 = P[i + 1];
    const p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < 20; k++) {
      const t = k / 20;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
      pts.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  pts.push(P[P.length - 1]);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return {pts, cum, total: cum[cum.length - 1]};
};
const pointAt = (r: ReturnType<typeof sample>, u: number): [number, number] => {
  const d = Math.max(0, Math.min(1, u)) * r.total;
  let i = 1;
  while (i < r.cum.length - 1 && r.cum[i] < d) i++;
  const t = (d - r.cum[i - 1]) / Math.max(1e-6, r.cum[i] - r.cum[i - 1]);
  return [r.pts[i - 1][0] + (r.pts[i][0] - r.pts[i - 1][0]) * t, r.pts[i - 1][1] + (r.pts[i][1] - r.pts[i - 1][1]) * t];
};
const pathOf = (p: [number, number][]) => p.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ');

const Pin: React.FC<{color: string; k: number}> = ({color, k}) => (
  <g transform={`scale(${k.toFixed(3)})`}>
    <path d="M0,0 C-7,-17 -24,-28 -24,-47 A24,24 0 1 1 24,-47 C24,-28 7,-17 0,0Z" fill={color} stroke={COLORS.bg} strokeWidth={4} />
    <circle cx={0} cy={-47} r={9} fill={COLORS.white} />
  </g>
);

/** Generic fuel-pump glyph (no brand). */
const FuelGlyph: React.FC<{k: number}> = ({k}) => (
  <g transform={`scale(${k.toFixed(3)})`}>
    <circle r={30} fill={COLORS.amber} stroke={COLORS.bg} strokeWidth={4} />
    <rect x={-12} y={-15} width={16} height={28} rx={2} fill={COLORS.bg} />
    <rect x={-9} y={-11} width={10} height={8} fill={COLORS.amber} />
    <path d="M4 -8 L11 -2 L11 9 Q11 13 7 13" fill="none" stroke={COLORS.bg} strokeWidth={3.5} strokeLinecap="round" />
  </g>
);

export const RidePlanMap: React.FC<{
  frame: number;
  x: number;
  y: number;
  w: number;
  h: number;
  title?: string;
  /** route draw window (local frames) */
  routeFrom?: number;
  routeTo?: number;
  stops: MapStop[];
  /** tracking mode: rider dot progress over time (LINEAR = steady legal pace) */
  rider?: {from: number; to: number; uFrom: number; uTo: number; label?: string};
  /** small group dots waiting at the regroup stop from this local frame */
  groupWaitingAt?: number;
  footer?: string;
  exitAt?: number;
}> = ({frame, x, y, w, h, title = 'RIDE PLAN', routeFrom = 4, routeTo = 26, stops, rider, groupWaitingAt, footer, exitAt}) => {
  if (frame < 0) return null;
  const inK = ramp(frame, 0, 10, EASE.out);
  const outK = exitAt === undefined ? 0 : ramp(frame, exitAt, exitAt + 8, EASE.in);
  const k = inK * (1 - outK);
  if (k <= 0.001) return null;
  const pad = 40;
  const top = 96;
  const mw = w - pad * 2;
  const mh = h - top - (footer ? 86 : 40);
  const r = sample(mw, mh);
  const draw = ramp(frame, routeFrom, routeTo, EASE.inOut);
  const mono: React.CSSProperties = {fontFamily: FONTS.mono, fontWeight: 700};
  const ru = rider ? rider.uFrom + (rider.uTo - rider.uFrom) * Math.max(0, Math.min(1, (frame - rider.from) / Math.max(1, rider.to - rider.from))) : 0;
  const rp = pointAt(r, ru);
  const travelled = rider ? r.pts.filter((_, i) => r.cum[i] <= ru * r.total).concat([rp]) : [];
  const riderK = rider ? ramp(frame, rider.from - 8, rider.from) : 0;
  const pulse = (frame % 30) / 30;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        opacity: k,
        transform: `translateY(${((1 - inK) * 40 - outK * 12).toFixed(1)}px)`,
        background: 'rgba(16,17,19,0.94)',
        borderRadius: 18,
        border: '2px solid rgba(245,245,245,0.14)',
        boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
        overflow: 'hidden',
      }}
    >
      <div style={{position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(245,245,245,0.045) 2px, transparent 2px), linear-gradient(90deg, rgba(245,245,245,0.045) 2px, transparent 2px)', backgroundSize: '56px 56px'}} />
      <div style={{position: 'absolute', left: pad, top: 30, right: pad, display: 'flex', alignItems: 'center', ...mono, color: COLORS.white}}>
        <span style={{fontSize: 32, letterSpacing: '0.12em'}}>{title}</span>
        <span style={{marginLeft: 'auto', fontSize: 26, color: COLORS.grey}}>NH-16</span>
      </div>
      <svg width={mw} height={mh} style={{position: 'absolute', left: pad, top, overflow: 'visible'}}>
        <path d={pathOf(r.pts)} fill="none" stroke="#3A3B3F" strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${draw} 1`} />
        <path d={pathOf(r.pts)} fill="none" stroke="rgba(245,245,245,0.55)" strokeWidth={4} strokeLinecap="round" strokeDasharray="12 14" opacity={ramp(draw, 0.9, 1)} />
        {rider && riderK > 0 && <path d={pathOf(travelled)} fill="none" stroke={COLORS.broBlueLight} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" opacity={riderK} />}
        {stops.map((s, i) => {
          const sk = ramp(frame, s.at, s.at + 9, EASE.out);
          if (sk <= 0) return null;
          const p = pointAt(r, s.u);
          const side = s.side ?? (p[0] > mw / 2 ? 'left' : 'right');
          const tx = side === 'right' ? 46 : -46;
          const col = s.kind === 'regroup' ? COLORS.green : s.kind === 'fuel' ? COLORS.amber : COLORS.white;
          return (
            <g key={i} transform={`translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`}>
              {s.kind === 'fuel' ? <FuelGlyph k={sk} /> : s.kind === 'regroup' ? <Pin color={COLORS.green} k={sk} /> : <circle r={14 * sk} fill={COLORS.white} stroke={COLORS.bg} strokeWidth={4} />}
              <g opacity={sk} transform={`translate(${tx} ${s.kind === 'regroup' ? -40 : 0})`}>
                <text x={0} y={-4} textAnchor={side === 'right' ? 'start' : 'end'} fill={col} style={{...mono, fontSize: 30}}>
                  {s.title}
                </text>
                {s.sub && (
                  <text x={0} y={30} textAnchor={side === 'right' ? 'start' : 'end'} fill="rgba(245,245,245,0.75)" style={{fontFamily: FONTS.body, fontWeight: 600, fontSize: 25}}>
                    {s.sub}
                  </text>
                )}
              </g>
              {s.kind === 'regroup' && groupWaitingAt !== undefined && frame >= groupWaitingAt && (
                <g opacity={ramp(frame, groupWaitingAt, groupWaitingAt + 8)}>
                  {[-26, 0, 26].map((gx, j) => (
                    <circle key={j} cx={gx} cy={22} r={11} fill={COLORS.green} stroke={COLORS.bg} strokeWidth={3} />
                  ))}
                </g>
              )}
            </g>
          );
        })}
        {rider && riderK > 0 && (
          <g transform={`translate(${rp[0].toFixed(1)} ${rp[1].toFixed(1)})`} opacity={riderK}>
            <circle r={16 + pulse * 34} fill="none" stroke={COLORS.broBlueLight} strokeWidth={4} opacity={1 - pulse} />
            <circle r={17} fill={COLORS.broBlue} stroke={COLORS.white} strokeWidth={5} />
            {rider.label && (
              <text x={28} y={10} fill={COLORS.broBlueLight} style={{...mono, fontSize: 26}}>
                {rider.label}
              </text>
            )}
          </g>
        )}
      </svg>
      {footer && (
        <div style={{position: 'absolute', left: pad, right: pad, bottom: 26, ...mono, fontSize: 26, color: COLORS.grey, letterSpacing: '0.04em', whiteSpace: 'nowrap'}}>{footer}</div>
      )}
    </div>
  );
};
