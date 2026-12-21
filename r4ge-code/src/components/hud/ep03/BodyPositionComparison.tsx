import React, {useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {EASE, ramp} from '../../../lib/anim';
import {svgId} from '../metrics';
import {CARD_SHADOW, Callout, E, Kind, VerdictMark, kindColor, popK} from './common';

/**
 * Split ✗ / ✓ body-position comparison (stacked for 9:16): the WRONG panel on top, the RIGHT panel
 * under it. Each panel is a daylight "studio plate" PW×PH (936×470) with a dirt ground strip, a
 * verdict-coloured frame and a big ✗ / ✓ disc in its top-left corner.
 *
 * `bad` / `good` = SVG art in PANEL px (viewBox 0 0 936 470, ground line at y GROUND_Y = 430), e.g.
 *   <g transform={`translate(260 ${BODY_PANEL.groundY}) scale(2)`}><MotoRider .../></g>
 * Label anchors/positions are PANEL px too (top-left of the panel = 0,0).
 *
 * Beats (LOCAL frames):
 *   at           ✗ panel slides in from the left (10 f)
 *   badMarkAt    big ✗ pops (Foley) — default at+10;   badLabels draw at their own `at`
 *   goodAt       ✓ panel WIPES in left→right behind a bright seam (14 f) — default at+40
 *   goodMarkAt   big ✓ pops — default goodAt+14;        goodLabels draw at their own `at`
 *   collapseAt   (optional) ✗ panel lifts away; ✓ panel glides to the vertical centre (y 550..1020)
 *   exitAt       everything fades (8 f)
 * Placement: x 72..1008, ✗ panel y 300..770, ✓ panel y 800..1270 (collapsed: centred on y 785).
 */
export const BODY_PANEL = {w: 936, h: 470, groundY: 430, x: 72, badY: 300, goodY: 800} as const;

export type PanelLabel = {text: string; anchor: [number, number]; label: [number, number]; at: number; side?: 'left' | 'right'; kind?: Kind};

const Plate: React.FC<{kind: 'good' | 'bad'; art: React.ReactNode; uid: string; markK: number; clipW?: number}> = ({kind, art, uid, markK, clipW}) => {
  const {w, h, groundY} = BODY_PANEL;
  const col = kindColor(kind);
  const cid = svgId(uid, 'bpc');
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <defs>
        <clipPath id={cid + 'c'}>
          <rect x={0} y={0} width={w} height={h} rx={28} />
        </clipPath>
        <linearGradient id={cid + 'g'} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#CFE3F5" />
          <stop offset="0.82" stopColor="#EEF3F2" />
        </linearGradient>
        <clipPath id={cid + 'w'}>
          <rect x={-40} y={-40} width={clipW === undefined ? w + 80 : clipW + 40} height={h + 80} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${cid}w)`}>
        <g clipPath={`url(#${cid}c)`}>
          <rect width={w} height={h} fill={`url(#${cid}g)`} />
          {/* verdict wash from the marked corner */}
          <rect width={w} height={h} fill={col} opacity={0.08} />
          <rect x={0} y={groundY} width={w} height={h - groundY} fill={E.soil} />
          <rect x={0} y={groundY} width={w} height={5} fill={E.soilShade} />
          {art}
        </g>
        <rect x={3} y={3} width={w - 6} height={h - 6} rx={26} fill="none" stroke={col} strokeWidth={6} />
        <VerdictMark x={62} y={62} r={40} kind={kind} k={markK} />
      </g>
    </svg>
  );
};

export const BodyPositionComparison: React.FC<{
  frame: number;
  bad: React.ReactNode;
  good: React.ReactNode;
  badLabels?: PanelLabel[];
  goodLabels?: PanelLabel[];
  at?: number;
  badMarkAt?: number;
  goodAt?: number;
  goodMarkAt?: number;
  collapseAt?: number;
  exitAt?: number;
  labelSize?: number;
}> = ({frame: f, bad, good, badLabels = [], goodLabels = [], at = 0, badMarkAt, goodAt, goodMarkAt, collapseAt, exitAt, labelSize = 34}) => {
  const uid = useId();
  if (f < at) return null;
  const {w, h, x, badY, goodY} = BODY_PANEL;
  const out = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 8, EASE.in);
  if (out >= 1) return null;
  const bMark = badMarkAt ?? at + 10;
  const gAt = goodAt ?? at + 40;
  const gMark = goodMarkAt ?? gAt + 14;
  const inK = ramp(f, at, at + 10, EASE.out);
  const wipe = ramp(f, gAt, gAt + 14, EASE.inOut);
  const col = collapseAt === undefined ? 0 : ramp(f, collapseAt, collapseAt + 14, EASE.inOut);
  const seamOn = f >= gAt && wipe < 1;
  const centreY = (badY + goodY + h) / 2; // 785
  const goodTop = goodY + (centreY - h / 2 - goodY) * col;
  const goodScale = 1;
  const badShift = -col * 120;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 1 - out}}>
      {/* ✗ panel */}
      {col < 1 && (
        <div style={{position: 'absolute', left: x, top: badY + badShift, width: w, height: h, opacity: inK * (1 - col), transform: `translateX(${((1 - inK) * -140).toFixed(1)}px)`, borderRadius: 28, boxShadow: CARD_SHADOW}}>
          <Plate kind="bad" art={bad} uid={uid + 'b'} markK={popK(f, bMark, 10)} />
          {badLabels.map((l, i) => (
            <Callout key={i} frame={f} at={l.at} anchor={l.anchor} label={l.label} text={l.text} kind={l.kind ?? 'bad'} side={l.side} size={labelSize} rc={`body-bad-${i}`} />
          ))}
        </div>
      )}
      {/* ✓ panel */}
      {f >= gAt && (
        <div style={{position: 'absolute', left: x, top: goodTop, width: w, height: h, transformOrigin: '50% 50%', transform: `scale(${goodScale.toFixed(4)})`, borderRadius: 28, boxShadow: wipe > 0.95 ? CARD_SHADOW : undefined}}>
          <Plate kind="good" art={good} uid={uid + 'g'} markK={popK(f, gMark, 10)} clipW={wipe >= 1 ? undefined : wipe * w} />
          {seamOn && (
            <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
              <rect x={wipe * w - 4} y={-14} width={8} height={h + 28} rx={4} fill="#FFFFFF" />
              <rect x={wipe * w - 14} y={-14} width={28} height={h + 28} rx={14} fill="#FFFFFF" opacity={0.25} />
              <circle cx={wipe * w} cy={h / 2} r={24} fill="#FFFFFF" stroke={E.ink} strokeWidth={3} />
              <path d={`M${wipe * w - 9} ${h / 2 - 8} l-7 8 l7 8 M${wipe * w + 9} ${h / 2 - 8} l7 8 l-7 8`} fill="none" stroke={E.ink} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
          {goodLabels.map((l, i) => (
            <Callout key={i} frame={f} at={l.at} anchor={l.anchor} label={l.label} text={l.text} kind={l.kind ?? 'good'} side={l.side} size={labelSize} rc={`body-good-${i}`} />
          ))}
        </div>
      )}
    </AbsoluteFill>
  );
};
