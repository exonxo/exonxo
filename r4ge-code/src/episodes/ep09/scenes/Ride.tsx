import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COUNTRY_CAMS, TRACK, CountryRoad, countryGroup, type CountryCam} from '../../../components/env/CountryRide';
import type {GroupRiderDef} from '../../../components/corner/road';
import {sampleOf, type GroupSample} from '../../ep07/group';
import {ORDER, PRIYA_LIVERY} from '../cast';
import {bt, useSF} from './common';

/** The six on the country road, in riding order: Captain, Priya, R15 rider, Creator, Latif, Classic (sweep). */
export const GROUP9 = countryGroup(ORDER, {seconds: 70});
const sOf = (i: number, c: number) => sampleOf(GROUP9[i], c).s;
/** the `weave` shot: he snakes from side to side INSIDE his own lane (nobody beside him, nobody passed): the thing the Captain laughs at */
const SNAKE = {a: 0.95, t: 34}; // metres to each side, frames per full zigzag
const snake = (g: GroupSample, l: number): GroupSample => {
  const w = (Math.PI * 2) / SNAKE.t, y = SNAKE.a * Math.sin(w * l), vy = SNAKE.a * w * 30 * Math.cos(w * l), ay = -Math.sin(w * l);
  const p = TRACK.point(g.s, y);
  return {...g, x: p.x, y: p.y, offset: y, heading: p.heading - ((Math.atan(vy / (g.kmh / 3.6)) * 180) / Math.PI) * 0.8, lean: g.lean - 24 * ay, bar: g.bar - 5 * ay};
};
export const ridersAt9 = (c: number, weave?: number): GroupRiderDef[] => GROUP9.map((r) => ({who: r.who, sample: weave !== undefined && r.who === 'CHAPRII' ? snake(sampleOf(r, c), weave) : sampleOf(r, c), livery: r.who === 'PRIYA' ? PRIYA_LIVERY : undefined}));
/** One camera set-up per beat: the ride clock (frames) it starts on and whose place on the road the camera follows. */
export const RIDE_SHOTS: {beat: string; cam: CountryCam; from: number; s: (c: number) => number}[] = [
  {beat: 'leave', cam: 'rearThreeQuarter', from: 4 * 30, s: (c) => sOf(5, c)},      // the highway: all six ahead of the sweep
  {beat: 'r1', cam: 'closeChase', from: 9 * 30, s: (c) => sOf(1, c)},               // behind her: the pack, the line she holds
  {beat: 'weave', cam: 'closeChase', from: 11 * 30, s: (c) => sOf(2, c)},           // behind the R15 rider: he snakes, she holds her line ahead of him
];
export const rideClock = (f: number) => {
  const sh = RIDE_SHOTS.find((x) => { const b = bt('ride', x.beat); return f >= b.from && f < b.end; }) ?? RIDE_SHOTS[RIDE_SHOTS.length - 1];
  return {sh, c: sh.from + (f - bt('ride', sh.beat).from)};
};

/* ---------- 5. The ride: no dialogue; her riding says it ---------- */
export const RideShots: React.FC = () => {
  const f = useSF();
  const {sh, c} = rideClock(f);
  return <AbsoluteFill><CountryRoad cam={COUNTRY_CAMS[sh.cam](sh.s(c))} riders={ridersAt9(c, sh.beat === 'weave' ? f - bt('ride', 'weave').from : undefined)} /></AbsoluteFill>;
};
