import React, {useId} from 'react';
import type {RiderLook} from '../../../components/characters/looks';
import {mix as mixHex} from '../../../components/characters/parts/color';
import {E} from '../../../components/hud/ep03/common';
import {hash} from '../../../lib/anim';

/**
 * Round close-up insets for the braking drill (S6) and their art. Each inset is a detail camera:
 * a circle with a leader to the real part on the bike, and a ring gauge around it that shows how
 * hard the control is being applied (no numbers). All art is drawn in a ±100 box and clipped.
 */
const INK = '#161516';
const PAPER = '#EFEADF';
const PAPER_SH = '#DDD6C8';
const STEEL = '#B9BEC5';
const STEEL_SH = '#7E848C';
const RUBBER = '#1B1C1F';

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const Inset: React.FC<{
  cx: number;
  cy: number;
  r: number;
  /** pop 0..1 (overshoot allowed) */
  k: number;
  /** frame px the leader points at (omit for no leader) */
  anchor?: [number, number];
  /** 0..1 ring gauge (omit for none) */
  gauge?: number;
  gaugeColor?: string;
  /** rim colour */
  rim?: string;
  /** small shake offset (px) */
  dx?: number;
  dy?: number;
  children: React.ReactNode;
}> = ({cx, cy, r, k, anchor, gauge, gaugeColor = E.good, rim = '#F4F1EA', dx = 0, dy = 0, children}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  if (k <= 0.001) return null;
  const R = r + 22; // gauge radius
  const g = Math.max(0, Math.min(1, gauge ?? 0));
  const C = 2 * Math.PI * R;
  const lk = Math.min(1, k);
  let leader: React.ReactNode = null;
  if (anchor) {
    const ddx = anchor[0] - cx;
    const ddy = anchor[1] - cy;
    const d = Math.hypot(ddx, ddy) || 1;
    const sx = cx + (ddx / d) * (r + 6);
    const sy = cy + (ddy / d) * (r + 6);
    const ex = sx + (anchor[0] - sx) * lk;
    const ey = sy + (anchor[1] - sy) * lk;
    leader = (
      <g>
        <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={INK} strokeOpacity={0.55} strokeWidth={9} strokeLinecap="round" />
        <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={rim} strokeWidth={4.5} strokeLinecap="round" />
        <circle cx={ex} cy={ey} r={13 * lk} fill={rim} stroke={INK} strokeWidth={3.5} />
        <circle cx={ex} cy={ey} r={4.5 * lk} fill={INK} />
      </g>
    );
  }
  return (
    <g>
      {leader}
      <g transform={`translate(${(cx + dx).toFixed(1)} ${(cy + dy).toFixed(1)}) scale(${k.toFixed(4)})`}>
        <defs>
          <clipPath id={`${uid}c`}>
            <circle r={r} />
          </clipPath>
          <radialGradient id={`${uid}g`} cx="0.5" cy="0.38" r="0.75">
            <stop offset={0} stopColor="#F7F3EA" />
            <stop offset={1} stopColor={PAPER_SH} />
          </radialGradient>
        </defs>
        <circle r={r + (gauge === undefined ? 10 : 36)} fill="#0D0D0D" opacity={0.2} cy={10} style={{filter: 'blur(10px)'}} />
        {gauge !== undefined && (
          <g>
            <circle r={R} fill="none" stroke={INK} strokeWidth={30} />
            <circle r={R} fill="none" stroke="#3A3C41" strokeWidth={20} />
            {g > 0.004 && <circle r={R} fill="none" stroke={gaugeColor} strokeWidth={20} strokeDasharray={`${(C * g).toFixed(1)} ${C.toFixed(1)}`} transform="rotate(-90)" />}
          </g>
        )}
        <circle r={r + 7} fill={INK} />
        <circle r={r} fill={`url(#${uid}g)`} />
        <g clipPath={`url(#${uid}c)`}>
          <g transform={`scale(${(r / 100).toFixed(4)})`}>{children}</g>
        </g>
        <circle r={r} fill="none" stroke={rim} strokeWidth={5} />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------------------------------ hand + front lever */

/**
 * Rider's-eye view of the right hand on the throttle grip, front brake lever ahead of it.
 * reach 0..1: fingers leave the grip and cover the lever. squeeze 0..1: lever pulled to the grip.
 */
export const LeverArt: React.FC<{look: RiderLook; reach: number; squeeze: number; hot?: boolean}> = ({look, reach, squeeze, hot = false}) => {
  const glove = mixHex(look.gloves.base, '#3A3C41', 0.12);
  const knuckle = mixHex(look.gloves.knuckle, '#FFFFFF', 0.08);
  const seam = mixHex(glove, '#FFFFFF', 0.32);
  const sleeve = look.jacket.base;
  const px = -40;
  const py = 2;
  const ang = lerp(-17, -3.5, squeeze); // deg: lever blade angle (− = tip forward, away from the grip)
  const a = (ang * Math.PI) / 180;
  const leverY = (x: number) => py + ((x - px) / Math.cos(a)) * Math.sin(a);
  const fingers = [
    {x: 4, w: 14.5, over: 9},
    {x: 20.5, w: 15, over: 11},
    {x: 37, w: 14.5, over: 10},
    {x: 52.5, w: 13, over: 7},
  ];
  const leverCol = hot ? '#E9A39B' : STEEL;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* handlebar + switchgear + master cylinder */}
      <rect x={-130} y={22} width={150} height={15} rx={7} fill={STEEL_SH} stroke={INK} strokeWidth={2.4} />
      <rect x={-128} y={24.5} width={146} height={3.4} rx={1.7} fill="#D9DDE2" opacity={0.7} />
      <rect x={-64} y={-12} width={34} height={30} rx={6} fill="#2C2E33" stroke={INK} strokeWidth={2.4} />
      <rect x={-60} y={-8} width={26} height={7} rx={3} fill="#4A4D54" />
      <rect x={-58} y={12} width={36} height={36} rx={7} fill="#232528" stroke={INK} strokeWidth={2.4} />
      <circle cx={-46} cy={38} r={4.6} fill={E.bad} stroke={INK} strokeWidth={1.6} />
      {/* throttle grip */}
      <rect x={-22} y={15} width={104} height={29} rx={10} fill={RUBBER} stroke={INK} strokeWidth={2.4} />
      {Array.from({length: 11}, (_, i) => (
        <path key={i} d={`M ${-12 + i * 8.6} 18.5 L ${-12 + i * 8.6} 40.5`} stroke="#3A3C41" strokeWidth={2} />
      ))}
      <rect x={80} y={17} width={11} height={25} rx={4} fill={STEEL} stroke={INK} strokeWidth={2.4} />
      {/* brake lever (pivots on the perch) */}
      <g transform={`translate(${px} ${py}) rotate(${ang.toFixed(2)})`}>
        <path d="M -6 -6.5 L 14 -8 C 44 -12.5 78 -10.5 112 -7 a 6.4 6.4 0 1 1 0 12.4 C 78 1.6 44 0.8 14 4.4 L -6 6.5 Z" fill={leverCol} stroke={INK} strokeWidth={2.4} />
        <path d="M 16 -5 C 46 -9.4 78 -7.6 110 -4.4" stroke="#FFFFFF" strokeWidth={1.8} opacity={0.75} fill="none" />
        <circle r={4.4} fill="#4A4D54" stroke={INK} strokeWidth={1.8} />
      </g>
      {/* forearm + gauntlet coming in from the rider */}
      <path d="M 2 64 L 60 60 L 86 130 L 14 130 Z" fill={sleeve} stroke={INK} strokeWidth={2.4} />
      <path d="M -1 46 L 61 44 L 64 68 L 0 72 Z" fill={glove} stroke={INK} strokeWidth={2.4} />
      <path d="M 2 62 L 62 59" stroke={seam} strokeWidth={1.6} opacity={0.7} />
      {look.id === 'captain' && <rect x={44} y={50} width={12} height={7} rx={2} fill={E.bad} stroke={INK} strokeWidth={1.2} />}
      {/* thumb wrapped under the grip */}
      <path d="M 4 44 C -4 46 -12 42 -15 36" stroke={INK} strokeWidth={17} fill="none" />
      <path d="M 4 44 C -4 46 -12 42 -15 36" stroke={glove} strokeWidth={12.6} fill="none" />
      {/* back of the hand */}
      <path d="M -5 20 C -5 10 4 8 14 8 L 50 8 C 60 8 64 13 64 22 L 63 46 C 62 52 56 54 50 54 L 8 55 C 0 55 -4 51 -4 44 Z" fill={glove} stroke={INK} strokeWidth={2.4} />
      <path d="M 6 20 C 20 15 40 15 56 21 L 55 31 C 40 26 20 26 7 30 Z" fill={knuckle} stroke={INK} strokeWidth={1.6} />
      <path d="M 10 44 C 24 41 40 41 54 44" stroke={seam} strokeWidth={1.6} opacity={0.6} fill="none" />
      {/* fingers: wrapped on the grip → reaching over the lever → pulling it in */}
      {fingers.map((fg, i) => {
        const kx = fg.x + 4;
        const tipRest = 8;
        const tip = lerp(tipRest, leverY(kx) - fg.over, reach);
        const mid = lerp(tipRest + 2, (15 + tip) / 2, reach);
        return (
          <g key={i}>
            <path d={`M ${kx} 15 L ${kx - 1.5 * reach} ${tip}`} stroke={INK} strokeWidth={fg.w + 4.6} />
            <path d={`M ${kx} 15 L ${kx - 1.5 * reach} ${tip}`} stroke={glove} strokeWidth={fg.w} />
            {reach > 0.3 && <path d={`M ${kx - fg.w / 2 + 2.5} ${mid} L ${kx + fg.w / 2 - 2.5} ${mid}`} stroke={seam} strokeWidth={1.5} opacity={0.75 * reach} />}
          </g>
        );
      })}
    </g>
  );
};

/* ------------------------------------------------------------------------------------------ boot + rear pedal */

/**
 * Right boot on the footpeg from the bike's right side; the rear brake pedal sits under the toe.
 * reach 0..1: toe comes down to rest on the pedal. press 0..1: toe pushes the pedal down.
 */
export const PedalArt: React.FC<{look: RiderLook; reach: number; press: number}> = ({look, reach, press}) => {
  const boot = mixHex(look.boots.base, '#3A3C41', 0.16);
  const bootHi = mixHex(boot, '#FFFFFF', 0.3);
  const strap = mixHex(look.boots.accent, '#FFFFFF', 0.12);
  const pants = mixHex(look.pants, '#4A4C52', 0.18);
  const pegX = -8;
  const pegY = 22;
  const footDeg = lerp(-7, 0, reach) + 7 * press;
  // toe underside (74 units ahead of the peg) drops as the foot rotates; the pedal follows it
  const toeDrop = Math.max(0, 66 * Math.sin((footDeg * Math.PI) / 180));
  const pedalDeg = (Math.asin(Math.min(0.5, toeDrop / 112)) * 180) / Math.PI;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* engine case + frame behind (quiet) */}
      <path d="M -130 -130 L 60 -130 C 70 -80 40 -30 -10 -22 L -130 -8 Z" fill="#CFC9BC" />
      <circle cx={-44} cy={-58} r={46} fill="#C3BDB0" />
      <circle cx={-44} cy={-58} r={30} fill="none" stroke="#B3AD9F" strokeWidth={4} />
      <path d="M 30 -130 L 112 60" stroke="#C3BDB0" strokeWidth={16} />
      {/* exhaust low behind */}
      <path d="M -130 62 L 130 50" stroke={INK} strokeWidth={25} />
      <path d="M -130 62 L 130 50" stroke={STEEL_SH} strokeWidth={20} />
      <path d="M -130 56 L 130 44" stroke="#D9DDE2" strokeWidth={3} opacity={0.7} />
      {/* brake pedal: pivot behind/below the peg, pad under the toe */}
      <g transform={`translate(-58 40) rotate(${pedalDeg.toFixed(2)})`}>
        <path d="M 0 0 C 30 6 70 2 104 -8" stroke={INK} strokeWidth={13} fill="none" />
        <path d="M 0 0 C 30 6 70 2 104 -8" stroke={STEEL} strokeWidth={8.4} fill="none" />
        <rect x={98} y={-16} width={30} height={12} rx={3.5} fill="#34373C" stroke={INK} strokeWidth={2.4} />
        {[104, 111, 118].map((x) => (
          <path key={x} d={`M ${x} -14 L ${x} -6`} stroke="#6A6E76" strokeWidth={2} />
        ))}
        <circle r={7} fill="#4A4D54" stroke={INK} strokeWidth={2.4} />
      </g>
      {/* footpeg */}
      <rect x={pegX - 15} y={pegY} width={30} height={12} rx={4} fill={RUBBER} stroke={INK} strokeWidth={2.4} />
      {/* shin (pants tucked into the boot shaft) */}
      <g transform={`rotate(${(footDeg * 0.25).toFixed(2)} -40 -26)`}>
        <path d="M -76 -140 L -12 -140 L -10 -84 L -72 -84 Z" fill={pants} stroke={INK} strokeWidth={2.4} />
        <path d="M -74 -92 L -8 -92 L -6 -30 C -6 -22 -14 -18 -24 -18 L -58 -18 C -68 -18 -72 -24 -72 -32 Z" fill={boot} stroke={INK} strokeWidth={2.4} />
        <rect x={-76} y={-74} width={72} height={11} rx={3} fill={strap} stroke={INK} strokeWidth={1.8} />
        <rect x={-76} y={-50} width={72} height={11} rx={3} fill={strap} stroke={INK} strokeWidth={1.8} />
        <rect x={-20} y={-72.5} width={11} height={8} rx={1.5} fill={STEEL} stroke={INK} strokeWidth={1.2} />
        <rect x={-20} y={-48.5} width={11} height={8} rx={1.5} fill={STEEL} stroke={INK} strokeWidth={1.2} />
      </g>
      {/* foot: pivots on the peg */}
      <g transform={`rotate(${footDeg.toFixed(2)} ${pegX} ${pegY})`}>
        <path d="M -70 14 C -74 -6 -70 -26 -62 -34 L -12 -36 C -2 -22 26 -12 50 -8 C 64 -5 72 2 72 12 L 72 14 Z" fill={boot} stroke={INK} strokeWidth={2.4} />
        <path d="M -8 -30 C 4 -18 28 -9 50 -5" stroke={bootHi} strokeWidth={2} opacity={0.6} fill="none" />
        <path d="M 40 -9 C 38 -2 38 6 40 13" stroke={INK} strokeWidth={1.6} opacity={0.6} fill="none" />
        <rect x={-48} y={-26} width={46} height={10} rx={3} fill={strap} stroke={INK} strokeWidth={1.8} transform="rotate(8 -25 -21)" />
        {/* sole + heel */}
        <path d="M -72 13 L 73 13 L 72 22 L -34 23 L -36 30 L -70 30 Z" fill="#0E0E10" stroke={INK} strokeWidth={2.2} />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------------------------------ tyre on the ground */

/**
 * Front tyre and the ground under it, camera travelling with the wheel.
 * roll = distance the WHEEL has turned (units), ground = distance the GROUND has passed (units).
 * While the tyre grips they are equal; a grabbed brake freezes `roll` while `ground` keeps going,
 * and the difference is the skid streak.
 */
export const TyreArt: React.FC<{roll: number; ground: number; clamp?: number; surface?: 'tarmac' | 'dirt'}> = ({roll, ground, clamp = 0, surface = 'tarmac'}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const R = 92;
  const cx = 4;
  const cy = -58;
  const gy = cy + R; // ground line
  const deg = (roll / R) * (180 / Math.PI);
  const skid = Math.max(0, ground - roll);
  const dirt = surface === 'dirt';
  const groundCol = dirt ? '#C49A6C' : '#9A9CA0';
  const groundSh = dirt ? '#A47A4E' : '#7C7E83';
  const period = 260;
  const off = ((ground % period) + period) % period;
  const flecks: React.ReactNode[] = [];
  for (let i = 0; i < 16; i++) {
    const hx = hash(i * 7.3) * 0.5 + 0.5;
    const hy = hash(i * 3.1 + 2) * 0.5 + 0.5;
    for (const rep of [0, 1]) {
      const x = -130 + hx * period - off + rep * period;
      if (x < -120 || x > 120) continue;
      flecks.push(<ellipse key={`${i}${rep}`} cx={x.toFixed(1)} cy={(gy + 8 + hy * 34).toFixed(1)} rx={5 + (i % 3) * 3} ry={2.2 + (i % 2)} fill={i % 3 ? (dirt ? '#D8B58A' : '#B4B6BA') : groundSh} opacity={0.9} />);
    }
  }
  const blocks = 26;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={`${uid}s`} x1="1" y1="0" x2="0" y2="0">
          <stop offset={0} stopColor="#161516" stopOpacity={0.85} />
          <stop offset={1} stopColor="#161516" stopOpacity={0.25} />
        </linearGradient>
      </defs>
      {/* ground */}
      <rect x={-120} y={gy} width={240} height={140} fill={groundCol} />
      <rect x={-120} y={gy} width={240} height={5} fill={groundSh} opacity={0.6} />
      {flecks}
      {/* skid streak: from where the wheel locked to the contact patch */}
      {skid > 0.5 && <rect x={cx - 4 - skid} y={gy - 2} width={skid + 14} height={13} rx={6} fill={`url(#${uid}s)`} />}
      {/* fork leg behind the wheel centre */}
      <path d={`M ${cx} ${cy} L ${cx - 58} ${cy - 132}`} stroke={INK} strokeWidth={25} />
      <path d={`M ${cx} ${cy} L ${cx - 58} ${cy - 132}`} stroke="#2A2C30" strokeWidth={20} />
      {/* wheel */}
      <g transform={`translate(${cx} ${cy})`}>
        <circle r={R} fill={RUBBER} stroke={INK} strokeWidth={2.6} />
        <g transform={`rotate(${deg.toFixed(2)})`}>
          {Array.from({length: blocks}, (_, i) => (
            <rect key={i} x={-3.6} y={-R + 1.2} width={7.2} height={10} rx={1.6} fill="#3A3C41" transform={`rotate(${(i * 360) / blocks})`} />
          ))}
          <circle r={R - 25} fill="#2E3034" stroke={INK} strokeWidth={2.4} />
          <circle r={R - 33} fill={PAPER} opacity={0.0} />
          {Array.from({length: 5}, (_, i) => (
            <g key={i} transform={`rotate(${i * 72})`}>
              <path d={`M -5 -12 L -9 ${-(R - 30)} L 9 ${-(R - 30)} L 5 -12 Z`} fill="#3A3D43" stroke={INK} strokeWidth={2} />
            </g>
          ))}
          {/* brake disc with drilled holes (so its rotation, or lack of it, reads) */}
          <circle r={45} fill="none" stroke={INK} strokeWidth={17.6} />
          <circle r={45} fill="none" stroke={mixHex(STEEL, E.bad, 0.45 * clamp)} strokeWidth={13.6} />
          {Array.from({length: 12}, (_, i) => (
            <circle key={i} cx={45 * Math.cos((i * Math.PI) / 6)} cy={45 * Math.sin((i * Math.PI) / 6)} r={2.6} fill="#3A3C41" />
          ))}
          <circle r={15} fill="#4A4D54" stroke={INK} strokeWidth={2.4} />
          <rect x={-2.2} y={-12} width={4.4} height={8} rx={1} fill={E.bad} />
        </g>
        {/* caliper: fixed to the fork */}
        <g transform="rotate(-128)">
          <rect x={33} y={-15} width={25} height={30} rx={6} fill={mixHex('#1B1C1F', E.bad, 0.85 * clamp)} stroke={INK} strokeWidth={2.4} />
          <rect x={38} y={-9} width={15} height={5} rx={2} fill="#6A6E76" opacity={1 - clamp} />
        </g>
        <circle r={5} fill={STEEL} stroke={INK} strokeWidth={1.8} />
      </g>
      {/* contact shadow */}
      <ellipse cx={cx} cy={gy + 3} rx={40} ry={5} fill="#0D0D0D" opacity={0.28} />
    </g>
  );
};
