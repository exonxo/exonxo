import React from 'react';
import {Img, staticFile} from 'remotion';
import {FONTS, POST} from '../../../brand/tokens';
import {EASE, hash, ramp, shake} from '../../../lib/anim';
import {textWidth} from '../metrics';
import {DISPLAY, PAPER, PAPER_SHADE, STAMP_RED, Stamp, slamScale} from './common';

/**
 * The Captain's printed SUNDAY RIDE PLAN on a clipboard: the episode's running joke.
 * Every update draws a red marker strike through a row, then a rubber stamp SLAMS onto it
 * (overshoot scale + clipboard shake). Pure function of `frame` (absolute, same clock as the beats).
 *
 * modes
 *   'full'     centre screen, big (default anchor: centre at x 515, y 760, scale 1)
 *   'mini'     corner widget for running updates (default: top-left at x 70, y 300, scale 0.5;
 *              stamps are drawn 1.3x bigger so they still read at that size)
 *   'crumpled' the end state: creased, dog-eared paper with a chai ring; EVERY row struck through and
 *              every update stamped regardless of frame (default anchor as 'full', scale 0.9)
 *
 * Beats (absolute frames): enterAt (rise in, 12 f), exitAt (drop out, 10 f), row.addAt (row opens,
 * 8 f), update.at (strike draws in 5 f, stamp hits at at+5 = STAMP_DELAY; that is the SFX frame).
 */

export type ItineraryRow = {time?: string; label: string; /** frame the row is inserted (opens in 8 f); undefined = printed from the start */ addAt?: number};
export type ItineraryUpdate = {
  /** index into rows */
  row: number;
  /** frame the strike starts; the stamp lands at at + STAMP_DELAY */
  at: number;
  /** stamp text, e.g. "DELAYED", "EXTENDED", "7:00 AM" */
  stamp: string;
  /** strike the whole row (default) or only the time (for a replacement time) */
  strike?: 'row' | 'time';
  /** small second line on the stamp, e.g. "BY 1 HR" */
  sub?: string;
};

export const STAMP_DELAY = 5;

export const ITINERARY_ROWS: ItineraryRow[] = [
  {time: '6:00 AM', label: 'DEPARTURE'},
  {time: '7:30 AM', label: 'BREAKFAST'},
  {time: '9:30 AM', label: 'RETURN'},
];
/** The water-break row as it gets added in scene 6 (insert at index 1). */
export const WATER_BREAK_ROW: ItineraryRow = {time: '7:00 AM', label: '5-MIN WATER BREAK'};

type Metrics = {
  boardW: number; paperX: number; paperTop: number; pad: number; headH: number; rowH: number; slot: number;
  timeW: number; timeSize: number; labelSize: number; stacked: boolean; stampSize: number; clipW: number; radius: number;
};
const FULL: Metrics = {boardW: 800, paperX: 28, paperTop: 74, pad: 50, headH: 296, rowH: 96, slot: 100, timeW: 190, timeSize: 34, labelSize: 40, stacked: false, stampSize: 58, clipW: 300, radius: 26};
const MINI: Metrics = {boardW: 460, paperX: 16, paperTop: 46, pad: 26, headH: 118, rowH: 82, slot: 74, timeW: 0, timeSize: 21, labelSize: 29, stacked: true, stampSize: 40, clipW: 170, radius: 18};

const BOARD = '#2A2522';
const BOARD_EDGE = '#1A1715';
const INK = POST.ink;

type Mode = 'full' | 'mini' | 'crumpled';

/** Creases for the crumpled state: a few fold lines + faceted shading (deterministic). */
const Creases: React.FC<{w: number; h: number}> = ({w, h}) => {
  const lines = [
    [0.0, 0.31, 1.0, 0.26],
    [0.0, 0.64, 1.0, 0.71],
    [0.46, 0.0, 0.53, 1.0],
    [0.12, 0.0, 0.0, 0.2],
    [0.7, 1.0, 1.0, 0.82],
  ];
  const facets = [
    {p: [0, 0, 0.46, 0, 0.5, 0.29, 0, 0.31], o: 0.08},
    {p: [0.53, 0.28, 1, 0.26, 1, 0.71, 0.5, 0.68], o: 0.11},
    {p: [0, 0.64, 0.5, 0.68, 0.53, 1, 0, 1], o: 0.07},
    {p: [0.5, 0.29, 0.53, 0.28, 0.5, 0.68, 0.48, 0.66], o: 0.16},
  ];
  return (
    <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
      {facets.map((f, i) => (
        <polygon key={i} points={f.p.map((v, j) => (j % 2 ? v * h : v * w).toFixed(1)).join(' ')} fill="#3A2E20" opacity={f.o} />
      ))}
      {lines.map(([x1, y1, x2, y2], i) => (
        <g key={i}>
          <line x1={x1 * w} y1={y1 * h} x2={x2 * w} y2={y2 * h} stroke="#FFFFFF" strokeWidth={3} opacity={0.75} />
          <line x1={x1 * w + 2} y1={y1 * h + 2.5} x2={x2 * w + 2} y2={y2 * h + 2.5} stroke="#6B5A45" strokeWidth={2} opacity={0.35} />
        </g>
      ))}
      {/* chai ring */}
      <circle cx={w * 0.78} cy={h * 0.83} r={62} fill="none" stroke="#A9773E" strokeWidth={9} opacity={0.22} />
      <circle cx={w * 0.78} cy={h * 0.83} r={58} fill="none" stroke="#8E5E2C" strokeWidth={2.5} opacity={0.25} strokeDasharray="180 30 90 40" />
    </svg>
  );
};

export const Itinerary: React.FC<{
  frame: number;
  rows?: ItineraryRow[];
  updates?: ItineraryUpdate[];
  mode?: Mode;
  enterAt?: number;
  exitAt?: number;
  /** anchor: centre (full/crumpled) or top-left corner (mini) in frame px */
  x?: number;
  y?: number;
  scale?: number;
  /** base tilt in degrees */
  rotate?: number;
  title?: [string, string];
  meta?: string;
}> = ({
  frame: f,
  rows = ITINERARY_ROWS,
  updates = [],
  mode = 'full',
  enterAt = 0,
  exitAt,
  x,
  y,
  scale,
  rotate,
  title = ['SUNDAY', 'RIDE PLAN'],
  meta = 'MEET 5:45 · KOLKATA → DHABA · 6 RIDERS',
}) => {
  if (f < enterAt) return null;
  const mini = mode === 'mini';
  const crumpled = mode === 'crumpled';
  const M = mini ? MINI : FULL;
  const inK = ramp(f, enterAt, enterAt + 12, EASE.out);
  const outK = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 10, EASE.in);
  if (outK >= 1) return null;

  // --- row layout: rows open as they are added; an updated row opens a stamp slot under it
  const open = rows.map((r) => (crumpled || r.addAt === undefined ? 1 : ramp(f, r.addAt, r.addAt + 8, EASE.out)));
  const slotK = rows.map((_, i) => {
    const ups = updates.filter((u) => u.row === i);
    if (!ups.length) return 0;
    if (crumpled) return 1;
    return ramp(f, Math.min(...ups.map((u) => u.at)), Math.min(...ups.map((u) => u.at)) + STAMP_DELAY, EASE.out);
  });
  const rowY: number[] = [];
  let acc = 0;
  rows.forEach((_, i) => {
    rowY.push(acc);
    acc += (M.rowH + M.slot * slotK[i]) * open[i];
  });
  const paperW = M.boardW - M.paperX * 2;
  const innerW = paperW - M.pad * 2;
  const paperH = M.pad + M.headH + acc + M.pad * 0.6;
  const boardH = M.paperTop + paperH + M.paperX;

  // --- hits (stamp landings) drive the shake
  const hits = updates.map((u) => u.at + STAMP_DELAY);
  let sh = {x: 0, y: 0, r: 0};
  if (!crumpled) {
    for (const h of hits) {
      const s = shake(f, h, mini ? 10 : 16, 3.2, h);
      sh = {x: sh.x + s.x, y: sh.y + s.y, r: sh.r + s.r};
    }
  }
  const past = hits.filter((h) => h <= f);
  const lastHit = crumpled || !past.length ? -1e9 : Math.max(...past);
  const pulse = f - lastHit < 10 ? 1 + 0.022 * Math.exp(-(f - lastHit) / 2) : 1;

  // --- placement
  const baseScale = scale ?? (crumpled ? 0.92 : 1);
  const baseRot = rotate ?? (mini ? -2.5 : crumpled ? 4 : -2.5);
  const cx = x ?? (mini ? 70 : 515);
  const cy = y ?? (mini ? 300 : 760);
  let tx: number;
  let ty: number;
  let rot = baseRot;
  if (mini) {
    const off = M.boardW * baseScale + 140;
    tx = cx - (1 - inK) * off - outK * off;
    ty = cy;
    rot = baseRot - (1 - inK) * 10;
  } else {
    tx = cx - M.boardW / 2;
    ty = cy - boardH / 2 + (1 - inK) * 1300 + outK * 1300;
    rot = baseRot + (1 - inK) * 9 - outK * 6;
  }
  const origin = mini ? '0px 0px' : `${M.boardW / 2}px ${boardH / 2}px`;
  const transform = `translate(${(tx + sh.x).toFixed(1)}px, ${(ty + sh.y).toFixed(1)}px) rotate(${(rot + sh.r).toFixed(3)}deg) scale(${(baseScale * pulse).toFixed(4)})`;

  const tornClip = crumpled
    ? `polygon(${[
        [0, 0.6], [6, 0], [30, 0.4], [55, 0], [80, 0.7], [91, 0], [100, 0], [100, 30], [99.4, 55], [100, 78], [99.2, 100],
        [70, 99.3], [46, 100], [22, 99.1], [0, 100], [0.7, 70], [0, 44], [0.8, 20],
      ]
        .map(([a, b]) => `${a}% ${b}%`)
        .join(', ')})`
    : undefined;
  const lineH = M.stacked ? M.rowH : M.rowH; // text block height inside a row
  const labelX = M.stacked ? 0 : M.timeW;
  const labelCy = M.stacked ? M.rowH * 0.62 : M.rowH / 2;
  const timeCy = M.stacked ? M.rowH * 0.26 : M.rowH / 2;
  const clipW = M.clipW;

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: M.boardW, height: boardH, transform, transformOrigin: origin}}>
      {/* board */}
      <div style={{position: 'absolute', inset: 0, background: BOARD, borderRadius: M.radius, boxShadow: `0 ${mini ? 14 : 30}px ${mini ? 30 : 70}px rgba(0,0,0,0.45), inset 0 0 0 3px ${BOARD_EDGE}`}} />
      {/* paper */}
      <div
        style={{
          position: 'absolute',
          left: M.paperX,
          top: M.paperTop,
          width: paperW,
          height: paperH,
          background: crumpled ? '#EFE8DA' : PAPER,
          boxShadow: '0 3px 0 rgba(0,0,0,0.25), 0 10px 22px rgba(0,0,0,0.25)',
          overflow: 'hidden',
          clipPath: tornClip,
          transform: crumpled ? 'skewY(-0.6deg)' : undefined,
        }}
      >
        {/* faint print lines texture */}
        <div style={{position: 'absolute', inset: 0, background: `repeating-linear-gradient(0deg, rgba(0,0,0,0) 0px, rgba(0,0,0,0) 5px, rgba(60,45,30,0.025) 5px, rgba(60,45,30,0.025) 6px)`}} />
        {/* header */}
        {mini ? (
          <div style={{position: 'absolute', left: M.pad, top: M.pad - 6, width: innerW}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 26}}>
              <div style={{...DISPLAY, fontSize: 22, letterSpacing: '0.12em', color: INK}}>{title[0]}</div>
              <Img src={staticFile('brand/r4ge-logo-black.png')} style={{height: 20, width: (20 * 3654) / 1000, display: 'block'}} />
            </div>
            <div style={{...DISPLAY, fontSize: 50, lineHeight: 0.92, letterSpacing: '-0.015em', color: STAMP_RED, marginTop: 6}}>{title[1]}</div>
            <div style={{marginTop: 12, borderTop: `3px solid ${INK}`}} />
          </div>
        ) : (
          <div style={{position: 'absolute', left: M.pad, top: M.pad - 8, width: innerW}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 40}}>
              <Img src={staticFile('brand/r4ge-logo-black.png')} style={{height: 34, width: (34 * 3654) / 1000, display: 'block'}} />
              <div style={{fontFamily: FONTS.mono, fontWeight: 700, fontSize: 22, letterSpacing: '0.08em', color: INK, opacity: 0.75}}>SUN · v1.0</div>
            </div>
            <div style={{...DISPLAY, fontSize: 92, lineHeight: 0.9, letterSpacing: '-0.015em', color: INK, marginTop: 26}}>{title[0]}</div>
            <div style={{...DISPLAY, fontSize: 92, lineHeight: 0.9, letterSpacing: '-0.015em', color: STAMP_RED, marginTop: 4}}>{title[1]}</div>
            <div style={{marginTop: 22, borderTop: `4px solid ${INK}`, paddingTop: 12, fontFamily: FONTS.mono, fontWeight: 500, fontSize: 21, letterSpacing: '0.02em', color: INK, whiteSpace: 'nowrap'}}>{meta}</div>
          </div>
        )}
        {/* rows */}
        <div style={{position: 'absolute', left: M.pad, top: M.pad + M.headH, width: innerW, height: acc}}>
          {rows.map((r, i) => {
            if (open[i] <= 0.001) return null;
            const ups = updates.filter((u) => u.row === i);
            const struck = (u: ItineraryUpdate) => crumpled || f >= u.at;
            const labelStruck = crumpled || ups.some((u) => struck(u) && u.strike !== 'time');
            const timeStruck = crumpled || ups.some((u) => struck(u));
            const strikes: {k: number; x0: number; x1: number; y: number; seed: number}[] = [];
            const labelW = textWidth(r.label, 'inter800', M.labelSize, 0.01);
            const timeW = textWidth(r.time ?? '—', 'mono', M.timeSize);
            const pushStrike = (k: number, which: 'row' | 'time', seed: number) => {
              if (which === 'time' || M.stacked) {
                strikes.push({k, x0: -8, x1: timeW + 8, y: timeCy, seed});
              }
              if (which === 'row') {
                strikes.push({k, x0: M.stacked ? -8 : -8, x1: labelX + labelW + 12, y: labelCy, seed: seed + 1});
              }
            };
            if (crumpled && !ups.length) pushStrike(1, 'row', i * 9);
            ups.forEach((u, n) => {
              const k = crumpled ? 1 : ramp(f, u.at, u.at + STAMP_DELAY, EASE.inOut);
              if (k > 0) pushStrike(k, u.strike ?? 'row', i * 9 + n * 3);
            });
            const rowH = M.rowH + M.slot * slotK[i];
            return (
              <div key={i} style={{position: 'absolute', left: 0, top: rowY[i], width: innerW, height: rowH, opacity: open[i]}}>
                {i > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 0, borderTop: '2px dashed rgba(22,21,22,0.28)'}} />}
                <div style={{position: 'absolute', left: 0, top: 0, width: innerW, height: lineH, transform: `translateY(${((1 - open[i]) * -18).toFixed(1)}px)`}}>
                  <div style={{position: 'absolute', left: 0, top: timeCy, transform: 'translateY(-50%)', fontFamily: FONTS.mono, fontWeight: 700, fontSize: M.timeSize, lineHeight: 1, color: INK, opacity: timeStruck ? 0.5 : M.stacked ? 0.8 : 1, whiteSpace: 'nowrap'}}>{r.time ?? '—'}</div>
                  <div style={{position: 'absolute', left: labelX, top: labelCy, transform: 'translateY(-50%)', fontFamily: FONTS.body, fontWeight: 800, fontSize: M.labelSize, lineHeight: 1, letterSpacing: '0.01em', color: INK, opacity: labelStruck ? 0.5 : 1, whiteSpace: 'nowrap'}}>{r.label}</div>
                  <svg width={innerW + 40} height={lineH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                    {strikes.map((s, n) => {
                      const y0 = s.y + 3 + hash(s.seed) * 4;
                      const y1 = s.y - 3 + hash(s.seed + 2) * 4;
                      const xe = s.x0 + (s.x1 - s.x0) * s.k;
                      const ye = y0 + (y1 - y0) * s.k;
                      return <path key={n} d={`M${s.x0},${y0.toFixed(1)} L${xe.toFixed(1)},${ye.toFixed(1)}`} stroke={STAMP_RED} strokeWidth={M.stacked ? 6 : 9} strokeLinecap="round" opacity={0.92} />;
                    })}
                  </svg>
                </div>
                {/* stamps (in the slot under the row, overlapping its bottom a little) */}
                {ups.map((u, n) => {
                  const t = crumpled ? 99 : f - (u.at + STAMP_DELAY);
                  if (t < 0) return null;
                  const sc = slamScale(t, 2.5, 4);
                  const op = crumpled ? 0.94 : Math.min(1, 0.3 + t * 0.35);
                  const tilt = -5 + hash(i * 13 + n * 5) * 3;
                  const timeOnly = u.strike === 'time';
                  const left = (timeOnly ? -4 : M.stacked ? 0 : labelX - 30) + n * 30;
                  return (
                    <div key={`t${n}`} style={{position: 'absolute', left, top: M.rowH - 10 + (M.slot * slotK[i]) / 2 + n * 8, transform: 'translateY(-50%)', mixBlendMode: 'multiply'}}>
                      <div style={{transform: `rotate(${(tilt + (1 - Math.min(1, t / 4)) * -8).toFixed(2)}deg) scale(${sc.toFixed(4)})`, transformOrigin: '50% 50%', opacity: op}}>
                        <Stamp text={u.stamp} sub={u.sub} size={M.stampSize} seed={3 + i * 5 + n} />
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
        {crumpled && <Creases w={paperW} h={paperH} />}
        {crumpled && <div style={{position: 'absolute', right: 0, bottom: 0, width: 90, height: 90, background: `linear-gradient(135deg, ${PAPER_SHADE} 0%, #CFC5B3 50%, rgba(0,0,0,0) 50.5%)`}} />}
      </div>
      {/* clip */}
      <svg width={M.boardW} height={120} style={{position: 'absolute', left: 0, top: mini ? -18 : -26}}>
        <g transform={`translate(${M.boardW / 2} 0) scale(${clipW / 300})`}>
          <rect x={-150} y={18} width={300} height={84} rx={18} fill="#9EA3A8" />
          <rect x={-150} y={18} width={300} height={42} rx={18} fill="#C9CDD1" />
          <rect x={-150} y={92} width={300} height={10} rx={5} fill="#6E7378" />
          <rect x={-60} y={0} width={120} height={46} rx={14} fill="#7D8287" />
          <rect x={-36} y={12} width={72} height={18} rx={9} fill={BOARD} />
        </g>
      </svg>
    </div>
  );
};
