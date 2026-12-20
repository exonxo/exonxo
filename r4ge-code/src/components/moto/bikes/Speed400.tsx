import React from 'react';
import {BIKE} from '../geometry';
import {along, forkDir, forkFwd, Glow, INK, LD, Line, LW, P, Panel, pipe, RIM, tube} from '../ink';
import {ArtProps, Indicator, TailGlow, tailFill} from './common';

/**
 * Triumph-Speed-400-style modern-classic roadster: racing-red sculpted tank with knee recesses and a
 * white stripe, black frame, gold USD fork, round LED headlamp with ring DRL, finned liquid-cooled
 * single, short low silencer, single seat with a subtle body-colour rear cowl, swingarm-mounted
 * plate hanger, 10-spoke 17" cast wheels. No maker badges.
 */
const S = BIKE.speed400;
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

const RED = '#C41E2A';
const RED_SH = '#701017';
const RED_HI = '#F2747C';
const WHITE = '#F2F0EA';
const BLK = '#1C1D20';
const BLK_SH = '#0A0A0B';
const SATIN = '#2B2D31';
const GOLD = '#C9A23A';
const GOLD_SH = '#80621A';
const ALU = '#B9BDC2';

export const Speed400Art: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel}) => {
  const B = `translate(0 ${bob})`;
  const pivot: P = [58, -48 + bob];
  const axle: P = [0, -RR];
  const hl = fp(66, 12);
  const H = (dx: number, dy: number) => `${(hl[0] + dx).toFixed(2)} ${(hl[1] + dy).toFixed(2)}`;
  const arc = (r: number, a: number): P => [FA[0] + r * Math.cos((a * Math.PI) / 180), FA[1] + r * Math.sin((a * Math.PI) / 180)];
  const fender = `M${arc(FR + 2, -148).join(' ')} A${FR + 2} ${FR + 2} 0 0 1 ${arc(FR + 2, -48).join(' ')} L${arc(FR + 4, -52).join(' ')} A${FR + 4.2} ${FR + 4.2} 0 0 0 ${arc(FR + 4, -142).join(' ')} Z`;
  const peg: P = [FOOT[0], FOOT[1] + 3.3];

  return (
    <g>
      {/* ---------- far side ---------- */}
      <g transform={B}>
        <Indicator x={hl[0] - 8} y={hl[1] + 8} on={lights.left} far r={1.6} />
        <Line d={`M${HAND[0] + 4} ${HAND[1] - 2} L${HAND[0] + 2} ${HAND[1] - 15}`} w={1.2} />
        <ellipse cx={HAND[0] + 1.6} cy={HAND[1] - 18} rx={2} ry={3.6} fill={BLK_SH} stroke={INK} strokeWidth={LD} />
      </g>
      <Indicator x={-24} y={-63} on={lights.left} far r={1.5} stalkTo={[-18, -61]} />
      <path d={tube(fp(3, -1.2), fp(34, -1.2), 3.8)} fill="#8E949B" stroke={INK} strokeWidth={LD} transform="translate(-2.4 -1)" />

      {rearWheel}
      {frontWheel}

      {/* swingarm + swingarm-mounted hugger / plate hanger (unsprung) */}
      <Panel d={tube(pivot, [axle[0] + 1, axle[1]], 7.4, 5)} fill={BLK} shade={BLK_SH} sh={[0, -1.6]} rimW={[0, 0.7]} />
      <Line d={`M${pivot[0] - 4} ${pivot[1] + 0.8} L${axle[0] + 6} ${axle[1] + 0.4}`} c="#4A4D52" w={0.6} />
      <rect x={-3.2} y={-RR - 2.5} width={6.4} height={5} rx={1.2} fill={SATIN} stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-RR} r={1.4} fill={ALU} stroke={INK} strokeWidth={0.6} />
      <Panel d="M-22 -55 A34 34 0 0 1 16 -62 L14.6 -64.4 A36.6 36.6 0 0 0 -24.6 -57 Z" fill={BLK} shade={false} stroke={LD + 0.3} />
      <path d={pipe([[-21, -56], [-30, -64]], 2.2)} fill={BLK} stroke={INK} strokeWidth={LD} />
      <rect x={-34} y={-74} width={2.2} height={13} rx={0.6} fill="#D8D4CA" stroke={INK} strokeWidth={LD} transform="rotate(10 -33 -67)" />
      <Indicator x={-25} y={-64.6} on={lights.right} r={1.7} stalkTo={[-21, -61]} />

      <g transform={B}>
        {/* subframe */}
        <path d={pipe([[64, -84], [30, -86], [0, -87]], 2.6)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <path d={pipe([[58, -58], [24, -82]], 2.4)} fill={BLK} stroke={INK} strokeWidth={LD} />

        {/* monoshock */}
        <path d={tube([60, -76], [52, -56], 3.8)} fill="#2E3035" stroke={INK} strokeWidth={LD} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${57.6 - i * 1.9} ${-72 + i * 4.4} l3.8 1.4`} stroke={GOLD} strokeWidth={1.4} strokeLinecap="round" />
        ))}

        {/* tail unit under the cowl */}
        <Panel d="M10 -86 L-12 -88.6 L-17.4 -87.4 L-16.4 -83.4 L8 -80 Z" fill={BLK} shade={BLK_SH} sh={[0.8, -1.2]} />
        <TailGlow x={-17.6} y={-85.6} brake={lights.brake} r={2} />
        <path d="M-14.4 -88.4 L-18.2 -87.4 L-17.4 -83.8 L-14 -84.6 Z" fill={tailFill(lights.brake)} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />

        {/* header + short low silencer */}
        <path d={pipe([[96, -72], [101, -56], [99, -38], [90, -28], [74, -25]], 3.4)} fill="#3A3C41" stroke={INK} strokeWidth={LD} />
        <path d={pipe([[97, -70], [100.4, -56], [99, -42]], 1)} fill="#8C9096" />
        <Panel d="M70 -32 L34 -45.6 Q29.6 -47 27.6 -43.6 L26 -39.4 Q25.6 -36 29 -34.6 L64 -22.6 Q68.6 -21.4 70.6 -25.6 Z" fill={SATIN} shade={BLK_SH} sh={[1, -1.8]} rimW={[-0.4, 0.7]}>
          <path d="M62 -30 L36 -40" stroke="#5C6066" strokeWidth={1.4} strokeLinecap="round" />
        </Panel>
        <ellipse cx={27} cy={-39.6} rx={1.8} ry={4.6} fill={ALU} stroke={INK} strokeWidth={LD} transform="rotate(20 27 -39.6)" />
        <ellipse cx={27} cy={-39.6} rx={0.7} ry={2} fill={INK} transform="rotate(20 27 -39.6)" />

        {/* radiator + black shroud */}
        <Panel d="M104 -88 L113 -85 L111 -60 L102 -62 Z" fill="#26282C" shade={false} rim={false} stroke={LD + 0.2}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M100 ${-84 + i * 4} L115 ${-81 + i * 4}`} stroke="#3E4248" strokeWidth={0.6} />
          ))}
        </Panel>

        {/* engine: finned liquid-cooled single */}
        <g transform="translate(84 -56) rotate(14)">
          <Panel d="M-8 0 L-8 -20 L8 -20 L8 0 Z" fill="#26282C" shade={false} rim={false} />
          {[-3, -6.6, -10.2, -13.8, -17.4].map((y) => (
            <g key={y}>
              <rect x={-9.8} y={y - 1} width={19.6} height={2} rx={0.8} fill="#2E3035" stroke={INK} strokeWidth={0.45} />
              <path d={`M-9 ${y - 0.7} L9 ${y - 0.7}`} stroke="#A2A7AD" strokeWidth={0.45} />
            </g>
          ))}
          <Panel d="M-10 -20.4 L10 -20.4 L10.4 -26 Q10 -28.6 6.6 -28.6 L-6.6 -28.6 Q-10 -28.6 -10.4 -26 Z" fill="#2E3035" shade="#141517" sh={[1.2, -1.4]} rimW={[0, 0.6]} />
        </g>
        <Panel
          d="M60 -52 C62 -58 72 -59 82 -57 L98 -54 C103 -48 104 -38 100 -31 C96 -26 89 -25 80 -25 L66 -25 C59 -25 56 -31 56 -38 Z"
          fill={SATIN}
          shade="#141517"
          sh={[2.2, -2.6]}
        />
        <Panel d="M85 -50 A10 9 0 1 1 84.9 -50 Z" fill="#3A3D42" shade="#1E2023" sh={[1.6, -1.6]} stroke={LD + 0.3}>
          <path d="M78 -46 Q84 -49 91 -46.6" stroke="#B9BDC2" strokeWidth={0.8} fill="none" />
        </Panel>
        <circle cx={86} cy={-40.6} r={3.2} fill={ALU} stroke={INK} strokeWidth={LD} />
        <Panel d="M60 -50 Q66 -52 70 -48 L71 -35 Q68 -29 62 -30 Q57 -33 57.6 -41 Z" fill="#26282C" shade={false} stroke={LD + 0.3} />

        {/* frame */}
        <path d={pipe([[104, -100], [86, -94], [68, -88], [61, -66], [59, -50]], 3.4)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <path d={pipe([[105, -96], [103, -74], [100, -60]], 3)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <circle cx={58} cy={-48} r={2.1} fill="#5A5E66" stroke={INK} strokeWidth={LD} />

        {/* side panel (satin black) */}
        <Panel d="M66 -91 L34 -85 L32 -78 L46 -72 L62 -73 Z" fill={SATIN} shade={BLK_SH} sh={[1.2, -1.4]} />

        {/* tank-side shroud */}
        <Panel d="M108 -95 L95 -90.6 L93 -80 L108 -76 Z" fill={BLK} shade={BLK_SH} sh={[1, -1.2]} />

        {/* sculpted tank: racing red, white stripe, knee recess */}
        <Panel
          d="M106 -99.6 C105 -106.4 99 -109.8 89 -109.8 C80 -109.8 72 -105.8 67 -98 L65 -92 C67.6 -89.4 71.4 -88.8 75 -90.4 Q81.4 -93.4 88 -91.4 L104 -94 Z"
          fill={RED}
          shade={RED_SH}
          sh={[3, -3.4]}
          rimW={[-1, 1.1]}
        >
          <path d="M71 -103.4 C78 -107.6 88 -108.6 100 -106.8" stroke={RED_HI} strokeWidth={1.8} fill="none" strokeLinecap="round" />
          {/* knee recess */}
          <path d="M66 -95 Q71 -91 76 -93.6 Q81 -96.6 88 -94.4 L86 -99 Q79 -100.4 73 -98.4 Q69 -97 66 -98.6 Z" fill={RED_SH} opacity={0.55} />
          {/* white stripe + pin line */}
          <path d="M69 -101.8 C78 -104 90 -104.4 105 -102.4 L105.4 -99.4 C90 -101.2 78 -100.8 68.4 -98.6 Z" fill={WHITE} />
          <path d="M69 -97.6 C78 -99.8 90 -100.2 105 -98.4" stroke={BLK} strokeWidth={0.5} fill="none" />
        </Panel>

        {/* single seat + subtle body-colour rear cowl */}
        <Panel
          d="M68 -97.4 C64 -90.6 56 -84.6 46 -84 L24 -84.2 Q16 -84.4 11 -87 L5 -89.4 Q0 -90.6 -2 -89.6 L-2 -86.4 L22 -79.4 L56 -78.6 Q64 -80.6 68 -90 Z"
          fill="#1A1B1E"
          shade="#0A0A0C"
          sh={[1.2, -1.6]}
          rimW={[-0.5, 0.7]}
        >
          <path d="M60 -86.6 L24 -86.8 Q16 -87 11.6 -89.2" stroke="#3A3C41" strokeWidth={0.5} fill="none" strokeDasharray="1.2 1" />
        </Panel>
        <Panel d="M7 -89.6 Q-1 -93.6 -9 -93.2 Q-15 -92.6 -16.4 -89.2 L-14.6 -86.2 L-2 -85.8 Q5 -86.4 7 -89.6 Z" fill={RED} shade={RED_SH} sh={[0.8, -1.2]} rimW={[-0.5, 0.7]}>
          <path d="M5 -89.4 Q-3 -92.2 -13 -90.6" stroke={WHITE} strokeWidth={0.8} fill="none" />
        </Panel>

        {/* foot peg + brake pedal */}
        <path d={pipe([[peg[0] - 2, peg[1] + 3], [peg[0] + 3, peg[1] + 8]], 2.4)} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <rect x={peg[0] - 5.2} y={peg[1]} width={10.4} height={3.2} rx={1.6} fill="#1A1B1D" stroke={INK} strokeWidth={LD} />
        <Line d={`M${peg[0] + 3} ${peg[1] + 3} L${peg[0] + 13} ${peg[1] + 5.6}`} w={1.3} />
      </g>

      {/* USD fork lower (static) + short black fender */}
      <Panel d={tube(fp(3), fp(33 + bob * 0.9), 4, 4, false)} fill="#C2C6CB" shade="#7E848B" sh={[1.2, 0.5]} ht={false} rimW={[-0.5, -0.2]} />
      <Panel d={tube(fp(-2.4, 0.4), fp(8, 0.4), 5.6, 5.2, true)} fill={BLK} shade={false} rim={false} stroke={LD + 0.3} />
      <circle cx={FA[0]} cy={FA[1]} r={1.5} fill={ALU} stroke={INK} strokeWidth={0.6} />
      <Panel d={fender} fill={BLK} shade={BLK_SH} sh={[0.4, -1.1]} rimW={[0, 0.7]} />

      <g transform={B}>
        {/* gold USD fork upper + yokes */}
        <Panel d={tube(fp(31), fp(81), 5.8, 6, false)} fill={GOLD} shade={GOLD_SH} sh={[2.2, 1]} rimW={[-0.7, -0.3]} ht={false} />
        <path d={`M${fp(34, 1.4).join(' ')} L${fp(78, 1.4).join(' ')}`} stroke="#F4DE9C" strokeWidth={0.6} strokeLinecap="round" />
        <path d={tube(fp(30.5), fp(33), 6.2, 6.2, false)} fill="#0E0E10" stroke={INK} strokeWidth={LD} />
        <Panel d={tube(fp(60, -7), fp(60, 3.4), 3.2, 3.2, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
        <Panel d={tube(fp(80, -8), fp(80, 3.4), 3, 3, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />

        {/* headlamp brackets + round LED lamp with ring DRL */}
        <Line d={`M${fp(70, 2).join(' ')} L${hl[0] - 4} ${hl[1] - 4}`} w={1.8} />
        <Line d={`M${fp(62, 2).join(' ')} L${hl[0] - 3} ${hl[1] + 5}`} w={1.8} />
        <Indicator x={hl[0] - 4} y={hl[1] + 10.6} on={lights.right} r={1.7} stalkTo={[hl[0] - 8, hl[1] + 8]} />
        {lights.head ? <Glow cx={hl[0] + 9} cy={hl[1]} r={26} color="#FFF5D8" o={0.55} /> : null}
        <Panel d={`M${H(3, -9.2)} L${H(-3.4, -9.2)} A9.2 9.2 0 0 0 ${H(-3.4, 9.2)} L${H(3, 9.2)} Z`} fill={BLK} shade={BLK_SH} sh={[1.6, -2]} />
        <ellipse cx={hl[0] + 3.4} cy={hl[1]} rx={4.2} ry={9.4} fill="#2A2E35" stroke={INK} strokeWidth={LW} />
        <ellipse cx={hl[0] + 3.6} cy={hl[1]} rx={3.1} ry={8} fill={lights.head ? '#FFF7DD' : '#3A4049'} stroke={INK} strokeWidth={0.6} />
        <ellipse cx={hl[0] + 3.7} cy={hl[1]} rx={2.6} ry={6.8} fill="none" stroke={lights.head ? '#FFFFFF' : '#C9D2DC'} strokeWidth={0.9} />
        <path d={`M${H(2.2, -7)} Q${H(4.6, -7.6)} ${H(5.6, -5)}`} stroke={RIM} strokeWidth={0.6} fill="none" strokeLinecap="round" />
        {/* round instrument pod */}
        <g transform={`translate(${hl[0] - 6} ${hl[1] - 13.4}) rotate(-24)`}>
          <Panel d="M-4 1.8 L-4 -2.4 Q-4 -4.4 -2 -4.4 L2 -4.4 Q4 -4.4 4 -2.4 L4 1.8 Z" fill={SATIN} shade={false} rimW={[0.5, 0.5]} stroke={LD + 0.3} />
          <path d="M-2.6 -3.4 L2.6 -3.4" stroke="#7FA7B8" strokeWidth={0.6} strokeLinecap="round" />
        </g>

        {/* flat bar, grip, round mirror */}
        <path d={pipe([fp(81, -1), [HAND[0] + 10, HAND[1] - 3], [HAND[0] + 6, HAND[1] - 1.2], [HAND[0] + 3.4, HAND[1] - 0.2]], 2.3)} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <path d={tube([HAND[0] + 3.6, HAND[1]], [HAND[0] - 3.6, HAND[1] + 0.2], 3.8, 3.8)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <rect x={HAND[0] + 3} y={HAND[1] - 2.6} width={3.2} height={4.4} rx={1} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <Line d={`M${HAND[0] + 4} ${HAND[1] - 2} L${HAND[0] + 2.4} ${HAND[1] - 16}`} w={1.3} />
        <ellipse cx={HAND[0] + 2} cy={HAND[1] - 19.4} rx={2.3} ry={4.2} fill={BLK} stroke={INK} strokeWidth={LW} />
      </g>
    </g>
  );
};
