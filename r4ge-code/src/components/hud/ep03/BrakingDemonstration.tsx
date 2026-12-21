import React, {useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {EASE, ramp} from '../../../lib/anim';
import {CAPTAIN, RiderLook} from '../../characters/looks';
import {BikeVariant} from '../../moto/geometry';
import {svgId} from '../metrics';
import {E, Tag, VerdictMark, popK} from './common';
import {PadSurface, PaintLine, StopBox, TopBike, padShadow} from './topdown';

/**
 * DRILL 03, overhead: two straight low-speed lanes side by side, DRY PAVEMENT (left) and FIRM DIRT
 * (right). Each: start line → bike rolls up at walking pace → BRAKE line → braking zone (striped)
 * → stop box. Both bikes start braking at the same line with the same smooth squeeze; the dirt
 * bike needs a visibly LONGER zone (qualitative, no numbers). Both stop upright, brake light on
 * while braking, ✓ when stopped. A bracket on the dirt lane marks the extra room (+ optional note).
 *
 * Beats (LOCAL frames): at = pad, lines + boxes paint in; rideAt (default at+16) bikes roll;
 * brakeAt (default rideAt+30) both reach the BRAKE line and squeeze; they stop at
 * brakingTiming(rideAt, brakeAt).{pavedStop, dirtStop} (≈ brakeAt+34 / +61 with the defaults);
 * ✓ marks land there; the extra-room bracket at dirtStop+6. exitAt fades.
 * Panel 936×1000 at (72, 270) → ends 1270.
 */
const PW = 936;
const PH = 1000;
const START_C = 890; // bike centre at start
const BRAKE_C = 640; // bike centre when braking starts
const D_PAVED = 190;
const D_DIRT = 340;
const FRONT = 108; // centre → front tyre (px at BIKE_S)
const BIKE_S = 1.05;

export const brakingTiming = (rideAt: number, brakeAt: number) => {
  const v = speed(rideAt, brakeAt);
  return {v, pavedStop: Math.round(brakeAt + (2 * D_PAVED) / v), dirtStop: Math.round(brakeAt + (2 * D_DIRT) / v)};
};

const speed = (rideAt: number, brakeAt: number) => (START_C - BRAKE_C) / Math.max(1, brakeAt - rideAt - 5);

const posAt = (f: number, rideAt: number, brakeAt: number, d: number) => {
  const v = speed(rideAt, brakeAt);
  if (f <= rideAt) return {y: START_C, braking: false, stopped: false};
  if (f <= brakeAt) {
    // soft roll-off over the first 10 f, then a steady walking pace
    const t = f - rideAt;
    const g = t < 10 ? (t * t) / 20 : t - 5;
    return {y: START_C - v * g, braking: false, stopped: false};
  }
  const T = (2 * d) / v;
  const tau = Math.min(T, f - brakeAt);
  const y = BRAKE_C - (v * tau - (v * tau * tau) / (2 * T));
  return {y, braking: f - brakeAt < T + 10, stopped: f - brakeAt >= T};
};

export const BrakingDemonstration: React.FC<{
  frame: number;
  at?: number;
  rideAt?: number;
  brakeAt?: number;
  exitAt?: number;
  labels?: [string, string];
  note?: string;
  bike?: {variant: BikeVariant; livery?: string; look: RiderLook | null};
  x?: number;
  y?: number;
  scale?: number;
}> = ({frame: f, at = 0, rideAt, brakeAt, exitAt, labels = ['DRY PAVEMENT', 'FIRM DIRT'], note, bike = {variant: 'ronin', look: CAPTAIN}, x = 72, y = 270, scale = 1}) => {
  const uid = svgId(useId(), 'brk');
  if (f < at) return null;
  const out = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 9, EASE.in);
  if (out >= 1) return null;
  const rAt = rideAt ?? at + 16;
  const bAt = brakeAt ?? rAt + 30;
  const {pavedStop, dirtStop} = brakingTiming(rAt, bAt);
  const inK = ramp(f, at, at + 10, EASE.out);
  const paintK = ramp(f, at + 3, at + 12, EASE.out);
  const lanes = [
    {cx: 236, d: D_PAVED, stopAt: pavedStop},
    {cx: 700, d: D_DIRT, stopAt: dirtStop},
  ];
  const brakeY = BRAKE_C - FRONT;
  const extraK = ramp(f, dirtStop + 6, dirtStop + 16, EASE.out);
  const pavedFront = BRAKE_C - D_PAVED - FRONT;
  const dirtFront = BRAKE_C - D_DIRT - FRONT;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 1 - out}}>
      <div style={{position: 'absolute', left: x, top: y, width: PW, height: PH, transformOrigin: '0 0', transform: `translateY(${((1 - inK) * 40).toFixed(1)}px) scale(${scale})`, opacity: inK}}>
        <div style={{position: 'absolute', inset: 0, ...padShadow}} />
        <svg width={PW} height={PH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <defs>
            <clipPath id={uid + 'L'}>
              <rect x={0} y={0} width={PW / 2} height={PH} />
            </clipPath>
            <clipPath id={uid + 'R'}>
              <rect x={PW / 2} y={0} width={PW / 2} height={PH} />
            </clipPath>
            <pattern id={uid + 'st'} width={26} height={26} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width={12} height={26} fill="#FFFFFF" opacity={0.16} />
            </pattern>
          </defs>
          <g clipPath={`url(#${uid}L)`}>
            <PadSurface w={PW} h={PH} surface="paved" seed={21} />
          </g>
          <g clipPath={`url(#${uid}R)`}>
            <PadSurface w={PW} h={PH} surface="dirt" seed={22} />
          </g>
          <line x1={PW / 2} x2={PW / 2} y1={0} y2={PH} stroke={E.ink} strokeWidth={4} opacity={0.5} />
          {lanes.map((l, i) => {
            const p = posAt(f, rAt, bAt, l.d);
            const stopFront = BRAKE_C - l.d - FRONT;
            const zoneK = ramp(f, bAt, l.stopAt, EASE.out);
            const zoneTop = brakeY - (brakeY - stopFront) * zoneK;
            const w = 120;
            return (
              <g key={i} opacity={paintK}>
                {/* start line */}
                <PaintLine x0={l.cx - w} x1={l.cx + w} y={START_C - FRONT + 8} w={10} />
                {/* braking zone fill (grows with the stop), drawn under the BRAKE line */}
                <rect x={l.cx - w} y={zoneTop} width={2 * w} height={brakeY - zoneTop} fill={`url(#${uid}st)`} />
                <rect x={l.cx - w} y={zoneTop} width={2 * w} height={brakeY - zoneTop} fill={E.paper} opacity={0.08} />
                {/* BRAKE line */}
                <PaintLine x0={l.cx - w} x1={l.cx + w} y={brakeY} w={8} color={E.cone} dash="22 10" />
                {/* stop box around the stopped bike */}
                <StopBox x={l.cx - 96} y={stopFront - 20} w={192} h={258} />
                <TopBike x={l.cx} y={p.y} s={BIKE_S} variant={bike.variant} livery={bike.livery} look={bike.look} frame={f} brakeLight={p.braking} />
                <VerdictMark x={l.cx - 148} y={stopFront + 40} r={36} kind="good" k={popK(f, l.stopAt + 2, 10)} />
              </g>
            );
          })}
          {/* extra room on dirt: dashed reference from the pavement stop across + bracket */}
          {extraK > 0 ? (
            <g opacity={extraK}>
              <line x1={236 + 120} x2={700 + 120} y1={pavedFront} y2={pavedFront} stroke="#FFFFFF" strokeWidth={4} strokeDasharray="10 10" />
              <line x1={700 - 120} x2={700 + 120} y1={dirtFront} y2={dirtFront} stroke="#FFFFFF" strokeWidth={4} />
              <g transform={`translate(${700 + 150} 0)`}>
                <path d={`M0 ${pavedFront - 4} L0 ${pavedFront - (pavedFront - dirtFront) * extraK + 4}`} stroke={E.ink} strokeWidth={12} strokeLinecap="round" />
                <path d={`M0 ${pavedFront - 4} L0 ${pavedFront - (pavedFront - dirtFront) * extraK + 4}`} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" />
                <path d={`M-11 ${dirtFront + 14} L0 ${dirtFront + 2} L11 ${dirtFront + 14}`} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={extraK > 0.95 ? 1 : 0} />
                <path d={`M-11 ${pavedFront - 14} L0 ${pavedFront - 2} L11 ${pavedFront - 14}`} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </g>
          ) : null}
        </svg>
        {lanes.map((l, i) => (
          <Tag key={i} text={labels[i]} x={l.cx} y={54} size={30} rc={`brake-lane-${i}`} k={ramp(f, at + 6 + i * 3, at + 14 + i * 3, EASE.out)} />
        ))}
        {note ? <Tag text={note} x={700} y={dirtFront - 66} size={28} rc="brake-note" k={extraK} bg={E.ink} color={E.paper} /> : null}
      </div>
    </AbsoluteFill>
  );
};
