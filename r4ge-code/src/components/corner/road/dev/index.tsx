import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {RUN_CAPTAIN, RUN_CAPTAIN_MIDCORNER, RUN_LATIF_BAD, RUN_LATIF_GOOD} from '../../motion';
import type {RunDef} from '../../motion';
import {ChaseShot} from '../ChaseShot';
import type {ChaseShotProps} from '../ChaseShot';
import {RiderViewRoad} from '../RiderViewRoad';
import {GroupDev} from './group';

/** where the title band and the captions will sit */
const Bands: React.FC = () => (
  <AbsoluteFill>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 330, background: 'rgba(255,59,42,0.3)'}} />
    <div style={{position: 'absolute', left: 0, top: 1400, width: 1080, height: 520, background: 'rgba(0,0,0,0.28)'}} />
  </AbsoluteFill>
);
const Shot: React.FC<Omit<ChaseShotProps, 'frame'> & {bands?: boolean}> = ({bands = true, ...p}) => {
  const f = useCurrentFrame();
  return <AbsoluteFill><ChaseShot {...p} frame={f} />{bands ? <Bands /> : null}</AbsoluteFill>;
};
const View: React.FC<{run: RunDef}> = ({run}) => <RiderViewRoad run={run} frame={useCurrentFrame()} />;
const C = {width: 1080, height: 1920, fps: 30};
const Root: React.FC = () => (
  <>
    <Composition id="Bad" component={Shot} defaultProps={{who: 'LATIF' as const, run: RUN_LATIF_BAD, projected: 'wide' as const, eyeLine: true}} {...C} durationInFrames={211} />
    <Composition id="Good" component={Shot} defaultProps={{who: 'LATIF' as const, run: RUN_LATIF_GOOD, projected: 'lane' as const, eyeLine: true}} {...C} durationInFrames={331} />
    <Composition id="GoodPlain" component={Shot} defaultProps={{who: 'LATIF' as const, run: RUN_LATIF_GOOD, bands: false}} {...C} durationInFrames={331} />
    <Composition id="Cap" component={Shot} defaultProps={{who: 'CAPTAIN' as const, run: RUN_CAPTAIN, bands: false}} {...C} durationInFrames={391} />
    <Composition id="CapMid" component={Shot} defaultProps={{who: 'CAPTAIN' as const, run: RUN_CAPTAIN_MIDCORNER, bands: false}} {...C} durationInFrames={241} />
    <Composition id="View" component={View} defaultProps={{run: RUN_CAPTAIN}} {...C} durationInFrames={391} />
    <GroupDev />
  </>
);
registerRoot(Root);
