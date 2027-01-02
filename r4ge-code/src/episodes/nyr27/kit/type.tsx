import React from 'react';
import {FONTS} from '../../../brand/tokens';
import {fitSize, textWidth, type FontKey} from '../../../components/hud/metrics';

/** The film's lettering: capitals in the headline face, everything still once it is up. All words come from constants.ts. */
type Face = 'head' | 'label' | 'post';
const FACE: Record<Face, {key: FontKey; track: number; style: React.CSSProperties}> = {
  head: {key: 'headline', track: -0.01, style: {fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, letterSpacing: '-0.01em'}},
  label: {key: 'inter800', track: 0.03, style: {fontFamily: FONTS.body, fontWeight: 800, letterSpacing: '0.03em'}},
  post: {key: 'inter800', track: 0, style: {fontFamily: FONTS.body, fontWeight: 700}},
};
export const widthOf = (t: string, face: Face, size: number) => textWidth(t, FACE[face].key, size, FACE[face].track);
export const fit = (t: string, face: Face, maxW: number, size: number) => fitSize(t, FACE[face].key, maxW, size, FACE[face].track);
export const Txt: React.FC<{x: number; y: number; t: string; size: number; face?: Face; fill?: string; anchor?: 'start' | 'middle' | 'end'; maxW?: number; rc: string; o?: number; halo?: string}> = ({x, y, t, size, face = 'head', fill = '#FFFFFF', anchor = 'middle', maxW, rc, o = 1, halo}) => {
  if (o <= 0.01) return null;
  const s = maxW ? Math.min(size, fit(t, face, maxW, size)) : size;
  return <text data-rc={rc} x={x} y={y} textAnchor={anchor} fontSize={s} fill={fill} opacity={o} style={{...FACE[face].style, ...(halo ? {paintOrder: 'stroke', stroke: halo, strokeWidth: s * 0.08, strokeLinejoin: 'round'} : {})}}>{t}</text>;
};
