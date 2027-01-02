import React from 'react';
import {BIKE} from '../geometry';
import {f, Glow, INK, LD, Line, P, Panel, tube} from '../ink';
import {arcBand, ArtProps, Bolts, BrakeHose, Cable, ChainRun, CoilShock, Footpeg, forkFrame, Indicator, Mirror, PlateEdge, pol, Rod, tailFill, TailGlow} from './common';
import {curve, UsdLeg} from './ep08kit';

/**
 * The Permission Pending Guy's Apache RTR 310 in the black paint option, right side, facing right.
 * No badges / text, blank plate.
 *
 * Published spec (maker's product page and the Indian press spec tables): wheelbase 1,358 mm · seat 800 mm ·
 * length 1,991 mm · width 831 mm · height 1,154 mm · ground clearance 180 mm · kerb weight 169 kg · 11-litre tank ·
 * 110/70 R17 front and 150/60 R17 rear on 3.0 x 17 and 4.0 x 17 cast wheels · 41 mm upside-down fork ·
 * monoshock · trellis frame with a bolted cast-aluminium rear subframe · 300 mm front / 240 mm rear disc ·
 * 312 cc liquid-cooled single whose cylinder leans BACK.
 * Sources: tvsmotor.com/en/lk/our-products/tvs-apache-rtr-310, autocarindia.com (spec table and road test).
 * NOT published: the steering head angle (24 degrees here).
 *
 * Checked against the maker's own turn-around pictures of the black option (a perspective render, so positions are
 * read off it by eye on a grid scaled from the wheelbase, less exactly than the other two bikes): the trellis frame
 * and the cast subframe are SILVER, the wheels are RED, the fork is gold, the shock spring is red; the silencer is a
 * long fat black can low on this side with a silver shield; the tail is a slim wedge that floats clear above the
 * rear tyre with open air under it; plate and rear indicators ride on a hugger behind the tyre; a grey radiator cover;
 * black belly pan with red slashes; a red wedge on the tank shroud (its lettering left out, like every badge).
 */
const S = BIKE.rtr310;
const WB = S.wheelbase;
const RR = S.rearR;
const FR = S.frontR;
const FA: P = [WB, -FR];
const fp = forkFrame(FA, S.rake);

const FRAME = '#B4B8BE';
const FRAME_HI = '#F4F6F8';
const FRAME_SH = '#6E737B';
const BLACK = '#17181B';
const BLACK_SH = '#060607';
const GLOSS_HI = '#8D9299';
const GREY = '#8A8F98';
const GREY_SH = '#555A62';
const SATIN = '#2A2C30';
const METAL = '#34373C';
const ENG = '#25272B';
const GOLD = '#C9A23E';
const GOLD_HI = '#F3DC8E';
const GOLD_SH = '#7F6420';
const RED = '#D8261F';

const TANK = 'M50.6 -79.6 C53 -88 58 -95.8 65 -99.4 C71 -101.6 80 -100.6 90 -97.2 L101 -93 L106.4 -86 L96 -84.6 L70 -88 L57 -79 Z';
const SHROUD = 'M52 -80 L58.6 -90.4 L96 -86.4 L106.4 -86.4 L114.8 -73.6 L112.4 -70.8 L100 -70 L72 -71.6 L54 -76.4 Z';
const SEAT_RIDER = 'M21.6 -85.6 C28 -81.8 36 -80.6 44 -80.4 L52 -80.8 L55.6 -84.4 L56.4 -77.6 L48 -75.8 L30 -76.2 L22 -80.4 Z';
const SEAT_PILLION = 'M21.4 -85.4 C14 -89.8 8 -91.6 1 -92.2 L-1.4 -90.4 L4 -87 L20 -82 Z';
const TAIL = 'M23 -83.6 L4 -89.6 L-10.6 -95.8 L-11.8 -94 L-4.6 -90.4 L-5 -86.6 L8 -79.6 L26.4 -70 L28.6 -76.6 Z';

export const Rtr310Art: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel, detail = 'full'}) => {
  const fine = detail === 'full';
  const B = `translate(0 ${bob})`;
  const pivot: P = [53, -44 + bob];
  const axle: P = [0, -RR];
  const grip: P = S.pose.hand;
  const peg: P = S.pose.foot;
  return (
    <g>
      {/* ================= far side ================= */}
      <g transform={B}>
        <Indicator x={fp(56, 9)[0]} y={fp(56, 9)[1]} on={lights.left} far r={1.5} />
        <Mirror base={[grip[0] + 8, grip[1] - 1]} head={[grip[0] + 5, grip[1] - 12]} shape="blade" far />
        <path d={tube(fp(27, -3.4), fp(75, -3.4), 5)} fill="#5E4A17" stroke={INK} strokeWidth={LD} />
        <Footpeg at={[peg[0] - 2, peg[1] + 1.6]} len={7} rubber="#0E0E10" plate="#1A1B1E" />
      </g>
      <path d={tube(fp(4, -3.4), fp(28 + bob * 0.9, -3.4), 3.4)} fill="#6B7078" stroke={INK} strokeWidth={LD} />
      <ChainRun front={[56, -40 + bob]} fr={3.6} rear={axle} rr={9.6} />

      {/* ================= wheels: red ================= */}
      {rearWheel}
      {frontWheel}

      {/* ================= black swingarm; hugger and plate carrier ride on it behind the tyre ================= */}
      <Panel d={`M${pivot[0] + 2} ${pivot[1] - 4.6} L${axle[0] + 3} ${axle[1] - 3.8} L${axle[0] - 4.4} ${axle[1] + 0.4} L${axle[0] + 2} ${axle[1] + 3.8} L${pivot[0] + 1} ${pivot[1] + 4.6} Z`} fill={SATIN} shade={BLACK_SH} sh={[0, -1.6]} rim="#6A6F77" rimW={[0, 0.7]} />
      <rect x={-3.8} y={-RR - 2.6} width={7.6} height={5.2} rx={1.2} fill={METAL} stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-RR} r={1.7} fill="#C4C9CF" stroke={INK} strokeWidth={0.6} />
      <Panel d={arcBand(axle, RR + 0.8, RR + 3.4, -146, -92, 1.2, 0.6)} fill={BLACK} shade={BLACK_SH} sh={[0.4, -0.9]} rim={GLOSS_HI} rimW={[0, 0.7]} />
      <path d={`M${f(pol(axle, RR + 3.6, -140))} L${f(pol(axle, RR + 1, -143))} L${f(pol(axle, RR + 2.4, -166))} L${f(pol(axle, RR + 4.6, -165))} Z`} fill={BLACK} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
      <PlateEdge x={pol(axle, RR + 5, -156)[0]} y={pol(axle, RR + 5, -156)[1]} h={13} tilt={14} />
      <rect x={pol(axle, RR + 4.4, -141)[0] - 1} y={pol(axle, RR + 4.4, -141)[1] - 0.6} width={2.2} height={1.5} fill="#FFF6D8" stroke={INK} strokeWidth={0.4} />
      <Indicator x={pol(axle, RR + 5.4, -137)[0]} y={pol(axle, RR + 5.4, -137)[1]} on={lights.right} r={1.4} />

      {/* ================= sprung body ================= */}
      <g transform={B}>
        {/* airbox and battery box inside the frame: no daylight behind the engine. The space under the tail stays open. */}
        <path d="M54 -78 L100 -82 L98 -46 L90 -24.6 L57 -24.6 L53 -44 Z" fill="#121316" />

        {/* monoshock with its red spring, in the open behind the frame */}
        <CoilShock a={[51, -62]} b={[43.6, -47]} spring={RED} body="#141518" coils={6} w={4.6} />

        {/* slim tail wedge: floats above the tyre; lamp under its tip */}
        <Panel d={TAIL} fill={BLACK} shade={BLACK_SH} sh={[0.8, -1.2]} rim={GLOSS_HI} rimW={[-0.5, 0.7]} />
        <path d="M12.6 -81.6 L25.4 -70.6" fill="none" stroke={RED} strokeWidth={0.8} strokeLinecap="round" />
        <TailGlow x={-11} y={-89.6} brake={lights.brake} r={2} />
        <path d="M-4.4 -91.4 L-14.8 -91 L-6.4 -86.4 Z" fill={tailFill(lights.brake)} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />

        {/* cast-aluminium rear subframe: a silver web under the rider's seat, tapering back */}
        <Panel d="M23 -76.4 L55 -77.6 L60.4 -70 L58 -59.6 L50 -62.4 L40 -67.6 L30 -70.6 Z" fill={FRAME} shade={FRAME_SH} sh={[0.8, -1.6]} rim={FRAME_HI} rimW={[-0.3, 0.7]} />
        <path d="M33 -74 L49 -74.4 L53 -70.6 L45 -69.6 Z" fill="#8A8F98" stroke={INK} strokeWidth={0.5} strokeLinejoin="round" />
        {fine ? <Bolts at={[[56.6, -72], [56, -62.6], [27.6, -74.6]]} r={0.6} c="#3A3D43" /> : null}
        {/* pillion peg under the subframe */}
        <path d="M33 -71 L30 -65.4 L27 -66.6 L28.6 -71.4 Z" fill={FRAME_SH} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <Footpeg at={[28, -65.4]} len={5.4} />

        {/* ---- silver trellis frame ---- */}
        <Rod pts={[[57, -75], [55.6, -58], [54, -45]]} w={3.2} fill={FRAME} hi={FRAME_HI} />
        <Rod pts={[[56, -74.4], [76, -70.6], [100, -79]]} w={3} fill={FRAME} hi={FRAME_HI} />
        <Rod pts={[[56.6, -55], [76, -58.4], [98, -66]]} w={3} fill={FRAME} hi={FRAME_HI} />
        <Rod pts={[[62, -73], [69.6, -57.6]]} w={2.4} fill={FRAME} hi={FRAME_HI} />
        <Rod pts={[[76, -70.6], [69.6, -57.6]]} w={2.4} fill={FRAME} hi={FRAME_HI} />
        <Rod pts={[[76, -70.6], [89, -62.8]]} w={2.4} fill={FRAME} hi={FRAME_HI} />
        <Panel d="M50 -52 L57.6 -54 L59 -38 L52 -36.6 L48.6 -44 Z" fill="#1E1F23" shade={false} rim="#565A61" rimW={[-0.3, 0.5]} stroke={LD + 0.2} />
        <circle cx={pivot[0]} cy={-44} r={2.6} fill={METAL} stroke={INK} strokeWidth={LD} />

        {/* ---- engine: black; the cylinder leans back behind the frame tubes ---- */}
        <g transform="translate(77 -49) rotate(-14)">
          <Panel d="M-8.6 0 L-8.6 -9 L8.6 -9 L8.6 0 Z" fill="#1F2024" shade="#0C0D0F" sh={[1.6, -0.4]} rim="#6A6F77" rimW={[-0.4, 0.2]} stroke={LD + 0.2} />
          <Panel d="M-9.8 -8.4 L9.8 -8.4 L10.2 -12.6 Q9.8 -15.6 5 -16 L-5 -16 Q-9.8 -15.6 -10.2 -12.6 Z" fill="#2A2C30" shade="#111214" sh={[1.4, -1.4]} rimW={[-0.3, 0.7]} rim="#7C8188" />
        </g>
        <Panel d="M55 -44 C57 -49.6 64 -52 72 -51.4 L88 -49.6 C92.6 -45.6 93.6 -38 91 -31.6 C89 -26.4 84 -24.6 77 -24.6 L64 -24.6 C58 -24.6 54.6 -29 54.6 -36 Z" fill={ENG} shade="#0F1012" sh={[2, -2.4]} />
        {/* round clutch cover with its red ring */}
        <circle cx={68} cy={-38} r={7.4} fill="#1E1F23" stroke={INK} strokeWidth={LD + 0.2} />
        <circle cx={68} cy={-38} r={4.9} fill="none" stroke={RED} strokeWidth={1.1} />
        <circle cx={68} cy={-38} r={3.2} fill="#17181A" stroke={INK} strokeWidth={0.5} />
        <circle cx={82} cy={-39} r={3.6} fill="#26282C" stroke={INK} strokeWidth={LD} />
        {fine ? <Bolts at={[[61, -43], [68, -46.6], [75.4, -42], [74.6, -33], [62, -32.6], [86.6, -45], [88, -32], [58, -41], [58.4, -29.6]]} r={0.5} c="#A7ACB3" /> : null}

        {/* light-grey radiator side cover */}
        <Panel d="M97 -67.4 L107 -66 L104 -47.6 L93.6 -45.6 Z" fill={GREY} shade={GREY_SH} sh={[1, -1.2]} rim="#C9CDD2" rimW={[-0.4, 0.5]} stroke={LD + 0.3} />

        {/* belly pan: black with three red slashes, a grey leading edge */}
        <Panel d="M61 -29 L94 -38.6 L100.6 -37 L101.4 -21 L96 -18.4 L72 -19 Z" fill={BLACK} shade={BLACK_SH} sh={[0.8, -1.6]} rim={GLOSS_HI} rimW={[-0.5, 0.7]} />
        <path d="M94.4 -38.4 L100.6 -37 L101.4 -21 L96.6 -18.6 Z" fill="#6E737B" stroke={INK} strokeWidth={0.5} strokeLinejoin="round" />
        <path d="M85 -24.6 L91 -30.4 M81.4 -23.6 L87.6 -29.4 M78 -22.6 L83.6 -27.6" stroke={RED} strokeWidth={1.3} strokeLinecap="round" />

        {/* exhaust: link pipe from under the cases, then one long fat black can sweeping up beside the wheel */}
        <Rod pts={curve([[58, -26], [46, -27], [38, -30], [31, -34]])} w={5.4} fill="#1D1E21" hi="#5A5E66" />
        <Panel d="M-10.6 -61.6 L0 -59.6 Q6 -56.6 12 -51.4 L30 -38.6 L32.4 -33.4 L22 -32 L9.6 -37 L-6.6 -47 Q-10 -54 -10.6 -61.6 Z" fill="#1C1D20" shade={BLACK_SH} sh={[0.8, -2.4]} rim="#8D9299" rimW={[-0.3, 0.6]} />
        <path d="M-5.6 -60.4 Q-5 -53 -2 -45" fill="none" stroke="#3A3D43" strokeWidth={0.8} strokeLinecap="round" />
        <Panel d="M4 -56.6 Q9 -53 13 -49.6 L26 -40.8 L29.4 -37.6 L27 -35.8 L11.6 -43.6 Q6 -49 4 -56.6 Z" fill="#C9CDD2" shade="#8A8F97" sh={[0.4, -1.2]} rim="#FFFFFF" rimW={[-0.2, 0.5]} stroke={LD + 0.2} />
        {fine ? <Bolts at={[[9.6, -48.6], [24.6, -39.4]]} r={0.55} c="#6A6F77" /> : null}

        {/* tank: black, tall at the back; the shroud runs forward and down to a point beside the fork, with a red wedge */}
        <Panel d={SHROUD} fill="#1B1C20" shade={BLACK_SH} sh={[1.8, -2.4]} rim={GLOSS_HI} rimW={[-0.7, 0.8]}>
          <path d="M57.6 -89.6 L92 -85.6 L84 -78.6 L54 -79.6 Z" fill={RED} />
          <path d="M60 -88.4 L90 -85" stroke="#7E1410" strokeWidth={1.6} strokeDasharray="0.5 1" />
          <path d="M102 -75.4 L113.4 -73 L112 -71 L100.6 -70.6 Z" fill={RED} />
        </Panel>
        <Panel d={TANK} fill={BLACK} shade={BLACK_SH} sh={[2.4, -3]} rim={GLOSS_HI} rimW={[-0.9, 1]}>
          <path d="M60 -93 C66 -98.6 76 -99.6 88 -96" fill="none" stroke="#5A5E66" strokeWidth={2} strokeLinecap="round" opacity={0.8} />
        </Panel>
        <path d="M71 -100.6 L71.8 -102 Q75 -102.8 78 -102 L78.6 -100.4" fill="#26282C" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />

        {/* split seat: the rider's scoop, then the pillion pad stepped up on the tail */}
        <Panel d={SEAT_RIDER} fill="#33363B" shade="#141518" sh={[1.2, -1.8]} rim="#7C8188" rimW={[-0.5, 0.8]} />
        <Panel d={SEAT_PILLION} fill="#33363B" shade="#141518" sh={[1, -1.4]} rim="#7C8188" rimW={[-0.5, 0.8]} />

        {/* heel plate, rider peg (rear-set), brake pedal */}
        <Panel d="M42 -53 L50.6 -54 L52 -46 L48 -40.6 L42.6 -41.6 Z" fill={FRAME} shade={FRAME_SH} sh={[0.7, -0.9]} stroke={LD + 0.25} rim={FRAME_HI} rimW={[-0.3, 0.5]} />
        <Footpeg at={peg} len={8} />
        <path d={tube([peg[0] + 2.6, peg[1] + 2.4], [peg[0] + 12, peg[1] + 5.4], 1.7, 1.4)} fill="#5B5F66" stroke={INK} strokeWidth={LD} />
        <path d={tube([peg[0] + 10.6, peg[1] + 4.8], [peg[0] + 14.6, peg[1] + 6], 2.4, 2.4)} fill="#26282C" stroke={INK} strokeWidth={LD} />
      </g>

      {/* ================= front end ================= */}
      <UsdLeg fp={fp} part="lower" bob={bob} split={26} top={75} outer={GOLD} outerHi={GOLD_HI} outerSh={GOLD_SH} />
      <Panel d={arcBand(FA, FR + 0.8, FR + 4.2, -152, -62, 0.6, 1.6)} fill={BLACK} shade={BLACK_SH} sh={[0.5, -1]} rim={GLOSS_HI} rimW={[0, 0.8]} />
      <path d={`M${f(pol(FA, FR + 3.4, -84))} A${FR + 3.4} ${FR + 3.4} 0 0 1 ${f(pol(FA, FR + 3.4, -65))}`} fill="none" stroke={RED} strokeWidth={1.2} strokeLinecap="round" />
      <Panel d={`M${f(fp(8, 2))} L${f(fp(21, 2.4))} L${f(pol(FA, FR + 3.8, -100))} L${f(pol(FA, FR + 1.2, -92))} Z`} fill={BLACK} shade={false} rim={GLOSS_HI} rimW={[-0.3, 0.4]} stroke={LD + 0.2} />
      <BrakeHose d={`M${f(fp(8, -4))} Q${f(fp(28, -8))} ${f(fp(52, -7))}`} />

      <g transform={B}>
        <UsdLeg fp={fp} part="upper" bob={bob} split={26} top={75} outer={GOLD} outerHi={GOLD_HI} outerSh={GOLD_SH} />
        <path d={tube(fp(29, 0.6), fp(36, 0.6), 2.4, 2.4, false)} fill="#C8553D" stroke={INK} strokeWidth={0.4} />
        <Panel d={tube(fp(51, -7), fp(51, 4), 3.6, 3.6, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
        <Panel d={tube(fp(75, -7.6), fp(75, 3.8), 3.2, 3.2, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
        {fine ? <Bolts at={[fp(51, 2), fp(51, -2.6), fp(75, 2), fp(75, -2.6)]} r={0.55} /> : null}

        {/* angular lamp pod ahead of the fork: sharp nose, two small lenses low in the face */}
        {lights.head ? <Glow cx={140} cy={-78} r={24} color="#EAF3FF" o={0.55} /> : null}
        <Panel d="M107 -99 L116.4 -96 L126 -86 L132 -77.6 L127 -72.8 L115 -75.4 L110.6 -84 Z" fill={BLACK} shade={BLACK_SH} sh={[1.4, -1.8]} rim={GLOSS_HI} rimW={[-0.6, 0.8]} />
        <path d="M112 -95 L122 -85.4" fill="none" stroke="#3A3D43" strokeWidth={0.7} strokeLinecap="round" />
        <path d="M124.4 -83 L129.6 -78.4 L128.4 -76.6 L124 -80.4 Z" fill={lights.head ? '#FFFFFF' : '#D9E6F2'} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <path d="M122 -78.6 L126.6 -75.6 L124.6 -74.2 L121 -76.4 Z" fill={lights.head ? '#EAF3FF' : '#A9B6C2'} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <Indicator x={fp(56, 9)[0]} y={fp(56, 9)[1]} on={lights.right} stalkTo={fp(56, 3)} r={1.5} />

        {/* colour dash standing on the top yoke */}
        <g transform="translate(106.4 -109.6) rotate(-36)">
          <Panel d="M-5.6 2 L-5.6 -1.8 Q-5.6 -3.2 -4.2 -3.2 L4.2 -3.2 Q5.6 -3.2 5.6 -1.8 L5.6 2 Z" fill={SATIN} shade={false} rimW={[0.5, 0.5]} stroke={LD + 0.3} />
          <path d="M-4.2 -2.4 L4.2 -2.4" stroke="#8C9197" strokeWidth={0.7} strokeLinecap="round" />
        </g>

        {/* flat bar on risers, switchgear, grip, lever, angular mirror */}
        <Panel d={tube(fp(75, -2.4), fp(80, -2.8), 4, 3.4, false)} fill={METAL} shade={false} stroke={LD + 0.3} />
        <Rod pts={[fp(79.6, -2.8), [grip[0] + 9, grip[1] + 0.6], [grip[0] + 4, grip[1]]]} w={2.5} fill={SATIN} hi="#5B5F66" />
        <path d={tube([grip[0] + 4, grip[1]], [grip[0] - 4, grip[1] + 0.2], 3.8, 3.8)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <rect x={grip[0] + 3.6} y={grip[1] - 2.6} width={3.6} height={4.6} rx={1} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <Line d={`M${grip[0] + 5} ${grip[1] + 0.6} Q${grip[0] + 9} ${grip[1] + 2.6} ${grip[0] + 12} ${grip[1] + 3}`} w={1.3} c="#9A9FA6" />
        <Cable d={`M${grip[0] + 6} ${grip[1] + 2} Q${grip[0] + 11} ${grip[1] + 11} ${f(fp(58, -5))}`} />
        {fine ? (
          <g>
            <path d={`M${grip[0] - 2.6} ${grip[1] - 1.5} v3 M${grip[0] - 1} ${grip[1] - 1.5} v3 M${grip[0] + 0.6} ${grip[1] - 1.5} v3 M${grip[0] + 2.2} ${grip[1] - 1.5} v3`} stroke="#3C3E43" strokeWidth={0.45} strokeLinecap="round" />
            <circle cx={grip[0] + 5.2} cy={grip[1] - 0.8} r={0.6} fill="#C6392E" />
          </g>
        ) : null}
        <Mirror base={[grip[0] + 6, grip[1] - 1.6]} head={[grip[0] + 1, grip[1] - 11.6]} shape="blade" fill={BLACK} size={1.05} />
      </g>
    </g>
  );
};
