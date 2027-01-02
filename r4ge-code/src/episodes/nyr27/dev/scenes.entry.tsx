import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {Cover} from '../Cover';
import {NyrPicture} from '../NewYearRide2027';
import {NYR_DURATION} from '../timeline';

/** The film alone, for quick stills: ENTRY=src/episodes/nyr27/dev/scenes.entry.tsx SLIM=1 node scripts/stills.mjs Dev name:frame */
ensureFonts();
registerRoot(() => <><Composition id="Dev" component={NyrPicture} durationInFrames={NYR_DURATION} fps={30} width={1080} height={1920} /><Composition id="DevCover" component={Cover} durationInFrames={1} fps={30} width={1080} height={1920} /></>);
