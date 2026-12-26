import React, {useId} from 'react';
import {cleanId} from '../../../components/characters/parts/geom';
import {INTERCOM_C} from '../../../components/characters/v3/HelmetFrontV3';
import {IntercomSide} from '../../../components/characters/v3ride/HelmetSideV3';

/**
 * Ep12: the helmet intercom as an object of its own, drawn large. Three plainly different, generic shapes that copy no
 * real product and carry no lettering: 0 = an upright slab, 1 = a round pod, 2 = a wedge. The unit on the riders'
 * helmets is the accessory 'intercom' / 'intercom-on' (HelmetFrontV3, HelmetSideV3, RearV3, TopV3).
 */
export {INTERCOM_C, IntercomSide};
export {IntercomFront} from '../../../components/characters/v3/HelmetFrontV3';

const INK = '#0C0D0F';
const SHAPE = [
  // slab: 150 × 236, corners soft
  'M -44 -118 H 44 C 66 -118 78 -106 78 -84 V 80 C 78 104 64 118 42 118 H -42 C -64 118 -78 104 -78 80 V -84 C -78 -106 -66 -118 -44 -118 Z',
  // pod: a disc, slightly flattened at the clip
  'M 0 -112 C 64 -112 112 -64 112 0 C 112 64 64 112 0 112 C -64 112 -112 64 -112 0 C -112 -64 -64 -112 0 -112 Z',
  // wedge: tall at the back, thin at the front
  'M -118 -66 C -116 -92 -98 -104 -74 -100 L 96 -44 C 122 -34 134 -14 132 10 C 130 34 116 48 92 54 L -78 92 C -104 98 -120 84 -122 58 Z',
];
/** half height of each shape above and below its middle, for standing it on a floor: y of the floor = y + FOOT * s */
export const UNIT_FOOT = [118, 112, 95];
type UnitProps = {variant: 0 | 1 | 2; /** 0..1 the status light, off to on */ on?: number; x?: number; y?: number; s?: number; rot?: number; /** default true: the short microphone cable at the lower edge */ cable?: boolean};
/** Origin = the middle of the unit; at s = 1 it is about 230 units high (variant 2: 190) and 160 to 250 wide. */
export const IntercomUnit: React.FC<UnitProps> = ({variant, on = 0, x = 0, y = 0, s = 1, rot = 0, cable = true}) => {
  const uid = cleanId(useId());
  const d = SHAPE[variant];
  const k = Math.max(0, Math.min(1, on));
  const dial = ([[0, 34, 40], [0, 0, 58], [-58, 2, 42]] as const)[variant];
  const led = ([[0, -76], [0, -84], [52, 2]] as const)[variant];
  const mic = ([['M 40 104 C 62 150 118 150 152 112', 160, 104], ['M 62 92 C 92 132 140 126 164 88', 171, 79], ['M 84 50 C 96 104 148 118 180 84', 188, 76]] as const)[variant];
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`} strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={`${uid}-b`} x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor="#4A505A" />
          <stop offset="0.42" stopColor="#2B2F36" />
          <stop offset="1" stopColor="#15171A" />
        </linearGradient>
        <linearGradient id={`${uid}-d`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6B727D" />
          <stop offset="1" stopColor="#2A2E35" />
        </linearGradient>
        <radialGradient id={`${uid}-g`}>
          <stop offset="0" stopColor={INTERCOM_C.on} stopOpacity={0.75} />
          <stop offset="1" stopColor={INTERCOM_C.on} stopOpacity={0} />
        </radialGradient>
        <clipPath id={`${uid}-c`}><path d={d} /></clipPath>
      </defs>
      {cable && (
        <g fill="none">
          <path d={mic[0]} stroke={INK} strokeWidth={17} />
          <path d={mic[0]} stroke="#5A616C" strokeWidth={8} />
          <path d={mic[0]} stroke="#9AA2AE" strokeWidth={2.4} transform="translate(-1.5 -2)" />
          <ellipse cx={mic[1]} cy={mic[2]} rx={20} ry={15} fill={INTERCOM_C.foam} stroke="#7B838F" strokeWidth={3} transform={`rotate(-42 ${mic[1]} ${mic[2]})`} />
        </g>
      )}
      {/* the thickness: the same outline, moved down and back */}
      <path d={d} transform="translate(9 11)" fill="#0B0C0E" stroke={INK} strokeWidth={9} />
      <path d={d} fill={`url(#${uid}-b)`} stroke={INK} strokeWidth={7} />
      <g clipPath={`url(#${uid}-c)`} fill="none">
        <path d={d} stroke={INTERCOM_C.lit} strokeWidth={11} opacity={0.85} />
        <path d={d} stroke="#1B1E23" strokeWidth={13} transform="translate(-5 -7)" />
        {variant === 0 && <path d="M -46 92 H 46 M -46 -40 H 46" stroke="#14161A" strokeWidth={5} />}
        {variant === 2 && <path d="M 4 -56 L 4 62 M 22 -50 L 22 58" stroke="#14161A" strokeWidth={5} />}
      </g>
      {/* the one dial */}
      <circle cx={dial[0]} cy={dial[1]} r={dial[2]} fill="#101216" stroke={INK} strokeWidth={4} />
      <circle cx={dial[0]} cy={dial[1]} r={dial[2] - 7} fill={`url(#${uid}-d)`} />
      {Array.from({length: 24}, (_, i) => {
        const a = (i * Math.PI) / 12, r0 = dial[2] - 12, r1 = dial[2] - 6;
        return <path key={i} d={`M ${(dial[0] + Math.cos(a) * r0).toFixed(1)} ${(dial[1] + Math.sin(a) * r0).toFixed(1)} L ${(dial[0] + Math.cos(a) * r1).toFixed(1)} ${(dial[1] + Math.sin(a) * r1).toFixed(1)}`} stroke="#14161A" strokeWidth={3} />;
      })}
      <circle cx={dial[0]} cy={dial[1]} r={dial[2] - 19} fill="#343941" stroke="#14161A" strokeWidth={3} />
      <path d={`M ${dial[0] - (dial[2] - 25)} ${dial[1] - 2} A ${dial[2] - 25} ${dial[2] - 25} 0 0 1 ${dial[0] + 3} ${dial[1] - (dial[2] - 25)}`} fill="none" stroke="#A9B1BC" strokeWidth={3.5} />
      {/* status light */}
      {k > 0 && <circle cx={led[0]} cy={led[1]} r={48} fill={`url(#${uid}-g)`} opacity={k} />}
      <circle cx={led[0]} cy={led[1]} r={10} fill={INTERCOM_C.off} stroke={INK} strokeWidth={3} />
      {k > 0 && <g opacity={k}><circle cx={led[0]} cy={led[1]} r={9} fill={INTERCOM_C.on} /><circle cx={led[0] - 2} cy={led[1] - 3} r={3.4} fill="#E4FFF1" /></g>}
    </g>
  );
};
