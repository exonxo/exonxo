import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {KineticCaptions} from '../../components/hud/KineticCaptions';
import {CAPTION_WORDS} from './captions';
import {SCENES, type SceneKey} from './timeline';
import {BreakingScene, ConciergeScene, SupportScene, TwistScene} from './scenes/Dhaba9';

/** Ep09 scenes 7 to 10 on their own, with the episode's captions over them (to check the caption band): `ep09c-<scene>`. */
const withCaptions = (k: SceneKey, C: React.FC): React.FC => () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background: '#161516'}}><C /><KineticCaptions frame={f + SCENES[k].from} words={CAPTION_WORDS} y={1440} /></AbsoluteFill>;
};
const LIST: [SceneKey, React.FC][] = [['concierge', ConciergeScene], ['breaking', BreakingScene], ['twist', TwistScene], ['support', SupportScene]];
export const previews9c = LIST.map(([k, C]) => ({id: `ep09c-${k}`, component: withCaptions(k, C), durationInFrames: SCENES[k].dur}));
