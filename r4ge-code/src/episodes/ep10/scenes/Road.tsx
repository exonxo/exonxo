import React from 'react';
import {AR, ArriveShots} from '../kit/road/sceneArrive';
import {DP, DepartShots} from '../kit/road/sceneDepart';
import {HW, HighwayShots} from '../kit/road/sceneHighway';
import {NT, NightShots} from '../kit/road/sceneNight';
import {RS, RestShots} from '../kit/road/sceneRest';

/**
 * Scenes 6 to 10: the departure, the highway, the rest stop, the night, Siliguri. The shots are in kit/road/scene*.tsx;
 * the frames below (all LOCAL to their scene) are taken from the same constants the shots are drawn from.
 */
export const DepartScene: React.FC = () => <DepartShots />;
export const HighwayScene: React.FC = () => <HighwayShots />;
export const RestScene: React.FC = () => <RestShots />;
export const NightScene: React.FC = () => <NightShots />;
export const ArriveScene: React.FC = () => <ArriveShots />;

type RoadScene = 'depart' | 'highway' | 'rest' | 'night' | 'arrive';
/** Sounds the picture asks for, at LOCAL frames. */
export const CUES_ROAD: Record<RoadScene, {at: number; kind: string}[]> = {
  depart: [
    {at: DP.tug + 9, kind: 'strap'},
    {at: DP.buzz, kind: 'message'},
    {at: DP.engine, kind: 'engine_start'},
  ],
  highway: [
    {at: HW.pace + 24, kind: 'pass_by'}, // the faster car draws level and goes by
    {at: HW.T0, kind: 'tick'}, // the car ahead passes the post
    {at: HW.T0 + 30, kind: 'count'}, {at: HW.T0 + 60, kind: 'count'}, {at: HW.T1, kind: 'count'}, // 1, 2, 3
    {at: HW.over + 43, kind: 'pass_by'}, // the oncoming bus goes by
    {at: HW.over + 50, kind: 'tick'}, {at: HW.over + 56, kind: 'tick'}, {at: HW.over + 62, kind: 'tick'}, // MIRRORS, BLIND SPOT, SIGNAL
    {at: HW.over + 60, kind: 'indicator'}, // right, before he moves out
    {at: HW.over + 110, kind: 'indicator'}, // left, before he moves back
    {at: HW.village - 40, kind: 'indicator'}, // left, as he tucks in behind the truck
  ],
  rest: [
    {at: RS.standDown, kind: 'stand'},
    {at: RS.engineOff, kind: 'engine_off'},
    {at: RS.lift, kind: 'helmet'}, // off
    {at: RS.hang, kind: 'helmet'}, // onto the mirror
    {at: RS.water - 4, kind: 'bottle'},
    {at: RS.ring, kind: 'phone_ring'},
    {at: RS.tug + 2, kind: 'strap'},
  ],
  night: [
    {at: NT.h04.from - 22, kind: 'phone_ring'},
    {at: NT.msg, kind: 'message'},
  ],
  arrive: [
    {at: 0, kind: 'birds'},
    {at: 8, kind: 'strap'},
    {at: AR.engine, kind: 'engine_start'},
  ],
};
/** LOCAL frame ranges in which his engine is heard running. */
export const RIDING: Record<RoadScene, [number, number][]> = {
  depart: [[DP.engine, DP.end]],
  highway: [[0, HW.end]],
  rest: [[0, RS.engineOff]],
  night: [],
  arrive: [[AR.engine, AR.park]], // the cut to the lay-by ends it: he is already off the bike there
};
