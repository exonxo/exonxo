import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, FONTS} from '../../../brand/tokens';

/** Temporary stand-in while a scene's component kit is being built (never shipped). */
export const Pending: React.FC<{name: string}> = ({name}) => (
  <AbsoluteFill style={{background: '#1A1B1E', alignItems: 'center', justifyContent: 'center'}}>
    <div style={{fontFamily: FONTS.mono, fontSize: 40, color: COLORS.grey}}>PLACEHOLDER · {name}</div>
  </AbsoluteFill>
);
