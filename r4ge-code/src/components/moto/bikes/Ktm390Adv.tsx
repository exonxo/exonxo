import React from 'react';
import {BIKE} from '../geometry';
import {along, forkDir, forkFwd, Glow, INK, LD, Line, LW, P, Panel, pipe, RIM, tube} from '../ink';
import {ArtProps, Indicator, TailGlow, tailFill} from './common';

/**
 * KTM-390-Adventure-style ADV: sharp angular orange + black bodywork, stacked split LED headlamp
 * in a black mask, tall screen, orange trellis frame, 19"/17" cast wheels, low orange fender.
 * No maker text or badges.
 */
const S = BIKE.ktm390adv;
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

const OR = '#FF6A00';
const OR_SH = '#B54700';
const OR_HI = '#FFB27A';
const BLK = '#1C1D20';
const BLK_SH = '#0A0A0B';
const GREY = '#3A3D42';
const WHITE = '#F2F2F0';
const ALU = '#B9BDC2';

export const Ktm390AdvArt: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel}) => {
  const B = `translate(0 ${bob})`;
  const pivot: P = [58, -50 + bob];
  const axle: P = [0, -RR];
  const hl = fp(71, 13.5);
  const arc = (r: number, a: number): P => [FA[0] + r * Math.cos((a * Math.PI) / 180), FA[1] + r * Math.sin((a * Math.PI) / 180)];
  const fender = `M${arc(FR + 2, -152).join(' ')} A${FR + 2} ${FR + 2} 0 0 1 ${arc(FR + 2, -38).join(' ')} L${arc(FR + 4.6, -42).join(' ')} A${FR + 4.8} ${FR + 4.8} 0 0 0 ${arc(FR + 4.4, -146).join(' ')} Z`;
  const peg: P = [FOOT[0], FOOT[1] + 3.3];
  const H = (dx: number, dy: number) => `${(hl[0] + dx).toFixed(2)} ${(hl[1] + dy).toFixed(2)}`;

  return (
    <g>
      {/* ---------- far side ---------- */}
      <g transform={B}>
        <Indicator x={-24} y={-90} on={lights.left} far r={1.5} stalkTo={[-17, -91]} />
        <Indicator x={hl[0] - 9} y={hl[1] + 9} on={lights.left} far r={1.5} />
        <Line d={`M${HAND[0] + 4} ${HAND[1] - 3} L${HAND[0] + 1} ${HAND[1] - 15}`} w={1.3} />
        <path d={`M${HAND[0] - 4} ${HAND[1] - 15} L${HAND[0] + 5} ${HAND[1] - 20} L${HAND[0] + 6.6} ${HAND[1] - 16.6} L${HAND[0] - 2} ${HAND[1] - 12.6} Z`} fill={BLK_SH} stroke={INK} strokeWidth={LD} />
        {/* far orange wing edge */}
        <path d="M120 -113 L104 -111 L92 -100" fill="none" stroke={OR_SH} strokeWidth={2.4} transform="translate(-2.5 -1)" />
      </g>
      <path d={tube(fp(3, -1.2), fp(40, -1.2), 3.8)} fill="#8E949B" stroke={INK} strokeWidth={LD} transform="translate(-2.4 -1)" />

      {rearWheel}
      {frontWheel}

      {/* cast swingarm + chain guard */}
      <Panel d={tube(pivot, [axle[0] + 1, axle[1]], 8, 5.4)} fill={BLK} shade={BLK_SH} sh={[0, -1.8]} rimW={[0, 0.7]} />
      <Line d={`M${pivot[0] - 5} ${pivot[1] + 1} L${axle[0] + 6} ${axle[1] + 0.6}`} c="#4A4D52" w={0.6} />
      <rect x={-3.4} y={-RR - 2.6} width={6.8} height={5.2} rx={1.2} fill={GREY} stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-RR} r={1.4} fill={ALU} stroke={INK} strokeWidth={0.6} />
      <Panel d="M-24 -52 A34.6 34.6 0 0 1 15 -62 L13.6 -64.4 A37 37 0 0 0 -26 -54.2 Z" fill={BLK} shade={false} stroke={LD + 0.3} />

      <g transform={B}>
        {/* rear subframe (orange) */}
        <path d={pipe([[64, -86], [30, -92], [-8, -98]], 2.6)} fill={OR} stroke={INK} strokeWidth={LD} />
        <path d={pipe([[58, -62], [24, -88]], 2.4)} fill={OR} stroke={INK} strokeWidth={LD} />
        {/* plate hanger */}
        <Panel d="M-12 -94 L-27 -80 L-31 -70 L-28.6 -69 L-24 -77 L-9 -89 Z" fill={BLK} shade={BLK_SH} sh={[0.8, -1]} />
        <rect x={-33.6} y={-80} width={2.2} height={13} rx={0.6} fill="#D8D4CA" stroke={INK} strokeWidth={LD} transform="rotate(14 -32.5 -73.5)" />
        {/* rack */}
        <path d={pipe([[8, -100.5], [-34, -104]], 2.2)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <path d={pipe([[-34, -104], [-34, -100]], 2)} fill={BLK} stroke={INK} strokeWidth={LD} />
        {/* sharp upswept tail: orange upper, black lower */}
        <Panel d="M34 -91 L4 -97 L-22 -101 L-33 -102.6 L-34 -99.4 L-22 -95.4 L-4 -90.6 L20 -84.6 Z" fill={OR} shade={OR_SH} sh={[0.8, -1.4]} rimW={[-0.5, 0.7]}>
          <path d="M26 -88 L-4 -94.6 L-26 -98.6" stroke={WHITE} strokeWidth={0.8} fill="none" />
        </Panel>
        <Panel d="M22 -84.6 L-4 -90.6 L-22 -95.4 L-20 -91.6 L-4 -86.4 L16 -80.6 Z" fill={BLK} shade={false} stroke={LD + 0.3} />
        <TailGlow x={-33.6} y={-100.6} brake={lights.brake} r={2} />
        <path d="M-31 -102.2 L-34.6 -102.8 L-35 -99 L-31.6 -99.4 Z" fill={tailFill(lights.brake)} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <Indicator x={-24} y={-88.6} on={lights.right} r={1.6} stalkTo={[-17, -90]} />

        {/* monoshock (orange spring) */}
        <path d={tube([62, -78], [51, -56], 4)} fill="#2E3035" stroke={INK} strokeWidth={LD} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${59.2 - i * 2.5} ${-73.6 + i * 4.6} l4.2 1.6`} stroke={OR} strokeWidth={1.5} strokeLinecap="round" />
        ))}

        {/* exhaust: header down the front, under the engine, short side silencer */}
        <path d={pipe([[100, -68], [106, -54], [104, -36], [94, -28], [74, -27], [62, -34]], 3.4)} fill="#34363A" stroke={INK} strokeWidth={LD} />
        <Panel d="M66 -38.6 L30 -57 Q25.6 -59 23.6 -55.6 L21.8 -51.6 Q21 -48.4 24.6 -46.6 L60 -29.6 Q64.6 -28 66.6 -32 Z" fill="#9EA3A9" shade="#5E636A" sh={[1, -1.8]} rimW={[-0.4, 0.7]}>
          <path d="M60 -40 L32 -54 L30 -49 L58 -35.4 Z" fill={BLK} />
        </Panel>
        <ellipse cx={22.6} cy={-51} rx={1.6} ry={4.2} fill="#D5D8DC" stroke={INK} strokeWidth={LD} transform="rotate(27 22.6 -51)" />

        {/* engine */}
        <Panel d="M84 -64 L95 -88 L110 -83 L102 -59 Z" fill="#2C2E33" shade="#151619" sh={[1.4, -1.8]} rimW={[-0.5, 0.6]}>
          <path d="M89 -71 L105 -65 M92 -78 L107 -72" stroke="#4E525A" strokeWidth={0.6} />
        </Panel>
        <Panel
          d="M62 -58 C66 -65 78 -66 90 -63 L104 -59 C108 -51 107 -40 102 -34 C96 -29 88 -28 78 -28 L66 -28 C60 -29 57 -35 57 -42 Z"
          fill={GREY}
          shade="#1E2023"
          sh={[2.2, -2.6]}
        />
        <Panel d="M88 -52 A9 8.4 0 1 1 87.9 -52 Z" fill="#45494F" shade="#25272B" sh={[1.6, -1.6]} stroke={LD + 0.3} />
        <path d="M84 -47.6 L94 -44.4" stroke={OR} strokeWidth={1} strokeLinecap="round" />
        {/* bash plate */}
        <Panel d="M110 -48 L104 -30 Q100 -24 92 -24 L68 -24 L62 -28 L66 -31.6 L100 -31.6 Z" fill={BLK} shade={BLK_SH} sh={[1.2, -1.6]} rimW={[-0.4, 0.6]}>
          <path d="M70 -28 L100 -28" stroke={OR} strokeWidth={0.9} />
        </Panel>

        {/* orange trellis frame */}
        <path d={pipe([[104, -107], [66, -88], [59, -52]], 3)} fill={OR} stroke={INK} strokeWidth={LD} />
        <path d={pipe([[86, -97.6], [74, -76], [62, -70]], 2.2)} fill={OR} stroke={INK} strokeWidth={LD} />
        <path d={pipe([[75, -92.4], [74, -76]], 2)} fill={OR} stroke={INK} strokeWidth={LD} />
        <path d={pipe([[66, -88], [62, -70]], 2)} fill={OR} stroke={INK} strokeWidth={LD} />
        <circle cx={58} cy={-50} r={2.2} fill="#5A5E66" stroke={INK} strokeWidth={LD} />

        {/* black side panel under the seat */}
        <Panel d="M68 -97 L34 -93.6 L31 -86.4 L46 -80 L62 -78.4 Z" fill={BLK} shade={BLK_SH} sh={[1.2, -1.4]}>
          <path d="M40 -88 L64 -91" stroke={OR} strokeWidth={1.1} />
        </Panel>

        {/* tank: orange top, black flank */}
        <Panel d="M108 -111 C104 -117.6 96 -119.6 87 -119 C79 -118.4 73.6 -114.6 70 -107 L67.6 -99 C77 -96.4 91 -96 101 -98.6 Z" fill={OR} shade={OR_SH} sh={[3, -3.4]} rimW={[-0.9, 1.1]}>
          <path d="M74 -112 C80 -116.6 90 -117.8 102 -115.6" stroke={OR_HI} strokeWidth={1.6} fill="none" strokeLinecap="round" />
          <path d="M70 -104 L98 -107.6 L104 -104" stroke={WHITE} strokeWidth={0.8} fill="none" />
        </Panel>

        {/* big angular orange wing (tank spoiler / radiator shroud) with black insert */}
        <Panel d="M121 -112 L106 -110.6 L93 -101 L86 -88.6 L99 -79 L114 -82 L124 -96 Z" fill={OR} shade={OR_SH} sh={[1.8, -2.2]} rimW={[-0.7, 0.9]}>
          <path d="M97 -91 L119 -101.6 L115 -89 L100 -84.6 Z" fill={BLK} />
          <path d="M94 -92 L114 -96" stroke={WHITE} strokeWidth={0.7} />
        </Panel>

        {/* split seat */}
        <Panel
          d="M70.6 -104 C65 -95.6 57 -88 45 -87.4 L26 -87.4 Q20.6 -87.6 18 -91 L15 -95.4 Q13 -97.6 9 -97.6 L-14 -97 Q-17 -96 -16 -92.6 L8 -91.6 L22 -83 L56 -82.2 Q66 -84 69.6 -95 Z"
          fill="#1A1B1E"
          shade="#0A0A0C"
          sh={[1.2, -1.8]}
          rimW={[-0.5, 0.7]}
        />
        <path d="M60 -86.4 L27 -85.8 Q21 -86 18.6 -89" fill="none" stroke={OR} strokeWidth={0.5} strokeDasharray="1.2 1" />

        {/* rider peg + brake lever */}
        <path d={pipe([[peg[0] - 2, peg[1] + 3], [peg[0] + 4, peg[1] + 9]], 2.6)} fill={GREY} stroke={INK} strokeWidth={LD} />
        <rect x={peg[0] - 5.4} y={peg[1]} width={10.8} height={3.2} rx={1} fill="#8E949B" stroke={INK} strokeWidth={LD} />
        <Line d={`M${peg[0] + 4} ${peg[1] + 3} L${peg[0] + 13} ${peg[1] + 6}`} w={1.4} />
      </g>

      {/* USD fork lower (static) */}
      <Panel d={tube(fp(3), fp(40 + bob * 0.9), 4.2, 4.2, false)} fill="#C2C6CB" shade="#7E848B" sh={[1.2, 0.5]} ht={false} rimW={[-0.5, -0.2]} />
      <Panel d={tube(fp(-2.5, 0.4), fp(9, 0.4), 6, 5.4, true)} fill={BLK} shade={false} rim={false} stroke={LD + 0.3} />
      <circle cx={FA[0]} cy={FA[1]} r={1.6} fill={ALU} stroke={INK} strokeWidth={0.6} />
      {/* low orange fender + fork guard */}
      <Panel d={fender} fill={OR} shade={OR_SH} sh={[0.4, -1.2]} rimW={[0, 0.8]} />
      <Panel d={tube(fp(6, 1.2), fp(30, 1.2), 3.4, 3, false)} fill={BLK} shade={false} rim={false} stroke={LD + 0.2} />

      <g transform={B}>
        {/* fork upper + yokes */}
        <Panel d={tube(fp(38), fp(89), 6, 6, false)} fill="#23252A" shade={false} rimW={[-0.6, -0.3]} />
        <path d={tube(fp(37.5), fp(40), 6.6, 6.6, false)} fill={OR} stroke={INK} strokeWidth={LD} />
        <Panel d={tube(fp(66, -7), fp(66, 3.6), 3.2, 3.2, false)} fill={OR} shade={false} stroke={LD + 0.3} />
        <Panel d={tube(fp(88, -8), fp(88, 3.6), 3, 3, false)} fill={OR} shade={false} stroke={LD + 0.3} />

        {/* front mask: black, sharp, stacked LED headlamp */}
        {lights.head ? <Glow cx={hl[0] + 9} cy={hl[1]} r={24} color="#F4FAFF" o={0.55} /> : null}
        <Line d={`M${fp(80, 2).join(' ')} L${hl[0] - 6} ${hl[1] - 6}`} w={1.8} />
        <Panel d={`M${H(-8, -15)} L${H(4, -12)} L${H(8.4, -2)} L${H(6, 9)} L${H(-2, 15)} L${H(-11, 8)} L${H(-13, -6)} Z`} fill={BLK} shade={BLK_SH} sh={[1.6, -2]} rimW={[-0.6, 0.8]} />
        {/* orange cheek */}
        <Panel d={`M${H(-13, -6)} L${H(-5, -9)} L${H(-1, 4)} L${H(-6, 12)} L${H(-11, 8)} Z`} fill={OR} shade={OR_SH} sh={[0.8, -1]} rimW={[-0.5, 0.6]} />
        {/* stacked LED units */}
        <path d={`M${H(3.8, -9.6)} L${H(7.6, -2.4)} L${H(5.6, -1.6)} L${H(2.2, -8.4)} Z`} fill={lights.head ? '#FFFFFF' : '#3A4049'} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <path d={`M${H(7.4, 0.4)} L${H(5.6, 7.6)} L${H(3.8, 6.8)} L${H(5.4, 0.8)} Z`} fill={lights.head ? '#FFFFFF' : '#3A4049'} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <path d={`M${H(3.6, -8)} L${H(6.6, -2.8)}`} stroke={lights.head ? '#9FD8FF' : '#6E7C90'} strokeWidth={0.6} strokeLinecap="round" />
        <Indicator x={hl[0] - 7} y={hl[1] + 12} on={lights.right} r={1.6} />

        {/* TFT + tall screen */}
        <g transform={`translate(${hl[0] - 15} ${hl[1] - 15}) rotate(-38)`}>
          <Panel d="M-5 2 L-5 -3 Q-5 -4.4 -3.6 -4.4 L3.6 -4.4 Q5 -4.4 5 -3 L5 2 Z" fill={GREY} shade={false} rimW={[0.5, 0.5]} stroke={LD + 0.3} />
          <path d="M-3.4 -3.4 L3.4 -3.4" stroke="#7FA7B8" strokeWidth={0.7} strokeLinecap="round" />
        </g>
        <Panel
          d={`M${H(-6, -14)} L${H(-15, -37)} Q${H(-16.6, -40)} ${H(-21, -38.6)} L${H(-24.6, -36)} L${H(-15, -13)} Z`}
          fill="#8FA0B5"
          shade={false}
          opacity={0.85}
          rimW={[-0.7, 0.8]}
        />
        <path d={`M${H(-8.6, -17)} L${H(-16, -35.6)}`} stroke={RIM} strokeWidth={0.7} fill="none" opacity={0.8} strokeLinecap="round" />

        {/* tapered bar, grip, hand guard (black/orange), mirror */}
        <path d={pipe([fp(89, -1), [HAND[0] + 9.6, HAND[1] - 4], [HAND[0] + 6, HAND[1] - 1.8], [HAND[0] + 3.4, HAND[1] - 0.2]], 2.4)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <path d={tube([HAND[0] + 3.6, HAND[1]], [HAND[0] - 3.6, HAND[1] + 0.2], 3.8, 3.8)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <Panel d={`M${HAND[0] - 4} ${HAND[1] - 3} L${HAND[0] + 3} ${HAND[1] - 7.6} L${HAND[0] + 11} ${HAND[1] - 3.4} L${HAND[0] + 10} ${HAND[1] + 2.4} L${HAND[0] + 3} ${HAND[1] - 1.8} L${HAND[0] - 2} ${HAND[1] + 0.6} Z`} fill={BLK} shade={false} rimW={[-0.5, 0.6]}>
          <path d={`M${HAND[0] + 3} ${HAND[1] - 6.6} L${HAND[0] + 10} ${HAND[1] - 2.8}`} stroke={OR} strokeWidth={1.2} />
        </Panel>
        <Line d={`M${HAND[0] + 2} ${HAND[1] - 4} L${HAND[0] - 1} ${HAND[1] - 16}`} w={1.4} />
        <Panel d={`M${HAND[0] - 6} ${HAND[1] - 16} L${HAND[0] + 4} ${HAND[1] - 22} L${HAND[0] + 6} ${HAND[1] - 18} L${HAND[0] - 3.6} ${HAND[1] - 13} Z`} fill={BLK} shade={false} stroke={LW} />
      </g>
    </g>
  );
};
