import React from 'react';
import {BIKE} from '../geometry';
import {along, forkDir, forkFwd, Glow, INK, LD, Line, LW, P, Panel, pipe, RIM, tube} from '../ink';
import {ArtProps, Indicator, TailGlow, tailFill} from './common';

/**
 * Royal-Enfield-Classic-350-style retro roadster: deep maroon + chrome. Teardrop tank with gold
 * pinstripe and knee pads, round headlamp in a casquette nacelle with a pilot lamp, sprung-saddle
 * look + separate pillion pad, deep valanced mudguards, twin chrome shocks, long chrome
 * peashooter silencer, wire wheels (19"/18"). No maker badges (badge areas left blank).
 */
const S = BIKE.classic;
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

const MAROON = '#6A1322';
const MAROON_SH = '#3A0811';
const MAROON_HI = '#B04456';
const CHROME = '#D3D7DC';
const CHROME_SH = '#8A9097';
const CHROME_HI = '#FFFFFF';
const GOLD = '#C9A23A';
const LEATHER = '#3A2A20';
const LEATHER_SH = '#1E1510';
const BLK = '#1E1F22';
const BLK_SH = '#0B0B0C';
const ENG = '#2F3136';

const pol = (c: P, r: number, a: number): P => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] + r * Math.sin((a * Math.PI) / 180)];

export const ClassicArt: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel}) => {
  const B = `translate(0 ${bob})`;
  const pivot: P = [58, -48 + bob];
  const axle: P = [0, -RR];
  const hl = fp(67, 10);
  const peg: P = [FOOT[0], FOOT[1] + 3.3];
  const H = (dx: number, dy: number) => `${(hl[0] + dx).toFixed(2)} ${(hl[1] + dy).toFixed(2)}`;

  // deep valanced front mudguard (moves with the wheel)
  const fo = FR + 3.4;
  const fi = FR - 3.2;
  const frontGuard = `M${pol(FA, fo, -158).join(' ')} A${fo} ${fo} 0 0 1 ${pol(FA, fo, -18).join(' ')} L${pol(FA, fi + 1, -22).join(' ')} A${fi} ${fi} 0 0 0 ${pol(FA, fi, -150).join(' ')} Z`;
  // long rear mudguard (body-mounted, follows the bob)
  const RA: P = [0, -RR + bob];
  const ro = RR + 3.6;
  const ri = RR - 2.6;
  const rearGuard = `M${pol(RA, ro, -58).join(' ')} A${ro} ${ro} 0 0 0 ${pol(RA, ro, -166).join(' ')} L${pol(RA, ri + 1.4, -164).join(' ')} A${ri} ${ri} 0 0 1 ${pol(RA, ri, -66).join(' ')} Z`;

  return (
    <g>
      {/* ---------- far side ---------- */}
      <g transform={B}>
        <Indicator x={-19} y={-76} on={lights.left} far r={1.8} stalkTo={[-12, -78]} />
        <Indicator x={hl[0] - 10} y={hl[1] + 12} on={lights.left} far r={1.8} />
        <Line d={`M${HAND[0] + 4} ${HAND[1] - 2} L${HAND[0] + 2} ${HAND[1] - 17}`} w={1.2} c={CHROME_SH} />
        <ellipse cx={HAND[0] + 1.6} cy={HAND[1] - 20} rx={2.2} ry={3.6} fill={CHROME_SH} stroke={INK} strokeWidth={LD} />
        {/* far shock */}
        <path d={tube([7, -38], [18, -80], 3.6)} fill={CHROME_SH} stroke={INK} strokeWidth={LD} transform="translate(-2 -1)" />
      </g>
      <path d={tube(fp(3, -1.2), fp(36, -1.2), 4)} fill={CHROME_SH} stroke={INK} strokeWidth={LD} transform="translate(-2.4 -1)" />

      {rearWheel}
      {frontWheel}

      {/* swingarm */}
      <Panel d={tube(pivot, [axle[0] + 1, axle[1]], 6.6, 4.8)} fill={BLK} shade={BLK_SH} sh={[0, -1.6]} rimW={[0, 0.7]} />
      <rect x={-3.2} y={-RR - 2.5} width={6.4} height={5} rx={1.2} fill={CHROME_SH} stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-RR} r={1.4} fill={CHROME} stroke={INK} strokeWidth={0.6} />

      <g transform={B}>
        {/* rear frame loop */}
        <path d={pipe([[62, -86], [30, -84], [4, -82], [-14, -80]], 2.6)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <path d={pipe([[58, -50], [22, -78]], 2.4)} fill={BLK} stroke={INK} strokeWidth={LD} />
      </g>

      {/* long valanced rear mudguard + tail lamp + plate */}
      <Panel d={rearGuard} fill={MAROON} shade={MAROON_SH} sh={[1.4, -1.6]} rimW={[-0.6, 0.8]}>
        <path d={`M${pol(RA, ro - 1.4, -70).join(' ')} A${ro - 1.4} ${ro - 1.4} 0 0 0 ${pol(RA, ro - 1.4, -150).join(' ')}`} stroke={GOLD} strokeWidth={0.5} fill="none" />
      </Panel>
      <g transform={B}>
        <rect x={-38} y={-60} width={2.2} height={14} rx={0.6} fill="#D8D4CA" stroke={INK} strokeWidth={LD} transform="rotate(30 -37 -53)" />
        <TailGlow x={-31} y={-65} brake={lights.brake} r={2.4} />
        <Panel d="M-26 -70.4 L-32.6 -68.8 Q-35 -66 -33.6 -62.4 L-27 -63.6 Z" fill={CHROME} shade={CHROME_SH} sh={[0.6, -0.8]} stroke={LD + 0.2} />
        <ellipse cx={-33.4} cy={-65.6} rx={1.4} ry={2.6} fill={tailFill(lights.brake)} stroke={INK} strokeWidth={LD} transform="rotate(-20 -33.4 -65.6)" />
        {/* chrome grab rail */}
        <path d={pipe([[14, -85], [-6, -86], [-14, -83.6], [-16, -79]], 2)} fill={CHROME} stroke={INK} strokeWidth={LD} />
        <Indicator x={-18} y={-74} on={lights.right} r={1.9} stalkTo={[-11, -77]} />

        {/* twin shock (near): chrome spring */}
        <path d={tube([6, -37], [17, -79], 3.2)} fill={CHROME_SH} stroke={INK} strokeWidth={LD} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => {
          const t = 0.18 + i * 0.1;
          const x = 6 + (17 - 6) * t;
          const y = -37 + (-79 + 37) * t;
          return <path key={i} d={`M${x - 3} ${y + 0.4} L${x + 3} ${y - 1.4}`} stroke={CHROME} strokeWidth={1.4} strokeLinecap="round" />;
        })}
        <circle cx={6} cy={-37} r={1.6} fill={CHROME} stroke={INK} strokeWidth={LD} />
        <circle cx={17} cy={-79} r={1.6} fill={CHROME} stroke={INK} strokeWidth={LD} />

        {/* chrome header + long peashooter silencer (under the peg, past the rear axle) */}
        <path d={pipe([[88, -80], [95, -62], [95, -42], [88, -30], [74, -27.6]], 3.6)} fill={CHROME} stroke={INK} strokeWidth={LD} />
        <path d={pipe([[89, -78], [94, -62], [94, -46]], 1)} fill={CHROME_HI} />
        <Panel d="M78 -24.6 L20 -37.6 L-18 -44.6 Q-23 -45.6 -23.6 -49.6 Q-23 -53.6 -18 -53 L20 -45.6 L76 -31.4 Q80 -30 80 -27.6 Z" fill={CHROME} shade={CHROME_SH} sh={[1, -2]} rimW={[-0.4, 0.8]}>
          <path d="M70 -29.6 L-14 -49" stroke={CHROME_HI} strokeWidth={0.9} strokeLinecap="round" />
        </Panel>
        <ellipse cx={-22.6} cy={-49.4} rx={1.4} ry={4.4} fill={CHROME_SH} stroke={INK} strokeWidth={LD} transform="rotate(12 -22.6 -49.4)" />

        {/* engine: long-stroke single, finned barrel, round side covers */}
        <g transform="translate(78 -56) rotate(8)">
          <Panel d="M-8 0 L-8 -24 L8 -24 L8 0 Z" fill="#26282C" shade={false} rim={false} />
          {[-3, -7, -11, -15, -19].map((y) => (
            <g key={y}>
              <rect x={-10.4} y={y - 1.1} width={20.8} height={2.2} rx={0.8} fill={ENG} stroke={INK} strokeWidth={0.5} />
              <path d={`M-9.6 ${y - 0.8} L9.6 ${y - 0.8}`} stroke="#9AA0A6" strokeWidth={0.5} />
            </g>
          ))}
          <Panel d="M-11 -24.4 L11 -24.4 L11.4 -30 Q11 -33 7 -33 L-7 -33 Q-11 -33 -11.4 -30 Z" fill="#34363B" shade="#141517" sh={[1.4, -1.6]} rimW={[0, 0.7]} />
          {[-26.6, -29.2].map((y) => (
            <path key={y} d={`M-10.6 ${y} L10.6 ${y}`} stroke="#9AA0A6" strokeWidth={0.5} />
          ))}
        </g>
        <Panel
          d="M58 -54 C60 -60 70 -61 78 -58 L96 -56 C102 -50 104 -40 101 -32 C98 -26 92 -24 84 -24 L66 -24 C59 -24 55 -30 55 -38 Z"
          fill={ENG}
          shade="#17181B"
          sh={[2.2, -2.6]}
        />
        <Panel d="M84 -51 A12 10.6 0 1 1 83.9 -51 Z" fill={CHROME} shade={CHROME_SH} sh={[1.8, -1.8]} stroke={LD + 0.4}>
          <path d="M77 -46 Q83 -49.6 90 -47" stroke={CHROME_HI} strokeWidth={0.8} fill="none" />
        </Panel>
        <circle cx={85} cy={-40} r={3.6} fill="none" stroke={CHROME_SH} strokeWidth={0.8} />
        <Panel d="M58 -52 Q64 -54 68 -50 L69 -36 Q66 -30 60 -31 Q55 -34 55.6 -42 Z" fill={CHROME} shade={CHROME_SH} sh={[1, -1.2]} stroke={LD + 0.3} />

        {/* twin downtube cradle (near) */}
        <path d={pipe([[105, -98], [103, -72], [100, -44], [92, -26], [70, -23]], 3.2)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <path d={pipe([[62, -88], [59, -50]], 3.2)} fill={BLK} stroke={INK} strokeWidth={LD} />
        <circle cx={58} cy={-48} r={2} fill="#5A5E66" stroke={INK} strokeWidth={LD} />

        {/* air box + triangular side box */}
        <Panel d="M64 -86 L44 -84 L40 -70 L60 -62 Z" fill={BLK} shade={BLK_SH} sh={[1, -1.2]} />
        <Panel d="M58 -82.4 L32 -77.4 Q30 -76 31.6 -72.6 L40 -62.6 Q42 -61 45 -61.4 L55 -63.4 Q57.6 -64.4 58 -67 Z" fill={MAROON} shade={MAROON_SH} sh={[1.4, -1.6]} rimW={[-0.6, 0.8]}>
          <path d="M54 -78.6 L35 -75 L43 -65.4 L53.6 -67.4 Z" fill="none" stroke={GOLD} strokeWidth={0.5} />
        </Panel>
        <ellipse cx={47} cy={-71} rx={3.4} ry={2.2} fill={CHROME} stroke={INK} strokeWidth={LD} />

        {/* teardrop tank: maroon, gold pinstripe, rubber knee pad, blank chrome badge */}
        <Panel
          d="M105 -99 C104 -105.6 98 -109.4 88 -109.4 C78.6 -109.4 71 -105.4 66 -97.6 L64 -91.6 C71 -88.6 82 -87.6 92 -88.2 C98.6 -89 102.6 -91.6 105 -94.6 Z"
          fill={MAROON}
          shade={MAROON_SH}
          sh={[3.2, -3.6]}
          rimW={[-1, 1.1]}
        >
          <path d="M70 -103 C77 -107.6 87 -108.6 99 -106.8" stroke={MAROON_HI} strokeWidth={2} fill="none" strokeLinecap="round" />
          <path d="M74 -104.6 C80 -107 88 -107.6 96 -107" stroke="#F2C9D0" strokeWidth={0.6} fill="none" strokeLinecap="round" />
          <path d="M101.6 -97.6 C100 -103 95 -105.6 88 -105.6 C80 -105.6 74 -102.4 70.4 -97 L69.6 -94 C76 -92 86 -91.6 94 -92.2 C98.6 -93 101 -95 101.6 -97.6 Z" fill="none" stroke={GOLD} strokeWidth={0.6} />
          <ellipse cx={92} cy={-98.6} rx={5.4} ry={3.4} fill={CHROME} stroke={INK} strokeWidth={LD} />
          <ellipse cx={92} cy={-98.6} rx={3.8} ry={2.1} fill="#E9E4D6" stroke={CHROME_SH} strokeWidth={0.4} />
        </Panel>
        <Panel d="M77 -98 Q71.6 -98 70.4 -94.6 Q70.2 -91.6 73.4 -91.2 L80 -91 Q82.6 -91.4 82.6 -94 Q82.2 -97.6 77 -98 Z" fill="#2A2B2E" shade={false} rimW={[-0.4, 0.5]} stroke={LD + 0.3}>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M71 ${-95.8 + i * 1.8} L82 ${-95.8 + i * 1.8}`} stroke="#45474C" strokeWidth={0.5} />
          ))}
        </Panel>

        {/* sprung saddle + springs, separate pillion pad */}
        {[30, 36].map((x) => (
          <g key={x}>
            <path d={`M${x} -78 L${x + 1} -70`} stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
            {[0, 1, 2, 3].map((i) => (
              <path key={i} d={`M${x - 1.4} ${-77 + i * 2} L${x + 2.4} ${-76.2 + i * 2}`} stroke={CHROME} strokeWidth={1} strokeLinecap="round" />
            ))}
          </g>
        ))}
        <Panel
          d="M70 -93 C66 -87.6 58 -84 50 -83.2 Q40 -82.4 33 -83.2 Q26.6 -84.4 27 -80.4 Q28 -77 33 -76.6 Q44 -75.6 56 -77 Q66 -79 70 -87 Z"
          fill={LEATHER}
          shade={LEATHER_SH}
          sh={[1.2, -1.8]}
          rimW={[-0.5, 0.7]}
        >
          <path d="M66 -86 C58 -81.6 48 -80 34 -80.6" stroke="#5A4434" strokeWidth={0.5} fill="none" strokeDasharray="1.2 1" />
        </Panel>
        <Panel d="M23 -82 Q23.6 -87.6 17 -87.6 L1 -87.6 Q-4 -87.4 -4 -83.6 L-3 -80.6 L21 -80.4 Z" fill={LEATHER} shade={LEATHER_SH} sh={[0.8, -1.4]} rimW={[-0.5, 0.7]} />

        {/* rubber foot peg + brake pedal */}
        <path d={pipe([[peg[0] - 1, peg[1] + 3], [peg[0] + 2, peg[1] + 9]], 2.4)} fill={ENG} stroke={INK} strokeWidth={LD} />
        <rect x={peg[0] - 5.4} y={peg[1]} width={10.8} height={3.4} rx={1.7} fill="#1A1B1D" stroke={INK} strokeWidth={LD} />
        <Line d={`M${peg[0] + 3} ${peg[1] + 4} L${peg[0] + 14} ${peg[1] + 7}`} w={1.4} c={CHROME_SH} />
      </g>

      {/* fork: alloy lower legs (static), front mudguard + chrome stays */}
      <Panel d={tube(fp(3), fp(33 + bob * 0.9), 4.6, 4.4, false)} fill="#C2C6CB" shade="#7E848B" sh={[1.2, 0.5]} ht={false} rimW={[-0.5, -0.2]} />
      <Panel d={tube(fp(-2.5, 0.4), fp(9, 0.4), 6, 5.4, true)} fill="#C2C6CB" shade={false} rim={false} stroke={LD + 0.3} />
      <circle cx={FA[0]} cy={FA[1]} r={1.6} fill={CHROME} stroke={INK} strokeWidth={0.6} />
      <Line d={`M${FA[0] + 1} ${FA[1] - 1} L${pol(FA, fi + 0.5, -35).join(' ')}`} w={1.2} c={CHROME_SH} />
      <Line d={`M${FA[0] - 1} ${FA[1] - 1} L${pol(FA, fi + 0.5, -140).join(' ')}`} w={1.2} c={CHROME_SH} />
      <Panel d={frontGuard} fill={MAROON} shade={MAROON_SH} sh={[0.8, -1.4]} rimW={[-0.4, 0.9]}>
        <path d={`M${pol(FA, fo - 1.4, -150).join(' ')} A${fo - 1.4} ${fo - 1.4} 0 0 1 ${pol(FA, fo - 1.4, -28).join(' ')}`} stroke={GOLD} strokeWidth={0.5} fill="none" />
      </Panel>

      <g transform={B}>
        {/* fork covers (tins) */}
        <Panel d={tube(fp(31), fp(60), 6, 6.2, false)} fill={BLK} shade={false} rimW={[-0.6, -0.3]} />
        <path d={`M${fp(33, 1.8).join(' ')} L${fp(58, 1.8).join(' ')}`} stroke="#5E626A" strokeWidth={0.6} strokeLinecap="round" />
        <Panel d={tube(fp(58, -7), fp(58, 3.6), 3.2, 3.2, false)} fill={CHROME_SH} shade={false} stroke={LD + 0.3} />
        <Panel d={tube(fp(77, -8), fp(77, 3.6), 3, 3, false)} fill={CHROME_SH} shade={false} stroke={LD + 0.3} />

        {/* casquette nacelle */}
        <Panel d={`M${H(-13, -9)} Q${H(-9, -13.6)} ${H(-1, -11.4)} L${H(1, 9.6)} Q${H(-6, 12.6)} ${H(-12, 7)} Q${H(-15, 0)} ${H(-13, -9)} Z`} fill={MAROON} shade={MAROON_SH} sh={[1.6, -2]} rimW={[-0.6, 0.8]}>
          <path d={`M${H(-11, -9.4)} Q${H(-7, -12)} ${H(-2, -10.6)}`} stroke={GOLD} strokeWidth={0.5} fill="none" />
        </Panel>
        {/* speedo pod */}
        <g transform={`translate(${hl[0] - 9} ${hl[1] - 14}) rotate(-22)`}>
          <Panel d="M-4.4 1.4 L-4.4 -1 Q-4.4 -4.4 0 -4.4 Q4.4 -4.4 4.4 -1 L4.4 1.4 Z" fill={CHROME} shade={CHROME_SH} sh={[0.6, -0.8]} stroke={LD + 0.3} />
          <ellipse cx={0} cy={-3.8} rx={3.4} ry={0.9} fill="#F2EEE4" stroke={INK} strokeWidth={0.4} />
        </g>
        {/* pilot lamp (near) */}
        <Line d={`M${H(-6, 6)} L${H(-3, 11)}`} w={1.3} c={CHROME_SH} />
        <circle cx={hl[0] - 2.4} cy={hl[1] + 12.4} r={2.7} fill={CHROME} stroke={INK} strokeWidth={LD} />
        <circle cx={hl[0] - 1.8} cy={hl[1] + 12.4} r={1.6} fill={lights.head ? '#FFF7DD' : '#C9B98A'} stroke={INK} strokeWidth={0.4} />
        {/* round headlamp, chrome bezel */}
        {lights.head ? <Glow cx={hl[0] + 9} cy={hl[1]} r={26} color="#FFF3C4" o={0.55} /> : null}
        <Panel d={`M${H(3, -9.8)} L${H(-3, -9.8)} A9.8 9.8 0 0 0 ${H(-3, 9.8)} L${H(3, 9.8)} Z`} fill={BLK} shade={BLK_SH} sh={[1.6, -2]} />
        <ellipse cx={hl[0] + 3.4} cy={hl[1]} rx={4.6} ry={10} fill={CHROME} stroke={INK} strokeWidth={LW} />
        <ellipse cx={hl[0] + 3.8} cy={hl[1]} rx={3.2} ry={8.2} fill={lights.head ? '#FFF7DD' : '#D9DCD3'} stroke={INK} strokeWidth={0.6} />
        <path d={`M${H(2.6, -6.6)} Q${H(4.8, -7.4)} ${H(5.8, -4.6)}`} stroke={RIM} strokeWidth={0.7} fill="none" strokeLinecap="round" />
        <Indicator x={hl[0] - 8} y={hl[1] + 14.6} on={lights.right} r={1.9} stalkTo={[hl[0] - 12, hl[1] + 11]} />

        {/* wide swept-back chrome bar, grip, round mirror */}
        <path d={pipe([fp(78, -1), [HAND[0] + 13, HAND[1] - 3.4], [HAND[0] + 7, HAND[1] - 1.4], [HAND[0] + 3.4, HAND[1] - 0.2]], 2.4)} fill={CHROME} stroke={INK} strokeWidth={LD} />
        <path d={tube([HAND[0] + 3.6, HAND[1]], [HAND[0] - 3.6, HAND[1] + 0.2], 3.8, 3.8)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <rect x={HAND[0] + 3} y={HAND[1] - 2.6} width={3} height={4.4} rx={1} fill={CHROME_SH} stroke={INK} strokeWidth={LD} />
        <Line d={`M${HAND[0] + 4} ${HAND[1] - 2} L${HAND[0] + 3} ${HAND[1] - 18}`} w={1.3} c={CHROME_SH} />
        <ellipse cx={HAND[0] + 3} cy={HAND[1] - 21.6} rx={2.4} ry={4} fill={CHROME} stroke={INK} strokeWidth={LW} />
      </g>
    </g>
  );
};
