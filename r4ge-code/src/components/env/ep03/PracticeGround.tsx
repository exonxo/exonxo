import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONTS} from '../../../brand/tokens';
import {hash} from '../../../lib/anim';
import {PlainsHorizon, groundScale} from '../kit2';
import {useSvgId} from '../common';
import {
  Banyan, BambooClump, CoconutPalm, FieldRows, H, KilnChimney, Neem, P3, PlainsSky, PowerPole, Shrub, Tuft, W, Wire, f1, mix, poleTips, rnd,
} from './kit3';

/**
 * PRACTICE GROUND — the permitted, open, traffic-free training area on the edge of the fields.
 * Left: a clean light-grey concrete practice pad (slab joints, painted white start line, a
 * yellow-edged stop box, faint lane guides). Right: a firm, dry, level dirt area (#C49A6C soil,
 * light gravel, sparse grass tufts, faint old tyre arcs, small irregularities only). Behind: a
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
      <ellipse cx={200} cy={8} rx={290} ry={18} fill={P3.shadow} opacity={0.16} />
      <rect x={0} y={-6} width={420} height={10} fill="#BDB6A8" />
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
    <ellipse cx={-20} cy={3} rx={80} ry={6} fill={P3.shadow} opacity={0.18} />
    {[-52, 52].map((x) => (
      <rect key={x} x={x - 3} y={-150} width={6} height={150} fill="#C3CAD0" />
    ))}
    <rect x={-74} y={-196} width={148} height={58} rx={5} fill="#1F5E3A" />
    <rect x={-70} y={-192} width={140} height={50} rx={3} fill="none" stroke="#F4F1EA" strokeWidth={1.6} />
    <text x={0} y={-170} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={16} letterSpacing={1} fill="#F4F1EA">PRACTICE</text>
    <text x={0} y={-151} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={16} letterSpacing={1} fill="#F4F1EA">AREA</text>
  </g>
);

export const PracticeGround: React.FC<{
  frame: number;
  focus?: PracticeFocus;
  /** px; overrides focus (animate for a pan) */
  pan?: number;
  /** draw the painted start line / stop box on the pad (default true) */
  marks?: boolean;
  /** faint old tyre arc on the dirt (someone practised a wide turn); default true */
  tracks?: boolean;
  children?: React.ReactNode;
}> = ({frame, focus = 'both', pan, marks = true, tracks = true, children}) => {
  const id = useSvgId('pg');
  const px = pan ?? PAN[focus];
  const s = scaleAt;
  // ground-plane quad for lateral [Xa, Xb] cm between screen rows ya (far) and yb (near)
  const quad = (Xa: number, Xb: number, ya: number, yb: number) =>
    `M ${f1(xAt(Xa, ya))} ${f1(ya)} L ${f1(xAt(Xb, ya))} ${f1(ya)} L ${f1(xAt(Xb, yb))} ${f1(yb)} L ${f1(xAt(Xa, yb))} ${f1(yb)} Z`;
  const padPath = `M -400 ${BACK_Y} L ${f1(boundaryX(BACK_Y))} ${BACK_Y} L ${f1(boundaryX(H + 10))} ${H + 10} L -400 ${H + 10} Z`;
  const dirtPath = `M ${f1(boundaryX(BACK_Y) - 4)} ${BACK_Y - 4} L 2300 ${BACK_Y - 4} L 2300 ${H + 10} L ${f1(boundaryX(H + 10) - 4)} ${H + 10} Z`;
  // slab joints: depth rows every 350 cm, lateral columns every 350 cm
  const zRows: number[] = [];
  for (let Z = 245; Z < F / s(BACK_Y); Z += 350) zRows.push(Z);
  const xCols: number[] = [];
  for (let X = BOUND_X - 350; X > -4000; X -= 350) xCols.push(X);
  const poles = [{x: 150, y: 1000, h: 560}, {x: 900, y: 998, h: 550}, {x: 1650, y: 996, h: 545}];

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <linearGradient id={`${id}-pad`} x1={0} y1={BACK_Y} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={mix(P3.concreteLight, P3.haze, 0.15)} />
            <stop offset={0.4} stopColor={P3.concreteLight} />
            <stop offset={1} stopColor={P3.concrete} />
          </linearGradient>
          <linearGradient id={`${id}-dirt`} x1={0} y1={BACK_Y} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={mix(P3.soilLight, P3.haze, 0.2)} />
            <stop offset={0.35} stopColor={P3.soilLight} />
            <stop offset={1} stopColor={P3.soil} />
          </linearGradient>
          <linearGradient id={`${id}-grass`} x1={0} y1={1000} x2={0} y2={BACK_Y} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#8DB35A" />
            <stop offset={1} stopColor="#6E9E44" />
          </linearGradient>
          <clipPath id={`${id}-padclip`}>
            <path d={`M -400 ${BACK_Y} L ${f1(boundaryX(BACK_Y))} ${BACK_Y} L ${f1(boundaryX(H + 10))} ${H + 10} L -400 ${H + 10} Z`} />
          </clipPath>
          <filter id={`${id}-soft`} x="-30%" y="-80%" width="160%" height="260%">
            <feGaussianBlur stdDeviation={8} />
          </filter>
          <filter id={`${id}-dapple`} x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation={12} />
          </filter>
        </defs>

        {/* SKY (static) */}
        <PlainsSky id={id} horizon={HORIZON} frame={frame} sunX={860 - px * 0.05} sunY={230} />
        {/* FAR (slow parallax) */}
        <g transform={`translate(${f1(-px * 0.15)} 0)`}>
          <KilnChimney id={id} x={1260} y={HORIZON + 8} h={160} frame={frame} haze={0.5} />
        </g>
        <PlainsHorizon horizon={HORIZON} seed={6} scroll={px * 1.2} palms={0.5} />
        <FieldRows y0={HORIZON + 22} y1={1012} rows={3} seed={14} scroll={px} f0={0.25} f1={0.5} />
        {/* MID (0.6 parallax): trees, palms, poles */}
        <g transform={`translate(${f1(-px * 0.6)} 0)`}>
          <CoconutPalm x={60} y={930} h={240} seed={51} haze={0.35} />
          <CoconutPalm x={640} y={925} h={200} seed={57} haze={0.4} kind="toddy" />
          <Neem x={760} y={940} size={190} seed={4} haze={0.38} />
          <CoconutPalm x={1120} y={928} h={260} seed={63} haze={0.35} />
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
            <PowerPole key={i} x={p.x} y={p.y} h={p.h} haze={0.25} />
          ))}
        </g>

        {/* NEAR: the training ground (pans 1:1) */}
        <g transform={`translate(${f1(-px)} 0)`}>
          {/* grass strip + fence line */}
          <rect x={-400} y={1000} width={2700} height={BACK_Y - 990} fill={`url(#${id}-grass)`} />
          <Banyan x={170} y={1030} size={520} seed={22} haze={0.12} />
          <BambooClump x={-60} y={1034} s={260} seed={3} haze={0.1} />
          <BambooClump x={1880} y={1034} s={240} seed={11} haze={0.1} />
          <Neem x={1560} y={1026} size={330} seed={9} haze={0.15} />
          <g transform={`translate(1240 ${FENCE_Y - 6}) scale(${s(FENCE_Y - 6).toFixed(3)})`}>
            <Shelter />
          </g>
          <Fence x0={-400} x1={2300} y={FENCE_Y} h={46} />
          <g transform={`translate(1030 ${FENCE_Y + 6}) scale(${s(FENCE_Y + 6).toFixed(3)})`}>
            <Board />
          </g>
          <Shrub x={480} y={FENCE_Y + 4} w={90} seed={4} haze={0.05} flowers />
          <Shrub x={1760} y={FENCE_Y + 4} w={110} seed={9} haze={0.05} />
          {Array.from({length: 40}).map((_, i) => (
            <Tuft key={i} x={-380 + rnd(i * 2.3) * 2650} y={BACK_Y - 4 + rnd(i * 4.1) * 6} h={10 + rnd(i * 1.7) * 8} seed={i + 9} dry={rnd(i * 3.3) > 0.6} />
          ))}

          {/* DIRT AREA */}
          <path d={dirtPath} fill={`url(#${id}-dirt)`} />
          {/* soft irregularities (low shade patches + lighter compacted patches) */}
          <g filter={`url(#${id}-soft)`}>
            {Array.from({length: 22}).map((_, i) => {
              const y = BACK_Y + 30 + rnd(i * 3.7) ** 1.3 * (H - BACK_Y - 40);
              const x = boundaryX(y) + 60 + rnd(i * 2.1) * 1100;
              const sc = s(y);
              return <ellipse key={i} cx={f1(x)} cy={f1(y)} rx={f1((40 + rnd(i) * 70) * sc)} ry={f1((6 + rnd(i * 5) * 8) * sc)} fill={i % 3 ? P3.soilShade : P3.soilLight} opacity={i % 3 ? 0.22 : 0.5} />;
            })}
          </g>
          {/* faint old tyre arcs (big, gentle — someone practised wide turns here) */}
          {tracks && [0, 1].map((i) => {
            const cx = boundaryX(1300) + 520 + i * 40;
            const ry = 70 + i * 6;
            const rx = 360 + i * 30;
            return <ellipse key={i} cx={f1(cx)} cy={f1(1290 + i * 6)} rx={rx} ry={ry} fill="none" stroke={P3.soilShade} strokeWidth={5} opacity={0.22} />;
          })}
          {/* gravel + small stones */}
          {Array.from({length: 420}).map((_, i) => {
            const t = rnd(i * 1.13 + 2) ** 0.75;
            const y = BACK_Y + 6 + t * (H - BACK_Y);
            const x = boundaryX(y) + 8 + rnd(i * 2.97) * 1300;
            const r = (0.6 + rnd(i * 4.3) * 1.8) * s(y) * 0.8;
            const d = rnd(i * 6.1) > 0.55;
            return <ellipse key={i} cx={f1(x)} cy={f1(y)} rx={f1(r * 1.5)} ry={f1(r * 0.75)} fill={d ? P3.gravelDark : P3.gravelLight} opacity={d ? 0.5 : 0.85} />;
          })}
          {Array.from({length: 18}).map((_, i) => {
            const y = BACK_Y + 40 + rnd(i * 7.7) ** 1.2 * (H - BACK_Y - 60);
            const x = boundaryX(y) + 60 + rnd(i * 3.9) * 1150;
            const r = (2.5 + rnd(i * 2.4) * 3) * s(y) * 0.7;
            return (
              <g key={`st${i}`}>
                <ellipse cx={f1(x - r * 0.4)} cy={f1(y + r * 0.35)} rx={f1(r * 1.7)} ry={f1(r * 0.45)} fill={P3.shadow} opacity={0.2} />
                <ellipse cx={f1(x)} cy={f1(y)} rx={f1(r * 1.3)} ry={f1(r * 0.8)} fill="#B9A68C" />
                <ellipse cx={f1(x + r * 0.3)} cy={f1(y - r * 0.25)} rx={f1(r * 0.7)} ry={f1(r * 0.4)} fill="#DCCDB6" />
              </g>
            );
          })}
          {/* sparse grass tufts on the dirt (mostly near the edges) */}
          {Array.from({length: 34}).map((_, i) => {
            const y = BACK_Y + 10 + rnd(i * 5.1) ** 1.6 * (H - BACK_Y - 20);
            const x = boundaryX(y) + 30 + rnd(i * 8.3) ** 0.7 * 1250;
            return <Tuft key={`t${i}`} x={x} y={y} h={(14 + rnd(i * 2.9) * 12) * s(y) * 0.9} seed={i * 3 + 50} dry={rnd(i * 1.3) > 0.5} />;
          })}

          {/* CONCRETE PAD */}
          <path d={padPath} fill={`url(#${id}-pad)`} />
          {/* fine aggregate speckle + a soft sun sheen toward the back right */}
          <g clipPath={`url(#${id}-padclip)`}>
            {Array.from({length: 520}).map((_, i) => {
              const y = BACK_Y + rnd(i * 1.91 + 7) ** 0.8 * (H - BACK_Y);
              const x = -380 + rnd(i * 3.17 + 1) * (boundaryX(y) + 380);
              const r = (0.35 + rnd(i * 5.9) * 0.6) * s(y);
              return <circle key={i} cx={f1(x)} cy={f1(y)} r={f1(r)} fill={i % 3 ? '#8E9497' : '#F2F3F3'} opacity={0.45} />;
            })}
            <ellipse cx={boundaryX(1150) - 120} cy={1150} rx={520} ry={90} fill="#FFFFFF" opacity={0.12} filter={`url(#${id}-dapple)`} />
          </g>
          {/* raised edge on the dirt side (lit face + small shadow onto the dirt) */}
          <path d={`M ${f1(boundaryX(BACK_Y))} ${BACK_Y} L ${f1(boundaryX(H + 10))} ${H + 10} L ${f1(boundaryX(H + 10) + 18)} ${H + 10} L ${f1(boundaryX(BACK_Y) + 3)} ${BACK_Y} Z`} fill={P3.soilDeep} opacity={0.35} />
          <path d={`M ${f1(boundaryX(BACK_Y))} ${BACK_Y} L ${f1(boundaryX(H + 10))} ${H + 10}`} stroke="#E4E6E6" strokeWidth={4} />
          <rect x={-400} y={BACK_Y - 3} width={boundaryX(BACK_Y) + 400} height={4} fill="#E4E6E6" />
          {/* concrete tone variation per slab */}
          {zRows.map((Z, r) =>
            xCols.map((X, c) => {
              const v = hash(r * 13.1 + c * 7.7);
              if (Math.abs(v) < 0.35) return null;
              const ya = Math.max(BACK_Y, yAtZ(Z + 350));
              const yb = Math.min(H + 10, yAtZ(Z));
              return <path key={`v${r}-${c}`} d={quad(X, X + 350, ya, yb)} fill={v > 0 ? '#FFFFFF' : '#7D8386'} opacity={0.05} />;
            }),
          )}
          {/* slab joints */}
          {zRows.map((Z) => {
            const y = yAtZ(Z);
            if (y > H + 10 || y < BACK_Y) return null;
            return <rect key={`z${Z}`} x={-400} y={f1(y)} width={f1(boundaryX(y) + 400)} height={f1(Math.max(1, 1.6 * s(y)))} fill={P3.joint} opacity={0.55} />;
          })}
          {xCols.map((X) => (
            <path key={`x${X}`} d={`M ${f1(xAt(X, BACK_Y))} ${BACK_Y} L ${f1(xAt(X, H + 10))} ${H + 10}`} stroke={P3.joint} strokeWidth={2} opacity={0.5} />
          ))}
          {marks && (
            <g>
              {/* lane edge lines (left → right, along the pad) */}
              {[LANE_FAR, LANE_NEAR].map((y) => (
                <rect key={y} x={-400} y={f1(y - 2.2 * s(y))} width={f1(boundaryX(y) - 60 * s(y) + 400)} height={f1(4.4 * s(y))} fill={P3.paint} opacity={0.9} />
              ))}
              {/* small painted cone spots along the lane edges */}
              {[-330, -290, -250, -210].flatMap((X) => [LANE_FAR + 26 * s(LANE_FAR), LANE_NEAR - 26 * s(LANE_NEAR)].map((y) => (
                <ellipse key={`${X}-${y}`} cx={f1(xAt(X, y))} cy={f1(y)} rx={f1(3.2 * s(y))} ry={f1(1.3 * s(y))} fill={P3.paintYellow} opacity={0.85} />
              )))}
              {/* start line (crosses the lane, receding to the VP) */}
              <path d={quad(START_X - 6, START_X + 6, LANE_FAR, LANE_NEAR)} fill={P3.paint} />
              {/* stop box: yellow frame with a light tint */}
              <path d={quad(STOP_X0, STOP_X1, LANE_FAR + 10 * s(LANE_FAR), LANE_NEAR - 10 * s(LANE_NEAR))} fill={P3.paintYellow} opacity={0.14} />
              {[[STOP_X0, STOP_X0 + 7], [STOP_X1 - 7, STOP_X1]].map(([a, b], i) => (
                <path key={i} d={quad(a, b, LANE_FAR + 10 * s(LANE_FAR), LANE_NEAR - 10 * s(LANE_NEAR))} fill={P3.paintYellow} />
              ))}
              {[LANE_FAR + 10 * s(LANE_FAR), LANE_NEAR - 10 * s(LANE_NEAR)].map((y, i) => (
                <rect key={i} x={f1(xAt(STOP_X0, y))} y={f1(y - 3.5 * s(y) * (i ? 1 : 0))} width={f1(xAt(STOP_X1, y) - xAt(STOP_X0, y))} height={f1(3.5 * s(y))} fill={P3.paintYellow} />
              ))}
            </g>
          )}
          {/* dappled banyan shade on the back-left of the pad */}
          <g filter={`url(#${id}-dapple)`} opacity={0.16}>
            <ellipse cx={200} cy={BACK_Y + 26} rx={420} ry={34} fill="#1E2A30" />
            {Array.from({length: 7}).map((_, i) => (
              <ellipse key={i} cx={20 + rnd(i * 3.7) * 380} cy={BACK_Y + 12 + rnd(i * 2.3) * 30} rx={16 + rnd(i) * 18} ry={4 + rnd(i * 4) * 4} fill="#FFF6D8" />
            ))}
          </g>

          {children}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
