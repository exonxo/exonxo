import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ensureFonts} from '../../brand/fonts';
import {Merch01Picture} from './Merch01';
import {M1_DURATION} from './timeline';

/** the picture alone: a small bundle for stills and picture renders */
const Root: React.FC = () => <Composition id="Merch01Picture" component={Merch01Picture} width={1080} height={1920} fps={30} durationInFrames={M1_DURATION} />;
ensureFonts();
registerRoot(Root);
