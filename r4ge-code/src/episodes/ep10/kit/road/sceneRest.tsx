import React from 'react';
import {AbsoluteFill} from 'remotion';
import {HUNTER} from '../../../../components/characters/looks';
import {RestArea} from '../../../../components/env/RestArea';
import {EASE, ramp} from '../../../../lib/anim';
import {pk} from '../../../../components/edu4/kit';
import {Focus, FrameSvg, Place, bt, mix, useSF, w} from '../../scenes/common';
import {LoadedHunter} from '../luggage';
import {BackPhone, HunterHelmetBack, NewbieBack, REST_POSE, WaterBottle, poseAt, type BackPose, type V2} from './back';
import {StallCall} from './call';
import {ClockChip, FatiguePanel} from './icons';
import {cmf} from './sceneHighway';

/** SCENE 8, the rest stop. All of it is one place: the tea stall's parking strip, the Hunter on its stand, Newbie beside it. */
const SC = 'rest' as const;
const io = EASE.inOut;
/** the Hunter (rear-axle ground point and px per cm, in the set's own px) and where Newbie stands in front of it */
const BK = {x: 420, y: 1345, s: 2.1}, NB = {x: 420 + 48 * 2.1, y: 1388, s: 2.2};
/** a point of the bike (its cm) in Newbie's cm */
const onBike = (x: number, y: number): V2 => [(BK.x + x * BK.s - NB.x) / NB.s, (BK.y + y * BK.s - NB.y) / NB.s];
const MIRROR = onBike(97, -123.4), BAG = onBike(2, -112), STRAP = onBike(10, -101);

export const RS = (() => {
  const line = bt(SC, 'c16_rest'), call = bt(SC, 'call'), well = bt(SC, 'h06_well'), race = bt(SC, 'p10_race'), straps = bt(SC, 'straps');
  const cut = line.from;
  return {
    cut, // he is off the bike
    stop: 32, standDown: 34, engineOff: 36,
    hands: cut + 12, lift: cut + 23, bare: cut + 24, hang: cut + 56, // the helmet
    tired: w(SC, 'c16_rest', 'TIRED'), ninety: w(SC, 'c16_rest', 'NINETY'),
    water: w(SC, 'c16_rest', 'WATER'), stretch: w(SC, 'c16_rest', 'STRETCH'),
    panelOut: well.from + 10,
    call: call.from, ring: call.from + 14, ear: call.from + 27,
    well, race,
    inset: well.from + 22,
    straps: straps.from, tug: straps.from + 19, end: straps.end,
  };
})();

const R0 = REST_POSE;
const P = (o: Partial<BackPose>): BackPose => ({...R0, ...o});
const KEYS: [number, BackPose][] = (() => {
  const {cut, water, stretch, call, straps} = RS;
  const helm = P({L: [-15.5, -150], R: [15.5, -150]}), lift = P({L: [-15.5, -172], R: [15.5, -172]});
  const hang = P({R: [MIRROR[0], MIRROR[1] + 1]}), bag = P({L: [BAG[0], BAG[1] + 7.5]}), out = P({L: [BAG[0] + 2, BAG[1] - 15]});
  const drink = P({L: [-7, -157], tip: 1}), up = P({L: [-9, -186], R: [9, -186], rise: 2.4});
  const pocket = P({R: [16, -97]}), side = P({R: [27.5, -101]}), ear = P({R: [13.6, -150.5]});
  const s0 = water - 23, t0 = stretch + 6;
  return [
    [cut + 12, R0], [cut + 20, helm], [cut + 23, helm], [cut + 33, lift], [cut + 44, P({R: [38, -152]})], [cut + 56, hang], [cut + 60, hang], [cut + 72, R0],
    [s0, R0], [s0 + 8, bag], [s0 + 10, bag], [s0 + 18, out], [s0 + 25, drink], [water + 14, drink], [water + 19, out], [water + 20, out], [water + 26, bag], [water + 28, bag],
    [t0 + 8, up], [t0 + 16, {...up, lean: -7}], [t0 + 26, {...up, lean: 7}], [t0 + 33, up], [t0 + 44, R0],
    [call + 1, R0], [call + 9, pocket], [call + 11, pocket], [call + 16, side], [call + 19, side], [call + 27, ear],
    [straps, ear], [straps + 9, pocket], [straps + 11, pocket], [straps + 18, P({L: [STRAP[0], STRAP[1]]})], [straps + 21, P({L: [STRAP[0] + 3.4, STRAP[1] + 5.6]})], [straps + 24, P({L: [STRAP[0], STRAP[1]]})], [straps + 30, R0],
  ];
})();

export const Stand: React.FC<{k: number}> = ({k}) => (
  <g transform={`rotate(${mix(-78, 0, k).toFixed(1)} 62 -31)`}>
    <path d="M 62 -31 L 45 -1.4" stroke="#0D0D0D" strokeWidth={4.4} strokeLinecap="round" /><path d="M 62 -31 L 45 -1.4" stroke="#8E949B" strokeWidth={2.4} strokeLinecap="round" />
    <path d="M 40 -0.8 L 50 -1.6" stroke="#0D0D0D" strokeWidth={3.6} strokeLinecap="round" />
  </g>
);

const PullIn: React.FC<{f: number}> = ({f}) => {
  const v0 = cmf(12), T = RS.stop;
  const left = f < T ? (0.5 * v0 * (T - f) * (T - f)) / T : 0; // cm still to roll
  const gone = 0.5 * v0 * T - left;
  return (
    <Focus s={1.12} px={560} py={1388} cy={1290}>
      <RestArea frame={f}>
        <Place x={BK.x - left * BK.s} y={BK.y} s={BK.s}>
          <Stand k={ramp(f, T + 1, RS.standDown + 2)} />
          <LoadedHunter look={HUNTER} frame={gone / cmf(10)} speed={f < T ? 10 : 0} brakeLight={f < T + 3} act={{stop: ramp(f, T - 2, T + 6)}} />
        </Place>
      </RestArea>
    </Focus>
  );
};

const AtStall: React.FC<{f: number}> = ({f}) => {
  const {cut, water, call, straps} = RS;
  const pose0 = poseAt(f, KEYS);
  // small life: he talks (the head bobs), he nods while he listens
  const talk = f >= RS.well.from && f < RS.well.end ? 0.1 + 0.08 * Math.sin(f * 0.6) : 0;
  const nod = 0.5 * (Math.sin(Math.PI * ramp(f, RS.race.from + 10, RS.race.from + 24, (x) => x)) + Math.sin(Math.PI * ramp(f, RS.race.end - 16, RS.race.end - 2, (x) => x)));
  const pose: BackPose = {...pose0, tip: (pose0.tip ?? 0) + talk + nod * 0.5};
  const worn = f < RS.lift, hung = f >= RS.hang;
  // the helmet in his hands: between both gloves as it comes off, then hanging from the right one
  const one = io(ramp(f, cut + 33, cut + 44));
  const hc: V2 = [mix((pose.L[0] + pose.R[0]) / 2, pose.R[0] + 2, one), mix((pose.L[1] + pose.R[1]) / 2 - 5.5, pose.R[1] + 14.5, one)];
  const hungAt: V2 = [MIRROR[0] + 2, MIRROR[1] + 15.5];
  const helmetNode = <g transform={`rotate(${(one * 6).toFixed(1)})`}><HunterHelmetBack /></g>;
  // the bottle: out of the tail bag, to his mouth, back into the bag
  const s0 = water - 23;
  const inBag = (f >= s0 + 8 && f < s0 + 18) || (f >= water + 20 && f < water + 28), inHand = f >= s0 + 18 && f < water + 20;
  const drinkK = ramp(f, s0 + 18, s0 + 25) * (1 - ramp(f, water + 14, water + 19));
  const bottleUp = <g transform={`translate(0 7) rotate(${(drinkK * 128).toFixed(1)} 0 -7)`}><WaterBottle /></g>;
  // the phone: out of the pocket, to his ear, back into the pocket
  const phoneK = ramp(f, call + 9, call + 12) * (1 - ramp(f, straps + 8, straps + 11));
  const edge = ramp(f, call + 19, call + 26) * (1 - ramp(f, straps + 1, straps + 7));
  const phone = phoneK > 0 ? <g opacity={phoneK} transform={`translate(${(-1.4 * edge).toFixed(2)} ${mix(3, -3.5, edge).toFixed(2)}) scale(${mix(1, 0.32, edge).toFixed(3)} 1)`}><BackPhone /></g> : null;
  const stretching = f >= RS.stretch + 9 && f < RS.stretch + 46;
  return (
    <Focus s={1.72} px={560} py={1388} cy={1330}>
      <RestArea frame={f}>
        {inBag ? <Place x={NB.x} y={NB.y} s={NB.s}><g transform={`translate(${pose.L[0]} ${pose.L[1] + 7})`}><WaterBottle /></g></Place> : null}
        <Place x={BK.x} y={BK.y} s={BK.s}><Stand k={1} /><LoadedHunter look={null} frame={f} speed={0} /></Place>
        {hung ? <Place x={NB.x} y={NB.y} s={NB.s}><g transform={`translate(${hungAt[0]} ${hungAt[1]}) rotate(6)`}><HunterHelmetBack /></g></Place> : null}
        <Place x={NB.x} y={NB.y} s={NB.s}>
          <NewbieBack
            f={f} pose={pose} helmet={worn} openHands={stretching} backL={drinkK > 0.35}
            top={!worn && !hung ? <g transform={`translate(${hc[0].toFixed(2)} ${hc[1].toFixed(2)})`}>{helmetNode}</g> : null}
            upL={inHand ? bottleUp : null} inR={phone}
          />
        </Place>
      </RestArea>
    </Focus>
  );
};

export const RestShots: React.FC = () => {
  const f = useSF();
  const out = ramp(f, RS.panelOut, RS.panelOut + 8);
  return (
    <AbsoluteFill style={{background: '#2F6FD0'}}>
      {f < RS.cut ? <PullIn f={f} /> : <AtStall f={f} />}
      <FrameSvg>
        <FatiguePanel f={f} at={RS.tired} out={out} />
        <ClockChip x={792} y={644} t="90 MIN TO 2 H" k={pk(f, RS.ninety, 9) * (1 - out)} rc="rest-clock" />
      </FrameSvg>
      <StallCall f={f} x={646} y={470} w={362} h={322} z={1.04} k={pk(f, RS.inset, 9) * (1 - ramp(f, RS.straps + 2, RS.straps + 9))} talk={f >= RS.race.from && f < RS.race.end} />
    </AbsoluteFill>
  );
};
