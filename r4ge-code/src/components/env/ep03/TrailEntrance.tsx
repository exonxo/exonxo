import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONTS} from '../../../brand/tokens';
import {hash} from '../../../lib/anim';
import {groundScale} from '../kit2';
import {PlainsHorizon} from '../kit2';
import {useSvgId} from '../common';
import {
  Banyan, BambooClump, CoconutPalm, FieldRows, H, KilnChimney, P3, PlainsSky, PowerPole, Shrub, Stone, Tuft, W, Wire, f1, mix, poleTips, rnd,
} from './kit3';

/**
 * TRAIL ENTRANCE — Ep03 opening (the hook): the outskirts of Kolkata on a clear late morning.
 * A clean village road (asphalt with red moorum shoulders) runs left → right across the frame and
 * ENDS at a crisp, slightly broken edge; from there an easy, dry, well-defined dirt trail carries on
 * and bends gently away into the paddy country. A small wooden TRAIL marker (fictional) and a pair
 * of striped kerb stones mark the end of the tarmac. Beyond: post-harvest stubble + green plots,
 * a big banyan, bamboo clumps, palms, straw stacks, a mud hut, a power line, a far brick-kiln
 * chimney. Riders arrive from the LEFT (facing right) on the road; one stops right at the dirt edge.
 *
 * Depth like RestArea: children are drawn in the same px space; things standing on the ground at
 * screen y use scaleAt(y) px/cm. The tarmac/dirt boundary is a line on the ground running away from
 * the camera, so its screen x depends on y: dirtX(y).
 */
const HORIZON = 905;
const CAM_H = 230;
const scaleAt = groundScale(HORIZON, CAM_H);
const VPX = 140; // vanishing point x of lines running away from the camera
const EDGE_X = 214; // lateral offset (cm-ish) of the tarmac end line from the VP
const dirtX = (y: number) => VPX + EDGE_X * scaleAt(y);
const FOC = 1000; // focal used for the ground plane: Z (cm) = FOC / scaleAt(y)
/** ground point (lateral X cm from the VP line, depth Z cm) → screen */
const g2s = (X: number, Z: number) => ({x: VPX + (X * FOC) / Z, y: HORIZON + (CAM_H * FOC) / Z, s: FOC / Z});

/** The trail's centre line on the ground: continues the road past its end (X = EDGE_X), turns
 *  away from the camera and winds gently off across the fields. Samples {X, Z, hx, hz}. */
const TRAIL_HW = 128; // half width, cm (≈ the road's)
const trailCentre = (() => {
  const Zc = 558; // mid-road depth (cm)
  const X1 = 240;
  const R = 320;
  const phi = (70 * Math.PI) / 180;
  const pts: {X: number; Z: number; hx: number; hz: number; L: number}[] = [];
  for (let X = EDGE_X - 60; X <= X1; X += 20) pts.push({X, Z: Zc, hx: 1, hz: 0, L: X - EDGE_X});
  const L0 = X1 - EDGE_X;
  for (let i = 1; i <= 24; i++) {
    const t = -Math.PI / 2 + (phi * i) / 24;
    pts.push({X: X1 + R * Math.cos(t), Z: Zc + R + R * Math.sin(t), hx: -Math.sin(t), hz: Math.cos(t), L: L0 + (R * phi * i) / 24});
  }
  const e = pts[pts.length - 1];
  let L = 0;
  while (L < 40000) {
    L += L < 2500 ? 50 : L < 9000 ? 300 : 2500;
    const wig = 110 * Math.sin(L / 2300) * Math.min(1, L / 800);
    const dw = 110 * Math.cos(L / 2300) / 2300;
    let hx = e.hx - e.hz * dw;
    let hz = e.hz + e.hx * dw;
    const n = Math.hypot(hx, hz);
    hx /= n;
    hz /= n;
    pts.push({X: e.X + e.hx * L - e.hz * wig, Z: e.Z + e.hz * L + e.hx * wig, hx, hz, L: e.L + L});
  }
  return pts;
})();

const ROAD_TOP = 1240;
const ROAD_BOT = 1440;
const LANE_FAR = 1300;
const LANE_NEAR = 1398;

const slot = (x: number, y: number) => ({x, y, s: scaleAt(y)});

export const TRAIL_ENTRANCE = {
  horizonY: HORIZON,
  camH: CAM_H,
  /** px per cm for something standing on the ground at screen y */
  scaleAt,
  /** road (and trail) far / near edges, px */
  roadTopY: ROAD_TOP,
  roadBottomY: ROAD_BOT,
  /** tyre-contact lines for bikes riding along the road (facing right) */
  laneY: {far: LANE_FAR, near: LANE_NEAR},
  groundY: LANE_NEAR,
  pxPerCm: scaleAt(LANE_NEAR), // ≈ 2.16
  /** screen x where the tarmac ends and the dirt starts, at ground line y */
  dirtX,
  /** dirtX at the near lane (the hook's stop point) */
  dirtStartX: dirtX(LANE_NEAR),
  /** rear-axle x that puts a bike's front tyre (frontX cm ahead of the rear axle) right at the dirt edge on lane y */
  stopRearX: (frontX: number, y: number = LANE_NEAR, gapCm = 6) => dirtX(y) - (frontX + gapCm) * scaleAt(y),
  /** bike slots (rear-axle ground point, facing right). 0 = the near-lane stop at the dirt edge for a
   *  ~210 cm bike (use stopRearX for exact), 1 = far lane alongside, 2/3 = arriving behind (near/far). */
  bikeSlots: [slot(dirtX(LANE_NEAR) - 216 * scaleAt(LANE_NEAR), LANE_NEAR), slot(240, LANE_FAR), slot(-380, LANE_NEAR), slot(-160, LANE_FAR)],
  /** standing riders on the near verge (front view, origin between the feet) */
  riderSlots: [slot(150, 1560), slot(360, 1590), slot(600, 1560), slot(820, 1590), slot(960, 1540)],
  /** the TRAIL marker post (base, px), on the inside of the trail's turn */
  marker: {x: g2s(400, 900).x, y: g2s(400, 900).y},
  /** ground point → screen (X lateral cm, Z depth cm), for placing things along the trail */
  groundToScreen: g2s,
} as const;

/** Small wooden trail marker (fictional text), cm units, base (0,0). */
const TrailMarker: React.FC = () => (
  <g>
    <ellipse cx={-14} cy={2} rx={30} ry={4} fill={P3.shadow} opacity={0.22} />
    <rect x={-5} y={-120} width={10} height={120} rx={1.5} fill="#7A5A3C" />
    <rect x={-5} y={-120} width={3.5} height={120} fill="#5A402A" opacity={0.6} />
    <g transform="translate(0 -112)">
      <path d="M -40 -26 L 34 -26 L 48 -13 L 34 0 L -40 0 Z" fill="#2F6B3C" />
      <path d="M -40 -26 L 34 -26 L 48 -13 L 34 0 L -40 0 Z" fill="none" stroke="#F4F1EA" strokeWidth={1.4} strokeLinejoin="round" transform="translate(1.2 0) scale(0.95)" />
      <path d="M -40 -4 L 34 -4 L 38 0 L -40 0 Z" fill="#000" opacity={0.18} />
      <text x={-3} y={-8} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={15} letterSpacing={1.5} fill="#F4F1EA">TRAIL</text>
    </g>
  </g>
);

/** Concrete kerb stone with black/white stripes, cm, base centre (0,0). */
const KerbStone: React.FC = () => (
  <g>
    <ellipse cx={-8} cy={1.5} rx={22} ry={3} fill={P3.shadow} opacity={0.25} />
    <path d="M -14 0 L -12 -34 Q 0 -40 12 -34 L 14 0 Z" fill="#F1F1EE" />
    <path d="M -13.4 -9 L 13.4 -9 L 13.7 -2 L -13.7 -2 Z M -12.6 -24 L 12.6 -24 L 13 -16 L -13 -16 Z" fill="#1E2024" />
    <path d="M -14 0 L -12 -34 Q -7 -37 -3 -38 L -5 0 Z" fill="#000" opacity={0.12} />
  </g>
);

/** Conical straw stack (Bengal "khor gada"), px, base centre (x,y), height h. */
const StrawStack: React.FC<{x: number; y: number; h: number; seed: number; haze?: number}> = ({x, y, h, seed, haze = 0.2}) => {
  const c = mix('#D9BE72', P3.haze, haze);
  const cs = mix('#A88A48', P3.haze, haze);
  const w = h * 0.62;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)})`}>
      <ellipse cx={-w * 0.25} cy={1} rx={w * 0.8} ry={h * 0.06} fill={P3.shadow} opacity={0.16 * (1 - haze)} />
      <path d={`M ${-w / 2} 0 Q ${-w * 0.52} ${-h * 0.55} ${-w * 0.08} ${-h * 0.95} L ${w * 0.04} ${-h} Q ${w * 0.52} ${-h * 0.55} ${w / 2} 0 Z`} fill={c} />
      <path d={`M ${-w / 2} 0 Q ${-w * 0.52} ${-h * 0.55} ${-w * 0.08} ${-h * 0.95} L ${-w * 0.12} ${-h * 0.6} Q ${-w * 0.2} ${-h * 0.3} ${-w * 0.12} 0 Z`} fill={cs} opacity={0.55} />
      {Array.from({length: 5}).map((_, i) => (
        <path key={i} d={`M ${f1(-w * 0.45 + i * w * 0.2)} ${f1(-h * 0.05)} Q ${f1(-w * 0.2 + i * w * 0.12)} ${f1(-h * 0.5)} ${f1(-w * 0.02)} ${f1(-h * 0.9)}`} fill="none" stroke={cs} strokeWidth={Math.max(0.8, h * 0.012)} opacity={0.35} />
      ))}
      <rect x={-1.5} y={-h * 1.08} width={3} height={h * 0.12} fill={mix('#6A5644', P3.haze, haze)} />
      <path d={`M ${-w / 2} 0 L ${w / 2} 0`} stroke={cs} strokeWidth={2} opacity={0.4} transform={`translate(0 ${-h * 0.02 * (1 + hash(seed))})`} />
    </g>
  );
};

/** Mud hut with a tin roof, px, base-left corner (x,y), width w. */
const Hut: React.FC<{x: number; y: number; w: number; haze?: number}> = ({x, y, w, haze = 0.35}) => {
  const h = w * 0.5;
  const wall = mix('#C9A27A', P3.haze, haze);
  const wallS = mix('#A47E5A', P3.haze, haze);
  const roof = mix('#8E99A2', P3.haze, haze);
  return (
    <g transform={`translate(${f1(x)} ${f1(y)})`}>
      <rect x={0} y={-h} width={w} height={h} fill={wall} />
      <rect x={0} y={-h} width={w * 0.3} height={h} fill={wallS} opacity={0.5} />
      <rect x={w * 0.55} y={-h * 0.72} width={w * 0.16} height={h * 0.72} fill={mix('#5A402A', P3.haze, haze)} />
      <rect x={0} y={-h * 0.16} width={w} height={h * 0.16} fill={mix('#9A6A4A', P3.haze, haze)} opacity={0.6} />
      <path d={`M ${-w * 0.08} ${-h * 0.92} L ${w * 0.5} ${-h * 1.45} L ${w * 1.08} ${-h * 0.92} Z`} fill={roof} />
      <path d={`M ${-w * 0.08} ${-h * 0.92} L ${w * 0.5} ${-h * 1.45} L ${w * 0.5} ${-h * 0.92} Z`} fill="#000" opacity={0.1} />
    </g>
  );
};

/** Grass edge along a horizontal-ish line (tufts both sides), px. */
const GrassEdge: React.FC<{x0: number; x1: number; y: (x: number) => number; n: number; seed: number; h: number}> = ({x0, x1, y, n, seed, h}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const x = x0 + (x1 - x0) * ((i + 0.5 + hash(seed + i) * 0.45) / n);
      return <Tuft key={i} x={x} y={y(x) + hash(seed + i * 3.1) * h * 0.2} h={h * (0.6 + 0.6 * rnd(seed + i * 2.2))} seed={seed + i} dry={rnd(seed + i * 5.5) > 0.6} />;
    })}
  </g>
);

export const TrailEntrance: React.FC<{frame: number; children?: React.ReactNode; /** extra layer drawn above children (foreground grass) */ foreground?: boolean}> = ({
  frame, children, foreground = true,
}) => {
  const id = useSvgId('te');
  const s = scaleAt;
  // trail outline from the ground-plane centre line (true perspective)
  const side = (k: number, extra = 0) =>
    trailCentre.map((p) => {
      const w = TRAIL_HW + extra + 9 * Math.sin(p.L / 170 + k) + 5 * Math.sin(p.L / 53 + k * 2);
      return g2s(p.X - p.hz * w * k, p.Z + p.hx * w * k);
    });
  const far = side(1); // left of travel = away from camera at first
  const near = side(-1);
  const poly = (a: {x: number; y: number}[], b: {x: number; y: number}[]) =>
    `M ${a.map((p) => `${f1(p.x)} ${f1(p.y)}`).join(' L ')} L ${b.slice().reverse().map((p) => `${f1(p.x)} ${f1(p.y)}`).join(' L ')} Z`;
  const trailPath = poly(far, near);
  const vergePath = poly(side(1, 60), side(-1, 60));
  const stripe = (off: number, w: number) =>
    poly(
      trailCentre.map((p) => g2s(p.X - p.hz * (off + w), p.Z + p.hx * (off + w))),
      trailCentre.map((p) => g2s(p.X - p.hz * (off - w), p.Z + p.hx * (off - w))),
    );
  const near0 = trailCentre.filter((p) => p.L < 2600);
  // broken tarmac end: jagged line along dirtX
  const edgePts: string[] = [];
  for (let y = ROAD_TOP; y <= ROAD_BOT; y += 8) {
    const j = hash(y * 0.37) * 3 * s(y) + (Math.abs(hash(y * 1.3)) > 0.7 ? -6 * s(y) : 0);
    edgePts.push(`${f1(dirtX(y) + j)} ${y}`);
  }
  const roadPath = `M -20 ${ROAD_TOP} L ${f1(dirtX(ROAD_TOP))} ${ROAD_TOP} L ${edgePts.join(' L ')} L ${f1(dirtX(ROAD_BOT))} ${ROAD_BOT} L -20 ${ROAD_BOT} Z`;
  const kerbF = g2s(EDGE_X - 14, 410);
  const kerbB = g2s(EDGE_X - 14, 700);
  const poles = [{x: 62, y: 1104, h: 720}, {x: 930, y: 1096, h: 690}];
  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <linearGradient id={`${id}-verge`} x1={0} y1={1150} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#8CB45A" />
            <stop offset={0.35} stopColor="#76A24A" />
            <stop offset={1} stopColor="#5E8E3C" />
          </linearGradient>
          <linearGradient id={`${id}-road`} x1={0} y1={ROAD_TOP} x2={0} y2={ROAD_BOT} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#5E626A" />
            <stop offset={1} stopColor="#43464C" />
          </linearGradient>
          <linearGradient id={`${id}-dirt`} x1={0} y1={1100} x2={0} y2={ROAD_BOT} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={mix(P3.soilLight, P3.haze, 0.25)} />
            <stop offset={0.5} stopColor={P3.soilLight} />
            <stop offset={1} stopColor={P3.soil} />
          </linearGradient>
          <clipPath id={`${id}-trail`}>
            <path d={trailPath} />
          </clipPath>
          <filter id={`${id}-soft`} x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
          <filter id={`${id}-fg`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={5} />
          </filter>
        </defs>

        {/* SKY + FAR PLAINS */}
        <PlainsSky id={id} horizon={HORIZON} frame={frame} sunX={830} sunY={230} />
        <KilnChimney id={id} x={790} y={HORIZON + 8} h={175} frame={frame} haze={0.5} />
        <PlainsHorizon horizon={HORIZON} seed={4} palms={0.5} />
        <FieldRows y0={HORIZON + 24} y1={1190} rows={4} seed={8} stubbleShare={0.5} />

        {/* MID DISTANCE: hut, straw stacks, palms, bamboo, the banyan */}
        <CoconutPalm x={470} y={985} h={250} seed={21} haze={0.35} />
        <CoconutPalm x={520} y={990} h={210} seed={27} haze={0.38} kind="toddy" />
        <Hut x={790} y={1004} w={110} />
        <StrawStack x={940} y={1010} h={64} seed={2} haze={0.3} />
        <StrawStack x={976} y={1014} h={52} seed={5} haze={0.3} />
        <CoconutPalm x={1040} y={1000} h={330} seed={33} haze={0.28} />
        <BambooClump x={1010} y={1070} s={250} seed={9} haze={0.16} />
        <Banyan x={150} y={1050} size={560} seed={14} haze={0.18} />
        <CoconutPalm x={-20} y={1070} h={480} seed={41} haze={0.12} />
        {/* power line on a field bund */}
        {[0, 1, 2].map((w) => (
          <g key={w}>
            <Wire a={[-40, poleTips(poles[0].x, poles[0].y, poles[0].h)[w][1] + 40]} b={poleTips(poles[0].x, poles[0].y, poles[0].h)[w]} sag={18} />
            <Wire a={poleTips(poles[0].x, poles[0].y, poles[0].h)[w]} b={poleTips(poles[1].x, poles[1].y, poles[1].h)[w]} sag={30} />
            <Wire a={poleTips(poles[1].x, poles[1].y, poles[1].h)[w]} b={[W + 60, poleTips(poles[1].x, poles[1].y, poles[1].h)[w][1] + 10]} sag={6} />
          </g>
        ))}
        {poles.map((p, i) => (
          <PowerPole key={i} x={p.x} y={p.y} h={p.h} haze={0.15} />
        ))}

        {/* NEAR GROUND: grass verge */}
        <rect x={-20} y={1150} width={W + 40} height={H - 1150} fill={`url(#${id}-verge)`} />
        {/* gentle field edge behind the road */}
        <path d={`M -20 1150 L ${W + 20} 1150 L ${W + 20} 1168 Q 600 1176 -20 1166 Z`} fill="#000" opacity={0.05} />
        <Shrub x={450} y={1208} w={120} seed={3} haze={0.05} flowers />
        <Shrub x={60} y={1214} w={150} seed={8} haze={0.04} />
        <Shrub x={1050} y={1236} w={130} seed={12} haze={0.04} flowers />

        {/* moorum (red gravel) shoulders */}
        <path d={`M -20 ${ROAD_TOP - 14} L ${f1(dirtX(ROAD_TOP - 14) + 6)} ${ROAD_TOP - 14} L ${f1(dirtX(ROAD_TOP) + 4)} ${ROAD_TOP + 2} L -20 ${ROAD_TOP + 2} Z`} fill={P3.moorum} />
        <path d={`M -20 ${ROAD_BOT - 2} L ${f1(dirtX(ROAD_BOT) + 4)} ${ROAD_BOT - 2} L ${f1(dirtX(ROAD_BOT + 26) + 6)} ${ROAD_BOT + 26} L -20 ${ROAD_BOT + 26} Z`} fill={P3.moorum} />
        <rect x={-20} y={ROAD_BOT - 2} width={dirtX(ROAD_BOT) + 20} height={7} fill={P3.moorumLight} opacity={0.6} />
        {Array.from({length: 60}).map((_, i) => {
          const y = ROAD_BOT + 2 + rnd(i * 3.1) * 22;
          const x = -10 + rnd(i * 5.7) * (dirtX(y) - 10);
          return <ellipse key={i} cx={f1(x)} cy={f1(y)} rx={f1(1.5 + rnd(i) * 2.5)} ry={f1(1 + rnd(i * 2) * 1.2)} fill={i % 2 ? '#7E4632' : '#D9977A'} opacity={0.7} />;
        })}

        {/* THE DIRT TRAIL (with a strip of grass verge either side, over the fields) */}
        <path d={vergePath} fill="#86B055" />
        <path d={trailPath} fill={`url(#${id}-dirt)`} />
        <g clipPath={`url(#${id}-trail)`}>
          {/* compacted wheel lines (lighter) + shade patches */}
          <g filter={`url(#${id}-soft)`}>
            <path d={stripe(-50, 16)} fill="#E6CDA4" opacity={0.65} />
            <path d={stripe(46, 14)} fill="#E6CDA4" opacity={0.55} />
            {near0.filter((_, i) => i % 9 === 4).map((p, i) => {
              const q = g2s(p.X - p.hz * (rnd(i * 2.7) * 160 - 80), p.Z + p.hx * (rnd(i * 2.7) * 160 - 80));
              return <ellipse key={i} cx={f1(q.x)} cy={f1(q.y)} rx={f1((40 + rnd(i) * 50) * q.s)} ry={f1((8 + rnd(i * 3) * 8) * q.s)} fill={P3.soilShade} opacity={0.3} />;
            })}
          </g>
          {/* light gravel + small stones */}
          {near0.flatMap((p, i) =>
            [0, 1, 2, 3].map((j) => {
              const o = (rnd(i * 3.1 + j * 7.7) * 2 - 1) * (TRAIL_HW - 6);
              const q = g2s(p.X - p.hz * o + p.hx * j * 12, p.Z + p.hx * o + p.hz * j * 12);
              const r = (0.9 + rnd(i * 5.3 + j) * 1.7) * q.s * 0.6;
              if (r < 0.35) return null;
              const d = rnd(i * 7.7 + j * 1.3) > 0.55;
              return <ellipse key={`${i}-${j}`} cx={f1(q.x)} cy={f1(q.y)} rx={f1(r * 1.5)} ry={f1(r * 0.75)} fill={d ? P3.gravelDark : P3.gravelLight} opacity={d ? 0.55 : 0.85} />;
            }),
          )}
          {near0.filter((_, i) => i % 5 === 2).map((p, i) => {
            const o = (rnd(i * 9.1) * 2 - 1) * (TRAIL_HW - 30);
            const q = g2s(p.X - p.hz * o, p.Z + p.hx * o);
            return <Stone key={`st${i}`} x={q.x} y={q.y} r={(2.5 + rnd(i * 2.2) * 3) * q.s * 0.6} />;
          })}
        </g>
        {/* grassy edges (a well-defined path) */}
        {trailCentre.filter((p) => p.L > -20 && p.L < 3200).flatMap((p, i) =>
          [1, -1].map((k) => {
            if (i % 2 && p.L > 1200) return null;
            const w = TRAIL_HW + 9 * Math.sin(p.L / 170 + k) + 5 * Math.sin(p.L / 53 + k * 2) + hash(i * 3.3 + k) * 10;
            const q = g2s(p.X - p.hz * w * k, p.Z + p.hx * w * k);
            if (k === -1 && p.L < 200) return null; // the near side at the road end stays open
            return <Tuft key={`e${i}${k}`} x={q.x} y={q.y + 2} h={(16 + rnd(i * 2.2 + k) * 18) * q.s} seed={i * 7 + k} dry={rnd(i * 5.5 + k) > 0.6} />;
          }),
        )}

        {/* THE ROAD (ends here) */}
        <path d={roadPath} fill={`url(#${id}-road)`} />
        <rect x={-20} y={ROAD_TOP} width={dirtX(ROAD_TOP) + 20} height={3} fill="#FFFFFF" opacity={0.1} />
        {/* crisp edge lines stop short of the end */}
        <path d={`M -20 ${ROAD_TOP + 9} L ${f1(dirtX(ROAD_TOP + 9) - 40)} ${ROAD_TOP + 9}`} stroke={P3.paint} strokeWidth={3.5} opacity={0.85} />
        <path d={`M -20 ${ROAD_BOT - 12} L ${f1(dirtX(ROAD_BOT - 12) - 70)} ${ROAD_BOT - 12}`} stroke={P3.paint} strokeWidth={5.5} opacity={0.85} />
        {/* subtle wheel-path sheen */}
        <rect x={-20} y={LANE_NEAR - 30} width={dirtX(LANE_NEAR) - 20} height={22} fill="#FFFFFF" opacity={0.03} />
        {/* the tarmac's broken end: thickness lip + crumbs on the dirt */}
        <path d={`M ${edgePts.join(' L ')}`} fill="none" stroke="#2C2E33" strokeWidth={3} strokeLinejoin="round" opacity={0.6} />
        <path d={`M ${edgePts.map((p) => p.replace(/^(\S+)/, (m) => f1(parseFloat(m) + 5))).join(' L ')}`} fill="none" stroke={P3.soilDeep} strokeWidth={4} opacity={0.35} />
        {Array.from({length: 22}).map((_, i) => {
          const y = ROAD_TOP + 8 + rnd(i * 4.4) * (ROAD_BOT - ROAD_TOP - 14);
          const x = dirtX(y) + 6 + rnd(i * 2.6) ** 2 * 60 * s(y);
          const r = (1.5 + rnd(i * 8.1) * 2.5) * s(y) * 0.6;
          return <path key={i} d={`M ${f1(x - r)} ${f1(y)} L ${f1(x - r * 0.3)} ${f1(y - r * 0.7)} L ${f1(x + r)} ${f1(y - r * 0.4)} L ${f1(x + r * 0.6)} ${f1(y + r * 0.3)} Z`} fill="#4A4D53" />;
        })}

        {/* end-of-road kerb stones + trail marker */}
        <g transform={`translate(${f1(kerbB.x)} ${f1(kerbB.y)}) scale(${kerbB.s.toFixed(3)})`}>
          <KerbStone />
        </g>
        <g transform={`translate(${f1(TRAIL_ENTRANCE.marker.x)} ${TRAIL_ENTRANCE.marker.y}) scale(${s(TRAIL_ENTRANCE.marker.y).toFixed(3)})`}>
          <TrailMarker />
        </g>

        {/* near verge: calm grass with soft value variation, a few tufts + tiny wildflowers */}
        <g filter={`url(#${id}-fg)`} opacity={0.5}>
          {Array.from({length: 10}).map((_, i) => {
            const y = 1500 + rnd(i * 4.7) * 400;
            return <ellipse key={i} cx={f1(rnd(i * 2.9) * W)} cy={f1(y)} rx={f1(120 + rnd(i) * 160)} ry={f1(14 + rnd(i * 3) * 16)} fill={i % 2 ? '#9BC468' : '#4F8236'} opacity={0.45} />;
          })}
        </g>
        {Array.from({length: 7}).flatMap((_, c) => {
          const cy = 1520 + rnd(c * 5.3) * 360;
          const cx = rnd(c * 7.9) * W;
          return Array.from({length: 4}).map((__, i) => (
            <circle key={`fl${c}-${i}`} cx={f1(cx + hash(c * 3 + i) * 26 * s(cy))} cy={f1(cy + hash(c * 7 + i) * 6 * s(cy))} r={f1((0.45 + rnd(c + i) * 0.35) * s(cy))} fill={i % 3 ? '#FFF6D6' : '#F4D35E'} opacity={0.9} />
          ));
        })}
        <GrassEdge x0={-10} x1={dirtX(ROAD_BOT) + 20} y={() => ROAD_BOT + 30} n={12} seed={77} h={22} />
        {Array.from({length: 26}).map((_, i) => {
          const y = 1520 + rnd(i * 3.3) ** 1.4 * 380;
          return <Tuft key={i} x={rnd(i * 6.1) * W} y={y} h={(20 + rnd(i * 2.2) * 18) * s(y) * 0.45} seed={i * 3 + 100} dry={rnd(i * 1.9) > 0.7} />;
        })}

        {children}

        {/* front kerb stone + foreground grass drawn over the riders */}
        <g transform={`translate(${f1(kerbF.x)} ${f1(kerbF.y)}) scale(${kerbF.s.toFixed(3)})`}>
          <KerbStone />
        </g>
        {foreground && (
          <g>
            <g filter={`url(#${id}-fg)`}>
              {Array.from({length: 9}).map((_, i) => (
                <Tuft key={i} x={-30 + i * 46 + hash(i) * 14} y={H + 20} h={150 + rnd(i * 4.1) * 90} seed={i * 7 + 300} color="#4E7E34" hi="#7FAE4E" />
              ))}
              {Array.from({length: 6}).map((_, i) => (
                <Tuft key={`r${i}`} x={W - 160 + i * 40 + hash(i * 3) * 12} y={H + 20} h={130 + rnd(i * 2.4) * 80} seed={i * 5 + 400} color="#4E7E34" hi="#7FAE4E" />
              ))}
            </g>
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
