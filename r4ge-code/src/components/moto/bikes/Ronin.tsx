import React from 'react';
import {COLORS} from '../../../brand/tokens';
import {along, forkDir, forkFwd, Glow, INK, LAMP, LD, Line, LW, P, Panel, pipe, RIM, tube} from '../ink';
import {ArtProps, Indicator, TailGlow, tailFill} from './common';

/**
 * TVS-Ronin-225-style neo-retro roadster, ALL BLACK, high-fender mod, gold USD forks.
 * Seen from its right side (exhaust side), facing right. No maker badges.
 */
const WB = 136;
const RR = 30.7;
const FR = 29.3;
const FA: P = [WB, -FR];
const U = forkDir(24); // up the fork
const N = forkFwd(U); // forward, perpendicular to fork
const fp = (l: number, o = 0): P => {
  const p = along(FA, U, l);
  return [p[0] + N[0] * o, p[1] + N[1] * o];
};

const BLACK = '#1D1E21';
const BLACK_SH = '#0A0A0B';
const SATIN = '#2B2D31';
const METAL = '#34373C';
const FIN = '#8D9298';

export const RoninArt: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel}) => {
  const B = `translate(0 ${bob})`;
  const pivot: P = [47, -44 + bob];
  const axle: P = [0, -RR];
  const hl: P = fp(64, 12.5); // headlight centre
  // fender: arc concentric to the front tyre, ~12 cm gap
  const fr0 = FR + 12.2;
  const fr1 = fr0 + 2.6;
  const arc = (r: number, a: number): P => [FA[0] + r * Math.cos((a * Math.PI) / 180), FA[1] + r * Math.sin((a * Math.PI) / 180)];
  const fa0 = -128;
  const fa1 = -62;
  const fenderD = `M${arc(fr0, fa0).join(' ')} A${fr0} ${fr0} 0 0 1 ${arc(fr0, fa1).join(' ')} L${arc(fr1 + 0.6, fa1 + 3).join(' ')} A${fr1} ${fr1} 0 0 0 ${arc(fr1, fa0 - 1).join(' ')} Z`;

  return (
    <g>
      {/* ---------- far side (peeks behind) ---------- */}
      <g transform={B}>
        <Indicator x={-20.5} y={-70.2} on={lights.left} far stalkTo={[-14, -69]} r={1.7} />
        <Indicator x={hl[0] - 6.5} y={hl[1] + 7.5} on={lights.left} far r={1.8} />
        {/* far mirror */}
        <Line d="M95 -104 L92.5 -117" w={1.3} />
        <ellipse cx={92.2} cy={-120} rx={2} ry={4.4} fill={BLACK_SH} stroke={INK} strokeWidth={LD} transform="rotate(-8 92.2 -120)" />
        {/* far fork leg (static lower + upper) */}
        <path d={tube(fp(3, -1.2), fp(33, -1.2), 3.6)} fill={BLACK_SH} stroke={INK} strokeWidth={LD} transform={`translate(-2.2 -1)`} />
      </g>
      <path d={tube(fp(31, -1.2), fp(76, -1.2), 5.4)} fill="#7A5A1E" stroke={INK} strokeWidth={LD} transform={`translate(-2.2 ${-1 + bob})`} />

      {/* ---------- wheels ---------- */}
      {rearWheel}
      {frontWheel}

      {/* ---------- swingarm + rear hugger (move with axle) ---------- */}
      <Panel d={tube(pivot, [axle[0] + 1, axle[1]], 7.5, 5.2)} fill={BLACK} shade={BLACK_SH} sh={[0, -1.6]} rimW={[0, 0.7]} />
      <Line d={`M${pivot[0] - 4} ${pivot[1] + 0.6} L${axle[0] + 5} ${axle[1] + 0.3}`} c="#4A4D52" w={0.6} />
      <rect x={-3.2} y={-RR - 2.6} width={6.4} height={5.2} rx={1.2} fill={METAL} stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-RR} r={1.4} fill="#A6AAB0" stroke={INK} strokeWidth={0.6} />
      <Panel
        d="M-27.4 -46 A33.4 33.4 0 0 1 18 -58.8 L16.5 -61.6 A36 36 0 0 0 -29.8 -47.6 Z"
        fill={BLACK}
        shade={BLACK_SH}
        sh={[0.6, -1]}
        stroke={LD + 0.3}
      />

      {/* ---------- body (bobs on suspension) ---------- */}
      <g transform={B}>
        {/* rear subframe & pillion peg hanger */}
        <path d={pipe([[50, -58], [18, -70], [-6, -79]], 2.6)} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <path d={pipe([[28, -66], [14, -46]], 2.4)} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <rect x={6} y={-48} width={10} height={3} rx={1.5} fill={METAL} stroke={INK} strokeWidth={LD} />

        {/* number-plate hanger (extended fender) + plate edge-on */}
        <Panel d="M-2 -77 L-24 -60 L-30 -59.5 L-30 -56.5 L-23 -56.8 L-2 -72.5 Z" fill={BLACK} shade={BLACK_SH} sh={[0.8, -1]} />
        <rect x={-32.6} y={-66} width={2.2} height={15} rx={0.6} fill="#D8D4CA" stroke={INK} strokeWidth={LD} transform="rotate(10 -31.5 -58)" />
        {/* plate light */}
        <rect x={-29} y={-56.6} width={2.4} height={1.8} fill={LAMP} stroke={INK} strokeWidth={0.5} />
        <Indicator x={-19} y={-69} on={lights.right} stalkTo={[-13, -67.5]} r={1.9} />

        {/* tail unit */}
        <Panel d="M10 -78.5 L-14 -82 Q-24 -83.5 -26.5 -82 L-27 -78.5 Q-24 -76 -14 -75.5 L8 -74 Z" fill={BLACK} shade={BLACK_SH} sh={[0.8, -1.4]} />
        <TailGlow x={-27.5} y={-80.2} brake={lights.brake} r={2.2} />
        <ellipse cx={-27.4} cy={-80.2} rx={1.4} ry={2.4} fill={tailFill(lights.brake)} stroke={INK} strokeWidth={LD} />

        {/* side panel / airbox cover */}
        <Panel d="M58 -74 L28 -77 Q21 -76.5 21 -71 L24 -64 Q27 -59 34 -58 L52 -54 L58 -62 Z" fill={BLACK} shade={BLACK_SH} sh={[1.6, -1.8]} />
        <path d="M27 -68.5 L52 -64.8" stroke={COLORS.red} strokeWidth={0.7} strokeLinecap="round" />
        {/* monoshock glimpse */}
        <path d={tube([48, -56], [30, -48], 3.4)} fill={METAL} stroke={INK} strokeWidth={LD} />

        {/* exhaust header (behind engine front) */}
        <path d={pipe([[96, -67], [102.5, -58], [104, -44], [101, -29], [92, -20.5], [78, -18.5]], 3.6)} fill="#2B2C30" stroke={INK} strokeWidth={LD} />
        <path d={pipe([[97, -66], [102, -58.5], [103.4, -45]], 1.1)} fill="#6D7077" />

        {/* frame: backbone + downtube + pivot plate */}
        <path d={pipe([[104, -86], [80, -82], [60, -76], [52, -62], [49, -46]], 3.4)} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <path d={pipe([[106, -82], [101, -60], [97, -48]], 3.4)} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <Panel d="M56 -66 L58 -48 Q54 -38 46 -38 Q40 -40 41 -48 L46 -60 Z" fill={SATIN} shade={BLACK_SH} sh={[1.2, -1.2]} stroke={LD + 0.4} />
        <circle cx={pivot[0]} cy={-44} r={2} fill={METAL} stroke={INK} strokeWidth={LD} />

        {/* ---- engine: air/oil-cooled single ---- */}
        {/* crankcase */}
        <Panel
          d="M57 -50 C58 -55 66 -56 74 -53 L92 -51 C99 -49 102 -39 100 -31 C98 -23 91 -19.5 83 -19.5 L65 -19.5 C58 -19.5 54 -25 54 -32 Z"
          fill={METAL}
          shade="#1E2023"
          sh={[2.2, -2.6]}
        />
        {/* cylinder (inclined forward ~20°) */}
        <g transform="translate(83 -50) rotate(20)">
          <Panel d="M-8.5 0 L-8.5 -19 L8.5 -19 L8.5 0 Z" fill="#26282C" shade={false} rim={false} />
          {[-3, -7, -11, -15].map((y) => (
            <g key={y}>
              <rect x={-10.2} y={y - 1.1} width={20.4} height={2.2} rx={0.8} fill="#303338" stroke={INK} strokeWidth={0.5} />
              <path d={`M${-9.4} ${y - 0.8} L${9.4} ${y - 0.8}`} stroke="#7A7F86" strokeWidth={0.5} />
            </g>
          ))}
          {/* head */}
          <Panel d="M-11 -19.5 L11 -19.5 L11.5 -27 Q11 -30 7 -30 L-7 -30 Q-11 -30 -11.5 -27 Z" fill="#2E3035" shade="#141517" sh={[1.4, -1.6]} rimW={[0, 0.7]} />
          {[-22, -24.5, -27].map((y) => (
            <path key={y} d={`M-10.6 ${y} L10.6 ${y}`} stroke={FIN} strokeWidth={0.5} />
          ))}
          <Panel d="M-7 -30 L7 -30 Q7 -34 2 -34.5 L-3 -34.5 Q-7 -34 -7 -30 Z" fill={METAL} shade={false} rimW={[0, 0.6]} stroke={LD + 0.3} />
        </g>
        {/* clutch cover (right side) */}
        <Panel d="M82 -46 A11.5 10.5 0 1 1 81.9 -46 Z" fill="#3B3E43" shade="#1E2023" sh={[1.8, -1.8]} stroke={LD + 0.4}>
          <circle cx={84} cy={-33} r={4} fill="#2A2C30" />
        </Panel>
        <circle cx={84.6} cy={-33.6} r={4} fill="none" stroke={INK} strokeWidth={LD} />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <circle key={a} cx={82 + 9.2 * Math.cos((a * Math.PI) / 180)} cy={-35.5 + 8.2 * Math.sin((a * Math.PI) / 180)} r={0.55} fill={FIN} />
        ))}
        {/* sprocket cover / gearbox rear */}
        <Panel d="M58 -46 Q64 -48 68 -44 L69 -32 Q66 -26 60 -27 Q55 -30 55.5 -38 Z" fill="#2C2E32" shade={false} stroke={LD + 0.3} />
        {/* oil cooler lines */}
        <Line d="M98 -48 Q104 -52 106 -62" w={1.2} c="#5C6066" />

        {/* belly pan */}
        <Panel d="M98 -40 L106 -27 Q107 -20 100 -17.5 L72 -15 Q63 -14.5 61 -19 L65 -21.5 L95 -24 Z" fill={BLACK} shade={BLACK_SH} sh={[1.4, -1.6]} />

        {/* stubby underslung muffler (ahead of rear wheel) */}
        <Panel d="M80 -15.5 L46 -22.5 Q39.5 -24 39 -29 L39.5 -32 Q41 -35 46 -34 L78 -26.5 Q82 -25 82 -20.5 Z" fill="#232427" shade={BLACK_SH} sh={[1.2, -2]} />
        <Panel d="M44 -33.4 L66 -28.6 L64.5 -25 L44 -29.5 Z" fill="#3E4146" shade={false} stroke={LD} rimW={[0, 0.5]} />
        <ellipse cx={39.6} cy={-28.7} rx={1.6} ry={3.6} fill="#9A9EA4" stroke={INK} strokeWidth={LD} transform="rotate(12 39.6 -28.7)" />
        <ellipse cx={39.6} cy={-28.7} rx={0.6} ry={1.8} fill={INK} transform="rotate(12 39.6 -28.7)" />

        {/* teardrop tank */}
        <Panel
          d="M103.5 -88 C103.5 -97.5 97 -104 86 -104.4 C75 -104.8 65.5 -99.5 59.8 -90 L58 -85 C64 -81.5 72 -79.8 82 -79.8 C91 -79.8 98.5 -82 103.5 -85 Z"
          fill={BLACK}
          shade={BLACK_SH}
          sh={[3.5, -4.2]}
          rimW={[-1, 1.1]}
        >
          {/* glossy specular band */}
          <path d="M66 -96 C72 -101.2 82 -102.4 94 -100.4" fill="none" stroke="#565A61" strokeWidth={2.4} strokeLinecap="round" />
          <path d="M70 -97.6 C76 -100.8 83 -101.2 90 -100.6" fill="none" stroke="#8A8F96" strokeWidth={0.8} strokeLinecap="round" />
        </Panel>
        {/* tiny R4GE red pinstripe on the (blank) badge area */}
        <path d="M70 -88.5 C78 -90.5 88 -90.8 97 -89.6" fill="none" stroke={COLORS.red} strokeWidth={0.8} strokeLinecap="round" />
        {/* tank shroud under front */}
        <Panel d="M101 -86 L105 -81 L100 -71 L90 -73.5 L89 -80.5 Q96 -81.5 101 -86 Z" fill={SATIN} shade={BLACK_SH} sh={[1, -1.4]} stroke={LD + 0.3} />

        {/* flat single-piece seat */}
        <Panel
          d="M61 -87.5 C57 -82.5 50 -81 40 -81 L4 -82.6 C-6 -83 -15 -84.4 -21 -85.6 Q-23 -84 -21.5 -81.5 C-14 -78.4 -4 -77 8 -76.4 L52 -75.6 Q59 -76.5 61.5 -82 Z"
          fill="#18191B"
          shade={BLACK_SH}
          sh={[1.4, -2]}
          rimW={[-0.6, 0.8]}
        />
        {/* seat stitch line */}
        <path d="M52 -79 L6 -80.2 Q-8 -80.8 -19 -82.5" fill="none" stroke="#3A3C41" strokeWidth={0.5} strokeDasharray="1.2 1" />

        {/* rider foot peg + brake lever */}
        <Panel d="M56 -38 L52 -32 L48 -33.5 L52 -40 Z" fill={METAL} shade={false} rim={false} stroke={LD} />
        <rect x={47} y={-36.2} width={9.6} height={3} rx={1.5} fill="#151517" stroke={INK} strokeWidth={LD} />
        <Line d="M55 -32 L66 -29.5" w={1.3} c={INK} />

        {/* ---- front end ---- */}
        {/* gold USD fork upper (near leg) */}
        <Panel d={tube(fp(31), fp(77.5), 5.8, 6, false)} fill="url(#gold)" shade="#A37724" sh={[2.4, 1.1]} rimW={[-0.7, -0.3]} ht={false} />
        <path d={`M${fp(33, 1.5).join(' ')} L${fp(75, 1.5).join(' ')}`} stroke="#FFF0B8" strokeWidth={0.8} strokeLinecap="round" opacity={0.9} />
        {/* yokes */}
        <Panel d={tube(fp(56.5, -7), fp(56.5, 3.4), 3.2, 3.2, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
        <Panel d={tube(fp(77.5, -8), fp(77.5, 3.6), 3, 3, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
        {/* high fender blade (between the fork legs, under the headlight) */}
        <Panel d={fenderD} fill={BLACK} shade={BLACK_SH} sh={[0.4, -1.2]} rimW={[0, 0.8]} />
        <Line d={`M${fp(52, -3).join(' ')} L${arc(fr1, -110).join(' ')}`} w={1.8} />
      </g>

      {/* fork lower slider (near) – stays with the axle */}
      <Panel d={tube(fp(2.5), fp(34 + bob * 0.9), 4, 4, false)} fill="#16171A" shade={false} rimW={[-0.5, -0.2]} />
      <Panel d={tube(fp(-2.2, 0.4), fp(8, 0.4), 5.6, 5.2, true)} fill={SATIN} shade={false} rim={false} stroke={LD + 0.3} />
      <circle cx={FA[0]} cy={FA[1]} r={1.6} fill="#A6AAB0" stroke={INK} strokeWidth={0.6} />

      <g transform={B}>
        {/* fork upper overlaps the slider top (dust seal ring) */}
        <path d={tube(fp(30), fp(32.5), 6.2, 6.2, false)} fill="#0E0E10" stroke={INK} strokeWidth={LD} />

        {/* headlight brackets */}
        <Line d={`M${fp(66, 2).join(' ')} L${hl[0] - 4} ${hl[1] - 4}`} w={1.6} />
        <Line d={`M${fp(58, 2).join(' ')} L${hl[0] - 3} ${hl[1] + 5}`} w={1.6} />

        {/* near front indicator */}
        <Indicator x={hl[0] - 3} y={hl[1] + 9.6} on={lights.right} stalkTo={[hl[0] - 7, hl[1] + 7.5]} r={1.9} />

        {/* round headlight bucket with brow, T-DRL lens */}
        {lights.head ? <Glow cx={hl[0] + 9} cy={hl[1]} r={26} color="#FFF3C4" o={0.55} /> : null}
        <Panel
          d={`M${hl[0] + 3} ${hl[1] - 9.4} L${hl[0] - 4} ${hl[1] - 9.4} A9.4 9.4 0 0 0 ${hl[0] - 4} ${hl[1] + 9.4} L${hl[0] + 3} ${hl[1] + 9.4} Z`}
          fill={BLACK}
          shade={BLACK_SH}
          sh={[1.8, -2.2]}
        />
        {/* brow / mini cowl */}
        <Panel d={`M${hl[0] - 6} ${hl[1] - 9.6} Q${hl[0] + 2} ${hl[1] - 12.6} ${hl[0] + 7.4} ${hl[1] - 9.4} L${hl[0] + 6} ${hl[1] - 7.6} Q${hl[0]} ${hl[1] - 9.4} ${hl[0] - 6} ${hl[1] - 8.2} Z`} fill={SATIN} shade={false} />
        <ellipse cx={hl[0] + 3.4} cy={hl[1]} rx={4.4} ry={9.6} fill="#2A2E35" stroke={INK} strokeWidth={LW} />
        <ellipse cx={hl[0] + 3.6} cy={hl[1]} rx={3.3} ry={8.2} fill={lights.head ? '#FFF7DD' : '#3A4049'} stroke={INK} strokeWidth={0.6} />
        {/* T-shaped DRL */}
        <path
          d={`M${hl[0] + 1.2} ${hl[1] - 3.4} L${hl[0] + 6} ${hl[1] - 3.4} M${hl[0] + 3.7} ${hl[1] - 3.4} L${hl[0] + 3.7} ${hl[1] + 6}`}
          stroke={lights.head ? '#FFFFFF' : '#C9D2DC'}
          strokeWidth={1.5}
          strokeLinecap="round"
        />
        {lights.head ? <path d={`M${hl[0] + 1.2} ${hl[1] - 3.4} L${hl[0] + 6} ${hl[1] - 3.4} M${hl[0] + 3.7} ${hl[1] - 3.4} L${hl[0] + 3.7} ${hl[1] + 6}`} stroke="#9FD8FF" strokeWidth={0.5} strokeLinecap="round" /> : null}
        <path d={`M${hl[0] + 2.2} ${hl[1] - 7} Q${hl[0] + 4.6} ${hl[1] - 7.6} ${hl[0] + 5.6} ${hl[1] - 5}`} stroke={RIM} strokeWidth={0.6} fill="none" strokeLinecap="round" />

        {/* round LCD cluster above the headlight */}
        <g transform={`translate(${hl[0] - 3.5} ${hl[1] - 13.2}) rotate(-28)`}>
          <Panel d="M-3.6 1.8 L-3.6 -2.2 Q-3.6 -4 -1.8 -4 L1.8 -4 Q3.6 -4 3.6 -2.2 L3.6 1.8 Z" fill={SATIN} shade={false} rimW={[0.5, 0.5]} stroke={LD + 0.3} />
          <path d="M-2.2 -3.2 L2.2 -3.2" stroke="#7FA7B8" strokeWidth={0.6} strokeLinecap="round" />
        </g>
        {/* wide flat bar, grip, lever */}
        <path d={pipe([[104.5, -99.5], [104, -103.6], [99, -105.2], [94, -105.6]], 2.4)} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <path d={tube([96.6, -105.7], [89.6, -106], 3.8, 3.8)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <rect x={96} y={-108.4} width={3.4} height={4.4} rx={1} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <Line d="M98.6 -105 Q103 -103.4 105.5 -102.6" w={1.3} c="#4C4F55" />
        {/* round mirror (near) */}
        <Line d="M97.6 -106.8 L95.6 -119" w={1.4} />
        <ellipse cx={95.2} cy={-122.6} rx={2.3} ry={4.8} fill={BLACK} stroke={INK} strokeWidth={LW} transform="rotate(-8 95.2 -122.6)" />
        <path d="M96.2 -126 Q97 -123.5 96.4 -120.6" stroke={RIM} strokeWidth={0.5} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};
