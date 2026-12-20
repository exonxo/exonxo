import React from 'react';
import {AbsoluteFill} from 'remotion';

/**
 * Camera wrapper: scales/rotates the whole shot about a focus point and adds
 * an optional translation (e.g. shake). All values are in frame px.
 */
export const Cam: React.FC<{
  s?: number;
  fx?: number;
  fy?: number;
  x?: number;
  y?: number;
  r?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({s = 1, fx = 540, fy = 960, x = 0, y = 0, r = 0, children, style}) => (
  <AbsoluteFill
    style={{
      transformOrigin: `${fx}px ${fy}px`,
      transform: `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${s.toFixed(4)})`,
      ...style,
    }}
  >
    {children}
  </AbsoluteFill>
);

/** Place cm-unit art (origin at ground) at frame px (x, groundY) with px-per-cm scale. */
export const Place: React.FC<{x: number; y: number; s: number; flip?: boolean; rot?: number; children: React.ReactNode}> = ({
  x,
  y,
  s,
  flip,
  rot = 0,
  children,
}) => (
  <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot}) scale(${flip ? -s : s} ${s})`}>{children}</g>
);

/** Full-frame overlay SVG in frame px (for placing characters over a set component). */
export const FrameSvg: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <AbsoluteFill style={style}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{overflow: 'visible'}}>
      {children}
    </svg>
  </AbsoluteFill>
);

/** Screen position of a cm-unit point placed with <Place x y s>. */
export const toPx = (x: number, y: number, s: number, p: [number, number]) => ({x: x + p[0] * s, y: y + p[1] * s});

/** Dark ink band behind a top-of-frame headline so it reads over busy art. `k` 0..1. */
export const HeadlineScrim: React.FC<{k: number; top?: number; height?: number}> = ({k, top = 200, height = 620}) =>
  k <= 0 ? null : (
    <AbsoluteFill
      style={{
        top,
        height,
        opacity: k,
        background: 'linear-gradient(180deg, rgba(13,13,13,0) 0%, rgba(13,13,13,0.82) 22%, rgba(13,13,13,0.82) 72%, rgba(13,13,13,0) 100%)',
      }}
    />
  );
