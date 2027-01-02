import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Callout, E, HEAD, LABEL, MarkDisc, popK, slam, type Kind} from '../../../components/hud/ep03/common';
import {fitSize} from '../../../components/hud/metrics';
import {WordmarkWall} from '../../../components/fx/BrandTexture';
import {POST} from '../../../brand/tokens';
import {EASE, hash, ramp, shake} from '../../../lib/anim';
import {Cam} from './common';

/**
 * Shared helpers for S1–S3 of Ep03b (copied from the v1 S1Hesitation parts bin, plus new pieces).
 * Owned by the S1–S3 author; nothing outside S1Hesitation / S2Know / S3Body imports this file.
 */
export type V2 = [number, number];
export type CamP = {s: number; fx: number; fy: number; x?: number; y?: number};
/** Screen point of a world point seen through <Cam s fx fy x y> (no rotation). */
export const camPt = (c: CamP, p: readonly number[]): V2 => [c.fx + (p[0] - c.fx) * c.s + (c.x ?? 0), c.fy + (p[1] - c.fy) * c.s + (c.y ?? 0)];
/** Camera that maps world point `w` to screen point `sc` at scale s. */
export const camTo = (s: number, w: V2, sc: V2): CamP => ({s, fx: 0, fy: 0, x: sc[0] - w[0] * s, y: sc[1] - w[1] * s});
/** Interpolate two camera states (both are converted to scale + offset, so any pair mixes cleanly). */
export const camMix = (a: CamP, b: CamP, t: number): CamP => {
  const ox = (c: CamP) => c.fx * (1 - c.s) + (c.x ?? 0);
  const oy = (c: CamP) => c.fy * (1 - c.s) + (c.y ?? 0);
  const s = a.s + (b.s - a.s) * t;
  return {s, fx: 0, fy: 0, x: ox(a) + (ox(b) - ox(a)) * t, y: oy(a) + (oy(b) - oy(a)) * t};
};
/** Zoom a camera by z about the screen centre (never reveals anything outside the frame for z ≥ 1). */
export const camZoom = (c: CamP, z: number): CamP => {
  const o = camMix(c, c, 0);
  return {s: o.s * z, fx: 0, fy: 0, x: 540 + ((o.x ?? 0) - 540) * z, y: 960 + ((o.y ?? 0) - 960) * z};
};
export const CamAt: React.FC<{c: CamP; children: React.ReactNode}> = ({c, children}) => (
  <Cam s={c.s} fx={c.fx} fy={c.fy} x={c.x ?? 0} y={c.y ?? 0}>
    {children}
  </Cam>
);
/** A world-space point on a <Place x y s> rig (cm, origin at ground). */
export const rig = (x: number, y: number, s: number, p: readonly number[], flip = false): V2 => [x + (flip ? -p[0] : p[0]) * s, y + p[1] * s];
/** rotate a cm point on a rig placed at (x,y,s,rot deg) → px */
export const onRig = (x: number, y: number, s: number, rot: number, p: readonly number[]): V2 => {
  const r = (rot * Math.PI) / 180;
  const px = p[0] * s;
  const py = p[1] * s;
  return [x + px * Math.cos(r) - py * Math.sin(r), y + px * Math.sin(r) + py * Math.cos(r)];
};

/** Full-frame SVG overlay in screen px. */
export const Over: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{overflow: 'visible'}}>
      {children}
    </svg>
  </AbsoluteFill>
);

/** Callout in screen px (wraps the edu3 Callout in a full-frame layer). */
export const Label: React.FC<{f: number; at: number; exitAt?: number; anchor: V2; label: V2; text: string; kind?: Kind; rc: string; size?: number; side?: 'left' | 'right'}> = (p) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <Callout frame={p.f} at={p.at} exitAt={p.exitAt} anchor={p.anchor} label={p.label} text={p.text} kind={p.kind ?? 'good'} rc={p.rc} size={p.size ?? 40} side={p.side} />
  </AbsoluteFill>
);

/** A chip with no leader (✓ / ✗ / neutral), centred on (x, y) in screen px; pops at `at`. */
export const Chip: React.FC<{f: number; at: number; exitAt?: number; x: number; y: number; text: string; kind?: Kind; rc: string; size?: number}> = ({f, at, exitAt, x, y, text, kind = 'good', rc, size = 44}) => {
  const t = f - at;
  if (t < 0) return null;
  const out = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 7, EASE.in);
  if (out >= 1) return null;
  const fill = kind === 'neutral' ? E.paper : kind === 'good' ? E.good : E.bad;
  const k = slam(t, 1.45, 3);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div
        data-rc={rc}
        style={{
          position: 'absolute',
          left: x,
          top: y,
          transform: `translate(-50%, -50%) scale(${k.toFixed(3)})`,
          opacity: Math.min(1, 0.4 + t * 0.3) * (1 - out),
          display: 'flex',
          alignItems: 'center',
          gap: size * 0.3,
          padding: `${size * 0.28}px ${size * 0.5}px`,
          paddingLeft: kind === 'neutral' ? size * 0.5 : size * 0.3,
          background: fill,
          borderRadius: size * 0.36,
          boxShadow: '0 8px 22px rgba(0,0,0,0.35), 0 2px 4px rgba(0,0,0,0.3)',
          ...LABEL,
          fontWeight: 900,
          fontSize: size,
          color: E.ink,
        }}
      >
        {kind !== 'neutral' && <MarkDisc kind={kind} size={size * 1.05} k={popK(t, 2, 8)} />}
        <span>{text}</span>
      </div>
    </AbsoluteFill>
  );
};

/** Small dust puff (px, deterministic) from frame `at` at ground point (x, y). Draw inside an SVG. */
export const DustPuff: React.FC<{f: number; at: number; x: number; y: number; s?: number; color?: string; dur?: number; n?: number; spread?: number}> = ({f, at, x, y, s = 1, color = '#D9C3A0', dur = 22, n = 5, spread = 1}) => {
  const t = f - at;
  if (t < 0 || t > dur) return null;
  const k = t / dur;
  const e = 1 - (1 - k) * (1 - k);
  return (
    <g opacity={(1 - k) * 0.85}>
      {Array.from({length: n}).map((_, i) => {
        const c = (n - 1) / 2;
        const dir = ((i - c) / Math.max(1, c)) * 1.1 * spread + hash(i * 3.1) * 0.2;
        const r = (6 + (i % 3) * 2.2 + 18 * e) * s;
        return <circle key={i} cx={x + Math.sin(dir) * (10 + 50 * e) * s} cy={y - (4 + 22 * e * (1 - Math.abs(i - c) / (c + 1) * 0.6)) * s} r={r} fill={color} />;
      })}
    </g>
  );
};

/**
 * One takeaway phrase at a time on a tilted charcoal slab (R4GE post look). `items` switch on their
 * `at` frame (each slams in with its mark). Text stays inside x 96..984.
 */
export type PhraseItem = {text: string; at: number; kind?: 'good' | 'bad' | 'none'; color?: string};
export const Phrase: React.FC<{f: number; items: PhraseItem[]; exitAt?: number; y: number; max?: number; rc: string}> = ({f, items, exitAt, y, max = 104, rc}) => {
  if (!items.length || f < items[0].at) return null;
  const outK = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 9, EASE.in);
  if (outK >= 1) return null;
  let idx = 0;
  items.forEach((it, i) => {
    if (f >= it.at) idx = i;
  });
  const it = items[idx];
  const lt = f - it.at;
  const inK = ramp(f, items[0].at, items[0].at + 7, EASE.out);
  const markW = it.kind === 'none' ? 0 : Math.min(104, max * 1.0);
  const size = fitSize(it.text, 'headline', 860 - markW - (markW ? 26 : 0), max, -0.01);
  const H = Math.max(size * 0.92, markW) + 96;
  const sh = shake(f, it.at + 2, idx ? 7 : 9, 3, 3 + idx);
  const slabX = -1200 * (1 - inK) + 1200 * outK;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: -100, top: y - H / 2, width: 1280, height: H, transform: `translate(${(slabX + sh.x).toFixed(1)}px, ${sh.y.toFixed(1)}px) rotate(-2deg)`}}>
        <div style={{position: 'absolute', inset: 0, background: POST.charcoal, overflow: 'hidden', boxShadow: '0 26px 70px rgba(0,0,0,0.45)'}}>
          <WordmarkWall angle={-14} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: -14, height: 14, background: POST.red}} />
        <div style={{position: 'absolute', left: 100, top: 0, width: 1080, height: H, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, transform: 'rotate(2deg)'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 26, transform: `scale(${slam(lt, 1.35, 3).toFixed(4)})`, opacity: Math.min(1, 0.3 + lt * 0.35)}}>
            {markW > 0 && <MarkDisc kind={it.kind === 'bad' ? 'bad' : 'good'} size={markW} k={popK(lt, 1, 9)} />}
            <div data-rc={`${rc}-${idx}`} style={{...HEAD, fontSize: size, color: it.color ?? POST.white}}>
              {it.text}
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Dashed gaze line from `a` toward `b`, drawn to fraction k (screen px, inside an SVG). */
export const GazeLine: React.FC<{a: V2; b: V2; k: number; color: string; ring?: boolean; opacity?: number}> = ({a, b, k, color, ring = false, opacity = 1}) => {
  if (k <= 0.001 || opacity <= 0.001) return null;
  const e: V2 = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return (
    <g opacity={opacity}>
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke="rgba(0,0,0,0.4)" strokeWidth={12} strokeLinecap="round" strokeDasharray="2 20" />
      <line x1={a[0]} y1={a[1]} x2={e[0]} y2={e[1]} stroke={color} strokeWidth={8} strokeLinecap="round" strokeDasharray="2 20" />
      {ring ? (
        <circle cx={e[0]} cy={e[1]} r={26} fill="none" stroke={color} strokeWidth={7} opacity={k >= 0.98 ? 1 : 0} />
      ) : (
        <g transform={`translate(${e[0]} ${e[1]}) rotate(${ang})`}>
          <path d="M -22 -17 L 8 0 L -22 17" fill="none" stroke="rgba(0,0,0,0.4)" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M -22 -17 L 8 0 L -22 17" fill="none" stroke={color} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};
