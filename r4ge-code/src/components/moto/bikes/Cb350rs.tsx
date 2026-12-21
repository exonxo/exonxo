import React from 'react';
import {BIKE} from '../geometry';
import {Glow, INK, LD, Line, LW, P, Panel, RIM, tube} from '../ink';
import {arcBand, ArtProps, Cable, ChainRun, CoilShock, Footpeg, forkFrame, Gaiter, Indicator, Mirror, PlateEdge, pol, Rod, TailGlow, tailFill} from './common';

/**
 * Honda CB350RS (neo-retro "road-sport" roadster), right side, facing right. No badges / text.
 *
 * Reference spec (Honda India brochure / spec sheets):
 *   length 2,171 mm · wheelbase 1,441 mm · seat 800 mm · width ~782 mm · kerb 179 kg
 *   100/90-19 front, 150/70-17 rear, block-pattern tyres on multi-spoke alloys, 41 mm telescopic fork
 *   with gaiters, twin rear shocks, 348 cc air-cooled long-stroke single (vertical, finned), 15 L tank.
 * Side-profile landmarks traced from a studio right-side photo scaled to the wheelbase (cm, rear-axle origin):
 *   seat: flat, ribbed, ≈ −87 at its rounded tail (x≈−12) dipping to ≈ −83 at the tank (x≈55)
 *   tank: chunky, top ≈ −97 at x 80–96, front ≈ x 109, underside ≈ −74
 *   rounded-trapezoid side cover x 25–60, y −72…−55 (yellow outline on this scheme)
 *   short upswept muffler: front ≈ (48, −25), tip ≈ (−12, −48); twin shocks ≈ (18, −72)→(6, −40)
 *   round headlamp ≈ (128, −90) r≈9.5 on brackets, fork gaiters below the bottom yoke, short sporty fender
 *   plate hanger slanting back to ≈ (−38, −52); small round LED tail lamp under the seat end.
 * Livery 'default': gloss black with Pearl-Sports-Yellow tank panels + side-cover outline.
 */
const S = BIKE.cb350rs;
const WB = S.wheelbase;
const RR = S.rearR;
const FR = S.frontR;
const FA: P = [WB, -FR];
const fp = forkFrame(FA, S.rake);

const BLACK = '#18191C';
const BLACK_SH = '#08080A';
const GLOSS = '#5C6068';
const YEL = '#F2C230';
const YEL_SH = '#B98E14';
const SATIN = '#2A2C30';
const METAL = '#34373C';
const ENG = '#2B2D32';
const FIN = '#A7ACB3';
const CHROME = '#D7DBE0';

export const Cb350rsArt: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel}) => {
  const B = `translate(0 ${bob})`;
  const pivot: P = [52, -42 + bob];
  const axle: P = [0, -RR];
  const hl: P = fp(59, 12.5); // ≈ (128, −92)
  const grip: P = S.pose.hand;

  return (
    <g>
      {/* ================= far side ================= */}
      <g transform={B}>
        <Indicator x={-33} y={-70} on={lights.left} far r={1.8} />
        <Indicator x={hl[0] - 9} y={hl[1] + 9} on={lights.left} far r={1.8} />
        <Mirror base={[grip[0] + 5, grip[1] - 2]} head={[grip[0] + 9, grip[1] - 23]} shape="rect" far />
        <path d={tube(fp(36, -3), fp(80, -3), 4.4)} fill="#111113" stroke={INK} strokeWidth={LD} />
        <CoilShock a={[15, -71]} b={[4, -40]} spring="#7D8187" body="#141416" />
        <Footpeg at={[52, -33]} len={7} rubber="#0E0E10" plate="#1A1B1E" />
      </g>
      <path d={tube(fp(3, -3), fp(30 + bob * 0.9, -3), 4.6)} fill="#111113" stroke={INK} strokeWidth={LD} />
      <ChainRun front={[60, -38 + bob]} fr={3.6} rear={axle} rr={9.6} />

      {/* ================= wheels ================= */}
      {rearWheel}
      {frontWheel}

      {/* ================= swingarm + hugger ================= */}
      <Panel d={`M${pivot[0] + 2} ${pivot[1] - 3.2} L${axle[0] + 1} ${axle[1] - 2.8} L${axle[0] - 3} ${axle[1] + 0.6} L${axle[0] + 1.5} ${axle[1] + 2.8} L${pivot[0] + 1} ${pivot[1] + 3} Z`} fill={SATIN} shade={BLACK_SH} sh={[0, -1.3]} rimW={[0, 0.7]} />
      <rect x={-3.4} y={-RR - 2.4} width={7} height={4.8} rx={1.2} fill={METAL} stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-RR} r={1.5} fill="#A6AAB0" stroke={INK} strokeWidth={0.6} />
      <Panel d={arcBand(axle, RR + 1.4, RR + 4.4, -128, -66, 0.6, 1.6)} fill={BLACK} shade={BLACK_SH} sh={[0.5, -1]} />

      {/* ================= sprung body ================= */}
      <g transform={B}>
        {/* subframe, grab rail, pillion peg */}
        <Rod pts={[[54, -66], [24, -74], [-8, -78.5]]} w={2.6} fill={SATIN} />
        <Rod pts={[[24, -73], [-9, -79.5], [-12, -82]]} w={1.8} fill="#202125" hi="#4E5158" />
        <Rod pts={[[30, -66], [18, -50], [15, -43]]} w={2.2} fill={SATIN} />
        <Footpeg at={[13, -43]} len={7} />

        {/* plate hanger + plate + near indicator */}
        <Panel d="M-8 -79 C-18 -77 -26 -73 -31 -66 L-37.6 -54 L-34.2 -53 L-27.6 -64 C-22 -71 -14 -74.5 -8 -75.4 Z" fill={BLACK} shade={BLACK_SH} sh={[0.6, -0.8]} />
        <PlateEdge x={-37.5} y={-54} h={14} tilt={22} />
        <rect x={-34.4} y={-58.4} width={2.4} height={1.8} fill="#FFF6D8" stroke={INK} strokeWidth={0.4} transform="rotate(22 -33 -57.5)" />
        <Indicator x={-30} y={-70.4} on={lights.right} stalkTo={[-23, -72]} r={2} />

        {/* small round LED tail lamp under the seat end */}
        <path d="M-6 -79 L-12.6 -80.8 L-12.6 -77.2 L-6 -76.6 Z" fill={BLACK} stroke={INK} strokeWidth={LD} />
        <TailGlow x={-14} y={-79} brake={lights.brake} r={2} />
        <ellipse cx={-13.6} cy={-79} rx={1.3} ry={2.6} fill={tailFill(lights.brake)} stroke={INK} strokeWidth={LD} />

        {/* twin shock (near) */}
        <CoilShock a={[18, -72]} b={[6, -40]} spring={CHROME} body="#1C1D20" coils={9} />

        {/* frame: cradle downtube + rear loop */}
        <Rod pts={[[109, -88], [105, -70], [102, -52], [100, -30]]} w={3.2} fill={SATIN} />
        <Rod pts={[[60, -74], [57, -60], [55, -44]]} w={3.4} fill={SATIN} />
        <circle cx={pivot[0]} cy={-42} r={2.2} fill={METAL} stroke={INK} strokeWidth={LD} />

        {/* ---- vertical air-cooled single with bright-cut fins ---- */}
        <g transform="translate(83 -48) rotate(4)">
          <path d="M-10 0 L-10 -24 L10 -24 L10 0 Z" fill="#202226" stroke={INK} strokeWidth={LD} />
          {[-2.2, -4.7, -7.2, -9.7, -12.2, -14.7, -17.2, -19.7].map((y) => (
            <g key={y}>
              <rect x={-12.2} y={y - 0.95} width={24.4} height={1.8} rx={0.5} fill="#2C2E33" stroke={INK} strokeWidth={0.4} />
              <path d={`M-11.6 ${y - 0.7} L11.6 ${y - 0.7}`} stroke={FIN} strokeWidth={0.5} />
            </g>
          ))}
          <Panel d="M-12.4 -22 L12.4 -22 L12.6 -27 Q12 -29.4 8 -29.4 L-8 -29.4 Q-12 -29.4 -12.6 -27 Z" fill="#2E3035" shade="#141517" sh={[1.2, -1.4]} rimW={[0, 0.6]} />
          <path d="M-11.8 -24.4 L11.8 -24.4 M-11.8 -26.8 L11.8 -26.8" stroke={FIN} strokeWidth={0.5} />
        </g>
        {/* throttle body / air box snout behind the cylinder */}
        <Panel d="M62 -70 L72 -70 L73 -62 L62 -61 Q59.6 -65.6 62 -70 Z" fill={METAL} shade="#1A1B1E" sh={[0.8, -0.8]} stroke={LD + 0.2} />
        {/* crankcase + gearbox */}
        <Panel
          d="M53 -48 C56 -52 63 -52 70 -50.4 L98 -49 C103 -47 105 -40 104 -33 C103 -26 98 -22.4 90 -22.4 L65 -22.4 C57 -22.4 52.4 -27 52.4 -34 Z"
          fill={ENG}
          shade="#131416"
          sh={[2, -2.4]}
        />
        {/* bright round clutch cover (blank badge) */}
        <Panel d="M70 -44.6 A9 8.6 0 1 1 69.9 -44.6 Z" fill="#B9BEC5" shade="#7B8087" sh={[1.2, -1.4]} stroke={LD + 0.3}>
          <circle cx={70} cy={-36} r={5.2} fill="#D9DDE2" />
        </Panel>
        <circle cx={70} cy={-36} r={5.2} fill="none" stroke={INK} strokeWidth={LD} />
        <path d="M66 -38.4 Q70 -40.4 74 -38.4" stroke={RIM} strokeWidth={0.6} fill="none" />
        <Panel d="M84 -46 Q96 -47 99 -39 Q100 -31 92 -28 L84 -28 Q80.4 -36 84 -46 Z" fill="#303237" shade={false} stroke={LD + 0.2} />
        <Panel d="M56 -46 Q62 -48 64 -44 L63.8 -33 Q60 -28 56 -30 Q53.6 -36 56 -46 Z" fill="#27292D" shade={false} stroke={LD + 0.2} />
        <Cable d="M98 -66 Q104 -74 106 -86" />

        {/* exhaust: header round the front of the engine into a short upswept muffler */}
        <Rod pts={[[92, -66], [101, -60], [104.6, -46], [103, -30], [96, -22.6], [72, -21], [50, -25]]} w={3.6} fill="#25262A" hi="#5E626A" />
        <Panel d="M-11 -53.4 L20 -42.2 Q40 -35 50.6 -30.4 L51 -25 Q48.6 -21 44 -22.4 L20 -31 L-11.6 -42.6 Q-14 -44.6 -14 -48 Q-13.6 -52.4 -11 -53.4 Z" fill="#1F2023" shade={BLACK_SH} sh={[1, -2]} />
        <Panel d="M-4 -49 L26 -38.6 L25 -34 L-4.6 -44.4 Z" fill="#2C2E32" shade={false} rimW={[0, 0.5]} stroke={LD} />
        <ellipse cx={-13.4} cy={-48} rx={1.5} ry={5.2} fill="#55595F" stroke={INK} strokeWidth={LD} transform="rotate(20 -13.4 -48)" />
        <ellipse cx={-13.4} cy={-48} rx={0.6} ry={2.6} fill={INK} transform="rotate(20 -13.4 -48)" />

        {/* side cover with yellow outline accent */}
        <Panel d="M24 -70.8 L59 -73 Q62 -73 61.6 -70 L60 -58.4 Q59.4 -55 55.6 -55 L33 -55 Q28 -55 25.6 -59 L22.6 -65.4 Q21.4 -70 24 -70.8 Z" fill={BLACK} shade={BLACK_SH} sh={[1.2, -1.6]} />
        <path d="M30 -67.6 L55.6 -69.4 L54.4 -59 L34.4 -59 Q31 -59 29.6 -62.4 Z" fill="none" stroke={YEL} strokeWidth={0.9} strokeLinejoin="round" />

        {/* chunky tank with yellow panel */}
        <Panel
          d="M109 -78 C110.4 -86 107.6 -93 101 -96.4 C93 -99.6 79 -99.6 69 -96.6 C62 -94.4 58 -90 56.4 -84.6 L56.4 -78.4 C62 -75.4 72 -74 84 -73.6 L107 -74 Z"
          fill={BLACK}
          shade={BLACK_SH}
          sh={[3.4, -4]}
          rimW={[-1, 1.1]}
        >
          <path d="M60 -88 C66 -94 80 -96.4 96 -95.4 C101 -95 104 -93 105.6 -90 C96 -91.6 84 -91.4 72 -89 C66 -87.6 62 -86 60 -84 Z" fill={YEL} />
          <path d="M60 -84 C62 -86 66 -87.6 72 -89 C84 -91.4 96 -91.6 105.6 -90" fill="none" stroke={YEL_SH} strokeWidth={0.8} />
          <path d="M66 -95 C76 -98.4 88 -98.6 98 -97" fill="none" stroke={GLOSS} strokeWidth={1.6} strokeLinecap="round" />
        </Panel>
        {/* rubber knee pad + filler cap */}
        <path d="M63 -83 C68 -85 76 -85.4 82 -84 L81 -78.4 C74 -77.6 67 -78 63.4 -79 Z" fill="#232427" stroke={INK} strokeWidth={LD} />
        <rect x={86} y={-100.6} width={8} height={2} rx={1} fill={CHROME} stroke={INK} strokeWidth={0.4} />

        {/* ribbed flat seat */}
        <Panel
          d="M58 -84 C54 -83.6 50 -83 44 -83 C30 -83.4 18 -86 6 -87.4 C-2 -88.2 -9 -88.4 -12.4 -87 Q-14.6 -85 -13.6 -81.6 L-12.4 -79.6 C-4 -78.6 6 -78 16 -77.4 L54 -76.4 Q58.4 -78 58 -84 Z"
          fill="#1A1B1E"
          shade={BLACK_SH}
          sh={[1.2, -1.8]}
          rimW={[-0.5, 0.8]}
        />
        {[50, 44, 38, 32, 26, 20, 14, 8, 2, -4].map((x) => (
          <path key={x} d={`M${x} ${-83.6 - (x < 44 ? (44 - x) * 0.07 : 0)} L${x - 0.6} ${-80.4 - (x < 44 ? (44 - x) * 0.04 : 0)}`} stroke="#34363B" strokeWidth={0.6} strokeLinecap="round" />
        ))}

        {/* rider peg + brake lever */}
        <Footpeg at={[54, -36]} hanger={[58, -43]} len={9} />
        <Line d="M57 -32.6 L68 -29.4" w={1.3} c={INK} />

        {/* ---- front end, sprung ---- */}
        {/* chrome fork tops above the bottom yoke, yokes */}
        <Panel d={tube(fp(56), fp(81), 4, 4, false)} fill={CHROME} shade="#8A9097" sh={[1.6, 0.6]} rim="#FFFFFF" rimW={[-0.5, -0.2]} ht={false} />
        <Panel d={tube(fp(57, -7), fp(57, 3.6), 3.4, 3.4, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
        <Panel d={tube(fp(80, -8), fp(80, 3.4), 3, 3, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
      </g>

      {/* fork: black sliders (unsprung) + gaiters, short sporty fender */}
      <Panel d={tube(fp(-2.4, 0.4), fp(30 + bob * 0.9), 5.6, 5, true)} fill="#1C1D20" shade={false} rim="#4A4E55" rimW={[-0.5, -0.2]} />
      <circle cx={FA[0]} cy={FA[1]} r={1.6} fill="#A6AAB0" stroke={INK} strokeWidth={0.6} />
      <rect x={fp(20, 2.6)[0] - 0.9} y={fp(20, 2.6)[1] - 2.4} width={1.8} height={4.8} rx={0.6} fill="#E0892A" stroke={INK} strokeWidth={0.4} transform={`rotate(${S.rake} ${fp(20, 2.6)[0]} ${fp(20, 2.6)[1]})`} />
      <Panel d={arcBand(FA, FR + 2.2, FR + 5, -140, -50, 0.6, 1.8)} fill={BLACK} shade={BLACK_SH} sh={[0.5, -1]} rimW={[0, 0.8]} />
      <Line d={`M${pol(FA, FR + 3.6, -118).join(' ')} L${fp(16, 2.6).join(' ')}`} w={1.4} c={SATIN} />
      <Cable d={`M${fp(12, -2.6).join(' ')} Q${fp(40, -7).join(' ')} ${fp(70, -6).join(' ')}`} />

      <g transform={B}>
        <Gaiter a={fp(29 - bob * 0.1)} b={fp(56)} w={5.6} rings={8} />

        {/* headlamp brackets, near indicator */}
        <Line d={`M${fp(70, 2.4).join(' ')} L${hl[0] - 6} ${hl[1] - 4}`} w={1.8} />
        <Line d={`M${fp(60, 2.4).join(' ')} L${hl[0] - 5} ${hl[1] + 4}`} w={1.8} />
        <Indicator x={hl[0] - 7} y={hl[1] + 10.6} on={lights.right} stalkTo={[hl[0] - 11, hl[1] + 8]} r={2} />

        {/* round headlamp: black bucket, bright bezel ring, LED lens */}
        {lights.head ? <Glow cx={hl[0] + 10} cy={hl[1]} r={26} color="#FFF3C4" o={0.55} /> : null}
        <Panel
          d={`M${hl[0] + 3} ${hl[1] - 9.6} L${hl[0] - 3.4} ${hl[1] - 9.6} A9.6 9.6 0 0 0 ${hl[0] - 3.4} ${hl[1] + 9.6} L${hl[0] + 3} ${hl[1] + 9.6} Z`}
          fill={BLACK}
          shade={BLACK_SH}
          sh={[1.8, -2.2]}
        />
        <ellipse cx={hl[0] + 3.4} cy={hl[1]} rx={4.4} ry={10} fill={CHROME} stroke={INK} strokeWidth={LW} />
        <ellipse cx={hl[0] + 3.8} cy={hl[1]} rx={3.2} ry={8.4} fill={lights.head ? '#FFF7DD' : '#3A4049'} stroke={INK} strokeWidth={0.6} />
        <path d={`M${hl[0] + 3.9} ${hl[1] - 6} L${hl[0] + 3.9} ${hl[1] + 6}`} stroke={lights.head ? '#FFFFFF' : '#9AA6B4'} strokeWidth={0.8} strokeLinecap="round" />
        <path d={`M${hl[0] + 2.6} ${hl[1] - 6.6} Q${hl[0] + 4.8} ${hl[1] - 7.2} ${hl[0] + 5.8} ${hl[1] - 4.6}`} stroke={RIM} strokeWidth={0.6} fill="none" strokeLinecap="round" />

        {/* single round instrument pod */}
        <g transform={`translate(${fp(84, 1)[0]} ${fp(84, 1)[1] - 2}) rotate(-30)`}>
          <Panel d="M-4.4 2 L-4.4 -2.6 Q-4.4 -4.8 -2.2 -4.8 L2.2 -4.8 Q4.4 -4.8 4.4 -2.6 L4.4 2 Z" fill={SATIN} shade={false} rimW={[0.5, 0.5]} stroke={LD + 0.3} />
          <path d="M-3 -3.8 L3 -3.8" stroke={CHROME} strokeWidth={0.7} strokeLinecap="round" />
        </g>

        {/* tubular bar, switchgear, grip, lever, mirror */}
        <Rod pts={[fp(81, -1), [grip[0] + 13, grip[1] - 4.6], [grip[0] + 4, grip[1]]]} w={2.4} fill={SATIN} />
        <path d={tube([grip[0] + 4, grip[1]], [grip[0] - 4, grip[1] + 0.4], 3.8, 3.8)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <rect x={grip[0] + 3.6} y={grip[1] - 2.8} width={3.6} height={4.6} rx={1} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <Line d={`M${grip[0] + 5} ${grip[1] + 0.6} Q${grip[0] + 9} ${grip[1] + 2.6} ${grip[0] + 12} ${grip[1] + 3}`} w={1.3} c="#4C4F55" />
        <Cable d={`M${grip[0] + 6} ${grip[1] + 2} Q${grip[0] + 12} ${grip[1] + 14} ${fp(62, -5)[0]} ${fp(62, -5)[1]}`} />
        <Mirror base={[grip[0] + 5, grip[1] - 1.6]} head={[grip[0] + 6, grip[1] - 22]} shape="rect" fill="#1A1B1E" />
      </g>
    </g>
  );
};
