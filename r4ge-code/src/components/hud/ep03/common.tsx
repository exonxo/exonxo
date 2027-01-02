import React from 'react';
import {FONTS, POST} from '../../../brand/tokens';
import {EASE, hash, ramp} from '../../../lib/anim';

/**
 * Ep03 educational kit ("edu3"): shared tokens + primitives.
 * Everything is a pure function of `frame`. Every rendered text element carries `data-rc`.
 *
 * Colour code: correct = green #35D07F with a ✓, incorrect = R4GE red #FF3B2A with a ✗,
 * neutral = off-white. Type: FONTS.headline (uppercase, stretched) for headings, Inter for labels.
 * Qualitative only: no numbers, percentages, distances or pressures anywhere.
 */
export const E = {
  good: '#35D07F',
  goodDeep: '#1E9E5A',
  bad: POST.red,
  badDeep: '#C42414',
  ink: POST.ink,
  paper: '#F4F1EA',
  paperShade: '#E2DDD2',
  charcoal: POST.charcoal,
  charcoalRaised: POST.charcoalRaised,
  muted: POST.muted,
  cone: '#FF7A1A',
  coneDark: '#C95510',
  soil: '#C49A6C',
  soilShade: '#A47A4E',
  soilLight: '#D4AE82',
  soilFirm: '#BE9466',
  asphalt: '#3A3C41',
  asphaltDark: '#2C2E33',
  asphaltLight: '#4A4C52',
  grass: '#4E8A3E',
  grassDark: '#2F5E2E',
  grassShade: '#24452A',
  rock: '#9A958C',
  rockLight: '#BDB8AE',
  rockDark: '#6E6A63',
  rubber: '#1C1C1F',
  rubberLight: '#34353A',
  water: '#5C8FB0',
  mud: '#5A4230',
} as const;

export type Kind = 'good' | 'bad' | 'neutral';
export const kindColor = (k: Kind) => (k === 'good' ? E.good : k === 'bad' ? E.bad : E.paper);

/** Headline face (uppercase, stretched, 900). */
export const HEAD: React.CSSProperties = {
  fontFamily: FONTS.headline,
  fontStretch: FONTS.headlineStretch,
  fontWeight: 900,
  textTransform: 'uppercase',
  whiteSpace: 'nowrap',
  letterSpacing: '-0.01em',
  lineHeight: 0.92,
};

/** Label face (Inter 800, uppercase, a touch of tracking). */
export const LABEL: React.CSSProperties = {
  fontFamily: FONTS.body,
  fontWeight: 800,
  textTransform: 'uppercase',
  whiteSpace: 'nowrap',
  letterSpacing: '0.04em',
  lineHeight: 1,
};

export const TEXT_SHADOW = '0 4px 18px rgba(0,0,0,0.5), 0 1px 3px rgba(0,0,0,0.45)';
export const CARD_SHADOW = '0 18px 50px rgba(0,0,0,0.35), 0 4px 10px rgba(0,0,0,0.25)';

/** enter/exit envelope (local frame f). */
export const env = (f: number, at: number, exitAt?: number, inDur = 8, outDur = 8) => {
  const i = ramp(f, at, at + inDur, EASE.out);
  const o = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + outDur, EASE.in);
  return {i, o, k: i * (1 - o), on: f >= at && o < 1};
};

/** Overshoot pop 0 -> 1 (peaks ~1.12) over `len` frames from `at`. */
export const popK = (f: number, at: number, len = 9) => {
  const t = (f - at) / len;
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return 1 + 0.12 * Math.sin(Math.PI * t) - (1 - t) ** 3;
};

/** Slam 1.6 -> 1 with a small settle (stamps / hero words). */
export const slam = (t: number, from = 1.6, len = 4) => {
  if (t < 0) return from;
  if (t < len) {
    const u = t / len;
    return from + (1 - from) * u * u;
  }
  const s = t - len;
  return 1 - 0.06 * Math.exp(-s / 2.2) * Math.cos(s * 1.3);
};

/** Stroke draw-on props for an SVG path (k 0..1). Needs no length measurement. */
export const drawOn = (k: number): React.SVGProps<SVGPathElement> => ({
  pathLength: 1,
  strokeDasharray: '1 1',
  strokeDashoffset: 1 - Math.max(0, Math.min(1, k)),
  opacity: k <= 0.001 ? 0 : undefined,
});

/** Deterministic pseudo-random in [0,1). */
export const rnd = (n: number) => hash(n) * 0.5 + 0.5;

/** Positioned layer in which children use local px coordinates; `scale` about the top-left. */
export const Layer: React.FC<{x?: number; y?: number; scale?: number; w?: number; h?: number; opacity?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  x = 0,
  y = 0,
  scale = 1,
  w = 1080,
  h = 1920,
  opacity,
  children,
  style,
}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      width: w,
      height: h,
      transformOrigin: '0 0',
      transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${scale.toFixed(4)})`,
      opacity,
      pointerEvents: 'none',
      ...style,
    }}
  >
    {children}
  </div>
);

/** An overflow-visible SVG whose user space = the parent's px space. */
export const Svg: React.FC<{children: React.ReactNode; w?: number; h?: number; style?: React.CSSProperties}> = ({children, w = 1080, h = 1920, style}) => (
  <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', ...style}}>
    {children}
  </svg>
);

/** ✓ / ✗ verdict disc (SVG). k = pop progress (0..1+), glyph draws on after the disc lands. */
export const VerdictMark: React.FC<{x: number; y: number; r: number; kind: 'good' | 'bad'; k: number; ring?: boolean}> = ({x, y, r, kind, k, ring = true}) => {
  if (k <= 0.001) return null;
  const g = Math.max(0, Math.min(1, (k - 0.35) / 0.65));
  const d = kind === 'good' ? 'M-0.44 0.02 L-0.13 0.33 L0.46 -0.3' : 'M-0.3 -0.3 L0.3 0.3 M0.3 -0.3 L-0.3 0.3';
  return (
    <g transform={`translate(${x} ${y}) scale(${(r * k).toFixed(3)})`}>
      <circle r={1.08} fill="rgba(0,0,0,0.28)" cy={0.08} />
      <circle r={1} fill={kindColor(kind)} />
      {ring ? <circle r={1} fill="none" stroke={E.ink} strokeOpacity={0.18} strokeWidth={0.06} /> : null}
      <path d={d} fill="none" stroke={E.ink} strokeWidth={0.2} strokeLinecap="round" strokeLinejoin="round" {...drawOn(g)} />
    </g>
  );
};

/** Inline HTML ✓/✗ disc (for labels / list rows). */
export const MarkDisc: React.FC<{kind: 'good' | 'bad'; size: number; k?: number; style?: React.CSSProperties}> = ({kind, size, k = 1, style}) => (
  <svg width={size} height={size} viewBox="-1.15 -1.15 2.3 2.3" style={{display: 'block', flex: 'none', overflow: 'visible', ...style}}>
    <VerdictMark x={0} y={0} r={1} kind={kind} k={k} ring={false} />
  </svg>
);

/**
 * Leader-line callout, drawn in the PARENT's px space (place inside any positioned box).
 * Anchor dot pops at `at`, the line draws to the label point, then the label chip opens away from
 * the anchor. kind 'good'/'bad' chips are green/red with a ✓/✗; 'neutral' is off-white.
 */
export const Callout: React.FC<{
  frame: number;
  at: number;
  exitAt?: number;
  anchor: [number, number];
  label: [number, number];
  text: string;
  kind?: Kind;
  rc: string;
  size?: number;
  /** show the ✓/✗ in the chip (default true for good/bad) */
  mark?: boolean;
  /** which way the chip opens from the label point (default: away from the anchor) */
  side?: 'left' | 'right';
  /** chip opacity multiplier (e.g. to dim) */
  dim?: number;
}> = ({frame: f, at, exitAt, anchor, label, text, kind = 'neutral', rc, size = 34, mark, side, dim = 1}) => {
  const t = f - at;
  if (t < 0) return null;
  const out = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 8, EASE.in);
  if (out >= 1) return null;
  const col = kindColor(kind);
  const dir = side ? (side === 'right' ? 1 : -1) : label[0] >= anchor[0] ? 1 : -1;
  const dotK = popK(t, 0, 7);
  const lineK = ramp(t, 3, 13, EASE.out);
  const chipK = ramp(t, 10, 18, EASE.out);
  const markK = popK(t, 14, 9);
  const elbow: [number, number] = [label[0] - dir * Math.min(40, Math.abs(label[0] - anchor[0]) * 0.4), label[1]];
  const d = `M${anchor[0]} ${anchor[1]} L${elbow[0]} ${elbow[1]} L${label[0]} ${label[1]}`;
  const showMark = (mark ?? kind !== 'neutral') && kind !== 'neutral';
  const fill = kind === 'neutral' ? E.paper : col;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, opacity: (1 - out) * dim}}>
      <svg width={1} height={1} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d={d} fill="none" stroke="rgba(0,0,0,0.55)" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" {...drawOn(lineK)} />
        <path d={d} fill="none" stroke={fill} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" {...drawOn(lineK)} />
        <g transform={`translate(${anchor[0]} ${anchor[1]}) scale(${dotK.toFixed(3)})`}>
          <circle r={15} fill={fill} opacity={0.28} />
          <circle r={9} fill={E.ink} />
          <circle r={6} fill={fill} />
        </g>
      </svg>
      {chipK > 0.001 && (
        <div
          data-rc={rc}
          style={{
            position: 'absolute',
            left: label[0],
            top: label[1],
            transform: `translate(${dir > 0 ? 0 : -100}%, -50%) scale(${(0.85 + 0.15 * chipK).toFixed(3)})`,
            transformOrigin: dir > 0 ? '0% 50%' : '100% 50%',
            opacity: chipK,
            display: 'flex',
            alignItems: 'center',
            flexDirection: dir > 0 ? 'row' : 'row-reverse',
            gap: size * 0.32,
            padding: `${size * 0.3}px ${size * 0.5}px`,
            paddingLeft: showMark && dir > 0 ? size * 0.3 : size * 0.5,
            paddingRight: showMark && dir < 0 ? size * 0.3 : size * 0.5,
            background: fill,
            borderRadius: size * 0.36,
            boxShadow: '0 8px 22px rgba(0,0,0,0.35), 0 2px 4px rgba(0,0,0,0.3)',
            ...LABEL,
            fontWeight: 900,
            fontSize: size,
            color: E.ink,
          }}
        >
          {showMark ? <MarkDisc kind={kind as 'good' | 'bad'} size={size * 1.05} k={markK} style={{filter: 'none'}} /> : null}
          <span>{text}</span>
        </div>
      )}
    </div>
  );
};

/** Top-down soft training cone (px). Orange base + cone with a white band. */
export const ConeTop: React.FC<{x: number; y: number; s?: number; tip?: number; rot?: number; fallen?: number}> = ({x, y, s = 1, rot = 0, fallen = 0}) => {
  if (fallen > 0.01) {
    // knocked over: lying on its side (side silhouette seen from above)
    return (
      <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
        <ellipse cx={4} cy={6} rx={30} ry={16} fill="rgba(0,0,0,0.22)" />
        <path d="M-26 -14 L-26 14 L24 4 L24 -4 Z" fill={E.cone} stroke={E.ink} strokeWidth={2.4} strokeLinejoin="round" />
        <path d="M-8 -10.4 L-8 10.4 L4 8 L4 -8 Z" fill="#FFFFFF" />
        <rect x={-34} y={-20} width={9} height={40} rx={3} fill={E.coneDark} stroke={E.ink} strokeWidth={2.4} />
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <ellipse cx={4} cy={5} rx={24} ry={24} fill="rgba(0,0,0,0.22)" />
      <rect x={-20} y={-20} width={40} height={40} rx={8} fill={E.coneDark} stroke={E.ink} strokeWidth={2.4} />
      <circle r={15} fill={E.cone} stroke={E.ink} strokeWidth={2.2} />
      <circle r={9.5} fill="none" stroke="#FFFFFF" strokeWidth={4} />
      <circle r={4} fill={E.cone} />
      <circle cx={-1.2} cy={-1.4} r={1.6} fill="#FFD2B0" />
    </g>
  );
};

/** Speckled ground texture inside a rect (deterministic). */
export const Speckle: React.FC<{x: number; y: number; w: number; h: number; n: number; seed: number; colors: string[]; rMin?: number; rMax?: number; opacity?: number}> = ({
  x,
  y,
  w,
  h,
  n,
  seed,
  colors,
  rMin = 1.2,
  rMax = 3.2,
  opacity = 1,
}) => (
  <g opacity={opacity}>
    {Array.from({length: n}, (_, i) => {
      const px = x + rnd(seed + i * 3.17) * w;
      const py = y + rnd(seed + i * 7.31 + 11) * h;
      const r = rMin + rnd(seed + i * 1.91 + 5) * (rMax - rMin);
      return <circle key={i} cx={px.toFixed(1)} cy={py.toFixed(1)} r={r.toFixed(2)} fill={colors[i % colors.length]} />;
    })}
  </g>
);

/** Arc-length parametrised polyline helper for paths given as a sampler p(u), u in 0..1. */
export const arcTable = (p: (u: number) => [number, number], n = 400) => {
  const pts: [number, number][] = [];
  const len: number[] = [0];
  for (let i = 0; i <= n; i++) pts.push(p(i / n));
  for (let i = 1; i <= n; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = len[n];
  /** point + heading (deg, 0 = up/-y, clockwise) at arc fraction s (0..1) */
  const at = (s: number) => {
    const target = Math.max(0, Math.min(1, s)) * total;
    let lo = 0;
    let hi = n;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (len[mid] < target) lo = mid;
      else hi = mid;
    }
    const seg = len[hi] - len[lo] || 1;
    const u = (target - len[lo]) / seg;
    const x = pts[lo][0] + (pts[hi][0] - pts[lo][0]) * u;
    const y = pts[lo][1] + (pts[hi][1] - pts[lo][1]) * u;
    const dx = pts[hi][0] - pts[lo][0];
    const dy = pts[hi][1] - pts[lo][1];
    const heading = (Math.atan2(dx, -dy) * 180) / Math.PI;
    return {x, y, heading};
  };
  /** SVG path of the portion from s0 to s1 */
  const d = (s0 = 0, s1 = 1, step = 2) => {
    const a = Math.max(0, s0);
    const b = Math.min(1, s1);
    if (b <= a) return '';
    const m = Math.max(2, Math.round(((b - a) * n) / step));
    let out = '';
    for (let i = 0; i <= m; i++) {
      const q = at(a + ((b - a) * i) / m);
      out += `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)} `;
    }
    return out;
  };
  return {at, d, total};
};

/** Chevron arrow (pointing up in local space) for path direction marks. */
export const Chevron: React.FC<{x: number; y: number; heading: number; s?: number; color: string; opacity?: number}> = ({x, y, heading, s = 1, color, opacity = 1}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${heading.toFixed(1)}) scale(${s})`} opacity={opacity}>
    <path d="M-11 7 L0 -6 L11 7" fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M-11 7 L0 -6 L11 7" fill="none" stroke={color} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

/** Attention / gaze cone (wedge) from (x,y) toward heading, length L, half-angle deg. */
export const GazeCone: React.FC<{x: number; y: number; heading: number; L: number; half?: number; color: string; k?: number; id: string}> = ({x, y, heading, L, half = 16, color, k = 1, id}) => {
  if (k <= 0.001) return null;
  const a = (half * Math.PI) / 180;
  const l = L * k;
  const dx = Math.sin(a) * l;
  const dy = Math.cos(a) * l;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${heading.toFixed(1)})`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2={-l} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={color} stopOpacity={0.75} />
          <stop offset="1" stopColor={color} stopOpacity={0.08} />
        </linearGradient>
      </defs>
      <path d={`M0 0 L${-dx} ${-dy} A${l} ${l} 0 0 1 ${dx} ${-dy} Z`} fill={`url(#${id})`} />
      <path d={`M0 0 L${-dx} ${-dy} M0 0 L${dx} ${-dy}`} stroke={color} strokeWidth={2.5} strokeOpacity={0.8} strokeDasharray="7 7" fill="none" />
      <circle r={7} fill={color} stroke={E.ink} strokeWidth={2.5} />
    </g>
  );
};

/** Small off-white chip under a lane/swatch (Inter, no mark). */
export const Tag: React.FC<{text: string; x: number; y: number; size?: number; rc: string; k?: number; color?: string; bg?: string; align?: 'center' | 'left' | 'right'}> = ({
  text,
  x,
  y,
  size = 30,
  rc,
  k = 1,
  color = E.ink,
  bg = E.paper,
  align = 'center',
}) =>
  k <= 0.001 ? null : (
    <div
      data-rc={rc}
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${align === 'center' ? -50 : align === 'right' ? -100 : 0}%, -50%) translateY(${((1 - k) * 10).toFixed(1)}px)`,
        opacity: k,
        padding: `${size * 0.28}px ${size * 0.5}px`,
        background: bg,
        borderRadius: size * 0.32,
        boxShadow: '0 6px 18px rgba(0,0,0,0.3)',
        ...LABEL,
        fontWeight: 900,
        fontSize: size,
        color,
      }}
    >
      {text}
    </div>
  );
