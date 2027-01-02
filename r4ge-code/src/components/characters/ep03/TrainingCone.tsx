import React from 'react';
import {CONTOUR, DETAIL, INK, RIM} from '../parts/ink';

/** Ep03 soft training cone colours (brief: orange #FF7A1A with a white band, soft rubbery). */
export const CONE = {orange: '#FF7A1A', shade: '#D2560A', hi: '#FFB073', band: '#F4F1EA', bandShade: '#C9C4B8', base: '#E8650F'} as const;

/** Cone size (cm). Soft rubber training cone, ~30 cm tall on a square base plate. */
export const CONE_SIZE = {h: 30, base: 26, plate: 2.6} as const;

/** Tip angle (deg) at which a knocked-over cone lies on its side (tip + base edge on the ground). */
export const coneLieAngle = (squash = 0, plate = true) => {
  const H = CONE_SIZE.h * (1 - 0.35 * squash);
  const half = plate ? CONE_SIZE.base / 2 : 10.6 * (1 + 0.25 * squash);
  return 90 - (Math.atan2(half - 2.4, H) * 180) / Math.PI;
};

/**
 * Soft orange training cone in elevation (looks the same from the side or the front: use it in side views,
 * front views and held props). cm units, origin = centre of the base on the ground, up = −y. Returns <g>.
 * `tip` (deg) rotates it about the base edge it falls toward (+ = falls right), for the knocked-over gag; it is
 * clamped at `coneLieAngle()` (≈ 70°), where the cone rests on its side with the tip on the ground;
 * `squash` 0..1 = rubbery squish (e.g. under a tyre), `scale` for smaller marker cones.
 */
export const TrainingCone: React.FC<{tip?: number; squash?: number; scale?: number; plate?: boolean}> = ({tip = 0, squash = 0, scale = 1, plate = true}) => {
  const {h: H0, base: B, plate: PH} = CONE_SIZE;
  const H = H0 * (1 - 0.35 * squash);
  const w0 = 10.6 * (1 + 0.25 * squash); // body half-width at the plate
  const w1 = 2.4; // rounded top half-width
  const y0 = -PH;
  const yt = -H;
  const xAt = (y: number) => w0 + ((w1 - w0) * (y0 - y)) / (y0 - yt);
  const body = `M ${-w0} ${y0} L ${-w1} ${yt + 1.6} C ${-w1 + 0.4} ${yt - 0.6} ${w1 - 0.4} ${yt - 0.6} ${w1} ${yt + 1.6} L ${w0} ${y0} Z`;
  const bY0 = y0 + (yt - y0) * 0.42;
  const bY1 = y0 + (yt - y0) * 0.62;
  const band = `M ${-xAt(bY0)} ${bY0} L ${-xAt(bY1)} ${bY1} L ${xAt(bY1)} ${bY1} L ${xAt(bY0)} ${bY0} Z`;
  // pivot on the base corner it falls toward; stop when the tip touches the ground
  const half = plate ? B / 2 : w0;
  const lie = coneLieAngle(squash, plate);
  const a = Math.max(-lie, Math.min(lie, tip));
  const px = a >= 0 ? half : -half;
  return (
    <g transform={`scale(${scale}) rotate(${a} ${px} 0)`} strokeLinejoin="round" strokeLinecap="round">
      {plate && (
        <g>
          <path d={`M ${-B / 2} 0 L ${-B / 2 + 1.2} ${-PH} L ${B / 2 - 1.2} ${-PH} L ${B / 2} 0 Z`} fill={CONE.base} stroke={INK} strokeWidth={CONTOUR} />
          <path d={`M ${-B / 2 + 0.6} -0.6 L ${B / 2 - 0.6} -0.6`} stroke={CONE.shade} strokeWidth={1} />
        </g>
      )}
      <path d={body} fill={CONE.orange} stroke={INK} strokeWidth={CONTOUR} />
      {/* shadow side (key light from the upper right) */}
      <path d={`M ${-w0} ${y0} L ${-w1} ${yt + 1.6} C ${-w1 + 0.2} ${yt + 0.2} ${-0.6} ${yt - 0.2} -0.4 ${yt + 0.4} L ${-w0 * 0.32} ${y0} Z`} fill={CONE.shade} opacity={0.75} />
      <path d={band} fill={CONE.band} stroke={INK} strokeWidth={DETAIL} />
      <path d={`M ${-xAt(bY0)} ${bY0} L ${-xAt(bY1)} ${bY1} L ${-xAt(bY1) * 0.32} ${bY1} L ${-xAt(bY0) * 0.32} ${bY0} Z`} fill={CONE.bandShade} opacity={0.7} />
      {/* soft specular on the lit flank */}
      <path d={`M ${w0 * 0.55} ${y0 - 1.6} L ${w1 * 0.5} ${yt + 3}`} stroke={CONE.hi} strokeWidth={1.4} opacity={0.9} />
      <path d={`M ${w1 * 0.2} ${yt + 0.4} C ${w1 * 0.6} ${yt + 0.2} ${w1 * 0.9} ${yt + 0.8} ${w1} ${yt + 1.8}`} fill="none" stroke={RIM} strokeWidth={0.6} opacity={0.8} />
    </g>
  );
};
