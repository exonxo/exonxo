import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ensureFonts} from '../../brand/fonts';
import {Ep06Cover} from './Cover';
/** ENTRY=src/episodes/ep06/cover.entry.tsx SLIM=1 SCALE=1 OUT=out/frames/ep06cover node scripts/stills.mjs Cov c:0 */
ensureFonts();
registerRoot(() => <Composition id="Cov" component={Ep06Cover} durationInFrames={1} fps={30} width={1080} height={1920} />);
