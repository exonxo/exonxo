import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {lookAt} from '../../../components/corner/road/cameras';
import {EASE, ramp} from '../../../lib/anim';
import {RIDE} from '../constants';
import {Flash, Motes, Reeds} from '../kit/fx';
import {gold} from '../kit/light';
import {spinOf, type Sample, type Who} from '../kit/rider';
import {Txt} from '../kit/type';
import {Rays, Set3, sunAt} from '../kit/world';
import {CUT} from '../timeline';

/** 50 km/h in a staggered file: left and right of the lane, five metres from bike to bike. Calm hands, lamps on. */
const V = 13.9 / 30, FILE: [Who, number, number][] = [['CAPTAIN', -2.75, 0], ['PLAN', -1.0, -5.4], ['CHAPRII', -2.7, -10.6], ['CREATOR', -1.05, -16], ['LATIF', -2.75, -21.4], ['HUNTER', -1.0, -27]];
const file = (f: number, y0: number, who = FILE): [Who, Sample][] => who.map(([w, x, y], i) => {
  const s = y0 + y + V * f, sway = Math.sin(f / 21 + i * 2.1) * 0.05;
  return [w, {x: x + sway, y: s, heading: -Math.cos(f / 21 + i * 2.1) * 0.3, lean: Math.sin(f / 21 + i * 2.1) * -0.9, speedKmh: 50, spinFront: spinOf(s), spinRear: spinOf(s), bob: Math.sin(f / 3.1 + i * 1.7) * 0.5 + Math.sin(f / 7 + i) * 0.4, headYaw: Math.sin(f / 40 + i * 1.3) * 5, pitch: 1.5}];
});
const INK = '#24121A';

/** out of the sun, past the lens */
const Front: React.FC<{f: number}> = ({f}) => {
  const y = V * f, k = f / 68, sun = {bearing: 196, elev: 6.4}, cam = lookAt({x: -0.95 - 0.25 * k, y: y + 5.7 - 1.1 * k}, 0.62, {x: -1.85 - 0.3 * k, y: y - 4, z: 1.5}, 1500, 180), [sx, sy] = sunAt(cam, sun), on = ramp(f, 1, 7, EASE.out);
  return (
    <AbsoluteFill>
      <Set3 cam={cam} mood="gold" f={f} light={gold(sun.bearing, {shade: 0.75, elev: 12, ro: 1})} sun={sun} riders={file(f, 0)} power={0.55}
        mist={[{depth: 60, y: 1010, h: 90, o: 0.9, v: 0.6}, {depth: 17, y: 1075, h: 60, o: 0.45, v: -1.2}, {depth: 2, y: 1760, h: 150, o: 0.25, v: 5, n: 4}]}>
        <Rays x={sx} y={sy} f={f} k={0.42} from={-74} to={6} n={7} />
        <Motes f={f} k={0.6} />
        <Txt x={540} y={372} t={RIDE.day.split(' ')[0]} size={76} face="head" fill={INK} rc="day" o={on} />
        <Txt x={540} y={520} t={RIDE.day.split(' ').slice(1).join(' ')} size={150} maxW={920} fill={INK} rc="date" o={on} />
      </Set3>
      <Flash f={f} at={0} k={0.8} len={10} col="255,222,164" x={60} y={900} />
    </AbsoluteFill>
  );
};
/** alongside, from the fields: the sun behind them, winter mist on the land */
const Side: React.FC<{f: number}> = ({f}) => {
  const y = 40 + V * f, k = f / 60, sun = {bearing: -84, elev: 7.4}, cam = lookAt({x: -11.6, y: y - 4.6 + 3.4 * k}, 1.05, {x: 0, y: y - 4.4 + 3.2 * k, z: 1.9}, 1230, -90), [sx, sy] = sunAt(cam, sun);
  return (
    <Set3 cam={cam} mood="gold" f={f} fields light={gold(sun.bearing, {shade: 0.9, elev: 14, ro: 1})} sun={sun} riders={file(f, 40)} power={0.5} near={0.6} clear
      mist={[{depth: 70, y: 1010, h: 80, o: 1, v: -1}, {depth: 24, y: 1050, h: 46, o: 0.55, v: -2.4}, {depth: 5, y: 1330, h: 60, o: 0.3, v: -8, n: 4}]}>
      <Rays x={sx} y={sy} f={f + 30} k={0.42} from={176} to={364} n={12} />
      <Reeds f={f} v={46} />
    </Set3>
  );
};
/** and on into the light */
const Sun: React.FC<{f: number}> = ({f}) => {
  const y = 120 + V * f, k = f / 82, sun = {bearing: -9, elev: 5.6}, cam = lookAt({x: -0.8, y: y - 39.5 + 2.2 * k}, 2.2 + 0.7 * k, {x: -1.2, y: y + 12, z: 1.1}, 1640, 0), [sx, sy] = sunAt(cam, sun);
  return (
    <Set3 cam={cam} mood="gold" f={f} light={gold(sun.bearing, {shade: 0.85, elev: 16, ro: 1})} sun={sun} riders={file(f, 120)} power={0.4}
      mist={[{depth: 90, y: 985, h: 80, o: 1, v: 0.6}, {depth: 26, y: 1040, h: 60, o: 0.4, v: -1.4}]}>
      <Rays x={sx} y={sy} f={f + 70} k={0.5} from={188} to={352} n={11} />
      <Motes f={f} k={0.55} seed={9} />
    </Set3>
  );
};
/** the place, over the second and third shot */
const Place: React.FC<{f: number}> = ({f}) => {
  const on = ramp(f, CUT.journey.side + 2, CUT.journey.side + 8, EASE.out);
  return <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><Txt x={540} y={424} t={RIDE.place} size={150} maxW={920} fill={INK} rc="place" o={on} /><Txt x={540} y={506} t={RIDE.town} size={70} maxW={920} fill={INK} rc="town" o={on} /></svg>;
};
export const Journey: React.FC = () => {
  const f = useCurrentFrame(), {side, sun} = CUT.journey;
  return <AbsoluteFill>{f < side ? <Front f={f} /> : f < sun ? <Side f={f - side} /> : <Sun f={f - sun} />}<Place f={f} /></AbsoluteFill>;
};
