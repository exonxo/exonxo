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

/** Mix two #RRGGBB colours (t = 0 -> a, 1 -> b). */
export const mix = (a: string, b: string, t: number) => {
  const pa = parseInt(a.slice(1, 7), 16);
  const pb = parseInt(b.slice(1, 7), 16);
  const ch = (p: number, s: number) => (p >> s) & 255;
  const c = (s: number) => Math.round(ch(pa, s) + (ch(pb, s) - ch(pa, s)) * t);
  return `#${((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1)}`;
};

/**
 * Canopy blobs for an Indian roadside tree, relative to trunk base (0,0), px.
 * v2.1: each primary clump is broken into smaller leaf masses so the silhouette is irregular
 * and leafy instead of a puffy cartoon cloud.
 */
export const treeBlobs = (kind: 'neem' | 'banyan' | 'eucalyptus' | 'bush', size: number, seed: number): Blob[] => {
  const out: Blob[] = [];
  const spec = {
    neem: {n: 15, cx: 0, cy: -0.66, rx: 0.46, ry: 0.27, r0: 0.11, r1: 0.17, sub: 4},
    banyan: {n: 22, cx: 0, cy: -0.6, rx: 0.8, ry: 0.19, r0: 0.1, r1: 0.16, sub: 4},
    eucalyptus: {n: 18, cx: 0, cy: -0.74, rx: 0.24, ry: 0.3, r0: 0.055, r1: 0.09, sub: 3},
    bush: {n: 9, cx: 0, cy: -0.28, rx: 0.42, ry: 0.13, r0: 0.14, r1: 0.21, sub: 4},
  }[kind];
  // fill the middle first (drawn underneath)
  out.push({x: spec.cx * size, y: spec.cy * size, r: spec.r1 * size * 1.05});
  for (let i = 0; i < spec.n; i++) {
    const a = (i / spec.n) * Math.PI * 2 + hash(seed + i * 3.1) * 0.6;
    const d = 0.35 + 0.65 * Math.abs(hash(seed + i * 7.3));
    const bx = (spec.cx + Math.cos(a) * spec.rx * d) * size;
    const by = (spec.cy + Math.sin(a) * spec.ry * d) * size;
    const br = (spec.r0 + (spec.r1 - spec.r0) * (0.5 + 0.5 * hash(seed + i * 1.7))) * size;
    out.push({x: bx, y: by, r: br * 0.78});
    for (let j = 0; j < spec.sub; j++) {
      const sa = hash(seed + i * 5.9 + j * 2.3) * Math.PI + (j / spec.sub) * Math.PI * 2;
      const sd = br * (0.45 + 0.3 * Math.abs(hash(seed + i * 2.2 + j * 9.1)));
      out.push({x: bx + Math.cos(sa) * sd, y: by + Math.sin(sa) * sd * 0.8, r: br * (0.34 + 0.22 * Math.abs(hash(seed + i * 4.4 + j)))});
    }
  }
  return out;
};

/**
 * Canopy as a union of leaf masses, lit from the upper right (the series key light).
 * v2.1 default is painterly and outline-free: dark silhouette, mid-tone body, lit crown, soft highlight.
 * Pass `outline` to get the old ink contour back (only for foreground props).
 */
export const BlobCanopy: React.FC<{
  blobs: Blob[]; fill: string; shade: string; lw: number; ink?: string; halftone?: string; litShift?: number; inkOpacity?: number;
  /** draw the ink contour (v1 look). Default false. */
  outline?: boolean;
  /** highlight colour on the lit crown (default: fill lightened) */
  highlight?: string;
}> = ({blobs, fill, shade, lw, ink = INK, halftone = 'none', litShift = 1, inkOpacity = 1, outline = false, highlight}) => {
  if (!blobs.length) return null;
  // canopy-level lighting: blobs toward the upper right are lit, lower left fall into shade
  let cx = 0;
  let cy = 0;
  for (const b of blobs) {
    cx += b.x;
    cy += b.y;
  }
  cx /= blobs.length;
  cy /= blobs.length;
  let ext = 1;
  for (const b of blobs) ext = Math.max(ext, Math.hypot(b.x - cx, b.y - cy));
  const lit = (b: Blob) => ((b.x - cx) * 0.62 - (b.y - cy) * 0.78) / ext; // -1..1
  const hi = highlight ?? (fill.startsWith('#') && fill.length >= 7 ? mix(fill, '#FFF6D8', 0.22) : fill);
  const deep = shade.startsWith('#') && shade.length >= 7 ? mix(shade, '#000000', 0.22) : shade;
  // global terminator: the body / crown layers are the same masses nudged toward the light, so
  // the shade reads as one crescent on the lower-left of the canopy instead of a rim on every blob
  const o1 = ext * 0.05 * litShift;
  const o2 = ext * 0.11 * litShift;
  return (
    <g>
      {outline && (
        <g opacity={inkOpacity}>
          {blobs.map((b, i) => (
            <circle key={`o${i}`} cx={b.x} cy={b.y} r={b.r + lw} fill={ink} />
          ))}
        </g>
      )}
      {blobs.map((b, i) => (
        <circle key={`s${i}`} cx={b.x} cy={b.y} r={b.r} fill={shade} />
      ))}
      {halftone !== 'none' &&
        blobs.map((b, i) => <circle key={`h${i}`} cx={b.x} cy={b.y} r={b.r} fill={halftone} opacity={0.35} />)}
      {blobs.map((b, i) =>
        lit(b) > -0.7 ? <circle key={`l${i}`} cx={b.x + o1 * 0.6} cy={b.y - o1 * 0.8} r={b.r * 0.88} fill={fill} /> : null,
      )}
      {/* dark pockets between leaf masses */}
      <g opacity={0.28}>
        {blobs.map((b, i) =>
          i % 6 === 1 && lit(b) < 0.3 ? <circle key={`d${i}`} cx={b.x - b.r * 0.15} cy={b.y + b.r * 0.3} r={b.r * 0.42} fill={deep} /> : null,
        )}
      </g>
      <g opacity={0.75}>
        {blobs.map((b, i) =>
          lit(b) > 0.12 ? <circle key={`g${i}`} cx={b.x + o2 * 0.6} cy={b.y - o2 * 0.8} r={b.r * 0.7} fill={hi} /> : null,
        )}
      </g>
    </g>
  );
};

/** Trunk + 2-3 branches for a tree, base at (0,0). Outline-free by default (v2.1). */
export const Trunk: React.FC<{kind: 'neem' | 'banyan' | 'eucalyptus'; size: number; fill: string; lw: number; ink?: string; seed: number; outline?: boolean}> = ({
  kind, size, fill, lw, ink = INK, seed, outline = false,
}) => {
  const s = size;
  const tw = kind === 'banyan' ? 0.07 * s : kind === 'eucalyptus' ? 0.024 * s : 0.04 * s;
  const top = kind === 'eucalyptus' ? -0.72 * s : -0.55 * s;
  const lean = hash(seed) * 0.04 * s;
  const d = `M ${-tw} 0 C ${-tw * 0.8} ${top * 0.4} ${-tw * 0.6 + lean} ${top * 0.7} ${-tw * 2 + lean} ${top}
    L ${-tw * 0.3 + lean} ${top * 0.82} L ${tw * 0.2 + lean} ${top * 1.02} L ${tw * 0.7 + lean} ${top * 0.8}
    L ${tw * 2.2 + lean} ${top * 0.98} C ${tw * 0.8 + lean} ${top * 0.6} ${tw * 0.8} ${top * 0.35} ${tw * 1.1} 0 Z`;
  const hex = fill.startsWith('#') && fill.length >= 7;
  const dark = hex ? mix(fill, '#000000', 0.35) : ink;
  // thin branches reaching into the crown
  const br = [-1, 1, 0.4].map((dir, i) => {
    const x0 = lean * 0.7;
    const y0 = top * (0.55 + i * 0.12);
    const x1 = x0 + dir * s * (kind === 'banyan' ? 0.42 : kind === 'eucalyptus' ? 0.08 : 0.2) * (0.7 + 0.3 * Math.abs(hash(seed + i)));
    const y1 = y0 + top * (kind === 'banyan' ? 0.12 : 0.35);
    return `M ${x0.toFixed(1)} ${y0.toFixed(1)} Q ${((x0 + x1) / 2).toFixed(1)} ${(y0 + top * 0.04).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  });
  return (
    <g>
      {br.map((b, i) => (
        <path key={`b${i}`} d={b} fill="none" stroke={fill} strokeWidth={Math.max(2, tw * 0.45)} strokeLinecap="round" />
      ))}
      <path d={d} fill={fill} stroke={outline ? ink : 'none'} strokeWidth={outline ? lw : 0} strokeLinejoin="round" />
      {/* shaded (left) side: key light is upper right */}
      <path d={d} fill={dark} opacity={0.45} transform={`translate(${(-tw * 0.55).toFixed(2)} 0) scale(0.5 1)`} />
      {kind === 'banyan' &&
        [-0.55, -0.4, -0.22, 0.25, 0.42, 0.6].map((fx, i) => (
          <line key={i} x1={fx * s} y1={-0.52 * s} x2={fx * s + hash(seed + i) * 6} y2={-0.52 * s + (0.25 + 0.2 * Math.abs(hash(seed + i * 2))) * s}
            stroke={outline ? ink : dark} strokeWidth={outline ? lw * 0.55 : Math.max(1.5, s * 0.006)} strokeLinecap="round" opacity={outline ? 0.8 : 0.55} />
        ))}
    </g>
  );
};

export const Tree: React.FC<{
  kind: 'neem' | 'banyan' | 'eucalyptus'; x: number; y: number; size: number; seed: number;
  fill: string; shade: string; trunk: string; lw: number; ink?: string; inkOpacity?: number;
  /** ink contours (v1 look). Default false. */
  outline?: boolean;
  highlight?: string;
}> = ({kind, x, y, size, seed, fill, shade, trunk, lw, ink = INK, inkOpacity = 1, outline = false, highlight}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
    <Trunk kind={kind} size={size} fill={trunk} lw={lw} ink={ink} seed={seed} outline={outline} />
    <BlobCanopy blobs={treeBlobs(kind, size, seed)} fill={fill} shade={shade} lw={lw} ink={ink} inkOpacity={inkOpacity} outline={outline} highlight={highlight} />
  </g>
);

/**
 * Soft cumulus / fair-weather cloud (v2.1): flat base, soft edges, no ink line.
 * `lw`/`ink` only apply with `outline` (v1 look).
 */
export const Cloud: React.FC<{
  x: number; y: number; w: number; seed: number; fill: string; shade: string; lw?: number; ink?: string;
  outline?: boolean;
  /** 0..1 overall opacity (default 0.95) */
  opacity?: number;
  /** edge softness in px (default w * 0.012) */
  soft?: number;
  /** vertical squash, 1 = default height */
  flat?: number;
}> = ({x, y, w, seed, fill, shade, lw = 3, ink = INK, outline = false, opacity = 0.95, soft, flat = 1}) => {
  const id = useSvgId(`cl${seed}`);
  const n = 9;
  const blobs: Blob[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const bell = Math.sin(t * Math.PI);
    const r = w * (0.06 + 0.07 * bell * (0.7 + 0.3 * Math.abs(hash(seed + i))) + 0.015 * hash(seed + i * 2.7));
    blobs.push({x: (t - 0.5) * w * 0.86 + hash(seed + i * 4.1) * w * 0.02, y: -r * 0.5 - bell * w * 0.05 * (0.6 + 0.4 * Math.abs(hash(seed + i * 3.3))), r});
  }
  // a couple of upper towers
  for (let j = 0; j < 3; j++) {
    const t = 0.3 + 0.4 * (0.5 + 0.5 * hash(seed + j * 6.1));
    const r = w * (0.07 + 0.04 * Math.abs(hash(seed + j * 8.8)));
    blobs.push({x: (t - 0.5) * w * 0.7, y: -w * 0.1 - r * 0.6, r});
  }
  const sy = 0.78 * flat;
  const sd = soft ?? w * 0.012;
  const hi = fill.startsWith('#') && fill.length >= 7 ? mix(fill, '#FFFFFF', 0.6) : fill;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} opacity={opacity}>
      <defs>
        <clipPath id={`${id}-c`}>
          <rect x={-w} y={-w} width={w * 2} height={w} />
        </clipPath>
        <filter id={`${id}-f`} x="-20%" y="-60%" width="140%" height="180%">
          <feGaussianBlur stdDeviation={sd.toFixed(2)} />
        </filter>
        <linearGradient id={`${id}-g`} x1={0} y1={-w * 0.3} x2={0} y2={0} gradientUnits="userSpaceOnUse">
          <stop offset={0} stopColor={shade} stopOpacity={0} />
          <stop offset={1} stopColor={shade} stopOpacity={0.9} />
        </linearGradient>
      </defs>
      <g filter={sd > 0.2 ? `url(#${id}-f)` : undefined}>
        <g clipPath={`url(#${id}-c)`} transform={`scale(1 ${sy.toFixed(3)})`}>
          {outline && blobs.map((b, i) => <circle key={`o${i}`} cx={b.x} cy={b.y} r={b.r + lw} fill={ink} />)}
          {blobs.map((b, i) => (
            <circle key={`m${i}`} cx={b.x} cy={b.y} r={b.r} fill={fill} />
          ))}
          {blobs.map((b, i) => (
            <circle key={`h${i}`} cx={b.x + b.r * 0.22} cy={b.y - b.r * 0.3} r={b.r * 0.55} fill={hi} opacity={0.7} />
          ))}
          {blobs.map((b, i) => (
            <circle key={`g${i}`} cx={b.x} cy={b.y} r={b.r} fill={`url(#${id}-g)`} />
          ))}
        </g>
      </g>
      {outline && <line x1={-w * 0.5} y1={0} x2={w * 0.5} y2={0} stroke={ink} strokeWidth={lw} strokeLinecap="round" />}
    </g>
  );
};

/** Thin, wind-stretched cirrus streak (soft, no outline). (x,y) = centre. */
export const Wisp: React.FC<{x: number; y: number; w: number; seed: number; color?: string; opacity?: number; tilt?: number}> = ({
  x, y, w, seed, color = '#FFFFFF', opacity = 0.55, tilt = -4,
}) => {
  const id = useSvgId(`ws${seed}`);
  const parts = Array.from({length: 5}).map((_, i) => ({
    dx: (i - 2) * w * 0.17 + hash(seed + i) * w * 0.05,
    dy: hash(seed + i * 3.7) * w * 0.025,
    rx: w * (0.16 + 0.08 * Math.abs(hash(seed + i * 1.9))),
    ry: w * (0.012 + 0.012 * Math.abs(hash(seed + i * 2.9))),
  }));
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt})`} opacity={opacity}>
      <defs>
        <filter id={`${id}-f`} x="-30%" y="-300%" width="160%" height="700%">
          <feGaussianBlur stdDeviation={`${(w * 0.03).toFixed(1)} ${(w * 0.008).toFixed(1)}`} />
        </filter>
      </defs>
      <g filter={`url(#${id}-f)`}>
        {parts.map((p, i) => (
          <ellipse key={i} cx={p.dx} cy={p.dy} rx={p.rx} ry={p.ry} fill={color} />
        ))}
      </g>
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

/* ---------------------------------------------------------------------------------------------
 * Bengal-plains vegetation (v2.1). All outline-free, lit from the upper right, base at (0,0).
 * ------------------------------------------------------------------------------------------- */

const qPt = (p0: number[], p1: number[], p2: number[], t: number) => {
  const u = 1 - t;
  return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
};

/** Pinnate frond as a filled, serrated leaf along a quadratic curve (side or top view). */
const frondPath = (p0: number[], p1: number[], p2: number[], width: number, seed: number, steps = 14) => {
  const up: string[] = [];
  const dn: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [x, y] = qPt(p0, p1, p2, t);
    const [x2, y2] = qPt(p0, p1, p2, Math.min(1, t + 0.02));
    const [x1, y1] = qPt(p0, p1, p2, Math.max(0, t - 0.02));
    let nx = -(y2 - y1);
    let ny = x2 - x1;
    const nl = Math.hypot(nx, ny) || 1;
    nx /= nl;
    ny /= nl;
    if (ny < 0) {
      nx = -nx;
      ny = -ny;
    }
    const w = width * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (0.35 + 0.65 * (1 - t * 0.6));
    const serr = i % 2 === 0 ? 1 : 0.55 + 0.15 * hash(seed + i);
    // leaflets hang below the rachis (gravity), a thinner fringe above
    up.push(`${(x - nx * w * 0.45 * serr).toFixed(1)} ${(y - ny * w * 0.45 * serr).toFixed(1)}`);
    dn.push(`${(x + nx * w * serr).toFixed(1)} ${(y + ny * w * serr).toFixed(1)}`);
  }
  return `M ${up.join(' L ')} L ${dn.reverse().join(' L ')} Z`;
};

/** Coconut or toddy (palmyra) palm, side view. h = total height px. */
export const Palm: React.FC<{
  x: number; y: number; h: number; seed: number; kind?: 'coconut' | 'toddy';
  fill: string; shade: string; trunk: string; highlight?: string;
}> = ({x, y, h, seed, kind = 'coconut', fill, shade, trunk, highlight}) => {
  const lean = (kind === 'coconut' ? 0.16 : 0.03) * h * hash(seed + 1.3);
  const top = [lean, -h * (kind === 'coconut' ? 0.86 : 0.8)];
  const ctl = [lean * 0.15, -h * 0.45];
  const tw0 = h * (kind === 'coconut' ? 0.024 : 0.034);
  const tw1 = h * (kind === 'coconut' ? 0.016 : 0.026);
  // trunk polygon
  const L: string[] = [];
  const R: string[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const [px, py] = qPt([0, 0], ctl, top, t);
    const w = tw0 + (tw1 - tw0) * t + (t < 0.06 ? (0.06 - t) * h * 0.25 : 0);
    L.push(`${(px - w).toFixed(1)} ${py.toFixed(1)}`);
    R.push(`${(px + w).toFixed(1)} ${py.toFixed(1)}`);
  }
  const trunkD = `M ${L.join(' L ')} L ${R.reverse().join(' L ')} Z`;
  const dark = mix(trunk, '#000000', 0.3);
  const hi = highlight ?? mix(fill, '#FFF6D8', 0.25);
  const [cx, cy] = top;
  const fronds: React.ReactNode[] = [];
  if (kind === 'coconut') {
    const n = 13;
    const order = Array.from({length: n}, (_, i) => i).sort((a, b) => hash(seed + a * 3.1) - hash(seed + b * 3.1));
    for (const i of order) {
      const t = i / (n - 1);
      const a = -Math.PI * 1.08 + t * Math.PI * 1.16 + hash(seed + i * 2.7) * 0.18; // fan over the top
      const Lf = h * (0.3 + 0.09 * Math.abs(hash(seed + i * 5.3)));
      const horiz = Math.abs(Math.cos(a));
      const droop = Lf * (0.25 + 0.55 * horiz);
      const p2 = [cx + Math.cos(a) * Lf, cy + Math.sin(a) * Lf * 0.75 + droop];
      const p1 = [cx + Math.cos(a) * Lf * 0.55, cy + Math.sin(a) * Lf * 0.6 - Lf * 0.12];
      const back = hash(seed + i * 9.1) > 0.25 ? 0 : 1;
      const litSide = Math.cos(a) > 0.1;
      fronds.push(<path key={i} d={frondPath([cx, cy], p1, p2, Lf * 0.13, seed + i)} fill={back ? shade : litSide ? fill : mix(fill, shade, 0.45)} />);
      if (litSide && !back) fronds.push(<path key={`h${i}`} d={frondPath([cx, cy], p1, p2, Lf * 0.05, seed + i + 50)} fill={hi} opacity={0.6} />);
    }
    // a couple of old hanging fronds
    [-1, 1].forEach((d, j) => {
      const Lf = h * 0.24;
      fronds.unshift(
        <path key={`old${j}`} d={frondPath([cx, cy], [cx + d * Lf * 0.35, cy + Lf * 0.15], [cx + d * Lf * 0.3, cy + Lf * 0.95], Lf * 0.1, seed + 77 + j)} fill={mix(shade, '#7A6A3A', 0.35)} />,
      );
    });
    fronds.push(
      <g key="nuts">
        {[[-6, 6], [5, 9], [-1, 14], [9, 2]].map(([dx, dy], j) => (
          <circle key={j} cx={cx + dx * h * 0.004} cy={cy + dy * h * 0.004} r={h * 0.018} fill={j % 2 ? mix(fill, '#6B5A20', 0.4) : mix(shade, '#6B5A20', 0.3)} />
        ))}
      </g>,
    );
  } else {
    // toddy palm: crown of stiff, spiky fan leaves radiating from the top
    const n = 14;
    const R0 = h * 0.16;
    fronds.push(<circle key="core" cx={cx} cy={cy - R0 * 0.2} r={R0 * 0.6} fill={mix(fill, shade, 0.6)} />);
    const order = Array.from({length: n}, (_, i) => i).sort((a, b) => hash(seed + a * 1.3) - hash(seed + b * 1.3));
    for (const i of order) {
      const a = -Math.PI * 1.22 + (i / (n - 1)) * Math.PI * 1.44 + hash(seed + i) * 0.15;
      const stalk = R0 * (0.45 + 0.2 * Math.abs(hash(seed + i * 2.2)));
      const fx = cx + Math.cos(a) * stalk;
      const fy = cy - R0 * 0.15 + Math.sin(a) * stalk * 0.85;
      const rr = R0 * (0.55 + 0.2 * Math.abs(hash(seed + i * 4.1)));
      const lit = Math.cos(a) * 0.6 - Math.sin(a) * 0.8;
      const spokes: string[] = [];
      for (let j = 0; j <= 12; j++) {
        const b = a - 0.95 + (j / 12) * 1.9;
        const len = rr * (j % 2 ? 0.62 : 1);
        spokes.push(`${(fx + Math.cos(b) * len).toFixed(1)} ${(fy + Math.sin(b) * len).toFixed(1)}`);
      }
      fronds.push(<path key={i} d={`M ${fx.toFixed(1)} ${fy.toFixed(1)} L ${spokes.join(' L ')} Z`} fill={lit > 0.35 ? fill : lit > -0.3 ? mix(fill, shade, 0.45) : shade} />);
    }
  }
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      <path d={trunkD} fill={trunk} />
      <path d={`M ${L.slice().reverse().join(' L ')}`} fill="none" stroke={dark} strokeWidth={(tw0 * 0.9).toFixed(1)} opacity={0.4} transform={`translate(${(tw0 * 0.45).toFixed(2)} 0)`} />
      {Array.from({length: 14}).map((_, i) => {
        const t = 0.08 + (i / 14) * 0.85;
        const [px, py] = qPt([0, 0], ctl, top, t);
        const w = tw0 + (tw1 - tw0) * t;
        return <line key={i} x1={px - w} y1={py} x2={px + w} y2={py - 2} stroke={dark} strokeWidth={Math.max(0.8, h * 0.002)} opacity={0.35} />;
      })}
      {fronds}
    </g>
  );
};

/** Banana clump, side view. s = height px. */
export const Banana: React.FC<{x: number; y: number; s: number; seed: number; fill: string; shade: string; stem?: string}> = ({x, y, s, seed, fill, shade, stem}) => {
  const stemC = stem ?? mix(fill, '#C8C070', 0.35);
  const stems = [-0.12, 0.02, 0.14].map((dx, i) => ({x: dx * s + hash(seed + i) * s * 0.03, top: -s * (0.42 + 0.12 * Math.abs(hash(seed + i * 2.2))), w: s * 0.035}));
  const leaves: React.ReactNode[] = [];
  stems.forEach((st, i) => {
    const nL = 5;
    for (let j = 0; j < nL; j++) {
      const a = -Math.PI / 2 + (j - (nL - 1) / 2) * 0.62 + hash(seed + i * 7 + j) * 0.25;
      const L = s * (0.4 + 0.12 * Math.abs(hash(seed + i * 3 + j * 1.7)));
      const p0 = [st.x, st.top];
      const p1 = [st.x + Math.cos(a) * L * 0.6, st.top + Math.sin(a) * L * 0.6 - L * 0.1];
      const p2 = [st.x + Math.cos(a) * L, st.top + Math.sin(a) * L * 0.55 + L * 0.35 * Math.abs(Math.cos(a))];
      const lit = Math.cos(a) > 0;
      // broad paddle leaf, a little torn (serrated path)
      const d = frondPath(p0, p1, p2, L * 0.16, seed + i * 11 + j, 10).replace(/^M/, 'M');
      leaves.push(<path key={`${i}-${j}`} d={d} fill={lit ? fill : mix(fill, shade, 0.55)} />);
      leaves.push(<path key={`r${i}-${j}`} d={`M ${p0[0]} ${p0[1]} Q ${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]}`} fill="none" stroke={mix(fill, '#F4F0C0', 0.4)} strokeWidth={Math.max(1, s * 0.005)} opacity={0.55} />);
    }
  });
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      {stems.map((st, i) => (
        <path key={i} d={`M ${st.x - st.w} 0 L ${st.x - st.w * 0.6} ${st.top} L ${st.x + st.w * 0.6} ${st.top} L ${st.x + st.w} 0 Z`} fill={i === 1 ? stemC : mix(stemC, shade, 0.4)} />
      ))}
      {leaves}
    </g>
  );
};

/** Bamboo grove: fountain of arching culms with feathery foliage. s = height px. */
export const Bamboo: React.FC<{x: number; y: number; s: number; seed: number; fill: string; shade: string; culm?: string; highlight?: string}> = ({
  x, y, s, seed, fill, shade, culm, highlight,
}) => {
  const n = 11;
  const culmC = culm ?? mix(fill, '#D8D080', 0.4);
  const culms: {p0: number[]; p1: number[]; p2: number[]}[] = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) - 0.5;
    const spread = t * s * 0.9 + hash(seed + i) * s * 0.06;
    const hh = s * (0.82 + 0.18 * Math.abs(hash(seed + i * 2.3))) * (1 - Math.abs(t) * 0.45);
    culms.push({p0: [t * s * 0.1, 0], p1: [spread * 0.25, -hh * 0.75], p2: [spread, -hh + Math.abs(t) * s * 0.25]});
  }
  const blobs: Blob[] = [];
  culms.forEach((c, i) => {
    for (let j = 0; j < 9; j++) {
      const t = 0.42 + (j / 8) * 0.58;
      const [px, py] = qPt(c.p0, c.p1, c.p2, t);
      blobs.push({x: px + hash(seed + i * 13 + j) * s * 0.06, y: py + s * 0.02 + Math.abs(hash(seed + i * 5 + j)) * s * 0.05, r: s * (0.035 + 0.025 * Math.abs(hash(seed + i * 3 + j * 1.1)))});
    }
  });
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      {culms.map((c, i) => (
        <path key={i} d={`M ${c.p0[0]} ${c.p0[1]} Q ${c.p1[0]} ${c.p1[1]} ${c.p2[0]} ${c.p2[1]}`} fill="none" stroke={i % 3 ? culmC : mix(culmC, shade, 0.4)} strokeWidth={Math.max(1.5, s * 0.009)} strokeLinecap="round" />
      ))}
      <BlobCanopy blobs={blobs} fill={fill} shade={shade} lw={0} highlight={highlight} />
    </g>
  );
};

/** Coconut palm seen from directly above: star of fronds. r = crown radius px. */
export const PalmTop: React.FC<{x: number; y: number; r: number; seed: number; fill: string; shade: string; highlight?: string; rot?: number}> = ({
  x, y, r, seed, fill, shade, highlight, rot = 0,
}) => {
  const n = 11;
  const hi = highlight ?? mix(fill, '#FFF6D8', 0.25);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + hash(seed + i) * 0.25 + rot;
    const L = r * (0.85 + 0.15 * Math.abs(hash(seed + i * 3.3)));
    const bend = hash(seed + i * 5.5) * 0.35;
    const p2 = [Math.cos(a) * L, Math.sin(a) * L];
    const p1 = [Math.cos(a + bend) * L * 0.55, Math.sin(a + bend) * L * 0.55];
    const lit = Math.cos(a) * 0.6 - Math.sin(a) * 0.8;
    out.push(<path key={i} d={frondPath([0, 0], p1, p2, L * 0.16, seed + i, 12)} fill={lit > 0.2 ? fill : lit > -0.4 ? mix(fill, shade, 0.4) : shade} />);
    if (lit > 0.2) out.push(<path key={`h${i}`} d={frondPath([0, 0], p1, p2, L * 0.06, seed + i + 30, 12)} fill={hi} opacity={0.55} />);
  }
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      {out}
      <circle cx={0} cy={0} r={r * 0.1} fill={mix(shade, '#5A4A20', 0.3)} />
    </g>
  );
};
