import React from 'react';
import {RiderLook} from '../looks';
import {CONTOUR, DETAIL, INK, RIM} from './ink';
import {isDark, lightOf, mix, shadowOf} from './color';

/**
 * Per-character accessories ("extras"), looked up by `look.id` so looks.ts stays the single colour
 * source. Extra colours that are NOT in the look are fixed here, once, and never vary by scene:
 *  - creator: camera backpack = helmet accent (#2A2A2A) + jacket panel grey; tripod = graphite + steel
 *  - plan:    first-aid pouch = medical green #1F8A4E with a WHITE cross (never a red cross)
 *  - chaprii: knee sliders = jacket panel blue / black; claw patch = claw green #3BE36B (the only green: client note)
 *  - latif:   hoodie = heather grey #A3A6AB, off-white drawstrings
 */
export const EXTRA_COLORS = {
  tripod: '#3A3C40',
  steel: '#BFC3C7',
  firstAid: '#1F8A4E',
  firstAidCross: '#F7F7F2',
  hoodie: '#A3A6AB',
  drawstring: '#ECEAE4',
  cam: '#1B1C1F',
  claw: '#3BE36B',
} as const;

export type ExtraId = 'creator' | 'plan' | 'chaprii' | 'latif';
export const hasExtras = (look: RiderLook) => ['creator', 'plan', 'chaprii', 'latif'].includes(look.id);

const S = {stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
const rimOf = (c: string) => (isDark(c) ? lightOf(c, 0.38) : RIM);

// ═════════════════════════════════════════════════════════════ FRONT VIEW (standing, cm, origin between feet)

/** Small generic action cam (no brand): local origin = bottom centre of the mount, lens facing viewer. */
export const ActionCamFront: React.FC = () => (
  <g {...S}>
    <path d="M -2.2 0.6 L 2.2 0.6 L 1.6 -1.6 L -1.6 -1.6 Z" fill="#2A2B2F" strokeWidth={DETAIL} />
    <rect x={-3.6} y={-6.4} width={7.2} height={5.2} rx={1} fill={EXTRA_COLORS.cam} strokeWidth={CONTOUR} />
    <circle cx={-0.6} cy={-3.8} r={1.7} fill="#2E3440" strokeWidth={DETAIL} />
    <circle cx={-0.6} cy={-3.8} r={0.8} fill="#5D7FA8" stroke="none" />
    <circle cx={-1} cy={-4.2} r={0.3} fill="#FFFFFF" stroke="none" />
    <circle cx={2.3} cy={-5.3} r={0.45} fill="#FF3B2A" stroke="none" />
    <path d="M -3 -6 L 3 -6" stroke="#55575C" strokeWidth={0.5} />
  </g>
);

/** Drawn BEHIND the torso (backpack body, tripod, hood). */
export const ExtrasFrontBack: React.FC<{look: RiderLook; sy: number}> = ({look, sy}) => {
  if (look.id === 'creator') {
    const pack = look.helmet.accent;
    const pk = shadowOf(pack);
    const y = (v: number) => v + sy * 0.9;
    return (
      <g {...S}>
        {/* tripod strapped vertically on the viewer-right side, sticking up above the helmet */}
        <g transform={`translate(27 ${y(0)}) rotate(4)`}>
          <rect x={-2.6} y={-192} width={5.2} height={78} rx={1.6} fill={EXTRA_COLORS.tripod} strokeWidth={CONTOUR} />
          <path d="M -1.2 -190 L -1.2 -116 M 1.2 -190 L 1.2 -116" stroke="#55585E" strokeWidth={0.6} />
          {[-184, -164, -144].map((v) => (
            <rect key={v} x={-3.2} y={v} width={6.4} height={2.6} rx={0.8} fill={EXTRA_COLORS.steel} strokeWidth={DETAIL} />
          ))}
          {/* ball head */}
          <rect x={-3.4} y={-198} width={6.8} height={6.4} rx={1.4} fill="#26272A" strokeWidth={CONTOUR} />
          <circle cx={0} cy={-200} r={2.6} fill={EXTRA_COLORS.steel} strokeWidth={DETAIL} />
          <path d="M 3.4 -196 L 6.6 -195" stroke={INK} strokeWidth={1.4} />
        </g>
        {/* pack body: much wider/taller than the torso, peeks over the shoulders */}
        <path
          d={`M -30 ${y(-150)} C -30 ${y(-170)} -24 ${y(-176)} -14 ${y(-176)} L 14 ${y(-176)} C 24 ${y(-176)} 30 ${y(-170)} 30 ${y(-150)} L 31 -104 C 31 -99 28 -97 24 -97 L -24 -97 C -28 -97 -31 -99 -31 -104 Z`}
          fill={pack}
          strokeWidth={CONTOUR * 1.4}
        />
        <path d={`M -30 ${y(-150)} C -30 ${y(-170)} -24 ${y(-176)} -14 ${y(-176)} L -6 ${y(-176)} L -8 -97 L -24 -97 C -28 -97 -31 -99 -31 -104 Z`} fill={pk} stroke="none" />
        {/* top grab handle + lid zip */}
        <path d={`M -7 ${y(-176)} C -6 ${y(-182)} 6 ${y(-182)} 7 ${y(-176)}`} fill="none" stroke={INK} strokeWidth={2.4} />
        <path d={`M -7 ${y(-176)} C -6 ${y(-182)} 6 ${y(-182)} 7 ${y(-176)}`} fill="none" stroke={look.jacket.panel} strokeWidth={1.2} />
        <path d={`M -26 ${y(-166)} C -14 ${y(-170)} 14 ${y(-170)} 26 ${y(-166)}`} fill="none" stroke={look.jacket.panel} strokeWidth={0.9} />
        <path d={`M 14 ${y(-175)} C 22 ${y(-174.6)} 28 ${y(-170)} 29 ${y(-158)}`} fill="none" stroke={rimOf(pack)} strokeWidth={0.9} />
        {/* side compression straps */}
        {[-1, 1].map((s) => (
          <g key={s}>
            <path d={`M ${s * 29} ${y(-140)} L ${s * 31} ${y(-140)} M ${s * 30} -120 L ${s * 31.6} -120`} stroke={look.jacket.panel} strokeWidth={2.2} />
          </g>
        ))}
      </g>
    );
  }
  if (look.id === 'latif') {
    // hood bunched up behind the neck
    const h = EXTRA_COLORS.hoodie;
    return (
      <g {...S}>
        <path d={`M -17 ${-147 + sy} C -18 ${-158 + sy} -10 ${-163 + sy} 0 ${-163 + sy} C 10 ${-163 + sy} 18 ${-158 + sy} 17 ${-147 + sy} Z`} fill={h} strokeWidth={CONTOUR} />
        <path d={`M -17 ${-147 + sy} C -18 ${-158 + sy} -10 ${-163 + sy} -4 ${-163 + sy} L -6 ${-147 + sy} Z`} fill={shadowOf(h)} stroke="none" />
      </g>
    );
  }
  return null;
};

/** Drawn OVER the torso, under the arms (straps, patches, pouch, hoodie collar). */
export const ExtrasFrontTorso: React.FC<{look: RiderLook; sy: number}> = ({look, sy}) => {
  if (look.id === 'creator') {
    const pack = look.helmet.accent;
    return (
      <g {...S}>
        {[-1, 1].map((s) => (
          <g key={s}>
            <path d={`M ${s * 9} ${-148 + sy} C ${s * 10.4} ${-140 + sy * 0.6} ${s * 11.6} -128 ${s * 12.4} -108`} fill="none" stroke={INK} strokeWidth={5.6} />
            <path d={`M ${s * 9} ${-148 + sy} C ${s * 10.4} ${-140 + sy * 0.6} ${s * 11.6} -128 ${s * 12.4} -108`} fill="none" stroke={pack} strokeWidth={3.8} />
            <path d={`M ${s * 10.6} -132 L ${s * 12} -118`} stroke={lightOf(pack, 0.25)} strokeWidth={0.7} />
          </g>
        ))}
        {/* sternum strap + buckle */}
        <path d={`M -11.4 ${-131 + sy * 0.5} L 11.4 ${-131 + sy * 0.5}`} stroke={INK} strokeWidth={2.6} />
        <path d={`M -11.4 ${-131 + sy * 0.5} L 11.4 ${-131 + sy * 0.5}`} stroke={look.jacket.panel} strokeWidth={1.4} />
        <rect x={-2.6} y={-133 + sy * 0.5} width={5.2} height={4} rx={0.8} fill="#2A2B2F" strokeWidth={DETAIL} />
      </g>
    );
  }
  if (look.id === 'plan') {
    return (
      <g {...S} transform="translate(-12.6 -95.4)">
        {/* belt loop */}
        <rect x={-3} y={-4.4} width={6} height={3} rx={0.6} fill={mix(EXTRA_COLORS.firstAid, '#000', 0.35)} strokeWidth={DETAIL} />
        <rect x={-5.4} y={-2.6} width={10.8} height={9.4} rx={1.8} fill={EXTRA_COLORS.firstAid} strokeWidth={CONTOUR} />
        <path d="M -5.4 -0.2 L 5.4 -0.2" stroke={INK} strokeWidth={DETAIL} />
        <path d="M -5.4 -2.6 L -1 -2.6 L -1 6.8 L -3.6 6.8 C -4.8 6.8 -5.4 6 -5.4 5 Z" fill={shadowOf(EXTRA_COLORS.firstAid)} stroke="none" />
        {/* white cross */}
        <path d="M -0.9 0.9 L 0.9 0.9 L 0.9 2.5 L 2.5 2.5 L 2.5 4.3 L 0.9 4.3 L 0.9 5.9 L -0.9 5.9 L -0.9 4.3 L -2.5 4.3 L -2.5 2.5 L -0.9 2.5 Z" fill={EXTRA_COLORS.firstAidCross} stroke="none" />
        <path d="M 3.6 -1.8 L 4.6 -1.8 L 4.8 5.6" fill="none" stroke={RIM} strokeWidth={0.5} opacity={0.8} />
      </g>
    );
  }
  if (look.id === 'chaprii') {
    // tiny green claw patch on the chest (generic three-slash mark, no brand)
    return (
      <g transform={`translate(-11 ${-131 + sy * 0.6}) rotate(-8)`}>
        <ClawMark color={EXTRA_COLORS.claw} size={1} />
      </g>
    );
  }
  if (look.id === 'latif') {
    const h = EXTRA_COLORS.hoodie;
    return (
      <g {...S}>
        {/* hoodie neckline peeking above the jacket collar + drawstrings */}
        <path d={`M -10.4 ${-150 + sy} C -5 ${-147 + sy} 5 ${-147 + sy} 10.4 ${-150 + sy} L 9.6 ${-154.4 + sy} C 4 ${-152.6 + sy} -4 ${-152.6 + sy} -9.6 ${-154.4 + sy} Z`} fill={h} strokeWidth={CONTOUR} />
        {[-1, 1].map((s) => (
          <g key={s}>
            <path d={`M ${s * 2.6} ${-148 + sy} C ${s * 3.2} ${-142 + sy * 0.7} ${s * 2.4} -138 ${s * 3} -132`} fill="none" stroke={INK} strokeWidth={1.7} />
            <path d={`M ${s * 2.6} ${-148 + sy} C ${s * 3.2} ${-142 + sy * 0.7} ${s * 2.4} -138 ${s * 3} -132`} fill="none" stroke={EXTRA_COLORS.drawstring} strokeWidth={0.8} />
            <rect x={s * 3 - 0.7} y={-132.6} width={1.4} height={2.4} rx={0.4} fill="#C9C6BE" strokeWidth={0.4} />
          </g>
        ))}
      </g>
    );
  }
  return null;
};

/** Drawn over the legs (knee sliders). */
export const ExtrasFrontLegs: React.FC<{look: RiderLook}> = ({look}) => {
  if (look.id !== 'chaprii') return null;
  return (
    <g {...S}>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 20.4} -49)`}>
          <rect x={-2.6} y={-6.4} width={5.2} height={12.8} rx={2.4} fill={look.jacket.panel} strokeWidth={CONTOUR} />
          <rect x={-1.5} y={-5} width={3} height={10} rx={1.4} fill={INK} stroke="none" opacity={0.7} />
          <path d={`M ${s > 0 ? 1.6 : -1.6} -5.4 L ${s > 0 ? 1.6 : -1.6} 4`} stroke={rimOf(look.jacket.panel)} strokeWidth={0.5} />
        </g>
      ))}
    </g>
  );
};

/** Drawn in helmet-local space after HelmetFront (action cam on top). */
export const ExtrasFrontHelmet: React.FC<{look: RiderLook; turn: number}> = ({look, turn}) => {
  if (look.id !== 'creator') return null;
  return (
    <g transform={`translate(${turn * 2.4} -15.6)`}>
      <ActionCamFront />
    </g>
  );
};

/** Generic three-slash claw mark (no brand). Local origin = centre, ~6 cm tall at size 1. */
export const ClawMark: React.FC<{color: string; size?: number}> = ({color, size = 1}) => (
  <g transform={`scale(${size})`}>
    {[-2.2, 0, 2.2].map((x, i) => (
      <path
        key={i}
        d={`M ${x - 0.9} ${-3.2 + i * 0.3} C ${x + 0.2} ${-1.2 + i * 0.2} ${x + 0.5} ${1 + i * 0.1} ${x + 1.4} ${3.2 - i * 0.2} L ${x + 0.4} ${0.6} Z`}
        fill={color}
        stroke={INK}
        strokeWidth={0.25}
        strokeLinejoin="round"
      />
    ))}
  </g>
);

// ═════════════════════════════════════════════════════════════ SIDE VIEW (seated, torso-local frame)
// RiderSide draws the torso in a frame with origin = hip, up = −y, chest toward +x; T = hip→shoulder length.

/** Behind the torso (backpack + tripod). */
export const ExtrasSideBack: React.FC<{look: RiderLook; T: number}> = ({look, T}) => {
  if (look.id === 'creator') {
    const pack = look.helmet.accent;
    const pk = shadowOf(pack);
    return (
      <g {...S}>
        {/* tripod strapped along the back of the pack, head poking above */}
        <g transform={`translate(-34 ${-T * 0.5}) rotate(-6)`}>
          <rect x={-2.8} y={-T * 0.5 - 30} width={5.6} height={T + 22} rx={1.6} fill={EXTRA_COLORS.tripod} strokeWidth={CONTOUR} />
          <path d={`M -1.2 ${-T * 0.5 - 28} L -1.2 ${T * 0.5 - 10}`} stroke="#55585E" strokeWidth={0.6} />
          {[-T * 0.5 - 18, -T * 0.1, T * 0.3].map((v) => (
            <rect key={v} x={-3.4} y={v} width={6.8} height={2.6} rx={0.8} fill={EXTRA_COLORS.steel} strokeWidth={DETAIL} />
          ))}
          <rect x={-3.6} y={-T * 0.5 - 37} width={7.2} height={7} rx={1.4} fill="#26272A" strokeWidth={CONTOUR} />
          <circle cx={0} cy={-T * 0.5 - 39.4} r={2.8} fill={EXTRA_COLORS.steel} strokeWidth={DETAIL} />
        </g>
        {/* pack: deep box on the back, top above the shoulders */}
        <path
          d={`M -12 ${-T - 14} C -20 ${-T - 15} -30 ${-T - 13} -33 ${-T - 8} L -36 -6 C -36 -2 -33 0 -29 0 L -13 -2 C -12 -20 -12 ${-T * 0.6} -12 ${-T - 14} Z`}
          fill={pack}
          strokeWidth={CONTOUR * 1.4}
        />
        <path d={`M -24 ${-T - 14.6} C -29 ${-T - 13} -32 ${-T - 10} -33 ${-T - 8} L -36 -6 C -36 -2 -33 0 -29 0 L -24 -0.6 Z`} fill={pk} stroke="none" />
        {/* lid, zips, compression straps, side pocket */}
        <path d={`M -13 ${-T - 6} C -20 ${-T - 7} -28 ${-T - 6} -33.6 ${-T - 3}`} fill="none" stroke={look.jacket.panel} strokeWidth={1} />
        {[-T * 0.55, -T * 0.2].map((v) => (
          <path key={v} d={`M -12.4 ${v} L -35 ${v + 1.6}`} stroke={INK} strokeWidth={2.8} />
        ))}
        {[-T * 0.55, -T * 0.2].map((v) => (
          <path key={'c' + v} d={`M -12.4 ${v} L -35 ${v + 1.6}`} stroke={look.jacket.panel} strokeWidth={1.4} />
        ))}
        <rect x={-30} y={-T * 0.15} width={14} height={T * 0.12 + 8} rx={2.4} fill={shadowOf(pk)} strokeWidth={DETAIL} />
        <path d={`M -14 ${-T - 13.4} C -20 ${-T - 14.6} -27 ${-T - 13.6} -31 ${-T - 10}`} fill="none" stroke={rimOf(pack)} strokeWidth={0.9} />
        <path d={`M -15 ${-T - 14} C -14 ${-T - 21} -8 ${-T - 21} -8 ${-T - 14}`} fill="none" stroke={INK} strokeWidth={2.2} />
      </g>
    );
  }
  if (look.id === 'latif') {
    const h = EXTRA_COLORS.hoodie;
    return (
      <g {...S}>
        <path d={`M -2 ${-T - 4} C -6 ${-T - 10} -13 ${-T - 10} -15 ${-T - 3} C -16 ${-T + 2} -13 ${-T + 5} -9 ${-T + 4} Z`} fill={h} strokeWidth={CONTOUR} />
        <path d={`M -9 ${-T - 7} C -12 ${-T - 5} -13 ${-T - 1} -11 ${-T + 2}`} fill="none" stroke={shadowOf(h)} strokeWidth={1.4} />
      </g>
    );
  }
  return null;
};

/** Over the torso (shoulder strap of the pack, hoodie collar). */
export const ExtrasSideTorso: React.FC<{look: RiderLook; T: number}> = ({look, T}) => {
  if (look.id === 'creator') {
    const pack = look.helmet.accent;
    return (
      <g {...S}>
        <path d={`M -9 ${-T - 4} C -2 ${-T - 2} 4 ${-T * 0.7} 2 ${-T * 0.35} C 0 ${-T * 0.15} -6 -8 -12 -6`} fill="none" stroke={INK} strokeWidth={5.4} />
        <path d={`M -9 ${-T - 4} C -2 ${-T - 2} 4 ${-T * 0.7} 2 ${-T * 0.35} C 0 ${-T * 0.15} -6 -8 -12 -6`} fill="none" stroke={pack} strokeWidth={3.6} />
      </g>
    );
  }
  if (look.id === 'latif') {
    return (
      <g {...S}>
        <path d={`M 6 ${-T - 4.8} C 9 ${-T - 2} 11 ${-T + 2} 11.6 ${-T + 6}`} fill="none" stroke={INK} strokeWidth={1.7} />
        <path d={`M 6 ${-T - 4.8} C 9 ${-T - 2} 11 ${-T + 2} 11.6 ${-T + 6}`} fill="none" stroke={EXTRA_COLORS.drawstring} strokeWidth={0.8} />
      </g>
    );
  }
  return null;
};

/** Near-side hip extras (drawn after the near leg). Coordinates = torso-local. */
export const ExtrasSideHip: React.FC<{look: RiderLook}> = ({look}) => {
  if (look.id !== 'plan') return null;
  return (
    <g {...S} transform="translate(-9 -5) rotate(-4)">
      <rect x={-1.6} y={-7} width={3.2} height={3} rx={0.6} fill={mix(EXTRA_COLORS.firstAid, '#000', 0.35)} strokeWidth={DETAIL} />
      <rect x={-5.6} y={-5} width={11.2} height={9.6} rx={1.8} fill={EXTRA_COLORS.firstAid} strokeWidth={CONTOUR} />
      <path d="M -5.6 -2.4 L 5.6 -2.4" stroke={INK} strokeWidth={DETAIL} />
      <path d="M -0.9 -1.2 L 0.9 -1.2 L 0.9 0.4 L 2.5 0.4 L 2.5 2.2 L 0.9 2.2 L 0.9 3.8 L -0.9 3.8 L -0.9 2.2 L -2.5 2.2 L -2.5 0.4 L -0.9 0.4 Z" fill={EXTRA_COLORS.firstAidCross} stroke="none" />
    </g>
  );
};

/** Knee slider on the near knee (knee-armour local frame of LegSide: x along the shin). */
export const ExtrasSideKnee: React.FC<{look: RiderLook}> = ({look}) => {
  if (look.id !== 'chaprii') return null;
  return (
    <g {...S}>
      <rect x={-1} y={2.6} width={9} height={4.4} rx={2} fill={look.jacket.panel} strokeWidth={CONTOUR} />
      <rect x={0.4} y={3.6} width={6.4} height={2.2} rx={1} fill={INK} stroke="none" opacity={0.7} />
    </g>
  );
};

/** On the near upper arm (arm-local: origin at shoulder pad, x along the arm). */
export const ExtrasSideArm: React.FC<{look: RiderLook}> = ({look}) => {
  if (look.id !== 'chaprii') return null;
  return (
    <g transform="translate(12 -1) rotate(90)">
      <ClawMark color={EXTRA_COLORS.claw} size={0.9} />
    </g>
  );
};

/** On the side helmet (helmet-local, origin = head centre, facing right). */
export const ExtrasSideHelmet: React.FC<{look: RiderLook}> = ({look}) => {
  if (look.id !== 'creator') return null;
  return (
    <g {...S} transform="translate(1 -15.2) rotate(-6)">
      <path d="M -2.4 1 L 2.4 1 L 1.8 -1.4 L -1.8 -1.4 Z" fill="#2A2B2F" strokeWidth={DETAIL} />
      <rect x={-3.2} y={-6.4} width={7.4} height={5.2} rx={1} fill={EXTRA_COLORS.cam} strokeWidth={CONTOUR} />
      <rect x={4.2} y={-5.6} width={1.4} height={3.6} rx={0.5} fill="#2E3440" strokeWidth={DETAIL} />
      <circle cx={-1.8} cy={-5.6} r={0.45} fill="#FF3B2A" stroke="none" />
    </g>
  );
};
