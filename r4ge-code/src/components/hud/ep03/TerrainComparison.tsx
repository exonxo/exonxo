import React, {useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {POST} from '../../../brand/tokens';
import {EASE, ramp} from '../../../lib/anim';
import {svgId} from '../metrics';
import {CARD_SHADOW, ConeTop, E, HEAD, LABEL, MarkDisc, Speckle, VerdictMark, drawOn, popK} from './common';

/**
 * Terrain progression ladder (9:16):
 *   pavedAt   card 1  PAVED            "START HERE"
 *   dirtAt    card 2  FIRM DRY DIRT    "NEXT"         (a green rail with chevrons links the cards)
 *   trailAt   card 3  EASY TRAIL       "THEN"
 *   notYetAt  red "NOT YET" row: DEEP MUD · STEEP SLOPES · WATER CROSSINGS (struck, ✗ each, 6 f apart)
 * Each card: a terrain swatch drawn flat (asphalt pad with a cone / dry soil with gravel and a tyre
 * track / a dirt trail through grass) + the name. Layout x 72..1008, cards y 290..934, NOT YET row
 * y 966..1236 (`y` shifts everything).
 */
export type TerrainKind = 'paved' | 'dirt' | 'trail' | 'mud' | 'slope' | 'water';

export const TerrainSwatch: React.FC<{kind: TerrainKind; w: number; h: number; frame?: number}> = ({kind, w, h, frame = 0}) => {
  const id = svgId(useId(), 'ts');
  const body = (() => {
    if (kind === 'paved')
      return (
        <>
          <rect width={w} height={h} fill={E.asphalt} />
          <Speckle x={0} y={0} w={w} h={h} n={120} seed={3} colors={['#55575E', '#2F3035', '#4C4E54']} rMin={0.8} rMax={2} />
          <rect x={w * 0.1} y={-10} width={10} height={h + 20} fill="#ECEAE4" transform={`rotate(8 ${w / 2} ${h / 2})`} />
          <rect x={w * 0.55} y={h * 0.62} width={w * 0.38} height={9} fill="#ECEAE4" />
          <ConeTop x={w * 0.72} y={h * 0.36} s={0.9} />
        </>
      );
    if (kind === 'dirt')
      return (
        <>
          <rect width={w} height={h} fill={E.soil} />
          <Speckle x={0} y={0} w={w} h={h} n={70} seed={11} colors={[E.soilShade, E.soilLight, '#B58A5C']} rMin={1.2} rMax={3.6} />
          <Speckle x={0} y={0} w={w} h={h} n={22} seed={17} colors={['#8E8A82', '#B9B4AA']} rMin={2.5} rMax={4.5} />
          {/* a single tyre track across firm ground: shallow, crisp */}
          <path d={`M${-10} ${h * 0.78} C${w * 0.35} ${h * 0.6} ${w * 0.6} ${h * 0.45} ${w + 10} ${h * 0.18}`} stroke={E.soilShade} strokeWidth={13} fill="none" opacity={0.7} />
          <path d={`M${-10} ${h * 0.78} C${w * 0.35} ${h * 0.6} ${w * 0.6} ${h * 0.45} ${w + 10} ${h * 0.18}`} stroke="#9C7448" strokeWidth={13} strokeDasharray="5 7" fill="none" opacity={0.6} />
        </>
      );
    if (kind === 'trail')
      return (
        <>
          <rect width={w} height={h} fill={E.grass} />
          <Speckle x={0} y={0} w={w} h={h} n={60} seed={23} colors={[E.grassDark, '#5E9C4A']} rMin={2} rMax={5} />
          <path d={`M${w * 0.3} ${h + 10} C${w * 0.42} ${h * 0.6} ${w * 0.2} ${h * 0.35} ${w * 0.58} ${-10} L${w * 0.86} ${-10} C${w * 0.5} ${h * 0.35} ${w * 0.72} ${h * 0.6} ${w * 0.66} ${h + 10} Z`} fill={E.soil} />
          <path d={`M${w * 0.48} ${h + 10} C${w * 0.56} ${h * 0.6} ${w * 0.4} ${h * 0.35} ${w * 0.72} ${-10}`} stroke={E.soilShade} strokeWidth={6} strokeDasharray="4 8" fill="none" />
          {[0.12, 0.88, 0.2, 0.93].map((fx, i) => (
            <circle key={i} cx={w * fx} cy={h * (0.2 + i * 0.2)} r={14 + i * 3} fill={E.grassDark} />
          ))}
        </>
      );
    if (kind === 'mud')
      return (
        <>
          <rect width={w} height={h} fill={E.mud} />
          {[0.32, 0.66].map((fy, i) => (
            <g key={i}>
              <path d={`M-10 ${h * fy} C${w * 0.3} ${h * fy - 16} ${w * 0.6} ${h * fy + 16} ${w + 10} ${h * fy - 6}`} stroke="#2E2018" strokeWidth={22} fill="none" />
              <path d={`M-10 ${h * fy - 4} C${w * 0.3} ${h * fy - 20} ${w * 0.6} ${h * fy + 12} ${w + 10} ${h * fy - 10}`} stroke="#7D97A3" strokeWidth={3} fill="none" opacity={0.55} />
            </g>
          ))}
          <Speckle x={0} y={0} w={w} h={h} n={30} seed={31} colors={['#4A3526', '#6B5038']} rMin={3} rMax={7} />
        </>
      );
    if (kind === 'slope')
      return (
        <>
          <rect width={w} height={h} fill="#BFDDF5" />
          <path d={`M0 ${h} L0 ${h * 0.78} L${w} ${h * 0.02} L${w} ${h} Z`} fill={E.soilShade} />
          <path d={`M0 ${h * 0.78} L${w} ${h * 0.02}`} stroke="#7E5A36" strokeWidth={6} />
          <Speckle x={w * 0.3} y={h * 0.55} w={w * 0.7} h={h * 0.45} n={26} seed={41} colors={['#8E6A44', E.rock]} rMin={2} rMax={5} />
          <path d={`M${w * 0.16} ${h * 0.56} L${w * 0.7} ${h * 0.15}`} stroke={E.ink} strokeWidth={5} strokeLinecap="round" markerEnd="none" />
          <path d={`M${w * 0.7} ${h * 0.15} l-22 2 M${w * 0.7} ${h * 0.15} l-9 20`} stroke={E.ink} strokeWidth={5} strokeLinecap="round" />
        </>
      );
    // water crossing: a stream across the track, ripples drift
    const drift = (frame * 0.6) % 40;
    return (
      <>
        <rect width={w} height={h} fill={E.soil} />
        <rect x={0} y={h * 0.28} width={w} height={h * 0.46} fill={E.water} />
        {Array.from({length: 7}, (_, i) => (
          <path key={i} d={`M${((i * 52 + drift) % (w + 40)) - 30} ${h * (0.36 + (i % 3) * 0.12)} q12 -7 24 0 t24 0`} stroke="#D6E8F2" strokeWidth={3} fill="none" opacity={0.75} />
        ))}
        {[0.18, 0.5, 0.8].map((fx, i) => (
          <ellipse key={i} cx={w * fx} cy={h * (0.5 + (i % 2) * 0.1)} rx={12} ry={8} fill={E.rockDark} opacity={0.8} />
        ))}
      </>
    );
  })();
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{display: 'block', borderRadius: 18}}>
      <defs>
        <clipPath id={id}>
          <rect width={w} height={h} rx={18} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        {body}
      </g>
      <rect x={1.5} y={1.5} width={w - 3} height={h - 3} rx={17} fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth={3} />
    </svg>
  );
};

const STEPS: {kind: TerrainKind; name: string; step: string}[] = [
  {kind: 'paved', name: 'PAVED', step: 'START HERE'},
  {kind: 'dirt', name: 'FIRM DRY DIRT', step: 'NEXT'},
  {kind: 'trail', name: 'EASY TRAIL', step: 'THEN'},
];
const NOPE: {kind: TerrainKind; name: string}[] = [
  {kind: 'mud', name: 'DEEP MUD'},
  {kind: 'slope', name: 'STEEP SLOPES'},
  {kind: 'water', name: 'WATER CROSSINGS'},
];

export const TerrainComparison: React.FC<{
  frame: number;
  at?: number;
  pavedAt?: number;
  dirtAt?: number;
  trailAt?: number;
  notYetAt?: number;
  exitAt?: number;
  y?: number;
}> = ({frame: f, at = 0, pavedAt, dirtAt, trailAt, notYetAt, exitAt, y = 290}) => {
  if (f < at) return null;
  const out = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 9, EASE.in);
  if (out >= 1) return null;
  const ats = [pavedAt ?? at, dirtAt ?? at + 24, trailAt ?? at + 48];
  const nAt = notYetAt ?? at + 80;
  const CW = 936;
  const CH = 200;
  const GAP = 22;
  const SW = 268;
  const railX = 72 + 16 + SW / 2;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 1 - out}}>
      {STEPS.map((s, i) => {
        const t = f - ats[i];
        if (t < 0) return null;
        const k = ramp(t, 0, 10, EASE.out);
        const top = y + i * (CH + GAP);
        const wipe = ramp(t, 2, 14, EASE.out);
        return (
          <div key={i} style={{position: 'absolute', left: 72, top, width: CW, height: CH, opacity: k, transform: `translateX(${((1 - k) * 80).toFixed(1)}px)`}}>
            <div style={{position: 'absolute', inset: 0, background: POST.charcoal, borderRadius: 26, boxShadow: CARD_SHADOW}} />
            <div style={{position: 'absolute', left: 16, top: 16, width: SW, height: CH - 32, clipPath: `inset(0 ${((1 - wipe) * 100).toFixed(1)}% 0 0 round 18px)`}}>
              <TerrainSwatch kind={s.kind} w={SW} h={CH - 32} frame={f} />
            </div>
            <div
              data-rc={`terrain-step-${i}`}
              style={{...LABEL, fontWeight: 900, position: 'absolute', left: SW + 48, top: 40, fontSize: 30, letterSpacing: '0.12em', color: E.good, opacity: ramp(t, 6, 12, EASE.out)}}
            >
              {s.step}
            </div>
            <div data-rc={`terrain-name-${i}`} style={{...HEAD, position: 'absolute', left: SW + 48, top: 84, fontSize: Math.min(64, (CW - SW - 80) / (s.name.length * 0.86)), color: POST.white, opacity: ramp(t, 4, 10, EASE.out)}}>
              {s.name}
            </div>
          </div>
        );
      })}
      {/* progress rail between the swatches */}
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        {[0, 1].map((i) => {
          const k = ramp(f, ats[i + 1] - 6, ats[i + 1] + 4, EASE.out);
          const y0 = y + i * (CH + GAP) + CH - 26;
          const y1 = y0 + GAP + 52;
          return (
            <g key={i} opacity={k > 0 ? 1 : 0}>
              <path d={`M${railX} ${y0} L${railX} ${y1}`} stroke={E.ink} strokeWidth={16} strokeLinecap="round" {...drawOn(k)} />
              <path d={`M${railX} ${y0} L${railX} ${y1}`} stroke={E.good} strokeWidth={9} strokeLinecap="round" {...drawOn(k)} />
              <g transform={`translate(${railX} ${(y0 + y1) / 2 + 2}) scale(${popK(f, ats[i + 1], 8).toFixed(3)})`}>
                <circle r={22} fill={E.good} stroke={E.ink} strokeWidth={4} />
                <path d="M-9 -4 L0 6 L9 -4" fill="none" stroke={E.ink} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </g>
          );
        })}
      </svg>
      {/* NOT YET */}
      {f >= nAt && (
        <>
          <div style={{position: 'absolute', left: 72, top: y + 3 * (CH + GAP) + 10, display: 'flex', alignItems: 'center', gap: 18, opacity: ramp(f, nAt, nAt + 6, EASE.out), transform: `translateY(${((1 - ramp(f, nAt, nAt + 8, EASE.out)) * 20).toFixed(1)}px)`}}>
            <MarkDisc kind="bad" size={58} k={popK(f, nAt + 2, 9)} />
            <div data-rc="terrain-notyet" style={{...HEAD, fontSize: 58, color: E.bad, textShadow: '0 3px 12px rgba(0,0,0,0.35)'}}>
              NOT YET
            </div>
          </div>
          {NOPE.map((n, i) => {
            const t = f - (nAt + 6 + i * 6);
            if (t < 0) return null;
            const k = ramp(t, 0, 8, EASE.out);
            const tw = 296;
            const th = 168;
            const left = 72 + i * (tw + 24);
            const top = y + 3 * (CH + GAP) + 92;
            const strike = ramp(t, 6, 14, EASE.out);
            return (
              <div key={i} style={{position: 'absolute', left, top, width: tw, height: th + 52, opacity: k, transform: `scale(${(0.9 + 0.1 * k).toFixed(3)})`}}>
                <div style={{position: 'absolute', left: 0, top: 0, width: tw, height: th, borderRadius: 18, boxShadow: CARD_SHADOW, filter: `saturate(${(1 - 0.55 * strike).toFixed(2)})`}}>
                  <TerrainSwatch kind={n.kind} w={tw} h={th} frame={f} />
                </div>
                <svg width={tw} height={th} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
                  <rect width={tw} height={th} rx={18} fill={E.bad} opacity={0.22 * strike} />
                  <rect x={2} y={2} width={tw - 4} height={th - 4} rx={17} fill="none" stroke={E.bad} strokeWidth={5} opacity={strike} />
                  <VerdictMark x={tw - 30} y={30} r={24} kind="bad" k={popK(t, 6, 9)} />
                </svg>
                <div data-rc={`terrain-nope-${i}`} style={{...LABEL, fontWeight: 900, position: 'absolute', left: 0, width: tw, top: th + 14, textAlign: 'center', fontSize: 27, color: POST.white, textShadow: '0 2px 8px rgba(0,0,0,0.6)'}}>
                  {n.name}
                </div>
              </div>
            );
          })}
        </>
      )}
    </AbsoluteFill>
  );
};
