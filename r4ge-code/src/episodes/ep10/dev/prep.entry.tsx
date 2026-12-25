import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {Ep10Picture} from '../shell';
import {EP10_DURATION} from '../timeline';
import {ChecklistScene, GearScene, PackScene, PlanScene} from '../scenes/Prep';

/**
 * Dev root for stills of these scenes only, at the episode's own frame numbers:
 *   ENTRY=src/episodes/ep10/dev/prep.entry.tsx SLIM=1 OUT=out/frames/ep10-prep node scripts/stills.mjs Dev name:frame ...
 */
ensureFonts();
const Dev: React.FC = () => <Ep10Picture scenes={{pack: PackScene, gear: GearScene, plan: PlanScene, checklist: ChecklistScene}} />;
registerRoot(() => <Composition id="Dev" component={Dev} durationInFrames={EP10_DURATION} fps={30} width={1080} height={1920} />);
