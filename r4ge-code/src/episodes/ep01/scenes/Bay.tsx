import React from 'react';
import {AbsoluteFill} from 'remotion';
import {TOLLBAY, TollPlazaBay, tollBayScaleAt} from '../../../components/roadkit';

/**
 * The planned REGROUP POINT (KM 64, the parking bay just after the toll plaza), shared by scenes 7–8.
 * Shot with a closer camera than the set's default: the whole set is scaled ZOOM× about the bottom
 * centre, so the back parking row (set y 1452) lands at screen y ≈1265 and the crew reads at the same
 * size as on the highway, with heads clear of the caption band (y ≈1170–1345).
 * Children are placed in SET coordinates (TOLLBAY / tollBayScaleAt); use `toScreen` for HUD targets.
 * On screen, set x 154…926 is visible.
 */
const ZOOM = 1.4;
export const BAY = {
  ground: TOLLBAY.backGroundY,
  pxPerCm: TOLLBAY.backPxPerCm,
  standY: 1482,
  scaleAt: tollBayScaleAt,
  zoom: ZOOM,
  toScreen: (p: {x: number; y: number}) => ({x: 540 + ZOOM * (p.x - 540), y: 1920 - ZOOM * (1920 - p.y)}),
} as const;
export const Bay: React.FC<{frame: number; children?: React.ReactNode}> = ({frame, children}) => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `scale(${ZOOM})`, transformOrigin: '540px 1920px'}}>
      <TollPlazaBay frame={frame}>{children}</TollPlazaBay>
    </AbsoluteFill>
  </AbsoluteFill>
);
