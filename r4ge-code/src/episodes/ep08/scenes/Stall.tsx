import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Dhaba, DHABA} from '../../../components/env/Dhaba';
import {EASE, ramp} from '../../../lib/anim';
import {Focus, FrameSvg, Stander, mix} from './common';

/**
 * Saturday night at the tea stall: the Captain with his phone, the Classic rider beside him. The Classic rider turns from
 * the Captain to the camera for his line (`line`); with `chai` he holds a glass the whole time (nothing appears in a hand).
 * `capLook` = the frame at which the Captain looks up from the phone at him (omit: he keeps reading).
 */
export const NightStall: React.FC<{f: number; from: number; line: number; end: number; chai?: boolean; capLook?: number; children?: React.ReactNode}> = ({f, from, line, end, chai, capLook, children}) => {
  const up = capLook === undefined ? 0 : ramp(f, capLook, capLook + 14, EASE.inOut);
  const plan = ramp(f, line - 10, line - 1, EASE.inOut);
  const y = 1560, s = DHABA.pxPerCm * 0.96;
  return (
    <AbsoluteFill style={{background: '#0B0F1E'}}>
      <Focus s={mix(1.9, 2.06, ramp(f, from, end, EASE.out))} px={640} py={1180} cy={900}>
        <AbsoluteFill style={{filter: 'brightness(0.42) saturate(0.7)'}}><Dhaba frame={f} /></AbsoluteFill>
        <AbsoluteFill style={{background: 'rgba(24,44,120,0.38)', mixBlendMode: 'multiply'}} />
        <FrameSvg>
          <ellipse cx={540} cy={y - 400} rx={130} ry={150} fill="#CFE6FF" opacity={0.2 * (1 - 0.6 * up)} />
          <Stander who="CAPTAIN" f={f} x={540} y={y} s={s} a={{pose: 'phone', pitch: 0.55 * (1 - up), turn: 0.7 * up, tic: false}} />
          <Stander who="PLAN" f={f + 9} x={760} y={y + 12} s={s} a={{pose: chai ? 'chai' : 'crossed', turn: mix(-0.75, 0, plan), tilt: 3 * plan, tic: false, emote: f >= line + 6 ? {kind: 'dots', at: line + 6 + 18, dur: 40} : undefined}} />
          {children}
        </FrameSvg>
      </Focus>
    </AbsoluteFill>
  );
};
