import React from 'react';
import {AbsoluteFill} from 'remotion';
import {hash} from '../../lib/anim';
import {H, Palm, Tree, VGrad, W, mix, rnd, useSvgId} from './common';
import {ExpresswaySign} from './ExpresswaySign';
import {PlainsHorizon, SKIES, SkyGrad, SoftCloud2, Streak2, Sun, f1} from './kit2';

/**
 * EXPRESSWAY CHASE — chase-cam view along a straight 4-lane divided expressway on the flat
 * Bengal plains (Kalyani Expressway feel), behind the riders. Replaces the scene-local
 * ChaseRoad of Ep01 S6Signals with a reusable, richer set: our carriageway (2 lanes, traffic
 * keeps LEFT) with a paved left shoulder, white edge + lane dashes flowing at road speed, a
 * yellow median-side edge line, an oleander median, the oncoming carriageway, paddies, ponds,
 * palms, bamboo and poles streaming past, optional green "KALYANI EXPRESSWAY" sign.
 *
 * Perspective: world X (cm, + = right, 0 = centre of the LEFT lane, i.e. our riding lane), Z
 * (cm ahead of the camera), camera CHASE.camH cm above the road. Use CHASE.project(X, Z) to
 * place a rider seen from behind: {x, y} = ground contact (px), s = px/cm at that depth.
 * Lanes: left lane centre X = 0, right lane centre X = 350 (lane width 350 cm).
 */
const F = 900;
const CAM_H = 150;
const VPX = 540;
const VPY = 880;

const project = (X: number, Z: number) => ({x: VPX + (F * X) / Z, y: VPY + (F * CAM_H) / Z, s: F / Z});

export const CHASE = {
  vanishingPoint: {x: VPX, y: VPY},
  focal: F,
  camH: CAM_H,
  project,
  /** depth (cm) at which a ground point lands on screen y: Z = F * camH / (y - vpY) */
  depthAtY: (y: number) => (F * CAM_H) / Math.max(1, y - VPY),
  /** lateral lane centres (cm): left (our riding lane) and right (overtaking) */
  lane: {left: 0, right: 350, width: 350},
  /** suggested rider placements (rear view, ground contact): lead far ahead, one mid */
  riders: [
    {X: 90, Z: 2200},
    {X: -80, Z: 1300},
    {X: 90, Z: 800},
  ].map((r) => ({...r, ...project(r.X, r.Z)})),
} as const;

// lateral layout (cm)
const ROAD_L = -330; // outer edge of the left paved shoulder
const EDGE_L = -175; // white edge line (left)
const LANE_DIV = 175; // dashed lane line
const EDGE_R = 525; // yellow edge line (median side)
const KERB_R = 600;
const MEDIAN_R = 1150;
const ONC_R = 1900;

const NEAR = 60;
const FAR = 60000;

export const ExpresswayChase: React.FC<{
  frame: number;
  /** cm travelled; default from speed */
  distance?: number;
  /** km/h used when `distance` is not given (default 70) */
  speed?: number;
  time?: 'morning' | 'golden';
  /** world distance (cm) at which the green route sign stands on the left shoulder; repeats every `signEvery` cm if set */
  signAt?: number;
  signEvery?: number;
  /** 0..1 subtle handheld sway of the camera */
  sway?: number;
  children?: React.ReactNode;
}> = ({frame, distance, speed = 70, time = 'morning', signAt, signEvery = 0, sway = 0.5, children}) => {
  const id = useSvgId('xc');
  const golden = time === 'golden';
  const dist = distance ?? frame * ((speed * 100000) / 3600 / 30);
  const sky = golden ? SKIES.golden : SKIES.morning;
  const sx = Math.sin(frame * 0.05) * 4 * sway;

  // ground-plane quad between depths z0 > z1 for lateral [xa, xb]
  const quad = (xa: number, xb: number, z0: number, z1: number) => {
    const a = project(xa, z0);
    const b = project(xb, z0);
    const c = project(xb, z1);
    const d = project(xa, z1);
    return `M ${f1(a.x)} ${f1(a.y)} L ${f1(b.x)} ${f1(b.y)} L ${f1(c.x)} ${f1(c.y)} L ${f1(d.x)} ${f1(d.y)} Z`;
  };
  const strip = (xa: number, xb: number) => quad(xa, xb, FAR, NEAR);

  // repeating world items: positions k*period (+ jitter), visible window
  const items = (period: number, phase: number, zMin = NEAR + 20, zMax = 30000) => {
    const out: {k: number; z: number}[] = [];
    const k0 = Math.ceil((dist + zMin - phase) / period);
    const k1 = Math.floor((dist + zMax - phase) / period);
    for (let k = k1; k >= k0; k--) out.push({k, z: k * period + phase - dist});
    return out;
  };

  const p = golden
    ? {field: '#8FA046', fieldFar: '#B9B06A', fieldNear: '#5E7A34', verge: '#7C8E3A', asphalt: '#34343A', asphaltFar: '#6E6668', shoulder: '#4A4648', median: '#5C7434', bush: '#3E5A2C', flower: '#F58AA0', haze: '#FFDDB0', palm: '#4F7034', palmShade: '#2A3D24', trunk: '#6E5A48', line: '#FFF4E4', yellow: '#F0B92A', water: '#F6C9A0'}
    : {field: '#6FA052', fieldFar: '#A9C48A', fieldNear: '#4E8A3E', verge: '#6A9C4A', asphalt: '#2E3035', asphaltFar: '#666C74', shoulder: '#42464D', median: '#4E7F3A', bush: '#3F7A3A', flower: '#F27A9A', haze: '#C9E2F6', palm: '#4E8A3E', palmShade: '#2F5E2E', trunk: '#8C7E6A', line: '#F2F2F0', yellow: '#E6B620', water: '#9CC8EE'};

  // left-side scenery (palms, trees, bamboo, poles) and right-side (beyond the oncoming road)
  type Obj = {z: number; node: React.ReactNode};
  const objs: Obj[] = [];
  items(2600, 400).forEach(({k, z}) => {
    const X = -760 - rnd(k * 3.3) * 1800;
    const q = project(X, z);
    if (q.x < -400) return;
    const r = rnd(k * 1.7);
    const s = q.s;
    const node =
      r < 0.5 ? (
        <Palm x={0} y={0} h={1300 * (0.8 + rnd(k) * 0.35)} seed={k * 7} fill={p.palm} shade={p.palmShade} trunk={p.trunk} highlight={mix(p.palm, '#FFF6D8', 0.25)} />
      ) : r < 0.75 ? (
        <Tree kind="neem" x={0} y={0} size={900} seed={k * 5} fill={p.palm} shade={p.palmShade} trunk="#5A4A3C" lw={0} />
      ) : (
        <Palm x={0} y={0} h={1150} seed={k * 11} kind="toddy" fill={p.palm} shade={p.palmShade} trunk="#4E4640" />
      );
    objs.push({z, node: <g key={`l${k}`} transform={`translate(${f1(q.x)} ${f1(q.y)}) scale(${(s).toFixed(4)})`}>{node}</g>});
  });
  // electric poles on the left verge
  items(3800, 1200).forEach(({k, z}) => {
    const q = project(-560, z);
    if (q.x < -200) return;
    const s = q.s;
    objs.push({
      z,
      node: (
        <g key={`p${k}`} transform={`translate(${f1(q.x)} ${f1(q.y)}) scale(${s.toFixed(4)})`}>
          <path d="M -9 0 L -5 -900 L 5 -900 L 9 0 Z" fill="#D9DBDA" />
          <path d="M -9 0 L -5 -900 L -1 -900 L -2 0 Z" fill="#A9ADAE" />
          <rect x={-70} y={-860} width={140} height={10} fill="#A9ADAE" />
        </g>
      ),
    });
  });
  // right side, beyond the oncoming carriageway
  items(3100, 900).forEach(({k, z}) => {
    const X = ONC_R + 500 + rnd(k * 2.9) * 1600;
    const q = project(X, z);
    if (q.x > W + 400) return;
    const node = rnd(k * 4.1) < 0.6 ? (
      <Palm x={0} y={0} h={1250} seed={k * 13 + 3} fill={p.palm} shade={p.palmShade} trunk={p.trunk} />
    ) : (
      <Tree kind="banyan" x={0} y={0} size={1000} seed={k * 3 + 1} fill={p.palm} shade={p.palmShade} trunk="#5A4A3C" lw={0} />
    );
    objs.push({z, node: <g key={`r${k}`} transform={`translate(${f1(q.x)} ${f1(q.y)}) scale(${q.s.toFixed(4)})`}>{node}</g>});
  });
  // median oleander bushes
  items(420, 0, NEAR + 20, 20000).forEach(({k, z}) => {
    const X = (KERB_R + MEDIAN_R) / 2 + hash(k * 1.3) * 120;
    const q = project(X, z);
    const s = q.s;
    const bw = 150 + rnd(k) * 60;
    const bh = 120 + rnd(k * 2) * 40;
    objs.push({
      z,
      node: (
        <g key={`m${k}`} transform={`translate(${f1(q.x)} ${f1(q.y)}) scale(${s.toFixed(4)})`}>
          <ellipse cx={0} cy={-bh * 0.45} rx={bw * 0.55} ry={bh * 0.5} fill={p.bush} />
          <ellipse cx={bw * 0.12} cy={-bh * 0.6} rx={bw * 0.38} ry={bh * 0.35} fill={mix(p.bush, '#9CC860', 0.25)} />
          {Array.from({length: 6}).map((_, i) => (
            <circle key={i} cx={hash(k * 7 + i) * bw * 0.4} cy={-bh * (0.4 + 0.4 * rnd(k * 3 + i))} r={9} fill={i % 3 === 0 ? '#FFF4F6' : p.flower} />
          ))}
        </g>
      ),
    });
  });
  // route sign on the left shoulder
  if (signAt !== undefined) {
    const list = signEvery > 0 ? items(signEvery, signAt) : [{k: 0, z: signAt - dist}];
    list.forEach(({k, z}) => {
      if (z < NEAR + 30 || z > 30000) return;
      const q = project(-470, z);
      objs.push({z, node: <g key={`s${k}`} transform={`translate(${f1(q.x)} ${f1(q.y)}) scale(${q.s.toFixed(4)})`}><ExpresswaySign /></g>});
    });
  }
  objs.sort((a, b) => b.z - a.z);

  // lane dashes (3 m dash, 4.5 m gap) + studs
  const dashes = items(750, 0, NEAR, 25000).map(({k, z}) => <path key={k} d={quad(LANE_DIV - 8, LANE_DIV + 8, z + 300, Math.max(NEAR, z))} fill={p.line} />);
  const studs = items(900, 450, NEAR, 9000).map(({k, z}) => {
    const q = project(EDGE_R - 18, z);
    const q2 = project(EDGE_L + 18, z);
    const r = Math.max(0.8, q.s * 6);
    return (
      <g key={k}>
        <ellipse cx={q.x} cy={q.y} rx={r * 1.6} ry={r * 0.6} fill="#FFB03A" />
        <ellipse cx={q2.x} cy={q2.y} rx={r * 1.6} ry={r * 0.6} fill="#F4F4F0" />
      </g>
    );
  });
  // field bunds flowing past (horizontal lines on the ground)
  const bunds = items(1700, 300, NEAR, 30000).map(({k, z}) => {
    const q = project(0, z);
    return (
      <g key={k}>
        <rect x={-10} y={q.y} width={W + 20} height={Math.max(0.8, q.s * 14)} fill={mix('#D9CFA0', p.haze, Math.max(0, 1 - q.s * 3))} opacity={0.55} />
      </g>
    );
  });
  // flooded paddy patches on the left (mirror the sky)
  const ponds = items(5200, 2100, NEAR + 200, 30000).map(({k, z}) => {
    if (rnd(k * 5.3) < 0.35) return null;
    const xa = -900 - rnd(k) * 600;
    const xb = xa - 900 - rnd(k * 2) * 1200;
    return <path key={k} d={quad(xb, xa, z + 1400, z)} fill={p.water} opacity={0.85} />;
  });
  const pondsR = items(6100, 800, NEAR + 200, 30000).map(({k, z}) => {
    if (rnd(k * 2.3) < 0.4) return null;
    const xa = ONC_R + 300 + rnd(k) * 400;
    return <path key={k} d={quad(xa, xa + 1600, z + 1800, z)} fill={p.water} opacity={0.85} />;
  });

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <SkyGrad id={`${id}-sky`} stops={sky} y1={VPY + 20} />
          <VGrad id={`${id}-road`} stops={[[0, p.asphaltFar], [0.06, mix(p.asphaltFar, p.asphalt, 0.6)], [1, p.asphalt]]} y1={0} y2={1} />
          <linearGradient id={`${id}-roadU`} x1={0} y1={VPY} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={p.asphaltFar} />
            <stop offset={0.12} stopColor={mix(p.asphaltFar, p.asphalt, 0.7)} />
            <stop offset={1} stopColor={p.asphalt} />
          </linearGradient>
          <linearGradient id={`${id}-field`} x1={0} y1={VPY} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={p.fieldFar} />
            <stop offset={0.15} stopColor={p.field} />
            <stop offset={1} stopColor={p.fieldNear} />
          </linearGradient>
          <filter id={`${id}-blurC`} x="-50%" y="-150%" width="200%" height="400%">
            <feGaussianBlur stdDeviation={9} />
          </filter>
          <filter id={`${id}-blurS`} x="-30%" y="-600%" width="160%" height="1300%">
            <feGaussianBlur stdDeviation="22 6" />
          </filter>
          <filter id={`${id}-mblur`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation="0 3" />
          </filter>
        </defs>
        <g transform={`translate(${f1(sx)} 0)`}>
          {/* SKY */}
          <rect x={-20} width={W + 40} height={VPY + 40} fill={`url(#${id}-sky)`} />
          <Sun id={`${id}-sun`} x={golden ? 860 : 900} y={golden ? 780 : 300} r={golden ? 80 : 56} glow={golden ? 600 : 480} glowColor={golden ? '#FFD48A' : '#FFF7DF'} glowOpacity={golden ? 0.9 : 0.7} />
          <Streak2 x={240 - frame * 0.1} y={260} w={520} filter={`url(#${id}-blurS)`} opacity={0.4} />
          <Streak2 x={780 - frame * 0.08} y={420} w={380} filter={`url(#${id}-blurS)`} opacity={0.35} />
          <SoftCloud2 x={200 - frame * 0.12} y={700} w={300} seed={5} filter={`url(#${id}-blurC)`} opacity={0.85} />
          <SoftCloud2 x={820 - frame * 0.1} y={740} w={220} seed={9} filter={`url(#${id}-blurC)`} opacity={0.75} />

          {/* FAR HORIZON */}
          <PlainsHorizon horizon={VPY} haze={p.haze} colors={golden ? ['#D9AFA6', '#AE8E92', '#7C7672'] : undefined} />

          {/* GROUND */}
          <rect x={-20} y={VPY} width={W + 40} height={H - VPY} fill={`url(#${id}-field)`} />
          {bunds}
          {ponds}
          {pondsR}
          {/* verges */}
          <path d={strip(ROAD_L - 260, ROAD_L)} fill={p.verge} />
          <path d={strip(ONC_R, ONC_R + 260)} fill={p.verge} />
          {/* oncoming carriageway + median */}
          <path d={strip(MEDIAN_R, ONC_R)} fill={`url(#${id}-roadU)`} />
          <path d={strip(MEDIAN_R + 40, MEDIAN_R + 52)} fill={p.yellow} opacity={0.9} />
          <path d={strip(ONC_R - 60, ONC_R - 48)} fill={p.line} opacity={0.9} />
          <path d={strip(KERB_R, MEDIAN_R)} fill={p.median} />
          {/* median kerb (black & white) */}
          <path d={strip(KERB_R - 6, KERB_R + 22)} fill="#ECEDEB" />
          {items(200, 0, NEAR, 15000).map(({k, z}) => (k % 2 ? <path key={k} d={quad(KERB_R - 6, KERB_R + 22, z + 100, Math.max(NEAR, z))} fill="#1F2226" /> : null))}
          {/* OUR CARRIAGEWAY */}
          <path d={strip(ROAD_L, KERB_R - 6)} fill={`url(#${id}-roadU)`} />
          <path d={strip(ROAD_L, EDGE_L - 10)} fill={p.shoulder} opacity={0.6} />
          {/* polished wheel paths */}
          <path d={strip(-60, -20)} fill="#FFFFFF" opacity={0.015} />
          <path d={strip(40, 80)} fill="#FFFFFF" opacity={0.015} />
          <path d={strip(EDGE_L - 10, EDGE_L + 6)} fill={p.line} />
          <path d={strip(EDGE_R - 6, EDGE_R + 10)} fill={p.yellow} />
          <g filter={`url(#${id}-mblur)`}>{dashes}</g>
          {studs}
          {/* gentle sun glare on the asphalt toward the horizon */}
          <ellipse cx={VPX + 60} cy={VPY + 40} rx={260} ry={40} fill="#FFFFFF" opacity={0.08} />

          {/* SCENERY streaming past */}
          {objs.map((o) => o.node)}

          {/* soft distance haze over the far ground */}
          <rect x={-20} y={VPY - 20} width={W + 40} height={90} fill={p.haze} opacity={0.25} />
        </g>

        {children}
      </svg>
    </AbsoluteFill>
  );
};
