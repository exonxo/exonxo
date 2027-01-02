/**
 * FormationDiagram: top-down group-riding diagram on the Bengal-plains TopDownRoad.
 *
 * UNITS (see layout.ts for the full model)
 * - World px = TopDownRoad px (1 px = 1 cm across the road; our lane = x 180..540, the LEFT lane).
 * - `secondPx`: on-screen px per second of following time, measured front wheel to front wheel.
 *   Offset (diagonal) rider = 1 * secondPx behind the rider ahead, same-track rider = 2 * secondPx.
 *   NOT to scale along the road (real 2 s @ 60 km/h ≈ 33 m) -> use `note`.
 * - Road scroll is locked to `secondPx / fps` px per frame (world moves DOWN, group rides UP), which is the
 *   only speed at which the roadside-marker count matches the gaps. With `timing` on it is also phased so
 *   one of the road's own km stones is the timing marker.
 * - All progress props are 0..1 and frame-driven by the caller (scenes sync them to voiceover words).
 * - `camera` scales the world about (fx, fy). Labels are drawn in SCREEN space at a fixed size and are
 *   clamped to x 90..900, y 260..1150 (burned-in captions sit at y ~1170-1345, Instagram UI below/right).
 *   Riders and road may extend below 1150; labels never do.
 *   When the camera shows more than one frame-height of road (s < 1) the road is tiled seamlessly;
 *   that only works for `curve = 0` (on bends keep s >= 1).
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, FONTS} from '../../brand/tokens';
import {EASE, noise1, ramp} from '../../lib/anim';
import {TOPDOWN, TopDownRoad, topDownOffsetX} from '../env/TopDownRoad';
import {MotoTopDown} from '../moto';
import {
  DEFAULT_RIDERS,
  FORMATION,
  FormationCamera,
  FormationRider,
  formationLayout,
  IDENTITY_CAM,
  RiderPos,
  scrollSpeed,
  toScreen,
} from './layout';
import {crossingFrames, MarkerStopwatch, markerWorldY, TimingMarker, timedRoadScroll} from './TimingMarker';

const W = 1080;
const H = 1920;
const SAFE = FORMATION.safe;
const GREEN = COLORS.green;
const RED = COLORS.red;
const MONO_W = 0.6; // JetBrains Mono advance width per em

/** A dimension between two riders' front wheels. kind 'diag' = straight line, 'side' = vertical, drawn to the right. */
export type FormationDim = {a: number; b: number; label: string; progress: number; color?: string; kind?: 'auto' | 'diag' | 'side'; sub?: string};

export type FormationTiming = {
  /** frame at which the marker reaches the leader's front wheel (stopwatch 0.0 s) */
  crossAt: number;
  /** 0..1 visibility of marker + stopwatch */
  progress?: number;
  /** number of riders timed (default 3: leader, offset, same track) */
  rows?: number;
  labels?: string[];
  /** stopwatch top-left, screen px (default: bottom-right of the label box) */
  stopwatch?: {x: number; y: number};
};

export type FormationDiagramProps = {
  frame: number;
  riders?: FormationRider[];
  /** px per second of following time (default 250) */
  secondPx?: number;
  /** world y of the leader's front wheel (default 340) */
  leaderY?: number;
  bikeScale?: number;
  /** 0 staggered -> 1 single file ([0,0.5] everyone drops back, [0.5,1] slide into line front to back) */
  single?: number;
  /** 0..1: widen single-file gaps by extraSec (default 1 s: 2 s -> 3 s) */
  extra?: number;
  extraSec?: number;
  /** single-file lane fraction (default 0.5 = lane centre) */
  singleFrac?: number;
  /** 0..1 bad example: rider pair[0] rides up level with pair[1] (default Bro alongside rider 3) */
  sideBySide?: number;
  sideBySidePair?: [number, number];
  sideBySideText?: [string, string];
  curve?: number;
  camera?: FormationCamera;
  /** road scroll override (px). Ignored while `timing` is set: the marker needs the locked speed. */
  scroll?: number;
  scrollOffset?: number;
  time?: 'day' | 'golden';
  oncomingTruck?: boolean;
  /** reveal 0..1 of "1s+ OFFSET" (rider 1 -> 2, diagonal) */
  offsetDim?: number;
  offsetLabel?: string;
  /** reveal 0..1 of "2s+ SAME TRACK" (rider 1 -> 3) */
  sameTrackDim?: number;
  sameTrackLabel?: string;
  /** any further dimensions (e.g. single-file "2s+" gaps) */
  dims?: FormationDim[];
  /** 0..1 lane-thirds guides (left / right third labels) */
  thirds?: number;
  /** 0..1 numbered rider badges */
  numbers?: number;
  note?: string;
  noteProgress?: number;
  /** note anchor (screen px): 'top' = top-right of the label box (default), 'bottom' = bottom-left, or a point (top-left) */
  notePos?: 'top' | 'bottom' | {x: number; y: number};
  timing?: FormationTiming;
  /** lateral sway in world px (deterministic noise) */
  wobble?: number;
  /** per-rider overrides; default brake = on while dropping back */
  brake?: (boolean | undefined)[];
  indicator?: ('left' | 'right' | null | undefined)[];
  /** extra world-space SVG (drawn above riders, below labels) */
  worldChildren?: (pos: RiderPos[]) => React.ReactNode;
};

const textW = (text: string, fontSize: number) => text.length * fontSize * MONO_W + 34;
const clampX = (x: number, w: number) => Math.max(SAFE.x0, Math.min(SAFE.x1 - w, x));
const clampY = (y: number, h: number) => Math.max(SAFE.y0, Math.min(SAFE.y1 - h, y));

export const pillSize = (text: string, fontSize = 30, sub?: string) => ({
  w: Math.max(textW(text, fontSize), sub ? textW(sub, 19) : 0),
  h: sub ? fontSize + 46 : fontSize + 22,
});

/** Label pill in screen px; (x, y) = top-left. */
const Pill: React.FC<{x: number; y: number; text: string; sub?: string; color: string; opacity: number; fontSize?: number; solid?: boolean}> = ({
  x,
  y,
  text,
  sub,
  color,
  opacity,
  fontSize = 30,
  solid,
}) => {
  if (opacity <= 0.001) return null;
  const {w, h} = pillSize(text, fontSize, sub);
  return (
    <g opacity={opacity} transform={`translate(${x.toFixed(1)} ${(y + (1 - opacity) * 8).toFixed(1)})`}>
      <rect x={2} y={4} width={w} height={h} rx={12} fill="rgba(0,0,0,0.28)" />
      <rect x={0} y={0} width={w} height={h} rx={12} fill={solid ? color : 'rgba(13,13,13,0.88)'} stroke={color} strokeWidth={2.5} />
      <text x={17} y={fontSize + 6} fontFamily={FONTS.mono} fontWeight={700} fontSize={fontSize} fill={solid ? COLORS.white : color}>
        {text}
      </text>
      {sub && (
        <text x={17} y={fontSize + 34} fontFamily={FONTS.mono} fontWeight={500} fontSize={19} fill={solid ? COLORS.white : '#CFCFCF'}>
          {sub}
        </text>
      )}
    </g>
  );
};

const CAS = 'rgba(10,12,14,0.55)';

const Dim: React.FC<{d: FormationDim; pos: RiderPos[]; cam: FormationCamera}> = ({d, pos, cam}) => {
  if (d.progress <= 0.001 || !pos[d.a] || !pos[d.b]) return null;
  const col = d.color ?? GREEN;
  const A = toScreen(cam, pos[d.a].frontX, pos[d.a].frontY);
  const B = toScreen(cam, pos[d.b].frontX, pos[d.b].frontY);
  const kind = d.kind && d.kind !== 'auto' ? d.kind : Math.abs(A.x - B.x) < 24 ? 'side' : 'diag';
  const draw = EASE.out(ramp(d.progress, 0, 0.6));
  const lab = ramp(d.progress, 0.45, 1);
  const sz = pillSize(d.label, 30, d.sub);
  if (kind === 'diag') {
    const ex = A.x + (B.x - A.x) * draw;
    const ey = A.y + (B.y - A.y) * draw;
    const mx = (A.x + B.x) / 2;
    const my = (A.y + B.y) / 2;
    // label on the left of the line's midpoint, clear of the bikes
    const lx = clampX(mx - 26 - sz.w, sz.w);
    const ly = clampY(my - sz.h / 2, sz.h);
    return (
      <g>
        <line x1={A.x} y1={A.y} x2={ex} y2={ey} stroke={CAS} strokeWidth={11} strokeLinecap="round" />
        <line x1={A.x} y1={A.y} x2={ex} y2={ey} stroke={col} strokeWidth={5} strokeLinecap="round" strokeDasharray="14 9" />
        <circle cx={A.x} cy={A.y} r={9} fill={col} stroke={CAS} strokeWidth={3} />
        {draw > 0.98 && <circle cx={B.x} cy={B.y} r={9} fill={col} stroke={CAS} strokeWidth={3} />}
        <Pill x={lx} y={ly} text={d.label} sub={d.sub} color={col} opacity={lab} />
      </g>
    );
  }
  const xd = Math.max(A.x, B.x) + 112; // clear of the numbered badges (x + 41..83)
  const top = Math.min(A.y, B.y);
  const bot = Math.max(A.y, B.y);
  const yb = top + (bot - top) * draw;
  const ext = (p: {x: number; y: number}, k: number) => (
    <g opacity={k}>
      <line x1={p.x + 16} y1={p.y} x2={xd + 14} y2={p.y} stroke={CAS} strokeWidth={7} />
      <line x1={p.x + 16} y1={p.y} x2={xd + 14} y2={p.y} stroke={col} strokeWidth={3} strokeDasharray="6 6" />
      <circle cx={p.x} cy={p.y} r={8} fill={col} stroke={CAS} strokeWidth={3} />
    </g>
  );
  const lx = clampX(xd + 22, sz.w);
  return (
    <g>
      {ext(A, ramp(d.progress, 0, 0.15))}
      {ext(B, ramp(d.progress, 0.45, 0.6))}
      <line x1={xd} y1={top} x2={xd} y2={yb} stroke={CAS} strokeWidth={11} strokeLinecap="round" />
      <line x1={xd} y1={top} x2={xd} y2={yb} stroke={col} strokeWidth={5} strokeLinecap="round" />
      <path d={`M${xd - 11} ${top + 16} L${xd} ${top} L${xd + 11} ${top + 16}`} stroke={col} strokeWidth={4} fill="none" strokeLinejoin="round" />
      {draw > 0.98 && <path d={`M${xd - 11} ${bot - 16} L${xd} ${bot} L${xd + 11} ${bot - 16}`} stroke={col} strokeWidth={4} fill="none" strokeLinejoin="round" />}
      <Pill x={lx} y={clampY((top + bot) / 2 - sz.h / 2, sz.h)} text={d.label} sub={d.sub} color={col} opacity={lab} />
    </g>
  );
};

/** Road, tiled vertically when the camera shows more than one frame of it (curve 0 only). */
const Road: React.FC<{frame: number; scroll: number; time: 'day' | 'golden'; curve: number; truck: boolean; cam: FormationCamera}> = ({
  frame,
  scroll,
  time,
  curve,
  truck,
  cam,
}) => {
  const top = cam.fy + (0 - cam.fy - (cam.y ?? 0)) / cam.s;
  const bot = cam.fy + (H - cam.fy - (cam.y ?? 0)) / cam.s;
  const k0 = curve === 0 ? Math.floor((top + 6) / H) : 0;
  const k1 = curve === 0 ? Math.floor((bot - 6) / H) : 0;
  if (k0 === 0 && k1 === 0) return <TopDownRoad frame={frame} scroll={scroll} time={time} curve={curve} showOncomingTruck={truck} />;
  const ks: number[] = [];
  for (let k = k0; k <= k1; k++) ks.push(k);
  // Each copy is a box OVX px wider than the frame on both sides and exactly H tall: the TopDownRoad svg
  // ("meet", viewBox 0 0 W H) then keeps scale 1 and paints the art it already has outside the viewBox
  // horizontally (fields reach x -400..1480) instead of clipping at 0..1080. A second set of copies
  // shifted by H/2 sits underneath, so the seams between copies can never show a hairline gap.
  const OVX = 440;
  const copy = (off: number, key: string, withTruck: boolean) => (
    <div key={key} style={{position: 'absolute', left: -OVX, top: off, width: W + 2 * OVX, height: H}}>
      <TopDownRoad frame={frame} scroll={scroll - off} time={time} curve={0} showOncomingTruck={withTruck} />
    </div>
  );
  return (
    <>
      {ks.slice(1).map((k) => copy(k * H - H / 2, `b${k}`, false))}
      {ks.map((k) => copy(k * H, `m${k}`, truck && k === 0))}
    </>
  );
};

export const FormationDiagram: React.FC<FormationDiagramProps> = ({
  frame,
  riders = DEFAULT_RIDERS,
  secondPx = FORMATION.secondPx,
  leaderY = FORMATION.leaderY,
  bikeScale = FORMATION.bikeScale,
  single = 0,
  extra = 0,
  extraSec = FORMATION.extraSec,
  singleFrac = FORMATION.fracSingle,
  sideBySide = 0,
  sideBySidePair = [3, 2],
  sideBySideText = ['SIDE BY SIDE', 'NO ROOM TO SWERVE'],
  curve = 0,
  camera = IDENTITY_CAM,
  scroll,
  scrollOffset = 0,
  time = 'day',
  oncomingTruck = false,
  offsetDim = 0,
  offsetLabel = '1s+ OFFSET',
  sameTrackDim = 0,
  sameTrackLabel = '2s+ SAME TRACK',
  dims = [],
  thirds = 0,
  numbers = 0,
  note,
  noteProgress = 1,
  notePos = 'top',
  timing,
  wobble = 2,
  brake = [],
  indicator = [],
  worldChildren,
}) => {
  const cam = camera;
  const pos = formationLayout({
    riders,
    secondPx,
    leaderY,
    bikeScale,
    single,
    extra,
    extraSec,
    sideBySide,
    pair: sideBySidePair,
    curve,
    fracLeader: FORMATION.fracLeaderTrack,
    fracOffset: FORMATION.fracOffsetTrack,
    fracSingle: singleFrac,
  }).map((p) => {
    const dx = wobble ? noise1(frame / 26, p.i * 3.7 + 1) * wobble : 0;
    return {...p, x: p.x + dx, frontX: p.frontX + dx};
  });

  // ---- road scroll (locked speed) + timing marker
  const v = scrollSpeed(secondPx);
  const leaderFront = pos[0].frontY;
  const roadScroll = timing ? timedRoadScroll(frame, timing.crossAt, leaderFront, secondPx) : scroll ?? frame * v + scrollOffset;
  const tVis = timing ? timing.progress ?? 1 : 0;
  const nRows = timing ? Math.min(timing.rows ?? 3, pos.length) : 0;
  const cross = timing ? crossingFrames(pos, timing.crossAt, secondPx) : [];
  const mY = timing ? markerWorldY(frame, timing.crossAt, leaderFront, secondPx) : 0;
  const flash = timing ? Math.max(0, ...cross.slice(0, nRows).map((cf) => (frame >= cf ? Math.max(0, 1 - (frame - cf) / 12) : 0))) : 0;
  const rowLabels = timing?.labels ?? ['LEADER', 'OFFSET', 'SAME TRACK', 'NEXT'];

  const camStyle: React.CSSProperties = {
    transformOrigin: `${cam.fx}px ${cam.fy}px`,
    transform: `translate(${(cam.x ?? 0).toFixed(2)}px, ${(cam.y ?? 0).toFixed(2)}px) scale(${cam.s.toFixed(4)})`,
  };

  // ---- side-by-side bad example
  const sbs = ramp(sideBySide, 0.55, 0.9);
  const [pa, pb] = sideBySidePair;
  const sbsBox = (() => {
    if (sbs <= 0 || !pos[pa] || !pos[pb]) return null;
    const ps = [pos[pa], pos[pb]];
    const pad = 50;
    const tl = toScreen(cam, Math.min(...ps.map((p) => p.x)) - pad, Math.min(...ps.map((p) => p.frontY)) - 22);
    const br = toScreen(cam, Math.max(...ps.map((p) => p.x)) + pad, Math.max(...ps.map((p) => p.rearY)) + 18);
    return {x: tl.x, y: tl.y, w: br.x - tl.x, h: br.y - tl.y};
  })();

  const allDims: FormationDim[] = [
    {a: 0, b: 1, label: offsetLabel, progress: offsetDim, kind: 'diag'},
    {a: 0, b: 2, label: sameTrackLabel, progress: sameTrackDim, kind: 'side'},
    ...dims,
  ];

  // lane thirds (world)
  const ys: number[] = [];
  for (let y = -2000; y <= 2 * H + 2000; y += 40) ys.push(y);
  const laneLine = (frac: number) =>
    `M ${ys.map((y) => `${(TOPDOWN.ourLane.left + TOPDOWN.laneWidth * frac + topDownOffsetX(y, curve)).toFixed(1)} ${y}`).join(' L ')}`;

  return (
    <AbsoluteFill style={{background: time === 'golden' ? '#83A040' : '#5C9A44', overflow: 'hidden'}}>
      <AbsoluteFill style={camStyle}>
        <Road frame={frame} scroll={roadScroll} time={time} curve={curve} truck={oncomingTruck} cam={cam} />
        <AbsoluteFill>
          <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{overflow: 'visible'}}>
            {thirds > 0 && (
              <g opacity={thirds}>
                {[1 / 3, 2 / 3].map((f) => (
                  <path key={f} d={laneLine(f)} stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={3} strokeDasharray="10 14" fill="none" />
                ))}
              </g>
            )}
            {timing && tVis > 0 && <TimingMarker y={mY} curve={curve} flash={flash} opacity={tVis} />}
            {pos.map((p) => (
              <g key={p.i} transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${p.rot.toFixed(2)}) scale(${bikeScale})`}>
                <MotoTopDown
                  variant={riders[p.i].variant}
                  look={riders[p.i].look}
                  frame={frame}
                  brakeLight={brake[p.i] ?? p.dropping}
                  indicator={indicator[p.i] ?? null}
                />
              </g>
            ))}
            {worldChildren?.(pos)}
          </svg>
        </AbsoluteFill>
      </AbsoluteFill>

      {/* ---- screen-space annotations (all clamped to the label box) ---- */}
      <AbsoluteFill>
        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
          {sbsBox && (
            <g opacity={sbs}>
              <rect x={sbsBox.x} y={sbsBox.y} width={sbsBox.w} height={sbsBox.h} rx={26} fill={RED} fillOpacity={0.2} stroke={RED} strokeWidth={5} />
              {(() => {
                const cx = (toScreen(cam, pos[pa].x, 0).x + toScreen(cam, pos[pb].x, 0).x) / 2;
                const cy = sbsBox.y + sbsBox.h * 0.42;
                return (
                  <g transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(${(0.6 + 0.4 * EASE.snap(sbs)).toFixed(3)})`}>
                    <circle r={30} fill={RED} stroke={COLORS.white} strokeWidth={4} />
                    <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke={COLORS.white} strokeWidth={7} strokeLinecap="round" />
                  </g>
                );
              })()}
              {(() => {
                const sz = pillSize(sideBySideText[0], 32, sideBySideText[1]);
                return (
                  <Pill
                    x={clampX(sbsBox.x + sbsBox.w + 52, sz.w)}
                    y={clampY(sbsBox.y + sbsBox.h / 2 - sz.h / 2, sz.h)}
                    text={sideBySideText[0]}
                    sub={sideBySideText[1]}
                    color={RED}
                    opacity={1}
                    fontSize={32}
                    solid
                  />
                );
              })()}
            </g>
          )}

          {allDims.map((d, i) => (
            <Dim key={i} d={d} pos={pos} cam={cam} />
          ))}

          {thirds > 0 &&
            (() => {
              const y = clampY(toScreen(cam, 0, pos[0].frontY).y - 70, 32) + 24;
              const lx = (f: number) => toScreen(cam, TOPDOWN.ourLane.left + TOPDOWN.laneWidth * f + topDownOffsetX(y, curve), y).x;
              const items: [string, number][] = [
                ['LEFT ⅓', 1 / 6],
                ['RIGHT ⅓', 5 / 6],
              ];
              return (
                <g opacity={thirds} fontFamily={FONTS.mono} fontWeight={700} fontSize={20} textAnchor="middle" fill={COLORS.white}>
                  {items.map(([t, f]) => (
                    <g key={t}>
                      <rect x={lx(f) - 56} y={y - 23} width={112} height={32} rx={8} fill="rgba(13,13,13,0.8)" />
                      <text x={lx(f)} y={y}>
                        {t}
                      </text>
                    </g>
                  ))}
                </g>
              );
            })()}

          {numbers > 0 &&
            pos.map((p) => {
              const right = p.frac >= 0.5;
              const s = toScreen(cam, p.x + (right ? 62 : -62) / Math.min(1, cam.s), p.y);
              if (s.y > SAFE.y1 - 21 || s.y < SAFE.y0 + 21) return null;
              const col = riders[p.i].look?.helmet.base ?? COLORS.white;
              return (
                <g key={p.i} opacity={numbers} transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`}>
                  <circle r={21} fill="rgba(13,13,13,0.88)" stroke={col} strokeWidth={3.5} />
                  <text y={8} textAnchor="middle" fontFamily={FONTS.mono} fontWeight={700} fontSize={23} fill={COLORS.white}>
                    {p.i + 1}
                  </text>
                </g>
              );
            })}

          {timing && tVis > 0 && (
            <MarkerStopwatch
              frame={frame}
              opacity={tVis}
              x={timing.stopwatch?.x ?? SAFE.x1 - 336}
              y={timing.stopwatch?.y ?? SAFE.y1 - (128 + nRows * 44)}
              rows={cross.slice(0, nRows).map((f, i) => ({
                frame: f,
                label: rowLabels[i] ?? `RIDER ${i + 1}`,
                color: riders[i].look?.helmet.base,
              }))}
            />
          )}

          {note && noteProgress > 0 &&
            (() => {
              const nw = note.length * 20 * MONO_W + 28;
              const at = notePos === 'top' ? {x: SAFE.x1 - nw, y: SAFE.y0} : notePos === 'bottom' ? {x: SAFE.x0, y: SAFE.y1 - 36} : notePos;
              return (
                <g opacity={noteProgress} transform={`translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`}>
                  <rect x={0} y={0} width={nw} height={36} rx={8} fill="rgba(13,13,13,0.78)" />
                  <text x={14} y={25} fontFamily={FONTS.mono} fontWeight={500} fontSize={20} fill="#E6E6E6">
                    {note}
                  </text>
                </g>
              );
            })()}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
