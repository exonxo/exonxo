import React from 'react';
import {hash, noise1} from '../../lib/anim';
import {H, Palm, W, mix, rnd} from './common';

/**
 * Episode 02 environment kit: shared helpers + props for the Kolkata Sunday-ride sets.
 * Flat, outline-free premium vector (ART-V2): depth by value, soft gradients, one key light
 * from the upper right. Prop components in cm units are noted; everything else is px.
 */

/* ------------------------------------------------------------------ perspective */

/**
 * Simple ground-plane perspective: a thing standing on the ground at screen y is drawn at
 * (y - horizonY) / camH px per cm (camH = camera height in cm). Every Ep02 set exports one of
 * these so scenes can place bikes/riders at any depth consistently.
 */
export const groundScale = (horizonY: number, camH: number) => (y: number) => Math.max(0.05, (y - horizonY) / camH);

export const f1 = (n: number) => n.toFixed(1);

/* ------------------------------------------------------------------ sky */

export type SkyStops = [number, string][];
/** Blend two stop lists of equal length. */
export const mixStops = (a: SkyStops, b: SkyStops, t: number): SkyStops => a.map(([o, c], i) => [o + (b[i][0] - o) * t, mix(c, b[i][1], t)]);

export const SKIES: Record<'dawn' | 'sunrise' | 'morning' | 'golden', SkyStops> = {
  // 6:00 — soft, clean dawn: blue above, warm peach glow low (not sepia)
  dawn: [[0, '#4A79C4'], [0.35, '#7FA3D8'], [0.62, '#B9C6E2'], [0.82, '#F2CDB4'], [1, '#FFD9AE']],
  // 6:45 — sun up, bright clear blue with a light warm horizon
  sunrise: [[0, '#2F6FD0'], [0.35, '#4F8EE0'], [0.62, '#86B8EC'], [0.82, '#CFE3F4'], [1, '#FFE8C8']],
  morning: [[0, '#2F6FD0'], [0.35, '#4384DC'], [0.62, '#5C9BE6'], [0.82, '#94C3EE'], [1, '#BFDDF5']],
  // golden morning by the river: blue on top, luminous warm horizon
  golden: [[0, '#2C63C2'], [0.35, '#5B8FDA'], [0.62, '#A7C4E6'], [0.82, '#FFD9A6'], [1, '#FFC27A']],
};

export const SkyGrad: React.FC<{id: string; stops: SkyStops; y0?: number; y1: number}> = ({id, stops, y0 = 0, y1}) => (
  <linearGradient id={id} x1={0} y1={y0} x2={0} y2={y1} gradientUnits="userSpaceOnUse">
    {stops.map(([o, c], i) => (
      <stop key={i} offset={o} stopColor={c} />
    ))}
  </linearGradient>
);

/** Soft sun: glow + core (no rays). */
export const Sun: React.FC<{id: string; x: number; y: number; r: number; glow: number; color?: string; glowColor?: string; glowOpacity?: number}> = ({
  id, x, y, r, glow, color = '#FFFFFF', glowColor = '#FFF2D6', glowOpacity = 0.7,
}) => (
  <g>
    <defs>
      <radialGradient id={`${id}-g`} cx={0.5} cy={0.5} r={0.5}>
        <stop offset={0} stopColor={glowColor} stopOpacity={glowOpacity} />
        <stop offset={0.22} stopColor={glowColor} stopOpacity={glowOpacity * 0.45} />
        <stop offset={1} stopColor={glowColor} stopOpacity={0} />
      </radialGradient>
      <radialGradient id={`${id}-c`} cx={0.5} cy={0.5} r={0.5}>
        <stop offset={0} stopColor={color} />
        <stop offset={0.6} stopColor={color} />
        <stop offset={1} stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={glow} fill={`url(#${id}-g)`} />
    {r > 0 && <circle cx={x} cy={y} r={r} fill={`url(#${id}-c)`} />}
  </g>
);

/** Soft flat-bottomed cloud built from ellipses, blurred by `filter`. */
export const SoftCloud2: React.FC<{x: number; y: number; w: number; seed: number; filter: string; fill?: string; base?: string; opacity?: number}> = ({
  x, y, w, seed, filter, fill = '#FFFFFF', base = '#E3EDF7', opacity = 0.9,
}) => (
  <g transform={`translate(${f1(x)} ${f1(y)})`} opacity={opacity} filter={filter}>
    {Array.from({length: 6}).map((_, i) => {
      const t = i / 5;
      const r = w * (0.09 + 0.07 * Math.sin(t * Math.PI) + 0.025 * hash(seed + i));
      return <ellipse key={i} cx={(t - 0.5) * w * 0.8} cy={-r * 0.35 - Math.sin(t * Math.PI) * w * 0.035} rx={r * 1.25} ry={r * 0.7} fill={fill} />;
    })}
    <ellipse cx={0} cy={w * 0.02} rx={w * 0.46} ry={w * 0.045} fill={base} />
  </g>
);

/** Thin high streak (blurred). */
export const Streak2: React.FC<{x: number; y: number; w: number; filter: string; color?: string; opacity?: number}> = ({x, y, w, filter, color = '#FFFFFF', opacity = 0.5}) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) rotate(-5)`} opacity={opacity} filter={filter}>
    <ellipse cx={0} cy={0} rx={w * 0.5} ry={w * 0.018} fill={color} />
    <ellipse cx={w * 0.12} cy={w * 0.03} rx={w * 0.32} ry={w * 0.012} fill={color} />
  </g>
);

/* ------------------------------------------------------------------ Bengal plains backdrop */

/** Rounded village tree-line silhouette on a flat horizon. */
export const treeLinePath = (baseY: number, amp: number, scale: number, seed: number, x0 = -24, x1 = W + 24, scroll = 0) => {
  const pts: string[] = [];
  for (let x = x0; x <= x1; x += 4) {
    const wx = x + scroll;
    const grove = 0.5 + 0.5 * noise1(wx / (scale * 2.6), seed + 2);
    const crown = Math.abs(Math.sin(wx / (scale * 0.22) + noise1(wx / scale, seed) * 2.2));
    const h = amp * (0.25 + 0.55 * grove + 0.2 * Math.sqrt(crown) * grove);
    pts.push(`${x} ${f1(baseY - h)}`);
  }
  return `M ${x0} ${baseY + 60} L ${pts.join(' L ')} L ${x1} ${baseY + 60} Z`;
};

/**
 * Far Bengal horizon: three soft tree bands (lighter + bluer with distance) with palm crowns
 * poking out. Static unless `scroll` given. Nothing below `horizon + 60` is drawn.
 */
export const PlainsHorizon: React.FC<{horizon: number; colors?: string[]; haze?: string; scroll?: number; seed?: number; palms?: number}> = ({
  horizon, colors = ['#A9C4D6', '#8DB0B4', '#6E9A82'], haze = '#C9E2F6', scroll = 0, seed = 0, palms = 0.45,
}) => {
  const bands = [
    {f: 0.03, base: horizon + 2, amp: 20, scale: 60, s: 4},
    {f: 0.06, base: horizon + 10, amp: 28, scale: 80, s: 9},
    {f: 0.1, base: horizon + 20, amp: 34, scale: 100, s: 15},
  ];
  return (
    <g>
      {bands.map((b, i) => {
        const col = colors[i];
        const sh = mix(col, '#1E3A3A', 0.12);
        const items: React.ReactNode[] = [];
        const per = 70 + i * 30;
        const off = scroll * b.f;
        for (let k = Math.floor((off - 200) / per); k <= Math.ceil((off + W + 200) / per); k++) {
          if (rnd(k * 3.1 + i + seed) > palms) continue;
          const x = k * per - off;
          items.push(<Palm key={k} x={x} y={b.base - b.amp * 0.2} h={b.amp * (1.6 + rnd(k * 1.7 + i) * 0.7)} seed={k * 7 + i + seed} fill={col} shade={sh} trunk={col} highlight={col} />);
        }
        return (
          <g key={i}>
            <path d={treeLinePath(b.base, b.amp, b.scale, b.s + seed, -24, W + 24, scroll * b.f)} fill={col} />
            {items}
            <path d={treeLinePath(b.base + b.amp * 0.12, b.amp * 0.6, b.scale, b.s + 40 + seed, -24, W + 24, scroll * b.f)} fill={sh} opacity={0.5} />
            <rect x={0} y={b.base - b.amp * 0.5} width={W} height={b.amp * 0.5 + 8} fill={haze} opacity={0.35 - i * 0.08} />
          </g>
        );
      })}
    </g>
  );
};

/** Paddy rows between y0 and y1 (some plots flooded, mirroring the sky). */
export const PaddyRows: React.FC<{y0: number; y1: number; seed?: number; water?: string; greens?: string[]; haze?: string; scroll?: number; rows?: number}> = ({
  y0, y1, seed = 0, water = '#A9CFF0', greens = ['#7FAE52', '#6A9E44', '#93BC5C', '#A8BC5E', '#5E9440'], haze = '#C9E2F6', scroll = 0, rows = 4,
}) => {
  const out: React.ReactNode[] = [];
  let y = y0;
  for (let r = 0; r < rows; r++) {
    const t = (r + 1) / rows;
    const hh = (y1 - y0) * (t * t - (r / rows) ** 2);
    const per = 160 + r * 90;
    const f = 0.12 + r * 0.08;
    const hz = 0.4 * (1 - t);
    const off = scroll * f;
    for (let k = Math.floor((off - 200) / per); k <= Math.ceil((off + W + 200) / per); k++) {
      const x = k * per - off;
      const sd = k * 3.7 + r * 19 + seed;
      const cut = per * (0.45 + rnd(sd * 1.9) * 0.4);
      [[x, cut, sd], [x + cut, per - cut, sd + 0.5]].forEach(([px, pw, s2]) => {
        const flooded = rnd(s2 * 1.3) < 0.28;
        const c = flooded ? mix(water, haze, hz) : mix(greens[Math.floor(rnd(s2 * 2.1) * greens.length)], haze, hz);
        out.push(<rect key={`${r}-${k}-${s2}`} x={px - 1} y={y} width={pw + 2} height={hh + 0.5} fill={c} />);
        if (flooded)
          out.push(<rect key={`w${r}-${k}-${s2}`} x={px - 1} y={y + hh * 0.55} width={pw + 2} height={Math.max(1, hh * 0.12)} fill="#FFFFFF" opacity={0.35} />);
        else out.push(<rect key={`l${r}-${k}-${s2}`} x={px - 1} y={y} width={pw + 2} height={Math.max(1, hh * 0.25)} fill="#FFFFFF" opacity={0.08} />);
      });
    }
    out.push(<rect key={`b${r}`} x={0} y={y} width={W} height={1.2 + r * 0.6} fill={mix('#CFC29C', haze, hz)} opacity={0.7} />);
    y += hh;
  }
  return <g>{out}</g>;
};

/* ------------------------------------------------------------------ ground helpers */

/** Soft contact shadow. */
export const Contact: React.FC<{x: number; y: number; rx: number; ry: number; opacity?: number; color?: string}> = ({x, y, rx, ry, opacity = 0.28, color = '#101820'}) => (
  <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={color} opacity={opacity} />
);

/** Scatter of small pebbles over a band (deterministic). Denser toward the bottom. */
export const Pebbles: React.FC<{y0: number; y1: number; n: number; seed: number; light: string; dark: string; s0?: number; s1?: number}> = ({y0, y1, n, seed, light, dark, s0 = 1.5, s1 = 5}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const t = rnd(seed + i * 1.7) ** 0.7;
      const y = y0 + (y1 - y0) * t;
      const x = rnd(seed + i * 3.3) * W;
      const r = s0 + (s1 - s0) * t * (0.5 + rnd(seed + i * 5.1) * 0.5);
      const d = rnd(seed + i * 7.9) > 0.5;
      return <ellipse key={i} cx={f1(x)} cy={f1(y)} rx={f1(r * 1.4)} ry={f1(r * 0.7)} fill={d ? dark : light} opacity={0.75} />;
    })}
  </g>
);

/** Grass tufts along a line (px). */
export const Tufts: React.FC<{y: number; x0?: number; x1?: number; n: number; seed: number; h: number; color: string; hi?: string}> = ({y, x0 = 0, x1 = W, n, seed, h, color, hi}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const x = x0 + (x1 - x0) * rnd(seed + i * 2.3);
      const hh = h * (0.5 + rnd(seed + i * 4.1) * 0.7);
      const yy = y + rnd(seed + i * 6.7) * h * 0.25;
      return (
        <g key={i}>
          <path d={`M ${f1(x - hh * 0.25)} ${f1(yy)} Q ${f1(x - hh * 0.2)} ${f1(yy - hh * 0.6)} ${f1(x - hh * 0.45)} ${f1(yy - hh)} Q ${f1(x)} ${f1(yy - hh * 0.5)} ${f1(x + hh * 0.05)} ${f1(yy - hh * 1.1)} Q ${f1(x + hh * 0.15)} ${f1(yy - hh * 0.5)} ${f1(x + hh * 0.5)} ${f1(yy - hh * 0.85)} Q ${f1(x + hh * 0.25)} ${f1(yy - hh * 0.4)} ${f1(x + hh * 0.25)} ${f1(yy)} Z`} fill={color} />
          {hi && <path d={`M ${f1(x + hh * 0.02)} ${f1(yy - 2)} Q ${f1(x + hh * 0.1)} ${f1(yy - hh * 0.5)} ${f1(x + hh * 0.05)} ${f1(yy - hh * 1.05)}`} stroke={hi} strokeWidth={Math.max(1, hh * 0.05)} fill="none" opacity={0.7} />}
        </g>
      );
    })}
  </g>
);

/* ------------------------------------------------------------------ props (cm units) */

/**
 * Rock pigeon, side view, cm units (≈32 cm long), feet at (0,0), facing right.
 * pose 'peck' bobs to the ground deterministically; 'perch' sits on a wire (feet at 0,0).
 */
export const Pigeon: React.FC<{frame: number; seed: number; pose?: 'peck' | 'stand' | 'perch'; flip?: boolean}> = ({frame, seed, pose = 'stand', flip}) => {
  // peck: quick dip every ~40 frames
  const cyc = 34 + Math.floor(rnd(seed) * 16);
  const t = ((frame + seed * 11) % cyc) / cyc;
  const dip = pose === 'peck' ? Math.max(0, Math.sin(Math.min(1, t / 0.22) * Math.PI)) : 0;
  const bob = pose === 'stand' ? Math.sin(frame * 0.12 + seed) * 0.8 : 0;
  const hx = 13 + dip * 6;
  const hy = -24 + dip * 17 + bob;
  const body = '#8B93A0';
  const wing = '#A7AEB8';
  const dark = '#454B55';
  return (
    <g transform={flip ? 'scale(-1 1)' : undefined}>
      {pose !== 'perch' && (
        <g stroke="#C9706E" strokeWidth={1.4} strokeLinecap="round">
          <line x1={-1} y1={-7} x2={-2} y2={0} />
          <line x1={3} y1={-7} x2={4} y2={0} />
        </g>
      )}
      {/* tail */}
      <path d="M -10 -15 L -24 -11 L -23 -7 L -8 -10 Z" fill={dark} />
      {/* body */}
      <path d={`M -12 -13 Q -6 -22 6 -20 Q 12 -19 ${hx - 3} ${hy + 6} L ${hx + 1} ${hy + 9} Q 13 -10 6 -7 Q -4 -5 -12 -13 Z`} fill={body} />
      {/* iridescent neck */}
      <path d={`M 5 -19 Q 9 -19 ${hx - 3} ${hy + 5} L ${hx + 2} ${hy + 8} Q 11 -12 6 -12 Z`} fill="#5E8F7A" opacity={0.9} />
      <path d={`M 6 -17 Q 9 -16 ${hx - 1} ${hy + 7} L ${hx + 2} ${hy + 9} Q 10 -12 7 -12 Z`} fill="#7D6496" opacity={0.6} />
      {/* wing */}
      <path d="M -11 -14 Q -2 -21 6 -17 Q 2 -11 -6 -10 Z" fill={wing} />
      <path d="M -6 -15 L 0 -16.5 M -7 -12.5 L -1 -13.5" stroke={dark} strokeWidth={1.4} strokeLinecap="round" />
      {/* head */}
      <circle cx={hx} cy={hy} r={4.2} fill="#6F7886" />
      <path d={`M ${hx + 3.6} ${hy - 0.5} L ${hx + 7} ${hy + 0.6} L ${hx + 3.6} ${hy + 1.4} Z`} fill="#3A3A3A" />
      <circle cx={hx + 1.4} cy={hy - 0.8} r={0.9} fill="#E2762E" />
      {/* light on the back */}
      <path d="M -8 -16 Q 0 -21 6 -19" stroke="#FFFFFF" strokeWidth={1.1} fill="none" opacity={0.35} strokeLinecap="round" />
    </g>
  );
};

/** Pigeon in flight (cm), wings flapping. */
export const PigeonFlying: React.FC<{frame: number; seed: number}> = ({frame, seed}) => {
  const fl = Math.sin(frame * 0.9 + seed);
  return (
    <g>
      <ellipse cx={0} cy={0} rx={13} ry={5} fill="#8B93A0" />
      <circle cx={12} cy={-2} r={3.6} fill="#6F7886" />
      <path d="M -12 -1 L -22 -3 L -21 3 Z" fill="#454B55" />
      <path d={`M -2 -2 Q 2 ${-14 * fl - 4} ${-8} ${-26 * fl - 2} Q 6 ${-10 * fl} 6 -2 Z`} fill="#A7AEB8" />
    </g>
  );
};

/**
 * Yellow Hindustan-Ambassador-style Kolkata taxi (generic, no badges), side view, cm units.
 * Rear-axle ground point at (0,0), facing RIGHT (wrap in scale(-1 1) to face left).
 * ≈466 cm long, 160 cm tall, wheelbase 247.
 */
export const AmbassadorTaxi: React.FC<{id: string; frame?: number; paint?: string; meterFlag?: boolean}> = ({id, frame = 0, paint = '#F2C014', meterFlag = true}) => {
  const shade = mix(paint, '#7A4E00', 0.32);
  const hi = mix(paint, '#FFFFFF', 0.45);
  const wb = 247;
  const R = 33;
  const archR = 41;
  // rounded 1950s saloon profile: tall domed roof, curved bonnet dropping to a round nose, short rounded boot
  const body = `M -130 -40 Q -136 -70 -124 -86 Q -112 -97 -84 -99 L -46 -101 Q -30 -138 -4 -156 Q 20 -167 64 -167 L 140 -166 Q 168 -164 182 -150 L 222 -104
    Q 286 -102 322 -94 Q 346 -86 354 -68 Q 358 -52 354 -40 L 350 -34
    L ${wb + archR + 2} -34 A ${archR} ${archR} 0 0 0 ${wb - archR - 2} -34 L ${archR + 2} -34 A ${archR} ${archR} 0 0 0 ${-archR - 2} -34 L -124 -34 Z`;
  const wheel = (cx: number) => (
    <g key={cx}>
      <circle cx={cx} cy={-R} r={R} fill="#16181B" />
      <circle cx={cx} cy={-R} r={R * 0.78} fill="#24272B" />
      <circle cx={cx} cy={-R} r={R * 0.56} fill={`url(#${id}-chrome)`} />
      <circle cx={cx} cy={-R} r={R * 0.24} fill="#9AA1A8" />
      <circle cx={cx + 3} cy={-R - 4} r={R * 0.1} fill="#FFFFFF" opacity={0.7} />
    </g>
  );
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-paint`} x1={0} y1={-160} x2={0} y2={-30} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor={hi} />
          <stop offset={0.42} stopColor={paint} />
          <stop offset={0.62} stopColor={paint} />
          <stop offset={1} stopColor={shade} />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1={0} y1={-152} x2={0} y2={-100} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor="#9FC4E6" />
          <stop offset={0.5} stopColor="#4C6378" />
          <stop offset={1} stopColor="#1E2731" />
        </linearGradient>
        <linearGradient id={`${id}-chrome`} x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor="#F4F6F8" />
          <stop offset={0.5} stopColor="#9AA2AA" />
          <stop offset={1} stopColor="#E2E5E8" />
        </linearGradient>
      </defs>
      <ellipse cx={110} cy={0} rx={250} ry={9} fill="#0E1418" opacity={0.35} />
      {/* wheel wells (dark) */}
      <circle cx={0} cy={-34} r={archR} fill="#1A1C1F" />
      <circle cx={wb} cy={-34} r={archR} fill="#1A1C1F" />
      {wheel(0)}
      {wheel(wb)}
      <path d={body} fill={`url(#${id}-paint)`} />
      {/* drip rail, fender crowns, side crease */}
      <path d="M -40 -104 Q -26 -140 -2 -158 Q 20 -168 64 -168 L 140 -167 Q 170 -165 184 -150" stroke={shade} strokeWidth={1.4} fill="none" opacity={0.5} />
      <path d={`M ${wb - archR - 6} -40 A ${archR + 6} ${archR + 6} 0 0 1 ${wb + archR + 6} -40`} stroke={shade} strokeWidth={5} fill="none" opacity={0.35} />
      <path d={`M ${-archR - 6} -40 A ${archR + 6} ${archR + 6} 0 0 1 ${archR + 6} -40`} stroke={shade} strokeWidth={5} fill="none" opacity={0.35} />
      <path d="M 230 -96 Q 300 -96 340 -80" stroke={hi} strokeWidth={4} fill="none" opacity={0.7} strokeLinecap="round" />
      <path d="M -116 -78 Q -60 -86 -30 -84" stroke={hi} strokeWidth={4} fill="none" opacity={0.6} strokeLinecap="round" />
      <path d="M -118 -66 L 340 -66" stroke={shade} strokeWidth={1.6} opacity={0.55} />
      <path d="M -118 -64.5 L 340 -64.5" stroke={hi} strokeWidth={1.1} opacity={0.5} />
      {/* windows */}
      <path d="M 206 -106 L 176 -148 Q 170 -156 156 -157 L 104 -158 L 104 -106 Z" fill={`url(#${id}-glass)`} />
      <path d="M 96 -106 L 96 -158 L 40 -158 Q 14 -156 2 -140 L -18 -106 Z" fill={`url(#${id}-glass)`} />
      <path d="M -26 -106 L -8 -136 Q -22 -124 -38 -106 Z" fill={`url(#${id}-glass)`} opacity={0.9} />
      <path d="M 160 -146 L 120 -106" stroke="#FFFFFF" strokeWidth={5} opacity={0.25} strokeLinecap="round" />
      <path d="M 70 -146 L 40 -106" stroke="#FFFFFF" strokeWidth={4} opacity={0.18} strokeLinecap="round" />
      {/* window chrome + pillars */}
      <path d="M -40 -104 L 216 -104" stroke={`url(#${id}-chrome)`} strokeWidth={2.5} />
      <rect x={96} y={-159} width={8} height={55} fill={shade} />
      {/* doors */}
      <path d="M 210 -104 Q 214 -60 206 -36" stroke={shade} strokeWidth={1.4} fill="none" />
      <path d="M 100 -104 L 100 -36" stroke={shade} strokeWidth={1.4} />
      <path d="M -12 -104 Q -16 -60 -6 -36" stroke={shade} strokeWidth={1.4} fill="none" />
      <rect x={178} y={-91} width={16} height={3.5} rx={1.5} fill={`url(#${id}-chrome)`} />
      <rect x={76} y={-91} width={16} height={3.5} rx={1.5} fill={`url(#${id}-chrome)`} />
      {/* bumpers */}
      <path d="M 334 -50 L 356 -50 Q 360 -42 356 -34 L 332 -34 Z" fill={`url(#${id}-chrome)`} />
      <path d="M -112 -50 L -134 -50 Q -138 -42 -134 -34 L -110 -34 Z" fill={`url(#${id}-chrome)`} />
      {/* headlight + parking light + tail lamp */}
      <ellipse cx={349} cy={-72} rx={6} ry={11} fill={`url(#${id}-chrome)`} />
      <ellipse cx={351} cy={-72} rx={3} ry={8} fill="#FFFBEA" />
      <rect x={338} y={-60} width={9} height={5} rx={2} fill="#FFB12A" />
      <rect x={-130} y={-74} width={7} height={14} rx={3} fill="#C8221D" />
      {/* side indicator + meter flag (old mechanical taxi meter) */}
      <rect x={300} y={-70} width={9} height={4} rx={2} fill="#FFB12A" />
      {meterFlag && (
        <g transform="translate(226 -112)">
          <rect x={-6} y={-16} width={14} height={16} rx={2} fill="#2A2D31" />
          <rect x={-5} y={-30} width={4} height={16} fill="#C0302A" transform={`rotate(${Math.sin(frame * 0.02) * 2} -3 -14)`} />
        </g>
      )}
      {/* roof sheen */}
      <path d="M 30 -163 Q 90 -166 150 -162" stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={0.5} strokeLinecap="round" />
    </g>
  );
};

/**
 * Kolkata "trident" street lamp (blue-and-white banded pole, three lanterns), cm units,
 * base at (0,0), ≈620 cm tall. `on` 0..1 lamp glow.
 */
export const TridentLamp: React.FC<{id: string; on: number}> = ({id, on}) => {
  const hgt = 600;
  const bands = Array.from({length: 7});
  return (
    <g>
      <defs>
        <radialGradient id={`${id}-glow`} cx={0.5} cy={0.5} r={0.5}>
          <stop offset={0} stopColor="#FFE6A8" stopOpacity={0.85} />
          <stop offset={0.3} stopColor="#FFD27A" stopOpacity={0.35} />
          <stop offset={1} stopColor="#FFD27A" stopOpacity={0} />
        </radialGradient>
      </defs>
      {/* base */}
      <path d="M -16 0 L -12 -40 L 12 -40 L 16 0 Z" fill="#E9EEF2" />
      <path d="M -16 0 L -12 -40 L -4 -40 L -6 0 Z" fill="#B9C3CC" />
      {/* pole */}
      <path d={`M -7 -40 L -4 ${-hgt} L 4 ${-hgt} L 7 -40 Z`} fill="#F1F4F6" />
      {bands.map((_, i) => (
        <path key={i} d={`M -7 ${-70 - i * 74} L -6.5 ${-100 - i * 74} L 6.5 ${-100 - i * 74} L 7 ${-70 - i * 74} Z`} fill="#2C6FC4" />
      ))}
      <path d={`M -7 -40 L -4 ${-hgt} L -1 ${-hgt} L -2 -40 Z`} fill="#000" opacity={0.18} />
      {/* three arms */}
      {[-1, 0, 1].map((d) => {
        const ax = d * 70;
        const ay = -hgt - (d === 0 ? 60 : 0);
        return (
          <g key={d}>
            {d !== 0 && <path d={`M 0 ${-hgt + 30} Q ${d * 40} ${-hgt - 40} ${ax} ${ay}`} stroke="#E9EEF2" strokeWidth={6} fill="none" />}
            {d === 0 && <rect x={-4} y={ay} width={8} height={60} fill="#E9EEF2" />}
            <g transform={`translate(${ax} ${ay})`}>
              <circle cx={0} cy={22} r={110} fill={`url(#${id}-glow)`} opacity={on} />
              <path d="M -16 0 L 16 0 L 12 32 L -12 32 Z" fill={mix('#DDE4EA', '#FFE7A6', on)} />
              <path d="M -14 4 L 14 4 L 11 28 L -11 28 Z" fill={mix('#B9C6D2', '#FFF1C8', on)} />
              <path d="M -20 0 L 20 0 L 0 -16 Z" fill="#2C6FC4" />
              <rect x={-12} y={32} width={24} height={5} fill="#2C6FC4" />
            </g>
          </g>
        );
      })}
    </g>
  );
};

/** Iron tram/trolley-wire pole (dark green, decorative base), cm units, base (0,0). armDir: +1 = arm reaches right. */
export const TramPole: React.FC<{hgt?: number; arm?: number; color?: string}> = ({hgt = 760, arm = 0, color = '#2F4A40'}) => {
  const hi = mix(color, '#FFFFFF', 0.25);
  return (
    <g>
      <path d="M -18 0 L -14 -70 L 14 -70 L 18 0 Z" fill={color} />
      <rect x={-17} y={-76} width={34} height={8} rx={2} fill={hi} />
      <path d={`M -10 -70 L -7 ${-hgt} L 7 ${-hgt} L 10 -70 Z`} fill={color} />
      <path d={`M 3 -70 L 3 ${-hgt} L 7 ${-hgt} L 10 -70 Z`} fill={hi} opacity={0.55} />
      <circle cx={0} cy={-hgt - 6} r={9} fill={color} />
      {arm !== 0 && (
        <g>
          <path d={`M 0 ${-hgt + 60} L ${arm} ${-hgt + 60}`} stroke={color} strokeWidth={7} />
          <path d={`M 0 ${-hgt + 10} L ${arm * 0.6} ${-hgt + 58}`} stroke={color} strokeWidth={4} />
          <rect x={arm - 6} y={-hgt + 60} width={12} height={16} rx={3} fill="#E6E9EC" />
        </g>
      )}
    </g>
  );
};

/** Corrugated rolling shutter in a px rect. */
export const Shutter: React.FC<{x: number; y: number; w: number; h: number; color: string; open?: number; seed?: number}> = ({x, y, w, h, color, open = 0, seed = 0}) => {
  const hh = h * (1 - open);
  const ribs = Math.max(4, Math.floor(hh / 7));
  return (
    <g>
      <rect x={x - 4} y={y - 14} width={w + 8} height={16} rx={3} fill={mix(color, '#000000', 0.25)} />
      <rect x={x} y={y} width={w} height={hh} fill={color} />
      {Array.from({length: ribs}).map((_, i) => (
        <rect key={i} x={x} y={y + (i + 0.5) * (hh / ribs)} width={w} height={1.6} fill="#000" opacity={0.14} />
      ))}
      <rect x={x} y={y + hh - 8} width={w} height={8} fill={mix(color, '#000000', 0.3)} />
      {/* padlock + handles */}
      <rect x={x + w / 2 - 6} y={y + hh - 10} width={12} height={10} rx={2} fill="#7A6E58" />
      <rect x={x + 10} y={y + hh - 16} width={18} height={4} rx={2} fill="#AEB4BA" />
      <rect x={x + w - 28} y={y + hh - 16} width={18} height={4} rx={2} fill="#AEB4BA" />
      {/* soft wear (subtle, not vintage) */}
      <rect x={x + w * (0.2 + 0.4 * rnd(seed))} y={y + hh * 0.5} width={w * 0.18} height={hh * 0.4} fill="#000" opacity={0.04} />
    </g>
  );
};

/* ------------------------------------------------------------------ misc */

/** Full-frame colour grade overlay (multiply tint + soft lift). */
export const Grade: React.FC<{tint: string; amount: number; y0?: number; y1?: number}> = ({tint, amount, y0 = 0, y1 = H}) =>
  amount > 0.001 ? <rect x={0} y={y0} width={W} height={y1 - y0} fill={tint} opacity={amount} style={{mixBlendMode: 'multiply'}} /> : null;
