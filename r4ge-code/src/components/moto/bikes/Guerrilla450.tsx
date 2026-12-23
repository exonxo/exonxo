import React from 'react';
import {BIKE} from '../geometry';
import {f, Glow, INK, LD, Line, P, Panel, RIM, tube} from '../ink';
import {arcBand, ArtProps, Bolts, BrakeHose, Cable, ChainRun, CoilShock, Footpeg, forkFrame, Gaiter, Indicator, Mirror, PlateEdge, pol, Rod, Seam, tailFill, TailGlow} from './common';
import {curve, on} from './ep08kit';

/**
 * The Weather Scientist's brown Guerrilla 450 (the bronze paint option), right side, facing right.
 * No badges / text, blank plate.
 *
 * Published spec (maker's pages and tech-spec sheet): wheelbase 1,440 mm · seat 780 mm · length 2,090 mm ·
 * height 1,125 mm · ground clearance 169 mm · 120/70 R17 front and 160/60 R17 rear tubeless on 17-inch cast wheels ·
 * 43 mm telescopic fork with gaiters, 140 mm travel · linkage monoshock, 150 mm · 310 mm front / 270 mm rear disc ·
 * 452 cc liquid-cooled single · 11-litre tank. Rake 21.8° and trail 91 mm are press figures (Cycle World, Cycle News),
 * not on the maker's own pages.
 * Sources: royalenfield.com/au/en/motorcycles/guerrilla-450, the maker's "guerrilla-450-tech-specs-english.pdf",
 * cycleworld.com/royal-enfield/guerrilla-450.
 *
 * Checked against the maker's own right-side product picture of the bronze bike (measured on a centimetre grid scaled
 * from the wheelbase): the long tank with a nearly flat top, the one-piece seat with a gentle step, bronze on the
 * tank, the slim side panel, the FRONT MUDGUARD and the pointed cowl under the pillion seat; stainless header under
 * the cases into a stubby faceted SILVER silencer; black engine with two round covers; fork gaiters; small round
 * lamp and one round dial; black plate-hanger arm; rear disc on this side, chain on the far side.
 * The real paint is a matt grey-brown: it is drawn a shade warmer so that it reads as the client's "brown".
 * The tank badge and the lettering on the side panel are left out, like every other badge.
 * Still by eye: the number of spoke pairs (the shared five-pair wheel is used), the far side, the engine cover contours.
 */
const S = BIKE.guerrilla450;
const WB = S.wheelbase;
const RR = S.rearR;
const FR = S.frontR;
const FA: P = [WB, -FR];
const fp = forkFrame(FA, S.rake);
/** fork-leg frame: the legs sit 1 cm behind the steering line through the axle */
const lp = (l: number, o = 0): P => fp(l, o - 1);

const BRONZE = '#7E6A58';
const BRONZE_SH = '#4A3D32';
const BRONZE_HI = '#B8A590';
const BLACK = '#1B1C1F';
const BLACK_SH = '#08080A';
const SATIN = '#2A2C30';
const METAL = '#34373C';
const ENG = '#25272B';
const PIPE = '#A89F8E';
const SILVER = '#B9BDC2';
const SILVER_SH = '#7B8189';

const TANK = 'M57.6 -79 C60 -83.4 66 -87.4 74 -90 C82 -92.6 92 -93.6 102 -93.2 C108 -93 113 -91 115.4 -87 C117 -83.6 116.6 -78 113.4 -73.4 C111 -71.2 106 -70.4 100 -70.2 L78 -69.2 C70 -69 62 -69.4 57.8 -70.4 Z';
const SEAT = 'M68.4 -86.6 C63 -82.6 56 -79.8 48 -79.4 C42 -79.2 36 -80.4 31 -83.4 C28 -85.6 26 -88.4 22 -89.6 C15 -90.4 6 -90.2 0.6 -89.8 Q-1.8 -89 -1.6 -86.4 L-0.6 -84.4 L22 -79 C28 -76 33 -73.6 40 -73.2 L58 -73 C60.6 -76 64 -81 68.4 -86.6 Z';

export const Guerrilla450Art: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel, detail = 'full'}) => {
  const fine = detail === 'full';
  const B = `translate(0 ${bob})`;
  const pivot: P = [58, -44 + bob];
  const axle: P = [0, -RR];
  const hl: P = [129.4, -89];
  const grip: P = S.pose.hand;
  const peg: P = S.pose.foot;
  const pod: P = [127.4, -103.2];
  // the stubby silencer: from the collector behind the peg up toward the axle
  const sa: P = [36, -30.6];
  const sb: P = [7, -46];
  return (
    <g>
      {/* ================= far side ================= */}
      <g transform={B}>
        <Indicator x={lp(52, 8)[0]} y={lp(52, 8)[1]} on={lights.left} far r={1.6} />
        <Mirror base={[grip[0] + 6, grip[1] - 1]} head={[grip[0] + 4, grip[1] - 21]} shape="round" far />
        <path d={tube(lp(34, -3.2), lp(73, -3.2), 4.6)} fill="#111113" stroke={INK} strokeWidth={LD} />
        <Footpeg at={[peg[0] - 2, peg[1] + 1.6]} len={7} rubber="#0E0E10" plate="#1A1B1E" />
      </g>
      <path d={tube(lp(3, -3.2), lp(30 + bob * 0.9, -3.2), 4.8)} fill="#111113" stroke={INK} strokeWidth={LD} />
      <ChainRun front={[60, -40 + bob]} fr={3.6} rear={axle} rr={9.8} />

      {/* ================= wheels: black cast, block-pattern tyres ================= */}
      {rearWheel}
      {frontWheel}

      {/* ================= swingarm: black box section ================= */}
      <Panel d={`M${pivot[0] + 2} ${pivot[1] - 3.8} L${axle[0] + 2} ${axle[1] - 3.4} L${axle[0] - 3.8} ${axle[1] + 0.4} L${axle[0] + 2} ${axle[1] + 3.4} L${pivot[0] + 1} ${pivot[1] + 3.8} Z`} fill={SATIN} shade={BLACK_SH} sh={[0, -1.4]} rimW={[0, 0.7]} />
      <rect x={-3.6} y={-RR - 2.5} width={7.2} height={5} rx={1.2} fill={METAL} stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-RR} r={1.7} fill="#E4E7EA" stroke={INK} strokeWidth={0.6} />
      {fine ? <BrakeHose d={`M10 ${-RR + 8} Q22 ${-RR + 3} 32 -40 L50 ${-45 + bob}`} /> : null}

      {/* ================= sprung body ================= */}
      <g transform={B}>
        {/* airbox and battery box: no daylight behind the engine or under the rider's seat */}
        <path d="M58 -74 L104 -72 L104 -48 L96 -24.6 L61 -24.6 L46 -44 L33 -60 L28 -76 Z" fill="#121316" />
        <Panel d={arcBand(axle, RR + 0.8, RR + 4.4, -66, -38, 0.4, 1)} fill="#17181B" shade={false} rim="#3A3D43" rimW={[0.3, 0.6]} stroke={LD + 0.2} />

        {/* monoshock, seen through the subframe */}
        <CoilShock a={[51, -62]} b={[43, -49]} spring="#9A9FA6" body="#141518" coils={6} w={4.4} />

        {/* frame: spar from the headstock to the pivot plate, subframe tubes, pillion hanger */}
        <Rod pts={[[110, -88], [96, -74], [76, -66], [63, -58], [58.4, -45]]} w={3.6} fill={SATIN} hi="#5B5F66" />
        <Rod pts={[[104, -70], [70, -69], [40, -70]]} w={3.4} fill="#1A1B1E" />
        <Rod pts={[[58, -52], [44, -60], [28, -74]]} w={2.6} fill={SATIN} hi="#5B5F66" />
        <Rod pts={[[60, -66], [44, -64], [33, -63]]} w={2.4} fill={SATIN} />
        <Rod pts={[[33.6, -64], [32, -54], [31, -46.4]]} w={2.6} fill={SATIN} hi="#4E5158" />
        <circle cx={pivot[0]} cy={-44} r={2.4} fill={METAL} stroke={INK} strokeWidth={LD} />
        <Footpeg at={[31, -45.4]} len={6} />

        {/* black hanger arm with the plate; the round rear lamp is tail lamp and indicator in one */}
        <Panel d="M2 -82 L-12 -82.4 L-30.6 -78.6 L-31 -76.4 L-24 -76 L-6 -78.6 L2 -78.8 Z" fill={BLACK} shade={BLACK_SH} sh={[0.3, -1]} rim="#5A5E66" rimW={[-0.2, 0.5]} stroke={LD + 0.2} />
        <path d="M-25.6 -77 L-30.4 -76.6 L-34.6 -60.6 L-32.8 -59.6 L-27.6 -69 Z" fill={BLACK} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <PlateEdge x={-31.8} y={-67.4} h={13.4} tilt={17} />
        <rect x={-29} y={-76} width={2.2} height={1.5} fill="#FFF6D8" stroke={INK} strokeWidth={0.4} />
        <TailGlow x={-15.4} y={-80.2} brake={lights.brake} r={2} />
        <circle cx={-14.8} cy={-80.2} r={2.9} fill="#1A1B1E" stroke={INK} strokeWidth={LD} />
        <path d="M-16.4 -82.4 Q-18.6 -80.2 -16.4 -78 Z" fill={tailFill(lights.brake)} stroke={INK} strokeWidth={0.5} />
        <Indicator x={-17} y={-80.2} on={lights.right} r={1.2} />

        {/* radiator and its black side cover */}
        <Panel d="M105.6 -69.4 L112.2 -67.6 L110.4 -49 L103.8 -50.8 Z" fill="#1A1B1E" shade={false} rim="#5A5E66" rimW={[-0.4, 0.3]} stroke={LD + 0.2}>
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M102 ${-66.4 + i * 3.2} L114 ${-64.4 + i * 3.2}`} stroke="#3E4248" strokeWidth={0.55} />)}
        </Panel>

        {/* ---- engine: smooth liquid-cooled barrel, a little forward of upright ---- */}
        <g transform="translate(91.6 -47.4) rotate(8)">
          <Panel d="M-8.6 0 L-8.6 -14.6 L8.6 -14.6 L8.6 0 Z" fill="#1F2024" shade="#0C0D0F" sh={[1.6, -0.4]} rim="#6A6F77" rimW={[-0.4, 0.2]} stroke={LD + 0.2} />
          <path d="M-8.6 -4.8 L8.6 -4.8 M-8.6 -9.8 L8.6 -9.8" stroke="#07080A" strokeWidth={0.6} /><path d="M-8 -4.2 L8 -4.2 M-8 -9.2 L8 -9.2" stroke="#4A4E55" strokeWidth={0.4} />
          {/* head and cam cover */}
          <Panel d="M-9.8 -14 L9.8 -14 L10.2 -18.4 Q9.8 -21.8 5 -22.2 L-5 -22.2 Q-9.8 -21.8 -10.2 -18.4 Z" fill="#2A2C30" shade="#111214" sh={[1.4, -1.4]} rimW={[-0.3, 0.7]} rim="#7C8188" />
          <path d="M-7 -19.6 L7 -19.6" stroke="#55595F" strokeWidth={0.5} strokeLinecap="round" />
          {fine ? <Bolts at={[[-7.6, -16.4], [7.6, -16.4], [-7.2, -2.4], [7.2, -2.4]]} r={0.5} c="#C9CDD2" /> : null}
        </g>
        {/* throttle body behind the barrel */}
        <Panel d="M70 -64 L80 -64.6 L81 -57 L70.6 -55.8 Q68.4 -60 70 -64 Z" fill={METAL} shade="#1A1B1E" sh={[0.8, -0.8]} stroke={LD + 0.2} />
        {/* crankcase and gearbox */}
        <Panel d="M62 -46 C64 -50.6 70 -52 78 -51 L94 -49 C97.6 -45 98 -38 96 -32 C94 -26.6 89 -24.4 82 -24.4 L70 -24.4 C64 -24.4 61 -29 61 -36 Z" fill={ENG} shade="#0F1012" sh={[2, -2.4]} />
        {/* large round clutch cover, smaller round cover ahead of it */}
        <circle cx={75} cy={-38} r={9.6} fill="#1E1F23" stroke={INK} strokeWidth={LD + 0.3} />
        <path d="M67.4 -43 A9 9 0 0 1 81.6 -44.6" fill="none" stroke="#6A6F77" strokeWidth={0.7} strokeLinecap="round" />
        <circle cx={75} cy={-38} r={6.2} fill="#26282C" stroke={INK} strokeWidth={LD} />
        <circle cx={88.8} cy={-36} r={5} fill="#26282C" stroke={INK} strokeWidth={LD} />
        <path d="M85.2 -38.8 A4.4 4.4 0 0 1 91.8 -39.4" fill="none" stroke="#6A6F77" strokeWidth={0.5} strokeLinecap="round" />
        {fine ? (
          <g>
            <Bolts at={[[68, -45], [82, -45.4], [84.4, -34], [80, -29.6], [69.6, -29.6], [65, -37], [93, -43], [94.4, -31], [63.6, -44], [64, -29]]} r={0.5} c="#C9CDD2" />
            <Seam d="M66 -50.4 L65 -46.6 M84 -26.6 L84 -24.8" w={0.5} hi="#4A4E55" />
            <circle cx={70.6} cy={-27.4} r={1.4} fill="#B87A2C" stroke={INK} strokeWidth={0.5} />
          </g>
        ) : null}

        {/* exhaust: stainless header down the front and back under the cases, cone, stubby faceted silver silencer */}
        <Rod pts={curve([[100, -53], [103.4, -46], [101.4, -32], [96, -24.6], [88, -21.6], [64, -21.6], [52, -22.4], [45, -25.6]])} w={4.4} fill={PIPE} hi="#E6E1D6" />
        <Panel d={`M47 -28.6 L47.6 -22.4 L${f(on(sa, sb, -0.02, -5.6))} L${f(on(sa, sb, -0.02, 3.6))} Z`} fill={SILVER} shade={SILVER_SH} sh={[0.5, -1.4]} rim="#FFFFFF" rimW={[-0.3, 0.5]} stroke={LD + 0.2} />
        <Panel d={`M${f(on(sa, sb, 0, -5.8))} L${f(on(sa, sb, 0.84, -6.4))} L${f(on(sa, sb, 1, 6.2))} L${f(on(sa, sb, 0.6, 7))} L${f(on(sa, sb, 0.18, 5.4))} L${f(on(sa, sb, 0, 3.8))} Z`} fill={SILVER} shade={SILVER_SH} sh={[0.6, -2.2]} rim="#FFFFFF" rimW={[-0.3, 0.6]}>
          <path d={`M${f(on(sa, sb, 0.16, 6))} L${f(on(sa, sb, 0.6, 7.6))} L${f(on(sa, sb, 1.02, 6.6))} L${f(on(sa, sb, 0.94, 1.6))} L${f(on(sa, sb, 0.2, 1.2))} Z`} fill="#D5D8DC" />
        </Panel>
        <path d={`M${f(on(sa, sb, 0.2, 1.2))} L${f(on(sa, sb, 0.93, 1.6))}`} stroke="#6A6F77" strokeWidth={0.5} strokeLinecap="round" />
        <path d={`M${f(on(sa, sb, 0.865, -4.8))} L${f(on(sa, sb, 0.975, 4.6))}`} stroke="#17181B" strokeWidth={1.6} strokeLinecap="round" />
        {fine ? <Bolts at={[on(sa, sb, 0.3, -1.6), on(sa, sb, 0.12, 0.6)]} r={0.6} c="#8A8F97" /> : null}

        {/* slim bronze side panel (its lettering left out) */}
        <Panel d="M47.4 -62 Q50 -66 56 -66.4 L72 -66.6 Q76 -66 75 -62.6 Q72.6 -57.6 66 -57 L56 -57 Q50 -58 47.4 -62 Z" fill={BRONZE} shade={BRONZE_SH} sh={[1, -1.4]} rim={BRONZE_HI} rimW={[-0.4, 0.6]} stroke={LD + 0.3} />

        {/* bronze cowl under the pillion seat, pointed at the rear */}
        <Panel d="M24 -80 L0 -85 L-13.4 -85 Q-14.8 -84 -13 -82.8 L4 -77.6 L20 -73.2 Q24.6 -73.4 24.6 -76 Z" fill={BRONZE} shade={BRONZE_SH} sh={[0.6, -1.4]} rim={BRONZE_HI} rimW={[-0.3, 0.6]} stroke={LD + 0.3} />

        {/* long tank, bronze, nearly flat on top */}
        <Panel d={TANK} fill={BRONZE} shade={BRONZE_SH} sh={[2.4, -3]} rim="#D9CBB8" rimW={[-0.9, 1]}>
          <path d="M72 -88 C82 -91.4 94 -92 106 -90.6" fill="none" stroke={BRONZE_HI} strokeWidth={2.2} strokeLinecap="round" opacity={0.7} />
          <path d="M62 -78 C72 -82.6 86 -84 100 -82.4" fill="none" stroke={BRONZE_SH} strokeWidth={0.8} strokeLinecap="round" opacity={0.5} />
        </Panel>
        <path d="M100 -70.4 C108 -70.8 113 -73.4 115.6 -79" fill="none" stroke="#17181B" strokeWidth={1.3} strokeLinecap="round" />
        <path d="M92.6 -93.4 L93.2 -94.8 Q96.6 -95.6 99.8 -94.8 L100.4 -93.2" fill="#8C9197" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />

        {/* one-piece seat with a gentle step */}
        <Panel d={SEAT} fill="#2A2D31" shade={BLACK_SH} sh={[1.2, -1.8]} rimW={[-0.5, 0.8]} rim="#6A6F77" />
        <path d="M58 -75.4 L40 -75.6 C33 -76 28 -78.4 22 -81.4 L1 -86.4" fill="none" stroke="#8A8E95" strokeWidth={0.45} strokeDasharray="1.1 0.8" />
        {/* pillion grab rail along the side of the seat */}
        <Rod pts={[[21.6, -78.4], [9, -83.2], [2, -86.8]]} w={1.8} fill="#202125" hi="#5A5E66" />
        {fine ? <Bolts at={[[21.6, -78.2]]} r={0.75} c="#C9CDD2" /> : null}

        {/* heel plate, rider peg, brake pedal */}
        <Panel d="M47 -47 L56 -48 L57 -41 L53 -35.6 L47.6 -36.6 Z" fill="#2B2D32" shade="#17181B" sh={[0.7, -0.9]} stroke={LD + 0.25} rim="#6A6F77" rimW={[-0.3, 0.5]} />
        <Footpeg at={peg} len={8} />
        <path d={tube([peg[0] + 2.6, peg[1] + 2], [peg[0] + 12, peg[1] + 5.4], 1.7, 1.4)} fill="#5B5F66" stroke={INK} strokeWidth={LD} />
        <path d={tube([peg[0] + 11, peg[1] + 4.8], [peg[0] + 14.6, peg[1] + 6], 2.4, 2.4)} fill="#26282C" stroke={INK} strokeWidth={LD} />

        {/* ---- front end, sprung: stanchion, yokes ---- */}
        <Panel d={tube(lp(50), lp(73), 4.4, 4.4, false)} fill="#1D1E21" shade={false} rim="#8C9197" rimW={[-0.5, -0.2]} ht={false} />
        <Panel d={tube(lp(53, -6.6), lp(53, 4), 3.6, 3.6, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
        <Panel d={tube(lp(73, -7.4), lp(73, 3.6), 3.2, 3.2, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
      </g>

      {/* fork: black lower legs with their reflector (unsprung), bronze mudguard hugging the fat tyre */}
      <Panel d={tube(fp(-2.4, 0), lp(31 + bob * 0.9), 6, 5.4, true)} fill="#1E1F22" shade={false} rim="#8C9197" rimW={[-0.5, -0.2]} />
      <path d={tube(lp(13, 0.4), lp(21, 0.4), 2.2, 2.2, false)} fill="#E9CFA4" stroke={INK} strokeWidth={0.4} />
      <circle cx={FA[0]} cy={FA[1]} r={1.9} fill="#E4E7EA" stroke={INK} strokeWidth={0.6} />
      <Panel d={arcBand(FA, FR + 0.8, FR + 4.4, -178, -70, 0.2, 1.6)} fill={BRONZE} shade={BRONZE_SH} sh={[0.5, -1.1]} rim={BRONZE_HI} rimW={[0, 0.8]} />
      <Line d={`M${pol(FA, FR + 2.4, -128).join(' ')} L${lp(15, -1).join(' ')}`} w={1.6} c={SATIN} />
      <Cable d={`M${lp(12, -2.8).join(' ')} Q${lp(36, -7).join(' ')} ${lp(62, -6).join(' ')}`} />

      <g transform={B}>
        <Gaiter a={lp(30 - bob * 0.1)} b={lp(51)} w={6.2} rings={9} />
        {fine ? <Bolts at={[lp(53, 2), lp(53, -2.4), lp(73, 2), lp(73, -2.4)]} r={0.55} /> : null}

        {/* lamp ears, near indicator */}
        <path d={`M${f(lp(66, 2))} L${hl[0] - 3} ${hl[1] - 3.6} L${hl[0] - 3} ${hl[1] + 3.6} L${f(lp(56, 2))} Z`} fill={SATIN} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <Indicator x={lp(52, 8.6)[0]} y={lp(52, 8.6)[1]} on={lights.right} stalkTo={lp(53, 3)} r={1.6} />

        {/* small round lamp: black shell, black bezel, clear lens */}
        {lights.head ? <Glow cx={hl[0] + 10} cy={hl[1]} r={24} color="#F4F8FF" o={0.55} /> : null}
        <Panel d={`M${hl[0] + 3} ${hl[1] - 7.6} L${hl[0]} ${hl[1] - 7.6} C${hl[0] - 5.6} ${hl[1] - 7} ${hl[0] - 7.6} ${hl[1] - 3.4} ${hl[0] - 7.6} ${hl[1]} C${hl[0] - 7.6} ${hl[1] + 3.4} ${hl[0] - 5.6} ${hl[1] + 7} ${hl[0]} ${hl[1] + 7.6} L${hl[0] + 3} ${hl[1] + 7.6} Z`} fill={BLACK} shade={BLACK_SH} sh={[1.6, -2]} />
        <path d={`M${hl[0] - 4.6} ${hl[1] - 4.6} Q${hl[0] - 1.6} ${hl[1] - 6.4} ${hl[0] + 2} ${hl[1] - 6.6}`} fill="none" stroke="#6A6F77" strokeWidth={0.8} strokeLinecap="round" />
        <path d={`M${hl[0] + 4} ${hl[1] - 7} Q${hl[0] + 7.8} ${hl[1]} ${hl[0] + 4} ${hl[1] + 7} Z`} fill={lights.head ? '#F4F8FF' : '#A9B6C2'} stroke={INK} strokeWidth={LD + 0.1} />
        <path d={`M${hl[0] + 4.8} ${hl[1] - 4} Q${hl[0] + 6.2} ${hl[1] - 1.6} ${hl[0] + 6} ${hl[1] + 1}`} fill="none" stroke="#FFFFFF" strokeWidth={0.7} strokeLinecap="round" />
        <rect x={hl[0] + 2.2} y={hl[1] - 8} width={2.6} height={16} rx={1.2} fill="#26282C" stroke={INK} strokeWidth={LD + 0.2} />

        {/* one round dial */}
        <g transform={`translate(${pod[0]} ${pod[1]}) rotate(-32)`}>
          <Panel d="M-4.6 2.2 L-4.6 -2 Q-4.6 -4.2 -2.4 -4.2 L2.4 -4.2 Q4.6 -4.2 4.6 -2 L4.6 2.2 Z" fill={SATIN} shade={false} rimW={[0.5, 0.5]} stroke={LD + 0.3} />
          <path d="M-3.2 -3.2 L3.2 -3.2" stroke="#8C9197" strokeWidth={0.8} strokeLinecap="round" />
        </g>
        <Cable d={`M${pod[0] - 3} ${pod[1] + 2} Q${lp(66, 5)[0]} ${lp(66, 5)[1] - 3} ${f(lp(60, 3))}`} />

        {/* flat bar on a riser, switchgear, grip, lever, round mirror */}
        <Panel d={tube(lp(73, -1.4), lp(79, -1.4), 3.8, 3.2, false)} fill={METAL} shade={false} stroke={LD + 0.3} />
        <Rod pts={[lp(78.6, -1.4), [grip[0] + 9, grip[1] + 0.6], [grip[0] + 4, grip[1]]]} w={2.5} fill={SATIN} hi="#5B5F66" />
        <path d={tube([grip[0] + 4, grip[1]], [grip[0] - 4, grip[1] + 0.2], 3.8, 3.8)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <rect x={grip[0] + 3.6} y={grip[1] - 2.6} width={3.6} height={4.6} rx={1} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <Line d={`M${grip[0] + 5} ${grip[1] + 0.6} Q${grip[0] + 9} ${grip[1] + 2.6} ${grip[0] + 12} ${grip[1] + 3}`} w={1.3} c="#4C4F55" />
        <Cable d={`M${grip[0] + 6} ${grip[1] + 2} Q${grip[0] + 11} ${grip[1] + 11} ${f(lp(58, -5))}`} />
        {fine ? (
          <g>
            <path d={`M${grip[0] - 2.6} ${grip[1] - 1.5} v3 M${grip[0] - 1} ${grip[1] - 1.5} v3 M${grip[0] + 0.6} ${grip[1] - 1.5} v3 M${grip[0] + 2.2} ${grip[1] - 1.5} v3`} stroke="#3C3E43" strokeWidth={0.45} strokeLinecap="round" />
            <circle cx={grip[0] + 5.2} cy={grip[1] - 0.8} r={0.6} fill="#C6392E" />
          </g>
        ) : null}
        <Mirror base={[grip[0] + 4.6, grip[1] - 1.8]} head={[grip[0] + 1, grip[1] - 21]} shape="round" fill="#1D1E21" size={1.05} />
        {fine ? <path d={`M${grip[0]} ${grip[1] - 24.4} Q${grip[0] + 1} ${grip[1] - 25.4} ${grip[0] + 2} ${grip[1] - 23.6}`} stroke={RIM} strokeWidth={0.4} fill="none" /> : null}
      </g>
    </g>
  );
};
