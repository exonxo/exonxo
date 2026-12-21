import React from 'react';
import {Img, staticFile} from 'remotion';
import {FONTS, POST} from '../../../brand/tokens';
import {EASE, ramp} from '../../../lib/anim';

/**
 * Shared bits of the Ep02 HUD kit (post look). Everything is a pure function of `frame`.
 * The R4GE mark is ALWAYS a PNG (logo / wordmark), never typeset.
 */

/** Display caps of the post look (Archivo w125 stand-in for Horizon, weight 900). */
export const DISPLAY: React.CSSProperties = {
  fontFamily: FONTS.headline,
  fontStretch: FONTS.headlineStretch,
  fontWeight: 900,
  whiteSpace: 'nowrap',
  textTransform: 'uppercase',
};

/** Small text of the post look. */
export const SMALL: React.CSSProperties = {fontFamily: FONTS.post, whiteSpace: 'nowrap'};

/** Rubber-stamp ink (a touch deeper than the brand red so it reads as ink on paper). */
export const STAMP_RED = '#E3271A';
/** Printed paper of the Captain's ride plan. */
export const PAPER = '#F4F0E7';
export const PAPER_SHADE = '#E4DDCF';

/** Crew accents (chips, stripes). Match the character looks; one colour per guy, all distinct. */
export type CrewKey = 'CAPTAIN' | 'LATIF' | 'CHAPRII' | 'CREATOR' | 'PLAN' | 'NOMAD';
export const CREW: Record<CrewKey, {name: string; initials: string; accent: string; on: string}> = {
  CAPTAIN: {name: 'Captain', initials: 'C', accent: POST.red, on: POST.ink},
  LATIF: {name: 'Latif', initials: 'LA', accent: '#F2C230', on: POST.ink},
  CHAPRII: {name: 'Chaprii', initials: 'CH', accent: '#1F5BFF', on: POST.white},
  CREATOR: {name: 'Creator', initials: 'CC', accent: '#D9B676', on: POST.ink},
  PLAN: {name: 'Plan', initials: 'MP', accent: '#4E8A5B', on: POST.white},
  NOMAD: {name: 'Nomad', initials: 'NN', accent: '#8FA6BF', on: POST.ink},
};

/** Standard enter/exit envelope. Returns i (enter 0..1), o (exit 0..1), k = i*(1-o), visible. */
export const envelope = (f: number, at: number, exitAt: number | undefined, inDur = 8, outDur = 8, inEase = EASE.out) => {
  const i = ramp(f, at, at + inDur, inEase);
  const o = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + outDur, EASE.in);
  return {i, o, k: i * (1 - o), visible: f >= at && o < 1};
};

/** Overshoot slam: big -> 1 with a small dip, for stamps and hero words. t = frames since hit. */
export const slamScale = (t: number, from = 2.2, len = 4) => {
  if (t < 0) return from;
  if (t < len) {
    const u = t / len;
    return from + (1 - from) * u * u; // accelerate INTO the paper
  }
  const s = t - len;
  return 1 - 0.07 * Math.exp(-s / 2.2) * Math.cos(s * 1.3);
};

/** "THE [R4GE wordmark PNG] CODE · EP. 02" series tag. `ink` = colour of the words + dot. */
export const SeriesTag: React.FC<{size?: number; ink?: string; wordmark?: 'black' | 'white' | 'red'; ep?: string; style?: React.CSSProperties}> = ({
  size = 26,
  ink = POST.ink,
  wordmark = 'black',
  ep = 'EP. 02',
  style,
}) => {
  const markH = size * 0.82;
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: size * 0.55, ...DISPLAY, fontSize: size, letterSpacing: '0.14em', color: ink, ...style}}>
      <span>THE</span>
      <Img src={staticFile(`brand/r4ge-wordmark-${wordmark}.png`)} style={{height: markH, width: (markH * 3654) / 699, display: 'block'}} />
      <span>CODE</span>
      {ep && (
        <>
          <span style={{width: size * 0.38, height: size * 0.38, background: ink, display: 'inline-block'}} />
          <span style={{marginRight: '-0.14em'}}>{ep}</span>
        </>
      )}
    </div>
  );
};

/**
 * Rubber-stamp grunge mask (feTurbulence, fixed seed -> deterministic). Used as a CSS mask so the
 * stamp ink breaks up like a real hand stamp. One data URI per seed (cached).
 */
const grungeCache: Record<number, string> = {};
/** grunge threshold: higher = cleaner stamp */
const GRUNGE_T = 7.6;
export const stampMask = (seed = 3) => {
  if (grungeCache[seed]) return grungeCache[seed];
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='220'><filter id='n' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='0.035 0.08' numOctaves='3' seed='${seed}' result='a'/><feTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='1' seed='${seed + 7}' result='b'/><feComposite in='a' in2='b' operator='arithmetic' k2='0.55' k3='0.45' result='c'/><feColorMatrix in='c' type='matrix' values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -13 ${GRUNGE_T}'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`;
  grungeCache[seed] = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
  return grungeCache[seed];
};

export const maskStyle = (url: string, size = '100% 100%'): React.CSSProperties => ({
  WebkitMaskImage: url,
  maskImage: url,
  WebkitMaskSize: size,
  maskSize: size,
  WebkitMaskRepeat: 'no-repeat',
  maskRepeat: 'no-repeat',
});

/** A rubber stamp: double-ruled box with display caps, grunge-masked ink. Pure (no animation). */
export const Stamp: React.FC<{text: string; size: number; color?: string; seed?: number; sub?: string; style?: React.CSSProperties}> = ({
  text,
  size,
  color = STAMP_RED,
  seed = 3,
  sub,
  style,
}) => {
  const b = Math.max(3, size * 0.09);
  return (
    <div style={{display: 'inline-block', ...maskStyle(stampMask(seed)), ...style}}>
      <div style={{border: `${b.toFixed(1)}px solid ${color}`, borderRadius: size * 0.12, padding: b * 0.9}}>
        <div
          style={{
            border: `${(b * 0.45).toFixed(1)}px solid ${color}`,
            borderRadius: size * 0.06,
            padding: `${(size * 0.1).toFixed(1)}px ${(size * 0.34).toFixed(1)}px ${(size * 0.08).toFixed(1)}px`,
            textAlign: 'center',
          }}
        >
          <div style={{...DISPLAY, fontSize: size, lineHeight: 0.98, letterSpacing: '0.02em', color, marginRight: '-0.02em'}}>{text}</div>
          {sub && <div style={{...DISPLAY, fontSize: size * 0.3, letterSpacing: '0.24em', color, marginTop: size * 0.08, marginRight: '-0.24em'}}>{sub}</div>}
        </div>
      </div>
    </div>
  );
};
