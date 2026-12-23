import React from 'react';
import {PRIYA_NEON} from '../../characters/looks';
import {CONTOUR, DETAIL, INK} from '../../characters/parts/ink';
import {lightOf, mix} from '../../characters/parts/color';

/**
 * Episode 9: Priya's slim hydration pack as a prop (she takes it off and holds it out in the last scene) and as
 * the pack on her back in the rear views. Units cm, origin = centre of the bag, body about 21 wide and 38 tall.
 *
 *  - `view="face"`    the outside of the bag: what you see from behind when she wears it
 *  - `view="harness"` the side that sits on her back: mesh panel, both shoulder straps, sternum strap
 *  - `straps`         face view only: draw the two shoulder straps hanging loose behind the bag (off the body)
 *  - `hose`           'hang' = hose and bite valve hang down beside the bag, 'none' = the wearer's rig draws it
 *  - `neon`           the one accent colour (same token as her helmet and gloves)
 *
 * No lettering and no maker's mark anywhere. Deterministic: nothing here moves by itself.
 */
export type HydrationPackProps = {neon?: string; view?: 'face' | 'harness'; straps?: boolean; hose?: 'hang' | 'none'; tone?: (c: string) => string};

export const PACK_BLACK = '#17181C';
export const PACK_HOSE = '#7FA9C9';
const WEB = '#2B2D32';
const BUCKLE = '#50545B';
const REFLECT = '#DDE2E7';
const S = {strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const, stroke: INK};

const BODY = 'M -7.6 -19 C -10 -19 -10.4 -15.6 -10.5 -11 L -10.8 10 C -10.8 15.6 -8 19 0 19 C 8 19 10.8 15.6 10.8 10 L 10.5 -11 C 10.4 -15.6 10 -19 7.6 -19 Z';

const Web: React.FC<{d: string; w?: number; fill?: string}> = ({d, w = 1.5, fill = WEB}) => (
  <>
    <path d={d} fill="none" stroke={INK} strokeWidth={w + 1.1} />
    <path d={d} fill="none" stroke={fill} strokeWidth={w} />
  </>
);

const Teeth: React.FC<{d: string}> = ({d}) => (
  <>
    <path d={d} fill="none" stroke={INK} strokeWidth={1.5} />
    <path d={d} fill="none" stroke="#9EA3A9" strokeWidth={0.55} strokeDasharray="0.45 0.5" strokeLinecap="butt" />
  </>
);

/** A zip pull with a short cord and a neon heat-shrink tip. */
const Pull: React.FC<{x: number; y: number; a?: number; neon: string}> = ({x, y, a = 0, neon}) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <rect x={-0.8} y={-0.7} width={1.6} height={1.6} rx={0.3} fill="#B9BEC5" strokeWidth={0.25} />
    <path d="M 0 0.9 L 0 2.4" stroke={INK} strokeWidth={1} />
    <path d="M 0 2 L 0 3.8" stroke={neon} strokeWidth={0.9} strokeLinecap="butt" />
  </g>
);

/** The hose with its bite valve, hanging: used by the prop; riders draw their own routed hose. */
export const PackHose: React.FC<{d: string; end: [number, number]; a?: number; neon: string}> = ({d, end, a = 0, neon}) => (
  <g {...S}>
    <path d={d} fill="none" strokeWidth={2.1} />
    <path d={d} fill="none" stroke={PACK_HOSE} strokeWidth={1.15} />
    <g transform={`translate(${end[0]} ${end[1]}) rotate(${a})`}>
      <rect x={-1.5} y={-0.6} width={3} height={2.4} rx={0.5} fill="#3D4046" strokeWidth={0.3} />
      <path d="M -1.7 1.6 L 1.7 1.6 L 1.4 5 C 0.6 5.8 -0.6 5.8 -1.4 5 Z" fill={neon} strokeWidth={0.4} />
      <path d="M -0.8 5.3 L 0.8 5.3" stroke={INK} strokeWidth={0.35} />
      <path d="M 0.8 2.2 L 0.7 4.4" stroke="#FFFFFF" strokeWidth={0.3} opacity={0.7} />
    </g>
  </g>
);

export const HydrationPack: React.FC<HydrationPackProps> = ({neon = PRIYA_NEON, view = 'face', straps = false, hose = 'hang', tone = (c) => c}) => {
  const base = tone(PACK_BLACK);
  const hi = lightOf(base, 0.09);
  const sh = mix(base, '#000', 0.4);
  const nn = tone(neon);
  if (view === 'harness') {
    return (
      <g {...S}>
        {/* haul loop */}
        <Web d="M -2.6 -18.6 C -3.4 -23 3.4 -23 2.6 -18.6" w={1.3} />
        <path d={BODY} fill={base} strokeWidth={CONTOUR * 1.3} />
        {/* back panel: two padded mesh pads with an air channel between */}
        {[-1, 1].map((s) => (
          <g key={s}>
            <path d={`M ${s * 1.4} -15 L ${s * 8.2} -15 C ${s * 9} -15 ${s * 9.2} -14 ${s * 9.2} -12 L ${s * 9.4} 12 C ${s * 9.4} 15 ${s * 8} 16.4 ${s * 5} 16.4 L ${s * 1.4} 16.4 Z`} fill={lightOf(base, 0.14)} strokeWidth={DETAIL} />
            {Array.from({length: 13}).map((_, i) => (
              <path key={i} d={`M ${s * 2.2} ${-13.4 + i * 2.3} L ${s * 8.6} ${-13.4 + i * 2.3}`} stroke={INK} strokeWidth={0.3} strokeDasharray="0.5 0.9" opacity={0.6} />
            ))}
          </g>
        ))}
        {/* shoulder straps: padded, neon edge, down to the ladder locks at the bottom corners */}
        {[-1, 1].map((s) => {
          const d = `M ${s * 4.6} -17.6 C ${s * 6} -8 ${s * 7.6} 2 ${s * 8.4} 9`;
          return (
            <g key={'s' + s}>
              <path d={d} fill="none" strokeWidth={5.6} />
              <path d={d} fill="none" stroke={hi} strokeWidth={4} />
              <path d={`M ${s * 6.6} -17 C ${s * 8} -8 ${s * 9.6} 2 ${s * 10.3} 8.6`} fill="none" stroke={nn} strokeWidth={0.75} />
              <rect x={s * 6.2 - 1.7} y={-9.4} width={3.4} height={1.5} rx={0.3} fill={REFLECT} strokeWidth={0.3} transform={`rotate(${s * 8} ${s * 6.2} -8.6)`} />
              <rect x={s * 8.4 - 2.3} y={8.6} width={4.6} height={2.6} rx={0.5} fill={BUCKLE} strokeWidth={0.35} />
              <Web d={`M ${s * 8.6} 11.4 C ${s * 9.4} 13.6 ${s * 9.8} 15 ${s * 9.4} 17`} w={1.2} />
            </g>
          );
        })}
        {/* sternum strap, clipped */}
        <Web d="M -6.4 -5.4 L 6.4 -5.4" />
        <rect x={-2.7} y={-7.2} width={5.4} height={3.6} rx={0.7} fill="#3D4046" strokeWidth={0.4} />
        <path d="M -0.2 -7.2 L -0.2 -3.6 M 1 -6.4 L 2 -5.4 L 1 -4.4" fill="none" strokeWidth={0.35} />
        {hose === 'hang' && <PackHose d="M -5.6 -18.4 C -8 -24 -14 -20 -13.6 -12 C -13.2 -6 -12.4 -2 -12.8 3" end={[-12.8, 3]} a={4} neon={nn} />}
      </g>
    );
  }
  return (
    <g {...S}>
      {/* shoulder straps hanging loose behind the bag */}
      {straps &&
        [-1, 1].map((s) => {
          const d = `M ${s * 5} -17.6 C ${s * 13} -22 ${s * 17.6} -6 ${s * 15.4} 6 C ${s * 14.4} 11 ${s * 12} 14 ${s * 9.4} 15.4`;
          return (
            <g key={s}>
              <path d={d} fill="none" strokeWidth={4.6} />
              <path d={d} fill="none" stroke={mix(hi, '#000', 0.25)} strokeWidth={3.2} />
              <path d={`M ${s * 6.4} -19.6 C ${s * 14.4} -23 ${s * 19.2} -6 ${s * 17} 6`} fill="none" stroke={mix(nn, '#000', 0.2)} strokeWidth={0.6} />
            </g>
          );
        })}
      {/* haul loop */}
      <Web d="M -2.6 -18.6 C -3.4 -23 3.4 -23 2.6 -18.6" w={1.3} />
      <path d="M -1.8 -21.4 L 1.8 -21.4" stroke={lightOf(WEB, 0.3)} strokeWidth={0.3} strokeDasharray="0.5 0.5" />
      <path d={BODY} fill={base} strokeWidth={CONTOUR * 1.4} />
      {/* form: cool shadow down the left edge and across the bottom */}
      <path d="M -10.5 -11 L -10.8 10 C -10.8 15.6 -8 19 0 19 C -5 17.6 -7 14 -7 9 L -6.8 -12 C -6.8 -16 -7 -19 -7.6 -19 C -10 -19 -10.4 -15.6 -10.5 -11 Z" fill={sh} opacity={0.55} stroke="none" />
      {/* the face panel, a tone lighter, edged in neon piping */}
      <path d="M -5.6 -16 C -7.6 -16 -8 -13.6 -8 -10.6 L -8.2 9.6 C -8.2 13.8 -6 16.2 0 16.2 C 6 16.2 8.2 13.8 8.2 9.6 L 8 -10.6 C 8 -13.6 7.6 -16 5.6 -16 Z" fill={hi} strokeWidth={DETAIL} />
      <path d="M -5.6 -16 C -7.6 -16 -8 -13.6 -8 -10.6 L -8.2 9.6 C -8.2 13.8 -6 16.2 0 16.2 C 6 16.2 8.2 13.8 8.2 9.6 L 8 -10.6 C 8 -13.6 7.6 -16 5.6 -16 Z" fill="none" stroke={nn} strokeWidth={0.7} />
      {/* reservoir compartment: the zip runs up one side, over the top and down the other; two pulls */}
      <Teeth d="M -6 -3.4 L -5.8 -10.6 C -5.6 -13.4 -4.6 -14 -3 -14 L 3 -14 C 4.6 -14 5.6 -13.4 5.8 -10.6 L 6 -3.4" />
      <Pull x={-6} y={-3.6} neon={nn} />
      <Pull x={3.2} y={-14} a={-70} neon={nn} />
      {/* neon chevron panel between the zip and the pocket */}
      <path d="M -5 -9.6 L 0 -6.6 L 5 -9.6 L 5 -6.6 L 0 -3.6 L -5 -6.6 Z" fill={nn} strokeWidth={DETAIL} />
      <path d="M -5 -6.6 L 0 -3.6 L 5 -6.6" fill="none" stroke={mix(nn, '#000', 0.35)} strokeWidth={0.4} opacity={0.6} />
      {/* stash pocket low on the face: curved top zip, bellows fold, stitched edge */}
      <path d="M -6.6 0.6 C -3 -1 3 -1 6.6 0.6 L 6.8 10 C 6.8 13.4 5 14.8 0 14.8 C -5 14.8 -6.8 13.4 -6.8 10 Z" fill={lightOf(base, 0.04)} strokeWidth={DETAIL} />
      <Teeth d="M -5.6 1.4 C -2.6 0.2 2.6 0.2 5.6 1.4" />
      <Pull x={5.4} y={1.5} a={-20} neon={nn} />
      <path d="M -5.8 3.4 L -5.9 10 C -5.9 12.6 -4.4 13.8 0 13.8 C 4.4 13.8 5.9 12.6 5.9 10 L 5.8 3.4" fill="none" stroke={lightOf(base, 0.34)} strokeWidth={0.3} strokeDasharray="0.9 0.8" strokeLinecap="butt" />
      <path d="M -4 12 C -1.6 12.8 1.6 12.8 4 12" fill="none" strokeWidth={0.3} opacity={0.6} />
      {/* daisy chain down the middle of the pocket: webbing with bar tacks, a light loop at the bottom */}
      <Web d="M 0 3.2 L 0 10.4" w={1.3} />
      {[4.4, 6.4, 8.4].map((y) => (
        <path key={y} d={`M -0.7 ${y} L 0.7 ${y}`} stroke={lightOf(WEB, 0.4)} strokeWidth={0.35} />
      ))}
      {/* reflective strip under the pocket, reflective tabs at the top corners */}
      <rect x={-4.6} y={15.3} width={9.2} height={1.5} rx={0.4} fill={REFLECT} strokeWidth={0.3} />
      <path d="M -3.4 15.5 l -0.7 1.1 M -1 15.5 l -0.7 1.1 M 1.4 15.5 l -0.7 1.1 M 3.8 15.5 l -0.7 1.1" stroke="#9AA1A9" strokeWidth={0.3} />
      {[-1, 1].map((s) => (
        <rect key={s} x={s * 7.4 - 1} y={-17.6} width={2} height={1.2} rx={0.3} fill={REFLECT} strokeWidth={0.25} transform={`rotate(${s * 24} ${s * 7.4} -17)`} />
      ))}
      {/* compression strap each side: webbing from the edge to a ladder lock on the face, loose tail */}
      {[-1, 1].map((s) => (
        <g key={'c' + s}>
          <Web d={`M ${s * 10.6} -1.6 L ${s * 7} -1.2`} w={1.3} />
          <rect x={s * 7.6 - 1.5} y={-2.5} width={3} height={2.6} rx={0.4} fill={BUCKLE} strokeWidth={0.3} />
          <path d={`M ${s * 7.6 - 0.8} -1.2 l 1.6 0`} strokeWidth={0.3} />
          <Web d={`M ${s * 10.7} 8.4 L ${s * 7.2} 8.8`} w={1.3} />
          <rect x={s * 7.8 - 1.5} y={7.5} width={3} height={2.6} rx={0.4} fill={BUCKLE} strokeWidth={0.3} />
          <path d={`M ${s * 7.8 - 0.8} 8.8 l 1.6 0`} strokeWidth={0.3} />
        </g>
      ))}
      {/* hose port (rubber grommet) at the top, drain eyelet at the bottom */}
      <ellipse cx={5.2} cy={-17.6} rx={1.5} ry={0.9} fill="#08090B" strokeWidth={0.3} />
      <circle cx={0} cy={17.8} r={0.5} fill="#8A8F96" strokeWidth={0.2} />
      {/* rim light on the right shoulder of the bag */}
      <path d="M 7.8 -18.2 C 9.6 -17.6 9.8 -14 9.9 -10 L 10.1 4" fill="none" stroke={lightOf(base, 0.42)} strokeWidth={0.6} opacity={0.75} />
      {hose === 'hang' && <PackHose d="M 5.2 -17.8 C 6.4 -24 14 -22 13.8 -13 C 13.6 -7 12.8 -3 13.2 2" end={[13.2, 2]} a={-4} neon={nn} />}
    </g>
  );
};
