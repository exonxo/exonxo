import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POST} from '../../brand/tokens';
import {RiderFront} from '../../components/characters';
import {Officer} from '../../components/characters/Officer';
import {frontAnchors} from '../../components/characters/v3/build';
import {C4, T} from '../../components/edu4/kit';
import {WordmarkWall} from '../../components/fx/BrandTexture';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {SeriesTag} from '../../components/hud/ep02/common';
import {IntercomUnit} from './kit/Intercom';
import {CLASSIC_GUY, R15_GUY} from './kit/looks';

/**
 * Reel cover (the client's brief, section 9): the angry officer pointing at the intercom on R15 Guy's helmet, R15 Guy
 * on the defensive, Classic Guy behind him with folded arms, red against black, the intercom magnified. The headline
 * asks; nothing on the cover answers it, and no amount is shown. Grid crop y 240 to 1680, feed crop y 285 to 1635:
 * all type, both faces and the magnified unit are inside both.
 */
const F = 11;
const TOP = 640;
const BASE = 1600; // the charcoal foot, as on every cover
/** feet so that the head sits at (x, y) */
const HEAD = {officer: {x: 922, y: 905, s: 7.4}, r15: {x: 212, y: 978, s: 7.6}, classic: {x: 528, y: 826, s: 6.4}};
const feet = (h: {x: number; y: number; s: number}, headY: number) => `translate(${h.x} ${h.y - headY * h.s}) scale(${h.s})`;
/** the lightning edge between his red half and the officer's black half */
const SPLIT = 'M 760 620 L 668 830 L 742 850 L 640 1120 L 742 1140 L 600 1700 L 1100 1700 L 1100 620 Z';
const UNIT = {x: 372, y: 1444, r: 172};

export const Ep12Cover: React.FC = () => {
  const on = {x: HEAD.r15.x + 106, y: HEAD.r15.y + 26, r: 62}; // the unit on his helmet
  return (
    <AbsoluteFill style={{background: POST.charcoal, overflow: 'hidden'}}>
      <SvgDefs />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}>
        <defs>
          <pattern id="c12-dot" width={18} height={18} patternUnits="userSpaceOnUse"><circle cx={9} cy={9} r={4.4} fill={POST.halftone} /></pattern>
          <linearGradient id="c12-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0.1" stopColor="#000" /><stop offset="0.8" stopColor="#FFF" /></linearGradient>
          <mask id="c12-mask"><rect x={0} y={TOP} width={1080} height={BASE - TOP} fill="url(#c12-fade)" /></mask>
        </defs>
        <rect x={0} y={TOP} width={1080} height={BASE - TOP} fill={POST.red} />
        <rect x={0} y={TOP} width={1080} height={BASE - TOP} fill="url(#c12-dot)" mask="url(#c12-mask)" />
        <path d={SPLIT} fill={POST.ink} stroke="#FFFFFF" strokeWidth={14} strokeLinejoin="miter" />
        <path d={SPLIT} fill="url(#c12-dot)" mask="url(#c12-mask)" opacity={0.5} />
        <g transform={feet(HEAD.classic, frontAnchors(CLASSIC_GUY).headY)}><RiderFront look={CLASSIC_GUY} frame={F} pose="crossed" headTurn={0.2} headTilt={4} tic={false} contactShadow={false} /></g>
        {/* both palms up in front of the chest, leaning away: "what did I do?" */}
        <g transform={feet(HEAD.r15, frontAnchors(R15_GUY).headY)}>
          <RiderFront look={R15_GUY} frame={F} pose="idle" headTurn={0.1} headTilt={-5} shrug={0.7} tic={false} contactShadow={false} reach={{a: {to: [-12, -103], k: 1, hand: 'open', habs: 172, hs: 1.1, z: 2}, b: {to: [13, -103], k: 1, hand: 'open', habs: 186, hs: 1.1, z: 2}}} />
        </g>
        {/* the magnifier: a ring round the unit on the helmet, two lines down to the unit drawn large */}
        {[[POST.ink, 20], ['#FFFFFF', 9]].map(([c, w]) => <path key={c} d={`M ${on.x - on.r} ${on.y + 14} L ${UNIT.x - UNIT.r - 6} ${UNIT.y - 40} M ${on.x + on.r - 6} ${on.y + 26} L ${UNIT.x + 150} ${UNIT.y - 96}`} fill="none" stroke={String(c)} strokeWidth={w} />)}
        <circle cx={on.x} cy={on.y} r={on.r} fill="none" stroke={POST.ink} strokeWidth={20} />
        <circle cx={on.x} cy={on.y} r={on.r} fill="none" stroke="#FFFFFF" strokeWidth={10} />
        {/* the officer is mirrored: he points at the side of the helmet that carries the unit */}
        <g transform={`translate(${HEAD.officer.x} ${HEAD.officer.y + 161 * HEAD.officer.s}) scale(${-HEAD.officer.s} ${HEAD.officer.s})`}>
          <Officer frame={F} pose="point" mood="angry" mouth={1} shadow={false} reach={{to: [47, -156], elbow: -0.42, dir: -3}} />
        </g>
      </svg>
      <AbsoluteFill style={{top: BASE, height: 1920 - BASE, background: POST.charcoal, borderTop: `14px solid ${POST.ink}`, overflow: 'hidden'}}><WordmarkWall /></AbsoluteFill>
      <AbsoluteFill style={{height: TOP - 40, background: POST.charcoal, overflow: 'hidden'}}><WordmarkWall /></AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}>
        <circle cx={UNIT.x} cy={UNIT.y} r={UNIT.r + 8} fill="#FFFFFF" stroke={POST.ink} strokeWidth={36} />
        <circle cx={UNIT.x} cy={UNIT.y} r={UNIT.r + 1} fill={C4.amber} stroke="#FFFFFF" strokeWidth={16} />
        <IntercomUnit variant={0} on={1} x={UNIT.x - 8} y={UNIT.y - 8} s={1.16} rot={5} />
        <T x={72} y={474} t="INTERCOM" size={190} face="head" anchor="start" maxW={936} fill="#FFFFFF" rc="c12-1" />
        <path d="M -20 508 L 1100 492 L 1100 660 L -20 676 Z" fill={POST.red} stroke={POST.ink} strokeWidth={12} />
        <g transform="rotate(-0.8 540 590)"><T x={72} y={630} t="= CHALLAN?" size={150} face="head" anchor="start" maxW={936} fill="#FFFFFF" rc="c12-2" /></g>
      </svg>
      <div style={{position: 'absolute', top: 292, left: 72}}><SeriesTag ep="EP. 12" ink="#FFFFFF" wordmark="red" size={40} /></div>
    </AbsoluteFill>
  );
};
