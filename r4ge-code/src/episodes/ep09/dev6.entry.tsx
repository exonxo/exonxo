import React from 'react';
import {AbsoluteFill, Composition, Sequence, registerRoot, useCurrentFrame} from 'remotion';
import {COLORS} from '../../brand/tokens';
import {ensureFonts} from '../../brand/fonts';
import {Grain} from '../../components/fx/Grain';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {Vignette} from '../../components/fx/Vignette';
import {KineticCaptions} from '../../components/hud/KineticCaptions';
import {CAPTION_WORDS} from './captions';
import {ChatOpen} from './scenes/Chat';
import {TeaseScene} from './scenes/Hero';
import {ArrivalScene, MeetScene} from './scenes/Meetup';
import {NightScene} from './scenes/Night';
import {SCENES, type SceneKey} from './timeline';

/** The first five scenes at GLOBAL frames: ENTRY=src/episodes/ep09/dev6.entry.tsx SLIM=1 node scripts/stills.mjs Open name:frame */
ensureFonts();
const C: [SceneKey, React.FC][] = [['tease', TeaseScene], ['night', NightScene], ['chat', ChatOpen], ['meet', MeetScene], ['arrival', ArrivalScene]];
const Cap: React.FC = () => { const f = useCurrentFrame(); return <><Vignette strength={0.16} inner={0.7} /><KineticCaptions frame={f} words={CAPTION_WORDS} y={1440} /><Grain frame={f} opacity={0.02} /></>; };
const Open: React.FC = () => <AbsoluteFill style={{background: COLORS.bg}}><SvgDefs /><AbsoluteFill style={{filter: 'contrast(1.04) saturate(1.05)'}}>{C.map(([k, X]) => <Sequence key={k} from={SCENES[k].from} durationInFrames={SCENES[k].dur}><X /></Sequence>)}</AbsoluteFill><Cap /></AbsoluteFill>;
registerRoot(() => <Composition id="Open" component={Open} durationInFrames={SCENES.arrival.from + SCENES.arrival.dur} fps={30} width={1080} height={1920} />);
