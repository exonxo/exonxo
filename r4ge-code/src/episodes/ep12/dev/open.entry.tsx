import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {Ep12Picture} from '../shell';
import {EP12_DURATION} from '../timeline';
import {ArgueScene} from '../scenes/Argue';
import {QuestionScene} from '../scenes/Question';
import {ThreeScene} from '../scenes/Three';
import {UsesScene} from '../scenes/Uses';

/** Stills of scenes 1, 2, 4 and 7 together, at the episode's own frame numbers. */
ensureFonts();
const Dev: React.FC = () => <Ep12Picture scenes={{argue: ArgueScene, question: QuestionScene, three: ThreeScene, uses: UsesScene}} />;
registerRoot(() => <Composition id="Dev" component={Dev} durationInFrames={EP12_DURATION} fps={30} width={1080} height={1920} />);
