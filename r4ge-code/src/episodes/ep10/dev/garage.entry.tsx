import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {Ep10Picture} from '../shell';
import {EP10_DURATION} from '../timeline';
import {GarageScene} from '../scenes/Garage';

/**
 * Dev root for stills of these scenes only, at the episode's own frame numbers:
 *   ENTRY=src/episodes/ep10/dev/garage.entry.tsx SLIM=1 OUT=out/frames/ep10-garage node scripts/stills.mjs Dev name:frame ...
 */
ensureFonts();
const Dev: React.FC = () => <Ep10Picture scenes={{garage: GarageScene}} />;
registerRoot(() => <Composition id="Dev" component={Dev} durationInFrames={EP10_DURATION} fps={30} width={1080} height={1920} />);
