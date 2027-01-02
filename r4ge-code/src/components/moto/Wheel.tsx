import React from 'react';
import {INK, LD, LW, RIM, f, P} from './ink';

export type WheelStyle = 'alloyY' | 'three' | 'wire' | 'alloy10' | 'split5' | 'thin9';
export type TreadStyle = 'dual' | 'road' | 'knobby' | 'block';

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
  /** rim tape colour: three lettering-like groups of blocks + thin ticks on the rim lip, turning with the
   *  wheel (deliberately NOT readable letters). Default: none. */
  rimTape?: string;
  /** wavy "petal" outer edge on the brake disc. Default false (plain round disc). */
  discPetal?: boolean;
  /** extra close-up detail: moulded sidewall rings, drilled disc, valve, hub bolts, two-piston caliper with hose. Default false. */
  detail?: boolean;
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
  rimTape,
  discPetal = false,
  detail = false,
}) => {
  const sOp = 1 - blur * 0.8;
  const innerRim = rimR - 2.4;
  const tyreMid = (r + rimR) / 2;
  const tyreW = r - rimR;

  // --- tread marks around the tyre (rotate with spin)
  const treadMarks: React.ReactNode[] = [];
  const n = tread === 'knobby' ? 30 : tread === 'dual' ? 36 : tread === 'block' ? 30 : 24;
  for (let i = 0; i < n; i++) {
    const a = (360 / n) * i;
    if (tread === 'block') {
      // road-biased block pattern: the contour stays almost round (low flat blocks), the shoulder
      // carries chevron grooves; no tall knobs.
      const half = (360 / n) * 0.36;
      const q1 = pol(0, 0, r - 0.5, a - half);
      const q2 = pol(0, 0, r + 0.38, a - half + 0.8);
      const q3 = pol(0, 0, r + 0.38, a + half - 0.8);
      const q4 = pol(0, 0, r - 0.5, a + half);
      treadMarks.push(<path key={i} d={`M${f(q1)} L${f(q2)} L${f(q3)} L${f(q4)} Z`} fill="#1B1B1D" stroke={INK} strokeWidth={0.55} strokeLinejoin="round" />);
      const g0 = pol(0, 0, r - 0.7, a + 6);
      const g1 = pol(0, 0, r - tyreW * 0.3, a + 3.2);
      const g2 = pol(0, 0, r - tyreW * 0.56, a + 6.4);
      treadMarks.push(<path key={'s' + i} d={`M${f(g0)} L${f(g1)} L${f(g2)}`} fill="none" stroke="#3A3B40" strokeWidth={0.8} strokeLinecap="round" strokeLinejoin="round" />);
    } else if (tread === 'road') {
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
  } else if (style === 'thin9') {
    // nine slim, slightly swept single spokes (light cast alloy)
    for (let i = 0; i < 9; i++) {
      const a = i * 40;
      const b1 = pol(0, 0, hub + 1, a - 7);
      const b2 = pol(0, 0, hub + 1, a + 7);
      const m1 = pol(0, 0, innerRim * 0.55, a + 3.2);
      const m2 = pol(0, 0, innerRim * 0.55, a + 8.4);
      const t1 = pol(0, 0, innerRim + 0.5, a + 7.4);
      const t2 = pol(0, 0, innerRim + 0.5, a + 11.8);
      spokes.push(<path key={i} d={`M${f(b1)} Q${f(m1)} ${f(t1)} L${f(t2)} Q${f(m2)} ${f(b2)} Z`} fill={spokeColor} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />);
      spokes.push(<path key={'h' + i} d={`M${f(pol(0, 0, hub + 3, a + 0.5))} Q${f(pol(0, 0, innerRim * 0.55, a + 4.4))} ${f(pol(0, 0, innerRim - 1, a + 8.4))}`} fill="none" stroke="#6E737B" strokeWidth={0.45} strokeLinecap="round" />);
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
    if (discPetal) {
      const lobes = 10;
      const pts: string[] = [];
      for (let i = 0; i < lobes * 8; i++) {
        const a = (360 / (lobes * 8)) * i;
        pts.push(f(pol(0, 0, discR - 0.3 + 0.38 * Math.cos(rad(a * lobes)), a)));
      }
      disc.push(<path key="d" d={`M${pts.join(' L')} Z`} fill={discColor} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />);
    } else {
      disc.push(<circle key="d" r={discR} fill={discColor} stroke={INK} strokeWidth={LD} />);
    }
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

  // --- rim tape (optional): 3 groups of 5 blocks + thin ticks between them, on the rim lip
  const tape: React.ReactNode[] = [];
  if (rimTape) {
    const tr = rimR - 1.3;
    const arc = (a0: number, a1: number) => `M${f(pol(0, 0, tr, a0))} A${tr} ${tr} 0 0 1 ${f(pol(0, 0, tr, a1))}`;
    for (let g = 0; g < 3; g++) {
      const a = g * 120 + 18;
      for (let k = 0; k < 5; k++) {
        const s = a - 15 + k * 6.2;
        tape.push(<path key={`b${g}${k}`} d={arc(s, s + (k === 2 ? 3.4 : 4.6))} fill="none" stroke={rimTape} strokeWidth={1.5} />);
      }
      tape.push(<path key={`t${g}`} d={arc(a + 52, a + 68)} fill="none" stroke={rimTape} strokeWidth={0.4} strokeLinecap="round" />);
      tape.push(<path key={`d${g}`} d={arc(a + 24, a + 25.6)} fill="none" stroke={rimTape} strokeWidth={0.9} />);
    }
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
      {detail ? (
        <g fill="none">
          <circle r={rimR + 1.1} stroke="#0B0B0C" strokeWidth={0.6} />
          <circle r={rimR + 1.7} stroke="#3A3B40" strokeWidth={0.35} />
          <circle r={r - tyreW * 0.36} stroke="#0B0B0C" strokeWidth={0.5} />
          {/* moulded size block on the sidewall: plain bars, never letters; turns with the wheel */}
          <g transform={`rotate(${spin})`} opacity={1 - blur * 0.85} stroke="#4B4D53" strokeWidth={1}>
            {[0, 180].map((a) => (
              <path key={a} transform={`rotate(${a})`} d={`M${f(pol(0, 0, tyreMid - 0.4, 40))} A${tyreMid - 0.4} ${tyreMid - 0.4} 0 0 1 ${f(pol(0, 0, tyreMid - 0.4, 64))}`} strokeDasharray="1.5 0.7 0.8 0.7" />
            ))}
          </g>
        </g>
      ) : null}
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
      {rimTape ? (
        <g>
          {blur > 0.01 ? <circle r={rimR - 1.3} fill="none" stroke={rimTape} strokeWidth={1.1} opacity={blur * 0.3} /> : null}
          <g transform={`rotate(${spin})`} opacity={1 - blur * 0.7}>
            {tape}
          </g>
        </g>
      ) : null}
      {/* rotating parts */}
      <g transform={`rotate(${spin})`}>
        <g opacity={sOp}>{spokes}</g>
        {disc}
        {detail ? (
          <g fill="none" strokeLinecap="round" opacity={sOp}>
            {/* valve stem + balance weight on the rim */}
            <path d={`M${f(pol(0, 0, innerRim + 0.2, 71))} L${f(pol(0, 0, innerRim - 2.6, 71))}`} stroke={INK} strokeWidth={1.3} />
            <path d={`M${f(pol(0, 0, innerRim, 71))} L${f(pol(0, 0, innerRim - 2.4, 71))}`} stroke="#9DA1A6" strokeWidth={0.6} />
            {discR > 0 ? (
              <g>
                {/* second row of drilling, swept edge light, carrier windows */}
                <circle r={discR - 3.3} stroke="#33363A" strokeWidth={0.75} strokeDasharray={`0.01 ${((2 * Math.PI * (discR - 3.3)) / 24 - 0.01).toFixed(3)}`} />
                <circle r={discR * 0.62 - 3.2} stroke="#44474D" strokeWidth={0.9} strokeDasharray={`${(discR * 0.17).toFixed(2)} ${((2 * Math.PI * (discR * 0.62 - 3.2)) / 5 - discR * 0.17).toFixed(3)}`} />
              </g>
            ) : null}
          </g>
        ) : null}
      </g>
      {detail && discR > 0 ? (
        <path d={`M${f(pol(0, 0, discR - 0.9, -95))} A${discR - 0.9} ${discR - 0.9} 0 0 1 ${f(pol(0, 0, discR - 0.9, -40))}`} fill="none" stroke="#E4E7EB" strokeWidth={0.7} strokeLinecap="round" opacity={0.75} />
      ) : null}
      {blurArcs}
      {/* hub */}
      <circle r={hub} fill="#2C2D31" stroke={INK} strokeWidth={LD} />
      {detail ? <circle r={hub - 1.3} fill="none" stroke="#6A6F77" strokeWidth={0.4} /> : null}
      <circle r={1.3} fill="#9DA1A6" stroke={INK} strokeWidth={0.6} />
      {/* caliper (fixed) */}
      {discR > 0 && detail ? (
        <g transform={`translate(${cal[0]} ${cal[1]}) rotate(${caliperAngle + 90})`} strokeLinejoin="round">
          <path d="M-5 -1.6 Q-5 -3.2 -3.4 -3.3 L3.4 -3.3 Q5 -3.2 5 -1.6 L4.4 1.9 Q4 2.9 2.8 2.9 L-2.8 2.9 Q-4 2.9 -4.4 1.9 Z" fill={caliperColor} stroke={INK} strokeWidth={LD + 0.2} />
          <path d="M-4.6 0.9 L4.6 0.9 L4 2.3 L-4 2.3 Z" fill="#000" opacity={0.28} />
          <path d="M-3.6 -2.4 L3.4 -2.4" stroke="#FFF" strokeWidth={0.55} opacity={0.6} strokeLinecap="round" />
          <circle cx={-2.2} cy={-0.5} r={1.15} fill="#000" fillOpacity={0.35} stroke={INK} strokeWidth={0.35} />
          <circle cx={1.4} cy={-0.5} r={1.15} fill="#000" fillOpacity={0.35} stroke={INK} strokeWidth={0.35} />
          <circle cx={-4} cy={-1.4} r={0.5} fill="#E4E7EB" /><circle cx={4} cy={-1.4} r={0.5} fill="#E4E7EB" />
        </g>
      ) : discR > 0 ? (
        <g transform={`translate(${cal[0]} ${cal[1]}) rotate(${caliperAngle + 90})`}>
          <rect x={-4.2} y={-2.4} width={8.4} height={4.8} rx={1.8} fill={caliperColor} stroke={INK} strokeWidth={LD} />
          <path d="M-3 -1.4 L3 -1.4" stroke={RIM} strokeWidth={0.5} opacity={0.6} strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};
