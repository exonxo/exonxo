import React from 'react';
import {AbsoluteFill} from 'remotion';
import {hash} from '../../../lib/anim';
import {PlainsHorizon} from '../kit2';
import {useSvgId} from '../common';
import {Banyan, BambooClump, CoconutPalm, H, KilnChimney, Neem, P3, PlainsSky, PowerPole, Shrub, Tuft, W, f1, mix, rnd} from './kit3';

/**
 * TRAIL CHASE — third-person rear chase camera on the easy trail (Ep03 §8, "the first trail").
 * A dry, well-defined light-brown dirt path (~2.6 m wide) with two lighter compacted lines,
 * light gravel and grassy edges, winding very gently through flat paddy country (stubble +
 * green plots, bunds), with lantana bushes, palms, neem, bamboo, a banyan and a power line
 * streaming past; far tree lines and the brick-kiln chimney on the horizon. Walking-to-cycling
 * pace by default (12 km/h).
 *
 * Perspective: camera TRAIL_CHASE.camH cm above the ground, following the path centre and
 * looking along its tangent. World Z = cm ahead of the camera, X = cm right of the camera axis.
 * Place a rear-view rider with
 *   const X = TRAIL_CHASE.centerX(Z, dist) + offset;  const p = TRAIL_CHASE.project(X, Z);
 * where dist = TRAIL_CHASE.distance(frame, speed) (or the `distance` you passed).
 */
const F = 900;
const CAM_H = 150;
const VPX = 540;
const VPY = 880;
const HALF_W = 130;
const NEAR = 60;
const FAR = 40000;

const project = (X: number, Z: number) => ({x: VPX + (F * X) / Z, y: VPY + (F * CAM_H) / Z, s: F / Z});
/** path centre (cm, world lateral) at world distance d */
const pathC = (d: number, curve: number) => curve * (150 * Math.sin(d / 2600) + 60 * Math.sin(d / 950 + 1.1));
const pathSlope = (d: number, curve: number) => curve * ((150 / 2600) * Math.cos(d / 2600) + (60 / 950) * Math.cos(d / 950 + 1.1));
/** lateral position (cm, camera space) of the path centre Z cm ahead */
const centerX = (Z: number, dist: number, curve = 1) => pathC(dist + Z, curve) - pathC(dist, curve) - Z * pathSlope(dist, curve);
const distance = (frame: number, speed = 12) => frame * ((speed * 100000) / 3600 / 30);

export const TRAIL_CHASE = {
  vanishingPoint: {x: VPX, y: VPY},
  focal: F,
  camH: CAM_H,
  /** camera-space (X right, Z ahead, cm) → screen ground point {x, y} and px/cm s */
  project,
  /** depth (cm) at which a ground point lands on screen y */
  depthAtY: (y: number) => (F * CAM_H) / Math.max(1, y - VPY),
  /** path centre X (cm) at depth Z for the current distance (and the `curve` you passed) */
  centerX,
  /** cm travelled for a frame at speed km/h (what the component uses when `distance` is omitted) */
  distance,
  /** half width of the dirt path, cm */
  halfWidth: HALF_W,
  /** suggested rear-view placements: Captain leading, Plan following (offset from the centre, cm) */
  riders: {lead: {Z: 1150, off: 35}, follow: {Z: 520, off: -25}},
} as const;

export const TrailChase: React.FC<{
  frame: number;
  /** km/h when `distance` is not given (default 12: easy trail pace) */
  speed?: number;
  /** cm travelled; overrides speed */
  distance?: number;
  /** 0..1.5 amount of the gentle winding (default 1; 0 = dead straight) */
  curve?: number;
  /** 0..1 subtle handheld bob (default 0.5) */
  sway?: number;
  children?: React.ReactNode;
}> = ({frame, speed = 12, distance: distProp, curve = 1, sway = 0.5, children}) => {
  const id = useSvgId('tc');
  const dist = distProp ?? distance(frame, speed);
  const cx = (Z: number) => centerX(Z, dist, curve);
  const bob = sway * (Math.sin(frame * 0.21) * 1.6 + Math.sin(frame * 0.53 + 1) * 0.8);
  const roll = sway * Math.sin(frame * 0.07) * 0.4;

  // repeating world items at world distance k*period+phase
  const items = (period: number, phase: number, zMin = NEAR + 20, zMax = 30000) => {
    const out: {k: number; z: number}[] = [];
    const k0 = Math.ceil((dist + zMin - phase) / period);
    const k1 = Math.floor((dist + zMax - phase) / period);
    for (let k = k1; k >= k0; k--) out.push({k, z: k * period + phase - dist});
    return out;
  };
  // sampled depths (dense near, sparse far)
  const zs: number[] = [];
  for (let t = 0; t <= 1.0001; t += 1 / 90) zs.push(NEAR * Math.pow(FAR / NEAR, t));
  const edge = (side: -1 | 1, extra = 0) =>
    zs.map((Z) => {
      const w = HALF_W + extra + 10 * Math.sin((dist + Z) / 310 + side) + 6 * Math.sin((dist + Z) / 97 + side * 2);
      return project(cx(Z) + side * w, Z);
    });
  const L = edge(-1);
  const R = edge(1);
  const trailPath = `M ${L.map((p) => `${f1(p.x)} ${f1(p.y)}`).join(' L ')} L ${R.slice().reverse().map((p) => `${f1(p.x)} ${f1(p.y)}`).join(' L ')} Z`;
  const line = (off: number, w: number) => {
    const a = zs.map((Z) => project(cx(Z) + off - w, Z));
    const b = zs.map((Z) => project(cx(Z) + off + w, Z));
    return `M ${a.map((p) => `${f1(p.x)} ${f1(p.y)}`).join(' L ')} L ${b.slice().reverse().map((p) => `${f1(p.x)} ${f1(p.y)}`).join(' L ')} Z`;
  };
  // field plots: quads in world space (bunded paddies), drawn far → near
  const plots: React.ReactNode[] = [];
  items(1500, 0, NEAR, 34000).forEach(({k, z}) => {
    const z1 = Math.max(NEAR, z);
    const z0 = z + 1500;
    for (let c = -8; c <= 8; c++) {
      if (c === 0) continue;
      const sd = k * 17.3 + c * 5.1;
      const xa = c < 0 ? c * 1100 - 240 + hash(sd) * 120 : (c - 1) * 1100 + 240 + hash(sd) * 120;
      const xb = xa + 1100;
      const st = rnd(sd) < 0.5;
      const pal = st ? P3.stubble : P3.paddy;
      const col = pal[Math.floor(rnd(sd * 2.3) * pal.length)];
      const far = Math.min(1, z / 30000);
      const a = project(cx(z0) + xa, z0);
      const b = project(cx(z0) + xb, z0);
      const cc = project(cx(z1) + xb, z1);
      const d = project(cx(z1) + xa, z1);
      plots.push(<path key={`${k}-${c}`} d={`M ${f1(a.x)} ${f1(a.y)} L ${f1(b.x)} ${f1(b.y)} L ${f1(cc.x)} ${f1(cc.y)} L ${f1(d.x)} ${f1(d.y)} Z`} fill={mix(col, P3.haze, far * 0.6)} />);
    }
    // bund across (lighter line)
    const q = project(0, z1);
    plots.push(<rect key={`b${k}`} x={-20} y={f1(q.y - Math.max(0.8, q.s * 10))} width={W + 40} height={f1(Math.max(0.8, q.s * 16))} fill={mix(P3.bund, P3.haze, Math.min(1, z / 30000) * 0.6)} opacity={0.75} />);
  });

  type Obj = {z: number; node: React.ReactNode};
  const objs: Obj[] = [];
  const put = (key: string, X: number, z: number, node: React.ReactNode) => {
    const q = project(cx(z) + X, z);
    if (q.x < -900 || q.x > W + 900) return;
    objs.push({z, node: <g key={key} transform={`translate(${f1(q.x)} ${f1(q.y)}) scale(${q.s.toFixed(4)})`}>{node}</g>});
  };
  // trees / palms / bamboo both sides
  items(1700, 300, NEAR + 200, 30000).forEach(({k, z}) => {
    [-1, 1].forEach((side) => {
      const r = rnd(k * 3.1 + side * 7);
      if (r > 0.72) return;
      const X = side * (520 + rnd(k * 5.3 + side) * 2400);
      const r2 = rnd(k * 1.7 + side * 3);
      const node =
        r < 0.3 ? <CoconutPalm x={0} y={0} h={1150 + r2 * 400} seed={k * 7 + side} kind={r2 > 0.85 ? 'toddy' : 'coconut'} /> :
        r < 0.45 ? <Neem x={0} y={0} size={850 + r2 * 300} seed={k * 5 + side} /> :
        r < 0.56 ? <BambooClump x={0} y={0} s={700 + r2 * 300} seed={k * 9 + side} /> :
        r < 0.64 ? <Banyan x={0} y={0} size={1300 + r2 * 300} seed={k * 3 + side} /> : null;
      if (node) put(`t${k}${side}`, X, z, node);
    });
  });
  // lantana bushes close to the trail
  items(520, 130, NEAR + 40, 12000).forEach(({k, z}) => {
    [-1, 1].forEach((side) => {
      if (rnd(k * 2.9 + side) > 0.55) return;
      put(`s${k}${side}`, side * (HALF_W + 120 + rnd(k * 4.4 + side) * 220), z, <Shrub x={0} y={0} w={110 + rnd(k + side) * 90} seed={k * 11 + side} flowers={rnd(k * 6.1 + side) > 0.4} />);
    });
  });
  // power line on the right, a field away
  const poleItems = items(3600, 1800, NEAR + 300, 30000);
  poleItems.forEach(({k, z}) => put(`p${k}`, 900, z, <PowerPole x={0} y={0} h={900} />));
  const wires = poleItems.slice(0, -1).map(({k, z}, i) => {
    const z2 = poleItems[i + 1].z;
    return [-0.85, 0, 0.85].map((t) => {
      const a = project(cx(z) + 900 + t * 135, z);
      const b = project(cx(z2) + 900 + t * 135, z2);
      const ya = a.y - 877 * a.s;
      const yb = b.y - 877 * b.s;
      return <path key={`w${k}-${t}`} d={`M ${f1(a.x)} ${f1(ya)} Q ${f1((a.x + b.x) / 2)} ${f1((ya + yb) / 2 + 30 * (a.s + b.s))} ${f1(b.x)} ${f1(yb)}`} fill="none" stroke={P3.wire} strokeWidth={1.2} opacity={0.45} />;
    });
  });
  objs.sort((a, b) => b.z - a.z);

  // edge tufts + gravel + stones on the path (near range only)
  const tufts: React.ReactNode[] = [];
  items(70, 0, NEAR + 5, 4000).forEach(({k, z}) => {
    [-1, 1].forEach((side) => {
      const w = HALF_W + 10 * Math.sin((dist + z) / 310 + side) + 6 * Math.sin((dist + z) / 97 + side * 2);
      const X = cx(z) + side * (w + hash(k * 3.3 + side) * 14);
      const q = project(X, z);
      tufts.push(
        <g key={`tf${k}${side}`} transform={`translate(${f1(q.x)} ${f1(q.y)}) scale(${q.s.toFixed(4)})`}>
          <Tuft x={0} y={0} h={18 + rnd(k * 2.1 + side) * 20} seed={k * 7 + side} dry={rnd(k * 5.7 + side) > 0.6} />
        </g>,
      );
    });
  });
  const gravel: React.ReactNode[] = [];
  items(16, 0, NEAR + 2, 2500).forEach(({k, z}) => {
    for (let j = 0; j < 3; j++) {
      const X = cx(z) + (rnd(k * 1.3 + j * 7.1) * 2 - 1) * (HALF_W - 8);
      const q = project(X, z + j * 5);
      const r = (0.8 + rnd(k * 3.7 + j) * 1.6) * q.s;
      if (r < 0.35) continue;
      const dark = rnd(k * 9.1 + j) > 0.55;
      gravel.push(<ellipse key={`g${k}-${j}`} cx={f1(q.x)} cy={f1(q.y)} rx={f1(r * 1.4)} ry={f1(r * 0.6)} fill={dark ? P3.gravelDark : P3.gravelLight} opacity={(dark ? 0.5 : 0.85) * (q.s > 1.2 ? 0.65 : 1)} />);
    }
  });
  items(260, 40, NEAR + 10, 3000).forEach(({k, z}) => {
    if (rnd(k * 2.2) > 0.5) return;
    const side = rnd(k * 4.9) > 0.5 ? 1 : -1;
    const X = cx(z) + side * (HALF_W - 25 - rnd(k) * 30);
    const q = project(X, z);
    const r = (3 + rnd(k * 6.6) * 4) * q.s;
    gravel.push(
      <g key={`st${k}`}>
        <ellipse cx={f1(q.x - r * 0.4)} cy={f1(q.y + r * 0.3)} rx={f1(r * 1.7)} ry={f1(r * 0.45)} fill={P3.shadow} opacity={0.2} />
        <ellipse cx={f1(q.x)} cy={f1(q.y)} rx={f1(r * 1.3)} ry={f1(r * 0.75)} fill="#B9A68C" />
        <ellipse cx={f1(q.x + r * 0.3)} cy={f1(q.y - r * 0.25)} rx={f1(r * 0.7)} ry={f1(r * 0.38)} fill="#DCCDB6" />
      </g>,
    );
  });

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <linearGradient id={`${id}-field`} x1={0} y1={VPY} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#B8C48C" />
            <stop offset={0.2} stopColor="#8DAE5A" />
            <stop offset={1} stopColor="#5E8E3C" />
          </linearGradient>
          <linearGradient id={`${id}-dirt`} x1={0} y1={VPY} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={mix(P3.soilLight, P3.haze, 0.5)} />
            <stop offset={0.12} stopColor={P3.soilLight} />
            <stop offset={1} stopColor={P3.soil} />
          </linearGradient>
          <filter id={`${id}-soft`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation={3} />
          </filter>
        </defs>
        <g transform={`translate(0 ${f1(bob)}) rotate(${roll.toFixed(3)} ${VPX} ${VPY + 400})`}>
          <PlainsSky id={id} horizon={VPY} frame={frame} sunX={880} sunY={250} />
          <KilnChimney id={id} x={300 - pathSlope(dist, curve) * F * 0.4} y={VPY + 4} h={130} frame={frame} haze={0.55} />
          <PlainsHorizon horizon={VPY} seed={12} palms={0.5} scroll={-pathSlope(dist, curve) * 3000} />
          <rect x={-40} y={VPY} width={W + 80} height={H - VPY + 40} fill={`url(#${id}-field)`} />
          {plots}
          {/* grass verges either side of the path */}
          <path d={(() => {
            const l = edge(-1, 70);
            const r = edge(1, 70);
            return `M ${l.map((p) => `${f1(p.x)} ${f1(p.y)}`).join(' L ')} L ${r.slice().reverse().map((p) => `${f1(p.x)} ${f1(p.y)}`).join(' L ')} Z`;
          })()} fill="#7CA84C" />
          {/* THE PATH */}
          <path d={trailPath} fill={`url(#${id}-dirt)`} />
          <g filter={`url(#${id}-soft)`}>
            <path d={line(-48, 16)} fill="#E6CDA4" opacity={0.6} />
            <path d={line(48, 16)} fill="#E6CDA4" opacity={0.6} />
            <path d={line(0, 22)} fill={P3.soilShade} opacity={0.14} />
          </g>
          {gravel}
          {tufts}
          {objs.map((o) => o.node)}
          {wires}
          {/* distance haze */}
          <rect x={-40} y={VPY - 24} width={W + 80} height={70} fill={P3.haze} opacity={0.28} />
          {children}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
