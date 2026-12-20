import React from 'react';
import {CAPTAIN, RiderLook} from '../characters/looks';
import {CONTOUR, DETAIL, INK} from '../characters/parts/ink';
import {isDark, lightOf, mix, shadowOf} from '../characters/parts/color';

/**
 * LEFT riding glove, drawn in a canonical frame shared by the rider rig and the big inset.
 *
 * Units: cm (real glove size, wrist-to-middle-fingertip ≈ 19 cm).
 * Origin: centre of the wrist (where the gauntlet cuff meets the hand).
 * Orientation: fingers point toward −y (up), the cuff / forearm continues toward +y.
 *
 * Art kinds (what the viewer sees):
 *   'indexUp' | 'twoUp' | 'flat' | 'fist'  → BACK of the left hand (dorsal); thumb on the viewer's RIGHT (+x)
 *   'palm'                                  → PALM of the left hand; thumb on the viewer's LEFT (−x)
 * Callers map the frame with an affine transform (rotate / foreshorten), never a mirror.
 */
export type HandArtKind = 'indexUp' | 'twoUp' | 'flat' | 'fist' | 'palm';

type Pt = [number, number];
type Finger = {mcp: Pt; len: number; w: number; ang: number};
// dorsal (thumb at +x) — pinky, ring, middle, index. ang = deg from straight up, + toward +x.
const FINGERS: Finger[] = [
  {mcp: [-3.55, -8.9], len: 6.9, w: 2.05, ang: 3.5},
  {mcp: [-1.2, -9.85], len: 8.6, w: 2.28, ang: 1.2},
  {mcp: [1.15, -10.15], len: 9.2, w: 2.38, ang: -0.6},
  {mcp: [3.45, -9.6], len: 8.3, w: 2.34, ang: -2.4},
];

const dirOf = (ang: number): Pt => [Math.sin((ang * Math.PI) / 180), -Math.cos((ang * Math.PI) / 180)];
const at = (p: Pt, d: Pt, l: number): Pt => [p[0] + d[0] * l, p[1] + d[1] * l];
const unit = (a: Pt, b: Pt): Pt => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
};

/** Tapered capsule from a to b (widths wa / wb), true round caps. */
export const capsule = (a: Pt, b: Pt, wa: number, wb = wa): string => {
  const d = unit(a, b);
  const n: Pt = [-d[1], d[0]];
  const ha = wa / 2;
  const hb = wb / 2;
  const K = 0.5523;
  const P = (o: Pt, u: number, v: number): Pt => [o[0] + d[0] * u + n[0] * v, o[1] + d[1] * u + n[1] * v];
  const f = (q: Pt) => `${q[0].toFixed(3)} ${q[1].toFixed(3)}`;
  return (
    `M${f(P(a, 0, ha))} L${f(P(b, 0, hb))} C${f(P(b, hb * K, hb))} ${f(P(b, hb, hb * K))} ${f(P(b, hb, 0))} ` +
    `C${f(P(b, hb, -hb * K))} ${f(P(b, hb * K, -hb))} ${f(P(b, 0, -hb))} L${f(P(a, 0, -ha))} ` +
    `C${f(P(a, -ha * K, -ha))} ${f(P(a, -ha, -ha * K))} ${f(P(a, -ha, 0))} C${f(P(a, -ha, ha * K))} ${f(P(a, -ha * K, ha))} ${f(P(a, 0, ha))} Z`
  );
};

/** dorsal hand-back outline (thumb side = +x) */
const BACK =
  'M -3.5 0 C -4.4 -2.6 -4.85 -5.6 -4.65 -8.6 C -4.4 -10 -2.6 -10.9 -1.2 -11 C 0.2 -11.35 2.2 -11.35 3.4 -10.85 ' +
  'C 4.5 -10.6 4.75 -9.4 4.7 -8.2 C 4.6 -6 4.35 -3.2 3.6 0 Z';
const CUFF = 'M -3.75 -0.6 C -4.2 1.6 -4.6 4 -4.85 6.4 L 4.85 6.4 C 4.65 4 4.3 1.6 3.85 -0.6 Z';

export type HandArtProps = {
  kind: HandArtKind;
  look?: RiderLook;
  /** contour / detail stroke widths in local units (cm). Defaults = character line weights. */
  lw?: number;
  dw?: number;
  /** draw the gauntlet cuff (default true) */
  cuff?: boolean;
  /** fewer interior details (for the rider at normal scene scale) */
  simple?: boolean;
};

export const HandArt: React.FC<HandArtProps> = ({kind, look = CAPTAIN, lw = CONTOUR, dw = DETAIL, cuff = true, simple = false}) => {
  const g0 = look.gloves;
  const base = isDark(g0.base) ? lightOf(g0.base, 0.1) : g0.base;
  const sh = shadowOf(g0.base);
  const knuckle = g0.knuckle;
  const rim = isDark(base) ? lightOf(base, 0.42) : '#F5F1E8';
  const palmPatch = mix(base, '#3A3A3E', 0.55);
  const st = {stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  const palm = kind === 'palm';
  // palm view = dorsal geometry mirrored in x (so the thumb lands on −x)
  const sx = palm ? -1 : 1;
  const X = (x: number) => x * sx;
  const thin = Math.max(dw * 0.9, 0.18);

  const extended = (i: number) => kind === 'flat' || kind === 'palm' || (kind === 'indexUp' && i === 3) || (kind === 'twoUp' && i >= 2);

  // ---------------------------------------------------------------- fingers
  const fingerShape = (f: Finger, i: number) => {
    const d = dirOf(f.ang * sx);
    const m: Pt = [X(f.mcp[0]), f.mcp[1]];
    if (!extended(i)) {
      // curled: seen end-on from the back as a rounded knuckle bump (PIP joint) just above the MCP
      const top = at(m, d, 2.15);
      return (
        <g key={'c' + i}>
          <path d={capsule([m[0], m[1] + 1.2], top, f.w * 1.02, f.w * 1.02)} fill={base} {...st} strokeWidth={lw} />
          {!simple && (
            <path
              d={`M ${top[0] - f.w * 0.32} ${top[1] + 0.75} C ${top[0] - 0.2} ${top[1] + 0.3} ${top[0] + 0.25} ${top[1] + 0.3} ${top[0] + f.w * 0.32} ${top[1] + 0.75}`}
              fill="none"
              stroke={INK}
              strokeWidth={dw}
              opacity={0.6}
            />
          )}
        </g>
      );
    }
    const tip = at(m, d, f.len);
    const w0 = f.w * 1.02;
    const w1 = f.w * 0.9;
    const n: Pt = [-d[1], d[0]]; // +x-ish side
    const side = (p: Pt, w: number, s: number): Pt => [p[0] + n[0] * w * s, p[1] + n[1] * w * s];
    const crease = (l: number, w: number) => {
      const p = at(m, d, l);
      const a = side(p, w, -0.4);
      const b = side(p, w, 0.4);
      const c = at(p, d, palm ? -0.35 : 0.35);
      return <path key={'k' + l} d={`M ${a[0]} ${a[1]} Q ${c[0]} ${c[1]} ${b[0]} ${b[1]}`} fill="none" stroke={INK} strokeWidth={dw} opacity={0.7} />;
    };
    return (
      <g key={'e' + i}>
        <path d={capsule(at(m, d, -1.2), tip, w0, w1)} fill={base} {...st} strokeWidth={lw} />
        {/* shadow strip on the side away from the key light (−x on screen) */}
        <path d={capsule(at(side(m, w0, -0.25 * sx), d, 0.4), at(side(tip, w1, -0.25 * sx), d, -0.8), w0 * 0.34, w1 * 0.28)} fill={sh} opacity={0.7} />
        {!palm && !simple && <path d={capsule(at(m, d, 1.9), at(m, d, f.len * 0.38), f.w * 0.62, f.w * 0.58)} fill={knuckle} {...st} strokeWidth={dw} />}
        {palm && !simple && <path d={capsule(at(m, d, f.len * 0.8), at(m, d, f.len * 0.93), f.w * 0.5, f.w * 0.42)} fill={palmPatch} />}
        {!simple && crease(f.len * 0.5, f.w)}
        {!simple && crease(f.len * 0.77, f.w * 0.92)}
        {(() => {
          const a = at(side(m, w0, 0.3 * sx), d, 1.4);
          const b = at(side(tip, w1, 0.3 * sx), d, -0.9);
          return <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`} stroke={rim} strokeWidth={thin} strokeLinecap="round" opacity={0.55} />;
        })()}
      </g>
    );
  };

  // ---------------------------------------------------------------- thumb
  const thumbCurled = kind === 'indexUp' || kind === 'twoUp' || kind === 'fist';
  const thumbPts: Pt[] = thumbCurled
    ? [
        [3.5, -1.6],
        [5.9, -5.4],
        [4.2, -8.9],
      ]
    : palm
      ? [
          [3.7, -2.0],
          [6.0, -5.9],
          [7.3, -10.3],
        ]
      : [
          [3.7, -2.2],
          [5.4, -6.2],
          [6.05, -10.6],
        ];
  const tp = thumbPts.map(([x, y]) => [X(x), y] as Pt);
  const td = unit(tp[1], tp[2]);
  const thumb = (
    <g>
      <path d={capsule(tp[0], tp[1], 3.1, 2.55)} fill={base} {...st} strokeWidth={lw} />
      <path d={capsule(tp[1], tp[2], 2.55, 2.2)} fill={base} {...st} strokeWidth={lw} />
      <path d={capsule(tp[0], tp[1], 3.1 - lw, 2.55 - lw)} fill={base} />
      {!simple && !thumbCurled && <path d={capsule(at(tp[1], td, 0.4), at(tp[1], td, 0.9), 2.0, 1.9)} fill="none" stroke={INK} strokeWidth={dw} opacity={0.0} />}
      {!simple && !palm && <path d={capsule(at(tp[1], td, 0.5), at(tp[1], td, 2.0), 1.3, 1.15)} fill={knuckle} {...st} strokeWidth={dw} />}
      {!simple && palm && <path d={capsule(at(tp[2], td, -1.8), at(tp[2], td, -0.4), 1.2, 1.0)} fill={palmPatch} />}
    </g>
  );

  const curled = [0, 1, 2, 3].filter((i) => !extended(i));
  const ext = [0, 1, 2, 3].filter((i) => extended(i));

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {cuff && (
        <g transform={`scale(${sx} 1)`}>
          <path d={CUFF} fill={base} {...st} strokeWidth={lw} />
          <path d="M -3.75 -0.6 C -4.2 1.6 -4.6 4 -4.85 6.4 L -2.2 6.4 L -1.6 -0.6 Z" fill={sh} opacity={0.8} />
          {/* velcro wrist strap with pull tab (tab on the thumb side) */}
          <path d="M -4.15 1.9 L 4.3 1.1 L 4.45 3.6 L -4.4 4.4 Z" fill={knuckle} {...st} strokeWidth={dw} />
          {!simple && <rect x={3.4} y={0.9} width={2.0} height={3.0} rx={0.6} fill={knuckle} {...st} strokeWidth={dw} transform="rotate(-5 4.4 2.7)" />}
          {!simple && <path d="M -4.75 5.3 L 4.75 5.3" stroke={INK} strokeWidth={dw} opacity={0.55} />}
          <path d="M 3.6 0.4 C 4.0 2.4 4.3 4.2 4.5 6.0" fill="none" stroke={rim} strokeWidth={thin} opacity={0.5} />
        </g>
      )}
      {/* dorsal: thumb is on the palm side / lower → behind the hand back */}
      {!palm && thumb}
      <g transform={`scale(${sx} 1)`}>
        <path d={BACK} fill={base} {...st} strokeWidth={lw} />
        <path d="M -3.5 0 C -4.4 -2.6 -4.85 -5.6 -4.65 -8.6 C -4.5 -9.5 -3.7 -10.2 -2.6 -10.6 L -1.6 0 Z" fill={sh} opacity={0.7} />
      </g>
      {ext.map((i) => fingerShape(FINGERS[i], i))}
      {palm && thumb}
      {!palm && curled.map((i) => fingerShape(FINGERS[i], i))}
      {!palm && (
        <g>
          {/* hard knuckle armour over the MCP row */}
          <path
            d="M -4.45 -8.9 C -4.3 -10.5 -2.4 -11.65 0.3 -11.75 C 2.7 -11.8 4.5 -10.9 4.62 -9.5 C 4.65 -8.9 4.25 -8.5 3.6 -8.45 C 1.2 -8.95 -1.6 -8.85 -3.8 -8.1 C -4.2 -8.25 -4.45 -8.5 -4.45 -8.9 Z"
            fill={knuckle}
            {...st}
            strokeWidth={lw}
          />
          {!simple &&
            [-2.4, 0, 2.35].map((x) => (
              <path key={x} d={`M ${x} -11.25 L ${x * 0.97} -8.75`} stroke={INK} strokeWidth={dw} opacity={0.55} />
            ))}
          <path d="M -2.6 -11.2 C -0.6 -11.75 1.9 -11.7 3.8 -10.6" fill="none" stroke={lightOf(knuckle, 0.35)} strokeWidth={Math.max(dw, 0.2)} opacity={0.9} />
          {!simple && <path d="M -2.6 -6.4 C -1.6 -4.2 -1.2 -2.2 -1.2 -0.4 M 2.4 -6.6 C 1.7 -4.4 1.5 -2.4 1.6 -0.4" fill="none" stroke={INK} strokeWidth={dw} opacity={0.45} />}
          <path d="M 4.15 -7.2 C 4.0 -4.8 3.8 -2.6 3.3 -0.4" fill="none" stroke={rim} strokeWidth={thin} opacity={0.45} />
        </g>
      )}
      {palm && !simple && (
        <g>
          {/* reinforced palm-heel patch + creases (palm view, thumb on −x) */}
          <path d="M -2.6 -0.6 C -3.8 -2.6 -4.2 -5 -3.4 -6.4 C -1.6 -6.8 0.6 -6.2 2.0 -4.8 C 2.9 -3.6 3.2 -2 3.2 -0.6 Z" fill={palmPatch} {...st} strokeWidth={dw} />
          <path d="M 3.4 -8.1 C 1.2 -8.9 -1.6 -8.8 -4.3 -7.9" fill="none" stroke={INK} strokeWidth={dw} opacity={0.6} />
          <path d="M -3.0 -1.4 C -2.2 -3.6 -1.4 -5.4 0.4 -6.6" fill="none" stroke={INK} strokeWidth={dw} opacity={0.45} />
        </g>
      )}
    </g>
  );
};

// ==================================================================== inset component
export type GlovePose = 'indexUp' | 'twoUp' | 'palmDown' | 'palmBack' | 'fistUp';

export type GloveHandProps = {
  pose: GlovePose;
  look?: RiderLook;
  /** px: the glove (incl. cuff + sleeve stub) is fitted into a size × size box centred on the origin. Default 300. */
  size?: number;
  /** px: contour line width on screen (detail lines = 0.53 ×). Default 3.4. */
  lineWidth?: number;
  /** show the black jacket sleeve behind the cuff (default true). It runs past the box edge: clip it (HandSignalCard does). */
  sleeve?: boolean;
};

/** How each instructional pose maps the canonical art into the box (as the follower sees it). */
const INSET: Record<GlovePose, {kind: HandArtKind; rot: number; sy: number; cx: number; cy: number}> = {
  // arm straight up, back of the hand toward the viewer
  indexUp: {kind: 'indexUp', rot: 0, sy: 1, cx: 0, cy: 4.2},
  twoUp: {kind: 'twoUp', rot: 0, sy: 1, cx: 0, cy: 4.2},
  // arm out to the rider's left, palm down; seen from behind & a little above → back of the hand, thumb forward (= up)
  palmDown: {kind: 'flat', rot: -90, sy: 0.78, cx: 4.2, cy: 0},
  // arm straight down, palm turned back toward the follower: fingers down, thumb toward the body (viewer's right)
  palmBack: {kind: 'palm', rot: 180, sy: 1, cx: 0, cy: -4.2},
  // R4GE STOP: forearm straight up, closed fist, back of the fist toward the follower
  fistUp: {kind: 'fist', rot: 0, sy: 1, cx: 0, cy: 1.5},
};

/**
 * Large close-up of the Captain's LEFT glove for instructional insets. Returns a <g> centred on (0,0)
 * that fits a `size` px square. Same glove design (colours, knuckle armour, velcro cuff) as RiderRear.
 */
export const GloveHand: React.FC<GloveHandProps> = ({pose, look = CAPTAIN, size = 300, lineWidth = 3.4, sleeve = true}) => {
  const c = INSET[pose];
  // canonical art spans y −19 … +8 (+ sleeve to +12) ≈ 31 cm → fit into the box
  const k = size / 32;
  const lw = lineWidth / k;
  const dw = (lineWidth * 0.53) / k;
  const j = look.jacket;
  return (
    <g transform={`scale(${k}) translate(${c.cx} ${c.cy})`}>
      <g transform={`rotate(${c.rot}) scale(1 ${c.sy}) translate(0 3.4)`}>
        {sleeve && (
          <g strokeLinejoin="round">
            <path d="M -5.4 5.4 C -5.7 8.4 -6.2 14 -6.6 26 L 6.6 26 C 6.2 14 5.7 8.4 5.4 5.4 Z" fill={j.base} stroke={INK} strokeWidth={lw} />
            <path d="M -5.4 5.4 C -5.7 8.4 -6.2 14 -6.6 26 L -3 26 L -2.4 5.4 Z" fill={shadowOf(j.base)} />
            <path d="M -5.6 7.6 L 5.6 7.6" stroke={j.trim} strokeWidth={0.9} />
          </g>
        )}
        <HandArt kind={c.kind} look={look} lw={lw} dw={dw} />
      </g>
    </g>
  );
};
