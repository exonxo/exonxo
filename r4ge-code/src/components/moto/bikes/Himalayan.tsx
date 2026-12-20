import React from 'react';
import {BIKE} from '../geometry';
import {along, forkDir, forkFwd, Glow, INK, LD, Line, LW, P, Panel, pipe, RIM, tube} from '../ink';
import {ArtProps, Indicator, TailGlow, tailFill} from './common';

/**
 * Royal-Enfield-Himalayan-450-style ADV (Kaza-brown tank, slate panels, black frame).
 * 21"/17" spoked wheels, round LED headlamp in a tower with a tall screen, tubular tank guards,
 * high beak fender, upright bars with hand guards, upswept silencer. No maker badges.
 */
const S = BIKE.himalayan;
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

const BROWN = '#7B5236';
const BROWN_SH = '#4A2F1E';
const BROWN_HI = '#B4875F';
const SLATE = '#80878B';
const SLATE_SH = '#53595D';
const BLK = '#1E1F22';
const BLK_SH = '#0B0B0C';
const METAL = '#3A3D42';
const ALU = '#B9BDC2';

export const HimalayanArt: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel}) => {
  const B = `translate(0 ${bob})`;
  const pivot: P = [60, -52 + bob];
  const axle: P = [0, -RR];
  const hl = fp(74, 14.5);
  const arc = (r: number, a: number): P => [FA[0] + r * Math.cos((a * Math.PI) / 180), FA[1] + r * Math.sin((a * Math.PI) / 180)];
  // high "beak" fender: blade concentric with the tyre, thicker in the middle, pointed nose
  const r0 = FR + 12.5;
  const fender = `M${arc(r0, -114).join(' ')} A${r0} ${r0} 0 0 1 ${arc(r0, -50).join(' ')} L${arc(r0 + 1.4, -48.5).join(' ')} A${r0 + 3.4} ${r0 + 3.4} 0 0 0 ${arc(r0 + 3.6, -96).join(' ')} L${arc(r0 + 2.8, -115).join(' ')} Z`;
  const peg: P = [FOOT[0], FOOT[1] + 3.3];

  return (
    <g>
      {/* ---------- far side ---------- */}
      <g transform={B}>
        <Indicator x={-27} y={-85} on={lights.left} far r={1.6} stalkTo={[-20, -87]} />
        <Indicator x={hl[0] - 7} y={hl[1] + 10} on={lights.left} far r={1.6} />
        {/* far mirror + far hand guard */}
        <Line d={`M${HAND[0] + 4} ${HAND[1] - 3} L${HAND[0] + 1} ${HAND[1] - 16}`} w={1.3} />
        <rect x={HAND[0] - 4} y={HAND[1] - 22} width={8} height={5} rx={1.6} fill={BLK_SH} stroke={INK} strokeWidth={LD} transform={`rotate(-12 ${HAND[0]} ${HAND[1] - 19})`} />
        {/* far tank guard */}
        <path d={pipe([[108, -114], [118, -108.5], [121, -95], [117, -84]], 2.2)} fill={BLK_SH} stroke={INK} strokeWidth={LD} transform="translate(-2.5 -1)" />
        {/* far pillion grab / rack rail */}
        <path d={pipe([[6, -98], [-34, -100]], 2)} fill={BLK_SH} stroke={INK} strokeWidth={LD} transform="translate(-2 -1.5)" />
      </g>
      <path d={tube(fp(3, -1.2), fp(44, -1.2), 3.8)} fill="#8E949B" stroke={INK} strokeWidth={LD} transform="translate(-2.4 -1)" />

      {rearWheel}
      {frontWheel}

      {/* swingarm (boxed steel) + hugger */}
      <Panel d={tube(pivot, [axle[0] + 1, axle[1]], 8, 5.4)} fill={BLK} shade={BLK_SH} sh={[0, -1.8]} rimW={[0, 0.7]} />
      <Line d={`M${pivot[0] - 5} ${pivot[1] + 1} L${axle[0] + 6} ${axle[1] + 0.6}`} c="#4A4D52" w={0.6} />
      <rect x={-3.4} y={-RR - 2.6} width={6.8} height={5.2} rx={1.2} fill={METAL} stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-RR} r={1.4} fill={ALU} stroke={INK} strokeWidth={0.6} />
      <Panel d="M-25 -54 A35.4 35.4 0 0 1 16 -63.6 L14.6 -66 A37.8 37.8 0 0 0 -27 -56.2 Z" fill={BLK} shade={false} stroke={LD + 0.3} />

      <g transform={B}>
        {/* rear subframe, rack, tail */}
        <path d={pipe([[62, -76], [30, -88], [-6, -96]], 2.6)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <path d={pipe([[56, -62], [24, -82]], 2.4)} fill={BLK} stroke={INK} strokeWidth={LD} />
        {/* rear fender / plate hanger */}
        <Panel d="M-6 -90 L-26 -78 L-31 -66 L-28.5 -65 L-23 -75 L-4 -85 Z" fill={BLK} shade={BLK_SH} sh={[0.8, -1]} />
        <rect x={-33.8} y={-77} width={2.2} height={13} rx={0.6} fill="#D8D4CA" stroke={INK} strokeWidth={LD} transform="rotate(14 -32.7 -70)" />
        {/* tail unit under the rack */}
        <Panel d="M8 -96 L-28 -97 Q-34 -96.6 -35 -92.6 L-34 -90 L-24 -89.6 L6 -90.6 Z" fill={BLK} shade={BLK_SH} sh={[0.8, -1.2]} />
        <TailGlow x={-34} y={-92.6} brake={lights.brake} r={2.2} />
        <rect x={-36} y={-94.6} width={3.4} height={4} rx={1.2} fill={tailFill(lights.brake)} stroke={INK} strokeWidth={LD} />
        {/* luggage rack (tubular) */}
        <path d={pipe([[10, -97.5], [-36, -99.5]], 2.2)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <path d={pipe([[-36, -99.5], [-37, -95]], 2)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <path d={pipe([[-6, -98.6], [-6, -95]], 1.6)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <Indicator x={-25} y={-86} on={lights.right} r={1.7} stalkTo={[-18, -87.5]} />

        {/* linked monoshock (glimpse) */}
        <path d={tube([62, -74], [52, -56], 4)} fill="#2E3035" stroke={INK} strokeWidth={LD} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${59.4 - i * 2.4} ${-70 + i * 4.2} l4.2 1.6`} stroke="#B9862E" strokeWidth={1.5} strokeLinecap="round" />
        ))}

        {/* exhaust: header down the front, under the engine, up into the silencer */}
        <path d={pipe([[104, -70], [109, -56], [107, -36], [97, -26], [76, -24], [62, -30], [54, -42]], 3.6)} fill="#35373B" stroke={INK} strokeWidth={LD} />
        <path d={pipe([[105, -68], [108.6, -56], [107, -40]], 1.1)} fill="#7A7E85" />

        {/* engine: liquid-cooled single, cylinder pitched forward */}
        <Panel d="M84 -62 L98 -88 L113 -82 L104 -58 Z" fill="#2C2E33" shade="#151619" sh={[1.4, -1.8]} rimW={[-0.5, 0.6]}>
          <path d="M90 -70 L106 -64 M93 -76 L108 -70" stroke="#4E525A" strokeWidth={0.6} />
        </Panel>
        <Panel
          d="M60 -58 C64 -65 78 -66 90 -63 L106 -58 C111 -50 110 -38 105 -31 C99 -26 89 -25 79 -25 L66 -25 C59 -26 56 -32 56 -40 Z"
          fill={METAL}
          shade="#1E2023"
          sh={[2.2, -2.6]}
        />
        <Panel d="M88 -52 A10 9 0 1 1 87.9 -52 Z" fill="#45494F" shade="#25272B" sh={[1.6, -1.6]} stroke={LD + 0.3}>
          <circle cx={90} cy={-42} r={3.6} fill="#2A2C31" />
        </Panel>
        <circle cx={90.4} cy={-42.4} r={3.6} fill="none" stroke={INK} strokeWidth={LD} />
        <Panel d="M60 -54 Q66 -56 70 -52 L71 -38 Q68 -32 62 -33 Q57 -36 57.5 -44 Z" fill="#2C2E32" shade={false} stroke={LD + 0.3} />
        {/* bash plate */}
        <Panel d="M112 -46 L107 -28 Q103 -21.5 95 -21.5 L68 -21.5 L61 -26 L66 -29.5 L102 -29.5 Z" fill={ALU} shade="#7E848B" sh={[1.2, -1.6]} />

        {/* radiator behind the shroud */}
        <Panel d="M107 -90 L117 -87 L115 -60 L105 -63 Z" fill="#26282C" shade={false} rim={false} stroke={LD + 0.2}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path key={i} d={`M104 ${-86 + i * 3.8} L118 ${-83 + i * 3.8}`} stroke="#3E4248" strokeWidth={0.6} />
          ))}
        </Panel>

        {/* frame */}
        <path d={pipe([[110, -110], [96, -100], [75, -91], [64, -76], [61, -54]], 3.6)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <circle cx={60} cy={-52} r={2.2} fill="#5A5E66" stroke={INK} strokeWidth={LD} />

        {/* slate side panel under the seat */}
        <Panel d="M66 -92 L30 -89.5 L28 -82 L44 -73 L63 -71 Z" fill={SLATE} shade={SLATE_SH} sh={[1.4, -1.6]}>
          <path d="M36 -84 L58 -86" stroke="#9EA4A8" strokeWidth={0.6} />
        </Panel>

        {/* tank (Kaza brown) */}
        <Panel
          d="M116 -106 C115 -114 108 -118.5 97 -118.5 C85 -118.5 77 -113.5 71 -103 L68.5 -95 C78 -92 92 -91 104 -92 L116 -98 Z"
          fill={BROWN}
          shade={BROWN_SH}
          sh={[3.2, -3.6]}
          rimW={[-0.9, 1.1]}
        >
          <path d="M76 -109 C84 -115 94 -116.6 107 -115.2" stroke={BROWN_HI} strokeWidth={2} fill="none" strokeLinecap="round" />
          <path d="M80 -110.4 C87 -113.8 94 -114.8 103 -114.4" stroke="#E4C7A6" strokeWidth={0.6} fill="none" strokeLinecap="round" />
          {/* blank badge area + knee recess line */}
          <path d="M82 -104 Q92 -107.4 104 -105" stroke="#5E3C27" strokeWidth={0.6} fill="none" />
          <path d="M72 -99 Q80 -96 90 -96.4" stroke="#5E3C27" strokeWidth={0.6} fill="none" />
        </Panel>
        {/* radiator shroud (slate) */}
        <Panel d="M119 -104 L104 -94 L89 -91.5 L87 -81 L104 -75 L119 -79 Z" fill={SLATE} shade={SLATE_SH} sh={[1.6, -2]}>
          <path d="M90 -86 L116 -90" stroke={BROWN} strokeWidth={1.3} />
        </Panel>

        {/* tubular tank guards + crash bars */}
        <path d={pipe([[108, -114], [118, -108.5], [121.5, -96], [118, -84], [106, -80]], 2.6)} fill="#17181B" stroke={INK} strokeWidth={LD} />
        <path d={pipe([[118, -84], [121, -66], [114, -50], [100, -46]], 2.6)} fill="#17181B" stroke={INK} strokeWidth={LD} />
        <path d={pipe([[120.6, -73], [106, -70]], 2)} fill="#17181B" stroke={INK} strokeWidth={LD} />
        <path d="M118.6 -106 Q121 -101 121 -96" stroke="#5E6168" strokeWidth={0.6} fill="none" strokeLinecap="round" />

        {/* split seat: low rider seat, stepped pillion */}
        <Panel
          d="M71.5 -100 C66 -93 58 -85.6 46 -85 L25 -85 Q19.5 -85 17 -88.4 L14 -93 Q12 -95.6 8 -95.6 L-12 -95 Q-15 -94 -14 -90.5 L8 -89.4 L22 -80.6 L56 -80 Q66 -81.6 70 -92 Z"
          fill="#1A1B1E"
          shade="#0A0A0C"
          sh={[1.2, -1.8]}
          rimW={[-0.5, 0.7]}
        />
        <path d="M60 -84 L26 -83.4 Q20 -83.6 17.6 -86.6" fill="none" stroke="#3A3C41" strokeWidth={0.5} strokeDasharray="1.2 1" />

        {/* rider foot peg + brake lever */}
        <path d={pipe([[peg[0] - 2, peg[1] + 3], [peg[0] + 4, peg[1] + 9]], 2.6)} fill={METAL} stroke={INK} strokeWidth={LD} />
        <rect x={peg[0] - 5.4} y={peg[1]} width={10.8} height={3.2} rx={1} fill="#8E949B" stroke={INK} strokeWidth={LD} />
        <Line d={`M${peg[0] + 4} ${peg[1] + 3} L${peg[0] + 13} ${peg[1] + 6}`} w={1.4} />

        {/* silencer, upswept under the pillion seat */}
        <Panel d="M53 -48 L25 -70.5 Q21 -73.4 18 -71 L15.6 -67.4 Q14.6 -64.2 17.4 -61.8 L46 -40.6 Q50.6 -38.8 53.4 -42.4 Z" fill="#2E3034" shade="#121315" sh={[1, -1.8]} rimW={[-0.4, 0.7]}>
          <path d="M47 -49.6 L25.6 -66.6" stroke="#8E939A" strokeWidth={2.6} strokeLinecap="round" />
          <path d="M46 -50.6 L26 -66.8" stroke="#C9CDD2" strokeWidth={0.6} strokeLinecap="round" />
        </Panel>
        <ellipse cx={16.8} cy={-66.4} rx={1.8} ry={4.6} fill={ALU} stroke={INK} strokeWidth={LD} transform="rotate(38 16.8 -66.4)" />
        <ellipse cx={16.8} cy={-66.4} rx={0.7} ry={1.8} fill={INK} transform="rotate(38 16.8 -66.4)" />
      </g>

      {/* USD fork lower (static) */}
      <Panel d={tube(fp(3), fp(42 + bob * 0.9), 4.2, 4.2, false)} fill="#C2C6CB" shade="#7E848B" sh={[1.2, 0.5]} ht={false} rimW={[-0.5, -0.2]} />
      <Panel d={tube(fp(-2.5, 0.4), fp(9, 0.4), 6, 5.4, true)} fill={BLK} shade={false} rim={false} stroke={LD + 0.3} />
      <circle cx={FA[0]} cy={FA[1]} r={1.6} fill={ALU} stroke={INK} strokeWidth={0.6} />

      <g transform={B}>
        {/* fork upper + yokes */}
        <Panel d={tube(fp(40), fp(93), 6, 6, false)} fill="#23252A" shade={false} rimW={[-0.6, -0.3]} />
        <path d={`M${fp(43, 1.6).join(' ')} L${fp(90, 1.6).join(' ')}`} stroke="#5E626A" strokeWidth={0.6} strokeLinecap="round" opacity={0.8} />
        <path d={tube(fp(39.5), fp(42), 6.6, 6.6, false)} fill="#0E0E10" stroke={INK} strokeWidth={LD} />
        <Panel d={tube(fp(68, -7), fp(68, 3.6), 3.2, 3.2, false)} fill={METAL} shade={false} stroke={LD + 0.3} />
        <Panel d={tube(fp(92, -8), fp(92, 3.6), 3, 3, false)} fill={METAL} shade={false} stroke={LD + 0.3} />

        {/* high beak fender */}
        <Line d={`M${fp(67, 2).join(' ')} L${arc(r0 + 2, -112).join(' ')}`} w={2} />
        <Panel d={fender} fill={BLK} shade={BLK_SH} sh={[0.4, -1.2]} rimW={[0, 0.8]} />

        {/* headlamp tower: black mask, round LED lamp, tall screen */}
        {lights.head ? <Glow cx={hl[0] + 9} cy={hl[1]} r={26} color="#FFF5D0" o={0.55} /> : null}
        <Line d={`M${fp(84, 2).join(' ')} L${hl[0] - 5} ${hl[1] - 7}`} w={1.8} />
        <Line d={`M${fp(70, 2).join(' ')} L${hl[0] - 4} ${hl[1] + 6}`} w={1.8} />
        <Panel
          d={`M${hl[0] - 15} ${hl[1] - 14} L${hl[0] + 1} ${hl[1] - 12.5} L${hl[0] + 2} ${hl[1] + 10} L${hl[0] - 7} ${hl[1] + 13} L${hl[0] - 15} ${hl[1] + 5} L${hl[0] - 17} ${hl[1] - 6} Z`}
          fill={BROWN}
          shade={BROWN_SH}
          sh={[1.6, -2]}
        />
        <Panel
          d={`M${hl[0] + 3} ${hl[1] - 9.4} L${hl[0] - 3} ${hl[1] - 9.4} A9.4 9.4 0 0 0 ${hl[0] - 3} ${hl[1] + 9.4} L${hl[0] + 3} ${hl[1] + 9.4} Z`}
          fill={BLK}
          shade={BLK_SH}
          sh={[1.6, -2]}
        />
        <ellipse cx={hl[0] + 3.4} cy={hl[1]} rx={4.2} ry={9.4} fill="#2A2E35" stroke={INK} strokeWidth={LW} />
        <ellipse cx={hl[0] + 3.6} cy={hl[1]} rx={3.1} ry={8} fill={lights.head ? '#FFF7DD' : '#3A4049'} stroke={INK} strokeWidth={0.6} />
        {/* LED ring DRL */}
        <ellipse cx={hl[0] + 3.6} cy={hl[1]} rx={2.1} ry={5.6} fill="none" stroke={lights.head ? '#FFFFFF' : '#C9D2DC'} strokeWidth={1.1} />
        <path d={`M${hl[0] + 2.2} ${hl[1] - 7} Q${hl[0] + 4.6} ${hl[1] - 7.6} ${hl[0] + 5.6} ${hl[1] - 5}`} stroke={RIM} strokeWidth={0.6} fill="none" strokeLinecap="round" />
        <Indicator x={hl[0] - 5} y={hl[1] + 11.5} on={lights.right} r={1.7} stalkTo={[hl[0] - 9, hl[1] + 9]} />

        {/* round TFT behind the screen */}
        <g transform={`translate(${hl[0] - 12} ${hl[1] - 15}) rotate(-30)`}>
          <Panel d="M-4.4 2 L-4.4 -2.4 Q-4.4 -4.6 -2.2 -4.6 L2.2 -4.6 Q4.4 -4.6 4.4 -2.4 L4.4 2 Z" fill={METAL} shade={false} rimW={[0.5, 0.5]} stroke={LD + 0.3} />
          <path d="M-2.8 -3.6 L2.8 -3.6" stroke="#7FA7B8" strokeWidth={0.7} strokeLinecap="round" />
        </g>
        {/* tall screen */}
        <Panel
          d={`M${hl[0] - 3} ${hl[1] - 12} C${hl[0] - 6} ${hl[1] - 19} ${hl[0] - 9} ${hl[1] - 25} ${hl[0] - 12} ${hl[1] - 29} Q${hl[0] - 14} ${hl[1] - 31.5} ${hl[0] - 21} ${hl[1] - 28.4} C${hl[0] - 20} ${hl[1] - 22} ${hl[0] - 18} ${hl[1] - 17} ${hl[0] - 15} ${hl[1] - 13} Z`}
          fill="#8FA0B5"
          shade={false}
          opacity={0.85}
          rimW={[-0.7, 0.8]}
        />
        <path d={`M${hl[0] - 6} ${hl[1] - 15} C${hl[0] - 8.6} ${hl[1] - 20} ${hl[0] - 10.6} ${hl[1] - 24} ${hl[0] - 13} ${hl[1] - 27.6}`} stroke={RIM} strokeWidth={0.7} fill="none" opacity={0.8} strokeLinecap="round" />

        {/* tall bar, grip, hand guard, mirror */}
        <path d={pipe([fp(93, -1), [HAND[0] + 9.5, HAND[1] - 3.5], [HAND[0] + 6, HAND[1] - 1.6], [HAND[0] + 3.4, HAND[1] - 0.2]], 2.4)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <path d={tube([HAND[0] + 3.6, HAND[1]], [HAND[0] - 3.6, HAND[1] + 0.2], 3.8, 3.8)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <Panel d={`M${HAND[0] - 4} ${HAND[1] - 3} Q${HAND[0] + 4} ${HAND[1] - 8} ${HAND[0] + 11} ${HAND[1] - 3} L${HAND[0] + 10} ${HAND[1] + 2.4} Q${HAND[0] + 4} ${HAND[1] - 1.6} ${HAND[0] - 2} ${HAND[1] + 0.6} Z`} fill={BLK} shade={false} rimW={[-0.5, 0.6]} />
        <Line d={`M${HAND[0] + 2} ${HAND[1] - 4} L${HAND[0] - 1} ${HAND[1] - 17}`} w={1.4} />
        <rect x={HAND[0] - 6} y={HAND[1] - 23} width={9} height={5.4} rx={1.8} fill={BLK} stroke={INK} strokeWidth={LW} transform={`rotate(-12 ${HAND[0] - 1.5} ${HAND[1] - 20})`} />
      </g>
    </g>
  );
};
