import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {POST} from '../../../brand/tokens';
import {T} from '../../../components/edu4/kit';
import {CrewArt, L, POSTER, R, layer, pic} from './Poster';

/**
 * New Year Ride 2027, tall posters: `story` 1080 x 1920 (Instagram Story, WhatsApp Status; type kept inside y 250..1670, clear of
 * the app's own buttons) and `feed` 1080 x 1350 (4:5; type inside the 3:4 profile grid crop, x 34..1046). Same art and same facts as
 * the square one (Poster.tsx); only the frame and the information panel are laid out again.
 */
const INK = POST.ink, AMBER = '#FFC24A', MID = 540;
type Kind = 'story' | 'feed';
const LAY = {
  story: {h: 1920, s: 1.1, oy: 246, logo: 250, day: 1296, daySize: 146, lab: 1354, time: 1418, timeSize: 72, r1: 1478, r2: 1530, band: 1562, join: 1620, close: 1666, joinSize: 50, gear: 1752},
  feed: {h: 1350, s: 1.09, oy: 18, logo: 30, day: 1056, daySize: 124, lab: 1006, time: 1056, timeSize: 46, r1: 1118, r2: 1170, band: 1206, join: 1264, close: 1312, joinSize: 46, gear: 0},
} as const;

export const Tall: React.FC<{kind: Kind; partnerLogo?: boolean}> = ({kind, partnerLogo = true}) => {
  const k = LAY[kind], s = k.s, ox = MID - 556 * s, X0 = Math.round(ox + L * s) + 2, X1 = 1080 - X0; // the crew's own middle on the middle of the frame
  const art: React.CSSProperties = {position: 'absolute', left: 0, top: 0, width: 1080, height: 1080, transformOrigin: '0 0', transform: `translate(${ox}px, ${k.oy}px) scale(${s})`};
  const S2 = 272, cell = (R - L) / 4, cx = (i: number) => L + cell * (i + 0.5);
  const y0 = 846 * s + k.oy, y1 = 808 * s + k.oy, story = kind === 'story';
  const panel = `M 0 ${y0} L 1080 ${y1} V ${k.h} H 0 Z`;
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      {/* the sky goes on upwards: the same picture, mirrored at its own top edge */}
      <div style={art}><Img src={pic('sky.jpg')} style={{...layer, top: -1078, transform: 'scaleY(-1)'}} /></div>
      <div style={art}>
        <Img src={pic('sky.jpg')} style={layer} />
        {story ? <div style={{position: 'absolute', left: -60, top: -230, width: 1240, height: 420, background: 'linear-gradient(#1B1220 15%, rgba(27,18,32,0))'}} /> : null}
        <svg viewBox="0 0 1080 1080" width={1080} height={1080} style={layer}>
          <T x={MID} y={192} t={POSTER.title} size={112} face="head" fill="#FFFFFF" maxW={R - L} rc="tl-title" />
          {['2', '', '2', '7'].map((c, i) => (c ? <T key={i} x={cx(i)} y={398} t={c} size={S2} face="head" fill="#FFFFFF" rc={`tl-y${i}`} /> : null))}
        </svg>
        <Img src={pic('crew.png')} style={layer} />
        <CrewArt />
      </div>
      <svg viewBox={`0 0 1080 ${k.h}`} width={1080} height={k.h} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <pattern id="tl-dot" width={18} height={18} patternUnits="userSpaceOnUse"><circle cx={9} cy={9} r={4.4} fill={POST.halftone} /></pattern>
          <linearGradient id="tl-fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" /><stop offset="0.45" stopColor="#222" /><stop offset="1" stopColor="#999" /></linearGradient>
          <mask id="tl-mask"><rect y={y1 - 20} width={1080} height={k.h} fill="url(#tl-fade)" /></mask>
        </defs>
        {/* the two crews: a small credit */}
        <image href={staticFile('brand/r4ge-wordmark-white.png')} x={MID - 28 - 190} y={k.logo + 32} width={190} height={(190 * 699) / 3654} />
        <rect x={MID - 1} y={k.logo + 12} width={2} height={76} fill="#FFFFFF" opacity={0.45} />
        {partnerLogo ? <image href={staticFile('nyr27-local/viikaara-logo.png')} x={MID + 28} y={k.logo} width={98} height={100} /> : <T x={MID + 28} y={k.logo + 66} t="VIIKAARA" size={46} face="head" anchor="start" fill="#FFFFFF" rc="tl-partner" />}
        <path d={panel} fill={POST.red} /><path d={panel} fill="url(#tl-dot)" mask="url(#tl-mask)" />
        <T x={X0} y={k.day} t={POSTER.day} size={k.daySize} face="head" anchor="start" fill={INK} maxW={story ? X1 - X0 : 470} rc="tl-day" />
        {[['REPORT', POSTER.report], ['LEAVE', POSTER.leave]].map(([a, b], i) => {
          const x = story ? X0 + i * 470 : 606 + i * 198;
          return <g key={a}><T x={x} y={k.lab} t={a} size={story ? 40 : 32} anchor="start" fill="#FFFFFF" rc={`tl-a${i}`} /><T x={x} y={k.time} t={b} size={k.timeSize} face="head" anchor="start" fill={INK} maxW={story ? 400 : 170} rc={`tl-b${i}`} /></g>;
        })}
        <rect x={story ? X0 + 436 : 788} y={k.lab - 32} width={3} height={k.time - k.lab + 34} fill={INK} opacity={0.55} />
        {/* the way there: from, a line, to */}
        <path d={`M ${X0 + 12} ${k.r1 - 14} V ${k.r2 - 14}`} stroke="#FFFFFF" strokeWidth={5} />
        <circle cx={X0 + 12} cy={k.r1 - 14} r={11} fill={INK} stroke="#FFFFFF" strokeWidth={5} /><circle cx={X0 + 12} cy={k.r2 - 14} r={13} fill="#FFFFFF" />
        <T x={X0 + 44} y={k.r1} t={POSTER.from} size={42} anchor="start" fill="#FFFFFF" maxW={X1 - X0 - 44} rc="tl-from" />
        <T x={X0 + 44} y={k.r2} t={POSTER.to} size={42} anchor="start" fill="#FFFFFF" maxW={X1 - X0 - 44} rc="tl-to" />
        <rect y={k.band} width={1080} height={k.h - k.band} fill={INK} />
        <T x={X0} y={k.join} t={POSTER.join} size={k.joinSize} anchor="start" fill="#FFFFFF" rc="tl-join" />
        <T x={X0} y={k.close} t={POSTER.close} size={40} anchor="start" fill={AMBER} rc="tl-close" />
        {k.gear ? <T x={X0} y={k.gear} t="HELMET ON. FULL GEAR. FULL TANK." size={34} anchor="start" fill="#FFFFFF" rc="tl-gear" /> : null}
      </svg>
    </AbsoluteFill>
  );
};
