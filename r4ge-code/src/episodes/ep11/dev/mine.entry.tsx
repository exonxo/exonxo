import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {Ep11Picture} from '../shell';
import {EP11_DURATION} from '../timeline';
import {CommentsScene, HandbooksScene, SummaryScene} from '../scenes/Cards';

/**
 * Dev root for stills of these scenes only, at the episode's own frame numbers:
 *   ENTRY=src/episodes/ep11/dev/mine.entry.tsx SLIM=1 OUT=out/frames/ep11-mine node scripts/stills.mjs Dev name:frame ...
 */
ensureFonts();
const Dev: React.FC = () => <Ep11Picture scenes={{comments: CommentsScene, handbooks: HandbooksScene, summary: SummaryScene}} />;
registerRoot(() => <Composition id="Dev" component={Dev} durationInFrames={EP11_DURATION} fps={30} width={1080} height={1920} />);
