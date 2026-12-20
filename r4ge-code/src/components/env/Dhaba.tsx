import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, FONTS} from '../../brand/tokens';
import {hash, noise1} from '../../lib/anim';
import {Bamboo, Banana, H, INK, Palm, Steam, VGrad, W, ridgePath, useSvgId, wrap} from './common';

/**
 * AAZAD HIND DHABA (fictional), clear blue Sunday morning on the Bengal plains (NH16 feel),
 * ART-V2 env rule 7. A good, modern highway family restaurant: rooftop name board with lit
 * letters, white fascia, glass frontage with a warm interior, limestone pier, porch canopy,
 * tiled forecourt, potted plants, outdoor seating, and the chai counter (kettle + steam) with a
 * tandoor glowing at the front. Beside/behind it on the left: a petrol pump of an invented,
 * neutral brand ("PRAVAH FUELS"): canopy on columns, two dispensers, a price totem.
 * Flat scenery behind: coconut/toddy palms, banana clumps, bamboo, paddy, soft blue-green tree
 * bands. Far elements carry no outlines.
 *
 * Children (parked bikes / characters) stand on `groundY` (front, pxPerCm) or `backGroundY`
 * (the restaurant's porch line, backPxPerCm). The forecourt is kept open for parking.
 *
 * `foreground` adds a close-up table edge in front of everything (background softly
 * defocused): steel plate of aloo parathas + butter cube + achaar, and two glasses of cutting
 * chai with steam (tea-clink punchline; set `clinkAt` to the frame where the glasses touch).
 */
export const DHABA = {
  groundY: 1560,
  pxPerCm: 3.2,
  /** y of the restaurant's porch/floor line (things standing at the building are ~0.75x scale) */
  backGroundY: 1252,
  backPxPerCm: 2.4,
  /** suggested x positions (px) for parked bikes' rear-axle ground points, left to right */
  parkingX: [60, 420, 780],
} as const;

const C = {
  // sky + view
  skyTop: '#2F6FD0', skyMid: '#5C9BE6', skyHaze: '#BFDDF5',
  bandFar: '#9FC0CF', bandMid: '#7FA8A6', bandNear: '#5E8E6E',
  paddy: '#8DBB4E', paddyDark: '#6E9E3C', paddyLine: '#A9CF66',
  green: '#4E8A3E', greenDark: '#2F5E2E', greenShade: '#24452A',
  palmFar: '#5F8F66', palmFarShade: '#46705A', palmTrunkFar: '#8C9488',
  palm: '#4E8A3E', palmShade: '#2F5E2E', palmTrunk: '#8A7A64',
  // pump (invented brand: teal + white + graphite)
  teal: '#0E8A86', tealDark: '#0A625F', pumpWhite: '#F3F6F8', pumpGrey: '#C9D0D6', graphite: '#2B3138',
  apron: '#C3C9CF', apronDark: '#A9B0B7',
  // building
  fasciaShade: '#D8DDE2', coping: '#E3E7EB', canopyUnder: '#8F99A4',
  stone: '#E6E3DE', stoneJoint: '#CFCBC4', stoneShade: '#D2CEC7',
  mullion: '#4A525B', interiorTop: '#F7E9D2', interiorBot: '#E6C99E', ceiling: '#4B3E36',
  boardRedDark: '#5A1418', boardStrip: '#20252B', letter: '#FFF6E2', letterGlow: '#FFB24A',
  saffron: '#F08A24', indiaGreen: '#2E8B4A',
  // forecourt
  tile: '#CFD3D8', tileFront: '#D9DCE0', tileBack: '#C2C7CD', grout: '#AEB4BB', plinth: '#ECEEF0',
  // props
  line: '#2B3036', steel: '#D8DCDF', steelDark: '#8F969D', alu: '#CDD1D4',
  clay: '#B8653D', clayDark: '#8A4529', glow: '#FF8A2A',
  wood: '#8E5E3C', woodLight: '#B07B52', woodDark: '#5E3D27',
  chai: '#C58B54', paratha: '#D9A355', parathaDark: '#A8682D', butter: '#F7E39A', achaar: '#D2551E',
  tableTop: '#7A5236', tableDark: '#4F3322',
};

/** Line colour for mid-ground props (thin, not ink-black). */
const L = C.line;

/* ---------------------------------------------------------------- sky + view */

const SoftCloud: React.FC<{x: number; y: number; w: number; seed: number; filter: string; opacity?: number}> = ({x, y, w, seed, filter, opacity = 0.9}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} opacity={opacity} filter={filter}>
    {Array.from({length: 6}).map((_, i) => {
      const t = i / 5;
      const r = w * (0.09 + 0.07 * Math.sin(t * Math.PI) + 0.025 * hash(seed + i));
      return <ellipse key={i} cx={(t - 0.5) * w * 0.8} cy={-r * 0.35 - Math.sin(t * Math.PI) * w * 0.035} rx={r * 1.25} ry={r * 0.7} fill="#FFFFFF" />;
    })}
    <ellipse cx={0} cy={w * 0.02} rx={w * 0.46} ry={w * 0.045} fill="#E3EDF7" />
  </g>
);

const Streak: React.FC<{x: number; y: number; w: number; filter: string; opacity?: number}> = ({x, y, w, filter, opacity = 0.5}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(-5)`} opacity={opacity} filter={filter}>
    <ellipse cx={0} cy={0} rx={w * 0.5} ry={w * 0.018} fill="#FFFFFF" />
    <ellipse cx={w * 0.12} cy={w * 0.03} rx={w * 0.32} ry={w * 0.012} fill="#FFFFFF" />
  </g>
);

/** Distant lattice pylon (thin, value-only). Base centre (0,0). */
const Pylon: React.FC<{x: number; y: number; h: number; color: string}> = ({x, y, h, color}) => {
  const w = h * 0.22;
  const sw = Math.max(1.2, h * 0.012);
  return (
    <g transform={`translate(${x} ${y})`} stroke={color} strokeWidth={sw} fill="none" strokeLinecap="round">
      <path d={`M ${-w / 2} 0 L ${-w * 0.1} ${-h} L ${w * 0.1} ${-h} L ${w / 2} 0`} />
      {[0.2, 0.4, 0.6, 0.8].map((t) => {
        const hw = w / 2 - (w / 2 - w * 0.1) * t;
        return <line key={t} x1={-hw} y1={-h * t} x2={hw} y2={-h * t} />;
      })}
      <path d={`M ${-w / 2} 0 L ${w * 0.4} ${-h * 0.2} L ${-w * 0.36} ${-h * 0.4} L ${w * 0.3} ${-h * 0.6} L ${-w * 0.2} ${-h * 0.8}`} />
      <line x1={-w * 0.75} y1={-h * 0.72} x2={w * 0.75} y2={-h * 0.72} />
      <line x1={-w * 0.55} y1={-h * 0.88} x2={w * 0.55} y2={-h * 0.88} />
    </g>
  );
};

/** Flat Bengal plains: soft tree bands, paddy, palms, banana, bamboo. Horizon ~1060. */
const Plains: React.FC<{id: string}> = ({id}) => {
  const band = (baseY: number, amp: number, scale: number, seed: number) => ridgePath({scroll: 0, factor: 0, baseY, amp, scale, seed, cap: 1, step: 6});
  return (
    <g>
      {/* soft distant tree bands (farther = lighter + bluer) */}
      <path d={band(1062, 46, 46, 3)} fill={C.bandFar} />
      {/* far palms poking out of the band */}
      {[[40, 1060, 150, 4], [230, 1064, 120, 9], [330, 1062, 170, 13], [600, 1060, 140, 17], [880, 1062, 160, 21]].map(([x, y, h, s]) => (
        <Palm key={s} x={x} y={y} h={h} seed={s} fill={C.bandMid} shade={C.bandFar} trunk={C.bandFar} />
      ))}
      <path d={band(1080, 32, 30, 8)} fill={C.bandMid} />
      <rect x={0} y={920} width={W} height={200} fill={`url(#${id}-haze)`} />
      <Pylon x={150} y={1072} h={120} color="#7C93A6" />
      <line x1={0} y1={968} x2={150} y2={960} stroke="#7C93A6" strokeWidth={1.2} opacity={0.7} />
      <line x1={150} y1={960} x2={420} y2={972} stroke="#7C93A6" strokeWidth={1.2} opacity={0.7} />
      <path d={band(1092, 22, 22, 14)} fill={C.bandNear} />
      {/* paddy fields */}
      <rect x={0} y={1086} width={W} height={60} fill={C.paddy} />
      {[1092, 1100, 1110, 1122, 1136].map((y, i) => (
        <rect key={y} x={0} y={y} width={W} height={1.5 + i * 0.6} fill={i % 2 ? C.paddyDark : C.paddyLine} opacity={0.7} />
      ))}
      {/* nearer vegetation behind the pump (no outlines) */}
      <Bamboo x={-10} y={1110} s={300} seed={5} fill={C.palmFar} shade={C.palmFarShade} />
      <Banana x={300} y={1112} s={150} seed={7} fill={C.palmFar} shade={C.palmFarShade} />
      <Palm x={86} y={1112} h={560} seed={23} fill={C.palm} shade={C.palmShade} trunk={C.palmTrunk} />
      <Palm x={392} y={1112} h={640} seed={31} fill={C.palm} shade={C.palmShade} trunk={C.palmTrunk} />
      <Palm x={268} y={1112} h={430} seed={44} kind="toddy" fill={C.palmFar} shade={C.palmFarShade} trunk={C.palmTrunkFar} />
      {/* tall coconut palms behind the restaurant, crowns peeking over the roof */}
      <Palm x={1062} y={1120} h={880} seed={52} fill={C.palm} shade={C.palmShade} trunk={C.palmTrunk} />
    </g>
  );
};

/* ---------------------------------------------------------------- petrol pump */

const PUMP = {g: 1165, under: 770, fasciaTop: 656, fasciaBot: 742};

const Dispenser: React.FC<{x: number}> = ({x}) => (
  <g transform={`translate(${x} ${PUMP.g})`}>
    <rect x={-74} y={-18} width={148} height={18} fill="#B7BEC5" />
    <rect x={-74} y={-18} width={148} height={4} fill="#E4E8EC" />
    <rect x={-34} y={-150} width={68} height={134} rx={5} fill={C.pumpWhite} />
    <rect x={-34} y={-150} width={16} height={134} rx={4} fill={C.pumpGrey} />
    <rect x={-36} y={-162} width={72} height={20} rx={6} fill={C.teal} />
    <rect x={-36} y={-162} width={72} height={6} rx={3} fill="#3FB7B1" />
    <rect x={-24} y={-136} width={48} height={26} rx={3} fill="#1A2026" />
    <rect x={-20} y={-131} width={40} height={7} fill="#7CE0A8" opacity={0.85} />
    <rect x={-20} y={-121} width={28} height={5} fill="#7CE0A8" opacity={0.6} />
    <rect x={-34} y={-36} width={68} height={20} fill={C.graphite} />
    <rect x={-42} y={-104} width={9} height={26} rx={2} fill={C.graphite} />
    <rect x={33} y={-104} width={9} height={26} rx={2} fill={C.graphite} />
    <path d="M -40 -80 C -58 -50 -50 -30 -36 -24" stroke="#1E2328" strokeWidth={4} fill="none" />
    <path d="M 40 -80 C 58 -50 50 -30 36 -24" stroke="#1E2328" strokeWidth={4} fill="none" />
  </g>
);

const PriceTotem: React.FC<{x: number}> = ({x}) => (
  <g transform={`translate(${x} 0)`}>
    <ellipse cx={-14} cy={PUMP.g + 4} rx={70} ry={8} fill="#000" opacity={0.18} />
    <rect x={-24} y={820} width={48} height={PUMP.g - 820} fill={C.pumpWhite} />
    <rect x={-24} y={820} width={14} height={PUMP.g - 820} fill={C.pumpGrey} />
    <rect x={-24} y={PUMP.g - 60} width={48} height={60} fill={C.teal} />
    <rect x={-50} y={560} width={100} height={264} rx={6} fill={C.graphite} />
    <rect x={-46} y={566} width={92} height={92} rx={4} fill={C.teal} />
    <rect x={-46} y={566} width={92} height={10} rx={3} fill="#3FB7B1" />
    {/* droplet mark (invented) */}
    <path d="M 0 584 C 12 600 18 610 18 620 C 18 631 10 638 0 638 C -10 638 -18 631 -18 620 C -18 610 -12 600 0 584 Z" fill="#FFFFFF" />
    <path d="M -8 622 Q -6 632 4 632" stroke={C.teal} strokeWidth={4} fill="none" strokeLinecap="round" />
    <text x={0} y={652} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={13} letterSpacing={1.5} fill="#FFFFFF">PRAVAH</text>
    {[
      ['PETROL', '104.21'],
      ['DIESEL', '92.15'],
    ].map(([k, v], i) => (
      <g key={k} transform={`translate(0 ${672 + i * 74})`}>
        <rect x={-44} y={0} width={88} height={66} rx={3} fill="#151A1F" />
        <text x={0} y={18} textAnchor="middle" fontFamily={FONTS.body} fontWeight={800} fontSize={13} letterSpacing={1} fill="#DDE4EA">{k}</text>
        <text x={0} y={52} textAnchor="middle" fontFamily={FONTS.mono} fontWeight={700} fontSize={26} fill="#FFB547">{v}</text>
      </g>
    ))}
    <rect x={44} y={564} width={4} height={256} fill="#FFFFFF" opacity={0.35} />
  </g>
);

const PumpStation: React.FC<{id: string}> = ({id}) => (
  <g>
    <rect x={-20} y={1112} width={480} height={PUMP.g - 1112} fill={C.apronDark} />
    <rect x={-20} y={1112} width={480} height={4} fill="#DCE1E5" opacity={0.6} />
    {[150, 352].map((x) => (
      <g key={x}>
        <rect x={x - 13} y={PUMP.under} width={26} height={PUMP.g - PUMP.under} fill={C.pumpWhite} />
        <rect x={x - 13} y={PUMP.under} width={9} height={PUMP.g - PUMP.under} fill={C.pumpGrey} />
        <rect x={x - 13} y={PUMP.g - 70} width={26} height={70} fill={C.teal} />
      </g>
    ))}
    <Dispenser x={150} />
    <Dispenser x={352} />
    {/* canopy underside (seen from just below), LED panels */}
    <rect x={-40} y={PUMP.fasciaBot} width={510} height={PUMP.under - PUMP.fasciaBot} fill={`url(#${id}-under)`} />
    {[30, 150, 270, 390].map((x) => (
      <rect key={x} x={x - 40} y={PUMP.fasciaBot + 8} width={80} height={12} rx={3} fill="#F4FBFF" opacity={0.95} />
    ))}
    {/* fascia */}
    <rect x={-40} y={PUMP.fasciaTop} width={510} height={PUMP.fasciaBot - PUMP.fasciaTop} fill={C.pumpWhite} />
    <rect x={-40} y={PUMP.fasciaTop} width={510} height={6} fill="#FFFFFF" />
    <rect x={-40} y={PUMP.fasciaBot - 22} width={510} height={22} fill={C.teal} />
    <rect x={-40} y={PUMP.fasciaBot - 22} width={510} height={4} fill="#3FB7B1" />
    <g transform={`translate(146 ${PUMP.fasciaTop + 44})`}>
      <path d="M 0 -26 C 8 -16 12 -9 12 -3 C 12 5 7 10 0 10 C -7 10 -12 5 -12 -3 C -12 -9 -8 -16 0 -26 Z" fill={C.teal} />
      <text x={22} y={6} fontFamily={FONTS.body} fontWeight={900} fontSize={25} letterSpacing={3} textLength={200} lengthAdjust="spacingAndGlyphs" fill={C.tealDark}>PRAVAH FUELS</text>
    </g>
    <rect x={-20} y={PUMP.g - 4} width={480} height={14} fill="#000" opacity={0.1} />
    <PriceTotem x={76} />
  </g>
);

/* ---------------------------------------------------------------- building pieces */

const B = {x0: 400, copingTop: 590, fasciaTop: 600, fasciaBot: 682, canopyBot: 702, under: 716, plinthTop: 1240};

/** Name board with lit letters on a steel frame above the roof. */
const NameBoard: React.FC<{id: string; frame: number}> = ({id, frame}) => {
  const x0 = 420;
  const x1 = 1040;
  const top = 392;
  const mid = 520;
  const bot = 568;
  const cx = (x0 + x1) / 2;
  const flick = 0.85 + 0.15 * noise1(frame / 9, 17);
  return (
    <g>
      {[480, 730, 980].map((x) => (
        <g key={x}>
          <rect x={x - 7} y={bot} width={14} height={B.copingTop - bot} fill="#3A4047" />
          <path d={`M ${x - 7} ${B.copingTop} L ${x - 40} ${bot + 4}`} stroke="#4A5058" strokeWidth={5} />
        </g>
      ))}
      <rect x={x0 + 8} y={top + 10} width={x1 - x0} height={bot - top} fill="#0B2A55" opacity={0.12} filter={`url(#${id}-soft)`} />
      <rect x={x0} y={top} width={x1 - x0} height={mid - top} fill={`url(#${id}-board)`} />
      <rect x={x0} y={top} width={x1 - x0} height={5} fill="#A4373B" />
      <rect x={x0} y={mid} width={x1 - x0} height={bot - mid} fill={C.boardStrip} />
      <rect x={x0} y={bot} width={x1 - x0} height={9} fill="#14181C" />
      <rect x={x0} y={top} width={x1 - x0} height={bot - top} fill="none" stroke="#2A1012" strokeWidth={3} />
      <text x={cx} y={490} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={84}
        textLength={560} lengthAdjust="spacingAndGlyphs" fill={C.letterGlow} opacity={0.75 * flick} filter={`url(#${id}-glow)`}>AAZAD HIND DHABA</text>
      <text x={cx} y={490} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={84}
        textLength={560} lengthAdjust="spacingAndGlyphs" fill={C.letter}>AAZAD HIND DHABA</text>
      <text x={cx} y={553} textAnchor="middle" fontFamily={FONTS.body} fontWeight={800} fontSize={24} letterSpacing={4}
        textLength={470} lengthAdjust="spacingAndGlyphs" fill="#F6C27A">FAMILY RESTAURANT · OPEN 24 HRS</text>
      {[x0 + 22, x1 - 58].map((x) => (
        <g key={x}>
          <rect x={x} y={538} width={36} height={4} fill={C.saffron} />
          <rect x={x} y={543} width={36} height={4} fill="#FFFFFF" />
          <rect x={x} y={548} width={36} height={4} fill={C.indiaGreen} />
        </g>
      ))}
    </g>
  );
};

/** Glass bay: warm interior, diners, pendants, sky reflection, mullions. */
const GlassBay: React.FC<{id: string; x: number; w: number; y0: number; y1: number; seed: number; frame: number; door?: boolean}> = ({id, x, w, y0, y1, seed, frame, door}) => {
  const cid = `${id}-bay${seed}`;
  const floor = y1 - 70;
  const nM = Math.max(1, Math.round(w / 108));
  return (
    <g>
      <clipPath id={cid}>
        <rect x={x} y={y0} width={w} height={y1 - y0} />
      </clipPath>
      <g clipPath={`url(#${cid})`}>
        <rect x={x} y={y0} width={w} height={y1 - y0} fill={`url(#${id}-interior)`} />
        <rect x={x} y={y0} width={w} height={46} fill={C.ceiling} />
        <rect x={x} y={floor - 170} width={w} height={170} fill="#C99B6B" opacity={0.55} />
        {Array.from({length: Math.ceil(w / 150)}).map((_, i) => (
          <rect key={i} x={x + 30 + i * 150} y={y0 + 110} width={70} height={52} fill="#B98A5C" stroke="#8C6440" strokeWidth={3} opacity={0.6} />
        ))}
        {Array.from({length: Math.ceil(w / 110)}).map((_, i) => {
          const lx = x + 55 + i * 110;
          return (
            <g key={i}>
              <line x1={lx} y1={y0 + 46} x2={lx} y2={y0 + 86} stroke="#3A302A" strokeWidth={2} />
              <circle cx={lx} cy={y0 + 96} r={34} fill="#FFD58A" opacity={0.35} />
              <path d={`M ${lx - 14} ${y0 + 96} Q ${lx} ${y0 + 78} ${lx + 14} ${y0 + 96} Z`} fill="#3A302A" />
              <ellipse cx={lx} cy={y0 + 97} rx={9} ry={3} fill="#FFF1C9" />
            </g>
          );
        })}
        {!door &&
          Array.from({length: Math.ceil(w / 160)}).map((_, i) => {
            const tx = x + 80 + i * 160 + hash(seed + i) * 12;
            return (
              <g key={i} opacity={0.85}>
                {hash(seed * 3 + i) > -0.3 && (
                  <g fill="#8C6A55" opacity={0.75}>
                    <circle cx={tx - 38} cy={floor - 132} r={15} />
                    <path d={`M ${tx - 58} ${floor - 66} Q ${tx - 60} ${floor - 116} ${tx - 38} ${floor - 116} Q ${tx - 16} ${floor - 116} ${tx - 18} ${floor - 66} Z`} />
                  </g>
                )}
                {hash(seed * 5 + i) > 0 && (
                  <g fill="#9C7660" opacity={0.7}>
                    <circle cx={tx + 40} cy={floor - 128} r={14} />
                    <path d={`M ${tx + 20} ${floor - 66} Q ${tx + 20} ${floor - 112} ${tx + 40} ${floor - 112} Q ${tx + 60} ${floor - 112} ${tx + 60} ${floor - 66} Z`} />
                  </g>
                )}
                <rect x={tx - 46} y={floor - 72} width={92} height={8} fill="#6B4A33" />
                <rect x={tx - 4} y={floor - 64} width={8} height={64} fill="#4E3828" />
              </g>
            );
          })}
        <rect x={x} y={floor} width={w} height={y1 - floor} fill="#B99877" opacity={0.6} />
        <rect x={x} y={y0} width={w} height={y1 - y0} fill={`url(#${id}-reflect)`} />
        {[0.15, 0.55].map((t, i) => {
          const sx = x + w * t + wrap(frame * 0.2, 40);
          return <path key={i} d={`M ${sx} ${y0} L ${sx + 60} ${y0} L ${sx - 80} ${y1} L ${sx - 140} ${y1} Z`} fill="#FFFFFF" opacity={0.12} />;
        })}
        <rect x={x} y={y0} width={w} height={90} fill={`url(#${id}-shadowDown)`} />
      </g>
      <rect x={x} y={y0 + 60} width={w} height={5} fill={C.mullion} />
      {Array.from({length: nM + 1}).map((_, i) => (
        <rect key={i} x={x + (w / nM) * i - 3} y={y0} width={6} height={y1 - y0} fill={C.mullion} />
      ))}
      {door && (
        <g>
          <rect x={x + w / 2 - 3} y={y0 + 60} width={6} height={y1 - y0 - 60} fill={C.mullion} />
          <rect x={x + w / 2 - 22} y={y0 + 300} width={6} height={110} rx={3} fill="#C9CED3" />
          <rect x={x + w / 2 + 16} y={y0 + 300} width={6} height={110} rx={3} fill="#C9CED3" />
        </g>
      )}
      <rect x={x} y={y1 - 8} width={w} height={8} fill={C.mullion} />
    </g>
  );
};

const Kettle: React.FC<{x: number; y: number; s?: number; frame: number}> = ({x, y, s = 1, frame}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-80} y={-34} width={160} height={34} fill="#2A2E33" />
    <rect x={-70} y={-48} width={140} height={14} fill="#454B52" />
    {Array.from({length: 7}).map((_, i) => (
      <path key={i} d={`M ${-48 + i * 16} -48 q 3 ${-10 - 4 * noise1(frame / 3 + i, i)} 0 -16`} stroke={COLORS.broBlueLight} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.9} />
    ))}
    <path d="M -76 -56 C -96 -110 -82 -176 -40 -186 L 40 -186 C 82 -176 96 -110 76 -56 Z" fill={C.alu} stroke={L} strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M -76 -56 C -96 -110 -82 -176 -40 -186 L -18 -186 C -54 -160 -62 -100 -44 -56 Z" fill="#9AA1A8" />
    <path d="M 52 -170 C 70 -140 74 -100 62 -70" stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.85} />
    <path d="M 78 -100 L 132 -150 L 142 -142 L 86 -76 Z" fill={C.alu} stroke={L} strokeWidth={2.5} strokeLinejoin="round" />
    <ellipse cx={0} cy={-188} rx={44} ry={10} fill={C.steel} stroke={L} strokeWidth={2} />
    <circle cx={0} cy={-202} r={8} fill={L} />
    <path d="M -54 -182 C -60 -250 60 -250 54 -182" stroke={L} strokeWidth={6} fill="none" strokeLinecap="round" />
    <rect x={-74} y={-76} width={150} height={20} fill="#3A3F45" opacity={0.35} />
  </g>
);

const GlassJar: React.FC<{x: number; y: number; fill: string}> = ({x, y, fill}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-24} y={-74} width={48} height={74} rx={11} fill="#E9F0F2" stroke={L} strokeWidth={2} />
    <rect x={-18} y={-58} width={36} height={52} rx={7} fill={fill} />
    <rect x={-20} y={-88} width={40} height={15} rx={4} fill={COLORS.redDeep} />
    <line x1={13} y1={-66} x2={13} y2={-12} stroke="#FFFFFF" strokeWidth={4} opacity={0.8} />
  </g>
);

const SmallGlass: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -14 -44 L 14 -44 L 11 0 L -11 0 Z" fill="#EEF3F3" stroke={L} strokeWidth={2} strokeLinejoin="round" />
    <path d="M -13 -30 L 13 -30 L 11 0 L -11 0 Z" fill={C.chai} />
  </g>
);

const ChaiCounter: React.FC<{id: string; frame: number}> = ({id, frame}) => {
  const x0 = 470;
  const x1 = 728;
  const top = 1064;
  return (
    <g>
      <rect x={x0} y={top} width={x1 - x0} height={B.plinthTop - top} fill={C.wood} />
      {Array.from({length: 12}).map((_, i) => (
        <rect key={i} x={x0 + 6 + i * 21.5} y={top + 10} width={10} height={B.plinthTop - top - 10} fill={C.woodLight} opacity={0.55} />
      ))}
      <rect x={x0} y={top} width={x1 - x0} height={B.plinthTop - top} fill={`url(#${id}-counterShade)`} />
      <rect x={x0 + 14} y={1104} width={x1 - x0 - 28} height={46} rx={4} fill="#1C2026" />
      <text x={(x0 + x1) / 2} y={1137} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={24}
        textLength={196} lengthAdjust="spacingAndGlyphs" fill={C.letterGlow} opacity={0.7} filter={`url(#${id}-glowSm)`}>SPECIAL CHAI</text>
      <text x={(x0 + x1) / 2} y={1137} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={24}
        textLength={196} lengthAdjust="spacingAndGlyphs" fill={C.letter}>SPECIAL CHAI</text>
      <rect x={x0 - 10} y={top - 12} width={x1 - x0 + 20} height={16} fill={C.steel} />
      <rect x={x0 - 10} y={top - 12} width={x1 - x0 + 20} height={4} fill="#FFFFFF" opacity={0.8} />
      <rect x={x0 - 10} y={top + 4} width={x1 - x0 + 20} height={6} fill="#000" opacity={0.2} />
      <GlassJar x={500} y={top - 12} fill="#D9A45A" />
      <GlassJar x={550} y={top - 12} fill="#E3CF98" />
      <Kettle x={632} y={top - 12} s={0.78} frame={frame} />
      {[0, 1].map((i) => (
        <SmallGlass key={i} x={706 + i * 20} y={top - 12} s={0.72} />
      ))}
      <Steam x={632} y={top - 175} frame={frame} h={240} w={30} n={4} sw={11} opacity={0.9} outline="#9FB0C2" />
    </g>
  );
};

const Tandoor: React.FC<{id: string; x: number; y: number; s: number; frame: number; glow: number}> = ({id, x, y, s, frame, glow}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-180} r={170} fill={`url(#${id}-fire)`} opacity={glow} />
    <ellipse cx={-14} cy={2} rx={96} ry={10} fill="#000" opacity={0.22} />
    <path d="M -84 0 L -70 -170 Q 0 -190 70 -170 L 84 0 Z" fill={C.clay} stroke={L} strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M -84 0 L -70 -170 Q -50 -176 -36 -178 L -48 0 Z" fill={C.clayDark} />
    <path d="M 40 -160 Q 58 -90 50 -10" stroke="#E08A5C" strokeWidth={8} fill="none" opacity={0.6} strokeLinecap="round" />
    <ellipse cx={0} cy={-172} rx={70} ry={16} fill="#3A1A0A" />
    <ellipse cx={0} cy={-170} rx={50} ry={9} fill={C.glow} opacity={glow} />
    {[-28, 0, 26].map((x, i) => (
      <path key={i} d={`M ${x} -196 q ${8 * Math.sin(frame * 0.2 + i)} -20 0 -40 q ${-8 * Math.sin(frame * 0.2 + i)} -20 0 -40`} stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={0.3} />
    ))}
    <rect x={-84} y={-70} width={168} height={10} fill={C.clayDark} />
  </g>
);

/** Modern planter (charcoal tapered pot) with a palm or a bougainvillea bush; ground centre (0,0). */
const Planter: React.FC<{x: number; y: number; s: number; seed: number; frame: number; palm?: boolean; lw?: number}> = ({x, y, s, seed, frame, palm, lw = 0}) => {
  const sway = Math.sin(frame * 0.05 + seed) * 1.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={-16} cy={2} rx={70} ry={9} fill="#000" opacity={0.2} />
      <g transform={`rotate(${sway} 0 -110)`}>
        {palm
          ? Array.from({length: 9}).map((_, i) => {
              const a = -150 + i * 15 + hash(seed + i) * 6;
              const r = (a * Math.PI) / 180;
              const len = 150 + 40 * Math.abs(hash(seed + i * 2));
              const ex = Math.cos(r) * len;
              const ey = -110 + Math.sin(r) * len;
              const lit = Math.cos(r) > -0.2;
              const d = `M 0 -100 Q ${ex * 0.5} ${-110 + Math.sin(r) * len * 0.9} ${ex} ${ey + 30}`;
              return (
                <g key={i}>
                  <path d={d} stroke={lit ? C.green : C.greenDark} strokeWidth={14} fill="none" strokeLinecap="round" />
                  <path d={d} stroke={lit ? '#86BC66' : '#3F7438'} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.8} />
                </g>
              );
            })
          : Array.from({length: 11}).map((_, i) => {
              const a = hash(seed + i) * Math.PI;
              const bx = Math.cos(a * 2) * 50 * Math.abs(hash(seed + i * 3));
              const by = -130 + Math.sin(a * 2) * 40 * Math.abs(hash(seed + i * 5));
              const r = 30 + 10 * Math.abs(hash(seed + i * 7));
              return (
                <g key={i}>
                  <circle cx={bx} cy={by} r={r} fill={C.greenDark} />
                  <circle cx={bx + r * 0.25} cy={by - r * 0.3} r={r * 0.66} fill={C.green} />
                  {hash(seed + i * 11) > 0.2 && <circle cx={bx + r * 0.4} cy={by - r * 0.5} r={7} fill="#E0457B" />}
                </g>
              );
            })}
      </g>
      <path d="M -46 -84 L 46 -84 L 38 0 L -38 0 Z" fill="#3B4148" stroke={lw ? INK : 'none'} strokeWidth={lw} strokeLinejoin="round" />
      <path d="M -46 -84 L -20 -84 L -16 0 L -38 0 Z" fill="#2A2F35" />
      <rect x={-50} y={-92} width={100} height={10} rx={3} fill="#4C535B" />
      <rect x={20} y={-80} width={6} height={74} fill="#FFFFFF" opacity={0.15} />
    </g>
  );
};

/** Outdoor table + 2 chairs under the porch; ground centre (0,0). */
const OutdoorSet: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={-10} cy={2} rx={120} ry={10} fill="#000" opacity={0.18} />
    {[-80, 80].map((cx) => (
      <g key={cx}>
        <rect x={cx - 26} y={-150} width={52} height={70} rx={8} fill={C.woodLight} />
        <rect x={cx - 30} y={-84} width={60} height={10} rx={3} fill={C.wood} />
        <path d={`M ${cx - 24} -74 L ${cx - 28} 0 M ${cx + 24} -74 L ${cx + 28} 0`} stroke={C.graphite} strokeWidth={5} />
      </g>
    ))}
    <rect x={-60} y={-104} width={120} height={10} rx={3} fill={C.wood} />
    <rect x={-60} y={-104} width={120} height={3} fill="#D6A57A" />
    <rect x={-4} y={-94} width={8} height={94} fill={C.graphite} />
    <rect x={-30} y={-6} width={60} height={6} rx={3} fill={C.graphite} />
    <SmallGlass x={-20} y={-104} s={0.6} />
    <SmallGlass x={14} y={-104} s={0.6} />
  </g>
);

/** Backlit menu panel on the limestone pier. */
const MenuPanel: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={4} y={6} width={190} height={170} rx={6} fill="#000" opacity={0.15} />
    <rect x={0} y={0} width={190} height={170} rx={6} fill="#1D2228" />
    <rect x={6} y={6} width={178} height={4} fill={C.saffron} />
    <text x={95} y={42} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={22} letterSpacing={3} fill="#F7F2E8">MENU</text>
    {[
      ['ALOO PARATHA', '60'],
      ['PANEER PARATHA', '90'],
      ['MASALA CHAI', '20'],
    ].map(([a, b], i) => (
      <g key={a}>
        <text x={14} y={78 + i * 32} fontFamily={FONTS.body} fontWeight={700} fontSize={13} fill="#DCE2E8">{a}</text>
        <text x={176} y={78 + i * 32} textAnchor="end" fontFamily={FONTS.body} fontWeight={800} fontSize={15} fill="#F6C27A">₹{b}</text>
      </g>
    ))}
  </g>
);

/* ---------------------------------------------------------------- forecourt */

const VP = {x: 540, y: 880};

const Forecourt: React.FC<{id: string}> = ({id}) => {
  const y0 = B.plinthTop + 16;
  const k = (H - VP.y) / (y0 - VP.y);
  const verts: React.ReactNode[] = [];
  for (let x = -1800; x <= 2900; x += 110) {
    const xb = VP.x + (x - VP.x) * k;
    verts.push(<line key={`v${x}`} x1={x} y1={y0} x2={xb} y2={H} stroke={C.grout} strokeWidth={1.6} opacity={0.5} />);
  }
  const rows: React.ReactNode[] = [];
  for (let i = 1; i < 40; i++) {
    const d = 1 - 0.07 * i;
    if (d <= 0.05) break;
    const y = VP.y + (y0 - VP.y) / d;
    if (y > H + 10) break;
    rows.push(<line key={`r${i}`} x1={0} y1={y} x2={W} y2={y} stroke={C.grout} strokeWidth={1.4 + i * 0.12} opacity={0.5} />);
  }
  return (
    <g>
      <rect x={0} y={y0} width={W} height={H - y0} fill={`url(#${id}-tiles)`} />
      {verts}
      {rows}
      <rect x={0} y={y0} width={W} height={H - y0} fill={`url(#${id}-sheen)`} />
      <rect x={0} y={y0} width={W} height={40} fill={`url(#${id}-shadowDown)`} />
    </g>
  );
};

/** Freestanding REGROUP POINT board with a blue P sign above it; pole base (0,0). */
const RegroupSign: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={-18} cy={2} rx={50} ry={7} fill="#000" opacity={0.2} />
    <rect x={-6} y={-470} width={12} height={470} fill="#6D757E" />
    <rect x={-6} y={-470} width={4} height={470} fill="#9AA2AA" />
    <rect x={-58} y={-478} width={116} height={116} rx={12} fill="#1F5FD1" />
    <rect x={-50} y={-470} width={100} height={100} rx={8} fill="none" stroke="#FFFFFF" strokeWidth={3.5} />
    <text x={0} y={-386} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={82} fill="#FFFFFF">P</text>
    <rect x={-104} y={-352} width={208} height={118} rx={8} fill="#1D2228" />
    <rect x={-104} y={-352} width={208} height={6} rx={3} fill={C.saffron} />
    <text x={0} y={-308} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={30} textLength={168} lengthAdjust="spacingAndGlyphs" fill="#F7F2E8">REGROUP</text>
    <text x={0} y={-276} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={30} textLength={130} lengthAdjust="spacingAndGlyphs" fill="#F7F2E8">POINT</text>
    <text x={0} y={-246} textAnchor="middle" fontFamily={FONTS.mono} fontWeight={700} fontSize={18} fill="#F6C27A">KM 42</text>
  </g>
);

/* ---------------------------------------------------------------- foreground close-up */

const FL = 3; // foreground line width (<= 60% of v1)

const Paratha: React.FC<{cx: number; cy: number; rx: number; ry: number; seed: number}> = ({cx, cy, rx, ry, seed}) => (
  <g>
    <ellipse cx={cx} cy={cy + 8} rx={rx} ry={ry} fill={C.parathaDark} stroke={INK} strokeWidth={FL} />
    <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={C.paratha} stroke={INK} strokeWidth={FL} />
    {Array.from({length: 14}).map((_, i) => {
      const a = hash(seed + i) * Math.PI;
      const d = Math.abs(hash(seed + i * 3));
      return <ellipse key={i} cx={cx + Math.cos(a * 2) * rx * 0.7 * d} cy={cy + Math.sin(a * 2) * ry * 0.7 * d} rx={10 + 8 * Math.abs(hash(seed + i * 5))} ry={5 + 3 * Math.abs(hash(seed + i * 7))} fill={C.parathaDark} opacity={0.7} />;
    })}
    <ellipse cx={cx} cy={cy} rx={rx * 0.62} ry={ry * 0.6} fill="none" stroke={C.parathaDark} strokeWidth={2.5} strokeDasharray="30 18" opacity={0.6} />
    <ellipse cx={cx + rx * 0.25} cy={cy - ry * 0.35} rx={rx * 0.35} ry={ry * 0.2} fill="#FFFFFF" opacity={0.25} />
  </g>
);

const ChaiGlass: React.FC<{x: number; y: number; tilt: number; frame: number; seed: number}> = ({x, y, tilt, frame, seed}) => {
  const w = 96;
  const h = 170;
  return (
    <g>
      <ellipse cx={x - 22} cy={y + 4} rx={68} ry={14} fill="#000" opacity={0.28} />
      <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
        <path d={`M ${-w / 2} ${-h} L ${w / 2} ${-h} L ${w / 2 - 14} 0 L ${-w / 2 + 14} 0 Z`} fill="#EEF4F4" opacity={0.9} />
        <path d={`M ${-w / 2 + 6} ${-h + 34} L ${w / 2 - 6} ${-h + 34} L ${w / 2 - 15} -6 L ${-w / 2 + 15} -6 Z`} fill={C.chai} />
        <path d={`M ${-w / 2 + 6} ${-h + 34} L ${-w / 2 + 34} ${-h + 34} L ${-w / 2 + 38} -6 L ${-w / 2 + 15} -6 Z`} fill="#8E5A2E" opacity={0.45} />
        <ellipse cx={0} cy={-h + 34} rx={w / 2 - 6} ry={9} fill="#D8A776" />
        {Array.from({length: 6}).map((_, i) => {
          const t = (i + 0.5) / 6;
          const xt = -w / 2 + w * t;
          const xb = -w / 2 + 14 + (w - 28) * t;
          return <line key={i} x1={xt} y1={-h + 4} x2={xb} y2={-4} stroke="#FFFFFF" strokeWidth={3} opacity={0.35} />;
        })}
        <line x1={w / 2 - 16} y1={-h + 14} x2={w / 2 - 26} y2={-14} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.85} />
        <path d={`M ${-w / 2} ${-h} L ${w / 2} ${-h} L ${w / 2 - 14} 0 L ${-w / 2 + 14} 0 Z`} fill="none" stroke={INK} strokeWidth={FL} strokeLinejoin="round" />
        <ellipse cx={0} cy={-h} rx={w / 2} ry={10} fill="none" stroke={INK} strokeWidth={FL * 0.8} />
        <rect x={-w / 2 + 14} y={-12} width={w - 28} height={12} fill="#DCE6E6" stroke={INK} strokeWidth={FL * 0.8} />
      </g>
      <Steam x={x} y={y - h - 6} frame={frame} h={200} w={26} n={3} seed={seed} sw={10} outline="#7A5A40" />
    </g>
  );
};

const TableCloseup: React.FC<{id: string; frame: number; clinkAt?: number}> = ({id, frame, clinkAt}) => {
  let gap = 0;
  let tilt = 0;
  if (clinkAt !== undefined) {
    const t = frame - clinkAt;
    if (t < 0) gap = Math.min(1, -t / 14) * 70;
    else gap = Math.min(18, t * 6) * Math.exp(-Math.max(0, t - 3) / 6);
    tilt = t < 0 ? Math.max(0, 1 + t / 14) * 7 : 7 * Math.exp(-t / 5);
  }
  const g1x = 660 - gap;
  const g2x = 780 + gap;
  const tinkT = clinkAt !== undefined ? frame - clinkAt : -1;
  const showTink = tinkT >= 0 && tinkT < 10;
  return (
    <g>
      <rect x={-20} y={1200} width={1120} height={740} fill={`url(#${id}-table)`} />
      {Array.from({length: 9}).map((_, i) => (
        <path key={i} d={`M -20 ${1236 + i * 76} Q 540 ${1228 + i * 76 + (i % 2 ? 10 : -8)} 1100 ${1238 + i * 76}`} stroke={C.tableDark} strokeWidth={2} fill="none" opacity={0.4} />
      ))}
      <rect x={-20} y={1200} width={1120} height={6} fill="#C89870" opacity={0.7} />
      <rect x={-20} y={1206} width={1120} height={60} fill="#FFFFFF" opacity={0.06} />
      <g transform="translate(-60 -432) scale(1.2)">
        <ellipse cx={330} cy={1640} rx={330} ry={128} fill="#000" opacity={0.3} />
        <ellipse cx={320} cy={1610} rx={330} ry={126} fill={C.steel} stroke={INK} strokeWidth={FL} />
        <ellipse cx={320} cy={1612} rx={286} ry={100} fill="#C3C7CB" stroke={INK} strokeWidth={FL * 0.6} />
        <path d="M 90 1560 Q 320 1490 560 1560" stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.7} strokeLinecap="round" />
        <Paratha cx={300} cy={1622} rx={210} ry={72} seed={3} />
        <Paratha cx={278} cy={1596} rx={196} ry={66} seed={11} />
        <g transform="translate(300 1590)">
          <path d="M -60 -6 Q -30 18 10 10 Q 50 18 64 -2 Q 40 -16 0 -14 Q -40 -18 -60 -6 Z" fill="#F7E7A8" opacity={0.95} />
          <path d="M -34 -14 L 10 -30 L 46 -16 L 46 26 L 2 40 L -34 26 Z" fill={C.butter} stroke={INK} strokeWidth={FL} strokeLinejoin="round" />
          <path d="M -34 -14 L 2 0 L 2 40 L -34 26 Z" fill="#E3C866" />
          <path d="M -34 -14 L 10 -30 L 46 -16 L 2 0 Z" fill="#FFF6CF" stroke={INK} strokeWidth={FL * 0.8} strokeLinejoin="round" />
          <path d="M 2 0 L 2 40" stroke={INK} strokeWidth={FL * 0.8} />
        </g>
        <g transform="translate(540 1650)">
          <ellipse cx={-6} cy={10} rx={78} ry={22} fill="#000" opacity={0.28} />
          <path d="M -70 -20 Q -60 30 0 32 Q 60 30 70 -20 Z" fill={C.steel} stroke={INK} strokeWidth={FL} strokeLinejoin="round" />
          <path d="M -70 -20 Q -60 30 0 32 Q -40 20 -48 -20 Z" fill={C.steelDark} opacity={0.6} />
          <ellipse cx={0} cy={-20} rx={70} ry={20} fill={C.steel} stroke={INK} strokeWidth={FL} />
          <ellipse cx={0} cy={-20} rx={58} ry={14} fill="#B0461A" />
          {[[-30, -22], [-6, -26], [20, -20], [-14, -14], [34, -24], [8, -14]].map(([x, y], i) => (
            <path key={i} d={`M ${x - 12} ${y} q 8 -10 22 -2 q -2 10 -12 10 Z`} fill={C.achaar} />
          ))}
          <ellipse cx={20} cy={-26} rx={14} ry={4} fill="#FFFFFF" opacity={0.5} />
        </g>
        <ChaiGlass x={g1x} y={1640} tilt={tilt} frame={frame} seed={1} />
        <ChaiGlass x={g2x} y={1660} tilt={-tilt} frame={frame} seed={4} />
        {showTink && (
          <g transform={`translate(720 1478) scale(${0.7 + tinkT * 0.06})`} opacity={1 - tinkT / 10}>
            <path d="M 0 -46 L 8 -8 L 46 0 L 8 8 L 0 46 L -8 8 L -46 0 L -8 -8 Z" fill="#FFFFFF" />
            <circle cx={0} cy={0} r={30} fill="#FFFFFF" opacity={0.35} filter={`url(#${id}-soft)`} />
          </g>
        )}
      </g>
    </g>
  );
};

/* ---------------------------------------------------------------- main */

export const Dhaba: React.FC<{
  frame: number; variant?: 'reality' | 'regroup'; children?: React.ReactNode; foreground?: boolean;
  /** frame at which the two chai glasses clink (foreground only) */
  clinkAt?: number;
}> = ({frame, variant = 'reality', children, foreground = false, clinkAt}) => {
  const id = useSvgId('dh');
  const regroup = variant === 'regroup';
  const gY = DHABA.backGroundY;
  const glow = 0.75 + 0.25 * noise1(frame / 4, 3);

  const background = (
    <g>
      {/* SKY */}
      <rect width={W} height={1200} fill={`url(#${id}-sky)`} />
      <circle cx={960} cy={150} r={420} fill={`url(#${id}-sun)`} />
      <Streak x={wrap(300 - frame * 0.25, 1500) - 200} y={150} w={520} filter={`url(#${id}-blurS)`} opacity={0.45} />
      <Streak x={wrap(900 - frame * 0.18, 1500) - 200} y={300} w={380} filter={`url(#${id}-blurS)`} opacity={0.35} />
      <SoftCloud x={wrap(220 - frame * 0.3, 1500) - 200} y={250} w={300} seed={5} filter={`url(#${id}-blurC)`} opacity={0.85} />
      <SoftCloud x={wrap(780 - frame * 0.22, 1500) - 200} y={200} w={230} seed={9} filter={`url(#${id}-blurC)`} opacity={0.75} />

      {/* VIEW: flat Bengal plains */}
      <Plains id={id} />

      {/* PETROL PUMP (behind/beside, on the left) */}
      <PumpStation id={id} />

      {/* ---------- RESTAURANT ---------- */}
      <rect x={B.x0 - 40} y={B.copingTop} width={40} height={gY - B.copingTop} fill={`url(#${id}-aoLeft)`} />
      <NameBoard id={id} frame={frame} />
      <rect x={B.x0} y={B.copingTop} width={W - B.x0 + 20} height={B.fasciaTop - B.copingTop} fill={C.coping} />
      <rect x={B.x0} y={B.fasciaTop} width={W - B.x0 + 20} height={B.fasciaBot - B.fasciaTop} fill={`url(#${id}-fascia)`} />
      <rect x={B.x0} y={B.fasciaBot - 16} width={W - B.x0 + 20} height={4} fill={C.saffron} />
      <rect x={B.x0} y={B.fasciaBot - 10} width={W - B.x0 + 20} height={4} fill={C.indiaGreen} />
      <rect x={B.x0} y={B.fasciaBot} width={W - B.x0 + 20} height={B.canopyBot - B.fasciaBot} fill="#FBFCFD" />
      <rect x={B.x0} y={B.canopyBot} width={W - B.x0 + 20} height={B.under - B.canopyBot} fill={C.canopyUnder} />
      {[470, 620, 790, 950].map((x) => (
        <ellipse key={x} cx={x} cy={B.under - 4} rx={14} ry={3} fill="#FFF4D6" />
      ))}
      <rect x={B.x0} y={B.under} width={14} height={B.plinthTop - B.under} fill={C.stone} />
      <GlassBay id={id} x={B.x0 + 14} w={326} y0={B.under} y1={B.plinthTop} seed={1} frame={frame} />
      {/* limestone pier (light behind the Captain) */}
      <rect x={740} y={B.under} width={262} height={B.plinthTop - B.under} fill={C.stone} />
      {Array.from({length: 6}).map((_, i) => (
        <rect key={i} x={740} y={B.under + 86 + i * 88} width={262} height={2} fill={C.stoneJoint} />
      ))}
      <rect x={870} y={B.under} width={2} height={B.plinthTop - B.under} fill={C.stoneJoint} opacity={0.7} />
      <rect x={740} y={B.under} width={262} height={90} fill={`url(#${id}-shadowDown)`} />
      <rect x={740} y={B.under} width={10} height={B.plinthTop - B.under} fill={C.stoneShade} />
      <MenuPanel x={776} y={770} />
      <GlassBay id={id} x={1002} w={100} y0={B.under} y1={B.plinthTop} seed={2} frame={frame} door />
      {/* plinth / porch step */}
      <rect x={B.x0 - 30} y={B.plinthTop} width={W - B.x0 + 50} height={16} fill={C.plinth} />
      <rect x={B.x0 - 30} y={B.plinthTop} width={W - B.x0 + 50} height={3} fill="#FFFFFF" />
      <rect x={B.x0 - 30} y={B.plinthTop + 13} width={W - B.x0 + 50} height={3} fill="#B9BFC6" />

      {/* pump apron in front, merging into the forecourt */}
      <rect x={-20} y={PUMP.g} width={B.x0 - 10} height={gY + 4 - PUMP.g} fill={C.apron} />
      <rect x={-20} y={PUMP.g + 40} width={B.x0 - 10} height={2} fill={C.apronDark} />

      {/* porch life: chai counter, tandoor, plant, outdoor seating */}
      <ChaiCounter id={id} frame={frame} />
      <Tandoor id={id} x={410} y={gY + 2} s={0.72} frame={frame} glow={glow} />
      <Planter x={752} y={gY + 2} s={0.95} seed={4} frame={frame} palm />
      <OutdoorSet x={1048} y={gY + 4} s={0.85} />

      {/* ---------- FORECOURT (kept open for parking) ---------- */}
      <Forecourt id={id} />
      {regroup && <RegroupSign x={236} y={1276} />}

      {/* foreground corner planters (thin line: foreground) */}
      <Planter x={20} y={1975} s={1.15} seed={12} frame={frame} lw={1.5} palm />
      <Planter x={1064} y={1975} s={1.15} seed={19} frame={frame} lw={1.5} palm />
    </g>
  );

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <VGrad id={`${id}-sky`} stops={[[0, C.skyTop], [0.45, C.skyMid], [0.85, C.skyHaze], [1, '#D6E9F7']]} />
          <radialGradient id={`${id}-sun`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor="#FFFFFF" stopOpacity={0.9} />
            <stop offset={0.12} stopColor="#FFF8E1" stopOpacity={0.6} />
            <stop offset={0.45} stopColor="#E8F3FF" stopOpacity={0.18} />
            <stop offset={1} stopColor="#E8F3FF" stopOpacity={0} />
          </radialGradient>
          <VGrad id={`${id}-haze`} stops={[[0, C.skyHaze, 0], [0.7, C.skyHaze, 0.35], [1, '#D9EAF6', 0.5]]} />
          <radialGradient id={`${id}-fire`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor={C.glow} stopOpacity={0.8} />
            <stop offset={0.5} stopColor={C.glow} stopOpacity={0.3} />
            <stop offset={1} stopColor={C.glow} stopOpacity={0} />
          </radialGradient>
          <VGrad id={`${id}-under`} stops={[[0, '#AEB7C0'], [1, '#D3D9DE']]} />
          <VGrad id={`${id}-board`} stops={[[0, '#94272D'], [1, C.boardRedDark]]} />
          <VGrad id={`${id}-fascia`} stops={[[0, '#FFFFFF'], [1, C.fasciaShade]]} />
          <VGrad id={`${id}-interior`} stops={[[0, C.interiorTop], [1, C.interiorBot]]} />
          <VGrad id={`${id}-reflect`} stops={[[0, '#CFE4F6', 0.5], [0.5, '#BFDDF5', 0.18], [1, '#BFDDF5', 0.08]]} />
          <VGrad id={`${id}-shadowDown`} stops={[[0, '#1C2530', 0.28], [1, '#1C2530', 0]]} />
          <VGrad id={`${id}-aoLeft`} x2={1} y2={0} stops={[[0, '#1C2530', 0], [1, '#1C2530', 0.22]]} />
          <VGrad id={`${id}-counterShade`} x2={1} y2={0} stops={[[0, '#000', 0.25], [0.3, '#000', 0], [1, '#000', 0.05]]} />
          <VGrad id={`${id}-tiles`} stops={[[0, C.tileBack], [0.35, C.tile], [1, C.tileFront]]} />
          <linearGradient id={`${id}-sheen`} x1={1} y1={0} x2={0} y2={1}>
            <stop offset={0} stopColor="#FFFFFF" stopOpacity={0.22} />
            <stop offset={0.6} stopColor="#FFFFFF" stopOpacity={0} />
            <stop offset={1} stopColor="#5B6B7C" stopOpacity={0.12} />
          </linearGradient>
          <VGrad id={`${id}-table`} stops={[[0, '#8A5D3E'], [0.4, C.tableTop], [1, '#5A3B27']]} />
          <filter id={`${id}-glow`} x="-10%" y="-60%" width="120%" height="220%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
          <filter id={`${id}-glowSm`} x="-10%" y="-60%" width="120%" height="220%">
            <feGaussianBlur stdDeviation={3} />
          </filter>
          <filter id={`${id}-soft`} x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation={8} />
          </filter>
          <filter id={`${id}-blurC`} x="-50%" y="-150%" width="200%" height="400%">
            <feGaussianBlur stdDeviation={9} />
          </filter>
          <filter id={`${id}-blurS`} x="-30%" y="-600%" width="160%" height="1300%">
            <feGaussianBlur stdDeviation="22 6" />
          </filter>
          <filter id={`${id}-dof`} x={0} y={0} width={W} height={H} filterUnits="userSpaceOnUse">
            <feGaussianBlur stdDeviation={3.5} />
          </filter>
        </defs>

        {foreground ? <g filter={`url(#${id}-dof)`}>{background}</g> : background}

        {/* ---------- children (parked bikes / characters) ---------- */}
        {children}

        {foreground && (
          <g>
            <rect width={W} height={H} fill="#EAF3FB" opacity={0.12} />
            <TableCloseup id={id} frame={frame} clinkAt={clinkAt} />
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
