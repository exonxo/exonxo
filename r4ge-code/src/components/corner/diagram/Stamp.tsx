import React from 'react';
import {FONTS} from '../../../brand/tokens';
import {rnd} from '../../hud/ep03/common';
import {C4, faceWidth} from '../../edu4/kit';

/**
 * Ep06 shots 1.2 / 9.2: rubber passport-style stamp. Double border, tilted, patchy ink (a deterministic mask, so the
 * holes are real transparency and it works over a camera shot as well as over paper). `k` 0..1 slams it in.
 */
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export type StampProps = {
  /** capitals. "\n" forces the line break; otherwise a long text is split at the space nearest its middle */
  text: string;
  color?: 'red' | 'green' | string;
  /** 0..1 slam-in progress: big and faint -> lands at about 0.55 -> small settle */
  k: number;
  x?: number;
  y?: number;
  /** degrees, anticlockwise positive */
  tilt?: number;
  /** widest the frame may be */
  maxW?: number;
  size?: number;
  seed?: number;
  /** 0..1 pale backing under the ink so it reads on a dark or busy picture; 0 = ink only */
  wash?: number;
  id?: string;
};

const split = (text: string, size: number, maxW: number): string[] => {
  if (text.includes('\n')) return text.split('\n').map((s) => s.trim());
  if (faceWidth(text, 'head', size) <= maxW) return [text];
  const mid = text.length / 2;
  let best = -1;
  for (let i = 0; i < text.length; i++) if (text[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  return best < 0 ? [text] : [text.slice(0, best), text.slice(best + 1)];
};

export const Stamp: React.FC<StampProps> = ({text, color = 'red', k, x = 540, y = 860, tilt = 7, maxW = 860, size = 96, seed = 7, wash = 0.85, id = 'stamp'}) => {
  if (k <= 0.005) return null;
  const ink = color === 'red' ? C4.red : color === 'green' ? '#1E9E5A' : color;
  const kk = clamp(k, 0, 1);
  const land = 0.55;
  // slam: 2.3x -> 1 (accelerating), then a quick damped settle
  const u = clamp(kk / land, 0, 1);
  const s = kk < land ? 2.3 + (1 - 2.3) * u * u : 1 - 0.07 * Math.exp(-(kk - land) * 9) * Math.cos((kk - land) * 22);
  const op = clamp(kk / (land * 0.6), 0, 1);
  const rot = -tilt + (1 - u) * -9;

  const pad = 44;
  let fs = size;
  let lines = split(text, fs, maxW - pad * 2 - 40);
  const widest = () => Math.max(...lines.map((l) => faceWidth(l, 'head', fs)));
  if (widest() > maxW - pad * 2 - 40) fs = Math.floor((fs * (maxW - pad * 2 - 40)) / widest());
  lines = split(text, fs, maxW - pad * 2 - 40);
  const lh = fs * 1.06;
  const W = widest() + pad * 2 + 40;
  const H = lines.length * lh + pad * 2 + 4;
  const maskId = `${id}-ink`;

  // patchy ink: worn dots, a few dry streaks, nicked edges
  const holes = Array.from({length: 150}, (_, i) => ({cx: (rnd(seed * 13 + i) - 0.5) * (W + 30), cy: (rnd(seed * 29 + i + 400) - 0.5) * (H + 30), r: 1.5 + rnd(seed * 7 + i + 800) ** 3 * 9}));
  const streaks = Array.from({length: 7}, (_, i) => ({x: (rnd(seed * 3 + i + 50) - 0.5) * W * 0.9, y: (rnd(seed * 5 + i + 70) - 0.5) * H * 0.9, l: 40 + rnd(seed + i + 90) * 130, a: -12 + rnd(seed + i + 110) * 10, w: 2 + rnd(seed + i + 130) * 3}));

  return (
    <g transform={`translate(${x} ${y}) rotate(${rot.toFixed(2)}) scale(${s.toFixed(3)})`} opacity={op}>
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x={-W / 2 - 30} y={-H / 2 - 30} width={W + 60} height={H + 60}>
          <rect x={-W / 2 - 30} y={-H / 2 - 30} width={W + 60} height={H + 60} fill="#FFFFFF" />
          {holes.map((h, i) => (
            <circle key={i} cx={h.cx} cy={h.cy} r={h.r} fill="#000000" opacity={0.75} />
          ))}
          {streaks.map((t, i) => (
            <rect key={i} x={t.x} y={t.y} width={t.l} height={t.w} rx={t.w / 2} transform={`rotate(${t.a} ${t.x} ${t.y})`} fill="#000000" opacity={0.7} />
          ))}
        </mask>
      </defs>
      {/* a faint wash so the stamp holds on a busy picture */}
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={26} fill={C4.paper} opacity={wash} />
      <g mask={`url(#${maskId})`}>
        <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={26} fill={ink} opacity={0.08} />
        <rect x={-W / 2 + 7} y={-H / 2 + 7} width={W - 14} height={H - 14} rx={20} fill="none" stroke={ink} strokeWidth={14} />
        <rect x={-W / 2 + 27} y={-H / 2 + 27} width={W - 54} height={H - 54} rx={9} fill="none" stroke={ink} strokeWidth={5} />
        {lines.map((l, i) => (
          <text key={i} data-rc={`${id}-t${i}`} x={0} y={-((lines.length - 1) * lh) / 2 + i * lh + fs * 0.36} textAnchor="middle" fontSize={fs} fill={ink} style={{fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, letterSpacing: '-0.01em'}}>
            {l}
          </text>
        ))}
      </g>
    </g>
  );
};
