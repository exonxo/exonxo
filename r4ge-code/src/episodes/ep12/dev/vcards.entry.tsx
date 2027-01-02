import React from 'react';
import {Composition, registerRoot, useCurrentFrame} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {Ep12Picture} from '../shell';
import {EP12_DURATION} from '../timeline';
import {VerdictCards} from '../scenes/verdict/Cards';

/** Stills of the first half of the verdict (lines v2, v3) only, at the episode's own frame numbers:
 *  ENTRY=src/episodes/ep12/dev/vcards.entry.tsx SLIM=1 R4GE_SLOTS=2 OUT=out/frames/ep12-vcards node scripts/stills.mjs Dev name:frame ... */
ensureFonts();
const Cards: React.FC = () => <VerdictCards f={useCurrentFrame()} />;
const Dev: React.FC = () => <Ep12Picture scenes={{verdict: Cards}} />;
registerRoot(() => <Composition id="Dev" component={Dev} durationInFrames={EP12_DURATION} fps={30} width={1080} height={1920} />);
