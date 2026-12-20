import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FONTS} from '../brand/tokens';
import {Motorcycle, MotoRider} from '../components/moto/Motorcycle';
import {BRO, CAPTAIN, RIDER_ADV, RIDER_CLASSIC, RIDER_SPEED, RIDER_TOUR, RIDER_XTREME} from '../components/characters/looks';
import type {RiderLook} from '../components/characters/looks';
import {BIKE, BikeVariant, CREW_VARIANTS} from '../components/moto/geometry';
import {MotoTopDown} from '../components/moto/MotoTopDown';

const VARIANTS: BikeVariant[] = ['ronin', 'sport', 'adventure', 'tourer'];

const Paper: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: COLORS.paper}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      {children}
    </svg>
  </AbsoluteFill>
);

const Tag: React.FC<{x: number; y: number; t: string}> = ({x, y, t}) => (
  <text x={x} y={y} fontFamily={FONTS.mono} fontWeight={700} fontSize={26} fill={COLORS.ink}>
    {t}
  </text>
);

/** All four bikes, riderless, stacked. */
const Side: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 2.75;
  return (
    <Paper>
      {VARIANTS.map((v, i) => {
        const gy = 470 + i * 455;
        const spec = BIKE[v];
        const x0 = 540 - ((spec.rearX + spec.frontX) / 2) * s;
        return (
          <g key={v}>
            <line x1={0} x2={1080} y1={gy} y2={gy} stroke={COLORS.ink} strokeWidth={2} opacity={0.25} />
            <Tag x={40} y={gy - 420} t={`${v.toUpperCase()}  wb ${spec.wheelbase}  len ${spec.length.toFixed(0)}`} />
            <g transform={`translate(${x0} ${gy}) scale(${s})`}>
              <Motorcycle variant={v} frame={frame} speed={0} indicator={i % 2 ? 'left' : 'right'} />
            </g>
          </g>
        );
      })}
    </Paper>
  );
};

const RoninClose: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 5.0;
  return (
    <Paper>
      <g transform={`translate(${540 - 64 * s} 1400) scale(${s})`}>
        <MotoRider variant="ronin" look={CAPTAIN} frame={frame} speed={0} indicator="right" />
      </g>
    </Paper>
  );
};

/** Black Ronin on a dark (#0D0D0D) background: checks the rim highlights carry the form. */
const RoninDark: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 4.4;
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <rect x={0} y={1300} width={1080} height={620} fill="#161618" />
        <g transform={`translate(${540 - 64 * s} 1300) scale(${s})`}>
          <MotoRider variant="ronin" look={CAPTAIN} frame={frame} speed={30} brakeLight indicator="left" />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

const RIDERS: [BikeVariant, RiderLook][] = [
  ['ronin', CAPTAIN],
  ['sport', BRO],
  ['adventure', RIDER_ADV],
  ['tourer', RIDER_TOUR],
];

/** All four with riders, rolling at 60 km/h (wheel spin, bob, blur, road scroll). */
const Riders: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 2.6;
  const speed = 60;
  const cmPerFrame = (speed * 100000) / 3600 / 30;
  const scroll = (frame * cmPerFrame * s) % 120;
  return (
    <Paper>
      {RIDERS.map(([v, look], i) => {
        const gy = 470 + i * 455;
        const spec = BIKE[v];
        const x0 = 540 - ((spec.rearX + spec.frontX) / 2) * s;
        return (
          <g key={v}>
            <rect x={0} y={gy} width={1080} height={26} fill={COLORS.asphalt} />
            {Array.from({length: 11}).map((_, k) => (
              <rect key={k} x={k * 120 - scroll} y={gy + 10} width={60} height={5} fill={COLORS.white} opacity={0.8} />
            ))}
            <g transform={`translate(${x0} ${gy}) scale(${s})`}>
              <MotoRider variant={v} look={look} frame={frame} speed={speed} motionBlur indicator={i === 2 ? 'left' : null} />
            </g>
          </g>
        );
      })}
    </Paper>
  );
};

const close = (v: BikeVariant, look: RiderLook | null = null): React.FC => () => {
  const frame = useCurrentFrame();
  const spec = BIKE[v];
  const s = 980 / spec.length;
  return (
    <Paper>
      <g transform={`translate(${540 - ((spec.rearX + spec.frontX) / 2) * s} 1300) scale(${s})`}>
        <MotoRider variant={v} look={look} frame={frame} speed={0} indicator="right" />
      </g>
    </Paper>
  );
};

/** Top-down: large (2.3 px/cm) for detail + a row at diagram scale (1.2 px/cm). */
const TopDown: React.FC = () => {
  const frame = useCurrentFrame();
  const big = 2.3;
  const small = 1.2;
  const ind: ('left' | 'right' | null)[] = ['right', 'left', null, 'right'];
  return (
    <Paper>
      <rect x={0} y={0} width={1080} height={1920} fill={COLORS.asphalt} opacity={0.12} />
      {RIDERS.map(([v, look], i) => (
        <g key={v} transform={`translate(${150 + i * 260} 560) scale(${big})`}>
          <MotoTopDown variant={v} look={look} frame={frame} indicator={ind[i]} brakeLight={i === 2} />
        </g>
      ))}
      {RIDERS.map(([v, look], i) => (
        <g key={v + 's'} transform={`translate(${200 + i * 220} 1250) scale(${small})`}>
          <MotoTopDown variant={v} look={look} frame={frame} indicator={ind[i]} brakeLight={i === 2} />
        </g>
      ))}
      {RIDERS.map(([v], i) => (
        <g key={v + 'n'} transform={`translate(${200 + i * 220} 1650) scale(${small})`}>
          <MotoTopDown variant={v} look={null} frame={frame} indicator={ind[i]} />
        </g>
      ))}
      {RIDERS.map(([v], i) => (
        <Tag key={v + 't'} x={90 + i * 260} y={260} t={v} />
      ))}
    </Paper>
  );
};

/** Crew bikes with their riders. */
const CREW: [BikeVariant, RiderLook][] = [
  ['himalayan', RIDER_ADV],
  ['ktm390adv', RIDER_TOUR],
  ['classic', RIDER_CLASSIC],
  ['xtreme125', RIDER_XTREME],
  ['speed400', RIDER_SPEED],
];
const ALL: BikeVariant[] = [...VARIANTS, ...CREW_VARIANTS];

/** All nine bikes, riderless, at ONE scale (2 columns), ground lines aligned per row. */
const Lineup: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 2.05;
  return (
    <Paper>
      {ALL.map((v, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const gy = 330 + row * 370;
        const spec = BIKE[v];
        const cx = col === 0 ? 270 : 810;
        const x0 = cx - ((spec.rearX + spec.frontX) / 2) * s;
        return (
          <g key={v}>
            {col === 0 ? <line x1={0} x2={1080} y1={gy} y2={gy} stroke={COLORS.ink} strokeWidth={2} opacity={0.25} /> : null}
            <text x={cx - 230} y={gy + 34} fontFamily={FONTS.mono} fontWeight={700} fontSize={20} fill={COLORS.ink}>
              {`${v}  wb ${spec.wheelbase}  len ${spec.length.toFixed(0)}  seat ${spec.seatH}`}
            </text>
            <g transform={`translate(${x0} ${gy}) scale(${s})`}>
              <Motorcycle variant={v} frame={frame} speed={0} />
            </g>
          </g>
        );
      })}
      {/* 1 m scale bar */}
      <rect x={760} y={1860} width={100 * s} height={8} fill={COLORS.ink} />
      <Tag x={760} y={1850} t="1 m" />
    </Paper>
  );
};

/** The five crew bikes with their riders seated (hands on grips, feet on pegs), rolling at 40 km/h. */
const CrewRiders: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 2.0;
  return (
    <Paper>
      {CREW.map(([v, look], i) => {
        const gy = 370 + i * 365;
        const spec = BIKE[v];
        const x0 = 540 - ((spec.rearX + spec.frontX) / 2) * s;
        return (
          <g key={v}>
            <rect x={0} y={gy} width={1080} height={20} fill={COLORS.asphalt} />
            <Tag x={40} y={gy - 280} t={v} />
            <g transform={`translate(${x0} ${gy}) scale(${s})`}>
              <MotoRider variant={v} look={look} frame={frame} speed={40} motionBlur indicator={i % 2 ? 'left' : 'right'} brakeLight={i % 2 === 0} />
            </g>
          </g>
        );
      })}
    </Paper>
  );
};

/** Top-down: crew bikes large with riders, then all nine at diagram scale. */
const CrewTopDown: React.FC = () => {
  const frame = useCurrentFrame();
  const all: [BikeVariant, RiderLook | null][] = [...RIDERS, ...CREW];
  return (
    <Paper>
      <rect x={0} y={0} width={1080} height={1920} fill={COLORS.asphalt} opacity={0.12} />
      {CREW.map(([v, look], i) => (
        <g key={v}>
          <Tag x={40 + i * 205} y={180} t={v} />
          <g transform={`translate(${110 + i * 205} 520) scale(2)`}>
            <MotoTopDown variant={v} look={look} frame={frame} indicator={i % 2 ? 'left' : null} brakeLight={i === 2} />
          </g>
        </g>
      ))}
      {all.map(([v, look], i) => (
        <g key={v + 's'} transform={`translate(${70 + i * 116} 1150) scale(1.2)`}>
          <MotoTopDown variant={v} look={look} frame={frame} />
        </g>
      ))}
      {all.map(([v], i) => (
        <g key={v + 'n'} transform={`translate(${70 + i * 116} 1600) scale(1.2)`}>
          <MotoTopDown variant={v} look={null} frame={frame} />
        </g>
      ))}
    </Paper>
  );
};

export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'side', component: Side, durationInFrames: 30},
  {id: 'ronin-closeup', component: RoninClose, durationInFrames: 30},
  {id: 'riders', component: Riders, durationInFrames: 60},
  {id: 'ronin-dark', component: RoninDark, durationInFrames: 30},
  {id: 'topdown', component: TopDown, durationInFrames: 60},
  {id: 'close-sport', component: close('sport'), durationInFrames: 30},
  {id: 'close-adventure', component: close('adventure'), durationInFrames: 30},
  {id: 'close-tourer', component: close('tourer'), durationInFrames: 30},
  {id: 'close-sport-bro', component: close('sport', BRO), durationInFrames: 30},
  {id: 'close-adventure-rider', component: close('adventure', RIDER_ADV), durationInFrames: 30},
  {id: 'close-tourer-rider', component: close('tourer', RIDER_TOUR), durationInFrames: 30},
  // ---- crew bikes
  {id: 'lineup', component: Lineup, durationInFrames: 30},
  {id: 'crew-riders', component: CrewRiders, durationInFrames: 60},
  {id: 'crew-topdown', component: CrewTopDown, durationInFrames: 30},
  ...CREW.flatMap(([v, look]) => [
    {id: `close-${v}`, component: close(v), durationInFrames: 30},
    {id: `close-${v}-rider`, component: close(v, look), durationInFrames: 30},
  ]),
];
