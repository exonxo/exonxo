import React, {useId} from 'react';
import {AbsoluteFill, Easing} from 'remotion';
import {COLORS, VIDEO} from '../../brand/tokens';
import {EASE, hash, noise1, ramp} from '../../lib/anim';
import {svgId} from './metrics';

/**
 * Transition overlays. Place ABOVE both scenes; swap scenes at the cut frame
 * `transitionCut(duration)` (= floor(duration/2)); the overlay fully hides the cut.
 *  whip     — directional smear of streaks + speed lines; pair with `whipOffset()` on the scenes
 *  ink-wipe — ink blot with halftone fringe swallows the frame, then a hole opens on the new scene
 *  flash    — white (or red) flash peaking on the cut
 *  glitch   — RGB-split slices + block noise (record-scratch cut). Pass the scene as children to
 *             slice the actual picture; without children it is an overlay only.
 * frame: local, 0 = transition start.
 */
export type TransitionType = 'whip' | 'ink-wipe' | 'flash' | 'glitch';
export const transitionCut = (duration: number) => Math.floor(duration / 2);

const W = VIDEO.width;
const H = VIDEO.height;

/** Scene-side whip helper: x offset (px) + horizontal blur (px) for the outgoing (t<cut) / incoming scene. */
export const whipOffset = (frame: number, duration: number, direction: 1 | -1 = -1) => {
  const cut = transitionCut(duration);
  if (frame < cut) {
    const k = ramp(frame, 0, cut, Easing.bezier(0.7, 0, 1, 1));
    return {x: direction * W * 0.4 * k, blur: 40 * k};
  }
  const k = 1 - ramp(frame, cut, duration, Easing.bezier(0, 0, 0.2, 1));
  return {x: -direction * W * 0.4 * k, blur: 40 * k};
};

/** Scene wrapper for 'whip': slides + directionally smears its children (pair with the overlay). */
export const WhipPan: React.FC<{frame: number; duration: number; direction?: 1 | -1; background?: string; children: React.ReactNode}> = ({frame, duration, direction = -1, background = COLORS.paperShade, children}) => {
  const id = svgId(useId(), 'whip');
  const {x, blur} = frame < 0 || frame >= duration ? {x: 0, blur: 0} : whipOffset(frame, duration, direction);
  return (
    <AbsoluteFill style={{overflow: 'hidden', background}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="-20%" y="0" width="140%" height="100%">
          <feGaussianBlur stdDeviation={`${blur.toFixed(1)} 0`} />
        </filter>
      </svg>
      <AbsoluteFill style={{transform: `translateX(${x.toFixed(1)}px)`, filter: blur > 0.5 ? `url(#${id})` : undefined}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

const blob = (cx: number, cy: number, R: number, seed: number, n = 140) => {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + 0.05 * noise1((i % n) * 0.22, seed) + 0.025 * Math.sin(a * 7 + seed) + 0.012 * hash(seed + (i % n) * 1.9);
    const x = cx + Math.cos(a) * R * k;
    const y = cy + Math.sin(a) * R * k;
    d += `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
  }
  return d + 'Z';
};

const fringe = (cx: number, cy: number, R: number, dir: 1 | -1, color: string, seed: number) => {
  const out: React.ReactNode[] = [];
  const step = 34;
  for (let j = 0; j < 4; j++) {
    const rr = R + dir * (j + 0.6) * step;
    if (rr <= 0) continue;
    const count = Math.max(8, Math.floor((2 * Math.PI * rr) / step));
    const dotR = step * 0.42 * (1 - j / 4.3);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (j % 2) * (Math.PI / count);
      const x = cx + Math.cos(a) * rr;
      const y = cy + Math.sin(a) * rr;
      if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue;
      out.push(<circle key={`${j}_${i}`} cx={x} cy={y} r={dotR * (0.85 + 0.15 * hash(seed + i))} fill={color} />);
    }
  }
  return out;
};

export const CinematicTransition: React.FC<{
  frame: number;
  type: TransitionType;
  duration: number;
  direction?: 1 | -1;
  color?: string;
  children?: React.ReactNode;
}> = ({frame, type, duration, direction = -1, color, children}) => {
  if (frame < 0 || frame >= duration) return children ? <>{children}</> : null;
  const cut = transitionCut(duration);
  const t = frame / duration;

  if (type === 'flash') {
    const c = color ?? COLORS.white;
    const k = frame < cut ? ramp(frame, 0, cut, EASE.in) : 1 - ramp(frame, cut, duration, EASE.out);
    return (
      <>
        {children}
        <AbsoluteFill style={{background: c, opacity: k, pointerEvents: 'none'}} />
      </>
    );
  }

  if (type === 'whip') {
    const c = color ?? COLORS.white;
    const lead = -W * 0.4 + ramp(frame, 0, duration, EASE.inOut) * W * 2.2; // streak front
    const front = direction < 0 ? W - lead : lead;
    const cover = 1 - Math.abs(2 * t - 1);
    const n = 70;
    const bars = Array.from({length: n}, (_, i) => {
      const y = (Math.abs(hash(i * 1.3 + 4)) * H) | 0;
      const h = 8 + Math.abs(hash(i * 2.9)) * 46;
      const len = (0.3 + 0.9 * cover + 0.3 * Math.abs(hash(i * 3.7))) * W;
      const off = hash(i * 5.3) * 260;
      const x0 = direction < 0 ? front + off : front - len + off;
      const tone = i % 6 === 3 ? COLORS.ink : i % 3 === 0 ? COLORS.paperShade : c;
      return <rect key={i} x={x0} y={y} width={len} height={h} fill={tone} opacity={(0.35 + 0.55 * cover) * (i % 6 === 3 ? 0.6 : 1)} />;
    });
    const solid = frame === cut;
    return (
      <>
        {children}
        <AbsoluteFill style={{pointerEvents: 'none', filter: 'blur(3px)'}}>
          <svg width={W} height={H}>{bars}</svg>
        </AbsoluteFill>
        {solid && <AbsoluteFill style={{background: c}} />}
        {/* speed lines riding on top */}
        <AbsoluteFill style={{pointerEvents: 'none', opacity: cover}}>
          <svg width={W} height={H}>
            {Array.from({length: 24}, (_, i) => {
              const y = (Math.abs(hash(i * 9.1)) * H) | 0;
              const len = 300 + Math.abs(hash(i * 2.2)) * 600;
              const x = front + hash(i * 4.4) * 700 - len / 2;
              return <rect key={i} x={x} y={y} width={len} height={4 + Math.abs(hash(i)) * 8} fill={COLORS.ink} opacity={0.8} />;
            })}
          </svg>
        </AbsoluteFill>
      </>
    );
  }

  if (type === 'ink-wipe') {
    const ink = color ?? COLORS.ink;
    const diag = Math.hypot(W, H);
    if (frame < cut) {
      const k = ramp(frame, 0, cut, Easing.bezier(0.5, 0, 0.75, 0.6));
      const cx = direction < 0 ? W * 1.05 : -W * 0.05;
      const cy = H * 0.98;
      const R = k * diag * 1.08;
      return (
        <>
          {children}
          <AbsoluteFill style={{pointerEvents: 'none'}}>
            <svg width={W} height={H}>
              <path d={blob(cx, cy, R, 3)} fill={ink} />
              {fringe(cx, cy, R, 1, ink, 5)}
            </svg>
          </AbsoluteFill>
        </>
      );
    }
    const k = ramp(frame, cut, duration, Easing.bezier(0.2, 0.5, 0.4, 1));
    const cx = W / 2;
    const cy = H * 0.45;
    const R = k * diag * 0.62;
    return (
      <>
        {children}
        <AbsoluteFill style={{pointerEvents: 'none'}}>
          <svg width={W} height={H}>
            <path d={`M-10,-10 H${W + 10} V${H + 10} H-10Z ${blob(cx, cy, Math.max(1, R), 9)}`} fill={ink} fillRule="evenodd" />
            {R > 2 && fringe(cx, cy, R, -1, ink, 9)}
          </svg>
        </AbsoluteFill>
      </>
    );
  }

  // glitch
  const near = 1 - Math.abs(frame - cut) / Math.max(1, cut);
  const step = Math.floor(frame / 1);
  const nSlices = 9;
  const sliceH = H / nSlices;
  const slices = Array.from({length: nSlices}, (_, i) => {
    const h0 = hash(step * 7.1 + i * 3.3);
    const dx = Math.abs(h0) > 0.35 ? h0 * 140 * near : 0;
    const y0 = i * sliceH + hash(step + i) * 40;
    return {y0, y1: y0 + sliceH * (0.4 + Math.abs(hash(step * 2 + i)) * 0.8), dx};
  });
  const bars = Array.from({length: 7}, (_, i) => {
    const y = Math.abs(hash(step * 3.7 + i * 1.3)) * H;
    const h = 6 + Math.abs(hash(step * 1.1 + i * 9)) * 70;
    const tone = [COLORS.red, COLORS.visorBlue, COLORS.white, COLORS.ink][i % 4];
    return {y, h, tone, x: hash(step + i * 5) * 200};
  });
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {children && (
        <>
          <AbsoluteFill>{children}</AbsoluteFill>
          {slices.map((s, i) => (
            <AbsoluteFill key={i} style={{clipPath: `inset(${s.y0.toFixed(0)}px 0 ${(H - s.y1).toFixed(0)}px 0)`, transform: `translateX(${s.dx.toFixed(1)}px)`}}>
              {children}
            </AbsoluteFill>
          ))}
          {[
            {dx: -16 * near, tint: COLORS.red},
            {dx: 16 * near, tint: COLORS.visorBlue},
          ].map((c, i) => (
            <AbsoluteFill key={`c${i}`} style={{mixBlendMode: 'screen', transform: `translateX(${c.dx}px)`, isolation: 'isolate', opacity: 0.55 * near}}>
              <AbsoluteFill>{children}</AbsoluteFill>
              <AbsoluteFill style={{background: c.tint, mixBlendMode: 'multiply'}} />
            </AbsoluteFill>
          ))}
        </>
      )}
      <AbsoluteFill style={{pointerEvents: 'none', opacity: Math.min(1, near * 1.4)}}>
        <svg width={W} height={H}>
          {bars.map((b, i) => (
            <rect key={i} x={b.x} y={b.y} width={W} height={b.h} fill={b.tone} opacity={0.75} style={{mixBlendMode: i % 2 ? 'difference' : 'screen'}} />
          ))}
          {Array.from({length: 26}, (_, i) => {
            const bx = Math.abs(hash(step * 4.1 + i * 2.7)) * W;
            const by = Math.abs(hash(step * 6.3 + i * 1.9)) * H;
            return <rect key={`b${i}`} x={bx} y={by} width={20 + Math.abs(hash(i + step)) * 120} height={10 + Math.abs(hash(i * 3 + step)) * 30} fill={i % 3 ? COLORS.white : COLORS.red} opacity={0.85} style={{mixBlendMode: 'difference'}} />;
          })}
        </svg>
      </AbsoluteFill>
      {Math.abs(frame - cut) === 0 && <AbsoluteFill style={{background: COLORS.white, mixBlendMode: 'difference', opacity: 0.9}} />}
    </AbsoluteFill>
  );
};
