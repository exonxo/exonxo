import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CAPTAIN, CREATOR, PLAN} from '../components/characters/looks';
import {MotoRider} from '../components/moto';
import {CheckList} from '../components/hud/ep03/CheckList';
import {DrillCard} from '../components/hud/ep03/DrillCard';
import {EndCard3} from '../components/hud/ep03/EndCard3';
import {TechniqueLabel} from '../components/hud/ep03/TechniqueLabel';
import {TitleCard3} from '../components/hud/ep03/TitleCard3';
import {BODY_PANEL, BodyPositionComparison} from '../components/hud/ep03/BodyPositionComparison';
import {MotorcycleCapabilityComparison} from '../components/hud/ep03/MotorcycleCapabilityComparison';
import {ErgoTriangle, TyreTread, ClearanceGauge, ClearanceBracket} from '../components/hud/ep03/BikeParts';
import {bend, BIKE, BikePose} from '../components/moto/geometry';
import {GearCallouts} from '../components/hud/ep03/GearCallouts';
import {TerrainComparison} from '../components/hud/ep03/TerrainComparison';
import {PracticeCones} from '../components/hud/ep03/PracticeCones';
import {FigureEightPath} from '../components/hud/ep03/FigureEightPath';
import {BrakingDemonstration} from '../components/hud/ep03/BrakingDemonstration';
import {GripIllustration} from '../components/hud/ep03/GripIllustration';
import {TrailLineComparison} from '../components/hud/ep03/TrailLineComparison';

/** Dev previews for the Ep03 "edu3" workstream; each entry becomes composition "dev-edu3-<id>" (1080x1920, 30 fps). */

const Guides: React.FC = () => (
  <>
    <div style={{position: 'absolute', left: 72, top: 250, width: 1008 - 72, height: 1500 - 250, border: '2px dashed rgba(255,255,255,0.35)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 1300, height: 180, background: 'rgba(255,255,255,0.08)', borderTop: '1px solid rgba(255,255,255,0.25)', borderBottom: '1px solid rgba(255,255,255,0.25)'}} />
  </>
);

/** Stand-in for a live Ep03 shot: blue sky, flat Bengal plain, dry dirt pad. */
const Scene: React.FC<{children?: React.ReactNode; bikes?: boolean}> = ({children, bikes = true}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#2F6FD0 0%, #5C9BE6 30%, #BFDDF5 52%, #9DB07A 53%, #C49A6C 60%, #B88E60 100%)'}}>
      {bikes && (
        <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <g transform="translate(150 1560) scale(3.2)">
            <MotoRider variant="ronin" look={CAPTAIN} frame={f} />
          </g>
        </svg>
      )}
      {children}
    </AbsoluteFill>
  );
};

const Title: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene>
      <TitleCard3 frame={f} outAt={100} />
      <Guides />
    </Scene>
  );
};

const Drill1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene>
      <DrillCard frame={f} no="01" title="SLOW-SPEED CONTROL" takeaways={['SMOOTH INPUTS.']} at={0} takeawayAt={50} exitAt={100} />
      <Guides />
    </Scene>
  );
};
const Drill2: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene>
      <DrillCard frame={f} no="02" title="FIGURE EIGHTS" takeaways={['START WIDE.', 'LOOK THROUGH THE TURN.']} at={0} takeawayAt={40} takeaway2At={60} takeawayY={1100} exitAt={110} />
      <Guides />
    </Scene>
  );
};
const Drill3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene>
      <DrillCard frame={f} no="03" title="CONTROLLED BRAKING" takeaways={['BOTH BRAKES.', 'SMOOTH APPLICATION.']} at={0} takeawayAt={40} takeaway2At={60} exitAt={110} />
      <Guides />
    </Scene>
  );
};

const Check: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene>
      <CheckList frame={f} at={0} exitAt={110} />
      <Guides />
    </Scene>
  );
};

const Tech: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene bikes={false}>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <g transform="translate(260 1150) scale(3.4)">
          <MotoRider variant="himalayan" livery="hanle-black" look={CREATOR} frame={f} />
        </g>
        <g transform="translate(260 650) scale(2.4)">
          <MotoRider variant="classic" livery="halcyon-green" look={PLAN} frame={f} />
        </g>
      </svg>
      <TechniqueLabel frame={f} at={10} anchor={[260 + 60 * 3.4, 1150 - 120 * 3.4]} label={[640, 560]} text="EYES AHEAD" kind="good" />
      <TechniqueLabel frame={f} at={20} anchor={[260 + 85 * 3.4, 1150 - 85 * 3.4]} label={[720, 1000]} text="BENT KNEES" kind="good" />
      <TechniqueLabel frame={f} at={30} anchor={[260 + 80 * 2.4, 650 - 115 * 2.4]} label={[640, 330]} text="LOCKED ARMS" kind="bad" />
      <TechniqueLabel frame={f} at={40} anchor={[260 + 30 * 2.4, 650 - 30 * 2.4]} label={[400, 760]} text="RELAXED ARMS" kind="neutral" />
      <Guides />
    </Scene>
  );
};

const End: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <EndCard3 frame={f} />
      <Guides />
    </AbsoluteFill>
  );
};

// ---- body position: preview poses (the lead passes rider3's rigs in the episode)
type V2 = [number, number];
const standPose = (hip: V2, shoulder: V2, head: V2, hand: V2, foot: V2, armSide: 1 | -1 = 1): BikePose => ({
  hip,
  shoulder,
  head,
  hand,
  foot,
  elbow: bend(shoulder, hand, 28, 25, armSide),
  knee: bend(hip, foot, 44, 49, -1),
});
const HIM = BIKE.himalayan.pose;
/** ✓ standing: knees + elbows bent, hips back over the pegs, head up */
export const POSE_STAND_GOOD = standPose([46, -110], [68, -158], [79, -175], HIM.hand, HIM.foot);
/** ✗ stiff: knees locked straight, arms locked, weight on the bars */
export const POSE_STAND_BAD = standPose([58, -133], [92, -168], [104, -178], HIM.hand, HIM.foot);
const PS = 1.75;
const PX = 110;
const bodyArt = (pose: BikePose, f: number, headTilt: number) => (
  <g transform={`translate(${PX} ${BODY_PANEL.groundY}) scale(${PS})`}>
    <MotoRider variant="himalayan" livery="hanle-black" look={CREATOR} frame={f} pose={pose} headTilt={headTilt} />
  </g>
);
const P = (c: V2): [number, number] => [PX + c[0] * PS, BODY_PANEL.groundY + c[1] * PS];
const Body: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene bikes={false}>
      <BodyPositionComparison
        frame={f}
        at={0}
        goodAt={40}
        collapseAt={110}
        labelSize={30}
        bad={bodyArt(POSE_STAND_BAD, f, 38)}
        good={bodyArt(POSE_STAND_GOOD, f, -4)}
        badLabels={[
          {text: 'EYES ON FRONT WHEEL', anchor: P([106, -176]), label: [450, 110], at: 16},
          {text: 'LOCKED ARMS', anchor: P(POSE_STAND_BAD.elbow), label: [450, 220], at: 24},
          {text: 'LOCKED KNEES', anchor: P(POSE_STAND_BAD.knee), label: [450, 330], at: 30},
        ]}
        goodLabels={[
          {text: 'EYES AHEAD', anchor: P([90, -176]), label: [450, 110], at: 60},
          {text: 'BENT ELBOWS', anchor: P(POSE_STAND_GOOD.elbow), label: [450, 220], at: 68},
          {text: 'BENT KNEES', anchor: P(POSE_STAND_GOOD.knee), label: [450, 330], at: 76},
        ]}
      />
      <Guides />
    </Scene>
  );
};

const Cap: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene bikes={false}>
      <MotorcycleCapabilityComparison frame={f} at={0} tyresAt={30} clearanceAt={80} ergoAt={130} />
      <Guides />
    </Scene>
  );
};

const Parts: React.FC = () => {
  const f = useCurrentFrame();
  const k = Math.min(1, f / 30);
  return (
    <AbsoluteFill style={{background: '#2A2B2E'}}>
      <svg width={1080} height={1920}>
        <TyreTread pattern="road" x={90} y={300} w={260} h={300} frame={f} roll={0.02} />
        <TyreTread pattern="dualPurpose" x={410} y={300} w={260} h={300} frame={f} roll={0.02} />
        <TyreTread pattern="knobby" x={730} y={300} w={260} h={300} frame={f} roll={0.02} />
        <g transform="translate(120 1150) scale(3)">
          <MotoRider variant="classic" livery="halcyon-green" look={null} frame={f} />
          <ErgoTriangle variant="classic" kind="sit" k={k} pxPerCm={3} label />
        </g>
        <ClearanceBracket x={120 + 70 * 3} groundY={1150} bellyY={1150 - 17 * 3} k={k} color="#FF3B2A" />
        <ClearanceGauge x={680} y={1060} level="low" k={k} dark />
        <g transform="translate(120 1600) scale(3)">
          <MotoRider variant="himalayan" livery="hanle-black" look={null} frame={f} />
          <ErgoTriangle variant="himalayan" kind="stand" k={k} pxPerCm={3} label />
        </g>
        <ClearanceGauge x={680} y={1500} level="high" k={k} dark />
      </svg>
      <Guides />
    </AbsoluteFill>
  );
};

const Gear: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene bikes={false}>
      <GearCallouts frame={f} at={0} />
      <Guides />
    </Scene>
  );
};
const Terrain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene bikes={false}>
      <TerrainComparison frame={f} at={0} pavedAt={4} dirtAt={28} trailAt={52} notYetAt={84} />
      <Guides />
    </Scene>
  );
};
const Cones: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene bikes={false}>
      <PracticeCones frame={f} at={0} />
      <Guides />
    </Scene>
  );
};
const ConesDirt: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene bikes={false}>
      <PracticeCones frame={f} at={0} mode="smooth" surface="dirt" />
      <Guides />
    </Scene>
  );
};

const Fig8: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene bikes={false}>
      <FigureEightPath frame={f} at={0} label="LOOK THROUGH THE TURN" />
      <Guides />
    </Scene>
  );
};
const Fig8Fix: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene bikes={false}>
      <FigureEightPath frame={f} at={0} variant="fixation" rideAt={10} fixAt={60} hitAt={110} bike={{variant: 'himalayan', livery: 'hanle-black', look: CREATOR}} label="STARING AT THE CONE" labelAt={64} />
      <Guides />
    </Scene>
  );
};

const Brake: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene bikes={false}>
      <BrakingDemonstration frame={f} at={0} note="MORE ROOM" />
      <Guides />
    </Scene>
  );
};
const Grip: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene bikes={false}>
      <GripIllustration frame={f} at={0} shrinkAt={100} />
      <Guides />
    </Scene>
  );
};
const Trail: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Scene bikes={false}>
      <TrailLineComparison frame={f} at={0} insetAt={260} />
      <Guides />
    </Scene>
  );
};

export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'title', component: Title, durationInFrames: 120},
  {id: 'drill1', component: Drill1, durationInFrames: 120},
  {id: 'drill2', component: Drill2, durationInFrames: 120},
  {id: 'drill3', component: Drill3, durationInFrames: 120},
  {id: 'check', component: Check, durationInFrames: 120},
  {id: 'tech', component: Tech, durationInFrames: 90},
  {id: 'end', component: End, durationInFrames: 150},
  {id: 'body', component: Body, durationInFrames: 140},
  {id: 'cap', component: Cap, durationInFrames: 180},
  {id: 'parts', component: Parts, durationInFrames: 60},
  {id: 'gear', component: Gear, durationInFrames: 90},
  {id: 'terrain', component: Terrain, durationInFrames: 130},
  {id: 'cones', component: Cones, durationInFrames: 180},
  {id: 'cones-dirt', component: ConesDirt, durationInFrames: 180},
  {id: 'fig8', component: Fig8, durationInFrames: 260},
  {id: 'fig8-fix', component: Fig8Fix, durationInFrames: 150},
  {id: 'brake', component: Brake, durationInFrames: 160},
  {id: 'grip', component: Grip, durationInFrames: 150},
  {id: 'trail', component: Trail, durationInFrames: 300},
];
