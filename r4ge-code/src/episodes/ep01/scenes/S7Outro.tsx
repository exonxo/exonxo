import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {R4GEOutro} from '../../../components/hud/R4GEOutro';
import {COLORS} from '../../../brand/tokens';
import {SCENES} from '../timeline';

export const S7Outro: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <R4GEOutro frame={f} duration={SCENES.outro.dur} logo="white" />
    </AbsoluteFill>
  );
};
