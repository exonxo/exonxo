import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {Ep11Cover} from '../Cover';

/**
 * Dev root for the cover alone, one frame:
 *   ENTRY=src/episodes/ep11/dev/cover.entry.tsx SLIM=1 SCALE=1 OUT=out/frames/ep11-cover node scripts/stills.mjs Dev cover:0
 */
ensureFonts();
registerRoot(() => <Composition id="Dev" component={Ep11Cover} durationInFrames={1} fps={30} width={1080} height={1920} />);
