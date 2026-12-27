import React from 'react';
import {AbsoluteFill, Composition, Sequence, registerRoot, useCurrentFrame} from 'remotion';
import {COLORS} from '../../brand/tokens';
import {ensureFonts} from '../../brand/fonts';
import {Grain} from '../../components/fx/Grain';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {Vignette} from '../../components/fx/Vignette';
import {KineticCaptions} from '../../components/hud/KineticCaptions';
import {CAPTION_WORDS} from './captions';
import {BreakingScene, ConciergeScene, SupportScene, TwistScene} from './scenes/Dhaba9';
import {ConnectionScene} from './scenes/Meetup';
import {RideShots} from './scenes/Ride';
import {RideStart, RideStop, ShootScene} from './scenes/Shoot';
import {EP09_DURATION, SCENES, type SceneKey} from './timeline';

/** The last seven scenes at GLOBAL frames: ENTRY=src/episodes/ep09/dev6late.entry.tsx SLIM=1 node scripts/stills.mjs Late name:frame */
ensureFonts();
const RideScene: React.FC = () => <><RideShots /><RideStart /><RideStop /></>;
const C: [SceneKey, React.FC][] = [['connection', ConnectionScene], ['ride', RideScene], ['shoot', ShootScene], ['concierge', ConciergeScene], ['breaking', BreakingScene], ['twist', TwistScene], ['support', SupportScene]];
const Cap: React.FC = () => { const f = useCurrentFrame(); return <><Vignette strength={0.16} inner={0.7} /><KineticCaptions frame={f} words={CAPTION_WORDS} y={1440} /><Grain frame={f} opacity={0.02} /></>; };
const Late: React.FC = () => <AbsoluteFill style={{background: COLORS.bg}}><SvgDefs /><AbsoluteFill style={{filter: 'contrast(1.04) saturate(1.05)'}}>{C.map(([k, X]) => <Sequence key={k} from={SCENES[k].from} durationInFrames={SCENES[k].dur}><X /></Sequence>)}</AbsoluteFill><Cap /></AbsoluteFill>;
registerRoot(() => <Composition id="Late" component={Late} durationInFrames={EP09_DURATION} fps={30} width={1080} height={1920} />);
