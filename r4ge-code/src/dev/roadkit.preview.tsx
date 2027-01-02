import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HIGHWAY, HighwaySide} from '../components/env/HighwaySide';
import {MotoRider} from '../components/moto';
import {CAPTAIN, BRO, RIDER_ADV, RIDER_TOUR} from '../components/characters/looks';
import {VILLAGE} from '../components/roadkit/village';
import {SpeedLimitSign, WarnIcon, WarnKind} from '../components/roadkit/signs';
import {Speedometer} from '../components/roadkit/Speedometer';
import {FONTS} from '../brand/tokens';
import {Motorcycle} from '../components/moto';
import {RiderFront} from '../components/characters/RiderFront';
import {TOLLBAY, TollPlazaBay, tollBayScaleAt} from '../components/roadkit/TollPlazaBay';

/** Dev previews owned by the "roadkit" workstream (ep01 v2). Registered in Root as "dev-roadkit-<id>". */

/** Same transform as the episode's Place helper: ground contact at (x, y), scale s px/cm. */
const Place: React.FC<{x: number; y: number; s: number; children: React.ReactNode}> = ({x, y, s, children}) => (
  <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s})`}>{children}</g>
);

const Guides: React.FC = () => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
    <rect x={70} y={250} width={850} height={1250} fill="none" stroke="#35D07F" strokeWidth={2} strokeDasharray="8 8" opacity={0.5} />
  </svg>
);

const SPEED = 60;

/** NH (default look) with the group, + a speed-limit sign. */
const HighwayPreview: React.FC<{fog?: boolean}> = ({fog}) => {
  const f = useCurrentFrame();
  const {laneY, pxPerCm, farScale} = HIGHWAY;
  const spd = fog ? 35 : SPEED;
  return (
    <AbsoluteFill>
      <HighwaySide frame={f} scroll={f * (fog ? 55 : 95)} dhabaSign={false} condition={fog ? 'fog' : 'highway'} limitSign={80} limitSignX={760} limitSignEvery={2600}>
        <Place x={640} y={laneY.far} s={pxPerCm * farScale}>
          <MotoRider variant="ronin" look={CAPTAIN} frame={f} speed={spd} motionBlur />
        </Place>
        <Place x={60} y={laneY.near} s={pxPerCm}>
          <MotoRider variant="himalayan" look={RIDER_ADV} frame={f} speed={spd} motionBlur />
        </Place>
      </HighwaySide>
      <Guides />
    </AbsoluteFill>
  );
};

/** Village road: the group in OUR (far) lane, staggered on the two tracks of that lane. */
const VillagePreview: React.FC<{fogDensity?: number}> = ({fogDensity}) => {
  const f = useCurrentFrame();
  const {laneY, scale} = VILLAGE;
  return (
    <AbsoluteFill>
      <HighwaySide frame={f} scroll={f * 60} condition="village" fogDensity={fogDensity} limitSign={40} limitSignX={820} limitSignEvery={2600} speedBlur={0.6}>
        <Place x={600} y={laneY.far} s={scale.far}>
          <MotoRider variant="ronin" look={CAPTAIN} frame={f} speed={40} motionBlur />
        </Place>
        <Place x={20} y={laneY.near} s={scale.near}>
          <MotoRider variant="ktm390adv" look={RIDER_TOUR} frame={f} speed={40} motionBlur />
        </Place>
      </HighwaySide>
      <Guides />
    </AbsoluteFill>
  );
};

const FogDensities: React.FC = () => {
  // fog density sweep 0.3 -> 1 over the clip (for judging the layering)
  const f = useCurrentFrame();
  const d = 0.3 + (Math.min(f, 89) / 89) * 0.7;
  const {laneY, pxPerCm, farScale} = HIGHWAY;
  return (
    <AbsoluteFill>
      <HighwaySide frame={f} scroll={f * 50} dhabaSign={false} condition="fog" fogDensity={d} limitSign={60} limitSignX={700}>
        <Place x={640} y={laneY.far} s={pxPerCm * farScale}>
          <MotoRider variant="ronin" look={CAPTAIN} frame={f} speed={30} motionBlur />
        </Place>
        <Place x={60} y={laneY.near} s={pxPerCm}>
          <MotoRider variant="sport" look={BRO} frame={f} speed={30} motionBlur />
        </Place>
      </HighwaySide>
      <div style={{position: 'absolute', left: 80, top: 260, fontFamily: FONTS.mono, fontSize: 30, color: '#0D0D0D'}}>fogDensity {d.toFixed(2)}</div>
    </AbsoluteFill>
  );
};

const Signs: React.FC = () => {
  const kinds: WarnKind[] = ['rightBend', 'leftBend', 'narrowRoad', 'roughRoad', 'poorVisibility'];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #2F6FD0 0%, #5C9BE6 55%, #BFDDF5 100%)'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        {[40, 60, 80].map((l, i) => (
          <g key={l} transform={`translate(${220 + i * 270} 420)`}>
            <SpeedLimitSign limit={l} size={210} label={`${l} km/h`} />
          </g>
        ))}
        {kinds.map((k, i) => (
          <g key={k} transform={`translate(${i < 3 ? 220 + i * 290 : 360 + (i - 3) * 340} ${i < 3 ? 830 : 1240})`}>
            <WarnIcon kind={k} size={230} label />
          </g>
        ))}
        {/* small sizes: legibility check */}
        <g transform="translate(160 1640)">
          <SpeedLimitSign limit={100} size={90} />
        </g>
        {kinds.map((k, i) => (
          <g key={k} transform={`translate(${290 + i * 130} 1640)`}>
            <WarnIcon kind={k} size={90} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** HUD over a set: 0 -> 80 -> 40 (limit marker 60 turns the read-out red above it). */
const SpeedoPreview: React.FC = () => {
  const f = useCurrentFrame();
  const keys = [
    {at: 6, kmh: 0},
    {at: 50, kmh: 80},
    {at: 72, kmh: 80},
    {at: 112, kmh: 40},
  ];
  return (
    <AbsoluteFill>
      <HighwaySide frame={f} scroll={f * 70} dhabaSign={false} />
      <div style={{position: 'absolute', left: 70, top: 270}}>
        <Speedometer keys={keys} frame={f} width={360} tag="ILLUSTRATIVE EXAMPLE" />
      </div>
      <div style={{position: 'absolute', left: 520, top: 270}}>
        <Speedometer keys={keys} frame={f} width={360} limit={60} caption="VILLAGE ROAD" accent="#FFBE32" />
      </div>
      <div style={{position: 'absolute', left: 70, top: 740}}>
        <Speedometer kmh={40} width={240} tag="EXAMPLE" />
      </div>
      <Guides />
    </AbsoluteFill>
  );
};

/** Regroup point: two bikes parked, the Captain + one rider standing. */
const TollBayPreview: React.FC = () => {
  const f = useCurrentFrame();
  const {backGroundY, backPxPerCm, groundY, pxPerCm, standY, standPxPerCm, backParkingX, parkingX} = TOLLBAY;
  return (
    <AbsoluteFill>
      <TollPlazaBay frame={f}>
        <Place x={backParkingX[1]} y={backGroundY} s={backPxPerCm}>
          <Motorcycle variant="himalayan" frame={0} headlight={false} />
        </Place>
        <Place x={parkingX[1]} y={groundY} s={pxPerCm}>
          <Motorcycle variant="ronin" frame={0} headlight={false} />
        </Place>
        <Place x={260} y={standY} s={standPxPerCm}>
          <RiderFront look={CAPTAIN} frame={f} pose="crossed" />
        </Place>
        <Place x={140} y={standY - 40} s={tollBayScaleAt(standY - 40)}>
          <RiderFront look={RIDER_ADV} frame={f} pose="idle" headTurn={0.4} />
        </Place>
      </TollPlazaBay>
      <Guides />
    </AbsoluteFill>
  );
};

export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'highway', component: () => <HighwayPreview />, durationInFrames: 90},
  {id: 'village', component: () => <VillagePreview />, durationInFrames: 120},
  {id: 'fog', component: () => <HighwayPreview fog />, durationInFrames: 90},
  {id: 'fog-sweep', component: FogDensities, durationInFrames: 90},
  {id: 'village-fog', component: () => <VillagePreview fogDensity={0.6} />, durationInFrames: 90},
  {id: 'village-empty', component: () => <HighwaySide frame={useCurrentFrame()} scroll={useCurrentFrame() * 60} condition="village" />, durationInFrames: 150},
  {id: 'signs', component: Signs, durationInFrames: 30},
  {id: 'speedo', component: SpeedoPreview, durationInFrames: 130},
  {id: 'tollbay', component: TollBayPreview, durationInFrames: 150},
  {id: 'tollbay-empty', component: () => <TollPlazaBay frame={useCurrentFrame()} />, durationInFrames: 150},
];
