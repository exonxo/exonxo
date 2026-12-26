import React from 'react';
import {BIKE} from '../geometry';
import {f, Glow, INK, LD, Line, P, Panel, RIM, tube} from '../ink';
import {arcBand, ArtProps, Bolts, BrakeHose, Cable, ChainRun, Footpeg, forkFrame, Indicator, Mirror, PlateEdge, pol, Rod, Seam, TailGlow, tailFill} from './common';
import {curve, on, strip} from './ep08kit';

/**
 * The Serial Canceller's white Scrambler 400 X, right side, facing right. No badges / text, blank plate. Spotless.
 *
 * Published spec (maker's specification pages, UK / US / AU / IN): wheelbase 1,418 mm · seat 835 mm · rake 23.2° ·
 * trail 108 mm · height 1,169 mm without mirrors · cast wheels 19 x 2.5 front, 17 x 3.5 rear ·
 * 100/90-19 and 140/80 R17 dual-purpose tyres · 43 mm upside-down fork · monoshock with an external reservoir ·
 * 320 mm front / 230 mm rear disc · 398 cc liquid-cooled single · 13-litre tank · 179 kg wet.
 * Length 2,117 mm is from the press spec tables.
 * Sources: triumphmotorcycles.co.uk/motorcycles/classic/scrambler-400-x/specification (and the .com / .com.au / .in
 * copies of the same page), motorcycle.com 2025 spec listing (length).
 *
 * Checked against the maker's own right-side studio pictures (measured on a centimetre grid scaled from the
 * wheelbase) and the maker's picture of the white bike: tank and seat line, the short finned cylinder, the gold fork
 * with black guards, round lamp with a grille on aluminium ears, black twin-stacked silencer with a perforated
 * silver shield and silver end caps, CHAIN AND SPROCKET ON THIS SIDE (rear disc on the far side), black cast wheels
 * with five pairs of spokes, a long black plate-hanger arm instead of a rear mudguard, black hand guards.
 * White paint option: white tank with one broad black band and a black knee pad, black seat, black front mudguard,
 * black sump guard. The band is plain here: the badge that sits on it is left out, like every other badge.
 * The ONE aftermarket part is the padded backrest behind the pillion seat (client's description), drawn after a
 * bolt-on accessory of that kind: two flat steel stays on the grab-rail bolts, a steel back plate, a padded cushion.
 * Still by eye: the far side, and the exact contour of the engine covers.
 */
const S = BIKE.scrambler400x;
const WB = S.wheelbase;
const RR = S.rearR;
const FR = S.frontR;
const FA: P = [WB, -FR];
const fp = forkFrame(FA, S.rake);
/** fork-leg frame: the legs sit 3.5 cm behind the steering line through the axle (leading-axle fork foot) */
const lp = (l: number, o = 0): P => fp(l, o - 3.5);

const WHITE = '#F1F1EC';
const WHITE_SH = '#AEB3BA';
const BLACK = '#1B1C1F';
const BLACK_SH = '#08080A';
const SATIN = '#2A2C30';
const METAL = '#34373C';
const ENG = '#25272B';
const FIN = '#A7ACB3';
const STEEL = '#C3C7CC';
const STEEL_SH = '#7B8189';
const PIPE = '#B4B1AA';
const ALU = '#A4A9B0';
const GOLD = '#D9A93C';
const GOLD_HI = '#F6DC8C';
const GOLD_SH = '#8E6A1C';

const TANK = 'M57 -88.6 C62 -94.6 72 -98.2 84 -98.6 C94 -98.8 103.6 -95.6 107.6 -89.6 C110.4 -85 109.6 -78.6 104 -74.6 C101 -73 97 -73 92 -73.2 L76 -74.4 C69 -75.4 62 -77 57.6 -78.8 Z';
const KNEE = 'M63.4 -84.6 C63 -88.4 66 -90.4 71 -90.4 L78 -90 C81.6 -89.6 82 -86.4 80.6 -83.6 C79.4 -81.4 76 -81 72 -81 L67 -81.2 C64.6 -81.6 63.6 -83 63.4 -84.6 Z';
const SEAT = 'M58 -89.2 C54 -85.8 49 -84.4 43 -84.6 C36 -85 28 -85.6 23 -87.6 C20 -89.6 18.6 -92.8 15.6 -94.4 C10 -95.6 0 -95.4 -6.6 -94.6 Q-9.8 -93.6 -9 -90.6 L-6 -87.4 L16 -82.6 L30 -78.2 L57.8 -78.4 Z';

export const Scrambler400xArt: React.FC<ArtProps> = ({bob, lights, rearWheel, frontWheel, detail = 'full'}) => {
  const fine = detail === 'full';
  const B = `translate(0 ${bob})`;
  const pivot: P = [52, -45 + bob];
  const axle: P = [0, -RR];
  const hl: P = [126.6, -88.8];
  const grip: P = S.pose.hand;
  const peg: P = S.pose.foot;
  const pod: P = [123.4, -104.4];
  // silencer axis: from the collector behind the rider's heel up to its outlets beside the rear wheel
  const sa: P = [33, -36];
  const sb: P = [-1, -58.5];
  const sAng = (Math.atan2(sb[1] - sa[1], sb[0] - sa[0]) * 180) / Math.PI + 180;
  return (
    <g>
      {/* ================= far side ================= */}
      <g transform={B}>
        <Indicator x={-30} y={-77.4} on={lights.left} far r={1.6} />
        <Indicator x={lp(50, 7)[0]} y={lp(50, 7)[1]} on={lights.left} far r={1.6} />
        <Mirror base={[grip[0] + 8, grip[1] - 1]} head={[grip[0] + 5, grip[1] - 14.6]} shape="round" far />
        <path d={tube(lp(24, -3.2), lp(70, -3.2), 5.2)} fill={GOLD_SH} stroke={INK} strokeWidth={LD} />
        <Footpeg at={[peg[0] - 2, peg[1] + 1.4]} len={7} rubber="#0E0E10" plate="#1A1B1E" />
      </g>
      <path d={tube(lp(6, -3.2), lp(26 + bob * 0.9, -3.2), 3.4)} fill="#6B7078" stroke={INK} strokeWidth={LD} />

      {/* ================= wheels: black cast, five pairs of spokes ================= */}
      {rearWheel}
      {frontWheel}

      {/* ================= final drive on this side: chain, rear sprocket, then the swingarm over them ================= */}
      <ChainRun front={[55, -42 + bob]} fr={3.4} rear={axle} rr={10.2} color="#8B8F95" />
      <circle cx={0} cy={-RR} r={6.6} fill="#1E1F22" stroke={INK} strokeWidth={LD} />
      {fine ? <Bolts at={[pol(axle, 4.8, -60), pol(axle, 4.8, 12), pol(axle, 4.8, 84), pol(axle, 4.8, 156), pol(axle, 4.8, 228)]} r={0.5} /> : null}
      <Panel d={`M${pivot[0] + 2} ${pivot[1] - 4.6} L${axle[0] + 6} ${axle[1] - 4.4} L${axle[0] - 6} ${axle[1] - 3} L${axle[0] - 6.6} ${axle[1] + 2.8} L${axle[0] + 8} ${axle[1] + 3.6} L${pivot[0] + 1} ${pivot[1] + 4.6} Z`} fill={SATIN} shade={BLACK_SH} sh={[0, -1.5]} rimW={[0, 0.7]} />
      {/* chain guard on top of the arm */}
      <path d={`M-11 ${-RR - 14.2} L9 ${-RR - 16.6} L20 ${-RR - 13.4} L20 ${-RR - 11.6} L-10 ${-RR - 11.4} Z`} fill="#141517" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
      {/* axle block and chain adjuster */}
      <rect x={-4} y={-RR - 2.4} width={9.6} height={4.8} rx={1.4} fill={ALU} stroke={INK} strokeWidth={LD} />
      <circle cx={0} cy={-RR} r={1.7} fill="#E4E7EA" stroke={INK} strokeWidth={0.6} />
      {fine ? <path d={`M2.6 ${-RR - 1.4} v2.8 M4 ${-RR - 1.4} v2.8`} stroke="#5A5E66" strokeWidth={0.4} strokeLinecap="round" /> : null}

      {/* ================= sprung body ================= */}
      <g transform={B}>
        {/* airbox and battery box behind the side panel: no daylight behind the engine or under the rider's seat */}
        <path d="M57 -82 L108 -86 L104 -42 L96 -26 L52 -26 L40 -44 L30 -60 L24 -80 Z" fill="#121316" />
        <Panel d={arcBand(axle, RR + 0.8, RR + 4.4, -78, -36, 0.4, 1)} fill="#17181B" shade={false} rim="#3A3D43" rimW={[0.3, 0.6]} stroke={LD + 0.2} />

        {/* frame: backbone under the tank, the two front downtubes, the brace down to the pivot plate */}
        <Rod pts={[[108, -90], [84, -78], [60, -78]]} w={4} fill={SATIN} />
        <Rod pts={[[107, -88], [104.6, -70], [101, -44]]} w={3} fill={SATIN} hi="#4E5158" />
        <Rod pts={[[104.6, -87], [100.6, -70], [97, -45]]} w={2.6} fill="#1A1B1E" />
        <Rod pts={[[20, -81], [31, -68], [42.4, -55]]} w={3.2} fill={SATIN} hi="#5B5F66" />
        <Panel d="M40 -59 L52 -57 L57 -46 L55 -38.6 L45 -38 L39 -47 Z" fill="#1E1F23" shade="#0C0D0F" sh={[0.8, -1.2]} rim="#565A61" rimW={[-0.3, 0.5]} stroke={LD + 0.2} />
        <circle cx={42.4} cy={-55} r={1.9} fill={ALU} stroke={INK} strokeWidth={LD} />
        <circle cx={pivot[0]} cy={-45} r={2.2} fill={METAL} stroke={INK} strokeWidth={LD} />

        {/* shock reservoir and the rear brake fluid pot, tucked in behind the pillion hanger */}
        <path d={tube([29.6, -59.6], [31.4, -52.4], 5.2, 5.2)} fill="#17181B" stroke={INK} strokeWidth={LD} />
        <rect x={33.4} y={-58} width={3.6} height={4.6} rx={0.8} fill="#6B4A32" stroke={INK} strokeWidth={LD} />
        <rect x={33} y={-59.2} width={4.4} height={1.6} rx={0.6} fill="#1A1B1E" stroke={INK} strokeWidth={0.4} />

        {/* pillion peg hanger */}
        <Rod pts={[[36, -62], [31, -55], [27.6, -49.6]]} w={2.4} fill={SATIN} />
        <circle cx={27.2} cy={-49.4} r={2.5} fill="#17181B" stroke={INK} strokeWidth={LD} />
        <circle cx={27.2} cy={-49.4} r={0.9} fill={ALU} />

        {/* long black hanger arm (the bike has no rear mudguard above the tyre), plate, near indicator */}
        <Panel d="M14 -83.6 L-8 -84.4 L-34.4 -80.6 L-34.8 -78.8 L-27 -78.4 L0 -81.2 L14 -81.4 Z" fill={BLACK} shade={BLACK_SH} sh={[0.3, -1]} rim="#5A5E66" rimW={[-0.2, 0.5]} stroke={LD + 0.2} />
        <path d="M-28.4 -78.4 L-33.4 -78 L-37.6 -64.6 L-36 -63.6 L-30.6 -72 Z" fill={BLACK} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <PlateEdge x={-34.6} y={-70.4} h={13.6} tilt={22} />
        <rect x={-31.8} y={-77.6} width={2.2} height={1.5} fill="#FFF6D8" stroke={INK} strokeWidth={0.4} />
        <Indicator x={-31.6} y={-76} on={lights.right} r={1.5} />

        {/* silver tail piece and the tail lamp under the grab loop */}
        <path d="M-2 -89 L-10 -92.4 L-17.6 -91.4 L-14 -85.4 L-6 -85 Z" fill="#D5D8DC" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <TailGlow x={-16} y={-88} brake={lights.brake} r={2.2} />
        <path d="M-12.4 -91.8 L-18 -91.4 L-15 -84.8 L-11.4 -85.2 Z" fill={tailFill(lights.brake)} stroke={INK} strokeWidth={LD} strokeLinejoin="round" />
        <path d="M-16.4 -90.2 L-14.4 -86" stroke={lights.brake ? '#FFC2B8' : '#D0544A'} strokeWidth={0.45} strokeLinecap="round" />

        {/* radiator: a slim black core with its guard, tucked between the downtubes and the cylinder */}
        <Panel d="M103.6 -73.4 L108.6 -72.4 L104.8 -41.6 L99.8 -42.6 Z" fill="#1A1B1E" shade={false} rim="#5A5E66" rimW={[-0.4, 0.3]} stroke={LD + 0.2}>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <path key={i} d={`M98 ${-70 + i * 3.4} L110 ${-69.2 + i * 3.4}`} stroke="#3E4248" strokeWidth={0.55} />)}
        </Panel>
        <Cable d="M103 -66 Q98 -68 93 -65" c="#2F3136" />

        {/* ---- engine: short upright single, black with machined fin edges ---- */}
        <g transform="translate(80.6 -54) rotate(5)">
          <path d="M-8.6 0 L-8.6 -12.4 L8.6 -12.4 L8.6 0 Z" fill="#1B1C1F" stroke={INK} strokeWidth={LD} />
          {[-1.8, -4.4, -7, -9.6].map((y) => (
            <g key={y}>
              <rect x={-9.8} y={y - 0.95} width={19.6} height={1.9} rx={0.8} fill="#24262A" stroke={INK} strokeWidth={0.4} />
              <path d={`M-9.2 ${y - 0.6} L9.2 ${y - 0.6}`} stroke={FIN} strokeWidth={0.5} />
            </g>
          ))}
          {/* twin-cam head and its cover */}
          <Panel d="M-9.6 -11.4 L9.6 -11.4 L10 -15 Q9.6 -19 5 -19.4 L-5 -19.4 Q-9.6 -19 -10 -15 Z" fill="#2A2C30" shade="#111214" sh={[1.2, -1.4]} rimW={[-0.3, 0.6]} rim="#7C8188" />
          <path d="M-9 -14.2 L9 -14.2" stroke="#55595F" strokeWidth={0.5} />
          {fine ? <Bolts at={[[-7.4, -16.2], [7.4, -16.2], [-3, -18], [3, -18]]} r={0.45} c={FIN} /> : null}
        </g>
        {/* brushed intake cover behind the cylinder */}
        <Panel d="M57.6 -66.4 L66.4 -71 Q70.4 -70.6 70.8 -67.4 L69.8 -62.4 L60.6 -59.8 Q57 -62 57.6 -66.4 Z" fill="#C9CDD2" shade="#8A8F97" sh={[0.8, -1]} rim="#FFFFFF" rimW={[-0.3, 0.5]} stroke={LD + 0.2} />
        <path d="M62 -64 L67.6 -66.4 L67 -63.4" fill="none" stroke="#3A3D43" strokeWidth={0.7} strokeLinecap="round" strokeLinejoin="round" />

        {/* crankcase and gearbox: one rounded black mass */}
        <Panel d="M52 -48 C54 -54 62 -56 72 -55.4 L92 -54 C96.4 -50 97 -40 95 -33 C93 -28 88 -26 80 -26 L62 -26 C55 -26 51 -31 51 -38 Z" fill={ENG} shade="#0F1012" sh={[2, -2.4]} />
        {/* clutch cover: the rounded triangle, left plain */}
        <Panel d="M70 -51.6 Q80 -53.6 90 -51 Q95.4 -48 94.4 -41 Q92.4 -32 84 -29.6 L76 -29.6 Q67 -31.6 66 -41 Q66 -49 70 -51.6 Z" fill="#1E1F23" shade="#0C0D0F" sh={[1.4, -1.6]} rim="#6A6F77" rimW={[-0.4, 0.6]} stroke={LD + 0.3} />
        <path d="M71 -47.6 Q80 -49.8 89 -47.4" fill="none" stroke="#4A4E55" strokeWidth={0.5} strokeLinecap="round" />
        {/* sprocket cover: brushed, with its triangular window */}
        <Panel d="M52.6 -47.8 Q58 -47 62.4 -43.2 Q58.6 -38.6 53.6 -37.6 Q51.6 -42.6 52.6 -47.8 Z" fill="#C9CDD2" shade="#8A8F97" sh={[0.7, -0.9]} rim="#FFFFFF" rimW={[-0.3, 0.4]} stroke={LD + 0.2} />
        <path d="M54.6 -45.4 L59.2 -43 L55.2 -40.2 Z" fill="#141518" stroke={INK} strokeWidth={0.4} strokeLinejoin="round" />
        {fine ? (
          <g>
            <Bolts at={[[69.6, -49.2], [80, -51.6], [91.4, -48.4], [92.4, -38], [84.6, -31.4], [74.6, -31.6], [67.8, -40.6], [56, -52], [54.4, -30.6], [92.6, -30.6]]} r={0.5} c={FIN} />
            <Seam d="M63 -55.4 L62 -51 M78 -28 L78 -26.2" w={0.5} hi="#4A4E55" />
            <circle cx={88.6} cy={-34.6} r={1.4} fill="#B87A2C" stroke={INK} strokeWidth={0.5} />
          </g>
        ) : null}

        {/* exhaust: stainless header down the front of the cylinder and back under the cases */}
        <Rod pts={curve([[89, -60.6], [95.6, -59.6], [99.4, -52], [99.4, -36], [96, -27.6], [88, -24.4], [62, -25], [44, -27.4], [35, -32.6]])} w={4.8} fill={PIPE} hi="#EEF0F2" />
        {fine ? <path d="M91.6 -63 L92.4 -58 M93.6 -62.6 L94.2 -57.8" stroke="#4A4E55" strokeWidth={0.5} strokeLinecap="round" /> : null}
        {/* slotted shield on the header */}
        <Panel d="M59 -28.4 L86 -28 Q89 -26.4 88.4 -23 L84.6 -21 L60.4 -21.4 Q58 -24 59 -28.4 Z" fill="#C9CDD2" shade="#8A8F97" sh={[0.5, -1.3]} rim="#FFFFFF" rimW={[-0.3, 0.5]} stroke={LD + 0.2} />
        {fine ? <g><path d="M70.6 -23 L72.6 -26.4 M73.8 -23 L75.8 -26.4 M77 -23 L79 -26.4" stroke="#33363B" strokeWidth={1} strokeLinecap="round" /><Bolts at={[[63.6, -24.8], [83.4, -24.4]]} r={0.55} c="#E3E6EA" /></g> : null}
        {/* black sump guard under the cases */}
        <Panel d="M98.6 -32 L101 -25 Q97 -18.8 88 -17.8 L66 -17.6 Q60 -18 58.4 -21.2 L84.6 -20.8 Q94 -22.4 98.6 -32 Z" fill="#1E1F23" shade="#0C0D0F" sh={[0.5, -1.2]} rim="#5A5E66" rimW={[-0.3, 0.5]} stroke={LD + 0.2} />

        {/* twin-stacked silencer: black barrels, perforated silver shield, silver end caps */}
        <Panel d={`M${f(on(sa, sb, -0.2, -1.6))} L${f(on(sa, sb, 0.06, -6.4))} L${f(on(sa, sb, 0.06, 6.4))} L${f(on(sa, sb, -0.12, 3))} Z`} fill="#202226" shade={BLACK_SH} sh={[0.8, -1.4]} rim="#6A6F77" rimW={[-0.3, 0.5]} stroke={LD + 0.3} />
        {[-3.2, 3.2].map((o) => {
          const end = o < 0 ? 1.07 : 1;
          return (
            <g key={o}>
              <Panel d={tube(on(sa, sb, 0.03, o), on(sa, sb, end - 0.16, o), 6.5, 6.5)} fill="#222327" shade={BLACK_SH} sh={[0.5, -1.5]} rim="#6A6F77" rimW={[-0.3, 0.6]} />
              {/* faceted silver end cap and the outlet */}
              <Panel d={`M${f(on(sa, sb, end - 0.18, o - 3.4))} L${f(on(sa, sb, end - 0.03, o - 3.3))} L${f(on(sa, sb, end, o - 2.2))} L${f(on(sa, sb, end, o + 2.2))} L${f(on(sa, sb, end - 0.03, o + 3.3))} L${f(on(sa, sb, end - 0.18, o + 3.4))} Z`} fill={STEEL} shade={STEEL_SH} sh={[0.5, -1.4]} rim="#FFFFFF" rimW={[-0.3, 0.5]} stroke={LD + 0.2} />
              <ellipse cx={on(sa, sb, end + 0.005, o)[0]} cy={on(sa, sb, end + 0.005, o)[1]} rx={0.9} ry={1.8} fill="#08090A" stroke="#5A5E66" strokeWidth={0.4} transform={`rotate(${sAng} ${f(on(sa, sb, end + 0.005, o))})`} />
            </g>
          );
        })}
        <Panel d={strip(sa, sb, 0.13, 0.7, -0.6, 5.2)} fill="#C9CDD2" shade="#8A8F97" sh={[0.4, -1.1]} rim="#FFFFFF" rimW={[-0.2, 0.5]} stroke={LD + 0.2} />
        {fine ? (
          <g>
            {[0.2, 0.3, 0.4, 0.5, 0.6].map((t) => <path key={t} d={`M${f(on(sa, sb, t, 1))} L${f(on(sa, sb, t + 0.045, 1))} M${f(on(sa, sb, t + 0.02, 3.6))} L${f(on(sa, sb, t + 0.065, 3.6))}`} stroke="#1A1B1E" strokeWidth={1.1} strokeLinecap="round" />)}
            <Bolts at={[on(sa, sb, 0.165, 2.3), on(sa, sb, 0.675, 2.3)]} r={0.55} />
          </g>
        ) : null}

        {/* side panel under the seat: black, a brushed trim plate with three vent holes, two mesh slots */}
        <Panel d="M33 -76.4 L62 -77.2 Q68.6 -76.8 67.6 -72 L62 -60.6 Q60.6 -58 57 -58 L44 -58.6 Q38 -60 34.6 -66 L31.4 -73 Q31 -76.2 33 -76.4 Z" fill="#202125" shade="#0C0D0F" sh={[1.4, -1.8]} rim="#5A5E66" rimW={[-0.4, 0.7]} />
        <Panel d="M40.4 -74.8 L59.8 -75.2 L57.4 -70.4 L44.4 -69.8 Z" fill="#C9CDD2" shade="#8A8F97" sh={[0.5, -0.8]} rim="#FFFFFF" rimW={[-0.2, 0.4]} stroke={LD + 0.2} />
        {fine ? (
          <g>
            <path d="M50.6 -72.8 l0.01 0 M53.4 -72.9 l0.01 0 M56.2 -73 l0.01 0" stroke="#17181B" strokeWidth={1.5} strokeLinecap="round" />
            <path d="M42.6 -66.4 L51.6 -65.6" stroke={INK} strokeWidth={2} strokeLinecap="round" /><path d="M42.6 -66.4 L51.6 -65.6" stroke="#6A6F77" strokeWidth={1} strokeLinecap="round" strokeDasharray="0.5 0.5" />
            <path d="M45 -63.2 L50.6 -62.6" stroke={INK} strokeWidth={1.7} strokeLinecap="round" /><path d="M45 -63.2 L50.6 -62.6" stroke="#6A6F77" strokeWidth={0.8} strokeLinecap="round" strokeDasharray="0.5 0.5" />
          </g>
        ) : null}

        {/* tank: white with one broad black band and a black knee pad; flush filler cap */}
        <Panel d={TANK} fill={WHITE} shade={WHITE_SH} sh={[2.6, -3.2]} rim="#FFFFFF" rimW={[-0.9, 1]}>
          <path d="M91.4 -101 L103 -101 L91.4 -71 L76.6 -71 Z" fill="#1D1E21" />
          <path d="M89 -101 L74.2 -71 M105.4 -101 L93.8 -71" fill="none" stroke="#1D1E21" strokeWidth={0.5} />
          <path d="M62 -92.6 C70 -96.2 80 -97 88 -96.8" fill="none" stroke="#FFFFFF" strokeWidth={1.8} strokeLinecap="round" opacity={0.9} />
          <path d="M94 -96.6 L97.6 -96" fill="none" stroke="#5A5E66" strokeWidth={0.9} strokeLinecap="round" />
        </Panel>
        <Panel d={KNEE} fill="#1F2024" shade={BLACK_SH} sh={[0.9, -1.4]} rim="#5A5E66" rimW={[-0.3, 0.5]} stroke={LD + 0.2}>
          {fine ? <path d="M67 -87.6 L78.6 -87.2 M66.6 -85.6 L78.4 -85.2 M67 -83.6 L77.6 -83.2" stroke="#3A3D43" strokeWidth={0.5} strokeLinecap="round" /> : null}
        </Panel>
        <path d="M87.4 -98.2 L88 -100 Q91.6 -101.2 95 -100 L95.6 -97.8" fill="#B9BDC3" stroke={INK} strokeWidth={LD} strokeLinejoin="round" />

        {/* one-piece stepped seat, black: ribbed rider section, raised pillion pad */}
        <Panel d={SEAT} fill="#242529" shade={BLACK_SH} sh={[1.2, -1.8]} rimW={[-0.5, 0.8]} rim="#6A6F77" />
        <path d="M56 -80.8 L30 -80.6 L16 -85 L-5 -89.6" fill="none" stroke="#8A8E95" strokeWidth={0.45} strokeDasharray="1.1 0.8" />
        {fine ? <path d="M52 -85 l-0.4 3.6 M46.6 -84.4 l-0.4 3.4 M41.2 -84.4 l-0.3 3.4 M35.8 -84.8 l-0.3 3.6 M30.4 -85.4 l-0.2 4.2 M25 -86.6 l0.4 4.4" stroke="#3A3D43" strokeWidth={0.6} strokeLinecap="round" /> : null}

        {/* grab loop bolted to the subframe, rising to a point behind the seat */}
        <Rod pts={[[10, -82.6], [-3, -86.6], [-11.4, -93.4], [-15.6, -98]]} w={2.6} fill="#202125" hi="#5A5E66" />
        <path d="M-15.8 -98.6 L-9.4 -95.4" stroke={INK} strokeWidth={2.8} strokeLinecap="round" /><path d="M-15.8 -98.6 L-9.4 -95.4" stroke="#202125" strokeWidth={1.8} strokeLinecap="round" />
        {fine ? <Bolts at={[[8, -83], [-3.6, -86.6]]} r={0.75} c="#C9CDD2" /> : null}

        {/* aftermarket backrest: two flat steel stays on the grab-loop bolts, steel back plate, padded cushion */}
        <Rod pts={[[8, -83.2], [-6, -85.4], [-13, -89], [-14.6, -96], [-13.6, -103]]} w={2.4} fill="#17181B" hi="#5A5E66" />
        <Panel d="M-15.4 -101 L-12.2 -101.4 L-9.6 -119 L-12.8 -118.8 Z" fill="#2A2C30" shade={false} rim="#8C9197" rimW={[-0.4, 0.3]} stroke={LD + 0.2} />
        <Panel d="M-12 -100.6 Q-12.6 -112 -9.6 -119.4 Q-5.6 -121.8 -2.4 -119.4 Q-1.4 -110 -3.6 -101.2 Q-8 -98.4 -12 -100.6 Z" fill="#242529" shade={BLACK_SH} sh={[1.1, -1.6]} rim="#8A8E95" rimW={[-0.5, 0.7]} />
        <path d="M-10.2 -102 Q-10.6 -111 -8.2 -118 M-5 -102 Q-3.4 -110 -4 -118.4" fill="none" stroke="#8A8E95" strokeWidth={0.4} strokeDasharray="1 0.8" />
        {fine ? <Bolts at={[[-13.6, -104.6], [-12, -114.6]]} r={0.6} /> : null}

        {/* brushed heel plate, rider peg on its hanger, brake pedal */}
        <Panel d="M38.6 -52.4 L46.4 -50.4 L52.6 -40.4 L49 -38 L42.6 -39.4 Z" fill="#C9CDD2" shade="#8A8F97" sh={[0.6, -0.9]} rim="#FFFFFF" rimW={[-0.3, 0.4]} stroke={LD + 0.2} />
        <path d="M42.6 -48.4 L46 -47 L47.4 -43.6 L44 -44.4 Z M46 -42.2 L48.8 -41.6 L48.2 -39.8 L45.6 -40.4 Z" fill="#17181B" stroke={INK} strokeWidth={0.4} strokeLinejoin="round" />
        <Footpeg at={peg} hanger={[55, -39]} len={8} />
        <path d={tube([peg[0] + 2, peg[1] + 1], [peg[0] + 10, peg[1] + 2.4], 1.7, 1.4)} fill="#5B5F66" stroke={INK} strokeWidth={LD} />
        <path d={tube([peg[0] + 9, peg[1] + 1.8], [peg[0] + 12.6, peg[1] + 2.8], 2.4, 2.4)} fill="#26282C" stroke={INK} strokeWidth={LD} />
      </g>

      {/* ================= front end ================= */}
      {/* unsprung: slim inner tube and the cast fork foot reaching forward to the axle */}
      <Panel d={tube(lp(8), lp(27 + bob * 0.9), 4.2, 4.2, false)} fill="#C9CDD2" shade="#7E848B" sh={[1.1, 0.5]} ht={false} rimW={[-0.5, -0.2]} />
      <Panel d={`M${f(lp(13, -2.6))} L${f(lp(13, 2.8))} L${f(fp(4, 3.4))} L${f(fp(-3.4, 2.8))} L${f(fp(-3.6, -2.8))} L${f(lp(3, -2.8))} Z`} fill="#1E1F22" shade={false} rim="#8C9197" rimW={[-0.4, 0.5]} stroke={LD + 0.3} />
      <circle cx={FA[0]} cy={FA[1]} r={1.7} fill="#C4C9CF" stroke={INK} strokeWidth={0.6} />
      <BrakeHose d={`M${f(lp(10, -4))} Q${f(lp(30, -8))} ${f(lp(52, -6.4))}`} />

      <g transform={B}>
        {/* sprung: gold outer tube with its amber reflector, black yokes */}
        <Panel d={tube(lp(23), lp(70), 6, 6.2, false)} fill={GOLD} shade={GOLD_SH} sh={[2.2, 1]} rim={GOLD_HI} rimW={[-0.7, -0.3]} ht={false} />
        <path d={tube(lp(22.4), lp(25), 6.5, 6.5, false)} fill="#0E0E10" stroke={INK} strokeWidth={LD} />
        <path d={tube(lp(28.6, 0.6), lp(38, 0.6), 2.4, 2.4, false)} fill="#F08A2C" stroke={INK} strokeWidth={0.4} />
        <Panel d={tube(lp(51, -6.4), lp(51, 4.4), 3.8, 3.8, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
        <Panel d={tube(lp(70, -7), lp(70, 4.2), 3.2, 3.2, false)} fill={SATIN} shade={false} stroke={LD + 0.3} />
        {fine ? <Bolts at={[lp(51, 2.4), lp(51, -2.2), lp(70, 2.4), lp(70, -2.2)]} r={0.55} /> : null}

        {/* brushed lamp ears, near indicator */}
        <Rod pts={[lp(66, 3), [hl[0] - 2.6, hl[1] - 1.6], [hl[0] - 5.4, hl[1] + 6.4], lp(55, 3.4)]} w={2.4} fill="#B9BDC3" hi="#FFFFFF" />
        <circle cx={hl[0] - 2.6} cy={hl[1] - 1.4} r={1.9} fill="#C9CDD2" stroke={INK} strokeWidth={LD} />
        <Indicator x={lp(50, 7.6)[0]} y={lp(50, 7.6)[1]} on={lights.right} stalkTo={lp(51, 3)} r={1.6} />

        {/* round lamp in a black bowl, wire grille over the glass */}
        {lights.head ? <Glow cx={hl[0] + 12} cy={hl[1]} r={26} color="#FFF7E0" o={0.55} /> : null}
        <Panel d={`M${hl[0] + 5} ${hl[1] - 9.4} L${hl[0] + 2} ${hl[1] - 9.4} C${hl[0] - 5} ${hl[1] - 8.6} ${hl[0] - 8.4} ${hl[1] - 4} ${hl[0] - 8.4} ${hl[1]} C${hl[0] - 8.4} ${hl[1] + 4} ${hl[0] - 5} ${hl[1] + 8.6} ${hl[0] + 2} ${hl[1] + 9.4} L${hl[0] + 5} ${hl[1] + 9.4} Z`} fill={BLACK} shade={BLACK_SH} sh={[1.8, -2.2]} />
        <path d={`M${hl[0] - 4.6} ${hl[1] - 5.8} Q${hl[0] - 1} ${hl[1] - 8} ${hl[0] + 3.6} ${hl[1] - 8.2}`} fill="none" stroke="#6A6F77" strokeWidth={0.8} strokeLinecap="round" />
        <path d={`M${hl[0] + 6} ${hl[1] - 8.6} Q${hl[0] + 10.6} ${hl[1]} ${hl[0] + 6} ${hl[1] + 8.6} Z`} fill={lights.head ? '#FFF6DC' : '#A9B6C2'} stroke={INK} strokeWidth={LD + 0.1} />
        <rect x={hl[0] + 4.2} y={hl[1] - 9.8} width={2.6} height={19.6} rx={1.2} fill={BLACK} stroke={INK} strokeWidth={LD + 0.2} />
        <path d={`M${hl[0] + 5.2} ${hl[1] - 8.6} V${hl[1] - 1}`} stroke="#6A6F77" strokeWidth={0.6} strokeLinecap="round" />
        <g fill="none" strokeLinecap="round">
          <path d={`M${hl[0] + 6.6} ${hl[1] - 9.2} Q${hl[0] + 12.6} ${hl[1]} ${hl[0] + 6.6} ${hl[1] + 9.2}`} stroke={INK} strokeWidth={1.7} />
          <path d={`M${hl[0] + 6.6} ${hl[1] - 9.2} Q${hl[0] + 12.6} ${hl[1]} ${hl[0] + 6.6} ${hl[1] + 9.2}`} stroke="#2E3035" strokeWidth={0.9} />
          {[-5.4, -1.8, 1.8, 5.4].map((y) => (
            <g key={y}>
              <path d={`M${hl[0] + 6.2} ${hl[1] + y} H${hl[0] + 9.4 - Math.abs(y) * 0.24}`} stroke={INK} strokeWidth={1.2} />
              <path d={`M${hl[0] + 6.2} ${hl[1] + y} H${hl[0] + 9.4 - Math.abs(y) * 0.24}`} stroke="#3A3D43" strokeWidth={0.6} />
            </g>
          ))}
        </g>

        {/* one round dial with a small display beside it */}
        <g transform={`translate(${pod[0]} ${pod[1]}) rotate(-32)`}>
          <Panel d="M-5.2 2.6 L-5.2 -2.2 Q-5.2 -4.6 -2.8 -4.6 L2.8 -4.6 Q5.2 -4.6 5.2 -2.2 L5.2 2.6 Z" fill={SATIN} shade={false} rimW={[0.5, 0.5]} stroke={LD + 0.3} />
          <path d="M-3.6 -3.6 L3.6 -3.6" stroke="#8C9197" strokeWidth={0.8} strokeLinecap="round" />
        </g>
        <Cable d={`M${pod[0] - 3} ${pod[1] + 2} Q${lp(62, 6)[0]} ${lp(62, 6)[1] - 2} ${f(lp(58, 3))}`} />

        {/* wide bar on a riser, switchgear, grip, lever */}
        <Panel d={tube(lp(70, -1.6), lp(76.6, -1.6), 4, 3.4, false)} fill={METAL} shade={false} stroke={LD + 0.3} />
        <Rod pts={[lp(76, -1.6), [grip[0] + 9, grip[1] + 2.4], [grip[0] + 4, grip[1]]]} w={2.6} fill={SATIN} hi="#5B5F66" />
        <path d={tube([grip[0] + 4, grip[1]], [grip[0] - 3.6, grip[1] - 0.6], 3.8, 3.8)} fill="#141416" stroke={INK} strokeWidth={LD} />
        <rect x={grip[0] + 3.6} y={grip[1] - 2.6} width={3.6} height={4.6} rx={1} fill={SATIN} stroke={INK} strokeWidth={LD} />
        <Cable d={`M${grip[0] + 6} ${grip[1] + 2} Q${grip[0] + 10} ${grip[1] + 12} ${f(lp(60, -5))}`} />
        {fine ? (
          <g>
            <path d={`M${grip[0] - 2.4} ${grip[1] - 1.8} v3 M${grip[0] - 0.8} ${grip[1] - 1.7} v3 M${grip[0] + 0.8} ${grip[1] - 1.6} v3 M${grip[0] + 2.4} ${grip[1] - 1.5} v3`} stroke="#3C3E43" strokeWidth={0.45} strokeLinecap="round" />
            <circle cx={grip[0] + 5.2} cy={grip[1] - 0.8} r={0.6} fill="#C6392E" />
          </g>
        ) : null}
        <Mirror base={[grip[0] + 5.4, grip[1] - 2]} head={[grip[0] + 0.4, grip[1] - 14.4]} shape="round" fill="#1D1E21" size={1.05} />
        {fine ? <path d={`M${grip[0] - 0.6} ${grip[1] - 17.8} Q${grip[0] + 0.4} ${grip[1] - 18.8} ${grip[0] + 1.4} ${grip[1] - 17}`} stroke={RIM} strokeWidth={0.4} fill="none" /> : null}
        {/* hand guard: a large black shell in front of the grip */}
        <Panel d={`M${grip[0] + 3} ${grip[1] - 3.6} Q${grip[0] + 12} ${grip[1] - 5.6} ${grip[0] + 17.4} ${grip[1] - 1.4} Q${grip[0] + 19.4} ${grip[1] + 2.6} ${grip[0] + 16.4} ${grip[1] + 6.4} Q${grip[0] + 10.4} ${grip[1] + 7.6} ${grip[0] + 6.4} ${grip[1] + 5} Q${grip[0] + 9.6} ${grip[1] + 1} ${grip[0] + 7.4} ${grip[1] - 1.6} Q${grip[0] + 5.4} ${grip[1] - 2.2} ${grip[0] + 3} ${grip[1] - 1.8} Z`} fill={BLACK} shade={BLACK_SH} sh={[0.7, -1]} rim="#8C9197" rimW={[-0.5, 0.5]} />
      </g>

      {/* unsprung again, over the fork: black slider guard and the black mudguard close to the tyre with its stay */}
      <Panel d={`M${f(lp(5, -0.6))} L${f(lp(32, 0.2))} Q${f(lp(35, 2.4))} ${f(lp(33, 5))} L${f(lp(6, 6))} Z`} fill={BLACK} shade={BLACK_SH} sh={[0.8, 0.3]} rim="#6A6F77" rimW={[-0.4, -0.1]} stroke={LD + 0.2} />
      {fine ? <Bolts at={[lp(11, 2.6), lp(24, 2.6)]} r={0.55} /> : null}
      <Panel d={arcBand(FA, FR + 0.6, FR + 4, -172, -72, 0.6, 1.6)} fill="#1D1E21" shade={BLACK_SH} sh={[0.5, -1.1]} rim="#6A6F77" rimW={[0, 0.7]} />
      <Line d={`M${pol(FA, FR + 2.4, -152).join(' ')} L${lp(15, 0).join(' ')}`} w={1.6} c={SATIN} />
    </g>
  );
};
