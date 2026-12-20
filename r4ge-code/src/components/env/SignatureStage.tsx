import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../../brand/tokens';
import {noise1} from '../../lib/anim';
import {H, HalftoneFade, VGrad, W, rnd, useSvgId, wrap} from './common';

/**
 * Scene 6 "signature" stage: near-black, subtle haze, a red rim/back light from the right,
 * floor gradient + soft reflection, faint halftone dust motes drifting through the beam.
 * Place the Captain (RiderFront lighting='rim-red') and the parked Ronin at STAGE.groundY.
 */
export const STAGE = {groundY: 1560, pxPerCm: 3.4, /** x where the red key pool is brightest */ lightX: 760} as const;

export const SignatureStage: React.FC<{frame: number; children?: React.ReactNode; /** 0..1 red light intensity (default 1) */ intensity?: number}> = ({
  frame, children, intensity = 1,
}) => {
  const id = useSvgId('ss');
  const gY = STAGE.groundY;
  const flick = 0.96 + 0.04 * noise1(frame / 10, 7);
  const k = intensity * flick;

  const motes = Array.from({length: 46}).map((_, i) => {
    const sp = 0.25 + rnd(i * 1.3) * 0.6;
    const x = wrap(rnd(i * 2.9) * 1200 - frame * sp * 0.8 + noise1(frame / 50 + i, i) * 30, 1200) - 60;
    const y = wrap(rnd(i * 4.1) * 1700 - frame * sp, 1700) + 150;
    // brighter inside the red beam (right half, upper)
    const inBeam = Math.max(0, 1 - Math.abs(x - (1000 - (y - 200) * 0.35)) / 340);
    const r = 1.6 + rnd(i * 7.7) * 2.6;
    const a = (0.08 + inBeam * 0.55) * (0.6 + 0.4 * Math.sin(frame * 0.07 + i));
    return <circle key={i} cx={x} cy={y} r={r} fill={inBeam > 0.3 ? '#FF6A55' : '#F5F5F5'} opacity={a * k} />;
  });

  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <VGrad id={`${id}-bg`} stops={[[0, '#060606'], [0.55, '#111012'], [0.8, '#0B0B0C'], [1, '#050505']]} />
          <radialGradient id={`${id}-rim`} cx={1} cy={0.42} r={0.75}>
            <stop offset={0} stopColor={COLORS.red} stopOpacity={0.55} />
            <stop offset={0.45} stopColor={COLORS.redDeep} stopOpacity={0.22} />
            <stop offset={1} stopColor={COLORS.redDeep} stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${id}-haze`} cx={0.45} cy={0.45} r={0.5}>
            <stop offset={0} stopColor="#8A8A90" stopOpacity={0.16} />
            <stop offset={1} stopColor="#8A8A90" stopOpacity={0} />
          </radialGradient>
          <linearGradient id={`${id}-beam`} x1={1} y1={0} x2={0.2} y2={1}>
            <stop offset={0} stopColor={COLORS.red} stopOpacity={0.32} />
            <stop offset={0.6} stopColor={COLORS.red} stopOpacity={0.06} />
            <stop offset={1} stopColor={COLORS.red} stopOpacity={0} />
          </linearGradient>
          <VGrad id={`${id}-floor`} stops={[[0, '#1A1718'], [0.3, '#100F10'], [1, '#050505']]} />
          <radialGradient id={`${id}-pool`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor={COLORS.red} stopOpacity={0.4} />
            <stop offset={0.5} stopColor={COLORS.redDeep} stopOpacity={0.14} />
            <stop offset={1} stopColor={COLORS.redDeep} stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${id}-src`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor="#FF6A55" stopOpacity={0.45} />
            <stop offset={0.4} stopColor={COLORS.red} stopOpacity={0.15} />
            <stop offset={1} stopColor={COLORS.red} stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${id}-vig`} cx={0.55} cy={0.5} r={0.75}>
            <stop offset={0.55} stopColor="#000" stopOpacity={0} />
            <stop offset={1} stopColor="#000" stopOpacity={0.7} />
          </radialGradient>
          <radialGradient id={`${id}-spot`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor="#D8D8DC" stopOpacity={0.14} />
            <stop offset={1} stopColor="#D8D8DC" stopOpacity={0} />
          </radialGradient>
        </defs>
        <rect width={W} height={H} fill={`url(#${id}-bg)`} />
        {/* soft overhead haze + faint top spot */}
        <ellipse cx={500} cy={900} rx={760} ry={900} fill={`url(#${id}-haze)`} />
        {/* red back/rim light from the right */}
        <rect width={W} height={H} fill={`url(#${id}-rim)`} opacity={k} />
        <path d={`M ${W + 80} 80 L ${W + 80} 520 L 300 ${gY + 40} L -40 ${gY + 40} Z`} fill={`url(#${id}-beam)`} opacity={k * 0.6} />
        <path d={`M ${W + 80} 160 L ${W + 80} 420 L 460 ${gY + 40} L 160 ${gY + 40} Z`} fill={`url(#${id}-beam)`} opacity={k * 0.7} />
        {/* source glow just off-frame right */}
        <circle cx={W + 40} cy={300} r={360} fill={`url(#${id}-src)`} opacity={k} />
        <HalftoneFade id={`${id}-htwall`} x={0} y={0} w={W} h={gY} pattern="url(#ht-red-lg)" from={0.0} to={0.12} horizontal />

        {/* floor */}
        <rect x={0} y={gY - 30} width={W} height={H - gY + 30} fill={`url(#${id}-floor)`} />
        <line x1={0} y1={gY - 30} x2={W} y2={gY - 30} stroke="#2A2628" strokeWidth={2} opacity={0.8} />
        <ellipse cx={STAGE.lightX} cy={gY + 40} rx={620} ry={150} fill={`url(#${id}-pool)`} opacity={k} />
        <ellipse cx={480} cy={gY + 20} rx={460} ry={110} fill={`url(#${id}-spot)`} />
        <HalftoneFade id={`${id}-htfloor`} x={0} y={gY - 30} w={W} h={H - gY + 30} pattern="url(#ht-white-lg)" from={0.35} to={0} />
        {/* floor reflection streaks (horizontal, glossy) */}
        {[0, 1, 2].map((i) => (
          <rect key={i} x={340 + i * 140} y={gY + 60 + i * 50} width={520 - i * 120} height={3} fill={COLORS.red} opacity={(0.25 - i * 0.06) * k} />
        ))}

        {children}

        {/* front haze + motes */}
        <rect x={0} y={gY - 400} width={W} height={500} fill={`url(#${id}-haze)`} opacity={0.6} />
        {motes}
        {/* edge vignette */}
        <rect x={0} y={0} width={W} height={H} fill={`url(#${id}-vig)`} />
      </svg>
    </AbsoluteFill>
  );
};
