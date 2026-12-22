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
 * Still: frame 0 = the Captain's bike, frame 1 = the R15 rider's bike (or pass `bike`).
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
const SPOTS: Record<ViewBike, Spot[]> = {
  ronin: [
    {label: 'ENGINE', el: 'side', at: [83, -50], k: 4.5},
    {label: 'FRONT BRAKE', el: 'side', at: [134, -32], k: 4.6},
    {label: 'EXHAUST', el: 'side', at: [14, -36], k: 4.2},
    {label: 'LAMP', el: 'front34', at: [44, -78], k: 4.4},
  ],
  r15: [
    {label: 'NOSE', el: 'front34', at: [48, -72], k: 4.4},
    {label: 'FRONT BRAKE', el: 'side', at: [130, -32], k: 4.6},
    {label: 'FOOTREST', el: 'side', at: [38, -44], k: 4.6},
    {label: 'TAIL', el: 'rear', at: [0, -84], k: 4.4},
  ],
};
const NAME: Record<ViewBike, [string, string]> = {ronin: ["THE CAPTAIN'S", 'BIKE'], r15: ["THE R15 RIDER'S", 'BIKE']};

export const BikeSheet: React.FC<{bike?: ViewBike}> = ({bike}) => {
  const frame = useCurrentFrame();
  const b: ViewBike = bike ?? (frame % 2 === 0 ? 'ronin' : 'r15');
  const side = <Motorcycle variant={b} frame={0} headlight={false} bob={0} />;
  const K = b === 'ronin' ? 3.45 : 3.75;
  const S = b === 'ronin' ? 2.13 : 2.42;
  const G = b === 'ronin' ? 320 : 308; // ground line of the small standing views
  const view = (el: Spot['el']) => (el === 'side' ? side : <BikeView variant={b} view={el} brakeLight={el === 'rear'} />);
  return (
    <AbsoluteFill style={{background: POST.charcoal}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <rect width={1080} height={14} fill={POST.red} />
        <text fontFamily={FONTS.headline} style={{fontStretch: FONTS.headlineStretch}} fontWeight={900} fontSize={b === 'ronin' ? 82 : 76} letterSpacing={-1.5}>
          <tspan x={68} y={128} fill={COLORS.white}>{NAME[b][0]}</tspan>
          <tspan x={68} y={212} fill={POST.red}>{NAME[b][1]}</tspan>
        </text>

        <Card x={72} y={244} w={936} h={560} label="SIDE" ground={492}>
          <g transform={`translate(${468 - ((b === 'ronin' ? 63 : 60) * K)} 506) scale(${K})`}>{side}</g>
        </Card>

        <Card x={72} y={820} w={246} h={400} label="FRONT" ground={290}>
          <g transform={`translate(123 ${G}) scale(${S})`}><BikeView variant={b} view="front" /></g>
        </Card>
        <Card x={334} y={820} w={412} h={400} label="THREE-QUARTER" ground={290}>
          <g transform={`translate(${b === 'ronin' ? 214 : 210} ${G}) scale(${S})`}><BikeView variant={b} view="front34" /></g>
        </Card>
        <Card x={762} y={820} w={246} h={400} label="REAR" ground={290}>
          <g transform={`translate(123 ${G}) scale(${S})`}><BikeView variant={b} view="rear" brakeLight /></g>
        </Card>

        <Card x={72} y={1236} w={460} h={274} label="TOP">
          <g transform={`translate(${b === 'ronin' ? 236 : 232} 128) rotate(90) scale(2.05)`}><MotoTopDown variant={b} look={null} frame={0} headlight={false} /></g>
        </Card>
        <Card x={548} y={1236} w={460} h={274} label="RIDER'S VIEW">
          <g transform="translate(0 -414) scale(0.426)">
            <rect x={0} y={900} width={1080} height={780} fill="#8C9097" />
            <Cockpit bike={b} frame={0} dist={0} speed={60} />
          </g>
        </Card>

        {SPOTS[b].map((s, i) => (
          <Card key={s.label} x={72 + i * 238} y={1526} w={222} h={300} label={s.label}>
            <g transform={`translate(${111 - s.at[0] * s.k} ${140 - s.at[1] * s.k}) scale(${s.k})`}>{view(s.el)}</g>
          </Card>
        ))}
        <rect x={72} y={1852} width={60} height={8} fill={POST.red} />
        <text x={148} y={1864} fontFamily={FONTS.post} fontWeight={600} fontSize={24} fill={POST.muted}>
          {b === 'ronin' ? 'Full black. High front fender. Blank plate.' : 'Black and blue. Green claw mark. Blank plate.'}
        </text>
      </svg>
    </AbsoluteFill>
  );
};
