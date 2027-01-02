import React from 'react';
import {AbsoluteFill} from 'remotion';
import {hash} from '../../../lib/anim';
import {PlainsHorizon} from '../kit2';
import {useSvgId} from '../common';
import {Banyan, BambooClump, CoconutPalm, H, KilnChimney, Neem, P3, PlainsSky, PowerPole, Shrub, W, f1, mix, rnd} from './kit3';
import {GMap, GravelPaths, Gravel3, Hazard, HazardKind, Pothole, R3, RockPaths, RockSpec, Washboard, XY, blob, pebbleD, polyD, rocksD, tileSpec, tuftsD, TuftPaths, washboardD} from './rough';

/**
 * TRAIL CHASE — third-person rear chase camera on the easy trail (Ep03 §8, "the first trail").
 * v3 ("more bad roads"): a dry, rough-but-rideable village track (~2.6 m wide): a gravel bed with
 * two worn wheel tracks and a dry grass crown, washboard patches, embedded stones and the odd small
 * pothole at the edges, dusty shoulders and grassy edges; optional scene-placed `hazards`
 * (pothole / rocks / rut / gravel / washboard / sand). It winds very gently through flat paddy country (stubble +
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

export type ChaseHazard = {
  /** cm ahead of the camera (screen-fixed, like the rider placements). Give this OR `d`. */
  Z?: number;
  /** world distance along the path, cm (the hazard then comes toward the camera as it travels) */
  d?: number;
  /** cm right of the path centre */
  off: number;
  kind: HazardKind;
  /** size along the path, cm (defaults per kind) */
  w?: number;
  seed?: number;
};

/** ground-surface scatter of one 200 cm stretch of path (computed once, cached): [u 0..1 along, b cm, r cm, tone, variant] */
const GT = 200;
const gravelSpec = (k: number) =>
  Array.from({length: 90}, (_, i) => {
    const s0 = k * 7.31 + i * 2.17;
    const edge = rnd(s0 * 1.3) < 0.55;
    // denser along the edges and the centre crown, sparse in the wheel tracks
    const b = edge ? (rnd(s0 * 2.1) < 0.5 ? -1 : 1) * (72 + rnd(s0 * 3.3) * 52) : (rnd(s0 * 2.1) * 2 - 1) * (rnd(s0 * 4.7) < 0.6 ? 26 : HALF_W - 10);
    return {u: rnd(s0), b, r: 0.8 + rnd(s0 * 5.9) ** 2 * 1.9, t: rnd(s0 * 6.3), v: rnd(s0 * 8.1)};
  });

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
  /** hazards on the path, for "pick your line" beats (drawn under the riders) */
  hazards?: ChaseHazard[];
  /** 0..1 amount of the set's own surface roughness (stones, washboard, edge potholes); default 0.5 */
  rough?: number;
  children?: React.ReactNode;
}> = ({frame, speed = 12, distance: distProp, curve = 1, sway = 0.5, hazards = [], rough = 0.5, children}) => {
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
  // `sw` = width (cm) of the object's flat cut shadow on the ground (falls to the left)
  const put = (key: string, X: number, z: number, node: React.ReactNode, sw = 0) => {
    const q = project(cx(z) + X, z);
    if (q.x < -900 || q.x > W + 900) return;
    objs.push({
      z,
      node: (
        <g key={key} transform={`translate(${f1(q.x)} ${f1(q.y)}) scale(${q.s.toFixed(4)})`}>
          {sw > 0 && z < 9000 && <ellipse cx={f1(-sw * 0.32)} cy={0} rx={f1(sw * 0.5)} ry={f1(Math.max(2, (sw * 0.5 * CAM_H) / z))} fill={R3.cut} opacity={0.2} />}
          {node}
        </g>
      ),
    });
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
      if (node) put(`t${k}${side}`, X, z, node, r < 0.3 ? 420 : r < 0.45 ? 800 : r < 0.56 ? 560 : 1200);
    });
  });
  // lantana bushes close to the trail
  items(520, 130, NEAR + 40, 12000).forEach(({k, z}) => {
    [-1, 1].forEach((side) => {
      if (rnd(k * 2.9 + side) > 0.55) return;
      put(`s${k}${side}`, side * (HALF_W + 120 + rnd(k * 4.4 + side) * 220), z, <Shrub x={0} y={0} w={110 + rnd(k + side) * 90} seed={k * 11 + side} flowers={rnd(k * 6.1 + side) > 0.4} />, 150);
    });
  });
  // power line on the right, a field away
  const poleItems = items(3600, 1800, NEAR + 300, 30000);
  poleItems.forEach(({k, z}) => put(`p${k}`, 900, z, <PowerPole x={0} y={0} h={900} />, 380));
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

  // ---- path surface (near range only): everything batched into a few paths ----
  /** ground map: a = WORLD distance along the path (cm), b = cm right of its centre */
  const G: GMap = (a, b) => project(cx(Math.max(NEAR, a - dist)) + b, Math.max(NEAR, a - dist));
  const tuftList: {x: number; y: number; h: number; seed: number}[][] = [[], []];
  items(70, 0, NEAR + 5, 4000).forEach(({k, z}) => {
    [-1, 1].forEach((side) => {
      const w = HALF_W + 10 * Math.sin((dist + z) / 310 + side) + 6 * Math.sin((dist + z) / 97 + side * 2);
      const q = project(cx(z) + side * (w + hash(k * 3.3 + side) * 14), z);
      tuftList[rnd(k * 5.7 + side) > 0.6 ? 1 : 0].push({x: q.x, y: q.y, h: (18 + rnd(k * 2.1 + side) * 20) * q.s, seed: k * 7 + side});
    });
  });
  // dry grass crown tufts down the middle, in places
  items(90, 30, NEAR + 60, 3200).forEach(({k, z}) => {
    if (rnd(k * 1.9) > 0.5 || Math.sin(k / 5) < -0.2) return;
    const q = project(cx(z) + hash(k * 2.7) * 12, z);
    tuftList[rnd(k * 4.3) > 0.3 ? 1 : 0].push({x: q.x, y: q.y, h: (7 + rnd(k * 3.1) * 8) * q.s, seed: k * 3});
  });
  // gravel bed
  const gParts: [string[], string[], string[]] = [[], [], []];
  items(GT, 0, NEAR - GT, 3000).forEach(({k, z}) => {
    for (const g of tileSpec('tc-gravel', k, gravelSpec)) {
      const Z = z + g.u * GT;
      if (Z < NEAR + 60) continue;
      const q = project(cx(Z) + g.b, Z);
      const r = Math.min(9 * (0.55 + 0.45 * g.v), g.r * q.s);
      if (r < 0.45) continue;
      gParts[g.t < 0.3 ? 0 : g.t < 0.68 ? 1 : 2].push(pebbleD(q.x, q.y, r * 1.4, r * 0.62, g.v));
    }
  });
  const gravel: Gravel3 = [gParts[0].join(' '), gParts[1].join(' '), gParts[2].join(' ')];
  // stones: along the edges and the crown, never in the wheel tracks
  const stones: RockSpec[] = [];
  const nearStones: RockSpec[] = [];
  items(150, 40, NEAR + 70, 3400).forEach(({k, z}) => {
    if (rnd(k * 2.2) > 0.35 + rough * 0.5) return;
    const lane = rnd(k * 4.9);
    const X = lane < 0.4 ? -(HALF_W - 14 - rnd(k) * 26) : lane < 0.8 ? HALF_W - 14 - rnd(k) * 26 : hash(k * 1.3) * 14;
    const q = project(cx(z) + X, z);
    (q.s > 2.4 ? nearStones : stones).push({x: q.x, y: q.y, r: (3 + rnd(k * 6.6) * 4.5) * q.s, seed: k * 1.7});
  });
  // washboard patches + small potholes at the edges (world-anchored)
  const surface: React.ReactNode[] = [];
  items(1500, 420, NEAR + 260, 5200).forEach(({k, z}) => {
    if (rnd(k * 3.7) > 0.3 + rough * 0.6) return;
    const a = dist + z;
    surface.push(<Washboard key={`wb${k}`} d={washboardD(G, a - 90, a + 90, -HALF_W + 16, HALF_W - 16, 17, k)} opacity={0.55} />);
  });
  items(1900, 1150, NEAR + 200, 4200).forEach(({k, z}) => {
    if (rnd(k * 5.3) > 0.2 + rough * 0.7) return;
    surface.push(<Pothole key={`ph${k}`} G={G} a={dist + z} b={(rnd(k * 2.9) > 0.5 ? 1 : -1) * (88 + rnd(k) * 14)} w={34 + rnd(k * 7.1) * 14} d={42} seed={k} />);
  });
  const hazardNodes = hazards.map((h, i) => {
    const Z = h.d !== undefined ? h.d - dist : h.Z ?? 800;
    const span = (h.w ?? 320) / 2 + 40;
    if (Z - (h.kind === 'rut' || h.kind === 'washboard' ? span : 60) < NEAR + 40 || Z > 9000) return null;
    return <Hazard key={`hz${i}`} G={G} kind={h.kind} a={dist + Z} b={h.off} w={h.w} seed={h.seed ?? i * 3.7 + 1} />;
  });
  // wheel tracks wander and breathe a little (world-anchored), unlike a painted line
  const track = (off: number, w: number, sd: number) => {
    const a: XY[] = [];
    const b: XY[] = [];
    for (const Z of zs) {
      const d = dist + Z;
      const o = off + 4 * Math.sin(d / 170 + sd) + 2.5 * Math.sin(d / 61 + sd * 2);
      const ww = w * (0.82 + 0.22 * Math.sin(d / 83 + sd * 3) + 0.1 * Math.sin(d / 29 + sd));
      a.push(project(cx(Z) + o - ww, Z));
      b.push(project(cx(Z) + o + ww, Z));
    }
    return polyD([...a, ...b.reverse()]);
  };
  // packed / loose tone patches
  const tones: React.ReactNode[] = [];
  items(430, 90, NEAR + 260, 5200).forEach(({k, z}) => {
    const lit = rnd(k * 3.1) > 0.5;
    tones.push(<path key={`tn${k}`} d={polyD(blob(G, dist + z, hash(k * 1.7) * 80, 150 + rnd(k) * 120, 22 + rnd(k * 2.3) * 22, k, 14, 0.2))} fill={lit ? R3.hardLight : R3.hardShade} opacity={lit ? 0.4 : 0.2} />);
  });
  // dusty shoulders between the grass and the path
  const shoulder = (side: -1 | 1) => {
    const inner: XY[] = [];
    const outer: XY[] = [];
    for (const Z of zs) {
      if (Z > 9000) break;
      const w = HALF_W + 10 * Math.sin((dist + Z) / 310 + side) + 6 * Math.sin((dist + Z) / 97 + side * 2);
      inner.push(project(cx(Z) + side * (w - 6), Z));
      outer.push(project(cx(Z) + side * (w + 26 + 12 * Math.sin((dist + Z) / 170 + side * 3)), Z));
    }
    return polyD([...inner, ...outer.reverse()]);
  };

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
          {/* dusty shoulders, then THE PATH */}
          <path d={shoulder(-1)} fill="#CDB58A" opacity={0.9} />
          <path d={shoulder(1)} fill="#CDB58A" opacity={0.9} />
          <path d={trailPath} fill={`url(#${id}-dirt)`} />
          {/* two worn wheel tracks (packed, slightly sunk: shaded right wall, lit left lip) + a paler crown */}
          <path d={track(0, 20, 5)} fill="#E6D2AA" opacity={0.35} />
          {tones}
          {[-48, 48].map((o) => (
            <g key={o}>
              <path d={track(o, 17, o)} fill={R3.hardShade} opacity={0.26} />
              <path d={track(o + 14.5, 2.4, o)} fill={R3.hardDeep} opacity={0.3} />
              <path d={track(o - 16, 1.7, o)} fill="#F1DDB6" opacity={0.5} />
            </g>
          ))}
          {surface}
          <GravelPaths d={gravel} />
          {hazardNodes}
          <RockPaths d={rocksD(stones)} />
          <RockPaths d={rocksD(nearStones)} line={1} />
          <TuftPaths d={tuftsD(tuftList[0])} />
          <TuftPaths d={tuftsD(tuftList[1])} dry />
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
