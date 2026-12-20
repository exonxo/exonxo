import React from 'react';
import {AbsoluteFill} from 'remotion';
import {hash} from '../../lib/anim';

/**
 * Cheap deterministic film grain.
 * Four noise tiles are baked ONCE per page into PNG data URIs (canvas, hash-based value noise,
 * deterministic), then cycled every `rate` frames with a hashed background offset so the grain
 * "boils" without any per-frame filter work. (A live feTurbulence SVG was ~3× more expensive:
 * Chrome re-rasterised it whenever the tile changed.)
 */
const TILE = 256;
let TILES: string[] | null = null;

const bakeTiles = (): string[] => {
  if (TILES) return TILES;
  if (typeof document === 'undefined') return [];
  const out: string[] = [];
  for (let t = 0; t < 4; t++) {
    const c = document.createElement('canvas');
    c.width = TILE;
    c.height = TILE;
    const ctx = c.getContext('2d');
    if (!ctx) return [];
    const img = ctx.createImageData(TILE, TILE);
    let s = 0x9e3779b9 ^ ((t + 1) * 0x85ebca6b);
    for (let i = 0; i < TILE * TILE; i++) {
      // xorshift32 — deterministic per tile
      s ^= s << 13;
      s ^= s >>> 17;
      s ^= s << 5;
      const r1 = ((s >>> 0) & 0xffff) / 0xffff;
      const r2 = ((s >>> 16) & 0xffff) / 0xffff;
      // roughly gaussian around 0: light specks (white, alpha) and dark specks (ink, alpha).
      // Plain alpha compositing is far cheaper than a full-frame mix-blend-mode in software GL.
      const n = r1 + r2 - 1; // -1..1
      const v = n > 0 ? 245 : 13;
      const k = i * 4;
      img.data[k] = v;
      img.data[k + 1] = v;
      img.data[k + 2] = v;
      img.data[k + 3] = Math.min(255, Math.abs(n) * 2.2 * 255);
    }
    ctx.putImageData(img, 0, 0);
    out.push(`url(${c.toDataURL('image/png')})`);
  }
  TILES = out;
  return out;
};

export const Grain: React.FC<{
  frame: number;
  /** overall strength, 0..1 (default 0.07 — "subtle") */
  opacity?: number;
  /** frames per grain refresh (default 2 = 15 fps boil, filmic) */
  rate?: number;
  /** on-screen grain scale (screen px per noise px; default 2) */
  scale?: number;
  /** 'normal' (default, cheap). 'overlay' looks slightly richer but costs ~+60–90 ms/frame in headless software compositing. */
  blend?: React.CSSProperties['mixBlendMode'];
}> = ({frame, opacity = 0.07, rate = 2, scale = 2, blend = 'normal'}) => {
  const tiles = bakeTiles();
  if (!tiles.length) return null;
  const step = Math.floor(frame / rate);
  const tile = tiles[((step % tiles.length) + tiles.length) % tiles.length];
  const ox = Math.round((hash(step * 1.37) * 0.5 + 0.5) * TILE * scale);
  const oy = Math.round((hash(step * 2.71 + 5) * 0.5 + 0.5) * TILE * scale);
  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        backgroundImage: tile,
        backgroundSize: `${TILE * scale}px ${TILE * scale}px`,
        backgroundPosition: `${ox}px ${oy}px`,
        opacity,
        mixBlendMode: blend === 'normal' ? undefined : blend,
      }}
    />
  );
};
