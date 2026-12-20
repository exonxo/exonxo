/**
 * Fixed-roadside-marker timing (the honest way to measure a following gap).
 *
 * UNITS: world px (TopDownRoad space), frames @ FORMATION.fps (30).
 * The marker is fixed to the road, so it moves down the screen at the road's scroll speed, which the
 * formation diagram locks to `secondPx / fps` px per frame. With rider front wheels `gap * secondPx` px
 * apart, the marker reaches a rider `gap` seconds behind exactly `gap * fps` frames after it reached the
 * leader: a 1 s rider at +30 frames, a 2 s rider at +60 frames. Every number on the stopwatch is derived
 * from those same positions (`crossingFrames`), never typed in.
 */
import React from 'react';
import {COLORS, FONTS} from '../../brand/tokens';
import {topDownOffsetX, TOPDOWN} from '../env/TopDownRoad';
import {FORMATION, RiderPos, scrollSpeed} from './layout';

const wrapMod = (v: number, m: number) => ((v % m) + m) % m;

/** World y of the marker at `frame`: it reaches the leader's front wheel (leaderFrontY) at frame `crossAt`. */
export const markerWorldY = (frame: number, crossAt: number, leaderFrontY: number, secondPx: number) =>
  leaderFrontY + (frame - crossAt) * scrollSpeed(secondPx);

/**
 * Road scroll for the diagram: constant speed secondPx/fps, phased so one of TopDownRoad's own km stones
 * sits exactly under our timing marker (so the marker IS a stone of that road, not a floating prop).
 */
export const timedRoadScroll = (frame: number, crossAt: number, leaderFrontY: number, secondPx: number) => {
  const v = scrollSpeed(secondPx);
  const {period, phase} = FORMATION.kmStone;
  const offset = wrapMod(leaderFrontY - crossAt * v - phase, period);
  return frame * v + offset;
};

/** Frame at which each rider's front wheel reaches the marker (derived from the rider positions). */
export const crossingFrames = (pos: RiderPos[], crossAt: number, secondPx: number) =>
  pos.map((p) => crossAt + (p.frontY - pos[0].frontY) / scrollSpeed(secondPx));

/** Stopwatch text: floor to 0.1 s so "1.0" never shows before the 1 s rider actually crosses. */
export const fmtTenths = (sec: number) => (Math.floor(sec * 10 + 1e-6) / 10).toFixed(1);

/**
 * World-space marker art: an Indian highway km stone (white, yellow cap) on the LEFT verge plus a thin
 * dashed timing line across our lane at the same y. `flash` 0..1 highlights the line (a wheel crossing).
 */
export const TimingMarker: React.FC<{y: number; curve?: number; flash?: number; opacity?: number; label?: string}> = ({
  y,
  curve = 0,
  flash = 0,
  opacity = 1,
  label = '42',
}) => {
  const dx = topDownOffsetX(y, curve);
  const x = FORMATION.markerX + dx;
  const x1 = TOPDOWN.ourLane.right + dx - 10;
  const lineCol = flash > 0.01 ? COLORS.green : '#FFFFFF';
  return (
    <g opacity={opacity}>
      {/* timing line across our lane */}
      <line x1={x + 26} y1={y} x2={x1} y2={y} stroke="#0D0D0D" strokeOpacity={0.35} strokeWidth={9 + flash * 4} strokeDasharray="20 12" />
      <line x1={x + 26} y1={y} x2={x1} y2={y} stroke={lineCol} strokeOpacity={0.75 + flash * 0.25} strokeWidth={4 + flash * 3} strokeDasharray="20 12" />
      {/* km stone, seen from above with a hint of its face */}
      <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
        <rect x={-34} y={-22} width={56} height={52} rx={14} fill="rgba(14,30,26,0.42)" />
        <rect x={-26} y={-28} width={52} height={50} rx={13} fill="#F1F1EE" stroke="rgba(20,26,32,0.55)" strokeWidth={2} />
        <path d="M-26 -6 L-26 -15 Q-26 -28 -13 -28 L13 -28 Q26 -28 26 -15 L26 -6 Z" fill="#F0C232" />
        <rect x={-26} y={-7} width={52} height={3} fill="#000" opacity={0.12} />
        <text x={0} y={15} textAnchor="middle" fontFamily={FONTS.mono} fontWeight={700} fontSize={17} fill="#1E2024">
          {label}
        </text>
      </g>
    </g>
  );
};

export type StopwatchRow = {label: string; frame: number; color?: string};

/**
 * Screen-space stopwatch card. Starts when the first row's rider crosses (row 0 = the leader = 0.0 s),
 * records each row when its frame is reached, and freezes on the last row's time.
 * `x, y` top-left in screen px; width 336.
 */
export const MarkerStopwatch: React.FC<{
  frame: number;
  rows: StopwatchRow[];
  x?: number;
  y?: number;
  opacity?: number;
  title?: string;
}> = ({frame, rows, x = 590, y = 1000, opacity = 1, title = 'MARKER COUNT'}) => {
  if (opacity <= 0 || rows.length === 0) return null;
  const fps = FORMATION.fps;
  const t0 = rows[0].frame;
  const tEnd = rows[rows.length - 1].frame;
  const running = frame >= t0;
  const live = running ? (Math.min(frame, tEnd) - t0) / fps : 0;
  const done = frame >= tEnd;
  const w = 336;
  const rowH = 44;
  const h = 128 + rows.length * rowH;
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <rect x={0} y={0} width={w} height={h} rx={18} fill="rgba(13,13,13,0.86)" stroke="rgba(255,255,255,0.16)" strokeWidth={1.5} />
      <text x={20} y={34} fontFamily={FONTS.mono} fontWeight={500} fontSize={18} letterSpacing={2} fill={COLORS.grey}>
        {title}
      </text>
      <circle cx={w - 26} cy={28} r={7} fill={running && !done ? COLORS.red : done ? COLORS.green : '#555'} />
      <text x={20} y={100} fontFamily={FONTS.mono} fontWeight={700} fontSize={58} fill={running ? COLORS.white : '#777'}>
        {fmtTenths(live)}
        <tspan fontSize={30} fontWeight={500} fill={COLORS.grey} dx={8}>
          s
        </tspan>
      </text>
      <line x1={18} x2={w - 18} y1={120} y2={120} stroke="rgba(255,255,255,0.12)" strokeWidth={1.5} />
      {rows.map((r, i) => {
        const hit = frame >= r.frame;
        const fl = hit ? Math.max(0, 1 - (frame - r.frame) / 14) : 0;
        const ry = 120 + i * rowH + 31;
        const val = fmtTenths((r.frame - t0) / fps);
        return (
          <g key={i}>
            {fl > 0 && <rect x={8} y={ry - 27} width={w - 16} height={rowH - 4} rx={8} fill={COLORS.green} opacity={0.22 * fl} />}
            <circle cx={28} cy={ry - 8} r={9} fill={r.color ?? COLORS.white} stroke="rgba(255,255,255,0.5)" strokeWidth={1.2} opacity={hit ? 1 : 0.35} />
            <text x={46} y={ry} fontFamily={FONTS.mono} fontWeight={700} fontSize={21} fill={hit ? COLORS.white : '#6A6A6A'}>
              {`${i + 1} ${r.label}`}
            </text>
            <text x={w - 18} y={ry} textAnchor="end" fontFamily={FONTS.mono} fontWeight={700} fontSize={24} fill={hit ? COLORS.green : '#5A5A5A'}>
              {hit ? `${val} s` : '–.– s'}
            </text>
          </g>
        );
      })}
    </g>
  );
};
