import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {Ep10Cover} from '../Cover';

/** ENTRY=src/episodes/ep10/dev/cover.entry.tsx SLIM=1 OUT=out/frames/ep10-cover node scripts/stills.mjs Dev a:0 */
ensureFonts();
registerRoot(() => <Composition id="Dev" component={Ep10Cover} durationInFrames={1} fps={30} width={1080} height={1920} />);
