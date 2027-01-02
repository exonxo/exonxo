import React from 'react';
import {COLORS} from '../../../brand/tokens';
import {along, forkDir, forkFwd, Glow, INK, LD, Line, LW, P, Panel, pipe, RIM, tube} from '../ink';
import {ArtProps, Indicator, TailGlow, tailFill} from './common';

/** Tall adventure tourer: 21"/18" spoked wheels, beak, tall screen, alu panniers, crash bars. */
const WB = 150;
const FR = 35;
const RR = 33;
const FA: P = [WB, -FR];
const U = forkDir(26);
const N = forkFwd(U);
const fp = (l: number, o = 0): P => {
  const p = along(FA, U, l);
  return [p[0] + N[0] * o, p[1] + N[1] * o];
};

const WHITE = '#E6E2D8';
const WHITE_SH = '#A9A498';
const GREY = '#7F848B';
const GREY_SH = '#4C5056';
const BLK = '#1E1F23';
const ALU = '#C4C8CD';
const ALU_SH = '#7E848B';

export const AdventureArt: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel}) => {
  const B = `translate(0 ${bob})`;
  const pivot: P = [57, -50 + bob];
  const axle: P = [0, -RR];
  const arc = (r: number, a: number): P => [FA[0] + r * Math.cos((a * Math.PI) / 180), FA[1] + r * Math.sin((a * Math.PI) / 180)];
  const lowFender = `M${arc(FR + 1.8, -150).join(' ')} A${FR + 1.8} ${FR + 1.8} 0 0 1 ${arc(FR + 1.8, -55).join(' ')} L${arc(FR + 4.2, -60).join(' ')} A${FR + 4.2} ${FR + 4.2} 0 0 0 ${arc(FR + 3.8, -140).join(' ')} Z`;
  const hl = fp(80, 12.5);

  return (
    <g>
      {/* far side bits */}
      <g transform={B}>
        <Indicator x={-27} y={-91} on={lights.left} far r={1.6} stalkTo={[-20, -92]} />
        <Indicator x={hl[0] - 9} y={hl[1] + 8} on={lights.left} far r={1.6} />
        <Line d="M101 -122 L96 -137" w={1.3} />
        <path d="M91 -136 L99 -142 L101 -139 L94 -134 Z" fill={BLK} stroke={INK} strokeWidth={LD} />
        {/* far pannier peeking above near one */}
        <rect x={-38} y={-89} width={52} height={10} rx={3} fill={ALU_SH} stroke={INK} strokeWidth={LD} />
      </g>
      <path d={tube(fp(3, -1.2), fp(44, -1.2), 3.8)} fill="#8E949B" stroke={INK} strokeWidth={LD} transform="translate(-2.4 -1)" />

      {rearWheel}
      {frontWheel}

      {/* swingarm */}
      <Panel d={tube(pivot, [axle[0] + 1, axle[1]], 8, 5.6)} fill={GREY} shade={GREY_SH} sh={[0, -1.8]} rimW={[0, 0.7]} />
      <rect x={-3.4} y={-RR - 2.6} width={6.8} height={5.2} rx={1.2} fill={ALU} stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-RR} r={1.4} fill={BLK} stroke={INK} strokeWidth={0.6} />
      {/* rear hugger */}
      <Panel d="M-26 -55 A35.6 35.6 0 0 1 18 -63.4 L16.4 -66 A38 38 0 0 0 -28 -57.4 Z" fill={BLK} shade={false} stroke={LD + 0.3} />

      <g transform={B}>
        {/* rear subframe + rack */}
        <path d={pipe([[56, -66], [20, -82], [-30, -96]], 2.6)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <Panel d="M8 -96 L-36 -98.4 L-36 -95 L8 -92.6 Z" fill={BLK} shade={false} stroke={LD + 0.3} rimW={[0, 0.6]} />
        <TailGlow x={-31} y={-92} brake={lights.brake} r={2.2} />
        <rect x={-33.6} y={-94} width={5} height={3.6} rx={1} fill={tailFill(lights.brake)} stroke={INK} strokeWidth={LD} />
        {/* rear monoshock */}
        <path d={tube([62, -78], [50, -54], 4)} fill="#2E3035" stroke={INK} strokeWidth={LD} />
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={i} d={`M${58.6 - i * 2.2} ${-72 + i * 4.2} l4.4 1.4`} stroke={COLORS.gold} strokeWidth={1.6} strokeLinecap="round" />
        ))}

        {/* exhaust can (right side), angled up behind the rider peg */}
        <path d={pipe([[92, -42], [74, -40], [60, -52], [48, -60]], 3.8)} fill="#3A3C40" stroke={INK} strokeWidth={LD} />
        <Panel d="M50 -57 L16 -74 Q12 -76 13 -80 L15 -84 Q17 -87 21 -85.6 L54 -69 Q57 -66 56 -62 Z" fill="#9EA3A9" shade="#5E636A" sh={[1.2, -2]} rimW={[-0.4, 0.7]} />
        <path d="M44 -66 L22 -77" stroke="#D6D9DD" strokeWidth={0.8} strokeLinecap="round" />

        {/* engine (parallel twin) */}
        <Panel d="M108 -78 L72 -78 L62 -62 L62 -36 L76 -28 L106 -28 L114 -44 L114 -66 Z" fill="#33363C" shade="#191A1E" sh={[2, -2.4]}>
          <path d="M70 -70 L104 -70 M70 -66 L104 -66" stroke="#4E525A" strokeWidth={0.8} />
          <circle cx={94} cy={-44} r={9} fill="#3F434A" stroke={INK} strokeWidth={LD} />
          <circle cx={94} cy={-44} r={3.4} fill="#2A2C31" stroke={INK} strokeWidth={0.6} />
          <circle cx={72} cy={-46} r={6} fill="#2A2C31" stroke={INK} strokeWidth={LD} />
        </Panel>
        {/* bash plate */}
        <Panel d="M118 -46 L112 -26 Q108 -20 100 -20 L72 -20 L64 -26 L70 -30 L104 -30 Z" fill={ALU} shade={ALU_SH} sh={[1.2, -1.6]} />
        {/* frame */}
        <path d={pipe([[112, -104], [96, -92], [70, -84], [60, -70], [57, -52]], 3.6)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <circle cx={57} cy={-50} r={2.2} fill="#5A5E66" stroke={INK} strokeWidth={LD} />

        {/* side panel under seat */}
        <Panel d="M66 -92 L30 -88 L28 -80 L42 -72 L62 -70 Z" fill={GREY} shade={GREY_SH} sh={[1.4, -1.6]} />

        {/* big tank + shrouds */}
        <Panel d="M114 -108 C112 -116 104 -120 92 -120 C80 -120 70 -114 63 -100 L62 -94 C72 -90 88 -88 102 -90 L114 -96 Z" fill={WHITE} shade={WHITE_SH} sh={[3.4, -3.6]} rimW={[-0.9, 1.1]}>
          <path d="M70 -110 C78 -116.5 90 -118 104 -116" stroke="#FFFFFF" strokeWidth={1.8} fill="none" strokeLinecap="round" />
        </Panel>
        <Panel d="M116 -102 L102 -96 L86 -90 L84 -80 L104 -76 L118 -82 Z" fill={GREY} shade={GREY_SH} sh={[1.6, -2]}>
          <path d="M84 -86 L118 -92" stroke={COLORS.red} strokeWidth={1.2} />
        </Panel>

        {/* crash bars */}
        <path d={pipe([[110, -98], [118, -84], [117, -62], [106, -48], [88, -46]], 2.6)} fill="#151618" stroke={INK} strokeWidth={LD} />
        <path d={pipe([[118, -72], [104, -70]], 2.2)} fill="#151618" stroke={INK} strokeWidth={LD} />

        {/* rider + pillion seat */}
        <Panel d="M68 -100 C62 -93 54 -89.5 44 -89.5 L22 -90.5 Q16 -91 14 -94 L10 -96 Q8 -98.6 4 -98.4 L-12 -97.6 Q-14 -94.6 -12 -93 L8 -92 L24 -86.6 L54 -85.6 Q64 -87 68 -95 Z" fill="#1A1B1E" shade="#0A0A0C" sh={[1.2, -1.8]} rimW={[-0.5, 0.7]} />

        {/* rider peg */}
        <rect x={53} y={-47} width={10} height={3.2} rx={1} fill="#8E949B" stroke={INK} strokeWidth={LD} />
        <Line d="M60 -48 L64 -54" w={1.6} />

        {/* aluminium pannier (near) */}
        <Panel d="M-38 -84 Q-40 -84 -40 -81 L-40 -44 Q-40 -41 -37 -41 L11 -41 Q14 -41 14 -44 L14 -81 Q14 -84 11 -84 Z" fill={ALU} shade={ALU_SH} sh={[2.6, -3]} rimW={[-0.9, 1]}>
          <path d="M-40 -74 L14 -74" stroke={INK} strokeWidth={LD} />
          <path d="M-40 -72.4 L14 -72.4" stroke="#E9ECEF" strokeWidth={0.6} />
          <path d="M-34 -66 L-34 -46 M8 -66 L8 -46" stroke="#9AA0A6" strokeWidth={0.8} />
        </Panel>
        <rect x={-16} y={-77} width={10} height={4.6} rx={1} fill="#2A2C30" stroke={INK} strokeWidth={LD} />
        <Indicator x={-25} y={-89.4} on={lights.right} r={1.6} stalkTo={[-18, -91]} />
      </g>

      {/* long-travel USD fork lower (static) */}
      <Panel d={tube(fp(3), fp(42 + bob * 0.9), 4.2, 4.2, false)} fill="#C2C6CB" shade="#7E848B" sh={[1.2, 0.5]} ht={false} rimW={[-0.5, -0.2]} />
      <Panel d={tube(fp(-2.5, 0.4), fp(9, 0.4), 6, 5.4, true)} fill={BLK} shade={false} rim={false} stroke={LD + 0.3} />
      <circle cx={FA[0]} cy={FA[1]} r={1.6} fill="#A6AAB0" stroke={INK} strokeWidth={0.6} />
      <Panel d={lowFender} fill={BLK} shade={false} stroke={LD + 0.3} rimW={[0, 0.7]} />

      <g transform={B}>
        {/* fork upper (black) */}
        <Panel d={tube(fp(40), fp(92), 6, 6, false)} fill="#23252A" shade={false} rimW={[-0.6, -0.3]} />
        <path d={tube(fp(39.5), fp(42), 6.6, 6.6, false)} fill="#0E0E10" stroke={INK} strokeWidth={LD} />

        {/* beak */}
        <Panel d={`M${hl[0] - 4} ${hl[1] + 10} L${hl[0] + 30} ${hl[1] + 26} L${hl[0] + 31} ${hl[1] + 28.6} L${hl[0] + 4} ${hl[1] + 22} L${hl[0] - 6} ${hl[1] + 18} Z`} fill={WHITE} shade={WHITE_SH} sh={[1.2, -1.8]} rimW={[-0.6, 0.9]}>
          <path d={`M${hl[0] + 2} ${hl[1] + 15} L${hl[0] + 28} ${hl[1] + 26.6}`} stroke={COLORS.red} strokeWidth={1.1} />
        </Panel>

        {/* front mask / fairing */}
        {lights.head ? <Glow cx={hl[0] + 8} cy={hl[1]} r={24} color="#FFF5D0" o={0.55} /> : null}
        <Panel d={`M${hl[0] - 14} ${hl[1] - 20} L${hl[0] + 2} ${hl[1] - 12} L${hl[0] + 7} ${hl[1] + 2} L${hl[0] + 3} ${hl[1] + 12} L${hl[0] - 8} ${hl[1] + 16} L${hl[0] - 18} ${hl[1] + 10} L${hl[0] - 20} ${hl[1] - 8} Z`} fill={WHITE} shade={WHITE_SH} sh={[2.4, -2.6]} rimW={[-0.9, 1]} />
        <Panel d={`M${hl[0] - 16} ${hl[1] + 4} L${hl[0] - 4} ${hl[1] + 2} L${hl[0] + 2} ${hl[1] + 12} L${hl[0] - 8} ${hl[1] + 16} L${hl[0] - 17} ${hl[1] + 11} Z`} fill={GREY} shade={false} stroke={LD + 0.3} />
        {/* headlight */}
        <path d={`M${hl[0] + 1.6} ${hl[1] - 9} L${hl[0] + 6.4} ${hl[1] + 1} L${hl[0] + 3.4} ${hl[1] + 8} L${hl[0] - 0.4} ${hl[1] + 2} Z`} fill={lights.head ? '#FFF8E0' : '#3A4049'} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <path d={`M${hl[0] + 2.4} ${hl[1] - 6} L${hl[0] + 5.2} ${hl[1] + 0.6}`} stroke={lights.head ? '#9FD8FF' : '#6E7C90'} strokeWidth={0.7} strokeLinecap="round" />
        <Indicator x={hl[0] - 6} y={hl[1] + 9.6} on={lights.right} r={1.7} />

        {/* tall screen */}
        <Panel d={`M${hl[0] - 10} ${hl[1] - 17} C${hl[0] - 14} ${hl[1] - 30} ${hl[0] - 18} ${hl[1] - 42} ${hl[0] - 21} ${hl[1] - 50} Q${hl[0] - 24} ${hl[1] - 53} ${hl[0] - 31} ${hl[1] - 50} C${hl[0] - 30} ${hl[1] - 40} ${hl[0] - 28} ${hl[1] - 30} ${hl[0] - 22} ${hl[1] - 17} Z`} fill="#8FA0B5" shade={false} opacity={0.85} rimW={[-0.7, 0.8]} />
        <path d={`M${hl[0] - 13} ${hl[1] - 22} C${hl[0] - 16} ${hl[1] - 32} ${hl[0] - 19} ${hl[1] - 42} ${hl[0] - 22} ${hl[1] - 48}`} stroke={RIM} strokeWidth={0.7} fill="none" opacity={0.8} strokeLinecap="round" />

        {/* tall bar + hand guard + mirror */}
        <path d={pipe([[110, -117], [106, -122], [98, -124]], 2.4)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <path d={tube([100, -124], [93, -124.6], 3.8, 3.8)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <Panel d="M93 -127 Q101 -131 108 -126 L107 -121 Q101 -125 95 -122.6 Z" fill={BLK} shade={false} rimW={[-0.5, 0.6]} />
        <Line d="M100 -126 L97 -139" w={1.4} />
        <Panel d="M92 -139 L101 -145 L103.4 -141.6 L95 -136 Z" fill={BLK} shade={false} stroke={LW} />
      </g>
    </g>
  );
};
