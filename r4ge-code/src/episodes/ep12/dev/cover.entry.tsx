import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {Ep12Cover} from '../Cover';

/**
 * Dev root for the cover alone, one frame:
 *   ENTRY=src/episodes/ep12/dev/cover.entry.tsx SLIM=1 SCALE=1 OUT=out/frames/ep12-cover node scripts/stills.mjs Dev cover:0
 */
ensureFonts();
registerRoot(() => <Composition id="Dev" component={Ep12Cover} durationInFrames={1} fps={30} width={1080} height={1920} />);
