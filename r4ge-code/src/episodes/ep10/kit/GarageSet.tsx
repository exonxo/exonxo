import React from 'react';
import {AbsoluteFill} from 'remotion';

/**
 * Newbie's garage, the set of scenes 2 to 5 (full frame, 1080 x 1920). FIXED for everything placed over it:
 *   - the floor line (where wheels and boots stand) is at y = GARAGE.floorY, and bikes are drawn at GARAGE.pxPerCm
 *   - the wall between x 140 and 940, y 520 and 1120 stays plain and calm: riders, bikes and labels go there
 * PLACEHOLDER: the real drawing replaces the inside of this component and keeps this interface.
 */
export const GARAGE = {floorY: 1236, pxPerCm: 4.6, wall: '#D9D2C4', floor: '#8C8A86'} as const;
export const GarageSet: React.FC<{f: number; children?: React.ReactNode}> = ({children}) => (
  <AbsoluteFill style={{background: GARAGE.wall}}>
    <AbsoluteFill style={{top: GARAGE.floorY - 24, background: GARAGE.floor}} />
    {children}
  </AbsoluteFill>
);
