import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AudioManager} from '../../audio/AudioManager';
import {Ep12Picture} from './shell';
import {MUSIC, SFX_CUES, VO} from './sound';
import type {SceneKey} from './timeline';
import {ArgueScene} from './scenes/Argue';
import {QuestionScene} from './scenes/Question';
import {EarlierScene} from './scenes/Earlier';
import {ThreeScene} from './scenes/Three';
import {CentralScene} from './scenes/Central';
import {StatesScene} from './scenes/States';
import {ChallanScene} from './scenes/Challan';
import {BackScene} from './scenes/Back';
import {VerdictScene} from './scenes/Verdict';
import {RoastScene} from './scenes/Roast';
import {SummaryScene} from './scenes/Summary';

export type Episode12Props = {bgm: boolean};
export const EPISODE12_DEFAULTS: Episode12Props = {bgm: true};
const SCENE_C: Record<SceneKey, React.FC> = {argue: ArgueScene, question: QuestionScene, earlier: EarlierScene, three: ThreeScene, central: CentralScene, states: StatesScene, challan: ChallanScene, back: BackScene, verdict: VerdictScene, roast: RoastScene, summary: SummaryScene};

/** Ep12 "Can Traffic Police Fine You for Using an Intercom?": cold open at the checkpoint, the law, the checkpoint again, the verdict, the roast, two still cards, the logo page. */
export const Episode12Audio: React.FC<Episode12Props> = ({bgm}) => <AudioManager sfx={SFX_CUES} music={bgm ? MUSIC : MUSIC.filter((m) => m.kind === 'ambience')} vo={VO} bgm={bgm} />;
export const Episode12: React.FC<Episode12Props> = ({bgm}) => (
  <AbsoluteFill>
    <Ep12Picture scenes={SCENE_C} />
    <Episode12Audio bgm={bgm} />
  </AbsoluteFill>
);
