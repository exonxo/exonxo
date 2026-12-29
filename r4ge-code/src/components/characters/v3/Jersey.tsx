import {staticFile} from 'remotion';
import React from 'react';
import {FONTS} from '../../../brand/tokens';
import {CONTOUR, DETAIL, INK} from '../parts/ink';
import {S} from './shade';
import type {TorsoGeo} from './TorsoV3';

/**
 * THE R4GE CLUB JERSEY (merch promo): white body, red collar and cuffs. The graphics are the client's own print panels,
 * never redrawn: public/merch-local/{front,back,sleeve-left,sleeve-right}.jpg (git-ignored, see docs/MERCH-01-JERSEY.md).
 * Also the back of a plain riding jacket with a name across the shoulders (`NameBack`, for the vendor).
 */
export const JERSEY = {white: '#F6F5F3', black: '#141414', red: '#D91A0B'} as const;
const art = (f: string) => staticFile(`merch-local/${f}.jpg`);
/** height / width of the printed body panel */
const PANEL = 5806 / 4191;

/** Front or back print, inside the torso clip. The panel keeps its proportions to within a tenth. */
export const JerseyBody: React.FC<{g: TorsoGeo; back?: boolean}> = ({g, back}) => {
  const top = g.Ys(-8.6);
  const w = 2 * g.cw + 2.4;
  const h = Math.max(g.hemY + g.sag + 2 - top, w * PANEL * 0.9);
  return <image href={art(back ? 'back' : 'front')} x={-w / 2} y={top} width={w} height={h} preserveAspectRatio="none" />;
};

/** Round red neckband (front: a crew neck with the V of the band; back: a plain band). */
export const JerseyCollar: React.FC<{g: TorsoGeo; back?: boolean}> = ({g, back}) => {
  const {Ys} = g;
  const d = back
    ? `M -10.4 ${Ys(-13)} C -5 ${Ys(-14.6)} 5 ${Ys(-14.6)} 10.4 ${Ys(-13)} L 11.6 ${Ys(-5.8)} C 5 ${Ys(-3.8)} -5 ${Ys(-3.8)} -11.6 ${Ys(-5.8)} Z`
    : `M -10.6 ${Ys(-12)} L -11.8 ${Ys(-5.8)} C -8 ${Ys(-0.4)} -4 ${Ys(1.2)} 0 ${Ys(1.2)} C 4 ${Ys(1.2)} 8 ${Ys(-0.4)} 11.8 ${Ys(-5.8)} L 10.6 ${Ys(-12)} C 5 ${Ys(-9)} -5 ${Ys(-9)} -10.6 ${Ys(-12)} Z`;
  return (
    <g {...S}>
      <path d={d} fill={JERSEY.red} strokeWidth={CONTOUR} />
      {back ? (
        <path d={`M -11 ${Ys(-7.6)} C -5 ${Ys(-5.8)} 5 ${Ys(-5.8)} 11 ${Ys(-7.6)}`} fill="none" stroke="#8E0F05" strokeWidth={DETAIL} />
      ) : (
        <path d={`M -10.8 ${Ys(-7.4)} C -7 ${Ys(-2.8)} -4 ${Ys(-1.2)} 0 ${Ys(-1.2)} C 4 ${Ys(-1.2)} 7 ${Ys(-2.8)} 10.8 ${Ys(-7.4)}`} fill="none" stroke="#8E0F05" strokeWidth={DETAIL} />
      )}
      <path d={back ? `M 3 ${Ys(-13.2)} C 7 ${Ys(-13)} 9 ${Ys(-12.6)} 9.9 ${Ys(-11.8)}` : `M 10.6 ${Ys(-6)} C 8 ${Ys(-2.4)} 5 ${Ys(-0.4)} 2 ${Ys(0.3)}`} fill="none" stroke="#FF7A66" strokeWidth={0.8} />
    </g>
  );
};

/**
 * Sleeve print on one arm segment, in a frame whose origin is the shoulder and +y runs down the arm. `from` = how far
 * down the arm the segment starts (0 for the upper arm). The panel wraps the arm, so only its middle shows; `out` slides
 * the lettering toward the outside of the arm. The caller must undo any mirroring, or the letters read backwards.
 */
export const SleevePrint: React.FC<{id: string; w: number; from: number; to: number; len: number; side: number; out: number}> = ({id, w, from, to, len, side, out}) => {
  const pw = w * 1.95;
  return (
    <g>
      <defs><clipPath id={id}><rect x={-w / 2} y={from - w / 2} width={w} height={to - from + w} rx={w / 2} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <image href={art(side > 0 ? 'sleeve-left' : 'sleeve-right')} x={-pw / 2 + out} y={-6} width={pw} height={len + 12} preserveAspectRatio="none" />
      </g>
    </g>
  );
};

/** a name in the brand's headline face across a black jacket */
export const NameTag: React.FC<{text: string; x?: number; y: number; w: number; fill?: string}> = ({text, x = 0, y, w, fill = '#F4F4F2'}) => (
  <text x={x} y={y} textAnchor="middle" textLength={w} lengthAdjust="spacingAndGlyphs" fontFamily={FONTS.headline} fontWeight={900} style={{fontStretch: FONTS.headlineStretch}} fontSize={w * 0.2} fill={fill} stroke="none">{text}</text>
);

/** Back of the vendor's black jacket: yoke, spine armour, his name. */
export const NameBack: React.FC<{g: TorsoGeo; name: string; panel: string}> = ({g, name, panel}) => {
  const {Ys, T, cw, ww, hemY} = g;
  return (
    <g>
      <path d={`M ${-cw - 6} ${Ys(3)} C ${-cw * 0.5} ${Ys(6)} ${cw * 0.5} ${Ys(6)} ${cw + 6} ${Ys(3)} L ${cw + 6} ${Ys(-20)} L ${-cw - 6} ${Ys(-20)} Z`} fill={panel} strokeWidth={DETAIL} />
      {[-1, 1].map((s) => <path key={s} d={`M ${s * cw * 0.72} ${Ys(5)} C ${s * ww * 0.9} ${T(0.5)} ${s * ww * 0.66} ${T(0.75)} ${s * ww * 0.7} ${hemY + 5}`} fill="none" strokeWidth={DETAIL} />)}
      {[0.48, 0.57, 0.66, 0.75].map((f, i) => <path key={f} d={`M ${-6.6 + i * 0.5} ${T(f)} h ${13.2 - i} l -1.2 ${T(0.07) - T(0)} h ${-10.8 + i} Z`} fill={panel} stroke={INK} strokeWidth={DETAIL} />)}
      <NameTag text={name} y={T(0.36)} w={cw * 1.42} />
    </g>
  );
};
