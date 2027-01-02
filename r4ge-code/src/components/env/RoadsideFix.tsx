import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONTS} from '../../brand/tokens';
import {Bamboo, BlobCanopy, H, Palm, Trunk, VGrad, W, rnd, treeBlobs, useSvgId} from './common';
import {PaddyRows, Pebbles, PlainsHorizon, SKIES, SkyGrad, SoftCloud2, Streak2, Sun, Tufts, groundScale} from './kit2';

/**
 * ROADSIDE FIX — a wide, safe lay-by off the expressway (Ep02 scene 5, the Man With a Plan).
 * Bright clear mid-morning. Camera stands on the lay-by looking across it: the paved lay-by
 * (cast area), a grass strip and the edge line, the empty expressway carriageway beyond, then
 * paddies, ponds and palms. A big rain tree (shirish) on the left throws dappled shade over
 * the work spot; a reflective warning triangle stands behind the bike; a green-topped state
 * highway milestone. Foreground: a cloth with an open, neatly organised tool roll
 * (`toolkit` 0..1 unrolls it; 0 = rolled-up kit on the cloth).
 */
const HORIZON = 900;
const CAM_H = 210;
const scaleAt = groundScale(HORIZON, CAM_H);
const LAYBY_Y = 1196; // lay-by back edge (white line)

export const FIX = {
  horizonY: HORIZON,
  camH: CAM_H,
  scaleAt,
  /** back edge of the lay-by (the road is beyond it) */
  laybyY: LAYBY_Y,
  /** the stationary bike (rear-axle ground point, facing right, on its stand) */
  bike: {x: 330, y: 1450, s: scaleAt(1450)}, // ≈ 2.62 px/cm
  groundY: 1450,
  pxPerCm: scaleAt(1450),
  /** where the kneeling rider's knee/feet sit (beside the bike, near side) */
  kneel: {x: 620, y: 1530, s: scaleAt(1530)},
  /** other riders standing around (origin between the feet) */
  standSlots: [
    {x: 150, y: 1520, s: scaleAt(1520)},
    {x: 860, y: 1490, s: scaleAt(1490)},
    {x: 990, y: 1540, s: scaleAt(1540)},
  ],
  /** the tool cloth in the foreground (px rect of the cloth's bounding box, perspective-squashed) */
  toolkit: {x: 250, y: 1630, w: 640, h: 190, cx: 570, cy: 1725},
  /** warning triangle (ground point) */
  triangle: {x: 92, y: 1400},
} as const;

/** Flat-lay tool roll seen top-down (px), drawn in a box w×h at (0,0); `open` 0..1. */
const ToolRoll: React.FC<{w: number; h: number; open: number}> = ({w, h, open}) => {
  const rw = w * (0.18 + 0.82 * open);
  const canvas = '#3E4A3A';
  const pocket = '#33402F';
  const stitch = '#8C9A7A';
  const tools: React.ReactNode[] = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const x = 26 + i * ((w - 52) / (n - 1));
    if (x > rw - 20) break;
    const len = h * (0.62 + 0.18 * ((i % 3) / 2));
    if (i < 4) {
      // combination spanners, graded sizes
      const sz = 7 + i * 1.6;
      tools.push(
        <g key={i} transform={`translate(${x} ${h * 0.14})`}>
          <rect x={-sz * 0.35} y={sz} width={sz * 0.7} height={len - sz * 2} rx={2} fill="#C9CED3" />
          <circle cx={0} cy={sz * 0.6} r={sz} fill="#C9CED3" />
          <rect x={-sz * 0.42} y={-sz * 0.6} width={sz * 0.84} height={sz * 0.9} fill={canvas} />
          <circle cx={0} cy={len - sz * 0.6} r={sz * 0.95} fill="#C9CED3" />
          <circle cx={0} cy={len - sz * 0.6} r={sz * 0.55} fill={canvas} />
          <rect x={-sz * 0.12} y={sz * 1.5} width={sz * 0.24} height={len - sz * 3.2} fill="#FFFFFF" opacity={0.45} />
        </g>,
      );
    } else if (i < 6) {
      // screwdrivers (red / black handles)
      tools.push(
        <g key={i} transform={`translate(${x} ${h * 0.12})`}>
          <rect x={-7} y={0} width={14} height={len * 0.42} rx={6} fill={i === 4 ? '#C8342B' : '#1F2226'} />
          <rect x={-3} y={4} width={2} height={len * 0.34} fill="#FFFFFF" opacity={0.3} />
          <rect x={-2.5} y={len * 0.42} width={5} height={len * 0.5} fill="#BFC5CB" />
        </g>,
      );
    } else if (i === 6) {
      // pliers
      tools.push(
        <g key={i} transform={`translate(${x} ${h * 0.12})`}>
          <path d={`M -4 0 L -10 ${len * 0.55} L -6 ${len * 0.56} L 0 ${len * 0.18} L 6 ${len * 0.56} L 10 ${len * 0.55} L 4 0 Z`} fill="#C8342B" />
          <path d={`M -4 0 L 0 -26 L 4 0 Z`} fill="#BFC5CB" />
          <circle cx={0} cy={2} r={4} fill="#8F969D" />
        </g>,
      );
    } else {
      // tyre levers (blue)
      tools.push(
        <g key={i} transform={`translate(${x} ${h * 0.12})`}>
          <rect x={-6} y={0} width={12} height={len * 0.9} rx={5} fill="#2E6BFF" opacity={0.92} />
          <rect x={-3} y={6} width={3} height={len * 0.7} fill="#FFFFFF" opacity={0.3} />
        </g>,
      );
    }
  }
  return (
    <g>
      {/* the roll */}
      <rect x={0} y={0} width={rw} height={h} rx={8} fill={canvas} />
      <rect x={6} y={h * 0.42} width={rw - 12} height={h * 0.52} rx={4} fill={pocket} />
      <rect x={6} y={6} width={rw - 12} height={h - 12} rx={6} fill="none" stroke={stitch} strokeWidth={2} strokeDasharray="7 6" />
      {tools}
      {/* rolled end */}
      <rect x={rw - 22} y={-6} width={30} height={h + 12} rx={14} fill="#4A5844" />
      <rect x={rw - 14} y={-6} width={6} height={h + 12} fill="#000" opacity={0.15} />
      <rect x={rw - 4} y={h * 0.45} width={40} height={10} rx={3} fill="#8A6A3E" />
    </g>
  );
};

/** Small top-down items next to the roll: puncture kit pouch, mini compressor, cable ties, first-aid pouch. */
const KitExtras: React.FC<{open: number}> = ({open}) => (
  <g opacity={Math.min(1, open * 1.6)}>
    {/* puncture kit pouch */}
    <g transform="translate(18 252)">
      <rect x={0} y={0} width={120} height={72} rx={10} fill="#C8342B" />
      <rect x={0} y={0} width={120} height={18} rx={8} fill="#A82820" />
      <text x={60} y={50} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={15} fill="#FFFFFF" letterSpacing={0.5}>PUNCTURE KIT</text>
    </g>
    {/* mini compressor with gauge */}
    <g transform="translate(176 246)">
      <rect x={0} y={0} width={110} height={84} rx={12} fill="#1F2226" />
      <circle cx={40} cy={42} r={24} fill="#E9ECEF" />
      <path d="M 40 42 L 54 30" stroke="#C8342B" strokeWidth={3} strokeLinecap="round" />
      <rect x={80} y={18} width={18} height={48} rx={6} fill="#35D07F" opacity={0.85} />
      <path d="M 110 50 Q 150 60 160 30" stroke="#1F2226" strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
    {/* cable ties + spare fuses bag */}
    <g transform="translate(330 256)">
      <rect x={0} y={0} width={86} height={64} rx={6} fill="#DDE8EE" opacity={0.85} />
      {Array.from({length: 6}).map((_, i) => (
        <rect key={i} x={10} y={10 + i * 8} width={66} height={3} rx={1.5} fill="#2A2D33" />
      ))}
    </g>
    {/* first-aid pouch */}
    <g transform="translate(452 248)">
      <rect x={0} y={0} width={96} height={80} rx={12} fill="#2F8A4A" />
      <rect x={38} y={18} width={20} height={44} rx={3} fill="#FFFFFF" />
      <rect x={26} y={30} width={44} height={20} rx={3} fill="#FFFFFF" />
    </g>
  </g>
);

export const RoadsideFix: React.FC<{
  frame: number;
  /** 0 = tool roll closed on the cloth … 1 = fully open (default 1) */
  toolkit?: number;
  /** hide the cloth + kit entirely */
  noToolkit?: boolean;
  /** reflective warning triangle behind the bike (default true) */
  triangle?: boolean;
  children?: React.ReactNode;
}> = ({frame, toolkit = 1, noToolkit = false, triangle = true, children}) => {
  const id = useSvgId('rf');
  const open = Math.max(0, Math.min(1, toolkit));
  const roadTop = 1082;
  const roadBot = 1160;
  const T = FIX.toolkit;
  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <SkyGrad id={`${id}-sky`} stops={SKIES.morning} y1={HORIZON + 20} />
          <VGrad id={`${id}-road`} stops={[[0, '#5A6068'], [1, '#3A3D44']]} />
          <linearGradient id={`${id}-lay`} x1={0} y1={LAYBY_Y} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#B9B3A6" />
            <stop offset={0.5} stopColor="#A7A093" />
            <stop offset={1} stopColor="#8E887C" />
          </linearGradient>
          <VGrad id={`${id}-verge`} stops={[[0, '#6A9C4A'], [1, '#4E8038']]} />
          <filter id={`${id}-blurC`} x="-50%" y="-150%" width="200%" height="400%">
            <feGaussianBlur stdDeviation={9} />
          </filter>
          <filter id={`${id}-blurS`} x="-30%" y="-600%" width="160%" height="1300%">
            <feGaussianBlur stdDeviation="22 6" />
          </filter>
          <filter id={`${id}-dapple`} x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation={10} />
          </filter>
          <filter id={`${id}-soft`} x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation={4} />
          </filter>
        </defs>

        {/* SKY */}
        <rect width={W} height={HORIZON + 30} fill={`url(#${id}-sky)`} />
        <Sun id={`${id}-sun`} x={930} y={260} r={58} glow={500} />
        <Streak2 x={560 - frame * 0.12} y={330} w={520} filter={`url(#${id}-blurS)`} opacity={0.42} />
        <SoftCloud2 x={760 - frame * 0.16} y={640} w={280} seed={3} filter={`url(#${id}-blurC)`} opacity={0.85} />
        <SoftCloud2 x={300 - frame * 0.13} y={760} w={200} seed={8} filter={`url(#${id}-blurC)`} opacity={0.7} />

        {/* PLAINS */}
        <PlainsHorizon horizon={HORIZON} seed={3} />
        <PaddyRows y0={HORIZON + 20} y1={1040} seed={5} rows={4} />
        {/* village trees + bamboo on the bund */}
        <Bamboo x={760} y={1006} s={150} seed={3} fill="#5D8F55" shade="#3F6E47" />
        <Palm x={860} y={1010} h={230} seed={17} fill="#5D8F55" shade="#3F6E47" trunk="#8C8476" />
        <Palm x={610} y={1004} h={180} seed={23} kind="toddy" fill="#5D8F55" shade="#3F6E47" trunk="#6E6658" />
        <Palm x={980} y={1012} h={260} seed={29} fill="#5D8F55" shade="#3F6E47" trunk="#8C8476" />
        {/* far verge + EXPRESSWAY carriageway (empty, quiet) */}
        <rect x={0} y={1040} width={W} height={roadTop - 1040} fill={`url(#${id}-verge)`} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <g key={i} transform={`translate(${40 + i * 170} ${roadTop - 6})`}>
            <rect x={-3} y={-30} width={6} height={30} fill="#E8EAEA" />
            <rect x={-3} y={-30} width={6} height={8} fill="#D33A2E" />
          </g>
        ))}
        <rect x={0} y={roadTop} width={W} height={roadBot - roadTop} fill={`url(#${id}-road)`} />
        <rect x={0} y={roadTop + 6} width={W} height={4} fill="#F2F2F0" opacity={0.85} />
        {Array.from({length: 5}).map((_, i) => (
          <rect key={i} x={i * 260 - 40} y={roadTop + 36} width={120} height={4} fill="#F2F2F0" opacity={0.85} />
        ))}
        <rect x={0} y={roadBot - 10} width={W} height={4} fill="#F2F2F0" opacity={0.9} />
        {/* grass strip between road and lay-by */}
        <rect x={0} y={roadBot} width={W} height={LAYBY_Y - roadBot} fill="#5E9444" />
        <Tufts y={roadBot + 4} n={60} seed={4} h={16} color="#4E8038" hi="#8FC060" />
        {/* state-highway milestone (green top) */}
        <g transform={`translate(${985} ${LAYBY_Y - 2}) scale(0.62)`}>
          <ellipse cx={-30} cy={2} rx={90} ry={8} fill="#101820" opacity={0.2} />
          <path d="M -60 0 L -60 -120 A 60 54 0 0 1 60 -120 L 60 0 Z" fill="#F4F4F1" />
          <path d="M -60 -114 L -60 -120 A 60 54 0 0 1 60 -120 L 60 -114 Z" fill="#2F8A4A" />
          <path d="M -60 0 L -60 -120 A 60 54 0 0 1 -10 -173 L -10 0 Z" fill="#000" opacity={0.06} />
          <text x={0} y={-80} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={22} fill="#1A1C20">KALYANI</text>
          <text x={0} y={-34} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={44} fill="#1A1C20">14</text>
        </g>

        {/* THE RAIN TREE (trunk on the strip, canopy over the work spot) */}
        <g transform={`translate(150 ${LAYBY_Y + 6})`}>
          <ellipse cx={60} cy={4} rx={160} ry={12} fill="#101820" opacity={0.25} />
          <Trunk kind="neem" size={760} fill="#5A4A3C" lw={0} seed={11} />
          <BlobCanopy blobs={treeBlobs('neem', 860, 4).map((b) => ({...b, x: b.x + 70, y: b.y + 10}))} fill="#4E8A3E" shade="#2F5E2E" lw={0} highlight="#8FC060" />
        </g>

        {/* LAY-BY (paved, calm) */}
        <rect x={0} y={LAYBY_Y} width={W} height={H - LAYBY_Y} fill={`url(#${id}-lay)`} />
        <rect x={0} y={LAYBY_Y} width={W} height={8} fill="#F2F2F0" />
        <rect x={0} y={LAYBY_Y + 8} width={W} height={4} fill="#000" opacity={0.12} />
        {/* concrete panel joints */}
        {[1300, 1460, 1680].map((y) => (
          <rect key={y} x={0} y={y} width={W} height={2} fill="#000" opacity={0.1} />
        ))}
        {Array.from({length: 7}).map((_, i) => {
          const xt = i * 200 - 60;
          return <path key={i} d={`M ${xt} ${LAYBY_Y + 12} L ${540 + (xt - 540) * 1.9} ${H}`} stroke="#000" strokeWidth={2} opacity={0.08} />;
        })}
        <Pebbles y0={LAYBY_Y + 14} y1={H} n={140} seed={9} light="#CFC9BC" dark="#7E786C" s0={0.8} s1={3.5} />
        {/* dappled shade from the canopy (soft, mostly behind the bike) */}
        <g filter={`url(#${id}-dapple)`} opacity={0.22}>
          <ellipse cx={300} cy={1330} rx={520} ry={110} fill="#1E2A30" />
          {Array.from({length: 12}).map((_, i) => (
            <ellipse key={i} cx={-40 + rnd(i * 3.1) * 700} cy={1270 + rnd(i * 5.7) * 120} rx={18 + rnd(i) * 26} ry={6 + rnd(i * 2) * 6} fill="#FFF6D8" opacity={0.9} />
          ))}
        </g>

        {/* warning triangle behind the bike */}
        {triangle && (
          <g transform={`translate(${FIX.triangle.x} ${FIX.triangle.y}) scale(${scaleAt(FIX.triangle.y)})`}>
            <ellipse cx={0} cy={1} rx={30} ry={3} fill="#101820" opacity={0.3} />
            <path d="M -20 -2 L 20 -2 L 22 0 L -22 0 Z" fill="#3A3D44" />
            <path d="M 0 -46 L 24 -4 L -24 -4 Z" fill="#E2342A" />
            <path d="M 0 -34 L 14 -10 L -14 -10 Z" fill="#B9B3A6" />
            <path d="M 0 -46 L 24 -4 L 18 -4 L 0 -36 Z" fill="#FFFFFF" opacity={0.25} />
          </g>
        )}

        {children}

        {/* FOREGROUND: cloth + tool roll (flat lay, perspective-squashed) */}
        {!noToolkit && (
          <g>
            <ellipse cx={T.cx} cy={T.y + T.h + 6} rx={T.w * 0.55} ry={14} fill="#101820" opacity={0.25} filter={`url(#${id}-soft)`} />
            <path d={`M ${T.x + 20} ${T.y} L ${T.x + T.w - 10} ${T.y + 6} L ${T.x + T.w + 30} ${T.y + T.h} L ${T.x - 20} ${T.y + T.h - 4} Z`} fill="#5B5E66" />
            <path d={`M ${T.x + 20} ${T.y} L ${T.x + T.w - 10} ${T.y + 6} L ${T.x + T.w + 30} ${T.y + T.h} L ${T.x - 20} ${T.y + T.h - 4} Z`} fill="none" stroke="#7A7E86" strokeWidth={3} opacity={0.6} />
            <path d={`M ${T.x + 40} ${T.y + 30} Q ${T.x + 200} ${T.y + 60} ${T.x + 300} ${T.y + 40}`} stroke="#4A4D54" strokeWidth={3} fill="none" opacity={0.6} />
            <g transform={`translate(${T.x + 26} ${T.y + 16}) scale(1.05 0.47)`}>
              <ToolRoll w={540} h={230} open={open} />
              <KitExtras open={open} />
            </g>
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};

