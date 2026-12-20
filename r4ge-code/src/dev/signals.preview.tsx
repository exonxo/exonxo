import React from 'react';
import {AbsoluteFill} from 'remotion';
import {GloveHand, GlovePose} from '../components/signals/GloveHand';
import {COLORS, FONTS} from '../brand/tokens';

const POSES: GlovePose[] = ['indexUp', 'twoUp', 'palmDown', 'palmBack'];

const Gloves: React.FC = () => (
  <AbsoluteFill style={{background: '#202022'}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      {POSES.map((p, i) => {
        const cx = 290 + (i % 2) * 460;
        const cy = 470 + Math.floor(i / 2) * 520;
        return (
          <g key={p}>
            <rect x={cx - 200} y={cy - 200} width={400} height={400} rx={16} fill="#2A2A2D" />
            <g transform={`translate(${cx} ${cy})`}>
              <GloveHand pose={p} size={360} />
            </g>
            <text x={cx} y={cy + 240} textAnchor="middle" fontFamily={FONTS.mono} fontSize={26} fill={COLORS.white}>
              {p}
            </text>
          </g>
        );
      })}
    </svg>
  </AbsoluteFill>
);

/** Dev previews owned by the "signals" workstream (ep01 v2). Registered in Root as "dev-signals-<id>". */
export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [{id: 'gloves', component: Gloves, durationInFrames: 30}];
