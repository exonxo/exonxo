import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {R4GEOutro} from '../../../components/hud/R4GEOutro';
import {MotoRider, BIKE} from '../../../components/moto';
import {BRO} from '../../../components/characters/looks';
import {COLORS} from '../../../brand/tokens';
import {SCENES} from '../timeline';
import {FrameSvg, Place, toPx} from './common';

const BRO_X = 250;
const BRO_G = 1390;
const BRO_S = 2.2;

/** "You know exactly who." lands on Bro: he idles under the CTA inside a BRO CAM bracket. */
const BroBackdrop: React.FC<{f: number}> = ({f}) => {
  const h = toPx(BRO_X, BRO_G, BRO_S, BIKE.sport.pose.head as [number, number]);
  const b = 70; // bracket half-size
  const c = 26; // corner length
  const corners = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ];
  return (
    <AbsoluteFill>
      <FrameSvg style={{opacity: 0.55}}>
        <Place x={BRO_X} y={BRO_G} s={BRO_S}>
          <MotoRider variant="sport" look={BRO} frame={f} speed={0} headTilt={-4} />
        </Place>
      </FrameSvg>
      <FrameSvg>
        {corners.map(([sx, sy], i) => (
          <path
            key={i}
            d={`M${h.x + sx * b} ${h.y + sy * b - sy * c} L${h.x + sx * b} ${h.y + sy * b} L${h.x + sx * b - sx * c} ${h.y + sy * b}`}
            fill="none"
            stroke={COLORS.red}
            strokeWidth={5}
          />
        ))}
        <text x={h.x - b} y={h.y - b - 14} fontFamily="JetBrains Mono, monospace" fontWeight={700} fontSize={24} fill={COLORS.red}>
          ● BRO CAM
        </text>
      </FrameSvg>
    </AbsoluteFill>
  );
};

export const S7Outro: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <R4GEOutro frame={f} duration={SCENES.outro.dur} logo="white" ctaBackdrop={<BroBackdrop f={f} />} />
    </AbsoluteFill>
  );
};
