import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FONTS} from '../brand/tokens';
import {CAPTAIN} from '../components/characters/looks';
import {MotoRider, Motorcycle} from '../components/moto/Motorcycle';
import {BIKE} from '../components/moto/geometry';
import {MotoTopDown} from '../components/moto/MotoTopDown';
import {POSE_HEAD_TILT, seatedRelaxed, standing} from '../components/moto/poses';
import {RiderRear} from '../components/signals/RiderRear';

/**
 * Dev previews for the Captain's Ronin v3 (redrawn from the client's photos of the real bike).
 * Each entry becomes composition "dev-ronin3-<id>" (1080×1920, 30 fps).
 */
const SKY = 'linear-gradient(#BFD6EC 0%, #E4ECF2 60%, #E9E8E4 100%)';
const S = BIKE.ronin;
const MID = (S.rearX + S.frontX) / 2;

const Stage: React.FC<{children: React.ReactNode; ground?: number[]; bg?: string}> = ({children, ground = [], bg = SKY}) => (
  <AbsoluteFill style={{background: bg}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <defs>
        {/* everything → flat black, alpha kept: the silhouette test */}
        <filter id="ronin3-sil" x="-20%" y="-20%" width="140%" height="140%">
          <feColorMatrix type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.05  0 0 0 0 0.06  0 0 0 1 0" />
        </filter>
      </defs>
      {ground.map((y) => (
        <rect key={y} x={0} y={y} width={1080} height={6} fill="#2C2E33" opacity={0.85} />
      ))}
      {children}
    </svg>
  </AbsoluteFill>
);

const Tag: React.FC<{x: number; y: number; t: string; s?: number; c?: string; a?: 'start' | 'middle' | 'end'}> = ({x, y, t, s = 24, c = COLORS.ink, a = 'start'}) => (
  <text x={x} y={y} fontFamily={FONTS.mono} fontWeight={700} fontSize={s} fill={c} textAnchor={a}>
    {t}
  </text>
);

/** bike placed so its length is centred on cx, ground at gy, at k px/cm */
const at = (cx: number, gy: number, k: number) => `translate(${cx - MID * k} ${gy}) scale(${k})`;

/** Big side view, same placement as dev-bikes2-close-ronin (4.4 px/cm, rear axle fixed) for photo overlays. */
const side = (livery?: string, lit = false): React.FC => () => {
  const frame = useCurrentFrame();
  return (
    <Stage ground={[1250]}>
      <Tag x={60} y={300} t={`ronin v3 · ${livery ?? 'default'}`} />
      <g transform={at(540, 1250, 4.4)}>
        <Motorcycle variant="ronin" livery={livery} frame={frame} headlight={lit} indicator={lit ? 'right' : null} brakeLight={lit} />
      </g>
    </Stage>
  );
};

/** default vs stock, the size it has in the video (~300 px long), and the solid silhouette. */
const Liveries: React.FC = () => {
  const frame = useCurrentFrame();
  const rows: [string | undefined, string][] = [
    [undefined, 'default (= high-fender): the real bike'],
    ['stock', 'stock: low fender, no guard / backrest'],
  ];
  return (
    <Stage ground={[560, 1080, 1480, 1860]}>
      {rows.map(([l, name], i) => (
        <g key={i}>
          <Tag x={60} y={50 + i * 560} t={name} s={22} />
          <g transform={at(540, 560 + i * 520, 4)}>
            <Motorcycle variant="ronin" livery={l} frame={frame} headlight={false} />
          </g>
        </g>
      ))}
      <Tag x={60} y={1180} t="video size (~300 px) + silhouette" s={22} />
      {[undefined, 'stock'].map((l, i) => (
        <g key={i}>
          <g transform={at(200 + i * 340, 1480, 300 / S.length)}>
            <Motorcycle variant="ronin" livery={l} frame={frame} headlight={false} />
          </g>
          <g transform={at(200 + i * 340, 1860, 300 / S.length)} filter="url(#ronin3-sil)">
            <Motorcycle variant="ronin" livery={l} frame={frame} headlight={false} shadow={false} />
          </g>
        </g>
      ))}
      <g transform={at(880, 1480, 300 / S.length)}>
        <MotoRider variant="ronin" look={CAPTAIN} frame={frame} headlight={false} />
      </g>
      <g transform={at(880, 1860, 300 / S.length)} filter="url(#ronin3-sil)">
        <MotoRider variant="ronin" look={CAPTAIN} frame={frame} headlight={false} shadow={false} />
      </g>
    </Stage>
  );
};

/** Rider clearance: seated, standing on the pegs, fork fully compressed, wheels turning. */
const Rider: React.FC = () => {
  const frame = useCurrentFrame();
  const k = 2.5;
  const cells: {name: string; node: React.ReactNode}[] = [
    {name: 'SEATED', node: <MotoRider variant="ronin" look={CAPTAIN} frame={frame} pose={seatedRelaxed('ronin')} headTilt={POSE_HEAD_TILT.seatedRelaxed} />},
    {name: 'STANDING ON THE PEGS', node: <MotoRider variant="ronin" look={CAPTAIN} frame={frame} pose={standing('ronin')} headTilt={POSE_HEAD_TILT.standing} />},
    {name: 'FORK COMPRESSED (bob +9 cm)', node: <Motorcycle variant="ronin" frame={frame} bob={9} headlight={false} />},
    {name: 'ROLLING 25 km/h (rim tape turns)', node: <MotoRider variant="ronin" look={CAPTAIN} frame={frame} speed={25} motionBlur />},
  ];
  return (
    <Stage ground={[820, 1740]}>
      {cells.map((c, i) => {
        const cx = 275 + (i % 2) * 530;
        const gy = 820 + Math.floor(i / 2) * 920;
        return (
          <g key={c.name}>
            <Tag x={cx} y={gy - 560} t={c.name} s={22} a="middle" />
            <g transform={at(cx, gy, k)}>{c.node}</g>
          </g>
        );
      })}
    </Stage>
  );
};

/** Wheels only, big: rim tape / spokes / petal disc while turning slowly. */
const Spin: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage ground={[700, 1500]}>
      <Tag x={60} y={200} t="6 km/h, no blur" s={22} />
      <g transform={at(540, 700, 4.6)}>
        <Motorcycle variant="ronin" frame={frame} speed={6} headlight={false} />
      </g>
      <Tag x={60} y={1000} t="60 km/h, motion blur" s={22} />
      <g transform={at(540, 1500, 4.6)}>
        <Motorcycle variant="ronin" frame={frame} speed={60} motionBlur headlight={false} />
      </g>
    </Stage>
  );
};

/** Rear view through the Cam: riderless + with the Captain, 3/4 and square-on. */
const Rear: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage bg="#C7CBD1" ground={[940, 1840]}>
      <Tag x={40} y={70} t="rear34 · bike only" s={22} />
      <g transform="translate(300 940) scale(4.6)">
        <RiderRear frame={frame} pose="grip" rider={false} ride={false} />
      </g>
      <Tag x={580} y={70} t="rear · bike only · brake" s={22} />
      <g transform="translate(810 940) scale(4.6)">
        <RiderRear frame={frame} pose="grip" view="rear" rider={false} ride={false} brake />
      </g>
      <Tag x={40} y={1010} t="rear34 · Captain" s={22} />
      <g transform="translate(300 1840) scale(4.3)">
        <RiderRear frame={frame} pose="grip" />
      </g>
      <Tag x={580} y={1010} t="rear34 · signalling" s={22} />
      <g transform="translate(830 1840) scale(4.3)">
        <RiderRear frame={frame} pose="stopFist" brake />
      </g>
    </Stage>
  );
};

/** One big riderless rear 3/4 (for comparing against the rear photos). */
const RearBig: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage bg="#C7CBD1" ground={[1640]}>
      <Tag x={40} y={90} t="rear34 · bike only" s={22} />
      <g transform="translate(600 1640) scale(8.4)">
        <RiderRear frame={frame} pose="grip" rider={false} ride={false} />
      </g>
    </Stage>
  );
};

const Top: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage>
      <Tag x={60} y={150} t="top-down · default / with Captain / stock" s={22} />
      <g transform="translate(200 620) scale(3.6)">
        <MotoTopDown variant="ronin" look={null} frame={frame} headlight={false} />
      </g>
      <g transform="translate(540 620) scale(3.6)">
        <MotoTopDown variant="ronin" look={CAPTAIN} frame={frame} headlight={false} />
      </g>
      <g transform="translate(880 620) scale(3.6)">
        <MotoTopDown variant="ronin" look={null} frame={frame} livery="stock" headlight={false} />
      </g>
      <Tag x={60} y={1180} t="diagram size (1.2 px/cm)" s={22} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${200 + i * 220} 1500) scale(1.2)`}>
          <MotoTopDown variant="ronin" look={i % 2 ? CAPTAIN : null} frame={frame} brakeLight={i > 1} indicator={i === 3 ? 'left' : null} />
        </g>
      ))}
    </Stage>
  );
};

/** Client sheet (the "before" inset is pasted in afterwards from the pre-redraw render). */
const Sheet: React.FC = () => {
  const frame = 12;
  const card = (x: number, y: number, w: number, h: number, title: string) => (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={18} fill="#EEF1F4" stroke="#C9CED6" strokeWidth={2} />
      <text x={x + 22} y={y + 38} fontFamily={FONTS.mono} fontWeight={700} fontSize={20} fill="#5B6470" letterSpacing={1.5}>
        {title}
      </text>
    </g>
  );
  const call = (x: number, y: number, tx: number, ty: number, t: string, a: 'start' | 'end' = 'start') => (
    <g>
      <path d={`M${x} ${y} L${tx} ${ty}`} stroke={COLORS.red} strokeWidth={2} strokeLinecap="round" />
      <circle cx={x} cy={y} r={5} fill={COLORS.red} />
      <text x={tx + (a === 'start' ? 8 : -8)} y={ty + 6} fontFamily={FONTS.mono} fontWeight={700} fontSize={17} fill={COLORS.ink} textAnchor={a}>
        {t}
      </text>
    </g>
  );
  // main side view: 4.1 px/cm, ground at y = 800
  const k = 4.1;
  const ox = 540 - MID * k;
  const gy = 800;
  const P = (x: number, y: number): [number, number] => [ox + x * k, gy + y * k];
  return (
    <AbsoluteFill style={{background: '#DDE3EA'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <text x={40} y={64} fontFamily={FONTS.mono} fontWeight={700} fontSize={34} fill={COLORS.ink}>
          THE CAPTAIN&apos;S RONIN · v3
        </text>
        <text x={40} y={98} fontFamily={FONTS.mono} fontWeight={700} fontSize={18} fill="#5B6470">
          redrawn from the photos of the real bike · no brand marks · plate blank
        </text>

        {card(24, 120, 1032, 740, 'SIDE')}
        <rect x={24} y={gy} width={1032} height={5} fill="#2C2E33" opacity={0.8} />
        <g transform={`translate(${ox} ${gy}) scale(${k})`}>
          <Motorcycle variant="ronin" frame={frame} headlight={false} />
        </g>
        {call(...P(146, -74.6), 890, 380, 'high fender')}
        {call(...P(-19, -99), 60, 250, 'backrest')}
        {call(...P(-33, -88.4), 40, 330, 'plate')}
        {call(...P(100, -108), 770, 240, 'bar pad')}
        {call(...P(102, -60), 610, 832, 'engine guard')}
        {call(...P(8, -30), 150, 832, 'short carbon can')}
        {call(...P(-33, -62), 40, 610, 'tail tidy')}
        {call(...P(62, -86), 430, 220, 'knee pad')}

        {card(24, 880, 506, 520, 'REAR')}
        <rect x={24} y={1356} width={506} height={4} fill="#2C2E33" opacity={0.8} />
        <g transform="translate(300 1356) scale(3.05)">
          <RiderRear frame={frame} pose="grip" rider={false} ride={false} brake />
        </g>

        {card(550, 880, 506, 520, 'WITH THE CAPTAIN')}
        <rect x={550} y={1356} width={506} height={4} fill="#2C2E33" opacity={0.8} />
        <g transform={at(800, 1356, 2.28)}>
          <MotoRider variant="ronin" look={CAPTAIN} frame={frame} headlight={false} />
        </g>

        {card(24, 1420, 330, 476, 'TOP')}
        <g transform="translate(189 1690) rotate(90) scale(1.5)">
          <MotoTopDown variant="ronin" look={null} frame={frame} headlight={false} />
        </g>

        {card(374, 1420, 330, 476, 'RIDING')}
        <rect x={374} y={1870} width={330} height={4} fill="#2C2E33" opacity={0.8} />
        <g transform="translate(560 1870) scale(1.95)">
          <RiderRear frame={frame} pose="grip" ride={false} />
        </g>

        {card(724, 1420, 332, 476, 'BEFORE (v2)')}
      </svg>
    </AbsoluteFill>
  );
};

export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'side', component: side(), durationInFrames: 30},
  {id: 'side-lit', component: side(undefined, true), durationInFrames: 30},
  {id: 'side-stock', component: side('stock'), durationInFrames: 30},
  {id: 'side-alias', component: side('high-fender'), durationInFrames: 30},
  {id: 'liveries', component: Liveries, durationInFrames: 30},
  {id: 'rider', component: Rider, durationInFrames: 60},
  {id: 'spin', component: Spin, durationInFrames: 60},
  {id: 'rear', component: Rear, durationInFrames: 60},
  {id: 'rear-big', component: RearBig, durationInFrames: 30},
  {id: 'topdown', component: Top, durationInFrames: 30},
  {id: 'sheet', component: Sheet, durationInFrames: 1},
];
