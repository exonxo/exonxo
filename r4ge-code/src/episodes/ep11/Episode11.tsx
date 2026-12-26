import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AudioManager} from '../../audio/AudioManager';
import {Ep11Picture} from './shell';
import {MUSIC, SFX_CUES, VO} from './sound';
import type {SceneKey} from './timeline';
import {CommentsScene, HandbooksScene, SummaryScene} from './scenes/Cards';
import {ClutchScene} from './scenes/Clutch';
import {GripScene} from './scenes/Grip';
import {ResearchScene} from './scenes/Research';
import {ReplyScene} from './scenes/Reply';
import {Claim1Scene, Claim2Scene, Claim3Scene} from './scenes/Said';
import {TechniqueScene} from './scenes/Technique';

export type Episode11Props = {bgm: boolean};
export const EPISODE11_DEFAULTS: Episode11Props = {bgm: true};
const SCENE_C: Record<SceneKey, React.FC> = {comments: CommentsScene, claim1: Claim1Scene, clutch: ClutchScene, claim2: Claim2Scene, grip: GripScene, claim3: Claim3Scene, research: ResearchScene, technique: TechniqueScene, handbooks: HandbooksScene, reply: ReplyScene, summary: SummaryScene};

/** Ep11 "Clutch In or Clutch Out?": the series band over the comments, four claims checked, the technique, the handbooks, the screenshot card, the logo page. */
export const Episode11Audio: React.FC<Episode11Props> = ({bgm}) => <AudioManager sfx={SFX_CUES} music={bgm ? MUSIC : MUSIC.filter((m) => m.kind === 'ambience')} vo={VO} bgm={bgm} />;
export const Episode11: React.FC<Episode11Props> = ({bgm}) => (
  <AbsoluteFill>
    <Ep11Picture scenes={SCENE_C} />
    <Episode11Audio bgm={bgm} />
  </AbsoluteFill>
);
