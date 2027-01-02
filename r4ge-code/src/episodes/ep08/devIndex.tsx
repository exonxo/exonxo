import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ensureFonts} from '../../brand/fonts';
import {VIDEO} from '../../brand/tokens';
import {Ep08Cover} from './Cover';
import {Episode08, Episode08Audio, Episode08Picture, EPISODE08_DEFAULTS} from './Episode08';
import {EP08_DURATION} from './timeline';

/**
 * Ep08 on its own: an entry point that bundles only this episode, for stills and previews while another episode is
 * mid-change and the full Root does not load.   npx remotion bundle src/episodes/ep08/devIndex.tsx --out-dir=<dir>
 * The compositions have the same ids as in src/Root.tsx.
 */
ensureFonts();
const Ep08Root: React.FC = () => (
  <>
    <Composition id="Episode08" component={Episode08} durationInFrames={EP08_DURATION} defaultProps={EPISODE08_DEFAULTS} {...VIDEO} />
    <Composition id="Episode08Audio" component={Episode08Audio} durationInFrames={EP08_DURATION} defaultProps={EPISODE08_DEFAULTS} {...VIDEO} />
    <Composition id="Episode08Picture" component={Episode08Picture} durationInFrames={EP08_DURATION} {...VIDEO} />
    <Composition id="Ep08CoverDark" component={Ep08Cover} defaultProps={{dark: true}} durationInFrames={1} {...VIDEO} />
    <Composition id="Ep08Cover" component={Ep08Cover} durationInFrames={1} {...VIDEO} />
  </>
);
registerRoot(Ep08Root);
