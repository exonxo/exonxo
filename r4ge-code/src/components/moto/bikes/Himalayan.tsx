import React from 'react';
import {BIKE} from '../geometry';
import {f, Glow, INK, LD, Line, LW, P, Panel, RIM, tube} from '../ink';
import {arcBand, ArtProps, Bolts, BrakeHose, Cable, ChainRun, CoilShock, Footpeg, forkFrame, Indicator, Mirror, PlateEdge, pol, Rod, Seam, TailGlow, tailFill} from './common';

/**
 * Royal Enfield Himalayan 450 (2023+ "Sherpa 450" ADV), right side, facing right. No badges / script.
 *
 * Reference spec (Royal Enfield technical sheet):
 *   length 2,245 mm · wheelbase 1,510 mm · seat 825 mm (845 adj.) · height 1,316 mm · clearance 230 mm
 *   90/90-21 front, 140/80-17 rear, wire-spoke wheels, 43 mm USD fork 200 mm travel, linked monoshock,
 *   452 cc liquid-cooled single (radiator + shrouds), 17 L tank, tubular tank guards, rear luggage rack.
 * Side-profile landmarks traced from a studio right-side photo scaled to the wheelbase (cm, rear-axle origin):
 *   tall tank, top ≈ −104 at x 72–107, steep rear face down to the seat ≈ (62, −84)
 *   stepped seat: rider ≈ −82 at x≈44, pillion ≈ −91 at x 0–25; flat rack ≈ −96 out to x≈−27
 *   round LED headlamp in a tall nacelle ≈ (137, −104), smoked rally screen up to ≈ (130, −127)
 *   long high front mudguard blade x 127–170 at ≈ −84…−80 + low black hugger over the 21" tyre
 *   tank-guard tube looping round the tank front; radiator + shroud x 98–108
 *   fat angular silencer ≈ (3, −55)→(44, −30), silver; alloy bash plate under the engine.
 * Liveries: 'default' = Kaza brown tank over light-grey panels; 'hanle-black' = gloss black / dark grey.
 *
 * v2 (detail pass, same anchors): drilled discs with calipers and hoses, chain guard, fork guards and pinch
 * bolts, case bolts / seams / sight glass, radiator cap and hose clamps, silencer heat shield and end cap,
 * bash-plate slots, heel plate, seat stitching, rack welds, screen bolts, switchgear, bar ends, plate lamp.
 * `detail='low'` drops the small stuff.
 */
const S = BIKE.himalayan;
const WB = S.wheelbase;
const RR = S.rearR;
const FR = S.frontR;
const FA: P = [WB, -FR];
const fp = forkFrame(FA, S.rake);

type Pal = {tank: string; tankSh: string; tankHi: string; panel: string; panelSh: string; fender: string; fenderSh: string; accent: string; can: string; canSh: string};
const PAL: Record<string, Pal> = {
  default: {tank: '#7B5236', tankSh: '#4A2F1C', tankHi: '#B88A66', panel: '#C9C6BE', panelSh: '#8E8A82', fender: '#C9C6BE', fenderSh: '#8E8A82', accent: '#2A2B2E', can: '#BFC3C8', canSh: '#7E838A'},
  'hanle-black': {tank: '#1B1C1F', tankSh: '#08080A', tankHi: '#5C6068', panel: '#3A3C41', panelSh: '#1E1F22', fender: '#26272B', fenderSh: '#0E0E10', accent: '#5C6068', can: '#3A3C40', canSh: '#1C1D20'},
};

const DEEP = '#121316'; // backing tone behind the mechanical parts
const BLK = '#1E1F22';
const BLK_SH = '#0B0B0C';
const SATIN = '#2A2C30';
const METAL = '#34373C';
const ENG = '#3A3C42';
const ALLOY = '#A9AEB4';

export const HimalayanArt: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel, livery, detail = 'full'}) => {
  const fine = detail === 'full';
  const c = PAL[livery ?? 'default'] ?? PAL.default;
  const B = `translate(0 ${bob})`;
  const pivot: P = [48, -46 + bob];
  const axle: P = [0, -RR];
  const hl: P = [136.5, -103]; // headlamp centre (in the sprung group)
  const grip: P = S.pose.hand;

  return (
    <g>
      {/* ================= far side ================= */}
      <g transform={B}>
        <Indicator x={-27} y={-84} on={lights.left} far r={1.7} />
        <Indicator x={hl[0] - 8} y={hl[1] + 10} on={lights.left} far r={1.7} />
        <Mirror base={[grip[0] + 5, grip[1] - 2]} head={[grip[0] + 1, grip[1] - 25]} shape="rect" far />
        <path d={tube(fp(40, -3.2), fp(86, -3.2), 5.6)} fill="#121214" stroke={INK} strokeWidth={LD} />
        <Rod pts={[[96, -101], [128, -98], [123, -76], [106, -70]]} w={2.4} fill="#111113" />
        <Footpeg at={[52, -39]} len={7} rubber="#0E0E10" plate="#1A1B1E" />
      </g>
      <path d={tube(fp(4, -3.2), fp(42 + bob * 0.9, -3.2), 3.8)} fill="#2A2C30" stroke={INK} strokeWidth={LD} />
      <ChainRun front={[58, -42 + bob]} fr={3.6} rear={axle} rr={9.4} />

      {/* ================= wheels ================= */}
      {rearWheel}
      {frontWheel}

      {/* ================= long box swingarm + hugger ================= */}
      <Panel d={`M${pivot[0] + 2} ${pivot[1] - 3.6} L${axle[0] + 1} ${axle[1] - 3} L${axle[0] - 3} ${axle[1] + 0.6} L${axle[0] + 1.5} ${axle[1] + 3} L${pivot[0] + 1} ${pivot[1] + 3.4} Z`} fill={BLK} shade={BLK_SH} sh={[0, -1.4]} rimW={[0, 0.7]} />
      <Line d={`M${pivot[0] - 4} ${pivot[1] + 0.2} L${axle[0] + 6} ${axle[1] + 0.2}`} c="#45484E" w={0.5} />
      <rect x={-3.6} y={-RR - 2.6} width={7.2} height={5.2} rx={1.2} fill={METAL} stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-RR} r={1.5} fill="#A6AAB0" stroke={INK} strokeWidth={0.6} />
      <Panel d={arcBand(axle, RR + 1.6, RR + 4.2, -150, -64, 0.6, 1.6)} fill={BLK} shade={BLK_SH} sh={[0.5, -1]} />
      {/* chain guard, side stand */}
      <Panel d={`M6 ${-RR - 12.8} L44 ${-53.4 + bob * 0.8} L45 ${-50.2 + bob * 0.8} L7 ${-RR - 9.6} Z`} fill="#17181B" shade={false} rim="#4A4E55" rimW={[-0.2, 0.5]} stroke={LD + 0.2} />
      <path d={tube([64, -27 + bob], [42, -20.6], 2)} fill={SATIN} stroke={INK} strokeWidth={LD} />
      {fine ? (
        <g>
          <path d={`M6 ${-RR - 1.4} v2.8 M8 ${-RR - 1.5} v2.6 M10 ${-RR - 1.6} v2.8`} stroke="#8C9095" strokeWidth={0.4} strokeLinecap="round" />
          <BrakeHose d={`M9 ${-RR + 8} Q20 ${-RR + 3} 30 -40 L46 ${-44.6 + bob}`} />
          <Bolts at={[[12, -RR - 11.8], [40, -51.6 + bob * 0.8]]} r={0.5} />
        </g>
      ) : null}

      {/* ================= sprung body ================= */}
      <g transform={B}>
        {/* ---- v4: the middle of the bike is packed, no daylight between frame, engine, seat and rear wheel ---- */}
        {/* inner rear mudguard / undertray wrapped over the tyre, up to the tail */}
        <Panel d={`M50 -79 L-10 -83.4 L-20 -80.6 L${f(pol([0, -RR], RR + 6.6, -118))} A${RR + 6.6} ${RR + 6.6} 0 0 1 ${f(pol([0, -RR], RR + 6.6, -28))} L50 -45 Z`} fill={DEEP} shade={false} rim="#34373D" rimW={[0.5, 0.7]} stroke={LD + 0.2} />
        <path d={`M${f(pol([0, -RR], RR + 8.4, -112))} A${RR + 8.4} ${RR + 8.4} 0 0 1 ${f(pol([0, -RR], RR + 8.4, -38))}`} fill="none" stroke="#2C2F34" strokeWidth={0.7} strokeLinecap="round" />
        {/* frame backbone, engine bay backing and the front downtube */}
        <path d="M47 -80 L101 -78 L102 -47 L57 -45 L47 -47 Z" fill={DEEP} />
        <Rod pts={[[109, -87], [104, -62], [102.4, -36], [98, -28]]} w={3.2} fill={SATIN} hi="#4E5158" />
        <Rod pts={[[110, -90], [88, -81], [72, -80]]} w={3.4} fill={SATIN} />
        {/* airbox under the seat with intake snorkel */}
        <Panel d="M27 -79.4 L60 -77.4 L57.6 -59 Q57 -54.6 52.6 -54.4 L36 -55 Q31 -56 29.4 -60.4 Z" fill="#1C1D21" shade={BLK_SH} sh={[1, -1.4]} rim="#474B52" rimW={[-0.4, 0.6]} stroke={LD + 0.25}>
          {[-72, -68.4, -64.8, -61.2].map((y) => <path key={y} d={`M30 ${y} L44 ${y + 0.8}`} stroke="#0B0B0D" strokeWidth={1} strokeLinecap="round" />)}
          {[-72, -68.4, -64.8, -61.2].map((y) => <path key={y} d={`M30 ${y + 0.8} L44 ${y + 1.6}`} stroke="#3A3D43" strokeWidth={0.35} strokeLinecap="round" />)}
        </Panel>
        <Panel d="M29 -78 L37 -77.6 L36.6 -73.6 L29.6 -74 Z" fill="#111214" shade={false} rim="#4A4E55" rimW={[0, 0.5]} stroke={LD} />
        {/* battery / ECU box below it, held by a strap */}
        <Panel d="M31 -56 L46 -55.4 L45.4 -47.6 Q45 -46 43 -46 L33 -46.6 Q31 -47 31 -49 Z" fill="#24262A" shade="#0E0F11" sh={[0.8, -1]} rim="#565A61" rimW={[-0.3, 0.5]} stroke={LD + 0.2} />
        <path d="M37.6 -56 L37.2 -46.4" stroke={INK} strokeWidth={1.9} /><path d="M37.6 -55.6 L37.2 -46.8" stroke="#3E4147" strokeWidth={1} />
        {/* monoshock with remote reservoir, and the linkage plate at the pivot */}
        <CoilShock a={[49, -74]} b={[47.6, -50]} w={4.6} spring="#7B8088" body="#25272B" coils={7} />
        <path d={tube([41, -62], [42.4, -52], 3.4)} fill="#3A3D43" stroke={INK} strokeWidth={LD} /><path d="M40.4 -60 L41.6 -52.6" stroke="#8C9095" strokeWidth={0.5} strokeLinecap="round" /><path d="M39.4 -61.6 h3.4" stroke="#B5892E" strokeWidth={1.1} strokeLinecap="round" />
        <Panel d="M43 -48.8 Q47 -50 49.8 -47.2 Q49.4 -43.4 46 -41.6 Q43 -44 43 -48.8 Z" fill={METAL} shade={false} rim="#6A6F77" rimW={[-0.3, 0.4]} stroke={LD + 0.2} />
        {/* intake boot and throttle body into the back of the head, starter motor on the case */}
        <path d={tube([59, -67.4], [69, -67], 6.6, 6, false)} fill="#151618" stroke={INK} strokeWidth={LD} />
        <path d="M61 -70.4 V-64.2 M66.6 -70 V-64.2" stroke="#8C9095" strokeWidth={0.7} />
        <Panel d="M68 -71.6 L75.6 -71 L75.6 -63 L68 -62.6 Z" fill="#383B41" shade="#1A1B1E" sh={[0.6, -0.8]} rim="#7A7F87" rimW={[-0.3, 0.4]} stroke={LD + 0.2} />
        <circle cx={71.6} cy={-67} r={1.7} fill="#1A1B1E" stroke={INK} strokeWidth={0.4} /><circle cx={71.6} cy={-67} r={0.6} fill="#8C9095" />
        <path d={tube([60.6, -57], [72, -58.4], 6.2, 6.2, false)} fill="#2B2D32" stroke={INK} strokeWidth={LD} />
        <path d="M61 -59.2 L71.6 -60.6" stroke="#5E636A" strokeWidth={0.6} strokeLinecap="round" /><path d="M63 -60 L63.2 -54.2" stroke={INK} strokeWidth={0.5} />
        {/* horn under the headstock, coolant bottle behind the radiator, lower radiator hose */}
        <circle cx={104.4} cy={-83} r={3} fill="#1C1D20" stroke={INK} strokeWidth={LD} /><circle cx={104.4} cy={-83} r={1.5} fill="none" stroke="#4A4E55" strokeWidth={0.5} />
        <Panel d="M93 -62 L98.4 -61.6 L98.4 -51 L93.6 -51 Z" fill="#3B4046" shade={false} rim="#8A9098" rimW={[-0.3, 0.4]} stroke={LD} opacity={0.95} />
        <path d="M93.4 -55.6 h5" stroke="#9AD0A0" strokeWidth={0.5} opacity={0.7} />
        <Rod pts={[[102, -42], [98, -37.4], [93, -36.4]]} w={2.6} fill="#141517" hi="#3E4147" />
        {fine ? (
          <g>
            <Bolts at={[[33, -76], [56, -74.4], [33.6, -58], [55, -57.6], [44.4, -47.6], [48, -46.8], [45.6, -42.6]]} r={0.45} c="#7A7F87" />
            {/* wiring loom clipped along the frame, rear brake reservoir with its hose */}
            <Cable d="M96 -79 Q78 -78 66 -75.4 Q58 -72 54.6 -60" c="#2E3035" />
            <path d="M80 -78.4 l0 1.6 M62 -74.4 l0.8 1.4" stroke="#8C9095" strokeWidth={0.6} strokeLinecap="round" />
            <rect x={52.6} y={-64.6} width={3.6} height={4.6} rx={0.8} fill="#4A4F56" stroke={INK} strokeWidth={0.4} /><path d="M53.2 -62.4 h2.4" stroke="#C9CDD2" strokeWidth={0.4} />
            <Cable d="M54.4 -60 Q55.4 -54 57.6 -49.4" c="#26282C" />
            <Bolts at={[[94.6, -52.4]]} r={0.4} c="#7A7F87" />
          </g>
        ) : null}

        {/* subframe + pillion peg hanger */}
        <Rod pts={[[60, -70], [24, -79], [-14, -83]]} w={2.8} fill={SATIN} />
        <Rod pts={[[50, -52], [30, -66], [14, -80]]} w={2.4} fill={SATIN} />
        <Rod pts={[[24, -74], [14, -52], [11, -46]]} w={2.2} fill={SATIN} />
        {/* main frame spar down to the swingarm pivot */}
        <Rod pts={[[72, -80], [60, -70], [52, -56], [49, -46]]} w={3.6} fill={SATIN} hi="#4E5158" />
        <Footpeg at={[10, -46]} len={7} />

        {/* plate hanger + plate + near indicator */}
        <Panel d="M-12 -82 C-22 -79 -28 -73 -32 -66 L-37.6 -58 L-34.4 -57 L-28.6 -64.6 C-24.6 -71 -19 -76 -12 -78 Z" fill={BLK} shade={BLK_SH} sh={[0.6, -0.8]} />
        <PlateEdge x={-37.4} y={-58} h={14} tilt={24} />
        <Indicator x={-24} y={-82.6} on={lights.right} stalkTo={[-18, -82]} r={1.9} />

        {/* tail section (body-colour side panels) + LED tail lamp */}
        <Panel d="M24 -88.6 L-2 -90 L-22 -88.4 Q-26 -87.4 -26 -85.4 L-25 -82.6 L-8 -81.4 L22 -79.6 Z" fill={c.panel} shade={c.panelSh} sh={[0.8, -1.4]} />
        <TailGlow x={-26.4} y={-86} brake={lights.brake} r={2} />
        <path d="M-25.6 -88 L-26.6 -84" stroke={tailFill(lights.brake)} strokeWidth={1.8} strokeLinecap="round" />

        {/* engine: liquid-cooled single (cylinder canted forward behind the radiator) */}
        <g transform="translate(82 -46) rotate(12)">
          <Panel d="M-10 0 L-10 -17 L10 -17 L10 0 Z" fill="#45484E" shade="#202125" sh={[1, -1]} rimW={[0, 0.5]} />
          <path d="M-9 -5 L9 -5 M-9 -10 L9 -10" stroke="#5C6067" strokeWidth={0.6} />
          <Panel d="M-11 -16 L11 -16 L11.4 -21.4 Q10.4 -24 6.4 -24 L-6.4 -24 Q-10.4 -24 -11.4 -21.4 Z" fill="#3A3C42" shade="#17181B" sh={[1, -1.2]} rimW={[0, 0.6]} />
          {[-7, -2.4, 2.4, 7].map((x) => (
            <circle key={x} cx={x} cy={-20} r={0.6} fill="#8C9095" />
          ))}
        </g>
        <Panel
          d="M58 -50 C61 -54 68 -55 76 -52.6 L96 -50 C102 -47 104 -40 103 -33 C102 -27 97 -25 90 -25 L68 -25 C61 -25 57 -29 57 -36 Z"
          fill={ENG}
          shade="#131416"
          sh={[2, -2.4]}
        />
        <Panel d="M76 -46 A8.4 8 0 1 1 75.9 -46 Z" fill="#33353A" shade="#17181B" sh={[1.2, -1.4]} stroke={LD + 0.3} />
        <circle cx={76} cy={-38} r={3.4} fill="#26282C" stroke={INK} strokeWidth={LD} />
        <Panel d="M60 -48 Q65 -50 68 -46 L68 -36 Q65 -31 61 -32 Q58 -36 60 -48 Z" fill="#27292D" shade={false} stroke={LD + 0.2} />
        {fine ? (
          <g>
            {[20, 80, 140, 200, 260, 320].map((a) => <circle key={a} cx={76 + 6.6 * Math.cos((a * Math.PI) / 180)} cy={-38 + 6.3 * Math.sin((a * Math.PI) / 180)} r={0.55} fill="#8C9095" stroke={INK} strokeWidth={0.25} />)}
            <Bolts at={[[61.4, -45], [66.4, -46.4], [62, -34], [90, -47], [99.6, -42], [99.4, -32], [92, -27.4]]} r={0.5} c="#8C9095" />
            <Seam d="M86 -50.6 Q88.6 -40 86.4 -26" w={0.5} hi="#5A5E66" />
            <circle cx={92} cy={-33} r={1.5} fill="#8A5A22" stroke={INK} strokeWidth={0.5} />
            <circle cx={94} cy={-41.4} r={2} fill="#1C1D20" stroke={INK} strokeWidth={0.4} /><path d="M92.6 -41.4 h2.8" stroke="#6A6F77" strokeWidth={0.5} />
            <path d="M88 -62 Q85.4 -66 87 -71" fill="none" stroke={INK} strokeWidth={1.9} strokeLinecap="round" /><path d="M88 -62 Q85.4 -66 87 -71" fill="none" stroke="#1F2023" strokeWidth={0.9} strokeLinecap="round" />
          </g>
        ) : null}
        {/* coolant hose + radiator with side shroud */}
        <Cable d="M92 -68 Q100 -72 103 -62" c="#1A1A1C" />
        <Panel d="M99 -76 L107 -76.4 Q109.6 -76 109.4 -73 L108.6 -42 Q108 -39 105 -39 L100.6 -39.4 Q98 -44 98 -58 Q98 -70 99 -76 Z" fill="#202125" shade={BLK_SH} sh={[1, -1.2]}>
          {[-72, -68, -64, -60, -56, -52, -48, -44].map((y) => (
            <path key={y} d={`M97.6 ${y} L108 ${y - 0.2}`} stroke="#383A40" strokeWidth={0.6} />
          ))}
        </Panel>
        {fine ? (
          <g>
            <rect x={101} y={-78.6} width={4.4} height={2.6} rx={0.8} fill="#8C9095" stroke={INK} strokeWidth={0.45} />
            <path d="M93.4 -69.4 l1.6 2.4 M101.6 -66.4 l2.6 -0.6" stroke="#8C9095" strokeWidth={0.7} strokeLinecap="round" />
            <Bolts at={[[100.4, -74], [107.4, -44]]} r={0.5} />
          </g>
        ) : null}
        {/* alloy bash plate */}
        <Panel d="M58 -27.4 L100 -27 Q104.6 -27.4 106 -31 L107 -28 Q106 -23 100 -22.4 L62 -22.6 Q57 -23 56 -25.4 Z" fill={ALLOY} shade="#6E737A" sh={[0.6, -0.8]} rim="#F2F3F5" />

        {/* exhaust: header under the engine into the fat angular silencer */}
        <Rod pts={[[96, -60], [102, -50], [101, -32], [95, -26.4], [70, -26], [46, -30]]} w={3.4} fill="#2E3034" hi="#62666D" />
        <Panel d="M2.6 -57 L36 -42 Q44 -38 47.6 -34.6 L47.8 -28.6 Q45.4 -25.6 41 -27 L4 -44.6 Q1.2 -46 1 -49.4 L1 -54.4 Q1.4 -56.6 2.6 -57 Z" fill={c.can} shade={c.canSh} sh={[0.8, -2]} rim="#F2F3F5" />
        <path d="M6 -53 L38 -38.6" stroke="#FFFFFF" strokeWidth={0.6} opacity={0.7} strokeLinecap="round" />
        <Panel d="M1 -54.6 L5 -56.2 L5.6 -45.4 L1.2 -46.6 Z" fill="#202125" shade={false} stroke={LD} />
        <ellipse cx={1.6} cy={-50.6} rx={0.7} ry={2.6} fill={INK} />
        {/* heat shield, hanger strap, joint clamp */}
        <Panel d="M11 -51.4 L34 -41 Q35.4 -40 35 -38.6 L34.2 -35.6 Q33.6 -34.4 32 -35 L10 -45 Q8.8 -45.8 9.2 -47.2 L9.8 -50.4 Q10.2 -51.6 11 -51.4 Z" fill="#232528" shade="#101113" sh={[0.3, -0.9]} rim="#6A6F77" rimW={[-0.2, 0.5]} stroke={LD + 0.2} />
        {[14, 19, 24, 29].map((x) => <path key={x} d={`M${x} ${-46.6 + (x - 14) * 0.44} l3.6 -0.6`} stroke="#060607" strokeWidth={0.9} strokeLinecap="round" />)}
        <Bolts at={[[11.6, -48.4], [32.6, -38.2]]} r={0.5} />
        <path d="M18 -52 L21 -64" stroke={INK} strokeWidth={2.2} strokeLinecap="round" /><path d="M18.1 -52.2 L21 -63.8" stroke="#5B5F66" strokeWidth={1.1} strokeLinecap="round" />
        <path d="M45.4 -35.4 L46.4 -27.6" stroke={INK} strokeWidth={2} /><path d="M45.5 -34.8 L46.3 -28.2" stroke="#8C9095" strokeWidth={0.9} />
        {fine ? <path d="M60 -26.8 h6 M70 -26.8 h6 M80 -26.8 h6 M90 -26.8 h6" stroke="#5A5F66" strokeWidth={0.8} strokeLinecap="round" /> : null}

        {/* small side panel under the seat front, with vent */}
        <Panel d="M44 -73.6 L64 -76.6 Q67 -76.6 66.4 -73.6 L64.6 -66 Q63.6 -63.6 60.6 -63.8 L47 -64.4 Q43.4 -65 43 -68.6 Z" fill={c.panel} shade={c.panelSh} sh={[0.8, -1.2]}>
          <path d="M50 -70 L60 -71.4 L59.4 -68 L50.4 -67.4 Z" fill={BLK} />
        </Panel>

        {/* tall tank: brown/black top, grey skirt (tank shroud) */}
        <Panel
          d="M108.6 -78 C110.6 -86 110.4 -96 108 -100.6 C106 -104 102 -104.8 94 -105 C86 -105.2 79 -104.8 75 -103.4 C71 -101.8 69.4 -99 67.6 -94.6 C66 -90.6 63.6 -87.4 61.6 -84.6 L62 -79.6 C70 -77.6 84 -76.6 96 -76.6 Z"
          fill={c.tank}
          shade={c.tankSh}
          sh={[3, -3.6]}
          rimW={[-1, 1.1]}
        >
          <path d="M62 -80.4 C66 -86 74 -89 86 -89.4 L109.6 -89 L109.6 -76 L62 -76 Z" fill={c.panel} />
          <path d="M62 -80.4 C66 -86 74 -89 86 -89.4 L109.6 -89" fill="none" stroke={INK} strokeWidth={LD} />
          <path d="M76 -102 C86 -103.6 98 -103.6 105 -102.4" fill="none" stroke={c.tankHi} strokeWidth={1.6} strokeLinecap="round" />
        </Panel>
        <rect x={86} y={-106.2} width={8} height={2} rx={1} fill={METAL} stroke={INK} strokeWidth={0.4} />
        {fine ? <g><Seam d="M70 -98 C74 -92.6 82 -91.4 108 -91.4" w={0.5} hi={c.tankHi} /><Bolts at={[[66, -82], [106, -80]]} r={0.5} c={c.accent} /></g> : null}

        {/* stepped seat: rider + pillion */}
        <Panel
          d="M66 -85 C60 -84 52 -82 44 -81.8 C36 -81.8 28 -84 24 -86.6 L22 -89.6 Q21.4 -91.6 19 -91.6 L-1 -91.8 Q-4.4 -91.4 -4.2 -88.6 L-3 -86.2 L22 -84.4 L24 -80.4 Q30 -77.6 44 -77 L60 -77.6 Q66 -79 66 -85 Z"
          fill="#1A1B1E"
          shade={BLK_SH}
          sh={[1.2, -1.8]}
          rimW={[-0.5, 0.8]}
        />
        <path d="M60 -80 C50 -79.4 36 -79.6 26 -82" stroke="#34363B" strokeWidth={0.5} fill="none" strokeDasharray="1 0.8" />
        {/* tubular rear luggage rack */}
        <Rod pts={[[16, -86], [8, -94.8], [-10, -96.4], [-27, -97.4], [-28.4, -95]]} w={1.8} fill={BLK} hi="#4E5158" />
        <Rod pts={[[-27.6, -95.6], [-24, -88]]} w={1.6} fill={BLK} />
        <path d="M-4 -96.2 L-4 -92 M-14 -96.8 L-14 -90" stroke={INK} strokeWidth={1.4} />
        <path d="M22.6 -86.4 C16 -85.6 6 -85.4 -2 -86" fill="none" stroke="#34363B" strokeWidth={0.5} strokeDasharray="1 0.8" />
        <path d="M58 -83.4 C50 -81.4 40 -80.8 30 -82.6" fill="none" stroke="#3A3C41" strokeWidth={0.6} strokeLinecap="round" />
        {fine ? <Bolts at={[[8, -94.6], [-27, -97.2], [-10, -96.2]]} r={0.45} c="#6A6F77" /> : null}

        {/* rider peg + brake lever */}
        <Panel d="M51 -48 L59 -49 L60 -41 L56 -36 L51.4 -37 Z" fill="#2B2D32" shade="#17181B" sh={[0.7, -0.9]} stroke={LD + 0.25} rim="#6A6F77" rimW={[-0.3, 0.5]} />
        <Footpeg at={[54, -39]} len={9} />
        <path d={`M50.4 -40.6 h7.2`} stroke="#6A6F77" strokeWidth={0.5} strokeDasharray="0.7 0.7" />
        <path d={tube([56.6, -35.8], [67, -32.4], 1.7, 1.4)} fill="#5B5F66" stroke={INK} strokeWidth={LD} />
        <path d={tube([65.4, -33], [69.6, -31.8], 2.4, 2.4)} fill="#26282C" stroke={INK} strokeWidth={LD} />
        {fine ? <Bolts at={[[53, -45.6], [58, -43]]} r={0.5} /> : null}

        {/* ---- front end, sprung ---- */}
        {/* USD fork outer tubes + yokes */}
        <Panel d={tube(fp(40), fp(87), 6.2, 6.4, false)} fill="#1A1B1E" shade="#0B0B0C" sh={[2.4, 1.1]} rim="#3E4148" rimW={[-0.7, -0.3]} ht={false} />
        <Panel d={tube(fp(64, -7), fp(64, 4), 3.4, 3.4, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
        <Panel d={tube(fp(86, -8), fp(86, 4), 3, 3, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
        {/* long high front mudguard blade on the lower yoke */}
        <Panel d="M124 -84.8 C140 -87.6 156 -86 171 -81.8 Q172 -80.4 170.4 -80 C156 -81.6 140 -81 126 -79.6 Z" fill={c.fender} shade={c.fenderSh} sh={[0.4, -1.2]} rimW={[0, 0.8]} />
        <path d="M140 -84.6 L158 -83.4" stroke={c.accent} strokeWidth={0.8} strokeLinecap="round" opacity={0.6} />
      </g>

      {/* fork inner tube + axle clamp (unsprung), low hugger over the 21" */}
      <Panel d={tube(fp(4), fp(42 + bob * 0.9), 4.2, 4.2, false)} fill="#C9CDD2" shade={false} rim="#FFFFFF" rimW={[-0.4, -0.2]} />
      <rect x={fp(30, 2.6)[0] - 0.8} y={fp(30, 2.6)[1] - 2.6} width={1.6} height={5.2} rx={0.6} fill="#C8352B" stroke={INK} strokeWidth={0.4} transform={`rotate(${S.rake} ${fp(30, 2.6)[0]} ${fp(30, 2.6)[1]})`} />
      <Panel d={tube(fp(-2.6, 0.4), fp(10, 0.4), 6, 5.4, true)} fill={SATIN} shade={false} rim={false} stroke={LD + 0.3} />
      <circle cx={FA[0]} cy={FA[1]} r={1.6} fill="#A6AAB0" stroke={INK} strokeWidth={0.6} />
      <Panel d={arcBand(FA, FR + 1.8, FR + 4.4, -150, -50, 0.6, 1.6)} fill={BLK} shade={BLK_SH} sh={[0.5, -1]} />
      <Cable d={`M${fp(14, -2.6).join(' ')} Q${fp(46, -7).join(' ')} ${fp(76, -6).join(' ')}`} />
      {/* fork guard on the inner tube */}
      <Panel d={tube(fp(9, 2.6), fp(36, 2.8), 3, 2.4, false)} fill="#1A1B1E" shade={false} rim="#4A4E55" rimW={[-0.3, -0.1]} stroke={LD + 0.2} />
      {fine ? (
        <g>
          <Bolts at={[fp(0, 2.6), fp(4.6, 2.6), fp(63, 1.6), fp(85, 1.6)]} r={0.5} />
          <BrakeHose d={`M${f(fp(72, 5.4))} Q${f(fp(50, 8))} ${f(fp(30, 5.4))} L${f(fp(18, 4))} Q${f(fp(12, 1))} ${f(fp(10, -5))}`} />
        </g>
      ) : null}

      <g transform={B}>
        <path d={tube(fp(39.5), fp(42), 6.6, 6.6, false)} fill="#0E0E10" stroke={INK} strokeWidth={LD} />

        {/* tubular tank guard (near) */}
        <Rod pts={[[96, -101.4], [116, -101], [129, -97.6], [126, -86], [122, -75], [106, -70.4]]} w={2.6} fill={BLK} hi="#4E5158" />
        <Panel d="M104 -94 L118 -94.6 Q120 -94.4 119.6 -92.4 L119 -90 L104 -89.4 Z" fill={c.panel} shade={false} stroke={LD} />

        {/* nacelle + round LED headlamp + rally screen */}
        {lights.head ? <Glow cx={hl[0] + 10} cy={hl[1]} r={28} color="#FFF3C4" o={0.55} /> : null}
        <path d={`M${hl[0] - 4} ${hl[1] - 9} L${hl[0] - 8} ${hl[1] - 25} Q${hl[0] - 7} ${hl[1] - 26.2} ${hl[0] - 5.6} ${hl[1] - 25} L${hl[0] + 6.6} ${hl[1] - 6} Z`} fill="#55606C" fillOpacity={0.55} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
        <path d={`M${hl[0] - 6} ${hl[1] - 22} L${hl[0] + 2} ${hl[1] - 9}`} stroke={RIM} strokeWidth={0.7} opacity={0.7} strokeLinecap="round" />
        <Panel
          d={`M${hl[0] - 12} ${hl[1] - 10} L${hl[0] + 4} ${hl[1] - 10.6} Q${hl[0] + 6} ${hl[1]} ${hl[0] + 4} ${hl[1] + 9.6} L${hl[0] - 9} ${hl[1] + 9} Q${hl[0] - 14} ${hl[1]} ${hl[0] - 12} ${hl[1] - 10} Z`}
          fill={c.tank}
          shade={c.tankSh}
          sh={[1.6, -2]}
        />
        <ellipse cx={hl[0] + 4} cy={hl[1]} rx={3.8} ry={8.6} fill="#2A2E35" stroke={INK} strokeWidth={LW} />
        <ellipse cx={hl[0] + 4.3} cy={hl[1]} rx={2.8} ry={7.2} fill={lights.head ? '#FFF7DD' : '#3A4049'} stroke={INK} strokeWidth={0.6} />
        <path d={`M${hl[0] + 3.4} ${hl[1] - 7.6} A3 7.6 0 0 1 ${hl[0] + 3.4} ${hl[1] + 7.6}`} stroke={lights.head ? '#FFFFFF' : '#C9D2DC'} strokeWidth={0.8} fill="none" />
        <Indicator x={hl[0] - 6} y={hl[1] + 11.6} on={lights.right} stalkTo={[hl[0] - 10, hl[1] + 9]} r={1.9} />
        {fine ? (
          <g>
            <Bolts at={[[hl[0] - 4.6, hl[1] - 11.6], [hl[0] + 1, hl[1] - 9.4], [hl[0] - 9.6, hl[1] + 6]]} r={0.5} />
            <path d={`M${hl[0] - 10.6} ${hl[1] - 8.4} Q${hl[0] - 4} ${hl[1] - 9.6} ${hl[0] + 2.6} ${hl[1] - 9.4}`} fill="none" stroke={c.tankHi} strokeWidth={0.7} strokeLinecap="round" opacity={0.8} />
            <path d={`M${hl[0] + 1.6} ${hl[1]} L${hl[0] + 6.4} ${hl[1]}`} stroke={lights.head ? '#FFFFFF' : '#C9D2DC'} strokeWidth={1.1} strokeLinecap="round" />
          </g>
        ) : null}
        {/* round TFT behind the screen */}
        <g transform={`translate(${hl[0] - 14} ${hl[1] - 13}) rotate(-24)`}>
          <Panel d="M-4.6 2 L-4.6 -2.6 Q-4.6 -4.8 -2.4 -4.8 L2.4 -4.8 Q4.6 -4.8 4.6 -2.6 L4.6 2 Z" fill={SATIN} shade={false} rimW={[0.5, 0.5]} stroke={LD + 0.3} />
        </g>

        {/* wide tapered bar on tall risers, hand guard, grip, mirror */}
        <path d={tube(fp(87, -1), fp(92, -1.6), 3.4, 3)} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <Rod pts={[fp(91, -2), [grip[0] + 12, grip[1] - 3], [grip[0] + 4, grip[1]]]} w={2.6} fill={SATIN} />
        <path d={tube([grip[0] + 4, grip[1]], [grip[0] - 4, grip[1] + 0.3], 4, 4)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <rect x={grip[0] + 3.6} y={grip[1] - 2.8} width={3.8} height={4.8} rx={1} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <Line d={`M${grip[0] + 5} ${grip[1] + 0.6} Q${grip[0] + 9} ${grip[1] + 2.4} ${grip[0] + 12} ${grip[1] + 2.6}`} w={1.3} c="#4C4F55" />
        <Cable d={`M${grip[0] + 6} ${grip[1] + 2} Q${grip[0] + 16} ${grip[1] + 16} ${fp(70, -6)[0]} ${fp(70, -6)[1]}`} />
        <rect x={grip[0] - 5.6} y={grip[1] - 1.6} width={1.8} height={3.8} rx={0.6} fill="#8C9095" stroke={INK} strokeWidth={0.4} />
        {fine ? (
          <g>
            <path d={`M${grip[0] - 2.6} ${grip[1] - 1.4} v3.2 M${grip[0] - 1} ${grip[1] - 1.4} v3.2 M${grip[0] + 0.6} ${grip[1] - 1.5} v3.2 M${grip[0] + 2.2} ${grip[1] - 1.6} v3.2`} stroke="#3C3E43" strokeWidth={0.45} strokeLinecap="round" />
            <path d={`M${grip[0] + 7.8} ${grip[1] - 2.6} l4.6 0.4 l-0.3 -3.2 l-4.2 -0.4 Z`} fill="#26282C" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
            <circle cx={grip[0] + 5.4} cy={grip[1] - 0.6} r={0.6} fill="#C6392E" />
          </g>
        ) : null}
        <Mirror base={[grip[0] + 5, grip[1] - 1.6]} head={[grip[0] - 2, grip[1] - 24]} shape="rect" />
      </g>
    </g>
  );
};


