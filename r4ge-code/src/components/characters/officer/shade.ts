import {V, add, mul, norm, perpCW, sub} from '../parts/geom';
import {INK} from '../parts/ink';

/** The officer's own colours (fictional uniform: white shirt, khaki trousers, blank fluorescent vest). */
export const O = {
  skin: '#B97C4D', skinShade: '#8C5434', skinLit: '#DCA271', skinLine: '#56291A', lip: '#8A4537', lipLit: '#B4685A',
  hair: '#17130F', hairLit: '#4C4238', mouth: '#3A0D10', tongue: '#B9484A', teeth: '#F6F1E6',
  shirt: '#F7F5EF', shirtShade: '#C5CBD8', shirtLine: '#8F96A6', shirtLit: '#FFFFFF',
  helmet: '#FAFAF7', helmetShade: '#BCC4D3', band: '#1B2A4A', strap: '#1D1E22',
  frame: '#202227', frameLit: '#6B717C', lens: '#0B0D12', lensLow: '#27344C', glint: '#EAF3FF',
  vest: '#D2F019', vestShade: '#93B10A', vestLit: '#F0FF8C', vestTrim: '#5F7A05', tape: '#E4E8EC', tapeShade: '#A9B0BA',
  belt: '#1A1A1D', beltLit: '#565860', steel: '#C9CED6',
  khaki: '#B79A66', khakiShade: '#8A7046', khakiLit: '#DCC491', khakiLine: '#5E4A2A',
  shoe: '#17171A', shoeLit: '#7C828D', cord: '#24408F',
} as const;

export const S = {stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const n2 = (v: number) => v.toFixed(2);
/** Send every coordinate pair of a path (absolute M L C Q only) through `f`. */
export const warp = (d: string, f: (x: number, y: number) => readonly [number, number]) =>
  d.replace(/(-?\d*\.?\d+)[ ,]+(-?\d*\.?\d+)/g, (_m, x, y) => f(Number(x), Number(y)).map(n2).join(' '));
/** the same path on the other side of the centre line */
export const mir = (d: string) => warp(d, (x, y) => [-x, y]);
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
/** A limb seen as a drawn shape: half widths at the start, the bulge (30 %) and the end. */
export const limb = (a: V, b: V, wa: number, wm: number, wb: number) => {
  const d = norm(sub(b, a)), n = perpCW(d), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const q = (k: number, w: number, s: number): V => add(add(a, mul(d, L * k)), mul(n, s * w));
  const p = (v: V) => `${n2(v[0])} ${n2(v[1])}`;
  return `M ${p(q(0, wa, 1))} C ${p(q(0.2, wm, 1))} ${p(q(0.45, wm, 1))} ${p(q(1, wb, 1))} L ${p(q(1, wb, -1))} C ${p(q(0.45, wm, -1))} ${p(q(0.2, wm, -1))} ${p(q(0, wa, -1))} C ${p(q(-wa / Math.max(L, 1), wa * 0.7, -1))} ${p(q(-wa / Math.max(L, 1), wa * 0.7, 1))} ${p(q(0, wa, 1))} Z`;
};
