import React from 'react';
import {AbsoluteFill, staticFile, useCurrentFrame} from 'remotion';
import {lookAt} from '../../../components/corner/road/cameras';
import {EASE, ramp} from '../../../lib/anim';
import {RIDE} from '../constants';
import {GloveShot} from '../kit/closeups';
import {Breath, Flash, Motes} from '../kit/fx';
import {night} from '../kit/light';
import type {Sample, Who} from '../kit/rider';
import {Txt} from '../kit/type';
import {Set3} from '../kit/world';
import {CUT, HIT} from '../timeline';

/** A boot comes down beside the exhaust; vapour rolls over the tar. */
const Boot: React.FC<{f: number}> = ({f}) => {
  const land = HIT.boot - CUT.crew.boot, k = ramp(f, land - 7, land, EASE.in), cam = lookAt({x: 1.75 - f * 0.008, y: 1.35}, 0.42, {x: 0.3, y: -0.12, z: 0.27}, 2150, 140);
  const plan: Sample = {x: 0, y: 0, heading: 0, feet: k, bob: Math.sin(f * 2.4) * 0.2 - 0.9 * ramp(f, land, land + 4) + 0.7 * ramp(f, land + 4, land + 10)};
  return (
    <Set3 cam={cam} mood="night" f={f} light={night({ro: 0.85})} riders={[['PLAN', plan], ['CAPTAIN', {x: -2.4, y: 2.6, heading: 0, feet: 1}]]} near={4}
      mist={[{depth: 9, y: 760, h: 160, o: 0.5, v: 2}, {depth: 1.4, y: 1560, h: 170, o: 0.55, v: 4, n: 4}]}>
      <Breath x={120} y={860} f={f} at={[-22, -8, 6, 16]} s={3.4} vx={-2.6} vy={-0.2} k={0.8} />
      <Motes f={f} k={0.45} col="#DCE9FB" y0={700} y1={1800} />
    </Set3>
  );
};

/** The crew side by side in the mist, lamps on, and over them the name of the ride. */
const LINE: [Who, number, number, number][] = [['CAPTAIN', 0, 0, 0], ['PLAN', -1.55, -1.5, 5], ['CHAPRII', 1.5, -1.7, -5], ['CREATOR', -2.85, -3.4, 8], ['LATIF', 2.8, -3.7, -8], ['HUNTER', -0.75, -5.4, 0]];
const Line: React.FC<{f: number}> = ({f}) => {
  const k = f / 75, cam = lookAt({x: -0.25 + 0.5 * k, y: 7.2 - 0.7 * k}, 0.5, {x: 0, y: -0.6, z: 1.86}, 1800, 180);
  const riders = LINE.map(([w, x, y, h], i): [Who, Sample] => [w, {x, y, heading: h, feet: 1, bob: Math.sin(f * 2.3 + i * 2) * 0.18, headYaw: -h * 0.8, pitch: i === 0 ? 3 : 2}]);
  const on = (a: number) => ramp(f, a, a + 5, EASE.out), y0 = 300;
  return (
    <AbsoluteFill>
      <Set3 cam={cam} mood="night" f={f + 200} open light={night({ro: 0.85})} riders={riders} power={0.8} near={8}
        mist={[{depth: 26, y: 1130, h: 130, o: 0.9, v: 0.8}, {depth: 9.6, y: 1220, h: 90, o: 0.5, v: -1.2}, {depth: 5, y: 1420, h: 100, o: 0.45, v: 2}]}
        out={(d) => <>{(['CAPTAIN', 'PLAN', 'CHAPRII'] as const).map((n, i) => { const q = d[n]; return q ? <Breath key={n} x={q.head[0]} y={q.head[1] + 34} f={f} at={[-8 + i * 13, 34 + i * 9]} s={0.62} vx={i === 1 ? -2 : 2} vy={-0.1} k={0.9} /> : null; })}</>}>
        <Motes f={f} k={0.5} />
        <image data-rc="host-logo" href={staticFile('brand/r4ge-logo-white.png')} x={540 - 150} y={y0 - 20} width={300} height={82.1} opacity={on(0)} />
        <Txt x={540} y={y0 + 210} t={RIDE.title[0]} size={170} maxW={920} rc="title-1" o={on(2)} />
        <Txt x={540} y={y0 + 364} t={RIDE.title[1]} size={170} maxW={920} fill="#FF3B2A" rc="title-2" o={on(2)} />
      </Set3>
      <Flash f={f} at={0} k={0.6} len={8} x={540} y={1190} />
    </AbsoluteFill>
  );
};

export const Crew: React.FC = () => {
  const f = useCurrentFrame();
  return f < CUT.crew.boot ? <GloveShot f={f} pull={HIT.pull} /> : f < CUT.crew.line ? <Boot f={f - CUT.crew.boot} /> : <Line f={f - CUT.crew.line} />;
};
