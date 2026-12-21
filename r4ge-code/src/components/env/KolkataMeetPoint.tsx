import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONTS} from '../../brand/tokens';
import {hash} from '../../lib/anim';
import {H, VGrad, W, mix, rnd, useSvgId} from './common';
import {AmbassadorTaxi, Pigeon, PigeonFlying, SKIES, Shutter, SkyGrad, SoftCloud2, Streak2, Sun, TramPole, TridentLamp, f1, groundScale, mixStops} from './kit2';

/**
 * KOLKATA MEET POINT — Sunday dawn on a North-Kolkata street corner (Ep02 scene 1–2).
 * Camera looks across a tram street at a row of old balconied houses (green louvred shutters,
 * cast-iron balconies, parapets, a rounded corner house with a little turret), ground-floor
 * shops still shuttered (MAA TARA TEA STALL with benches stacked, a sweet shop), a yellow
 * Ambassador-style taxi parked on the far side, tram tracks in granite setts, overhead tram
 * wires, a blue-and-white "trident" street lamp, pigeons. A side lane opens to the sunrise.
 *
 * Riders + bikes stand on the near half of the road (calm asphalt, y ≈ 1240–1580), which is
 * also the caption band, so the art there is deliberately quiet. Use MEETPOINT.scaleAt(y) for
 * any depth; the suggested slots are tuned for 6 bikes (side view, facing right) + 6 riders.
 *
 * time: 'dawn' (6:00–6:05, soft warm sky, lamp on, facades in cool shade) or 'sunrise'
 * (6:45, brighter, sun up in the lane, warm light on the upper floors). `light` (0..1) blends
 * continuously for time-skip beats; `lampOffAt` makes the lamp flicker off at that frame.
 */
const HORIZON = 900;
const CAM_H = 210;
const scaleAt = groundScale(HORIZON, CAM_H);

export const MEETPOINT = {
  /** eye-level line + camera height (cm): pxPerCm at ground y = (y - horizonY) / camH */
  horizonY: HORIZON,
  camH: CAM_H,
  scaleAt,
  /** main ground line for a single row of bikes / riders */
  groundY: 1460,
  pxPerCm: scaleAt(1460), // ≈ 2.67
  /** back row (bikes parked one bike-width behind) */
  backY: 1340,
  backPxPerCm: scaleAt(1340), // ≈ 2.10
  /** near-pavement kerb line (riders can stand up to here) */
  kerbY: 1580,
  /** road band reserved for the cast */
  castBand: {y0: 1240, y1: 1580},
  /**
   * Suggested parked-bike slots (rear-axle ground point, facing right), back row first (draw
   * in this order). s = px/cm.
   */
  bikeSlots: [
    {x: -40, y: 1340, s: scaleAt(1340)},
    {x: 380, y: 1340, s: scaleAt(1340)},
    {x: 800, y: 1340, s: scaleAt(1340)},
    {x: 60, y: 1460, s: scaleAt(1460)},
    {x: 560, y: 1460, s: scaleAt(1460)},
    {x: 1060, y: 1460, s: scaleAt(1460)},
  ],
  /** Suggested standing spots (origin between the feet), left to right, on the near road edge. */
  riderSlots: [120, 280, 440, 600, 760, 920].map((x, i) => ({x, y: 1520 + (i % 2) * 24, s: scaleAt(1520 + (i % 2) * 24)})),
  /** the yellow taxi (rear-axle ground point; it faces LEFT), for scenes that want to reference it */
  taxi: {x: 560, y: 1086, s: scaleAt(1086)},
  /** the street lamp's lantern cluster (px) */
  lamp: {x: 236, y: 676},
} as const;

type Pal = {wall: string; trim: string; shutter: string; rail: string};

/** Louvred (khorkhori) window, px; arched top optional. */
const Window: React.FC<{x: number; y: number; w: number; h: number; pal: Pal; arch?: boolean; open?: number; seed: number; lit?: number}> = ({x, y, w, h, pal, arch, open = 0, seed, lit = 0}) => {
  const r = arch ? w / 2 : 0;
  const frame = mix(pal.trim, '#FFFFFF', 0.1);
  const louvre = pal.shutter;
  const lines = Math.max(3, Math.floor((h - r) / 5));
  const leaf = (lx: number, lw: number, k: number) => (
    <g key={k}>
      <rect x={lx} y={y + r} width={lw} height={h - r} fill={louvre} />
      {Array.from({length: lines}).map((_, i) => (
        <rect key={i} x={lx + 1} y={y + r + (i + 0.6) * ((h - r) / lines)} width={lw - 2} height={1.1} fill="#000" opacity={0.22} />
      ))}
      <rect x={lx + lw - 1.5} y={y + r} width={1.5} height={h - r} fill="#000" opacity={0.2} />
    </g>
  );
  return (
    <g>
      {/* surround */}
      {arch ? (
        <path d={`M ${x - 4} ${y + h + 3} L ${x - 4} ${y + r} A ${r + 4} ${r + 4} 0 0 1 ${x + w + 4} ${y + r} L ${x + w + 4} ${y + h + 3} Z`} fill={frame} />
      ) : (
        <g>
          <rect x={x - 4} y={y - 4} width={w + 8} height={h + 7} fill={frame} />
          <rect x={x - 8} y={y - 10} width={w + 16} height={6} fill={frame} />
          <rect x={x - 8} y={y - 4} width={w + 16} height={3} fill="#000" opacity={0.15} />
        </g>
      )}
      {/* dark interior */}
      {arch ? (
        <path d={`M ${x} ${y + h} L ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} L ${x + w} ${y + h} Z`} fill={mix('#2A2F36', '#FFC873', lit)} />
      ) : (
        <rect x={x} y={y} width={w} height={h} fill={mix('#2A2F36', '#FFC873', lit)} />
      )}
      {arch && (
        <g>
          {/* fanlight */}
          <path d={`M ${x} ${y + r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} Z`} fill={mix(pal.shutter, '#CFE3F0', 0.55)} />
          {[0.25, 0.5, 0.75].map((t) => (
            <line key={t} x1={x + w / 2} y1={y + r} x2={x + w / 2 + Math.cos(Math.PI * (1 + t)) * r} y2={y + r + Math.sin(Math.PI * (1 + t)) * r} stroke={frame} strokeWidth={1.2} />
          ))}
        </g>
      )}
      {/* shutters: closed, or folded open to the sides */}
      {open < 0.5 ? (
        <g>
          {leaf(x, w / 2, 0)}
          {leaf(x + w / 2, w / 2, 1)}
        </g>
      ) : (
        <g>
          {leaf(x - w * 0.28, w * 0.26, 0)}
          {leaf(x + w * 1.02, w * 0.26, 1)}
          <rect x={x + w * 0.1} y={y + r + 4} width={w * 0.8} height={(h - r) * 0.5} fill="#FFFFFF" opacity={0.08} />
          {/* window grille */}
          {Array.from({length: 4}).map((_, i) => (
            <rect key={i} x={x + ((i + 1) * w) / 5} y={y + r} width={1.4} height={h - r} fill="#1E2328" opacity={0.6} />
          ))}
        </g>
      )}
      {hash(seed) > 0.6 && <rect x={x} y={y + h - 3} width={w} height={3} fill="#000" opacity={0.2} />}
    </g>
  );
};

/** Cast-iron balcony across [x, x+w], slab at y. */
const Balcony: React.FC<{x: number; w: number; y: number; h: number; pal: Pal; seed: number}> = ({x, w, y, h, pal, seed}) => {
  const n = Math.floor(w / 9);
  return (
    <g>
      {/* slab + brackets */}
      <rect x={x - 6} y={y} width={w + 12} height={7} fill={mix(pal.trim, '#000000', 0.06)} />
      <rect x={x - 6} y={y + 7} width={w + 12} height={9} fill="#000" opacity={0.16} />
      {Array.from({length: Math.max(2, Math.floor(w / 60))}).map((_, i, a) => (
        <path key={i} d={`M ${x + (i / (a.length - 1)) * w - 3} ${y + 7} l 6 0 l -2 14 l -2 0 Z`} fill={mix(pal.trim, '#000000', 0.2)} />
      ))}
      {/* railing */}
      <rect x={x - 4} y={y - h} width={w + 8} height={3} fill={pal.rail} />
      <rect x={x - 4} y={y - 6} width={w + 8} height={2} fill={pal.rail} />
      {Array.from({length: n}).map((_, i) => (
        <g key={i}>
          <rect x={x + i * 9 + 3} y={y - h} width={1.4} height={h} fill={pal.rail} />
          {i % 2 === 0 && <path d={`M ${x + i * 9 + 3.7} ${y - h + 4} q 4.5 5 9 0`} stroke={pal.rail} strokeWidth={1.1} fill="none" />}
        </g>
      ))}
      <rect x={x - 4} y={y - h} width={w + 8} height={1} fill="#FFFFFF" opacity={0.25} />
      {/* a couple of potted plants */}
      {rnd(seed) > 0.3 && (
        <g transform={`translate(${x + w * (0.15 + 0.6 * rnd(seed + 1))} ${y})`}>
          <path d="M -6 0 L -5 -9 L 5 -9 L 6 0 Z" fill="#B0603C" />
          <circle cx={-3} cy={-13} r={5} fill="#4E8A3E" />
          <circle cx={3} cy={-15} r={5.5} fill="#5E9A48" />
          <circle cx={0} cy={-19} r={4} fill="#6FA852" />
        </g>
      )}
    </g>
  );
};

/** Clothes drying on a line across a balcony. */
const Laundry: React.FC<{x: number; y: number; w: number; frame: number}> = ({x, y, w, frame}) => {
  const items = [
    {dx: 0.08, c: '#C8342B', wd: 18, h: 26},
    {dx: 0.3, c: '#F4F2EC', wd: 22, h: 30},
    {dx: 0.52, c: '#3D6FB6', wd: 20, h: 22},
    {dx: 0.72, c: '#E7B23A', wd: 14, h: 34},
  ];
  return (
    <g>
      <path d={`M ${x} ${y} Q ${x + w / 2} ${y + 6} ${x + w} ${y}`} stroke="#3A3A3A" strokeWidth={1} fill="none" />
      {items.map((it, i) => {
        const sway = Math.sin(frame * 0.06 + i * 1.7) * 2;
        const ix = x + it.dx * w;
        return (
          <g key={i}>
            <path d={`M ${ix} ${y + 2} L ${ix + it.wd} ${y + 3} L ${ix + it.wd + sway} ${y + it.h} L ${ix + sway} ${y + it.h - 1} Z`} fill={it.c} />
            <path d={`M ${ix} ${y + 2} L ${ix + it.wd * 0.4} ${y + 2.5} L ${ix + it.wd * 0.4 + sway} ${y + it.h} L ${ix + sway} ${y + it.h - 1} Z`} fill="#000" opacity={0.12} />
            {i === 0 && <path d={`M ${ix + 2} ${y + 10} L ${ix + it.wd - 2} ${y + 11} M ${ix + 2 + sway * 0.5} ${y + 18} L ${ix + it.wd - 2 + sway * 0.5} ${y + 19}`} stroke="#F4F2EC" strokeWidth={1.4} opacity={0.8} />}
          </g>
        );
      })}
    </g>
  );
};

/** Parapet with balusters + cornice; top of the facade at y. */
const Parapet: React.FC<{x: number; w: number; y: number; pal: Pal}> = ({x, w, y, pal}) => {
  const n = Math.floor((w - 20) / 12);
  return (
    <g>
      <rect x={x - 6} y={y} width={w + 12} height={8} fill={pal.trim} />
      {Array.from({length: n}).map((_, i) => (
        <path key={i} d={`M ${x + 14 + i * 12} ${y + 8} q -4 8 0 14 q 4 -6 0 -14 Z M ${x + 11 + i * 12} ${y + 8} l 6 0 l 0 16 l -6 0 Z`} fill={pal.trim} opacity={0.9} />
      ))}
      <rect x={x - 6} y={y + 24} width={w + 12} height={6} fill={pal.trim} />
      <rect x={x - 10} y={y + 30} width={w + 20} height={8} fill={mix(pal.trim, '#000000', 0.08)} />
      <rect x={x - 10} y={y + 38} width={w + 20} height={8} fill="#000" opacity={0.16} />
      {/* piers */}
      {[0, 1].map((k) => (
        <rect key={k} x={x - 6 + k * (w + 2)} y={y - 8} width={10} height={38} fill={pal.trim} />
      ))}
    </g>
  );
};

type FacadeSpec = {x: number; w: number; floors: number; gf: number; fh: number; pal: Pal; seed: number; arch?: boolean; balcony?: number[]; laundry?: boolean; ac?: boolean};

/** One North-Kolkata house front, base at `base`. */
const Facade: React.FC<{spec: FacadeSpec; base: number; frame: number; light: number}> = ({spec, base, frame, light}) => {
  const {x, w, floors, gf, fh, pal, seed, arch, balcony = [1], laundry, ac} = spec;
  const top = base - gf - floors * fh;
  const bays = Math.max(2, Math.round(w / 74));
  const bayW = w / bays;
  return (
    <g>
      <rect x={x} y={top} width={w} height={base - top} fill={pal.wall} />
      {/* soft vertical weathering (subtle) + warm upper light */}
      {Array.from({length: bays}).map((_, i) =>
        rnd(seed + i * 2.2) > 0.65 ? <rect key={i} x={x + i * bayW + bayW * 0.7} y={top + 30} width={bayW * 0.18} height={(base - top) * 0.5} fill="#000" opacity={0.035} /> : null,
      )}
      {/* floor bands + windows */}
      {Array.from({length: floors}).map((_, fi) => {
        const yb = base - gf - fi * fh; // floor line
        const wy = yb - fh + fh * 0.2;
        const wh = fh * 0.62;
        return (
          <g key={fi}>
            <rect x={x - 3} y={yb - 6} width={w + 6} height={6} fill={pal.trim} />
            <rect x={x - 3} y={yb} width={w + 6} height={6} fill="#000" opacity={0.12} />
            {Array.from({length: bays}).map((_, bi) => {
              const ww = bayW * 0.44;
              const wx = x + bi * bayW + (bayW - ww) / 2;
              const s = seed + fi * 13 + bi * 3;
              return <Window key={bi} x={wx} y={wy} w={ww} h={wh} pal={pal} arch={arch} open={rnd(s * 1.7) > 0.72 ? 1 : 0} seed={s} lit={rnd(s * 2.9) > 0.86 ? 0.55 * (1 - light) : 0} />;
            })}
            {balcony.includes(fi + 1) && <Balcony x={x + bayW * 0.25} w={w - bayW * 0.5} y={yb - 6} h={fh * 0.3} pal={pal} seed={seed + fi} />}
            {laundry && fi === 0 && <Laundry x={x + bayW * 0.3} y={yb - fh * 0.62} w={w - bayW * 0.6} frame={frame} />}
          </g>
        );
      })}
      {ac && (
        <g transform={`translate(${x + bayW * 1.5 - 18} ${base - gf - fh * 1.9})`}>
          <rect x={0} y={0} width={36} height={24} rx={2} fill="#E4E7EA" />
          <circle cx={13} cy={12} r={8} fill="#B5BCC3" />
          <rect x={26} y={4} width={6} height={16} fill="#C9CED3" />
        </g>
      )}
      <Parapet x={x} w={w} y={top - 46} pal={pal} />
      {/* ground floor: plinth band */}
      <rect x={x} y={base - gf} width={w} height={gf} fill={mix(pal.wall, '#000000', 0.06)} />
      <rect x={x - 3} y={base - gf - 4} width={w + 6} height={8} fill={pal.trim} />
      <rect x={x} y={base - 10} width={w} height={10} fill={mix(pal.wall, '#000000', 0.25)} />
      {/* key light: right edge lit, left edge in shade */}
      <rect x={x} y={top - 46} width={10} height={base - top + 46} fill="#000" opacity={0.1} />
      <rect x={x + w - 6} y={top - 46} width={6} height={base - top + 46} fill="#FFE9C4" opacity={0.18 + 0.2 * light} />
    </g>
  );
};

/** Hand-painted shop board (Bengali + English). */
const ShopBoard: React.FC<{x: number; y: number; w: number; h: number; bg: string; ink: string; bn: string; en: string}> = ({x, y, w, h, bg, ink, bn, en}) => (
  <g>
    <rect x={x + 3} y={y + 4} width={w} height={h} rx={3} fill="#000" opacity={0.18} />
    <rect x={x} y={y} width={w} height={h} rx={3} fill={bg} />
    <rect x={x + 4} y={y + 4} width={w - 8} height={h - 8} rx={2} fill="none" stroke={ink} strokeWidth={1.5} opacity={0.6} />
    <text x={x + w / 2} y={y + h * 0.5} textAnchor="middle" fontFamily="FreeSans, Inter, sans-serif" fontWeight={700} fontSize={h * 0.36} fill={ink}>{bn}</text>
    <text x={x + w / 2} y={y + h * 0.84} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={h * 0.22} letterSpacing={1.5} fill={ink}>{en}</text>
  </g>
);

/** Closed tea stall front: benches stacked, covered clay oven, crate of clay cups, kettle. px, ground (x,y), s = px/cm. */
const ClosedStallProps: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => {
  const wood = '#8A5A36';
  const woodD = '#5E3B22';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={60} cy={0} rx={150} ry={8} fill="#101820" opacity={0.25} />
      {/* bench */}
      <rect x={-60} y={-45} width={190} height={8} fill={wood} />
      <rect x={-50} y={-37} width={7} height={37} fill={woodD} />
      <rect x={112} y={-37} width={7} height={37} fill={woodD} />
      {/* second bench upside down on top */}
      <rect x={-56} y={-53} width={182} height={8} fill={mix(wood, '#FFFFFF', 0.1)} />
      <rect x={-46} y={-90} width={7} height={37} fill={woodD} />
      <rect x={106} y={-90} width={7} height={37} fill={woodD} />
      {/* covered clay chulha */}
      <g transform="translate(180 0)">
        <path d="M -30 0 L -26 -42 L 26 -42 L 30 0 Z" fill="#B66A43" />
        <path d="M -30 0 L -26 -42 L -12 -42 L -14 0 Z" fill="#000" opacity={0.15} />
        <path d="M -34 -42 Q 0 -62 34 -42 Z" fill="#7C8A9A" />
        <ellipse cx={0} cy={-14} rx={9} ry={11} fill="#3A2A22" />
      </g>
      {/* crate of clay cups (bhaar) */}
      <g transform="translate(-110 0)">
        <rect x={-34} y={-30} width={68} height={30} fill="#A9875E" />
        {[-24, -8, 8, 24].map((cx) => (
          <path key={cx} d={`M ${cx - 7} -30 L ${cx - 5} -42 L ${cx + 5} -42 L ${cx + 7} -30 Z`} fill="#B5643C" />
        ))}
        {[-16, 0, 16].map((cx) => (
          <path key={cx} d={`M ${cx - 7} -42 L ${cx - 5} -54 L ${cx + 5} -54 L ${cx + 7} -42 Z`} fill="#C27348" />
        ))}
        <rect x={-34} y={-18} width={68} height={3} fill="#000" opacity={0.15} />
      </g>
      {/* big aluminium kettle on the bench */}
      <g transform="translate(40 -53)">
        <path d="M -22 0 Q -26 -30 0 -32 Q 26 -30 22 0 Z" fill="#C5CBD0" />
        <path d="M -22 0 Q -26 -30 0 -32 L 0 0 Z" fill="#000" opacity={0.1} />
        <path d="M 20 -18 L 36 -32" stroke="#AEB5BB" strokeWidth={5} strokeLinecap="round" />
        <path d="M -14 -30 Q 0 -48 14 -30" stroke="#8D949A" strokeWidth={3} fill="none" />
      </g>
    </g>
  );
};

export const KolkataMeetPoint: React.FC<{
  frame: number;
  time?: 'dawn' | 'sunrise';
  /** 0 = dawn … 1 = sunrise; overrides `time` for smooth time-skips */
  light?: number;
  /** frame at which the street lamp flickers off (default: on at dawn, off at sunrise) */
  lampOffAt?: number;
  /** hide the parked taxi */
  noTaxi?: boolean;
  children?: React.ReactNode;
}> = ({frame, time = 'dawn', light: lightProp, lampOffAt, noTaxi, children}) => {
  const id = useSvgId('kmp');
  const light = Math.max(0, Math.min(1, lightProp ?? (time === 'sunrise' ? 1 : 0)));
  const stops = mixStops(SKIES.dawn, SKIES.sunrise, light);
  // lamp: on at dawn; flicker then off at lampOffAt
  let lamp = 1 - light;
  if (lampOffAt !== undefined) {
    const t = frame - lampOffAt;
    lamp = t < 0 ? 1 : t < 8 ? ([1, 0.2, 0.9, 0.1, 0.6, 0, 0.3, 0][t] ?? 0) : 0;
  }
  const base = 1010; // building base line
  const shade = 0.28 * (1 - light) + 0.06; // cool shade on the facades
  const sunY = 760 - light * 300;

  const pals: Record<string, Pal> = {
    ochre: {wall: '#E2B86C', trim: '#F3EAD8', shutter: '#3E7A5C', rail: '#24302C'},
    red: {wall: '#B95A44', trim: '#F1E6D6', shutter: '#3B6E58', rail: '#22282A'},
    green: {wall: '#9FC1A6', trim: '#F4F1E8', shutter: '#2F6A58', rail: '#22302C'},
    pink: {wall: '#E3AE9E', trim: '#F6EEE4', shutter: '#3C7462', rail: '#2A2A2E'},
    blue: {wall: '#BFD3E2', trim: '#FFFFFF', shutter: '#2C6FC4', rail: '#1F2C3A'},
  };
  const fh = 150;
  const gf = 178;
  const left: FacadeSpec = {x: -20, w: 330, floors: 2, gf, fh, pal: pals.red, seed: 3, arch: true, balcony: [1], laundry: true};
  const mid: FacadeSpec = {x: 310, w: 316, floors: 3, gf, fh, pal: pals.ochre, seed: 11, balcony: [1, 2], ac: true};
  const corner: FacadeSpec = {x: 776, w: 330, floors: 3, gf, fh, pal: pals.green, seed: 19, arch: true, balcony: [1]};
  const cornerTop = base - gf - 3 * fh;

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <SkyGrad id={`${id}-sky`} stops={stops} y1={1000} />
          <filter id={`${id}-blurC`} x="-50%" y="-150%" width="200%" height="400%">
            <feGaussianBlur stdDeviation={9} />
          </filter>
          <filter id={`${id}-blurS`} x="-30%" y="-600%" width="160%" height="1300%">
            <feGaussianBlur stdDeviation="22 6" />
          </filter>
          <filter id={`${id}-soft`} x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
          <VGrad id={`${id}-road`} stops={[[0, '#5A5E65'], [0.35, '#474B52'], [1, '#34373D']]} />
          <VGrad id={`${id}-lane`} stops={[[0, mix('#F7D7A8', '#FFFFFF', light * 0.4), 0.0], [0.5, '#FFE2B4', 0.35 + 0.2 * light], [1, '#FFE2B4', 0]]} />
          <VGrad id={`${id}-pave`} stops={[[0, '#B9B4AA'], [1, '#9D988E']]} />
          <VGrad id={`${id}-turret`} x2={1} y2={0} stops={[[0, mix(pals.green.wall, '#000000', 0.22)], [0.6, pals.green.wall], [1, mix(pals.green.wall, '#FFFFFF', 0.2)]]} />
          <VGrad id={`${id}-shadeTop`} stops={[[0, '#33507A', 0], [1, '#33507A', 1]]} />
          <clipPath id={`${id}-bld`}>
            <rect x={-30} y={base - gf - 2 * fh - 8} width={346} height={2 * fh + gf + 8} />
            <rect x={304} y={base - gf - 3 * fh - 8} width={328} height={3 * fh + gf + 8} />
            <rect x={612} y={640} width={104} height={base - 640} />
            <rect x={700} y={700} width={90} height={base - 700} />
            <rect x={712} y={base - gf - 3 * fh - 36} width={86} height={3 * fh + gf + 36} />
            <rect x={770} y={base - gf - 3 * fh - 8} width={336} height={3 * fh + gf + 8} />
          </clipPath>
          <linearGradient id={`${id}-warm`} x1={0} y1={0} x2={1} y2={0}>
            <stop offset={0} stopColor="#FFB86A" stopOpacity={0} />
            <stop offset={0.7} stopColor="#FFB86A" stopOpacity={0.22 * light + 0.08} />
            <stop offset={1} stopColor="#FFD9A0" stopOpacity={0.3 * light + 0.1} />
          </linearGradient>
        </defs>

        {/* SKY ----------------------------------------------------------------- */}
        <rect width={W} height={1040} fill={`url(#${id}-sky)`} />
        <Sun id={`${id}-sun`} x={700} y={sunY} r={light > 0.15 ? 54 * light : 0} glow={520} glowColor={mix('#FFD1A0', '#FFF4DC', light)} glowOpacity={0.55 + 0.25 * light} />
        <Streak2 x={(260 - frame * 0.2) % 1400} y={300} w={520} filter={`url(#${id}-blurS)`} color={mix('#FFE2CF', '#FFFFFF', light)} opacity={0.5} />
        <Streak2 x={820 - frame * 0.15} y={190} w={400} filter={`url(#${id}-blurS)`} color={mix('#FFD8C2', '#FFFFFF', light)} opacity={0.4} />
        <SoftCloud2 x={160 - frame * 0.22} y={380} w={260} seed={4} filter={`url(#${id}-blurC)`} fill={mix('#FFE6D6', '#FFFFFF', light)} base={mix('#E9BFB4', '#E3EDF7', light)} opacity={0.8} />
        {/* birds far off */}
        {[0, 1, 2].map((i) => {
          const bx = 520 + i * 38 + frame * 0.9;
          const by = 330 + i * 14 + Math.sin(frame * 0.05 + i) * 6;
          const fl = Math.sin(frame * 0.5 + i * 2) * 5;
          return <path key={i} d={`M ${bx - 9} ${by + fl} Q ${bx - 4} ${by - 4} ${bx} ${by} Q ${bx + 4} ${by - 4} ${bx + 9} ${by + fl}`} stroke="#3B4656" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.6} />;
        })}

        {/* SIDE LANE (the corner) ----------------------------------------------- */}
        <g>
          {/* far houses down the lane, hazy */}
          <rect x={620} y={640} width={90} height={base - 640} fill={mix('#D8B48A', '#C9D6E6', 0.45)} />
          <rect x={700} y={700} width={90} height={base - 700} fill={mix('#C9A0A0', '#C9D6E6', 0.4)} />
          {[660, 720, 780, 840, 900].map((y) => (
            <g key={y}>
              <rect x={636} y={y} width={16} height={26} fill={mix('#3E7A5C', '#C9D6E6', 0.5)} />
              <rect x={676} y={y} width={16} height={26} fill={mix('#3E7A5C', '#C9D6E6', 0.5)} />
              {y > 720 && <rect x={720} y={y + 10} width={16} height={24} fill={mix('#3C6E58', '#C9D6E6', 0.45)} />}
              {y > 720 && <rect x={752} y={y + 10} width={16} height={24} fill={mix('#3C6E58', '#C9D6E6', 0.45)} />}
            </g>
          ))}
          <rect x={612} y={630} width={104} height={10} fill={mix('#F3EAD8', '#C9D6E6', 0.4)} />
          {/* warm morning light pouring down the lane */}
          <rect x={600} y={520} width={200} height={base - 520 + 60} fill={`url(#${id}-lane)`} />
          {/* lane floor */}
          <path d={`M 626 ${base} L 690 ${base - 30} L 760 ${base - 30} L 780 ${base} Z`} fill={mix('#8C8C88', '#D9C9B0', 0.3)} />
          {/* a coconut palm rising behind the corner */}
          <g transform="translate(700 760)">
            <path d="M -5 250 Q -2 120 6 0" stroke={mix('#8A7A64', '#C9D6E6', 0.3)} strokeWidth={9} fill="none" />
            {Array.from({length: 9}).map((_, i) => {
              const a = -Math.PI + (i / 8) * Math.PI + hash(i * 3.3) * 0.2;
              const L = 90 + hash(i) * 14;
              return <path key={i} d={`M 6 0 Q ${6 + Math.cos(a) * L * 0.6} ${Math.sin(a) * L * 0.5 - 20} ${6 + Math.cos(a) * L} ${Math.sin(a) * L * 0.4 + L * 0.35 * Math.abs(Math.cos(a))}`} stroke={mix(i % 2 ? '#4E8A3E' : '#3B6E36', '#C9D6E6', 0.25)} strokeWidth={9} fill="none" strokeLinecap="round" />;
            })}
          </g>
        </g>

        {/* HOUSES ---------------------------------------------------------------- */}
        <Facade spec={left} base={base} frame={frame} light={light} />
        <Facade spec={mid} base={base} frame={frame} light={light} />
        {/* corner house: rounded corner tower on its left */}
        <Facade spec={corner} base={base} frame={frame} light={light} />
        <g>
          <rect x={720} y={cornerTop - 30} width={70} height={base - cornerTop + 30} fill={`url(#${id}-turret)`} />
          {[0, 1, 2].map((fi) => {
            const yb = base - gf - fi * fh;
            return (
              <g key={fi}>
                <rect x={716} y={yb - 6} width={78} height={6} fill={pals.green.trim} />
                <rect x={716} y={yb} width={78} height={5} fill="#000" opacity={0.12} />
                <path d={`M 738 ${yb - 22} L 738 ${yb - fh + 38} A 14 14 0 0 1 766 ${yb - fh + 38} L 766 ${yb - 22} Z`} fill="#2A2F36" />
                <path d={`M 738 ${yb - 22} L 738 ${yb - fh + 52} L 766 ${yb - fh + 52} L 766 ${yb - 22} Z`} fill={pals.green.shutter} />
                {fi === 0 && (
                  <g>
                    <rect x={714} y={yb - 50} width={82} height={3} fill={pals.green.rail} />
                    {Array.from({length: 9}).map((_, i) => (
                      <rect key={i} x={717 + i * 9} y={yb - 50} width={1.4} height={44} fill={pals.green.rail} />
                    ))}
                  </g>
                )}
              </g>
            );
          })}
          {/* turret cap */}
          <rect x={712} y={cornerTop - 36} width={86} height={10} fill={pals.green.trim} />
          <path d={`M 722 ${cornerTop - 36} Q 755 ${cornerTop - 104} 788 ${cornerTop - 36} Z`} fill={mix(pals.green.trim, '#C9B9A0', 0.25)} />
          <path d={`M 755 ${cornerTop - 36} Q 770 ${cornerTop - 80} 788 ${cornerTop - 36} Z`} fill="#000" opacity={0.08} />
          <rect x={753} y={cornerTop - 122} width={4} height={22} fill="#6B6B6B" />
          <circle cx={755} cy={cornerTop - 124} r={4} fill="#8A8A8A" />
        </g>
        {/* cable bundles strung between houses (very Kolkata) */}
        {[[0, 760, 330, 770, 18], [300, 742, 640, 760, 24], [790, 770, 1080, 760, 16], [0, 804, 1080, 812, 30]].map(([x1, y1, x2, y2, sag], i) => (
          <path key={i} d={`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${y1 + sag} ${x2} ${y2}`} stroke="#22262B" strokeWidth={1.6} fill="none" opacity={0.75} />
        ))}

        {/* ground-floor shops (shuttered) */}
        <g>
          {/* left house: a closed sweet shop + a doorway */}
          <Shutter x={20} y={base - 140} w={170} h={136} color="#7FA0B8" seed={1} />
          <ShopBoard x={14} y={base - 176} w={182} h={36} bg="#F4E9C8" ink="#B3261E" bn="মিষ্টি" en="SWEETS" />
          <rect x={214} y={base - 150} width={70} height={150} fill="#4A3A2E" />
          <rect x={220} y={base - 144} width={28} height={140} fill="#6B4E36" />
          <rect x={250} y={base - 144} width={28} height={140} fill="#5E442E" />
          <rect x={208} y={base - 156} width={82} height={8} fill={pals.red.trim} />
          {/* middle house: MAA TARA TEA STALL */}
          <Shutter x={334} y={base - 140} w={270} h={136} color="#5E8C74" seed={2} />
          <ShopBoard x={330} y={base - 178} w={278} h={38} bg="#F2C230" ink="#9E1F1A" bn="মা তারা টি স্টল" en="MAA TARA TEA STALL" />
          <rect x={326} y={base - 140} width={10} height={140} fill="#6D6A63" />
          {/* corner house: shutter */}
          <Shutter x={808} y={base - 140} w={240} h={136} color="#C9CDD1" seed={3} />
          <rect x={800} y={base - 168} width={256} height={26} rx={3} fill="#2C6FC4" />
          <text x={928} y={base - 149} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={16} letterSpacing={2} fill="#FFFFFF">BHOWMICK HARDWARE</text>
        </g>

        {/* cool dawn shade on the houses + warm side light from the lane (clipped to the buildings) */}
        <g clipPath={`url(#${id}-bld)`}>
          <rect x={0} y={0} width={W} height={base} fill="#5A6E96" opacity={shade} style={{mixBlendMode: 'multiply'}} />
          <rect x={0} y={300} width={W} height={base - 300} fill={`url(#${id}-warm)`} />
          <rect x={0} y={250} width={W} height={260} fill="#FFC98A" opacity={0.14 * light} style={{mixBlendMode: 'screen'}} />
        </g>

        {/* FAR PAVEMENT --------------------------------------------------------- */}
        <rect x={0} y={base} width={W} height={34} fill="#A9A59C" />
        <rect x={0} y={base} width={W} height={6} fill="#000" opacity={0.18} />
        {Array.from({length: 20}).map((_, i) => (
          <rect key={i} x={i * 58 - 10} y={base + 4} width={1.2} height={30} fill="#000" opacity={0.12} />
        ))}
        {/* kerb painted black & yellow */}
        {Array.from({length: 24}).map((_, i) => (
          <rect key={i} x={i * 48 - 10} y={base + 34} width={48} height={8} fill={i % 2 ? '#1E1F22' : '#E8C02C'} />
        ))}
        <ClosedStallProps x={420} y={base + 22} s={0.6} />
        {/* pigeons on the pavement */}
        {[[300, 0.55, 2, false], [330, 0.55, 5, true], [600, 0.55, 8, false]].map(([px, ps, sd, fl], i) => (
          <g key={i} transform={`translate(${px} ${base + 26}) scale(${ps})`}>
            <Pigeon frame={frame} seed={sd as number} pose="peck" flip={fl as boolean} />
          </g>
        ))}

        {/* street lamp on the far kerb */}
        <g transform={`translate(236 ${base + 30}) scale(0.62)`}>
          <TridentLamp id={`${id}-lamp`} on={lamp} />
        </g>
        {/* tram poles on the far kerb + overhead wires */}
        {[90, 650, 1010].map((x) => (
          <g key={x} transform={`translate(${x} ${base + 32}) scale(0.66)`}>
            <TramPole hgt={760} arm={x === 650 ? 0 : 0} />
          </g>
        ))}
        {/* span wires from the poles across the street (seen edge-on: short slanted lines) */}
        {[90, 650, 1010].map((x) => (
          <path key={x} d={`M ${x} ${base + 32 - 0.66 * 700} L ${x + 30} 548`} stroke="#2A2E33" strokeWidth={1.4} />
        ))}
        {/* catenary + contact wires (two tracks) */}
        <path d="M -10 520 Q 360 548 650 522 Q 830 546 1090 522" stroke="#2A2E33" strokeWidth={1.6} fill="none" />
        <line x1={-10} y1={556} x2={1090} y2={556} stroke="#1F2327" strokeWidth={2.2} />
        <line x1={-10} y1={576} x2={1090} y2={576} stroke="#1F2327" strokeWidth={2.4} />
        {[40, 160, 280, 400, 520, 760, 880, 1000].map((x) => (
          <line key={x} x1={x} y1={530 + Math.abs(Math.sin(x / 200)) * 12} x2={x} y2={556} stroke="#2A2E33" strokeWidth={1} opacity={0.7} />
        ))}
        {/* pigeons perched on the contact wire */}
        {[[452, 3], [478, 7], [868, 9]].map(([px, sd], i) => (
          <g key={i} transform={`translate(${px} 576) scale(1.05)`}>
            <Pigeon frame={frame} seed={sd} pose="perch" flip={i === 1} />
          </g>
        ))}

        {/* ROAD ------------------------------------------------------------------ */}
        <rect x={0} y={base + 42} width={W} height={1580 - base - 42} fill={`url(#${id}-road)`} />
        {/* granite-sett tram bed with two tracks */}
        <rect x={0} y={1108} width={W} height={104} fill="#6E7074" />
        {Array.from({length: 5}).map((_, r) => (
          <g key={r}>
            <rect x={0} y={1108 + r * 21} width={W} height={1} fill="#000" opacity={0.18} />
            {Array.from({length: 30}).map((_, i) => (
              <rect key={i} x={i * 40 + (r % 2) * 20 - 20} y={1108 + r * 21} width={1} height={21} fill="#000" opacity={0.12} />
            ))}
          </g>
        ))}
        {[1118, 1140, 1170, 1198].map((y) => (
          <g key={y}>
            <rect x={0} y={y} width={W} height={4} fill="#C9CED3" />
            <rect x={0} y={y + 4} width={W} height={2} fill="#2A2C30" />
          </g>
        ))}
        <rect x={0} y={1212} width={W} height={4} fill="#000" opacity={0.2} />
        {/* taxi parked on the far side, facing left */}
        {!noTaxi && (
          <g transform={`translate(${MEETPOINT.taxi.x} ${MEETPOINT.taxi.y}) scale(${-MEETPOINT.taxi.s} ${MEETPOINT.taxi.s})`}>
            <AmbassadorTaxi id={`${id}-taxi`} frame={frame} />
          </g>
        )}
        {/* near lane: quiet asphalt + broken white edge line near our kerb */}
        <rect x={0} y={1216} width={W} height={364} fill="#FFFFFF" opacity={0.02} />
        {Array.from({length: 4}).map((_, i) => (
          <rect key={i} x={i * 330 - 60} y={1560} width={200} height={6} fill="#E9E7E0" opacity={0.75} />
        ))}
        {/* warm low sun raking across the road from the lane */}
        <path d={`M 600 ${base + 42} L 800 ${base + 42} L 1200 1580 L 300 1580 Z`} fill="#FFD9A0" opacity={0.05 + 0.08 * light} />
        {/* soft shadow of the houses on the far lane */}
        <rect x={0} y={base + 42} width={W} height={40} fill="#1C2533" opacity={0.15} />

        {/* children: bikes + riders */}
        {children}

        {/* NEAR KERB + PAVEMENT (foreground) ------------------------------------- */}
        {Array.from({length: 12}).map((_, i) => (
          <rect key={i} x={i * 100 - 20} y={1580} width={100} height={22} fill={i % 2 ? '#1E1F22' : '#E8C02C'} />
        ))}
        <rect x={0} y={1580} width={W} height={4} fill="#FFFFFF" opacity={0.25} />
        <rect x={0} y={1602} width={W} height={318} fill={`url(#${id}-pave)`} />
        {/* paving slabs in perspective */}
        {[1640, 1700, 1780, 1880].map((y) => (
          <rect key={y} x={0} y={y} width={W} height={2} fill="#000" opacity={0.12} />
        ))}
        {Array.from({length: 13}).map((_, i) => {
          const xt = i * 100 - 60;
          const xb = 540 + (xt - 540) * 1.5;
          return <path key={i} d={`M ${xt} 1602 L ${xb} 1920`} stroke="#000" strokeWidth={2} opacity={0.1} />;
        })}
        <rect x={0} y={1602} width={W} height={20} fill="#000" opacity={0.12} />
        {/* foreground pigeons pecking near the kerb */}
        {[[90, 9, false], [190, 13, true], [960, 17, false]].map(([px, sd, fl], i) => (
          <g key={i} transform={`translate(${px} ${1690 + i * 18}) scale(2.6)`}>
            <ellipse cx={0} cy={1} rx={14} ry={2.5} fill="#101820" opacity={0.2} />
            <Pigeon frame={frame} seed={sd as number} pose="peck" flip={fl as boolean} />
          </g>
        ))}
        {/* one pigeon flapping up from the road */}
        <g transform={`translate(${860 + (frame % 150) * 1.2} ${930 - (frame % 150) * 0.9}) scale(1.3)`} opacity={0.95}>
          <PigeonFlying frame={frame} seed={3} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
