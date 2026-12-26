import React from 'react';

/**
 * Photo-shoot clutter for the viewpoint (Ep09): far more equipment than one picture of one bike needs.
 * Every prop is in cm with its foot on the ground at (0,0), like the bikes and riders, so place it with
 * <Place x y s> and VIEWPOINT.scaleAt(y). Generic shapes only: no maker's marks. The tripod with a camera is
 * `Tripod` in ./ScenicStop.
 */
const DARK = '#23262B', MID = '#3A3F47', LITE = '#59606A', EDGE = '#8A929C';
const Feet: React.FC<{w: number; top: number}> = ({w, top}) => (
  <g>
    <ellipse cx={0} cy={1.5} rx={w * 1.1} ry={4} fill="#2B2440" opacity={0.22} />
    <path d={`M 0 ${top} L ${-w} 0 M 0 ${top} L ${w * 0.9} 0 M 0 ${top} L ${w * 0.16} -1.5`} stroke={DARK} strokeWidth={3} strokeLinecap="round" fill="none" />
    <path d={`M 0 ${top} L ${-w * 0.5} ${top * 0.5} M 0 ${top} L ${w * 0.45} ${top * 0.5}`} stroke={LITE} strokeWidth={4.4} strokeLinecap="round" fill="none" />
  </g>
);

/** Light stand with a square softbox, about 2.2 m. `face` = which way the lit side points (-1 left, 1 right). */
export const LightStand: React.FC<{face?: -1 | 1; on?: boolean}> = ({face = 1, on = true}) => (
  <g>
    <Feet w={44} top={-62} />
    <rect x={-2.2} y={-196} width={4.4} height={136} fill={MID} />
    <rect x={-3.2} y={-128} width={6.4} height={7} rx={2} fill={DARK} />
    <g transform={`translate(0 -204) scale(${face} 1)`}>
      <rect x={-9} y={-8} width={16} height={16} rx={3} fill={DARK} />
      {/* the box seen three-quarters on: dark shell, pale diffuser */}
      <path d="M -6 -12 L 22 -46 L 22 46 L -6 12 Z" fill={DARK} />
      <path d="M 22 -46 L 42 -40 L 42 40 L 22 46 Z" fill={on ? '#FFF6DC' : '#D9D9D4'} />
      <path d="M 22 -46 L 42 -40 L 42 -32 L 22 -37 Z" fill="#FFFFFF" opacity={0.6} />
      <path d="M 22 -46 L 42 -40 L 42 40 L 22 46 Z" fill="none" stroke={MID} strokeWidth={2} />
      <path d="M -6 -12 L 22 -46 M -6 12 L 22 46" stroke={LITE} strokeWidth={1.4} />
      {on ? <path d="M 42 -40 L 96 -70 L 96 70 L 42 40 Z" fill="#FFF3CC" opacity={0.16} /> : null}
    </g>
  </g>
);

/** Round folding reflector on a short stand, gold side out, about 1.6 m. */
export const Reflector: React.FC<{face?: -1 | 1}> = ({face = -1}) => (
  <g>
    <Feet w={36} top={-48} />
    <rect x={-2} y={-104} width={4} height={58} fill={MID} />
    <g transform={`translate(0 -112) scale(${face} 1) rotate(-12)`}>
      <ellipse cx={0} cy={0} rx={24} ry={50} fill={DARK} />
      <ellipse cx={2.4} cy={0} rx={21} ry={46} fill="#E8B64A" />
      <ellipse cx={7} cy={-14} rx={9} ry={24} fill="#FFE6A0" opacity={0.85} />
      <ellipse cx={-4} cy={18} rx={8} ry={18} fill="#B98524" opacity={0.5} />
    </g>
  </g>
);

/** Hard equipment case, 62 x 30 cm; `open` shows foam and two lenses. */
export const GearCase: React.FC<{open?: boolean; w?: number}> = ({open, w = 62}) => (
  <g>
    <ellipse cx={-3} cy={1.5} rx={w * 0.62} ry={4.5} fill="#2B2440" opacity={0.24} />
    <rect x={-w / 2} y={-30} width={w} height={30} rx={4} fill={MID} />
    <rect x={-w / 2} y={-30} width={w} height={6} rx={3} fill={LITE} />
    <rect x={-w / 2} y={-8} width={w} height={8} rx={3} fill={DARK} />
    {[-0.3, 0.3].map((k) => <rect key={k} x={k * w - 4} y={-27} width={8} height={9} rx={1.5} fill={EDGE} />)}
    {[-0.36, -0.12, 0.12, 0.36].map((k) => <rect key={k} x={k * w - 0.8} y={-21} width={1.6} height={13} fill={DARK} opacity={0.6} />)}
    {open ? (
      <g>
        <path d={`M ${-w / 2} -30 L ${-w / 2 + 5} -66 L ${w / 2 + 5} -66 L ${w / 2} -30 Z`} fill={DARK} />
        <path d={`M ${-w / 2 + 4} -33 L ${-w / 2 + 8} -62 L ${w / 2 + 1} -62 L ${w / 2 - 3} -33 Z`} fill="#4B5058" />
        <rect x={-w / 2 + 3} y={-34} width={w - 6} height={5} fill="#16181B" />
        <rect x={-w / 2 + 9} y={-40} width={12} height={9} rx={2} fill="#16181B" /><rect x={-w / 2 + 26} y={-43} width={10} height={12} rx={2} fill="#16181B" />
        <rect x={-w / 2 + 9} y={-40} width={12} height={2.4} rx={1} fill="#D8352A" />
      </g>
    ) : <rect x={-9} y={-36} width={18} height={7} rx={3.5} fill="none" stroke={DARK} strokeWidth={3} />}
  </g>
);

/** Camera backpack standing on the ground, 50 cm tall. */
export const CameraBag: React.FC = () => (
  <g>
    <ellipse cx={-3} cy={1.5} rx={22} ry={4} fill="#2B2440" opacity={0.24} />
    <path d="M -17 0 L -18 -36 Q -18 -50 0 -50 Q 18 -50 18 -36 L 17 0 Z" fill={MID} />
    <path d="M -18 -36 Q -18 -50 0 -50 L 0 0 L -17 0 Z" fill={DARK} opacity={0.5} />
    <rect x={-12} y={-26} width={24} height={18} rx={3} fill={DARK} />
    <rect x={-12} y={-26} width={24} height={3} rx={1.5} fill={LITE} />
    <path d="M -6 -50 Q 0 -60 6 -50" stroke={DARK} strokeWidth={3} fill="none" />
    <rect x={8} y={-41} width={6} height={3} rx={1} fill="#D8352A" />
  </g>
);

/** Small camera drone sitting on its closed case. */
export const DroneOnCase: React.FC<{frame?: number; spin?: boolean}> = ({frame = 0, spin}) => (
  <g>
    <GearCase w={54} />
    <g transform="translate(0 -31)">
      <path d="M -24 -12 L 24 -12" stroke={LITE} strokeWidth={3} strokeLinecap="round" />
      <rect x={-10} y={-17} width={20} height={10} rx={4} fill="#E9EAEC" />
      <rect x={-10} y={-17} width={20} height={3.4} rx={1.7} fill="#FFFFFF" />
      <circle cx={0} cy={-6.5} r={3.4} fill={DARK} /><circle cx={0.8} cy={-7.2} r={1.1} fill="#9FC4E6" />
      <path d="M -22 -12 L -24 0 M 22 -12 L 24 0" stroke={LITE} strokeWidth={2} strokeLinecap="round" />
      {[-24, 24].map((x, i) => (
        <g key={x}>
          <rect x={x - 2} y={-17} width={4} height={5} rx={1} fill={DARK} />
          <ellipse cx={x} cy={-18.5} rx={spin ? 13 : 12 * Math.abs(Math.cos(frame * 0.02 + i)) + 1} ry={1.2} fill={DARK} opacity={spin ? 0.35 : 0.9} />
        </g>
      ))}
    </g>
  </g>
);

/** Camera slider: a 1.3 m rail on two low stands with a small camera on its carriage. `at` 0..1 = where the carriage is. */
export const Slider: React.FC<{at?: number}> = ({at = 0.4}) => (
  <g>
    <ellipse cx={-4} cy={1.5} rx={74} ry={4} fill="#2B2440" opacity={0.2} />
    {[-54, 54].map((x) => <path key={x} d={`M ${x} -40 L ${x - 12} 0 M ${x} -40 L ${x + 12} 0`} stroke={DARK} strokeWidth={2.6} strokeLinecap="round" />)}
    <rect x={-66} y={-44} width={132} height={5} rx={2} fill={EDGE} /><rect x={-66} y={-41} width={132} height={2} fill={MID} />
    <g transform={`translate(${-56 + at * 112} -44)`}>
      <rect x={-8} y={-5} width={16} height={5} rx={1.5} fill={DARK} />
      <rect x={-11} y={-19} width={22} height={14} rx={3} fill="#1E2025" />
      <rect x={-19} y={-17} width={9} height={10} rx={2.5} fill={MID} /><circle cx={-21} cy={-12} r={4} fill="#3A4A5C" />
      <circle cx={6} cy={-15} r={1.4} fill="#FF3B2A" />
    </g>
  </g>
);

/** Three-step folding ladder, 80 cm: the photographer's "high angle". */
export const StepLadder: React.FC = () => (
  <g>
    <ellipse cx={-4} cy={1.5} rx={40} ry={4.5} fill="#2B2440" opacity={0.22} />
    <path d="M 8 -80 L 34 0" stroke="#8D969E" strokeWidth={4} strokeLinecap="round" />
    <path d="M -2 -80 L -28 0 M 8 -80 L -14 0" stroke="#C9CFD4" strokeWidth={4.4} strokeLinecap="round" />
    {[0.28, 0.56, 0.84].map((t) => <rect key={t} x={-2 - 26 * t - 3} y={-80 + 80 * t - 3} width={22} height={5} rx={1.5} fill="#E8B64A" />)}
    <rect x={-8} y={-86} width={22} height={7} rx={2} fill="#D8352A" />
  </g>
);
