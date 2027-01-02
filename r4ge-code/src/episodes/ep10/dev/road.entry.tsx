import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {Ep10Picture} from '../shell';
import {EP10_DURATION} from '../timeline';
import {ArriveScene, DepartScene, HighwayScene, NightScene, RestScene} from '../scenes/Road';

/**
 * Dev root for stills of these scenes only, at the episode's own frame numbers:
 *   ENTRY=src/episodes/ep10/dev/road.entry.tsx SLIM=1 OUT=out/frames/ep10-road node scripts/stills.mjs Dev name:frame ...
 */
ensureFonts();
const Dev: React.FC = () => <Ep10Picture scenes={{depart: DepartScene, highway: HighwayScene, rest: RestScene, night: NightScene, arrive: ArriveScene}} />;
registerRoot(() => <Composition id="Dev" component={Dev} durationInFrames={EP10_DURATION} fps={30} width={1080} height={1920} />);
