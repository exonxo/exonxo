import React from 'react';
import {RiderLook} from '../looks';
import {V} from '../parts/geom';
import {EdgeGrip} from './hold';

/**
 * Episode 09: things carried in both hands (the tray, the tissue box, a camera, the armful of luggage).
 * `a` / `b` are the two wrists in rig space. The thing is drawn with its own origin midway between
 * them, shifted by (dx, dy), tipped by the slope between the hands plus `r`.
 * `thumbs` draws a thumb hooked over the near edge at each wrist, so the hands visibly hold on.
 */
export const Carried: React.FC<{a: V; b: V; look: RiderLook; node: React.ReactNode; dx?: number; dy?: number; r?: number; s?: number; thumbs?: boolean; thumbDy?: number; level?: number}> = ({a, b, look, node, dx = 0, dy = 0, r = 0, s = 1, thumbs = false, thumbDy = -2.6, level = 1}) => {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  const slope = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return (
    <g>
      <g transform={`translate(${mx + dx} ${my + dy}) rotate(${slope * level + r}) scale(${s})`}>{node}</g>
      {thumbs &&
        [a, b].map((w, i) => (
          <g key={i} transform={`translate(${w[0]} ${w[1] + thumbDy})`}>
            <EdgeGrip look={look} side={i === 0 ? -1 : 1} />
          </g>
        ))}
    </g>
  );
};
