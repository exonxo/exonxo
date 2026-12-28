import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {Poster} from './Poster';
import {Tall} from './Tall';
/** The posters: ENTRY=src/episodes/nyr27/poster/entry.tsx SLIM=1 SCALE=2 OUT=out/frames/nyr27-poster node scripts/stills.mjs Dev poster:0 (Dev = square, Story = 9:16, Feed = 4:5) */
ensureFonts();
registerRoot(() => (
  <>
    <Composition id="Dev" component={Poster} durationInFrames={1} fps={30} width={1080} height={1080} />
    <Composition id="Story" component={Tall} defaultProps={{kind: 'story' as const}} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="Feed" component={Tall} defaultProps={{kind: 'feed' as const}} durationInFrames={1} fps={30} width={1080} height={1350} />
  </>
));
