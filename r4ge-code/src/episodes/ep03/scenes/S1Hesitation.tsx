import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useSF} from './common';

/** PLACEHOLDER — replaced by the scene owner. */
export const S1Hesitation: React.FC = () => {
  const f = useSF('hesitation');
  return <AbsoluteFill style={{background: '#8a6', color: '#fff', fontSize: 60, padding: 200}}>hesitation {f}</AbsoluteFill>;
};
