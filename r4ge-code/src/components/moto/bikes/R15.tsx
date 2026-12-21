import React from 'react';
import {BIKE} from '../geometry';
import {Glow, INK, LD, Line, LW, P, Panel, RIM, tube} from '../ink';
import {arcBand, ArtProps, Cable, ChainRun, Footpeg, forkFrame, Indicator, Mirror, PlateEdge, Rod, TailGlow, tailFill} from './common';

/**
 * Yamaha R15 V4 (fully-faired 155 cc supersport), right side, facing right. No badges / script / logos.
 *
 * Reference spec (Yamaha India / spec sheets):
 *   length 1,990 mm · wheelbase 1,325 mm · seat 815 mm · height 1,135 mm · width 725 mm · clearance 170 mm
 *   100/80-17 front, 140/70-17 rear on 5-twin-spoke alloys, 37 mm USD fork (gold inner tubes on some
 *   schemes), aluminium swingarm, Deltabox frame, liquid-cooled single, clip-ons, rear-set pegs.
 * Side-profile landmarks traced from a studio right-side photo scaled to the wheelbase (cm, rear-axle origin):
 *   sharp nose tip ≈ (143, −72) with the central projector slot; smoked screen up to ≈ (125, −112)
 *   fairing-mounted mirrors ≈ (132, −107); clip-on grips ≈ (98, −92) below the top yoke
 *   tank top ≈ −96 at x 66–80; rider seat ≈ −83 at x 20–48; high split tail: pillion pad ≈ −96, tip ≈ (−23, −101)
 *   lower (matte) fairing / belly pan x 55–118 down to ≈ −17; long angular muffler (−10, −50)→(52, −24)
 *   alloy rear-set hanger x 27–45; swingarm-free tail tidy with plate + indicators ≈ (−33, −68).
 * Livery 'default': mostly gloss/matte black, R15-blue (#1F5BFF) pinstripes + rim tape + caliper,
 *   ONE generic green (#3BE36B) three-slash claw scratch on the side fairing. No energy-drink or maker marks.
 */
const S = BIKE.r15;
const WB = S.wheelbase;
const RR = S.rearR;
const FR = S.frontR;
const FA: P = [WB, -FR];
const fp = forkFrame(FA, S.rake);

const BLACK = '#16171A';
const BLACK_SH = '#060607';
const MATTE = '#232428';
const MATTE_SH = '#111214';
const GLOSS = '#565A62';
const BLUE = '#1F5BFF';
const GREEN = '#3BE36B';
const SATIN = '#2A2C30';
const METAL = '#34373C';
const ALU = '#8E939A';
const ALU_SH = '#5C6168';
const GOLD = '#C9A23A';

export const R15Art: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel}) => {
  const B = `translate(0 ${bob})`;
  const pivot: P = [50, -46 + bob];
  const axle: P = [0, -RR];
  const grip: P = S.pose.hand;

  return (
    <g>
      {/* ================= far side ================= */}
      <g transform={B}>
        <Indicator x={-35} y={-68.6} on={lights.left} far r={1.7} />
        <Mirror base={[125, -95]} head={[131, -106]} shape="blade" far />
        <path d={tube(fp(28, -2.6), fp(66, -2.6), 5.4)} fill="#111113" stroke={INK} strokeWidth={LD} />
        <path d={tube([grip[0] - 3, grip[1] - 1], [fp(62, -2)[0], fp(62, -2)[1]], 3, 3)} fill="#0E0E10" stroke={INK} strokeWidth={LD} />
        <Footpeg at={[41, -36]} len={7} rubber="#0E0E10" plate="#1A1B1E" />
      </g>
      <path d={tube(fp(3, -2.6), fp(30 + bob * 0.9, -2.6), 3.4)} fill="#8A7020" stroke={INK} strokeWidth={LD} />
      <ChainRun front={[58, -42 + bob]} fr={3.2} rear={axle} rr={9.6} />

      {/* ================= wheels ================= */}
      {rearWheel}
      {frontWheel}

      {/* ================= aluminium swingarm + hugger ================= */}
      <Panel d={`M${pivot[0] + 2} ${pivot[1] - 4.4} C${30} ${pivot[1] - 5} ${12} ${axle[1] - 4} ${axle[0] + 1} ${axle[1] - 3} L${axle[0] - 3} ${axle[1] + 0.6} L${axle[0] + 1.5} ${axle[1] + 3} C${14} ${axle[1] + 3.4} ${30} ${pivot[1] + 5} ${pivot[0] + 1} ${pivot[1] + 4} Z`} fill={ALU} shade={ALU_SH} sh={[0, -1.6]} rim="#D9DCE0" rimW={[0, 0.7]} />
      <Line d={`M${pivot[0] - 6} ${pivot[1] - 0.6} C32 ${pivot[1] - 1} 14 ${axle[1] - 0.6} ${axle[0] + 6} ${axle[1]}`} c={ALU_SH} w={0.6} />
      <rect x={-3.4} y={-RR - 2.4} width={7} height={4.8} rx={1.2} fill={METAL} stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-RR} r={1.5} fill="#A6AAB0" stroke={INK} strokeWidth={0.6} />
      <Panel d={arcBand(axle, RR + 1.4, RR + 4.4, -152, -60, 0.6, 1.6)} fill={BLACK} shade={BLACK_SH} sh={[0.5, -1]} />

      {/* ================= sprung body ================= */}
      <g transform={B}>
        {/* tail tidy: hanger, plate, indicator, plate lamp */}
        <Panel d="M-12 -88 C-20 -86 -26 -84 -31 -81.6 L-34.4 -66 L-31.4 -65.4 L-28.4 -78.4 C-22 -81 -18 -82.6 -12 -84 Z" fill={BLACK} shade={BLACK_SH} sh={[0.6, -0.8]} />
        <PlateEdge x={-34} y={-66} h={13} tilt={16} />
        <Indicator x={-34.6} y={-69.4} on={lights.right} stalkTo={[-30, -71]} r={1.8} />

        {/* subframe / seat rail (black) + pillion peg on an alloy hanger */}
        <Rod pts={[[58, -64], [26, -76], [-4, -86]]} w={2.6} fill={SATIN} />
        <Panel d="M22 -60 L30 -74 L33 -73 L26 -58 Z" fill={ALU} shade={ALU_SH} sh={[0.4, -0.6]} stroke={LD + 0.2} />
        <Footpeg at={[20, -58.6]} len={6} />

        {/* frame side cover (black, between seat and fairing) */}
        <Panel d="M24 -78 L62 -78.6 L66 -62 L58 -52 L46 -50 Q38 -58 30 -66 Z" fill={MATTE} shade={MATTE_SH} sh={[1, -1.4]} />
        <circle cx={60} cy={-58} r={1.2} fill={METAL} stroke={INK} strokeWidth={0.4} />

        {/* engine (mostly hidden): dark crankcase showing behind the lower fairing */}
        <Panel d="M50 -52 C54 -56 62 -58 72 -56 L78 -40 L76 -24 L58 -24 C52 -26 48 -32 48 -40 Z" fill="#2E3035" shade="#141517" sh={[1.4, -1.6]} />
        <circle cx={60} cy={-38} r={4.4} fill="#26282C" stroke={INK} strokeWidth={LD} />
        <circle cx={pivot[0]} cy={-46} r={2.2} fill={METAL} stroke={INK} strokeWidth={LD} />

        {/* long angular muffler with alloy end cap */}
        <Rod pts={[[88, -30], [74, -24], [58, -24.6]]} w={3.4} fill="#26272B" />
        <Panel d="M-9.6 -51.6 L44 -34.6 Q52 -31.4 55 -28 L55.4 -23.6 Q53 -20.6 48 -21.6 L-4 -37.6 Q-10.4 -39.6 -10.6 -44 L-10.6 -49 Q-10.4 -51.2 -9.6 -51.6 Z" fill="#1C1D20" shade={BLACK_SH} sh={[0.8, -2]} />
        <path d="M0 -46.8 L44 -32.8" stroke="#3A3C41" strokeWidth={0.7} strokeLinecap="round" />
        <Panel d="M-10.6 -49.2 L-1 -48 L0.4 -38.8 L-10.4 -40.8 Z" fill="#C9CDD2" shade="#8A8F96" sh={[0.4, -0.8]} stroke={LD} />
        <ellipse cx={-10.6} cy={-45} rx={0.9} ry={3.2} fill={INK} />

        {/* alloy rear-set hanger + rider peg + brake lever */}
        <Panel d="M34 -50 L44 -50 L48 -40 L46 -32 L40 -31 L36 -40 Z" fill={ALU} shade={ALU_SH} sh={[0.6, -0.8]} rim="#E2E5E8" stroke={LD + 0.2}>
          <circle cx={42} cy={-43} r={1.6} fill={ALU_SH} />
          <circle cx={40} cy={-37} r={1.2} fill={ALU_SH} />
        </Panel>
        <Footpeg at={[43, -37]} len={8} plate={ALU} rubber="#2A2B2F" />
        <Line d="M45 -34 L56 -31" w={1.2} c={ALU_SH} />

        {/* ---- bodywork ---- */}
        {/* high split tail: lower black cowl + upper tail section with LED tail lamp */}
        <Panel d="M30 -78 C18 -82 4 -86 -10 -90.4 C-18 -93 -22 -96 -23.6 -99.6 L-19.6 -98.6 C-14 -95.4 -4 -92 10 -88 L32 -81.4 Z" fill={MATTE} shade={MATTE_SH} sh={[0.6, -1]} />
        <TailGlow x={-21} y={-95.6} brake={lights.brake} r={2} />
        <path d="M-22.4 -98 L-16 -93.6" stroke={tailFill(lights.brake)} strokeWidth={2} strokeLinecap="round" />
        <Panel d="M-23.8 -101.6 C-14 -100 -2 -98.6 10 -95.8 C18 -93.6 24 -90.6 30 -86 L34 -80.2 L20 -84.6 C8 -88.6 -6 -92.4 -19.4 -98.4 Z" fill={BLACK} shade={BLACK_SH} sh={[0.8, -1.4]} rimW={[-0.5, 0.8]}>
          <path d="M-18 -98.2 C-6 -93.2 8 -89 22 -85" fill="none" stroke={BLUE} strokeWidth={0.8} />
        </Panel>
        {/* pillion pad */}
        <Panel d="M-10 -97.6 C-2 -97.4 6 -96.6 12 -95.2 Q15.4 -94 15 -91.4 L4 -93 L-10 -95.4 Z" fill="#1E1F22" shade={false} rimW={[-0.4, 0.6]} stroke={LD + 0.2} />
        {/* rider seat */}
        <Panel d="M52 -86 C46 -83.6 36 -82.6 26 -83 C20 -83.4 16.6 -85.6 15 -89.4 L14 -85.4 C16 -81.6 22 -79.6 30 -79.4 L52 -80.6 Z" fill="#1E1F22" shade={BLACK_SH} sh={[0.8, -1.2]} rimW={[-0.4, 0.7]} />

        {/* sculpted tank */}
        <Panel
          d="M96 -84.6 C96.6 -89 95 -92.6 90.6 -94.6 C84 -97.4 72 -97.6 64 -95.2 C58 -93.4 54 -90 51 -86.4 L52 -80.4 C60 -79.6 72 -80 84 -81.4 Z"
          fill={BLACK}
          shade={BLACK_SH}
          sh={[2.6, -3.2]}
          rimW={[-1, 1.1]}
        >
          <path d="M58 -90.6 C66 -95 78 -96 90 -94" fill="none" stroke={GLOSS} strokeWidth={1.6} strokeLinecap="round" />
          <path d="M58 -85 C64 -89.6 74 -91.4 84 -89.4 C80 -85 70 -83 58 -83.4 Z" fill="#202125" />
        </Panel>

        {/* lower matte fairing / belly pan */}
        <Panel d="M66 -56 L112 -58.6 Q118 -58.6 117 -53 L104 -24 Q101 -18 94 -17.6 L60 -17 Q54 -17.4 54 -22 L58 -36 Q60 -48 66 -56 Z" fill={MATTE} shade={MATTE_SH} sh={[1.4, -1.8]}>
          <path d="M70 -40 L104 -42 L98 -30 L74 -28.6 Z" fill="#1A1B1E" />
          {[0, 1, 2].map((k) => (
            <path key={k} d={`M${78 + k * 6} -37.6 L${82 + k * 6} -31.4`} stroke="#2E3035" strokeWidth={1.1} strokeLinecap="round" />
          ))}
        </Panel>
        <path d="M60 -19.4 L96 -20" stroke={BLUE} strokeWidth={0.7} strokeLinecap="round" />

        {/* upper fairing: sharp, layered, nose with central projector slot */}
        <Panel
          d="M64 -80 L96 -84.4 L112 -90 L126 -88 Q138 -84 143.6 -74 L142.4 -70.4 Q140 -68.4 136 -68.6 L122 -64 L108 -56 L94 -50 L82 -52 Q74 -56 70 -64 Z"
          fill={BLACK}
          shade={BLACK_SH}
          sh={[2.4, -2.8]}
          rimW={[-1, 1]}
        >
          {/* layered side panel + vent */}
          <path d="M84 -76 L118 -80 L130 -74 L112 -66 L96 -58 L86 -62 Z" fill="#1F2024" />
          <path d="M100 -64 L118 -72 L122 -70 L106 -61.6 Z" fill="#0C0C0E" />
          {/* blue edge pinstripe along the fairing's lower blade */}
          <path d="M141 -69.6 L122 -64.6 L108 -56.6 L94 -50.6" fill="none" stroke={BLUE} strokeWidth={1.1} strokeLinejoin="round" />
          <path d="M70 -79 L96 -82.8 L111 -88" fill="none" stroke={GLOSS} strokeWidth={0.9} strokeLinecap="round" />
          {/* ONE generic green claw scratch: three slashes */}
          {[0, 1, 2].map((k) => (
            <path key={k} d={`M${96 + k * 4.6} ${-77 + k * 0.6} C${99 + k * 4.6} ${-72 + k * 0.4} ${100 + k * 4.4} ${-67 + k * 0.4} ${99 + k * 4.2} ${-62.4 + k * 0.6} L${100.6 + k * 4.4} ${-63.2 + k * 0.6} C${102 + k * 4.4} ${-68 + k * 0.4} ${101.4 + k * 4.6} ${-73 + k * 0.4} ${97.6 + k * 4.6} ${-77.6 + k * 0.6} Z`} fill={GREEN} />
          ))}
        </Panel>
        {/* nose detail: central projector slot + DRL eye */}
        <path d="M143.2 -73.6 L141.4 -70.6 L137 -70.6 L138.6 -73.4 Z" fill={lights.head ? '#FFF7DD' : '#2B3038'} stroke={INK} strokeWidth={LD} />
        <path d="M136.4 -80.6 L130 -84.6 L132.4 -85.6 L138.6 -81.6 Z" fill={lights.head ? '#FFFFFF' : '#B9C6D4'} stroke={INK} strokeWidth={0.4} />
        {lights.head ? <Glow cx={150} cy={-72} r={24} color="#FFF3C4" o={0.55} /> : null}
        {/* intake edge in blue */}
        <path d="M142 -69.6 L136.8 -69.2" stroke={BLUE} strokeWidth={1.2} strokeLinecap="round" />

        {/* smoked screen */}
        <path d="M107.6 -91.4 L106.4 -105.6 Q107 -110.4 111.6 -111.6 Q114.6 -111.8 116.4 -109.4 L139.6 -80.6 L128 -85.6 Z" fill="#4B5866" fillOpacity={0.6} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
        <path d="M112 -108.6 L134 -82.6" stroke={RIM} strokeWidth={0.7} opacity={0.6} fill="none" strokeLinecap="round" />

        {/* fairing-mounted mirror (near) + front indicator integrated in the mirror */}
        <Mirror base={[124, -93]} head={[129, -104]} shape="blade" fill={BLACK} />
        <Indicator x={131.6} y={-101.4} on={lights.right} r={1.2} rx={2.4} />

        {/* ---- front end, sprung: USD outer tube, top yoke, clip-on ---- */}
        <Panel d={tube(fp(28), fp(66), 6, 6.2, false)} fill="#1A1B1E" shade="#0B0B0C" sh={[2.2, 1]} rim="#3E4148" rimW={[-0.7, -0.3]} ht={false} />
        <Panel d={tube(fp(66, -8), fp(66, 3.6), 2.8, 2.8, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
      </g>

      {/* fork: gold inner tube + axle clamp (unsprung), front fender, blue caliper (in Wheel) */}
      <Panel d={tube(fp(2.5), fp(30 + bob * 0.9), 4, 4, false)} fill={GOLD} shade={false} rim="#F1DC93" rimW={[-0.5, -0.2]} />
      <Panel d={tube(fp(-2.4, 0.4), fp(8, 0.4), 5.6, 5, true)} fill={SATIN} shade={false} rim={false} stroke={LD + 0.3} />
      <circle cx={FA[0]} cy={FA[1]} r={1.6} fill="#A6AAB0" stroke={INK} strokeWidth={0.6} />
      <Panel d={`M${FA[0] - 22} ${FA[1] - 24} C${FA[0] - 12} ${FA[1] - 34} ${FA[0] + 8} ${FA[1] - 35.6} ${FA[0] + 20} ${FA[1] - 27} L${FA[0] + 16} ${FA[1] - 26} C${FA[0] + 6} ${FA[1] - 32} ${FA[0] - 10} ${FA[1] - 31.4} ${FA[0] - 19} ${FA[1] - 22.6} Z`} fill={BLACK} shade={BLACK_SH} sh={[0.5, -1]} rimW={[0, 0.8]}>
        <path d={`M${FA[0] - 14} ${FA[1] - 30} C${FA[0] - 6} ${FA[1] - 33.6} ${FA[0] + 6} ${FA[1] - 33.8} ${FA[0] + 15} ${FA[1] - 28.6}`} fill="none" stroke={BLUE} strokeWidth={0.7} />
      </Panel>
      <Cable d={`M${fp(10, -2.4).join(' ')} Q${fp(36, -6).join(' ')} ${fp(60, -5).join(' ')}`} />

      <g transform={B}>
        <path d={tube(fp(27.5), fp(30), 6.4, 6.4, false)} fill="#0E0E10" stroke={INK} strokeWidth={LD} />
        {/* clip-on bar under the top yoke, grip, lever */}
        <Rod pts={[fp(62, -1), [grip[0] + 4, grip[1]]]} w={2.6} fill={SATIN} />
        <path d={tube([grip[0] + 4, grip[1]], [grip[0] - 4, grip[1] + 0.8], 3.6, 3.6)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <rect x={grip[0] + 3.4} y={grip[1] - 2.6} width={3.6} height={4.4} rx={1} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <Line d={`M${grip[0] + 5} ${grip[1] + 0.8} Q${grip[0] + 9} ${grip[1] + 2.8} ${grip[0] + 12} ${grip[1] + 3}`} w={1.2} c="#4C4F55" />
        <Cable d={`M${grip[0] + 6} ${grip[1] + 2} Q${grip[0] + 10} ${grip[1] + 12} ${fp(52, -5)[0]} ${fp(52, -5)[1]}`} />
      </g>
    </g>
  );
};
