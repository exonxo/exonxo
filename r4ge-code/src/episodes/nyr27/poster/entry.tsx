import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {Poster} from './Poster';
/** The square poster: ENTRY=src/episodes/nyr27/poster/entry.tsx SLIM=1 SCALE=2 OUT=out/frames/nyr27-poster node scripts/stills.mjs Dev poster:0 */
ensureFonts();
registerRoot(() => <Composition id="Dev" component={Poster} durationInFrames={1} fps={30} width={1080} height={1080} />);
