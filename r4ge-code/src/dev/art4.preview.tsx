import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CAPTAIN, CHAPRII, CREATOR, LATIF, NOMAD, PLAN, RiderLook} from '../components/characters/looks';
import {BrakeLeverCloseup, ClutchLeverCloseup, RearBrakePedalCloseup} from '../components/edu4/Closeups';
import {GearLeverFootAnimation, ThrottleHandAnimation} from '../components/edu5/instruments';
import {gearOf} from '../components/characters/v3ride/gear';
import {BootV3, GloveV3} from '../components/characters/v3ride/partsSide';
import {HelmetSideV3} from '../components/characters/v3ride/HelmetSideV3';
import {HelmetFrontV3} from '../components/characters/v3/HelmetFrontV3';
import {HelmetRear} from '../components/signals/HelmetRear';
import {HandFront, HandType} from '../components/characters/parts/HandFront';
import {RiderFront} from '../components/characters/RiderFront';
import {Motorcycle, MotoRider} from '../components/moto/Motorcycle';
import {MotoTopDown} from '../components/moto/MotoTopDown';
import {BikeView, BikeViewProps, ViewBike} from '../components/moto/views/BikeView';
import type {BikeVariant} from '../components/moto/geometry';
import {ChaseRider} from '../components/corner/road/ChaseRider';
import type {RoadCam} from '../components/corner/road/camera';

/**
 * Art pass v4 check sheets ("dev-art4-<id>"): the same framings before and after, so hands, legs, helmets and the
 * bikes' insides can be compared at their closest real use.
 */
const CAST: {look: RiderLook; name: string}[] = [
  {look: CAPTAIN, name: 'CAPTAIN'}, {look: PLAN, name: 'PLAN'}, {look: CREATOR, name: 'CREATOR'},
  {look: LATIF, name: 'LATIF'}, {look: CHAPRII, name: 'CHAPRII'}, {look: NOMAD, name: 'NOMAD'},
];
const BIKES: {v: BikeVariant; m: ViewBike; livery?: string; look: RiderLook}[] = [
  {v: 'himalayan', m: 'himalayan', livery: 'hanle-black', look: CREATOR}, {v: 'ronin', m: 'ronin', look: CAPTAIN},
  {v: 'cb350rs', m: 'cb350rs', look: LATIF}, {v: 'classic', m: 'classic', livery: 'halcyon-green', look: PLAN},
  {v: 'xpulse210', m: 'xpulse210', look: NOMAD}, {v: 'r15', m: 'r15', look: CHAPRII},
];
const PAPER = '#C9CDD3';
const Stage: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg = PAPER}) => (
  <AbsoluteFill style={{background: bg}}><svg width={1080} height={1920} viewBox="0 0 1080 1920">{children}</svg></AbsoluteFill>
);
const Tag: React.FC<{x: number; y: number; t: string}> = ({x, y, t}) => <text x={x} y={y} fontFamily="JetBrains Mono" fontWeight={700} fontSize={22} fill="#161516">{t}</text>;
const Disc: React.FC<{x: number; y: number; r?: number; t: string; children: React.ReactNode}> = ({x, y, r = 240, t, children}) => (
  <g transform={`translate(${x} ${y})`}>
    <clipPath id={`art4c${x}${y}`}><circle r={r} /></clipPath>
    <circle r={r + 6} fill="#161516" /><circle r={r} fill="#EFEADF" />
    <g clipPath={`url(#art4c${x}${y})`}><g transform={`scale(${r / 100})`}>{children}</g></g>
    <Tag x={-r} y={r + 40} t={t} />
  </g>
);

const Closeups: React.FC = () => (
  <Stage>
    <Disc x={280} y={300} t="brake lever, covering"><BrakeLeverCloseup look={CAPTAIN} throttle={0} reach={1} squeeze={0.55} dial={false} /></Disc>
    <Disc x={800} y={300} t="clutch pulled"><ClutchLeverCloseup look={CAPTAIN} reach={1} pull={0.8} /></Disc>
    <Disc x={280} y={920} t="throttle, hand on grip"><ThrottleHandAnimation look={LATIF} open={0.5} /></Disc>
    <Disc x={800} y={920} t="rear brake pedal"><RearBrakePedalCloseup look={CAPTAIN} reach={1} press={0.5} /></Disc>
    <Disc x={280} y={1540} t="gear lever (left boot)"><GearLeverFootAnimation look={LATIF} press={0.5} /></Disc>
    <Disc x={800} y={1540} t="pedal, foot at rest"><RearBrakePedalCloseup look={NOMAD} reach={0} press={0} /></Disc>
  </Stage>
);

const HANDS: HandType[] = ['fist', 'open', 'point', 'flat', 'palmUp', 'thumb'];
const GlovesBoots: React.FC = () => (
  <Stage bg="#D9DCE0">
    {CAST.map((c, i) => {
      const g = gearOf(c.look);
      const y = 190 + i * 300;
      return (
        <g key={i}>
          <Tag x={30} y={y - 120} t={c.name} />
          <g transform={`translate(190 ${y}) scale(11)`}><GloveV3 look={c.look} type={g.glove} /></g>
          <g transform={`translate(470 ${y + 60}) scale(8.4)`}><BootV3 look={c.look} type={g.boot} foot={[0, 0]} knee={[-14, -46]} /></g>
          {HANDS.slice(0, 3).map((h, j) => <g key={h} transform={`translate(${700 + j * 130} ${y - 60}) scale(6.4)`}><HandFront look={c.look} type={h} /></g>)}
          {HANDS.slice(3).map((h, j) => <g key={h} transform={`translate(${700 + j * 130} ${y + 100}) scale(${h === 'thumb' ? 6.4 : 6.4}) ${h === 'thumb' ? 'translate(0 8)' : ''}`}><HandFront look={c.look} type={h} /></g>)}
        </g>
      );
    })}
  </Stage>
);

const Helmets: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stage bg="#D9DCE0">
      {CAST.map((c, i) => {
        const y = 170 + i * 305;
        return (
          <g key={i}>
            <Tag x={24} y={y - 120} t={c.name} />
            <g transform={`translate(200 ${y}) scale(7.4)`}><HelmetSideV3 look={c.look} frame={f} /></g>
            <g transform={`translate(560 ${y}) scale(7.4)`}><HelmetFrontV3 look={c.look} frame={f} /></g>
            <g transform={`translate(900 ${y}) scale(7.4)`}><HelmetRear look={c.look} /></g>
          </g>
        );
      })}
    </Stage>
  );
};

/** one bike per frame: side (bare), side with rider, top */
const BikeSide: React.FC = () => {
  const f = useCurrentFrame();
  const b = BIKES[Math.min(BIKES.length - 1, f)];
  return (
    <Stage>
      <g transform="translate(200 640) scale(4.2)"><Motorcycle variant={b.v} frame={0} livery={b.livery} headlight={false} /></g>
      <g transform="translate(200 1420) scale(4.2)"><MotoRider variant={b.v} look={b.look} frame={0} livery={b.livery} headlight={false} /></g>
      <g transform="translate(540 1700) rotate(90) scale(3.4)"><MotoTopDown variant={b.v} look={null} frame={0} livery={b.livery} /></g>
      <Tag x={30} y={50} t={`${b.v}: side / with rider / top`} />
    </Stage>
  );
};

/** solid model, one bike per frame: three-quarter, rear three-quarter, rear, front, left side */
const VIEWS: [BikeViewProps['view'], number, number, number][] = [['front34', 280, 560, 3.5], ['rear34', 800, 560, 3.5], ['rear', 200, 1180, 3.6], ['front', 540, 1180, 3.6], ['front34Left', 880, 1180, 2.7], [{yaw: 270, pitch: 3}, 560, 1840, 4.4]];
const Bike3d: React.FC = () => {
  const f = useCurrentFrame();
  const b = BIKES[Math.min(BIKES.length - 1, f)];
  return (
    <Stage>
      {VIEWS.map(([v, x, y, k], i) => <g key={i} transform={`translate(${x} ${y}) scale(${k})`}><BikeView variant={b.m} view={v} headlight={false} /></g>)}
      <Tag x={30} y={50} t={`${b.m}: solid model`} />
    </Stage>
  );
};

/** the Ep06 chase rider up close: frame 0 Latif, frame 1 Captain, frame 2 Latif leaned with head turned */
const Chase: React.FC = () => {
  const f = useCurrentFrame();
  const cam: RoadCam = {x: 0.5, y: -4.2, height: 1.45, yaw: 4, pitch: 6, focal: 2500};
  return (
    <Stage bg="#8E949C">
      <ChaseRider who={f === 1 ? 'CAPTAIN' : 'LATIF'} sample={{x: 0, y: 0, heading: 0, lean: f === 2 ? 18 : 0, headYaw: f === 2 ? 25 : 0, brakeLight: false}} cam={cam} />
    </Stage>
  );
};

/** standing riders, lower body and hands big: frame = cast index */
const Stand: React.FC = () => {
  const f = useCurrentFrame();
  const c = CAST[Math.min(CAST.length - 1, f)];
  return (
    <Stage bg="#E9E4D8">
      <g transform="translate(540 1800) scale(9.4)"><RiderFront look={c.look} frame={0} pose={f % 2 ? "shrug" : "handsOnHips"} /></g>
      <Tag x={30} y={50} t={`${c.name}: standing`} />
    </Stage>
  );
};

export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'closeups', component: Closeups, durationInFrames: 1},
  {id: 'gloves-boots', component: GlovesBoots, durationInFrames: 1},
  {id: 'helmets', component: Helmets, durationInFrames: 1},
  {id: 'bike-side', component: BikeSide, durationInFrames: 6},
  {id: 'bike-3d', component: Bike3d, durationInFrames: 6},
  {id: 'chase', component: Chase, durationInFrames: 3},
  {id: 'stand', component: Stand, durationInFrames: 6},
];
