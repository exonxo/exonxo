import React from 'react';
import {CONTOUR, DETAIL, INK} from '../../characters/parts/ink';
import {mix} from '../../characters/parts/color';

/**
 * Shared drawing vocabulary of the Episode 09 props. Same rules as the riders (docs/ART-V3.md):
 * a heavy contour, a lighter detail line, a hairline for stitching; ONE flat cut shadow on the side
 * away from the sun (upper right); a thin light edge on the lit side; a soft contact shadow under
 * anything that stands on the ground.
 *
 * Every prop is drawn in centimetres at its real size, y down, upright. So it can go straight into a
 * rider's rig space (also cm) or be scaled by the scene. No prop carries a brand name, a logo or
 * readable text: labels are abstract bars and shapes.
 */
export {CONTOUR, DETAIL, INK};
export const HAIR = 0.32;
export const S = {stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
/** cool cut-shadow overlay and warm highlight, as flat tones */
export const COOL = '#111A33';
export const WARM = '#FFD09A';
export const shade = (c: string, t = 0.3) => mix(c, COOL, t);
export const tint = (c: string, t = 0.3) => mix(c, '#FFFFFF', t);

/** Fixed real-world colours of the props, so they never drift between shots. */
export const P9 = {
  // cleaning kit
  cloth: '#F2C230',
  clothEdge: '#E8741C',
  sprayLiquid: '#57B8E8',
  sprayBottle: '#DCEFF6',
  sprayHead: '#F4F1EA',
  sprayTrigger: '#E23A2E',
  // camera kit
  camBody: '#232428',
  camGrip: '#34363B',
  camMetal: '#8E949B',
  lensBarrel: '#1B1C1F',
  lensRing: '#3C3F45',
  lensGlass: '#22314A',
  lensCoat: '#6C4FA8',
  lensGlint: '#9FD0FF',
  teleBarrel: '#3A3D42',
  tripod: '#26282C',
  tripodMetal: '#A7ADB4',
  tripodLock: '#E23A2E',
  rubber: '#141416',
  led: '#FFF1C9',
  ledOff: '#D8D2C2',
  reflectorSilver: '#DADFE4',
  reflectorGold: '#E3B45A',
  packShell: '#2C2F36',
  packPanel: '#3D424B',
  packLining: '#E8741C',
  packDivider: '#9AA1AA',
  gimbal: '#2A2C31',
  // tissues
  tissue: '#FBFAF6',
  tissueShade: '#DAD8D2',
  packWrap: '#7CC7C2',
  packWrapDark: '#3F9A96',
  boxCard: '#F0E6D2',
  boxPrint: '#4DA3B8',
  boxPrint2: '#F2A65A',
  // tray
  steel: '#C9CDD2',
  steelLight: '#EEF1F4',
  steelDark: '#868C93',
  bottle: '#D6E9F2',
  water: '#8FC3DD',
  bottleCap: '#2D5FA8',
  bottleLabel: '#3D7BD0',
  chaiGlass: '#E8EEF0',
  chai: '#B9773A',
  chaiFoam: '#DDAE78',
  paratha: '#E0B46A',
  parathaSpot: '#9A5A26',
  butter: '#FFE27A',
  achaar: '#C4461F',
  // luggage
  canvas: '#5A6240',
  canvasDark: '#434A30',
  leather: '#8A5A2E',
  brass: '#C9A24B',
  mat: '#4E6E8E',
  matFoam: '#8FB0CC',
  net: '#2E8B57',
  hook: '#B9BEC5',
  strap: '#E8741C',
  strap2: '#2B2D31',
} as const;

/** Soft contact shadow for a prop standing on the ground. Local: centred on the base. */
export const Contact: React.FC<{w: number; h?: number; x?: number; y?: number; opacity?: number}> = ({w, h, x = 0, y = 0, opacity = 0.26}) => (
  <g stroke="none">
    <ellipse cx={x} cy={y} rx={w / 2} ry={h ?? Math.max(0.8, w * 0.085)} fill="#000000" opacity={opacity * 0.55} />
    <ellipse cx={x} cy={y} rx={w * 0.36} ry={(h ?? Math.max(0.8, w * 0.085)) * 0.6} fill="#000000" opacity={opacity * 0.7} />
  </g>
);

/** A row of stitches along a path. */
export const Stitches: React.FC<{d: string; color: string; w?: number; opacity?: number; dash?: string}> = ({d, color, w = HAIR, opacity = 0.85, dash = '1.05 1.05'}) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="butt" opacity={opacity} />
);

/**
 * Thin curling steam, driven by `frame` only. Local: rises from the origin toward −y.
 * `h` = height in cm, `n` = number of wisps, `seed` shifts the phase so two glasses never match.
 */
export const Steam9: React.FC<{frame: number; h?: number; w?: number; n?: number; seed?: number; opacity?: number}> = ({frame, h = 9, w = 3.2, n = 2, seed = 0, opacity = 0.5}) => (
  <g fill="none" strokeLinecap="round">
    {Array.from({length: n}).map((_, i) => {
      const ph = frame * 0.07 + seed * 1.7 + i * 2.1;
      const x0 = (i - (n - 1) / 2) * w * 0.5;
      const a = Math.sin(ph) * w * 0.32;
      const b = Math.sin(ph + 1.4) * w * 0.42;
      const c = Math.sin(ph + 2.6) * w * 0.3;
      // each wisp drifts up and fades over its own 2.6 s loop
      const life = (((frame + seed * 13 + i * 31) % 78) + 78) % 78 / 78;
      const lift = life * h * 0.25;
      const d = `M ${x0} ${-lift} C ${x0 + a} ${-h * 0.3 - lift} ${x0 - b} ${-h * 0.55 - lift} ${x0 + c} ${-h - lift}`;
      const o = opacity * Math.sin(Math.PI * life) ** 0.7;
      return (
        <g key={i}>
          <path d={d} stroke="#FFFFFF" strokeWidth={w * 0.34} opacity={o * 0.45} />
          <path d={d} stroke="#FFFFFF" strokeWidth={w * 0.14} opacity={o} />
        </g>
      );
    })}
  </g>
);

/** Where a prop's origin sits: 'base' = bottom centre (standing on a table or the ground); 'grip' = where a hand closes on it. */
export type Anchor = 'base' | 'grip';
