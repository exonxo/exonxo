import React from 'react';
import {BIKE} from '../geometry';
import {f, Glow, INK, LD, Line, LW, P, Panel, RIM, tube} from '../ink';
import {arcBand, ArtProps, Bolts, BrakeHose, Cable, ChainRun, CoilShock, Footpeg, forkFrame, Gaiter, Indicator, Mirror, PlateEdge, pol, Rod, Seam, TailGlow, tailFill} from './common';

/**
 * Hero Xpulse 210 (tall dual-sport / rally-styled), right side, facing right. No badges / script.
 *
 * Reference spec (Hero MotoCorp / Indian spec sheets):
 *   length 2,254 mm · wheelbase 1,446 mm · seat 830 mm · clearance 220 mm · kerb ~170 kg
 *   90/90-21 front, 120/80-18 rear (tubed, knobby-ish), wire-spoke wheels, 41 mm telescopic fork 210 mm travel,
 *   gas-charged monoshock 205 mm travel, 210 cc liquid-cooled single (radiator shrouds), tall rally screen.
 * Side-profile landmarks traced from a studio right-side photo scaled to the wheelbase (cm, rear-axle origin):
 *   tall smoked screen to ≈ (110, −130) over a small headlamp ≈ (118, −104)
 *   long high beak-like front fender x 108–166, ≈ −90…−82; fork gaiters below the bottom yoke
 *   tank top ≈ −101 at x 70–95; big radiator shroud wing x 78–103 down to ≈ −55
 *   long slim seat ≈ −92 at the back dipping to ≈ −83 at x≈48 and climbing onto the tank
 *   flat tubular rack out to x≈−33 at ≈ −97; upswept muffler under the tail ≈ (−15, −80)→(35, −58)
 *   long slanted plate hanger to ≈ (−45, −55); alloy bash plate; long swingarm.
 * Livery 'default': blue (#1E4FA8) tank + tail with white shrouds / fender and a few blue graphics.
 *
 * v2 (detail pass, same anchors): petal discs with calipers and hoses, chain guard, pinch bolts, case bolts /
 * seams / sight glass, slotted heat shield and bright end cap on the silencer, bash-plate slots, heel plate,
 * seat stitching, rack welds, shroud fasteners, switchgear, bar ends. `detail='low'` drops the small stuff.
 */
const S = BIKE.xpulse210;
const WB = S.wheelbase;
const RR = S.rearR;
const FR = S.frontR;
const FA: P = [WB, -FR];
const fp = forkFrame(FA, S.rake);

const BLUE0 = '#1E4FA8';
const BLUE_SH0 = '#0F2C66';
const BLUE_HI = '#5B86D6';
const WHITE = '#F1F2F0';
const WHITE_SH = '#B9BDC0';
const BLK = '#1E1F22';
const BLK_SH = '#0B0B0C';
const SATIN = '#2A2C30';
const METAL = '#34373C';
const CHAMP0 = '#8E8466'; // champagne engine covers
const CHAMP_SH0 = '#5C553F';
const RED = '#D8231B';
const ALLOY = '#B4B8BE';

export const Xpulse210Art: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel, detail = 'full', livery}) => {
  // merch promo: the white Xpulse 200 rally paint (white over black, red flashes, black engine, red head cover, bare
  // swingarm, clear screen). Bodywork traced from a studio right-side photo; no badges or lettering.
  const rally = livery === 'rally200';
  const [BLUE, BLUE_SH, CHAMP, CHAMP_SH] = rally ? [WHITE, WHITE_SH, '#2A2C30', '#121316'] : [BLUE0, BLUE_SH0, CHAMP0, CHAMP_SH0];
  const fine = detail === 'full';
  const B = `translate(0 ${bob})`;
  const pivot: P = [52, -44 + bob];
  const axle: P = [0, -RR];
  const hl: P = [118, -104];
  const grip: P = S.pose.hand;

  return (
    <g>
      {/* ================= far side ================= */}
      <g transform={B}>
        <Indicator x={-38} y={-71} on={lights.left} far r={1.7} />
        <Indicator x={hl[0] - 6} y={hl[1] + 10} on={lights.left} far r={1.7} />
        <Mirror base={[grip[0] + 5, grip[1] - 2]} head={[grip[0] + 9, grip[1] - 24]} shape="rect" far />
        <path d={tube(fp(46, -3.2), fp(86, -3.2), 4.4)} fill="#111113" stroke={INK} strokeWidth={LD} />
        <Footpeg at={[50, -38]} len={7} rubber="#0E0E10" plate="#1A1B1E" />
      </g>
      <path d={tube(fp(3, -3.2), fp(44 + bob * 0.9, -3.2), 5.2)} fill="#141416" stroke={INK} strokeWidth={LD} />
      <ChainRun front={[60, -40 + bob]} fr={3.4} rear={axle} rr={9.4} />

      {/* ================= wheels ================= */}
      {rearWheel}
      {frontWheel}

      {/* ================= long swingarm + hugger ================= */}
      <Panel d={`M${pivot[0] + 2} ${pivot[1] - 3.2} L${axle[0] + 1} ${axle[1] - 2.8} L${axle[0] - 3} ${axle[1] + 0.6} L${axle[0] + 1.5} ${axle[1] + 2.8} L${pivot[0] + 1} ${pivot[1] + 3} Z`} fill={rally ? '#A9ADB3' : BLK} shade={rally ? '#6C7178' : BLK_SH} sh={[0, -1.3]} rimW={[0, 0.7]} />
      <rect x={-3.4} y={-RR - 2.4} width={7} height={4.8} rx={1.2} fill={METAL} stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-RR} r={1.5} fill="#A6AAB0" stroke={INK} strokeWidth={0.6} />
      <Panel d={arcBand(axle, RR + 1.6, RR + 4, -140, -70, 0.6, 1.4)} fill={BLK} shade={BLK_SH} sh={[0.5, -1]} />
      {/* chain guard, side stand */}
      <Panel d={`M6 ${-RR - 12.4} L46 ${-51.4 + bob * 0.8} L47 ${-48.2 + bob * 0.8} L7 ${-RR - 9.2} Z`} fill="#17181B" shade={false} rim="#4A4E55" rimW={[-0.2, 0.5]} stroke={LD + 0.2} />
      <path d={tube([62, -27 + bob], [40, -20.6], 2)} fill={SATIN} stroke={INK} strokeWidth={LD} />
      {fine ? (
        <g>
          <path d={`M6 ${-RR - 1.4} v2.8 M8 ${-RR - 1.5} v2.6 M10 ${-RR - 1.6} v2.8`} stroke="#8C9095" strokeWidth={0.4} strokeLinecap="round" />
          <BrakeHose d={`M9 ${-RR + 8} Q20 ${-RR + 3} 32 -39.6 L50 ${-42.6 + bob}`} />
          <Bolts at={[[12, -RR - 11.4], [42, -49.6 + bob * 0.8]]} r={0.5} />
        </g>
      ) : null}

      {/* ================= sprung body ================= */}
      <g transform={B}>
        {/* v4: inner rear mudguard, airbox and engine-bay backing, so nothing shows through the middle */}
        <Panel d={`M57 -68 L26 -78 L-20 -86.4 L-27 -84 L${f(pol([0, -RR], RR + 6.4, -122))} A${RR + 6.4} ${RR + 6.4} 0 0 1 ${f(pol([0, -RR], RR + 6.4, -26))} L55 -43 Z`} fill="#121316" shade={false} rim="#34373D" rimW={[0.5, 0.7]} stroke={LD + 0.2} />
        <path d={`M${f(pol([0, -RR], RR + 8.2, -114))} A${RR + 8.2} ${RR + 8.2} 0 0 1 ${f(pol([0, -RR], RR + 8.2, -38))}`} fill="none" stroke="#2C2F34" strokeWidth={0.7} strokeLinecap="round" />
        <path d="M56 -72 L99 -78 L93 -52 L89 -33 L57 -43 Z" fill="#121316" />
        <Panel d="M22 -77.4 L50 -69 L48.4 -57.6 Q47.6 -54.4 44 -54.6 L33 -56 Q28 -57 26 -61.6 Z" fill="#1C1D21" shade="#0B0B0C" sh={[1, -1.4]} rim="#474B52" rimW={[-0.4, 0.6]} stroke={LD + 0.25}>
          {[-70, -66.6, -63.2, -59.8].map((y) => <path key={y} d={`M27 ${y} L40 ${y + 2.6}`} stroke="#0B0B0D" strokeWidth={1} strokeLinecap="round" />)}
          {[-70, -66.6, -63.2, -59.8].map((y) => <path key={y} d={`M27 ${y + 0.8} L40 ${y + 3.4}`} stroke="#3A3D43" strokeWidth={0.35} strokeLinecap="round" />)}
        </Panel>
        <Panel d="M30 -55.4 L44 -54 L43.6 -47 Q43 -45.4 41 -45.6 L32 -46.4 Q30 -47 30 -49 Z" fill="#24262A" shade="#0E0F11" sh={[0.8, -1]} rim="#565A61" rimW={[-0.3, 0.5]} stroke={LD + 0.2} />
        <path d="M36.6 -55 L36.2 -46" stroke={INK} strokeWidth={1.9} /><path d="M36.6 -54.6 L36.2 -46.4" stroke="#3E4147" strokeWidth={1} />
        {/* subframe tubes + monoshock (red spring) + pillion peg */}
        <Rod pts={[[62, -66], [26, -78], [-20, -86]]} w={2.6} fill={SATIN} />
        <Rod pts={[[54, -50], [30, -66], [10, -80]]} w={2.4} fill={SATIN} />
        <CoilShock a={[54, -70]} b={[49, -46]} spring={rally ? "#C9261E" : "#D23A2E"} body="#1A1B1E" coils={7} w={3.8} />
        <Rod pts={[[24, -70], [14, -52], [12, -48]]} w={2.2} fill={SATIN} />
        <Footpeg at={[10, -48]} len={7} />

        {/* long slanted plate hanger + plate + indicator */}
        <Panel d="M-18 -86 C-28 -82 -36 -74 -40 -66 L-45.6 -55 L-42.4 -54 L-37 -64.4 C-32.6 -72.4 -25 -79 -18 -82 Z" fill={BLK} shade={BLK_SH} sh={[0.6, -0.8]} />
        <PlateEdge x={-45.2} y={-55} h={14} tilt={26} />
        <Indicator x={-37} y={-72} on={lights.right} stalkTo={[-31, -75]} r={1.9} />

        {/* upswept muffler under the tail, header from the front of the engine */}
        <Rod pts={[[96, -60], [101, -46], [100, -30], [92, -24], [68, -26], [52, -40], [40, -54]]} w={3.2} fill="#2B2C30" hi="#5E626A" />
        <Panel d="M-16 -83.6 L32 -66 Q40 -62.6 42 -58 L40.6 -53.4 Q36.4 -51 32 -53.6 L-14 -72.6 Q-17.6 -74.6 -17.6 -78 Q-17.4 -82.6 -16 -83.6 Z" fill="#1E1F22" shade={BLK_SH} sh={[0.8, -2]} />
        <path d="M-6 -78.6 L30 -64.6" stroke="#3A3C41" strokeWidth={0.7} strokeLinecap="round" />
        <Panel d="M-17.6 -82 L-11.6 -80 L-10.6 -72 L-17 -74 Z" fill={ALLOY} shade="#80858C" sh={[0.4, -0.8]} stroke={LD} />
        <ellipse cx={-17.6} cy={-78} rx={0.7} ry={2.4} fill={INK} transform="rotate(-20 -17.6 -78)" />
        {/* slotted heat shield + hanger */}
        <Panel d="M-4 -77.6 L26 -66.4 Q27.4 -65.6 27 -64.2 L26.2 -61.4 Q25.6 -60.2 24 -60.8 L-5.4 -72 Q-6.6 -72.8 -6.2 -74.2 L-5.4 -76.8 Q-5 -78 -4 -77.6 Z" fill="#2C2E32" shade="#17181B" sh={[0.3, -0.9]} rim="#70757D" rimW={[-0.2, 0.5]} stroke={LD + 0.2} />
        {[0, 6, 12, 18].map((x) => <path key={x} d={`M${x} ${-72.8 + x * 0.373} l4.2 -0.8`} stroke="#060607" strokeWidth={0.9} strokeLinecap="round" />)}
        <Bolts at={[[-3.4, -75], [24.4, -63.4]]} r={0.5} />
        <path d="M8 -74.6 L10 -82" stroke={INK} strokeWidth={2.2} strokeLinecap="round" /><path d="M8.1 -74.8 L10 -81.8" stroke="#5B5F66" strokeWidth={1.1} strokeLinecap="round" />

        {/* blue tail side panels + LED tail lamp */}
        <Panel d="M-30 -94.6 C-14 -92.6 4 -89.4 22 -85 C34 -82 44 -78 52 -73 L48 -68 C38 -71 28 -74 18 -76.6 C4 -80 -12 -83.6 -26 -86.6 Z" fill={BLUE} shade={BLUE_SH} sh={[0.8, -1.4]} rimW={[-0.4, 0.8]}>
          {rally ? <path d="M-32 -96 L14 -89 L20 -78 L-30 -86 Z" fill={BLK} /> : <path d="M-20 -89 C0 -86 24 -80.6 46 -73" fill="none" stroke={WHITE} strokeWidth={0.9} />}
        </Panel>
        <TailGlow x={-31} y={-92} brake={lights.brake} r={1.8} />
        <path d="M-30.4 -94.2 L-31.4 -89.4" stroke={tailFill(lights.brake)} strokeWidth={1.8} strokeLinecap="round" />

        {/* frame tubes around the engine */}
        <Rod pts={[[104, -92], [98, -74], [92, -56], [88, -36]]} w={3} fill={SATIN} />
        <Rod pts={[[74, -78], [64, -62], [58, -44]]} w={3.4} fill={SATIN} hi="#4E5158" />

        {/* intake boot + throttle body behind the head, starter motor on the case */}
        <path d={tube([58, -64], [68, -65.4], 6, 5.6, false)} fill="#151618" stroke={INK} strokeWidth={LD} />
        <path d="M60 -66.8 V-61.4 M65.6 -67.8 V-62.2" stroke="#8C9095" strokeWidth={0.7} />
        <Panel d="M66.6 -69.6 L73 -70 L73.4 -62 L67 -61.4 Z" fill="#383B41" shade="#1A1B1E" sh={[0.6, -0.8]} rim="#7A7F87" rimW={[-0.3, 0.4]} stroke={LD + 0.2} />
        <path d={tube([61, -55.6], [71, -57], 5.6, 5.6, false)} fill="#2B2D32" stroke={INK} strokeWidth={LD} /><path d="M61.4 -57.6 L70.6 -59" stroke="#5E636A" strokeWidth={0.6} strokeLinecap="round" />
        {/* liquid-cooled single with champagne covers */}
        <g transform="translate(80 -46) rotate(6)">
          <Panel d="M-10 0 L-10 -18 L10 -18 L10 0 Z" fill="#3A3C42" shade="#1A1B1E" sh={[1, -1]} rimW={[0, 0.5]} />
          <Panel d="M-11 -17 L11 -17 L11.4 -22.4 Q10.4 -25 6.4 -25 L-6.4 -25 Q-10.4 -25 -11.4 -22.4 Z" fill="#303237" shade="#141517" sh={[1, -1.2]} rimW={[0, 0.6]} />
          <path d="M-9 -6 L9 -6 M-9 -11 L9 -11" stroke="#4E5157" strokeWidth={0.6} />
        </g>
        <Panel d="M60 -50 C63 -54 70 -55 78 -52.6 L94 -50 C99 -47 101 -40 100 -33 C99 -27 94 -25 87 -25 L68 -25 C62 -25 58 -29 58 -36 Z" fill={CHAMP} shade={CHAMP_SH} sh={[1.8, -2.2]} />
        <Panel d="M80 -46.6 A8.6 8.2 0 1 1 79.9 -46.6 Z" fill={rally ? '#34373C' : '#A39A7A'} shade={CHAMP_SH} sh={[1.2, -1.4]} stroke={LD + 0.3}>
          <circle cx={80} cy={-38.4} r={3.6} fill={CHAMP_SH} />
        </Panel>
        <Panel d="M61 -48 Q66 -50 69 -46 L69 -36 Q66 -31 62 -32 Q59 -36 61 -48 Z" fill={rally ? '#26282C' : '#7C7458'} shade={false} stroke={LD + 0.2} />
        {fine ? (
          <g>
            {[20, 80, 140, 200, 260, 320].map((a) => <circle key={a} cx={80 + 6.8 * Math.cos((a * Math.PI) / 180)} cy={-38.4 + 6.5 * Math.sin((a * Math.PI) / 180)} r={0.55} fill={rally ? '#6A6F77' : '#5C553F'} stroke={INK} strokeWidth={0.25} />)}
            <Bolts at={[[62.4, -45], [67.4, -46.4], [63, -34], [92, -47], [97.6, -42], [97, -31], [90, -27.4]]} r={0.5} c={rally ? '#8C9095' : '#CFC6A6'} />
            <Seam d="M90 -50.4 Q92 -40 90.4 -26" w={0.5} hi={rally ? '#4E5157' : '#B9AF8E'} />
            <circle cx={93} cy={-34} r={1.5} fill="#8A5A22" stroke={INK} strokeWidth={0.5} />
            <Bolts at={[[74, -66.4], [80, -67.6], [86, -66.6]].map(([x, y]) => [x + 2, y - 2] as P)} r={0.5} c="#8C9095" />
            <path d="M86 -62 Q83.4 -66 85 -71" fill="none" stroke={INK} strokeWidth={1.9} strokeLinecap="round" /><path d="M86 -62 Q83.4 -66 85 -71" fill="none" stroke="#1F2023" strokeWidth={0.9} strokeLinecap="round" />
          </g>
        ) : null}
        {/* alloy bash plate */}
        <Panel d="M50 -27.4 L96 -27 Q101 -27.4 102.6 -31 L103.6 -28 Q102.4 -22.6 96 -22 L54 -22.2 Q48.6 -22.6 48 -25 Z" fill={ALLOY} shade="#7A7F86" sh={[0.6, -0.8]} rim="#F2F3F5" />

        {fine ? <path d="M52 -26.8 h6 M62 -26.8 h6 M72 -26.8 h6 M82 -26.8 h6" stroke="#5A5F66" strokeWidth={0.8} strokeLinecap="round" /> : null}
        {rally ? (
          <g>
            {/* red valve cover and coil; bare titanium header and collector in front of the engine */}
            <Panel d="M76 -73 L95 -74.6 L95.6 -67.4 Q86 -65 77 -66 Z" fill={RED} shade="#8E120C" sh={[0.8, -1.2]} rim="#FF8A78" rimW={[-0.3, 0.5]} stroke={LD + 0.3} />
            <Panel d="M96.6 -62 L102.4 -63.4 L103.6 -55 L98.6 -53.6 Z" fill="#A08F72" shade="#66583F" sh={[0.8, -0.6]} rim="#E9DCC0" rimW={[-0.4, 0.3]} stroke={LD + 0.2} />
            <Panel d="M92.4 -53 L102.6 -52 Q104 -44 101.4 -35.4 L90 -33.4 Q89.6 -44 92.4 -53 Z" fill="#94866B" shade="#5E523B" sh={[1.2, -1]} rim="#E4D7BB" rimW={[-0.5, 0.4]} stroke={LD + 0.3} />
            {fine ? <Bolts at={[[96, -49], [94.4, -38]]} r={0.55} c="#D8CBB0" /> : null}
            {/* white side panel under the seat: red block, black keyline */}
            <Panel d="M26 -81 C36 -79 46 -77.4 56 -76.6 L58.6 -62 L49.6 -55.4 L42 -57 L31.6 -69 Z" fill={WHITE} shade={WHITE_SH} sh={[1, -1.4]} rimW={[-0.4, 0.6]}>
              <path d="M42.4 -79 L48.6 -78 L49 -64 L43.4 -64.6 Z" fill={RED} />
              <path d="M30 -70 L41 -66.6 L49.4 -57.6 L43 -57.6 Z" fill={RED} />
              <path d="M50.4 -78 L51.8 -78 L52.4 -62 L51 -62 Z" fill={BLK} />
            </Panel>
            {/* white tank with a long tail running down over the frame */}
            <Panel d="M107 -91 C106.8 -97.4 104 -102.6 97 -104.4 C88 -106 78 -104.6 71 -101.2 C66 -96 61.4 -90 57.6 -84 L53.4 -72 L51 -59.6 L57.4 -57.6 L68 -74.4 L92 -76 L103 -85 Z" fill={WHITE} shade={WHITE_SH} sh={[2, -2.4]} rimW={[-0.8, 1]}>
              <path d="M60 -72 C69 -78 74 -88 86 -90.6 C94 -92 101 -91.4 110 -91 L104 -80 L92 -72 Z" fill={BLK} />
              <path d="M79 -75 L93.6 -88.4 L101 -89.4 L91 -75 Z" fill={RED} />
              {/* the slanted bars behind the knee */}
              <path d="M58 -88 L60.6 -91.4 L58.2 -60 L55.4 -61 Z M62.6 -93.6 L65.2 -96 L62.6 -66 L60 -64 Z" fill={BLK} />
              <path d="M67.4 -98 L68.6 -99 L66.2 -73 L65 -72.4 Z" fill={RED} />
              <path d="M70.4 -100 L73 -101.4 L70.6 -77 L68.2 -74.6 Z" fill={BLK} />
              <path d="M76 -102.4 L81 -103.8 L79 -93.6 L74.4 -90 Z" fill={RED} />
              <path d="M80 -104 C88 -105 95 -104 101 -100.6" fill="none" stroke="#FFFFFF" strokeWidth={1.2} strokeLinecap="round" />
            </Panel>
            {/* black frame cover */}
            <Panel d="M58.6 -57.4 L68.6 -73.6 L86 -74.8 L78.6 -66 L68 -56.4 Z" fill="#24262A" shade={BLK_SH} sh={[0.8, -1]} rim="#5A5E66" rimW={[-0.3, 0.5]} stroke={LD + 0.3} />
            {fine ? <path d="M68.4 -70.4 L77 -71 M66.4 -66.8 L74 -67.4 M64.4 -63.2 L71 -63.8" stroke="#060607" strokeWidth={1.2} strokeLinecap="round" /> : null}
            <rect x={83} y={-106.2} width={9} height={1.8} rx={0.9} fill={METAL} stroke={INK} strokeWidth={0.4} />
          </g>
        ) : (<g>
        {/* slim tank: blue, sculpted */}
        <Panel
          d="M102 -88 C103 -95 101 -100 96 -101.6 C88 -103 78 -102.6 71 -100.6 C66 -96 62 -90 58 -84 L54 -74 C55 -68 57 -62 61 -58.6 Q63 -57 66 -57 L82 -57.6 L88 -76 L101 -80 Z"
          fill={BLUE}
          shade={BLUE_SH}
          sh={[2.6, -3.2]}
          rimW={[-1, 1.1]}
        >
          <path d="M72 -99 C80 -101 90 -101 98 -99.6" fill="none" stroke={BLUE_HI} strokeWidth={1.4} strokeLinecap="round" />
          <path d="M58 -66 L80 -68 L78 -64 L59.4 -62.6 Z" fill={WHITE} />
        </Panel>
        <rect x={83} y={-103.8} width={7} height={1.8} rx={0.9} fill={METAL} stroke={INK} strokeWidth={0.4} />

        {/* big radiator shroud wing (white with a blue graphic) */}
        <Panel d="M80 -94 L101 -95.4 Q105 -95 104.6 -91 L101.6 -62 Q100.6 -56 95 -55 L91 -55.6 Q86 -66 82 -78 Q79.4 -88 80 -94 Z" fill={WHITE} shade={WHITE_SH} sh={[1.4, -1.8]}>
          <path d="M88 -90 L100 -90.6 L97 -72 L93 -64 Q89 -74 88 -90 Z" fill={BLUE} />
          <path d="M84 -92 L99 -92.6" stroke={BLK} strokeWidth={0.8} />
        </Panel>
        {fine ? <g><Bolts at={[[83.4, -89.6], [101.4, -90.4], [95, -58.4]]} r={0.55} c="#3A3C41" /><Seam d="M58 -84 C62 -76 62 -68 64 -60" w={0.5} hi={BLUE_HI} /></g> : null}

        </g>)}
        {/* long slim seat climbing onto the tank */}
        <Panel
          d="M71 -98 C67 -95 63 -90 58 -86 C54 -83.6 50 -83 44 -83 C32 -83.6 18 -87 4 -90 C-4 -91.6 -10 -92.4 -14 -92.6 Q-16.4 -91.6 -15.6 -89 L-12 -87.6 C2 -85.6 18 -82 32 -79 C40 -77.6 48 -77.2 54 -78 C60 -80 64 -86 68 -92 Z"
          fill="#232427"
          shade={BLK_SH}
          sh={[1, -1.6]}
          rimW={[-0.5, 0.8]}
        />
        <path d="M52 -80.4 C40 -80 24 -83 8 -86.6" stroke="#3A3C41" strokeWidth={0.5} fill="none" strokeDasharray="1 0.8" />
        {/* flat tubular rack */}
        <Rod pts={[[4, -91.4], [-8, -94.4], [-33, -97.4], [-34, -94.4]]} w={1.8} fill={BLK} hi="#4E5158" />
        <path d="M-20 -96 L-20 -90 M-6 -94 L-6 -90.6" stroke={INK} strokeWidth={1.4} />
        <path d="M-12 -90.8 C2 -88.6 18 -85 32 -82 C40 -80.6 48 -80.2 54 -81" fill="none" stroke="#45474C" strokeWidth={0.6} strokeLinecap="round" />
        {fine ? <Bolts at={[[-8, -94.2], [-33, -97.2], [-20, -95.8]]} r={0.45} c="#6A6F77" /> : null}

        {/* rider peg + brake pedal */}
        <Panel d="M49 -47 L57 -48 L58 -40 L54 -35 L49.4 -36 Z" fill="#2B2D32" shade="#17181B" sh={[0.7, -0.9]} stroke={LD + 0.25} rim="#6A6F77" rimW={[-0.3, 0.5]} />
        <Footpeg at={[52, -38]} len={9} />
        <path d={`M48.4 -39.6 h7.2`} stroke="#6A6F77" strokeWidth={0.5} strokeDasharray="0.7 0.7" />
        <path d={tube([55, -34.8], [66.4, -31], 1.7, 1.4)} fill="#5B5F66" stroke={INK} strokeWidth={LD} />
        <path d={tube([64.8, -31.6], [69, -30.4], 2.4, 2.4)} fill="#26282C" stroke={INK} strokeWidth={LD} />
        {fine ? <Bolts at={[[51, -44.6], [56, -42]]} r={0.5} /> : null}

        {/* ---- front end, sprung ---- */}
        <Panel d={tube(fp(62), fp(85), 4.2, 4.2, false)} fill={SATIN} shade={false} rim="#4A4E55" rimW={[-0.5, -0.2]} />
        <Panel d={tube(fp(63, -7), fp(63, 3.6), 3.4, 3.4, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
        <Panel d={tube(fp(84, -8), fp(84, 3.4), 3, 3, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
        {/* long high beak fender on the bottom yoke */}
        <Panel d="M104 -91.6 C122 -93.4 146 -89.6 167 -83.4 Q168.4 -81.6 166.6 -81 C146 -84 124 -85.6 106 -85 Z" fill={WHITE} shade={WHITE_SH} sh={[0.4, -1.2]} rimW={[0, 0.8]}>
          {rally ? <path d="M108 -88.6 L122 -87.4 L128 -84 L108 -84.6 Z" fill={BLK} /> : <path d="M128 -88.4 L150 -86.4 L149 -84.4 L128 -85.8 Z" fill={BLUE} />}
        </Panel>
      </g>

      {/* fork: black sliders (unsprung) + gaiters */}
      <Panel d={tube(fp(-2.6, 0.4), fp(40 + bob * 0.9), 5.8, 5.2, true)} fill="#1C1D20" shade={false} rim="#4A4E55" rimW={[-0.5, -0.2]} />
      <circle cx={FA[0]} cy={FA[1]} r={1.6} fill="#A6AAB0" stroke={INK} strokeWidth={0.6} />
      <rect x={fp(24, 2.8)[0] - 0.8} y={fp(24, 2.8)[1] - 2.6} width={1.6} height={5.2} rx={0.6} fill="#E0892A" stroke={INK} strokeWidth={0.4} transform={`rotate(${S.rake} ${fp(24, 2.8)[0]} ${fp(24, 2.8)[1]})`} />
      <Cable d={`M${fp(12, -2.8).join(' ')} Q${fp(46, -7).join(' ')} ${fp(80, -6).join(' ')}`} />
      {fine ? (
        <g>
          <Bolts at={[fp(0, 2.6), fp(4.6, 2.6), fp(63, 1.6), fp(84, 1.6)]} r={0.5} />
          <BrakeHose d={`M${f(fp(72, 5.4))} Q${f(fp(52, 8))} ${f(fp(34, 5.4))} L${f(fp(18, 4))} Q${f(fp(12, 1))} ${f(fp(10, -5))}`} />
        </g>
      ) : null}

      <g transform={B}>
        <Gaiter a={fp(39 - bob * 0.1)} b={fp(62)} w={5.6} rings={8} />

        {/* headlamp cowl + small round headlamp + tall rally screen */}
        {lights.head ? <Glow cx={hl[0] + 10} cy={hl[1]} r={26} color="#FFF3C4" o={0.55} /> : null}
        <path d={`M${hl[0] - 7} ${hl[1] - 10} L${hl[0] - 10.6} ${hl[1] - 26} Q${hl[0] - 9.6} ${hl[1] - 27.4} ${hl[0] - 8} ${hl[1] - 26.4} L${hl[0] + 5} ${hl[1] - 6.6} Z`} fill={rally ? '#DCE6EE' : '#55606C'} fillOpacity={0.5} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
        <path d={`M${hl[0] - 8.6} ${hl[1] - 23} L${hl[0] + 0.6} ${hl[1] - 9}`} stroke={RIM} strokeWidth={0.7} opacity={0.7} strokeLinecap="round" />
        <Panel d={`M${hl[0] - 12} ${hl[1] - 11} L${hl[0] + 2} ${hl[1] - 10} Q${hl[0] + 6} ${hl[1]} ${hl[0] + 3} ${hl[1] + 9} L${hl[0] - 10} ${hl[1] + 10} Q${hl[0] - 14} ${hl[1]} ${hl[0] - 12} ${hl[1] - 11} Z`} fill={BLK} shade={BLK_SH} sh={[1.4, -1.8]} />
        <ellipse cx={hl[0] + 3.4} cy={hl[1]} rx={3.2} ry={7} fill="#2A2E35" stroke={INK} strokeWidth={LW} />
        <ellipse cx={hl[0] + 3.7} cy={hl[1]} rx={2.3} ry={5.8} fill={lights.head ? '#FFF7DD' : '#3A4049'} stroke={INK} strokeWidth={0.6} />
        <path d={`M${hl[0] + 2.8} ${hl[1] - 6.6} L${hl[0] + 4.6} ${hl[1] - 9.4}`} stroke={lights.head ? '#FFFFFF' : '#C9D2DC'} strokeWidth={0.9} strokeLinecap="round" />
        <Indicator x={hl[0] - 4} y={hl[1] + 12} on={lights.right} stalkTo={[hl[0] - 8, hl[1] + 9]} r={1.9} />
        {fine ? <Bolts at={[[hl[0] - 6.6, hl[1] - 12], [hl[0] - 1, hl[1] - 9.6], [hl[0] - 9, hl[1] + 6.4]]} r={0.5} /> : null}
        {/* LCD behind the screen */}
        <g transform={`translate(${hl[0] - 14} ${hl[1] - 12}) rotate(-26)`}>
          <Panel d="M-4.4 2 L-4.4 -2.2 Q-4.4 -4.2 -2.4 -4.2 L2.4 -4.2 Q4.4 -4.2 4.4 -2.2 L4.4 2 Z" fill={SATIN} shade={false} rimW={[0.5, 0.5]} stroke={LD + 0.3} />
        </g>

        {/* wide bar on risers, hand guard, grip, lever, mirror */}
        <path d={tube(fp(85, -1), fp(90, -1.6), 3.2, 3)} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <Rod pts={[fp(89, -2), [grip[0] + 12, grip[1] - 3.4], [grip[0] + 4, grip[1]]]} w={2.6} fill={SATIN} />
        <path d={tube([grip[0] + 4, grip[1]], [grip[0] - 4, grip[1] + 0.3], 4, 4)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <Panel d={`M${grip[0] + 2} ${grip[1] - 4.4} Q${grip[0] + 10} ${grip[1] - 5.6} ${grip[0] + 12} ${grip[1] + 1.4} L${grip[0] + 9.6} ${grip[1] + 2} Q${grip[0] + 8} ${grip[1] - 2.4} ${grip[0] + 2.4} ${grip[1] - 2.4} Z`} fill={WHITE} shade={WHITE_SH} sh={[0.4, -0.6]} stroke={LD} />
        <rect x={grip[0] + 3.6} y={grip[1] - 2.8} width={3.8} height={4.8} rx={1} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <Line d={`M${grip[0] + 5} ${grip[1] + 0.6} Q${grip[0] + 9} ${grip[1] + 2.4} ${grip[0] + 12} ${grip[1] + 2.6}`} w={1.3} c="#4C4F55" />
        <Cable d={`M${grip[0] + 6} ${grip[1] + 2} Q${grip[0] + 16} ${grip[1] + 16} ${fp(68, -6)[0]} ${fp(68, -6)[1]}`} />
        <rect x={grip[0] - 5.6} y={grip[1] - 1.6} width={1.8} height={3.8} rx={0.6} fill="#8C9095" stroke={INK} strokeWidth={0.4} />
        {fine ? (
          <g>
            <path d={`M${grip[0] - 2.6} ${grip[1] - 1.4} v3.2 M${grip[0] - 1} ${grip[1] - 1.4} v3.2 M${grip[0] + 0.6} ${grip[1] - 1.5} v3.2`} stroke="#3C3E43" strokeWidth={0.45} strokeLinecap="round" />
            <Bolts at={[[grip[0] + 4, grip[1] - 3.6], [grip[0] + 10.4, grip[1] - 1]]} r={0.45} c="#3A3C41" />
          </g>
        ) : null}
        <Mirror base={[grip[0] + 5, grip[1] - 1.6]} head={[grip[0] + 4, grip[1] - 23]} shape="rect" />
      </g>
    </g>
  );
};
