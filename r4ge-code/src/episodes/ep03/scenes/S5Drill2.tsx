import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useSF} from './common';

/** PLACEHOLDER — replaced by the scene owner. */
export const S5Drill2: React.FC = () => {
  const f = useSF('drill2');
  return <AbsoluteFill style={{background: '#8a6', color: '#fff', fontSize: 60, padding: 200}}>drill2 {f}</AbsoluteFill>;
};
