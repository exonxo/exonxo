import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, POST} from '../../../brand/tokens';
import {CAPTAIN, CHAPRII, CREATOR, LATIF, PENDING, PLAN, PRIYA, PRIYA_NEONS, PRIYA_PANTS, PriyaPants, RiderLook, priyaLook} from '../../characters/looks';
import {ArmPose, RiderFront, SEATED, SeatedFront} from '../../characters/RiderFront';
import {HelmetFrontV3} from '../../characters/v3';
import {PriyaGloveDetail, PriyaStandRear} from '../../characters/v3/Ep09PriyaStand';
import {HelmetSideV3} from '../../characters/v3ride/HelmetSideV3';
import {PriyaBootSide} from '../../characters/v3ride/Ep09PriyaSide';
import {RiderSideV3} from '../../characters/v3ride/RiderSideV3';
import {HydrationPack} from '../../props/ep09/HydrationPack';
import {HelmetRear} from '../../signals/HelmetRear';
import {RiderRear} from '../../signals/RiderRear';
import {BIKE, LIVERIES} from '../geometry';
import {useSafeId} from '../ink';
import {MotoRider} from '../Motorcycle';
import {MotoTopDown} from '../MotoTopDown';

/**
 * Episode 9 design sheets for Dharma Priya, all live components ("dev-ep09-<id>"):
 *   priya           standing front / side / rear, helmet close-ups, glove, boot and backpack call-outs
 *   priya-ride      on the R15: side, rear and top views
 *   priya-colours   the colourways: neon and pants print are one token each (looks.ts PRIYA_NEON / PRIYA_PANTS_KIND)
 *   priya-lineup    beside the regulars, in colour and as silhouettes, plus the helmet check against Pending's
 *   priya-poses     every arm pose of the front rig, and seated at the table (clipping check)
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
      <path d={`M0 ${h - 36} H${label.length * 13.4 + 30} V${h} H14 A14 14 0 0 1 0 ${h - 14} Z`} fill={POST.charcoal} />
      <text x={14} y={h - 10} fontFamily={FONTS.post} fontWeight={700} fontSize={19} letterSpacing={0.6} fill={COLORS.white}>{label}</text>
    </g>
  );
};
const Page: React.FC<{children: React.ReactNode; bg?: string; title?: string}> = ({children, bg = POST.charcoal, title}) => (
  <AbsoluteFill style={{background: bg}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      {title ? <text x={72} y={66} fontFamily={FONTS.post} fontWeight={700} fontSize={30} letterSpacing={1.2} fill={bg === POST.charcoal ? COLORS.white : POST.charcoal}>{title}</text> : null}
      {children}
    </svg>
  </AbsoluteFill>
);

/** The pink livery is painted separately: use it as soon as the R15 has one. */
const R15_LIVERY = (LIVERIES.r15 as readonly string[]).includes('pink') ? 'pink' : undefined;

type P2 = [number, number];
/**
 * Standing in profile, drawn with the riding side rig so every garment detail is the real one. The pose is
 * solved for her front-rig proportions (hip, shoulder and helmet heights of skelOf(PRIYA)); the far leg and
 * arm are a second pass, half a step ahead and toned down.
 */
const STAND: {hip: P2; shoulder: P2; head: P2; elbow: P2; hand: P2; knee: P2; foot: P2} = {hip: [0, -87.5], shoulder: [-6.96, -137], head: [-7.92, -164.1], elbow: [-7.9, -109.2], hand: [2, -86], knee: [0.5, -49.5], foot: [8, -6]};
export const PriyaStandSide: React.FC<{look: RiderLook; frame: number}> = ({look, frame}) => {
  const id = useSafeId();
  return (
    <g>
      <defs>
        <filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0.74 0 0 0 0  0 0.76 0 0 0  0 0 0.84 0 0.012  0 0 0 1 0" />
        </filter>
      </defs>
      <g filter={`url(#${id})`} transform="translate(6.5 0)">
        <RiderSideV3 look={look} pose={STAND} frame={frame} part="near" idle={0} helmetScale={1.05} headTilt={-2} />
      </g>
      <RiderSideV3 look={look} pose={STAND} frame={frame} idle={0} helmetScale={1.05} headTilt={-2} />
    </g>
  );
};

const Sheet: React.FC = () => {
  const f = useCurrentFrame();
  const K = 3.75;
  return (
    <Page title="DHARMA PRIYA · EP09 CHARACTER SHEET">
      <Card x={72} y={96} w={304} h={760} label="FRONT" ground={690}>
        <g transform={`translate(152 706) scale(${K})`}><RiderFront look={PRIYA} frame={f} pose="idle" tic={false} /></g>
      </Card>
      <Card x={388} y={96} w={304} h={760} label="SIDE" ground={690}>
        <g transform={`translate(146 694) scale(${K})`}><PriyaStandSide look={PRIYA} frame={f} /></g>
      </Card>
      <Card x={704} y={96} w={304} h={760} label="REAR" ground={690}>
        <g transform={`translate(152 706) scale(${K})`}><PriyaStandRear look={PRIYA} /></g>
      </Card>
      <Card x={72} y={868} w={228} h={290} label="HELMET FRONT">
        <g transform="translate(114 128) scale(5.6)"><HelmetFrontV3 look={PRIYA} frame={f} /></g>
      </Card>
      <Card x={308} y={868} w={228} h={290} label="THREE-QUARTER">
        <g transform="translate(114 128) scale(5.6)"><HelmetFrontV3 look={PRIYA} frame={f} turn={0.62} pitch={0.06} /></g>
      </Card>
      <Card x={544} y={868} w={228} h={290} label="HELMET SIDE">
        <g transform="translate(108 128) scale(5.6)"><HelmetSideV3 look={PRIYA} frame={f} /></g>
      </Card>
      <Card x={780} y={868} w={228} h={290} label="HELMET REAR">
        <g transform="translate(114 128) scale(5.6)"><HelmetRear look={PRIYA} /></g>
      </Card>
      <Card x={72} y={1170} w={228} h={650} label="GLOVE">
        <g transform="translate(140 300) scale(9.6)"><PriyaGloveDetail look={PRIYA} /></g>
      </Card>
      <Card x={308} y={1170} w={300} h={650} label="BOOT" ground={560}>
        <g transform="translate(172 508) scale(8.6)"><PriyaBootSide look={PRIYA} foot={[0, 0]} knee={[-8.6, -48]} /></g>
      </Card>
      <Card x={616} y={1170} w={392} h={650} label="HYDRATION PACK">
        <g transform="translate(196 172) scale(6.2)"><HydrationPack straps /></g>
        <g transform="translate(196 452) scale(6.2)"><HydrationPack view="harness" /></g>
      </Card>
    </Page>
  );
};

const Ride: React.FC = () => {
  const f = useCurrentFrame();
  const s = BIKE.r15;
  const k = 4.3;
  return (
    <Page title="DHARMA PRIYA · ON THE R15">
      <Card x={72} y={96} w={936} h={830} label="RIDING SIDE" ground={742}>
        <g transform={`translate(${468 - (s.rearX + s.length / 2) * k} 770) scale(${k})`}><MotoRider variant="r15" look={PRIYA} frame={f} livery={R15_LIVERY} /></g>
      </Card>
      <Card x={72} y={938} w={520} h={880} label="RIDING REAR" ground={800}>
        <g transform="translate(260 824) scale(4)"><RiderRear frame={f} pose="grip" look={PRIYA} bike="r15" view="rear" /></g>
      </Card>
      <Card x={604} y={938} w={404} h={880} label="TOP">
        <g transform="translate(202 430) scale(3.4)"><MotoTopDown variant="r15" look={PRIYA} frame={f} livery={R15_LIVERY} /></g>
      </Card>
    </Page>
  );
};

const WAYS: {name: string; note: string; neon: string; pants: PriyaPants}[] = [
  {name: 'A · LIME + TIGER', note: 'DEFAULT · WRITTEN BRIEF', neon: PRIYA_NEONS.lime, pants: 'tiger'},
  {name: 'B · LIME + LEOPARD', note: 'AS IN THE REFERENCE GEAR', neon: PRIYA_NEONS.lime, pants: 'leopard'},
  {name: 'C · LIME + DARK TIGER', note: 'QUIETER OPTION', neon: PRIYA_NEONS.lime, pants: 'darkTiger'},
  {name: 'D · PINK + TIGER', note: 'NEON MATCHED TO THE BIKE', neon: PRIYA_NEONS.pink, pants: 'tiger'},
];
const Colours: React.FC = () => {
  const f = useCurrentFrame();
  const s = BIKE.r15;
  return (
    <Page title="DHARMA PRIYA · COLOURWAYS">
      {WAYS.map((w, i) => {
        const look = priyaLook({neon: w.neon, pants: w.pants});
        const pt = PRIYA_PANTS[w.pants];
        return (
          <Card key={w.name} x={72 + (i % 2) * 474} y={96 + Math.floor(i / 2) * 866} w={462} h={854} label={w.name} ground={690}>
            <g transform="translate(136 706) scale(3.6)"><RiderFront look={look} frame={f} pose="idle" tic={false} /></g>
            <g transform="translate(352 150) scale(5.2)"><HelmetSideV3 look={look} frame={f} /></g>
            <g transform={`translate(${352 - (s.rearX + s.length / 2) * 1.02} 500) scale(1.02)`}><MotoRider variant="r15" look={look} frame={f} livery={R15_LIVERY} /></g>
            {[w.neon, pt.base, pt.stripe].map((c, n) => (
              <rect key={n} x={270 + n * 56} y={560} width={48} height={48} rx={8} fill={c} stroke={COLORS.ink} strokeWidth={3} />
            ))}
            <text x={20} y={36} fontFamily={FONTS.post} fontWeight={700} fontSize={17} letterSpacing={0.5} fill={POST.charcoal}>{w.note}</text>
          </Card>
        );
      })}
    </Page>
  );
};

const ROW: {look: RiderLook; name: string}[] = [
  {look: CAPTAIN, name: 'CAPTAIN'},
  {look: CHAPRII, name: 'R15 GUY'},
  {look: PRIYA, name: 'PRIYA'},
  {look: CREATOR, name: 'CREATOR'},
  {look: LATIF, name: 'LATE LATIF'},
  {look: PLAN, name: 'CLASSIC GUY'},
];
const XS = [100, 276, 452, 628, 804, 980];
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
      <rect y={540} width={1080} height={56} fill="#B4B8BE" />
      <rect y={1108} width={1080} height={56} fill="#B4B8BE" />
      <rect y={1840} width={1080} height={80} fill="#B4B8BE" />
      {ROW.map((r, i) => (
        <g key={r.look.id}>
          <g transform={`translate(${XS[i]} 562) scale(${K})`}><RiderFront look={r.look} frame={f + i * 7} pose="idle" tic={false} /></g>
          <text x={XS[i]} y={628} textAnchor="middle" fontFamily={FONTS.post} fontWeight={700} fontSize={20} letterSpacing={0.6} fill={POST.charcoal}>{r.name}</text>
          <g filter={`url(#${id})`}><g transform={`translate(${XS[i]} 1130) scale(${K * 0.94})`}><RiderFront look={r.look} frame={f + i * 7} pose="idle" tic={false} contactShadow={false} /></g></g>
        </g>
      ))}
      {/* the other neon helmet in the cast: hers must never be mistaken for his */}
      <text x={72} y={1216} fontFamily={FONTS.post} fontWeight={700} fontSize={20} letterSpacing={0.6} fill={POST.charcoal}>HELMET CHECK · PRIYA / PERMISSION PENDING</text>
      {[PRIYA, PENDING].map((look, i) => (
        <g key={look.id} transform={`translate(${60 + i * 500} 1240)`}>
          <g transform="translate(84 92) scale(4.4)"><HelmetFrontV3 look={look} frame={f} /></g>
          <g transform="translate(262 92) scale(4.4)"><HelmetSideV3 look={look} frame={f} /></g>
          <g filter={`url(#${id})`}><g transform="translate(84 250) scale(2.6)"><HelmetFrontV3 look={look} frame={f} /></g></g>
          <g filter={`url(#${id})`}><g transform="translate(262 250) scale(2.6)"><HelmetSideV3 look={look} frame={f} /></g></g>
          <g transform="translate(410 596) scale(1.52)"><RiderFront look={look} frame={f} pose="idle" tic={false} /></g>
        </g>
      ))}
      <g transform="translate(240 1836) scale(1.52)"><PriyaStandRear look={PRIYA} /></g>
      <g transform="translate(100 1836) scale(1.52)"><PriyaStandSide look={PRIYA} frame={f} /></g>
    </Page>
  );
};

const POSES: ArmPose[] = ['idle', 'crossed', 'point', 'tap', 'thumbsUp', 'shrug', 'facepalm', 'handsOnHips', 'wave', 'watch', 'watchTap', 'phone', 'clipboard', 'camera', 'bottle', 'cigarette', 'lighter', 'scolded', 'scold', 'tool', 'laugh', 'slump', 'chai', 'table', 'tableLaugh', 'cone', 'calmDown', 'clap', 'assess', 'pointDown', 'stopL'];
const Poses: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Page bg="#CDD0D4">
      {POSES.map((p, i) => (
        <g key={p} transform={`translate(${90 + (i % 6) * 180} ${300 + Math.floor(i / 6) * 304})`}>
          <g transform="scale(1.24)"><RiderFront look={PRIYA} frame={f + 20} pose={p} tic={false} /></g>
          <text y={-276} textAnchor="middle" fontFamily={FONTS.post} fontWeight={700} fontSize={17} fill="#1F1F1F">{p}</text>
        </g>
      ))}
      {/* seated at the table, and the idle with its tics running (weight shift, the amused tilt) */}
      {(['table', 'chai'] as const).map((p, i) => (
        <g key={p} transform={`translate(${330 + i * 190} 1830) scale(1.3)`}><SeatedFront look={PRIYA} frame={f} pose={p} /></g>
      ))}
      <rect x={240} y={1830 + SEATED.tableY * 1.3} width={380} height={12} fill="#6E5234" stroke={COLORS.ink} strokeWidth={2} />
      {[0, 50, 100].map((t, i) => (
        <g key={t} transform={`translate(${720 + i * 130} 1830) scale(1.3)`}><RiderFront look={PRIYA} frame={t} pose="idle" /></g>
      ))}
    </Page>
  );
};

export const ep09Previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'priya', component: Sheet, durationInFrames: 120},
  {id: 'priya-ride', component: Ride, durationInFrames: 120},
  {id: 'priya-colours', component: Colours, durationInFrames: 120},
  {id: 'priya-lineup', component: Lineup, durationInFrames: 120},
  {id: 'priya-poses', component: Poses, durationInFrames: 320},
];
