import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C4, T} from '../../../components/edu4/kit';
import {B, SCENES, lWordOf, type SceneKey} from '../timeline';

export {Cam, Place, FrameSvg} from '../../ep01/scenes/common';
export {Focus, mix} from '../../ep08/scenes/common';
export {LOOK} from '../../ep03b/scenes/common';

/** A sound cue a scene hands to sound.ts: LOCAL frame and a kind (whoosh, tick, clutch, brake, rpm_drop, bass, done, notify, strike, page). */
export type Cue = {at: number; kind: string};
export const useSF = () => useCurrentFrame();
/** A beat or a line of a scene, in the scene's LOCAL frames: bt('research', 'result'), bt('research', 'c07_result'). */
export const bt = (s: SceneKey, n: string) => {
  const b = B[s][n] ?? B[s][`e11_${n}`];
  if (!b) throw new Error(`No beat ${s}.${n}`);
  return {...b, end: b.from + b.len};
};
/** Local frame at which a word of a line starts: w('research', 'c07_result', 'SHORTEST'). */
export const w = (s: SceneKey, id: string, p: string, a = 0) => lWordOf(s, `e11_${id}`, p, a);

export {CLUTCH_BLUE} from "../kit";


/** Placeholder for a scene that is not drawn yet: its name, its local frame and the beat that is running. */
export const Stub: React.FC<{scene: SceneKey}> = ({scene}) => {
  const f = useCurrentFrame();
  const now = Object.entries(B[scene]).filter(([, b]) => f >= b.from && f < b.from + b.len).map(([n]) => n).join(' ');
  return (
    <AbsoluteFill style={{background: C4.paper}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <T x={540} y={820} t={scene.toUpperCase()} size={110} face="head" fill={C4.ink} rc="stub-a" />
        <T x={540} y={920} t={`${f} / ${SCENES[scene].dur}`} size={44} fill={C4.muted} rc="stub-b" />
        <T x={540} y={1000} t={now} size={40} fill={C4.red} maxW={900} rc="stub-c" />
      </svg>
    </AbsoluteFill>
  );
};
