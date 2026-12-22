import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONTS} from '../../../brand/tokens';
import {hash} from '../../../lib/anim';
import {PlainsHorizon, groundScale} from '../kit2';
import {useSvgId} from '../common';
import {
  Banyan, BambooClump, CoconutPalm, FieldRows, H, KilnChimney, Neem, P3, PlainsSky, PowerPole, Shrub, Tuft, W, Wire, f1, mix, poleTips, rnd,
} from './kit3';
import {
  Cracks, GMap, GravelPaths, Pothole, PoleShadow, R3, RockPaths, RockSpec, TreeShadow, TuftPaths, WornPaint, bite, blob, crackD, gravelD, lineD, patchPts,
  polyD, rocksD, tuftsD, wornCrossD, wornLineD,
} from './rough';

/**
 * PRACTICE GROUND — the permitted, open, traffic-free training area on the edge of the fields.
 * v3 ("more bad roads, less solid surface"): the whole ground is HARD-PACKED DIRT + GRAVEL.
 * Left (`focus='paved'`): the firmest zone, an old weathered concrete hardstanding: cracked slabs
 * with dirt-filled joints, bitumen patch repairs, spalled corners, a crumbling edge, gravel and
 * dust blown over it, faded / chipped paint (start line, stop box, lane guides). Right: firm, dry,
 * level dirt (#C49A6C soil), rougher than before: gravel, tread-marked practice loops, small
 * stones, dry cracks, tufts. Still flat and firm: this is where beginners practise. Behind: a
 * bamboo post-and-rail fence, a small tin shade shelter with a bench, a PRACTICE AREA board,
 * a banyan, bamboo clumps, palms, a power line and the far brick-kiln chimney over the plains.
 *
 * WORLD px space is wider than the frame (x ≈ -200 … 2000). `focus` pans the camera:
 *   'paved' → frame shows world x 0…1080, 'both' → 360…1440 (boundary near centre),
 *   'dirt' → 720…1800. `pan` (px) overrides it for animated pans.
 * Children are drawn INSIDE the panned group, so place them in WORLD px (= screen px + pan).
 * Far layers pan less (parallax). Depth like RestArea: things on the ground at y use scaleAt(y).
 */
const HORIZON = 860;
const CAM_H = 300;
const scaleAt = groundScale(HORIZON, CAM_H);
const VPX = 820; // world x of the vanishing point
const F = 1000; // focal (px) used for depth steps: Z(cm) = F / scaleAt(y)
const BOUND_X = 30; // lateral (cm) of the pad / dirt boundary relative to the VP
const BACK_Y = 1062; // back edge of the training ground (fence line ≈ 1040)
const FENCE_Y = 1046;
const LANE_FAR = 1226;
const LANE_NEAR = 1394;
const START_X = -380;
const STOP_X0 = -170;
const STOP_X1 = -50;

/** screen y of a ground point at depth Z (cm) */
const yAtZ = (Z: number) => HORIZON + (F * CAM_H) / Z;
/** world x of a ground point at lateral X (cm from the VP line) seen at screen y */
const xAt = (X: number, y: number) => VPX + X * scaleAt(y);
const boundaryX = (y: number) => xAt(BOUND_X, y);

const PAN = {paved: 0, both: 360, dirt: 720} as const;
export type PracticeFocus = keyof typeof PAN;

const slot = (x: number, y: number) => ({x, y, s: scaleAt(y)});

export const PRACTICE = {
  horizonY: HORIZON,
  camH: CAM_H,
  /** px per cm for something standing on the ground at screen y */
  scaleAt,
  /** pan offset (px) for each focus; world x = screen x + pan */
  pan: PAN,
  /** back edge of the usable ground / fence base, px */
  backY: BACK_Y,
  fenceY: FENCE_Y,
  /** world x of the pad / dirt boundary at ground line y (pad is LEFT of it, dirt RIGHT) */
  boundaryX,
  /** lateral (cm) → world x at ground line y, and depth helpers for perspective-correct placement */
  xAt,
  yAtZ,
  vanishingX: VPX,
  pad: {x0: -200, backY: BACK_Y, boundaryX},
  dirt: {backY: BACK_Y, boundaryX, x1: 2000},
  /** painted practice lane on the pad, running left → right like the side-view demos (world px):
   *  edge lines at yFar / yNear, start line at lateral startX, stop box between stopX0..stopX1
   *  (lateral cm; screen x at a ground line y = xAt(X, y)). Bikes ride the lane at rideY. */
  lane: {yFar: LANE_FAR, yNear: LANE_NEAR, rideY: (LANE_FAR + LANE_NEAR) / 2, startX: START_X, stopX0: STOP_X0, stopX1: STOP_X1},
  /** parked lineup of 4 bikes (rear-axle ground point, facing right), back → front (draw in this
   *  order); echelon across the pad/dirt boundary, framed for focus 'both'. */
  bikeSlots: [slot(1250, 1196), slot(1030, 1286), slot(770, 1376), slot(480, 1466)],
  /** standing riders (front view, origin between the feet), world px */
  riderSlots: [slot(470, 1560), slot(690, 1600), slot(930, 1560), slot(1150, 1600), slot(1330, 1540), slot(250, 1520)],
  /** a riding line on the pad (e.g. the Creator's slow U-turn) and one on the dirt, world px */
  padRideY: (LANE_FAR + LANE_NEAR) / 2,
  dirtRideY: 1330,
} as const;

/** Bamboo post-and-rail fence segment along y (px), world x0..x1, post height h (px). */
const Fence: React.FC<{x0: number; x1: number; y: number; h: number}> = ({x0, x1, y, h}) => {
  const posts: number[] = [];
  for (let x = x0; x <= x1; x += 120) posts.push(x);
  const c = '#B89A62';
  const cs = '#8A7044';
  return (
    <g>
      {/* flat cut shadow of the rails + posts on the ground */}
      <rect x={x0} y={f1(y + 1)} width={x1 - x0} height={4.5} fill={R3.cut} opacity={0.2} />
      <path d={posts.map((x) => `M ${f1(x - 3.5)} ${f1(y + 1)} L ${f1(x + 3.5)} ${f1(y + 1)} L ${f1(x - 20)} ${f1(y + 9)} L ${f1(x - 28)} ${f1(y + 9)} Z`).join(' ')} fill={R3.cut} opacity={0.2} />
      {[0.35, 0.7].map((t) => (
        <g key={t}>
          <rect x={x0} y={f1(y - h * t - 3)} width={x1 - x0} height={5} rx={2.5} fill={c} />
          <rect x={x0} y={f1(y - h * t + 0.5)} width={x1 - x0} height={1.5} fill={cs} opacity={0.6} />
        </g>
      ))}
      {posts.map((x, i) => (
        <g key={x}>
          <rect x={f1(x - 3.5 + hash(i) * 2)} y={f1(y - h - 4 * rnd(i))} width={7} height={f1(h + 4 * rnd(i))} rx={2} fill={c} />
          <rect x={f1(x - 3.5 + hash(i) * 2)} y={f1(y - h - 4 * rnd(i))} width={2.5} height={f1(h + 4 * rnd(i))} fill={cs} opacity={0.7} />
          <rect x={f1(x + 2 + hash(i) * 2)} y={f1(y - h - 4 * rnd(i))} width={1.1} height={f1(h + 4 * rnd(i))} fill="#E6D2A0" opacity={0.7} />
          {[0.35, 0.7].map((t) => (
            <rect key={t} x={f1(x - 4.5 + hash(i) * 2)} y={f1(y - h * t - 4)} width={9} height={2} fill={cs} opacity={0.7} />
          ))}
        </g>
      ))}
    </g>
  );
};

/** Open tin-roof shade shelter with a bench, cm units, ground-left corner (0,0), ≈ 420 × 260 cm. */
const Shelter: React.FC = () => {
  const post = '#6A5A48';
  return (
    <g>
      {/* flat cut shadow of the roof, falling toward the lower left */}
      <path d="M -150 34 L 330 34 L 452 6 L -30 6 Z" fill={R3.cut} opacity={0.2} />
      <rect x={0} y={-6} width={420} height={10} fill="#BDB6A8" />
      <rect x={0} y={2} width={420} height={2.4} fill={R3.cut} opacity={0.3} />
      {/* back posts */}
      {[30, 390].map((x) => (
        <rect key={x} x={x - 4} y={-236} width={8} height={236} fill={mix(post, '#000000', 0.2)} />
      ))}
      {/* bench + jerry can + helmet shelf */}
      <rect x={70} y={-48} width={220} height={8} rx={2} fill="#9A6A44" />
      <rect x={70} y={-48} width={220} height={2.5} fill="#FFFFFF" opacity={0.2} />
      {[82, 272].map((x) => (
        <rect key={x} x={x} y={-40} width={6} height={40} fill="#6A4630" />
      ))}
      <g transform="translate(330 0)">
        <rect x={-14} y={-38} width={28} height={38} rx={3} fill="#2E7D4F" />
        <rect x={-14} y={-38} width={9} height={38} rx={2} fill="#000" opacity={0.15} />
        <rect x={-6} y={-46} width={12} height={9} rx={2} fill="#245F3C" />
      </g>
      <rect x={100} y={-128} width={180} height={6} fill="#7A5A3C" />
      {[130, 180, 230].map((x, i) => (
        <g key={x} transform={`translate(${x} -128)`}>
          <path d="M -13 0 Q -14 -24 0 -26 Q 14 -24 13 0 Z" fill={['#E8E6E0', '#3A3D44', '#C33A2E'][i]} />
          <path d="M 0 -14 L 12 -14 L 12 -6 L 2 -6 Z" fill="#2A2E36" opacity={0.85} />
        </g>
      ))}
      {/* tin roof */}
      <path d="M -20 -250 L 440 -250 L 452 -232 L -32 -232 Z" fill="#9AA6B0" />
      <path d="M -10 -268 L 430 -268 L 440 -250 L -20 -250 Z" fill="#7A8690" />
      {Array.from({length: 24}).map((_, i) => (
        <rect key={i} x={-26 + i * 20} y={-250} width={7} height={18} fill="#FFFFFF" opacity={0.18} />
      ))}
      <rect x={-32} y={-234} width={484} height={4} fill="#000" opacity={0.18} />
      {/* front posts */}
      {[0, 420].map((x) => (
        <g key={x}>
          <rect x={x - 5} y={-232} width={10} height={232} fill={post} />
          <rect x={x + 1} y={-232} width={3} height={232} fill="#FFFFFF" opacity={0.15} />
        </g>
      ))}
    </g>
  );
};

/** PRACTICE AREA board on two posts (fictional, bilingual-free), cm, base centre (0,0). */
const Board: React.FC = () => (
  <g>
    {[-52, 52].map((x) => (
      <g key={x}>
        <path d={`M ${x - 3} 0 L ${x + 3} 0 L ${x - 60} 9 L ${x - 68} 8 Z`} fill={R3.cut} opacity={0.2} />
        <rect x={x - 3} y={-150} width={6} height={150} fill="#C3CAD0" />
        <rect x={x - 3} y={-150} width={2} height={150} fill="#8C949A" opacity={0.7} />
      </g>
    ))}
    <path d="M -74 -138 L 74 -138 L 70 -132 L -70 -132 Z" fill={R3.cut} opacity={0.3} />
    <rect x={-74} y={-196} width={148} height={58} rx={5} fill="#1F5E3A" />
    <rect x={-70} y={-192} width={140} height={50} rx={3} fill="none" stroke="#F4F1EA" strokeWidth={1.6} />
    <text x={0} y={-170} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={16} letterSpacing={1} fill="#F4F1EA">PRACTICE</text>
    <text x={0} y={-151} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={16} letterSpacing={1} fill="#F4F1EA">AREA</text>
  </g>
);


/* ------------------------------------------------------------------ ground maps + static dressing */

/** depth (cm) of the lane's ride line; GP's b axis is measured from it toward the camera */
const ZL = (F * CAM_H) / ((LANE_FAR + LANE_NEAR) / 2 - HORIZON);
/** ground point at lateral X (cm from the VP line), depth Z (cm) → world px */
const GZ = (X: number, Z: number) => {
  const y = yAtZ(Math.max(140, Z));
  const s = scaleAt(y);
  return {x: VPX + X * s, y, s};
};
/** ground map for the rough kit: a = lateral cm (the lane's direction of travel), b = cm toward the camera from the ride line */
const GP: GMap = (a, b) => GZ(a, ZL - b);
const bOfY = (y: number) => ZL - (F * CAM_H) / (y - HORIZON);
const span = (a: number, b: number, step: number) => {
  const n = Math.max(1, Math.ceil(Math.abs(b - a) / step));
  return Array.from({length: n + 1}, (_, i) => a + ((b - a) * i) / n);
};

// the old hardstanding: ragged outline in ground cm (back / dirt side / front)
const Z_BACK = 1400;
const Z_FRONT = 350;
const X_LEFT = -2100;
const SLAB = 350;
const zBack = (X: number) => Z_BACK + 10 * Math.sin(X / 90) - bite(X + 3000, 150, 3, 30);
const zFront = (X: number) => Z_FRONT + 6 * Math.sin(X / 70) + bite(X + 3000, 95, 7, 20);
const xEdge = (Z: number) => BOUND_X - 6 + 5 * Math.sin(Z / 47) + 3 * hash(Math.round(Z / 9) * 0.77) - bite(Z, 105, 5, 26) - (Z < 540 ? (540 - Z) * 0.85 : 0);
const LANE_B0 = bOfY(LANE_FAR);
const LANE_B1 = bOfY(LANE_NEAR);

type GroundStatics = {dirt: React.ReactNode; padD: string; faceD: string; pad: React.ReactNode; over: React.ReactNode};
const GROUND: Record<string, GroundStatics> = {};
const buildGround = (marks: boolean, tracks: boolean): GroundStatics => {
  const s = scaleAt;
  const quad = (Xa: number, Xb: number, Za: number, Zb: number) => polyD([GZ(Xa, Za), GZ(Xb, Za), GZ(Xb, Zb), GZ(Xa, Zb)]);
  // screen-uniform scatter maps: a = 0..1 across a world-px range, b = 0..1 down the ground
  const scat = (x0: (y: number) => number, x1: (y: number) => number, y0: number, y1: number, pow = 1): GMap => (u, t) => {
    const y = y0 + t ** pow * (y1 - y0);
    return {x: x0(y) + u * (x1(y) - x0(y)), y, s: s(y)};
  };

  /* ---------------- DIRT: hard-packed, gravelly, dry ---------------- */
  const DX0 = (y: number) => boundaryX(y) - 40 * s(y);
  const DX1 = () => 2300;
  const tones: React.ReactNode[] = [];
  for (let i = 0; i < 26; i++) {
    const y = BACK_Y + 26 + rnd(i * 3.7) ** 1.3 * (H - BACK_Y - 40);
    const x = -380 + rnd(i * 2.1 + 5) * 2650;
    const sc = s(y);
    const rx = (60 + rnd(i) * 110) * sc;
    const ry = (7 + rnd(i * 5) * 9) * sc;
    const pts = Array.from({length: 22}, (_, j) => {
      const t = (j / 22) * Math.PI * 2;
      const r = 1 + 0.12 * Math.sin(t * 3 + i) + 0.07 * Math.sin(t * 5 + i * 2.3);
      return {x: x + rx * r * Math.cos(t), y: y + ry * r * Math.sin(t)};
    });
    tones.push(<path key={i} d={polyD(pts)} fill={i % 3 ? R3.hardShade : R3.hardLight} opacity={i % 3 ? 0.2 : 0.5} />);
  }
  // dry shrinkage cracks in a few sun-baked patches
  const dry: string[] = [];
  [[330, -260, 3], [560, 90, 5], [820, -120, 7], [1250, 40, 9], [170, 160, 11], [1500, -330, 13]].forEach(([X, b, sd]) => {
    for (let k = 0; k < 5; k++) dry.push(crackD(GP, X + hash(sd + k) * 40, b + hash(sd * 2 + k) * 22, 34 + rnd(sd + k) * 40, k * 1.3 + rnd(sd * 3 + k), sd * 10 + k));
  });
  // tread-marked practice loops (someone has been doing wide turns and a figure of eight here)
  const loops = tracks
    ? [0, 1, 2].map((i) => {
        const cx = boundaryX(1300) + 520 + i * 44 + (i === 2 ? 330 : 0);
        const cy = 1290 + i * 6 + (i === 2 ? 120 : 0);
        const rx = (i === 2 ? 250 : 360) + i * 30;
        const ry = (i === 2 ? 62 : 70) + i * 6;
        return (
          <g key={i}>
            <ellipse cx={f1(cx)} cy={f1(cy)} rx={rx} ry={ry} fill="none" stroke={R3.hardShade} strokeWidth={i === 2 ? 9 : 7} opacity={0.3} />
            <ellipse cx={f1(cx)} cy={f1(cy)} rx={rx} ry={ry} fill="none" stroke={R3.hardDeep} strokeWidth={i === 2 ? 9 : 7} strokeDasharray="3 6" opacity={0.22} />
            <ellipse cx={f1(cx - 1.5)} cy={f1(cy + 2.5)} rx={rx} ry={ry} fill="none" stroke="#EBD3A8" strokeWidth={1.6} opacity={0.5} />
          </g>
        );
      })
    : null;
  const stones: (RockSpec & {s: number})[] = [];
  for (let i = 0; i < 34; i++) {
    const y = BACK_Y + 30 + rnd(i * 7.7) ** 1.2 * (H - BACK_Y - 50);
    const x = boundaryX(y) + 40 + rnd(i * 3.9) * 1250;
    stones.push({x, y, r: (3 + rnd(i * 2.4) ** 1.6 * 5) * s(y), seed: i * 1.9 + 3, s: s(y)});
  }
  // a few on the bare ground in front of the hardstanding
  for (let i = 0; i < 8; i++) {
    const y = 1770 + rnd(i * 5.3) * 130;
    stones.push({x: -360 + rnd(i * 9.1) * (boundaryX(y) + 300), y, r: (3 + rnd(i * 3.3) * 4) * s(y), seed: i + 80, s: s(y)});
  }
  stones.sort((p, q) => p.y - q.y);
  const tufts: {x: number; y: number; h: number; seed: number}[][] = [[], []];
  for (let i = 0; i < 44; i++) {
    const y = BACK_Y + 10 + rnd(i * 5.1) ** 1.6 * (H - BACK_Y - 20);
    const x = boundaryX(y) + 30 + rnd(i * 8.3) ** 0.7 * 1250;
    tufts[rnd(i * 1.3) > 0.45 ? 1 : 0].push({x, y, h: (14 + rnd(i * 2.9) * 12) * s(y) * 0.9, seed: i * 3 + 50});
  }
  for (let i = 0; i < 12; i++) {
    const y = 1750 + rnd(i * 4.3) * 150;
    tufts[rnd(i * 2.3) > 0.4 ? 1 : 0].push({x: -380 + rnd(i * 6.7) * (boundaryX(y) + 360), y, h: (12 + rnd(i * 2.9) * 12) * s(y) * 0.9, seed: i * 3 + 150});
  }
  // fence-foot grass
  for (let i = 0; i < 46; i++) tufts[rnd(i * 3.3) > 0.6 ? 1 : 0].push({x: -380 + rnd(i * 2.3) * 2650, y: BACK_Y - 3 + rnd(i * 4.1) * 7, h: 10 + rnd(i * 1.7) * 9, seed: i + 9});
  const dirt = (
    <g>
      {/* worn, dusty strip at the foot of the fence */}
      <path d={`M -400 ${BACK_Y + 2} ${span(-400, 2300, 45).map((x) => `L ${f1(x)} ${f1(BACK_Y - 15 - 3 * Math.sin(x / 70) - 2 * Math.sin(x / 23))}`).join(' ')} L 2300 ${BACK_Y + 2} Z`} fill="#C8B88A" opacity={0.8} />
      {tones}
      {loops}
      <Cracks d={dry.join(' ')} s={1.1} color={R3.hardDeep} lit="#EBD3A8" opacity={0.55} />
      {/* compacted riding line across the dirt + old straight tread marks */}
      <path d={quad(BOUND_X + 30, 2400, ZL + 16, ZL - 16)} fill={R3.hardLight} opacity={0.35} />
      <WornPaint d={wornLineD(GP, BOUND_X + 60, 1500, -7, 5, 61, 7, 0.5)} color={R3.hardDeep} opacity={0.3} />
      <WornPaint d={wornLineD(GP, BOUND_X + 90, 1300, 62, 5, 67, 7, 0.6)} color={R3.hardDeep} opacity={0.22} />
      {/* gravel: a general bed, heavier windrows near the fence and the hardstanding's edge */}
      <GravelPaths d={gravelD(scat(DX0, DX1, BACK_Y + 4, H, 1.15), 0, 1, 0, 1, 900, 3, 0.7, 2.1, 0.5, {maxPx: 6})} />
      <GravelPaths d={gravelD(scat(DX0, (y) => boundaryX(y) + 150 * s(y), BACK_Y + 10, H, 1.1), 0, 1, 0, 1, 260, 5, 0.8, 2.4, 0.5, {maxPx: 6.5})} />
      <GravelPaths d={gravelD(scat(() => -400, DX0, 1722, H), 0, 1, 0, 1, 330, 7, 0.7, 2.2, 0.5, {maxPx: 6})} />
      <GravelPaths d={gravelD(scat(() => -400, () => 2300, BACK_Y - 2, BACK_Y + 14), 0, 1, 0, 1, 260, 9, 0.9, 2.6, 0.4)} />
      <TuftPaths d={tuftsD(tufts[0])} />
      <TuftPaths d={tuftsD(tufts[1])} dry />
      <RockPaths d={rocksD(stones.filter((r) => r.s <= 2))} />
      <RockPaths d={rocksD(stones.filter((r) => r.s > 2))} line={0.9} />
    </g>
  );

  /* ---------------- THE OLD HARDSTANDING (the firmest zone) ---------------- */
  const backE = span(X_LEFT, xEdge(Z_BACK), 30).map((X) => GZ(X, zBack(X)));
  const sideE = span(Z_BACK - 6, Z_FRONT + 4, 10).map((Z) => GZ(xEdge(Z), Z));
  const frontXs = span(xEdge(Z_FRONT) - 4, X_LEFT, 24);
  const frontE = frontXs.map((X) => GZ(X, zFront(X)));
  const padD = polyD([...backE, ...sideE, ...frontE]);
  const face = polyD([...frontE, ...frontE.slice().reverse().map((p) => ({x: p.x, y: p.y + 5.5 * p.s}))]);
  const rows = [595, 945, 1295];
  const cols = [1, 2, 3, 4, 5, 6].map((k) => BOUND_X - SLAB * k);
  const inPad = (X: number, Z: number) => X < xEdge(Z) - 4 && Z > zFront(X) + 4 && Z < zBack(X) - 4;
  // per-slab weathering
  const slabs: React.ReactNode[] = [];
  [245, ...rows].forEach((Z, r) =>
    [BOUND_X, ...cols].forEach((X1, c) => {
      const v = hash(r * 13.1 + c * 7.7);
      if (Math.abs(v) < 0.3) return;
      const Za = Math.max(Z, Z_FRONT + 26);
      const Zb = Math.min(Z + SLAB, Z_BACK - 34);
      const Xb = Math.min(X1, xEdge((Za + Zb) / 2) - 34);
      if (Zb - Za < 60 || Xb - (X1 - SLAB) < 60) return;
      slabs.push(<path key={`${r}-${c}`} d={quad(X1 - SLAB, Xb, Zb, Za)} fill={v > 0 ? '#FFFFFF' : '#6E6A60'} opacity={v > 0 ? 0.1 : 0.09} />);
    }),
  );
  // dirt-filled joints (ragged), as one path + a lit lower edge
  const joints: string[] = [];
  const jointLit: string[] = [];
  rows.forEach((Z, r) => {
    const xs = span(X_LEFT, xEdge(Z) - 3, 36);
    const up = xs.map((X, i) => GZ(X, Z + 2.4 + 1.4 * hash(r * 5 + i * 1.3)));
    const dn = xs.map((X, i) => GZ(X, Z - 2.4 - 1.4 * hash(r * 7 + i * 2.1)));
    joints.push(polyD([...up, ...dn.reverse()]));
    jointLit.push(lineD(xs.map((X) => GZ(X, Z - 4.2))));
  });
  cols.forEach((X, c) => {
    const zs = span(zBack(X) - 2, zFront(X) + 2, 30);
    const l = zs.map((Z, i) => GZ(X - 2.4 - 1.4 * hash(c * 3 + i * 1.7), Z));
    const rr = zs.map((Z, i) => GZ(X + 2.4 + 1.4 * hash(c * 9 + i * 2.9), Z));
    joints.push(polyD([...l, ...rr.reverse()]));
    jointLit.push(lineD(zs.map((Z) => GZ(X - 4.2, Z))));
  });
  // cracks: long structural ones + alligator cracking in the slab that is breaking up at the near corner
  const C = (X: number, Z: number, len: number, dir: number, sd: number) => crackD(GP, X, ZL - Z, len, dir, sd);
  const cracks = [
    C(-300, 1180, 260, 2.6, 1), C(-560, 760, 230, 0.5, 2), C(-90, 880, 170, 3.6, 3), C(-760, 470, 200, 0.2, 4), C(-1150, 1100, 320, 0.15, 5),
    C(-420, 520, 140, 1.2, 6), C(-930, 880, 200, 2.9, 7), C(-40, 1250, 130, 3.4, 8), C(-240, 640, 110, 5.2, 9),
    ...Array.from({length: 9}, (_, i) => C(-250 + rnd(i * 2.3) * 190, 380 + rnd(i * 3.7) * 190, 40 + rnd(i) * 50, i * 0.8 + rnd(i * 5.1), 20 + i)),
  ].join(' ');
  // rubble: slabs broken off along the dirt side and the front
  const chunk: string[] = [];
  const chunkSh: string[] = [];
  const chunkLit: string[] = [];
  const addChunk = (X: number, Z: number, ra: number, rb: number, sd: number) => {
    const pts = blob(GP, X, ZL - Z, ra, rb, sd, 5, 0.32);
    const k = GP(X, ZL - Z).s;
    chunkSh.push(polyD(pts.map((p) => ({x: p.x - 2.2 * k, y: p.y + 2.6 * k}))));
    chunk.push(polyD(pts));
    chunkLit.push(polyD(pts.map((p, i) => (i === 0 || i === 4 ? p : {x: (p.x + pts[0].x) / 2, y: (p.y + pts[0].y) / 2})).slice(0, 4)));
  };
  for (let i = 0; i < 16; i++) {
    const Z = 380 + rnd(i * 3.1 + 2) * 960;
    addChunk(xEdge(Z) + 8 + rnd(i * 5.7) * 30, Z, 5 + rnd(i * 2.2) * 9, 4 + rnd(i * 4.1) * 6, i + 3);
  }
  for (let i = 0; i < 12; i++) {
    const X = -40 - rnd(i * 2.9 + 1) * 700;
    addChunk(X, zFront(X) - 8 - rnd(i * 6.1) * 22, 5 + rnd(i * 2.2) * 9, 4 + rnd(i * 4.1) * 6, i + 30);
  }
  const padScat = (y0: number, y1: number, X0: number, X1: (y: number) => number): GMap => (u, t) => {
    const y = y0 + t * (y1 - y0);
    const Xr = X1(y);
    const k = s(y);
    const X = Math.max(X0, (-420 - VPX) / k) + u * (Xr - Math.max(X0, (-420 - VPX) / k));
    return {x: VPX + X * k, y, s: k};
  };
  const edgeAtY = (y: number) => xEdge((F * CAM_H) / (y - HORIZON));
  const Y0 = yAtZ(Z_BACK) + 4;
  const Y1 = yAtZ(Z_FRONT) - 6;
  const concG: [string, string, string] = ['#E4E0D4', R3.concShade, '#77736A'];
  const weeds: {x: number; y: number; h: number; seed: number}[][] = [[], []];
  for (let i = 0; i < 22; i++) {
    const onRow = i % 2 === 0;
    const Z = onRow ? rows[i % 3] : 400 + rnd(i * 3.7) * 950;
    const X = onRow ? -60 - rnd(i * 5.1) * 1200 : cols[i % 4];
    if (!inPad(X, Z)) continue;
    const p = GZ(X, Z);
    weeds[rnd(i * 1.9) > 0.5 ? 1 : 0].push({x: p.x, y: p.y, h: (6 + rnd(i * 2.7) * 8) * p.s, seed: i * 5 + 200});
  }
  const stopB0 = LANE_B0 + 10;
  const stopB1 = LANE_B1 - 10;
  const pad = (
    <g>
      {/* a soft sun sheen band + a darker, damp-stained band (flat shapes) */}
      <path d={quad(-1500, -40, 1230, 1010)} fill="#FFFFFF" opacity={0.08} />
      {slabs}
      {/* stains + bleached patches */}
      {Array.from({length: 12}).map((_, i) => {
        const X = -80 - rnd(i * 2.1 + 3) * 900;
        const Z = 420 + rnd(i * 3.7) * 900;
        if (!inPad(X - 80, Z) || !inPad(X + 80, Z)) return null;
        return <path key={i} d={polyD(blob(GP, X, ZL - Z, 50 + rnd(i) * 70, 14 + rnd(i * 5) * 22, i + 30, 16, 0.2))} fill={i % 2 ? R3.concLight : '#8B867B'} opacity={i % 2 ? 0.5 : 0.22} />;
      })}
      <path d={joints.join(' ')} fill="#9A8566" opacity={0.9} />
      <path d={jointLit.join(' ')} fill="none" stroke="#E2DED2" strokeWidth={1} opacity={0.55} />
      {marks && (
        <g>
          {/* lane edge lines (left → right), faded and chipped */}
          <WornPaint d={wornLineD(GP, -1050, BOUND_X - 60, LANE_B0, 5, 3, 24, 0.5)} opacity={0.8} />
          <WornPaint d={wornLineD(GP, -700, BOUND_X - 60, LANE_B1, 5, 4, 24, 0.5)} opacity={0.8} />
          {/* small painted cone spots along the lane edges */}
          {[-330, -290, -250, -210].flatMap((X) => [LANE_B0 + 26, LANE_B1 - 26].map((b) => {
            const p = GP(X, b);
            return <ellipse key={`${X}-${b}`} cx={f1(p.x)} cy={f1(p.y)} rx={f1(3.2 * p.s)} ry={f1(1.3 * p.s)} fill={P3.paintYellow} opacity={0.6} />;
          }))}
          {/* start line (crosses the lane) */}
          <WornPaint d={wornCrossD(GP, START_X, LANE_B0, LANE_B1, 12, 5, 16, 0.3)} opacity={0.9} />
          {/* stop box: faded yellow frame with a light tint */}
          <path d={polyD([GP(STOP_X0, stopB0), GP(STOP_X1, stopB0), GP(STOP_X1, stopB1), GP(STOP_X0, stopB1)])} fill={P3.paintYellow} opacity={0.12} />
          <WornPaint d={wornCrossD(GP, STOP_X0 + 3.5, stopB0, stopB1, 7, 6, 15, 0.25)} color={P3.paintYellow} opacity={0.9} />
          <WornPaint d={wornCrossD(GP, STOP_X1 - 3.5, stopB0, stopB1, 7, 7, 15, 0.25)} color={P3.paintYellow} opacity={0.9} />
          <WornPaint d={wornLineD(GP, STOP_X0, STOP_X1, stopB0 + 2.5, 5, 8, 15, 0.25)} color={P3.paintYellow} opacity={0.9} />
          <WornPaint d={wornLineD(GP, STOP_X0, STOP_X1, stopB1 - 2.5, 5, 9, 15, 0.25)} color={P3.paintYellow} opacity={0.9} />
        </g>
      )}
      {/* patch repairs (two bitumen, one cement); they cover the old paint */}
      <path d={polyD(patchPts(GP, -700, -560, LANE_B0 - 38, LANE_B0 + 34, 1))} fill="#7A7B7C" stroke="#55565A" strokeWidth={0.8} strokeOpacity={0.6} />
      <path d={polyD(patchPts(GP, -470, -380, 150, 215, 2))} fill="#8A8A88" stroke="#55565A" strokeWidth={0.8} strokeOpacity={0.5} />
      <path d={polyD(patchPts(GP, -1010, -880, -330, -250, 3))} fill="#D2CEC2" stroke="#8D897E" strokeWidth={0.8} strokeOpacity={0.6} />
      <path d={polyD(patchPts(GP, -160, -70, -420, -350, 4))} fill="#7A7B7C" opacity={0.9} />
      <Cracks d={cracks} s={1.4} color="#4E4A44" lit="#E8E4D8" />
      {/* spalled holes down to the sub-base (off the riding line) */}
      <Pothole G={GP} a={-235} b={LANE_B0 + 34} w={44} d={30} seed={3} ground="tar" />
      <Pothole G={GP} a={-560} b={LANE_B1 + 60} w={56} d={38} seed={6} ground="tar" />
      <Pothole G={GP} a={-110} b={ZL - 470} w={50} d={36} seed={9} ground="tar" />
      <Pothole G={GP} a={-820} b={ZL - 1090} w={60} d={44} seed={12} ground="tar" crumbs={false} />
      {/* dust + gravel carried onto the slab from the dirt side */}
      <path d={polyD(blob(GP, -40, ZL - 900, 70, 260, 7, 18, 0.22))} fill={R3.tarDust} opacity={0.42} />
      <path d={polyD(blob(GP, -150, ZL - 470, 130, 60, 8, 16, 0.22))} fill={R3.tarDust} opacity={0.45} />
      <path d={polyD(blob(GP, -600, ZL - 385, 240, 22, 9, 18, 0.2))} fill={R3.tarDust} opacity={0.4} />
      <path d={polyD(blob(GP, -700, ZL - 1360, 420, 24, 10, 22, 0.2))} fill={R3.tarDust} opacity={0.4} />
      <GravelPaths d={gravelD(padScat(Y0, Y1, -2000, (y) => edgeAtY(y) - 4), 0, 1, 0, 1, 520, 11, 0.5, 1.5, 0.45, {maxPx: 4.5})} fills={concG} opacity={0.8} />
      <GravelPaths d={gravelD(padScat(Y0, Y1, -2000, (y) => edgeAtY(y) - 4), 0, 1, 0, 1, 120, 12, 0.8, 2, 0.5, {maxPx: 5.5})} />
      <GravelPaths d={gravelD((u, t) => { const y = Y0 + t * (Y1 - Y0); const k = s(y); return {x: VPX + (edgeAtY(y) - 6 - u * u * 150) * k, y, s: k}; }, 0, 1, 0, 1, 230, 13, 0.8, 2.3, 0.5, {maxPx: 6})} />
      <TuftPaths d={tuftsD(weeds[0])} />
      <TuftPaths d={tuftsD(weeds[1])} dry />
    </g>
  );
  const over = (
    <g>
      {/* crumbled rim on the dirt side (catches the light) + broken-off pieces */}
      <path d={lineD(sideE)} fill="none" stroke="#E6E2D6" strokeWidth={2.2} strokeLinejoin="round" opacity={0.9} />
      <path d={lineD(backE)} fill="none" stroke="#D9D5C9" strokeWidth={1.4} opacity={0.8} />
      <path d={lineD(frontE)} fill="none" stroke="#DAD6CA" strokeWidth={1.6} strokeLinejoin="round" opacity={0.9} />
      <path d={chunkSh.join(' ')} fill={R3.cut} opacity={0.3} />
      <path d={chunk.join(' ')} fill={R3.conc} stroke={R3.rockLine} strokeWidth={0.7} strokeOpacity={0.5} />
      <path d={chunkLit.join(' ')} fill="#E4E0D4" opacity={0.6} />
      <GravelPaths d={gravelD((u, t) => { const Z = Z_FRONT + 30 + t * 1000; return GZ(xEdge(Z) + 2 + u * u * 46, Z); }, 0, 1, 0, 1, 110, 15, 0.9, 2.6)} fills={concG} />
      <GravelPaths d={gravelD((u, t) => { const X = xEdge(Z_FRONT) - t * 900; return GZ(X, zFront(X) - 3 - u * u * 34); }, 0, 1, 0, 1, 110, 17, 0.9, 2.6)} fills={concG} />
    </g>
  );
  return {dirt, padD, faceD: face, pad, over};
};

export const PracticeGround: React.FC<{
  frame: number;
  focus?: PracticeFocus;
  /** px; overrides focus (animate for a pan) */
  pan?: number;
  /** draw the (faded) painted start line / stop box on the hardstanding (default true) */
  marks?: boolean;
  /** old tread-marked practice loops on the dirt (someone practised wide turns); default true */
  tracks?: boolean;
  children?: React.ReactNode;
}> = ({frame, focus = 'both', pan, marks = true, tracks = true, children}) => {
  const id = useSvgId('pg');
  const px = pan ?? PAN[focus];
  const s = scaleAt;
  const G = (GROUND[`${marks}-${tracks}`] ??= buildGround(marks, tracks));
  const poles = [{x: 150, y: 1000, h: 560}, {x: 900, y: 998, h: 550}, {x: 1650, y: 996, h: 545}];

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <linearGradient id={`${id}-pad`} x1={0} y1={BACK_Y} x2={0} y2={1740} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={mix(R3.concLight, P3.haze, 0.2)} />
            <stop offset={0.4} stopColor={R3.concLight} />
            <stop offset={1} stopColor={R3.conc} />
          </linearGradient>
          <linearGradient id={`${id}-dirt`} x1={0} y1={BACK_Y} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={mix(P3.soilLight, P3.haze, 0.2)} />
            <stop offset={0.35} stopColor={P3.soilLight} />
            <stop offset={1} stopColor={P3.soil} />
          </linearGradient>
          <clipPath id={`${id}-padclip`}>
            <path d={G.padD} />
          </clipPath>
          <linearGradient id={`${id}-grass`} x1={0} y1={1000} x2={0} y2={BACK_Y} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#8DB35A" />
            <stop offset={1} stopColor="#6E9E44" />
          </linearGradient>
        </defs>

        {/* SKY (static) */}
        <PlainsSky id={id} horizon={HORIZON} frame={frame} sunX={860 - px * 0.05} sunY={230} />
        {/* FAR (slow parallax) */}
        <g transform={`translate(${f1(-px * 0.15)} 0)`}>
          <KilnChimney id={id} x={1260} y={HORIZON + 8} h={160} frame={frame} haze={0.5} />
        </g>
        <PlainsHorizon horizon={HORIZON} seed={6} scroll={px * 1.2} palms={0.5} />
        <FieldRows y0={HORIZON + 22} y1={1012} rows={3} seed={14} scroll={px} f0={0.25} f1={0.5} />
        {/* MID (0.6 parallax): trees, palms, poles (each with a flat cut shadow on the fields) */}
        <g transform={`translate(${f1(-px * 0.6)} 0)`}>
          <TreeShadow x={70} y={932} w={90} h={7} seed={2} opacity={0.12} />
          <CoconutPalm x={60} y={930} h={240} seed={51} haze={0.35} />
          <CoconutPalm x={640} y={925} h={200} seed={57} haze={0.4} kind="toddy" />
          <TreeShadow x={775} y={942} w={170} h={10} seed={3} opacity={0.13} />
          <Neem x={760} y={940} size={190} seed={4} haze={0.38} />
          <TreeShadow x={1130} y={930} w={100} h={7} seed={4} opacity={0.12} />
          <CoconutPalm x={1120} y={928} h={260} seed={63} haze={0.35} />
          <TreeShadow x={1460} y={952} w={140} h={9} seed={5} opacity={0.13} />
          <BambooClump x={1450} y={950} s={150} seed={17} haze={0.3} />
          <CoconutPalm x={1700} y={930} h={230} seed={71} haze={0.36} />
          {[0, 1, 2].map((w) => (
            <g key={w}>
              <Wire a={[-200, poleTips(poles[0].x, poles[0].y, poles[0].h)[w][1] + 20]} b={poleTips(poles[0].x, poles[0].y, poles[0].h)[w]} sag={10} opacity={0.4} />
              <Wire a={poleTips(poles[0].x, poles[0].y, poles[0].h)[w]} b={poleTips(poles[1].x, poles[1].y, poles[1].h)[w]} sag={22} opacity={0.4} />
              <Wire a={poleTips(poles[1].x, poles[1].y, poles[1].h)[w]} b={poleTips(poles[2].x, poles[2].y, poles[2].h)[w]} sag={22} opacity={0.4} />
              <Wire a={poleTips(poles[2].x, poles[2].y, poles[2].h)[w]} b={[2300, poleTips(poles[2].x, poles[2].y, poles[2].h)[w][1] + 10]} sag={10} opacity={0.4} />
            </g>
          ))}
          {poles.map((p, i) => (
            <g key={i}>
              <PoleShadow x={p.x} y={p.y} h={p.h * 0.3} w={6} opacity={0.14} slope={0.1} />
              <PowerPole x={p.x} y={p.y} h={p.h} haze={0.25} />
            </g>
          ))}
        </g>

        {/* NEAR: the training ground (pans 1:1) */}
        <g transform={`translate(${f1(-px)} 0)`}>
          {/* grass strip + fence line */}
          <rect x={-400} y={1000} width={2700} height={BACK_Y - 990} fill={`url(#${id}-grass)`} />
          <TreeShadow x={210} y={1036} w={430} h={20} seed={2} opacity={0.18} />
          <Banyan x={170} y={1030} size={520} seed={22} haze={0.12} />
          <TreeShadow x={-50} y={1036} w={210} h={14} seed={6} opacity={0.17} />
          <BambooClump x={-60} y={1034} s={260} seed={3} haze={0.1} />
          <TreeShadow x={1890} y={1036} w={200} h={14} seed={7} opacity={0.17} />
          <BambooClump x={1880} y={1034} s={240} seed={11} haze={0.1} />
          <TreeShadow x={1580} y={1030} w={290} h={16} seed={8} opacity={0.17} />
          <Neem x={1560} y={1026} size={330} seed={9} haze={0.15} />

          {/* THE GROUND: hard-packed dirt + gravel everywhere … */}
          <rect x={-400} y={BACK_Y - 4} width={2700} height={H + 14 - BACK_Y} fill={`url(#${id}-dirt)`} />
          {G.dirt}
          {/* … with the old cracked hardstanding (the firmest zone) on the left */}
          {/* (broken front edge: the slab's thickness, in shade) */}
          <path d={G.faceD} fill="#6F6A60" />
          <path d={G.padD} fill={`url(#${id}-pad)`} />
          <g clipPath={`url(#${id}-padclip)`}>{G.pad}</g>
          {G.over}
          {/* flat cut shade of the banyan across the back-left of the hardstanding */}
          <TreeShadow x={330} y={BACK_Y + 22} w={720} h={46} seed={5} opacity={0.16} />

          {/* fence, shelter, board, shrubs (over the ground so their cut shadows land on it) */}
          <g transform={`translate(1240 ${FENCE_Y - 6}) scale(${s(FENCE_Y - 6).toFixed(3)})`}>
            <Shelter />
          </g>
          <Fence x0={-400} x1={2300} y={FENCE_Y} h={46} />
          <g transform={`translate(1030 ${FENCE_Y + 6}) scale(${s(FENCE_Y + 6).toFixed(3)})`}>
            <Board />
          </g>
          <ellipse cx={470} cy={FENCE_Y + 6} rx={56} ry={5} fill={R3.cut} opacity={0.2} />
          <Shrub x={480} y={FENCE_Y + 4} w={90} seed={4} haze={0.05} flowers />
          <ellipse cx={1748} cy={FENCE_Y + 6} rx={66} ry={5} fill={R3.cut} opacity={0.2} />
          <Shrub x={1760} y={FENCE_Y + 4} w={110} seed={9} haze={0.05} />

          {children}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
