import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, FONTS} from '../../brand/tokens';
import {hash} from '../../lib/anim';
import {BlobCanopy, Cloud, H, HalftoneFade, INK, Tree, VGrad, W, rnd, ridgePath, tiles, treeBlobs, useSvgId, wrap} from './common';

/**
 * Indian national highway (4-lane divided NH), side view. The camera sits on the MEDIAN side:
 * foreground = black/white median kerb + W-beam crash barrier + median shrubs; beyond the road =
 * paved shoulder with yellow-topped NH milestones (milestones are on the LEFT edge for LEFT-hand
 * traffic), neem/banyan trees, electricity poles, a billboard, fields and Deccan-trap mesas.
 * Riders travel to the RIGHT. `children` render between road surface and the foreground layers.
 *
 * laneY.near/far = y (px) of tyre contact for each lane. Draw the near lane at scale pxPerCm and the
 * far lane at pxPerCm * farScale (it is ~1.5 m further from camera).
 */
export const HIGHWAY = {
  groundY: 1395,
  laneY: {near: 1395, far: 1262},
  pxPerCm: 3.6,
  farScale: 0.9,
  /** y of road top (far edge) / bottom (near edge), px */
  roadTop: 1168,
  roadBottom: 1452,
  /** parallax factor of the lane surface (scroll * 1 = near lane) */
  laneFactor: {near: 1, far: 0.9},
} as const;

type Time = 'morning' | 'golden';
type Pal = {[k in 'skyTop' | 'skyBot' | 'sun' | 'sunRing' | 'cloud' | 'cloudShade' | 'hillFar' | 'hillFarInk' | 'hillNear' | 'hillNearInk' | 'field' | 'fieldDark' | 'earth' | 'foliage' | 'foliageShade' | 'trunk' | 'pole' | 'asphalt' | 'asphaltLit' | 'shoulder' | 'line' | 'yellowLine' | 'median' | 'medianDark' | 'bush' | 'bushShade' | 'milestoneYellow' | 'concrete' | 'steel' | 'steelDark' | 'shadow']: string};

const PAL: Record<Time, Pal> = {
  morning: {
    skyTop: '#DCD9D2', skyBot: '#F3EFE7', sun: '#FBF8F1', sunRing: '#E9E2D4',
    cloud: '#F7F4EE', cloudShade: '#DAD4C9',
    hillFar: '#CBC8C1', hillFarInk: '#7E7B75', hillNear: '#ADAD9F', hillNearInk: '#5E5C55',
    field: '#CCC4B0', fieldDark: '#B9B09B', earth: '#C3B79F',
    foliage: '#A9AC97', foliageShade: '#7C8070', trunk: '#6E665B',
    pole: '#C9C6BF', asphalt: COLORS.asphalt, asphaltLit: '#454548', shoulder: '#55555A',
    line: '#F1EEE7', yellowLine: '#E3B93B', median: '#9C9F8C', medianDark: '#7A7D6B', bush: '#8D927D', bushShade: '#666B58',
    milestoneYellow: '#E8BD3C', concrete: '#E6E2DA', steel: '#C9CDD1', steelDark: '#8D9297', shadow: 'rgba(13,13,13,0.22)',
  },
  golden: {
    skyTop: '#E6C9A0', skyBot: '#F6E3C3', sun: '#FF3B2A', sunRing: '#F4B489',
    cloud: '#F8E7CD', cloudShade: '#E3BF98',
    hillFar: '#DDB892', hillFarInk: '#A07A5C', hillNear: '#C29B7C', hillNearInk: '#6E5444',
    field: '#D8BE97', fieldDark: '#C6A780', earth: '#CDAE86',
    foliage: '#A9A283', foliageShade: '#76705A', trunk: '#6A5847',
    pole: '#D7C3A8', asphalt: '#3F3A39', asphaltLit: '#504744', shoulder: '#5A5250',
    line: '#F6EADB', yellowLine: '#E8B53A', median: '#A69B7C', medianDark: '#7E745A', bush: '#928B6E', bushShade: '#655F4A',
    milestoneYellow: '#EDB93A', concrete: '#EFE0CB', steel: '#D9CCBB', steelDark: '#9B8B7A', shadow: 'rgba(60,25,10,0.28)',
  },
};

/** NH kilometre stone, base centre at (0,0). ~0.75 m tall at far-shoulder scale. */
const Milestone: React.FC<{km: number; place: string; nh: string; p: Pal}> = ({km, place, nh, p}) => {
  const w = 150;
  const hBody = 160;
  const r = w / 2;
  const lw = 4.5;
  return (
    <g>
      <ellipse cx={-40} cy={2} rx={95} ry={10} fill={p.shadow} />
      {/* body */}
      <path d={`M ${-r} 0 L ${-r} ${-hBody} A ${r} ${r * 0.9} 0 0 1 ${r} ${-hBody} L ${r} 0 Z`} fill={p.concrete} stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
      {/* yellow dome */}
      <path d={`M ${-r} ${-hBody + 6} L ${-r} ${-hBody} A ${r} ${r * 0.9} 0 0 1 ${r} ${-hBody} L ${r} ${-hBody + 6} Z`} fill={p.milestoneYellow} stroke={INK} strokeWidth={lw} strokeLinejoin="round" />
      {/* side shading (light from upper right -> left side in shadow) */}
      <rect x={-r + 2} y={-hBody + 8} width={24} height={hBody - 10} fill="url(#ht-ink-lg)" />
      <text x={0} y={-hBody - 18} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={30} fill={INK}>{nh}</text>
      <text x={0} y={-hBody + 46} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={32} fill={INK} letterSpacing={1}>{place}</text>
      <text x={-6} y={-hBody + 104} textAnchor="middle" fontFamily={FONTS.body} fontWeight={900} fontSize={54} fill={INK}>{km}</text>
      <text x={0} y={-hBody + 140} textAnchor="middle" fontFamily={FONTS.body} fontWeight={800} fontSize={26} fill={INK}>km</text>
    </g>
  );
};

/** Concrete PSC electricity pole with crossarm + insulators; base at (0,0), returns top wire anchors. */
const poleH = 420;
const Pole: React.FC<{p: Pal}> = ({p}) => (
  <g>
    <path d={`M -9 0 L -5 ${-poleH} L 5 ${-poleH} L 9 0 Z`} fill={p.pole} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <rect x={-58} y={-poleH + 26} width={116} height={9} fill={p.pole} stroke={INK} strokeWidth={3} />
    <line x1={-30} y1={-poleH + 35} x2={0} y2={-poleH + 80} stroke={INK} strokeWidth={2.5} />
    <line x1={30} y1={-poleH + 35} x2={0} y2={-poleH + 80} stroke={INK} strokeWidth={2.5} />
    {[-50, 0, 50].map((x) => (
      <rect key={x} x={x - 4} y={-poleH + (x === 0 ? 0 : 12)} width={8} height={x === 0 ? 26 : 14} rx={3} fill="#EDEAE3" stroke={INK} strokeWidth={2.5} />
    ))}
  </g>
);

/** Fictional roadside hoarding (ties to the episode's dhaba), base centre (0,0). */
const Billboard: React.FC<{p: Pal}> = ({p}) => (
  <g>
    {[-150, 150].map((x) => (
      <g key={x}>
        <rect x={x - 8} y={-330} width={16} height={330} fill={p.pole} stroke={INK} strokeWidth={3} />
        <line x1={x - 8} y1={-80} x2={x + (x < 0 ? 60 : -60)} y2={-240} stroke={INK} strokeWidth={2.5} />
      </g>
    ))}
    <rect x={-215} y={-520} width={430} height={200} fill="#F4F0E8" stroke={INK} strokeWidth={4} />
    <rect x={-215} y={-520} width={430} height={200} fill="url(#ht-ink-lg)" opacity={0.35} />
    <rect x={-215} y={-520} width={430} height={56} fill={INK} />
    <text x={0} y={-480} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={34} fill="#F4F0E8">JUGNU DA DHABA</text>
    <text x={-196} y={-408} fontFamily={FONTS.body} fontWeight={900} fontSize={44} fill={INK}>CHAI · PARATHA</text>
    <text x={-196} y={-346} fontFamily={FONTS.body} fontWeight={900} fontSize={40} fill={COLORS.red}>2 KM</text>
    <path d="M -80 -360 L -10 -360 M -30 -376 L -8 -360 L -30 -344" stroke={COLORS.red} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <rect x={-215} y={-322} width={430} height={10} fill={p.pole} stroke={INK} strokeWidth={3} />
  </g>
);

/** Small Indian goods truck silhouette (distant), base centre (0,0), facing right. */
const FarTruck: React.FC<{fill: string}> = ({fill}) => (
  <g>
    <path d="M -80 -8 L -80 -58 L 30 -58 L 30 -8 Z" fill={fill} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    <path d="M 30 -8 L 30 -48 L 52 -48 L 64 -30 L 64 -8 Z" fill={fill} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    <rect x={-80} y={-64} width={110} height={8} fill={fill} stroke={INK} strokeWidth={2} />
    {[-58, -36, 46].map((x) => (
      <circle key={x} cx={x} cy={-6} r={8} fill={INK} />
    ))}
  </g>
);

export const HighwaySide: React.FC<{
  frame: number; scroll: number; time?: Time; children?: React.ReactNode;
  /** 0..1 strength of foreground motion blur/streaks (default 1) */
  speedBlur?: number;
  /** km number on the first milestone; following stones count down (default 42) */
  milestoneKm?: number;
  /** hide the foreground layers (barrier/shrubs) e.g. for a clean tight shot */
  hideForeground?: boolean;
}> = ({frame, scroll, time = 'morning', children, speedBlur = 1, milestoneKm = 42, hideForeground = false}) => {
  const p = PAL[time];
  const id = useSvgId('hw');
  const golden = time === 'golden';
  const {roadTop, roadBottom} = HIGHWAY;
  const horizon = 1040;

  // --- sky ---------------------------------------------------------------
  const sunX = golden ? 820 : 860;
  const sunY = golden ? 590 : 430;

  // --- mid layer items ------------------------------------------------------
  const treeLayer = tiles(scroll, 0.5, 640, 130);
  const farTreeLayer = tiles(scroll, 0.22, 150, 0);
  const poles = tiles(scroll, 0.6, 760, 300);
  const boards = tiles(scroll, 0.45, 3100, 1700);
  const stones = tiles(scroll, 0.88, 2400, -760);
  const truckX = wrap(900 - scroll * 0.18 + frame * 1.2, 3400) - 600;

  // road scroll
  const dashPeriod = 1500;
  const dashLen = 620;
  const dashOff = wrap(scroll * 0.95, dashPeriod);
  const farEdgeOff = wrap(scroll * 0.88, 600);

  const tok = (n: number, d = 1) => n.toFixed(d);

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <VGrad id={`${id}-sky`} stops={[[0, p.skyTop], [0.55, p.skyBot], [1, p.skyBot]]} />
          <VGrad id={`${id}-road`} stops={[[0, p.asphalt], [0.5, p.asphaltLit], [1, p.asphalt]]} />
          <radialGradient id={`${id}-sun`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor={golden ? '#FFD9A8' : '#FFFFFF'} stopOpacity={golden ? 0.9 : 0.85} />
            <stop offset={1} stopColor={golden ? '#FFD9A8' : '#FFFFFF'} stopOpacity={0} />
          </radialGradient>
          <filter id={`${id}-fgblur`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation={`${(2 + 14 * speedBlur).toFixed(1)} 0`} />
          </filter>
          <pattern id={`${id}-agg`} width={46} height={30} patternUnits="userSpaceOnUse" patternTransform={`translate(${-dashOff} 0)`}>
            <circle cx={6} cy={5} r={1.6} fill="#FFFFFF" opacity={0.12} />
            <circle cx={27} cy={14} r={1.2} fill="#FFFFFF" opacity={0.1} />
            <circle cx={38} cy={25} r={1.8} fill="#000000" opacity={0.18} />
            <circle cx={15} cy={22} r={1.3} fill="#000000" opacity={0.15} />
          </pattern>
          <clipPath id={`${id}-hillclip`}>
            <path d={ridgePath({scroll, factor: 0.06, baseY: horizon - 110, amp: 520, scale: 560, seed: 4, cap: 0.72})} />
          </clipPath>
        </defs>

        {/* SKY */}
        <rect width={W} height={H} fill={`url(#${id}-sky)`} />
        <HalftoneFade id={`${id}-skyht`} x={0} y={0} w={W} h={760} from={0.28} to={0} />
        <circle cx={sunX} cy={sunY} r={golden ? 330 : 300} fill={`url(#${id}-sun)`} />
        {golden && (
          <g opacity={0.5}>
            <defs>
              <mask id={`${id}-raymask`} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
                <rect width={W} height={H} fill="#000" />
                {Array.from({length: 14}).map((_, i) => {
                  const a = (i / 14) * Math.PI * 2 + frame * 0.004;
                  const L = 1300;
                  return <path key={i} d={`M ${sunX} ${sunY} L ${sunX + Math.cos(a - 0.07) * L} ${sunY + Math.sin(a - 0.07) * L} L ${sunX + Math.cos(a + 0.07) * L} ${sunY + Math.sin(a + 0.07) * L} Z`} fill="#fff" />;
                })}
              </mask>
            </defs>
            <rect width={W} height={1100} fill="url(#ht-red-lg)" mask={`url(#${id}-raymask)`} />
          </g>
        )}
        {golden ? (
          <g>
            <circle cx={sunX} cy={sunY} r={120} fill={p.sun} stroke={INK} strokeWidth={4} />
            <circle cx={sunX} cy={sunY} r={120} fill="url(#ht-ink-lg)" opacity={0.35} />
          </g>
        ) : (
          <g>
            <circle cx={sunX} cy={sunY} r={86} fill={p.sun} stroke={INK} strokeWidth={3.5} />
            {Array.from({length: 12}).map((_, i) => {
              const a = (i / 12) * Math.PI * 2 + frame * 0.002;
              return (
                <line key={i} x1={sunX + Math.cos(a) * 108} y1={sunY + Math.sin(a) * 108} x2={sunX + Math.cos(a) * (130 + (i % 2) * 22)} y2={sunY + Math.sin(a) * (130 + (i % 2) * 22)}
                  stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.55} />
              );
            })}
          </g>
        )}
        {/* clouds: slow drift + tiny parallax */}
        {[
          {x: 210, y: 560, w: 330, s: 3},
          {x: 640, y: 720, w: 250, s: 8},
          {x: 1010, y: 600, w: 300, s: 13},
          {x: 1500, y: 800, w: 220, s: 21},
        ].map((c) => (
          <Cloud key={c.s} x={wrap(c.x - scroll * 0.025 - frame * 0.25 + 300, 1700) - 300} y={c.y} w={c.w} seed={c.s} fill={p.cloud} shade={p.cloudShade} lw={3} />
        ))}

        {/* FAR HILLS: Deccan-trap mesas with lava-flow strata */}
        <path d={ridgePath({scroll, factor: 0.06, baseY: horizon - 110, amp: 520, scale: 560, seed: 4, cap: 0.72})} fill={p.hillFar} stroke={p.hillFarInk} strokeWidth={2.5} strokeLinejoin="round" />
        <g clipPath={`url(#${id}-hillclip)`}>
          {Array.from({length: 12}).map((_, i) => (
            <line key={i} x1={0} x2={W} y1={horizon - 130 - i * 30} y2={horizon - 130 - i * 30 + 4} stroke={p.hillFarInk} strokeWidth={1.6} strokeDasharray={`${60 + i * 9} ${30 + i * 5}`} strokeDashoffset={scroll * 0.06 + i * 37} opacity={0.6} />
          ))}
          <rect x={0} y={horizon - 640} width={W} height={560} fill="url(#ht-ink-lg)" opacity={0.18} />
        </g>
        <path d={ridgePath({scroll, factor: 0.12, baseY: horizon - 10, amp: 240, scale: 360, seed: 9, cap: 0.8})} fill={p.hillNear} stroke={p.hillNearInk} strokeWidth={3} strokeLinejoin="round" />
        {/* distant tree line on the near hills */}
        {farTreeLayer.map(({k, x}) => {
          if (rnd(k * 3.3) < 0.35) return null;
          const s = 34 + rnd(k) * 26;
          return <ellipse key={k} cx={x + hash(k) * 40} cy={horizon + 34 - s * 0.35} rx={s * 0.6} ry={s * 0.45} fill={p.foliageShade} stroke={p.hillNearInk} strokeWidth={2} />;
        })}
        {/* fields band */}
        <rect x={0} y={horizon + 30} width={W} height={roadTop - horizon - 30} fill={p.field} />
        {tiles(scroll, 0.3, 260, 0).map(({k, x}) => (
          <line key={k} x1={x} y1={horizon + 36} x2={x - 120} y2={roadTop - 50} stroke={p.fieldDark} strokeWidth={3} opacity={0.7} />
        ))}
        <line x1={0} y1={horizon + 30} x2={W} y2={horizon + 30} stroke={p.hillNearInk} strokeWidth={2.5} />
        {/* village road + distant truck */}
        <rect x={0} y={horizon + 52} width={W} height={10} fill={p.fieldDark} />
        <g transform={`translate(${tok(truckX)} ${horizon + 60})`}>
          <FarTruck fill={p.concrete} />
        </g>

        {/* billboard */}
        {boards.map(({k, x}) => (
          <g key={k} transform={`translate(${tok(x)} ${roadTop - 60})`}>
            <Billboard p={p} />
          </g>
        ))}
        {/* electricity poles + sagging wires */}
        {poles.map(({k, x}) => {
          const x2 = x + 760;
          const top = roadTop - 70 - poleH;
          return (
            <g key={k}>
              {[-50, 0, 50].map((dx) => (
                <path key={dx} d={`M ${tok(x + dx)} ${top + (dx === 0 ? 2 : 14)} Q ${tok((x + x2) / 2 + dx)} ${top + 70 + (dx === 0 ? 2 : 14)} ${tok(x2 + dx)} ${top + (dx === 0 ? 2 : 14)}`}
                  fill="none" stroke={INK} strokeWidth={1.8} opacity={0.75} />
              ))}
              <g transform={`translate(${tok(x)} ${roadTop - 70})`}>
                <Pole p={p} />
              </g>
            </g>
          );
        })}
        {/* trees: neem / banyan / eucalyptus */}
        {treeLayer.map(({k, x}) => {
          const r = rnd(k * 1.37);
          if (r < 0.3) return null;
          const kind = r < 0.5 ? 'neem' : r < 0.78 ? 'banyan' : 'eucalyptus';
          const size = kind === 'banyan' ? 330 + rnd(k * 2.1) * 70 : kind === 'neem' ? 300 + rnd(k * 2.1) * 90 : 400 + rnd(k) * 60;
          const tx = x + hash(k * 5.1) * 120;
          const by = roadTop - 64 + rnd(k * 9) * 14;
          return (
            <g key={k}>
              {golden && <ellipse cx={tx - size * 0.45} cy={by + 4} rx={size * 0.5} ry={10} fill={p.shadow} />}
              <Tree kind={kind} x={tx} y={by} size={size} seed={k * 13 + 7} fill={p.foliage} shade={p.foliageShade} trunk={p.trunk} lw={3.5} />
            </g>
          );
        })}

        {/* far verge (unpaved earth) */}
        <path d={`M 0 ${roadTop - 70} L ${W} ${roadTop - 70} L ${W} ${roadTop} L 0 ${roadTop} Z`} fill={p.earth} />
        <line x1={0} y1={roadTop - 70} x2={W} y2={roadTop - 70} stroke={INK} strokeWidth={3} />
        {tiles(scroll, 0.86, 90, 0).map(({k, x}) => (
          <path key={k} d={`M ${tok(x)} ${roadTop - 66 + rnd(k) * 40} l 10 -${6 + rnd(k * 3) * 14} M ${tok(x + 8)} ${roadTop - 64 + rnd(k) * 40} l -4 -${8 + rnd(k * 5) * 12}`} stroke={p.foliageShade} strokeWidth={3} strokeLinecap="round" />
        ))}

        {/* milestones on the far (left-hand) shoulder */}
        {stones.map(({k, x}) => (
          <g key={k} transform={`translate(${tok(x)} ${roadTop - 8})`}>
            <Milestone km={Math.max(1, milestoneKm - k)} place="PUNE" nh="NH 48" p={p} />
          </g>
        ))}

        {/* ROAD */}
        <rect x={0} y={roadTop} width={W} height={roadBottom - roadTop} fill={`url(#${id}-road)`} />
        <rect x={0} y={roadTop} width={W} height={roadBottom - roadTop} fill={`url(#${id}-agg)`} />
        {/* paved shoulder band (slightly different asphalt) */}
        <rect x={0} y={roadTop} width={W} height={26} fill={p.shoulder} />
        {/* tar seams / patches */}
        {tiles(scroll, 0.93, 1900, 600).map(({k, x}) => (
          <g key={k}>
            <rect x={x} y={1318 + rnd(k) * 30} width={180 + rnd(k * 2) * 160} height={34} rx={6} fill="#2E2E30" opacity={0.8} />
            <path d={`M ${tok(x + 400)} ${roadTop + 40} q 30 40 -10 90 t 20 120`} fill="none" stroke="#252527" strokeWidth={3} opacity={0.7} />
          </g>
        ))}
        {/* far edge line (white, continuous) */}
        <rect x={0} y={roadTop + 28} width={W} height={9} fill={p.line} />
        {/* lane line dashes + road studs */}
        {Array.from({length: 3}).map((_, i) => {
          const x = i * dashPeriod - dashOff;
          return (
            <g key={i}>
              <path d={`M ${tok(x)} 1318 L ${tok(x + dashLen)} 1318 L ${tok(x + dashLen - 10)} 1334 L ${tok(x - 10)} 1334 Z`} fill={p.line} />
            </g>
          );
        })}
        {Array.from({length: 8}).map((_, i) => {
          const x = i * 300 - wrap(scroll, 300);
          return <rect key={i} x={x} y={1441} width={26} height={7} rx={2} fill={COLORS.red} opacity={0.9} />;
        })}
        {/* median-side edge line (yellow) */}
        <rect x={0} y={1432} width={W} height={10} fill={p.yellowLine} />
        {/* subtle far-edge texture ticks */}
        {Array.from({length: 4}).map((_, i) => (
          <line key={i} x1={i * 600 - farEdgeOff} y1={roadTop + 46} x2={i * 600 - farEdgeOff + 140} y2={roadTop + 46} stroke="#FFFFFF" strokeWidth={2} opacity={0.08} />
        ))}
        <line x1={0} y1={roadTop} x2={W} y2={roadTop} stroke={INK} strokeWidth={4} />

        {/* golden: long shadows of the poles across the road */}
        {golden &&
          poles.map(({k, x}) => (
            <path key={`sh${k}`} d={`M ${tok(x - 4)} ${roadTop} L ${tok(x - 420)} ${roadBottom} L ${tok(x - 400)} ${roadBottom} L ${tok(x + 10)} ${roadTop} Z`} fill={p.shadow} opacity={0.6} />
          ))}

        {/* --- riders / bikes --- */}
        {children}

        {!hideForeground && (
          <g>
            {/* median kerb: black & white painted kerb stones */}
            {(() => {
              const per = 96;
              const off = wrap(scroll * 1.1, per * 2);
              return (
                <g>
                  <rect x={0} y={roadBottom} width={W} height={42} fill={p.concrete} />
                  {Array.from({length: Math.ceil(W / per) + 3}).map((_, i) => (
                    <rect key={i} x={i * per * 2 - off} y={roadBottom} width={per} height={42} fill={INK} />
                  ))}
                  <rect x={0} y={roadBottom} width={W} height={10} fill="#FFFFFF" opacity={0.18} />
                  <line x1={0} y1={roadBottom} x2={W} y2={roadBottom} stroke={INK} strokeWidth={4} />
                  <line x1={0} y1={roadBottom + 42} x2={W} y2={roadBottom + 42} stroke={INK} strokeWidth={4} />
                </g>
              );
            })()}
            {/* median ground */}
            <rect x={0} y={roadBottom + 44} width={W} height={H - roadBottom - 44} fill={p.median} />
            <HalftoneFade id={`${id}-medht`} x={0} y={roadBottom + 44} w={W} h={H - roadBottom - 44} from={0.1} to={0.8} />
            {/* W-beam crash barrier */}
            {(() => {
              const per = 400;
              const off = wrap(scroll * 1.28, per);
              const y0 = 1540;
              const posts = Array.from({length: 5}).map((_, i) => i * per - off + 60);
              return (
                <g>
                  {posts.map((x, i) => (
                    <g key={i}>
                      <ellipse cx={x - 50} cy={1790} rx={70} ry={10} fill={p.shadow} />
                      <rect x={x - 16} y={y0 - 20} width={32} height={270} fill={p.steelDark} stroke={INK} strokeWidth={4.5} />
                      <rect x={x - 16} y={y0 - 20} width={12} height={270} fill="url(#ht-ink-lg)" />
                    </g>
                  ))}
                  <g filter={speedBlur > 0.05 ? `url(#${id}-fgblur)` : undefined}>
                    <rect x={-20} y={y0} width={W + 40} height={96} fill={p.steel} stroke={INK} strokeWidth={5} />
                    <rect x={-20} y={y0 + 36} width={W + 40} height={24} fill={p.steelDark} />
                    <rect x={-20} y={y0 + 60} width={W + 40} height={36} fill="url(#ht-ink-lg)" />
                    <line x1={-20} y1={y0 + 12} x2={W + 20} y2={y0 + 12} stroke="#FFFFFF" strokeWidth={5} opacity={0.75} />
                    <line x1={-20} y1={y0 + 70} x2={W + 20} y2={y0 + 70} stroke="#FFFFFF" strokeWidth={3} opacity={0.45} />
                    {posts.map((x, i) => (
                      <g key={i}>
                        <circle cx={x - 8} cy={y0 + 48} r={4} fill={INK} />
                        <circle cx={x + 8} cy={y0 + 48} r={4} fill={INK} />
                        <rect x={x - 10} y={y0 - 34} width={20} height={30} fill={COLORS.white} stroke={INK} strokeWidth={3} />
                        <rect x={x - 6} y={y0 - 30} width={12} height={12} fill={COLORS.red} />
                      </g>
                    ))}
                  </g>
                </g>
              );
            })()}
            {/* median shrubs (oleander), heavy parallax + speed blur */}
            <g filter={speedBlur > 0.05 ? `url(#${id}-fgblur)` : undefined}>
              {tiles(scroll, 1.55, 330, 90).map(({k, x}) => {
                const s = 260 + rnd(k * 4.4) * 140;
                return (
                  <g key={k} transform={`translate(${tok(x + hash(k) * 60)} ${H + 30})`}>
                    <BlobCanopy blobs={treeBlobs('bush', s, k * 7 + 3)} fill={p.bush} shade={p.bushShade} lw={5} />
                    {Array.from({length: 6}).map((_, j) => (
                      <circle key={j} cx={hash(k * 11 + j) * s * 0.35} cy={-s * 0.3 + hash(k * 3 + j) * s * 0.12} r={6} fill="#F7F3EA" stroke={INK} strokeWidth={2} />
                    ))}
                  </g>
                );
              })}
              {/* grass blades */}
              {tiles(scroll, 1.75, 46, 0, 100).map(({k, x}) => {
                const h = 70 + rnd(k * 2.7) * 110;
                const lean = 20 + speedBlur * 40;
                return (
                  <path key={k} d={`M ${tok(x)} ${H} q ${tok(-lean * 0.3)} ${tok(-h * 0.5)} ${tok(-lean)} ${tok(-h)}`} fill="none" stroke={rnd(k) > 0.5 ? p.bushShade : INK} strokeWidth={5} strokeLinecap="round" />
                );
              })}
            </g>
            {/* speed streaks */}
            {speedBlur > 0.05 &&
              Array.from({length: 7}).map((_, i) => {
                const y = 1500 + rnd(i * 5.1) * 380;
                const len = (180 + rnd(i * 3) * 260) * speedBlur;
                const x = wrap(-scroll * 2.1 + rnd(i * 7.7) * 2000, 1600) - 300;
                return <line key={i} x1={x} y1={y} x2={x + len} y2={y} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.5} />;
              })}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
