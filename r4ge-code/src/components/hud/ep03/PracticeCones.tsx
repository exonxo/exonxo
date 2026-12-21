import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EASE, ramp} from '../../../lib/anim';
import {PLAN, RiderLook} from '../../characters/looks';
import {BikeVariant} from '../../moto/geometry';
import {ConeTop, E, Tag, VerdictMark, popK} from './common';
import {PadSurface, PaintLine, StopBox, Surface, TopBike, padShadow, poly} from './topdown';

/**
 * DRILL 01 layout, overhead: a straight corridor of soft cones on the practice pad, a painted start
 * line, a dashed stop box, and the bike riding up the corridor at walking pace. Behind it a TRACE
 * with time beads every 6 f: SUDDEN inputs (red) surge and stall (uneven beads, wobbling line);
 * SMOOTH inputs (green) roll evenly (even beads, straight line). Reads with the text hidden.
 *
 * mode 'both' = two lanes side by side (✗ left, ✓ right), 'jerky' / 'smooth' = one centred lane.
 * Beats (LOCAL frames): at = pad + paint; cones pop in from at+4 (2 f apart, "Captain places the
 * cones"); rideAt (default at+24) → bikes ride for rideDur (default 120 f); markAt (default ride end
 * +4) = ✗ / ✓ and the lane tag ("SUDDEN INPUTS" / "SMOOTH INPUTS"); exitAt fades.
 * Panel 936×1000, placed at (x, y) = (72, 270) by default → ends y 1270.
 */
const PW = 936;
const PH = 1000;
const START_Y = 795;
const STOP = {y: 104, h: 236};
const HALF = 112; // corridor half width (cone centres)
const BIKE_S = 0.95;

type Lane = {cx: number; kind: 'good' | 'bad'};

/** motion along the lane: returns centre y, lateral x offset, heading at local time t (0..dur). */
const motion = (t: number, dur: number, kind: 'good' | 'bad') => {
  const y0 = 898;
  const y1 = STOP.y + STOP.h / 2;
  const u = Math.max(0, Math.min(1, t / dur));
  if (kind === 'good') {
    // gentle: ease in, constant crawl, ease out into the box
    const s = u < 0.15 ? (u * u) / 0.3 : u > 0.85 ? 1 - ((1 - u) * (1 - u)) / 0.3 : (u - 0.075) / 0.85;
    return {y: y0 + (y1 - y0) * s, x: 0, heading: 0};
  }
  // sudden: throttle snaps + grabs -> surges and stalls; bars twitch -> wobble
  const N = 240;
  let acc = 0;
  let total = 0;
  const v = (q: number) => 0.18 + 1.6 * Math.pow(Math.max(0, Math.sin(q * Math.PI * 4.5 - 0.6)), 6);
  for (let i = 0; i < N; i++) total += v(i / N);
  const m = Math.floor(u * N);
  for (let i = 0; i < m; i++) acc += v(i / N);
  const s = acc / total;
  const x = 30 * Math.sin(u * Math.PI * 5.2) * Math.sin(u * Math.PI);
  const dx = 30 * (Math.PI * 5.2 * Math.cos(u * Math.PI * 5.2) * Math.sin(u * Math.PI) + Math.PI * Math.sin(u * Math.PI * 5.2) * Math.cos(u * Math.PI)) / dur;
  const dy = ((y1 - y0) * v(u)) / (total / N) / dur;
  const heading = (Math.atan2(dx, -dy) * 180) / Math.PI;
  return {y: y0 + (y1 - y0) * s, x, heading: Math.max(-18, Math.min(18, heading))};
};

export const PracticeCones: React.FC<{
  frame: number;
  at?: number;
  mode?: 'both' | 'jerky' | 'smooth';
  surface?: Surface;
  rideAt?: number;
  rideDur?: number;
  markAt?: number;
  exitAt?: number;
  variant?: BikeVariant;
  livery?: string;
  look?: RiderLook | null;
  badLabel?: string;
  goodLabel?: string;
  x?: number;
  y?: number;
  scale?: number;
}> = ({
  frame: f,
  at = 0,
  mode = 'both',
  surface = 'paved',
  rideAt,
  rideDur = 120,
  markAt,
  exitAt,
  variant = 'classic',
  livery = 'halcyon-green',
  look = PLAN,
  badLabel = 'SUDDEN INPUTS',
  goodLabel = 'SMOOTH INPUTS',
  x = 72,
  y = 270,
  scale = 1,
}) => {
  if (f < at) return null;
  const out = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 9, EASE.in);
  if (out >= 1) return null;
  const rAt = rideAt ?? at + 24;
  const mAt = markAt ?? rAt + rideDur + 4;
  const inK = ramp(f, at, at + 10, EASE.out);
  const lanes: Lane[] = mode === 'both' ? [{cx: 236, kind: 'bad'}, {cx: 700, kind: 'good'}] : [{cx: PW / 2, kind: mode === 'jerky' ? 'bad' : 'good'}];
  const coneYs = [390, 475, 560, 645, 730];
  const t = f - rAt;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 1 - out}}>
      <div style={{position: 'absolute', left: x, top: y, width: PW, height: PH, transformOrigin: '0 0', transform: `translateY(${((1 - inK) * 40).toFixed(1)}px) scale(${scale})`, opacity: inK}}>
        <div style={{position: 'absolute', inset: 0, ...padShadow}} />
        <svg width={PW} height={PH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <PadSurface w={PW} h={PH} surface={surface} seed={7} />
          {mode === 'both' ? <line x1={PW / 2} x2={PW / 2} y1={60} y2={PH - 60} stroke="rgba(255,255,255,0.18)" strokeWidth={3} strokeDasharray="12 12" /> : null}
          {lanes.map((l, li) => {
            const col = l.kind === 'good' ? E.good : E.bad;
            const paintK = ramp(f, at + 2, at + 10, EASE.out);
            // trace
            const pts: [number, number][] = [];
            const beads: [number, number][] = [];
            const tt = Math.max(0, Math.min(rideDur, t));
            for (let q = 0; q <= tt; q += 2) {
              const m = motion(q, rideDur, l.kind);
              pts.push([l.cx + m.x, m.y]);
            }
            for (let q = 0; q <= tt; q += 6) {
              const m = motion(q, rideDur, l.kind);
              beads.push([l.cx + m.x, m.y]);
            }
            const m = motion(tt, rideDur, l.kind);
            const braking = t > rideDur * 0.86 && t < rideDur + 20;
            const mk = popK(f, mAt + li * 4, 10);
            return (
              <g key={li}>
                <PaintLine x0={l.cx - HALF - 30} x1={l.cx + HALF + 30} y={START_Y} w={10} />
                <StopBox x={l.cx - HALF + 6} y={STOP.y} w={2 * HALF - 12} h={STOP.h} k={paintK} />
                {coneYs.map((cy, ci) =>
                  [-1, 1].map((side) => {
                    const ck = popK(f, at + 4 + ci * 2 + (side > 0 ? 1 : 0) + li * 3, 8);
                    return ck > 0 ? (
                      <g key={`${ci}${side}`} transform={`translate(${l.cx + side * HALF} ${cy}) scale(${ck.toFixed(3)})`}>
                        <ConeTop x={0} y={0} s={1.2} />
                      </g>
                    ) : null;
                  }),
                )}
                {pts.length > 1 ? (
                  <>
                    <path d={poly(pts)} fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" />
                    <path d={poly(pts)} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
                  </>
                ) : null}
                {beads.map((b, bi) => (
                  <circle key={bi} cx={b[0]} cy={b[1]} r={8.5} fill="#FFFFFF" stroke={E.ink} strokeWidth={3} />
                ))}
                <TopBike x={l.cx + m.x} y={m.y} heading={m.heading} s={BIKE_S} variant={variant} livery={livery} look={look} frame={f} brakeLight={braking} />
                <VerdictMark x={l.cx} y={STOP.y - 50} r={38} kind={l.kind} k={mk} />
              </g>
            );
          })}
        </svg>
        {lanes.map((l, li) => (
          <Tag key={li} text={l.kind === 'good' ? goodLabel : badLabel} x={l.cx} y={PH - 46} size={30} rc={`cones-tag-${li}`} k={ramp(f, mAt + li * 4 + 4, mAt + li * 4 + 12, EASE.out)} bg={l.kind === 'good' ? E.good : E.bad} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
