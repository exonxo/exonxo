import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Episode07, EPISODE07_DEFAULTS} from './Episode07';
import {EP07_DURATION} from './timeline';
registerRoot(() => <Composition id="Episode07" component={Episode07} durationInFrames={EP07_DURATION} fps={30} width={1080} height={1920} defaultProps={EPISODE07_DEFAULTS} />);
