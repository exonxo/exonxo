import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {Ep11Picture} from '../shell';
import {EP11_DURATION} from '../timeline';
import {TechniqueScene} from '../scenes/Technique';

/**
 * Dev root for stills of these scenes only, at the episode's own frame numbers:
 *   ENTRY=src/episodes/ep11/dev/technique.entry.tsx SLIM=1 OUT=out/frames/ep11-technique node scripts/stills.mjs Dev name:frame ...
 */
ensureFonts();
const Dev: React.FC = () => <Ep11Picture scenes={{technique: TechniqueScene}} />;
registerRoot(() => <Composition id="Dev" component={Dev} durationInFrames={EP11_DURATION} fps={30} width={1080} height={1920} />);
