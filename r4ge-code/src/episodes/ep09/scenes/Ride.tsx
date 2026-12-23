import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COUNTRY_CAMS, CountryRoad, countryGroup, type CountryCam} from '../../../components/env/CountryRide';
import type {GroupRiderDef} from '../../../components/corner/road';
import {sampleOf} from '../../ep07/group';
import {ORDER, PRIYA_LIVERY} from '../cast';
import {bt, useSF} from './common';

/** The six on the country road, in riding order: Captain, Priya, R15 rider, Creator, Latif, Classic (sweep). */
export const GROUP9 = countryGroup(ORDER, {seconds: 70});
const sOf = (i: number, c: number) => sampleOf(GROUP9[i], c).s;
export const ridersAt9 = (c: number): GroupRiderDef[] => GROUP9.map((r) => ({who: r.who, sample: sampleOf(r, c), livery: r.who === 'PRIYA' ? PRIYA_LIVERY : undefined}));
/** One camera set-up per beat: the ride clock (frames) it starts on and whose place on the road the camera follows. */
export const RIDE_SHOTS: {beat: string; cam: CountryCam; from: number; s: (c: number) => number; scale?: number}[] = [
  {beat: 'leave', cam: 'rearThreeQuarter', from: 4 * 30, s: (c) => sOf(5, c)},      // the highway: all six ahead of the sweep
  {beat: 'r1', cam: 'closeChase', from: 9 * 30, s: (c) => sOf(1, c)},               // behind her: the pack, the line she holds
  {beat: 'r2', cam: 'lowSide', from: 15 * 30, s: (c) => sOf(1, c)},                 // low and beside her
  {beat: 'r3', cam: 'leadBack', from: 17 * 30, s: (c) => sOf(0, c)},                // looking back: single file through the bends
  {beat: 'r4', cam: 'aerial', from: 21 * 30, s: (c) => (sOf(0, c) + sOf(5, c)) / 2, scale: 1.7},
  {beat: 'r5', cam: 'rearThreeQuarter', from: 25 * 30, s: (c) => sOf(2, c)},        // the R15 rider's view of her, riding properly
];
export const rideClock = (f: number) => {
  const sh = RIDE_SHOTS.find((x) => { const b = bt('ride', x.beat); return f >= b.from && f < b.end; }) ?? RIDE_SHOTS[RIDE_SHOTS.length - 1];
  return {sh, c: sh.from + (f - bt('ride', sh.beat).from)};
};

/* ---------- 5. The ride: no dialogue; her riding says it ---------- */
export const RideShots: React.FC = () => {
  const f = useSF();
  const {sh, c} = rideClock(f);
  return <AbsoluteFill><CountryRoad cam={COUNTRY_CAMS[sh.cam](sh.s(c))} riders={ridersAt9(c)} drawScale={sh.scale ?? 1} /></AbsoluteFill>;
};
