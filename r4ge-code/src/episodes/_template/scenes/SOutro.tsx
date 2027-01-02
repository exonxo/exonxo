import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {R4GEOutro} from '../../../components/hud/R4GEOutro';
import {COLORS} from '../../../brand/tokens';
import {SCENES} from '../timeline';

/** Series outro: CTA as one block, then the logo PNG + @r4ge.crew. Nothing else (client rule). */
export const SOutro: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <R4GEOutro frame={f} duration={SCENES.outro.dur} logo="white" />
    </AbsoluteFill>
  );
};
