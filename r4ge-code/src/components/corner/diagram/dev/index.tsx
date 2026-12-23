import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {ensureFonts} from '../../../../brand/fonts';
import {C4, Stage, T} from '../../../edu4/kit';
import {RUN_CAPTAIN, RUN_CAPTAIN_MIDCORNER, RUN_LATIF_BAD, RUN_LATIF_GOOD, sampleRun} from '../../motion';
import {GripBar, HandlebarTop, MistakeTags, Stamp, StepTag, StepTicks, StepTiles, TopBend, VIEW_BEND, VIEW_TURN, trackView, followView, laneShiftOf, overTheLine} from '..';

/** Test compositions for the Ep06 diagram kit. Not part of any episode; never registered in Root.tsx. */
ensureFonts();
const ramp = (f: number, a: number, b: number) => Math.max(0, Math.min(1, (f - a) / (b - a)));

const BadBend: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stage roadY={1340}>
      <TopBend run={RUN_LATIF_BAD} frame={f} view={VIEW_TURN} eyeLine={{yawDeg: sampleRun(RUN_LATIF_BAD, f).headYaw, color: C4.red}} path={{kind: 'projected', color: C4.red, progress: ramp(f, 60, 80)}} />
      <T x={540} y={300} t="EYES + HANDS = PATH" size={78} face="head" maxW={936} rc="t" />
    </Stage>
  );
};
const GoodBend: React.FC = () => {
  const f = useCurrentFrame();
  const s = sampleRun(RUN_LATIF_GOOD, f);
  return (
    <Stage roadY={1340}>
      <TopBend run={RUN_LATIF_GOOD} frame={f} view={VIEW_TURN} eyeLine={{yawDeg: s.headYaw, color: C4.good, aim: 'limit'}} barInput={s.press} path={{kind: 'projected', color: C4.good, progress: 1}} />
    </Stage>
  );
};
const Sight: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stage roadY={1340}>
      <TopBend run={RUN_CAPTAIN} frame={f} view={trackView(sampleRun(RUN_CAPTAIN, f))} sight={{progress: 1}} stopBracket={16} tractor={{s: 134, show: 1}} />
      <T x={540} y={300} t="CAN'T SEE? STAY SLOW." size={78} face="head" maxW={936} rc="t" />
    </Stage>
  );
};
const Lane: React.FC = () => {
  const f = useCurrentFrame();
  const ok = f >= 30;
  const run = RUN_CAPTAIN_MIDCORNER;
  const at = 45;
  const smp = sampleRun(run, at);
  const off = ok ? 0.1 : 1.3;
  return (
    <Stage roadY={1340}>
      <TopBend run={run} frame={at} mirror view={followView(smp, 190, 0.5, laneShiftOf(true) - 0.9)} outline={{offset: off, ok: !overTheLine(off, smp.lean)}} />
      <T x={540} y={300} t="STAY IN YOUR LANE. ALL OF YOU." size={78} face="head" maxW={936} rc="t" />
    </Stage>
  );
};
const MirrorWide: React.FC = () => {
  const f = useCurrentFrame();
  const s = sampleRun(RUN_CAPTAIN, f);
  return (
    <Stage roadY={1340}>
      <TopBend run={RUN_CAPTAIN} frame={f} mirror view={f < 200 ? VIEW_BEND : trackView(s)} eyeLine={{yawDeg: s.headYaw, color: C4.good}} barInput={s.press} path={{kind: 'ideal', color: C4.good, progress: 1}} sight={{progress: 1}} stopBracket={16} />
    </Stage>
  );
};
const Bars: React.FC = () => {
  const f = useCurrentFrame();
  // frames 0..: follow the Captain's real turn-in, slowed 3x, starting just before the press
  const s = sampleRun(RUN_CAPTAIN, 108 + f / 3);
  return (
    <Stage roadY={1340}>
      <HandlebarTop press={s.press} bar={s.bar} lean={s.lean} curve={s.curvature} labels />
      <T x={540} y={300} t="PRESS LEFT, LEAN LEFT, GO LEFT" size={78} face="head" maxW={936} rc="t" />
    </Stage>
  );
};
const BarsRight: React.FC = () => {
  const f = useCurrentFrame();
  const s = sampleRun(RUN_CAPTAIN, 108 + f / 3);
  return (
    <Stage roadY={1340}>
      <HandlebarTop press={-s.press} bar={-s.bar} lean={-s.lean} curve={-s.curvature} labels />
    </Stage>
  );
};
const Grip: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stage roadY={1340}>
      <GripBar lean={0.62 * ramp(f, 10, 50)} y={520} />
      <GripBar lean={0.55} brake={0.2 + 0.5 * ramp(f, 0, 60)} pulse={0.5 + 0.5 * Math.sin(f / 2)} y={980} id="g2" />
      <GripBar variant="inset" lean={0.5} brake={0.2} x={620} y={1130} id="g3" k={0} />
    </Stage>
  );
};
const Misc: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#4A5560'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <StepTiles active={2} done={1} on="dark" y={150} />
        <MistakeTags k={[1, 1, 1]} to={[[700, 520], [760, 600], [640, 700]]} pulse={{i: 1, k: 1}} />
        <Stamp text="NEXT STOP: OTHER LANE" color="red" k={ramp(f, 0, 14)} y={980} />
        <Stamp text="STAYED IN LANE" color="green" k={ramp(f, 0, 14)} y={1330} tilt={-5} id="s2" seed={3} />
        <StepTicks k={[1, 1, 1, 1]} at={[[600, 1500], [600, 1590], [600, 1680], [600, 1770]]} />
        <GripBar variant="inset" lean={0.45} brake={0.25} x={72} y={1480} />
        <GripBar variant="inset" lean={0.7} brake={0.5} x={72} y={1680} id="g4" />
        <StepTag x={1008} y={800} anchor="end" text="PROJECTED PATH" color="red" k={1} />
      </svg>
    </AbsoluteFill>
  );
};

const Root: React.FC = () => (
  <>
    {([['BadBend', BadBend, 210], ['GoodBend', GoodBend, 330], ['Sight', Sight, 390], ['Lane', Lane, 60], ['MirrorWide', MirrorWide, 390], ['Bars', Bars, 240], ['BarsRight', BarsRight, 240], ['Grip', Grip, 90], ['Misc', Misc, 30]] as const).map(([id, C, d]) => (
      <Composition key={id} id={id} component={C} durationInFrames={d} fps={30} width={1080} height={1920} />
    ))}
  </>
);
registerRoot(Root);
