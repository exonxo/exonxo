import React from 'react';
import {BIKE} from '../geometry';
import {f, Glow, INK, LD, Line, LW, P, Panel, RIM, tube} from '../ink';
import {arcBand, ArtProps, Bolts, BrakeHose, Cable, ChainRun, CoilShock, Footpeg, forkFrame, Gaiter, Indicator, Mirror, PlateEdge, pol, Rod, Seam, TailGlow, tailFill} from './common';

/**
 * Newbie's red Hunter 350 (compact retro roadster), right side, facing right. No badges / text, blank plate.
 *
 * Published spec: length 2,055 mm · wheelbase 1,370 mm · seat 790 mm · height 1,070 mm without mirrors · 25° head angle ·
 * 110/70-17 front, 140/70-17 rear on black cast wheels · 41 mm fork · twin shocks · 300 mm front / 270 mm rear disc ·
 * 349 cc air/oil-cooled upright single.
 * What sets it apart from the cb350rs: shorter, lower and tail-up; equal 17" wheels with ten slim spokes in five pairs;
 * a teardrop tank that peaks at the front and runs down to the seat, red over a black lower section that sweeps up into
 * the knee recess; a one-piece seat scooped for the rider with a step up to the pillion; a stubby fat black silencer that
 * ends level with the axle; a thin-ringed halogen lamp; a big round dial with a small navigation pod beside it; round mirrors.
 */
const S = BIKE.hunter350;
const WB = S.wheelbase;
const RR = S.rearR;
const FR = S.frontR;
const FA: P = [WB, -FR];
const fp = forkFrame(FA, S.rake);

const RED = '#D0211C';
const RED_SH = '#8A0F10';
const RED_HI = '#FF7A66';
const BLACK = '#1B1C1F';
const BLACK_SH = '#08080A';
const GLOSS = '#6A6F77';
const SATIN = '#2A2C30';
const METAL = '#34373C';
const ENG = '#25272B';
const FIN = '#A7ACB3';
const CHROME = '#DADDE1';

const TANK = 'M107 -76.4 C109 -82 108.2 -88 104 -92.2 C98.4 -97.6 88 -98.8 79 -96.4 C69 -93.8 60 -88.4 51 -83 L50 -79.4 C58 -77.4 66 -75.8 74 -74.8 C86 -73.4 97 -73.6 107 -76.4 Z';
const SEAT = 'M56.6 -84 C52.6 -81.6 46 -80 38 -80 C30 -80 24.4 -81.2 20 -84 C16.4 -86.4 11.6 -87.2 4 -87.6 C-3 -88 -9.6 -89 -13.6 -89 Q-17.2 -88.4 -16.6 -85 L-14.6 -82.2 C-6 -80.6 4 -79.2 14 -77.8 L54 -75.4 Q58.2 -77.4 56.6 -84 Z';
/** where the red stops and the black lower section starts, front to back */
const SPLIT = 'M107.4 -84.1 C102 -83.6 94 -83.2 87 -84 C82 -84.8 79.6 -87.6 74 -88.2 C67 -88.6 59 -85 51.4 -81.9';
/** the black lower section as its own piece: inside of the join line, down to the tank's edge */
const LOWER = 'M107.9 -84.1 C102 -83.6 94 -83.2 87 -84 C82 -84.8 79.6 -87.6 74 -88.2 C67 -88.6 59 -85 50.6 -81.7 L50 -79.4 C58 -77.4 66 -75.8 74 -74.8 C86 -73.4 97 -73.6 107 -76.4 C108 -79 108.2 -81.6 107.9 -84.1 Z';
/** Catmull-Rom samples, so a bent pipe is a curve and not a polygon */
const bend = (p: P[], n = 6): P[] => p.slice(0, -1).flatMap((b, i): P[] => {
  const a = p[Math.max(0, i - 1)], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
  return Array.from({length: n}, (_, k): P => {
    const t = k / n;
    const q = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
    return [q(0), q(1)];
  });
}).concat([p[p.length - 1]]);

export const Hunter350Art: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel, detail = 'full'}) => {
  const fine = detail === 'full';
  const B = `translate(0 ${bob})`;
  const pivot: P = [51, -41 + bob];
  const axle: P = [0, -RR];
  const hl: P = fp(59, 12); // ≈ (123, −88)
  const grip: P = S.pose.hand;
  const pod: P = [fp(84, 1.4)[0], fp(84, 1.4)[1] - 2.4];
  return (
    <g>
      {/* ================= far side ================= */}
      <g transform={B}>
        <Indicator x={-27} y={-71} on={lights.left} far r={1.8} />
        <Indicator x={fp(50, 5)[0]} y={fp(50, 5)[1]} on={lights.left} far r={1.8} />
        <Mirror base={[grip[0] + 5, grip[1] - 2]} head={[grip[0] + 9, grip[1] - 21]} shape="round" far />
        <path d={tube(fp(36, -3), fp(78, -3), 4.4)} fill="#111113" stroke={INK} strokeWidth={LD} />
        <CoilShock a={[12, -72]} b={[2, -39]} spring="#55595F" body="#141416" />
        <Footpeg at={[48, -33]} len={7} rubber="#0E0E10" plate="#1A1B1E" />
      </g>
      <path d={tube(fp(3, -3), fp(28 + bob * 0.9, -3), 4.6)} fill="#111113" stroke={INK} strokeWidth={LD} />
      <ChainRun front={[58, -37 + bob]} fr={3.6} rear={axle} rr={9.2} />
      <path d="M4 -44.6 L45 -45.6 L45.6 -42.4 L4 -41.4 Z" fill="#141517" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />

      {/* ================= wheels: plain black alloys ================= */}
      {rearWheel}
      {frontWheel}

      {/* ================= swingarm ================= */}
      <Panel d={`M${pivot[0] + 2} ${pivot[1] - 3.4} L${axle[0] + 1} ${axle[1] - 3} L${axle[0] - 3.4} ${axle[1] + 0.6} L${axle[0] + 1.5} ${axle[1] + 3} L${pivot[0] + 1} ${pivot[1] + 3.2} Z`} fill={SATIN} shade={BLACK_SH} sh={[0, -1.3]} rimW={[0, 0.7]} />
      <rect x={-3.4} y={-RR - 2.4} width={7} height={4.8} rx={1.2} fill={METAL} stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-RR} r={1.6} fill="#C4C9CF" stroke={INK} strokeWidth={0.6} />
      <path d={tube([62, -23 + bob], [40, -18.6], 2)} fill={SATIN} stroke={INK} strokeWidth={LD} />
      {fine ? (
        <g>
          <Line d={`M${pivot[0] - 4} ${pivot[1] + 0.2} L${axle[0] + 6} ${axle[1] + 0.2}`} c="#4A4E55" w={0.5} />
          <path d={`M6 ${-RR - 1.4} v2.8 M8 ${-RR - 1.5} v2.6 M10 ${-RR - 1.6} v2.8`} stroke="#8C9095" strokeWidth={0.4} strokeLinecap="round" />
          <BrakeHose d={`M9 ${-RR + 8} Q20 ${-RR + 3} 29 -38 L45 ${-42.6 + bob}`} />
        </g>
      ) : null}

      {/* ================= sprung body ================= */}
      <g transform={B}>
        {/* inner rear mudguard, battery box and backing behind the cylinder: no daylight through the middle */}
        <Panel d={`M55 -70 L24 -76 L-8 -81.4 Q-13 -78 -18 -67 L${f(pol([0, -RR], RR + 5.6, -116))} A${RR + 5.6} ${RR + 5.6} 0 0 1 ${f(pol([0, -RR], RR + 5.6, -22))} L55 -40 Z`} fill="#121316" shade={false} rim="#34373D" rimW={[0.5, 0.7]} stroke={LD + 0.2} />
        <path d={`M${f(pol([0, -RR], RR + 7.4, -106))} A${RR + 7.4} ${RR + 7.4} 0 0 1 ${f(pol([0, -RR], RR + 7.4, -36))}`} fill="none" stroke="#2C2F34" strokeWidth={0.7} strokeLinecap="round" />
        <path d="M53 -78 L78 -76 L78 -45 L53 -40 Z" fill="#121316" />
        <path d="M58 -79 L8 -82 L4 -78 L30 -68 L58 -66 Z" fill="#121316" />
        <Panel d="M31 -58 L52 -58 L51.6 -46.6 Q51 -44.6 49 -44.6 L34 -45 Q31.4 -45.4 31.2 -47.6 Z" fill="#24262A" shade="#0E0F11" sh={[0.8, -1]} rim="#565A61" rimW={[-0.3, 0.5]} stroke={LD + 0.2} />
        <path d="M39 -58 L38.6 -45" stroke={INK} strokeWidth={1.9} /><path d="M39 -57.6 L38.6 -45.4" stroke="#3E4147" strokeWidth={1} />
        {/* subframe kicking up to the tail, grab handle, pillion hanger */}
        <Rod pts={[[54, -68], [26, -75], [-10, -82]]} w={2.6} fill={SATIN} />
        <Rod pts={[[16, -78.6], [-8, -83.6], [-13, -86]]} w={1.7} fill="#202125" hi="#4E5158" />
        <Rod pts={[[30, -66], [18, -50], [14, -42]]} w={2.2} fill={SATIN} />
        <Footpeg at={[12, -42]} len={7} />

        {/* short tail: fender blade, plate hanger, near indicator */}
        <Panel d="M-7 -82.4 C-16 -82 -23 -79 -27.6 -72.4 L-36 -57 L-32.8 -55.6 L-24.4 -69.6 C-20 -75.6 -14 -78 -7 -78.4 Z" fill={BLACK} shade={BLACK_SH} sh={[0.6, -0.8]} />
        <PlateEdge x={-35.6} y={-55.4} h={13} tilt={24} />
        <rect x={-32.4} y={-60} width={2.4} height={1.8} fill="#FFF6D8" stroke={INK} strokeWidth={0.4} transform="rotate(24 -31 -59)" />
        <Indicator x={-24.6} y={-71} on={lights.right} stalkTo={[-20.6, -74]} r={2} />
        {/* round tail lamp close under the seat's end */}
        <path d="M-9 -84.6 L-16 -85.6 L-16 -79.4 L-9 -79.6 Z" fill={BLACK} stroke={INK} strokeWidth={LD} />
        <TailGlow x={-17.6} y={-82.4} brake={lights.brake} r={2.2} />
        <ellipse cx={-17} cy={-82.4} rx={1.5} ry={3.2} fill={tailFill(lights.brake)} stroke={INK} strokeWidth={LD} />
        <path d="M-17.4 -84.2 L-17.4 -80.8" stroke={lights.brake ? '#FFC2B8' : '#D0544A'} strokeWidth={0.45} strokeLinecap="round" />
        {fine ? <Bolts at={[[-19, -78.6], [-30, -63.6]]} r={0.5} /> : null}

        {/* twin shock (near): black body, grey springs */}
        <CoilShock a={[15, -73]} b={[4, -39]} spring="#8C9197" body="#141518" coils={9} />

        {/* frame: downtube, rear loop, pivot */}
        <Rod pts={[[105, -88], [101, -70], [99, -52], [97.6, -30]]} w={3.4} fill={SATIN} />
        <Rod pts={[[58, -76], [55, -60], [53.4, -43]]} w={3.4} fill={SATIN} />
        <circle cx={pivot[0]} cy={-41} r={2.2} fill={METAL} stroke={INK} strokeWidth={LD} />
        <path d="M56 -80 L104 -78 L101 -68 L73 -67 L72 -59 L58 -58 Z" fill="#131416" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <path d="M74 -72.4 L99 -71.6 M74 -70 L97 -69.4" stroke="#2E3035" strokeWidth={0.6} strokeLinecap="round" />

        {/* ---- upright finned single, all black with thin bright fin edges ---- */}
        <g transform="translate(81 -47) rotate(2)">
          <path d="M-9.6 0 L-9.6 -23 L9.6 -23 L9.6 0 Z" fill="#1B1C1F" stroke={INK} strokeWidth={LD} />
          {[-2, -4.8, -7.6, -10.4, -13.2, -16].map((y) => (
            <g key={y}>
              <rect x={-12} y={y - 1} width={24} height={2} rx={0.9} fill="#24262A" stroke={INK} strokeWidth={0.4} />
              <path d={`M-11.2 ${y - 0.7} L11.2 ${y - 0.7}`} stroke={FIN} strokeWidth={0.45} />
            </g>
          ))}
          {/* rounded rocker box */}
          <Panel d="M-11.6 -17.6 L11.6 -17.6 L12 -22.8 Q11.4 -27.4 5 -28 L-4 -28 Q-11 -27.4 -12 -22.8 Z" fill="#2A2C30" shade="#111214" sh={[1.4, -1.6]} rimW={[-0.3, 0.7]} rim="#9A9FA6" />
          <path d="M-11 -20.2 L11 -20.2" stroke={FIN} strokeWidth={0.45} />
          <ellipse cx={0.4} cy={-24} rx={5.6} ry={2.2} fill="#1D1F22" stroke={INK} strokeWidth={0.4} />
        </g>
        {fine ? (
          <g>
            <Bolts at={[[70.6, -70], [91.6, -69.2], [77, -71], [86, -70.8]]} r={0.55} />
            <path d="M88.6 -63.6 Q93.6 -67.4 92 -75" fill="none" stroke={INK} strokeWidth={1.9} strokeLinecap="round" />
            <path d="M88.6 -63.6 Q93.6 -67.4 92 -75" fill="none" stroke="#2B2D31" strokeWidth={0.9} strokeLinecap="round" />
            <circle cx={88.4} cy={-63.4} r={1.1} fill="#D9DCE0" stroke={INK} strokeWidth={0.4} />
          </g>
        ) : null}
        {/* throttle body */}
        <Panel d="M60 -69 L70 -69 L71 -61.4 L60 -60.4 Q57.8 -64.8 60 -69 Z" fill={METAL} shade="#1A1B1E" sh={[0.8, -0.8]} stroke={LD + 0.2} />
        {/* crankcase + gearbox: one rounded black mass, oval cover with a thin polished rim */}
        <Panel d="M51.6 -46 C55 -50.6 62 -51 69 -49.6 L95 -48.4 C101 -46.6 103 -39 101.6 -32 C100 -25 95.6 -21.6 87.6 -21.6 L64 -21.6 C56 -21.6 51 -26 51 -33 Z" fill={ENG} shade="#0F1012" sh={[2, -2.4]} />
        <Panel d="M66 -45.4 Q80 -47.6 93 -44.8 Q99.4 -42 98.8 -34.6 Q97 -26.4 88 -25.2 L70 -25.2 Q60.4 -26.4 60 -35 Q60.4 -43.4 66 -45.4 Z" fill="#1E1F23" shade="#0C0D0F" sh={[1.4, -1.6]} rim="#A9AEB5" rimW={[-0.4, 0.6]} stroke={LD + 0.3} />
        <circle cx={72} cy={-35.6} r={8} fill="#2B2D32" stroke={INK} strokeWidth={LD + 0.1} />
        <path d="M65.8 -39.6 A7.4 7.4 0 0 1 77.4 -40.6" fill="none" stroke="#A9AEB5" strokeWidth={0.7} strokeLinecap="round" />
        <circle cx={72} cy={-35.6} r={4.4} fill="#17181A" stroke={INK} strokeWidth={LD} />
        <circle cx={91} cy={-36} r={4.6} fill="#2B2D32" stroke={INK} strokeWidth={LD} />
        <path d="M87.6 -38.4 A4 4 0 0 1 93.6 -39" fill="none" stroke="#8C9095" strokeWidth={0.5} strokeLinecap="round" />
        <Panel d="M54 -45 Q58.6 -46.4 60 -42 L59.4 -32 Q57 -28 54 -29.6 Q52 -36 54 -45 Z" fill="#202226" shade={false} stroke={LD + 0.2} />
        {fine ? (
          <g>
            <Bolts at={[[65.6, -42.8], [81, -44.4], [95.4, -41.4], [96, -31.6], [83, -27.4], [68, -27.6], [61.8, -35], [55.8, -42.6], [56, -31.6]]} r={0.5} c={FIN} />
            <Seam d="M60 -49.6 L58.6 -45.8 M80 -24.4 L80 -22" w={0.5} hi="#4A4E55" />
            <circle cx={82.4} cy={-29.6} r={1.5} fill="#B87A2C" stroke={INK} strokeWidth={0.5} />
            <path d="M81.6 -30.2 L82.6 -30.5" stroke="#F1DC93" strokeWidth={0.4} strokeLinecap="round" />
            <path d="M89.2 -36 h3.6" stroke="#5E636A" strokeWidth={0.5} />
          </g>
        ) : null}

        {/* exhaust: header round the front, low run, stubby fat silencer kicked up to the axle line */}
        <Rod pts={bend([[89, -63], [97, -59], [101.8, -47], [101, -32], [92, -21.4], [70, -19.4], [50, -22]])} w={3.7} fill="#1D1E21" hi="#6A6F77" />
        <Panel d="M4.4 -46.4 Q1.8 -46 1 -43 L-0.4 -36 Q-0.4 -33.4 2 -32.8 L34 -20.8 Q42 -18 48.6 -18.2 L52.6 -18.6 L52.8 -25.6 Q48 -27 44 -29.6 L13 -44.6 Q8.4 -46.6 4.4 -46.4 Z" fill="#1C1D20" shade={BLACK_SH} sh={[1, -2.2]} rim="#A9AEB5" rimW={[-0.3, 0.6]} />
        <Panel d="M4.4 -46.4 Q1.8 -46 1 -43 L-0.4 -36 Q-0.4 -33.4 2 -32.8 L5.2 -31.6 L9.4 -46 Q6.6 -46.6 4.4 -46.4 Z" fill="#3A3D43" shade="#191A1D" sh={[0.6, -1.4]} rim="#A9AEB5" rimW={[-0.2, 0.5]} stroke={LD + 0.2} />
        <ellipse cx={1.6} cy={-39.4} rx={1.2} ry={3.2} fill="#08090A" stroke="#8C9197" strokeWidth={0.5} transform="rotate(14 1.6 -39.4)" />
        <Panel d="M16.4 -40.8 L40.4 -29.2 Q42.4 -28 41.8 -26.4 L41 -24.4 Q40 -23 38.2 -23.8 L14.4 -33.2 Q12.8 -34 13.2 -35.6 L14 -39.6 Q14.6 -41.6 16.4 -40.8 Z" fill="#2B2D31" shade="#141517" sh={[0.3, -1]} rimW={[-0.2, 0.5]} rim="#8C9197" stroke={LD + 0.2} />
        <path d="M19.4 -37 L37 -28.4" stroke="#5B5F66" strokeWidth={0.7} strokeLinecap="round" />
        <Bolts at={[[16, -37.6], [39, -26]]} r={0.55} />
        <path d="M46.6 -28.2 L47.8 -18.6" stroke={INK} strokeWidth={2.2} strokeLinecap="round" /><path d="M46.6 -28 L47.7 -18.8" stroke="#8C9197" strokeWidth={1.2} strokeLinecap="round" />
        {fine ? <path d="M92.4 -64.2 L95.4 -61.2 M99.4 -52 L103 -52.8 M98.8 -36 L102.6 -35.4" stroke="#6A6F77" strokeWidth={0.5} strokeLinecap="round" /> : null}

        {/* black side panel: rounded triangle under the seat nose, one pressed crease, two louvres */}
        <Panel d="M29 -74.6 L57.6 -73.6 Q61 -73 60.4 -70 L56.6 -58 Q55.4 -54.8 52 -55.6 L42 -58.8 Q36 -61 32.4 -66 L27.4 -72 Q26.6 -74.4 29 -74.6 Z" fill="#26282C" shade="#0E0F11" sh={[1.4, -1.8]} rim="#A9AEB5" rimW={[-0.4, 0.7]} />
        <path d="M32.6 -71 L56 -70 L53 -59.4" fill="none" stroke="#5A5E66" strokeWidth={0.7} strokeLinecap="round" strokeLinejoin="round" />
        {fine ? <g><path d="M38.6 -67 L48.6 -66.6 M41.4 -63.8 L47.8 -63.4" stroke="#08090A" strokeWidth={1.1} strokeLinecap="round" /><path d="M38.8 -66.2 L48.4 -65.8 M41.6 -63 L47.6 -62.6" stroke="#4A4E55" strokeWidth={0.4} strokeLinecap="round" /><Bolts at={[[57, -70.8], [51.6, -58]]} r={0.55} /></g> : null}

        {/* teardrop tank: red over a black lower section that sweeps up into the knee recess */}
        <Panel d={TANK} fill={RED} shade={RED_SH} sh={[2.6, -3.2]} rim="#FFD9CF" rimW={[-0.9, 1]}>
          {/* gloss: soft band and a hard streak along the shoulder */}
          <path d="M64 -89.4 C76 -94.4 90 -95 103 -90.6" fill="none" stroke={RED_HI} strokeWidth={2.4} strokeLinecap="round" opacity={0.55} />
          <path d="M74 -94 C83 -96.6 93 -96.4 99.6 -92.8" fill="none" stroke="#FFF3EE" strokeWidth={1.1} strokeLinecap="round" />
        </Panel>
        <Panel d={LOWER} fill="#1F2024" shade={BLACK_SH} sh={[1, -2.4]} rim={false} stroke={LD}>
          {/* scooped recess with a lit lower lip */}
          <path d="M58.6 -83.8 C64 -87 70 -88.2 75.4 -87.4 C79 -85.4 78.6 -80.6 74.6 -78 C68 -77.4 62.6 -79 58.6 -83.8 Z" fill="#0F1012" stroke="#07080A" strokeWidth={0.5} />
          <path d="M77.6 -84.6 C78.2 -81.4 76.4 -79 74.6 -78 C68.6 -77.4 63.4 -78.8 59.6 -82.6" fill="none" stroke="#5A5E66" strokeWidth={0.6} strokeLinecap="round" />
          <path d="M88 -82.6 C94 -82 100 -82.4 107 -83.2" fill="none" stroke="#5A5F67" strokeWidth={0.8} strokeLinecap="round" />
        </Panel>
        <path d={TANK} fill="none" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
        <path d={SPLIT} fill="none" stroke="#08080A" strokeWidth={1.6} strokeLinecap="round" /><path d={SPLIT} fill="none" stroke="#EDEAE1" strokeWidth={0.75} strokeLinecap="round" />
        {/* flush filler cap */}
        <path d="M81.6 -96.6 L82.4 -98.8 Q87 -100 91 -98.8 L92 -97" fill="#8C9197" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        {fine ? <Seam d="M54 -78.6 C66 -75.6 82 -74.4 105 -77.2" w={0.45} hi="#4A4E55" /> : null}

        {/* one-piece seat: rider scoop, step, pillion */}
        <Panel d={SEAT} fill="#1D1E21" shade={BLACK_SH} sh={[1.2, -1.8]} rimW={[-0.5, 0.8]} />
        <path d="M21 -83 C18.4 -81 17.4 -79.6 17 -78" fill="none" stroke="#3A3D43" strokeWidth={0.7} strokeLinecap="round" />
        <path d="M52.6 -78.2 L22 -79.4 M14.6 -80.8 C6 -81.6 -4 -83 -13 -84.4" fill="none" stroke="#8A8E95" strokeWidth={0.45} strokeDasharray="1.1 0.8" />
        {fine ? <path d="M8 -86 l-0.6 3.4 M1 -86.4 l-0.6 3.4 M-6 -87 l-0.6 3.4" stroke="#33363B" strokeWidth={0.6} strokeLinecap="round" /> : null}

        {/* heel plate, rider peg, brake pedal, rear master cylinder */}
        <Panel d="M47 -44.6 L56 -45.6 L57 -37.6 L52.4 -32.6 L47.4 -33.6 Z" fill="#2B2D32" shade="#17181B" sh={[0.7, -0.9]} stroke={LD + 0.25} rim="#6A6F77" rimW={[-0.3, 0.5]} />
        <Footpeg at={[50, -36]} len={9} />
        <path d={tube([52.6, -32.8], [63, -29.6], 1.7, 1.4)} fill="#5B5F66" stroke={INK} strokeWidth={LD} />
        <path d={tube([61.4, -30.2], [65.6, -29], 2.4, 2.4)} fill="#26282C" stroke={INK} strokeWidth={LD} />
        {fine ? (
          <g>
            <Bolts at={[[49, -42.2], [54.6, -39.6]]} r={0.55} />
            <path d={tube([45.6, -46], [46.4, -39.6], 2.6, 2.2)} fill="#8E939A" stroke={INK} strokeWidth={LD} />
          </g>
        ) : null}

        {/* ---- front end, sprung ---- */}
        <Panel d={tube(fp(54), fp(79), 4, 4, false)} fill="#1D1E21" shade={false} rim="#8C9197" rimW={[-0.5, -0.2]} ht={false} />
        <Panel d={tube(fp(55, -7), fp(55, 3.6), 3.4, 3.4, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
        <Panel d={tube(fp(78, -8), fp(78, 3.4), 3, 3, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
      </g>

      {/* fork: black sliders (unsprung), short black mudguard */}
      <Panel d={tube(fp(-2.4, 0.4), fp(28 + bob * 0.9), 5.6, 5, true)} fill="#1E1F22" shade={false} rim="#8C9197" rimW={[-0.5, -0.2]} />
      <circle cx={FA[0]} cy={FA[1]} r={1.6} fill="#C4C9CF" stroke={INK} strokeWidth={0.6} />
      <rect x={fp(18, 2.6)[0] - 0.9} y={fp(18, 2.6)[1] - 2.4} width={1.8} height={4.8} rx={0.6} fill="#E0892A" stroke={INK} strokeWidth={0.4} transform={`rotate(${S.rake} ${fp(18, 2.6)[0]} ${fp(18, 2.6)[1]})`} />
      <Panel d={arcBand(FA, FR + 0.6, FR + 5.4, -148, -54, 0.8, 1.6)} fill={BLACK} shade={BLACK_SH} sh={[0.5, -1]} rimW={[0, 0.8]} />
      <Line d={`M${pol(FA, FR + 3, -120).join(' ')} L${fp(15, 2.6).join(' ')}`} w={1.5} c={SATIN} />
      <Cable d={`M${fp(12, -2.6).join(' ')} Q${fp(38, -7).join(' ')} ${fp(68, -6).join(' ')}`} />

      <g transform={B}>
        <Gaiter a={fp(27 - bob * 0.1)} b={fp(54)} w={5.8} rings={9} />
        {fine ? (
          <g>
            <Bolts at={[fp(55, 1.8), fp(55, -2.4), fp(78, 1.8), fp(78, -2.4)]} r={0.55} />
            <BrakeHose d={`M${f(fp(76, 5))} Q${f(fp(54, 7))} ${f(fp(32, 4.4))} L${f(fp(17, 3.4))} Q${f(fp(12, 1))} ${f(fp(10, -5))}`} />
          </g>
        ) : null}

        {/* lamp ears, near indicator */}
        <path d={`M${f(fp(70, 1))} L${hl[0] - 3} ${hl[1] - 4.6} L${hl[0] - 3} ${hl[1] + 4} L${f(fp(57, 1))} Z`} fill={SATIN} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <Indicator x={fp(49, 3)[0]} y={fp(49, 3)[1]} on={lights.right} stalkTo={fp(51, -1)} r={2} />

        {/* round halogen lamp: domed black bucket, thin chrome ring, glass bulging forward */}
        {lights.head ? <Glow cx={hl[0] + 10} cy={hl[1]} r={26} color="#FFF3C4" o={0.55} /> : null}
        <Panel d={`M${hl[0] + 3} ${hl[1] - 9.4} L${hl[0] - 1} ${hl[1] - 9.4} C${hl[0] - 9} ${hl[1] - 8.6} ${hl[0] - 11.4} ${hl[1] - 4} ${hl[0] - 11.4} ${hl[1]} C${hl[0] - 11.4} ${hl[1] + 4} ${hl[0] - 9} ${hl[1] + 8.6} ${hl[0] - 1} ${hl[1] + 9.4} L${hl[0] + 3} ${hl[1] + 9.4} Z`} fill={BLACK} shade={BLACK_SH} sh={[1.8, -2.2]} />
        <path d={`M${hl[0] - 7.6} ${hl[1] - 5.6} Q${hl[0] - 3.6} ${hl[1] - 8} ${hl[0] + 1.6} ${hl[1] - 8.2}`} fill="none" stroke={GLOSS} strokeWidth={0.8} strokeLinecap="round" />
        <path d={`M${hl[0] + 4} ${hl[1] - 8.6} Q${hl[0] + 9.6} ${hl[1]} ${hl[0] + 4} ${hl[1] + 8.6} Z`} fill={lights.head ? '#FFF1C4' : '#A9B6C2'} stroke={INK} strokeWidth={LD + 0.1} />
        <path d={`M${hl[0] + 5} ${hl[1] - 5.4} Q${hl[0] + 7.4} ${hl[1] - 2} ${hl[0] + 7} ${hl[1] + 1.4}`} fill="none" stroke="#FFFFFF" strokeWidth={0.7} strokeLinecap="round" />
        <rect x={hl[0] + 2.2} y={hl[1] - 9.8} width={2.6} height={19.6} rx={1.2} fill={CHROME} stroke={INK} strokeWidth={LD + 0.2} />
        <path d={`M${hl[0] + 3.2} ${hl[1] - 8.6} V${hl[1] - 1}`} stroke="#FFFFFF" strokeWidth={0.7} strokeLinecap="round" />

        {/* dials: big round pod, small navigation pod just ahead of it */}
        <g transform={`translate(${pod[0] + 4.8} ${pod[1] + 1}) rotate(-28)`}>
          <Panel d="M-2.8 2 L-2.8 -1.8 Q-2.8 -3.4 -1.2 -3.4 L1.2 -3.4 Q2.8 -3.4 2.8 -1.8 L2.8 2 Z" fill="#1B1C1F" shade={false} rimW={[0.4, 0.4]} stroke={LD + 0.2} />
        </g>
        <g transform={`translate(${pod[0]} ${pod[1]}) rotate(-28)`}>
          <Panel d="M-4.8 2.4 L-4.8 -2.4 Q-4.8 -4.8 -2.4 -4.8 L2.4 -4.8 Q4.8 -4.8 4.8 -2.4 L4.8 2.4 Z" fill={SATIN} shade={false} rimW={[0.5, 0.5]} stroke={LD + 0.3} />
          <path d="M-3.4 -3.8 L3.4 -3.8" stroke="#8C9197" strokeWidth={0.8} strokeLinecap="round" />
        </g>

        {/* tubular bar, switchgear, grip, lever, round mirror */}
        <Rod pts={[fp(79, -1), [grip[0] + 12, grip[1] - 3.6], [grip[0] + 4, grip[1]]]} w={2.4} fill={SATIN} hi="#5B5F66" />
        <path d={tube([grip[0] + 4, grip[1]], [grip[0] - 4, grip[1] + 0.4], 3.8, 3.8)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <rect x={grip[0] + 3.6} y={grip[1] - 2.8} width={3.6} height={4.6} rx={1} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <Line d={`M${grip[0] + 5} ${grip[1] + 0.6} Q${grip[0] + 9} ${grip[1] + 2.6} ${grip[0] + 12} ${grip[1] + 3}`} w={1.3} c="#4C4F55" />
        <Cable d={`M${grip[0] + 6} ${grip[1] + 2} Q${grip[0] + 11} ${grip[1] + 13} ${fp(60, -5)[0]} ${fp(60, -5)[1]}`} />
        {fine ? (
          <g>
            <path d={`M${grip[0] - 2.6} ${grip[1] - 1.3} v3 M${grip[0] - 1} ${grip[1] - 1.4} v3 M${grip[0] + 0.6} ${grip[1] - 1.5} v3 M${grip[0] + 2.2} ${grip[1] - 1.6} v3`} stroke="#3C3E43" strokeWidth={0.45} strokeLinecap="round" />
            <path d={`M${grip[0] + 6.8} ${grip[1] - 2.4} l5 0.5 l-0.3 -3.4 l-4.5 -0.4 Z`} fill="#26282C" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
            <circle cx={grip[0] + 5.2} cy={grip[1] - 0.8} r={0.6} fill="#C6392E" />
          </g>
        ) : null}
        <Mirror base={[grip[0] + 5, grip[1] - 1.6]} head={[grip[0] + 6, grip[1] - 20]} shape="round" fill="#1D1E21" size={1.05} />
        {fine ? <path d={`M${grip[0] + 5} ${grip[1] - 23.4} Q${grip[0] + 6} ${grip[1] - 24.4} ${grip[0] + 7} ${grip[1] - 22.6}`} stroke={RIM} strokeWidth={0.4} fill="none" /> : null}
      </g>
    </g>
  );
};
