import React from 'react';
import {BIKE} from '../geometry';
import {f, Glow, INK, LD, Line, LW, P, Panel, RIM, tube, useSafeId} from '../ink';
import {arcBand, ArtProps, Bolts, BrakeHose, Cable, CoilShock, forkFrame, PlateEdge, pol, Rod, Seam, Sprocket, TailGlow, tailFill} from './common';
import {isR15Custom, R15_PAINT, R15Paint, SLASH_STOPS} from './r15CustomPaint';

/**
 * The custom R15 of Episode 9 (liveries 'greypink' and 'pink' of variant 'r15'), right side facing right, and the
 * left side (`side="left"`, drawn in the same axes: mirror it with scale(-1 1) to face left). No maker's name,
 * model lettering, emblem or sponsor mark; blank plate. Colours: bikes/r15CustomPaint.ts.
 *
 * Published dimensions (maker's Indian product page and the maker's brochure, R15 V4 / R15M):
 *   overall length 1,990 mm · width 725 mm · height 1,135 mm · wheelbase 1,325 mm · seat height 815 mm ·
 *   minimum ground clearance 170 mm · kerb weight 141 / 142 kg · tank 11 L ·
 *   tyres 100/80-17 front (outer radius 296 mm), 140/70R17 rear (outer radius 314 mm), tubeless, cast wheels ·
 *   telescopic upside-down fork, 37 mm inner tubes · linked monoshock, aluminium swingarm · Deltabox frame ·
 *   282 mm front disc, 220 mm rear disc, dual-channel ABS · LED headlight with a centre projector, LED position lights.
 *   Caster / trail are NOT published by the maker for India; third-party tables say 26° / 98 mm (unconfirmed).
 *   The shared geometry (BIKE.r15) uses 25°, kept here so that this bike steers about the same axis.
 * Sources: yamaha-motor-india.com/yamaha-r15v4.html (specification table), the maker's R15M e-brochure (PDF),
 *   motorcyclespecs.co.za and ultimatespecs.com for caster / trail / suspension travel.
 *
 * Measured on a centimetre grid laid over the maker's true right-side and left-side studio pictures, scaled from the
 * wheelbase (cm, rear-axle origin, up = negative):
 *   screen top (115, −113) · mirror head (132, −105) on a stalk from the upper fairing (133, −93) ·
 *   nose tip (143, −68) · upper edge of the side fairing (103, −76) → (140, −69) · front indicator on the fairing
 *   flank (107, −52) · belly bottom −17 at x 86–100, rising to a point at (47, −22) · cut-out with the round
 *   crankcase cover (76, −31) · clutch cover (63, −37), r 9 · tank top −96 at x 68–76, tank x 47–97 ·
 *   rider seat −81 at x 25–45 · pillion pad up to −95 at x 5–10 · tail tip (−33, −97), tail lamp under it ·
 *   plate hanger arm (−8, −83) → (−35, −80), plate down to (−40, −58), indicator (−34, −76), side reflector
 *   (−34, −68) · open air between the tail and the tyre · stubby black silencer (48, −22) → (−9, −47) at about 22°,
 *   silver end cap x −9…0 · rear-set hanger (28, −48)…(47, −31) · gold outer fork tube down to (124, −50), bright
 *   inner tube to (128, −41), black axle clamp · front caliper behind the fork leg, centre (120, −32) ·
 *   front disc r 14.1, rear disc r 11 · ten slim spokes · front mudguard tip (148, −58).
 * Compromises, on purpose: the grip (98, −90) and the peg (40, −34) sit 3 to 4 cm from the measured places
 * (101, −87) and (37, −33) so that the shared rider pose of BIKE.r15 still lands on them.
 * By eye: engine covers, the hoses, the linkage under the swingarm pivot, the far side.
 */
const S = BIKE.r15;
const WB = S.wheelbase;
const RR = S.rearR;
const FR = S.frontR;
const FA: P = [WB, -FR];
const RA: P = [0, -RR];
const fp = forkFrame(FA, S.rake);

const SATIN = '#232529';
const SATIN_SH = '#0C0C0E';
const PLASTIC = '#18191C';
const INNER = '#101113';
const ALU = '#B4B8BE';
const ALU_SH = '#7B8088';
const ARM = '#4A4E55';
const ARM_SH = '#2A2D32';
const GOLD = '#C9A23A';
const GOLD_SH = '#8A6A1E';
const CHROME = '#D5D9DE';
const DISC = '#A9ADB2';

// ---- outlines (also used by the sheets for call-outs)
const FAIRING =
  'M103 -76.5 L121 -73.2 L140 -69.4 L143.4 -67.6 L141.6 -66.4 L131 -64.6 L121 -62.4 Q115.4 -58.6 111 -50.6 Q106 -41.4 102.6 -37 ' +
  'Q100.6 -30 100.4 -20 Q100.2 -17.6 97.6 -17.4 L86 -17 Q83 -17.4 81 -18.8 L60 -21.4 L47.4 -22 L52.6 -26.2 L57.4 -30.2 L62.4 -31.6 ' +
  'Q68.6 -35.6 66.4 -40.6 Q63 -46 58 -50.6 L73 -55.6 L88 -62 L96.6 -68.4 Z';
const BELLY =
  'M63.6 -44.6 C74 -42.4 88 -41 102.6 -37 Q100.6 -30 100.4 -20 Q100.2 -17.6 97.6 -17.4 L86 -17 Q83 -17.4 81 -18.8 L60 -21.4 L47.4 -22 L52.6 -26.2 L57.4 -30.2 L62.4 -31.6 ' +
  'Q68.6 -35.6 66.4 -40.6 Z';
const WINDOW = 'M65.4 -28 L72 -36.4 Q75 -38.6 79 -38.4 L86 -37.4 Q88.6 -35 87.4 -31.6 L85 -28.4 Q80 -26.4 75 -26.4 Z';
const COWL =
  'M103.6 -104.4 L106.4 -105.2 Q116 -102.6 124 -97.6 L131.6 -92.6 Q137 -86 140.6 -78 L143.2 -70 L143.4 -67.8 L137 -70.2 L131.6 -77.6 ' +
  'Q128.6 -84.4 124.4 -89.6 Q117 -95.6 108.6 -99.6 L104.6 -101.6 Z';
const SCREEN = 'M104 -104.6 L105.4 -109.4 Q106.4 -111.6 109 -112 L114.6 -113 Q117 -113 118.6 -111.2 L134.6 -92.4 L131.6 -92.6 Q124 -97.6 116 -102.6 L106.4 -105.2 Z';
const TANK =
  'M47 -80.4 Q47.6 -84 50.6 -87.4 Q55 -91.6 62 -94 Q69 -96.2 76 -95.8 L88 -93.6 Q93 -91.6 95.6 -86.6 L97.4 -80.4 L92 -77.4 L84.6 -73.2 ' +
  'Q82 -72 79 -72 L60 -72.4 L50 -73.6 Q46.4 -75.6 47 -80.4 Z';
const TAIL = 'M-15.6 -96.2 L3 -92.6 L8.6 -89 L12 -86 Q17 -81.6 22 -79 L31.6 -74.4 L23 -75 Q14 -76.4 8 -80.6 L2 -86 L-8 -91.4 Z';
const MUFFLER = 'M49.6 -31.4 L28 -39 L0.6 -48.6 L-8.8 -47 L-8.2 -35.4 L-1.6 -33.6 L22 -24.2 L34 -21.4 L46 -20.6 Q51 -22 51.6 -26 Z';
const bar = (x0: number, x1: number, y: number, h: number, s: number) => `M${x0 + s} ${y} L${x1} ${y + h * 0.5} L${x1 - 2.4} ${y + h * 0.86} L${x0} ${y + h} Z`;
/** the slash on the side fairing: four staggered blades stepping down along the frame line */
const SLASH = [bar(102, 136, -71.4, 3.4, 3), bar(96, 131, -66.4, 3.6, 3), bar(89, 122, -61.2, 3.4, 2.8), bar(80, 109, -56.4, 2.8, 2.4)].join(' ');
const TAIL_SLASH = [bar(-11, 16, -88.6, 2.2, 2), bar(-5, 12, -85.4, 1.6, 1.6)].join(' ');

/** clear-lens indicator: bright body, amber bulb inside, amber glow when lit */
const ClearLamp: React.FC<{x: number; y: number; on: boolean; rx?: number; ry?: number; far?: boolean}> = ({x, y, on, rx = 3.2, ry = 1.8, far}) => (
  <g opacity={far && !on ? 0.8 : 1}>
    {on ? <Glow cx={x} cy={y} r={ry * 7} color="#FFA51F" o={0.9} /> : null}
    <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={on ? '#FFE07A' : far ? '#8E9298' : '#E3E6EA'} stroke={INK} strokeWidth={LD} />
    {!on ? <ellipse cx={x + rx * 0.2} cy={y} rx={rx * 0.34} ry={ry * 0.5} fill="#E19A3C" opacity={far ? 0.5 : 0.9} /> : null}
    {!far ? <path d={`M${x - rx * 0.5} ${y - ry * 0.5} L${x + rx * 0.4} ${y - ry * 0.5}`} stroke="#FFFFFF" strokeWidth={0.4} strokeLinecap="round" opacity={0.9} /> : null}
  </g>
);

const Grad: React.FC<{id: string; x1: number; x2: number; c: string[]}> = ({id, x1, x2, c}) => (
  <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x1} y1={0} x2={x2} y2={0}>
    {c.map((col, i) => (
      <stop key={i} offset={c.length === 4 ? SLASH_STOPS[i] : i / (c.length - 1)} stopColor={col} />
    ))}
  </linearGradient>
);

export type R15CustomProps = ArtProps & {
  /** which flank faces the viewer (default 'right'). 'left' = chain, sprocket, gear lever and side stand; no silencer */
  side?: 'right' | 'left';
  /** side stand down (parked). It is on the left flank: from the right it shows under the belly */
  stand?: boolean;
};

export const R15CustomArt: React.FC<R15CustomProps> = ({bob, lights, rearWheel, frontWheel, livery, detail = 'full', side = 'right', stand = false}) => {
  const uid = useSafeId();
  const p: R15Paint = R15_PAINT[isR15Custom(livery) ? livery : 'greypink'];
  const fine = detail === 'full';
  const left = side === 'left';
  const B = `translate(0 ${bob})`;
  const pivot: P = [50, -43 + bob];
  const rim = p.matt ? p.bodyHi : RIM;
  const rimW: P = p.matt ? [-0.5, 0.6] : [-0.9, 1];
  /** painted panel: gloss = crescent shade with dots and a bright edge; matt = a soft shade and a dim edge */
  const Body: React.FC<{d: string; c?: string; sh?: string; k?: number; children?: React.ReactNode}> = ({d, c = p.body, sh = p.bodySh, k = 1, children}) => (
    <Panel d={d} fill={c} shade={sh} sh={[2.2 * k, -2.8 * k]} rim={rim} rimW={rimW} ht={!p.matt}>
      {children}
    </Panel>
  );
  const sgn = left ? lights.left : lights.right;
  const sgnFar = left ? lights.right : lights.left;
  const standPivot: P = [61, -21.4];

  return (
    <g>
      <defs>
        <Grad id={uid + 'a'} x1={80} x2={138} c={p.slash} />
        <Grad id={uid + 'b'} x1={-11} x2={16} c={p.slash} />
        <Grad id={uid + 'c'} x1={58} x2={90} c={p.tankLine} />
      </defs>

      {/* ================= far side ================= */}
      <g transform={B}>
        <ClearLamp x={-35.4} y={-75.4} on={sgnFar} far rx={2.4} ry={1.5} />
        {/* far mirror */}
        <path d={tube([130.6, -93.6], [131.6, -100], 1.6, 1.4)} fill="#0E0E10" stroke={INK} strokeWidth={LD} />
        <path d="M126 -107.6 Q129.6 -110 134.6 -108 L135 -101.6 L128.4 -100 Z" fill="#0E0E10" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        {/* far clip-on and lever */}
        <path d={tube([93, -91.2], [99, -89.8], 3, 3)} fill="#0E0E10" stroke={INK} strokeWidth={LD} />
        {/* far peg */}
        <circle cx={38.4} cy={-35} r={1.9} fill="#0E0E10" stroke={INK} strokeWidth={LD} />
      </g>
      {/* far fork leg */}
      <path d={tube(fp(-2, -2.4), fp(13, -2.4), 5, 4.6)} fill="#0B0B0D" stroke={INK} strokeWidth={LD} />
      <path d={tube(fp(11, -2.4), fp(27 + bob * 0.9, -2.4), 3.2, 3.2, false)} fill="#6F747B" stroke={INK} strokeWidth={LD} />
      <g transform={B}>
        <path d={tube(fp(23, -2.4), fp(56, -2.4), 4.6, 4.6, false)} fill={GOLD_SH} stroke={INK} strokeWidth={LD} />
      </g>
      {/* side stand seen from the right: only when it is down, a leg under the belly on the far side */}
      {!left && stand ? (
        <g>
          <path d={tube([standPivot[0], standPivot[1] + bob], [53.4, -1.2], 2, 1.7)} fill="#0E0E10" stroke={INK} strokeWidth={LD} />
          <path d={tube([50.4, -0.9], [56, -0.9], 1.5, 1.5)} fill="#0E0E10" stroke={INK} strokeWidth={LD} />
        </g>
      ) : null}
      {left ? (
        <g>
          {/* what is on the far (right) flank, seen through the wheels: silencer, both discs and the front caliper */}
          <g transform={B}>
            <path d={MUFFLER} fill="#0E0E10" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
            <path d="M-8.8 -47 L0.6 -48.6 L-1.6 -33.6 L-8.2 -35.4 Z" fill="#6F747B" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
          </g>
          <circle cx={FA[0]} cy={FA[1]} r={11.6} fill="none" stroke={INK} strokeWidth={5.6} />
          <circle cx={FA[0]} cy={FA[1]} r={11.6} fill="none" stroke="#7F848B" strokeWidth={4.8} />
          <circle cx={FA[0]} cy={FA[1]} r={11.6} fill="none" stroke="#4A4E55" strokeWidth={0.7} strokeDasharray="0.01 2.6" strokeLinecap="round" />
          <path d={tube(pol(FA, 11.7, -176), pol(FA, 11.7, -150), 4.6, 4.6)} fill="#0E0E10" stroke={INK} strokeWidth={LD} />
          <circle cx={0} cy={-RR} r={8.8} fill="none" stroke={INK} strokeWidth={4.6} />
          <circle cx={0} cy={-RR} r={8.8} fill="none" stroke="#7F848B" strokeWidth={3.8} />
        </g>
      ) : (
        <g>
          {/* chain and sprocket are on the far (left) flank */}
          <path d={`M0 ${-RR - 9.6} L56 ${-43.2 + bob} M0 ${-RR + 9.6} L56 ${-36.8 + bob}`} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
          <path d={`M0 ${-RR - 9.6} L56 ${-43.2 + bob} M0 ${-RR + 9.6} L56 ${-36.8 + bob}`} stroke="#55585E" strokeWidth={1.1} strokeLinecap="round" strokeDasharray="0.9 0.6" />
          <Sprocket c={RA} r={9.6} />
        </g>
      )}

      {/* ================= wheels ================= */}
      {rearWheel}
      {frontWheel}

      {/* ABS tone rings at both hubs */}
      {fine ? (
        <g fill="none">
          <circle cx={FA[0]} cy={FA[1]} r={5.6} stroke={INK} strokeWidth={1.7} />
          <circle cx={FA[0]} cy={FA[1]} r={5.6} stroke="#C4C9CF" strokeWidth={1.1} strokeDasharray="0.55 0.55" />
          <circle cx={0} cy={-RR} r={5.8} stroke={INK} strokeWidth={1.7} />
          <circle cx={0} cy={-RR} r={5.8} stroke="#C4C9CF" strokeWidth={1.1} strokeDasharray="0.55 0.55" />
        </g>
      ) : null}

      {/* ================= swingarm (aluminium, dark anodised), hugger ================= */}
      {left ? (
        <g>
          <path d={`M0 ${-RR - 9.6} L56 ${-43.2 + bob} M0 ${-RR + 9.6} L56 ${-36.8 + bob}`} stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
          <path d={`M0 ${-RR - 9.6} L56 ${-43.2 + bob} M0 ${-RR + 9.6} L56 ${-36.8 + bob}`} stroke="#6A6E75" strokeWidth={1.2} strokeLinecap="round" strokeDasharray="0.9 0.6" />
          <Sprocket c={RA} r={9.6} fill="#55595F" />
        </g>
      ) : null}
      <Panel
        d={`M${pivot[0] + 2} ${pivot[1] - 4.6} C34 ${pivot[1] - 3} 14 ${-RR - 5.4} 2 ${-RR - 4} L-3.4 ${-RR - 1.8} L-3.4 ${-RR + 2.2} L2 ${-RR + 3.6} C16 ${-RR + 3.4} 34 ${pivot[1] + 5.6} ${pivot[0] + 2} ${pivot[1] + 4} Z`}
        fill={ARM}
        shade={ARM_SH}
        sh={[0, -1.8]}
        rim="#8E939A"
        rimW={[0, 0.7]}
        ht={false}
      />
      <Line d={`M${pivot[0] - 6} ${pivot[1] - 0.4} C32 ${pivot[1]} 14 ${-RR - 0.8} 7 ${-RR - 0.4}`} c={ARM_SH} w={0.6} />
      <rect x={-3.2} y={-RR - 2.6} width={8.4} height={5.2} rx={1.2} fill="#34373C" stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-RR} r={1.7} fill="#C4C9CF" stroke={INK} strokeWidth={0.6} />
      {fine ? <path d={`M6.4 ${-RR - 1.4} v2.8 M8 ${-RR - 1.4} v2.8 M9.6 ${-RR - 1.4} v2.8`} stroke="#8E939A" strokeWidth={0.35} strokeLinecap="round" /> : null}
      {/* tyre hugger on the swingarm, with its tail-end flap */}
      <Panel d={arcBand(RA, RR + 1.4, RR + 4, -148, -64, 0.5, 1.4)} fill={PLASTIC} shade={SATIN_SH} sh={[0.5, -1]} rim="#3E4148" />
      <Panel d={`M${f(pol(RA, RR + 1.6, -146))} L${f(pol(RA, RR + 4, -146))} L-33.6 -49 L-30.6 -45.6 Z`} fill={PLASTIC} shade={false} rim="#3E4148" stroke={LD + 0.2} />
      {left ? (
        <g>
          {/* chain guard on the arm, rear sprocket bolts */}
          <Panel d={`M6 ${-RR - 12.6} L44 ${pivot[1] - 5.4} L47 ${pivot[1] - 2} L44 ${pivot[1] - 0.6} L8 ${-RR - 8.6} Z`} fill={PLASTIC} shade={SATIN_SH} sh={[0, -1]} rim="#3E4148" />
          {fine ? <Bolts at={[[14, -RR - 9.6], [38, pivot[1] - 3.6], ...[0, 72, 144, 216, 288].map((a): P => pol(RA, 5.2, a + 20))]} r={0.5} /> : null}
        </g>
      ) : fine ? (
        <BrakeHose d={`M-5 ${-RR - 6} Q8 ${-RR - 10} 24 ${pivot[1] - 4} L40 ${-49 + bob}`} />
      ) : null}

      {/* ================= front end, unsprung: bright inner tube, axle clamp, caliper lugs, mudguard ================= */}
      <Panel d={tube(fp(9), fp(27 + bob * 0.9), 3.8, 3.8, false)} fill={CHROME} shade="#8A8F96" sh={[1.2, 0.5]} rim="#FFFFFF" rimW={[-0.5, -0.2]} ht={false} stroke={LD + 0.2} />
      {!left ? (
        <g>
          <path d={tube(fp(9.4, -1.6), pol(FA, 13.4, -160), 2.6, 2.2)} fill={SATIN} stroke={INK} strokeWidth={LD} />
          <path d={tube(fp(1.4, -1.6), pol(FA, 12, 176), 2.6, 2.2)} fill={SATIN} stroke={INK} strokeWidth={LD} />
        </g>
      ) : null}
      <Panel d={tube(fp(-3.2), fp(13.4), 6.2, 5.2)} fill={SATIN} shade={SATIN_SH} sh={[1.6, 0.6]} rim="#4A4E55" rimW={[-0.6, -0.2]} ht={false} />
      <circle cx={FA[0]} cy={FA[1]} r={2.3} fill="#34373C" stroke={INK} strokeWidth={LD} />
      <circle cx={FA[0]} cy={FA[1]} r={1.2} fill="#C4C9CF" stroke={INK} strokeWidth={0.4} />
      {fine ? <Bolts at={[fp(-1.4, 2.2), fp(2, 2.2)]} r={0.5} /> : null}
      <Panel d={arcBand(FA, FR + 1.4, FR + 4.4, -128, -60, 0.4, 2.3)} fill={p.guard} shade={p.guardSh} sh={[0.5, -1]} rim={p.guard === p.body ? rim : '#4A4E55'} rimW={[0, 0.8]} ht={!p.matt} />
      <Panel d={`M${f(fp(30.6, 1.2))} L${f(fp(33.6, 6))} L${f(fp(9, 7.6))} L${f(fp(5.4, 5.6))} L${f(fp(8.6, 2.9))} L${f(fp(20, 2.3))} Z`} fill={PLASTIC} shade={SATIN_SH} sh={[1, 0.4]} rim="#3E4148" stroke={LD + 0.2} />
      {fine ? (
        <g>
          <Bolts at={[fp(19, 4), fp(12.4, 4.6)]} r={0.6} />
          {!left ? <BrakeHose d={`M${f(pol(FA, 13.6, -168))} Q${f(fp(14, -8))} ${f(fp(22, -5))} L${f(fp(34, -4))}`} /> : null}
        </g>
      ) : null}

      {/* ================= sprung body ================= */}
      <g transform={B}>
        {/* dark under-structure: no sky inside the bike, but open air under the tail */}
        <path d="M8 -80.6 L48 -75 L98 -78 L112 -60 L110 -38 L100 -22 L52 -23 L46 -27 L44 -48 L36 -51 L24 -60 L12 -72 Z" fill={INNER} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        {/* monoshock and a hint of its linkage */}
        <CoilShock a={[41, -58]} b={[47.4, -41]} w={4} spring="#8E939A" coils={6} />
        <path d={tube([46.6, -29.4], [40, -26.6], 2.4, 2.2)} fill="#34373C" stroke={INK} strokeWidth={LD} />
        <path d={tube([40, -26.6], [34, -31.6], 1.5, 1.5)} fill="#55595F" stroke={INK} strokeWidth={LD} />
        {/* radiator side with its guard, between the fairing and the front tyre */}
        <Panel d="M103 -56 L113.6 -59.6 L111.4 -40 L102.6 -35.6 Z" fill="#1B1C1F" shade={false} rim="#454950" stroke={LD + 0.2} />
        {fine ? <path d="M104.6 -53.6 L112.4 -56.4 M104.4 -50.6 L112 -53.2 M104.2 -47.6 L111.6 -50 M104 -44.6 L111.4 -46.8 M103.8 -41.6 L111.2 -43.6 M103.6 -38.6 L111 -40.4" stroke="#565B63" strokeWidth={0.45} strokeLinecap="round" /> : null}

        {/* plate hanger: a long slim arm, blank plate, clear indicator, side reflector. Open air above the tyre */}
        <Panel d={tube([-8, -83.2], [-34.4, -80.4], 3.2, 2.2)} fill={PLASTIC} shade={SATIN_SH} sh={[0.3, -0.8]} rim="#3E4148" stroke={LD + 0.2} />
        <Panel d="M-32 -81.6 L-36.6 -80.6 L-40.6 -59.4 L-38.6 -58.6 L-34.6 -70 Z" fill={PLASTIC} shade={false} rim="#3E4148" stroke={LD + 0.2} />
        <PlateEdge x={-39.4} y={-66} h={13.6} tilt={11} />
        <path d={tube([-33.6, -76], [-35.6, -75.6], 1.4, 1.4)} fill={INK} />
        <ClearLamp x={-35.6} y={-75.8} on={sgn} rx={2.7} ry={1.7} />
        <circle cx={-34.2} cy={-68} r={3.1} fill="#1B1C1F" stroke={INK} strokeWidth={LD} />
        <circle cx={-34.2} cy={-68} r={2.3} fill="#E8891C" />
        {fine ? <circle cx={-34.2} cy={-68} r={1.2} fill="none" stroke="#FFC46B" strokeWidth={0.35} /> : null}

        {/* subframe struts, pillion peg (folded) on its hanger */}
        <Rod pts={[[27, -63], [36, -52]]} w={2} fill={SATIN} />
        <Rod pts={[[26, -62.4], [15.4, -54.6]]} w={2.2} fill={SATIN} hi="#4A4E55" />
        <path d={tube([9.6, -51.8], [16.4, -55.4], 2.6, 2.6)} fill="#8E939A" stroke={INK} strokeWidth={LD} />
        {fine ? <path d="M10.6 -52 L15.6 -54.6" stroke="#3A3D43" strokeWidth={0.5} strokeDasharray="0.6 0.6" /> : null}

        {/* engine: crankcase, the big round clutch cover (right) or the generator cover and sprocket cover (left) */}
        <Panel d="M47 -46 L60 -53 L72 -50 L74 -30 L67 -23.6 L52 -23.6 Z" fill="#2A2C30" shade="#131416" sh={[1.4, -1.6]} rim="#50545B" />
        {left ? (
          <g>
            <circle cx={66} cy={-34} r={7.6} fill="#26282C" stroke={INK} strokeWidth={LD + 0.2} />
            <circle cx={66} cy={-34} r={5.2} fill="none" stroke="#50545B" strokeWidth={0.5} />
            <Panel d="M48.6 -46.6 L59.6 -46 L62 -38.6 L58 -33.6 L50 -34 Z" fill={PLASTIC} shade={SATIN_SH} sh={[0.6, -0.8]} rim="#3E4148" stroke={LD + 0.2} />
            {fine ? <Bolts at={[[60.6, -39.6], [71.4, -39.6], [66, -27.4], [51, -44.6], [57.6, -36]]} r={0.5} c="#8D9298" /> : null}
          </g>
        ) : (
          <g>
            <circle cx={63} cy={-37.4} r={9} fill="#232529" stroke={INK} strokeWidth={LD + 0.2} />
            <circle cx={63} cy={-37.4} r={6.2} fill="#1B1C1F" stroke="#50545B" strokeWidth={0.5} />
            <path d="M57.6 -42.6 A7.6 7.6 0 0 1 68.4 -42.8" fill="none" stroke="#6A6F77" strokeWidth={0.5} strokeLinecap="round" />
            {fine ? (
              <g fill="none" strokeLinecap="round">
                <path d="M59.6 -40.4 Q63 -43 66.4 -40.4 M59 -37.4 H67 M59.6 -34.4 Q63 -31.8 66.4 -34.4" stroke="#3E4148" strokeWidth={0.6} />
                <circle cx={63} cy={-37.4} r={1.5} stroke="#6A6F77" strokeWidth={0.5} />
                <path d="M61 -46.6 L57.6 -51.6" stroke={INK} strokeWidth={1.6} />
                <path d="M61 -46.6 L57.6 -51.6" stroke="#8E939A" strokeWidth={0.8} />
              </g>
            ) : null}
            {fine ? <Bolts at={[0, 60, 120, 180, 240, 300].map((a): P => pol([63, -37.4], 7.7, a + 20))} r={0.5} c="#8D9298" /> : null}
            <circle cx={54.6} cy={-27.4} r={1.7} fill="#3A3D43" stroke={INK} strokeWidth={LD} />
            <circle cx={54.6} cy={-27.4} r={0.8} fill="#C9A23A" opacity={0.8} />
          </g>
        )}

        {/* Deltabox-style frame spar from the steering head to the swingarm pivot, pivot plate */}
        <Panel d="M100 -79.6 L96 -80 L84 -73 L62 -72.4 L50 -68 L45 -50 L46 -27 L53 -24.6 L57.4 -30.2 L58 -50.6 L73 -55.6 L88 -62 L96.6 -68.4 L103 -76.5 Z" fill="#2B2D31" shade="#141517" sh={[1.4, -2]} rim="#6A6F77" rimW={[-0.5, 0.7]} />
        <path d="M52.6 -62 L60 -64.6 L84 -67 L95 -74" fill="none" stroke="#0A0A0B" strokeWidth={0.7} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M55 -58 Q57 -50 56.6 -40" fill="none" stroke="#4A4E55" strokeWidth={0.6} strokeLinecap="round" />
        <circle cx={50} cy={-43} r={2.3} fill="#34373C" stroke={INK} strokeWidth={LD} />
        {fine ? <Bolts at={[[80, -68.6], [57, -52.4], [49.6, -31], [51, -58]]} r={0.7} /> : null}

        {left ? (
          <g>
            {/* side stand on this flank: folded along the belly, or down on the ground */}
            {stand ? null : (
              <g>
                <path d={tube(standPivot, [35, -17.6], 2, 1.7)} fill="#1B1C1F" stroke={INK} strokeWidth={LD} />
                <path d={tube([35.4, -19], [34.2, -16], 1.6, 1.6)} fill="#1B1C1F" stroke={INK} strokeWidth={LD} />
              </g>
            )}
            <circle cx={standPivot[0]} cy={standPivot[1]} r={1.5} fill="#55595F" stroke={INK} strokeWidth={LD} />
          </g>
        ) : (
          <g>
            {/* exhaust: header and catalyser under the belly, stubby silencer with its heat shield and silver end cap */}
            <Rod pts={[[92, -27], [80, -20.4], [66, -19.6]]} w={3} fill="#26272B" />
            <Panel d="M45 -24 L72 -21.6 L74.6 -18.8 L70 -16.4 L50 -17 L44 -19.6 Z" fill="#1F2023" shade={SATIN_SH} sh={[0.4, -0.9]} rim="#4A4E55" stroke={LD + 0.2} />
            <path d="M58 -22.6 L58.4 -16.8 M61 -22.4 L61.4 -16.8" stroke="#55595F" strokeWidth={0.5} />
            <Panel d={MUFFLER} fill="#1D1E21" shade={SATIN_SH} sh={[0.8, -2]} rim="#50545B" />
            <path d="M45 -31.6 L5 -45.4 L4 -40.6 L41 -27.6 Z" fill="#141517" stroke={INK} strokeWidth={0.45} strokeLinejoin="round" />
            <path d="M43 -30 L7 -42.4" stroke="#3E4148" strokeWidth={0.6} strokeLinecap="round" />
            {fine ? <path d="M36 -31 l-4.6 -1.6 M29 -33.4 l-4.6 -1.6 M22 -35.8 l-4.6 -1.6 M15 -38.2 l-4.6 -1.6" stroke="#050506" strokeWidth={1.1} strokeLinecap="round" /> : null}
            <Panel d="M-8.8 -47 L0.6 -48.6 L-1.6 -33.6 L-8.2 -35.4 Z" fill="#C9CDD2" shade="#8A8F96" sh={[0.5, -0.9]} stroke={LD + 0.2} ht={false} />
            <path d="M-8.6 -44.6 L-8.2 -37.6" stroke={INK} strokeWidth={1.4} strokeLinecap="round" />
            {fine ? <Bolts at={[[39, -31.6], [10, -41.6], [-3.6, -44.6], [-4.4, -37.4]]} r={0.55} /> : null}
          </g>
        )}

        {/* rear-set: aluminium hanger and heel plate with two cut-outs, peg, pedal (brake on the right, gear on the left) */}
        <Panel d="M27.6 -47.6 L31 -49.4 L39.6 -45.6 L47.6 -36.4 L46.6 -31 L40.6 -30 L36 -33 L31 -40 Z" fill={ALU} shade={ALU_SH} sh={[0.6, -0.8]} rim="#F0F2F4" stroke={LD + 0.2} ht={false}>
          <path d="M32.4 -44.8 L38.4 -42.4 L36.6 -38.2 Z M39.4 -39.6 L43.8 -36.4 L40.4 -33.4 Z" fill="#17181B" stroke={INK} strokeWidth={0.4} strokeLinejoin="round" />
        </Panel>
        {fine ? <Bolts at={[[30.4, -46.8], [39.4, -44], [45.4, -35.2]]} r={0.6} c="#3A3D43" /> : null}
        <path d={tube([44.6, -33.4], [52.4, -29.2], 1.8, 1.4)} fill={ALU} stroke={INK} strokeWidth={LD} />
        <path d={tube([52, -29.6], [55.4, -28.4], 2.4, 2.4)} fill="#26282C" stroke={INK} strokeWidth={LD} />
        <circle cx={40} cy={-34.4} r={2.4} fill="#2A2B2F" stroke={INK} strokeWidth={LD} />
        <circle cx={40} cy={-34.4} r={1.1} fill="#8E939A" />
        <path d="M39.6 -32 L38.8 -28.8" stroke={INK} strokeWidth={0.9} strokeLinecap="round" />
        {left ? (
          <Rod pts={[[50, -30.8], [57.6, -38.4]]} w={1.1} fill="#8E939A" />
        ) : (
          <g>
            {/* rear master cylinder and its reservoir with a hose */}
            <path d={tube([34.6, -45.6], [33.6, -51], 2.4, 2.2)} fill="#34373C" stroke={INK} strokeWidth={LD} />
            <Cable d="M34 -51 Q32 -53.4 34.4 -55" />
            <rect x={32.6} y={-60.4} width={4.6} height={5.6} rx={1} fill="#C9CDD2" fillOpacity={0.75} stroke={INK} strokeWidth={LD} />
            <rect x={32.2} y={-61.6} width={5.4} height={1.8} rx={0.6} fill="#1B1C1F" stroke={INK} strokeWidth={0.4} />
          </g>
        )}

        {/* black side cover under the seat */}
        <Panel d="M12 -79 L47 -75 L52 -70 L49.6 -60.6 L40 -58 L28 -62 L18 -70 Z" fill="#232529" shade="#0E0F11" sh={[1, -1.4]} rim="#5A5E66" />
        <path d="M24 -72 L44 -70.4 L46 -64.4 L38.6 -62 L28.6 -65.6 Z" fill="#0E0F11" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        {fine ? <Bolts at={[[21.6, -72.6], [48, -63]]} r={0.6} /> : null}

        {/* ---- front, sprung: gold upper fork tube with its seal band (the fairing covers its middle) ---- */}
        <path d="M100 -78 L104 -91 L113 -98.6 L125 -93 L133.6 -80 L139.6 -70.6 L120 -73.4 L104 -76.6 Z" fill={INNER} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <Panel d={tube(fp(23), fp(57), 5.4, 5.4, false)} fill={GOLD} shade={GOLD_SH} sh={[1.7, 0.7]} rim="#F4DE92" rimW={[-0.7, -0.3]} ht={false} />
        <path d={tube(fp(21.6), fp(24.6), 6.2, 6.2, false)} fill={GOLD_SH} stroke={INK} strokeWidth={LD} />
        {/* dash housing and steering-head cover in the gap between the two fairings */}
        <Panel d="M116 -93 L125.6 -90.2 L128 -82.4 L119 -83.6 Z" fill="#1B1C1F" shade={false} rim="#454950" stroke={LD + 0.2} />
        {fine ? <path d="M118 -91 L124.6 -89 L126 -84.6" fill="none" stroke="#35A7F5" strokeWidth={0.4} opacity={0.7} /> : null}

        {/* ---- bodywork ---- */}
        {/* tail: black under-tray with the LED lamp at the tip, painted side panel, pillion seat with its pad */}
        <Panel d="M-33.4 -97.4 L-23 -98 L-15.6 -96.2 L-8 -91.4 L2 -86 L8 -80.6 L1 -80.2 L-9.6 -83.6 L-21.6 -85.8 Z" fill={PLASTIC} shade={SATIN_SH} sh={[0.6, -1]} rim="#3E4148" />
        <TailGlow x={-28} y={-92} brake={lights.brake} r={2.2} />
        <path d="M-32.8 -96.4 L-27.6 -95.6 L-21.2 -86 L-23.8 -86.6 Z" fill={tailFill(lights.brake)} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <path d="M-31.4 -95.6 L-23.6 -87.4" stroke={lights.brake ? '#FFD2CA' : '#D0544A'} strokeWidth={0.5} strokeLinecap="round" />
        <Body d={TAIL} k={0.5}>
          {p.slashBack ? <path d={TAIL_SLASH} fill={p.slashBack} transform="rotate(26 4 -86) translate(0.5 0.5)" /> : null}
          <path d={TAIL_SLASH} fill={`url(#${uid}b)`} transform="rotate(26 4 -86)" />
          {!p.matt ? <path d="M-12 -95 L3 -91.8 L9 -88" fill="none" stroke={p.bodyHi} strokeWidth={0.7} strokeLinecap="round" /> : null}
        </Body>
        <Panel d="M-23 -98 L-6 -97 Q0 -96.4 4.6 -94.8 Q7 -96.8 10 -95.8 Q13 -94.2 13 -90.6 L11.6 -86 L8.6 -89 L3 -92.6 L-15.6 -96.2 Z" fill="#1E1F22" shade="#0A0A0B" sh={[0.5, -0.8]} rim="#4A4E55" rimW={[-0.3, 0.6]} stroke={LD + 0.3} />
        {/* rider seat */}
        <Panel d="M10.6 -85.6 Q14 -83.4 20 -82.2 Q32 -80.6 44 -81.2 Q48.6 -81.8 50 -83.6 L51 -79.6 Q50 -76 46.6 -75.4 L34 -74.6 Q22 -75.2 14 -78.4 L10 -81.4 Z" fill="#1E1F22" shade="#0A0A0B" sh={[0.8, -1.2]} rim="#4A4E55" rimW={[-0.4, 0.7]} />
        {fine ? (
          <g fill="none">
            <path d="M12.6 -83 Q22 -79.6 34 -79 Q44 -79 49.6 -80.6" stroke="#5E636A" strokeWidth={0.45} strokeDasharray="1.1 0.8" />
            <path d="M-19 -96.6 L-5 -95.6 Q1 -95 4.6 -93.4" stroke="#5E636A" strokeWidth={0.4} strokeDasharray="1.1 0.8" />
            <Seam d="M4.6 -94.8 L6.6 -91 M12 -86 L14 -83.4" w={0.5} />
          </g>
        ) : null}

        {/* tank: knee recess, top cover seam, breather gills, the outlined dark panel on top */}
        <Body d={TANK} k={1.1}>
          <path d="M50.6 -80 C56 -86.6 66 -89.4 78 -88.6 C84 -88 89 -85.4 92 -81 C88 -76.6 80 -74.6 70 -74.4 L52 -75.4 Z" fill={p.bodyDeep} />
          <path d="M60 -93.4 L80 -94.6 L87 -92.6 L85 -90.4 L62 -90 Z" fill={p.tankPanel} />
          {!p.matt ? <path d="M54 -88.6 C62 -92.4 74 -93.2 90 -89.6" fill="none" stroke={p.bodyHi} strokeWidth={1.3} strokeLinecap="round" opacity={0.8} /> : null}
          {!p.matt ? <path d="M55 -79 C64 -84 76 -85.4 88 -82.6" fill="none" stroke={p.bodyHi} strokeWidth={0.7} strokeLinecap="round" opacity={0.6} /> : null}
        </Body>
        <path d="M60 -93.4 L80 -94.6 L87 -92.6 L85 -90.4 L62 -90 Z" fill="none" stroke={`url(#${uid}c)`} strokeWidth={0.75} strokeLinejoin="round" />
        {fine ? (
          <g fill="none" strokeLinecap="round">
            <Seam d="M51.6 -86 C58 -90.4 68 -91.4 80 -90.2 L92 -86.4" w={0.5} hi={p.bodyHi} />
            <path d="M87.6 -90 L90.6 -87 M89.6 -90.4 L92.6 -87.4 M91.4 -90.4 L94 -87.8" stroke="#0A0A0B" strokeWidth={1} />
            <Bolts at={[[93.6, -82.4]]} r={0.6} />
          </g>
        ) : null}

        {/* side fairing and belly in one piece, with the cut-out over the crankcase cover */}
        <Body d={FAIRING} k={1.1}>
          {/* layered upper blade */}
          <path d="M103 -76.5 L121 -73.2 L140 -69.4 L143.4 -67.6 L131 -66.8 L112 -70 Z" fill={p.bodyDeep} opacity={0.55} />
          {p.slashBack ? <path d={SLASH} fill={p.slashBack} transform="translate(0.7 0.7)" /> : null}
          <path d={SLASH} fill={`url(#${uid}a)`} />
          {!p.matt ? <path d="M92 -62.6 C102 -54 110 -50 118 -60.4" fill="none" stroke={p.bodyHi} strokeWidth={1.1} strokeLinecap="round" opacity={0.75} /> : null}
          {!p.matt ? <path d="M70 -50 C80 -46.6 92 -44.6 101 -41" fill="none" stroke={p.bodyHi} strokeWidth={0.7} strokeLinecap="round" opacity={0.6} /> : null}
        </Body>
        {/* lower fairing below the crease */}
        <Panel d={BELLY} fill={p.belly} shade={p.bellySh} sh={[1.6, -2]} rim={p.matt ? p.bodyHi : '#4A4E55'} rimW={[-0.4, 0.6]} ht={!p.matt} stroke={LD + 0.3} />
        <path d={WINDOW} fill="#0E0F11" stroke={INK} strokeWidth={LW * 0.8} strokeLinejoin="round" />
        <circle cx={76.6} cy={-31.6} r={4.5} fill="#26282C" stroke={INK} strokeWidth={LD} />
        <circle cx={76.6} cy={-31.6} r={2.5} fill="none" stroke="#55595F" strokeWidth={0.5} />
        {fine ? (
          <g>
            <Bolts at={[[72.4, -33.6], [80.8, -33.6], [76.6, -27.4], [83.6, -30.4]]} r={0.45} c="#8D9298" />
            <Seam d="M103.6 -74.2 L121 -71 L139.6 -67.6" w={0.45} hi={p.bodyHi} />
            <Seam d="M62.4 -31.6 L57.4 -30.2 M96.6 -68.4 L101 -62" w={0.45} hi={p.bodyHi} />
            <Bolts at={[[66.6, -49.6], [65, -23.6], [97, -20.6], [98, -66], [119.6, -64.6], [106.6, -39.6]]} r={0.65} />
          </g>
        ) : null}
        {/* clear-lens front indicator on the flank */}
        <path d="M101.6 -52.4 L104.4 -52.2" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
        <ClearLamp x={107.2} y={-52.2} on={sgn} rx={3.5} ry={2} />

        {/* upper fairing: painted brow down to the nose, lamp lens with its position-light strip, blue edge line */}
        <Body d={COWL} k={0.8}>
          {!p.matt ? <path d="M108 -102.6 Q118 -99.6 126 -94.4 Q134 -88 139.6 -77" fill="none" stroke={p.bodyHi} strokeWidth={0.8} strokeLinecap="round" /> : null}
        </Body>
        <path d="M128.6 -91.4 Q134 -84.6 137 -76.4" fill="none" stroke={p.accent} strokeWidth={0.85} strokeLinecap="round" />
        <path d="M137.2 -79.8 L141.2 -73.8 L142.8 -69.4 L139.8 -70.2 L135.6 -76.6 Z" fill="#0B0C0E" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <path d="M137.6 -78.6 L141 -73.4" stroke={lights.head ? '#FFFFFF' : '#B9C6D4'} strokeWidth={0.9} strokeLinecap="round" />
        <circle cx={141.4} cy={-71} r={0.9} fill={lights.head ? '#FFF7DD' : '#3B4450'} />
        {lights.head ? <Glow cx={149} cy={-71} r={24} color="#FFF3C4" o={0.55} /> : null}

        {/* smoked screen with its edge light and three screws */}
        <path d={SCREEN} fill={p.screen} fillOpacity={p.screenO} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
        <path d="M110 -110.6 L115 -111.6 Q117 -111.4 118 -110 L131.6 -94" stroke={RIM} strokeWidth={0.6} opacity={0.7} fill="none" strokeLinecap="round" />
        {fine ? <Bolts at={[[110, -104.6], [118.6, -101.4], [127.4, -96.2]]} r={0.45} c="#3A3D43" /> : null}

        {/* fairing-mounted mirror on its stalk */}
        <path d={tube([132.8, -92.6], [133.8, -99.4], 2.2, 1.8)} fill={PLASTIC} stroke={INK} strokeWidth={LD} />
        <Panel d="M127.6 -108.6 Q131 -110.6 136.4 -107.6 Q138 -104 136.6 -100.4 L130 -99.2 Q127.2 -103 127.6 -108.6 Z" fill="#1B1C1F" shade="#08080A" sh={[1, -1]} rim="#50545B" rimW={[-0.5, 0.6]} />
        <path d="M128.6 -107.4 Q128.4 -103.6 130.4 -100.4" fill="none" stroke="#AEB8C4" strokeWidth={0.6} strokeLinecap="round" />

        {/* clip-on: bar, grip, bar-end weight, switch block, lever, master cylinder with its reservoir */}
        <Rod pts={[fp(61, -1), [103.6, -89.4]]} w={2.4} fill={SATIN} />
        <path d={tube([94.8, -91.4], [102.2, -89.6], 3.7, 3.7)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <circle cx={94} cy={-91.6} r={1.9} fill={p.barEnd} stroke={INK} strokeWidth={LD} />
        <rect x={102.4} y={-92.4} width={4.2} height={5} rx={1} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <path d={tube([108, -90.4], [100.6, -86.6], 1.3, 0.9)} fill={ALU} stroke={INK} strokeWidth={LD} />
        {left ? null : (
          <g>
            <path d={tube([107, -91], [111.6, -93.6], 2.2, 2.2)} fill="#26282C" stroke={INK} strokeWidth={LD} />
            <rect x={109.8} y={-99} width={5.6} height={5.2} rx={0.9} fill="#2B2D31" stroke={INK} strokeWidth={LD} />
            <rect x={109.4} y={-100} width={6.4} height={1.6} rx={0.6} fill="#151517" stroke={INK} strokeWidth={0.4} />
          </g>
        )}
        {fine ? (
          <g>
            <path d="M96.6 -92.6 l0.6 3 M98.2 -92.2 l0.6 3 M99.8 -91.8 l0.6 3" stroke="#3C3E43" strokeWidth={0.45} strokeLinecap="round" />
            <circle cx={104.4} cy={-90.4} r={0.7} fill={left ? '#C9CDD2' : '#E0402F'} />
            <Cable d="M106 -88 Q110 -84 111.6 -79.4" />
          </g>
        ) : null}
      </g>

      {/* side stand down, seen from the left: from its pivot under the engine to the ground */}
      {left && stand ? (
        <g>
          <path d={tube([standPivot[0], standPivot[1] + bob], [52.6, -1.3], 2.2, 1.8)} fill="#1B1C1F" stroke={INK} strokeWidth={LD} />
          <path d={tube([49.4, -0.9], [55.6, -0.9], 1.6, 1.6)} fill="#1B1C1F" stroke={INK} strokeWidth={LD} />
          <path d={`M${standPivot[0] - 2} ${standPivot[1] + bob + 3} Q${standPivot[0] - 5} ${standPivot[1] + bob + 1} ${standPivot[0] - 6} ${standPivot[1] + bob - 2}`} fill="none" stroke="#8E939A" strokeWidth={0.5} />
        </g>
      ) : null}
    </g>
  );
};
