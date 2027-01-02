import React from 'react';
import {along, forkDir, forkFwd, Glow, INK, LD, Line, LW, P, Panel, pipe, RIM, tube} from '../ink';
import {ArtProps, Indicator, TailGlow, tailFill} from './common';

/** Big touring bike: full fairing, tall screen, top box + side cases, charcoal grey. */
const WB = 155;
const R = 31;
const FA: P = [WB, -R];
const U = forkDir(27);
const N = forkFwd(U);
const fp = (l: number, o = 0): P => {
  const p = along(FA, U, l);
  return [p[0] + N[0] * o, p[1] + N[1] * o];
};

const CH = '#3C3F45';
const CH_SH = '#212327';
const CH_LT = '#5D626A';
const SIL = '#B9BDC2';
const SIL_SH = '#757B83';
const BLK = '#1C1D21';
const REFL = '#C9302A';

const FAIRING =
  'M170 -78 C171 -88 168 -97 160 -104 L140 -110 L126 -108 L112 -102 L98 -92 L95 -74 L98 -52 L102 -32 L110 -25 L120 -26 L124 -46 L134 -62 L150 -66 L166 -70 Q170 -73 170 -78 Z';

export const TourerArt: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel}) => {
  const B = `translate(0 ${bob})`;
  const pivot: P = [56, -42 + bob];
  const arc = (r: number, a: number): P => [FA[0] + r * Math.cos((a * Math.PI) / 180), FA[1] + r * Math.sin((a * Math.PI) / 180)];
  const fender = `M${arc(R + 1.6, -160).join(' ')} A${R + 1.6} ${R + 1.6} 0 0 1 ${arc(R + 1.6, -40).join(' ')} L${arc(R + 4, -46).join(' ')} A${R + 4.4} ${R + 4.4} 0 0 0 ${arc(R + 3.8, -150).join(' ')} Z`;

  return (
    <g>
      <g transform={B}>
        <Indicator x={-36} y={-84} on={lights.left} far r={1.5} rx={2.6} />
        <Indicator x={160} y={-78} on={lights.left} far r={1.4} rx={2.6} />
        {/* far side case peeking */}
        <rect x={-44} y={-92} width={58} height={10} rx={4} fill={CH_SH} stroke={INK} strokeWidth={LD} />
      </g>
      <path d={tube(fp(3, -1.2), fp(36, -1.2), 4.6)} fill="#8E949B" stroke={INK} strokeWidth={LD} transform="translate(-2.4 -1)" />

      {rearWheel}
      {frontWheel}

      {/* shaft-drive swingarm */}
      <Panel d={tube(pivot, [1, -R], 10, 8)} fill={SIL} shade={SIL_SH} sh={[0, -2.4]} rimW={[0, 0.8]} />
      <circle cx={0} cy={-R} r={5.6} fill={SIL} stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-R} r={2} fill={BLK} stroke={INK} strokeWidth={0.6} />

      <g transform={B}>
        {/* low chrome exhaust (passes under the side case) */}
        <path d={pipe([[104, -28], [80, -21], [40, -27]], 3.6)} fill="#B9BDC2" stroke={INK} strokeWidth={LD} />
        <Panel d="M40 -33 L-36 -43 Q-41 -44 -41 -39.5 L-40.5 -36 Q-40 -32 -36 -32.4 L38 -24.5 Q43 -25.5 43 -29 Z" fill="#C6CACF" shade="#7E848B" sh={[1, -2]} rimW={[-0.5, 0.8]} />
        <ellipse cx={-40.6} cy={-37.8} rx={1.4} ry={3} fill="#2A2C30" stroke={INK} strokeWidth={LD} transform="rotate(8 -40.6 -37.8)" />

        {/* engine (mostly hidden) */}
        <Panel d="M104 -84 L72 -82 L62 -66 L62 -34 L76 -24 L104 -26 Z" fill="#2E3136" shade="#16171A" sh={[2, -2.4]}>
          <path d="M66 -74 L100 -76 M66 -70 L100 -72" stroke="#4A4E56" strokeWidth={0.8} />
          <rect x={64} y={-63} width={36} height={6} rx={2} fill="#3A3E45" stroke={INK} strokeWidth={LD} />
          <circle cx={82} cy={-39} r={9} fill="#3E424A" stroke={INK} strokeWidth={LD} />
          <circle cx={82} cy={-39} r={3.6} fill="#2A2C31" stroke={INK} strokeWidth={0.6} />
        </Panel>

        {/* rear body / tail under the top box */}
        <Panel d="M66 -86 L20 -90 L-38 -94 L-42 -88 L-20 -80 L30 -74 L56 -66 Z" fill={CH} shade={CH_SH} sh={[1.6, -2.4]} />
        {/* side cover */}
        <Panel d="M70 -88 L38 -84 L36 -72 L52 -64 L68 -64 Z" fill={CH} shade={CH_SH} sh={[1.4, -1.8]}>
          <path d="M40 -78 L66 -80" stroke={SIL} strokeWidth={0.9} />
        </Panel>

        {/* stepped seat: rider + pillion */}
        <Panel d="M80 -96 C72 -86 62 -82.5 50 -82.5 L26 -84 Q18 -84 16 -88 L14 -92 Q12 -95 8 -95 L-14 -95 Q-18 -94 -18 -91 L-16 -88 L8 -88 L24 -79 L60 -78 Q74 -80 80 -88 Z" fill="#1A1B1E" shade="#0A0A0C" sh={[1.2, -1.8]} rimW={[-0.5, 0.7]} />

        {/* top box on rack */}
        <g transform="translate(0 3.4)">
        <Panel d="M-42 -98 Q-44 -98 -44 -102 L-42 -124 Q-41 -129 -36 -129 L-12 -129 Q-6 -129 -5 -124 L-4 -102 Q-4 -98 -8 -98 Z" fill={CH} shade={CH_SH} sh={[2.4, -3]} rimW={[-0.9, 1]}>
          <path d="M-44 -111 L-4 -111" stroke={INK} strokeWidth={LD} />
          <path d="M-43 -109.6 L-4 -109.6" stroke={CH_LT} strokeWidth={0.7} />
        </Panel>
        <rect x={-30} y={-106} width={16} height={3} rx={1} fill={REFL} stroke={INK} strokeWidth={0.6} />
        {/* backrest pad */}
        <Panel d="M-6 -116 Q-1 -116 -1 -110 L-1 -100 L-5 -99 Z" fill="#1A1B1E" shade={false} stroke={LD + 0.3} />
        </g>
        <Panel d="M-44 -94.6 L-2 -94.6 L-2 -92 L-44 -92 Z" fill={BLK} shade={false} stroke={LD} />
        {/* side case (near) */}
        <TailGlow x={-42} y={-86} brake={lights.brake} r={2.4} />
        <Panel d="M-44 -82 Q-46 -82 -46 -78 L-45 -52 Q-44 -46 -38 -46 L10 -46 Q16 -46 16 -52 L16 -76 Q15 -86 6 -86 L-36 -86 Q-44 -86 -44 -82 Z" fill={CH} shade={CH_SH} sh={[2.6, -3]} rimW={[-0.9, 1]}>
          <path d="M-46 -74 L16 -74" stroke={INK} strokeWidth={LD} />
          <path d="M-46 -72.6 L16 -72.6" stroke={CH_LT} strokeWidth={0.7} />
        </Panel>
        <rect x={-46.4} y={-82} width={4} height={6} rx={1} fill={tailFill(lights.brake)} stroke={INK} strokeWidth={LD} />
        <rect x={-30} y={-62} width={22} height={2.6} rx={1} fill={REFL} stroke={INK} strokeWidth={0.6} />
        <Indicator x={-38} y={-89} on={lights.right} r={1.5} rx={2.6} />

        {/* rider peg */}
        <rect x={58} y={-39} width={11} height={3.4} rx={1.2} fill="#2A2C30" stroke={INK} strokeWidth={LD} />

        {/* tank */}
        <Panel d="M118 -104 C112 -110 102 -112 90 -111 C80 -110 72 -104 68 -96 L68 -88 C80 -86 96 -88 108 -92 Z" fill={CH} shade={CH_SH} sh={[2.8, -3.2]} rimW={[-0.9, 1.1]}>
          <path d="M76 -104 C84 -108.6 96 -109.6 108 -107.6" stroke={CH_LT} strokeWidth={1.8} fill="none" strokeLinecap="round" />
        </Panel>
      </g>

      {/* fork lower */}
      <Panel d={tube(fp(3), fp(34 + bob * 0.9), 4.6, 4.6, false)} fill={SIL} shade={SIL_SH} sh={[1.2, 0.5]} ht={false} rimW={[-0.5, -0.2]} />
      <Panel d={tube(fp(-2.5, 0.4), fp(9, 0.4), 6.2, 5.6, true)} fill={BLK} shade={false} rim={false} stroke={LD + 0.3} />
      <circle cx={FA[0]} cy={FA[1]} r={1.6} fill="#A6AAB0" stroke={INK} strokeWidth={0.6} />

      <g transform={B}>
        <path d={tube(fp(32), fp(62), 5.6, 5.6, false)} fill="#2A2C31" stroke={INK} strokeWidth={LD} />
        {/* low front fender */}
        <Panel d={fender} fill={CH} shade={CH_SH} sh={[0.5, -1.4]} rimW={[0, 0.8]} />

        {/* bars + grip (behind screen) */}
        <path d={pipe([[118, -106], [112, -112], [104, -112.5]], 2.6)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <path d={tube([106, -112.6], [98, -112.8], 3.8, 3.8)} fill="#141416" stroke={INK} strokeWidth={LD} />

        {/* tall screen */}
        <Panel d="M160 -104 C152 -118 146 -132 142 -150 Q140 -154 136 -152 L128 -146 C134 -132 138 -120 140 -110 Z" fill="#8FA0B5" shade={false} opacity={0.82} rimW={[-0.8, 0.9]} />
        <path d="M155 -110 C150 -122 146 -134 142.6 -146" stroke={RIM} strokeWidth={0.8} fill="none" opacity={0.8} strokeLinecap="round" />

        {/* full front fairing */}
        {lights.head ? <Glow cx={170} cy={-82} r={26} color="#FFF5D0" o={0.55} /> : null}
        <Panel d={FAIRING} fill={CH} shade={CH_SH} sh={[3.4, -4]} rimW={[-1, 1.1]}>
          <path d="M168 -86 L140 -88 L112 -78" stroke={SIL} strokeWidth={1.2} fill="none" />
          <path d="M128 -40 L134 -60 L148 -64" stroke={CH_LT} strokeWidth={0.8} fill="none" />
        </Panel>
        {/* air vent */}
        <Panel d="M134 -72 L118 -68 L116 -60 L130 -64 Z" fill="#14161A" shade={false} rim={false} stroke={LD} />
        {/* headlight cluster */}
        <path d="M170.4 -80 L160 -80 L154 -76 L164 -72.6 L168.6 -74 Z" fill={lights.head ? '#FFF8E0' : '#3A4049'} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <path d="M168.6 -79 L158 -78.6" stroke={lights.head ? '#9FD8FF' : '#6E7C90'} strokeWidth={0.7} strokeLinecap="round" />
        {/* fairing mirror with indicator */}
        <Line d="M144 -106 L140 -110" w={2} />
        <Panel d="M131 -110 L144 -114 L147 -108.4 L136 -105.6 Z" fill={CH} shade={false} rimW={[0, 0.6]} stroke={LW} />
        <Indicator x={144.4} y={-109.6} on={lights.right} r={1.2} rx={2.4} />
      </g>
    </g>
  );
};
