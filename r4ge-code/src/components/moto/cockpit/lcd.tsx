import React from 'react';

/** Seven-segment display drawn as shapes (always crisp, no font needed). */
const MAP: Record<string, string> = {'0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abfgcd', N: 'efabc', '-': 'g', ' ': ''};

const segs = (w: number, h: number, t: number): Record<string, string> => {
  const g = t * 0.14; // gap between segments
  const m = h / 2;
  const hz = (y: number) => `M${g + t / 2} ${y} l${t / 2} ${-t / 2} H${w - t - g} l${t / 2} ${t / 2} l${-t / 2} ${t / 2} H${t + g} Z`;
  const vt = (x: number, y0: number, y1: number) => `M${x} ${y0 + g} l${t / 2} ${t / 2} V${y1 - g - t / 2} l${-t / 2} ${t / 2} l${-t / 2} ${-t / 2} V${y0 + g + t / 2} Z`;
  return {
    a: hz(t / 2), g: hz(m), d: hz(h - t / 2),
    f: vt(t / 2, t / 2, m), b: vt(w - t / 2, t / 2, m), e: vt(t / 2, m, h - t / 2), c: vt(w - t / 2, m, h - t / 2),
  };
};

/** Text of 0-9, N, '-', ':' and '.', right- or left-aligned at x; y = top. Returns its own ghost segments. */
export const Seg7: React.FC<{t: string; x: number; y: number; h: number; w?: number; stroke?: number; on: string; off?: string; anchor?: 'start' | 'end' | 'middle'; slant?: number; glow?: string}> = ({t, x, y, h, w = h * 0.56, stroke = h * 0.15, on, off, anchor = 'start', slant = 6, glow}) => {
  const S = segs(w, h, stroke);
  const adv = w + stroke * 0.9;
  const dot = stroke * 1.9;
  let cx = 0;
  const out: {ch: string; x: number}[] = [];
  for (const ch of t) {
    out.push({ch, x: cx});
    cx += ch === ':' || ch === '.' ? dot : adv;
  }
  const W = cx - stroke * 0.9;
  const x0 = anchor === 'end' ? x - W : anchor === 'middle' ? x - W / 2 : x;
  const lit = out.map((o) => {
    if (o.ch === ':') return [0.3, 0.7].map((k) => `M${o.x} ${h * k - stroke / 2} h${stroke} v${stroke} h${-stroke} Z`).join('');
    if (o.ch === '.') return `M${o.x} ${h - stroke} h${stroke} v${stroke} h${-stroke} Z`;
    return '';
  });
  const digits = (keep: (ch: string, k: string) => boolean, fill: string) =>
    out.map((o, i) => (o.ch === ':' || o.ch === '.' ? null : <path key={i} transform={`translate(${o.x.toFixed(2)} 0)`} d={'abcdefg'.split('').filter((k) => keep(o.ch, k)).map((k) => S[k]).join('')} fill={fill} />));
  return (
    <g transform={`translate(${x0.toFixed(2)} ${y}) skewX(${-slant})`}>
      {off ? digits((ch, k) => !(MAP[ch] ?? '').includes(k), off) : null}
      {glow ? <rect x={-h * 0.15} y={-h * 0.1} width={W + h * 0.3} height={h * 1.2} rx={h * 0.2} fill={glow} opacity={0.1} /> : null}
      {digits((ch, k) => (MAP[ch] ?? '').includes(k), on)}
      <path d={lit.join('')} fill={on} />
    </g>
  );
};

/** Small printed label (units, lamp names). */
export const Lbl: React.FC<{x: number; y: number; t: string; s?: number; c: string; a?: 'start' | 'middle' | 'end'}> = ({x, y, t, s = 17, c, a = 'middle'}) => (
  <text x={x} y={y} textAnchor={a} fontSize={s} fill={c} style={{fontFamily: 'Inter, sans-serif', fontWeight: 800, letterSpacing: '0.02em'}}>
    {t}
  </text>
);

/** Turn-signal arrow, tip at (x, y); dir -1 left, +1 right. */
export const TurnArrow: React.FC<{x: number; y: number; dir: 1 | -1; on: boolean; s?: number}> = ({x, y, dir, on, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${dir * s} ${s})`}>
    {on ? <circle cx={-13} cy={0} r={27} fill="#35E07A" opacity={0.22} /> : null}
    <path d="M0 0 L-14 -13 V-6 H-27 V6 H-14 V13 Z" fill={on ? '#3DF08A' : '#22352B'} stroke={on ? '#0D3B22' : '#101614'} strokeWidth={2} strokeLinejoin="round" />
  </g>
);

/** High-beam symbol (lamp + level rays), centre (x, y). */
export const BeamIcon: React.FC<{x: number; y: number; on: boolean; s?: number}> = ({x, y, on, s = 1}) => {
  const c = on ? '#4C9BFF' : '#1F2C3E';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {on ? <circle r={20} fill={c} opacity={0.22} /> : null}
      <path d="M1 -9 H4 Q14 -8 14 0 Q14 8 4 9 H1 Z" fill={c} />
      <path d="M-4 -8 H-14 M-4 -2.7 H-14 M-4 2.7 H-14 M-4 8 H-14" stroke={c} strokeWidth={2.8} strokeLinecap="round" />
    </g>
  );
};

/** Fuel pump symbol, centre (x, y). */
export const FuelIcon: React.FC<{x: number; y: number; c: string; s?: number}> = ({x, y, c, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-7 8 V-7 Q-7 -9 -5 -9 H2 Q4 -9 4 -7 V8 Z M-4.4 -6 V-1.6 H1.4 V-6 Z" fill={c} fillRule="evenodd" />
    <path d="M4 1 H6 Q7.4 1 7.4 3 V5 Q9 6.6 10 5 V-3 L6.8 -6.4" fill="none" stroke={c} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
