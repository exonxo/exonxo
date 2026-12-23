import React, {useId} from 'react';
import {cleanId} from '../../characters/parts/geom';
import {Anchor, CONTOUR, Contact, DETAIL, HAIR, INK, P9, S, Stitches, shade, tint} from './style';
import {CameraFront, SpareLens} from './Camera';

type Pt = [number, number];
const lerpPt = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** A round tube between two points: ink, fill, one lit line. */
const Tube: React.FC<{a: Pt; b: Pt; w: number; fill: string; cap?: 'round' | 'butt'}> = ({a, b, w, fill, cap = 'round'}) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  // the lit side is the one facing up and to the right
  let nx = -dy / l;
  let ny = dx / l;
  if (nx * 0.6 - ny * 0.8 < 0) {
    nx = -nx;
    ny = -ny;
  }
  const o = w * 0.24;
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK} strokeWidth={w + CONTOUR * 1.7} strokeLinecap={cap} />
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={fill} strokeWidth={w} strokeLinecap={cap} />
      <line x1={a[0] + nx * o} y1={a[1] + ny * o} x2={b[0] + nx * o} y2={b[1] + ny * o} stroke="#FFFFFF" strokeWidth={Math.max(0.28, w * 0.16)} opacity={0.42} strokeLinecap="butt" />
    </g>
  );
};

/** One telescopic tripod leg from the hinge to the foot: `n` sections, a flip lock at each joint, a rubber foot. */
const Leg: React.FC<{a: Pt; b: Pt; n: number; w?: number}> = ({a, b, n, w = 2.5}) => {
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  const cut = n === 3 ? [0, 0.42, 0.74, 1] : n === 2 ? [0, 0.66, 1] : [0, 1];
  const foot = lerpPt(a, b, 0.965);
  return (
    <g>
      {cut.slice(0, -1).map((t, i) => (
        <Tube key={i} a={lerpPt(a, b, t)} b={lerpPt(a, b, cut[i + 1])} w={w * (1 - i * 0.22)} fill={i === 0 ? P9.tripod : P9.tripodMetal} cap="butt" />
      ))}
      {/* foam sleeve on the top section */}
      {n > 1 && <Tube a={lerpPt(a, b, 0.07)} b={lerpPt(a, b, cut[1] * 0.62)} w={w * 1.2} fill="#1A1B1E" />}
      {cut.slice(1, -1).map((t, i) => {
        const p = lerpPt(a, b, t);
        return (
          <g key={'k' + i} transform={`translate(${p[0]} ${p[1]}) rotate(${ang})`}>
            <rect x={-1.5} y={-w * 0.72} width={3} height={w * 1.44} rx={0.5} fill={P9.tripod} stroke={INK} strokeWidth={DETAIL} />
            <path d={`M -1.1 ${-w * 0.72} L 1.3 ${-w * 0.72} L 2.3 ${-w * 1.3} L -0.5 ${-w * 1.3} Z`} fill={P9.tripodLock} stroke={INK} strokeWidth={0.35} />
          </g>
        );
      })}
      <g transform={`translate(${foot[0]} ${foot[1]}) rotate(${ang})`}>
        <path d={`M -1.6 ${-w * 0.42} L 1.4 ${-w * 0.5} C 2.6 ${-w * 0.4} 2.6 ${w * 0.4} 1.4 ${w * 0.5} L -1.6 ${w * 0.42} Z`} fill={P9.rubber} stroke={INK} strokeWidth={DETAIL} />
      </g>
    </g>
  );
};

/** Pan-and-tilt head with a quick-release plate. Origin = top of the centre column; the plate is 11 cm above. `handle` = angle of the pan bar (deg from +x, clockwise). */
const Head: React.FC<{handle: number}> = ({handle}) => (
  <g {...S}>
    {/* pan bar with a rubber grip */}
    <g transform={`translate(-0.6 -6) rotate(${handle})`}>
      <Tube a={[0, 0]} b={[12, 0]} w={1.1} fill={P9.tripodMetal} cap="butt" />
      <rect x={11} y={-1.25} width={8.4} height={2.5} rx={1.2} fill={P9.rubber} strokeWidth={DETAIL} />
      <path d="M 12.6 -1.2 L 12.6 1.2 M 14.2 -1.2 L 14.2 1.2 M 15.8 -1.2 L 15.8 1.2 M 17.4 -1.2 L 17.4 1.2" stroke="#3A3C40" strokeWidth={0.3} />
    </g>
    <rect x={-2.9} y={-3} width={5.8} height={3} rx={0.6} fill={P9.tripod} strokeWidth={CONTOUR} />
    <path d="M -2.5 -1.5 L 2.5 -1.5" stroke={P9.tripodMetal} strokeWidth={0.4} />
    <path d="M -3.6 -8.6 L 3.6 -8.6 L 3.2 -3 L -3.2 -3 Z" fill={P9.tripod} strokeWidth={CONTOUR} />
    <path d="M -3.6 -8.6 L -1 -8.6 L -1 -3 L -3.2 -3 Z" fill="#000000" stroke="none" opacity={0.35} />
    {/* tilt lock knob */}
    <circle cx={4.4} cy={-6} r={1.9} fill={P9.rubber} strokeWidth={DETAIL} />
    <circle cx={4.4} cy={-6} r={0.7} fill={P9.tripodLock} stroke="none" />
    {/* quick-release plate and its lever */}
    <rect x={-4.8} y={-10.4} width={9.6} height={1.9} rx={0.4} fill={P9.tripodMetal} strokeWidth={DETAIL} />
    <rect x={-3.8} y={-11} width={7.6} height={0.9} rx={0.3} fill={P9.rubber} strokeWidth={0.3} />
    <path d="M -4.8 -9.4 L -6.6 -8.2" stroke={INK} strokeWidth={1.5} />
    <path d="M -4.8 -9.4 L -6.6 -8.2" stroke={P9.tripodLock} strokeWidth={0.8} />
    <path d="M 2.6 -8 L 2.9 -3.6" stroke="#FFFFFF" strokeWidth={0.35} opacity={0.4} />
  </g>
);

/**
 * Tripod in three states. Origin: anchor 'base' = on the ground between the feet; 'grip' (folded only) =
 * the middle of the bundle, for carrying.
 *  'folded'  legs together, about 58 cm long, pan bar folded down along them
 *  'half'    legs swung out, not yet extended: about 60 cm tall
 *  'open'    standing at full height, plate at 131 cm
 * `mount` is drawn on the plate (its own origin = the underside of whatever is mounted).
 */
export const TRIPOD_PLATE = {folded: -57.4, half: -57, open: -131} as const;
export const Tripod: React.FC<{state?: 'folded' | 'half' | 'open'; mount?: React.ReactNode; anchor?: Anchor; shadow?: boolean}> = ({state = 'open', mount, anchor = 'base', shadow = false}) => {
  if (state === 'folded') {
    return (
      <g {...S} transform={anchor === 'grip' ? 'translate(0 27)' : undefined}>
        {shadow && <Contact w={12} />}
        <Leg a={[-2.5, -44]} b={[-2.5, 0]} n={2} w={2.3} />
        <Leg a={[2.5, -44]} b={[2.5, 0]} n={2} w={2.3} />
        <Leg a={[0, -44]} b={[0, 0.6]} n={2} w={2.5} />
        {/* strap that keeps the legs together */}
        <rect x={-4.6} y={-9.6} width={9.2} height={2.6} rx={0.6} fill={P9.strap2} strokeWidth={DETAIL} />
        <rect x={0.8} y={-9.3} width={2.6} height={2} rx={0.3} fill={P9.hook} strokeWidth={0.3} />
        {/* shoulder casting */}
        <path d="M -5 -42.6 L 5 -42.6 L 4.2 -47 L -4.2 -47 Z" fill={P9.tripod} strokeWidth={CONTOUR} />
        <circle cx={-3} cy={-44.8} r={0.8} fill={P9.tripodMetal} strokeWidth={0.3} />
        <circle cx={3} cy={-44.8} r={0.8} fill={P9.tripodMetal} strokeWidth={0.3} />
        <g transform="translate(0 -47)">
          <Head handle={78} />
          {mount && <g transform="translate(0 -10.4)">{mount}</g>}
        </g>
      </g>
    );
  }
  const open = state === 'open';
  const apexY = open ? -99 : -46;
  const spread = open ? 31 : 12.5;
  const n = open ? 3 : 2;
  const colTop = open ? -120 : -46.6;
  return (
    <g {...S}>
      {shadow && <Contact w={spread * 2 + 10} h={open ? 4.4 : 2.4} y={1.6} />}
      {/* the two legs at the back */}
      <Leg a={[-2.6, apexY]} b={[-spread, 0]} n={n} />
      <Leg a={[2.6, apexY]} b={[spread, 0]} n={n} />
      {/* spreader braces down to the centre column */}
      {open && (
        <g>
          <Tube a={[0, -62]} b={[-spread * 0.4, apexY * 0.6]} w={0.9} fill={P9.tripodMetal} cap="butt" />
          <Tube a={[0, -62]} b={[spread * 0.4, apexY * 0.6]} w={0.9} fill={P9.tripodMetal} cap="butt" />
          <Tube a={[0, -62]} b={[1.6, -57]} w={0.9} fill={P9.tripodMetal} cap="butt" />
          <Tube a={[0, apexY]} b={[0, -61]} w={1.7} fill={P9.tripodMetal} cap="butt" />
          <circle cx={0} cy={-62} r={1.5} fill={P9.tripod} strokeWidth={DETAIL} />
        </g>
      )}
      {/* centre column, raised */}
      {open && <Tube a={[0, apexY]} b={[0, colTop]} w={2.2} fill={P9.tripodMetal} cap="butt" />}
      {/* the leg toward the camera, last: it hides the column foot */}
      <Leg a={[0, apexY + 1]} b={open ? [4.6, 6] : [1.8, 2.6]} n={n} w={2.7} />
      {/* shoulder casting with the hinge bolts and the column clamp */}
      <path d={`M -5.6 ${apexY + 2.4} L 5.6 ${apexY + 2.4} L 4.4 ${apexY - 3.2} L -4.4 ${apexY - 3.2} Z`} fill={P9.tripod} strokeWidth={CONTOUR} />
      <path d={`M -5.6 ${apexY + 2.4} L -1.6 ${apexY + 2.4} L -1.4 ${apexY - 3.2} L -4.4 ${apexY - 3.2} Z`} fill="#000000" stroke="none" opacity={0.35} />
      <circle cx={-3.4} cy={apexY} r={0.9} fill={P9.tripodMetal} strokeWidth={0.3} />
      <circle cx={3.4} cy={apexY} r={0.9} fill={P9.tripodMetal} strokeWidth={0.3} />
      {open && (
        <g>
          <path d={`M 4.6 ${apexY - 1.4} L 8.4 ${apexY - 2.2}`} stroke={INK} strokeWidth={1.7} />
          <path d={`M 4.6 ${apexY - 1.4} L 8.4 ${apexY - 2.2}`} stroke={P9.tripodMetal} strokeWidth={0.9} />
          <circle cx={9} cy={apexY - 2.3} r={1.3} fill={P9.rubber} strokeWidth={DETAIL} />
          {/* a small level bubble */}
          <circle cx={0} cy={apexY - 0.2} r={0.85} fill="#C9F28A" strokeWidth={0.3} />
        </g>
      )}
      <g transform={`translate(0 ${colTop})`}>
        <Head handle={open ? 152 : 122} />
        {mount && <g transform="translate(0 -11)">{mount}</g>}
      </g>
    </g>
  );
};

/**
 * Small LED light panel on a short handle. anchor 'base' = under the handle; 'grip' = the handle.
 * `on` 0..1 = how bright it burns (0 = switched off).
 */
export const LedPanel: React.FC<{on?: number; anchor?: Anchor; shadow?: boolean}> = ({on = 1, anchor = 'base', shadow = false}) => {
  const lit = Math.max(0, Math.min(1, on));
  const cols = 9;
  const rows = 5;
  return (
    <g {...S} transform={anchor === 'grip' ? 'translate(0 5)' : undefined}>
      {shadow && <Contact w={9} />}
      {lit > 0 && (
        <g stroke="none">
          <rect x={-13} y={-28.6} width={26} height={19.6} rx={6} fill={P9.led} opacity={0.16 * lit} />
          <rect x={-10.6} y={-26.6} width={21.2} height={15.6} rx={3} fill={P9.led} opacity={0.22 * lit} />
        </g>
      )}
      {/* handle, ball joint */}
      <rect x={-1.5} y={-9.4} width={3} height={9.4} rx={1.3} fill={P9.rubber} strokeWidth={CONTOUR} />
      <path d="M -1.4 -7 L 1.4 -7 M -1.4 -5.4 L 1.4 -5.4 M -1.4 -3.8 L 1.4 -3.8 M -1.4 -2.2 L 1.4 -2.2" stroke="#3A3C40" strokeWidth={0.3} />
      <circle cx={0} cy={-10.8} r={1.6} fill={P9.tripodMetal} strokeWidth={DETAIL} />
      <rect x={-2.2} y={-13.4} width={4.4} height={1.7} rx={0.4} fill={P9.tripod} strokeWidth={DETAIL} />
      {/* housing */}
      <rect x={-9.2} y={-25.2} width={18.4} height={12.4} rx={1.3} fill={P9.camBody} strokeWidth={CONTOUR} />
      <rect x={-9.2} y={-25.2} width={3.4} height={12.4} rx={1.3} fill="#000000" stroke="none" opacity={0.3} />
      {/* diffuser with the LED grid */}
      <rect x={-8} y={-24} width={16} height={10} rx={0.6} fill={lit > 0 ? tint(P9.led, 0.3 + 0.5 * lit) : P9.ledOff} strokeWidth={DETAIL} />
      {Array.from({length: cols * rows}).map((_, i) => {
        const cx = -7 + (i % cols) * 1.75;
        const cy = -23 + Math.floor(i / cols) * 2;
        return <circle key={i} cx={cx} cy={cy} r={0.5} fill={lit > 0 ? '#FFFFFF' : '#BDB6A4'} stroke={lit > 0 ? '#F2C873' : '#9A937F'} strokeWidth={0.2} />;
      })}
      <path d="M -7.6 -23.6 L 0 -23.6 L -7.6 -18 Z" fill="#FFFFFF" stroke="none" opacity={0.25} />
      {/* brightness wheel, power light, vents */}
      <circle cx={10.2} cy={-22} r={1.3} fill={P9.rubber} strokeWidth={DETAIL} />
      <circle cx={8.3} cy={-13.6} r={0.4} fill={lit > 0 ? '#35D07F' : '#5A5D63'} stroke="none" />
      <path d="M -8.4 -13.5 L -4 -13.5" stroke="#5A5D63" strokeWidth={0.35} />
      <path d="M 8.8 -24.6 L 8.8 -13.4" stroke="#FFFFFF" strokeWidth={0.35} opacity={0.35} />
    </g>
  );
};

/**
 * Folding reflector disc. `d` = diameter in cm (80 by default: bigger than his torso, on purpose).
 * `wide` / `tall` 0..1 squash it when it is seen at an angle. anchor 'base' = the lowest point of the
 * rim (standing on its edge); 'grip' = its centre.
 */
export const Reflector: React.FC<{d?: number; side?: 'silver' | 'gold'; wide?: number; tall?: number; anchor?: Anchor; shadow?: boolean}> = ({d = 80, side = 'silver', wide = 1, tall = 1, anchor = 'base', shadow = false}) => {
  const id = cleanId(useId());
  const rx = (d / 2) * wide;
  const ry = (d / 2) * tall;
  const c = side === 'gold' ? P9.reflectorGold : P9.reflectorSilver;
  const cy = anchor === 'base' ? -ry : 0;
  return (
    <g {...S}>
      {shadow && <Contact w={rx * 1.5} />}
      <defs>
        <clipPath id={`${id}-d`}>
          <ellipse cx={0} cy={cy} rx={rx} ry={ry} />
        </clipPath>
      </defs>
      <ellipse cx={0} cy={cy} rx={rx} ry={ry} fill={c} strokeWidth={CONTOUR} />
      <g clipPath={`url(#${id}-d)`} stroke="none">
        {/* cut shadow on the lower left, sheen bands across */}
        <path d={`M ${-rx * 1.1} ${cy - ry * 0.2} C ${-rx * 0.4} ${cy + ry * 0.2} ${rx * 0.1} ${cy + ry * 0.7} ${rx * 0.3} ${cy + ry * 1.2} L ${-rx * 1.1} ${cy + ry * 1.2} Z`} fill={shade(c, 0.34)} opacity={0.8} />
        <path d={`M ${-rx * 0.2} ${cy - ry * 1.1} L ${rx * 0.22} ${cy - ry * 1.1} L ${-rx * 0.62} ${cy + ry * 1.1} L ${-rx * 1.0} ${cy + ry * 1.1} Z`} fill="#FFFFFF" opacity={0.5} />
        <path d={`M ${rx * 0.46} ${cy - ry * 1.1} L ${rx * 0.62} ${cy - ry * 1.1} L ${-rx * 0.16} ${cy + ry * 1.1} L ${-rx * 0.3} ${cy + ry * 1.1} Z`} fill="#FFFFFF" opacity={0.36} />
        <path d={`M ${rx * 0.9} ${cy - ry * 0.9} L ${rx * 1.1} ${cy - ry * 0.6} L ${rx * 0.5} ${cy + ry * 1.1} L ${rx * 0.34} ${cy + ry * 1.1} Z`} fill="#FFFFFF" opacity={0.22} />
        {/* soft crinkles in the cloth */}
        <path d={`M ${-rx * 0.6} ${cy - ry * 0.3} q ${rx * 0.2} ${ry * 0.08} ${rx * 0.36} ${-ry * 0.02} M ${rx * 0.1} ${cy + ry * 0.36} q ${rx * 0.2} ${ry * 0.1} ${rx * 0.4} ${ry * 0.02} M ${-rx * 0.2} ${cy + ry * 0.6} q ${rx * 0.14} ${-ry * 0.08} ${rx * 0.3} ${-ry * 0.04}`} fill="none" stroke={shade(c, 0.4)} strokeWidth={0.5} opacity={0.5} />
      </g>
      {/* bound edge */}
      <ellipse cx={0} cy={cy} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={2.6} />
      <ellipse cx={0} cy={cy} rx={rx} ry={ry} fill="none" stroke="#2B2D31" strokeWidth={1.6} />
      <ellipse cx={0} cy={cy} rx={rx - 1.4} ry={ry - 1.4} fill="none" stroke={tint(c, 0.4)} strokeWidth={HAIR} strokeDasharray="1.2 1.2" opacity={0.8} />
      {/* carrying loop and a blank tag */}
      <path d={`M ${rx * 0.66} ${cy - ry * 0.75} c 3 -3.4 6.6 -0.4 3.4 3`} fill="none" stroke={INK} strokeWidth={1.9} />
      <path d={`M ${rx * 0.66} ${cy - ry * 0.75} c 3 -3.4 6.6 -0.4 3.4 3`} fill="none" stroke="#2B2D31" strokeWidth={1} />
      <rect x={-rx * 0.72 - 3} y={cy + ry * 0.69} width={3.4} height={2} fill="#F7F5EF" strokeWidth={0.3} transform={`rotate(38 ${-rx * 0.72} ${cy + ry * 0.69})`} />
    </g>
  );
};

/**
 * 3-axis hand-held gimbal with a small camera on it (pass `mount={null}` for an empty cradle).
 * anchor 'base' = under the handle; 'grip' = the middle of the handle. `sway` (deg) rolls the cradle, so
 * the camera stays level while the handle moves.
 */
export const Gimbal: React.FC<{anchor?: Anchor; mount?: React.ReactNode | null; sway?: number; shadow?: boolean}> = ({anchor = 'base', mount, sway = 0, shadow = false}) => (
  <g {...S} transform={anchor === 'grip' ? 'translate(0 8.6)' : undefined}>
    {shadow && <Contact w={9} />}
    {/* handle with a joystick, two buttons and a status strip */}
    <rect x={-2.1} y={-17} width={4.2} height={17} rx={1.9} fill={P9.gimbal} strokeWidth={CONTOUR} />
    <rect x={-2.1} y={-17} width={1.5} height={17} rx={1.2} fill="#000000" stroke="none" opacity={0.35} />
    <path d="M -1.8 -5.4 L 1.8 -5.4 M -1.8 -4 L 1.8 -4 M -1.8 -2.6 L 1.8 -2.6" stroke="#0B0C0E" strokeWidth={0.3} opacity={0.6} />
    <circle cx={0} cy={-13} r={1.25} fill={P9.rubber} strokeWidth={DETAIL} />
    <circle cx={0.25} cy={-13.25} r={0.4} fill="#5A5D63" stroke="none" />
    <circle cx={-0.7} cy={-10} r={0.5} fill={P9.tripodLock} strokeWidth={0.2} />
    <circle cx={0.8} cy={-10} r={0.5} fill={P9.camMetal} strokeWidth={0.2} />
    <rect x={-0.9} y={-8.4} width={1.8} height={1.7} rx={0.3} fill="#9FCBEA" strokeWidth={0.25} />
    <path d="M 1.5 -15.6 L 1.5 -1.6" stroke="#FFFFFF" strokeWidth={0.35} opacity={0.4} />
    {/* pan motor on top of the handle */}
    <rect x={-3} y={-20.6} width={6} height={3.8} rx={0.9} fill={P9.camGrip} strokeWidth={CONTOUR} />
    <path d="M -3 -18.8 L 3 -18.8" stroke={P9.camMetal} strokeWidth={0.35} />
    {/* arm out to the side and up to the roll motor */}
    <path d="M 2 -19.6 L 11.6 -19.6 L 11.6 -29.4" fill="none" stroke={INK} strokeWidth={3.9} strokeLinejoin="round" />
    <path d="M 2 -19.6 L 11.6 -19.6 L 11.6 -29.4" fill="none" stroke={P9.gimbal} strokeWidth={2.3} strokeLinejoin="round" />
    <path d="M 3 -20.3 L 10.9 -20.3" stroke="#FFFFFF" strokeWidth={0.3} opacity={0.4} />
    <g transform={`rotate(${sway} 0 -30)`}>
      {/* roll arm across the back, tilt motor at the far side, the plate */}
      <path d="M 11.6 -30 L -11 -30 L -11 -27" fill="none" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M 11.6 -30 L -11 -30 L -11 -27" fill="none" stroke={P9.gimbal} strokeWidth={2} strokeLinejoin="round" />
      <circle cx={11.6} cy={-30} r={2.9} fill={P9.camGrip} strokeWidth={CONTOUR} />
      <circle cx={11.6} cy={-30} r={1.2} fill={P9.camMetal} strokeWidth={0.3} />
      <rect x={-9.6} y={-24.4} width={17} height={1.6} rx={0.4} fill={P9.tripodMetal} strokeWidth={DETAIL} />
      {mount === null ? null : <g transform="translate(-1.2 -29.6) scale(0.64)">{mount ?? <CameraFront />}</g>}
      <circle cx={-11} cy={-28} r={2.6} fill={P9.camGrip} strokeWidth={CONTOUR} />
      <circle cx={-11} cy={-28} r={1} fill={P9.tripodLock} stroke="none" />
    </g>
  </g>
);

/**
 * The Creator's camera backpack standing on the ground, front view. `open` = the front panel is unzipped
 * and lies toward the viewer, showing the padded dividers stuffed with gear; `spill` = the gear that has
 * tumbled out onto the ground around it. Origin = centre of the base. About 34 cm wide, 50 cm tall.
 */
export const CameraBackpack: React.FC<{open?: boolean; spill?: boolean; shadow?: boolean}> = ({open = true, spill = true, shadow = false}) => {
  const shell = P9.packShell;
  const lining = P9.packLining;
  return (
    <g {...S}>
      {shadow && <Contact w={open ? 52 : 40} h={open ? 6 : 3.4} y={open ? 7 : 0.6} />}
      {/* shoulder straps hanging behind */}
      <path d="M -13 -46 C -21 -40 -21.6 -18 -17.6 -3" fill="none" stroke={INK} strokeWidth={5.4} />
      <path d="M -13 -46 C -21 -40 -21.6 -18 -17.6 -3" fill="none" stroke={P9.packPanel} strokeWidth={3.8} />
      <path d="M 13 -46 C 21 -40 21.6 -18 17.6 -3" fill="none" stroke={INK} strokeWidth={5.4} />
      <path d="M 13 -46 C 21 -40 21.6 -18 17.6 -3" fill="none" stroke={P9.packPanel} strokeWidth={3.8} />
      <Stitches d="M -14.4 -44 C -20.6 -38 -21 -19 -17.6 -6" color="#8A9099" />
      {/* grab handle */}
      <path d="M -5 -49.4 C -5 -55 5 -55 5 -49.4" fill="none" stroke={INK} strokeWidth={3.4} />
      <path d="M -5 -49.4 C -5 -55 5 -55 5 -49.4" fill="none" stroke={P9.packPanel} strokeWidth={2} />
      {/* shell */}
      <path d="M -14 -50 L 14 -50 C 16.6 -50 17.4 -47.6 17.4 -44 L 17.4 -2.6 C 17.4 -0.8 16.4 0 14.6 0 L -14.6 0 C -16.4 0 -17.4 -0.8 -17.4 -2.6 L -17.4 -44 C -17.4 -47.6 -16.6 -50 -14 -50 Z" fill={shell} strokeWidth={CONTOUR * 1.3} />
      <path d="M -17.4 -44 L -17.4 -2.6 C -17.4 -0.8 -16.4 0 -14.6 0 L -10 0 L -10 -50 L -14 -50 C -16.6 -50 -17.4 -47.6 -17.4 -44 Z" fill="#000000" stroke="none" opacity={0.3} />
      <path d="M 16.2 -45 L 16.2 -4" stroke="#FFFFFF" strokeWidth={0.5} opacity={0.3} />
      {open ? (
        <g>
          {/* zip track round the opening */}
          <rect x={-15} y={-47.6} width={30} height={45.8} rx={2.4} fill={shade(lining, 0.5)} strokeWidth={DETAIL} />
          <rect x={-15} y={-47.6} width={30} height={45.8} rx={2.4} fill="none" stroke={P9.camMetal} strokeWidth={0.55} strokeDasharray="0.5 0.6" />
          {/* padded interior */}
          <rect x={-13.6} y={-46.2} width={27.2} height={43} rx={1.4} fill={lining} strokeWidth={DETAIL} />
          <rect x={-13.6} y={-46.2} width={27.2} height={5} rx={1.4} fill="#000000" stroke="none" opacity={0.28} />
          <rect x={-13.6} y={-46.2} width={4} height={43} rx={1.4} fill="#000000" stroke="none" opacity={0.18} />
          {/* row 1: the second body with its lens toward you, and the LED light on its edge */}
          <g transform="translate(-5 -38)">
            <rect x={-7} y={-5} width={14} height={10.4} rx={1.2} fill={P9.camBody} strokeWidth={DETAIL} />
            <rect x={-7} y={-5} width={3.4} height={10.4} rx={1.2} fill={P9.camGrip} strokeWidth={0.3} />
            <circle cx={1} cy={0.4} r={4} fill="#121316" strokeWidth={DETAIL} />
            <circle cx={1} cy={0.4} r={2.6} fill={P9.lensGlass} strokeWidth={0.35} />
            <path d="M -0.6 -1 A 2 2 0 0 1 2 -1.4" fill="none" stroke={P9.lensGlint} strokeWidth={0.5} />
          </g>
          <g transform="translate(8.6 -38)">
            <rect x={-3.6} y={-5.6} width={7.2} height={11.2} rx={0.8} fill={P9.camBody} strokeWidth={DETAIL} />
            <rect x={-2.7} y={-4.7} width={5.4} height={9.4} rx={0.4} fill={P9.ledOff} strokeWidth={0.3} />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <circle key={i} cx={-1.3 + (i % 2) * 2.6} cy={-3.4 + Math.floor(i / 2) * 2.2} r={0.5} fill="#BDB6A4" stroke="none" />
            ))}
          </g>
          {/* row 2: three lenses, front caps up */}
          {[-9, 0, 9].map((x, i) => (
            <g key={x} transform={`translate(${x} -25)`}>
              <circle cx={0} cy={0} r={4} fill={P9.lensBarrel} strokeWidth={DETAIL} />
              <circle cx={0} cy={0} r={3.1} fill={i === 1 ? P9.rubber : P9.lensRing} strokeWidth={0.3} />
              {i === 1 ? (
                <path d="M -1.3 0 L 1.3 0" stroke="#3A3C40" strokeWidth={0.8} />
              ) : (
                <g>
                  <circle cx={0} cy={0} r={2.2} fill={P9.lensGlass} strokeWidth={0.3} />
                  <path d="M -1.4 -0.8 A 1.8 1.8 0 0 1 1 -1.5" fill="none" stroke={i ? P9.lensCoat : P9.lensGlint} strokeWidth={0.5} />
                </g>
              )}
            </g>
          ))}
          {/* row 3: the long lens lying across, and a pouch of batteries */}
          <g transform="translate(-3.4 -11)">
            <rect x={-9.4} y={-4.4} width={18.8} height={8.8} rx={1.4} fill={P9.teleBarrel} strokeWidth={DETAIL} />
            <rect x={-4.4} y={-4.6} width={6.6} height={9.2} rx={0.5} fill={P9.lensRing} strokeWidth={0.3} />
            {[-3.3, -2.2, -1.1, 0, 1.1].map((x) => (
              <path key={x} d={`M ${x} -4.2 L ${x} 4.2`} stroke="#0B0C0E" strokeWidth={0.25} opacity={0.7} />
            ))}
            <rect x={4.6} y={-4.5} width={1} height={9} fill={P9.camMetal} strokeWidth={0.2} />
            <path d="M -8.6 -3.4 L 8.6 -3.4" stroke="#FFFFFF" strokeWidth={0.35} opacity={0.4} />
          </g>
          <g transform="translate(10 -11)">
            <rect x={-2.8} y={-4.6} width={5.6} height={9.2} rx={0.8} fill={P9.packPanel} strokeWidth={DETAIL} />
            <rect x={-1.9} y={-3.6} width={3.8} height={3} rx={0.3} fill="#5A5D63" strokeWidth={0.25} />
            <rect x={-1.9} y={0.4} width={3.8} height={3} rx={0.3} fill="#5A5D63" strokeWidth={0.25} />
            <path d="M -1.2 -2.6 L 1.2 -2.6 M -1.2 1.4 L 1.2 1.4" stroke="#C9F28A" strokeWidth={0.4} />
          </g>
          {/* dividers, on top of the gear so everything sits IN its pocket */}
          <g fill={P9.packDivider} strokeWidth={DETAIL}>
            <rect x={-13.6} y={-32.2} width={27.2} height={1.8} rx={0.6} />
            <rect x={-13.6} y={-18.6} width={27.2} height={1.8} rx={0.6} />
            <rect x={3.4} y={-45.4} width={1.6} height={13.6} rx={0.6} />
            <rect x={-5.3} y={-30.8} width={1.6} height={12.6} rx={0.6} />
            <rect x={3.7} y={-30.8} width={1.6} height={12.6} rx={0.6} />
            <rect x={6.2} y={-17.2} width={1.6} height={13.4} rx={0.6} />
          </g>
          <path d="M -13 -31.6 L 13 -31.6 M -13 -18 L 13 -18" stroke="#FFFFFF" strokeWidth={0.3} opacity={0.5} />
          {/* the front panel, unzipped, lying toward you: mesh pockets with cables and cards */}
          <path d="M -16.4 0 L 16.4 0 L 20.4 13.4 C 20.8 14.8 20 15.6 18.6 15.6 L -18.6 15.6 C -20 15.6 -20.8 14.8 -20.4 13.4 Z" fill={shell} strokeWidth={CONTOUR * 1.3} />
          <path d="M -14.6 1.4 L 14.6 1.4 L 17.8 12.6 C 18 13.4 17.6 13.9 16.8 13.9 L -16.8 13.9 C -17.6 13.9 -18 13.4 -17.8 12.6 Z" fill={shade(lining, 0.18)} strokeWidth={DETAIL} />
          <path d="M -15.4 4 L 15.4 4 M -16.4 7.4 L 16.4 7.4" stroke={INK} strokeWidth={0.5} opacity={0.75} />
          <path d="M -0.4 4 L -0.6 13.9" stroke={INK} strokeWidth={0.5} opacity={0.75} />
          {/* mesh */}
          <path d="M -15 8.6 L 15.8 8.6 M -15.6 10 L 16.2 10 M -16 11.4 L 16.6 11.4 M -16.4 12.8 L 17 12.8 M -12 7.6 L -13.4 13.8 M -8 7.6 L -8.8 13.8 M -4 7.6 L -4.4 13.8 M 4 7.6 L 4.4 13.8 M 8 7.6 L 8.8 13.8 M 12 7.6 L 13.4 13.8" stroke="#0B0C0E" strokeWidth={0.22} opacity={0.5} />
          {/* a coiled cable and two cards under the mesh */}
          <ellipse cx={-8.6} cy={10.6} rx={3.6} ry={1.9} fill="none" stroke="#1B1C1F" strokeWidth={0.9} />
          <ellipse cx={-8.6} cy={10.6} rx={2.2} ry={1.1} fill="none" stroke="#1B1C1F" strokeWidth={0.7} />
          <rect x={5} y={9} width={3.6} height={2.8} rx={0.3} fill="#3D7BD0" strokeWidth={0.25} />
          <rect x={9.6} y={9.4} width={3.6} height={2.8} rx={0.3} fill="#F2C230" strokeWidth={0.25} />
          {/* zip teeth and the two pulls */}
          <path d="M -19.4 13.6 L -16.4 0.6 M 19.4 13.6 L 16.4 0.6 M -18.6 14.8 L 18.6 14.8" fill="none" stroke={P9.camMetal} strokeWidth={0.6} strokeDasharray="0.5 0.6" />
          <g transform="translate(-19.6 14.4) rotate(40)">
            <rect x={-0.7} y={0} width={1.4} height={3.2} rx={0.5} fill={P9.camMetal} strokeWidth={0.3} />
          </g>
          <g transform="translate(19.6 14.4) rotate(-40)">
            <rect x={-0.7} y={0} width={1.4} height={3.2} rx={0.5} fill={P9.camMetal} strokeWidth={0.3} />
          </g>
        </g>
      ) : (
        <g>
          {/* closed: front panel with a zip, a stitched pocket and a blank rubber patch */}
          <rect x={-14.4} y={-46.6} width={28.8} height={43.6} rx={2.6} fill={P9.packPanel} strokeWidth={DETAIL} />
          <rect x={-14.4} y={-46.6} width={28.8} height={43.6} rx={2.6} fill="none" stroke={P9.camMetal} strokeWidth={0.5} strokeDasharray="0.5 0.6" />
          <rect x={-11} y={-24} width={22} height={17} rx={1.6} fill={shell} strokeWidth={DETAIL} />
          <Stitches d="M -10 -23 L 10 -23 L 10 -8 L -10 -8 Z" color="#8A9099" />
          <path d="M -9 -20 L 9 -20" stroke={INK} strokeWidth={1.1} />
          <path d="M -9 -20 L 9 -20" stroke={P9.camMetal} strokeWidth={0.45} strokeDasharray="0.5 0.6" />
          <rect x={-4} y={-40} width={8} height={4.6} rx={0.8} fill={P9.rubber} strokeWidth={DETAIL} />
          <path d="M -2.4 -37.7 L 2.4 -37.7" stroke={lining} strokeWidth={0.8} />
          <path d="M -14 -30 L 14 -30" stroke={INK} strokeWidth={0.5} opacity={0.6} />
        </g>
      )}
      {/* side compression straps with buckles */}
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 17.4} -30)`}>
          <rect x={-1.7} y={-1.3} width={3.4} height={2.6} rx={0.4} fill={P9.rubber} strokeWidth={DETAIL} />
          <rect x={-1.7} y={12.7} width={3.4} height={2.6} rx={0.4} fill={P9.rubber} strokeWidth={DETAIL} />
        </g>
      ))}
      {open && spill && (
        <g>
          {/* gear on the ground around the bag */}
          <g transform="translate(29 9) rotate(78)">
            <SpareLens kind="zoom" />
          </g>
          <g transform="translate(-27.6 6.6)">
            <SpareLens kind="prime" cap />
          </g>
          {/* a lens cap, face up */}
          <ellipse cx={-33} cy={16} rx={3.8} ry={1.5} fill={P9.rubber} strokeWidth={DETAIL} />
          <path d="M -34.6 16 L -31.4 16" stroke="#3A3C40" strokeWidth={0.6} />
          {/* a battery, a card case, a blower, a cable that got away */}
          <g transform="translate(-9 20) rotate(-12)">
            <rect x={-2.6} y={-1.8} width={5.2} height={3.6} rx={0.5} fill="#5A5D63" strokeWidth={DETAIL} />
            <path d="M -1.6 -0.6 L 1.6 -0.6" stroke="#C9F28A" strokeWidth={0.5} />
          </g>
          <g transform="translate(3.6 20.6) rotate(9)">
            <rect x={-2.2} y={-1.5} width={4.4} height={3} rx={0.4} fill="#3D7BD0" strokeWidth={DETAIL} />
            <rect x={-1.4} y={-0.8} width={2.8} height={1.6} rx={0.2} fill="#F7F5EF" strokeWidth={0.2} />
          </g>
          <g transform="translate(15 20.4) rotate(24)">
            <path d="M -3.4 0 C -3.4 -3 1 -3 1.6 -0.8 L 6 -0.4 L 6 0.4 L 1.6 0.8 C 1 3 -3.4 3 -3.4 0 Z" fill={P9.tripodLock} strokeWidth={DETAIL} />
            <path d="M -2.4 -1.2 C -1.4 -1.9 0 -1.8 0.6 -1" fill="none" stroke="#FFFFFF" strokeWidth={0.4} opacity={0.7} />
          </g>
          <path d="M 19 15 C 24 19 30 17.6 34 20.6 C 36 22 38.6 21.4 39.6 19.6" fill="none" stroke={INK} strokeWidth={1.5} />
          <path d="M 19 15 C 24 19 30 17.6 34 20.6 C 36 22 38.6 21.4 39.6 19.6" fill="none" stroke="#3A3C40" strokeWidth={0.8} />
          <rect x={39} y={18} width={2.4} height={1.6} rx={0.3} fill={P9.camMetal} strokeWidth={0.3} transform="rotate(-50 39.6 19.6)" />
        </g>
      )}
    </g>
  );
};
