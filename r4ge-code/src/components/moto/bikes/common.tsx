import React from 'react';
import {AMBER, AMBER_OFF, along, f, forkDir, forkFwd, Glow, INK, LD, LW, P, Panel, pipe, RIM, TAIL_OFF, TAIL_RED, tube} from '../ink';

export type Lights = {
  head: boolean;
  brake: boolean;
  /** which indicator is lit THIS frame (already blink-gated) */
  left: boolean;
  right: boolean;
};

export type ArtProps = {
  frame: number;
  bob: number; // body vertical offset (cm, + = down)
  lights: Lights;
  rearWheel: React.ReactNode;
  frontWheel: React.ReactNode;
  /** paint scheme id (per-bike; unknown / undefined = the bike's default look) */
  livery?: string;
  /** 'full' (default) draws bolts, seams, hoses…; 'low' = strong shapes only, for bikes smaller than ~1/4 of the frame width */
  detail?: DetailLevel;
};
export type DetailLevel = 'full' | 'low';

/** Small round indicator lamp (side view). */
export const Indicator: React.FC<{x: number; y: number; on: boolean; r?: number; far?: boolean; stalkTo?: [number, number]; rx?: number}> = ({
  x,
  y,
  on,
  r = 1.9,
  far,
  stalkTo,
  rx,
}) => (
  <g opacity={far && !on ? 0.85 : 1}>
    {stalkTo ? <path d={`M${stalkTo[0]} ${stalkTo[1]} L${x} ${y}`} stroke={INK} strokeWidth={1.6} strokeLinecap="round" /> : null}
    {on ? <Glow cx={x} cy={y} r={r * 6} color={AMBER} o={0.9} /> : null}
    <ellipse cx={x} cy={y} rx={rx ?? r} ry={r} fill={on ? '#FFE07A' : far ? '#7A5420' : AMBER_OFF} stroke={INK} strokeWidth={LD} />
    {!far ? <path d={`M${x - r * 0.3} ${y - r * 0.55} L${x + r * 0.35} ${y - r * 0.55}`} stroke={RIM} strokeWidth={0.45} strokeLinecap="round" opacity={0.8} /> : null}
  </g>
);

/** Tail / brake lamp glow helper. */
export const tailFill = (brake: boolean) => (brake ? TAIL_RED : TAIL_OFF);
export const TailGlow: React.FC<{x: number; y: number; brake: boolean; r?: number}> = ({x, y, brake, r = 4}) =>
  brake ? <Glow cx={x} cy={y} r={r * 5} color={TAIL_RED} o={0.95} /> : <Glow cx={x} cy={y} r={r * 2.2} color={TAIL_RED} o={0.35} />;

// ------------------------------------------------------------------ shared detail kit (Ep02 redraw)

/** Point on a circle (SVG angle, deg: 0 = forward/right, -90 = up). */
export const pol = (c: P, r: number, aDeg: number): P => [c[0] + r * Math.cos((aDeg * Math.PI) / 180), c[1] + r * Math.sin((aDeg * Math.PI) / 180)];

/** Closed band between radii r0 < r1 from angle a0 to a1 (deg, a0 < a1, clockwise in SVG) — fenders, huggers. */
export const arcBand = (c: P, r0: number, r1: number, a0: number, a1: number, taper0 = 0, taper1 = 0): string => {
  // outer edge is a true arc; inner edge is sampled so it can taper (thinner ends) smoothly
  const big = a1 - a0 > 180 ? 1 : 0;
  const n = 28;
  const inner: string[] = [];
  for (let i = n; i >= 0; i--) {
    const t = i / n;
    const a = a0 + (a1 - a0) * t;
    // taper eases in over the last ~35 % at each end
    const e0 = Math.max(0, 1 - t / 0.35);
    const e1 = Math.max(0, 1 - (1 - t) / 0.35);
    const r = r0 + taper0 * e0 * e0 + taper1 * e1 * e1;
    inner.push(f(pol(c, Math.min(r, r1 - 0.3), a)));
  }
  return `M${f(pol(c, r1, a0))} A${r1} ${r1} 0 ${big} 1 ${f(pol(c, r1, a1))} L${inner.join(' L')} Z`;
};

/** Fork frame: point `l` cm up the steering axis from the front axle, offset `o` cm forward (perpendicular). */
export const forkFrame = (axle: P, rake: number) => {
  const U = forkDir(rake);
  const N = forkFwd(U);
  return (l: number, o = 0): P => {
    const p = along(axle, U, l);
    return [p[0] + N[0] * o, p[1] + N[1] * o];
  };
};

/** Ink-cased round tube (pipes, frame rails, bars). */
export const Rod: React.FC<{pts: P[]; w: number; fill: string; hi?: string; line?: number}> = ({pts, w, fill, hi, line = LD}) => (
  <g>
    <path d={pipe(pts, w)} fill={fill} stroke={INK} strokeWidth={line} strokeLinejoin="round" />
    {hi ? <path d={`M${pts.map((p) => f([p[0] + w * 0.12, p[1] - w * 0.22])).join(' L')}`} fill="none" stroke={hi} strokeWidth={Math.max(0.35, w * 0.18)} strokeLinecap="round" opacity={0.85} /> : null}
  </g>
);

/** Coil-over shock absorber from mount a (top) to mount b (bottom). */
export const CoilShock: React.FC<{a: P; b: P; w?: number; spring: string; body?: string; coils?: number}> = ({a, b, w = 4.2, spring, body = '#2B2D31', coils = 8}) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const u: P = [dx / L, dy / L];
  const n: P = [-u[1], u[0]];
  const at = (t: number, o: number): P => [a[0] + dx * t + n[0] * o, a[1] + dy * t + n[1] * o];
  const zig: string[] = [];
  const t0 = 0.16;
  const t1 = 0.86;
  for (let i = 0; i <= coils * 2; i++) {
    const t = t0 + ((t1 - t0) * i) / (coils * 2);
    zig.push(f(at(t, (i % 2 === 0 ? -1 : 1) * (w * 0.62))));
  }
  return (
    <g>
      <path d={tube(at(0, 0), at(1, 0), w * 0.55)} fill={body} stroke={INK} strokeWidth={LD} />
      <path d={tube(at(0.02, 0), at(0.18, 0), w * 0.95)} fill={body} stroke={INK} strokeWidth={LD} />
      <path d={`M${zig.join(' L')}`} fill="none" stroke={INK} strokeWidth={1.5} strokeLinejoin="round" />
      <path d={`M${zig.join(' L')}`} fill="none" stroke={spring} strokeWidth={0.85} strokeLinejoin="round" />
      <circle cx={a[0]} cy={a[1]} r={w * 0.42} fill="#8C9095" stroke={INK} strokeWidth={LD} />
      <circle cx={b[0]} cy={b[1]} r={w * 0.42} fill="#8C9095" stroke={INK} strokeWidth={LD} />
    </g>
  );
};

/** Sprocket (toothed disc) — usually seen behind the wheel / swingarm. */
export const Sprocket: React.FC<{c: P; r: number; fill?: string; teeth?: number}> = ({c, r, fill = '#3A3C41', teeth = 0}) => {
  const n = teeth || Math.max(10, Math.round(r * 4));
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) pts.push(f(pol(c, i % 2 === 0 ? r : r - 0.9, (360 / (n * 2)) * i)));
  return (
    <g>
      <path d={`M${pts.join(' L')} Z`} fill={fill} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
      <circle cx={c[0]} cy={c[1]} r={r * 0.55} fill="#26272B" stroke={INK} strokeWidth={LD} />
    </g>
  );
};

/** Chain loop between a front (gearbox) sprocket and the rear sprocket. */
export const ChainRun: React.FC<{front: P; fr: number; rear: P; rr: number; color?: string}> = ({front, fr, rear, rr, color = '#55585E'}) => {
  const top = `M${f([rear[0], rear[1] - rr])} L${f([front[0], front[1] - fr])}`;
  const bot = `M${f([rear[0], rear[1] + rr])} L${f([front[0], front[1] + fr])}`;
  return (
    <g>
      {[top, bot].map((d, i) => (
        <g key={i}>
          <path d={d} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
          <path d={d} stroke={color} strokeWidth={1.1} strokeLinecap="round" strokeDasharray="0.9 0.6" />
        </g>
      ))}
      <Sprocket c={rear} r={rr} />
      <circle cx={front[0]} cy={front[1]} r={fr} fill="#3A3C41" stroke={INK} strokeWidth={LD} />
    </g>
  );
};

/** Rubber fork gaiter (bellows) along the fork axis between two points. */
export const Gaiter: React.FC<{a: P; b: P; w: number; rings?: number; fill?: string}> = ({a, b, w, rings = 7, fill = '#1B1C1F'}) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const n: P = [-dy / L, dx / L];
  const ln: React.ReactNode[] = [];
  for (let i = 1; i < rings; i++) {
    const t = i / rings;
    const c: P = [a[0] + dx * t, a[1] + dy * t];
    const h = w * 0.55;
    ln.push(<path key={i} d={`M${f([c[0] - n[0] * h, c[1] - n[1] * h])} L${f([c[0] + n[0] * h, c[1] + n[1] * h])}`} stroke="#4A4D53" strokeWidth={0.7} strokeLinecap="round" />);
  }
  return (
    <g>
      <path d={tube(a, b, w, w)} fill={fill} stroke={INK} strokeWidth={LD} />
      {ln}
    </g>
  );
};

/** Mirror on a stalk: `base` on the bar, head centred at `head`. */
export const Mirror: React.FC<{base: P; head: P; shape?: 'round' | 'rect' | 'blade'; fill?: string; size?: number; far?: boolean; stalk?: string}> = ({
  base,
  head,
  shape = 'round',
  fill = '#1C1D20',
  size = 1,
  far,
  stalk = '#2B2D31',
}) => {
  const k = size;
  return (
    <g opacity={far ? 0.9 : 1}>
      <path d={tube(base, [head[0] - 0.6, head[1] + 3.6 * k], 1.3, 1.1)} fill={far ? '#111' : stalk} stroke={INK} strokeWidth={LD} />
      {shape === 'round' ? (
        <ellipse cx={head[0]} cy={head[1]} rx={2.1 * k} ry={4.6 * k} fill={far ? '#0E0E10' : fill} stroke={INK} strokeWidth={far ? LD : LW} transform={`rotate(-6 ${head[0]} ${head[1]})`} />
      ) : shape === 'rect' ? (
        <rect x={head[0] - 2 * k} y={head[1] - 4.2 * k} width={4 * k} height={8.4 * k} rx={1.6 * k} fill={far ? '#0E0E10' : fill} stroke={INK} strokeWidth={far ? LD : LW} transform={`rotate(-8 ${head[0]} ${head[1]})`} />
      ) : (
        <path d={`M${head[0] - 3 * k} ${head[1] + 2 * k} L${head[0] + 4.5 * k} ${head[1] - 2.2 * k} L${head[0] + 4 * k} ${head[1] + 1 * k} L${head[0] - 2 * k} ${head[1] + 3.4 * k} Z`} fill={far ? '#0E0E10' : fill} stroke={INK} strokeWidth={far ? LD : LW} strokeLinejoin="round" />
      )}
      {!far ? <path d={`M${head[0] + 0.6 * k} ${head[1] - 3.2 * k} Q${head[0] + 1.6 * k} ${head[1] - 1 * k} ${head[0] + 1 * k} ${head[1] + 1.4 * k}`} stroke={RIM} strokeWidth={0.45} fill="none" strokeLinecap="round" opacity={0.7} /> : null}
    </g>
  );
};

/** Footpeg with rubber/knurled top and its hanger plate (rider or pillion). */
export const Footpeg: React.FC<{at: P; hanger?: P; len?: number; plate?: string; rubber?: string}> = ({at, hanger, len = 9, plate = '#3A3C41', rubber = '#151517'}) => (
  <g>
    {hanger ? <path d={tube(hanger, at, 3.2, 2.6)} fill={plate} stroke={INK} strokeWidth={LD} /> : null}
    <rect x={at[0] - len / 2} y={at[1] - 1.5} width={len} height={3} rx={1.5} fill={rubber} stroke={INK} strokeWidth={LD} />
    <path d={`M${at[0] - len / 2 + 1} ${at[1] - 0.6} L${at[0] + len / 2 - 1} ${at[1] - 0.6}`} stroke="#3C3E43" strokeWidth={0.5} strokeDasharray="0.6 0.6" />
  </g>
);

/** Number plate seen almost edge-on from the side (blank: no registration). */
export const PlateEdge: React.FC<{x: number; y: number; h?: number; tilt?: number}> = ({x, y, h = 15, tilt = 12}) => (
  <g transform={`rotate(${tilt} ${x} ${y})`}>
    <rect x={x - 1.1} y={y - h / 2} width={2.2} height={h} rx={0.5} fill="#E9E7E0" stroke={INK} strokeWidth={LD} />
  </g>
);

/** Horizontal cooling fins inside a rotated cylinder frame (origin = cylinder base centre, -y = up the bore). */
export const Fins: React.FC<{w: number; from: number; to: number; step?: number; fin?: string; edge?: string; over?: number}> = ({w, from, to, step = 2.6, fin = '#303338', edge = '#7A7F86', over = 1.6}) => {
  const out: React.ReactNode[] = [];
  for (let y = from; y >= to; y -= step) {
    out.push(
      <g key={y}>
        <rect x={-w / 2 - over} y={y - step * 0.42} width={w + over * 2} height={step * 0.84} rx={0.6} fill={fin} stroke={INK} strokeWidth={0.4} />
        <path d={`M${-w / 2 - over + 0.6} ${y - step * 0.3} L${w / 2 + over - 0.6} ${y - step * 0.3}`} stroke={edge} strokeWidth={0.45} />
      </g>,
    );
  }
  return <g>{out}</g>;
};

/** Little helper: a lit-glossy shaded Panel with sensible defaults for paint. */
export const Paint: React.FC<{d: string; c: string; sh: string; k?: number; children?: React.ReactNode; stroke?: number}> = ({d, c, sh, k = 1, children, stroke}) => (
  <Panel d={d} fill={c} shade={sh} sh={[2.4 * k, -3 * k]} rimW={[-0.8, 0.9]} stroke={stroke}>
    {children}
  </Panel>
);

/** Thin control cable (clutch / throttle / brake) as a soft curve. */
export const Cable: React.FC<{d: string; c?: string}> = ({d, c = '#26272B'}) => (
  <g>
    <path d={d} fill="none" stroke={INK} strokeWidth={1.1} strokeLinecap="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={0.5} strokeLinecap="round" />
  </g>
);

/** A run of small fasteners drawn as ONE path (cheap): dark seat, bright head. */
export const Bolts: React.FC<{at: P[]; r?: number; c?: string}> = ({at, r = 0.62, c = '#A6AAB0'}) => {
  const d = at.map((p) => `M${f(p)} l0.01 0`).join(' ');
  return (
    <g fill="none" strokeLinecap="round">
      <path d={d} stroke={INK} strokeWidth={r * 2 + 0.6} />
      <path d={d} stroke={c} strokeWidth={r * 2 - 0.2} />
    </g>
  );
};

/** Panel seam: a dark groove with a thin lit lower edge. */
export const Seam: React.FC<{d: string; w?: number; hi?: string}> = ({d, w = 0.6, hi = '#5A5E66'}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={hi} strokeWidth={w * 0.6} transform="translate(0.25 0.55)" opacity={0.8} />
    <path d={d} stroke="#050506" strokeWidth={w} />
  </g>
);

/** Rubber brake hose: ink casing, satin core, one light line. */
export const BrakeHose: React.FC<{d: string}> = ({d}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={INK} strokeWidth={1.7} />
    <path d={d} stroke="#26282C" strokeWidth={1} />
    <path d={d} stroke="#6A6F77" strokeWidth={0.3} transform="translate(-0.2 -0.2)" />
  </g>
);
