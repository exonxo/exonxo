import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useSF} from './common';

/** PLACEHOLDER — replaced by the scene owner (v1 reference: src/episodes/ep03/scenes/S8Trail.tsx). */
export const S8Trail: React.FC = () => {
  const f = useSF('trail');
  return <AbsoluteFill style={{background: '#8a6', color: '#fff', fontSize: 60, padding: 200}}>trail {f}</AbsoluteFill>;
};

/** The crew photo freeze used behind the end card (PLACEHOLDER — replaced by the scene owner). */
export const TrailFreeze: React.FC = () => <AbsoluteFill style={{background: '#556'}} />;
