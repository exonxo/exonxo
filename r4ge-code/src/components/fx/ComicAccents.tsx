import React from 'react';
import {COLORS, FONTS} from '../../brand/tokens';
import {EASE, hash, pop, ramp} from '../../lib/anim';
import {inkText} from '../hud/metrics';

/**
 * Hand-drawn comic accents. Each is absolutely positioned at (x, y) (its visual centre),
 * frame: local, 0 = appears. size ≈ height in px.
 *  sweat   — blue-tinted drop that pops then slides down a little
 *  exclaim — "!!" red, slam + short jitter
 *  question— "?" white
 *  action  — 3 emanata strokes radiating from (x,y) (surprise / attention marks)
 *  sparkle — 4-point twinkle star
 *  puff    — 3 speed puffs trailing to the left (use rotate to aim)
 *  anger   — cross-vein mark (red)
 */
export type AccentKind = 'sweat' | 'exclaim' | 'question' | 'action' | 'sparkle' | 'puff' | 'anger';

/** Premium art direction (client, Ep01 v2): comic accents are switched off series-wide. */
export const COMIC_ACCENTS = false;

export const ComicAccent: React.FC<{
  kind: AccentKind;
  frame: number;
  x: number;
  y: number;
  size?: number;
  rotate?: number;
  color?: string;
  /** frame at which it disappears (quick shrink); undefined = stays */
  out?: number;
}> = ({kind, frame, x, y, size = 90, rotate = 0, color, out}) => {
  if (!COMIC_ACCENTS) return null; // premium pass: no cartoon sweat drops / !! / ? / puffs
  if (frame < 0) return null;
  const outK = out === undefined ? 1 : 1 - ramp(frame, out, out + 4, EASE.in);
  if (outK <= 0) return null;
  const p = pop(frame, 0, 9, 260, 0.5);
  const s = size / 100;
  let body: React.ReactNode = null;
  let extra = '';
  const ink = COLORS.ink;
  switch (kind) {
    case 'sweat': {
      const slide = ramp(frame, 4, 30, EASE.out) * 18;
      extra = `translate(0 ${slide.toFixed(2)})`;
      body = (
        <g>
          <path d="M0,-46 C10,-28 30,-4 30,16 C30,34 16,46 0,46 C-16,46 -30,34 -30,16 C-30,-4 -10,-28 0,-46Z" fill={color ?? COLORS.visorBlue} stroke={ink} strokeWidth={7} strokeLinejoin="round" />
          <path d="M-14,10 C-16,22 -10,30 -2,32" fill="none" stroke={COLORS.white} strokeWidth={7} strokeLinecap="round" />
        </g>
      );
      break;
    }
    case 'exclaim':
    case 'question': {
      const jit = frame < 8 ? 3 * (1 - frame / 8) : 0;
      const jx = hash(frame * 3.1) * jit;
      const jy = hash(frame * 4.7) * jit;
      const tilt = kind === 'exclaim' ? -8 : 10;
      return (
        <div
          style={{
            position: 'absolute',
            left: x,
            top: y,
            transform: `translate(-50%, -50%) translate(${jx.toFixed(2)}px, ${jy.toFixed(2)}px) rotate(${tilt + rotate}deg) scale(${(p * outK).toFixed(4)})`,
            fontFamily: FONTS.body,
            fontWeight: 900,
            fontStyle: 'italic',
            fontSize: size * 1.25,
            lineHeight: 1,
            letterSpacing: '-0.04em',
            color: color ?? (kind === 'exclaim' ? COLORS.red : COLORS.white),
            ...inkText(size * 0.1),
            textShadow: `${size * 0.05}px ${size * 0.06}px 0 ${COLORS.ink}`,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          {kind === 'exclaim' ? '!!' : '?'}
        </div>
      );
    }
    case 'action': {
      const draw = ramp(frame, 0, 5, EASE.out);
      body = (
        <g stroke={color ?? ink} strokeWidth={9} strokeLinecap="round" fill="none">
          {[-38, 0, 38].map((a, i) => {
            const rad = ((a - 90) * Math.PI) / 180;
            const r0 = 26;
            const r1 = 26 + 44 * draw * (i === 1 ? 1.15 : 1);
            return <line key={i} x1={Math.cos(rad) * r0} y1={Math.sin(rad) * r0} x2={Math.cos(rad) * r1} y2={Math.sin(rad) * r1} />;
          })}
        </g>
      );
      break;
    }
    case 'sparkle': {
      const tw = 0.8 + 0.2 * Math.cos(frame * 0.45);
      extra = `scale(${tw.toFixed(3)}) rotate(${(frame * 1.5).toFixed(1)})`;
      const c = color ?? COLORS.white;
      body = (
        <g>
          <path d="M0,-50 C5,-12 12,-5 50,0 C12,5 5,12 0,50 C-5,12 -12,5 -50,0 C-12,-5 -5,-12 0,-50Z" fill={c} stroke={ink} strokeWidth={5} strokeLinejoin="round" />
        </g>
      );
      break;
    }
    case 'puff': {
      const t = ramp(frame, 0, 18, EASE.out);
      body = (
        <g>
          {[0, 1, 2].map((i) => {
            const k = ramp(frame, i * 2, i * 2 + 18, EASE.out);
            const r = (20 - i * 4) * (1 - 0.6 * k) * (frame >= i * 2 ? 1 : 0);
            if (r <= 0.5) return null;
            return <circle key={i} cx={-i * 34 - k * 40} cy={(i % 2 ? -8 : 6) - k * 6} r={r} fill={COLORS.white} stroke={ink} strokeWidth={5} opacity={1 - t * 0.6} />;
          })}
        </g>
      );
      break;
    }
    case 'anger': {
      const c = color ?? COLORS.red;
      const pulse = 1 + 0.08 * Math.max(0, Math.sin(frame * 0.9));
      extra = `scale(${pulse.toFixed(3)})`;
      body = (
        <g fill="none" stroke={c} strokeWidth={10} strokeLinecap="round">
          {[0, 90, 180, 270].map((a) => (
            <path key={a} transform={`rotate(${a + 45})`} d="M10,-34 C10,-14 14,-10 34,-10" />
          ))}
        </g>
      );
      break;
    }
  }
  const box = 140 * s;
  return (
    <svg
      width={box * 2}
      height={box * 2}
      viewBox={`${-box} ${-box} ${box * 2} ${box * 2}`}
      style={{position: 'absolute', left: x - box, top: y - box, overflow: 'visible', pointerEvents: 'none'}}
    >
      <g transform={`rotate(${rotate}) scale(${(s * p * outK).toFixed(4)}) ${extra}`}>{body}</g>
    </svg>
  );
};

/** Convenience: several accents at once. */
export const ComicAccents: React.FC<{frame: number; items: (React.ComponentProps<typeof ComicAccent> & {at?: number})[]}> = ({frame, items}) => (
  <>
    {items.map(({at = 0, ...it}, i) => (
      <ComicAccent key={i} {...it} frame={frame - at} />
    ))}
  </>
);
