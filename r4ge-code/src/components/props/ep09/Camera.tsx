import React from 'react';
import {Anchor, CONTOUR, Contact, DETAIL, HAIR, P9, S, shade, tint} from './style';

/**
 * The Creator's cameras and lenses. Generic mirrorless bodies: no maker's name, no logo, no coloured
 * ring that belongs to a real lens line. Two lenses on bodies ('zoom' = a standard zoom, 'tele' = a
 * long telephoto with a hood and a tripod foot) and two spare lenses that stand on their rear caps.
 */
export type LensKind = 'zoom' | 'tele' | 'none';

/** ribbed rubber ring on a barrel seen from the side: x0..x1 along the barrel, half height r */
const Ribs: React.FC<{x0: number; x1: number; r: number; fill?: string}> = ({x0, x1, r, fill = P9.lensRing}) => {
  const n = Math.max(3, Math.round((x1 - x0) / 0.62));
  return (
    <g>
      <rect x={x0} y={-r} width={x1 - x0} height={r * 2} rx={0.35} fill={fill} strokeWidth={DETAIL} />
      {Array.from({length: n - 1}).map((_, i) => {
        const x = x0 + ((i + 1) * (x1 - x0)) / n;
        return <line key={i} x1={x} y1={-r + 0.3} x2={x} y2={r - 0.3} stroke="#0B0C0E" strokeWidth={0.24} opacity={0.75} />;
      })}
      <line x1={x0 + 0.2} y1={-r + 0.75} x2={x1 - 0.2} y2={-r + 0.75} stroke="#FFFFFF" strokeWidth={0.3} opacity={0.3} />
    </g>
  );
};

/**
 * Camera in PROFILE, lens pointing to +x (flip it with a scale for the other way).
 * anchor 'grip' = the hand grip (default, for a hand); 'base' = under the body (standing on something).
 */
export const CameraSide: React.FC<{lens?: LensKind; anchor?: Anchor; rec?: boolean; shadow?: boolean}> = ({lens = 'zoom', anchor = 'grip', rec = false, shadow = false}) => {
  const tele = lens === 'tele';
  return (
    <g {...S} transform={anchor === 'base' ? 'translate(1.5 -5.4)' : 'translate(-2.6 -1.2)'}>
      {shadow && <Contact w={tele ? 40 : 22} x={tele ? 12 : 4} y={5.6} />}
      {lens !== 'none' &&
        (tele ? (
          <g transform="translate(2.4 0.4)">
            {/* long barrel, wider toward the front */}
            <path d="M 0 -3.9 L 6 -4.1 L 9 -4.9 L 24.4 -5.5 L 24.4 5.5 L 9 4.9 L 6 4.1 L 0 3.9 Z" fill={P9.teleBarrel} strokeWidth={CONTOUR} />
            <path d="M 0 0.6 L 24.4 1 L 24.4 5.5 L 9 4.9 L 6 4.1 L 0 3.9 Z" fill={shade(P9.teleBarrel, 0.45)} stroke="none" opacity={0.7} />
            <path d="M 0.6 -3.2 L 5.8 -3.4 L 8.9 -4.2 L 24 -4.8" fill="none" stroke="#FFFFFF" strokeWidth={0.4} opacity={0.45} />
            <g transform="translate(0 0)">
              <Ribs x0={1.2} x1={4.8} r={4.15} />
            </g>
            <Ribs x0={12.6} x1={20.6} r={5.45} />
            {/* switches and a distance window: bars, nothing to read */}
            <rect x={6.6} y={-2.4} width={1.7} height={1.1} rx={0.25} fill={P9.camMetal} strokeWidth={0.25} />
            <rect x={6.6} y={-0.6} width={1.7} height={1.1} rx={0.25} fill={P9.camMetal} strokeWidth={0.25} />
            <rect x={9.6} y={-2} width={2.2} height={1.5} rx={0.3} fill="#0B0C0E" strokeWidth={0.25} />
            <path d="M 9.9 -1.3 L 11.5 -1.3" stroke="#FFFFFF" strokeWidth={0.25} opacity={0.8} />
            {/* tripod collar with its foot */}
            <rect x={8.4} y={-5.1} width={1.9} height={10.2} rx={0.5} fill={P9.lensRing} strokeWidth={DETAIL} />
            <path d="M 8.2 5 L 10.6 5 L 11.4 7.6 L 14.4 7.6 L 14.4 9 L 7 9 L 7 7.6 L 7.6 7.6 Z" fill={P9.lensBarrel} strokeWidth={DETAIL} />
            <circle cx={9.4} cy={-5.6} r={0.9} fill={P9.camMetal} strokeWidth={0.3} />
            {/* hood */}
            <path d="M 24.4 -5.7 L 31.4 -6.4 L 31.4 6.4 L 24.4 5.7 Z" fill={P9.lensBarrel} strokeWidth={CONTOUR} />
            <path d="M 24.4 1 L 31.4 1.2 L 31.4 6.4 L 24.4 5.7 Z" fill="#000000" stroke="none" opacity={0.35} />
            <path d="M 25 -5 L 31 -5.6" stroke="#FFFFFF" strokeWidth={0.4} opacity={0.4} />
            <path d="M 26.4 -5.9 L 26.4 5.9" strokeWidth={HAIR} opacity={0.7} />
            {/* the front glass, seen almost edge on */}
            <ellipse cx={31.4} cy={0} rx={0.9} ry={5.9} fill={P9.lensGlass} strokeWidth={DETAIL} />
            <path d="M 31.5 -4.4 C 31.9 -3 31.9 -1.6 31.6 -0.6" fill="none" stroke={P9.lensGlint} strokeWidth={0.45} />
          </g>
        ) : (
          <g transform="translate(2.4 0.4)">
            <path d="M 0 -3.7 L 2.4 -3.9 L 3.4 -4.2 L 10.6 -4.2 L 10.6 4.2 L 3.4 4.2 L 2.4 3.9 L 0 3.7 Z" fill={P9.lensBarrel} strokeWidth={CONTOUR} />
            <path d="M 0 0.8 L 10.6 0.8 L 10.6 4.2 L 3.4 4.2 L 2.4 3.9 L 0 3.7 Z" fill="#000000" stroke="none" opacity={0.3} />
            <Ribs x0={3.6} x1={6.6} r={4.3} />
            <Ribs x0={8} x1={10} r={4.3} fill="#2B2D32" />
            <path d="M 0.5 -3 L 3.2 -3.3" stroke="#FFFFFF" strokeWidth={0.35} opacity={0.5} />
            {/* a silver index ring and a zoom mark */}
            <rect x={6.9} y={-4.2} width={0.7} height={8.4} fill={P9.camMetal} strokeWidth={0.2} />
            <rect x={1.1} y={-1.1} width={1.2} height={0.8} rx={0.2} fill="#F7F5EF" strokeWidth={0.2} />
            {/* petal hood */}
            <path d="M 10.6 -4.6 L 13.8 -5.3 L 14.6 -3 L 13.6 0 L 14.6 3 L 13.8 5.3 L 10.6 4.6 Z" fill={P9.camGrip} strokeWidth={CONTOUR} />
            <path d="M 11 -4 L 13.5 -4.6" stroke="#FFFFFF" strokeWidth={0.35} opacity={0.4} />
            <ellipse cx={13.7} cy={0} rx={0.7} ry={3.1} fill={P9.lensGlass} strokeWidth={DETAIL} />
            <path d="M 13.8 -2.2 C 14.1 -1.4 14.1 -0.8 13.9 -0.2" fill="none" stroke={P9.lensGlint} strokeWidth={0.4} />
          </g>
        ))}
      {/* body */}
      <path d="M -5.6 -3.8 L -5.6 4.6 C -5.6 5.2 -5.2 5.6 -4.6 5.6 L 2 5.6 C 2.6 5.6 3 5.2 3 4.6 L 3 -3.6 C 3 -4.2 2.6 -4.6 2 -4.6 L 0.6 -4.6 L 0 -6.9 L -3.6 -6.9 L -4.2 -4.6 L -4.8 -4.6 C -5.3 -4.6 -5.6 -4.3 -5.6 -3.8 Z" fill={P9.camBody} strokeWidth={CONTOUR} />
      <path d="M -5.6 -3.8 L -5.6 4.6 C -5.6 5.2 -5.2 5.6 -4.6 5.6 L -2.6 5.6 L -2.6 -6.9 L -3.6 -6.9 L -4.2 -4.6 L -4.8 -4.6 C -5.3 -4.6 -5.6 -4.3 -5.6 -3.8 Z" fill="#000000" stroke="none" opacity={0.3} />
      {/* eyecup and the edge of the rear screen */}
      <path d="M -3.8 -6.6 L -6.4 -6.2 L -6.4 -3.6 L -4.4 -3.6 Z" fill={P9.rubber} strokeWidth={DETAIL} />
      <rect x={-6.2} y={-2.6} width={0.9} height={6.6} rx={0.3} fill={P9.camMetal} strokeWidth={0.3} />
      {/* textured grip on the near side */}
      <path d="M 0.4 -3.2 C 2.6 -3.4 4.8 -2.6 4.8 -0.6 L 4.6 4.2 C 4.6 5 4 5.6 3.2 5.6 L 0.2 5.6 Z" fill={P9.camGrip} strokeWidth={CONTOUR} />
      <path d="M 1.2 -1.6 L 3.6 -1.2 M 1.1 0 L 3.7 0.4 M 1 1.6 L 3.7 2 M 0.9 3.2 L 3.6 3.6" stroke="#0B0C0E" strokeWidth={0.3} opacity={0.6} />
      <path d="M 4.2 -1.6 L 4.1 4.2" stroke="#FFFFFF" strokeWidth={0.35} opacity={0.4} />
      {/* shutter button, mode dial, hot shoe, strap lug */}
      <rect x={1.6} y={-4.5} width={2.2} height={1.2} rx={0.5} fill={P9.camMetal} strokeWidth={0.3} />
      <rect x={-2.9} y={-8.1} width={2.4} height={1.3} rx={0.3} fill="#3A3C40" strokeWidth={0.3} />
      <rect x={0.9} y={-5.9} width={1.9} height={1.4} rx={0.3} fill="#3A3C40" strokeWidth={0.3} />
      <path d="M 1.3 -5.9 L 1.3 -4.6 M 1.9 -5.9 L 1.9 -4.6 M 2.5 -5.9 L 2.5 -4.6" stroke="#0B0C0E" strokeWidth={0.2} />
      <circle cx={-4.6} cy={-3.2} r={0.55} fill={P9.camMetal} strokeWidth={0.25} />
      <path d="M -3.2 -6.4 L -0.4 -6.4" stroke="#FFFFFF" strokeWidth={0.35} opacity={0.5} />
      {rec && <circle cx={-1.2} cy={-2.2} r={0.7} fill="#FF3B2A" stroke="none" />}
    </g>
  );
};

/**
 * Camera seen from the FRONT, lens aimed at the viewer. Origin = centre of the lens.
 * `flash` 0..1 = a shutter flash blooming from the lens; `rec` = red recording light.
 */
export const CameraFront: React.FC<{lens?: LensKind; flash?: number; rec?: boolean}> = ({lens = 'zoom', flash = 0, rec = false}) => {
  const tele = lens === 'tele';
  const R = tele ? 8.4 : 6.4;
  return (
    <g {...S}>
      {/* body, grip on the viewer's left (the camera's own right hand side) */}
      <path d="M -11 -5.2 L -4.2 -5.2 L -2.8 -8.8 L 3.6 -8.8 L 5 -5.2 L 10 -5.2 C 11 -5.2 11.6 -4.6 11.6 -3.6 L 11.6 5.4 C 11.6 6.4 11 7 10 7 L -11 7 C -12 7 -12.6 6.4 -12.6 5.4 L -12.6 -3.6 C -12.6 -4.6 -12 -5.2 -11 -5.2 Z" fill={P9.camBody} strokeWidth={CONTOUR} />
      <path d="M -12.6 -3.8 L -7.6 -3.8 C -7 -1 -7 4 -7.4 7 L -11 7 C -12 7 -12.6 6.4 -12.6 5.4 Z" fill={P9.camGrip} strokeWidth={DETAIL} />
      <path d="M -11.6 -2 L -8.4 -2 M -11.6 -0.2 L -8.3 -0.2 M -11.6 1.6 L -8.3 1.6 M -11.6 3.4 L -8.4 3.4" stroke="#0B0C0E" strokeWidth={0.3} opacity={0.55} />
      <path d="M -12.6 1 L 11.6 1 L 11.6 5.4 C 11.6 6.4 11 7 10 7 L -11 7 C -12 7 -12.6 6.4 -12.6 5.4 Z" fill="#000000" stroke="none" opacity={0.22} />
      {/* hump, hot shoe, dials, shutter button */}
      <path d="M -2.2 -8.3 L 3 -8.3" stroke="#5A5D63" strokeWidth={0.6} />
      <rect x={-1} y={-10.1} width={2.6} height={1.3} rx={0.25} fill="#3A3C40" strokeWidth={0.3} />
      <rect x={6} y={-6.8} width={3.6} height={1.7} rx={0.5} fill="#3A3C40" strokeWidth={0.35} />
      <path d="M 6.9 -6.8 L 6.9 -5.2 M 7.8 -6.8 L 7.8 -5.2 M 8.7 -6.8 L 8.7 -5.2" stroke="#0B0C0E" strokeWidth={0.22} />
      <rect x={-11} y={-6.6} width={3} height={1.5} rx={0.6} fill={P9.camMetal} strokeWidth={0.35} />
      <circle cx={9.4} cy={-3} r={0.55} fill={rec ? '#FF3B2A' : '#5A5D63'} stroke="none" />
      <path d="M 10.4 -4.2 L 10.9 5.6" stroke="#FFFFFF" strokeWidth={0.4} opacity={0.4} />
      {/* lens: barrel rim, rings, coated glass */}
      {tele && <circle cx={0.6} cy={1} r={R + 1.6} fill={P9.lensBarrel} strokeWidth={CONTOUR} />}
      <circle cx={0.6} cy={1} r={R} fill={tele ? P9.teleBarrel : '#121316'} strokeWidth={CONTOUR} />
      <circle cx={0.6} cy={1} r={R * 0.8} fill="#2A2C31" strokeWidth={DETAIL} />
      <circle cx={0.6} cy={1} r={R * 0.6} fill={P9.lensGlass} strokeWidth={DETAIL} />
      <circle cx={0.6} cy={1} r={R * 0.34} fill="#141B2B" stroke="none" />
      <path d={`M ${0.6 - R * 0.42} ${1 - R * 0.3} A ${R * 0.52} ${R * 0.52} 0 0 1 ${0.6 + R * 0.26} ${1 - R * 0.46}`} fill="none" stroke={P9.lensGlint} strokeWidth={0.85} opacity={0.95} />
      <path d={`M ${0.6 + R * 0.2} ${1 + R * 0.44} A ${R * 0.48} ${R * 0.48} 0 0 0 ${0.6 + R * 0.46} ${1 + R * 0.1}`} fill="none" stroke={P9.lensCoat} strokeWidth={0.7} opacity={0.9} />
      <circle cx={0.6 + R * 0.26} cy={1 + R * 0.22} r={0.6} fill="#FFFFFF" stroke="none" opacity={0.5} />
      <path d={`M ${0.6 + R * 0.6} ${1 - R * 0.72} A ${R * 0.94} ${R * 0.94} 0 0 1 ${0.6 + R * 0.92} ${1 - R * 0.2}`} fill="none" stroke="#FFFFFF" strokeWidth={0.4} opacity={0.4} />
      {flash > 0 && (
        <g stroke="none">
          <circle cx={0.6} cy={1} r={R * 2.6 * flash} fill="#FFFFFF" opacity={0.5 * flash} />
          <circle cx={0.6} cy={1} r={R * 0.9 * flash} fill="#FFFFFF" opacity={0.85 * flash} />
        </g>
      )}
    </g>
  );
};

/**
 * Camera seen from the BACK, the way the photographer sees it when he checks a shot.
 * Origin = centre of the body. The screen shows an abstract picture (sky, ground, one pink shape);
 * pass `screen` to draw something else in its 8.6 × 6 cm window (origin = window centre).
 * `press` 0..1 lights the playback button under the thumb.
 */
export const CameraBack: React.FC<{glow?: number; press?: number; screen?: React.ReactNode}> = ({glow = 1, press = 0, screen}) => (
  <g {...S}>
    {glow > 0 && <ellipse cx={-1.6} cy={-0.4} rx={11} ry={8.4} fill="#CFE6FF" stroke="none" opacity={0.16 * glow} />}
    <path d="M -11 -5.4 L -4.6 -5.4 L -3.8 -8.2 L 2.2 -8.2 L 3 -5.4 L 10.6 -5.4 C 11.6 -5.4 12.2 -4.8 12.2 -3.8 L 12.2 5.6 C 12.2 6.6 11.6 7.2 10.6 7.2 L -11 7.2 C -12 7.2 -12.6 6.6 -12.6 5.6 L -12.6 -3.8 C -12.6 -4.8 -12 -5.4 -11 -5.4 Z" fill={P9.camBody} strokeWidth={CONTOUR} />
    {/* the grip is on the right from behind */}
    <path d="M 7.4 -5.4 L 10.6 -5.4 C 11.6 -5.4 12.2 -4.8 12.2 -3.8 L 12.2 5.6 C 12.2 6.6 11.6 7.2 10.6 7.2 L 7.6 7.2 C 7.2 3 7.2 -2 7.4 -5.4 Z" fill={P9.camGrip} strokeWidth={DETAIL} />
    {/* viewfinder eyecup */}
    <rect x={-3.6} y={-9.4} width={5.6} height={3.6} rx={1.1} fill={P9.rubber} strokeWidth={DETAIL} />
    <rect x={-2.2} y={-8.4} width={2.8} height={1.6} rx={0.5} fill="#2D3340" strokeWidth={0.3} />
    {/* screen */}
    <rect x={-10.9} y={-2.7} width={9.8} height={7} rx={0.7} fill="#0B0C0E" strokeWidth={DETAIL} />
    <g transform="translate(-6 0.8)">
      <rect x={-4.3} y={-3} width={8.6} height={6} fill="#9FCBEA" stroke="none" />
      {screen ?? (
        <g stroke="none">
          <rect x={-4.3} y={0.8} width={8.6} height={2.2} fill="#8C8F86" />
          <path d="M -4.3 0.8 L -1.6 -0.8 L 0.6 0.4 L 2.6 -1.2 L 4.3 0.2 L 4.3 0.8 Z" fill="#5E8A5A" />
          {/* one small pink machine in the middle of the frame */}
          <path d="M -1.9 1.6 C -1.5 0.5 -0.5 0.2 0.5 0.3 L 1.5 0 L 1.9 0.9 L 1.2 1.6 Z" fill="#FF5FA2" />
          <circle cx={-1.5} cy={1.9} r={0.7} fill="#1B1C1F" />
          <circle cx={1.4} cy={1.9} r={0.7} fill="#1B1C1F" />
          <circle cx={2.6} cy={-1.9} r={0.6} fill="#FFF1C9" />
        </g>
      )}
      <rect x={-4.3} y={-3} width={8.6} height={6} fill="#CFE6FF" stroke="none" opacity={0.12 * glow} />
      {/* focus brackets, as a camera shows them */}
      <path d="M -1.6 -0.6 l 0 -0.8 l 0.8 0 M 1.6 -0.6 l 0 -0.8 l -0.8 0 M -1.6 2.6 l 0 0.3 M 1.6 2.6 l 0 0.3" fill="none" stroke="#FFFFFF" strokeWidth={0.22} opacity={0.9} />
      <path d="M -4.3 -3 L -1.4 -3 L -4.3 0.4 Z" fill="#FFFFFF" stroke="none" opacity={0.12} />
      <rect x={-4.3} y={-3} width={8.6} height={6} fill="none" strokeWidth={0.3} />
    </g>
    {/* controls: thumb dial, four-way pad, three round buttons */}
    <circle cx={4.6} cy={-2.6} r={1.5} fill="#3A3C40" strokeWidth={0.35} />
    <path d="M 4.6 -3.6 L 4.6 -1.6 M 3.6 -2.6 L 5.6 -2.6" stroke="#0B0C0E" strokeWidth={0.22} />
    <circle cx={4.6} cy={2.4} r={2.2} fill="#3A3C40" strokeWidth={0.35} />
    <circle cx={4.6} cy={2.4} r={0.9} fill={P9.camMetal} strokeWidth={0.25} />
    <circle cx={0.6} cy={-3.6} r={0.75} fill="#3A3C40" strokeWidth={0.25} />
    <circle cx={0.6} cy={5.2} r={0.8} fill={press > 0.05 ? tint('#35D07F', 0.5 * press) : '#3A3C40'} strokeWidth={0.25} />
    <circle cx={2.8} cy={5.6} r={0.7} fill="#3A3C40" strokeWidth={0.25} />
    <circle cx={9.6} cy={-3.6} r={0.5} fill="#FF3B2A" stroke="none" />
    <path d="M 8.6 -1.6 L 11 -1.6 M 8.6 0 L 11 0 M 8.6 1.6 L 11 1.6 M 8.6 3.2 L 11 3.2" stroke="#0B0C0E" strokeWidth={0.3} opacity={0.55} />
    <path d="M -12 -4.4 L -5 -4.8" stroke="#FFFFFF" strokeWidth={0.35} opacity={0.4} />
    <path d="M 11.5 -3.4 L 11.6 5.4" stroke="#FFFFFF" strokeWidth={0.4} opacity={0.4} />
  </g>
);

/**
 * A spare lens standing on its rear cap, seen from a little above: you look into the front glass.
 * 'prime' = short and fat, 'zoom' = taller with two rings. Origin = centre of the base.
 * Rotate it 90° to lay it on its side.
 */
export const SpareLens: React.FC<{kind?: 'prime' | 'zoom'; cap?: boolean; shadow?: boolean}> = ({kind = 'prime', cap = false, shadow = false}) => {
  const zoom = kind === 'zoom';
  const r = zoom ? 3.7 : 4.1;
  const h = zoom ? 11.4 : 6.6;
  const e = 0.32; // squash of the circles
  return (
    <g {...S}>
      {shadow && <Contact w={r * 2 + 3} />}
      {/* rear cap */}
      <path d={`M ${-r + 0.5} -1.6 L ${-r + 0.5} -0.4 A ${r - 0.5} ${(r - 0.5) * e} 0 0 0 ${r - 0.5} -0.4 L ${r - 0.5} -1.6 Z`} fill={P9.rubber} strokeWidth={DETAIL} />
      {/* barrel */}
      <path d={`M ${-r} ${-h} L ${-r} -1.6 A ${r} ${r * e} 0 0 0 ${r} -1.6 L ${r} ${-h} Z`} fill={P9.lensBarrel} strokeWidth={CONTOUR} />
      <path d={`M ${-r} ${-h} L ${-r} -1.6 A ${r} ${r * e} 0 0 0 ${-r * 0.3} ${-1.6 + r * e * 0.95} L ${-r * 0.3} ${-h} Z`} fill="#000000" stroke="none" opacity={0.32} />
      {/* rubber rings, ribs following the curve */}
      {(zoom ? [[-9.4, -6.6], [-4.8, -2.8]] : [[-5, -2.6]]).map(([y0, y1], k) => (
        <g key={k}>
          <path d={`M ${-r - 0.15} ${y0} A ${r} ${r * e} 0 0 0 ${r + 0.15} ${y0} L ${r + 0.15} ${y1} A ${r} ${r * e} 0 0 1 ${-r - 0.15} ${y1} Z`} fill={P9.lensRing} strokeWidth={DETAIL} />
          {[-0.8, -0.55, -0.3, -0.05, 0.2, 0.45, 0.7, 0.9].map((t) => (
            <line key={t} x1={r * t} y1={y0 + r * e * Math.sqrt(1 - t * t) + 0.2} x2={r * t} y2={y1 + r * e * Math.sqrt(1 - t * t) - 0.2} stroke="#0B0C0E" strokeWidth={0.24} opacity={0.7} />
          ))}
        </g>
      ))}
      <path d={`M ${r - 0.7} ${-h + 0.6} L ${r - 0.7} -2.2`} stroke="#FFFFFF" strokeWidth={0.4} opacity={0.4} />
      {/* index mark */}
      <rect x={-0.5} y={zoom ? -6 : -2.2} width={1} height={0.7} rx={0.2} fill="#F7F5EF" strokeWidth={0.2} />
      {/* top: filter thread, then the glass or the front cap */}
      <ellipse cx={0} cy={-h} rx={r} ry={r * e} fill={P9.camGrip} strokeWidth={CONTOUR} />
      {cap ? (
        <g>
          <ellipse cx={0} cy={-h} rx={r * 0.86} ry={r * e * 0.86} fill={P9.rubber} strokeWidth={DETAIL} />
          <path d={`M ${-r * 0.36} ${-h} L ${r * 0.36} ${-h}`} stroke="#3A3C40" strokeWidth={0.7} />
        </g>
      ) : (
        <g>
          <ellipse cx={0} cy={-h + 0.1} rx={r * 0.8} ry={r * e * 0.8} fill={P9.lensGlass} strokeWidth={DETAIL} />
          <ellipse cx={0.2} cy={-h + 0.25} rx={r * 0.42} ry={r * e * 0.42} fill="#141B2B" stroke="none" />
          <path d={`M ${-r * 0.62} ${-h - 0.1} A ${r * 0.7} ${r * e * 0.7} 0 0 1 ${r * 0.2} ${-h - r * e * 0.62}`} fill="none" stroke={P9.lensGlint} strokeWidth={0.6} />
          <path d={`M ${r * 0.3} ${-h + r * e * 0.56} A ${r * 0.66} ${r * e * 0.66} 0 0 0 ${r * 0.64} ${-h + 0.3}`} fill="none" stroke={P9.lensCoat} strokeWidth={0.5} />
        </g>
      )}
    </g>
  );
};
