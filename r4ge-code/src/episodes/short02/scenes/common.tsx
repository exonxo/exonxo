import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {B, lWordOf, type SceneKey} from '../timeline';

export {Cam, Place, FrameSvg} from '../../ep01/scenes/common';
export {LOOK, BIKE_OF, type Who} from '../../ep03b/scenes/common';

export const useSF = () => useCurrentFrame();
/** Local beat lookup; line ids may omit the s2_ prefix. */
export const bt = (scene: SceneKey, name: string) => {
  const b = B[scene][name] ?? B[scene][`s2_${name}`];
  if (!b) throw new Error(`No beat ${scene}.${name}`);
  return {...b, end: b.from + b.len};
};
/** local frame of a spoken word */
export const wd = (scene: SceneKey, id: string, prefix: string, after = 0) => lWordOf(scene, `s2_${id}`, prefix, after);
export const Flash: React.FC<{k: number; color?: string}> = ({k, color = '#FFFFFF'}) => (k <= 0 ? null : <AbsoluteFill style={{background: color, opacity: Math.min(1, k)}} />);
