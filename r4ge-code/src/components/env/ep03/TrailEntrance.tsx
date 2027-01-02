import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONTS} from '../../../brand/tokens';
import {hash} from '../../../lib/anim';
import {groundScale} from '../kit2';
import {PlainsHorizon} from '../kit2';
import {useSvgId} from '../common';
import {
  Banyan, BambooClump, CoconutPalm, FieldRows, H, KilnChimney, P3, PlainsSky, PowerPole, Shrub, Tuft, W, Wire, f1, mix, poleTips, rnd,
} from './kit3';
import {
  Cracks, GMap, GravelPaths, Pothole, PoleShadow, R3, RockPaths, RockSpec, Rut, TreeShadow, TuftPaths, Washboard, WornPaint, XY, bite, blob, crackD, gravelD, lineD,
  patchPts, polyD, rocksD, rutD, tuftsD, washboardD, wornLineD,
} from './rough';

/**
 * TRAIL ENTRANCE — Ep03 opening (the hook): the outskirts of Kolkata on a clear late morning.
 * v3 ("more bad roads, less solid surface"): a BROKEN VILLAGE ROAD (worn tarmac with potholes,
 * patch repairs, cracks, crumbling edges, gravel washed across the lane, red moorum shoulders)
 * runs left → right across the frame and gives way at a broken-tarmac lip; from there a rough but
 * rideable dry trail carries on (gravel bed, two wheel ruts, washboard ripples, embedded stones, a
 * dry rain channel) and bends gently away into the paddy country. Still clearly "the road ends,
 * the rough stuff starts". A small wooden TRAIL marker (fictional) and a pair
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
    <path d="M -5 0 L 5 0 L -52 7 L -64 6 Z" fill={R3.cut} opacity={0.22} />
    <ellipse cx={0} cy={1} rx={9} ry={2} fill={R3.cut} opacity={0.3} />
    <rect x={-5} y={-120} width={10} height={120} rx={1.5} fill="#7A5A3C" />
    <rect x={-5} y={-120} width={3.5} height={120} fill="#5A402A" opacity={0.6} />
    <rect x={3} y={-120} width={1.4} height={120} fill="#C9A27A" opacity={0.7} />
    <path d="M -1 -100 L 0 -60 M 2 -50 L 1 -14" stroke="#4A3424" strokeWidth={0.7} fill="none" opacity={0.6} />
    <g transform="translate(0 -112)">
      <path d="M -40 -26 L 34 -26 L 48 -13 L 34 0 L -40 0 Z" fill="#2F6B3C" />
      <path d="M -40 -26 L 34 -26 L 48 -13 L 34 0 L -40 0 Z" fill="none" stroke="#F4F1EA" strokeWidth={1.4} strokeLinejoin="round" transform="translate(1.2 0) scale(0.95)" />
      <path d="M -40 -4 L 34 -4 L 38 0 L -40 0 Z" fill="#000" opacity={0.18} />
      <text x={-3} y={-8} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={15} letterSpacing={1.5} fill="#F4F1EA">TRAIL</text>
    </g>
  </g>
);

/** Concrete kerb stone with black/white stripes, cm, base centre (0,0). */
const KerbStone: React.FC<{line?: number; chip?: boolean}> = ({line = 0, chip}) => (
  <g>
    {/* flat cut shadow to the left + contact */}
    <path d="M -14 0 L 12 0 L -22 5 L -46 4 Z" fill={R3.cut} opacity={0.24} />
    <ellipse cx={0} cy={0.8} rx={16} ry={2.2} fill={R3.cut} opacity={0.3} />
    <path d="M -14 0 L -12 -34 Q 0 -40 12 -34 L 14 0 Z" fill="#EDEDE8" stroke={line ? R3.rockLine : 'none'} strokeWidth={line} strokeLinejoin="round" />
    <path d="M -13.4 -9 L 13.4 -9 L 13.7 -2 L -13.7 -2 Z M -12.6 -24 L 12.6 -24 L 13 -16 L -13 -16 Z" fill="#1E2024" />
    <path d="M -14 0 L -12 -34 Q -7 -37 -3 -38 L -5 0 Z" fill={R3.cut} opacity={0.22} />
    <path d="M 9 -35 L 12 -34 L 13.6 -4 L 11 -4 Z" fill="#FFFFFF" opacity={0.5} />
    {/* weathering: dust at the foot, a chipped corner */}
    <path d="M -14 0 L -13.6 -6 Q 0 -3 13.6 -6 L 14 0 Z" fill="#B99870" opacity={0.55} />
    {chip && <path d="M 5 -37 L 12 -34 L 12.4 -27 Z" fill="#9A968C" />}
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

/* ------------------------------------------------------------------ ground maps + static dressing */

const ZC = 558; // mid-road depth, cm
const RHW = 128; // road half width, cm
/** road map: a = cm along the road from the VP line (the tarmac ends at EDGE_X), b = cm across (+ = toward the camera) */
const GR: GMap = (a, b) => g2s(a, ZC - b);
const trailAt = (L: number) => {
  const pts = trailCentre;
  let i = 1;
  while (i < pts.length - 1 && pts[i].L < L) i++;
  const p0 = pts[i - 1];
  const p1 = pts[i];
  const t = Math.max(0, Math.min(1, (L - p0.L) / Math.max(1e-6, p1.L - p0.L)));
  return {X: p0.X + (p1.X - p0.X) * t, Z: p0.Z + (p1.Z - p0.Z) * t, hx: p0.hx + (p1.hx - p0.hx) * t, hz: p0.hz + (p1.hz - p0.hz) * t};
};
/** trail map: a = cm along the trail from the tarmac's end, b = cm across it (+ = the camera side at the mouth) */
const GTR: GMap = (a, b) => {
  const p = trailAt(a);
  return g2s(p.X + p.hz * b, Math.max(120, p.Z - p.hx * b));
};
const span = (a: number, b: number, step: number) => {
  const n = Math.max(1, Math.ceil(Math.abs(b - a) / step));
  return Array.from({length: n + 1}, (_, i) => a + ((b - a) * i) / n);
};
const notch = (b: number, c: number, hw: number, depth: number) => (Math.abs(b - c) < hw ? depth * (1 - ((b - c) / hw) ** 2) : 0);
// crumbling road edges and the broken end (the lanes at b ≈ -24 / +91 keep an almost straight end)
const farB = (a: number) => -RHW + 3 * Math.sin(a / 31) + 2 * hash(Math.round(a / 8) * 0.71) + bite(a + 600, 85, 5, 15);
const nearB = (a: number) => RHW + 3 * Math.sin(a / 27 + 1) + 2 * hash(Math.round(a / 8) * 0.53 + 7) - bite(a + 600, 72, 9, 19);
const endA = (b: number) => EDGE_X - 1.5 - 3 * rnd(Math.round(b / 7) * 1.37) - notch(b, 28, 22, 27) - notch(b, -86, 15, 19) - (b > 110 ? (b - 110) * 1.4 : 0) - (b < -114 ? (-114 - b) * 1.1 : 0);
const chan = (L: number) => 124 - ((L - 250) / 330) * 252 + 9 * Math.sin(L / 38);

type Statics = {shoulders: React.ReactNode; trail: React.ReactNode; road: React.ReactNode; verge: React.ReactNode; farVerge: React.ReactNode};
let STATICS: Statics | null = null;
const buildStatics = (): Statics => {
  const A0 = -215;
  // ---------------- road outline
  const farE = span(A0, endA(-RHW) + 2, 8).map((a) => GR(a, farB(a)));
  const endE = span(-RHW + 2, RHW - 2, 6).map((b) => GR(endA(b), b));
  const nearE = span(endA(RHW) + 2, A0, 8).map((a) => GR(a, nearB(a)));
  const slab = polyD([...farE, ...endE, ...nearE]);
  const lip = polyD([...nearE, ...nearE.slice().reverse().map((p) => ({x: p.x, y: p.y + 4.6 * p.s}))]);
  const strip = (a0: number, a1: number, bA: (a: number) => number, bB: (a: number) => number, G: GMap = GR, step = 10) =>
    polyD([...span(a0, a1, step).map((a) => G(a, bA(a))), ...span(a1, a0, step).map((a) => G(a, bB(a)))]);
  const moor: [string, string, string] = ['#D9977A', '#B0694E', '#7E4632'];
  const tarG: [string, string, string] = [R3.tarBroken, R3.tarShade, R3.tarEdge];

  const shoulders = (
    <g>
      {/* red moorum shoulders: wide, rough, washed out toward the verge */}
      <path d={strip(A0, 232, (a) => farB(a) - 24 - 5 * Math.sin(a / 41), (a) => farB(a) + 8)} fill="#A66E52" />
      <path d={strip(A0, 232, (a) => farB(a) - 12, (a) => farB(a) - 5)} fill={P3.moorumLight} opacity={0.55} />
      <path d={strip(A0, 204, (a) => nearB(a) - 8, (a) => nearB(a) + (31 + 6 * Math.sin(a / 37 + 1) + 3 * Math.sin(a / 13)) * Math.min(1, (206 - a) / 40))} fill="#A66E52" />
      <path d={strip(A0, 170, (a) => nearB(a) + 9, (a) => nearB(a) + 19 + 3 * Math.sin(a / 23))} fill={P3.moorumLight} opacity={0.6} />
      <GravelPaths d={gravelD(GR, A0, 235, -RHW - 26, -RHW + 2, 150, 3, 0.7, 2)} fills={moor} />
      <GravelPaths d={gravelD(GR, A0, 200, RHW, RHW + 30, 190, 5, 0.6, 2)} fills={moor} />
      <path d={polyD(blob(GR, 60, RHW + 30, 150, 9, 41, 22, 0.1))} fill="#CDB98C" opacity={0.6} />
      <path d={polyD(blob(GR, -130, RHW + 26, 70, 7, 42, 18, 0.1))} fill="#CDB98C" opacity={0.6} />
    </g>
  );

  // ---------------- the trail beyond
  const rocks: (RockSpec & {s: number})[] = [];
  for (let i = 0; i < 30; i++) {
    const L = 20 + rnd(i * 3.7 + 1) ** 1.4 * 1500;
    const z = rnd(i * 5.3 + 2);
    const b = z < 0.4 ? 82 + rnd(i * 2.1) * 40 : z < 0.8 ? -(82 + rnd(i * 2.1) * 40) : hash(i * 1.9) * 18;
    const p = GTR(L, b);
    rocks.push({x: p.x, y: p.y, r: (3 + rnd(i * 7.1) ** 1.5 * 6) * p.s, seed: i * 2.3 + 5, s: p.s});
  }
  // a few loose ones just past the lip (clear of the two wheel lines)
  [[18, 30, 7], [34, -78, 6], [52, 126, 8], [70, 8, 5], [26, -118, 7]].forEach(([L, b, r], i) => {
    const p = GTR(L, b);
    rocks.push({x: p.x, y: p.y, r: r * p.s, seed: 40 + i, s: p.s});
  });
  rocks.sort((p, q) => p.y - q.y);
  const flat: string[] = [];
  const flatSh: string[] = [];
  for (let i = 0; i < 16; i++) {
    const L = 30 + rnd(i * 4.1 + 3) * 1200;
    const b = -108 + rnd(i * 6.7 + 1) * 216;
    const r = 4 + rnd(i * 2.9) * 6;
    flatSh.push(polyD(blob(GTR, L - 0.8, b + 1.6, r * 1.3, r * 0.9, i + 3, 9, 0.18)));
    flat.push(polyD(blob(GTR, L, b, r * 1.25, r * 0.85, i + 3, 9, 0.18)));
  }
  const tuftsG: {x: number; y: number; h: number; seed: number}[][] = [[], []];
  trailCentre
    .filter((p) => p.L > -20 && p.L < 3200)
    .forEach((p, i) =>
      [1, -1].forEach((k) => {
        if (i % 2 && p.L > 1200) return;
        if (k === -1 && p.L < 200) return; // the near side at the road end stays open
        const w = TRAIL_HW + 9 * Math.sin(p.L / 170 + k) + 5 * Math.sin(p.L / 53 + k * 2) + hash(i * 3.3 + k) * 10;
        const q = g2s(p.X - p.hz * w * k, p.Z + p.hx * w * k);
        tuftsG[rnd(i * 5.5 + k) > 0.55 ? 1 : 0].push({x: q.x, y: q.y + 2, h: (16 + rnd(i * 2.2 + k) * 18) * q.s, seed: i * 7 + k});
      }),
    );
  // dry grass crown between the wheel ruts
  for (let i = 0; i < 26; i++) {
    const L = 300 + rnd(i * 3.3 + 9) * 1900;
    const q = GTR(L, hash(i * 2.7) * 14);
    tuftsG[rnd(i * 1.7) > 0.3 ? 1 : 0].push({x: q.x, y: q.y, h: (7 + rnd(i * 4.9) * 8) * q.s, seed: i * 3 + 70});
  }
  const chanD = rutD(GTR, 250, 580, chan, 21, 7, 12);
  const trail = (
    <g>
      {/* packed / loose tone patches */}
      {Array.from({length: 9}).map((_, i) => {
        const L = 40 + rnd(i * 2.7 + 1) * 1500;
        return <path key={i} d={polyD(blob(GTR, L, -80 + rnd(i * 4.3) * 160, 70 + rnd(i) * 80, 20 + rnd(i * 3) * 18, i + 20, 14, 0.2))} fill={i % 3 ? P3.soilShade : '#EBD3A8'} opacity={i % 3 ? 0.22 : 0.45} />;
      })}
      {/* two worn wheel ruts: packed floor, shaded wall, lit lip (they soften with distance) */}
      {[-48, 48].map((o) => (
        <g key={o}>
          <path d={strip(-40, 6000, () => o - 15, () => o + 15, GTR, 60)} fill={R3.hardShade} opacity={0.26} />
          <Rut d={rutD(GTR, -30, 1500, o, 27, o, 30, false)} s={1.2} opacity={0.5} />
        </g>
      ))}
      {/* washboard: the classic ripples where the tarmac stops, and again further on */}
      <Washboard d={washboardD(GTR, 34, 236, -106, 106, 17, 3)} opacity={0.75} />
      <Washboard d={washboardD(GTR, 720, 900, -100, 100, 19, 8)} opacity={0.6} />
      {/* a dry rain channel cut across the trail by the monsoon (dry: gravel in its bed, no water) */}
      <path d={polyD(blob(GTR, 236, 150, 34, 42, 11, 14, 0.2))} fill="#CDB58A" />
      <path d={polyD(blob(GTR, 590, -146, 26, 30, 12, 12, 0.2))} fill="#CDB58A" opacity={0.9} />
      <Rut d={chanD} s={1.6} wall={R3.hardDeep} floor="#B08A5E" />
      <GravelPaths d={gravelD((u, v) => GTR(250 + u * 330, chan(250 + u * 330) + (v - 0.5) * 11), 0, 1, 0, 1, 80, 13, 0.9, 2.6)} />
      <GravelPaths d={gravelD(GTR, 205, 262, 124, 190, 60, 17, 0.9, 2.8)} />
      {/* small potholes / dips off the wheel lines */}
      <Pothole G={GTR} a={122} b={-84} w={44} d={34} seed={4} />
      <Pothole G={GTR} a={648} b={6} w={50} d={44} seed={6} />
      <Pothole G={GTR} a={392} b={-6} w={30} d={26} seed={9} />
      {/* embedded stones worn level with the surface */}
      <path d={flatSh.join(' ')} fill={R3.hardDeep} opacity={0.55} />
      <path d={flat.join(' ')} fill="#D9CDB6" />
      {/* gravel bed */}
      <GravelPaths d={gravelD(GTR, -10, 330, -122, 122, 460, 21, 0.8, 2.6)} />
      <GravelPaths d={gravelD(GTR, 330, 1000, -120, 120, 420, 22, 0.8, 2.6)} />
      <GravelPaths d={gravelD(GTR, 1000, 2600, -116, 116, 380, 23, 0.8, 2.6)} />
      <TuftPaths d={tuftsD(tuftsG[0])} />
      <TuftPaths d={tuftsD(tuftsG[1])} dry />
      <RockPaths d={rocksD(rocks.filter((r) => r.s <= 1.9))} />
      <RockPaths d={rocksD(rocks.filter((r) => r.s > 1.9))} line={0.9} />
    </g>
  );

  // ---------------- the broken road
  const cracks = [
    crackD(GR, -190, -6, 250, 0.03, 1),
    crackD(GR, -30, -122, 120, Math.PI / 2 - 0.15, 2),
    crackD(GR, 104, 4, 96, Math.PI / 2 + 0.2, 3),
    crackD(GR, -120, 122, 70, -Math.PI / 2 + 0.3, 4),
    crackD(GR, 40, 60, 80, 0.5, 5),
    // alligator cracking where the road is giving up
    ...[0, 1, 2, 3, 4, 5, 6].map((i) => crackD(GR, 150 + rnd(i * 2.3) * 50, -70 + rnd(i * 3.7) * 150, 26 + rnd(i) * 30, i * 0.9 + rnd(i * 5.1), 10 + i)),
    ...[0, 1, 2].map((i) => crackD(GR, 62 + hash(i) * 12, 30 + hash(i * 2) * 10, 40 + i * 10, i * 2.1 + 0.4, 20 + i)),
  ].join(' ');
  const chunks: string[] = [];
  const chunkSh: string[] = [];
  [[224, 30, 12, 8], [236, -30, 9, 6], [228, 96, 10, 7], [250, 60, 7, 5], [243, -84, 11, 7], [262, 10, 6, 5], [232, 122, 8, 5], [222, -112, 9, 6], [276, 84, 5, 4]].forEach(([a, b, ra, rb], i) => {
    const pts = blob(GR, a, b, ra, rb, i * 3.1 + 2, 5, 0.3);
    chunkSh.push(polyD(pts.map((p) => ({x: p.x - 1.5, y: p.y + 4}))));
    chunks.push(polyD(pts));
  });
  const patch1 = patchPts(GR, -96, 14, -112, -54, 1);
  const patch2 = patchPts(GR, 52, 146, 46, 86, 2);
  const patch3 = patchPts(GR, -168, -112, 34, 74, 3);
  const road = (
    <g>
      <path d={lip} fill={R3.tarEdge} />
      <path d={slab} fill={R3.tar} />
      <path d={strip(A0, EDGE_X - 30, () => -RHW + 6, () => -52)} fill="#FFFFFF" opacity={0.07} />
      <path d={strip(A0, EDGE_X - 34, () => 70, () => RHW - 8)} fill={R3.cut} opacity={0.07} />
      <path d={lineD(farE)} fill="none" stroke={R3.tarLight} strokeWidth={1.6} opacity={0.8} />
      <path d={lineD(nearE)} fill="none" stroke={R3.tarBroken} strokeWidth={2.4} opacity={0.8} />
      {/* bleached / stained patches, polished wheel paths */}
      {Array.from({length: 7}).map((_, i) => (
        <path key={i} d={polyD(blob(GR, -180 + rnd(i * 2.1 + 3) * 350, -100 + rnd(i * 3.7) * 200, 40 + rnd(i) * 60, 10 + rnd(i * 5) * 16, i + 30, 14, 0.2))} fill={i % 2 ? R3.tarLight : R3.tarShade} opacity={i % 2 ? 0.45 : 0.35} />
      ))}
      {[-24, 91].map((b) => (
        <path key={b} d={strip(A0, EDGE_X - 12, (a) => b - 15 + 2 * Math.sin(a / 40), (a) => b + 13 + 2 * Math.sin(a / 33 + 1))} fill={R3.tarShade} opacity={0.24} />
      ))}
      {/* patch repairs: two generations of bitumen */}
      <path d={polyD(patch1)} fill={R3.tarPatch} stroke={R3.tarEdge} strokeWidth={0.8} strokeOpacity={0.5} />
      <path d={lineD(patch1.slice(9, 15))} fill="none" stroke="#8D9094" strokeWidth={1.4} opacity={0.7} />
      <path d={polyD(patch2)} fill={R3.tarPatchOld} stroke={R3.tarEdge} strokeWidth={0.8} strokeOpacity={0.4} />
      <path d={polyD(patch3)} fill={R3.tarPatch} opacity={0.85} />
      {/* faded remains of the edge lines */}
      <WornPaint d={wornLineD(GR, A0, 150, -115, 5, 3, 16, 0.8)} opacity={0.6} />
      <WornPaint d={wornLineD(GR, A0, 110, 114, 5, 4, 16, 0.85)} opacity={0.6} />
      <Cracks d={cracks} s={1.3} />
      {/* potholes: down to the sub-base */}
      <Pothole G={GR} a={62} b={30} w={60} d={44} seed={2} ground="tar" />
      <Pothole G={GR} a={-74} b={115} w={40} d={20} seed={5} ground="tar" />
      <Pothole G={GR} a={158} b={-94} w={42} d={34} seed={8} ground="tar" />
      <Pothole G={GR} a={-150} b={-62} w={28} d={22} seed={3} ground="tar" crumbs={false} />
      {/* gravel + dust washed back across the lane from the trail */}
      <path d={polyD(blob(GR, 188, 40, 40, 84, 7, 16, 0.22))} fill={R3.tarDust} opacity={0.5} />
      <path d={polyD(blob(GR, 136, 88, 76, 32, 8, 16, 0.22))} fill={R3.tarDust} opacity={0.42} />
      <path d={polyD(blob(GR, 60, 104, 64, 17, 9, 14, 0.22))} fill={R3.tarDust} opacity={0.34} />
      <path d={polyD(blob(GR, -120, 116, 90, 9, 10, 14, 0.2))} fill={R3.tarDust} opacity={0.4} />
      <GravelPaths d={gravelD(GR, 118, EDGE_X - 4, -120, 124, 210, 31, 0.6, 1.9)} />
      <GravelPaths d={gravelD(GR, 10, 124, 56, 124, 80, 32, 0.6, 1.7)} />
      <GravelPaths d={gravelD(GR, A0, 200, RHW - 16, RHW + 2, 130, 33, 0.7, 1.9)} fills={moor} />
      {/* the broken-tarmac lip: thickness shadow on the dirt, crumbled rim, slabs broken off */}
      <path d={lineD(endE.map((p) => ({x: p.x + 5, y: p.y + 1.5})))} fill="none" stroke={R3.hardDeep} strokeWidth={6} strokeLinejoin="round" opacity={0.4} />
      <path d={lineD(endE.map((p) => ({x: p.x + 1.6, y: p.y + 0.6})))} fill="none" stroke={R3.tarEdge} strokeWidth={3.6} strokeLinejoin="round" />
      <path d={lineD(endE)} fill="none" stroke={R3.tarBroken} strokeWidth={1.4} strokeLinejoin="round" />
      <path d={chunkSh.join(' ')} fill={R3.tarEdge} />
      <path d={chunks.join(' ')} fill={R3.tar} stroke={R3.rockLine} strokeWidth={0.7} strokeOpacity={0.6} />
      <GravelPaths d={gravelD(GR, EDGE_X - 2, 292, -124, 126, 90, 35, 0.9, 3)} fills={tarG} />
    </g>
  );

  // ---------------- verges (dust-coloured, patchy grass)
  const vt: {x: number; y: number; h: number; seed: number}[][] = [[], []];
  for (let i = 0; i < 46; i++) {
    const y = 1500 + rnd(i * 3.3) ** 1.3 * 400;
    vt[rnd(i * 1.9) > 0.5 ? 1 : 0].push({x: rnd(i * 6.1) * W, y, h: (20 + rnd(i * 2.2) * 18) * scaleAt(y) * 0.45, seed: i * 3 + 100});
  }
  for (let i = 0; i < 14; i++) {
    const a = A0 + 20 + (i / 13) * 420 + hash(i) * 12;
    const p = GR(a, nearB(a) + 44 + rnd(i * 3.1) * 12);
    vt[rnd(i * 5.5) > 0.5 ? 1 : 0].push({x: p.x, y: p.y, h: (9 + rnd(i * 2.2) * 9) * p.s, seed: i + 77});
  }
  const vstones: RockSpec[] = [];
  for (let i = 0; i < 9; i++) {
    const y = 1492 + rnd(i * 4.7 + 1) ** 1.2 * 300;
    vstones.push({x: 30 + rnd(i * 7.3) * (W - 60), y, r: (2.6 + rnd(i * 2.9) * 3.4) * scaleAt(y), seed: i + 60});
  }
  vstones.sort((p, q) => p.y - q.y);
  const dustEdge = (x: number) => 1532 + 16 * Math.sin(x / 130) + 9 * Math.sin(x / 47 + 1) + 5 * Math.sin(x / 19);
  const verge = (
    <g>
      {/* dusty ground beside the road, worn bare by parked bikes and feet */}
      <path d={`M -20 ${ROAD_BOT + 20} L ${W + 20} ${ROAD_BOT + 20} ${span(W + 20, -20, 40).map((x) => `L ${f1(x)} ${f1(dustEdge(x))}`).join(' ')} Z`} fill="#CDB98C" />
      <path d={`M -20 ${ROAD_BOT + 20} L ${W + 20} ${ROAD_BOT + 20} ${span(W + 20, -20, 40).map((x) => `L ${f1(x)} ${f1(dustEdge(x + 70) - 26)}`).join(' ')} Z`} fill="#D9C79C" opacity={0.7} />
      {Array.from({length: 12}).map((_, i) => {
        const y = 1540 + rnd(i * 4.7) * 330;
        const x = rnd(i * 2.9) * W;
        const k = scaleAt(y);
        const pts = Array.from({length: 26}, (__, j) => {
          const t = (j / 26) * Math.PI * 2;
          const r = 1 + 0.1 * Math.sin(t * 3 + i) + 0.06 * Math.sin(t * 7 + i * 2);
          return {x: x + (50 + rnd(i) * 70) * k * r * Math.cos(t), y: y + (6 + rnd(i * 3) * 6) * k * r * Math.sin(t)};
        });
        return <path key={i} d={polyD(pts)} fill={i % 3 ? '#C4BA84' : '#4F8236'} opacity={i % 3 ? 0.4 : 0.22} />;
      })}
      <GravelPaths d={gravelD((u, v) => ({x: u * W, y: ROAD_BOT + 30 + v * v * 330, s: scaleAt(ROAD_BOT + 30 + v * v * 330)}), 0, 1, 0, 1, 330, 51, 0.5, 1.5, 0.5, {maxPx: 5})} />
      <TuftPaths d={tuftsD(vt[0])} />
      <TuftPaths d={tuftsD(vt[1])} dry />
      <RockPaths d={rocksD(vstones)} line={0.9} />
    </g>
  );
  const farVerge = (
    <g>
      {/* worn, dusty strip along the far shoulder */}
      <path d={`M -20 ${ROAD_TOP - 13} ${span(-20, W + 20, 40).map((x) => `L ${f1(x)} ${f1(ROAD_TOP - 30 - 6 * Math.sin(x / 90) - 4 * Math.sin(x / 31))}`).join(' ')} L ${W + 20} ${ROAD_TOP - 13} Z`} fill="#C3B684" opacity={0.75} />
    </g>
  );
  return {shoulders, trail, road, verge, farVerge};
};

export const TrailEntrance: React.FC<{frame: number; children?: React.ReactNode; /** extra layer drawn above children (foreground grass) */ foreground?: boolean}> = ({
  frame, children, foreground = true,
}) => {
  const id = useSvgId('te');
  const s = scaleAt;
  const ST = (STATICS ??= buildStatics());
  // trail outline from the ground-plane centre line (true perspective)
  const side = (k: number, extra = 0) =>
    trailCentre.map((p) => {
      const w = TRAIL_HW + extra + 9 * Math.sin(p.L / 170 + k) + 5 * Math.sin(p.L / 53 + k * 2);
      return g2s(p.X - p.hz * w * k, p.Z + p.hx * w * k);
    });
  const poly = (a: {x: number; y: number}[], b: {x: number; y: number}[]) =>
    `M ${a.map((p) => `${f1(p.x)} ${f1(p.y)}`).join(' L ')} L ${b.slice().reverse().map((p) => `${f1(p.x)} ${f1(p.y)}`).join(' L ')} Z`;
  const trailPath = poly(side(1), side(-1));
  const shoulderPath = poly(side(1, 34), side(-1, 34));
  const vergePath = poly(side(1, 70), side(-1, 70));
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
          <linearGradient id={`${id}-dirt`} x1={0} y1={1100} x2={0} y2={ROAD_BOT} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={mix(P3.soilLight, P3.haze, 0.25)} />
            <stop offset={0.5} stopColor={P3.soilLight} />
            <stop offset={1} stopColor={P3.soil} />
          </linearGradient>
          <filter id={`${id}-fg`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={5} />
          </filter>
        </defs>

        {/* BACKGROUND: sky + far plains (hazy, no outlines) */}
        <PlainsSky id={id} horizon={HORIZON} frame={frame} sunX={830} sunY={230} />
        <KilnChimney id={id} x={790} y={HORIZON + 8} h={175} frame={frame} haze={0.5} />
        <PlainsHorizon horizon={HORIZON} seed={4} palms={0.5} />
        <FieldRows y0={HORIZON + 24} y1={1190} rows={4} seed={8} stubbleShare={0.5} />

        {/* MIDGROUND: hut, straw stacks, palms, bamboo, the banyan (each with a flat cut shadow) */}
        <CoconutPalm x={470} y={985} h={250} seed={21} haze={0.35} />
        <CoconutPalm x={520} y={990} h={210} seed={27} haze={0.38} kind="toddy" />
        <TreeShadow x={830} y={1005} w={150} h={9} seed={3} opacity={0.14} />
        <Hut x={790} y={1004} w={110} />
        <StrawStack x={940} y={1010} h={64} seed={2} haze={0.3} />
        <StrawStack x={976} y={1014} h={52} seed={5} haze={0.3} />
        <CoconutPalm x={1040} y={1000} h={330} seed={33} haze={0.28} />
        <TreeShadow x={1010} y={1072} w={220} h={16} seed={4} opacity={0.17} />
        <BambooClump x={1010} y={1070} s={250} seed={9} haze={0.16} />
        <TreeShadow x={190} y={1052} w={430} h={24} seed={2} opacity={0.16} />
        <Banyan x={150} y={1050} size={560} seed={14} haze={0.18} />
        <TreeShadow x={10} y={1072} w={170} h={14} seed={6} opacity={0.16} />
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
          <g key={i}>
            <PoleShadow x={p.x} y={p.y} h={p.h * 0.34} w={8} opacity={0.16} slope={0.12} />
            <PowerPole x={p.x} y={p.y} h={p.h} haze={0.15} />
          </g>
        ))}

        {/* FOREGROUND GROUND: grass verge */}
        <rect x={-20} y={1150} width={W + 40} height={H - 1150} fill={`url(#${id}-verge)`} />
        {/* gentle field edge behind the road */}
        <path d={`M -20 1150 L ${W + 20} 1150 L ${W + 20} 1168 Q 600 1176 -20 1166 Z`} fill="#000" opacity={0.05} />
        {ST.farVerge}
        <Shrub x={450} y={1208} w={120} seed={3} haze={0.05} flowers />
        <Shrub x={60} y={1214} w={150} seed={8} haze={0.04} />
        <Shrub x={1050} y={1236} w={130} seed={12} haze={0.04} flowers />
        <path d={vergePath} fill="#86B055" />
        {ST.verge}
        {ST.shoulders}

        {/* THE TRAIL: dusty shoulder, gravel bed and its dressing */}
        <path d={shoulderPath} fill="#CDB58A" />
        <path d={trailPath} fill={`url(#${id}-dirt)`} />
        {ST.trail}

        {/* THE BROKEN ROAD (ends here) */}
        {ST.road}

        {/* end-of-road kerb stones + trail marker */}
        <g transform={`translate(${f1(kerbB.x)} ${f1(kerbB.y)}) scale(${kerbB.s.toFixed(3)})`}>
          <KerbStone chip />
        </g>
        <g transform={`translate(${f1(TRAIL_ENTRANCE.marker.x)} ${TRAIL_ENTRANCE.marker.y}) scale(${s(TRAIL_ENTRANCE.marker.y).toFixed(3)})`}>
          <TrailMarker />
        </g>

        {/* tiny wildflowers in the near grass */}
        {Array.from({length: 7}).flatMap((_, c) => {
          const cy = 1600 + rnd(c * 5.3) * 280;
          const cx = rnd(c * 7.9) * W;
          return Array.from({length: 4}).map((__, i) => (
            <circle key={`fl${c}-${i}`} cx={f1(cx + hash(c * 3 + i) * 26 * s(cy))} cy={f1(cy + hash(c * 7 + i) * 6 * s(cy))} r={f1((0.45 + rnd(c + i) * 0.35) * s(cy))} fill={i % 3 ? '#FFF6D6' : '#F4D35E'} opacity={0.9} />
          ));
        })}

        {children}

        {/* front kerb stone (near object: thin contour) + foreground grass drawn over the riders */}
        <g transform={`translate(${f1(kerbF.x)} ${f1(kerbF.y)}) scale(${kerbF.s.toFixed(3)})`}>
          <KerbStone line={0.45} />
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
