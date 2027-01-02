import React from 'react';
import {COLORS, FONTS} from '../../../brand/tokens';
import {along, forkDir, forkFwd, Glow, INK, LD, Line, LW, P, Panel, pipe, RIM, tube} from '../ink';
import {ArtProps, Indicator, TailGlow, tailFill} from './common';

/** Bro's electric-blue faired sportbike, race number 07, white livery. Facing right. */
const WB = 137;
const R = 30;
const FA: P = [WB, -R];
const U = forkDir(24);
const N = forkFwd(U);
const fp = (l: number, o = 0): P => {
  const p = along(FA, U, l);
  return [p[0] + N[0] * o, p[1] + N[1] * o];
};

const BLUE = COLORS.broBlue;
const BLUE_SH = COLORS.broBlueDark;
const BLUE_LT = COLORS.broBlueLight;
const WHITE = '#F4F6FA';
const WHITE_SH = '#B8C3D9';
const DARK = '#15171C';
const ALU = '#B5BAC1';

const FAIRING =
  'M149 -80.5 C141 -88.5 135 -94.5 127 -98 L112 -98.5 L106 -93 L90 -80.5 L76 -66 L64 -46 L60.5 -29 Q60.5 -20.5 68 -19.5 L97 -19.5 Q103 -20.5 104.5 -27 L106.5 -40.5 L109.5 -55.5 L122 -66 L138 -72 Q147 -75.5 149 -80.5 Z';

export const SportArt: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel}) => {
  const B = `translate(0 ${bob})`;
  const pivot: P = [53, -45 + bob];
  const axle: P = [0, -R];
  const arc = (r: number, a: number): P => [FA[0] + r * Math.cos((a * Math.PI) / 180), FA[1] + r * Math.sin((a * Math.PI) / 180)];
  const fenderD = `M${arc(R + 1.6, -150).join(' ')} A${R + 1.6} ${R + 1.6} 0 0 1 ${arc(R + 1.6, -48).join(' ')} L${arc(R + 4, -52).join(' ')} A${R + 4.4} ${R + 4.4} 0 0 0 ${arc(R + 3.6, -128).join(' ')} Q${arc(R + 3.4, -142).join(' ')} ${arc(R + 1.6, -150).join(' ')} Z`;

  return (
    <g>
      {/* far side */}
      <g transform={B}>
        <Indicator x={-21} y={-76.6} on={lights.left} far stalkTo={[-14, -79]} r={1.5} rx={2.4} />
        <Indicator x={126} y={-95} on={lights.left} far r={1.4} rx={2.6} />
      </g>
      <path d={tube(fp(3, -1.2), fp(36, -1.2), 4.4)} fill={DARK} stroke={INK} strokeWidth={LD} transform="translate(-2.2 -1)" />

      {rearWheel}
      {frontWheel}

      {/* aluminium swingarm (banana) + chain guard */}
      <Panel d={`M${pivot[0]} ${pivot[1] - 4.5} Q30 ${-46 + bob * 0.5} 4 -33.5 L-1 -32.6 L-1 -27.4 L4 -26.5 Q28 ${-34 + bob * 0.5} ${pivot[0] + 1} ${pivot[1] + 4} Z`} fill={ALU} shade="#6F757D" sh={[0.5, -1.6]} rimW={[0, 0.7]} />
      <path d={`M${pivot[0] - 6} ${pivot[1] - 1.5} Q28 ${-40.5 + bob * 0.5} 8 -31`} stroke="#80868E" strokeWidth={0.7} fill="none" />
      <rect x={-3.4} y={-R - 2.4} width={6.8} height={4.8} rx={1.2} fill="#8C9298" stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-R} r={1.4} fill={DARK} stroke={INK} strokeWidth={0.6} />
      {/* rear hugger */}
      <Panel d="M-22 -53.5 A32.5 32.5 0 0 1 14 -58.8 L12.6 -61.6 A35 35 0 0 0 -23 -56 Z" fill={DARK} shade={false} stroke={LD + 0.3} />

      <g transform={B}>
        {/* plate hanger */}
        <Panel d="M-6 -84 L-24 -71 L-28 -70.5 L-28 -68 L-22 -68.2 L-4 -80 Z" fill={DARK} shade={false} />
        <rect x={-30.2} y={-77} width={2} height={13} rx={0.5} fill="#D8D4CA" stroke={INK} strokeWidth={LD} transform="rotate(14 -29 -70)" />
        <Indicator x={-17} y={-75.4} on={lights.right} stalkTo={[-11, -78]} r={1.5} rx={2.4} />

        {/* rear-set bracket + peg + heel plate */}
        <Panel d="M54 -58 L50 -44 L44 -40 L40 -42 L46 -52 L49 -60 Z" fill={ALU} shade="#6F757D" sh={[0.8, -0.8]} stroke={LD + 0.3} />
        <rect x={36} y={-45.6} width={8.4} height={2.8} rx={1.4} fill={DARK} stroke={INK} strokeWidth={LD} />
        <Line d="M44 -42 L52 -37" w={1.2} />

        {/* engine mass visible behind the fairing */}
        <Panel d="M88 -82 L62 -76 L56 -58 L58 -30 L80 -22 L104 -30 L108 -60 Z" fill="#1F2127" shade={false} rim={false} stroke={LD}>
          <circle cx={66} cy={-40} r={7} fill="#2C2F36" stroke={INK} strokeWidth={LD} />
          <path d="M60 -56 L72 -58 M60 -52 L72 -54" stroke="#3A3E46" strokeWidth={0.8} />
        </Panel>
        {/* rear shock (white spring) */}
        <path d={tube([62, -66], [46, -50], 3.2)} fill="#2A2C31" stroke={INK} strokeWidth={LD} />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${60.4 - i * 2.6} ${-67.6 + i * 2.6} l2.6 2.6`} stroke={WHITE} strokeWidth={1.6} strokeLinecap="round" />
        ))}
        {/* frame spar + pivot plate (alu) */}
        <Panel d="M72 -79 L86 -81 L76 -63 L66 -46 L56 -41 L51 -48 L62 -64 Z" fill="#4A4F57" shade="#25282D" sh={[1.6, -1.8]} />
        <circle cx={53} cy={-45} r={2} fill="#5E646C" stroke={INK} strokeWidth={LD} />

        {/* short angled exhaust (side-mounted, under the rider) */}
        <Panel d="M66 -23.5 L41 -35 L35.5 -41.5 Q34.5 -43.8 37 -44 L44 -42.6 L68 -31.5 Q70 -27 66 -23.5 Z" fill="#2B2D33" shade="#0E0F12" sh={[1, -1.6]} />
        <Panel d="M47 -39.6 L63 -32.2 L61.8 -29.4 L46 -36.6 Z" fill="#8E949B" shade={false} rimW={[0, 0.5]} stroke={LD} />
        <path d="M35.6 -41.6 L37.2 -44 L44 -42.6" fill="none" stroke="#C7CCD2" strokeWidth={1.2} strokeLinejoin="round" />

        {/* kicked-up tail */}
        <Panel d="M64 -85 L30 -85.5 C12 -89 -6 -95 -28 -101.6 Q-31.4 -101.4 -30.6 -98 L-26 -94.4 C-12 -88 4 -80.5 20 -74.5 L44 -68 L58 -72 Z" fill={BLUE} shade={BLUE_SH} sh={[1.8, -3]} rimW={[-0.7, 1]}>
          <path d="M44 -73 C24 -78 2 -87 -28 -98.6" stroke={WHITE} strokeWidth={2.8} fill="none" />
        </Panel>
        {/* pillion hump (seat cowl) */}
        <Panel d="M28 -86.5 C16 -89 4 -92 -12 -96.6 Q-15 -95.6 -13 -93.6 C2 -89 16 -86 26 -84.5 Z" fill={BLUE_SH} shade={false} stroke={LD + 0.3} rimW={[-0.5, 0.6]} />
        {/* tail number */}
        <text x={6} y={-85.5} fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={7.2} fill={WHITE} stroke={INK} strokeWidth={0.5} paintOrder="stroke" transform="rotate(-13 6 -85.5)">
          07
        </text>
        <TailGlow x={-29.6} y={-99.4} brake={lights.brake} r={2} />
        <path d="M-30.6 -100.6 L-26.6 -95.6" stroke={tailFill(lights.brake)} strokeWidth={2} strokeLinecap="round" />
        <path d="M-30.6 -100.6 L-26.6 -95.6" stroke={INK} strokeWidth={0.4} strokeLinecap="round" fill="none" opacity={0.5} />

        {/* rider seat */}
        <Panel d="M66 -91 C60 -85 52 -83 42 -83 L28 -85.2 Q25.6 -83 28.6 -81 L56 -80 Q63 -81.5 66 -86 Z" fill="#1A1B1F" shade="#0A0A0C" sh={[1, -1.6]} rimW={[-0.5, 0.7]} />

        {/* tank */}
        <Panel d="M110 -97 C106 -102 98 -105.5 88 -105.6 C78 -105.6 70 -101 64.5 -92 L64 -86 C72 -84 84 -84 96 -86 L106 -90 Z" fill={BLUE} shade={BLUE_SH} sh={[3, -3.4]} rimW={[-0.9, 1.1]}>
          <path d="M72 -99 C78 -102.6 88 -103.6 100 -101.6" stroke={BLUE_LT} strokeWidth={2} fill="none" strokeLinecap="round" />
        </Panel>

        {/* fork (USD): dark upper tubes */}
        <Panel d={tube(fp(30), fp(75), 5.4, 5.4, false)} fill="#22252B" shade={false} rimW={[-0.6, -0.3]} />
        <Panel d={tube(fp(73), fp(76.5), 6.4, 6.4, false)} fill={BLUE_SH} shade={false} stroke={LD} rim={false} />
      </g>

      {/* fork lower (gold-titanium nitride inner tube) + axle clamp */}
      <Panel d={tube(fp(3), fp(32 + bob * 0.9), 4.1, 4.1, false)} fill="#C9A23A" shade="#8E6D22" sh={[1.2, 0.5]} ht={false} rimW={[-0.5, -0.2]} />
      <Panel d={tube(fp(-2.5, 0.5), fp(9, 0.5), 5.8, 5.2, true)} fill="#202227" shade={false} rim={false} stroke={LD + 0.3} />
      <circle cx={FA[0]} cy={FA[1]} r={1.5} fill="#A6AAB0" stroke={INK} strokeWidth={0.6} />

      <g transform={B}>
        <path d={tube(fp(29.5), fp(32), 6, 6, false)} fill="#0E0E10" stroke={INK} strokeWidth={LD} />
        {/* low front fender */}
        <Panel d={fenderD} fill={BLUE} shade={BLUE_SH} sh={[0.5, -1.4]} rimW={[0, 0.8]}>
          <path d={`M${arc(R + 3, -138).join(' ')} A${R + 3} ${R + 3} 0 0 1 ${arc(R + 3, -70).join(' ')}`} stroke={WHITE} strokeWidth={1.1} fill="none" />
        </Panel>

        {/* clip-on bar + grip (below the top yoke) */}
        <path d={pipe([[106, -93], [101.5, -94.5]], 2.2)} fill="#2A2C31" stroke={INK} strokeWidth={LD} />
        <path d={tube([102.5, -94.6], [95.5, -95.8], 3.6, 3.6)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <Line d="M103 -93.6 Q107 -92.6 109 -90.8" w={1.2} c="#4C4F55" />

        {/* full fairing */}
        <Panel d={FAIRING} fill={BLUE} shade={BLUE_SH} sh={[3.6, -4]} rimW={[-0.9, 1.1]}>
          {/* white livery sweep */}
          <path d="M150 -84 L124 -73 L104 -62 L86 -46 L70 -21 L62 -21 L80 -48 L100 -66 L122 -79 Z" fill={WHITE} />
          <path d="M150 -84 L124 -73 L104 -62 L86 -46 L70 -21" stroke={INK} strokeWidth={0.6} fill="none" />
          <path d="M122 -79 L100 -66 L80 -48 L62 -21" stroke={INK} strokeWidth={0.6} fill="none" />
          <path d="M112 -59 L96 -46 L84 -27 L88 -27 L99 -44 L114 -56 Z" fill={WHITE} stroke={INK} strokeWidth={0.5} />
          {/* lower fairing shadow tone */}
          <path d="M60 -30 L106 -30 L104 -19 L60 -19 Z" fill={BLUE_SH} opacity={0.6} />
        </Panel>
        {/* side vents (dark cut-outs showing the radiator) */}
        <Panel d="M107.5 -52 L96.5 -46 L90 -36 L101.5 -40.5 Z" fill="#0E1426" shade={false} rim={false} stroke={LD + 0.3} />
        <Panel d="M120 -64.5 L110 -60 L108 -56 L118 -61 Z" fill="#0E1426" shade={false} rim={false} stroke={LD} />
        {/* race number board on the fairing */}
        <ellipse cx={84} cy={-64} rx={7.6} ry={5.6} fill={WHITE} stroke={INK} strokeWidth={LD} transform="rotate(-18 84 -64)" />
        <text x={84} y={-61.2} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={7.4} fill={BLUE_SH} transform="rotate(-18 84 -64)">
          07
        </text>

        {/* angular twin headlights (near one visible) + ram-air */}
        {lights.head ? <Glow cx={150} cy={-82} r={22} color="#F2F7FF" o={0.6} /> : null}
        <path d="M148.6 -81.5 L139 -86.6 L131.5 -86.4 L135 -82.4 L143 -79.2 Z" fill={lights.head ? '#F5FAFF' : '#2B3442'} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <path d="M146.4 -81.8 L136 -85" stroke={lights.head ? '#8FD0FF' : '#6E7C90'} strokeWidth={0.7} strokeLinecap="round" />
        <path d="M149 -80.5 L140 -77 L135 -77.6 L142 -80.2 Z" fill="#0B0D12" stroke={INK} strokeWidth={0.6} strokeLinejoin="round" />
        {/* near indicator in the mirror */}
        <Indicator x={124.5} y={-96.2} on={lights.right} r={1.2} rx={2.6} />

        {/* screen */}
        <Panel d="M127 -98 C122 -103 116 -107 109.5 -109.2 L108 -106 L112 -98.5 Z" fill="#6C7E95" shade={false} rimW={[-0.6, 0.7]} opacity={0.92} />
        <path d="M124 -99.6 C120 -102.6 115.6 -105 111 -106.6" stroke={RIM} strokeWidth={0.6} fill="none" opacity={0.7} />
        {/* mirror */}
        <Line d="M121.5 -96 L119.5 -101" w={1.3} />
        <Panel d="M114 -101 L124 -103.6 L125 -101.4 L116 -99.4 Z" fill={BLUE} shade={false} rimW={[0, 0.6]} stroke={LW} />
      </g>
    </g>
  );
};
