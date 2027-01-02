import React from 'react';
import {AbsoluteFill} from 'remotion';
import {HUNTER} from '../../../../components/characters/looks';
import {T, pk} from '../../../../components/edu4/kit';
import {EASE, ramp} from '../../../../lib/anim';
import {Focus, FrameSvg, Place, Stander, bt, mix, useSF} from '../../scenes/common';
import {LoadedHunter} from '../luggage';
import {StallCall} from './call';
import {ChaseRoad, OUR, type Actor, type ChaseCam} from './chase';
import {NewbieRear} from './rear';
import {cmf} from './sceneHighway';
import {actAt, nodAt} from './sceneNight';
import {Stand} from './sceneRest';
import {HillsStop, LODGE, Lodge} from './sets';
import {PlaceSign} from './vehicles';

const SC = 'arrive' as const;
const io = EASE.inOut;
export const AR = (() => {
  const hills = bt(SC, 'hills'), h05 = bt(SC, 'h05_reached'), p09 = bt(SC, 'p09_family'), proud = bt(SC, 'proud');
  return {ride: 24, engine: 24, roll: 30, hills: hills.from, park: h05.from, h05, p09, inset: h05.from + 24, proud: proud.from, wide: proud.from + 13, end: bt(SC, 'tocard').end};
})();

/* ---- the morning after: one tug on the straps, one look at the tyre, and he rides out of the yard */
const LB = {x: 262, y: LODGE.groundY, s: 2.75};
const Morning: React.FC<{f: number}> = ({f}) => {
  const riding = f >= AR.ride;
  const t = f - AR.roll;
  const v = (g: number) => cmf(16) * ramp(g, 0, 18, (x) => x); // cm per frame, pulling away gently
  let cm = 0;
  for (let g = 0; g < t; g++) cm += v(g + 0.5);
  const tug = ramp(f, 1, 6) * (1 - ramp(f, 11, 15)), pull = Math.sin(Math.PI * ramp(f, 6, 11, (x) => x));
  const look = ramp(f, 12, 16) * (1 - ramp(f, 21, 24));
  const nx = LB.x - 52 * LB.s, ns = 2.85;
  const yard = (
    <Lodge frame={f} time="morning" gate={1}>
      <Place x={LB.x + cm * LB.s} y={LB.y} s={LB.s}>
        {riding ? null : <Stand k={1} />}
        <LoadedHunter look={riding ? HUNTER : null} frame={riding ? cm / cmf(10) : f} speed={f >= AR.roll ? 10 : 0} headlight={f >= AR.engine} act={{stop: 1 - ramp(f, AR.roll - 2, AR.roll + 6)}} />
      </Place>
      {riding ? null : (
        <Stander who="HUNTER" f={f} x={nx} y={LB.y + 30} s={ns} a={{pose: 'idle', pitch: 0.2 * tug + 0.5 * look, turn: 0.45 * look, mood: 'neutral'}}
          more={{reach: {b: {to: [(46 * LB.s) / ns + pull * 2.4, (-104 * LB.s + 30) / ns + pull * 4], k: tug}}, sway: {lean: 3 * tug + 7 * look, crouch: 3 * look}}} />
      )}
    </Lodge>
  );
  // close on the luggage and the rear tyre while he checks them, then the whole yard as he rides out
  return riding ? yard : <Focus s={1.4} px={250} py={LB.y + 30} cx={400} cy={1262}>{yard}</Focus>;
};

/* ---- green country, the first hills ahead, the one sign */
const Hills: React.FC<{f: number}> = ({f}) => {
  const t = f - AR.hills;
  const cam: ChaseCam = {F: 2400, H: 300, vpx: 540, vpy: 640, cx: -150};
  const actors: Actor[] = [
    {key: 'me', X: OUR, Z: 1300, node: <NewbieRear f={f} />},
    {key: 'sign', X: -610, Z: 5300 - t * cmf(50), node: <PlaceSign><T x={0} y={-245} t="SILIGURI" size={62} maxW={292} face="head" fill="#FFFFFF" rc="ar-sign" /></PlaceSign>},
  ];
  return <ChaseRoad frame={f} cam={cam} dist={700000 + t * cmf(50)} look="north" actors={actors} clear={[700000 + 3600, 700000 + 6000]} />;
};

/* ---- parked at the lay-by: the call, then the wide shot with his hand on the tank */
const BK = {x: 330, y: 1270, s: 2.4}, NB = {x: 330 + 128 * 2.4, y: 1290, s: 2.5};
const Arrived: React.FC<{f: number}> = ({f}) => {
  const a = actAt(f, [[AR.park, 'phone'], [AR.proud + 2, 'pocket'], [AR.proud + 11, 'idle']], 9);
  const talk = f >= AR.h05.from && f < AR.h05.end ? Math.sin(f * 0.6) * 0.05 : 0;
  const nod = nodAt(f, AR.proud - 2, 12);
  const wide = io(ramp(f, AR.wide, AR.wide + 9));
  const hand = io(ramp(f, AR.wide + 2, AR.wide + 14));
  return (
    <AbsoluteFill>
      <Focus s={mix(1.42, 1.32, wide)} px={500} py={NB.y} cy={1305}>
        <HillsStop frame={f}>
          <Place x={BK.x} y={BK.y} s={BK.s}><Stand k={1} /><LoadedHunter look={null} frame={f} speed={0} /></Place>
          <Stander who="HUNTER" f={f} x={NB.x} y={NB.y} s={NB.s} a={{...a, pitch: talk + nod * 0.3, turn: -0.12 * hand, mood: f >= AR.wide ? 'proud' : 'neutral'}}
            more={{propAt: 0.88, reach: {a: {to: [(-42 * BK.s) / NB.s, (-99 * BK.s - 20) / NB.s], k: hand}}, sway: {lean: -2.5 * hand}}} />
        </HillsStop>
      </Focus>
      <StallCall f={f} x={72} k={pk(f, AR.inset, 9) * (1 - ramp(f, AR.proud, AR.proud + 7))} talk={f >= AR.p09.from && f < AR.p09.end} />
    </AbsoluteFill>
  );
};

export const ArriveShots: React.FC = () => {
  const f = useSF();
  return <AbsoluteFill style={{background: '#3F86DC'}}>{f < AR.hills ? <Morning f={f} /> : f < AR.park ? <Hills f={f} /> : <Arrived f={f} />}</AbsoluteFill>;
};
