import React from 'react';
import {AbsoluteFill} from 'remotion';
import {hash, noise1} from '../../lib/anim';
import {BlobCanopy, H, Palm, Trunk, VGrad, W, mix, rnd, treeBlobs, useSvgId} from './common';
import {Pebbles, SKIES, SkyGrad, SoftCloud2, Streak2, Sun, f1, groundScale, treeLinePath} from './kit2';

/**
 * SCENIC STOP — a wide, safe gravel pull-off on the bank of the Hooghly at golden morning
 * light (Ep02 scene 4, the Content Creator's photo shoot). Blue sky up top fading to a warm
 * horizon, low sun over the far bank with a glitter path on the water, a country boat (nouka)
 * with a bamboo-mat hood drifting past and a square-sailed boat far off, the far bank's palms,
 * a temple spire and a kiln chimney, kash grass in white plume along the near bank, one big
 * lone tree on the left, a low white safety rail at the bank edge, open gravel for the bikes.
 *
 * Bikes park in a staggered row (side view, facing right, back-to-front order in
 * SCENIC.bikeSlots); riders pose in front (riderSlots); the tripod spot is in the foreground.
 */
const HORIZON = 868;
const CAM_H = 236;
const scaleAt = groundScale(HORIZON, CAM_H);
const BANK_Y = 1182; // gravel starts

const slot = (x: number, y: number) => ({x, y, s: scaleAt(y)});

export const SCENIC = {
  horizonY: HORIZON,
  camH: CAM_H,
  scaleAt,
  /** water horizon */
  riverY: [HORIZON, 1128] as const,
  /** front edge of the gravel / bank rail line */
  bankY: BANK_Y,
  /** main ground line + scale (front of the bike row) */
  groundY: 1440,
  pxPerCm: scaleAt(1440), // ≈ 2.42
  /** 6 bikes in a staggered photo line-up, back (left) to front (right): draw in this order */
  bikeSlots: [slot(-30, 1300), slot(120, 1334), slot(280, 1370), slot(440, 1406), slot(600, 1442), slot(760, 1478)],
  /** riders posing in front of the bikes (origin between the feet) */
  riderSlots: [slot(140, 1560), slot(290, 1580), slot(440, 1596), slot(590, 1596), slot(740, 1580), slot(890, 1560)],
  /** tripod (feet centre) in the foreground, camera looking back at the line-up */
  tripod: slot(900, 1820),
  /** sun (for lens flares / rim light) */
  sun: {x: 830, y: 660},
} as const;

/** Country boat (nouka) with a bamboo-mat hood and a boatman poling, px-ish units (1 ≈ 1 cm). Waterline at y=0, bow to the right. */
const Nouka: React.FC<{frame: number; seed: number; boatman?: boolean}> = ({frame, seed, boatman = true}) => {
  const bob = Math.sin(frame * 0.08 + seed) * 2;
  const pole = Math.sin(frame * 0.04 + seed) * 6;
  return (
    <g transform={`translate(0 ${bob})`}>
      {/* hull: long, low, upswept ends */}
      <path d="M -330 -20 Q -360 -70 -380 -84 Q -350 -40 -300 -6 L 300 -6 Q 350 -40 380 -84 Q 360 -70 330 -20 L 300 0 L -300 0 Z" fill="#4A3424" />
      <path d="M -300 -6 L 300 -6 L 300 0 L -300 0 Z" fill="#2E2018" />
      <path d="M -330 -20 L 330 -20" stroke="#6E5038" strokeWidth={4} />
      <path d="M -300 -14 L 300 -14" stroke="#8A6A4A" strokeWidth={2} opacity={0.6} />
      {/* bamboo-mat hood (chhoi) */}
      <path d="M -140 -20 L -140 -60 Q -40 -150 90 -60 L 90 -20 Z" fill="#B98A50" />
      <path d="M -140 -60 Q -40 -150 90 -60" stroke="#8F6634" strokeWidth={5} fill="none" />
      {Array.from({length: 9}).map((_, i) => (
        <path key={i} d={`M ${-130 + i * 26} -20 L ${-130 + i * 26} ${-62 - Math.sin(((i + 0.5) / 9) * Math.PI) * 44}`} stroke="#8F6634" strokeWidth={2} opacity={0.6} />
      ))}
      <path d="M -140 -20 L -140 -60 Q -100 -100 -60 -112 L -60 -20 Z" fill="#000" opacity={0.12} />
      {/* boatman standing at the stern with a long bamboo pole */}
      {boatman && (
        <g transform="translate(230 -20)">
          <line x1={-40 + pole} y1={-160} x2={-100 + pole * 2} y2={110} stroke="#B49A6A" strokeWidth={5} strokeLinecap="round" />
          <path d="M -8 0 L -4 -70 L 10 -70 L 12 0 Z" fill="#E8E2D0" />
          <path d="M -12 -70 Q 2 -110 16 -70 Z" fill="#3A5A7A" />
          <circle cx={3} cy={-120} r={11} fill="#6A4A34" />
          <path d="M -8 -126 Q 3 -138 14 -126 Z" fill="#E8E2D0" />
          <path d="M 8 -96 L -36 -132 M 10 -88 L -30 -110" stroke="#6A4A34" strokeWidth={6} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/** Tall kash grass clump with white plumes, base at (0,0), h px. */
const Kash: React.FC<{h: number; seed: number; frame: number; light?: string}> = ({h, seed, frame, light = '#FFF7EA'}) => {
  const n = 7;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const t = (i / (n - 1) - 0.5) * 2;
        const sway = noise1(frame / 40 + i * 0.7, seed) * h * 0.05;
        const hh = h * (0.75 + 0.3 * rnd(seed + i));
        const tx = t * h * 0.22 + sway;
        const ty = -hh;
        return (
          <g key={i}>
            <path d={`M ${f1(t * h * 0.05)} 0 Q ${f1(t * h * 0.1)} ${f1(-hh * 0.5)} ${f1(tx)} ${f1(ty)}`} stroke={mix('#8A9A4A', '#C9B070', rnd(seed + i * 2))} strokeWidth={Math.max(1, h * 0.012)} fill="none" />
            <path d={`M ${f1(tx)} ${f1(ty + hh * 0.02)} q ${f1(h * 0.03 + sway * 0.5)} ${f1(-h * 0.12)} ${f1(h * 0.09 + sway)} ${f1(-h * 0.2)} q ${f1(-h * 0.02)} ${f1(h * 0.1)} ${f1(-h * 0.07 - sway)} ${f1(h * 0.22)} Z`} fill={light} opacity={0.9} />
          </g>
        );
      })}
      {/* leaf blades */}
      {Array.from({length: 6}).map((_, i) => {
        const t = (i / 5 - 0.5) * 2;
        return <path key={`b${i}`} d={`M ${f1(t * 4)} 0 Q ${f1(t * h * 0.12)} ${f1(-h * 0.3)} ${f1(t * h * 0.3)} ${f1(-h * 0.36 + Math.abs(t) * h * 0.1)}`} stroke={i % 2 ? '#6E8A3A' : '#8EA24A'} strokeWidth={Math.max(1, h * 0.016)} fill="none" />;
      })}
    </g>
  );
};

/**
 * Modern tripod with a generic mirrorless camera; feet centre (0,0); cm units (≈150 cm tall).
 * view 'back' = seen from behind (LCD live view showing a tiny line-up), 'side' = profile facing left.
 * Exported for scenes.
 */
export const Tripod: React.FC<{withCamera?: boolean; view?: 'back' | 'side'; tilt?: number; screenOn?: boolean}> = ({withCamera = true, view = 'back', tilt = 0, screenOn = true}) => (
  <g>
    <ellipse cx={0} cy={2} rx={46} ry={5} fill="#000" opacity={0.25} />
    <path d="M 0 -112 L -40 0 M 0 -112 L 36 0 M 0 -112 L 6 -2" stroke="#24272C" strokeWidth={3} strokeLinecap="round" />
    <path d="M 0 -112 L -20 -56 M 0 -112 L 18 -56" stroke="#4A4F57" strokeWidth={5} strokeLinecap="round" />
    <rect x={-3} y={-136} width={6} height={26} fill="#3A3E45" />
    <rect x={-9} y={-140} width={18} height={6} rx={2} fill="#2A2D33" />
    {withCamera && view === 'side' && (
      <g transform={`translate(0 -146) rotate(${tilt})`}>
        <rect x={-14} y={-14} width={28} height={16} rx={3} fill="#1E2025" />
        <rect x={-10} y={-18} width={9} height={5} rx={1} fill="#2A2D33" />
        <rect x={-22} y={-12} width={10} height={12} rx={3} fill="#2A2D33" />
        <circle cx={-26} cy={-6} r={5} fill="#3A4A5C" />
        <circle cx={-27} cy={-7} r={2} fill="#9FC4E6" opacity={0.8} />
        <circle cx={8} cy={-10} r={1.6} fill="#FF3B2A" />
      </g>
    )}
    {withCamera && view === 'back' && (
      <g transform={`translate(0 -150) rotate(${tilt})`}>
        <rect x={-6} y={-24} width={12} height={8} rx={2} fill="#26292E" />
        <rect x={-17} y={-17} width={34} height={22} rx={4} fill="#1E2025" />
        <rect x={10} y={-21} width={6} height={4} rx={1} fill="#3A3E45" />
        <rect x={-14} y={-14} width={22} height={15} rx={1.5} fill={screenOn ? '#9CC4E8' : '#0E1013'} />
        {screenOn && (
          <g>
            <rect x={-14} y={-6} width={22} height={7} fill="#C9A882" />
            {[-11, -7, -3, 1, 5].map((x) => (
              <rect key={x} x={x} y={-9} width={2} height={5} rx={0.8} fill="#2A2D33" />
            ))}
            <rect x={-14} y={-14} width={22} height={15} fill="none" stroke="#FFFFFF" strokeWidth={0.4} opacity={0.6} />
          </g>
        )}
        <circle cx={12.5} cy={-6} r={1.8} fill="#3A3E45" />
        <circle cx={12.5} cy={0} r={1.2} fill="#FF3B2A" />
      </g>
    )}
  </g>
);

export const ScenicStop: React.FC<{
  frame: number;
  /** draw the tripod at SCENIC.tripod (default false; scenes may draw it themselves) */
  tripod?: boolean;
  /** hide the boat (e.g. for a clean plate) */
  noBoat?: boolean;
  children?: React.ReactNode;
  /** rendered over the children (e.g. the tripod in front of posing riders) */
  foreground?: React.ReactNode;
}> = ({frame, tripod = false, noBoat, children, foreground}) => {
  const id = useSvgId('ss');
  const {sun} = SCENIC;
  const r0 = HORIZON;
  const r1 = SCENIC.riverY[1];
  const boatX = 560 + frame * 0.5;
  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <SkyGrad id={`${id}-sky`} stops={SKIES.golden} y1={r0 + 10} />
          <linearGradient id={`${id}-water`} x1={0} y1={r0} x2={0} y2={r1} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#F6D3A4" />
            <stop offset={0.25} stopColor="#C9C6C2" />
            <stop offset={0.6} stopColor="#7FA2C4" />
            <stop offset={1} stopColor="#4F7BA8" />
          </linearGradient>
          <linearGradient id={`${id}-glitter`} x1={0} y1={0} x2={1} y2={0}>
            <stop offset={0} stopColor="#FFE8B8" stopOpacity={0} />
            <stop offset={0.5} stopColor="#FFF4D8" stopOpacity={0.9} />
            <stop offset={1} stopColor="#FFE8B8" stopOpacity={0} />
          </linearGradient>
          <linearGradient id={`${id}-gravel`} x1={0} y1={BANK_Y} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#C9AE88" />
            <stop offset={0.4} stopColor="#B4987A" />
            <stop offset={1} stopColor="#8E7660" />
          </linearGradient>
          <VGrad id={`${id}-bank`} stops={[[0, '#7A6A4E'], [1, '#5E5240']]} />
          <filter id={`${id}-blurC`} x="-50%" y="-150%" width="200%" height="400%">
            <feGaussianBlur stdDeviation={9} />
          </filter>
          <filter id={`${id}-blurS`} x="-30%" y="-600%" width="160%" height="1300%">
            <feGaussianBlur stdDeviation="22 6" />
          </filter>
          <filter id={`${id}-soft`} x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation={4} />
          </filter>
          <radialGradient id={`${id}-warm`} cx={0.77} cy={0.34} r={0.7}>
            <stop offset={0} stopColor="#FFC27A" stopOpacity={0.22} />
            <stop offset={1} stopColor="#FFC27A" stopOpacity={0} />
          </radialGradient>
        </defs>

        {/* SKY */}
        <rect width={W} height={r0 + 20} fill={`url(#${id}-sky)`} />
        <Sun id={`${id}-sun`} x={sun.x} y={sun.y} r={70} glow={640} color="#FFFBEF" glowColor="#FFD48A" glowOpacity={0.9} />
        <Streak2 x={300 - frame * 0.12} y={250} w={560} filter={`url(#${id}-blurS)`} color="#FFFFFF" opacity={0.45} />
        <Streak2 x={760 - frame * 0.1} y={420} w={420} filter={`url(#${id}-blurS)`} color="#FFE6CC" opacity={0.45} />
        <SoftCloud2 x={420 - frame * 0.15} y={690} w={300} seed={7} filter={`url(#${id}-blurC)`} fill="#FFE9D2" base="#E9B79A" opacity={0.75} />
        {/* a few birds over the river */}
        {[0, 1, 2, 3].map((i) => {
          const bx = 300 + i * 46 + frame * 0.8;
          const by = 560 + (i % 2) * 22 + Math.sin(frame * 0.05 + i) * 5;
          const fl = Math.sin(frame * 0.45 + i * 1.7) * 6;
          return <path key={i} d={`M ${bx - 10} ${by + fl} Q ${bx - 4} ${by - 4} ${bx} ${by} Q ${bx + 4} ${by - 4} ${bx + 10} ${by + fl}`} stroke="#3A3440" strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.65} />;
        })}

        {/* FAR BANK: tree line, palms, a temple spire, a kiln chimney */}
        <path d={treeLinePath(r0 + 4, 30, 70, 21)} fill="#B79A9C" />
        <path d="M 610 874 L 616 790 L 622 874 Z" fill="#A6857E" />
        <g transform="translate(250 868)">
          <path d="M -26 0 L -26 -30 L 26 -30 L 26 0 Z" fill="#C9AFA4" />
          <path d="M -18 -30 Q -16 -70 0 -92 Q 16 -70 18 -30 Z" fill="#D8BFB2" />
          <path d="M 0 -92 L 0 -104" stroke="#C9AFA4" strokeWidth={3} />
          <path d="M 0 -30 L 0 -92 Q 16 -70 18 -30 Z" fill="#000" opacity={0.07} />
        </g>
        {[60, 140, 380, 470, 520, 700, 960, 1030].map((x, i) => (
          <Palm key={x} x={x} y={r0 + 2} h={70 + rnd(i * 3.1) * 40} seed={i * 7 + 3} fill="#9C8A8E" shade="#8A7A80" trunk="#9C8A8E" highlight="#A99498" />
        ))}
        <path d={treeLinePath(r0 + 8, 14, 40, 33)} fill="#A28C8C" opacity={0.8} />
        <rect x={0} y={r0 - 10} width={W} height={18} fill="#FFDDB0" opacity={0.35} />

        {/* RIVER */}
        <rect x={0} y={r0 + 6} width={W} height={r1 - r0} fill={`url(#${id}-water)`} />
        {/* far-bank reflection */}
        <rect x={0} y={r0 + 6} width={W} height={10} fill="#A28C8C" opacity={0.35} />
        {/* sun glitter path */}
        <g>
          {Array.from({length: 26}).map((_, i) => {
            const t = i / 25;
            const y = r0 + 10 + t * t * (r1 - r0 - 14);
            const w = 40 + t * 280 + 30 * noise1(frame / 10 + i, 3);
            const x = sun.x - w / 2 + hash(i * 3.3 + Math.floor(frame / 6)) * 20;
            return <rect key={i} x={x} y={y} width={w} height={1.5 + t * 4} rx={2} fill={`url(#${id}-glitter)`} opacity={0.5 + 0.5 * Math.abs(hash(i + Math.floor(frame / 4)))} />;
          })}
        </g>
        {/* ripple lines */}
        {Array.from({length: 22}).map((_, i) => {
          const t = (i + 0.5) / 22;
          const y = r0 + 12 + t * t * (r1 - r0 - 16);
          const x = ((hash(i * 7.1) * 0.5 + 0.5) * W + frame * (0.3 + t)) % (W + 300) - 150;
          const w = 60 + t * 220;
          return <rect key={i} x={x} y={y} width={w} height={1 + t * 2.5} rx={1} fill="#FFFFFF" opacity={0.18 + 0.1 * t} />;
        })}
        {/* far sail boat */}
        <g transform={`translate(${880 - frame * 0.25} ${r0 + 20}) scale(0.32)`}>
          <path d="M -60 0 L 60 0 L 80 -14 L -80 -14 Z" fill="#3A3030" />
          <path d="M -4 -14 L -4 -150" stroke="#3A3030" strokeWidth={4} />
          <path d="M -2 -146 L 70 -130 L 64 -22 L -2 -30 Z" fill="#E8D8C0" />
          <path d="M -2 -146 L 70 -130 L 64 -22 L -2 -30 Z" fill="#B88A60" opacity={0.35} />
        </g>
        {/* the country boat drifting past */}
        {!noBoat && (
          <g>
            <g transform={`translate(${f1(boatX)} ${r0 + 112}) scale(0.62)`}>
              <Nouka frame={frame} seed={2} />
            </g>
            {/* its reflection */}
            <g transform={`translate(${f1(boatX)} ${r0 + 114}) scale(0.62 -0.4)`} opacity={0.25}>
              <Nouka frame={frame} seed={2} boatman={false} />
            </g>
            <rect x={boatX - 230} y={r0 + 114} width={460} height={2} fill="#FFFFFF" opacity={0.35} />
          </g>
        )}

        {/* NEAR BANK: mud slope + kash grass + the lone tree */}
        <path d={`M 0 ${r1 - 4} Q 300 ${r1 - 12} 600 ${r1 - 6} Q 860 ${r1} ${W} ${r1 - 8} L ${W} ${BANK_Y + 10} L 0 ${BANK_Y + 10} Z`} fill={`url(#${id}-bank)`} />
        <path d={`M 0 ${r1 - 4} Q 300 ${r1 - 12} 600 ${r1 - 6} Q 860 ${r1} ${W} ${r1 - 8}`} stroke="#E9D3B0" strokeWidth={3} fill="none" opacity={0.5} />
        {/* the lone tree: big old tree on the left bank, canopy framing the top-left */}
        <g transform={`translate(96 ${r1 + 24})`}>
          <Trunk kind="neem" size={700} fill="#5A4636" lw={0} seed={5} />
          <BlobCanopy blobs={treeBlobs('banyan', 640, 9).map((b) => ({...b, y: b.y - 60}))} fill="#4F7034" shade="#2A3D24" lw={0} highlight="#9AA54E" />
        </g>
        {/* kash grass along the bank */}
        {Array.from({length: 16}).map((_, i) => {
          const x = 40 + i * 66 + hash(i * 2.7) * 20;
          if (x > 300 && x < 360) return null;
          return (
            <g key={i} transform={`translate(${f1(x)} ${BANK_Y + 6})`}>
              <Kash h={80 + rnd(i * 4.4) * 50} seed={i * 3 + 1} frame={frame} />
            </g>
          );
        })}

        {/* GRAVEL PULL-OFF */}
        <rect x={0} y={BANK_Y} width={W} height={H - BANK_Y} fill={`url(#${id}-gravel)`} />
        <rect x={0} y={BANK_Y} width={W} height={H - BANK_Y} fill={`url(#${id}-warm)`} />
        <Pebbles y0={BANK_Y + 4} y1={H} n={420} seed={3} light="#E2CCA8" dark="#7C6650" s0={1} s1={7} />
        {/* faint tyre tracks */}
        {[0, 1].map((i) => (
          <path key={i} d={`M -20 ${1660 + i * 40} Q 500 ${1600 + i * 30} 1100 ${1520 + i * 24}`} stroke="#7C6650" strokeWidth={14 + i * 4} fill="none" opacity={0.12} />
        ))}
        {/* low white safety rail at the bank edge */}
        <g>
          {Array.from({length: 12}).map((_, i) => {
            const x = 20 + i * 96;
            return (
              <g key={i}>
                <rect x={x - 6} y={BANK_Y - 40} width={12} height={46} fill="#F2EEE6" />
                <rect x={x - 6} y={BANK_Y - 40} width={4} height={46} fill="#C9C2B6" />
                <rect x={x - 6} y={BANK_Y - 30} width={12} height={8} fill="#D33A2E" />
              </g>
            );
          })}
          <rect x={0} y={BANK_Y - 34} width={W} height={6} fill="#E9E4DA" />
          <rect x={0} y={BANK_Y - 20} width={W} height={5} fill="#E9E4DA" />
          <rect x={0} y={BANK_Y - 28} width={W} height={2} fill="#000" opacity={0.12} />
          <rect x={0} y={BANK_Y + 4} width={W} height={10} fill="#000" opacity={0.1} filter={`url(#${id}-soft)`} />
        </g>
        {/* long golden shadow of the tree across the gravel */}
        <path d="M 140 1200 Q 40 1260 -60 1330 L -60 1420 Q 160 1330 260 1210 Z" fill="#3A2A30" opacity={0.15} filter={`url(#${id}-soft)`} />

        {children}

        {tripod && (
          <g transform={`translate(${SCENIC.tripod.x} ${SCENIC.tripod.y}) scale(${SCENIC.tripod.s})`}>
            <Tripod />
          </g>
        )}
        {foreground}
        {/* warm flare from the low sun */}
        <circle cx={sun.x} cy={sun.y} r={900} fill={`url(#${id}-warm)`} opacity={0.6} />
      </svg>
    </AbsoluteFill>
  );
};
