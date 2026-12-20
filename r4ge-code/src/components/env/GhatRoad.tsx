import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../../brand/tokens';
import {hash, noise1} from '../../lib/anim';
import {BlobCanopy, Bird, H, HalftoneFade, INK, VGrad, W, rnd, ridgePath, ridgeY, tiles, treeBlobs, useSvgId, wrap} from './common';

/**
 * Golden-hour ghat road (Western Ghats hill highway), side view. Camera on the hillside looking
 * across the road into the valley: layered ridges with atmospheric perspective, a low red sun with
 * halftone rays, a far switchback road, birds, black/white guard stones on the valley edge.
 * Riders face RIGHT; place them at GHAT.groundY with GHAT.pxPerCm. `children` sit between the
 * road surface and the foreground (rock cut + grass).
 */
export const GHAT = {
  groundY: 1480,
  pxPerCm: 3.2,
  roadTop: 1330,
  roadBottom: 1545,
} as const;

const P = {
  skyTop: '#E7C39A', skyMid: '#F3D7AE', skyLow: '#F8E6C6',
  sun: COLORS.red,
  ridges: ['#EDCBA4', '#DFB38C', '#C99A75', '#A77B5E', '#7C5A46'],
  ridgeInk: ['#C69D78', '#A97F60', '#86624A', '#5E4535', INK],
  mist: '#F8E6C6',
  asphalt: '#3E3837', asphaltLit: '#5A4D48', line: '#F6E7D2',
  stoneWhite: '#F4EBDD', rock: '#6E5546', rockShade: '#4E3B31', grass: '#9A8A5E', grassShade: '#6B5E3E',
  foliage: '#8F8A62', foliageShade: '#5F5A40',
};

export const GhatRoad: React.FC<{frame: number; scroll: number; children?: React.ReactNode; speedBlur?: number}> = ({frame, scroll, children, speedBlur = 1}) => {
  const id = useSvgId('gh');
  const {roadTop, roadBottom} = GHAT;
  const sunX = 760;
  const sunY = 760;

  const ridgeDefs = [
    {factor: 0.015, baseY: 1010, amp: 470, scale: 520, seed: 21, cap: 1},
    {factor: 0.04, baseY: 1090, amp: 420, scale: 430, seed: 25, cap: 0.92},
    {factor: 0.08, baseY: 1170, amp: 360, scale: 360, seed: 31, cap: 1},
    {factor: 0.16, baseY: 1250, amp: 300, scale: 300, seed: 37, cap: 1},
    {factor: 0.3, baseY: 1320, amp: 210, scale: 240, seed: 43, cap: 1},
  ];

  // far switchback road on ridge 2 (zig-zag across the slope)
  const sw = ridgeDefs[2];
  const swX = wrap(620 - scroll * sw.factor, 2400) - 300;
  const swTop = ridgeY(swX + 40, {...sw, scroll});
  const switchback = (() => {
    const pts: string[] = [];
    const levels = 4;
    for (let i = 0; i <= levels; i++) {
      const y = swTop + 30 + i * ((sw.baseY - swTop - 20) / levels);
      const x0 = swX - 20 - i * 30;
      const x1 = swX + 150 + i * 40;
      pts.push(i % 2 ? `${x1} ${y}` : `${x0} ${y}`);
      pts.push(i % 2 ? `${x0} ${y + 6}` : `${x1} ${y + 6}`);
    }
    return `M ${pts.join(' L ')}`;
  })();

  const stoneOff = wrap(scroll * 0.92, 230);

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <VGrad id={`${id}-sky`} stops={[[0, P.skyTop], [0.35, P.skyMid], [0.55, P.skyLow], [1, P.skyLow]]} />
          <radialGradient id={`${id}-sunglow`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor="#FFD9A8" stopOpacity={0.95} />
            <stop offset={0.4} stopColor="#FFB884" stopOpacity={0.45} />
            <stop offset={1} stopColor="#FFB884" stopOpacity={0} />
          </radialGradient>
          <VGrad id={`${id}-mist`} stops={[[0, P.mist, 0], [1, P.mist, 0.85]]} />
          <VGrad id={`${id}-road`} stops={[[0, P.asphalt], [0.4, P.asphaltLit], [1, P.asphalt]]} />
          <filter id={`${id}-fgblur`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation={`${(2 + 12 * speedBlur).toFixed(1)} 0`} />
          </filter>
          <mask id={`${id}-raymask`} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
            <rect width={W} height={H} fill="#000" />
            {Array.from({length: 14}).map((_, i) => {
              const a = (i / 14) * Math.PI * 2 + frame * 0.004;
              const L = 1400;
              return (
                <path key={i} d={`M ${sunX} ${sunY} L ${sunX + Math.cos(a - 0.07) * L} ${sunY + Math.sin(a - 0.07) * L} L ${sunX + Math.cos(a + 0.07) * L} ${sunY + Math.sin(a + 0.07) * L} Z`} fill="#fff" />
              );
            })}
            <circle cx={sunX} cy={sunY} r={170} fill="#000" />
          </mask>
          <radialGradient id={`${id}-rayfade`} cx={sunX / W} cy={sunY / H} r={0.6} gradientUnits="objectBoundingBox">
            <stop offset={0} stopColor="#fff" stopOpacity={1} />
            <stop offset={1} stopColor="#fff" stopOpacity={0} />
          </radialGradient>
        </defs>

        {/* sky */}
        <rect width={W} height={H} fill={`url(#${id}-sky)`} />
        <HalftoneFade id={`${id}-skyht`} x={0} y={0} w={W} h={700} from={0.35} to={0} />
        {/* halftone sun rays */}
        <g mask={`url(#${id}-raymask)`} opacity={0.55}>
          <rect width={W} height={1400} fill="url(#ht-red-lg)" />
        </g>
        <circle cx={sunX} cy={sunY} r={420} fill={`url(#${id}-sunglow)`} />
        <circle cx={sunX} cy={sunY} r={150} fill={P.sun} stroke={INK} strokeWidth={5} />
        <circle cx={sunX} cy={sunY} r={150} fill="url(#ht-ink-lg)" opacity={0.3} />
        <path d={`M ${sunX + 40} ${sunY - 130} A 140 140 0 0 1 ${sunX + 135} ${sunY - 30}`} stroke="#FFD0A8" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />

        {/* birds */}
        {[0, 1, 2, 3, 4].map((i) => {
          const bx = wrap(200 + i * 46 + frame * 1.6 - scroll * 0.01, 1400) - 160;
          const by = 520 + (i % 2) * 34 + i * 14 + noise1(frame / 40 + i, i) * 12;
          return <Bird key={i} x={bx} y={by} s={18 - i * 1.5} frame={frame} seed={i} />;
        })}

        {/* ridges, far -> near, with mist between */}
        {ridgeDefs.map((r, i) => (
          <g key={i}>
            {/* forest canopy bumps along the ridgeline (same tone, outlined -> bumpy skyline) */}
            {i >= 1 &&
              tiles(scroll, r.factor, 46 - i * 4, i * 13, 100).map(({k, x}) => {
                if (rnd(k * 1.3 + i) < 0.4) return null;
                const y = ridgeY(x, {...r, scroll});
                const sz = 8 + i * 5 + rnd(k) * (6 + i * 2);
                return <circle key={k} cx={x} cy={y + sz * 0.5} r={sz} fill={P.ridges[i]} stroke={P.ridgeInk[i]} strokeWidth={1.5 + i * 0.9} />;
              })}
            <path d={ridgePath({...r, scroll, bottom: H})} fill={P.ridges[i]} stroke={P.ridgeInk[i]} strokeWidth={1.5 + i * 0.9} strokeLinejoin="round" />
            {i >= 1 &&
              tiles(scroll, r.factor, 46 - i * 4, i * 13, 100).map(({k, x}) => {
                if (rnd(k * 1.3 + i) < 0.4) return null;
                const y = ridgeY(x, {...r, scroll});
                const sz = 8 + i * 5 + rnd(k) * (6 + i * 2);
                return <circle key={k} cx={x} cy={y + sz * 0.5} r={sz - 1} fill={P.ridges[i]} />;
              })}
            {i >= 1 && (
              <path d={ridgePath({...r, scroll, bottom: H})} fill="url(#ht-ink-lg)" opacity={0.05 + i * 0.07} />
            )}
            {i === 2 && <path d={switchback} fill="none" stroke={P.mist} strokeWidth={6} strokeLinejoin="round" opacity={0.9} />}
            {i < 4 && <rect x={0} y={r.baseY - 120} width={W} height={160} fill={`url(#${id}-mist)`} />}
          </g>
        ))}

        {/* valley-side verge + guard stones (behind the road) */}
        <rect x={0} y={roadTop - 34} width={W} height={34} fill="#B79B78" />
        <line x1={0} y1={roadTop - 34} x2={W} y2={roadTop - 34} stroke={INK} strokeWidth={3} />
        {Array.from({length: Math.ceil(W / 230) + 2}).map((_, i) => {
          const x = i * 230 - stoneOff;
          return (
            <g key={i} transform={`translate(${x} ${roadTop - 6})`}>
              <ellipse cx={-26} cy={4} rx={50} ry={7} fill="rgba(60,25,10,0.3)" />
              <path d="M -30 0 L -30 -78 Q -30 -96 -12 -96 L 12 -96 Q 30 -96 30 -78 L 30 0 Z" fill={P.stoneWhite} stroke={INK} strokeWidth={4} />
              <rect x={-30} y={-62} width={60} height={22} fill={INK} />
              <rect x={-30} y={-20} width={60} height={20} fill={INK} />
              <rect x={-30} y={-92} width={18} height={92} fill="url(#ht-ink-lg)" />
            </g>
          );
        })}
        {/* chevron curve board every so often */}
        {tiles(scroll, 0.92, 1900, 500).map(({k, x}) => (
          <g key={k} transform={`translate(${x} ${roadTop - 30})`}>
            <rect x={-6} y={-200} width={12} height={200} fill="#D9D2C4" stroke={INK} strokeWidth={3} />
            <rect x={-70} y={-260} width={140} height={90} fill={COLORS.hiVis} stroke={INK} strokeWidth={5} />
            {[-34, 6].map((dx) => (
              <path key={dx} d={`M ${dx - 10} -248 L ${dx + 22} -215 L ${dx - 10} -182 L ${dx + 6} -182 L ${dx + 38} -215 L ${dx + 6} -248 Z`} fill={INK} />
            ))}
          </g>
        ))}

        {/* road */}
        <rect x={0} y={roadTop} width={W} height={roadBottom - roadTop} fill={`url(#${id}-road)`} />
        <rect x={0} y={roadTop} width={W} height={roadBottom - roadTop} fill="url(#ht-white-lg)" opacity={0.25} />
        <line x1={0} y1={roadTop} x2={W} y2={roadTop} stroke={INK} strokeWidth={4} />
        <rect x={0} y={roadTop + 10} width={W} height={8} fill={P.line} />
        {/* centre line: double solid (no overtaking on ghats) is yellow in India */}
        <rect x={0} y={1424} width={W} height={6} fill="#E8B53A" />
        <rect x={0} y={1436} width={W} height={6} fill="#E8B53A" />
        {/* warm sun glints on road */}
        {Array.from({length: 5}).map((_, i) => {
          const x = wrap(-scroll + i * 300 + hash(i) * 80, 1500) - 200;
          return <line key={i} x1={x} y1={roadTop + 36 + i * 14} x2={x + 120} y2={roadTop + 36 + i * 14} stroke="#FFD0A0" strokeWidth={3} opacity={0.25} />;
        })}
        <line x1={0} y1={roadBottom} x2={W} y2={roadBottom} stroke={INK} strokeWidth={4} />

        {children}

        {/* foreground: hillside rock cut + grass, moves fastest */}
        <g>
          <path
            d={(() => {
              const pts: string[] = [];
              for (let x = -20; x <= W + 20; x += 20) {
                const wx = x + scroll * 1.3;
                pts.push(`${x} ${(roadBottom + 20 + 30 * (0.5 + 0.5 * noise1(wx / 160, 5))).toFixed(1)}`);
              }
              return `M -20 ${H} L ${pts.join(' L ')} L ${W + 20} ${H} Z`;
            })()}
            fill={P.rock} stroke={INK} strokeWidth={5} strokeLinejoin="round"
          />
          {/* laterite strata */}
          {Array.from({length: 7}).map((_, i) => (
            <line key={i} x1={0} x2={W} y1={roadBottom + 90 + i * 50} y2={roadBottom + 100 + i * 50} stroke={P.rockShade} strokeWidth={4} strokeDasharray={`${120 + i * 20} ${60 + i * 10}`} strokeDashoffset={scroll * 1.3 + i * 47} />
          ))}
          <rect x={0} y={roadBottom + 40} width={W} height={H - roadBottom - 40} fill="url(#ht-ink-lg)" opacity={0.6} />
          <g filter={speedBlur > 0.05 ? `url(#${id}-fgblur)` : undefined}>
            {tiles(scroll, 1.5, 300, 40).map(({k, x}) => {
              const s = 200 + rnd(k * 2.2) * 140;
              return (
                <g key={k} transform={`translate(${(x + hash(k) * 50).toFixed(1)} ${H + 40})`}>
                  <BlobCanopy blobs={treeBlobs('bush', s, k * 5 + 1)} fill={P.foliage} shade={P.foliageShade} lw={5} />
                </g>
              );
            })}
            {tiles(scroll, 1.7, 40, 0, 100).map(({k, x}) => {
              const hgt = 60 + rnd(k * 2.7) * 120;
              return <path key={k} d={`M ${x.toFixed(1)} ${H} q -10 ${-hgt * 0.5} ${-30 - speedBlur * 30} ${-hgt}`} fill="none" stroke={rnd(k) > 0.5 ? P.grassShade : INK} strokeWidth={5} strokeLinecap="round" />;
            })}
          </g>
        </g>
        {/* warm grade */}
        <rect width={W} height={H} fill="#FF9A50" opacity={0.06} />
      </svg>
    </AbsoluteFill>
  );
};
