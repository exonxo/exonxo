import React from 'react';
import {AbsoluteFill} from 'remotion';
import {T} from '../../../components/edu4/kit';

/** The small standing label of every re-enactment scene. Always at the same place. */
export const FictionalTag: React.FC<{opacity?: number}> = ({opacity = 1}) => (
  <AbsoluteFill style={{opacity}}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <rect x={72} y={266} width={412} height={48} rx={6} fill="#161516" opacity={0.78} />
      <T x={90} y={300} t="FICTIONAL RE-ENACTMENT" size={30} face="head" anchor="start" fill="#FFFFFF" maxW={376} rc="ftag" />
    </svg>
  </AbsoluteFill>
);
