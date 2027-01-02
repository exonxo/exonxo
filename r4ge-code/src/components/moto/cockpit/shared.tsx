import React from 'react';
import {INK} from '../ink';
import {CockpitBike, CockpitProps, defaultGear, defaultRpm, lampBlink} from './types';
import {Grip, HAND_LOOKS, Hand, LeverSet, squeezeParts, SwitchPod} from './Hand';

export type Resolved = {
  speed: number; rpm: number; gear: number | 'N'; fuel: number; time: string; trip: number;
  left: boolean; right: boolean; neutral: boolean; abs: boolean; highBeam: boolean;
  brake: number; clutch: number; steer: number; frame: number; dist: number; hands: boolean; mirrors: boolean;
};

export const resolve = (bike: CockpitBike, p: CockpitProps): Resolved => {
  const speed = Math.max(0, p.speed ?? 60);
  const gear = p.gear ?? defaultGear(bike, speed);
  const frame = p.frame ?? 0;
  const on = lampBlink(frame);
  // a small steady flutter so the rev bar is alive, never a jump
  const rpm = (p.rpm ?? defaultRpm(bike, speed, gear)) + 60 * Math.sin(frame * 0.9);
  return {
    speed, gear, rpm, frame,
    fuel: Math.max(0, Math.min(1, p.fuel ?? 0.7)),
    time: p.time ?? '9:14',
    trip: p.trip ?? 27.4,
    left: on && (p.indicator === 'left' || p.indicator === 'hazard'),
    right: on && (p.indicator === 'right' || p.indicator === 'hazard'),
    neutral: p.neutral ?? gear === 'N',
    abs: p.abs ?? false,
    highBeam: p.highBeam ?? false,
    brake: p.brakeSqueeze ?? 0,
    clutch: p.clutchPull ?? 0,
    steer: p.steer ?? 0,
    dist: p.dist ?? (frame * speed * 100000) / 3600 / 30,
    hands: p.hands ?? true,
    mirrors: p.mirrors ?? true,
  };
};

/** One hand station (bar control set + glove). `at` = grip centre of the RIGHT side; the left one is its mirror image. */
export const Station: React.FC<{side: 'left' | 'right'; at: [number, number]; rot: number; bike: CockpitBike; v: Resolved; metal: string; metalHi: string; barEnd: string}> = ({side, at, rot, bike, v, metal, metalHi, barEnd}) => {
  const k = side === 'right' ? v.brake : v.clutch;
  const t = `translate(${at[0]} ${at[1]}) rotate(${rot})`;
  return (
    <g transform={side === 'left' ? `translate(1080 0) scale(-1 1) ${t}` : t}>
      <LeverSet pull={squeezeParts(k).pull} brake={side === 'right'} metal={metal} metalHi={metalHi} />
      <Grip barEnd={barEnd} />
      <SwitchPod side={side} />
      {v.hands ? <Hand k={k} look={HAND_LOOKS[bike]} /> : null}
    </g>
  );
};

/** What a mirror shows: sky, trees, road running away behind, dashes moving with `dist`. Unit box -100..100 × -50..50. */
export const MirrorView: React.FC<{dist: number; id: string; flip?: boolean}> = ({dist, id, flip}) => {
  const ph = (((dist / 900) % 1) + 1) % 1;
  const q = (z: number, x: number): [number, number] => [-6 + (x * 62) / z, -8 + 60 / z];
  return (
    <g transform={flip ? 'scale(-1 1)' : undefined}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5C93CE" /><stop offset="1" stopColor="#C6DDEC" /></linearGradient>
      </defs>
      <rect x={-130} y={-90} width={260} height={84} fill={`url(#${id})`} />
      <rect x={-130} y={-8} width={260} height={110} fill="#4F8240" />
      <path d="M-130 -8 V-20 Q-108 -34 -88 -20 Q-66 -30 -48 -14 L-30 -8 Z M24 -8 Q36 -22 56 -16 Q78 -34 100 -20 L130 -26 V-8 Z" fill="#2F5C33" />
      <path d="M-9 -8 H-3 L170 110 H-120 Z" fill="#4A4D53" />
      <path d="M-9 -8 L-120 110 H-104 L-8 -8 Z" fill="#D9D8D0" />
      {[0, 1, 2, 3, 4].map((i) => {
        // dashes flow AWAY from the rider: z grows with distance travelled
        const z = 0.55 + (i + ph) * 0.9;
        const a = q(z, 0.62), b = q(z + 0.42, 0.62);
        const w = 5 / z, w2 = 5 / (z + 0.42);
        return <path key={i} d={`M${a[0]} ${a[1]} h${w} L${b[0] + w2} ${b[1]} h${-w2} Z`} fill="#F0EEE6" />;
      })}
      <path d="M-120 -60 L-64 -90 L10 90 L-60 90 Z" fill="#FFFFFF" opacity={0.13} />
    </g>
  );
};

/** Hose / cable: cased line with a thin sheen. */
export const Hose: React.FC<{d: string; w?: number; c?: string; hi?: string}> = ({d, w = 9, c = '#17181B', hi = '#34373D'}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={INK} strokeWidth={w + 6} /><path d={d} stroke={c} strokeWidth={w} />
    <path d={d} stroke={hi} strokeWidth={w * 0.26} transform={`translate(${-w * 0.16} ${-w * 0.2})`} />
  </g>
);

/** Hex-socket bolt head. */
export const Bolt: React.FC<{x: number; y: number; r?: number; c?: string}> = ({x, y, r = 8, c = '#3A3D43'}) => (
  <g><circle cx={x} cy={y} r={r} fill={c} stroke={INK} strokeWidth={3} />
    <path d={[0, 1, 2, 3, 4, 5].map((i) => `${i ? 'L' : 'M'}${(x + r * 0.45 * Math.cos((i * Math.PI) / 3)).toFixed(1)} ${(y + r * 0.45 * Math.sin((i * Math.PI) / 3)).toFixed(1)}`).join(' ') + ' Z'} fill="#0C0D0F" />
  </g>
);

/** Ignition barrel with the key in it (key pointing at ON). Kept dark: it sits just under the caption strip. */
export const Ignition: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={33} fill="#1B1D21" stroke={INK} strokeWidth={6} /><circle r={23} fill="#2C2F34" stroke={INK} strokeWidth={3} />
    <path d="M-14 -26 A30 30 0 0 1 14 -26" fill="none" stroke="#50555D" strokeWidth={3} />
    <path d="M-5 -16 H5 V6 H-5 Z" fill="#7B8089" stroke={INK} strokeWidth={3} />
    <path d="M-19 4 Q-19 0 -14 0 H14 Q19 0 19 4 L15 44 Q14 50 8 50 H-8 Q-14 50 -15 44 Z" fill="#141518" stroke={INK} strokeWidth={5} />
    <path d="M-11 8 L-8 40" stroke="#33363C" strokeWidth={4} strokeLinecap="round" /><circle cy={39} r={5} fill="none" stroke="#565B63" strokeWidth={3} />
  </g>
);
