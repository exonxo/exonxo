import React, {useId} from 'react';
import {FONTS} from '../../brand/tokens';
import {LATIF, RiderLook} from './looks';
import {cleanId} from './parts/geom';
import {CONTOUR, DETAIL, INK, RIM} from './parts/ink';
import {lightOf, mix, shadowOf} from './parts/color';
import {Limb} from './parts/Limb';
import {HelmetSide} from './parts/HelmetSide';
import {GloveSide} from './parts/GloveSide';
import {EXTRA_COLORS} from './parts/extras';

/** Bed + bedding colours (props, fixed so the bedroom shot never drifts). */
export const BED_COLORS = {
  wood: '#A27A50',
  woodDark: '#7C5A38',
  mattress: '#E7E3DA',
  sheet: '#F1EEE7',
  pillow: '#F4F2EC',
  blanket: '#4F6E8A',
  blanketStripe: '#C9B27A',
  phoneGlow: '#CFE6FF',
} as const;

/**
 * Anchors (cm). Side view, head on the LEFT, origin = floor point under the centre of the bed.
 * Floor at y = 0 (put it on the env's floor line).
 */
export const LATIF_BED = {
  length: 212, // headboard outer edge → footboard outer edge
  xMin: -106,
  xMax: 104,
  mattressTop: -54,
  headboardTop: -112,
  /** helmet centre (head on the pillow) — zoom target */
  helmet: [-76, -73] as [number, number],
  /** phone screen centre */
  phone: [-90, -82] as [number, number],
} as const;

type Props = {
  frame: number;
  look?: RiderLook;
  /** seconds per breath (default 3.4) */
  breathPeriod?: number;
  /** zZz snore marks (default true) */
  zzz?: boolean;
  /** phone screen brightness 0..1 (default 1). Spikes it to show an incoming message. */
  phoneGlow?: number;
  /** 0..1 restless stir (helmet rolls a little, blanket shifts) — e.g. when the phone buzzes */
  stir?: number;
};

/**
 * THE running joke: Latif asleep in bed IN FULL GEAR, helmet on, phone glowing in his hand on the
 * pillow, slow breathing, zZz. Self-contained bed + pillow + blanket. Returns a <g> in cm.
 */
export const LatifAsleep: React.FC<Props> = ({frame, look = LATIF, breathPeriod = 3.4, zzz = true, phoneGlow = 1, stir = 0}) => {
  const uid = cleanId(useId());
  const per = breathPeriod * 30;
  const ph = ((frame % per) + per) % per / per; // 0..1
  // inhale 0..0.45 (rise), exhale 0.45..1 (fall, a touch longer)
  const br = ph < 0.45 ? Math.sin((ph / 0.45) * (Math.PI / 2)) : Math.cos(((ph - 0.45) / 0.55) * (Math.PI / 2));
  const chest = br * 2.2;
  const sw = Math.sin(frame * 0.9) * stir;
  const helmetRot = -90 + br * 1.2 + sw * 4;
  const W = BED_COLORS;
  const j = look.jacket;
  const glow = Math.max(0, Math.min(1, phoneGlow));
  const [hx, hy] = LATIF_BED.helmet;

  // blanket top contour over the body (chest rises with breath)
  const blanketTop =
    `M -60 -66 C -58 ${-74 - chest * 0.5} -52 ${-78 - chest} -42 ${-80 - chest} C -30 ${-81.4 - chest} -18 ${-78 - chest * 0.6} -8 ${-76 - chest * 0.3} ` +
    `C 4 -74.6 14 -73 24 -71 C 34 -69.4 42 -71.6 50 -72.6 C 60 -73.4 70 -69 80 -67`;
  const blanket = `${blanketTop} C 84 -62 84 -50 86 -40 L 84 -32 C 60 -34 30 -31 0 -33 C -30 -31 -50 -34 -61 -32 C -62 -44 -62 -56 -60 -66 Z`;

  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <radialGradient id={`${uid}-glow`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor={W.phoneGlow} stopOpacity={0.75} />
          <stop offset="45%" stopColor={W.phoneGlow} stopOpacity={0.25} />
          <stop offset="100%" stopColor={W.phoneGlow} stopOpacity={0} />
        </radialGradient>
        <clipPath id={`${uid}-bl`}>
          <path d={blanket} />
        </clipPath>
      </defs>
      {/* floor shadow */}
      <ellipse cx={0} cy={0.6} rx={112} ry={4} fill="#000" opacity={0.22} />
      {/* headboard */}
      <path d="M -106 -2 L -106 -104 C -106 -110 -103 -112 -99 -112 L -96 -112 C -93 -112 -92 -110 -92 -106 L -92 -2 Z" fill={W.wood} stroke={INK} strokeWidth={CONTOUR} />
      <path d="M -106 -104 C -106 -110 -103 -112 -99 -112 L -97 -112 L -101 -2 L -106 -2 Z" fill={W.woodDark} />
      <path d="M -94 -108 L -94 -6" stroke={lightOf(W.wood, 0.25)} strokeWidth={0.8} />
      {/* frame rail + legs */}
      <rect x={-94} y={-40} width={194} height={16} rx={1.5} fill={W.wood} stroke={INK} strokeWidth={CONTOUR} />
      <rect x={-94} y={-30} width={194} height={6} fill={W.woodDark} />
      <path d="M -92 -38.6 L 98 -38.6" stroke={lightOf(W.wood, 0.25)} strokeWidth={0.8} />
      {[-88, 92].map((x) => (
        <rect key={x} x={x - 3} y={-25} width={6} height={25} fill={W.woodDark} stroke={INK} strokeWidth={CONTOUR} />
      ))}
      {/* mattress + sheet */}
      <rect x={-94} y={-56} width={190} height={17} rx={4} fill={W.mattress} stroke={INK} strokeWidth={CONTOUR} />
      <path d="M -92 -54.4 L 94 -54.4" stroke="#FFFFFF" strokeWidth={1.2} opacity={0.8} />
      <path d="M -94 -46 L 96 -46" stroke={shadowOf(W.mattress)} strokeWidth={0.6} opacity={0.6} />
      {/* pillow */}
      <path d="M -94 -56 C -97 -64 -94 -72 -86 -73 C -76 -74.6 -64 -74 -56 -71 C -51 -68 -51 -60 -54 -56 Z" fill={W.pillow} stroke={INK} strokeWidth={CONTOUR} />
      <path d="M -94 -56 C -96 -62 -95 -67 -91 -70 C -86 -64 -74 -60 -54 -57.4 L -54 -56 Z" fill={shadowOf(W.pillow)} opacity={0.5} />
      {/* hoodie hood bunched under the helmet + khaki jacket shoulder */}
      <path d="M -66 -60 C -70 -66 -66 -74 -58 -75 C -52 -76 -48 -70 -50 -62 Z" fill={EXTRA_COLORS.hoodie} stroke={INK} strokeWidth={CONTOUR} />
      <path d="M -62 -58 C -64 -70 -56 -80 -44 -81 C -36 -81.6 -32 -74 -34 -62 L -36 -56 L -60 -56 Z" fill={j.base} stroke={INK} strokeWidth={CONTOUR} />
      <path d="M -60 -66 C -58 -74 -52 -78 -46 -79" fill="none" stroke={j.trim} strokeWidth={2.2} />
      {/* footboard (low) */}
      <path d="M 96 -2 L 96 -60 C 96 -64 98 -66 101 -66 C 104 -66 106 -64 106 -60 L 106 -2 Z" fill={W.wood} stroke={INK} strokeWidth={CONTOUR} />
      <path d="M 96 -60 C 96 -64 98 -66 100 -66 L 99 -2 L 96 -2 Z" fill={W.woodDark} />
      {/* feet poking out of the blanket: jeans + brown riding shoes, toes to the ceiling */}
      {[1, 0].map((near) => {
        const ox = near ? 0 : 3.4;
        const oy = near ? 0 : -2.6;
        const b = near ? look.boots.base : shadowOf(look.boots.base);
        return (
          <g key={near} transform={`translate(${ox} ${oy}) rotate(${sw * 3} 88 -60)`}>
            <Limb pts={[[74, -62], [86, -62]]} w={11} fill={near ? look.pants : shadowOf(look.pants)} />
            <path d="M 84 -67 L 84 -56 C 88 -53 93 -54 95.4 -57 L 95.4 -79 C 95.4 -84 91 -86 87 -83.4 C 84 -80 83 -73 84 -67 Z" fill={b} stroke={INK} strokeWidth={CONTOUR} />
            <path d="M 95.4 -57 L 97.6 -57.4 L 97.6 -80 C 97.6 -84 95.4 -86 93 -85.8 C 94.8 -84.4 95.4 -82 95.4 -79 Z" fill={look.boots.accent} stroke={INK} strokeWidth={DETAIL} />
            <path d="M 85 -70 C 88 -72 90 -76 90.6 -80" fill="none" stroke={INK} strokeWidth={DETAIL} />
            {near ? <path d="M 87.6 -83.2 C 90 -84.6 92.6 -84.6 94.4 -82.6" fill="none" stroke={RIM} strokeWidth={0.6} opacity={0.6} /> : null}
          </g>
        );
      })}
      {/* blanket (draped over the near side of the mattress), with a woven stripe */}
      <path d={blanket} fill={W.blanket} stroke={INK} strokeWidth={CONTOUR} />
      <g clipPath={`url(#${uid}-bl)`}>
        <path d="M -70 -48 C -40 -50 0 -47 40 -49 C 60 -50 80 -48 92 -49" fill="none" stroke={W.blanketStripe} strokeWidth={2.4} />
        <path d="M -70 -43 C -40 -45 0 -42 40 -44 C 60 -45 80 -43 92 -44" fill="none" stroke={W.blanketStripe} strokeWidth={0.9} />
        {/* folds */}
        <path d={`M -40 ${-79 - chest} C -36 -66 -34 -50 -36 -34 M 12 -73 C 14 -60 12 -46 14 -33 M 48 -72 C 52 -60 50 -46 54 -33`} fill="none" stroke={shadowOf(W.blanket)} strokeWidth={1.6} />
        {/* shadow under the top edge (key from upper right) */}
        <path d={`${blanketTop} L 80 -60 C 60 -66 40 -64 24 -64 C 4 -67 -20 -70 -60 -58 Z`} fill={lightOf(W.blanket, 0.12)} opacity={0.7} />
        <path d="M -61 -32 C -50 -34 -30 -31 0 -33 C 30 -31 60 -34 84 -32 L 84 -38 C 60 -40 30 -37 0 -39 C -30 -37 -50 -40 -61 -38 Z" fill={shadowOf(W.blanket)} opacity={0.6} />
      </g>
      {/* the helmet, ON, face up, resting on the pillow */}
      <g transform={`translate(${hx} ${hy}) rotate(${helmetRot})`}>
        <HelmetSide look={look} />
        {/* screen light on the crown/visor */}
        <ellipse cx={2} cy={-12} rx={9} ry={5} fill={W.phoneGlow} opacity={0.22 * glow} />
      </g>
      {/* near arm flung up beside the head: elbow on the pillow's edge, hand + phone on the pillow by the crown */}
      <g>
        <Limb pts={[[-54, -66], [-80, -58.6], [-92, -72]]} w={[10.4, 9.2]} fill={j.base} />
        <path d="M -58 -68.4 L -78 -62" stroke={j.panel} strokeWidth={3} strokeLinecap="round" />
        <ellipse cx={-80} cy={-58.6} rx={5} ry={4.6} fill={j.trim} stroke={INK} strokeWidth={CONTOUR} />
        <g transform="translate(-95.6 -76.4) rotate(-130)">
          <GloveSide look={look} />
        </g>
      </g>
      {/* phone in the hand on the pillow, screen up, glowing */}
      <g transform={`translate(${LATIF_BED.phone[0]} ${LATIF_BED.phone[1]}) rotate(8)`}>
        <ellipse cx={2} cy={-8} rx={15 + 4 * glow} ry={12 + 3 * glow} fill={`url(#${uid}-glow)`} opacity={0.35 + 0.65 * glow} />
        <rect x={-7.4} y={-1.8} width={14.8} height={3.2} rx={1.2} fill="#1C1D21" stroke={INK} strokeWidth={CONTOUR} />
        <path d="M -6.4 -1.9 L 6.4 -1.9" stroke={mix(W.phoneGlow, '#FFFFFF', 0.5)} strokeWidth={1.1 + 0.4 * glow} opacity={0.5 + 0.5 * glow} />
      </g>
      {zzz && <Zzz frame={frame} per={per} x={hx + 12} y={hy - 18} />}
    </g>
  );
};

/** Rising zZz marks, one set per exhale. Clean (no comic outline): off-white with a soft dark edge. */
const Zzz: React.FC<{frame: number; per: number; x: number; y: number}> = ({frame, per, x, y}) => {
  const marks: React.ReactNode[] = [];
  for (let k = -2; k <= 0; k++) {
    const cyc = Math.floor(frame / per) + k;
    const t0 = cyc * per + per * 0.45; // starts on the exhale
    for (let i = 0; i < 3; i++) {
      const t = (frame - t0 - i * 9) / 60; // each letter lives 2 s
      if (t < 0 || t > 1) continue;
      const a = t < 0.15 ? t / 0.15 : 1 - Math.max(0, (t - 0.55) / 0.45);
      const size = (6 + i * 2.4) * (0.7 + 0.3 * t);
      const px = x + i * 6 + t * 14 + Math.sin(t * 6 + i) * 1.6;
      const py = y - i * 7 - t * 22;
      marks.push(
        <text
          key={`${cyc}-${i}`}
          x={px}
          y={py}
          fontFamily={FONTS.headline}
          fontWeight={900}
          fontSize={size}
          fill="#F5F3EE"
          stroke="#0D0D0D"
          strokeWidth={0.7}
          strokeOpacity={0.55}
          paintOrder="stroke"
          opacity={a}
          transform={`rotate(-12 ${px} ${py})`}
        >
          {i === 2 ? 'Z' : 'z'}
        </text>,
      );
    }
  }
  return <g>{marks}</g>;
};
