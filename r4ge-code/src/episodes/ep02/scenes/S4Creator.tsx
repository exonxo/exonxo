import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ScenicStop, SCENIC, Tripod} from '../../../components/env/ScenicStop';
import {MotoRider} from '../../../components/moto';
import {CaptainToCamera, RiderFront, type ArmPose} from '../../../components/characters';
import {GroupChat} from '../../../components/hud/ep02';
import {EASE, ramp} from '../../../lib/anim';
import {MONTAGE, LATER} from '../cues';
import {local, voWordOf} from '../timeline';
import {BIKE_OF, Blurred, Cam, Flash, LOOK, Place, bt, useSF, type Who} from './common';

/**
 * 4. THE CONTENT CREATOR (Hooghly-bank pull-off, golden morning).
 *  A  the loaded Himalayan rolls in (freeze → card); tripod goes up on "Ladakh".
 *  B  the Creator to camera, DSLR up: "Guys, one last shot!"
 *  C  photo montage under "Seven photo shoots…": flash, new pose, new angle — the crew decays.
 *  D  "I'll send the photos tonight, bhai." (thumbs up)
 *  E  THREE MONTHS LATER… group chat: "Bro, photos?" — seen by 5, crickets.
 */
const BS = SCENIC.bikeSlots;
const RS = SCENIC.riderSlots;
const PARKED: Who[] = ['NOMAD', 'LATIF', 'CHAPRII', 'CAPTAIN', 'PLAN'];
const LINE: Who[] = ['NOMAD', 'LATIF', 'CAPTAIN', 'PLAN', 'CHAPRII'];
const HIMA = {x: -60, y: 1660, s: SCENIC.scaleAt(1660)};
const CREATOR_SPOT = {x: 930, y: 1700, s: SCENIC.scaleAt(1700)};

/** Pose sets per shutter (the crew gets more tired each time). */
const SETS: ArmPose[][] = [
  ['thumbsUp', 'thumbsUp', 'crossed', 'thumbsUp', 'point'],
  ['handsOnHips', 'wave', 'handsOnHips', 'crossed', 'thumbsUp'],
  ['point', 'point', 'point', 'point', 'point'],
  ['crossed', 'shrug', 'crossed', 'handsOnHips', 'handsOnHips'],
  ['wave', 'idle', 'thumbsUp', 'crossed', 'shrug'],
  ['slump', 'shrug', 'crossed', 'facepalm', 'slump'],
  ['slump', 'slump', 'slump', 'slump', 'slump'],
];

const Lineup: React.FC<{f: number; poses?: ArmPose[]; creatorPose: ArmPose; tripod: boolean; hima?: {x: number; speed: number}; flash?: number; crewOn?: boolean}> = ({
  f,
  poses,
  creatorPose,
  tripod,
  hima = {x: HIMA.x, speed: 0},
  flash = 0,
  crewOn = true,
}) => (
  <ScenicStop frame={f} tripod={false}>
    {PARKED.map((who, i) => (
      <Place key={who} x={BS[i].x} y={BS[i].y} s={BS[i].s}>
        <MotoRider variant={BIKE_OF[who].variant} livery={BIKE_OF[who].livery} look={null} frame={f} speed={0} />
      </Place>
    ))}
    {crewOn &&
      LINE.map((who, i) => (
        <Place key={who} x={RS[i].x} y={RS[i].y} s={RS[i].s}>
          <RiderFront look={LOOK[who]} frame={f + i * 5} pose={poses?.[i] ?? 'idle'} headTurn={poses ? 0 : 0.4} />
        </Place>
      ))}
    <Place x={hima.x} y={HIMA.y} s={HIMA.s}>
      <MotoRider variant="himalayan" livery="hanle-black" look={hima.speed > 0 ? LOOK.CREATOR : null} frame={f} speed={hima.speed} />
    </Place>
    {hima.speed === 0 && (
      <Place x={CREATOR_SPOT.x} y={CREATOR_SPOT.y} s={CREATOR_SPOT.s}>
        <RiderFront look={LOOK.CREATOR} frame={f} pose={creatorPose} headTurn={-0.35} flash={flash} />
      </Place>
    )}
    {tripod && (
      <Place x={SCENIC.tripod.x - 120} y={SCENIC.tripod.y} s={SCENIC.tripod.s}>
        <Tripod view="back" />
      </Place>
    )}
  </ScenicStop>
);


export const S4Creator: React.FC = () => {
  const f = useSF('creator');
  const k01 = bt('creator', 'k01_lastshot');
  const mont = bt('creator', 'montage');
  const k02 = bt('creator', 'k02_tonight');
  const later = local('creator', LATER.at);
  const tripodAt = local('creator', voWordOf('e2_c06_ladakh', 'LADAKH'));

  // A — arrival + "packed for three days in Ladakh"
  if (f < k01.from) {
    const arr = bt('creator', 'arrive');
    const roll = ramp(f, -4, arr.len - 8, EASE.out);
    const hx = -900 + (HIMA.x + 900) * roll;
    const z = 1.0 + 0.06 * ramp(f, arr.len - 8, k01.from, EASE.inOut);
    return (
      <Cam s={z} fx={300} fy={1500}>
        <Lineup f={f} creatorPose={f >= tripodAt ? 'handsOnHips' : 'idle'} tripod={f >= tripodAt} hima={{x: roll < 1 ? hx : HIMA.x, speed: roll < 1 ? 30 * (1 - roll) + 4 : 0}} />
      </Cam>
    );
  }

  // B — to camera
  if (f < mont.from) {
    return (
      <AbsoluteFill>
        <Blurred>
          <Lineup f={f} creatorPose="camera" tripod />
        </Blurred>
        <CaptainToCamera frame={f - k01.from} duration={mont.from - k01.from} look={LOOK.CREATOR} pose="camera" variant="deadpan" background="transparent" push={0.06} />
      </AbsoluteFill>
    );
  }

  // E — three months later
  if (f >= later) {
    return (
      <GroupChat
        frame={f - later}
        beats={{laterAt: 0, phoneAt: local('creator', LATER.phone) - later, sendAt: local('creator', LATER.send) - later, deliveredAt: local('creator', LATER.send) - later + 3, seenAt: local('creator', LATER.send) - later + 10, typingAt: undefined, typingOut: undefined}}
      />
    );
  }

  // C + D — montage under "Seven photo shoots…", then the promise
  const shots = MONTAGE.map((g) => local('creator', g));
  let idx = 0;
  shots.forEach((s, i) => {
    if (f >= s) idx = i;
  });
  const sinceShot = f - shots[idx];
  const flash = f >= shots[0] ? Math.max(0, 1 - sinceShot / 4) : 0;
  const angles = [
    {z: 1.05, fx: 540, fy: 1500},
    {z: 1.25, fx: 380, fy: 1560},
    {z: 1.12, fx: 700, fy: 1480},
    {z: 1.35, fx: 520, fy: 1540},
    {z: 1.08, fx: 300, fy: 1500},
    {z: 1.28, fx: 640, fy: 1560},
    {z: 1.15, fx: 540, fy: 1520},
  ];
  const promise = f >= k02.from;
  const a = promise ? {z: 1.32, fx: 900, fy: 1560} : angles[idx];
  return (
    <AbsoluteFill>
      <Cam s={a.z} fx={a.fx} fy={a.fy}>
        <Lineup f={f} poses={SETS[Math.min(idx, SETS.length - 1)]} creatorPose={promise ? 'thumbsUp' : 'camera'} tripod flash={promise ? 0 : flash} />
      </Cam>
      {/* the 5th shot is the "lighting" one: warm gel */}
      {idx === 4 && !promise && <AbsoluteFill style={{background: 'rgba(255,140,40,0.16)', mixBlendMode: 'multiply'}} />}
      <Flash k={promise ? 0 : flash * 0.85} />
    </AbsoluteFill>
  );
};
