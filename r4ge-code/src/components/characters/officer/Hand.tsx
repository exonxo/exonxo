import React from 'react';
import {rad} from '../parts/geom';
import {CONTOUR, DETAIL} from '../parts/ink';
import {O, S} from './shade';
import type {HandShape} from './poses';

const LEN = [7.6, 8.5, 7.8, 6.2];
const WID = [2.45, 2.5, 2.4, 2.1];

/** Bare hand. Local frame: wrist at the origin, fingers to +y. `side` 1 = the hand on the viewer's right. */
export const Hand: React.FC<{h: HandShape; side: number}> = ({h, side}) => {
  const palm = h.roll > 0.5;
  const k = Math.cos(Math.PI * h.roll); // 1 back of the hand, -1 palm; passes through 0 as the hand rolls over
  const ws = 0.66 + 0.34 * Math.abs(k);
  const tx = -side * k; // which side the thumb is on
  const dir = tx >= 0 ? 1 : -1;
  const base = O.skin;
  const fingers = [3, 2, 1, 0].map((i) => {
    const c = h.c[i];
    const x0 = dir * (3.25 - i * 2.16) * ws;
    const y0 = 8.4 - [0.35, 0, 0.25, 0.95][i];
    const a = dir * (1.5 - i) * h.spread * 1.25;
    const l1 = LEN[i] * 0.52 * Math.cos(rad(c * 84));
    const l2 = LEN[i] * 0.48 * Math.cos(rad(c * 172));
    const at = (l: number) => [x0 + Math.sin(a) * l, y0 + Math.cos(a) * l];
    const [mx, my] = at(l1), [ex, ey] = at(l1 + l2);
    const d = `M ${x0.toFixed(2)} ${(y0 - 1.4).toFixed(2)} L ${mx.toFixed(2)} ${my.toFixed(2)} L ${ex.toFixed(2)} ${ey.toFixed(2)}`;
    const w = WID[i];
    return {i, c, el: (
      <g key={i} fill="none">
        <path d={d} strokeWidth={w + CONTOUR * 1.7} />
        <path d={d} stroke={base} strokeWidth={w} />
        <path d={d} stroke={O.skinShade} strokeWidth={w * 0.34} transform={`translate(${-w * 0.3} 0)`} opacity={0.75} />
        {c < 0.45 && <path d={`M ${(mx - 0.8).toFixed(2)} ${my.toFixed(2)} L ${(mx + 0.8).toFixed(2)} ${my.toFixed(2)}`} stroke={O.skinLine} strokeWidth={0.32} opacity={0.75} />}
        {!palm && c < 0.55 && <ellipse cx={ex} cy={ey + 0.1} rx={w * 0.29} ry={0.72} fill="#E3B48D" stroke={O.skinLine} strokeWidth={0.22} />}
        {palm && c > 0.55 && <path d={`M ${(ex - 0.5).toFixed(2)} ${(ey - 0.4).toFixed(2)} l 1 0`} stroke={O.skinLit} strokeWidth={0.5} />}
      </g>
    )};
  });
  const over = palm ? fingers.filter((q) => q.c > 0.55) : [];
  const under = palm ? fingers.filter((q) => q.c <= 0.55) : fingers;
  // thumb: tucked over the fingers, or out to the side
  const t = h.thumb;
  const lx = (o: number, c0: number) => tx * (c0 + (o - c0) * t);
  const thumbD = `M ${lx(2.7, 2.7).toFixed(2)} 2.9 L ${lx(5.7, 4.1).toFixed(2)} ${(6.1 - 0.1 * t).toFixed(2)} L ${lx(7.4, 2.1).toFixed(2)} ${(8.7 + 0.9 * t).toFixed(2)}`;
  const thumb = (
    <g fill="none" key="t">
      <path d={thumbD} strokeWidth={2.9 + CONTOUR * 1.7} />
      <path d={thumbD} stroke={base} strokeWidth={2.9} />
      <path d={thumbD} stroke={O.skinShade} strokeWidth={0.9} transform="translate(-0.9 0.2)" opacity={0.7} />
    </g>
  );
  const pw = 4.35 * ws;
  const palmD = `M -3.1 -0.6 C -4 2 ${-pw - 0.2} 5 ${-pw} 8.6 C ${-pw * 0.5} 9.8 ${pw * 0.5} 9.8 ${pw} 8.6 C ${pw + 0.2} 5 4 2 3.1 -0.6 Z`;
  return (
    <g {...S}>
      {t > 0.3 && thumb}
      {under.map((q) => q.el)}
      <path d={palmD} fill={base} strokeWidth={CONTOUR * 0.9} />
      {/* the thumb's root runs into the palm: no line between them */}
      {t > 0.3 && <path d={`M ${tx * 1.6} 1.6 L ${tx * 3.4} 3.6`} stroke={base} strokeWidth={2.9} />}
      <path d={`M -3.1 -0.4 C -4 2 ${-pw} 5 ${-pw + 0.3} 8.5 L ${-pw * 0.42} 9 C ${-pw * 0.5} 5 -1.9 2 -1.5 -0.4 Z`} fill={O.skinShade} opacity={0.72} stroke="none" />
      {palm ? (
        <g fill="none" stroke={O.skinLine} strokeWidth={0.36} opacity={0.8}>
          <path d={`M ${tx * 1.2} 1.4 C ${tx * 0.2} 3.8 ${tx * 0.8} 5.6 ${tx * 3.6} 6.4`} />
          <path d={`M ${tx * 3.4} 7.3 C ${tx * 1} 6.2 ${-tx * 1.4} 6 ${-tx * 3.4} 7`} />
        </g>
      ) : (
        <g fill="none" stroke={O.skinLine} strokeWidth={0.34} opacity={0.7}>
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${(dir * (3.25 - i * 2.16) * ws - 0.7).toFixed(2)} 7.6 q 0.7 -0.7 1.4 0`} />)}
          {[0.9, -1.1].map((x) => <path key={x} d={`M ${dir * x * ws} 6.4 L ${dir * x * 0.7 * ws} 3.4`} opacity={0.6} />)}
        </g>
      )}
      <path d={`M ${pw - 0.75} 3.6 C ${pw - 0.5} 5.4 ${pw - 0.6} 7 ${pw - 0.75} 8`} fill="none" stroke={O.skinLit} strokeWidth={0.7} />
      {over.map((q) => q.el)}
      {t <= 0.3 && thumb}
      {/* wrist: no line between hand and arm */}
      <path d="M -2.6 -1.3 L 2.6 -1.3 L 2.8 0.2 L -2.8 0.2 Z" fill={base} stroke="none" />
      <path d="M -2.2 0.7 C -0.8 1.2 0.8 1.2 2.2 0.7" fill="none" stroke={O.skinLine} strokeWidth={DETAIL * 0.7} opacity={palm ? 0.7 : 0} />
    </g>
  );
};
