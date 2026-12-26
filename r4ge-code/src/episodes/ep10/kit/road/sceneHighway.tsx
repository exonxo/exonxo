import React from 'react';
import {AbsoluteFill} from 'remotion';
import {HUNTER} from '../../../../components/characters/looks';
import {C4, Pill, pk} from '../../../../components/edu4/kit';
import {HIGHWAY, HighwaySide} from '../../../../components/env/HighwaySide';
import {EASE, ramp} from '../../../../lib/anim';
import {Cam, Place, bt, mix, useSF, w} from '../../scenes/common';
import {LoadedHunter} from '../luggage';
import {ChaseRoad, ONCOMING, OUR, chaseProject, roadQuad, type Actor, type ChaseCam} from './chase';
import {GapCounter, Mark, NoGo, TickRow} from './hud';
import {NewbieRear} from './rear';
import {BlindZones, NewbieTop, TOP, TRUCK, TopRoad, TruckTop} from './top';
import {AutoRear, BusFront, CarRear, Hut, Haystack, MarkerPost, Shop, TractorRear, Villager} from './vehicles';

/** km/h → cm per frame */
export const cmf = (kmh: number) => (kmh * 100000) / 3600 / 30;
const io = EASE.inOut;

/* ------------------------------------------------------------------ the shots and their cut points (local frames) */
const SC = 'highway' as const;
export const HW = (() => {
  const paceLine = bt(SC, 'c12_pace'), paceBeat = bt(SC, 'pace'), over = bt(SC, 'c14_overtake'), pass = bt(SC, 'pass'), trucks = bt(SC, 'c15_trucks'), village = bt(SC, 'village');
  /** the car ahead passes the post here; he passes it exactly three seconds (90 frames) later */
  const T0 = paceBeat.from + 9;
  return {
    pace: paceLine.from, // side tracking ends, the chase view starts
    gap: paceBeat.from, // long lens: the car ahead and the post
    T0, T1: T0 + 90,
    more: w(SC, 'c13_gap', 'MORE'),
    over: over.from, // the tractor
    passEnd: pass.end,
    truck: trucks.from, // the high view
    village: w(SC, 'c15_trucks', 'BEFORE') - 4, // the village
    end: village.end,
  };
})();

/* ------------------------------------------------------------------ 0. side tracking: the loaded Hunter on the highway */
const SIDE_KMH = 55;
const Open: React.FC<{f: number}> = ({f}) => (
  <Cam s={mix(1.0, 1.05, ramp(f, 0, HW.pace, EASE.out))} fx={520} fy={1100}>
    <HighwaySide frame={f} scroll={2400 + f * cmf(SIDE_KMH) * 3.6} noLaneLine noMilestones dhabaSign={false}>
      <Place x={300} y={HIGHWAY.laneY.far} s={HIGHWAY.pxPerCm * HIGHWAY.farScale}><LoadedHunter look={HUNTER} frame={f} speed={SIDE_KMH} /></Place>
    </HighwaySide>
  </Cam>
);

/* ------------------------------------------------------------------ 1. his own pace: a faster car goes by and he lets it go */
const KMH = 50;
const PaceShot: React.FC<{f: number}> = ({f}) => {
  const t = f - HW.pace;
  const cam: ChaseCam = {F: 2400, H: 300, vpx: 540, vpy: 640, cx: -70};
  const carZ = 330 + Math.max(0, t - 4) * cmf(52);
  const carX = mix(ONCOMING, OUR, io(ramp(carZ, 2300, 3500)));
  const actors: Actor[] = [
    {key: 'me', X: OUR, Z: 1200, node: <NewbieRear f={f} />},
    {key: 'car', X: carX, Z: carZ, node: <CarRear paint="#2F5D8C" />},
  ];
  return <ChaseRoad frame={f} cam={cam} dist={90000 + t * cmf(KMH)} actors={actors} />;
};

/* ------------------------------------------------------------------ 2. the three-second gap */
const G_ZB = 2500, G_GAP = 90 * cmf(KMH);
const GapShot: React.FC<{f: number}> = ({f}) => {
  const {T0, T1} = HW;
  const cam: ChaseCam = {F: 5000, H: 315, vpx: 540, vpy: 620, cx: -225};
  const wide = io(ramp(f, T1 + 10, T1 + 50));
  const v = cmf(KMH);
  const distOf = (g: number) => (g - HW.gap) * v - 0.1 * v * 40 * io(ramp(g, T1 + 10, T1 + 50));
  const dist = distOf(f);
  const front = G_ZB + 170; // his front tyre
  const carZ = front + G_GAP + wide * G_GAP * 0.55;
  const postZ = distOf(T0) + front + G_GAP - dist;
  const postX = OUR - 255;
  const cnt = f - T0;
  const mark = 0.5 + 0.5 * Math.sin(f * 0.5);
  const actors: Actor[] = [
    {key: 'me', X: OUR, Z: G_ZB, node: <NewbieRear f={f} />},
    {key: 'car', X: OUR, Z: carZ, node: <CarRear paint="#F1F2F0" />},
    {key: 'post', X: postX, Z: postZ, node: <MarkerPost glow={f < T1 ? 0.6 + 0.4 * mark : 1 - ramp(f, T1, T1 + 8)} />},
  ];
  const lineK = 1 - ramp(f, T1 + 2, T1 + 10);
  const brK = ramp(f, T1 + 2, T1 + 12, EASE.out);
  const b0 = front + 40, b1 = b0 + (carZ - 40 - b0) * brK;
  const cntK = ramp(f, HW.gap + 1, HW.gap + 8, EASE.out) * (1 - ramp(f, T1 + 24, T1 + 32));
  return (
    <ChaseRoad
      frame={f} cam={cam} dist={200000 + dist} actors={actors}
      ground={<g>
        {postZ > 200 && lineK > 0 ? <path d={roadQuad(cam, -350, -8, postZ + 26, postZ - 26)} fill={C4.amber} opacity={0.85 * lineK} /> : null}
        {brK > 0 ? <g>
          <path d={roadQuad(cam, OUR + 96, OUR + 124, b1, b0)} fill={C4.good} />
          <path d={roadQuad(cam, OUR + 60, OUR + 160, b0 + 26, b0)} fill={C4.good} />
          <path d={roadQuad(cam, OUR + 60, OUR + 160, b1, b1 - 60)} fill={C4.good} />
        </g> : null}
      </g>}
    >
      <GapCounter x={540} y={372} t={cnt} k={cntK} rc="gap" />
      <Pill x={540} y={548} t="MORE WHEN IT'S WET, DARK OR BUSY" size={41} bg={C4.amber} fg={C4.ink} k={pk(f, HW.more, 9)} rc="gap-more" />
    </ChaseRoad>
  );
};

/* ------------------------------------------------------------------ 3. the overtake */
const O_GAP = 1200, O_REL = 48, O_KMH = 15; // 12 m behind a tractor at walking-fast pace is three seconds
const OverShot: React.FC<{f: number}> = ({f}) => {
  const t = f - HW.over;
  const OUT = 72, BACK = 118; // he moves out, he moves back
  const u = Math.max(0, Math.min(16, t - OUT));
  const relB = -O_GAP + 0.5 * (O_REL / 16) * u * u + Math.max(0, t - OUT - 16) * O_REL; // his place along the road, from the tractor's rear wheels
  // the camera leaves him: it rises behind the tractor so that the road ahead of it stays in view
  const q = io(ramp(t, OUT - 2, OUT + 40)), qd = io(ramp(t, OUT + 12, OUT + 52));
  const D = mix(O_GAP + 1300, 1500, qd);
  const out = io(ramp(t, OUT, OUT + 16)), back = io(ramp(t, BACK, BACK + 16));
  const cam: ChaseCam = {F: mix(2600, 2300, q), H: mix(300, 650, q), vpx: 540, vpy: mix(640, 300, q), cx: mix(-215, -30, out)};
  const xb = mix(mix(OUR, ONCOMING, out), OUR, back);
  const lean = 5 * Math.sin(Math.PI * ramp(t, OUT, OUT + 16, (x) => x)) - 5 * Math.sin(Math.PI * ramp(t, BACK, BACK + 16, (x) => x));
  const busZ = 5000 - t * 85;
  const look = 0.3 * ramp(t, 46, 52) * (1 - ramp(t, 52, 54)) + 0.9 * ramp(t, 54, 60, io) * (1 - ramp(t, 65, 71, io));
  const indicator = t >= 60 && t < OUT + 20 ? 'right' as const : t >= BACK - 8 && t < BACK + 16 ? 'left' as const : null;
  const actors: Actor[] = [
    {key: 'me', X: xb, Z: D + relB, node: <NewbieRear f={indicator === 'right' ? t - 60 : indicator === 'left' ? t - BACK + 8 : f} indicator={indicator} headTurn={look} lean={lean} />},
    {key: 'tractor', X: OUR, Z: D, node: <TractorRear frame={f} />},
    {key: 'bus', X: ONCOMING, Z: busZ, node: <BusFront />},
  ];
  const lanePt = chaseProject(cam, ONCOMING, D + 500);
  const noK = pk(t, 12, 8) * (1 - ramp(t, 42, 48));
  const okK = pk(t, 48, 8) * (1 - ramp(t, OUT - 2, OUT + 6));
  const ticks: [string, number][] = [['MIRRORS', 50], ['BLIND SPOT', 56], ['SIGNAL', 62]];
  return (
    <ChaseRoad frame={f} cam={cam} dist={320000 + t * cmf(O_KMH) - D} actors={actors}>
      <NoGo x={lanePt.x + 40} y={lanePt.y - 70} s={1.15} k={noK} />
      <Mark x={lanePt.x + 40} y={lanePt.y - 70} r={58} ok k={okK} />
      {ticks.map(([s, at], i) => <TickRow key={s} x={96} y={330 + i * 92} t={s} k={pk(t, at, 8)} rc={`ov-${i}`} />)}
    </ChaseRoad>
  );
};

/* ------------------------------------------------------------------ 4. the truck's blind zones, from above */
const sinEase = (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x);
const TruckShot: React.FC<{f: number}> = ({f}) => {
  const t = f - HW.truck, n = HW.village - HW.truck;
  const k = 0.6, DRAW = 1.4;
  const drop = ramp(t, 6, n - 8, sinEase);
  const y = mix(840, 1580, drop);
  const side = ramp(t, n - 26, n - 6, sinEase);
  const x = mix(TOP.right, TOP.left, side);
  const cy = mix(300, -30, ramp(t, 4, n - 6, sinEase));
  const zk = 0.82 + 0.18 * Math.sin(f * 0.35);
  return (
    <TopRoad scroll={500 + t * cmf(60)} k={k} cy={cy}>
      <g transform={`translate(${TOP.left} 0)`}>
        <BlindZones k={zk} />
        <TruckTop />
      </g>
      <g transform={`translate(${x} ${y}) rotate(${(-8 * Math.sin(Math.PI * side)).toFixed(2)}) scale(${DRAW})`}>
        <NewbieTop f={f} brake={t >= 6 && t < 30} indicator={t >= n - 40 && t < n - 6 ? 'left' : null} />
      </g>
      <g transform={`scale(${1 / k}) translate(${-540} ${-cy})`}>
        <Pill x={806} y={336} t="BLIND ZONES" size={46} bg={C4.red} k={pk(t, 2, 8)} rc="blind" />
      </g>
    </TopRoad>
  );
};

/* ------------------------------------------------------------------ 5. the village and its junction */
const V0 = 500000;
const VillageShot: React.FC<{f: number}> = ({f}) => {
  const t = f - HW.village;
  // he has rolled off before the first house and goes through at half his highway pace
  const kmh = (g: number) => mix(46, 26, ramp(g, 0, 52, sinEase));
  let cm = 0;
  for (let g = 0; g < t; g++) cm += cmf(kmh(g + 0.5));
  const cam: ChaseCam = {F: 2100, H: 300, vpx: 540, vpy: 640, cx: -90};
  const Z = (z: number) => z - cm;
  const xb = mix(OUR, OUR + 50, io(ramp(t, 24, 60)));
  const J0 = 4700, J1 = 5120; // the side road
  const actors: Actor[] = [
    {key: 'me', X: xb, Z: 1300, node: <NewbieRear f={f} brake={t >= 2 && t < 50} />},
    {key: 'shopL', X: -730, Z: Z(3300), node: <Shop />},
    {key: 'w1', X: -480, Z: Z(3440), node: <Villager kind="woman" frame={f} seed={1} />},
    {key: 'c1', X: -530, Z: Z(3500), node: <Villager kind="child" frame={f} seed={2} />},
    {key: 'auto', X: -452, Z: Z(4050), node: <AutoRear />},
    {key: 'hutL1', X: -790, Z: Z(4150), node: <Hut seed={1} />},
    {key: 'hayL', X: -1250, Z: Z(4500), node: <Haystack />},
    {key: 'hutL2', X: -800, Z: Z(5500), node: <Hut wall="#C9D8D2" seed={2} />},
    {key: 'm1', X: -500, Z: Z(5650), node: <Villager kind="man" frame={f} seed={3} />},
    {key: 'shopL2', X: -760, Z: Z(6700), node: <Shop cloth="#B4552F" />},
    {key: 'hutL3', X: -820, Z: Z(8000), node: <Hut seed={3} />},
    {key: 'hutR1', X: 780, Z: Z(3800), node: <Hut wall="#E4D3B0" seed={4} />},
    {key: 'hayR', X: 860, Z: Z(4500), node: <Haystack />},
    {key: 'shopR', X: 760, Z: Z(5300), node: <Shop cloth="#3F6FB0" />},
    {key: 'm2', X: 500, Z: Z(5380), node: <Villager kind="man" tone="#E9D8B0" frame={f} seed={5} />},
    {key: 'hutR2', X: 800, Z: Z(6500), node: <Hut wall="#DDBE92" seed={5} />},
    {key: 'hutR3', X: 820, Z: Z(7800), node: <Hut wall="#C9D8D2" seed={6} />},
  ];
  const z0 = Math.max(100, Z(J0)), z1 = Z(J1);
  return (
    <ChaseRoad
      frame={f} cam={cam} dist={V0 + cm} actors={actors} clear={[V0 + 2500, V0 + 9000]}
      ground={z1 > 110 ? <g>
        <path d={roadQuad(cam, -3200, -400, z1 + 40, z0 - 40)} fill="#B39A76" />
        <path d={roadQuad(cam, -3200, -400, z1, z0)} fill="#3A3D43" />
        <path d={roadQuad(cam, -346, -326, z1, z0)} fill="#33363B" />
      </g> : null}
    />
  );
};

export const HighwayShots: React.FC = () => {
  const f = useSF();
  return (
    <AbsoluteFill style={{background: '#2F6FD0'}}>
      {f < HW.pace ? <Open f={f} /> : f < HW.gap ? <PaceShot f={f} /> : f < HW.over ? <GapShot f={f} /> : f < HW.truck ? <OverShot f={f} /> : f < HW.village ? <TruckShot f={f} /> : <VillageShot f={f} />}
    </AbsoluteFill>
  );
};
