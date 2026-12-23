import React from 'react';
import {BIKE} from '../geometry';
import {f, Glow, INK, LD, Line, LW, P, Panel, RIM, tube} from '../ink';
import {arcBand, ArtProps, Bolts, BrakeHose, Cable, ChainRun, CoilShock, Footpeg, forkFrame, Indicator, Mirror, PlateEdge, pol, Rod, Seam, TailGlow, tailFill} from './common';

/**
 * Royal Enfield Classic 350 (J-series, 2021+), right side, facing right. No badges / script.
 *
 * Reference spec (Royal Enfield technical sheet):
 *   length 2,145 mm · wheelbase 1,390 mm · seat 805 mm · height 1,090 mm (w/o mirrors) · width 785 mm
 *   100/90-19 front, 120/80-18 rear (spoked on Halcyon / Signals), 41 mm telescopic fork, twin shocks,
 *   349 cc air-oil-cooled long-stroke single (vertical, deep fins), 13 L teardrop tank.
 * Side-profile landmarks traced from a studio right-side photo scaled to the wheelbase (cm, rear-axle origin):
 *   deep valanced rear mudguard, top ≈ −74, tail lamp on its end ≈ (−41, −61), indicators below
 *   single sprung-style saddle ≈ −82…−80, x 20–55; teardrop tank top ≈ −92 at x≈82, knee pads, front ≈ x 101
 *   casquette nacelle x 100–128 with round headlamp ≈ (124, −90) r≈9, speedo pod on top, tiger-eye pilots
 *   triangular toolbox cover x 22–48, round airbox cover ≈ (58, −58); vertical finned barrel x 72–95
 *   long peashooter silencer ≈ (35, −22)→(−29, −28), header curling under the engine
 *   deep valanced front mudguard wrapping from behind the tyre (≈ 105, −18) to ≈ (160, −58).
 * Liveries: 'default' = maroon with gold pinstripes; 'halcyon-green' = dark green, cream pinstripes, chrome.
 *
 * v2 (detail pass, same anchors): drilled discs with calipers and hoses, chain guard, saddle springs and
 * stitching, head bolts / plug lead / pushrod tunnel, timing-cover bolts, case seams, exhaust clamp and
 * hanger, toolbox lock, fork pinch bolts, lamp rim and peak, switchgear, bar-end, blank plate under the
 * tail lamp, mudguard stays and rivets. `detail='low'` drops the small stuff.
 */
const S = BIKE.classic;
const WB = S.wheelbase;
const RR = S.rearR;
const FR = S.frontR;
const FA: P = [WB, -FR];
const fp = forkFrame(FA, S.rake);

type Pal = {paint: string; shade: string; hi: string; stripe: string; seat: string; seatSh: string; chrome: string; chromeSh: string; shock: string};
const PAL: Record<string, Pal> = {
  default: {paint: '#6A1322', shade: '#3A0811', hi: '#B04456', stripe: '#C9A23A', seat: '#3A2A20', seatSh: '#1E1510', chrome: '#D3D7DC', chromeSh: '#8A9097', shock: '#2A2B2E'},
  'halcyon-green': {paint: '#2F4A3A', shade: '#172820', hi: '#6E9A80', stripe: '#E8DFC4', seat: '#4A3424', seatSh: '#251912', chrome: '#DADDE1', chromeSh: '#8E949B', shock: '#C9CDD2'},
};

const BLK = '#1E1F22';
const BLK_SH = '#0B0B0C';
const ENG = '#2F3136';
const SATIN = '#2A2C30';
const METAL = '#34373C';
const FIN = '#9EA3A9';

export const ClassicArt: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel, livery, detail = 'full'}) => {
  const fine = detail === 'full';
  const c = PAL[livery ?? 'default'] ?? PAL.default;
  const B = `translate(0 ${bob})`;
  const pivot: P = [48, -40 + bob];
  const axle: P = [0, -RR];
  const RA: P = [0, -RR + bob]; // rear mudguard is frame-mounted: follows the bob
  const hl: P = [124, -90 + 0]; // headlamp centre
  const grip: P = S.pose.hand;
  const shocks: [P, P] = [[12, -71], [1.5, -37]];

  return (
    <g>
      {/* ================= far side ================= */}
      <g transform={B}>
        <Indicator x={-34} y={-53} on={lights.left} far r={1.8} />
        <Indicator x={hl[0] - 9} y={hl[1] + 10} on={lights.left} far r={1.8} />
        <Mirror base={[grip[0] + 5, grip[1] - 3]} head={[grip[0] + 9, grip[1] - 25]} far />
        <path d={tube(fp(36, -3), fp(70, -3), 5)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <CoilShock a={[shocks[0][0] - 3, shocks[0][1]]} b={[shocks[1][0] - 3, shocks[1][1]]} spring={c.chromeSh} body="#141416" />
        <Footpeg at={[57, -30]} len={7} rubber="#0E0E10" plate="#1A1B1E" />
      </g>
      <path d={tube(fp(3, -3), fp(32 + bob * 0.9, -3), 4.6)} fill="#121214" stroke={INK} strokeWidth={LD} />
      <ChainRun front={[60, -34 + bob]} fr={3.6} rear={axle} rr={9.6} />

      {/* ================= wheels ================= */}
      {rearWheel}
      {frontWheel}

      {/* ================= swingarm ================= */}
      <Rod pts={[pivot, [axle[0] + 2, axle[1]]]} w={4.6} fill={BLK} hi="#45484E" />
      <rect x={-3.4} y={-RR - 2.4} width={7} height={4.8} rx={1.2} fill={METAL} stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-RR} r={1.5} fill="#A6AAB0" stroke={INK} strokeWidth={0.6} />
      {/* chain guard over the top run, side stand folded under */}
      <Panel d={`M4 ${-RR - 12.6} L46 ${-47.4 + bob * 0.8} L46.6 ${-44.4 + bob * 0.8} L4 ${-RR - 9.4} Z`} fill="#17181B" shade={false} rim="#4A4E55" rimW={[-0.2, 0.5]} stroke={LD + 0.2} />
      <path d={tube([66, -20 + bob], [44, -15.4], 1.9)} fill={SATIN} stroke={INK} strokeWidth={LD} />
      {fine ? (
        <g>
          <path d={`M6 ${-RR - 1.4} v2.8 M8 ${-RR - 1.5} v2.6 M10 ${-RR - 1.6} v2.8`} stroke="#8C9095" strokeWidth={0.4} strokeLinecap="round" />
          <BrakeHose d={`M9 ${-RR + 8} Q20 ${-RR + 3} 30 -37 L46 ${-39.6 + bob}`} />
          <Bolts at={[[10, -RR - 11.6], [40, -46 + bob * 0.8]]} r={0.5} />
        </g>
      ) : null}

      {/* ================= sprung body ================= */}
      <g transform={B}>
        {/* deep valanced rear mudguard + tail lamp + indicators */}
        <Panel d={arcBand([0, -RR], RR + 1.6, RR + 9.4, -178, -60, 2.4, 4.4)} fill={c.paint} shade={c.shade} sh={[1.6, -2.2]} rimW={[-0.4, 0.9]}>
          <path d={`M${pol([0, -RR], RR + 8.2, -170).join(' ')} A${RR + 8.2} ${RR + 8.2} 0 0 1 ${pol([0, -RR], RR + 8.2, -68).join(' ')}`} fill="none" stroke={c.stripe} strokeWidth={0.5} />
        </Panel>
        {/* tail lamp housing on the mudguard end */}
        <Panel d="M-33 -66 L-40.6 -65.4 Q-43 -61.6 -41 -57.4 L-33.4 -57.8 Z" fill={c.paint} shade={c.shade} sh={[0.6, -1]} />
        <TailGlow x={-42} y={-61.6} brake={lights.brake} r={2.4} />
        <ellipse cx={-41.6} cy={-61.6} rx={1.6} ry={3.6} fill={tailFill(lights.brake)} stroke={INK} strokeWidth={LD} />
        <rect x={-38.6} y={-57} width={3} height={1.6} fill="#FFF6D8" stroke={INK} strokeWidth={0.4} />
        <path d="M-41.6 -64 L-41.6 -59.2" stroke={lights.brake ? '#FFC2B8' : '#D0544A'} strokeWidth={0.45} strokeLinecap="round" />
        {/* blank plate under the lamp */}
        <path d="M-37 -57 L-43 -55.6" stroke={INK} strokeWidth={2} strokeLinecap="round" />
        <PlateEdge x={-44.2} y={-49.6} h={13} tilt={15} />
        <Indicator x={-36} y={-52.5} on={lights.right} stalkTo={[-31, -54]} r={2} />
        {/* chrome grab rail around the mudguard + stay to the axle area */}
        <path d={`M${pol([0, -RR], RR + 10.8, -66).join(' ')} A${RR + 10.8} ${RR + 10.8} 0 0 0 ${pol([0, -RR], RR + 10.8, -138).join(' ')}`} fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
        <path d={`M${pol([0, -RR], RR + 10.8, -66).join(' ')} A${RR + 10.8} ${RR + 10.8} 0 0 0 ${pol([0, -RR], RR + 10.8, -138).join(' ')}`} fill="none" stroke={c.chrome} strokeWidth={1.4} strokeLinecap="round" />
        <Rod pts={[pol([0, -RR], RR + 8, -150), [-14, -46], [-5, -38]]} w={1.8} fill={c.chrome} />
        <Rod pts={[[-18, -50], [20, -62]]} w={1.6} fill={BLK} />

        {/* frame: rear loop + seat post, single downtube */}
        <Rod pts={[[56, -72], [30, -72], [10, -70]]} w={2.6} fill={SATIN} />
        <Rod pts={[[56, -72], [52, -56], [49, -40]]} w={3.2} fill={SATIN} />
        <Rod pts={[[104, -86], [101, -64], [99, -42], [96, -22], [70, -17]]} w={3.2} fill={SATIN} />
        <circle cx={pivot[0]} cy={-40} r={2.2} fill={METAL} stroke={INK} strokeWidth={LD} />

        {/* twin shock (near): chrome spring on halcyon, black on default */}
        <CoilShock a={shocks[0]} b={shocks[1]} spring={c.shock} body="#1C1D20" coils={9} />

        {/* triangular toolbox cover + round airbox cover */}
        <Panel d="M24 -66 L44 -66.6 Q48 -66.6 48 -62.6 L47 -44 Q46 -40.4 42 -41 L33 -43 Q24 -46 22 -55 L22 -62.4 Q22 -66 24 -66 Z" fill={c.paint} shade={c.shade} sh={[1.2, -1.6]}>
          <path d="M27 -62.6 L43.4 -63 L42.6 -46 L34 -47.6 Q27 -50 26 -56 Z" fill="none" stroke={c.stripe} strokeWidth={0.5} />
        </Panel>
        <circle cx={44} cy={-62} r={1.6} fill={c.chrome} stroke={INK} strokeWidth={0.4} />
        <path d="M43.4 -62 h1.2" stroke={INK} strokeWidth={0.4} />
        {fine ? <Bolts at={[[25, -63.6], [45.4, -46]]} r={0.5} c={c.chrome} /> : null}
        <Panel d="M58 -70 A11 11.4 0 1 1 57.9 -70 Z" fill={BLK} shade={BLK_SH} sh={[1.4, -1.6]}>
          <circle cx={58} cy={-58.6} r={7.6} fill="#26272B" />
        </Panel>
        <circle cx={58} cy={-58.6} r={7.6} fill="none" stroke="#3A3C41" strokeWidth={0.6} />
        <circle cx={58} cy={-58.6} r={1.3} fill={c.chrome} stroke={INK} strokeWidth={0.4} />
        {fine ? <path d="M53.6 -62 L62.4 -62 M52.6 -58.6 L55 -58.6 M61 -58.6 L63.4 -58.6 M53.6 -55.2 L62.4 -55.2" stroke="#3A3C41" strokeWidth={0.5} strokeLinecap="round" /> : null}

        {/* ---- long-stroke single: deep fins ---- */}
        <g transform="translate(84 -47) rotate(2)">
          <path d="M-10 0 L-10 -25 L10 -25 L10 0 Z" fill="#232528" stroke={INK} strokeWidth={LD} />
          {[-2.2, -4.6, -7, -9.4, -11.8, -14.2, -16.6, -19, -21.4].map((y) => (
            <g key={y}>
              <rect x={-12.8} y={y - 0.9} width={25.6} height={1.7} rx={0.5} fill="#2C2E33" stroke={INK} strokeWidth={0.4} />
              <path d={`M-12.2 ${y - 0.65} L12.2 ${y - 0.65}`} stroke={FIN} strokeWidth={0.45} />
            </g>
          ))}
          <Panel d="M-12.6 -23.4 L12.6 -23.4 L12.8 -27.4 Q12 -29.4 8 -29.4 L-8 -29.4 Q-12 -29.4 -12.8 -27.4 Z" fill="#2E3035" shade="#141517" sh={[1.2, -1.4]} rimW={[0, 0.6]} />
        </g>
        {fine ? (
          <g>
            {/* head bolts, plug + lead, pushrod tunnel */}
            <Bolts at={[[73, -74.6], [94.4, -74], [74, -49.4], [94.6, -48.6]]} r={0.6} />
            <path d="M89 -66 Q86 -70 88 -76" fill="none" stroke={INK} strokeWidth={1.9} strokeLinecap="round" />
            <path d="M89 -66 Q86 -70 88 -76" fill="none" stroke="#1F2023" strokeWidth={0.9} strokeLinecap="round" />
            <circle cx={89.2} cy={-65.8} r={1.1} fill="#D9DCE0" stroke={INK} strokeWidth={0.4} />
            <path d={tube([76.4, -49], [77.2, -72], 3, 3)} fill="#26282C" stroke={INK} strokeWidth={LD} />
            <path d="M76 -52 L76.6 -70" stroke="#5A5E66" strokeWidth={0.5} strokeLinecap="round" />
          </g>
        ) : null}
        {/* crankcase + big oval timing cover */}
        <Panel
          d="M62 -48 C66 -51 72 -51 78 -49.4 L97 -48 C101 -46 103 -38 102 -30 C101 -22 95 -18.4 86 -18.4 L72 -18.4 C64 -18.4 60 -23 60 -30 L60.4 -42 Z"
          fill={ENG}
          shade="#131416"
          sh={[2, -2.4]}
        />
        <Panel d="M68 -43 C74 -46 90 -46 94 -40 C97 -34 95 -26 88 -24 C80 -22 70 -24 67 -30 C65.4 -35 65.6 -40 68 -43 Z" fill="#383A40" shade="#1A1B1E" sh={[1.2, -1.4]} stroke={LD + 0.2}>
          <path d="M72 -40 C78 -42.6 88 -42.6 91 -38" stroke={RIM} strokeWidth={0.6} fill="none" opacity={0.6} />
        </Panel>
        <Cable d="M96 -66 Q102 -74 104 -84" />
        {fine ? (
          <g>
            <Bolts at={[[70, -40.6], [80, -44.4], [91, -41], [93.6, -32], [87, -25.6], [74, -25.4], [67.6, -31]]} r={0.55} c="#8C9095" />
            <circle cx={81} cy={-34} r={3} fill="#2B2D32" stroke={INK} strokeWidth={0.5} /><path d="M79 -34 h4" stroke="#6A6F77" strokeWidth={0.5} />
            <Seam d="M63 -44 Q62 -34 64 -24 M99 -44 Q100.6 -34 98 -24" w={0.5} hi="#4A4E55" />
            <circle cx={66} cy={-22.6} r={1.4} fill="#8A5A22" stroke={INK} strokeWidth={0.5} />
            <path d="M64 -47.4 L68 -52 L71 -52" fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round" /><path d="M64 -47.4 L68 -52 L71 -52" fill="none" stroke="#8C9095" strokeWidth={0.7} strokeLinecap="round" />
          </g>
        ) : null}

        {/* chrome header + long peashooter silencer */}
        <Rod pts={[[92, -68], [100, -62], [103, -44], [101, -24], [94, -17], [70, -15.6], [40, -19]]} w={3.4} fill={c.chrome} hi="#FFFFFF" />
        <Panel d="M42 -16.6 L30 -18.4 L-27 -24 Q-30 -24.6 -30 -27.6 Q-30 -30.6 -27 -30.8 L30 -27.4 L42 -22.2 Z" fill={c.chrome} shade={c.chromeSh} sh={[0.8, -1.8]} rim="#FFFFFF" rimW={[0, 0.7]} />
        <path d="M30 -18.4 L30 -27.4" stroke={INK} strokeWidth={LD} />
        <path d="M-22 -29 L26 -26" stroke="#FFFFFF" strokeWidth={0.7} strokeLinecap="round" opacity={0.9} />
        <ellipse cx={-30} cy={-27.4} rx={1.2} ry={3.4} fill={c.chromeSh} stroke={INK} strokeWidth={LD} transform="rotate(6 -30 -27.4)" />
        <ellipse cx={-30.2} cy={-27.4} rx={0.5} ry={1.8} fill={INK} transform="rotate(6 -30 -27.4)" />
        {/* clamp at the joint, hanger strap to the frame, header nut */}
        <path d="M33.4 -18 L33.4 -27.6" stroke={INK} strokeWidth={2} /><path d="M33.4 -18.6 L33.4 -27" stroke={c.chromeSh} strokeWidth={1} />
        <path d="M6 -27 L9 -38" stroke={INK} strokeWidth={2.2} strokeLinecap="round" /><path d="M6.1 -27.2 L9 -37.8" stroke="#5B5F66" strokeWidth={1.1} strokeLinecap="round" />
        {fine ? <g><path d="M90.6 -69.4 L94.4 -66.4" stroke={INK} strokeWidth={2.6} strokeLinecap="round" /><path d="M90.8 -69.2 L94.2 -66.6" stroke={c.chromeSh} strokeWidth={1.3} strokeLinecap="round" /><path d="M-24 -26.4 L24 -22.4" stroke={c.chromeSh} strokeWidth={0.5} strokeLinecap="round" opacity={0.8} /></g> : null}

        {/* teardrop tank with knee pad + pinstripes, blank badge area */}
        <Panel
          d="M101 -79 C102.6 -86 99 -91 92 -92.6 C84 -94 72 -93.6 64 -90.4 C59 -88.4 56.4 -85 55.6 -80 L56 -76.6 C62 -74.6 74 -74 86 -74.2 L100 -75.6 Z"
          fill={c.paint}
          shade={c.shade}
          sh={[3, -3.6]}
          rimW={[-1, 1.1]}
        >
          <path d="M60 -88 C70 -92 84 -92.6 96 -90.4" fill="none" stroke={c.hi} strokeWidth={1.8} strokeLinecap="round" opacity={0.85} />
          <path d="M80 -85.6 C86 -87.4 94 -87 97.4 -84 C98.4 -80.6 96 -78 90 -77.6 C84 -77.4 80 -78.6 79 -81 C78.6 -83.4 79 -84.8 80 -85.6 Z" fill="none" stroke={c.stripe} strokeWidth={0.6} />
          <path d="M58 -79.6 C70 -77.4 86 -77.2 99.4 -78.6" fill="none" stroke={c.stripe} strokeWidth={0.5} />
        </Panel>
        <path d="M60 -84.4 C64 -86 72 -86.6 77 -85.4 L76.4 -78.6 C70 -78 64 -78.4 60.4 -79.6 Z" fill="#1A1B1D" stroke={INK} strokeWidth={LD} />
        {[63, 66, 69, 72, 75].map((x) => (
          <path key={x} d={`M${x} -85 L${x} -78.8`} stroke="#323438" strokeWidth={0.5} />
        ))}
        <rect x={84} y={-94.2} width={7} height={1.8} rx={0.9} fill={c.chrome} stroke={INK} strokeWidth={0.4} />
        {fine ? <Seam d="M57 -77.4 C68 -75.2 84 -74.8 100 -76.4" w={0.5} hi={c.hi} /> : null}

        {/* single saddle */}
        <Panel
          d="M56 -82 C52 -80.6 46 -79.8 38 -80.2 C30 -80.6 24 -82.6 20 -82.6 Q17.6 -82.2 17.8 -79 L18.8 -75.6 Q20 -73.6 24 -73.8 L52 -74.4 Q56.6 -75.4 57 -79 Z"
          fill={c.seat}
          shade={c.seatSh}
          sh={[1, -1.6]}
          rimW={[-0.5, 0.8]}
        />
        <path d="M22 -76 L52 -76.4" stroke={c.seatSh} strokeWidth={0.5} strokeDasharray="1 0.8" />
        <path d="M22 -81.4 C28 -80 36 -79 44 -79.2 C50 -79.4 54 -80.4 56 -81" fill="none" stroke="#8A6A50" strokeWidth={0.6} strokeLinecap="round" opacity={0.8} />
        {/* saddle springs */}
        {[24.6, 29].map((x) => (
          <g key={x}>
            <rect x={x - 1.6} y={-74} width={3.2} height={4.6} rx={0.8} fill={c.chrome} stroke={INK} strokeWidth={0.45} />
            <path d={`M${x - 1.6} -72.8 h3.2 M${x - 1.6} -71.6 h3.2 M${x - 1.6} -70.4 h3.2`} stroke={c.chromeSh} strokeWidth={0.4} />
          </g>
        ))}

        {/* rider peg + brake pedal */}
        <Footpeg at={[59, -30]} hanger={[62, -36]} len={9} />
        <path d={tube([61.6, -27.2], [73, -24.6], 1.7, 1.4)} fill="#8C9095" stroke={INK} strokeWidth={LD} />
        <path d={tube([71.4, -25], [75.6, -24], 2.4, 2.4)} fill="#26282C" stroke={INK} strokeWidth={LD} />

        {/* ---- front end, sprung: fork shrouds + casquette ---- */}
        <Panel d={tube(fp(34), fp(70), 5.6, 6, false)} fill={BLK} shade={BLK_SH} sh={[1.6, 0.6]} rim="#4A4E55" rimW={[-0.5, -0.2]} ht={false} />
        <Panel d={tube(fp(52, -7), fp(52, 3.6), 3.2, 3.2, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
      </g>

      {/* fork: chrome stanchion + black slider (unsprung), valanced front mudguard + stay */}
      <Panel d={tube(fp(18), fp(36 + bob * 0.9), 3.6, 3.6, false)} fill={c.chrome} shade={false} rim="#FFFFFF" rimW={[-0.4, -0.2]} />
      <Panel d={tube(fp(-2.4, 0.4), fp(19), 5.6, 5, true)} fill={BLK} shade={false} rim="#4A4E55" rimW={[-0.5, -0.2]} />
      <circle cx={FA[0]} cy={FA[1]} r={1.6} fill="#A6AAB0" stroke={INK} strokeWidth={0.6} />
      <Panel d={arcBand(FA, FR + 1.8, FR + 7.4, -198, -30, 3.4, 2.6)} fill={c.paint} shade={c.shade} sh={[1.2, -1.6]} rimW={[-0.3, 0.9]}>
        <path d={`M${pol(FA, FR + 6.4, -190).join(' ')} A${FR + 6.4} ${FR + 6.4} 0 0 1 ${pol(FA, FR + 6.4, -36).join(' ')}`} fill="none" stroke={c.stripe} strokeWidth={0.5} />
      </Panel>
      <Rod pts={[pol(FA, FR + 3, -165), [FA[0] - 5, FA[1] - 3]]} w={1.4} fill={c.chrome} />
      <Rod pts={[pol(FA, FR + 3, -24), [FA[0] + 6, FA[1] - 4]]} w={1.4} fill={c.chrome} />
      <Cable d={`M${fp(10, -2.6).join(' ')} Q${fp(40, -7).join(' ')} ${fp(66, -6).join(' ')}`} />
      {fine ? (
        <g>
          <Bolts at={[fp(1, 2.4), fp(5, 2.4), pol(FA, FR + 4.6, -165), pol(FA, FR + 4.6, -24)]} r={0.5} c={c.chrome} />
          <BrakeHose d={`M${f(fp(60, 5))} Q${f(fp(44, 7))} ${f(fp(28, 4.4))} L${f(fp(16, 3.4))} Q${f(fp(11, 1))} ${f(fp(9, -5))}`} />
        </g>
      ) : null}

      <g transform={B}>
        {/* casquette nacelle with tiger-eye pilot lamp + speedo pod */}
        {lights.head ? <Glow cx={hl[0] + 10} cy={hl[1]} r={28} color="#FFF3C4" o={0.55} /> : null}
        <Panel d={`M${fp(66, -6).join(' ')} L${hl[0] - 6} ${hl[1] - 12.6} Q${hl[0]} ${hl[1] - 13.4} ${hl[0] + 4} ${hl[1] - 10} L${hl[0] + 4} ${hl[1] + 9} Q${hl[0]} ${hl[1] + 11} ${hl[0] - 8} ${hl[1] + 9} L${fp(54, -4).join(' ')} Z`} fill={c.paint} shade={c.shade} sh={[1.6, -2]} />
        <path d={`M${hl[0] - 2} ${hl[1] - 12.6} Q${hl[0] + 5} ${hl[1] - 13.4} ${hl[0] + 8.4} ${hl[1] - 10.2} L${hl[0] + 6} ${hl[1] - 9} Q${hl[0] + 3} ${hl[1] - 10.4} ${hl[0] - 1} ${hl[1] - 10.4} Z`} fill={c.paint} stroke={INK} strokeWidth={LD} />
        <circle cx={hl[0] - 9} cy={hl[1] + 1} r={2.2} fill={c.chrome} stroke={INK} strokeWidth={LD} />
        <circle cx={hl[0] - 9} cy={hl[1] + 1} r={1.2} fill={lights.head ? '#FFF6D8' : '#8A93A0'} />
        <ellipse cx={hl[0] + 4} cy={hl[1]} rx={3.8} ry={9.4} fill={c.chrome} stroke={INK} strokeWidth={LW} />
        <ellipse cx={hl[0] + 4.4} cy={hl[1]} rx={2.8} ry={7.8} fill={lights.head ? '#FFF7DD' : '#3A4049'} stroke={INK} strokeWidth={0.6} />
        <path d={`M${hl[0] + 3.2} ${hl[1] - 6.2} Q${hl[0] + 5} ${hl[1] - 6.6} ${hl[0] + 6} ${hl[1] - 4.2}`} stroke={RIM} strokeWidth={0.6} fill="none" strokeLinecap="round" />
        <g transform={`translate(${hl[0] - 10} ${hl[1] - 13.4}) rotate(-12)`}>
          <Panel d="M-4.6 1.4 L-4.6 -2 Q-4.6 -4.2 -2.4 -4.2 L2.4 -4.2 Q4.6 -4.2 4.6 -2 L4.6 1.4 Z" fill={c.chrome} shade={false} rimW={[0.5, 0.5]} stroke={LD + 0.3} />
          <path d="M-3 -3.4 L3 -3.4" stroke="#4A4E55" strokeWidth={0.7} strokeLinecap="round" />
        </g>
        <Indicator x={hl[0] - 5} y={hl[1] + 11.6} on={lights.right} stalkTo={[hl[0] - 9, hl[1] + 8]} r={2} />
        {fine ? (
          <g fill="none" strokeLinecap="round">
            <path d={`M${hl[0] - 14} ${hl[1] - 9} Q${hl[0] - 8} ${hl[1] - 11.6} ${hl[0] - 2} ${hl[1] - 11.4}`} stroke={c.hi} strokeWidth={0.8} opacity={0.85} />
            <path d={`M${hl[0] - 12} ${hl[1] + 6.6} L${hl[0] - 2} ${hl[1] + 8.4}`} stroke={c.stripe} strokeWidth={0.45} />
            <Bolts at={[fp(56, -3), fp(64, -3.6)]} r={0.5} c={c.chrome} />
          </g>
        ) : null}

        {/* pulled-back bar, grip, lever, round mirror */}
        <Rod pts={[[hl[0] - 18, hl[1] - 12], [grip[0] + 12, grip[1] - 6], [grip[0] + 4, grip[1]]]} w={2.4} fill={c.chrome} />
        <path d={tube([grip[0] + 4, grip[1]], [grip[0] - 4, grip[1] + 0.6], 3.8, 3.8)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <rect x={grip[0] + 3.6} y={grip[1] - 2.8} width={3.6} height={4.6} rx={1} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <Line d={`M${grip[0] + 5} ${grip[1] + 0.6} Q${grip[0] + 9} ${grip[1] + 2.6} ${grip[0] + 12} ${grip[1] + 2.8}`} w={1.3} c={c.chrome} />
        <Cable d={`M${grip[0] + 6} ${grip[1] + 2} Q${grip[0] + 14} ${grip[1] + 14} ${fp(58, -6)[0]} ${fp(58, -6)[1]}`} />
        <rect x={grip[0] - 5.6} y={grip[1] - 1.4} width={1.8} height={3.8} rx={0.6} fill={c.chrome} stroke={INK} strokeWidth={0.4} />
        {fine ? (
          <g>
            <path d={`M${grip[0] - 2.6} ${grip[1] - 1.2} v3.2 M${grip[0] - 1} ${grip[1] - 1.3} v3.2 M${grip[0] + 0.6} ${grip[1] - 1.4} v3.2 M${grip[0] + 2.2} ${grip[1] - 1.5} v3.2`} stroke="#3C3E43" strokeWidth={0.45} strokeLinecap="round" />
            <path d={`M${grip[0] + 7.6} ${grip[1] - 2.6} l4.6 0.4 l-0.3 -3.2 l-4.2 -0.4 Z`} fill="#26282C" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
            <circle cx={grip[0] + 5.4} cy={grip[1] - 0.6} r={0.6} fill="#C6392E" />
          </g>
        ) : null}
        <Mirror base={[grip[0] + 5, grip[1] - 1.6]} head={[grip[0] + 4, grip[1] - 24]} fill={c.chrome} stalk={c.chrome} />
      </g>
    </g>
  );
};
