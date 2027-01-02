import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {Ep12Picture} from '../shell';
import {EP12_DURATION} from '../timeline';
import {SummaryScene} from '../scenes/Summary';

/** Stills of this scene only, at the episode's own frame numbers:
 *  ENTRY=src/episodes/ep12/dev/summary.entry.tsx SLIM=1 R4GE_SLOTS=2 OUT=out/frames/ep12-summary node scripts/stills.mjs Dev name:frame ... */
ensureFonts();
const Dev: React.FC = () => <Ep12Picture scenes={{summary: SummaryScene}} />;
registerRoot(() => <Composition id="Dev" component={Dev} durationInFrames={EP12_DURATION} fps={30} width={1080} height={1920} />);
