import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {Ep12Picture} from '../shell';
import {EP12_DURATION} from '../timeline';
import {CentralScene} from '../scenes/Central';
import {ChallanScene} from '../scenes/Challan';
import {StatesScene} from '../scenes/States';
import {SummaryScene} from '../scenes/Summary';

/** Stills of the law scenes together, at the episode's own frame numbers. */
ensureFonts();
const Dev: React.FC = () => <Ep12Picture scenes={{central: CentralScene, states: StatesScene, challan: ChallanScene, summary: SummaryScene}} />;
registerRoot(() => <Composition id="Dev" component={Dev} durationInFrames={EP12_DURATION} fps={30} width={1080} height={1920} />);
