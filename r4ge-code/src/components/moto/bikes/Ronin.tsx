import React from 'react';
import {BIKE} from '../geometry';
import {AMBER, AMBER_OFF, f, Glow, INK, LD, Line, LW, P, Panel, RIM, tube} from '../ink';
import {Wheel} from '../Wheel';
import {ArtProps, Bolts, BrakeHose, Cable, ChainRun, CoilShock, Footpeg, forkFrame, arcBand, Mirror, PlateEdge, pol, Rod, TailGlow, Seam, tailFill} from './common';

/**
 * The Captain's TVS-Ronin-225-style roadster, right side, facing right. No badges, no lettering.
 *
 * v3: redrawn from the client's photos of the REAL bike (all black, lightly scrambled):
 *   - HIGH front fender: a long thin blade on the lower yoke, just under the headlamp, with a clear
 *     air gap over the tyre (no low hugger on the wheel)
 *   - black USD fork, round headlamp in a black shell with a small cowl (the garland on the real
 *     bike is deliberately left out: client request)
 *   - black thin-spoke alloys with white rim tape (blocks, never letters), block-pattern tyres,
 *     gold calipers on petal discs
 *   - gloss tank with a grey recessed knee panel + ribbed rubber pad; brushed-silver accent block
 *     ahead of the gloss side cover
 *   - black single, round blank clutch cover, tubular engine guard, bash plate, copper header
 *   - SHORT FAT carbon can, slightly upswept (abstract green/white decal: not a logo)
 *   - one-piece stepped seat with red stitching; pillion backrest on two posts + flat luggage plate;
 *     LED strip tail lamp; tail-tidy hanger with slim LED indicators and a BLANK plate
 *   - flat bar with a yellow/black bar pad, phone mount, tall near mirror / lower far mirror
 *
 * Reference spec (brochure): length 2,040 mm · wheelbase 1,357 mm · seat 795 mm · clearance 181 mm,
 * 110/70-17 front, 130/70-17 rear, 41 mm USD fork, monoshock, 225.9 cc air/oil-cooled single.
 * Geometry (wheelbase, radii, rake, seat / peg / grip anchors) is BIKE.ronin and is NOT changed here.
 *
 * Liveries: 'default' (= undefined, = 'high-fender', kept as an alias) → the real bike as above.
 *           'stock' → cheap flag for old episodes: low hugger fender on the wheel, no engine guard,
 *                     no backrest / luggage plate, no bar pad / phone, plain wheels.
 */
const S = BIKE.ronin;
const WB = S.wheelbase;
const RR = S.rearR;
const FR = S.frontR;
const FA: P = [WB, -FR];
const fp = forkFrame(FA, S.rake);

const BLACK = '#1E1F22'; // gloss paint
const BLACK_SH = '#0A0A0B';
const GLOSS = '#5A5E66';
const SATIN = '#2A2C30'; // frame, guard, brackets
const METAL = '#34373C';
const ENG = '#232528';
const FIN = '#8D9298';
const SILVER = '#AEB3BA';
const SILVER_SH = '#6C7178';
const COPPER = '#B4744C';
const GOLD = '#D0A93C';
const STITCH = '#C6392E';
const PAD_Y = '#F2C230';
const TAPE = '#F1EEE6';

type WheelProps = React.ComponentProps<typeof Wheel>;
/** Re-dress a wheel the wrapper built (spin / blur stay the wrapper's). */
const dress = (w: React.ReactNode, extra: Partial<WheelProps>): React.ReactNode => (React.isValidElement<WheelProps>(w) ? React.cloneElement(w, extra) : w);

// exhaust can frame: u = cm along the can axis (rearward, slightly up), v = cm across (up)
const CAN_O: P = [32, -23.8];
const CAN_A = (14.6 * Math.PI) / 180;
const E = (u: number, v = 0): P => [CAN_O[0] - Math.cos(CAN_A) * u + Math.sin(CAN_A) * v, CAN_O[1] - Math.sin(CAN_A) * u - Math.cos(CAN_A) * v];
const canBody = `M${f(E(0, 5.8))} L${f(E(42, 6.7))} Q${f(E(48, 6.7))} ${f(E(50, 4.2))} L${f(E(50, -4.2))} Q${f(E(48, -6.7))} ${f(E(42, -6.7))} L${f(E(0, -5.8))} Z`;
const canCap = `M${f(E(41, 6.7))} L${f(E(42, 6.7))} Q${f(E(48, 6.7))} ${f(E(50, 4.2))} L${f(E(50, -4.2))} Q${f(E(48, -6.7))} ${f(E(42, -6.7))} L${f(E(41, -6.7))} Z`;
/** carbon twill: two families of fine diagonal lines in the can frame (clipped to the body) */
const weave = (() => {
  let d = '';
  for (let u = -14; u <= 58; u += 1.7) d += `M${f(E(u, -7.4))} L${f(E(u + 9.5, 7.4))} `;
  for (let u = -6; u <= 64; u += 1.7) d += `M${f(E(u, -7.4))} L${f(E(u - 9.5, 7.4))} `;
  return d;
})();

/** Slim LED indicator (capsule). */
const SlimInd: React.FC<{x: number; y: number; on: boolean; far?: boolean; len?: number; rot?: number}> = ({x, y, on, far, len = 5.4, rot = 0}) => (
  <g opacity={far && !on ? 0.85 : 1}>
    {on ? <Glow cx={x} cy={y} r={12} color={AMBER} o={0.9} /> : null}
    <g transform={`rotate(${rot} ${x} ${y})`}>
      <rect x={x - len / 2} y={y - 1.05} width={len} height={2.1} rx={1.05} fill="#141416" stroke={INK} strokeWidth={LD} />
      <rect x={x - len / 2 + 0.7} y={y - 0.5} width={len - 1.4} height={1} rx={0.5} fill={on ? '#FFE07A' : far ? '#7A5420' : AMBER_OFF} />
    </g>
  </g>
);

export const RoninArt: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel, livery, detail = 'full'}) => {
  const stock = livery === 'stock';
  const fine = detail === 'full' && !stock;
  const B = `translate(0 ${bob})`;
  const pivot: P = [48, -43 + bob];
  const axle: P = [0, -RR];
  const hl: P = fp(57, 11.5); // headlamp centre ≈ (123, −86)
  const grip: P = [93, -106];

  const rear = stock ? rearWheel : dress(rearWheel, {style: 'thin9', tread: 'block', rimTape: TAPE, discPetal: true, discColor: '#70757C', caliperColor: GOLD, caliperAngle: -104});
  const front = stock ? frontWheel : dress(frontWheel, {style: 'thin9', tread: 'block', rimTape: TAPE, discPetal: true, discColor: '#70757C', caliperColor: GOLD, caliperAngle: -163});

  return (
    <g>
      {/* ================= far side ================= */}
      <g transform={B}>
        <SlimInd x={-26.4} y={-67} on={lights.left} far len={4.6} rot={-8} />
        <SlimInd x={hl[0] - 10} y={hl[1] + 5.4} on={lights.left} far len={4.6} />
        {/* far (left) mirror: shorter stalk, sits lower and further back than the tall near one */}
        <Mirror base={[95, -107]} head={[87, -120.4]} far />
        {/* far fork leg */}
        <path d={tube(fp(30, -2.6), fp(74, -2.6), 5.4)} fill="#121214" stroke={INK} strokeWidth={LD} />
        <Footpeg at={[49, -34]} len={7} rubber="#0E0E10" plate="#1A1B1E" />
      </g>
      <path d={tube(fp(3, -2.6), fp(32 + bob * 0.9, -2.6), 3.6)} fill="#111113" stroke={INK} strokeWidth={LD} />

      {/* chain + sprockets (left side, seen through the wheel) */}
      <ChainRun front={[56, -40 + bob]} fr={3.6} rear={axle} rr={9.2} />

      {/* ================= wheels ================= */}
      {rear}
      {front}

      {/* ================= swingarm + inner hugger (unsprung) ================= */}
      <Panel d={`M${pivot[0] + 2} ${pivot[1] - 3.6} L${axle[0] + 1} ${axle[1] - 3.2} L${axle[0] - 3.4} ${axle[1] + 0.6} L${axle[0] + 1.5} ${axle[1] + 3.2} L${pivot[0] + 1} ${pivot[1] + 3.4} Z`} fill={BLACK} shade={BLACK_SH} sh={[0, -1.4]} rimW={[0, 0.7]} />
      <Line d={`M${pivot[0] - 4} ${pivot[1] + 0.2} L${axle[0] + 6} ${axle[1] + 0.2}`} c="#45484E" w={0.5} />
      <rect x={-3.6} y={-RR - 2.5} width={7.2} height={5} rx={1.2} fill={METAL} stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-RR} r={1.5} fill="#A6AAB0" stroke={INK} strokeWidth={0.6} />
      {/* inner hugger: satin flap over the upper-front of the rear tyre */}
      <Panel
        d={`M${f(pol(axle, RR + 2.6, -84))} A${RR + 2.6} ${RR + 2.6} 0 0 1 ${f(pol(axle, RR + 2.6, -38))} L${f(pol(axle, RR - 4.5, -33))} L${f(pol(axle, 19.5, -60))} L${f(pol(axle, RR - 1.5, -86))} Z`}
        fill="#1A1B1E"
        shade={BLACK_SH}
        sh={[0.8, -1.2]}
        rimW={[-0.4, 0.7]}
        rim="#4C5057"
      />
      {fine ? (
        <g>
          {/* chain-adjuster marks, rear brake hose clipped to the arm, hugger bolts */}
          <path d="M6 -33.4 L6 -30.4 M8 -33.6 L8 -31 M10 -33.8 L10 -30.8" stroke="#8C9095" strokeWidth={0.4} strokeLinecap="round" />
          <BrakeHose d={`M3 ${-RR - 11} Q12 ${-RR - 14} 22 -39.4 L44 ${-45.4 + bob}`} />
          <Bolts at={[[16, -54], [23.6, -49.6]]} r={0.55} />
          <Line d={`M${f(pol(axle, RR + 1.2, -82))} A${RR + 1.2} ${RR + 1.2} 0 0 1 ${f(pol(axle, RR + 1.2, -42))}`} c="#5A5E66" w={0.45} />
        </g>
      ) : null}
      {/* side stand (folded) */}
      <path d={tube([62, -24 + bob], [40, -19.5], 2)} fill={SATIN} stroke={INK} strokeWidth={LD} />

      {/* ================= sprung body ================= */}
      <g transform={B}>
        {/* dark inner guard + exposed rear shock: no sky between the hugger, the seat and the side cover */}
        <path d="M14 -69 L54 -70 L54 -46 L40 -45 L33 -49.6 L25 -59 Z" fill="#111214" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        {fine ? <CoilShock a={[29.6, -65]} b={[41, -46.6]} w={5} spring="#9AA0A8" body="#1B1C1F" coils={7} /> : null}
        {/* subframe rails + pillion peg hanger */}
        <Rod pts={[[52, -62], [22, -70], [6, -72]]} w={2.6} fill={SATIN} />
        <Rod pts={[[33, -62], [29.5, -50], [27, -40.5]]} w={2} fill={SATIN} hi="#565A61" />
        <Rod pts={[[24, -63], [24.5, -50], [26, -40.5]]} w={1.8} fill="#1C1D20" />
        <Footpeg at={[26, -39.4]} len={7} />

        {/* long gloss rear fender blade, tail-tidy hanger, BLANK plate, slim LED indicators */}
        <Panel d="M11 -69 C3 -72 -8 -73.7 -18 -73.3 C-23 -73.1 -27 -72.1 -29.8 -70.4 L-29.3 -69 C-25 -70.3 -21 -70.9 -17 -70.9 C-8 -71 2 -69.4 9.5 -66 Z" fill={BLACK} shade={BLACK_SH} sh={[0.4, -0.9]} rimW={[-0.3, 0.7]} />
        <Line d="M6 -70.9 C-2 -72.9 -10 -73.4 -19 -72.9" c={GLOSS} w={0.55} />
        <path d={tube([-21.5, -70.2], [-28.6, -65.4], 1.9, 1.6)} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <PlateEdge x={-32.7} y={-61.7} h={12.4} tilt={50} />
        <rect x={-28.2} y={-66.3} width={2.2} height={1.4} rx={0.4} fill="#FFF6D8" stroke={INK} strokeWidth={0.4} transform="rotate(50 -27.1 -65.6)" />
        <SlimInd x={-23.6} y={-66.4} on={lights.right} rot={-8} />

        {/* tail unit under the pillion seat + LED strip tail lamp */}
        <Panel d="M30 -74 L-13 -80.4 Q-17 -80.6 -17 -78 L-15.6 -75 C-9 -73.6 -2 -72.4 4 -70.6 L12 -67.4 L28 -62 Z" fill="#1A1B1E" shade={BLACK_SH} sh={[0.5, -1.2]} rim="#4C5057" rimW={[-0.3, 0.6]} />
        <path d="M22 -71.6 L-8 -76.6" stroke="#3A3D43" strokeWidth={0.7} strokeLinecap="round" />
        <TailGlow x={-16.4} y={-77.6} brake={lights.brake} r={1.8} />
        <path d="M-9.4 -77.9 L-15.6 -78.6 Q-16.7 -78.6 -16.6 -77.5 L-16.2 -76.5" fill="none" stroke={INK} strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-9.4 -77.9 L-15.6 -78.6 Q-16.7 -78.6 -16.6 -77.5 L-16.2 -76.5" fill="none" stroke={tailFill(lights.brake)} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-10.4 -78.3 L-15 -78.8" fill="none" stroke={lights.brake ? '#FFC2B8' : '#D0544A'} strokeWidth={0.4} strokeLinecap="round" />

        {/* frame: front downtube + rear frame loop (backbone hidden by the tank) */}
        <Rod pts={[[103, -90], [101, -70], [99, -55]]} w={3.2} fill={SATIN} />
        <Rod pts={[[56, -73], [53, -60], [51, -45]]} w={3.4} fill={SATIN} />
        <circle cx={pivot[0]} cy={-43} r={2.2} fill={METAL} stroke={INK} strokeWidth={LD} />
        {/* dark backing (backbone, airbox, wiring) so no sky shows between tank, covers and engine */}
        <path d="M50 -78 L101 -74 L100.4 -56 L92 -47 L54 -47 Z" fill="#131416" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <path d="M78 -70.6 L98 -70 M78 -68.6 L97 -68" stroke="#2E3035" strokeWidth={0.6} strokeLinecap="round" />

        {/* ---- air/oil-cooled single (all black) ---- */}
        <g transform="translate(86 -48) rotate(7)">
          <path d="M-9 0 L-9 -24 L9 -24 L9 0 Z" fill="#1F2023" stroke={INK} strokeWidth={LD} />
          {[-2.5, -5.2, -7.9, -10.6, -13.3, -16, -18.7].map((y) => (
            <g key={y}>
              <rect x={-11} y={y - 1} width={22} height={1.9} rx={0.6} fill="#2A2C31" stroke={INK} strokeWidth={0.4} />
              <path d={`M-10.4 ${y - 0.7} L10.4 ${y - 0.7}`} stroke={FIN} strokeWidth={0.45} />
            </g>
          ))}
          <Panel d="M-11.5 -21 L11.5 -21 L11.8 -26.5 Q11 -29 7 -29 L-7 -29 Q-11 -29 -11.8 -26.5 Z" fill="#2A2C31" shade="#141517" sh={[1.2, -1.4]} rimW={[0, 0.6]} />
          <path d="M-10.8 -23.6 L10.8 -23.6 M-10.8 -26 L10.8 -26" stroke={FIN} strokeWidth={0.45} />
        </g>
        {fine ? (
          <g>
            {/* head bolts, spark plug + lead, oil-cooler line */}
            <Bolts at={[[80.6, -73.6], [97.4, -71.4], [81.6, -53], [95.6, -51.4]]} r={0.6} />
            <path d="M90.4 -66.6 Q87 -70 88.4 -74.6" fill="none" stroke={INK} strokeWidth={1.9} strokeLinecap="round" />
            <path d="M90.4 -66.6 Q87 -70 88.4 -74.6" fill="none" stroke="#B23A2C" strokeWidth={0.8} strokeLinecap="round" />
            <circle cx={90.6} cy={-66.4} r={1.1} fill="#D9DCE0" stroke={INK} strokeWidth={0.4} />
          </g>
        ) : null}
        {/* crankcase + gearbox */}
        <Panel
          d="M54 -48 C57 -52 64 -52 70 -50 L96 -49 C101 -47 103 -40 102 -33 C101 -26 96 -22.5 88 -22.5 L66 -22.5 C58 -22.5 53.5 -27 53.5 -34 Z"
          fill={ENG}
          shade="#111214"
          sh={[2, -2.4]}
        />
        {/* big round clutch cover: blank (no maker lettering), ring + bolts */}
        <Panel d="M76.5 -46 A9 8.8 0 1 1 76.4 -46 Z" fill="#2B2D32" shade="#131416" sh={[1.4, -1.6]} stroke={LD + 0.3}>
          <circle cx={76.5} cy={-37.2} r={5.2} fill="#1E1F22" />
          <path d="M72.6 -39.6 Q76.5 -42.4 80.4 -39.6" fill="none" stroke="#4A4E55" strokeWidth={0.7} strokeLinecap="round" />
        </Panel>
        <circle cx={76.5} cy={-37.2} r={5.2} fill="none" stroke={INK} strokeWidth={LD} />
        {[20, 80, 140, 200, 260, 320].map((a) => {
          const q = pol([76.5, -37.2], 7.2, a);
          return <circle key={a} cx={q[0]} cy={q[1]} r={0.5} fill={FIN} />;
        })}
        {/* front (generator) cover + oil filler */}
        <Panel d="M88 -45.5 Q95 -46.5 98.6 -41.5 Q100.6 -36 97.6 -30.6 Q93 -27.6 88.4 -30 Q86.6 -37 88 -45.5 Z" fill="#26282C" shade={false} stroke={LD + 0.2} rimW={[-0.4, 0.5]} rim="#454950" />
        <circle cx={93} cy={-37.6} r={1.5} fill="#191A1C" stroke={INK} strokeWidth={0.4} />
        <Panel d="M58 -46 Q63 -48 66.4 -44 L66.8 -33 Q64.6 -27.6 60 -28 Q55.4 -31 55.6 -38 Z" fill="#212327" shade={false} stroke={LD + 0.2} rim={false} />
        <Cable d="M98 -64 Q104 -74 104 -86" />
        {fine ? (
          <g>
            {/* case split line, cover bolts, oil sight glass + drain plug, breather hose */}
            <Seam d="M68 -48.6 L69.4 -45 M83.6 -30.4 Q84.6 -26 84 -23.4 M56 -27.8 Q70 -25.4 98 -26" w={0.5} hi="#454950" />
            <Bolts at={[[90, -43.4], [96.6, -40], [96.4, -32], [90, -30.6], [57.6, -43], [64.6, -44], [64.8, -32]]} r={0.5} c={FIN} />
            <circle cx={83.4} cy={-27.6} r={1.5} fill="#8A5A22" stroke={INK} strokeWidth={0.5} />
            <path d="M82.6 -28.2 L83.6 -28.5" stroke="#F1DC93" strokeWidth={0.4} strokeLinecap="round" />
            <BrakeHose d="M57 -47 Q55 -52 58 -56" />
            <path d="M93 -39 L93 -36.2 M91.6 -37.6 L94.4 -37.6" stroke="#5E636A" strokeWidth={0.4} />
          </g>
        ) : null}

        {/* exposed copper header, glimpsed in front of / below the guard */}
        <Rod pts={[[93.5, -66], [101.6, -62], [106.6, -52], [106, -40], [101.6, -30]]} w={4.8} fill={COPPER} hi="#E7B48F" />
        <path d="M103.4 -59.2 L106.6 -61.2 M105.4 -54.4 L109 -55 M104.4 -44.6 L108.4 -44.2" stroke="#7E4A2E" strokeWidth={0.5} strokeLinecap="round" />
        {/* black tubular engine guard (crash bar hoop), seen from its side */}
        {!stock ? (
          <g>
            <Rod pts={[[95, -69.4], [100.6, -69.2], [103.4, -65.4], [102, -50.6], [98.8, -45.6], [93.6, -44.8]]} w={3.8} fill="#18191C" hi="#6A6F77" line={LD + 0.25} />
            <circle cx={95} cy={-69.4} r={1.1} fill="#8C9095" stroke={INK} strokeWidth={0.4} />
            <circle cx={93.6} cy={-44.8} r={1.1} fill="#8C9095" stroke={INK} strokeWidth={0.4} />
          </g>
        ) : null}

        {/* link pipe (black, riveted) → short fat carbon can, slightly upswept */}
        <Rod pts={[[66, -21.6], [52, -21.6], E(-6.5)]} w={5.4} fill="#1A1B1E" hi="#565A61" />
        {[46, 54].map((x) => (
          <circle key={x} cx={x} cy={-21.9} r={0.6} fill="#8C9095" />
        ))}
        {/* sump guard / bash plate */}
        <Panel d="M56.5 -27.6 L60.4 -18.8 Q62 -16.4 66 -16.4 L88 -16.4 Q96 -16.8 100 -23.6 L105.2 -33.6 Q105.6 -36.6 102.6 -36.4 L96.6 -35.2 L93 -27.4 Q91.4 -25.4 88 -25.4 L62 -26.2 Z" fill="#1B1C1F" shade={BLACK_SH} sh={[1, -1.6]} rimW={[-0.3, 0.7]} rim="#555960" />
        <path d="M66 -20.4 L86 -20.2 M70 -18.4 L84 -18.3" stroke="#34373C" strokeWidth={0.6} strokeLinecap="round" />
        <rect x={71} y={-25.6} width={4.6} height={2} rx={0.6} fill="#8C9095" stroke={INK} strokeWidth={0.4} />
        {/* can: inlet cone, carbon body, satin end cap, outlet */}
        <path d={`M${f(E(-7, 2.9))} L${f(E(0.4, 5.6))} L${f(E(0.4, -5.6))} L${f(E(-7, -2.9))} Z`} fill="#3A3D43" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <Line d={`M${f(E(-6, 1.6))} L${f(E(0, 3.4))}`} c="#8A8F96" w={0.5} />
        <Panel d={canBody} fill="#17181A" shade={BLACK_SH} sh={[0.4, -2.2]} rim={false} ht={false}>
          <path d={weave} fill="none" stroke="#3C4046" strokeWidth={0.32} />
          <path d={`M${f(E(2, 3.7))} L${f(E(40, 4.5))}`} stroke="#70757D" strokeWidth={1.1} strokeLinecap="round" opacity={0.9} />
          <path d={`M${f(E(4, 2.5))} L${f(E(30, 2.9))}`} stroke="#C9CED6" strokeWidth={0.35} strokeLinecap="round" opacity={0.7} />
        </Panel>
        <path d={canCap} fill="#222327" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <Line d={`M${f(E(42.4, 4.8))} Q${f(E(46.6, 5.2))} ${f(E(48.6, 3.2))}`} c="#6A6E76" w={0.55} />
        {/* clamp band + hanger strap */}
        <path d={`M${f(E(8.6, 6))} L${f(E(8.6, -6))}`} stroke={INK} strokeWidth={2.2} strokeLinecap="round" />
        <path d={`M${f(E(8.6, 5.8))} L${f(E(8.6, -5.8))}`} stroke="#5B5F66" strokeWidth={1.2} strokeLinecap="round" />
        <path d={tube(E(8.6, 5.9), [26.4, -38], 1.6, 1.4)} fill={SATIN} stroke={INK} strokeWidth={LD} />
        {/* abstract green / white decal (two slanted bars: deliberately not a logo) */}
        <g>
          <path d={`M${f(E(21, 2.4))} L${f(E(32.6, 2.8))} L${f(E(31.8, -0.4))} L${f(E(20.2, -0.8))} Z`} fill="#F4F4EF" stroke={INK} strokeWidth={0.35} strokeLinejoin="round" />
          <path d={`M${f(E(21.6, 1.8))} L${f(E(25.4, 1.95))} L${f(E(24.8, -0.05))} L${f(E(21, -0.2))} Z`} fill="#58C23A" />
          <path d={`M${f(E(26.4, 1.7))} L${f(E(31.4, 1.9))}`} stroke="#58C23A" strokeWidth={0.55} />
          <path d={`M${f(E(26.2, 0.5))} L${f(E(30.2, 0.65))}`} stroke="#2A2C30" strokeWidth={0.45} />
        </g>
        <ellipse cx={E(50.1)[0]} cy={E(50.1)[1]} rx={1.5} ry={4.1} fill="#33363B" stroke={INK} strokeWidth={LD} transform={`rotate(14.6 ${f(E(50.1))})`} />
        <ellipse cx={E(50.3)[0]} cy={E(50.3)[1]} rx={0.8} ry={2.8} fill={INK} transform={`rotate(14.6 ${f(E(50.3))})`} />

        {/* grey plastic cover + brushed-silver accent block ahead of the side cover */}
        <Panel d="M41 -50.4 L56.4 -51.2 L57 -42.4 L42.4 -41.4 Z" fill="#3A3D43" shade="#1D1E21" sh={[0.8, -1]} rim={false} stroke={LD + 0.2} />
        <circle cx={44.6} cy={-48} r={0.55} fill="#8C9095" />
        <circle cx={53.6} cy={-48.6} r={0.55} fill="#8C9095" />
        <Panel d="M63.6 -57.4 L73.4 -58 L70.4 -50 L61.6 -49.4 Z" fill="#62676E" shade="#3C4046" sh={[0.6, -0.8]} rim={false} stroke={LD + 0.2} />
        <Panel d="M64.4 -69 L74.6 -69.6 Q76.9 -69.6 76.7 -67.2 L75.4 -60 Q75 -58.2 73 -58.1 L63.8 -57.6 Z" fill={SILVER} shade={SILVER_SH} sh={[0.8, -1]} stroke={LD + 0.25}>
          <path d="M64.6 -67 L76.4 -67.7" stroke="#E6E9ED" strokeWidth={0.7} />
        </Panel>
        {[0, 1, 2].map((i) =>
          [0, 1].map((j) => <rect key={`${i}${j}`} x={67 + i * 2.3} y={-64.8 + j * 1.9} width={1.5} height={1.1} rx={0.3} fill="#4A4E55" />),
        )}
        {fine ? (
          <g>
            <Bolts at={[[65.8, -60], [74, -60.4], [69.8, -52]]} r={0.5} />
            {/* brushed grain on the silver block */}
            <path d="M65.6 -66 L75.4 -66.5 M65.4 -61.2 L74.8 -61.7" stroke="#8A8F96" strokeWidth={0.3} />
          </g>
        ) : null}
        {/* silver shoulder stripe over the side cover + satin strip under the tank */}
        <path d="M30 -70.4 L64.6 -72.2 L64.4 -68.6 L44 -68 Z" fill="#8F949B" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <path d="M64.6 -72.2 L100 -71.6 L99 -68.8 L76.6 -69 L74.6 -69.6 L64.4 -69 Z" fill="#17181A" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />

        {/* gloss side cover (blank: no model name) */}
        <Panel d="M25 -66.6 L60 -68 Q63 -68 63 -65 L62 -56.6 Q61 -51.4 56 -50.4 L40 -48.4 Q33.6 -48 30 -51.6 L24.4 -59.6 Q23 -63.4 25 -66.6 Z" fill={BLACK} shade={BLACK_SH} sh={[1.4, -1.8]}>
          <path d="M31 -63.6 L56.4 -64.8 Q58.8 -64.8 58.6 -62.6 L57.8 -57 Q57.2 -54 53.4 -53.4 L41 -51.8 Q36 -51.4 33.6 -54.4 Z" fill="#26282C" />
          <path d="M32 -62.4 L49 -63.2 L47.6 -60.8 L33.4 -60.2 Z" fill="#3A3D43" opacity={0.9} />
        </Panel>
        <path d="M31 -63.6 L56.4 -64.8 Q58.8 -64.8 58.6 -62.6 L57.8 -57 Q57.2 -54 53.4 -53.4 L41 -51.8 Q36 -51.4 33.6 -54.4 Z" fill="none" stroke={INK} strokeWidth={LD} />
        <path d="M31.8 -63.2 L56.4 -64.3" stroke={GLOSS} strokeWidth={0.6} />
        <path d="M28.6 -65.4 L51 -66.3" stroke="#8F949B" strokeWidth={0.4} />

        {fine ? <Bolts at={[[28.4, -61.4], [60.6, -58.4], [38.6, -50.4]]} r={0.6} /> : null}
        {/* black shroud ahead of the tank */}
        <Panel d="M98 -87 Q104.8 -87.6 106.6 -83 L105.6 -74.6 Q104.2 -71.4 98 -71.6 Z" fill="#17181A" shade={false} rim="#4A4E55" rimW={[-0.5, 0.4]} stroke={LD + 0.2} />
        {/* tank: big rounded gloss hump */}
        <Panel
          d="M100.4 -75.4 C102.8 -82 101.4 -89.6 96.4 -93.8 C89.4 -98.2 76 -99 66 -96.8 C57.6 -95 51 -90.8 47 -84.6 L45 -78.4 C52 -75.6 60 -73.2 70 -72.2 L99 -71.8 Z"
          fill={BLACK}
          shade={BLACK_SH}
          sh={[3.2, -3.8]}
          rimW={[-1, 1.1]}
        >
          {/* grey recessed knee panel (brushed) */}
          <path d="M48 -79.8 C51.6 -87.4 58.6 -92.2 67.6 -93.8 C73.6 -94.6 79.6 -93.8 84 -91.8 C86 -86.8 85.2 -80.4 81.6 -76.2 C70.6 -74.8 58.6 -76.2 48 -79.8 Z" fill="#4D5158" />
          <path d="M56 -89 C62 -92.4 72 -93.2 82 -91.2 L84 -88 C74 -90.4 64 -89.6 57 -86.6 Z" fill="#6A6F77" opacity={0.6} />
          <path d="M48 -79.8 C51.6 -87.4 58.6 -92.2 67.6 -93.8 C73.6 -94.6 79.6 -93.8 84 -91.8" fill="none" stroke="#0E0F11" strokeWidth={1.3} />
          <path d="M84 -91.8 C86 -86.8 85.2 -80.4 81.6 -76.2" fill="none" stroke="#8A8F96" strokeWidth={0.5} />
          {/* gloss highlights on the hump */}
          <path d="M58 -92.2 C67 -97 81 -98 94 -95" fill="none" stroke={GLOSS} strokeWidth={1.9} strokeLinecap="round" />
          <path d="M63 -94.2 C71 -96.8 81 -97.2 90 -95.6" fill="none" stroke="#9AA0A8" strokeWidth={0.7} strokeLinecap="round" />
          <path d="M91 -89.6 C95 -86.6 96 -81.6 95.2 -76.6" fill="none" stroke="#3C3F45" strokeWidth={1.6} strokeLinecap="round" />
        </Panel>
        {/* ribbed rubber knee pad (teardrop, pointed to the rear) */}
        <Panel d="M51 -80 C55 -85.6 62 -89.4 69.4 -89.6 Q74.4 -89.4 74.6 -85 Q74.4 -80.4 69 -79.2 C62.4 -78.2 56 -78.6 51 -80 Z" fill="#141517" shade={false} rim="#6A6F77" rimW={[-0.4, 0.5]} stroke={LD + 0.2}>
          {[-88, -86.6, -85.2, -83.8, -82.4, -81].map((y) => (
            <path key={y} d={`M50 ${y} L75 ${y}`} stroke="#555960" strokeWidth={0.5} />
          ))}
        </Panel>
        {fine ? (
          <g>
            {/* tank seam along the bottom edge, shroud bolts, knee-panel fasteners */}
            <Seam d="M50.6 -77.2 C60 -74.4 72 -73.4 97 -73.4" w={0.55} />
            <Bolts at={[[102.6, -83], [102, -75.4], [80.4, -78.6]]} r={0.55} />
            <path d="M52.6 -81.4 C56 -86 62 -88.6 69 -88.8" fill="none" stroke="#3A3D43" strokeWidth={0.45} strokeLinecap="round" />
          </g>
        ) : null}
        {/* filler cap */}
        <rect x={82} y={-99.6} width={7.4} height={1.8} rx={0.9} fill={METAL} stroke={INK} strokeWidth={0.4} />

        {/* one-piece stepped seat (rider low, pillion high), red contrast stitching */}
        <Panel
          d="M47.6 -85.4 C45 -83 41 -82.4 36 -82.4 L21 -82.6 C16 -82.8 13.4 -84.6 10.8 -87 C8.8 -88.8 6 -89.8 2.6 -90 L-11 -90.4 C-14.8 -90.4 -17.4 -89.2 -18.1 -86.4 Q-18.7 -83.2 -16.6 -80.4 C-10 -79.6 2 -77.4 14 -74.6 L44 -72.2 Q48.4 -74 49 -80 Z"
          fill="#18191B"
          shade={BLACK_SH}
          sh={[1.2, -2.1]}
          rimW={[-0.5, 0.8]}
        >
          <path d="M11.4 -91 C15.4 -86 16.4 -80.6 14.4 -73" fill="none" stroke="#0A0A0B" strokeWidth={1.7} />
          <path d="M44.6 -79 L17.6 -79.8 C14 -83.6 10 -86.4 4.6 -86.8 L-16 -87.4" fill="none" stroke={STITCH} strokeWidth={0.45} strokeDasharray="1.1 0.8" />
          <path d="M13.8 -88.6 C17.2 -84.6 18 -80 16.4 -75" fill="none" stroke={STITCH} strokeWidth={0.45} strokeDasharray="1.1 0.8" />
          <path d="M8.6 -89.6 C12 -85.4 12.8 -80.8 11.2 -75.6" fill="none" stroke={STITCH} strokeWidth={0.45} strokeDasharray="1.1 0.8" />
          <path d="M22 -81.4 L40 -81.2" fill="none" stroke="#2F3136" strokeWidth={0.8} strokeLinecap="round" />
        </Panel>

        {fine ? (
          <path d="M23.4 -81 L23.8 -76 M29.4 -81 L29.8 -75.6 M35.4 -81 L35.6 -75 M-10 -88.8 L-9.6 -82.4 M-3.6 -88.6 L-3.2 -81.4 M2.8 -88 L3.2 -80.2" stroke="#2C2E33" strokeWidth={0.6} strokeLinecap="round" fill="none" />
        ) : null}
        {/* luggage plate + pillion backrest on two posts + the tubular rail that carries them */}
        {!stock ? (
          <g>
            {/* far post */}
            <path d={tube([-21, -88.6], [-21.2, -92.6], 1.5)} fill="#0E0E10" stroke={INK} strokeWidth={LD} />
            <Rod pts={[[-19, -87.4], [-15.6, -82.4], [-11, -78], [9.4, -68.4]]} w={2.2} fill="#1B1C1F" hi="#6A6F77" />
            <circle cx={9.4} cy={-68.4} r={1.2} fill="#8C9095" stroke={INK} strokeWidth={0.4} />
            {/* flat laser-cut plate, edge-on, with a turned-down rear lip */}
            <Panel d="M-17.4 -89 L-38 -89 Q-39 -89 -39 -88 L-38.8 -86.6 L-37.6 -86.6 L-37.6 -87.6 L-17.4 -87.6 Z" fill="#202125" shade={false} rim="#6A6F77" rimW={[0, 0.45]} stroke={LD + 0.25} />
            {[-34, -29.6, -25.2].map((x) => (
              <rect key={x} x={x} y={-88.6} width={2.6} height={0.6} fill="#0B0B0C" />
            ))}
            {/* near post with its collar */}
            <path d={tube([-18.6, -88.8], [-18.9, -92.8], 1.7)} fill={SATIN} stroke={INK} strokeWidth={LD} />
            <rect x={-19.9} y={-90.6} width={2.5} height={1.1} rx={0.3} fill="#5B5F66" stroke={INK} strokeWidth={0.35} />
            {/* pad */}
            <g transform="rotate(-7 -19 -92)">
              <Panel d="M-23.4 -92.2 Q-24.6 -92.4 -24.6 -94 L-24.2 -100.4 Q-23.8 -103.4 -20.4 -103.4 L-18 -103.4 Q-14.6 -103.4 -14.4 -100.2 L-14.4 -94 Q-14.4 -92.2 -15.8 -92.2 Z" fill="#18191B" shade={BLACK_SH} sh={[0.9, -1.2]} rimW={[-0.5, 0.6]} rim="#8E939A" />
              <path d="M-16.4 -101.4 L-16.4 -94" fill="none" stroke={STITCH} strokeWidth={0.4} strokeDasharray="1 0.8" />
            </g>
          </g>
        ) : null}

        {/* aluminium heel plate, rider footpeg, rear brake lever */}
        <Panel d="M50 -45.6 L58.4 -46.6 L60 -38.6 L55.4 -32.8 L50.4 -34 Z" fill="#9EA3A9" shade="#6A6F76" sh={[0.7, -0.9]} stroke={LD + 0.25}>
          <path d="M53 -43.4 L56.4 -43.8 L57 -40 L54 -39.2 Z" fill="#3A3D43" />
        </Panel>
        <Footpeg at={[52, -36.5]} len={9} />
        <path d={tube([54.6, -33.2], [66, -29.4], 1.7, 1.4)} fill="#5B5F66" stroke={INK} strokeWidth={LD} />
        <path d={tube([64.4, -30], [68.6, -28.8], 2.4, 2.4)} fill="#26282C" stroke={INK} strokeWidth={LD} />
        {fine ? (
          <g>
            <Bolts at={[[52.2, -36.6], [58, -40]]} r={0.55} />
            {/* rear master cylinder + brake-light switch behind the heel plate */}
            <path d={tube([48.6, -46], [49.4, -39.6], 2.6, 2.2)} fill="#8E939A" stroke={INK} strokeWidth={LD} />
            <path d="M48.2 -44.6 L48.6 -41" stroke="#E4E7EB" strokeWidth={0.4} strokeLinecap="round" />
          </g>
        ) : null}

        {/* ---- front end, sprung part ---- */}
        {/* HIGH fender: long thin gloss blade on the lower yoke, between the fork legs */}
        {!stock ? (
          <g>
            <Panel
              d="M107 -70.2 C109.6 -73.4 113 -75.2 117 -75.6 C124 -76.4 132 -76.6 140 -75.8 C145.6 -75.2 149.6 -73.8 152.6 -71.4 L152 -70.2 C148.8 -71.4 145.6 -72.2 140.4 -72.6 C132 -73.2 124 -73 118 -72.2 C114 -71.8 110.4 -70.6 107.8 -68.8 Z"
              fill={BLACK}
              shade={BLACK_SH}
              sh={[0.3, -1.3]}
              rimW={[-0.2, 0.75]}
            />
            <Line d="M120 -75.2 C128 -75.8 136 -75.6 144 -74.4" c={GLOSS} w={0.55} />
            {/* mount tab from the yoke */}
            <path d={tube(fp(54.6, 2.2), [fp(54.6, 2.2)[0] + 1.6, -74.6], 2, 1.6)} fill={SATIN} stroke={INK} strokeWidth={LD} />
          </g>
        ) : null}
        {/* USD fork outer tube (black) + yokes */}
        <Panel d={tube(fp(30), fp(74), 6, 6.2, false)} fill="#17181B" shade="#0B0B0C" sh={[2.4, 1.1]} rim="#3E4148" rimW={[-0.7, -0.3]} ht={false} />
        <Line d={`M${fp(33, 1.6).join(' ')} L${fp(72, 1.6).join(' ')}`} c="#3E4148" w={0.5} />
        <Panel d={tube(fp(57, -8), fp(57, 3.8), 3.2, 3.2, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
        <Panel d={tube(fp(74.5, -9), fp(74.5, 3.8), 3, 3, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
      </g>

      {/* fork inner tube + axle clamp (unsprung); stock livery: short low fender hugging the tyre */}
      <Panel d={tube(fp(2.5), fp(32 + bob * 0.9), 4.2, 4.2, false)} fill="#2B2D32" shade={false} rim="#6A6F77" rimW={[-0.5, -0.2]} />
      <Panel d={tube(fp(-2.4, 0.4), fp(9, 0.4), 5.8, 5.2, true)} fill={SATIN} shade={false} rim={false} stroke={LD + 0.3} />
      <circle cx={FA[0]} cy={FA[1]} r={1.6} fill="#A6AAB0" stroke={INK} strokeWidth={0.6} />
      {stock ? (
        <g>
          <Panel d={arcBand(FA, FR + 2, FR + 5.2, -160, -38, 0.6, 1.8)} fill={BLACK} shade={BLACK_SH} sh={[0.5, -1]} rimW={[0, 0.8]} />
          <Line d={`M${pol(FA, FR + 3.4, -120).join(' ')} L${fp(14, 2.4).join(' ')}`} w={1.4} c={SATIN} />
        </g>
      ) : null}
      <Cable d={`M${fp(12, -2).join(' ')} Q${fp(40, -6).join(' ')} ${fp(66, -5).join(' ')}`} />

      <g transform={B}>
        {/* fork dust seal ring */}
        <path d={tube(fp(29.5), fp(32), 6.4, 6.4, false)} fill="#0E0E10" stroke={INK} strokeWidth={LD} />
        <Line d={`M${fp(30.6, -2.6).join(' ')} L${fp(30.6, 2.6).join(' ')}`} c="#7A7F86" w={0.45} />

        {fine ? (
          <g>
            {/* yoke pinch bolts, brake hose down the leg with its P-clip */}
            <Bolts at={[fp(57, 1.8), fp(57, -2.4), fp(74.5, 1.8), fp(74.5, -2.4)]} r={0.55} />
            <BrakeHose d={`M${f(fp(72, 5))} Q${f(fp(52, 6.6))} ${f(fp(33, 4))} L${f(fp(17, 3))} Q${f(fp(12, 1))} ${f(fp(11, -5))}`} />
            <rect x={fp(33, 4)[0] - 1.2} y={fp(33, 4)[1] - 0.8} width={2.4} height={1.6} rx={0.4} fill="#6A6F77" stroke={INK} strokeWidth={0.4} />
          </g>
        ) : null}
        {/* headlamp brackets, near indicator */}
        <Line d={`M${fp(64, 2.6).join(' ')} L${hl[0] - 5} ${hl[1] - 3}`} w={1.8} />
        <Line d={`M${fp(56, 2.6).join(' ')} L${hl[0] - 4} ${hl[1] + 5}`} w={1.8} />
        <SlimInd x={hl[0] - 7.4} y={hl[1] + 7.2} on={lights.right} len={5} />

        {/* small black cowl above the lamp, instrument pod tucked behind it */}
        <g transform={`translate(${hl[0] - 9.4} ${hl[1] - 17.4}) rotate(-24)`}>
          <Panel d="M-3.4 1.6 L-3.4 -2.2 Q-3.4 -3.9 -1.7 -3.9 L1.7 -3.9 Q3.4 -3.9 3.4 -2.2 L3.4 1.6 Z" fill={SATIN} shade={false} rimW={[0.5, 0.5]} stroke={LD + 0.3} />
          <path d="M-2.2 -3 L2.2 -3" stroke="#7FA7B8" strokeWidth={0.7} strokeLinecap="round" />
        </g>
        <Panel
          d={`M${hl[0] - 6.6} ${hl[1] - 8.4} L${hl[0] + 4.6} ${hl[1] - 9.6} L${hl[0] + 3.4} ${hl[1] - 15} Q${hl[0] + 1.6} ${hl[1] - 20.6} ${hl[0] - 2.6} ${hl[1] - 21.4} Q${hl[0] - 5} ${hl[1] - 21} ${hl[0] - 6} ${hl[1] - 18} Z`}
          fill="#141517"
          shade={false}
          rim="#5A5E66"
          rimW={[-0.7, 0.3]}
        />

        {/* round headlamp: deep black bucket + brow, T-shaped DRL in the lens */}
        {lights.head ? <Glow cx={hl[0] + 10} cy={hl[1]} r={26} color="#FFF3C4" o={0.55} /> : null}
        <Panel
          d={`M${hl[0] + 3} ${hl[1] - 9.4} L${hl[0] - 3.4} ${hl[1] - 9.4} A9.4 9.4 0 0 0 ${hl[0] - 3.4} ${hl[1] + 9.4} L${hl[0] + 3} ${hl[1] + 9.4} Z`}
          fill={BLACK}
          shade={BLACK_SH}
          sh={[1.8, -2.2]}
        />
        <Panel d={`M${hl[0] - 5} ${hl[1] - 9.4} Q${hl[0] + 2} ${hl[1] - 12.4} ${hl[0] + 7.6} ${hl[1] - 9.2} L${hl[0] + 6.4} ${hl[1] - 7.6} Q${hl[0]} ${hl[1] - 9.6} ${hl[0] - 5} ${hl[1] - 8.2} Z`} fill={SATIN} shade={false} />
        <ellipse cx={hl[0] + 3.4} cy={hl[1]} rx={4.2} ry={9.6} fill="#2A2E35" stroke={INK} strokeWidth={LW} />
        <ellipse cx={hl[0] + 3.7} cy={hl[1]} rx={3.1} ry={8.2} fill={lights.head ? '#FFF7DD' : '#3A4049'} stroke={INK} strokeWidth={0.6} />
        <path
          d={`M${hl[0] + 2.2} ${hl[1] - 2.4} L${hl[0] + 5.6} ${hl[1] - 2.4} M${hl[0] + 3.9} ${hl[1] - 7.4} L${hl[0] + 3.9} ${hl[1] + 6.4}`}
          stroke={lights.head ? '#FFFFFF' : '#C9D2DC'}
          strokeWidth={1.3}
          strokeLinecap="round"
        />
        <path d={`M${hl[0] + 2.4} ${hl[1] - 6.8} Q${hl[0] + 4.6} ${hl[1] - 7.4} ${hl[0] + 5.6} ${hl[1] - 5}`} stroke={RIM} strokeWidth={0.6} fill="none" strokeLinecap="round" />

        {fine ? (
          <g fill="none" strokeLinecap="round">
            {/* bucket seam and screws, reflector ribs, cowl edge light */}
            <path d={`M${hl[0] - 4.6} ${hl[1] - 9} Q${hl[0] - 1.8} ${hl[1]} ${hl[0] - 4.6} ${hl[1] + 9}`} stroke="#050506" strokeWidth={0.5} />
            <path d={`M${hl[0] + 1.6} ${hl[1] + 3} L${hl[0] + 5.6} ${hl[1] + 3} M${hl[0] + 1.8} ${hl[1] + 5} L${hl[0] + 5} ${hl[1] + 5}`} stroke={lights.head ? '#D9C48A' : '#6D7986'} strokeWidth={0.4} />
            <Bolts at={[[hl[0] - 8.4, hl[1]], [hl[0] - 1.6, hl[1] + 7.4]]} r={0.6} />
          </g>
        ) : null}
        {/* flat wide bar on risers, bar pad, phone mount, switchgear, grip, lever */}
        <path d={tube(fp(76, -1), fp(80, -1.4), 3.4, 3)} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <Rod pts={[[fp(79, -2)[0], fp(79, -2)[1]], [102, -106.4], [grip[0] + 4, grip[1]]]} w={2.4} fill={SATIN} />
        {!stock ? (
          <g>
            {/* phone on its stalk (edge-on slab, screen toward the rider) */}
            <Line d="M100.6 -107 L100.2 -111.4" w={1.5} c={INK} />
            <g transform="rotate(-24 100 -114.4)">
              <rect x={99.2} y={-118.2} width={1.7} height={7.6} rx={0.6} fill="#141517" stroke={INK} strokeWidth={LD} />
              <path d="M99.5 -117.2 L99.5 -111.6" stroke="#6F9DB4" strokeWidth={0.4} strokeLinecap="round" />
            </g>
            {/* yellow / black bar pad on the cross-brace, seen end-on (blank: no words) */}
            <circle cx={103} cy={-107.6} r={2.9} fill={PAD_Y} stroke={INK} strokeWidth={LD + 0.25} />
            <path d="M100.7 -109.3 L104.7 -105.3 M102 -110.3 L105.7 -106.6" stroke="#141416" strokeWidth={0.9} strokeLinecap="round" />
            <path d="M101.2 -109.6 Q103 -110.6 104.8 -109.6" fill="none" stroke="#FFF2B0" strokeWidth={0.4} strokeLinecap="round" />
          </g>
        ) : null}
        <path d={tube([grip[0] + 4, grip[1]], [grip[0] - 4, grip[1] + 0.3], 3.8, 3.8)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <rect x={grip[0] + 3.4} y={grip[1] - 2.8} width={3.6} height={4.6} rx={1} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <Line d={`M${grip[0] + 5} ${grip[1] + 0.6} Q${grip[0] + 9} ${grip[1] + 2.6} ${grip[0] + 12} ${grip[1] + 3.2}`} w={1.3} c="#4C4F55" />
        {fine ? (
          <g>
            {/* grip ribs, bar-end weight, front brake reservoir, switch buttons */}
            <path d={`M${grip[0] - 2.6} ${grip[1] - 1.3} v3 M${grip[0] - 1} ${grip[1] - 1.4} v3 M${grip[0] + 0.6} ${grip[1] - 1.5} v3 M${grip[0] + 2.2} ${grip[1] - 1.6} v3`} stroke="#3C3E43" strokeWidth={0.45} strokeLinecap="round" />
            <path d={`M${grip[0] + 6.8} ${grip[1] - 2.4} l5 0.5 l-0.3 -3.4 l-4.5 -0.4 Z`} fill="#26282C" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
            <path d={`M${grip[0] + 7.6} ${grip[1] - 4.8} l3.4 0.3`} stroke="#8C9095" strokeWidth={0.5} strokeLinecap="round" />
            <circle cx={grip[0] + 5.2} cy={grip[1] - 0.8} r={0.6} fill="#C6392E" />
          </g>
        ) : null}
        <Cable d={`M${grip[0] + 6} ${grip[1] + 2} Q${grip[0] + 12} ${grip[1] + 12} ${fp(60, -4)[0]} ${fp(60, -4)[1]}`} />
        {/* near (right) mirror: tall, on a long stalk */}
        {stock ? <Mirror base={[grip[0] + 4.6, grip[1] - 1.4]} head={[grip[0] + 1.6, grip[1] - 18]} /> : <Mirror base={[grip[0] + 5, grip[1] - 1.4]} head={[grip[0] + 10.4, grip[1] - 30]} size={1.12} />}
      </g>
    </g>
  );
};
