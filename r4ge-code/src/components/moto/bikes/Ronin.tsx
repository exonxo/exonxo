import React from 'react';
import {BIKE} from '../geometry';
import {Glow, INK, LD, Line, LW, P, Panel, RIM, tube} from '../ink';
import {arcBand, ArtProps, Cable, ChainRun, Footpeg, forkFrame, Indicator, Mirror, PlateEdge, pol, Rod, TailGlow, tailFill} from './common';

/**
 * TVS Ronin 225 (neo-retro "modern-retro scrambler-roadster"), right side, facing right. No badges.
 *
 * Reference spec (TVS brochure / Indian spec sheets):
 *   length 2,040 mm · wheelbase 1,357 mm · seat 795 mm · height 1,170 mm · clearance 181 mm
 *   110/70-17 front, 130/70-17 rear, block-pattern dual-purpose tyres, 41 mm USD fork, monoshock,
 *   225.9 cc air/oil-cooled single (cylinder near-vertical), 14 L tank.
 * Side-profile landmarks traced from a studio right-side photo scaled to the wheelbase (cm, rear-axle origin):
 *   tank: big rounded "hump", top ≈ −101 at x 60–85, front edge x≈100, underside ≈ −74
 *   seat: one flat piece, ≈ −82 at the tank rising to ≈ −88 at its rounded tail (x≈−17)
 *   long thin rear fender / plate hanger out to x≈−40 with round indicators at ≈ −60
 *   large rounded side cover x 20–60, y −72…−48 under the seat; chunky muffler low on the right,
 *   tip at x≈−20 / y≈−42, header snaking under the engine
 *   round headlamp ≈ (120, −86), r ≈ 9 with brow; round LCD pod offset above; flat bar, grips ≈ −107
 *   short low front fender hugging the tyre.
 * Liveries: 'default' = the Captain's ALL-BLACK bike (black USD fork, black wheels, no stripes);
 *           'high-fender' = same, with the Ep01 high-mounted scrambler fender.
 */
const S = BIKE.ronin;
const WB = S.wheelbase;
const RR = S.rearR;
const FR = S.frontR;
const FA: P = [WB, -FR];
const fp = forkFrame(FA, S.rake);

const BLACK = '#1E1F22';
const BLACK_SH = '#0A0A0B';
const GLOSS = '#5A5E66';
const SATIN = '#2A2C30';
const METAL = '#34373C';
const ENG = '#2A2C30';
const FIN = '#8D9298';

export const RoninArt: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel, livery}) => {
  const B = `translate(0 ${bob})`;
  const pivot: P = [48, -43 + bob];
  const axle: P = [0, -RR];
  const hl: P = fp(57, 11.5); // headlamp centre ≈ (120, −86)
  const highFender = livery === 'high-fender';
  const grip: P = [93, -106];

  return (
    <g>
      {/* ================= far side ================= */}
      <g transform={B}>
        <Indicator x={-33} y={-61.5} on={lights.left} far r={1.7} />
        <Indicator x={hl[0] - 9.5} y={hl[1] + 6} on={lights.left} far r={1.7} />
        <Mirror base={[96, -107]} head={[96.5, -123]} far />
        {/* far fork leg */}
        <path d={tube(fp(30, -2.6), fp(74, -2.6), 5.4)} fill="#121214" stroke={INK} strokeWidth={LD} />
        <Footpeg at={[49, -34]} len={7} rubber="#0E0E10" plate="#1A1B1E" />
      </g>
      <path d={tube(fp(3, -2.6), fp(32 + bob * 0.9, -2.6), 3.6)} fill="#111113" stroke={INK} strokeWidth={LD} />

      {/* chain + sprockets (left side, seen through the wheel) */}
      <ChainRun front={[56, -40 + bob]} fr={3.6} rear={axle} rr={9.2} />

      {/* ================= wheels ================= */}
      {rearWheel}
      {frontWheel}

      {/* ================= swingarm + hugger (unsprung) ================= */}
      <Panel d={`M${pivot[0] + 2} ${pivot[1] - 3.4} L${axle[0] + 1} ${axle[1] - 3} L${axle[0] - 3} ${axle[1] + 0.6} L${axle[0] + 1.5} ${axle[1] + 3} L${pivot[0] + 1} ${pivot[1] + 3.2} Z`} fill={BLACK} shade={BLACK_SH} sh={[0, -1.4]} rimW={[0, 0.7]} />
      <Line d={`M${pivot[0] - 4} ${pivot[1] + 0.2} L${axle[0] + 6} ${axle[1] + 0.2}`} c="#45484E" w={0.5} />
      <rect x={-3.4} y={-RR - 2.4} width={7} height={4.8} rx={1.2} fill={METAL} stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-RR} r={1.5} fill="#A6AAB0" stroke={INK} strokeWidth={0.6} />
      {/* rear tyre hugger */}
      <Panel d={arcBand(axle, RR + 1.4, RR + 5, -152, -58, 0.8, 2.2)} fill={BLACK} shade={BLACK_SH} sh={[0.6, -1]} />
      {/* side stand (folded) */}
      <path d={tube([62, -24 + bob], [40, -21], 2)} fill={SATIN} stroke={INK} strokeWidth={LD} />

      {/* ================= sprung body ================= */}
      <g transform={B}>
        {/* subframe + pillion peg hanger */}
        <Rod pts={[[52, -62], [22, -72], [-10, -77]]} w={2.6} fill={SATIN} />
        <Rod pts={[[30, -66], [18, -50], [14, -43]]} w={2.2} fill={SATIN} />
        <Footpeg at={[12, -43]} len={7} />

        {/* long thin rear fender / plate hanger + indicators */}
        <Panel d="M-6 -78.5 C-18 -77 -30 -73.5 -40.5 -71.5 L-41 -68.6 C-30 -70.2 -18 -72.6 -6 -74 Z" fill={BLACK} shade={BLACK_SH} sh={[0.6, -0.8]} />
        <path d="M-37 -70.5 L-39.5 -55 L-35.5 -55 L-34 -70.4 Z" fill={SATIN} stroke={INK} strokeWidth={LD} />
        <PlateEdge x={-40} y={-56} h={14} tilt={8} />
        <rect x={-37.4} y={-63.8} width={2.6} height={1.8} fill="#FFF6D8" stroke={INK} strokeWidth={0.4} />
        <Indicator x={-31} y={-62} on={lights.right} stalkTo={[-36, -64]} r={2} />

        {/* LED tail lamp tucked under the seat end */}
        <path d="M-6 -80 L-17 -82.6 Q-19.4 -82.8 -19.2 -80.6 L-17.6 -78.8 L-6 -77.4 Z" fill={BLACK} stroke={INK} strokeWidth={LD} />
        <TailGlow x={-18.6} y={-80.6} brake={lights.brake} r={1.8} />
        <path d="M-18.8 -82.3 L-19.2 -79" stroke={tailFill(lights.brake)} strokeWidth={1.6} strokeLinecap="round" />

        {/* frame: backbone hidden by tank; front downtube + rear frame loop */}
        <Rod pts={[[103, -90], [101, -70], [99, -55]]} w={3.2} fill={SATIN} />
        <Rod pts={[[56, -73], [53, -60], [51, -45]]} w={3.4} fill={SATIN} />
        <circle cx={pivot[0]} cy={-43} r={2.2} fill={METAL} stroke={INK} strokeWidth={LD} />

        {/* ---- air/oil-cooled single ---- */}
        {/* cylinder (near-vertical, slight forward cant) */}
        <g transform="translate(78 -47) rotate(8)">
          <path d="M-9 0 L-9 -24 L9 -24 L9 0 Z" fill="#232528" stroke={INK} strokeWidth={LD} />
          {[-2.5, -5.2, -7.9, -10.6, -13.3, -16, -18.7].map((y) => (
            <g key={y}>
              <rect x={-11} y={y - 1} width={22} height={1.9} rx={0.6} fill="#2C2E33" stroke={INK} strokeWidth={0.4} />
              <path d={`M-10.4 ${y - 0.7} L10.4 ${y - 0.7}`} stroke={FIN} strokeWidth={0.45} />
            </g>
          ))}
          <Panel d="M-11.5 -21 L11.5 -21 L11.8 -26.5 Q11 -29 7 -29 L-7 -29 Q-11 -29 -11.8 -26.5 Z" fill="#2E3035" shade="#141517" sh={[1.2, -1.4]} rimW={[0, 0.6]} />
          <path d="M-10.8 -23.6 L10.8 -23.6 M-10.8 -26 L10.8 -26" stroke={FIN} strokeWidth={0.45} />
        </g>
        {/* oil cooler / chrome intake accent on the tank shroud */}
        <Panel d="M62 -70 L72 -70.6 Q74 -70.6 73.6 -68.4 L72.6 -64.4 L62.6 -63.8 Z" fill="#8B9097" shade="#5A5E64" sh={[0.6, -0.8]} stroke={LD + 0.2}>
          <path d="M63 -67.6 L72.6 -68" stroke="#3A3C41" strokeWidth={0.6} />
          <path d="M63.2 -65.6 L72.2 -66" stroke="#3A3C41" strokeWidth={0.6} />
        </Panel>
        {/* crankcase + gearbox */}
        <Panel
          d="M54 -48 C57 -52 64 -52 70 -50 L96 -49 C101 -47 103 -40 102 -33 C101 -26 96 -22.5 88 -22.5 L66 -22.5 C58 -22.5 53.5 -27 53.5 -34 Z"
          fill={ENG}
          shade="#141517"
          sh={[2, -2.4]}
        />
        {/* big round clutch/stator cover (blank badge) */}
        <Panel d="M80 -45.5 A9.6 9 0 1 1 79.9 -45.5 Z" fill="#303237" shade="#17181B" sh={[1.4, -1.6]} stroke={LD + 0.3}>
          <circle cx={80} cy={-36.5} r={4.4} fill="#26282C" />
        </Panel>
        <circle cx={80} cy={-36.5} r={4.4} fill="none" stroke={INK} strokeWidth={LD} />
        {[0, 60, 120, 180, 240, 300].map((a) => {
          const q = pol([80, -36.5], 7.4, a);
          return <circle key={a} cx={q[0]} cy={q[1]} r={0.5} fill={FIN} />;
        })}
        <Panel d="M58 -46 Q64 -48 68 -44 L68.6 -33 Q65.6 -27 60 -28 Q55.4 -31 55.6 -38 Z" fill="#27292D" shade={false} stroke={LD + 0.2} />
        <Cable d="M98 -64 Q103 -72 104 -84" />

        {/* exhaust: header snakes from the head, under the engine, into the low chunky muffler */}
        <Rod pts={[[92, -66], [100, -60], [103, -46], [101, -30], [94, -22], [70, -20.5], [48, -24]]} w={3.6} fill="#26272B" hi="#5C6067" />
        <Panel d="M-21 -48.5 L22 -38.5 Q34 -35.5 46 -31 L48.5 -26.5 Q46 -21.5 40 -22 L22 -27 L-19.5 -38.2 Q-23.2 -40 -23.2 -43.6 Q-23 -47.6 -21 -48.5 Z" fill="#202124" shade={BLACK_SH} sh={[1, -2]} />
        <Panel d="M-12 -45 L18 -38 L17 -33.6 L-12.5 -40.4 Z" fill="#2E3034" shade={false} rimW={[0, 0.5]} stroke={LD} />
        {[0, 8, 16].map((x) => (
          <circle key={x} cx={-8 + x} cy={-41.6 + x * 0.23} r={0.55} fill="#6E7279" />
        ))}
        <ellipse cx={-22.2} cy={-43.4} rx={1.5} ry={4.4} fill="#6A6E75" stroke={INK} strokeWidth={LD} transform="rotate(13 -22.2 -43.4)" />
        <ellipse cx={-22.2} cy={-43.4} rx={0.6} ry={2.2} fill={INK} transform="rotate(13 -22.2 -43.4)" />

        {/* big side cover under the seat (blank badge area) */}
        <Panel d="M20 -70.5 L58 -73 Q61 -73 61 -70 L60 -57 Q59.4 -51 54 -50 L37 -48 Q30 -47.4 26 -52 L20 -62 Q18.6 -66 20 -70.5 Z" fill={BLACK} shade={BLACK_SH} sh={[1.4, -1.8]}>
          <path d="M27 -67.5 L55 -69.4 L54 -55.6 L37 -53 Q31.6 -52.8 29.4 -56.4 Z" fill="#26282C" />
        </Panel>
        <path d="M27 -67.5 L55 -69.4 L54 -55.6 L37 -53 Q31.6 -52.8 29.4 -56.4 Z" fill="none" stroke={INK} strokeWidth={LD} />
        <path d="M28 -67 L54.4 -68.8" stroke={GLOSS} strokeWidth={0.6} />

        {/* tank: big rounded hump with knee recess */}
        <Panel
          d="M100 -78 C102 -86 100.5 -93.5 95 -97.5 C88 -101.6 74 -102.4 64 -100 C56 -98 50 -93 46.5 -86 L45 -80.5 C52 -77.4 60 -75.2 70 -74.4 L98 -74.6 Z"
          fill={BLACK}
          shade={BLACK_SH}
          sh={[3.4, -4]}
          rimW={[-1, 1.1]}
        >
          <path d="M55 -93.5 C64 -99.4 78 -100.6 92 -97.6" fill="none" stroke={GLOSS} strokeWidth={2.2} strokeLinecap="round" />
          <path d="M60 -95.4 C68 -98.6 78 -99.2 88 -97.8" fill="none" stroke="#9298A0" strokeWidth={0.7} strokeLinecap="round" />
        </Panel>
        {/* knee recess + filler cap */}
        <path d="M52 -84 C60 -88.6 72 -89.4 80 -86.4 C76 -80.6 66 -78.6 54 -80" fill="none" stroke="#3A3D43" strokeWidth={0.6} />
        <rect x={84} y={-103.2} width={7} height={1.8} rx={0.9} fill={METAL} stroke={INK} strokeWidth={0.4} />

        {/* flat single-piece seat */}
        <Panel
          d="M47 -86.6 C44.6 -84 40 -83 32 -82.8 L4 -84.2 C-6 -84.8 -13 -86.4 -17.6 -88.4 Q-20.8 -87.4 -20 -84 L-18.6 -81.2 C-10 -78.6 2 -77.6 14 -77.2 L44 -76.2 Q48 -78 48.4 -83 Z"
          fill="#17181A"
          shade={BLACK_SH}
          sh={[1.2, -1.8]}
          rimW={[-0.5, 0.8]}
        />
        <path d="M44 -80.6 L4 -81.8 Q-8 -82.4 -17 -84.8" fill="none" stroke="#3A3C41" strokeWidth={0.45} strokeDasharray="1.1 0.9" />

        {/* rider footpeg + rear brake lever */}
        <Footpeg at={[52, -36.5]} hanger={[56, -44]} len={9} />
        <Line d="M55 -33 L66 -29.5" w={1.3} c={INK} />

        {/* ---- front end, sprung part ---- */}
        {/* USD fork outer tube (black) + yokes */}
        <Panel d={tube(fp(30), fp(74), 6, 6.2, false)} fill="#17181B" shade="#0B0B0C" sh={[2.4, 1.1]} rim="#3E4148" rimW={[-0.7, -0.3]} ht={false} />
        <Line d={`M${fp(33, 1.6).join(' ')} L${fp(72, 1.6).join(' ')}`} c="#3E4148" w={0.5} />
        <Panel d={tube(fp(57, -8), fp(57, 3.8), 3.2, 3.2, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
        <Panel d={tube(fp(74.5, -9), fp(74.5, 3.8), 3, 3, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
        {highFender ? (
          <Panel d={arcBand(FA, FR + 11.4, FR + 14, -128, -60, 0, 0.6)} fill={BLACK} shade={BLACK_SH} sh={[0.4, -1.2]} rimW={[0, 0.8]} />
        ) : null}
      </g>

      {/* fork inner tube + axle clamp (unsprung), short front fender */}
      <Panel d={tube(fp(2.5), fp(32 + bob * 0.9), 4.2, 4.2, false)} fill="#1A1B1E" shade={false} rim="#4A4E55" rimW={[-0.5, -0.2]} />
      <Panel d={tube(fp(-2.4, 0.4), fp(9, 0.4), 5.8, 5.2, true)} fill={SATIN} shade={false} rim={false} stroke={LD + 0.3} />
      <circle cx={FA[0]} cy={FA[1]} r={1.6} fill="#A6AAB0" stroke={INK} strokeWidth={0.6} />
      {!highFender ? (
        <g>
          <Panel d={arcBand(FA, FR + 2, FR + 5.2, -160, -38, 0.6, 1.8)} fill={BLACK} shade={BLACK_SH} sh={[0.5, -1]} rimW={[0, 0.8]} />
          <Line d={`M${pol(FA, FR + 3.4, -120).join(' ')} L${fp(14, 2.4).join(' ')}`} w={1.4} c={SATIN} />
        </g>
      ) : null}
      <Cable d={`M${fp(12, -2).join(' ')} Q${fp(40, -6).join(' ')} ${fp(66, -5).join(' ')}`} />

      <g transform={B}>
        {/* fork dust seal ring */}
        <path d={tube(fp(29.5), fp(32), 6.4, 6.4, false)} fill="#0E0E10" stroke={INK} strokeWidth={LD} />

        {/* headlamp brackets, near indicator */}
        <Line d={`M${fp(64, 2.6).join(' ')} L${hl[0] - 5} ${hl[1] - 3}`} w={1.8} />
        <Line d={`M${fp(56, 2.6).join(' ')} L${hl[0] - 4} ${hl[1] + 5}`} w={1.8} />
        <Indicator x={hl[0] - 6} y={hl[1] + 8.4} on={lights.right} stalkTo={[hl[0] - 9.6, hl[1] + 6]} r={2} />

        {/* round headlamp: deep bucket + brow, T-shaped DRL in the lens */}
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

        {/* round LCD pod, offset above-right of the headlamp */}
        <g transform={`translate(${hl[0] - 4} ${hl[1] - 15}) rotate(-24)`}>
          <Panel d="M-4 2 L-4 -2.6 Q-4 -4.6 -2 -4.6 L2 -4.6 Q4 -4.6 4 -2.6 L4 2 Z" fill={SATIN} shade={false} rimW={[0.5, 0.5]} stroke={LD + 0.3} />
          <path d="M-2.6 -3.6 L2.6 -3.6" stroke="#7FA7B8" strokeWidth={0.7} strokeLinecap="round" />
        </g>

        {/* flat roadster bar on risers, switchgear, grip, lever */}
        <path d={tube(fp(76, -1), fp(80, -1.4), 3.4, 3)} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <Rod pts={[[fp(79, -2)[0], fp(79, -2)[1]], [102, -106.4], [grip[0] + 4, grip[1]]]} w={2.4} fill={SATIN} />
        <path d={tube([grip[0] + 4, grip[1]], [grip[0] - 4, grip[1] + 0.3], 3.8, 3.8)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <rect x={grip[0] + 3.4} y={grip[1] - 2.8} width={3.6} height={4.6} rx={1} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <Line d={`M${grip[0] + 5} ${grip[1] + 0.6} Q${grip[0] + 9} ${grip[1] + 2.6} ${grip[0] + 12} ${grip[1] + 3.2}`} w={1.3} c="#4C4F55" />
        <Cable d={`M${grip[0] + 6} ${grip[1] + 2} Q${grip[0] + 12} ${grip[1] + 12} ${fp(60, -4)[0]} ${fp(60, -4)[1]}`} />
        <Mirror base={[grip[0] + 4.6, grip[1] - 1.4]} head={[grip[0] + 1.6, grip[1] - 18]} />
      </g>
    </g>
  );
};

