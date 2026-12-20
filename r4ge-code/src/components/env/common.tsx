import React, {useId} from 'react';
import {COLORS} from '../../brand/tokens';
import {hash, noise1} from '../../lib/anim';

/** Shared helpers for the env sets (px-scale, full-frame 1080x1920 art). */
export const W = 1080;
export const H = 1920;
export const INK = COLORS.ink;

/** Positive modulo. */
export const wrap = (v: number, m: number) => ((v % m) + m) % m;

/** SVG-safe unique id prefix (React ids contain ':' / '«»'). */
export const useSvgId = (name: string) => `${name}-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

/**
 * Instances of a periodic item on a parallax layer. Item k lives at world x = k*period;
 * the layer is shifted left by scroll*factor (riders travel RIGHT, the world slides LEFT).
 */
export const tiles = (scroll: number, factor: number, period: number, phase = 0, margin = 500, width = W) => {
  const off = scroll * factor - phase;
  const k0 = Math.floor((off - margin) / period);
  const k1 = Math.ceil((off + width + margin) / period);
  const out: {k: number; x: number}[] = [];
  for (let k = k0; k <= k1; k++) out.push({k, x: k * period - off});
  return out;
};

/** Mesa-like ridge (Deccan plateau): smooth noise clamped to stepped plateau caps -> flat tops + scarps. */
export const ridgePath = (o: {
  scroll: number; factor: number; baseY: number; amp: number; scale: number; seed: number;
  cap?: number; bottom?: number; step?: number; width?: number; steps?: number;
}) => {
  const {scroll, factor, baseY, amp, scale, seed, cap = 1, bottom = H, step = 8, width = W} = o;
  const pts: string[] = [];
  for (let x = -24; x <= width + 24; x += step) {
    const wx = x + scroll * factor;
    const n = noise1(wx / scale, seed) * 0.62 + noise1(wx / (scale * 0.41), seed + 3) * 0.28 + noise1(wx / (scale * 0.13), seed + 7) * 0.1;
    let h = amp * (0.5 + 0.5 * n);
    const capH = amp * cap * (0.78 + 0.22 * Math.round(noise1(wx / (scale * 2.2), seed + 11) * 2) / 2);
    h = Math.min(h, capH);
    pts.push(`${x.toFixed(1)} ${(baseY - h).toFixed(1)}`);
  }
  return `M -24 ${bottom} L ${pts.join(' L ')} L ${width + 24} ${bottom} Z`;
};

/** Height function of a ridge (same maths as ridgePath) for placing things on it. */
export const ridgeY = (x: number, o: {scroll: number; factor: number; baseY: number; amp: number; scale: number; seed: number; cap?: number}) => {
  const {scroll, factor, baseY, amp, scale, seed, cap = 1} = o;
  const wx = x + scroll * factor;
  const n = noise1(wx / scale, seed) * 0.62 + noise1(wx / (scale * 0.41), seed + 3) * 0.28 + noise1(wx / (scale * 0.13), seed + 7) * 0.1;
  const h = amp * (0.5 + 0.5 * n);
  const capH = amp * cap * (0.78 + 0.22 * Math.round(noise1(wx / (scale * 2.2), seed + 11) * 2) / 2);
  return baseY - Math.min(h, capH);
};

type Blob = {x: number; y: number; r: number};

/** Canopy blobs for an Indian roadside tree, relative to trunk base (0,0), px. */
export const treeBlobs = (kind: 'neem' | 'banyan' | 'eucalyptus' | 'bush', size: number, seed: number): Blob[] => {
  const out: Blob[] = [];
  const spec = {
    neem: {n: 14, cx: 0, cy: -0.66, rx: 0.46, ry: 0.27, r0: 0.13, r1: 0.2},
    banyan: {n: 20, cx: 0, cy: -0.6, rx: 0.78, ry: 0.2, r0: 0.12, r1: 0.19},
    eucalyptus: {n: 9, cx: 0, cy: -0.78, rx: 0.17, ry: 0.22, r0: 0.08, r1: 0.12},
    bush: {n: 8, cx: 0, cy: -0.28, rx: 0.42, ry: 0.13, r0: 0.16, r1: 0.24},
  }[kind];
  for (let i = 0; i < spec.n; i++) {
    const a = (i / spec.n) * Math.PI * 2 + hash(seed + i * 3.1) * 0.6;
    const d = 0.35 + 0.65 * Math.abs(hash(seed + i * 7.3));
    out.push({
      x: (spec.cx + Math.cos(a) * spec.rx * d) * size,
      y: (spec.cy + Math.sin(a) * spec.ry * d) * size,
      r: (spec.r0 + (spec.r1 - spec.r0) * (0.5 + 0.5 * hash(seed + i * 1.7))) * size,
    });
  }
  // fill the middle
  out.push({x: spec.cx * size, y: spec.cy * size, r: spec.r1 * size * 1.15});
  return out;
};

/**
 * Ink-outlined union of circles with flat fill, one shadow tone + halftone, lit cap toward
 * upper-right (the series key light). Translate-only placement keeps halftone dots constant size.
 */
export const BlobCanopy: React.FC<{
  blobs: Blob[]; fill: string; shade: string; lw: number; ink?: string; halftone?: string; litShift?: number; inkOpacity?: number;
}> = ({blobs, fill, shade, lw, ink = INK, halftone = 'url(#ht-ink-lg)', litShift = 1, inkOpacity = 1}) => (
  <g>
    <g opacity={inkOpacity}>
      {blobs.map((b, i) => (
        <circle key={`o${i}`} cx={b.x} cy={b.y} r={b.r + lw} fill={ink} />
      ))}
    </g>
    {blobs.map((b, i) => (
      <circle key={`s${i}`} cx={b.x} cy={b.y} r={b.r} fill={shade} />
    ))}
    {halftone !== 'none' &&
      blobs.map((b, i) => <circle key={`h${i}`} cx={b.x} cy={b.y} r={b.r} fill={halftone} />)}
    {blobs.map((b, i) => (
      <circle key={`l${i}`} cx={b.x + b.r * 0.2 * litShift} cy={b.y - b.r * 0.24 * litShift} r={b.r * 0.74} fill={fill} />
    ))}
  </g>
);

/** Trunk + 2-3 branches for a tree, base at (0,0). */
export const Trunk: React.FC<{kind: 'neem' | 'banyan' | 'eucalyptus'; size: number; fill: string; lw: number; ink?: string; seed: number}> = ({
  kind, size, fill, lw, ink = INK, seed,
}) => {
  const s = size;
  const tw = kind === 'banyan' ? 0.075 * s : kind === 'eucalyptus' ? 0.028 * s : 0.045 * s;
  const top = kind === 'eucalyptus' ? -0.72 * s : -0.55 * s;
  const lean = hash(seed) * 0.04 * s;
  const d = `M ${-tw} 0 C ${-tw * 0.8} ${top * 0.4} ${-tw * 0.6 + lean} ${top * 0.7} ${-tw * 2 + lean} ${top}
    L ${-tw * 0.3 + lean} ${top * 0.82} L ${tw * 0.2 + lean} ${top * 1.02} L ${tw * 0.7 + lean} ${top * 0.8}
    L ${tw * 2.2 + lean} ${top * 0.98} C ${tw * 0.8 + lean} ${top * 0.6} ${tw * 0.8} ${top * 0.35} ${tw * 1.1} 0 Z`;
  return (
    <g>
      <path d={d} fill={fill} stroke={ink} strokeWidth={lw} strokeLinejoin="round" />
      {kind === 'banyan' &&
        [-0.55, -0.4, -0.22, 0.25, 0.42, 0.6].map((fx, i) => (
          <line key={i} x1={fx * s} y1={-0.52 * s} x2={fx * s + hash(seed + i) * 6} y2={-0.52 * s + (0.25 + 0.2 * Math.abs(hash(seed + i * 2))) * s}
            stroke={ink} strokeWidth={lw * 0.55} strokeLinecap="round" opacity={0.8} />
        ))}
    </g>
  );
};

export const Tree: React.FC<{
  kind: 'neem' | 'banyan' | 'eucalyptus'; x: number; y: number; size: number; seed: number;
  fill: string; shade: string; trunk: string; lw: number; ink?: string; inkOpacity?: number;
}> = ({kind, x, y, size, seed, fill, shade, trunk, lw, ink = INK, inkOpacity = 1}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
    <Trunk kind={kind} size={size} fill={trunk} lw={lw} ink={ink} seed={seed} />
    <BlobCanopy blobs={treeBlobs(kind, size, seed)} fill={fill} shade={shade} lw={lw} ink={ink} inkOpacity={inkOpacity} />
  </g>
);

/** Ink-line comic cloud (flat fill, outlined union, halftone underside). */
export const Cloud: React.FC<{x: number; y: number; w: number; seed: number; fill: string; shade: string; lw?: number; ink?: string}> = ({
  x, y, w, seed, fill, shade, lw = 3, ink = INK,
}) => {
  const n = 6;
  const blobs: Blob[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const r = w * (0.11 + 0.08 * Math.sin(t * Math.PI) + 0.03 * hash(seed + i));
    blobs.push({x: (t - 0.5) * w * 0.78, y: -r * 0.55 - Math.sin(t * Math.PI) * w * 0.06, r});
  }
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      <clipPath id={`cl-${seed}-${Math.round(w)}`}>
        <rect x={-w} y={-w} width={w * 2} height={w} />
      </clipPath>
      <g clipPath={`url(#cl-${seed}-${Math.round(w)})`}>
        <BlobCanopy blobs={blobs} fill={fill} shade={shade} lw={lw} ink={ink} halftone="url(#ht-ink-lg)" litShift={0.9} />
      </g>
      <line x1={-w * 0.5} y1={0} x2={w * 0.5} y2={0} stroke={ink} strokeWidth={lw} strokeLinecap="round" />
    </g>
  );
};

/** Vertical gradient stops helper. */
export const VGrad: React.FC<{id: string; stops: [number, string, number?][]; x1?: number; y1?: number; x2?: number; y2?: number}> = ({
  id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1,
}) => (
  <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}>
    {stops.map(([o, c, a], i) => (
      <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />
    ))}
  </linearGradient>
);

/** Rect of halftone dots whose density fades along a gradient (mask). */
export const HalftoneFade: React.FC<{id: string; x: number; y: number; w: number; h: number; pattern?: string; from?: number; to?: number; horizontal?: boolean}> = ({
  id, x, y, w, h, pattern = 'url(#ht-ink-lg)', from = 1, to = 0, horizontal = false,
}) => (
  <g>
    <defs>
      <linearGradient id={`${id}-g`} x1={0} y1={0} x2={horizontal ? 1 : 0} y2={horizontal ? 0 : 1}>
        <stop offset={0} stopColor="#fff" stopOpacity={from} />
        <stop offset={1} stopColor="#fff" stopOpacity={to} />
      </linearGradient>
      <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x={x} y={y} width={w} height={h}>
        <rect x={x} y={y} width={w} height={h} fill={`url(#${id}-g)`} />
      </mask>
    </defs>
    <rect x={x} y={y} width={w} height={h} fill={pattern} mask={`url(#${id}-m)`} />
  </g>
);

/** Little V-shaped ink bird with deterministic flap. */
export const Bird: React.FC<{x: number; y: number; s: number; frame: number; seed: number; ink?: string}> = ({x, y, s, frame, seed, ink = INK}) => {
  const f = Math.sin(frame * 0.45 + seed * 2.1);
  const wy = -s * 0.5 * f;
  return (
    <path
      d={`M ${x - s} ${y + wy} Q ${x - s * 0.45} ${y - s * 0.35 + wy * 0.3} ${x} ${y} Q ${x + s * 0.45} ${y - s * 0.35 + wy * 0.3} ${x + s} ${y + wy}`}
      fill="none" stroke={ink} strokeWidth={Math.max(2, s * 0.16)} strokeLinecap="round" strokeLinejoin="round"
    />
  );
};

/** Steam wisp: deterministic rising S-curve strokes. */
export const Steam: React.FC<{x: number; y: number; frame: number; h?: number; w?: number; n?: number; seed?: number; color?: string; sw?: number; opacity?: number; /** optional ink-ish outline colour for light backgrounds */ outline?: string}> = ({
  x, y, frame, h = 120, w = 22, n = 3, seed = 0, color = '#FFFFFF', sw = 6, opacity = 0.85, outline,
}) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const cyc = 48 + i * 7;
    const t = wrap(frame + i * (cyc / n) + seed * 13, cyc) / cyc; // 0..1 life
    const rise = t * h;
    const ox = (i - (n - 1) / 2) * w * 0.9;
    const sway = noise1(frame / 18 + i * 3 + seed, seed + i) * w;
    const a = Math.sin(t * Math.PI) * opacity;
    const y0 = y - rise;
    const len = h * 0.55;
    const d = `M ${x + ox} ${y0} C ${x + ox + w + sway} ${y0 - len * 0.33} ${x + ox - w + sway} ${y0 - len * 0.66} ${x + ox + sway * 0.6} ${y0 - len}`;
    if (outline) out.push(<path key={`o${i}`} d={d} fill="none" stroke={outline} strokeWidth={sw * (1 - t * 0.4) + 5} strokeLinecap="round" opacity={a * 0.6} />);
    out.push(<path key={i} d={d} fill="none" stroke={color} strokeWidth={sw * (1 - t * 0.4)} strokeLinecap="round" opacity={a} />);
  }
  return <g>{out}</g>;
};

/** Deterministic pseudo-random in [0,1). */
export const rnd = (n: number) => 0.5 + 0.5 * hash(n);
