import React from 'react';
import {useCurrentFrame} from 'remotion';
import {CUT} from './verdict/timing';
import {CARD_CUES, VerdictCards} from './verdict/Cards';
import {SAFE_CUES, SafeUse} from './verdict/Safe';

/** Scene 9: R15 Guy has asked for the verdict. The three questions of scene 4 are answered, then: why not earphones, music low, set it up first. */
export const CUES: {at: number; kind: string}[] = [...CARD_CUES, ...SAFE_CUES];
export const VerdictScene: React.FC = () => {
  const f = useCurrentFrame();
  return f < CUT.ride ? <VerdictCards f={f} /> : <SafeUse f={f} />;
};
