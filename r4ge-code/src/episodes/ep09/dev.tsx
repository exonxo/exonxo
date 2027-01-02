import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {KolkataMeetPoint, MEETPOINT} from '../../components/env/KolkataMeetPoint';
import {Tripod} from '../../components/env/ScenicStop';
import {CameraBag, DroneOnCase, GearCase, LightStand, Reflector, Slider, StepLadder} from '../../components/env/ShootGear';
import {VIEWPOINT, Viewpoint, ViewpointShadow} from '../../components/env/Viewpoint';
import {COUNTRY, COUNTRY_CAMS, CountryRoad, countryGroup, type CountryCam} from '../../components/env/CountryRide';
import {C4, Pill} from '../../components/edu4/kit';
import {sampleOf} from '../ep07/group';
import {ridersAt} from '../ep07/scenes/common';
import {Focus, FrameSvg, Parked, Place, Stander, type Act, type Who8} from '../ep08/scenes/common';

/**
 * Ep09 environment check sheets. The riders and bikes here are STAND-INS from earlier episodes (the new rider and her
 * bike are drawn elsewhere): the black-and-green sport bike stands in for the hero bike.
 */
type Slot = {x: number; y: number; s: number};
const HERO: Who8 = 'PENDING';
/** a parked bike with its long shadow; the slot is the rear-axle ground point */
const Bike: React.FC<{who: Who8; at: Slot; f: number; light?: number}> = ({who, at, f, light}) => (
  <g>
    <ViewpointShadow x={at.x + 68 * at.s} y={at.y} s={at.s} w={196} h={96} light={light} />
    <Parked who={who} f={f} x={at.x} y={at.y} s={at.s} />
  </g>
);
const Person: React.FC<{who: Who8; at: Slot; f: number; a?: Act; light?: number; ghost?: boolean}> = ({who, at, f, a, light, ghost}) => (
  <g opacity={ghost ? 0.32 : 1}>
    <ViewpointShadow x={at.x} y={at.y} s={at.s} w={46} h={172} light={light} />
    <Stander who={who} f={f} x={at.x} y={at.y} s={at.s} a={a} />
  </g>
);
const Prop: React.FC<{at: Slot; h: number; w?: number; light?: number; dx?: number; children: React.ReactNode}> = ({at, h, w = 40, light, dx = 0, children}) => (
  <g>
    <ViewpointShadow x={at.x + dx} y={at.y} s={at.s} w={w} h={h} light={light} opacity={0.8} />
    <Place x={at.x + dx} y={at.y} s={at.s}>{children}</Place>
  </g>
);
const V = VIEWPOINT;
const at = (x: number, y: number): Slot => ({x, y, s: V.scaleAt(y)});

/** the lay-by with nothing on it */
const ScenicEmpty: React.FC<{light?: number}> = ({light = 0.6}) => <Viewpoint frame={useCurrentFrame()} light={light} />;

/** the whole photo shoot: hero at the rail, five bikes parked clear of it, far too much equipment, everyone in the frame */
const Shoot: React.FC<{f: number; light?: number; full?: boolean; pan?: number}> = ({f, light = 0.6, full = true, pan}) => (
  <Viewpoint frame={f} light={light} pan={pan} noMilestone={full}>
    {full ? (['CAPTAIN', 'PLAN'] as Who8[]).map((w, i) => <Bike key={w} who={w} at={V.shootSlots[i]} f={f} light={light} />) : null}
    <Prop at={V.gear.standL} h={210} light={light}><LightStand face={1} /></Prop>
    <Prop at={V.gear.standR} h={210} light={light}><LightStand face={-1} /></Prop>
    <Bike who={HERO} at={V.hero.bike} f={f} light={light} />
    <Person who={HERO} at={V.hero.person} f={f} a={{pose: 'handsOnHips', turn: -0.3}} light={light} />
    {full ? (
      <>
        <Prop at={V.gear.reflector} h={150} light={light}><Reflector face={-1} /></Prop>
        <Person who="PLAN" at={V.waitSlots[3]} f={f + 9} a={{pose: 'crossed', tic: false}} light={light} />
        <Person who="CAPTAIN" at={V.waitSlots[4]} f={f + 4} a={{pose: 'watch', pitch: 0.4}} light={light} />
        <Person who="CREATOR" at={V.shooter[0]} f={f} a={{pose: 'camera'}} light={light} ghost />
        <Person who="CREATOR" at={V.shooter[2]} f={f} a={{pose: 'camera'}} light={light} ghost />
        <Prop at={V.tripod[0]} h={150} light={light}><Tripod view="side" /></Prop>
        <Prop at={V.tripod[2]} h={150} light={light}><g transform="scale(-1 1)"><Tripod view="side" /></g></Prop>
        <Prop at={V.gear.ladder} h={80} w={50} light={light}><StepLadder /></Prop>
        <Prop at={V.tripod[1]} h={150} light={light}><Tripod view="back" /></Prop>
        <Person who="CREATOR" at={V.shooter[1]} f={f} a={{pose: 'camera'}} light={light} />
        <Prop at={V.gear.cases[2]} h={30} w={62} light={light}><GearCase open /></Prop>
        <Prop at={V.gear.cases[0]} h={48} w={54} light={light}><DroneOnCase frame={f} /></Prop>
        <Prop at={V.gear.cases[1]} h={44} w={130} light={light}><Slider at={0.5 + 0.4 * Math.sin(f / 40)} /></Prop>
        <Prop at={at(826, 1452)} h={50} light={light}><CameraBag /></Prop>
        <Person who="CHAPRII" at={at(196, 1530)} f={f + 6} a={{pose: 'thumbsUp', turn: 0.5}} light={light} />
        <Person who="LATIF" at={at(914, 1500)} f={f + 12} a={{pose: 'chai', turn: -0.5}} light={light} />
        {(['CHAPRII', 'CREATOR', 'LATIF'] as Who8[]).map((w, i) => <Bike key={w} who={w} at={V.shootSlots[2 + i]} f={f} light={light} />)}
      </>
    ) : (
      <>
        <Prop at={V.tripod[0]} h={150} light={light}><Tripod view="side" /></Prop>
        <Person who="CREATOR" at={V.shooter[0]} f={f} a={{pose: 'camera'}} light={light} />
      </>
    )}
  </Viewpoint>
);
const ScenicWide: React.FC = () => <Shoot f={useCurrentFrame()} />;
const ScenicClose: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill><Focus {...V.framing.close}><Shoot f={f} full={false} /></Focus></AbsoluteFill>;
};
/** all six parked in the two neat rows, six riders standing: the arrival */
const ScenicParked: React.FC = () => {
  const f = useCurrentFrame();
  const bikes: Who8[] = ['CAPTAIN', HERO, 'CHAPRII', 'LATIF', 'CREATOR', 'PLAN'];
  const riders: Who8[] = ['CAPTAIN', HERO, 'CHAPRII', 'LATIF', 'CREATOR', 'PLAN'];
  return (
    <Viewpoint frame={f} light={0.6}>
      {bikes.map((w, i) => <Bike key={w} who={w} at={V.bikeSlots[i]} f={f} />)}
      {riders.map((w, i) => <Person key={w} who={w} at={V.riderSlots[i]} f={f + i * 7} a={{pose: i % 2 ? 'crossed' : 'idle'}} />)}
    </Viewpoint>
  );
};

/** the existing meetup point at dawn with six bikes and five or six riders: does it cope? */
const MEET_BIKES: Who8[] = ['LATIF', 'CAPTAIN', 'PLAN', 'HUNTER', 'CREATOR', 'CHAPRII'];
const MeetSix: React.FC<{riders: number}> = ({riders}) => {
  const f = useCurrentFrame();
  const who: Who8[] = ['HUNTER', 'CREATOR', 'LATIF', 'CAPTAIN', 'PLAN', 'CHAPRII'];
  return (
    <KolkataMeetPoint frame={f} light={0.15} noTaxi>
      {MEET_BIKES.map((w, i) => { const s = MEETPOINT.bikeSlots[i]; return <Parked key={w} who={w} f={f} x={s.x} y={s.y} s={s.s} />; })}
      {who.slice(0, riders).map((w, i) => { const s = MEETPOINT.riderSlots[i]; return <Stander key={w} who={w} f={f + i * 7} x={s.x} y={s.y} s={s.s} a={{pose: i % 2 ? 'crossed' : 'idle'}} />; })}
    </KolkataMeetPoint>
  );
};

/**
 * A layout that does fit: the six bikes in ONE angled line in the back of the road band (each shows its front end past
 * the next one), the riders in front of it in two loose groups, so the middle of the line stays in view.
 */
export const MEET_LINE = {
  /** far end first: draw in this order */
  bikes: [0, 1, 2, 3, 4, 5].map((i) => { const y = 1250 + i * 20; return {x: 710 - i * 120, y, s: MEETPOINT.scaleAt(y)}; }),
  riders: [{x: 96, y: 1530}, {x: 262, y: 1556}, {x: 700, y: 1556}, {x: 862, y: 1530}, {x: 1010, y: 1560}, {x: 480, y: 1570}].map((r) => ({...r, s: MEETPOINT.scaleAt(r.y)})),
};
const MeetLine: React.FC<{riders: number}> = ({riders}) => {
  const f = useCurrentFrame();
  const who: Who8[] = ['HUNTER', 'CREATOR', 'LATIF', 'CAPTAIN', 'PLAN', 'CHAPRII'];
  return (
    <KolkataMeetPoint frame={f} light={0.15} noTaxi>
      {[...MEET_BIKES].reverse().map((w, i) => { const s = MEET_LINE.bikes[i]; return <Parked key={w} who={w} f={f} x={s.x} y={s.y} s={s.s} />; })}
      {who.slice(0, riders).map((w, i) => { const s = MEET_LINE.riders[i]; return <Stander key={w} who={w} f={f + i * 7} x={s.x} y={s.y} s={s.s} a={{pose: i % 2 ? 'crossed' : 'idle'}} />; })}
    </KolkataMeetPoint>
  );
};

/* ---------- the country ride: six stand-in riders through the bends, one camera preset at a time ---------- */
const GROUP = countryGroup();
const sOf = (i: number, c: number) => sampleOf(GROUP[i], c).s;
/** each preset: the ride clock (frames) it starts on, and whose place on the road the camera follows */
const SHOTS: {cam: CountryCam; label: string; from: number; s: (c: number) => number}[] = [
  {cam: 'rearThreeQuarter', label: 'REAR THREE-QUARTER', from: 16 * 30, s: (c) => sOf(5, c)},
  {cam: 'lowSide', label: 'LOW SIDE', from: 17 * 30, s: (c) => sOf(1, c)},
  {cam: 'leadBack', label: 'LEAD, LOOKING BACK', from: 16 * 30, s: (c) => sOf(0, c)},
  {cam: 'aerial', label: 'AERIAL', from: 21 * 30, s: (c) => (sOf(0, c) + sOf(5, c)) / 2},
  {cam: 'closeChase', label: 'CLOSE CHASE', from: 19 * 30, s: (c) => sOf(1, c)},
];
export const RIDE_SHOT_LEN = 180;
const RideShot: React.FC<{i: number; l: number; label?: boolean}> = ({i, l, label = true}) => {
  const sh = SHOTS[i], c = sh.from + l;
  return (
    <AbsoluteFill>
      <CountryRoad cam={COUNTRY_CAMS[sh.cam](sh.s(c))} riders={ridersAt(GROUP, c)} drawScale={sh.cam === 'aerial' ? 1.7 : 1} />
      {label ? <FrameSvg><Pill x={540} y={300} t={sh.label} size={40} face="head" bg={C4.ink} k={1} rc={`rd-${i}`} /></FrameSvg> : null}
    </AbsoluteFill>
  );
};
/** 6 seconds from each of the five presets, back to back */
const RideDemo: React.FC = () => { const f = useCurrentFrame(), i = Math.min(SHOTS.length - 1, Math.floor(f / RIDE_SHOT_LEN)); return <RideShot i={i} l={f - i * RIDE_SHOT_LEN} />; };
/** the highway straight and the bridge, for a look at the avenue */
const RideHighway: React.FC = () => { const f = useCurrentFrame(), c = 30 + f; return <CountryRoad cam={COUNTRY_CAMS.rearThreeQuarter(sOf(5, c))} riders={ridersAt(GROUP, c)} />; };
void COUNTRY;

export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'ep09-scenic-empty', component: () => <ScenicEmpty />, durationInFrames: 180},
  {id: 'ep09-scenic-sunrise', component: () => <ScenicEmpty light={0} />, durationInFrames: 180},
  {id: 'ep09-scenic-wide', component: ScenicWide, durationInFrames: 180},
  {id: 'ep09-scenic-close', component: ScenicClose, durationInFrames: 180},
  {id: 'ep09-scenic-parked', component: ScenicParked, durationInFrames: 180},
  {id: 'ep09-ride-demo', component: RideDemo, durationInFrames: SHOTS.length * RIDE_SHOT_LEN},
  {id: 'ep09-ride-highway', component: RideHighway, durationInFrames: 420},
  {id: 'ep09-meet-six', component: () => <MeetSix riders={6} />, durationInFrames: 60},
  {id: 'ep09-meet-line', component: () => <MeetLine riders={5} />, durationInFrames: 60},
  {id: 'ep09-meet-line-bikes', component: () => <MeetLine riders={0} />, durationInFrames: 60},
  {id: 'ep09-meet-five', component: () => <MeetSix riders={5} />, durationInFrames: 60},
];
