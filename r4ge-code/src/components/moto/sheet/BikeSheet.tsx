import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, POST} from '../../../brand/tokens';
import {Cockpit} from '../cockpit';
import {useSafeId} from '../ink';
import {Motorcycle} from '../Motorcycle';
import {MotoTopDown} from '../MotoTopDown';
import {BikeView, ViewBike} from '../views/BikeView';

/**
 * Character sheet of one bike: side, front, three-quarter, rear, top, rider's view and four close-ups.
 * Still: frame 0 = the Captain's bike, 1 = the R15, 2 = CB350RS, 3 = Classic, 4 = Himalayan, 5 = Xpulse, 6 = Hunter 350 (or pass `bike`).
 * Everything on it is the live component, so the sheet always shows what the Reels use.
 */
type Box = {x: number; y: number; w: number; h: number};
const CARD = '#CDD0D4';

const Card: React.FC<Box & {label: string; ground?: number; children: React.ReactNode}> = ({x, y, w, h, label, ground, children}) => {
  const id = useSafeId();
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs><clipPath id={id}><rect width={w} height={h} rx={14} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <rect width={w} height={h} fill={CARD} />
        {ground !== undefined ? <rect y={ground} width={w} height={h - ground} fill="#B4B8BE" /> : null}
        {children}
      </g>
      {/* label chip in the bottom-left corner, clear of the bike */}
      <path d={`M0 ${h - 40} H${label.length * 15.6 + 34} V${h} H14 A14 14 0 0 1 0 ${h - 14} Z`} fill={POST.charcoal} />
      <text x={16} y={h - 11} fontFamily={FONTS.post} fontWeight={700} fontSize={22} letterSpacing={0.6} fill={COLORS.white}>{label}</text>
    </g>
  );
};

type Spot = {label: string; el: 'side' | 'front34' | 'rear' | 'front'; at: [number, number]; k: number};
type Cfg = {
  name: [string, string]; fs: number;
  /** side view: scale, and the side-view x that sits in the middle of the card */
  K: number; cx: number;
  /** small standing views: scale, ground line, x of the three-quarter view */
  S: number; G: number; q34: number;
  /** top view: x in the card, scale */
  top: [number, number];
  spots: Spot[]; foot: string;
  /** the paint this rider's bike wears in the episodes */
  livery?: string;
};
const SHEET: Record<ViewBike, Cfg> = {
  ronin: {name: ["THE CAPTAIN'S", 'BIKE'], fs: 82, K: 3.45, cx: 63, S: 2.13, G: 320, q34: 214, top: [236, 2.05], foot: 'Full black. High front fender. Blank plate.', spots: [
    {label: 'ENGINE', el: 'side', at: [83, -50], k: 4.5},
    {label: 'FRONT BRAKE', el: 'side', at: [134, -32], k: 4.6},
    {label: 'EXHAUST', el: 'side', at: [14, -36], k: 4.2},
    {label: 'LAMP', el: 'front34', at: [44, -78], k: 4.4},
  ]},
  r15: {name: ["THE R15 RIDER'S", 'BIKE'], fs: 76, K: 3.75, cx: 60, S: 2.42, G: 308, q34: 210, top: [232, 2.05], foot: 'Black and blue. Green claw mark. Blank plate.', spots: [
    {label: 'NOSE', el: 'front34', at: [48, -72], k: 4.4},
    {label: 'FRONT BRAKE', el: 'side', at: [130, -32], k: 4.6},
    {label: 'FOOTREST', el: 'side', at: [38, -44], k: 4.6},
    {label: 'TAIL', el: 'rear', at: [0, -84], k: 4.4},
  ]},
  cb350rs: {name: ["LATIF'S", 'BIKE'], fs: 82, K: 3.3, cx: 68, S: 2.06, G: 322, q34: 212, top: [232, 1.9], foot: 'Black and yellow. Wide bar. Blank plate.', spots: [
    {label: 'ENGINE', el: 'side', at: [84, -52], k: 4.2},
    {label: 'FRONT BRAKE', el: 'side', at: [140, -36], k: 4.3},
    {label: 'EXHAUST', el: 'side', at: [18, -40], k: 4.2},
    {label: 'LAMP', el: 'front34', at: [46, -80], k: 4.4},
  ]},
  classic: {name: ["PLAN'S", 'BIKE'], fs: 82, K: 3.36, cx: 65, S: 2.1, G: 322, q34: 212, top: [232, 1.95], livery: 'halcyon-green', foot: 'Dark green, cream lines. Wire wheels. Blank plate.', spots: [
    {label: 'ENGINE', el: 'side', at: [82, -44], k: 4.2},
    {label: 'FRONT BRAKE', el: 'side', at: [136, -36], k: 4.3},
    {label: 'EXHAUST', el: 'side', at: [8, -36], k: 4.2},
    {label: 'LAMP', el: 'front34', at: [44, -76], k: 4.4},
  ]},
  himalayan: {name: ["THE CREATOR'S", 'BIKE'], fs: 78, K: 3.1, cx: 66, S: 1.9, G: 326, q34: 214, top: [232, 1.8], livery: 'hanle-black', foot: 'Black. Tall screen, tank guards, rack. Blank plate.', spots: [
    {label: 'ENGINE', el: 'side', at: [84, -48], k: 4},
    {label: 'FRONT BRAKE', el: 'side', at: [146, -38], k: 4},
    {label: 'EXHAUST', el: 'side', at: [22, -44], k: 4},
    {label: 'LAMP', el: 'front34', at: [44, -92], k: 4},
  ]},
  xpulse210: {name: ["NOMAD'S", 'BIKE'], fs: 82, K: 3.1, cx: 62, S: 1.95, G: 326, q34: 214, top: [232, 1.82], foot: 'Blue and white. High fender, hand guards. Blank plate.', spots: [
    {label: 'ENGINE', el: 'side', at: [80, -48], k: 4},
    {label: 'FRONT BRAKE', el: 'side', at: [140, -38], k: 4},
    {label: 'EXHAUST', el: 'side', at: [10, -66], k: 4},
    {label: 'LAMP', el: 'front34', at: [44, -94], k: 4},
  ]},
  hunter350: {name: ["NEWBIE'S", 'BIKE'], fs: 82, K: 3.5, cx: 63, S: 2.14, G: 316, q34: 210, top: [232, 2], foot: 'Red and black. Stepped seat, short silencer. Blank plate.', spots: [
    {label: 'ENGINE', el: 'side', at: [80, -50], k: 4.4},
    {label: 'FRONT BRAKE', el: 'side', at: [133, -32], k: 4.6},
    {label: 'EXHAUST', el: 'side', at: [24, -38], k: 4.2},
    {label: 'LAMP', el: 'front34', at: [44, -78], k: 4.4},
  ]},
};
export const SHEET_ORDER: ViewBike[] = ['ronin', 'r15', 'cb350rs', 'classic', 'himalayan', 'xpulse210', 'hunter350'];

export const BikeSheet: React.FC<{bike?: ViewBike}> = ({bike}) => {
  const frame = useCurrentFrame();
  const b: ViewBike = bike ?? SHEET_ORDER[frame % SHEET_ORDER.length];
  const C = SHEET[b];
  const side = <Motorcycle variant={b} livery={C.livery} frame={0} headlight={false} bob={0} />;
  const {K, S, G} = C;
  const view = (el: Spot['el']) => (el === 'side' ? side : <BikeView variant={b} view={el} brakeLight={el === 'rear'} />);
  return (
    <AbsoluteFill style={{background: POST.charcoal}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <rect width={1080} height={14} fill={POST.red} />
        <text fontFamily={FONTS.headline} style={{fontStretch: FONTS.headlineStretch}} fontWeight={900} fontSize={C.fs} letterSpacing={-1.5}>
          <tspan x={68} y={128} fill={COLORS.white}>{C.name[0]}</tspan>
          <tspan x={68} y={212} fill={POST.red}>{C.name[1]}</tspan>
        </text>

        <Card x={72} y={244} w={936} h={560} label="SIDE" ground={492}>
          <g transform={`translate(${468 - C.cx * K} 506) scale(${K})`}>{side}</g>
        </Card>

        <Card x={72} y={820} w={246} h={400} label="FRONT" ground={290}>
          <g transform={`translate(123 ${G}) scale(${S})`}><BikeView variant={b} view="front" /></g>
        </Card>
        <Card x={334} y={820} w={412} h={400} label="THREE-QUARTER" ground={290}>
          <g transform={`translate(${C.q34} ${G}) scale(${S})`}><BikeView variant={b} view="front34" /></g>
        </Card>
        <Card x={762} y={820} w={246} h={400} label="REAR" ground={290}>
          <g transform={`translate(123 ${G}) scale(${S})`}><BikeView variant={b} view="rear" brakeLight /></g>
        </Card>

        <Card x={72} y={1236} w={460} h={274} label="TOP">
          <g transform={`translate(${C.top[0]} 128) rotate(90) scale(${C.top[1]})`}><MotoTopDown variant={b} livery={C.livery} look={null} frame={0} headlight={false} /></g>
        </Card>
        <Card x={548} y={1236} w={460} h={274} label="RIDER'S VIEW">
          <g transform="translate(0 -414) scale(0.426)">
            <rect x={0} y={900} width={1080} height={780} fill="#8C9097" />
            <Cockpit bike={b} frame={0} dist={0} speed={60} />
          </g>
        </Card>

        {C.spots.map((s, i) => (
          <Card key={s.label} x={72 + i * 238} y={1526} w={222} h={300} label={s.label}>
            <g transform={`translate(${111 - s.at[0] * s.k} ${140 - s.at[1] * s.k}) scale(${s.k})`}>{view(s.el)}</g>
          </Card>
        ))}
        <rect x={72} y={1852} width={60} height={8} fill={POST.red} />
        <text x={148} y={1864} fontFamily={FONTS.post} fontWeight={600} fontSize={24} fill={POST.muted}>
          {C.foot}
        </text>
      </svg>
    </AbsoluteFill>
  );
};
