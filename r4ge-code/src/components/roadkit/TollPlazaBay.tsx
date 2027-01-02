import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONTS} from '../../brand/tokens';
import {hash, noise1} from '../../lib/anim';
import {Banana, BlobCanopy, Cloud, H, Palm, VGrad, W, Wisp, mix, rnd, tiles, treeBlobs, useSvgId, wrap} from '../env/common';

/**
 * REGROUP POINT: a paved parking / rest bay just after an Indian NH toll plaza, side view,
 * clear Sunday morning (v2.1 palette), Bengal plains beyond.
 *
 * Camera: standing in the bay, looking across the highway (riders' "travel right" convention is
 * kept: traffic behind the barrier moves RIGHT, away from the plaza, which sits on the left).
 * The set uses a real one-point perspective (eye 2.6 m, horizon y 1010, vanishing x 540), so any
 * ground point y has a px-per-cm scale `tollBayScaleAt(y)`. Bikes (MotoRider / Motorcycle) and
 * standing riders (RiderFront) placed at (x, y) with that scale sit correctly on the pavers.
 * No operator branding, no FASTag logo, no real logos.
 */
const HZ = 1010;
const EYE = 260; // cm
const VPX = 540;
const F = 3000; // focal (px * cm / cm)
const Z0 = 5200; // distance (cm) of the toll lanes' near edge

/** px per cm for a ground point at screen y. */
export const tollBayScaleAt = (y: number) => (y - HZ) / EYE;

export const TOLLBAY = {
  horizon: HZ,
  /** front parking row: tyre-contact y + scale */
  groundY: 1600,
  pxPerCm: tollBayScaleAt(1600),
  /** back parking row (closer to the barrier) */
  backGroundY: 1452,
  backPxPerCm: tollBayScaleAt(1452),
  /** where standing riders look best (in front of the front row) */
  standY: 1690,
  standPxPerCm: tollBayScaleAt(1690),
  /** rear-axle ground x for parked bikes facing right */
  parkingX: [10, 540],
  backParkingX: [-40, 320, 680],
  /** y of the kerb line at the back of the bay (barrier base) */
  kerbY: 1208,
} as const;

const tok = (n: number, d = 1) => n.toFixed(d);
const K = (v: number) => F / (Z0 + v);
/** world (u along road cm from the vanishing column, h height cm, v depth cm beyond the toll lanes' near edge) -> screen */
const P = (u: number, h: number, v: number): [number, number] => [VPX + u * K(v), HZ + (EYE - h) * K(v)];
const pt = (u: number, h: number, v: number) => {
  const [x, y] = P(u, h, v);
  return `${tok(x)} ${tok(y)}`;
};
const quad = (a: [number, number, number], b: [number, number, number], c: [number, number, number], d: [number, number, number]) =>
  `M ${pt(...a)} L ${pt(...b)} L ${pt(...c)} L ${pt(...d)} Z`;

const C = {
  sky: [[0, '#2F6FD0'], [0.3, '#4384DC'], [0.55, '#5C9BE6'], [0.82, '#94C3EE'], [1, '#BFDDF5']] as [number, string][],
  haze: '#C9E2F6',
  ridges: ['#9DBFD6', '#7FA9B8', '#5F8F7E'],
  fields: ['#6FA052', '#5C9446', '#86B35A', '#A6B95C', '#4E8A3E', '#94A955'],
  water: '#9CC8EE',
  hedge: '#2F5E2E',
  foliage: '#4E8A3E', foliageShade: '#2F5E2E', foliageHi: '#7FB257',
  farFoliage: '#5D8F55', farFoliageShade: '#3F6E47',
  asphalt: '#4A4F57', asphaltNear: '#3B3F46', concrete: '#B9BDBF', concreteLit: '#D4D7D8',
  line: '#F2F2F0', yellow: '#E6B620', kerbDark: '#1F2226',
  canopy: '#F1F3F4', canopyShade: '#C9CFD3', soffit: '#D9DEE2', soffitDark: '#B7BEC4',
  band: '#1E5BB8', bandDark: '#164A99',
  booth: '#EEF1F2', boothShade: '#C3CACF', glass: '#8FB6D0', glassDark: '#5F86A2',
  column: '#E6E9EB', columnShade: '#B4BCC2',
  steelHi: '#F1F4F6', steel: '#BCC3CA', steelDark: '#7E8790', post: '#5F676F',
  paver: '#C6C3BB', paverDark: '#ADA99F', paverLit: '#D3D0C8',
  shadow: 'rgba(18,28,40,0.3)', shadowSoft: 'rgba(18,28,40,0.18)',
  sign: '#1E5BB8',
};

/* ------------------------------------------------------------------------------------------ */
/* Traffic (cm units, facing right, origin at rear-bottom)                                     */
/* ------------------------------------------------------------------------------------------ */

type VehKind = 'car' | 'suv' | 'truck' | 'bus';
const VEH_LEN: Record<VehKind, number> = {car: 410, suv: 450, truck: 820, bus: 1100};

const Wheel: React.FC<{x: number; r: number; hz: number}> = ({x, r, hz}) => (
  <g>
    <circle cx={x} cy={-r} r={r} fill={mix('#1C1D20', C.haze, hz)} />
    <circle cx={x} cy={-r} r={r * 0.48} fill={mix('#A9AFB4', C.haze, hz)} />
  </g>
);

const Vehicle: React.FC<{kind: VehKind; color: string; hz: number}> = ({kind, color, hz}) => {
  const c = (x: string) => mix(x, C.haze, hz);
  const glass = c('#2E3A46');
  if (kind === 'car' || kind === 'suv') {
    const suv = kind === 'suv';
    const L = VEH_LEN[kind];
    const roof = suv ? -175 : -148;
    return (
      <g>
        <ellipse cx={L / 2} cy={0} rx={L * 0.52} ry={10} fill="#000" opacity={0.2} />
        <path d={`M 0 -36 L 0 ${suv ? -112 : -92} Q 4 ${suv ? -120 : -104} 30 ${suv ? -122 : -106} L ${suv ? 70 : 100} ${suv ? -126 : -110} L ${suv ? 100 : 140} ${roof} Q 110 ${roof - 4} 130 ${roof - 4} L ${suv ? 330 : 280} ${roof - 4} Q ${suv ? 345 : 300} ${roof - 4} ${suv ? 352 : 312} ${roof + 6} L ${suv ? 390 : 352} -112 L ${L - 10} -100 Q ${L} -94 ${L} -80 L ${L} -36 Z`} fill={c(color)} />
        <path d={`M ${suv ? 110 : 150} ${roof + 6} L ${suv ? 228 : 222} ${roof + 6} L ${suv ? 228 : 222} -116 L ${suv ? 82 : 116} -116 Z`} fill={glass} />
        <path d={`M ${suv ? 238 : 232} ${roof + 6} L ${suv ? 336 : 296} ${roof + 6} L ${suv ? 372 : 336} -116 L ${suv ? 238 : 232} -116 Z`} fill={glass} />
        <rect x={0} y={-62} width={L} height={6} fill="#000" opacity={0.12} />
        <rect x={L - 16} y={-88} width={14} height={10} rx={3} fill={c('#F4F4EE')} />
        <rect x={0} y={-90} width={10} height={12} rx={2} fill={c('#C8322A')} />
        <Wheel x={78} r={32} hz={hz} />
        <Wheel x={L - 78} r={32} hz={hz} />
      </g>
    );
  }
  if (kind === 'truck') {
    // Indian goods truck: tall cargo body with tarp + flat-fronted cab
    return (
      <g>
        <ellipse cx={420} cy={0} rx={430} ry={12} fill="#000" opacity={0.2} />
        <rect x={0} y={-310} width={600} height={250} rx={6} fill={c(color)} />
        <rect x={0} y={-310} width={600} height={40} fill="#000" opacity={0.1} />
        {[150, 300, 450].map((x) => (
          <rect key={x} x={x} y={-300} width={6} height={230} fill="#000" opacity={0.1} />
        ))}
        <rect x={0} y={-80} width={820} height={26} fill={c('#2A2C30')} />
        <path d="M 610 -60 L 610 -290 L 760 -290 Q 800 -286 812 -250 L 820 -150 L 820 -60 Z" fill={c('#E8E2D2')} />
        <path d="M 700 -270 L 765 -270 Q 792 -266 800 -236 L 806 -170 L 700 -170 Z" fill={glass} />
        <rect x={610} y={-130} width={210} height={14} fill={c('#C9B67A')} />
        <Wheel x={120} r={50} hz={hz} />
        <Wheel x={230} r={50} hz={hz} />
        <Wheel x={720} r={50} hz={hz} />
      </g>
    );
  }
  return (
    <g>
      <ellipse cx={550} cy={0} rx={560} ry={12} fill="#000" opacity={0.2} />
      <path d="M 0 -50 L 0 -300 Q 0 -318 20 -318 L 1060 -318 Q 1092 -314 1096 -280 L 1100 -50 Z" fill={c(color)} />
      <rect x={30} y={-270} width={940} height={80} rx={6} fill={glass} />
      <path d="M 990 -276 L 1080 -276 Q 1092 -270 1094 -250 L 1096 -170 L 990 -170 Z" fill={glass} />
      <rect x={0} y={-170} width={1100} height={16} fill={c('#2F6DB5')} />
      <rect x={0} y={-96} width={1100} height={10} fill="#000" opacity={0.12} />
      <Wheel x={190} r={48} hz={hz} />
      <Wheel x={870} r={48} hz={hz} />
    </g>
  );
};

type Lane = {v: number; speed: number; dir: 1 | -1; period: number; cars: {kind: VehKind; color: string; at: number}[]};
const LANES: Lane[] = [
  // opposite carriageway (far side, travelling left)
  {v: 2275, speed: 9, dir: -1, period: 3400, cars: [{kind: 'truck', color: '#4F8A6A', at: 0}, {kind: 'car', color: '#D7DBDF', at: 1900}]},
  {v: 1925, speed: 11, dir: -1, period: 3600, cars: [{kind: 'car', color: '#B8322B', at: 700}]},
  // our carriageway (travelling right, away from the plaza)
  {v: 875, speed: 8, dir: 1, period: 4200, cars: [{kind: 'bus', color: '#F0F1EE', at: 2600}]},
  {v: 525, speed: 10, dir: 1, period: 3800, cars: [{kind: 'truck', color: '#E07B39', at: 1100}, {kind: 'car', color: '#E9EAE6', at: 3000}]},
  {v: 175, speed: 12, dir: 1, period: 3300, cars: [{kind: 'suv', color: '#5A5F66', at: 300}, {kind: 'car', color: '#3E6FB8', at: 2000}]},
];

const Traffic: React.FC<{frame: number; lanes: Lane[]}> = ({frame, lanes}) => (
  <g>
    {lanes.map((ln, li) => {
      const k = K(ln.v);
      const gy = HZ + EYE * k;
      const hz = Math.max(0, 0.32 - k * 0.3);
      return (
        <g key={li}>
          {ln.cars.map((cv, ci) => {
            const L = VEH_LEN[cv.kind] * k;
            const span = ln.period;
            const s = wrap(cv.at + frame * ln.speed, span) - 600;
            const x = ln.dir === 1 ? s : W + 600 - s - 600;
            return (
              <g key={ci} transform={`translate(${tok(ln.dir === 1 ? x : x + L)} ${tok(gy)}) scale(${tok(ln.dir * k, 4)} ${tok(k, 4)})`}>
                <Vehicle kind={cv.kind} color={cv.color} hz={hz} />
              </g>
            );
          })}
        </g>
      );
    })}
  </g>
);

/* ------------------------------------------------------------------------------------------ */
/* Toll plaza (left background)                                                                */
/* ------------------------------------------------------------------------------------------ */

const ISLANDS = [2800, 2450, 2100, 1750, 1400, 1050, 700, 350, 0]; // far -> near
const CAN = {u0: -2300, u1: -250, v0: -170, v1: 2980, under: 600, top: 770, band0: 640};
const BOOTH = {u0: -890, u1: -670, d: 80, h: 255};

const Island: React.FC<{v: number}> = ({v}) => {
  const k = K(v);
  const kerbH = 22;
  const [bx0, by0] = P(BOOTH.u0, 0, v - BOOTH.d);
  const [bx1] = P(BOOTH.u1, 0, v - BOOTH.d);
  const by1 = P(0, BOOTH.h, v - BOOTH.d)[1];
  const hz = Math.max(0, 0.3 - k * 0.3);
  const c = (x: string) => mix(x, C.haze, hz);
  // boom barrier: raised (lanes open), rising from the post into the lane
  const bu = CAN.u1 - 330;
  const arm0 = P(bu, 105, v + 50);
  const arm1 = P(bu + 40, 330, v + 150);
  const col = (u: number) => {
    const [x0, yb] = P(u - 30, 0, v - 30);
    const [x1] = P(u + 30, 0, v - 30);
    const yt = P(u, CAN.under, v - 30)[1];
    return (
      <g key={u}>
        <rect x={x0} y={yt} width={x1 - x0} height={yb - yt} fill={c(C.column)} />
        <rect x={x0} y={yt} width={(x1 - x0) * 0.35} height={yb - yt} fill={c(C.columnShade)} />
      </g>
    );
  };
  return (
    <g>
      {/* raised island kerb (black / yellow) */}
      <path d={quad([-2000, 0, v - 90], [CAN.u1 - 60, 0, v - 90], [CAN.u1 - 60, kerbH, v - 90], [-2000, kerbH, v - 90])} fill={c(C.yellow)} />
      {Array.from({length: 16}).map((_, i) => {
        const u = -2000 + i * 115;
        return <path key={i} d={quad([u, 0, v - 90], [u + 55, 0, v - 90], [u + 55, kerbH, v - 90], [u, kerbH, v - 90])} fill={c(C.kerbDark)} />;
      })}
      {col(-1900)}
      {/* booth: right side face, near face with glazing, roof slab */}
      <path d={quad([BOOTH.u1, 0, v - BOOTH.d], [BOOTH.u1, 0, v + BOOTH.d], [BOOTH.u1, BOOTH.h, v + BOOTH.d], [BOOTH.u1, BOOTH.h, v - BOOTH.d])} fill={c(C.boothShade)} />
      <path d={quad([BOOTH.u1, 110, v - BOOTH.d + 10], [BOOTH.u1, 110, v + BOOTH.d - 10], [BOOTH.u1, 215, v + BOOTH.d - 10], [BOOTH.u1, 215, v - BOOTH.d + 10])} fill={c(C.glassDark)} />
      <rect x={bx0} y={by1} width={bx1 - bx0} height={by0 - by1} fill={c(C.booth)} />
      <rect x={bx0 + (bx1 - bx0) * 0.08} y={P(0, 215, v - BOOTH.d)[1]} width={(bx1 - bx0) * 0.84} height={105 * k} fill={c(C.glass)} />
      <rect x={bx0} y={P(0, 95, v - BOOTH.d)[1]} width={bx1 - bx0} height={12 * k} fill={c('#8E989F')} />
      <path d={quad([BOOTH.u0 - 20, BOOTH.h, v - BOOTH.d - 15], [BOOTH.u1 + 20, BOOTH.h, v - BOOTH.d - 15], [BOOTH.u1 + 20, BOOTH.h + 22, v - BOOTH.d - 15], [BOOTH.u0 - 20, BOOTH.h + 22, v - BOOTH.d - 15])} fill={c('#8E989F')} />
      {/* boom: post box + red/white arm */}
      {(() => {
        const [px0, pyb] = P(bu - 20, 0, v + 40);
        const pyt = P(0, 115, v + 40)[1];
        return <rect x={px0} y={pyt} width={34 * k} height={pyb - pyt} fill={c('#F0C232')} />;
      })()}
      <line x1={arm0[0]} y1={arm0[1]} x2={arm1[0]} y2={arm1[1]} stroke={c('#F7F7F4')} strokeWidth={Math.max(1.5, 9 * k)} />
      <line x1={arm0[0]} y1={arm0[1]} x2={arm1[0]} y2={arm1[1]} stroke={c('#D42A22')} strokeWidth={Math.max(1.5, 9 * k)} strokeDasharray={`${tok(24 * k)} ${tok(24 * k)}`} />
      {col(CAN.u1 - 130)}
    </g>
  );
};

const Plaza: React.FC<{frame: number; between?: (vFar: number, vNear: number) => React.ReactNode}> = ({frame, between}) => {
  const {u0, u1, v0, v1, under, top, band0} = CAN;
  // lane signals on the exit fascia, one per lane centre
  const lanes = ISLANDS.slice(0, -1).map((v) => v - 175);
  const [fx0, fy0] = P(u1, top, v0);
  // national flag on the canopy, gently waving
  const flagBase = P(u1 - 160, top, v0 + 40);
  const fk = K(v0 + 40);
  const fw = 150 * fk;
  const fh = 100 * fk;
  const wave = (t: number) => Math.sin(frame * 0.18 - t * 3.2) * fh * 0.07 * t;
  const flagPath = (y0: number, y1: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      pts.push(`${tok(flagBase[0] + 3 + t * fw)} ${tok(flagBase[1] - 260 * fk + y0 * fh + wave(t))}`);
    }
    const back: string[] = [];
    for (let i = 8; i >= 0; i--) {
      const t = i / 8;
      back.push(`${tok(flagBase[0] + 3 + t * fw)} ${tok(flagBase[1] - 260 * fk + y1 * fh + wave(t))}`);
    }
    return `M ${pts.join(' L ')} L ${back.join(' L ')} Z`;
  };
  return (
    <g>
      {/* soffit (seen from below), with panel joints + flush lights */}
      <path d={quad([u0, under, v0], [u1, under, v0], [u1, under, v1], [u0, under, v1])} fill={C.soffit} />
      {[400, 900, 1400, 1900, 2400].map((v) => (
        <path key={v} d={quad([u0, under, v], [u1, under, v], [u1, under, v + 14], [u0, under, v + 14])} fill={C.soffitDark} opacity={0.7} />
      ))}
      {ISLANDS.slice(0, -1).map((v) => {
        const vv = v - 175;
        return [-1500, -1050, -600].map((u) => <path key={`${v}${u}`} d={quad([u, under, vv - 50], [u + 140, under, vv - 50], [u + 140, under, vv + 50], [u, under, vv + 50])} fill="#FFFFFF" opacity={0.85} />);
      })}
      {/* islands, far -> near (traffic of the plaza lanes is not shown: booths closed lanes read calmer) */}
      {ISLANDS.map((v, i) => (
        <g key={v}>
          <Island v={v} />
          {between?.(v, i + 1 < ISLANDS.length ? ISLANDS[i + 1] : -1000)}
        </g>
      ))}
      {/* exit fascia (right face, receding) */}
      <path d={quad([u1, under, v0], [u1, under, v1], [u1, top, v1], [u1, top, v0])} fill={C.canopyShade} />
      <path d={quad([u1, band0, v0], [u1, band0, v1], [u1, top - 18, v1], [u1, top - 18, v0])} fill={C.bandDark} />
      {lanes.map((v, i) => {
        const go = i >= 4 ? true : i % 3 !== 1; // a closed lane or two on our side
        const s = 34;
        const [x0, y0] = P(u1, band0 + 22, v - s);
        const [x1, y1] = P(u1, band0 + 22 + s * 2, v + s);
        return (
          <g key={v}>
            <path d={`M ${tok(x0)} ${tok(y0)} L ${tok(x1)} ${tok(P(u1, band0 + 22, v + s)[1])} L ${tok(x1)} ${tok(y1)} L ${tok(x0)} ${tok(P(u1, band0 + 22 + s * 2, v - s)[1])} Z`} fill="#15181C" />
            {go ? (
              <path d={`M ${tok((x0 + x1) / 2)} ${tok((y0 + y1) / 2 - 10 * K(v))} l ${tok(-9 * K(v))} ${tok(14 * K(v))} l ${tok(18 * K(v))} 0 Z`} fill="#35D07F" transform={`rotate(180 ${tok((x0 + x1) / 2)} ${tok((y0 + y1) / 2)})`} />
            ) : (
              <path d={`M ${tok(x0 + (x1 - x0) * 0.25)} ${tok(y0 + (y1 - y0) * 0.25)} L ${tok(x0 + (x1 - x0) * 0.75)} ${tok(y0 + (y1 - y0) * 0.75)} M ${tok(x0 + (x1 - x0) * 0.75)} ${tok(y0 + (y1 - y0) * 0.25)} L ${tok(x0 + (x1 - x0) * 0.25)} ${tok(y0 + (y1 - y0) * 0.75)}`} stroke="#FF3B2A" strokeWidth={Math.max(1.5, 7 * K(v))} />
            )}
          </g>
        );
      })}
      {/* near side fascia: white lip + blue band with the (unbranded) name */}
      {(() => {
        const [ax, ay] = P(u0, top, v0);
        const [bx, by] = P(u1, under, v0);
        const bandY = P(0, top - 18, v0)[1];
        const bandY1 = P(0, band0, v0)[1];
        const k = K(v0);
        return (
          <g>
            <rect x={ax} y={ay} width={bx - ax} height={by - ay} fill={C.canopy} />
            <rect x={ax} y={bandY} width={bx - ax} height={bandY1 - bandY} fill={C.band} />
            <rect x={ax} y={by - 6} width={bx - ax} height={6} fill="#000" opacity={0.12} />
            <text x={VPX + (u1 - 330) * k} y={bandY + (bandY1 - bandY) * 0.73} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={64 * k} letterSpacing={4 * k} fill="#FFFFFF">
              TOLL PLAZA
            </text>
          </g>
        );
      })()}
      {/* roof edge highlight */}
      <line x1={fx0} y1={fy0} x2={P(u1, top, v1)[0]} y2={P(u1, top, v1)[1]} stroke="#FFFFFF" strokeWidth={3} opacity={0.8} />
      {/* flag */}
      <line x1={flagBase[0]} y1={flagBase[1]} x2={flagBase[0]} y2={flagBase[1] - 270 * fk} stroke="#D9DCDE" strokeWidth={Math.max(2, 5 * fk)} />
      <path d={flagPath(0, 1 / 3)} fill="#FF9933" />
      <path d={flagPath(1 / 3, 2 / 3)} fill="#FFFFFF" />
      <path d={flagPath(2 / 3, 1)} fill="#138808" />
      <circle cx={flagBase[0] + 3 + fw / 2} cy={flagBase[1] - 260 * fk + fh / 2 + wave(0.5)} r={fh * 0.13} fill="none" stroke="#000080" strokeWidth={Math.max(1, fh * 0.03)} />
    </g>
  );
};

/** Indian informatory parking sign (blue panel, white P) + supplementary plate; base centre (0,0), cm. */
const ParkingSign: React.FC = () => (
  <g>
    <ellipse cx={-30} cy={2} rx={50} ry={6} fill={C.shadowSoft} />
    <rect x={-5} y={-300} width={10} height={300} fill={C.steel} />
    <rect x={-5} y={-300} width={4} height={300} fill={C.steelDark} />
    <rect x={-46} y={-330} width={92} height={120} rx={8} fill={C.sign} />
    <rect x={-41} y={-325} width={82} height={110} rx={5} fill="none" stroke="#FFFFFF" strokeWidth={3} />
    <text x={0} y={-236} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={88} fill="#FFFFFF">P</text>
    <rect x={-46} y={-204} width={92} height={30} rx={4} fill="#FFFFFF" />
    <text x={0} y={-182} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={17} letterSpacing={1} fill={C.sign}>REST BAY</text>
  </g>
);

const treeLine = (o: {factor: number; baseY: number; amp: number; scale: number; seed: number; drift: number}) => {
  const {factor, baseY, amp, scale, seed, drift} = o;
  const pts: string[] = [];
  for (let x = -24; x <= W + 24; x += 4) {
    const wx = x + drift * factor;
    const grove = 0.5 + 0.5 * noise1(wx / (scale * 2.6), seed + 2);
    const crown = Math.abs(Math.sin(wx / (scale * 0.22) + noise1(wx / scale, seed) * 2.2));
    const h = amp * (0.25 + 0.55 * grove + 0.2 * Math.sqrt(crown) * grove);
    pts.push(`${x} ${(baseY - h).toFixed(1)}`);
  }
  return `M -24 ${baseY + 40} L ${pts.join(' L ')} L ${W + 24} ${baseY + 40} Z`;
};

export type TollPlazaBayProps = {
  frame: number;
  /** traffic + flag + cloud drift (default true). false = a still plate */
  life?: boolean;
  /** riders / bikes. Rendered on the pavers, in front of the barrier; place with TOLLBAY / tollBayScaleAt */
  children?: React.ReactNode;
  /** foreground planter + shrubs in the bottom corners (default true) */
  foreground?: boolean;
};

export const TollPlazaBay: React.FC<TollPlazaBayProps> = ({frame, life = true, children, foreground = true}) => {
  const id = useSvgId('tpb');
  const t = life ? frame : 0;
  const kerbY = TOLLBAY.kerbY;
  const kb = tollBayScaleAt(kerbY); // barrier depth scale
  const railTop = HZ + (EYE - 78) * kb;
  const railBot = HZ + (EYE - 44) * kb;
  const roadNearY = HZ + EYE * K(-170);
  const farEdgeY = HZ + EYE * K(2980);
  const medY0 = HZ + EYE * K(1430);
  const medY1 = HZ + EYE * K(1330);
  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <linearGradient id={`${id}-sky`} x1={0} y1={0} x2={0} y2={HZ + 40} gradientUnits="userSpaceOnUse">
            {C.sky.map(([o, c], i) => (
              <stop key={i} offset={o} stopColor={c} />
            ))}
          </linearGradient>
          <radialGradient id={`${id}-sun`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor="#FFF7DF" stopOpacity={0.75} />
            <stop offset={0.25} stopColor="#FFF7DF" stopOpacity={0.32} />
            <stop offset={1} stopColor="#FFF7DF" stopOpacity={0} />
          </radialGradient>
          <linearGradient id={`${id}-haze`} x1={0} y1={0} x2={0} y2={1}>
            <stop offset={0} stopColor={C.haze} stopOpacity={0} />
            <stop offset={1} stopColor={C.haze} stopOpacity={0.85} />
          </linearGradient>
          <linearGradient id={`${id}-pave`} x1={0} y1={kerbY} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={mix(C.paver, C.haze, 0.12)} />
            <stop offset={0.5} stopColor={C.paver} />
            <stop offset={1} stopColor={mix(C.paver, '#9A968C', 0.4)} />
          </linearGradient>
          <linearGradient id={`${id}-road`} x1={0} y1={farEdgeY} x2={0} y2={roadNearY} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={mix(C.asphalt, C.haze, 0.25)} />
            <stop offset={1} stopColor={C.asphaltNear} />
          </linearGradient>
          <VGrad id={`${id}-rail`} stops={[[0, C.steelHi], [0.22, C.steel], [0.4, C.steelDark], [0.55, C.steel], [0.72, C.steelHi], [1, C.steelDark]]} />
          <filter id={`${id}-h1`} x="-5%" y="-20%" width="110%" height="140%">
            <feGaussianBlur stdDeviation="1.2" />
          </filter>
        </defs>

        {/* SKY */}
        <rect width={W} height={H} fill={`url(#${id}-sky)`} />
        <circle cx={905} cy={250} r={520} fill={`url(#${id}-sun)`} />
        <circle cx={905} cy={250} r={60} fill="#FFFFFF" opacity={0.95} />
        {[
          {x: 160, y: 300, w: 520, s: 3, tl: -5},
          {x: 700, y: 430, w: 420, s: 8, tl: -3},
        ].map((c) => (
          <Wisp key={c.s} x={wrap(c.x - t * 0.18 + 400, 1900) - 400} y={c.y} w={c.w} seed={c.s} opacity={0.42} tilt={c.tl} />
        ))}
        {[
          {x: 620, y: 640, w: 260, s: 11},
          {x: 1300, y: 600, w: 300, s: 5},
        ].map((c) => (
          <Cloud key={c.s} x={wrap(c.x - t * 0.25 + 300, 1700) - 300} y={c.y} w={c.w} seed={c.s} fill="#FFFFFF" shade="#BFD3EA" flat={0.8} opacity={0.92} />
        ))}

        {/* Bengal plains: hazy tree lines with palms */}
        {[
          {factor: 1, baseY: HZ + 4, amp: 22, scale: 60, seed: 4},
          {factor: 1, baseY: HZ + 14, amp: 32, scale: 80, seed: 9},
          {factor: 1, baseY: HZ + 26, amp: 42, scale: 100, seed: 15},
        ].map((r, i) => (
          <g key={i} filter={i < 2 ? `url(#${id}-h1)` : undefined}>
            <path d={treeLine({...r, drift: 300 + i * 500})} fill={C.ridges[i]} />
            {tiles(300 + i * 500, 1, 80 + i * 30, i * 37, 200).map(({k, x}) => {
              if (rnd(k * 3.1 + i) < 0.55) return null;
              const hh = r.amp * (1.6 + rnd(k * 1.7 + i) * 0.7);
              return <Palm key={k} x={x} y={r.baseY - r.amp * 0.2} h={hh} seed={k * 7 + i} fill={C.ridges[i]} shade={mix(C.ridges[i], '#1E3A3A', 0.12)} trunk={mix(C.ridges[i], '#1E3A3A', 0.06)} highlight={C.ridges[i]} />;
            })}
            <rect x={0} y={r.baseY - r.amp * 0.5} width={W} height={r.amp * 0.5 + 8} fill={`url(#${id}-haze)`} opacity={0.55 - i * 0.12} />
          </g>
        ))}
        {/* paddies up to the far road edge */}
        {[HZ + 26, HZ + 46, HZ + 70, HZ + 96].map((y0, ri, arr) => {
          const y1 = ri < arr.length - 1 ? arr[ri + 1] : farEdgeY - 6;
          const per = 160 + ri * 70;
          return (
            <g key={ri}>
              {tiles(ri * 400, 1, per, ri * 97, 100).map(({k, x}) => {
                const r = rnd(k * 3.7 + ri * 19);
                const fill = r < 0.25 ? mix(C.water, C.haze, 0.3 - ri * 0.06) : mix(C.fields[Math.floor(rnd(k * 2.1 + ri) * C.fields.length)], C.haze, 0.35 - ri * 0.08);
                return <rect key={k} x={x - 1} y={y0} width={per + 2} height={Math.max(0, y1 - y0)} fill={fill} />;
              })}
              <rect x={0} y={y0} width={W} height={1.5} fill={mix('#CFC29C', C.haze, 0.3)} opacity={0.7} />
            </g>
          );
        })}
        {/* trees on the far roadside */}
        {tiles(0, 1, 230, 60, 100).map(({k, x}) => {
          if (x < 380 || rnd(k * 2.17) < 0.3) return null;
          const by = farEdgeY - 4;
          const r = rnd(k * 5.3);
          return r < 0.55 ? (
            <Palm key={k} x={x + hash(k) * 40} y={by} h={130 + rnd(k * 3.3) * 50} seed={k * 5 + 1} fill={C.farFoliage} shade={C.farFoliageShade} trunk={mix('#8C7E6A', C.haze, 0.3)} highlight={mix(C.foliageHi, C.haze, 0.3)} />
          ) : (
            <g key={k} transform={`translate(${tok(x)} ${tok(by)})`}>
              <BlobCanopy blobs={treeBlobs('neem', 110 + rnd(k) * 30, k * 11 + 3)} fill={C.farFoliage} shade={C.farFoliageShade} lw={0} highlight={mix(C.foliageHi, C.haze, 0.3)} />
              <rect x={-3} y={-50} width={6} height={50} fill={mix('#5A4A3C', C.haze, 0.3)} />
            </g>
          );
        })}

        {/* CARRIAGEWAYS + plaza apron */}
        <rect x={0} y={farEdgeY} width={W} height={roadNearY - farEdgeY} fill={`url(#${id}-road)`} />
        {/* concrete apron under the plaza */}
        <path d={`M 0 ${tok(farEdgeY)} L ${tok(P(CAN.u1 + 260, 0, 2980)[0])} ${tok(farEdgeY)} L ${tok(P(CAN.u1 + 260, 0, -170)[0])} ${tok(roadNearY)} L 0 ${tok(roadNearY)} Z`} fill={mix(C.concrete, C.haze, 0.15)} />
        {/* median after the plaza */}
        <path d={`M ${tok(P(CAN.u1 + 600, 0, 1430)[0])} ${tok(medY0)} L ${W} ${tok(medY0)} L ${W} ${tok(medY1)} L ${tok(P(CAN.u1 + 600, 0, 1330)[0])} ${tok(medY1)} Z`} fill={mix('#5E8E4A', C.haze, 0.2)} />
        {/* lane lines after the plaza (white dashes) */}
        {[350, 700, 1750, 2100, 2450].map((v) => {
          const y = HZ + EYE * K(v);
          const k = K(v);
          const per = 900 * k;
          return Array.from({length: 6}).map((_, i) => {
            const x = P(CAN.u1 + 300, 0, v)[0] + i * per;
            return <rect key={`${v}-${i}`} x={x} y={y - 1} width={per * 0.4} height={Math.max(1.2, 12 * k)} fill={C.line} opacity={0.9} />;
          });
        })}
        <rect x={0} y={roadNearY - 6} width={W} height={4} fill={C.line} />

        {/* the toll plaza */}
        {/* (the traffic is interleaved with the booth islands by depth) */}
        <Plaza frame={t} between={(vFar, vNear) => <Traffic frame={t} lanes={LANES.filter((l) => l.v < vFar && l.v > vNear)} />} />

        {/* BAY: pavers from the kerb to the camera */}
        <rect x={0} y={roadNearY} width={W} height={kerbY - roadNearY} fill={mix('#6A9C4A', C.haze, 0.1)} />
        <rect x={0} y={kerbY} width={W} height={H - kerbY} fill={`url(#${id}-pave)`} />
        {/* paver courses (horizontal joints, denser with distance) */}
        {Array.from({length: 26}).map((_, i) => {
          // joints every 40 cm in depth: ground y for scale s = (y - HZ) / EYE
          const s = 0.92 * Math.pow(1.065, i);
          const y = HZ + EYE * s;
          if (y < kerbY + 4 || y > H) return null;
          return <rect key={i} x={0} y={y} width={W} height={Math.max(1, s * 0.9)} fill={C.paverDark} opacity={0.55} />;
        })}
        {Array.from({length: 23}).map((_, i) => {
          // joints running toward the vanishing point
          const u = (i - 11) * 120; // cm
          const xTop = VPX + u * tollBayScaleAt(kerbY);
          const xBot = VPX + u * tollBayScaleAt(H);
          return <line key={i} x1={xTop} y1={kerbY} x2={xBot} y2={H} stroke={C.paverDark} strokeWidth={1.2} opacity={0.35} />;
        })}
        {/* painted parking bay lines (white, toward the vanishing point) */}
        {[-560, -330, -100, 130, 360, 590].map((u, i) => {
          const s0 = tollBayScaleAt(1330);
          const s1 = tollBayScaleAt(1820);
          return (
            <path key={i} d={`M ${tok(VPX + u * s0 - 4)} 1330 L ${tok(VPX + u * s0 + 4)} 1330 L ${tok(VPX + u * s1 + 10)} 1820 L ${tok(VPX + u * s1 - 10)} 1820 Z`} fill="#F4F4F0" opacity={0.85} />
          );
        })}
        <path d={`M 0 1322 L ${W} 1322 L ${W} 1332 L 0 1332 Z`} fill="#F4F4F0" opacity={0.85} />
        {/* back kerb (black / yellow) */}
        <rect x={0} y={kerbY - 10} width={W} height={14} fill={C.yellow} />
        {Array.from({length: 14}).map((_, i) => (
          <rect key={i} x={i * 90 - 20} y={kerbY - 10} width={45} height={14} fill={C.kerbDark} />
        ))}
        <rect x={0} y={kerbY + 4} width={W} height={5} fill="#000" opacity={0.12} />
        {/* W-beam barrier separating the bay from the carriageway */}
        {Array.from({length: 7}).map((_, i) => {
          const x = i * 190 - 30;
          return (
            <g key={i}>
              <ellipse cx={x - 20} cy={kerbY - 2} rx={30} ry={4} fill={C.shadowSoft} />
              <rect x={x - 7} y={railTop - 8} width={14} height={kerbY - railTop} fill={C.post} />
              <rect x={x - 7} y={railTop - 8} width={5} height={kerbY - railTop} fill="#000" opacity={0.25} />
            </g>
          );
        })}
        <rect x={-10} y={railBot} width={W + 20} height={6} fill="#000" opacity={0.15} />
        <rect x={-10} y={railTop} width={W + 20} height={railBot - railTop} fill={`url(#${id}-rail)`} />
        {Array.from({length: 7}).map((_, i) => {
          const x = i * 190 - 30;
          return (
            <g key={i}>
              <rect x={x - 6} y={railTop - 18} width={12} height={14} rx={2} fill="#F4F5F2" />
              <rect x={x - 4} y={railTop - 16} width={8} height={7} rx={1} fill="#FF3B2A" />
            </g>
          );
        })}
        {/* P sign + planters at the back of the bay */}
        <g transform={`translate(${tok(860)} ${tok(kerbY + 30)}) scale(${tok(tollBayScaleAt(kerbY + 30), 3)})`}>
          <ParkingSign />
        </g>
        {[110, 980].map((x, i) => {
          const y = kerbY + 22;
          const s = tollBayScaleAt(y);
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${tok(s, 3)})`}>
              <ellipse cx={-10} cy={2} rx={70} ry={6} fill={C.shadowSoft} />
              <path d="M -55 0 L -60 -50 L 60 -50 L 55 0 Z" fill="#D9D6CE" />
              <rect x={-60} y={-50} width={120} height={7} fill="#EAE8E2" />
              <BlobCanopy blobs={treeBlobs('bush', 150, 9 + i * 4)} fill={C.foliage} shade={C.foliageShade} lw={0} highlight={C.foliageHi} />
            </g>
          );
        })}

        {/* riders / bikes */}
        {children}

        {/* foreground corners: planter edge with banana + shrub (keeps the frame from feeling empty) */}
        {foreground && (
          <g>
            <g transform="translate(-60 1960)">
              <BlobCanopy blobs={treeBlobs('bush', 380, 21)} fill={C.foliage} shade={C.foliageShade} lw={0} highlight={C.foliageHi} />
            </g>
            <Banana x={1060} y={1960} s={620} seed={33} fill={mix(C.foliage, '#A6D36A', 0.3)} shade={C.foliageShade} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
