import React from 'react';
import {Composition, registerRoot, useCurrentFrame} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {SafeUse} from '../scenes/verdict/Safe';
import {Ep12Picture} from '../shell';
import {EP12_DURATION} from '../timeline';

/** Stills of the second half of scene 9 only, at the episode's own frame numbers (global = 3868 + local, from 4291):
 *  ENTRY=src/episodes/ep12/dev/vsafe.entry.tsx SLIM=1 R4GE_SLOTS=2 OUT=out/frames/ep12-vsafe node scripts/stills.mjs Dev name:frame ... */
ensureFonts();
const Safe: React.FC = () => <SafeUse f={useCurrentFrame()} />;
const Dev: React.FC = () => <Ep12Picture scenes={{verdict: Safe}} />;
registerRoot(() => <Composition id="Dev" component={Dev} durationInFrames={EP12_DURATION} fps={30} width={1080} height={1920} />);
