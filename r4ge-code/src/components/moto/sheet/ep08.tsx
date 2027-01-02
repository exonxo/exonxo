import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, POST} from '../../../brand/tokens';
import {CANCELLER, CAPTAIN, PENDING, PLAN, RiderLook, SCIENTIST} from '../../characters/looks';
import {ArmPose, RiderFront} from '../../characters/RiderFront';
import {HelmetFrontV3} from '../../characters/v3';
import {HelmetSideV3} from '../../characters/v3ride/HelmetSideV3';
import {BIKE, BikeVariant} from '../geometry';
import {useSafeId} from '../ink';
import {MotoRider, Motorcycle} from '../Motorcycle';

/**
 * Episode 8 design sheets, all live components: "dev-ep08-canceller", "-scientist", "-pending" (one rider and his
 * bike each) and "dev-ep08-lineup" (the three newcomers beside the Captain and Plan at one scale, in colour and
 * as flat silhouettes, then on their bikes). "dev-ep08-bike-<variant>" shows one bike alone, large;
 * "dev-ep08-poses-<rider>" shows one new rider in every standing arm pose.
 */
const Card: React.FC<{x: number; y: number; w: number; h: number; label: string; ground?: number; children: React.ReactNode}> = ({x, y, w, h, label, ground, children}) => {
  const id = useSafeId();
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs><clipPath id={id}><rect width={w} height={h} rx={14} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <rect width={w} height={h} fill="#CDD0D4" />
        {ground !== undefined ? <rect y={ground} width={w} height={h - ground} fill="#B4B8BE" /> : null}
        {children}
      </g>
      <path d={`M0 ${h - 40} H${label.length * 15.6 + 34} V${h} H14 A14 14 0 0 1 0 ${h - 14} Z`} fill={POST.charcoal} />
      <text x={16} y={h - 11} fontFamily={FONTS.post} fontWeight={700} fontSize={22} letterSpacing={0.6} fill={COLORS.white}>{label}</text>
    </g>
  );
};
const Page: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg = POST.charcoal}) => (
  <AbsoluteFill style={{background: bg}}><svg width={1080} height={1920} viewBox="0 0 1080 1920">{children}</svg></AbsoluteFill>
);

type Who = {look: RiderLook; bike: BikeVariant; title: string; bikeName: string; helmet: [number, number]};
const WHO: Record<'canceller' | 'scientist' | 'pending', Who> = {
  canceller: {look: CANCELLER, bike: 'scrambler400x', title: 'THE SERIAL CANCELLER', bikeName: 'WHITE SCRAMBLER 400 X + BACKREST', helmet: [128, 366]},
  scientist: {look: SCIENTIST, bike: 'guerrilla450', title: 'THE WEATHER SCIENTIST', bikeName: 'BROWN GUERRILLA 450', helmet: [112, 322]},
  pending: {look: PENDING, bike: 'rtr310', title: 'THE PERMISSION PENDING GUY', bikeName: 'BLACK APACHE RTR 310', helmet: [116, 378]},
};

const sheet = (w: Who): React.FC => () => {
  const f = useCurrentFrame();
  const s = BIKE[w.bike];
  return (
    <Page>
      <rect width={1080} height={14} fill={COLORS.red} />
      <text x={72} y={104} fontFamily={FONTS.headline} style={{fontStretch: FONTS.headlineStretch}} fontWeight={900} letterSpacing={-1} fontSize={w.title.length > 22 ? 41 : 50} fill={COLORS.white}>{w.title}</text>
      <text x={74} y={148} fontFamily={FONTS.post} fontWeight={700} fontSize={24} letterSpacing={1.2} fill="#A9AEB5">{w.bikeName}</text>
      <Card x={72} y={172} w={420} h={900} label="STANDING" ground={820}>
        <g transform="translate(210 846) scale(3.9)"><RiderFront look={w.look} frame={f} pose="idle" tic={false} /></g>
      </Card>
      <Card x={508} y={172} w={500} h={442} label="HELMET">
        <g transform={`translate(${w.helmet[0]} 214) scale(5.8)`}><HelmetFrontV3 look={w.look} frame={f} /></g>
        <g transform={`translate(${w.helmet[1]} 214) scale(5.8)`}><HelmetSideV3 look={w.look} frame={f} /></g>
      </Card>
      <Card x={508} y={630} w={500} h={442} label="THE BIKE" ground={366}>
        <g transform={`translate(${250 - (s.rearX + s.length / 2) * 2.12} 380) scale(2.12)`}><Motorcycle variant={w.bike} frame={f} /></g>
      </Card>
      <Card x={72} y={1088} w={936} h={760} label="ON THE BIKE" ground={690}>
        <g transform={`translate(${468 - (s.rearX + s.length / 2) * 3.5} 714) scale(3.5)`}><MotoRider variant={w.bike} look={w.look} frame={f} /></g>
      </Card>
    </Page>
  );
};

const ROW: {look: RiderLook; name: string}[] = [
  {look: CAPTAIN, name: 'CAPTAIN'},
  {look: CANCELLER, name: 'CANCELLER'},
  {look: PLAN, name: 'PLAN'},
  {look: SCIENTIST, name: 'SCIENTIST'},
  {look: PENDING, name: 'PENDING'},
];
const XS = [118, 338, 562, 762, 958];
const Lineup: React.FC = () => {
  const f = useCurrentFrame();
  const id = useSafeId();
  const K = 2.2;
  return (
    <Page bg="#CDD0D4">
      <defs>
        {/* flat black: the silhouette test */}
        <filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0 0 0 0 0.09  0 0 0 0 0.09  0 0 0 0 0.1  0 0 0 60 -20" />
        </filter>
      </defs>
      <rect y={610} width={1080} height={70} fill="#B4B8BE" />
      <rect y={1170} width={1080} height={70} fill="#B4B8BE" />
      <rect y={1760} width={1080} height={160} fill="#B4B8BE" />
      {ROW.map((r, i) => (
        <g key={r.look.id}>
          <g transform={`translate(${XS[i]} 632) scale(${K})`}><RiderFront look={r.look} frame={f + i * 7} pose="idle" tic={false} /></g>
          <text x={XS[i]} y={718} textAnchor="middle" fontFamily={FONTS.post} fontWeight={700} fontSize={22} letterSpacing={0.6} fill={POST.charcoal}>{r.name}</text>
          <g filter={`url(#${id})`}><g transform={`translate(${XS[i]} 1192) scale(${K})`}><RiderFront look={r.look} frame={f + i * 7} pose="idle" tic={false} contactShadow={false} /></g></g>
        </g>
      ))}
      {(['canceller', 'scientist', 'pending'] as const).map((k, i) => {
        const w = WHO[k];
        const s = BIKE[w.bike];
        return <g key={k} transform={`translate(${190 + i * 350 - (s.rearX + s.length / 2) * 1.52} 1790) scale(1.52)`}><MotoRider variant={w.bike} look={w.look} frame={f} /></g>;
      })}
    </Page>
  );
};

/** one bike alone, as large as the page allows (working view) */
const big = (v: BikeVariant): React.FC => () => {
  const f = useCurrentFrame();
  const s = BIKE[v];
  const k = 960 / s.length;
  return (
    <Page bg="#CDD0D4">
      <rect y={1180} width={1080} height={740} fill="#B4B8BE" />
      <g transform={`translate(${60 - s.rearX * k} 1200) scale(${k})`}><Motorcycle variant={v} frame={f} /></g>
    </Page>
  );
};

/** every standing arm pose on one of the new riders (working view: proves the new helmets and jacket cut hold up) */
const POSES: ArmPose[] = ['idle', 'crossed', 'point', 'tap', 'thumbsUp', 'shrug', 'facepalm', 'handsOnHips', 'wave', 'watch', 'watchTap', 'phone', 'clipboard', 'camera', 'bottle', 'cigarette', 'lighter', 'scolded', 'scold', 'tool', 'laugh', 'slump', 'chai', 'table', 'tableLaugh', 'cone', 'calmDown', 'clap', 'assess', 'pointDown', 'stopL'];
const poses = (look: RiderLook): React.FC => () => {
  const f = useCurrentFrame();
  return (
    <Page bg="#CDD0D4">
      {POSES.map((p, i) => (
        <g key={p} transform={`translate(${90 + (i % 6) * 180} ${300 + Math.floor(i / 6) * 304})`}>
          <g transform="scale(1.24)"><RiderFront look={look} frame={f + 20} pose={p} tic={false} /></g>
          <text y={-276} textAnchor="middle" fontFamily={FONTS.post} fontWeight={700} fontSize={17} fill="#1F1F1F">{p}</text>
        </g>
      ))}
    </Page>
  );
};

export const ep08Previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'canceller', component: sheet(WHO.canceller), durationInFrames: 120},
  {id: 'scientist', component: sheet(WHO.scientist), durationInFrames: 120},
  {id: 'pending', component: sheet(WHO.pending), durationInFrames: 120},
  {id: 'lineup', component: Lineup, durationInFrames: 120},
  {id: 'bike-scrambler400x', component: big('scrambler400x'), durationInFrames: 1},
  {id: 'bike-guerrilla450', component: big('guerrilla450'), durationInFrames: 1},
  {id: 'bike-rtr310', component: big('rtr310'), durationInFrames: 1},
  {id: 'poses-canceller', component: poses(CANCELLER), durationInFrames: 60},
  {id: 'poses-scientist', component: poses(SCIENTIST), durationInFrames: 60},
  {id: 'poses-pending', component: poses(PENDING), durationInFrames: 60},
];
