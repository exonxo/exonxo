import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FONTS} from '../brand/tokens';
import {MotoRider} from '../components/moto/Motorcycle';
import {BIKE, BikeVariant} from '../components/moto/geometry';
import {MotoTopDown} from '../components/moto/MotoTopDown';
import {CAPTAIN, CHAPRII, CREATOR, LATIF, NOMAD, PLAN} from '../components/characters/looks';
import type {RiderLook} from '../components/characters/looks';
import {RiderRear} from '../components/signals/RiderRear';

/** Dev previews for the Ep02 "bikes2" workstream; each entry becomes composition "dev-bikes2-<id>" (1080x1920, 30 fps). */

type Entry = {v: BikeVariant; look: RiderLook; livery?: string; name: string};
/** Ep02 cast in story order with their bikes + liveries (mirrors EP02_CAST in characters/looks.ts). */
const CAST: Entry[] = [
  {v: 'ronin', look: CAPTAIN, name: 'CAPTAIN · RONIN 225'},
  {v: 'cb350rs', look: LATIF, name: 'LATIF · CB350RS'},
  {v: 'r15', look: CHAPRII, name: 'CHAPRII · R15 V4'},
  {v: 'himalayan', look: CREATOR, livery: 'hanle-black', name: 'CREATOR · HIMALAYAN 450'},
  {v: 'classic', look: PLAN, livery: 'halcyon-green', name: 'PLAN · CLASSIC 350'},
  {v: 'xpulse210', look: NOMAD, name: 'NOMAD · XPULSE 210'},
];

const Stage: React.FC<{children: React.ReactNode; ground?: number[]}> = ({children, ground = []}) => (
  <AbsoluteFill style={{background: 'linear-gradient(#BFD6EC 0%, #E4ECF2 60%, #E9E8E4 100%)'}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      {ground.map((y) => (
        <rect key={y} x={0} y={y} width={1080} height={6} fill="#2C2E33" opacity={0.85} />
      ))}
      {children}
    </svg>
  </AbsoluteFill>
);

const Tag: React.FC<{x: number; y: number; t: string; s?: number}> = ({x, y, t, s = 24}) => (
  <text x={x} y={y} fontFamily={FONTS.mono} fontWeight={700} fontSize={s} fill={COLORS.ink}>
    {t}
  </text>
);

/** 2 × 3 grid of the six Ep02 bikes (with or without riders) at 2.3 px/cm. */
const grid = (riders: boolean): React.FC => () => {
  const frame = useCurrentFrame();
  const s = 2.3;
  const rows = [560, 1140, 1720];
  return (
    <Stage ground={rows}>
      {CAST.map((c, i) => {
        const col = i % 2;
        const gy = rows[Math.floor(i / 2)];
        const spec = BIKE[c.v];
        const cx = col === 0 ? 270 : 810;
        const x0 = cx - ((spec.rearX + spec.frontX) / 2) * s;
        return (
          <g key={c.v}>
            <Tag x={cx - 250} y={gy - 470} t={c.name} s={22} />
            <g transform={`translate(${x0} ${gy}) scale(${s})`}>
              <MotoRider variant={c.v} livery={c.livery} look={riders ? c.look : null} frame={frame} speed={0} />
            </g>
          </g>
        );
      })}
    </Stage>
  );
};

/** One bike, big (4.4 px/cm, rear axle at a fixed screen point so stills can be compared with photos). */
export const CLOSE_PX_PER_CM = 4.4;
export const closeOrigin = (v: BikeVariant): [number, number] => {
  const spec = BIKE[v];
  return [540 - ((spec.rearX + spec.frontX) / 2) * CLOSE_PX_PER_CM, 1250];
};
const close = (v: BikeVariant, look: RiderLook | null, livery?: string, speed = 0): React.FC => () => {
  const frame = useCurrentFrame();
  const [x, y] = closeOrigin(v);
  return (
    <Stage ground={[y]}>
      <Tag x={60} y={300} t={`${v}${livery ? ' · ' + livery : ''}  wb ${BIKE[v].wheelbase}  len ${BIKE[v].length.toFixed(0)}`} />
      <g transform={`translate(${x} ${y}) scale(${CLOSE_PX_PER_CM})`}>
        <MotoRider variant={v} livery={livery} look={look} frame={frame} speed={speed} motionBlur={speed > 0} indicator={look ? null : 'right'} brakeLight={!look} />
      </g>
    </Stage>
  );
};

/** Livery comparison: default vs named scheme, stacked. */
const liveries: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 2.6;
  const rows: [BikeVariant, string | undefined][] = [
    ['ronin', undefined],
    ['ronin', 'high-fender'],
    ['classic', undefined],
    ['classic', 'halcyon-green'],
    ['himalayan', undefined],
    ['himalayan', 'hanle-black'],
  ];
  const ys = [560, 1140, 1720];
  return (
    <Stage ground={ys}>
      {rows.map(([v, l], i) => {
        const spec = BIKE[v];
        const cx = i % 2 === 0 ? 270 : 810;
        const gy = ys[Math.floor(i / 2)];
        return (
          <g key={i}>
            <Tag x={cx - 240} y={gy - 380} t={`${v} · ${l ?? 'default'}`} s={22} />
            <g transform={`translate(${cx - ((spec.rearX + spec.frontX) / 2) * s} ${gy}) scale(${s})`}>
              <MotoRider variant={v} livery={l} look={null} frame={frame} />
            </g>
          </g>
        );
      })}
    </Stage>
  );
};

/** Chase-cam: the Chaprii's R15 from behind (+ the Captain's Ronin for comparison). */
const rear: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage ground={[1000, 1780]}>
      <Tag x={60} y={240} t="R15 rear34 · CHAPRII" />
      <g transform="translate(560 1000) scale(3.6)">
        <RiderRear frame={frame} pose="grip" look={CHAPRII} bike="r15" />
      </g>
      <Tag x={60} y={1100} t="R15 rear · brake" />
      <g transform="translate(300 1780) scale(3.4)">
        <RiderRear frame={frame} pose="grip" look={CHAPRII} bike="r15" view="rear" brake />
      </g>
      <Tag x={600} y={1100} t="R15 riderless" />
      <g transform="translate(820 1780) scale(3.4)">
        <RiderRear frame={frame} pose="grip" look={CHAPRII} bike="r15" rider={false} />
      </g>
    </Stage>
  );
};

const topdown: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage>
      {CAST.map((c, i) => (
        <g key={c.v} transform={`translate(${120 + i * 170} 700) scale(2)`}>
          <MotoTopDown variant={c.v} look={c.look} frame={frame} livery={c.livery} />
        </g>
      ))}
      {CAST.map((c, i) => (
        <g key={c.v + 'n'} transform={`translate(${120 + i * 170} 1300) scale(2)`}>
          <MotoTopDown variant={c.v} look={null} frame={frame} livery={c.livery} />
        </g>
      ))}
    </Stage>
  );
};

export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'lineup', component: grid(true), durationInFrames: 30},
  {id: 'norider', component: grid(false), durationInFrames: 30},
  {id: 'liveries', component: liveries, durationInFrames: 30},
  {id: 'r15-rear', component: rear, durationInFrames: 60},
  {id: 'topdown', component: topdown, durationInFrames: 30},
  ...CAST.flatMap((c) => [
    {id: `close-${c.v}`, component: close(c.v, null, c.livery), durationInFrames: 30},
    {id: `close-${c.v}-rider`, component: close(c.v, c.look, c.livery), durationInFrames: 30},
  ]),
  {id: 'close-r15-speed', component: close('r15', CHAPRII, undefined, 80), durationInFrames: 30},
];
