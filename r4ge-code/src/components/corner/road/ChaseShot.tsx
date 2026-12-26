import React from 'react';
import {AbsoluteFill} from 'remotion';
import {OFFSET, projectPath, roadPoint, runFrames, sampleRun, toRoad} from '../motion';
import type {RunDef, Sample} from '../motion';
import {project} from './camera';
import type {WorldPoint} from './camera';
import {cameraA} from './cameraA';
import {ChaseRider, bikeFrame, helmetPoint} from './ChaseRider';
import {EyeLine, RoadArrow, RoadScene} from './RoadScene';
import type {ChaseWho} from './riderParts';

/** half the width of bike + rider (m), kept clear of the centre line */
export const BODY_HALF = 0.48;
const inLane = (s: Sample) => s.offset + BODY_HALF < OFFSET.centreLine - 0.08 && s.offset - BODY_HALF > OFFSET.leftEdge;
const safeCache = new Map<string, number>();
/** the last frame of a run at which bike and rider are still wholly inside their lane (ChaseShot never draws past it) */
export const lastInLaneFrame = (run: RunDef): number => {
  let f = safeCache.get(run.id);
  if (f === undefined) {
    const r = runFrames(run);
    const bad = r.findIndex((s) => !inLane(s));
    f = bad < 0 ? r.length - 1 : Math.max(0, bad - 1);
    safeCache.set(run.id, f);
  }
  return f;
};

/** where the helmet is pointing: a straight sight line from the helmet to the road or verge */
export const eyeTarget = (who: ChaseWho, s: Sample, reach = 42): WorldPoint => {
  const a = ((s.heading + s.headYaw) * Math.PI) / 180;
  const from = helmetPoint(who, s);
  let wasInside = false, p = {x: from.x, y: from.y};
  for (let d = 4; d <= reach; d += 0.5) {
    p = {x: from.x - Math.sin(a) * d, y: from.y + Math.cos(a) * d};
    const o = toRoad(p.x, p.y).offset;
    if (o > OFFSET.farEdge + 1.2) break; // off the outside of the road: on the verge
    if (o < OFFSET.leftEdge) wasInside = true; // sight line cuts across the inside of the bend...
    else if (wasInside && o >= 0) break; // ...and lands on his own lane further round
  }
  return {x: p.x, y: p.y, z: 0};
};

export type ChaseShotProps = {
  who: ChaseWho;
  run: RunDef;
  frame: number;
  /** hold the whole scene at this frame of the run */
  freeze?: number;
  /** projected trajectory arrow: 'wide' = red, 'lane' = green */
  projected?: 'none' | 'wide' | 'lane';
  /** dotted line from the helmet to where it points */
  eyeLine?: boolean;
  /** seconds of projected path (default 3) and 0..1 wipe-on of arrow / eye-line */
  projectSeconds?: number;
  reveal?: number;
  /** drawn in the same 1080x1920 SVG over the scene; gets the camera and sample to pin things */
  children?: React.ReactNode;
};

/** Camera A on one run: road + rider (+ projected arrow, + eye-line). The BIKE never crosses the centre line: only the arrow may. */
export const ChaseShot: React.FC<ChaseShotProps> = ({who, run, frame, freeze, projected = 'none', eyeLine = false, projectSeconds = 3, reveal = 1, children}) => {
  const f = Math.min(Math.max(0, Math.round(freeze ?? frame)), lastInLaneFrame(run));
  const s = sampleRun(run, f);
  const cam = cameraA(s);
  const {fwd, wheelbase} = bikeFrame(who, s);
  const front = {x: s.x + (fwd.x * wheelbase) / 2, y: s.y + (fwd.y * wheelbase) / 2};
  let arrow: React.ReactNode = null;
  if (projected !== 'none') {
    const path = projectPath(run, f, projectSeconds, 2).filter((p) => (p.x - front.x) * fwd.x + (p.y - front.y) * fwd.y > 0.3);
    arrow = <RoadArrow cam={cam} points={[front, ...path]} tone={projected} reveal={reveal} />;
  }
  const depth = project(cam, s).depth;
  return (
    <AbsoluteFill>
      <RoadScene cam={cam} onRoad={arrow} splitDepth={depth - 1.2}>
        <ChaseRider who={who} sample={s} cam={cam} />
        {eyeLine ? <EyeLine cam={cam} from={helmetPoint(who, s)} to={eyeTarget(who, s)} reveal={reveal} /> : null}
        {children}
      </RoadScene>
    </AbsoluteFill>
  );
};
void roadPoint;
