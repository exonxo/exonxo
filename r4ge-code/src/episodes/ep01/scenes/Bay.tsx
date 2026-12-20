import React from 'react';
import {HighwaySide, HIGHWAY} from '../../../components/env/HighwaySide';

/**
 * The planned REGROUP POINT backdrop (KM 64, parking bay after the toll plaza), shared by scenes 7–8.
 * TEMPORARY: a static highway frame until the toll-plaza bay set lands; swap here only.
 */
export const BAY = {ground: HIGHWAY.laneY.near, pxPerCm: 2.4};
export const Bay: React.FC<{frame: number; children?: React.ReactNode}> = ({frame, children}) => (
  <HighwaySide frame={frame} scroll={0} time="morning" dhabaSign={false}>
    {children}
  </HighwaySide>
);
