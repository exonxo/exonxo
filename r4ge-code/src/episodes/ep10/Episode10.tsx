import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AudioManager} from '../../audio/AudioManager';
import {Ep10Picture} from './shell';
import {MUSIC, SFX_CUES, VO} from './sound';
import type {SceneKey} from './timeline';
import {StallScene} from './scenes/Stall';
import {GarageScene} from './scenes/Garage';
import {ChecklistScene, GearScene, PackScene, PlanScene} from './scenes/Prep';
import {ArriveScene, DepartScene, HighwayScene, NightScene, RestScene} from './scenes/Road';

export type Episode10Props = {bgm: boolean};
export const EPISODE10_DEFAULTS: Episode10Props = {bgm: true};
const SCENE_C: Record<SceneKey, React.FC> = {stall: StallScene, garage: GarageScene, pack: PackScene, gear: GearScene, plan: PlanScene, depart: DepartScene, highway: HighwayScene, rest: RestScene, night: NightScene, arrive: ArriveScene, checklist: ChecklistScene};

/** Ep10 "Your First Long-Distance Solo Ride": the series band over the opening shot, ten scenes, the screenshot checklist, the logo page. */
export const Episode10Audio: React.FC<Episode10Props> = ({bgm}) => <AudioManager sfx={SFX_CUES} music={bgm ? MUSIC : MUSIC.filter((m) => m.kind === 'ambience')} vo={VO} bgm={bgm} />;
export const Episode10: React.FC<Episode10Props> = ({bgm}) => (
  <AbsoluteFill>
    <Ep10Picture scenes={SCENE_C} />
    <Episode10Audio bgm={bgm} />
  </AbsoluteFill>
);
