import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useSF} from './common';

/** PLACEHOLDER — replaced by the scene owner (v1 reference: src/episodes/ep03/scenes/S7Terrain.tsx). */
export const S7Terrain: React.FC = () => {
  const f = useSF('terrain');
  return <AbsoluteFill style={{background: '#8a6', color: '#fff', fontSize: 60, padding: 200}}>terrain {f}</AbsoluteFill>;
};
