import React from 'react';
import {BIKE} from '../geometry';
import {along, forkDir, forkFwd, Glow, INK, LD, Line, LW, P, Panel, pipe, tube} from '../ink';
import {ArtProps, Indicator, TailGlow, tailFill} from './common';

/**
 * Hero-Xtreme-125R-style commuter-sport: small and light, sharp red/black tank shrouds with white
 * graphics, angular LED headlamp cowl with a short tinted visor, split stepped seat, sharp upswept
 * tail, short shielded silencer, slim 17" tyres on split-spoke alloys, rear drum. No badges.
 */
const S = BIKE.xtreme125;
const WB = S.wheelbase;
const FR = S.frontR;
const RR = S.rearR;
const FA: P = [WB, -FR];
const U = forkDir(S.rake);
const N = forkFwd(U);
const fp = (l: number, o = 0): P => {
  const p = along(FA, U, l);
  return [p[0] + N[0] * o, p[1] + N[1] * o];
};
const HAND = S.pose.hand;
const FOOT = S.pose.foot;

const RED = '#C8102E';
const RED_SH = '#740A1A';
const RED_HI = '#F0707E';
const BLK = '#1C1D20';
const BLK_SH = '#0A0A0B';
const GREY = '#3A3D42';
const WHITE = '#F2F2F0';
const ALU = '#B9BDC2';

export const Xtreme125Art: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel}) => {
  const B = `translate(0 ${bob})`;
  const pivot: P = [56, -46 + bob];
  const axle: P = [0, -RR];
  const hl = fp(65, 12.5);
  const H = (dx: number, dy: number) => `${(hl[0] + dx).toFixed(2)} ${(hl[1] + dy).toFixed(2)}`;
  const arc = (r: number, a: number): P => [FA[0] + r * Math.cos((a * Math.PI) / 180), FA[1] + r * Math.sin((a * Math.PI) / 180)];
  const fender = `M${arc(FR + 1.8, -146).join(' ')} A${FR + 1.8} ${FR + 1.8} 0 0 1 ${arc(FR + 1.8, -42).join(' ')} L${arc(FR + 3.6, -46).join(' ')} A${FR + 4} ${FR + 4} 0 0 0 ${arc(FR + 3.6, -140).join(' ')} Z`;
  const peg: P = [FOOT[0], FOOT[1] + 3.3];

  return (
    <g>
      {/* ---------- far side ---------- */}
      <g transform={B}>
        <Indicator x={-24} y={-86} on={lights.left} far r={1.4} stalkTo={[-17, -87]} />
        <Indicator x={hl[0] - 9} y={hl[1] + 7} on={lights.left} far r={1.4} />
        <Line d={`M${HAND[0] + 4} ${HAND[1] - 3} L${HAND[0] + 2} ${HAND[1] - 14}`} w={1.2} />
        <path d={`M${HAND[0] - 3} ${HAND[1] - 14} L${HAND[0] + 5} ${HAND[1] - 18} L${HAND[0] + 6.4} ${HAND[1] - 15} L${HAND[0] - 1} ${HAND[1] - 12} Z`} fill={BLK_SH} stroke={INK} strokeWidth={LD} />
      </g>
      <path d={tube(fp(3, -1.2), fp(30, -1.2), 4.4)} fill={BLK_SH} stroke={INK} strokeWidth={LD} transform="translate(-2.2 -1)" />

      {rearWheel}
      {frontWheel}

      {/* box-section swingarm + hugger */}
      <Panel d={tube(pivot, [axle[0] + 1, axle[1]], 6.6, 4.6)} fill={BLK} shade={BLK_SH} sh={[0, -1.6]} rimW={[0, 0.7]} />
      <Line d={`M${pivot[0] - 4} ${pivot[1] + 0.8} L${axle[0] + 6} ${axle[1] + 0.4}`} c="#4A4D52" w={0.6} />
      <rect x={-3} y={-RR - 2.4} width={6} height={4.8} rx={1.2} fill={GREY} stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-RR} r={1.3} fill={ALU} stroke={INK} strokeWidth={0.6} />
      {/* rear drum brake arm */}
      <Line d={`M2 ${-RR + 2} L18 ${-RR + 4}`} w={1.3} c="#55585E" />
      <Panel d="M-24 -54 A33.6 33.6 0 0 1 14 -62 L12.6 -64.2 A36 36 0 0 0 -26 -56.2 Z" fill={BLK} shade={false} stroke={LD + 0.3} />

      <g transform={B}>
        {/* subframe */}
        <path d={pipe([[62, -84], [28, -86], [-8, -92]], 2.4)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <path d={pipe([[56, -58], [22, -82]], 2.2)} fill={BLK} stroke={INK} strokeWidth={LD} />
        {/* plate hanger */}
        <Panel d="M-14 -88 L-26 -76 L-30 -66 L-27.6 -65 L-23 -73 L-11 -83.6 Z" fill={BLK} shade={BLK_SH} sh={[0.8, -1]} />
        <rect x={-32.4} y={-76} width={2.2} height={12} rx={0.6} fill="#D8D4CA" stroke={INK} strokeWidth={LD} transform="rotate(14 -31.3 -70)" />
        <Indicator x={-21} y={-83} on={lights.right} r={1.5} stalkTo={[-15, -85]} />

        {/* monoshock */}
        <path d={tube([58, -74], [50, -54], 3.6)} fill="#2E3035" stroke={INK} strokeWidth={LD} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${55.8 - i * 2.4} ${-70 + i * 5} l3.8 1.4`} stroke={RED} strokeWidth={1.4} strokeLinecap="round" />
        ))}

        {/* exhaust: header + short silencer with a sharp shield */}
        <path d={pipe([[95, -64], [99, -50], [96, -33], [85, -26], [68, -25], [60, -30]], 3)} fill="#34363A" stroke={INK} strokeWidth={LD} />
        <Panel d="M63 -35 L30 -49.6 Q26.4 -51 24.6 -48 L23 -44.4 Q22.4 -41.6 25.4 -40.2 L58 -26.6 Q62 -25.4 63.6 -29 Z" fill="#2A2B2F" shade="#121315" sh={[1, -1.6]} rimW={[-0.4, 0.6]} />
        <Panel d="M58 -36.6 L36 -46.6 L38 -42 L54 -35 Z" fill={ALU} shade={false} stroke={LD} rimW={[0, 0.5]} />
        <ellipse cx={23.6} cy={-44.4} rx={1.4} ry={3.6} fill={ALU} stroke={INK} strokeWidth={LD} transform="rotate(24 23.6 -44.4)" />

        {/* engine: air-cooled 125, barrel pitched forward */}
        <g transform="translate(86 -52) rotate(34)">
          <Panel d="M-7 0 L-7 -16 L7 -16 L7 0 Z" fill="#26282C" shade={false} rim={false} />
          {[-3, -6.4, -9.8, -13.2].map((y) => (
            <g key={y}>
              <rect x={-8.8} y={y - 1} width={17.6} height={2} rx={0.8} fill="#303338" stroke={INK} strokeWidth={0.45} />
              <path d={`M-8 ${y - 0.7} L8 ${y - 0.7}`} stroke="#8D9298" strokeWidth={0.45} />
            </g>
          ))}
          <Panel d="M-9 -16.4 L9 -16.4 L9.4 -22 Q9 -24.6 6 -24.6 L-6 -24.6 Q-9 -24.6 -9.4 -22 Z" fill="#2E3035" shade="#141517" sh={[1.2, -1.4]} rimW={[0, 0.6]} />
        </g>
        <Panel
          d="M58 -50 C61 -56 70 -57 78 -55 L90 -52 C95 -46 95 -36 91 -31 C87 -27 81 -26 74 -26 L64 -26 C58 -26 55 -31 55 -37 Z"
          fill={GREY}
          shade="#1E2023"
          sh={[2, -2.4]}
        />
        <Panel d="M80 -47 A8 7.4 0 1 1 79.9 -47 Z" fill="#4A4E55" shade="#25272B" sh={[1.4, -1.4]} stroke={LD + 0.3} />
        <circle cx={81} cy={-39.6} r={2.8} fill="none" stroke={INK} strokeWidth={LD} />
        {/* engine cowl / belly */}
        <Panel d="M101 -44 L95 -27 Q92 -23.6 86 -23.6 L70 -23.6 L76 -28.4 L93 -30 Z" fill={BLK} shade={BLK_SH} sh={[1, -1.4]} rimW={[-0.4, 0.6]}>
          <path d="M78 -26.4 L93 -27.6" stroke={RED} strokeWidth={0.9} />
        </Panel>

        {/* diamond frame */}
        <path d={pipe([[100, -96], [80, -90], [64, -84], [57, -48]], 3)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <path d={pipe([[101, -92], [99, -70], [94, -58]], 3)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <circle cx={56} cy={-46} r={2} fill="#5A5E66" stroke={INK} strokeWidth={LD} />

        {/* side panel under the seat */}
        <Panel d="M63 -87 L32 -82 L30 -75 L44 -69.6 L60 -70.4 Z" fill={BLK} shade={BLK_SH} sh={[1.2, -1.4]}>
          <path d="M36 -78 L60 -83" stroke={RED} strokeWidth={1.6} />
          <path d="M38 -75.4 L58 -79.6" stroke={WHITE} strokeWidth={0.6} />
        </Panel>

        {/* tank + sharp shrouds */}
        <Panel d="M101 -95 C99 -101.6 93 -104 85 -103.6 C77 -103 71 -99.6 67 -93.6 L64.6 -88 C72 -86 84 -85.6 94 -87.6 Z" fill={RED} shade={RED_SH} sh={[2.8, -3]} rimW={[-0.8, 1]}>
          <path d="M72 -98.6 C78 -102 86 -102.6 96 -101" stroke={RED_HI} strokeWidth={1.4} fill="none" strokeLinecap="round" />
        </Panel>
        <Panel d="M111 -98 L97 -97 L84 -91.6 L77 -81 L90 -71 L104 -73 L113 -86 Z" fill={RED} shade={RED_SH} sh={[1.6, -2]} rimW={[-0.7, 0.9]}>
          <path d="M84 -80 L104 -88 L112 -86 L104 -73 L90 -71 Z" fill={BLK} />
          <path d="M80 -85 L108 -93.6" stroke={WHITE} strokeWidth={1.3} />
          <path d="M86 -82.4 L104 -88.6" stroke={WHITE} strokeWidth={0.5} />
        </Panel>

        {/* split seat: rider + stepped pillion */}
        <Panel
          d="M67 -93.6 C63 -88 55 -82.8 45 -82.4 L28 -82.4 Q24 -82.6 22.4 -84.6 L19.6 -89 Q17 -91.6 13 -91.6 L-10 -92.4 Q-14 -92 -14 -89.4 L-12 -87 L16 -84 L22 -78.6 L44 -77 L58 -77.4 Q64 -80 67 -88 Z"
          fill="#1A1B1E"
          shade="#0A0A0C"
          sh={[1.2, -1.6]}
          rimW={[-0.5, 0.7]}
        />
        {/* sharp upswept tail */}
        <Panel d="M24 -82.6 L-6 -88.4 L-31 -93.4 L-35 -92.6 L-33 -89 L-18 -85.6 L2 -80.4 L20 -76.6 Z" fill={RED} shade={RED_SH} sh={[0.8, -1.2]} rimW={[-0.5, 0.7]}>
          <path d="M-4 -86 L18 -81.6 L20 -78 L-2 -82.4 Z" fill={BLK} />
          <path d="M12 -82.6 L-24 -89.6" stroke={WHITE} strokeWidth={0.7} />
        </Panel>
        <TailGlow x={-34} y={-91.6} brake={lights.brake} r={1.8} />
        <path d="M-30.6 -93.4 L-35.2 -92.6 L-33.8 -89.6 L-30 -90.6 Z" fill={tailFill(lights.brake)} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />

        {/* foot peg + brake pedal */}
        <path d={pipe([[peg[0] - 2, peg[1] + 3], [peg[0] + 3, peg[1] + 8]], 2.4)} fill={GREY} stroke={INK} strokeWidth={LD} />
        <rect x={peg[0] - 5} y={peg[1]} width={10} height={3} rx={1.5} fill="#1A1B1D" stroke={INK} strokeWidth={LD} />
        <Line d={`M${peg[0] + 3} ${peg[1] + 3} L${peg[0] + 12} ${peg[1] + 5.4}`} w={1.3} />
      </g>

      {/* conventional fork: black slider (static) */}
      <Panel d={tube(fp(2), fp(30), 5, 4.8, false)} fill={BLK} shade={false} rimW={[-0.5, -0.2]} />
      <Panel d={tube(fp(-2.4, 0.4), fp(7, 0.4), 5.6, 5, true)} fill={BLK} shade={false} rim={false} stroke={LD + 0.3} />
      <circle cx={FA[0]} cy={FA[1]} r={1.5} fill={ALU} stroke={INK} strokeWidth={0.6} />
      <Panel d={fender} fill={BLK} shade={BLK_SH} sh={[0.4, -1.1]} rimW={[0, 0.7]}>
        <path d={`M${arc(FR + 2.8, -120).join(' ')} A${FR + 2.8} ${FR + 2.8} 0 0 1 ${arc(FR + 2.8, -60).join(' ')}`} stroke={RED} strokeWidth={0.8} fill="none" />
      </Panel>

      <g transform={B}>
        {/* chrome stanchion + yokes */}
        <Panel d={tube(fp(28 - bob * 0.9), fp(79), 3.4, 3.4, false)} fill="#C9CDD2" shade="#7E848B" sh={[1, 0.4]} ht={false} rimW={[-0.4, -0.2]} />
        <Panel d={tube(fp(60, -6), fp(60, 3), 3, 3, false)} fill={GREY} shade={false} stroke={LD + 0.3} />
        <Panel d={tube(fp(78, -7), fp(78, 3), 2.8, 2.8, false)} fill={GREY} shade={false} stroke={LD + 0.3} />

        {/* angular headlamp cowl with LED and visor */}
        {lights.head ? <Glow cx={hl[0] + 8} cy={hl[1]} r={22} color="#F4FAFF" o={0.55} /> : null}
        <Line d={`M${fp(70, 2).join(' ')} L${hl[0] - 6} ${hl[1] - 4}`} w={1.6} />
        <Panel d={`M${H(-11, -11)} L${H(1, -10)} L${H(8.4, -2)} L${H(7.6, 4)} L${H(0, 10)} L${H(-8, 8)} L${H(-12, -2)} Z`} fill={RED} shade={RED_SH} sh={[1.4, -1.8]} rimW={[-0.6, 0.8]}>
          <path d={`M${H(-12, 2)} L${H(-2, 1)} L${H(0, 10)} L${H(-8, 8)} Z`} fill={BLK} />
          <path d={`M${H(-10, -6)} L${H(4, -6.6)}`} stroke={WHITE} strokeWidth={0.7} />
        </Panel>
        {/* LED lens strip */}
        <path d={`M${H(3, -6)} L${H(8, -1.4)} L${H(7.2, 3.6)} L${H(4.4, 1)} Z`} fill={lights.head ? '#FFFFFF' : '#3A4049'} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <path d={`M${H(4, -4)} L${H(7, -1)}`} stroke={lights.head ? '#9FD8FF' : '#6E7C90'} strokeWidth={0.6} strokeLinecap="round" />
        {/* tinted visor */}
        <Panel d={`M${H(-3, -10.4)} L${H(-9, -19)} Q${H(-10.6, -20.4)} ${H(-13, -19)} L${H(-12, -11)} Z`} fill="#3E4650" shade={false} opacity={0.9} rimW={[-0.5, 0.6]} />
        <Indicator x={hl[0] - 6} y={hl[1] + 10.4} on={lights.right} r={1.5} />

        {/* LCD + bar + grip + mirror */}
        <g transform={`translate(${hl[0] - 13} ${hl[1] - 9}) rotate(-36)`}>
          <Panel d="M-3.6 1.6 L-3.6 -2.4 Q-3.6 -3.6 -2.4 -3.6 L2.4 -3.6 Q3.6 -3.6 3.6 -2.4 L3.6 1.6 Z" fill={GREY} shade={false} stroke={LD + 0.3} rimW={[0.4, 0.4]} />
        </g>
        <path d={pipe([fp(79, -1), [HAND[0] + 8.6, HAND[1] - 3.2], [HAND[0] + 5.4, HAND[1] - 1.4], [HAND[0] + 3.4, HAND[1] - 0.2]], 2.2)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <path d={tube([HAND[0] + 3.6, HAND[1]], [HAND[0] - 3.6, HAND[1] + 0.2], 3.6, 3.6)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <Line d={`M${HAND[0] + 3} ${HAND[1] - 2.6} L${HAND[0] + 1} ${HAND[1] - 15}`} w={1.3} />
        <Panel d={`M${HAND[0] - 4} ${HAND[1] - 15} L${HAND[0] + 4.6} ${HAND[1] - 20} L${HAND[0] + 6.4} ${HAND[1] - 16.4} L${HAND[0] - 2} ${HAND[1] - 12} Z`} fill={BLK} shade={false} stroke={LW} />
      </g>
    </g>
  );
};
