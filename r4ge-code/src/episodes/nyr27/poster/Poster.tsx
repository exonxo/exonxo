import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {POST} from '../../../brand/tokens';
import {riderSvg} from '../../../components/corner/road/GroupRider';
import type {RoadCam} from '../../../components/corner/road/camera';
import type {ChaseWho} from '../../../components/corner/road/riderParts';
import {T, faceWidth} from '../../../components/edu4/kit';

/**
 * New Year Ride 2027, square poster (1080 x 1080). The rising sun is the zero of 2027; the crew rides out of the mist
 * under it, staggered in one lane, the Captain in front. Instagram's profile grid (3:4) trims a square to x 135..945:
 * all type stays 20 px inside that.
 */
export const POSTER = {
  title: 'NEW YEAR RIDE', partner: 'VIIKAARA', line: 'DIFFERENT CREWS. SAME PASSION. ONE ROAD.',
  day: 'SUN 3 JAN', report: '6:00 AM', leave: '6:30 AM', from: 'AIRPORT–BELGHARIA', to: "MOTHER'S HUT, KRISHNANAGAR",
  join: 'SIGN UP: LINK IN BIO', close: 'CLOSES FRI 1 JAN, 8 PM',
};
const L = 155, R = 925, MID = 540;
const INK = POST.ink, AMBER = '#FFC24A';

// ───────── the road, seen from low down through a long lens; the vanishing point is right of the middle ─────────
const HY = 612, VX = 700, F = 5200, EYE = 0.9;
const CAM: RoadCam = {x: 0, y: 0, height: EYE, yaw: 180, pitch: 0, focal: F};
/** r = metres to the right of the lens (their left, the kerb side), d = metres away */
const RIDERS: {who: ChaseWho; r: number; d: number; yaw?: number; livery?: string}[] = [
  {who: 'CAPTAIN', r: -0.79, d: 15.6}, {who: 'CHAPRII', r: 1.1, d: 25.6, yaw: 4}, {who: 'PLAN', r: -0.79, d: 35.6, yaw: -4},
  {who: 'PRIYA', r: 1.1, d: 45.6, livery: 'priya'}, {who: 'CREATOR', r: -0.79, d: 55.6, yaw: 6}, {who: 'LATIF', r: 1.1, d: 66}, {who: 'HUNTER', r: -0.79, d: 77},
];
const X = (r: number, d: number) => VX + (r * F) / d;
const Y = (d: number) => HY + (EYE * F) / d;
const strip = (r0: number, r1: number, d0: number, d1: number) => `M ${X(r0, d1)} ${Y(d1)} L ${X(r1, d1)} ${Y(d1)} L ${X(r1, d0)} ${Y(d0)} L ${X(r0, d0)} ${Y(d0)} Z`;

const TREES = (seed: number, n: number, h: number, w: number) => Array.from({length: n}, (_, i) => {
  const a = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453, q = a - Math.floor(a), b = Math.sin(i * 39.425 + seed * 11.7) * 24634.63, p = b - Math.floor(b);
  return {x: -40 + (i / (n - 1)) * 1160 + (q - 0.5) * 60, rx: w * (0.7 + p * 0.7), ry: h * (0.55 + q * 0.75)};
});
const Trees: React.FC<{seed: number; n: number; h: number; w: number; fill: string}> = ({seed, n, h, w, fill}) => (
  <g fill={fill}>{TREES(seed, n, h, w).map((t, i) => <g key={i}><ellipse cx={t.x} cy={HY - t.ry * 0.75} rx={t.rx} ry={t.ry} /><rect x={t.x - 3} y={HY - t.ry} width={6} height={t.ry} /></g>)}<rect x={0} y={HY - h * 0.35} width={1080} height={h * 0.35 + 2} /></g>
);
const Mist: React.FC<{y: number; h: number; o: number; c?: string}> = ({y, h, o, c = '#FFD9A6'}) => (
  <g filter="url(#ny-blur)" opacity={o} fill={c}><ellipse cx={250} cy={y} rx={420} ry={h} /><ellipse cx={820} cy={y + h * 0.3} rx={460} ry={h * 0.8} /><ellipse cx={560} cy={y - h * 0.4} rx={330} ry={h * 0.6} /></g>
);
const Lamp: React.FC<{x: number; y: number; r: number; o?: number}> = ({x, y, r, o = 1}) => <circle cx={x} cy={y} r={r} fill="url(#ny-lamp)" opacity={o} />;

const Rider: React.FC<{i: number}> = ({i}) => {
  const {who, r, d, yaw = 0, livery} = RIDERS[i];
  const html = riderSvg(who, {x: -r, y: -d, heading: 0, headYaw: yaw, spinFront: 40 * i, spinRear: 70 * i, speedKmh: 40}, CAM, `ny${i}`, {time: 'morning', sunBearing: 184, headlight: true}, livery);
  const k = F / d;
  return (
    <g>
      <ellipse cx={X(r, d) + 0.05 * k} cy={Y(d - 0.3)} rx={0.62 * k} ry={0.085 * k} fill="#120B10" opacity={0.6} />
      <g transform={`translate(${VX - 540} ${HY - 960})`} dangerouslySetInnerHTML={{__html: html}} />
    </g>
  );
};

export const Poster: React.FC = () => {
  // 2 0 2 7: four equal cells across the safe width, the second one is the sun
  const S2 = 272, cell = (R - L) / 4, base = 402, cap = S2 * 0.7, cx = (i: number) => L + cell * (i + 0.5);
  const sun = {x: cx(1), y: base - cap / 2, r: cap / 2 + 5};
  const R4 = 210, GAP = 74, P = 57, wP = faceWidth(POSTER.partner, 'head', P);
  const wJoin = faceWidth(POSTER.join, 'label', 34);
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      <svg viewBox="0 0 1080 1080" width={1080} height={1080} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="ny-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#17131D" /><stop offset="0.3" stopColor="#5A1A28" /><stop offset="0.62" stopColor="#D83A22" /><stop offset="0.86" stopColor="#FF8A36" /><stop offset="1" stopColor="#FFD27A" /></linearGradient>
          <linearGradient id="ny-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E08A4C" /><stop offset="0.16" stopColor="#7A4A3E" /><stop offset="0.5" stopColor="#3B2F35" /><stop offset="1" stopColor="#241F26" /></linearGradient>
          <radialGradient id="ny-glow"><stop offset="0" stopColor="#FFE9A8" stopOpacity="0.95" /><stop offset="0.3" stopColor="#FFB84A" stopOpacity="0.55" /><stop offset="1" stopColor="#FF6A2A" stopOpacity="0" /></radialGradient>
          <radialGradient id="ny-sun"><stop offset="0" stopColor="#FFFBE6" /><stop offset="0.7" stopColor="#FFE58E" /><stop offset="1" stopColor="#FFC942" /></radialGradient>
          <radialGradient id="ny-lamp"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.14" stopColor="#FFF3C8" stopOpacity="0.9" /><stop offset="0.4" stopColor="#FFDD90" stopOpacity="0.3" /><stop offset="1" stopColor="#FFDD90" stopOpacity="0" /></radialGradient>
          <pattern id="ny-dot" width={18} height={18} patternUnits="userSpaceOnUse"><circle cx={9} cy={9} r={4.4} fill={POST.halftone} /></pattern>
          <linearGradient id="ny-fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" /><stop offset="0.45" stopColor="#333" /><stop offset="1" stopColor="#FFF" /></linearGradient>
          <mask id="ny-mask"><rect x={0} y={780} width={1080} height={300} fill="url(#ny-fade)" /></mask>
          <filter id="ny-blur" x="-30%" y="-200%" width="160%" height="500%"><feGaussianBlur stdDeviation="26" /></filter>
        </defs>
        <rect width={1080} height={HY + 2} fill="url(#ny-sky)" />
        <circle cx={sun.x} cy={sun.y} r={330} fill="url(#ny-glow)" opacity={0.85} />
        <Trees seed={3} n={19} h={74} w={46} fill="#B4472F" />
        <Mist y={HY - 26} h={26} o={0.55} />
        <Trees seed={8} n={15} h={52} w={54} fill="#6E2B2B" />
        {/* title: behind the riders */}
        <T x={MID} y={184} t={POSTER.title} size={120} face="head" fill="#FFFFFF" maxW={R - L} rc="po-title" />
        {['2', '', '2', '7'].map((c, i) => (c ? <T key={i} x={cx(i)} y={base} t={c} size={S2} face="head" fill="#FFFFFF" rc={`po-y${i}`} /> : <circle key={i} cx={sun.x} cy={sun.y} r={sun.r} fill="url(#ny-sun)" />))}
        {/* ground */}
        <rect y={HY} width={1080} height={1080 - HY} fill="#4A2A2A" />
        <path d={strip(-5.4, 3.1, 9, 900)} fill="url(#ny-road)" />
        <path d={strip(1.92, 2.06, 9, 900)} fill="#F6D9B0" opacity={0.85} />
        {Array.from({length: 22}, (_, i) => <path key={i} d={strip(-2.02, -1.88, 11 + i * 9, 14 + i * 9)} fill="#F6D9B0" opacity={0.85} />)}
        {/* the second crew: lamps in the mist */}
        <Mist y={HY + 4} h={22} o={0.9} c="#FFDFB0" />
        {[[-0.79, 90], [1.1, 101], [-0.79, 114], [1.1, 128], [-0.79, 146], [1.1, 168]].map(([r, d], i) => <Lamp key={i} x={X(r, d)} y={HY + ((EYE - 0.88) * F) / d} r={30 - i * 2.4} />)}
        {[6, 5, 4].map((i) => <Rider key={i} i={i} />)}
        <Mist y={HY + 44} h={20} o={0.5} />
        {[3, 2].map((i) => <Rider key={i} i={i} />)}
        <Mist y={HY + 92} h={18} o={0.35} />
        <Rider i={1} />
        <Rider i={0} />
        <Lamp x={X(-0.79, 15.6)} y={HY + ((EYE - 0.86) * F) / 14.3} r={92} o={0.8} />
        <Lamp x={X(1.1, 25.6)} y={HY + ((EYE - 0.72) * F) / 24.2} r={62} o={0.7} />
        {/* who: the same height for both crews; the partner in plain type until their logo arrives */}
        <g transform={`translate(${MID - (R4 + GAP + wP) / 2} 0)`}>
          <image href={staticFile('brand/r4ge-wordmark-white.png')} x={0} y={50} width={R4} height={(R4 * 699) / 3654} />
          <path d={`M ${R4 + GAP / 2 - 11} 60 l 22 22 m 0 -22 l -22 22`} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
          <T x={R4 + GAP} y={90} t={POSTER.partner} size={P} face="head" anchor="start" fill="#FFFFFF" rc="po-partner" />
        </g>
        {/* the facts */}
        <path d="M 0 838 L 1080 800 V 1080 H 0 Z" fill={POST.red} />
        <path d="M 0 838 L 1080 800 V 1080 H 0 Z" fill="url(#ny-dot)" mask="url(#ny-mask)" opacity={0.5} />
        <g transform="rotate(-2.015 540 819)"><rect x={-20} y={792} width={1120} height={46} fill={INK} /><T x={MID} y={826} t={POSTER.line} size={32} face="head" fill="#FFFFFF" maxW={R - L - 10} rc="po-line" /></g>
        <T x={L} y={934} t={POSTER.day} size={92} face="head" anchor="start" fill={INK} maxW={402} rc="po-day" />
        {[['REPORT', POSTER.report], ['LEAVE', POSTER.leave]].map(([a, b], i) => (
          <g key={a} transform={`translate(${584 + i * 183} 0)`}><T x={0} y={884} t={a} size={30} anchor="start" fill="#FFFFFF" rc={`po-a${i}`} /><T x={0} y={934} t={b} size={48} face="head" anchor="start" fill={INK} maxW={158} rc={`po-b${i}`} /></g>
        ))}
        <rect x={753} y={858} width={3} height={78} fill={INK} opacity={0.55} />
        <T x={L} y={988} t={`${POSTER.from}  →  ${POSTER.to}`} size={40} anchor="start" fill="#FFFFFF" maxW={R - L} rc="po-route" />
        <rect y={1012} width={1080} height={68} fill={INK} />
        <T x={L} y={1057} t={POSTER.join} size={34} anchor="start" fill="#FFFFFF" rc="po-join" />
        <T x={R} y={1057} t={POSTER.close} size={34} anchor="end" fill={AMBER} maxW={R - L - wJoin - 24} rc="po-close" />
      </svg>
    </AbsoluteFill>
  );
};
