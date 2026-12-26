import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {Ep11Picture} from '../shell';
import {EP11_DURATION} from '../timeline';
import {CommentsScene} from '../scenes/Cards';
import {Claim1Scene, Claim2Scene, Claim3Scene} from '../scenes/Said';

/**
 * Dev root for stills of these scenes only, at the episode's own frame numbers:
 *   ENTRY=src/episodes/ep11/dev/said.entry.tsx SLIM=1 OUT=out/frames/ep11-said node scripts/stills.mjs Dev name:frame ...
 */
ensureFonts();
const Dev: React.FC = () => <Ep11Picture scenes={{comments: CommentsScene, claim1: Claim1Scene, claim2: Claim2Scene, claim3: Claim3Scene}} />;
registerRoot(() => <Composition id="Dev" component={Dev} durationInFrames={EP11_DURATION} fps={30} width={1080} height={1920} />);
