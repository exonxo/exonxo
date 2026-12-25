import React from 'react';
import {AbsoluteFill} from 'remotion';

/**
 * Newbie's garage, the set of scenes 2 to 5 (full frame, 1080 x 1920). FIXED for everything placed over it:
 *   - the floor line (where wheels and boots stand) is at y = GARAGE.floorY, and bikes are drawn at GARAGE.pxPerCm
 *   - the wall between x 140 and 940, y 520 and 1120 stays plain and calm: riders, bikes and labels go there
 *
 * A small home garage in India, seen square-on: warm plastered wall, a pegboard of hand tools (upper left), a hanging
 * work lamp (top centre), a shelf of oil cans and rags (upper right), the rolled-up shutter and the daylight of the lane
 * at the right edge, an old tyre on a hook and a wooden stool at the left edge, a concrete floor with the door's light
 * lying across it. The wall meets the floor at y = GARAGE.wallY, a little behind the line the bikes stand on.
 * No lettering anywhere: cans, tools and boxes are blank.
 */
export const GARAGE = {floorY: 1236, pxPerCm: 4.6, wall: '#D9D2C4', floor: '#8C8A86', wallY: 1150} as const;

const INK = '#161516';
const W = 3; // contour of set dressing (lighter than the cast's, so the set stays behind them)
const WALL_SH = '#C4BBAA';
const WOOD = '#B58A5C';
const WOOD_SH = '#8C6640';
const STEEL = '#AEB4BB';
const STEEL_SH = '#7B828A';
const STEEL_HI = '#E3E6EA';

/** One hand tool hanging on the board: its painted shadow first, then the tool. */
const Hung: React.FC<{x: number; y: number; r?: number; children: React.ReactNode}> = ({x, y, r = 0, children}) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <g transform="translate(5 6)" opacity={0.28} style={{filter: 'brightness(0)'}}>{children}</g>
    {children}
  </g>
);
/** Ring spanner, `l` long, hung by its ring. */
const Spanner: React.FC<{l: number; w?: number}> = ({l, w = 13}) => (
  <g stroke={INK} strokeWidth={W} strokeLinejoin="round">
    <path d={`M ${-w * 0.36} ${w * 0.8} L ${-w * 0.3} ${l - w} L ${w * 0.3} ${l - w} L ${w * 0.36} ${w * 0.8} Z`} fill={STEEL} />
    <path d={`M ${-w * 0.1} ${w * 1.2} L ${-w * 0.08} ${l - w * 1.3}`} stroke={STEEL_HI} strokeWidth={2.4} strokeLinecap="round" />
    <circle cx={0} cy={0} r={w} fill={STEEL} /><circle cx={0} cy={0} r={w * 0.48} fill="#8C6640" />
    <path d={`M ${-w} ${l - w * 0.6} A ${w} ${w} 0 1 0 ${w} ${l - w * 0.6} L ${w * 0.5} ${l - w * 0.6} A ${w * 0.5} ${w * 0.5} 0 1 1 ${-w * 0.5} ${l - w * 0.6} Z`} fill={STEEL} />
  </g>
);
const Screwdriver: React.FC<{l: number; c: string}> = ({l, c}) => (
  <g stroke={INK} strokeWidth={W} strokeLinejoin="round">
    <rect x={-3} y={46} width={6} height={l - 46} fill={STEEL} />
    <path d="M -9 0 Q -11 24 -7 46 L 7 46 Q 11 24 9 0 Q 0 -6 -9 0 Z" fill={c} />
    <path d="M -4 6 L -4 40 M 2 6 L 2 40" stroke="rgba(0,0,0,0.28)" strokeWidth={2.4} strokeLinecap="round" />
  </g>
);
const Hammer: React.FC = () => (
  <g stroke={INK} strokeWidth={W} strokeLinejoin="round">
    <rect x={-6} y={16} width={12} height={118} rx={5} fill={WOOD} />
    <path d="M -3 26 L -3 126" stroke="#D9B185" strokeWidth={2.4} strokeLinecap="round" />
    <path d="M -34 -8 L 20 -8 Q 30 -8 34 2 L 34 12 Q 30 20 20 20 L -34 20 Z" fill={STEEL_SH} />
    <path d="M -30 -3 L 22 -3" stroke={STEEL_HI} strokeWidth={2.4} strokeLinecap="round" />
  </g>
);
const Pliers: React.FC = () => (
  <g stroke={INK} strokeWidth={W} strokeLinejoin="round">
    <path d="M -4 0 L -9 44 L -3 46 L 2 14 Z" fill={STEEL} /><path d="M 4 0 L 9 44 L 3 46 L -2 14 Z" fill={STEEL} />
    <path d="M -9 44 Q -20 80 -15 118 L -6 118 Q -9 82 -2 48 Z" fill="#2F5D8C" /><path d="M 9 44 Q 20 80 15 118 L 6 118 Q 9 82 2 48 Z" fill="#2F5D8C" />
    <circle cx={0} cy={40} r={5} fill={STEEL_SH} />
  </g>
);

const ToolBoard: React.FC = () => (
  <g>
    <rect x={92} y={286} width={372} height={222} rx={6} fill="rgba(0,0,0,0.16)" />
    <rect x={84} y={276} width={372} height={222} rx={6} fill={WOOD_SH} stroke={INK} strokeWidth={W} />
    <rect x={95} y={287} width={350} height={200} rx={3} fill="#C9A273" />
    {/* peg holes */}
    {Array.from({length: 7}, (_, r) => Array.from({length: 13}, (_, c) => <circle key={`${r}-${c}`} cx={110 + c * 27} cy={302 + r * 28} r={2.6} fill="#9A744A" />))}
    <path d="M 95 287 H 445" stroke="#E0C096" strokeWidth={3} />
    <Hung x={130} y={316}><Spanner l={150} w={14} /></Hung>
    <Hung x={172} y={316}><Spanner l={128} w={12} /></Hung>
    <Hung x={210} y={316}><Spanner l={106} w={10.5} /></Hung>
    <Hung x={262} y={322}><Hammer /></Hung>
    <Hung x={316} y={316}><Pliers /></Hung>
    <Hung x={362} y={314}><Screwdriver l={150} c="#D9A441" /></Hung>
    <Hung x={394} y={314}><Screwdriver l={126} c="#C0473B" /></Hung>
    <Hung x={424} y={314}><Screwdriver l={104} c="#D9A441" /></Hung>
  </g>
);

/** A wall shelf with what a home mechanic keeps on it. Every label is a blank patch. */
const Shelf: React.FC = () => {
  const y = 452;
  return (
    <g stroke={INK} strokeWidth={W} strokeLinejoin="round">
      {/* shadow on the wall, brackets, plank */}
      <path d={`M 622 ${y + 26} H 946 V ${y + 44} H 622 Z`} fill="rgba(0,0,0,0.12)" stroke="none" />
      {[652, 902].map((x) => <path key={x} d={`M ${x} ${y + 12} L ${x} ${y + 62} L ${x + 8} ${y + 62} L ${x + 44} ${y + 12} Z`} fill={STEEL_SH} />)}
      <rect x={612} y={y} width={330} height={16} rx={3} fill={WOOD} /><path d={`M 618 ${y + 4.5} H 936`} stroke="#D9B185" strokeWidth={2.4} />
      {/* a five-litre oil can with a handle and a blank label */}
      <path d={`M 630 ${y} L 630 ${y - 96} Q 630 ${y - 106} 640 ${y - 106} L 664 ${y - 106} L 664 ${y - 122} L 684 ${y - 122} L 684 ${y - 106} L 706 ${y - 106} Q 716 ${y - 106} 716 ${y - 96} L 716 ${y} Z`} fill="#D2A235" />
      <path d={`M 696 ${y - 106} L 716 ${y - 96} L 716 ${y} L 700 ${y} Z`} fill="rgba(0,0,0,0.2)" stroke="none" />
      <rect x={642} y={y - 76} width={50} height={46} rx={3} fill="#F1EDE4" strokeWidth={2} />
      <rect x={662} y={y - 132} width={24} height={12} rx={3} fill="#2A2C30" />
      <path d={`M 692 ${y - 100} Q 708 ${y - 100} 708 ${y - 88}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <path d={`M 636 ${y - 96} L 636 ${y - 8}`} stroke="#EBC566" strokeWidth={3} strokeLinecap="round" />
      {/* a one-litre bottle with a spout */}
      <path d={`M 730 ${y} L 730 ${y - 66} Q 730 ${y - 78} 742 ${y - 82} L 746 ${y - 104} L 762 ${y - 104} L 766 ${y - 82} Q 778 ${y - 78} 778 ${y - 66} L 778 ${y} Z`} fill="#2F6B4A" />
      <path d={`M 764 ${y - 80} Q 778 ${y - 76} 778 ${y - 66} L 778 ${y} L 766 ${y} Z`} fill="rgba(0,0,0,0.22)" stroke="none" />
      <rect x={738} y={y - 54} width={32} height={32} rx={3} fill="#F1EDE4" strokeWidth={2} />
      <rect x={744} y={y - 114} width={20} height={11} rx={3} fill="#C0473B" />
      <path d={`M 735 ${y - 66} L 735 ${y - 8}`} stroke="#5FA07C" strokeWidth={3} strokeLinecap="round" />
      {/* a spray can */}
      <rect x={792} y={y - 88} width={34} height={88} rx={5} fill="#3D6FA8" />
      <rect x={816} y={y - 86} width={10} height={84} rx={4} fill="rgba(0,0,0,0.2)" stroke="none" />
      <path d={`M 796 ${y - 88} Q 809 ${y - 102} 822 ${y - 88} Z`} fill={STEEL} /><rect x={803} y={y - 110} width={12} height={14} rx={3} fill="#F1EDE4" strokeWidth={2} />
      <rect x={792} y={y - 62} width={34} height={22} fill="#F1EDE4" strokeWidth={2} />
      {/* a funnel standing on its mouth */}
      <path d={`M 838 ${y} L 886 ${y} L 870 ${y - 34} L 868 ${y - 62} L 856 ${y - 62} L 854 ${y - 34} Z`} fill="#C0473B" />
      <path d={`M 846 ${y - 4} L 858 ${y - 32}`} stroke="#E08A7E" strokeWidth={3} strokeLinecap="round" />
      {/* folded rags */}
      <path d={`M 892 ${y} L 892 ${y - 12} Q 914 ${y - 18} 938 ${y - 12} L 938 ${y} Z`} fill="#E6DCC6" /><path d={`M 894 ${y - 12} L 894 ${y - 24} Q 915 ${y - 30} 936 ${y - 24} L 936 ${y - 12} Z`} fill="#C9685A" />
      <path d={`M 896 ${y - 24} L 896 ${y - 35} Q 915 ${y - 41} 934 ${y - 35} L 934 ${y - 24} Z`} fill="#E6DCC6" />
      <path d={`M 900 ${y - 6} H 930 M 902 ${y - 30} H 928`} stroke="#B7AC94" strokeWidth={2} strokeLinecap="round" />
    </g>
  );
};

/** The hanging work lamp: an enamel shade on a cord, the bulb's warm light on the wall under it. */
const Lamp: React.FC<{f: number}> = ({f}) => {
  const a = Math.sin(f / 47) * 0.5;
  return (
    <g transform={`rotate(${a.toFixed(3)} 536 0)`}>
      <path d="M 536 0 L 536 304" stroke={INK} strokeWidth={5} />
      <rect x={526} y={296} width={20} height={22} rx={4} fill="#2A2C30" stroke={INK} strokeWidth={W} />
      <path d="M 536 314 Q 474 322 462 386 L 610 386 Q 598 322 536 314 Z" fill="#3F6F5E" stroke={INK} strokeWidth={W} strokeLinejoin="round" />
      <path d="M 536 314 Q 598 322 610 386 L 578 386 Q 572 334 536 314 Z" fill="rgba(0,0,0,0.22)" />
      <path d="M 484 376 Q 492 336 520 324" fill="none" stroke="#7FB09E" strokeWidth={4} strokeLinecap="round" />
      <ellipse cx={536} cy={387} rx={74} ry={9} fill="#F4EBCF" stroke={INK} strokeWidth={W} />
      <ellipse cx={536} cy={391} rx={22} ry={14} fill="#FFF3C2" stroke={INK} strokeWidth={2} />
    </g>
  );
};

/** The right edge: the shutter rolled up in its box, the guide rail, and the lane outside in daylight. */
const Door: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="gar-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#BFE0F4" /><stop offset="1" stopColor="#EEF6F8" /></linearGradient>
      <linearGradient id="gar-spill" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#FFF4D2" stopOpacity={0.5} /><stop offset="1" stopColor="#FFF4D2" stopOpacity={0} /></linearGradient>
    </defs>
    {/* the lane: sky, a neighbour's wall and a tree over it, the road */}
    <rect x={966} y={300} width={114} height={GARAGE.wallY - 300} fill="url(#gar-sky)" />
    <path d={`M 966 ${GARAGE.wallY} V 880 H 1080 V ${GARAGE.wallY} Z`} fill="#CDBBA0" />
    <path d="M 966 880 H 1080 V 898 H 966 Z" fill="#B49F82" />
    <path d="M 1000 880 Q 986 820 1018 790 Q 1024 742 1066 748 Q 1090 752 1080 800 L 1080 880 Z" fill="#5E9A5A" />
    <path d="M 1016 880 Q 1010 836 1034 818 Q 1046 792 1080 800 L 1080 880 Z" fill="#4A8349" />
    <path d={`M 966 ${GARAGE.wallY - 62} H 1080 V ${GARAGE.wallY} H 966 Z`} fill="#B9B2A6" />
    {/* light spilling onto the inner wall beside the opening */}
    <rect x={826} y={318} width={140} height={GARAGE.wallY - 318} fill="url(#gar-spill)" />
    {/* guide rail and the door jamb */}
    <rect x={950} y={300} width={18} height={GARAGE.wallY - 300} fill="#8E9399" stroke={INK} strokeWidth={W} />
    <path d={`M 956 306 V ${GARAGE.wallY - 6}`} stroke={STEEL_HI} strokeWidth={3} strokeLinecap="round" />
    {/* shutter box with the last slats showing under it */}
    <rect x={936} y={236} width={160} height={72} rx={6} fill="#7F858C" stroke={INK} strokeWidth={W} />
    <path d="M 944 250 H 1080 M 944 264 H 1080 M 944 278 H 1080 M 944 292 H 1080" stroke="#5C6268" strokeWidth={3} />
    <path d="M 944 243 H 1080" stroke="#B9BEC5" strokeWidth={3} />
    <rect x={966} y={308} width={114} height={30} fill="#9AA0A8" stroke={INK} strokeWidth={W} />
    <path d="M 968 318 H 1080 M 968 328 H 1080" stroke="#6F757C" strokeWidth={2.4} />
    <rect x={1008} y={338} width={34} height={10} rx={3} fill="#2A2C30" stroke={INK} strokeWidth={2} />
  </g>
);

/** The left edge: an old tyre on a hook and a wooden stool. */
const LeftCorner: React.FC = () => (
  <g stroke={INK} strokeWidth={W} strokeLinejoin="round">
    {/* tyre on a hook */}
    <path d="M 58 628 L 58 648" strokeWidth={7} strokeLinecap="round" /><circle cx={58} cy={626} r={6} fill={STEEL_SH} />
    <ellipse cx={66} cy={718} rx={66} ry={70} fill="rgba(0,0,0,0.14)" stroke="none" />
    <circle cx={58} cy={712} r={66} fill="#232427" /><circle cx={58} cy={712} r={38} fill={GARAGE.wall} />
    <circle cx={58} cy={712} r={52} fill="none" stroke="#3A3C41" strokeWidth={2.4} />
    <path d="M 12 680 A 56 56 0 0 1 46 658" fill="none" stroke="#55585F" strokeWidth={4} strokeLinecap="round" />
    {Array.from({length: 18}, (_, i) => { const a = (i / 18) * Math.PI * 2; return <path key={i} d={`M ${58 + 60 * Math.cos(a)} ${712 + 60 * Math.sin(a)} L ${58 + 66 * Math.cos(a + 0.08)} ${712 + 66 * Math.sin(a + 0.08)}`} stroke="#0C0C0E" strokeWidth={3} />; })}
    {/* stool: round seat, three splayed legs, a rung; a rag left on it */}
    <ellipse cx={74} cy={1184} rx={62} ry={9} fill="rgba(0,0,0,0.22)" stroke="none" />
    <path d="M 40 1062 L 26 1180 L 38 1180 L 54 1066 Z" fill={WOOD_SH} /><path d="M 108 1062 L 122 1180 L 110 1180 L 94 1066 Z" fill={WOOD_SH} />
    <path d="M 68 1066 L 68 1186 L 80 1186 L 80 1066 Z" fill={WOOD} />
    <path d="M 34 1130 H 116" strokeWidth={8} strokeLinecap="round" /><path d="M 34 1130 H 116" stroke={WOOD} strokeWidth={3.4} strokeLinecap="round" />
    <path d="M 20 1046 Q 20 1036 34 1036 L 114 1036 Q 128 1036 128 1046 L 128 1058 Q 128 1068 114 1068 L 34 1068 Q 20 1068 20 1058 Z" fill={WOOD} />
    <path d="M 30 1043 H 118" stroke="#D9B185" strokeWidth={3} strokeLinecap="round" />
    <path d="M 20 1056 Q 74 1064 128 1056 L 128 1058 Q 128 1068 114 1068 L 34 1068 Q 20 1068 20 1058 Z" fill="rgba(0,0,0,0.2)" stroke="none" />
  </g>
);

export const GarageSet: React.FC<{f: number; children?: React.ReactNode}> = ({f, children}) => (
  <AbsoluteFill style={{background: GARAGE.wall}}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="gar-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#CFC7B7" /><stop offset="0.22" stopColor={GARAGE.wall} /><stop offset="0.86" stopColor={GARAGE.wall} /><stop offset="1" stopColor={WALL_SH} /></linearGradient>
        <radialGradient id="gar-glow" cx="536" cy="430" r="560" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FFF1CC" stopOpacity={0.5} /><stop offset="0.55" stopColor="#FFF1CC" stopOpacity={0.14} /><stop offset="1" stopColor="#FFF1CC" stopOpacity={0} /></radialGradient>
        <linearGradient id="gar-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7C7A76" /><stop offset="0.1" stopColor={GARAGE.floor} /><stop offset="0.5" stopColor="#7E7C78" /><stop offset="1" stopColor="#5F5D5A" /></linearGradient>
        <linearGradient id="gar-sun" x1="1" y1="0" x2="0" y2="0.2"><stop offset="0" stopColor="#FFF3D0" stopOpacity={0.42} /><stop offset="1" stopColor="#FFF3D0" stopOpacity={0} /></linearGradient>
      </defs>
      {/* ---- wall: plaster, the lamp's pool of light, a ceiling shadow */}
      <rect x={0} y={0} width={1080} height={GARAGE.wallY} fill="url(#gar-wall)" />
      <rect x={0} y={0} width={1080} height={GARAGE.wallY} fill="url(#gar-glow)" />
      <rect x={0} y={0} width={1080} height={232} fill="#B9B09F" /><rect x={0} y={222} width={1080} height={14} fill="#A39A88" />
      {/* a conduit and a switch box, outside the calm zone */}
      <path d="M 112 236 V 560" stroke="#B3AB9B" strokeWidth={9} /><path d="M 109 236 V 560" stroke="#C9C1B1" strokeWidth={2.4} />
      <rect x={90} y={560} width={46} height={58} rx={5} fill="#EDE8DC" stroke={INK} strokeWidth={W} />
      <rect x={99} y={572} width={12} height={20} rx={2} fill="#CFC8B8" stroke={INK} strokeWidth={2} /><rect x={116} y={572} width={12} height={20} rx={2} fill="#CFC8B8" stroke={INK} strokeWidth={2} />
      <circle cx={113} cy={604} r={3} fill="#C0473B" />
      <g transform="translate(0 -16)"><ToolBoard /></g>
      <Shelf />
      <Door />
      <Lamp f={f} />
      {/* ---- skirting and floor */}
      <rect x={0} y={GARAGE.wallY - 22} width={1080} height={22} fill="#A69D8C" /><rect x={0} y={GARAGE.wallY - 22} width={1080} height={4} fill="#B9B09F" />
      <rect x={966} y={GARAGE.wallY - 22} width={114} height={22} fill="#B9B2A6" />
      <rect x={0} y={GARAGE.wallY} width={1080} height={1920 - GARAGE.wallY} fill="url(#gar-floor)" />
      <rect x={0} y={GARAGE.wallY} width={1080} height={5} fill="#5E5C59" />
      {/* cast slabs: joints running to a point behind the wall, two across */}
      <g stroke="#6F6D69" strokeWidth={3} opacity={0.75}>
        {[-640, -140, 330, 750, 1220, 1720].map((x, i) => <path key={i} d={`M ${540 + (x - 540) * 0.36} ${GARAGE.wallY + 4} L ${x} 1920`} />)}
        <path d="M 0 1318 H 1080" /><path d="M 0 1600 H 1080" strokeWidth={4} />
      </g>
      <g stroke="#A3A19C" strokeWidth={1.6} opacity={0.6}><path d="M 0 1321 H 1080" /><path d="M 0 1604 H 1080" /></g>
      {/* daylight from the door lying across the floor */}
      <path d={`M 1080 ${GARAGE.wallY + 4} L 962 ${GARAGE.wallY + 4} L 470 1920 L 1080 1920 Z`} fill="url(#gar-sun)" />
      {/* old stains, well away from where the bikes stand */}
      <ellipse cx={212} cy={1700} rx={92} ry={20} fill="#4E4C49" opacity={0.3} /><ellipse cx={236} cy={1704} rx={40} ry={9} fill="#3C3A38" opacity={0.3} />
      <ellipse cx={820} cy={1820} rx={70} ry={14} fill="#4E4C49" opacity={0.22} />
      <LeftCorner />
    </svg>
    {children}
  </AbsoluteFill>
);
