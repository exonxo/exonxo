import React from 'react';
import {INK, LD, LW, RIM, f, P} from './ink';

export type WheelStyle = 'alloyY' | 'three' | 'wire' | 'alloy10' | 'split5';
export type TreadStyle = 'dual' | 'road' | 'knobby';

const rad = (d: number) => (d * Math.PI) / 180;
const pol = (cx: number, cy: number, r: number, aDeg: number): P => [cx + r * Math.cos(rad(aDeg)), cy + r * Math.sin(rad(aDeg))];

/** Spin angle (deg) of a wheel of radius r after `frame` frames at `speed` km/h (deterministic). */
export const spinDeg = (frame: number, speed: number, r: number) => {
  const cmPerFrame = (speed * 100000) / 3600 / 30;
  return ((cmPerFrame * frame) / r) * (180 / Math.PI);
};

/**
 * Side-view wheel: tyre (+tread), rim, spokes, brake disc, caliper.
 * cx/cy = axle, r = tyre outer radius, rimR = rim radius (17" -> 21.6).
 */
export const Wheel: React.FC<{
  cx: number;
  cy: number;
  r: number;
  rimR: number;
  style: WheelStyle;
  spin: number; // deg
  blur?: number; // 0..1 motion blur amount
  tread?: TreadStyle;
  rimColor?: string;
  spokeColor?: string;
  rimStripe?: string; // thin coloured pinstripe on the rim
  discR?: number;
  discColor?: string;
  caliperAngle?: number; // deg (SVG angle, 0 = forward, -90 = up)
  caliperColor?: string;
  hubR?: number;
  /** see-through wheel (background shows between spokes). Default true. */
  hollow?: boolean;
}> = ({
  cx,
  cy,
  r,
  rimR,
  style,
  spin,
  blur = 0,
  tread = 'road',
  rimColor = '#2A2B2E',
  spokeColor = '#2A2B2E',
  rimStripe,
  discR = 0,
  discColor = '#A9ADB2',
  caliperAngle = -140,
  caliperColor = '#1E1F22',
  hubR = 4.2,
  hollow = true,
}) => {
  const sOp = 1 - blur * 0.8;
  const innerRim = rimR - 2.4;
  const tyreMid = (r + rimR) / 2;
  const tyreW = r - rimR;

  // --- tread marks around the tyre (rotate with spin)
  const treadMarks: React.ReactNode[] = [];
  const n = tread === 'knobby' ? 30 : tread === 'dual' ? 36 : 24;
  for (let i = 0; i < n; i++) {
    const a = (360 / n) * i;
    if (tread === 'road') {
      const p1 = pol(0, 0, r - 0.6, a);
      const p2 = pol(0, 0, r - tyreW * 0.45, a + 6);
      treadMarks.push(<path key={i} d={`M${f(p1)} L${f(p2)}`} stroke="#3A3B3F" strokeWidth={0.7} strokeLinecap="round" />);
    } else {
      const big = i % 2 === 0;
      const h = tread === 'knobby' ? 2.0 : big ? 1.4 : 0.9;
      const w = tread === 'knobby' ? 5.5 : big ? 4.5 : 3;
      // block sticking out of the tyre contour
      const a0 = a - (w / (2 * Math.PI * r)) * 180;
      const a1 = a + (w / (2 * Math.PI * r)) * 180;
      const q1 = pol(0, 0, r - 0.4, a0);
      const q2 = pol(0, 0, r + h * 0.5, a0 + 1);
      const q3 = pol(0, 0, r + h * 0.5, a1 - 1);
      const q4 = pol(0, 0, r - 0.4, a1);
      treadMarks.push(<path key={i} d={`M${f(q1)} L${f(q2)} L${f(q3)} L${f(q4)} Z`} fill="#18181A" stroke={INK} strokeWidth={0.7} strokeLinejoin="round" />);
      // sipe on sidewall
      const s1 = pol(0, 0, r - 0.8, a);
      const s2 = pol(0, 0, r - tyreW * (big ? 0.55 : 0.35), a);
      treadMarks.push(<path key={'s' + i} d={`M${f(s1)} L${f(s2)}`} stroke="#37383C" strokeWidth={0.9} strokeLinecap="round" />);
    }
  }

  // --- spokes
  const spokes: React.ReactNode[] = [];
  const hub = hubR;
  if (style === 'alloyY') {
    for (let i = 0; i < 5; i++) {
      const a = i * 72;
      const base1 = pol(0, 0, hub + 1, a - 16);
      const base2 = pol(0, 0, hub + 1, a + 16);
      const split = pol(0, 0, innerRim * 0.5, a);
      const t1a = pol(0, 0, innerRim + 0.5, a - 21);
      const t1b = pol(0, 0, innerRim + 0.5, a - 10);
      const t2a = pol(0, 0, innerRim + 0.5, a + 10);
      const t2b = pol(0, 0, innerRim + 0.5, a + 21);
      const s1 = pol(0, 0, innerRim * 0.66, a - 3);
      const s2 = pol(0, 0, innerRim * 0.66, a + 3);
      const d = `M${f(base1)} L${f(t1a)} L${f(t1b)} L${f(s1)} Q${f(split)} ${f(s2)} L${f(t2a)} L${f(t2b)} L${f(base2)} Z`;
      spokes.push(<path key={i} d={d} fill={spokeColor} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />);
      // machined highlight edge
      spokes.push(<path key={'h' + i} d={`M${f(pol(0, 0, hub + 2, a - 4))} L${f(pol(0, 0, innerRim - 0.8, a - 15))}`} stroke="#7C8088" strokeWidth={0.6} strokeLinecap="round" />);
    }
  } else if (style === 'three') {
    for (let i = 0; i < 3; i++) {
      const a = i * 120;
      for (const s of [-1, 1]) {
        const b1 = pol(0, 0, hub + 1, a + s * 4 - 5);
        const b2 = pol(0, 0, hub + 1, a + s * 4 + 5);
        const m1 = pol(0, 0, innerRim * 0.55, a + s * 9 - 3);
        const m2 = pol(0, 0, innerRim * 0.55, a + s * 9 + 3);
        const t1 = pol(0, 0, innerRim + 0.5, a + s * 15 - 3.5);
        const t2 = pol(0, 0, innerRim + 0.5, a + s * 15 + 3.5);
        spokes.push(
          <path key={`${i}${s}`} d={`M${f(b1)} Q${f(m1)} ${f(t1)} L${f(t2)} Q${f(m2)} ${f(b2)} Z`} fill={spokeColor} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />,
        );
      }
    }
  } else if (style === 'alloy10') {
    for (let i = 0; i < 10; i++) {
      const a = i * 36;
      const b1 = pol(0, 0, hub + 1, a - 6);
      const b2 = pol(0, 0, hub + 1, a + 6);
      const t1 = pol(0, 0, innerRim + 0.5, a - 3.2);
      const t2 = pol(0, 0, innerRim + 0.5, a + 3.2);
      spokes.push(<path key={i} d={`M${f(b1)} L${f(t1)} L${f(t2)} L${f(b2)} Z`} fill={spokeColor} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />);
    }
  } else if (style === 'split5') {
    // five pairs of slim spokes (commuter / modern-classic cast wheels)
    for (let i = 0; i < 5; i++) {
      const a = i * 72;
      for (const s of [-1, 1]) {
        const b1 = pol(0, 0, hub + 1, a + s * 6 - 4.5);
        const b2 = pol(0, 0, hub + 1, a + s * 6 + 4.5);
        const t1 = pol(0, 0, innerRim + 0.5, a + s * 11 - 2.4);
        const t2 = pol(0, 0, innerRim + 0.5, a + s * 11 + 2.4);
        spokes.push(<path key={`${i}${s}`} d={`M${f(b1)} L${f(t1)} L${f(t2)} L${f(b2)} Z`} fill={spokeColor} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />);
      }
      spokes.push(<path key={'h' + i} d={`M${f(pol(0, 0, hub + 2, a - 8))} L${f(pol(0, 0, innerRim - 0.8, a - 7.5))}`} stroke="#7C8088" strokeWidth={0.5} strokeLinecap="round" />);
    }
  } else {
    // wire: 36 tangential spokes, crossed
    for (let i = 0; i < 36; i++) {
      const a = i * 10;
      const s = i % 2 === 0 ? 1 : -1;
      const h = pol(0, 0, hub + 1.2, a + s * 28);
      const t = pol(0, 0, innerRim + 0.4, a);
      spokes.push(<path key={i} d={`M${f(h)} L${f(t)}`} stroke={spokeColor} strokeWidth={0.55} strokeLinecap="round" />);
    }
  }

  // --- brake disc
  const disc: React.ReactNode[] = [];
  if (discR > 0) {
    disc.push(<circle key="d" r={discR} fill={discColor} stroke={INK} strokeWidth={LD} />);
    disc.push(<circle key="d2" r={discR - 2.6} fill="none" stroke="#6E7378" strokeWidth={0.6} />);
    const holes = 16;
    for (let i = 0; i < holes; i++) {
      const p = pol(0, 0, discR - 1.4, (360 / holes) * i);
      disc.push(<circle key={'h' + i} cx={p[0]} cy={p[1]} r={0.42} fill="#3A3D41" opacity={sOp} />);
    }
    // carrier
    const carrier = discR * 0.62;
    disc.push(<circle key="c" r={carrier} fill="#1D1E21" stroke={INK} strokeWidth={LD} />);
    for (let i = 0; i < 5; i++) {
      const p = pol(0, 0, carrier - 1.6, i * 72 + 36);
      disc.push(<circle key={'b' + i} cx={p[0]} cy={p[1]} r={0.7} fill="#8C9095" />);
    }
  }

  // --- blur arcs
  const blurArcs: React.ReactNode[] = [];
  if (blur > 0.01) {
    const radii = [innerRim * 0.45, innerRim * 0.7, innerRim * 0.9, (r + rimR) / 2];
    radii.forEach((rr, i) => {
      const circ = 2 * Math.PI * rr;
      const dash = circ * (i === 3 ? 0.22 : 0.3);
      blurArcs.push(
        <circle
          key={i}
          r={rr}
          fill="none"
          stroke={i === 3 ? '#55575C' : spokeColor}
          strokeWidth={i === 3 ? 0.9 : 1.1}
          strokeDasharray={`${dash} ${circ * 0.5 - dash}`}
          strokeLinecap="round"
          opacity={blur * (i === 3 ? 0.7 : 0.45)}
          transform={`rotate(${i * 47})`}
        />,
      );
    });
  }

  const cal = pol(0, 0, discR > 0 ? discR - 2.4 : innerRim * 0.7, caliperAngle);

  return (
    <g transform={`translate(${cx} ${cy})`}>
      {/* tyre */}
      <path
        d={`M${r} 0 A${r} ${r} 0 1 0 ${-r} 0 A${r} ${r} 0 1 0 ${r} 0 Z M${rimR} 0 A${rimR} ${rimR} 0 1 1 ${-rimR} 0 A${rimR} ${rimR} 0 1 1 ${rimR} 0 Z`}
        fill="#1A1A1C"
        fillRule="evenodd"
      />
      <g transform={`rotate(${spin})`} opacity={1 - blur * 0.75}>
        {treadMarks}
      </g>
      {/* sidewall sheen (upper-front) */}
      <path
        d={`M${f(pol(0, 0, tyreMid, -150))} A${tyreMid} ${tyreMid} 0 0 1 ${f(pol(0, 0, tyreMid, -10))}`}
        fill="none"
        stroke="#3F4045"
        strokeWidth={tyreW * 0.35}
        strokeLinecap="round"
      />
      <path d={`M${f(pol(0, 0, r - 0.9, -120))} A${r - 0.9} ${r - 0.9} 0 0 1 ${f(pol(0, 0, r - 0.9, -40))}`} fill="none" stroke={RIM} strokeWidth={0.6} strokeLinecap="round" opacity={0.55} />
      <circle r={r} fill="none" stroke={INK} strokeWidth={LW} />
      {/* rim */}
      <path
        d={`M${rimR} 0 A${rimR} ${rimR} 0 1 0 ${-rimR} 0 A${rimR} ${rimR} 0 1 0 ${rimR} 0 Z M${innerRim} 0 A${innerRim} ${innerRim} 0 1 1 ${-innerRim} 0 A${innerRim} ${innerRim} 0 1 1 ${innerRim} 0 Z`}
        fill={rimColor}
        fillRule="evenodd"
        stroke={INK}
        strokeWidth={LD}
      />
      <circle r={innerRim} fill={hollow ? 'none' : '#0F0F11'} stroke={INK} strokeWidth={LD} />
      {rimStripe ? <circle r={rimR - 1.2} fill="none" stroke={rimStripe} strokeWidth={0.8} /> : null}
      <path d={`M${f(pol(0, 0, rimR - 0.6, -115))} A${rimR - 0.6} ${rimR - 0.6} 0 0 1 ${f(pol(0, 0, rimR - 0.6, -30))}`} fill="none" stroke={RIM} strokeWidth={0.6} strokeLinecap="round" opacity={0.8} />
      {/* rotating parts */}
      <g transform={`rotate(${spin})`}>
        <g opacity={sOp}>{spokes}</g>
        {disc}
      </g>
      {blurArcs}
      {/* hub */}
      <circle r={hub} fill="#2C2D31" stroke={INK} strokeWidth={LD} />
      <circle r={1.3} fill="#9DA1A6" stroke={INK} strokeWidth={0.6} />
      {/* caliper (fixed) */}
      {discR > 0 ? (
        <g transform={`translate(${cal[0]} ${cal[1]}) rotate(${caliperAngle + 90})`}>
          <rect x={-4.2} y={-2.4} width={8.4} height={4.8} rx={1.8} fill={caliperColor} stroke={INK} strokeWidth={LD} />
          <path d="M-3 -1.4 L3 -1.4" stroke={RIM} strokeWidth={0.5} opacity={0.6} strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};
