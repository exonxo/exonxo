import React from 'react';
import {useCurrentFrame} from 'remotion';
import {SeriesOutro} from '../../../components/hud/series';
import {Stage} from '../kit/Stage';
import {SafeCard, UsesCard} from '../kit/law/SummaryCards';
import {B, CARD2} from '../timeline';

/** Scene 11: two completely still cards, the classes and the checklist to save (a hard cut at CARD2), the Captain's last line spoken over them, then the series outro. */
const OUT = B.summary.outro.from;
/** The outro's own sounds (sting, tick) are placed by the lead from OUTRO, as in every episode. */
export const CUES: {at: number; kind: string}[] = [{at: 0, kind: 'page'}, {at: CARD2, kind: 'page'}];
export const SummaryScene: React.FC = () => {
  const f = useCurrentFrame();
  if (f >= OUT) return <SeriesOutro f={f - OUT} lines={['RIDE SAFE.', 'RIDE INFORMED.']} backdrop={<Stage frame={0} shot={{x: 540, y: 700, z: 1}} />} />;
  return f < CARD2 ? <UsesCard /> : <SafeCard />;
};
