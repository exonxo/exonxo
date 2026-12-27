import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, POST} from '../../../brand/tokens';
import {T, faceWidth} from '../../../components/edu4/kit';
import {Halftone} from '../../../components/fx/BrandTexture';
import {EASE, hash, ramp} from '../../../lib/anim';
import {FrameSvg, Parked} from './common';

/**
 * "EARLIER THAT NIGHT...": R4GE's own time card. A gouache-style night road: the moon is asleep in a helmet and a
 * nightcap, a wet tyre track runs through the puddles, three small bikes go by. Everything "boils" every 4 frames.
 */
const LINES = [
  {t: 'EARLIER', y: 742, size: 188, fill: '#FFFFFF', tilt: -3},
  {t: 'THAT', y: 930, size: 178, fill: POST.red, tilt: 2},
  {t: 'NIGHT...', y: 1118, size: 188, fill: '#FFFFFF', tilt: -2},
];

const Headline: React.FC<{f: number}> = ({f}) => {
  let n = 0;
  return (
    <g>
      {LINES.map((l, li) => {
        const size = Math.min(l.size, (l.size * 900) / faceWidth(l.t, 'head', l.size));
        let x = 80;
        return (
          <g key={l.t} transform={`rotate(${l.tilt} 540 ${l.y})`}>
            {[...l.t].map((ch, i) => {
              const w = faceWidth(ch, 'head', size);
              const cx = x + w / 2;
              x += w;
              const j = n++;
              const hop = Math.sin(f * 0.3 - j * 0.7);
              const k = 1 + 0.35 * (1 - ramp(f, 0, 3)) + 0.03 * hop;
              return (
                <g key={i} transform={`translate(${cx.toFixed(1)} ${(l.y + hop * 9 + hash(j) * 9).toFixed(1)}) rotate(${(hash(j + 40) * 5 + hop * 1.6).toFixed(2)}) scale(${k.toFixed(3)})`}>
                  <g transform="translate(9 12)"><T x={0} y={0} t={ch} size={size} face="head" fill={li === 1 ? '#7A140B' : POST.red} rc={`nc-s${j}`} /></g>
                  <T x={0} y={0} t={ch} size={size} face="head" fill={l.fill} rc={`nc-${j}`} />
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

const CAP = 'M -128 -48 C -100 -140 -10 -196 84 -168 C 168 -142 214 -70 216 10 C 217 40 210 62 200 76 C 188 62 182 40 180 16 C 176 -40 154 -76 124 -88 C 128 -74 130 -60 128 -48 C 60 -76 -60 -76 -128 -48 Z';
/** the moon rides too: helmet visor (nothing behind it) and a striped nightcap, fast asleep */
const Moon: React.FC<{f: number}> = ({f}) => {
  const b = Math.sin(f * 0.16);
  return (
    <g transform={`translate(740 415) rotate(${(-8 + b * 2).toFixed(2)}) scale(${(1 + b * 0.02).toFixed(3)} ${(1 - b * 0.02).toFixed(3)})`}>
      <circle r={210} fill="#F3E9D2" opacity={0.07} />
      <circle r={172} fill="#F3E9D2" opacity={0.1} />
      <circle r={132} fill="#F3E9D2" />
      <path d="M -40 126 A 132 132 0 0 0 118 -58 C 116 40 52 112 -40 126 Z" fill="#CDBE9C" />
      <circle cx={-56} cy={78} r={17} fill="#DACBA9" /><circle cx={20} cy={96} r={11} fill="#BFAF8C" /><circle cx={-12} cy={70} r={8} fill="#DACBA9" />
      <path d="M -122 -26 C -60 -52 60 -52 122 -26 C 130 6 126 30 112 46 C 60 62 -60 62 -112 46 C -126 30 -130 6 -122 -26 Z" fill="#161516" stroke="#161516" strokeWidth={8} strokeLinejoin="round" />
      <path d="M -98 -16 C -60 -32 -20 -34 10 -33 L -14 -14 C -44 -14 -70 -10 -94 -2 Z" fill="#5A6E92" />
      {/* a striped cotton nightcap, long tail hanging down over the side */}
      <path d={CAP} fill="#3F6FB5" />
      <clipPath id="n9-cap"><path d={CAP} /></clipPath>
      <g clipPath="url(#n9-cap)" stroke="#F3E9D2" strokeWidth={17} fill="none"><path d="M -84 -190 L -96 -30 M -36 -200 L -40 -40 M 14 -210 L 16 -40 M 62 -220 L 76 -40 M 104 -200 L 142 -60 M 120 -110 L 230 -130 M 140 -56 L 260 -66 M 150 -6 L 260 -10 M 150 44 L 260 44" /></g>
      <path d="M -128 -46 C -62 -76 62 -76 128 -46" fill="none" stroke="#2C5290" strokeWidth={20} strokeLinecap="round" />
      <path d="M 196 72 l -14 34 M 200 74 v 38 M 204 72 l 14 34" stroke={POST.red} strokeWidth={10} strokeLinecap="round" />
    </g>
  );
};

const Puddle: React.FC<{x: number; y: number; r: number; f: number; i: number}> = ({x, y, r, f, i}) => {
  const p = ((f + i * 7) % 22) / 22;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M ${-r} 0 C ${-r * 0.9} ${-r * 0.3} ${-r * 0.2} ${-r * 0.2} ${r * 0.1} ${-r * 0.27} C ${r * 0.7} ${-r * 0.3} ${r * 1.1} ${-r * 0.1} ${r} ${r * 0.05} C ${r * 0.8} ${r * 0.3} ${r * 0.1} ${r * 0.2} ${-r * 0.3} ${r * 0.27} C ${-r * 0.8} ${r * 0.28} ${-r * 1.05} ${r * 0.14} ${-r} 0 Z`} fill="#44557A" />
      <ellipse cx={r * 0.25} cy={0} rx={r * 0.34} ry={r * 0.09} fill="#F3E9D2" opacity={0.85} />
      <ellipse rx={r * p} ry={r * 0.24 * p} fill="none" stroke="#B9C8E6" strokeWidth={5} opacity={1 - p} />
    </g>
  );
};

/** chunky tread printed along a gentle S across the road */
const Track: React.FC<{k: number}> = ({k}) => (
  <g fill="none" stroke="#0D0D0D" strokeWidth={15} strokeLinecap="round">
    {Array.from({length: Math.round(27 * k)}, (_, i) => {
      const x = -20 + i * 43, y = 1588 + Math.sin(i * 0.32) * 46, a = Math.cos(i * 0.32) * 18;
      return <path key={i} d="M -13 -30 L 10 0 L -13 30" transform={`translate(${x} ${y.toFixed(1)}) rotate(${a.toFixed(1)})`} />;
    })}
  </g>
);

const Bikes: React.FC<{f: number}> = ({f}) => (
  <g>
    {(['CHAPRII', 'CREATOR', 'LATIF'] as const).map((who, i) => (
      <Parked key={who} who={who} f={f} x={730 - i * 320 + f * 5} y={1436 + Math.sin(f * 0.5 + i * 2) * 5} s={1.32} ride={{speed: 30}} />
    ))}
  </g>
);

export const TimeCard: React.FC<{f: number}> = ({f}) => {
  // a wide wet brush sweeps the card on: two frames, and the words are already there
  const sweep = ramp(f, -1, 3, EASE.out);
  const boil = Math.floor(f / 4);
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <AbsoluteFill style={{clipPath: `polygon(0 0, ${sweep * 130}% 0, ${sweep * 130 - 12}% 25%, ${sweep * 130 - 3}% 50%, ${sweep * 130 - 18}% 75%, ${sweep * 130 - 8}% 100%, 0 100%)`}}>
        <AbsoluteFill style={{background: '#202739'}} />
        <Halftone color="#2D3650" pitch={16} at="100% 0%" reach="130% 80%" />
        <FrameSvg>
          <defs>
            <filter id="n9-paint" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={2} seed={3 + boil} />
              <feDisplacementMap in="SourceGraphic" scale={13} xChannelSelector="R" yChannelSelector="G" />
            </filter>
            <filter id="n9-paint-s" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={9 + boil} />
              <feDisplacementMap in="SourceGraphic" scale={6} xChannelSelector="R" yChannelSelector="G" />
            </filter>
          </defs>
          <g filter="url(#n9-paint)">
            {/* dry-brush sky strokes */}
            {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${-60 + hash(i) * 40} ${300 + i * 108} C 300 ${250 + i * 108 + hash(i + 9) * 50}, 760 ${340 + i * 108 + hash(i + 5) * 50}, 1150 ${270 + i * 108}`} fill="none" stroke={i % 2 ? '#273049' : '#1A2030'} strokeWidth={46 + 22 * hash(i + 3)} strokeLinecap="round" opacity={0.75} />)}
            {Array.from({length: 12}, (_, i) => { const x = 90 + ((i * 397) % 920), y = 215 + ((i * 211) % 330); return <path key={i} d="M 0 -14 V 14 M -14 0 H 14" transform={`translate(${x} ${y}) rotate(${i * 30}) scale(${(0.6 + 0.4 * Math.sin(f * 0.4 + i * 2)).toFixed(2)})`} stroke="#F3E9D2" strokeWidth={6} strokeLinecap="round" />; })}
            <Moon f={f} />
            {/* road */}
            <path d="M -40 1330 C 200 1290 420 1322 640 1300 C 830 1284 980 1312 1120 1296 V 1960 H -40 Z" fill="#12151E" />
            <path d="M -40 1352 C 200 1312 420 1344 640 1322 C 830 1306 980 1334 1120 1318 V 1960 H -40 Z" fill="#30374A" />
            <path d="M -40 1420 C 260 1390 760 1440 1120 1400" fill="none" stroke="#3B4359" strokeWidth={26} opacity={0.7} />
            <Track k={ramp(f, 3, 26)} />
            <Puddle x={210} y={1496} r={130} f={f} i={0} />
            <Puddle x={820} y={1668} r={170} f={f} i={2} />
            <Puddle x={300} y={1760} r={210} f={f} i={1} />
          </g>
          <g filter="url(#n9-paint-s)">
            <Bikes f={f} />
            {[0, 1, 2].map((i) => { const p = ((f + i * 9) % 27) / 27; return <g key={i} opacity={Math.sin(p * Math.PI)} transform={`translate(${560 - p * 170 + Math.sin(p * 7) * 14} ${372 - p * 92}) rotate(${-12 + p * 20})`}><T x={0} y={0} t="Z" size={42 + p * 46} face="head" fill="#F3E9D2" rc={`nc-z${i}`} /></g>; })}
            <Headline f={f} />
          </g>
        </FrameSvg>
      </AbsoluteFill>
      {sweep < 1 ? <div style={{position: 'absolute', top: -60, height: 2040, width: 130, left: sweep * 1404 - 180, background: POST.red, transform: 'rotate(4deg)'}} /> : null}
    </AbsoluteFill>
  );
};

/** The comic iris is a tyre: its hub opens (or shuts) on whatever lies underneath. `r` = radius of the hole. */
export const TyreIris: React.FC<{f: number; r: number; x: number; y: number; children?: React.ReactNode}> = ({f, r, x, y, children}) => {
  const w = 40 + r * 0.16;
  return (
    <>
      <AbsoluteFill style={{WebkitMaskImage: `radial-gradient(circle at ${x}px ${y}px, transparent ${r}px, #000 ${r + 1}px)`, maskImage: `radial-gradient(circle at ${x}px ${y}px, transparent ${r}px, #000 ${r + 1}px)`}}>{children}</AbsoluteFill>
      <FrameSvg>
        <g transform={`translate(${x} ${y}) rotate(${f * 9})`} fill="none">
          <circle r={r + w / 2} stroke="#0D0D0D" strokeWidth={w} />
          <circle r={r + w} stroke="#0D0D0D" strokeWidth={w * 0.5} strokeDasharray={`${((r + w) * Math.PI * 2) / 44} ${((r + w) * Math.PI * 2) / 44}`} />
          <circle r={r + 5} stroke={POST.red} strokeWidth={10} />
        </g>
      </FrameSvg>
    </>
  );
};
