import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useSF} from './common';

/** PLACEHOLDER — replaced by the scene owner (v1 reference: src/episodes/ep03/scenes/S2Know.tsx). */
export const S2Know: React.FC = () => {
  const f = useSF('know');
  return <AbsoluteFill style={{background: '#8a6', color: '#fff', fontSize: 60, padding: 200}}>know {f}</AbsoluteFill>;
};
