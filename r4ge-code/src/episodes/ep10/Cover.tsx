import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POST} from '../../brand/tokens';
import {RiderFront} from '../../components/characters';
import {HUNTER, PLAN} from '../../components/characters/looks';
import {C4, Pill, T} from '../../components/edu4/kit';
import {Halftone} from '../../components/fx/BrandTexture';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {SeriesTag} from '../../components/hud/ep02/common';
import {LoadedHunter} from './kit/luggage';
import {FrameSvg, Place} from './scenes/common';

/**
 * Reel cover (the client's brief): Newbie beside his packed Hunter, the Classic rider checking the luggage, a long
 * highway running to distant hills. Instagram shows the centre 4:5 (y 285 to 1635) in the feed and the centre 3:4 on
 * the grid: the headline and both riders sit inside the 4:5.
 */
const F = 40;
const VP = {x: 600, y: 1000};
const INK = '#161516';
const NEAR = 1470;
/** the road plane: u = -1..1 across the road, t = 0 (nearest) .. 1 (the vanishing point). The road swings once on its way to the hills. */
const rp = (u: number, t: number) => {
  const k = 1 - t;
  const y = NEAR - (NEAR - VP.y) * (1 - k * k);
  const cx = VP.x + 360 * k * Math.sin(3.4 * k + 0.4);
  return [cx + u * (470 * Math.pow(k, 1.25) + 3), y] as const;
};
const edge = (u: number) => Array.from({length: 41}, (_, i) => rp(u, i / 40).map((v) => v.toFixed(1)).join(' '));
const band = (u0: number, u1: number, t0 = 0, t1 = 1) => { const n = 24; const a = Array.from({length: n + 1}, (_, i) => rp(u0, t0 + ((t1 - t0) * i) / n)); const b = Array.from({length: n + 1}, (_, i) => rp(u1, t1 - ((t1 - t0) * i) / n)); return 'M ' + [...a, ...b].map((q) => q.map((v) => v.toFixed(1)).join(' ')).join(' L ') + ' Z'; };
const shadow = (x: number, y: number, rx: number) => <ellipse cx={x - rx * 0.2} cy={y + 4} rx={rx} ry={rx * 0.12} fill="#2B2440" opacity={0.28} />;
const Tree: React.FC<{u: number; t: number; s?: number}> = ({u, t, s = 1}) => {
  const [x, y] = rp(u, t); const k = (0.16 + 0.84 * Math.pow(1 - t, 1.25)) * s;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(3)})`}>
      <rect x={-9} y={-150} width={18} height={150} fill="#6A4A2E" stroke={INK} strokeWidth={5} />
      <path d="M -100 -170 C -130 -260 -60 -340 10 -330 C 90 -350 140 -270 110 -190 C 100 -140 -70 -130 -100 -170 Z" fill="#3F8F4A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -60 -230 C -40 -290 20 -300 60 -280" fill="none" stroke="#69B45E" strokeWidth={10} strokeLinecap="round" />
    </g>
  );
};
const Backdrop: React.FC = () => (
  <FrameSvg>
    <defs>
      <linearGradient id="c10-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3D8FE0" /><stop offset="0.7" stopColor="#9CCBF2" /><stop offset="1" stopColor="#FFE9B8" /></linearGradient>
      <linearGradient id="c10-land" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9CCB6A" /><stop offset="1" stopColor="#5E9E48" /></linearGradient>
      <linearGradient id="c10-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6B6F78" /><stop offset="1" stopColor="#3E4147" /></linearGradient>
    </defs>
    <rect x={0} y={600} width={1080} height={440} fill="url(#c10-sky)" />
    <circle cx={900} cy={800} r={58} fill="#FFF3C4" opacity={0.95} />
    {[[760, 742, 0.8], [330, 800, 0.6]].map(([x, y, k]) => (
      <path key={x} transform={`translate(${x} ${y}) scale(${k})`} d="M -90 0 C -110 -30 -70 -56 -40 -44 C -30 -80 30 -84 44 -46 C 80 -60 112 -24 90 0 Z" fill="#FFFFFF" opacity={0.92} />
    ))}
    {/* the hills he is riding to: a far snow range, then two nearer ranges */}
    <path d="M 0 960 L 90 880 L 150 912 L 250 820 L 330 890 L 420 850 L 520 790 L 610 868 L 700 832 L 800 884 L 900 840 L 1000 900 L 1080 870 L 1080 1040 L 0 1040 Z" fill="#AEBBE3" />
    <path d="M 250 820 L 286 852 L 262 850 L 240 866 L 222 846 Z M 520 790 L 566 830 L 536 826 L 512 846 L 486 818 Z M 700 832 L 728 856 L 706 852 L 690 866 L 676 848 Z" fill="#FFFFFF" />
    <path d="M 0 990 C 120 920 220 900 330 950 C 420 900 520 880 640 940 C 740 900 860 890 960 950 C 1010 930 1050 940 1080 960 L 1080 1040 L 0 1040 Z" fill="#6F8FBF" />
    <path d="M 0 1012 C 160 972 300 980 440 1000 C 600 966 800 972 1080 1004 L 1080 1040 L 0 1040 Z" fill="#4E8A6E" />
    {/* the plain */}
    <rect x={0} y={VP.y + 6} width={1080} height={920} fill="url(#c10-land)" />
    {[0.25, 0.45, 0.62, 0.76].map((t) => <path key={t} d={`M 0 ${rp(0, t)[1].toFixed(1)} L 1080 ${rp(0, t)[1].toFixed(1)}`} stroke="#B9DB7E" strokeWidth={4 + 16 * (1 - t)} opacity={0.5} />)}
    {[0.86, 0.74, 0.6].map((t) => <Tree key={`l${t}`} u={-1.7} t={t} />)}
    {[0.82, 0.68].map((t) => <Tree key={`r${t}`} u={1.7} t={t} s={0.9} />)}
    {/* the highway, two lanes, swinging once and running out to the hills */}
    <path d={band(-1, 1)} fill="url(#c10-road)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d={`M ${edge(-0.88).join(' L ')}`} fill="none" stroke="#F4F1EA" strokeWidth={6} />
    <path d={`M ${edge(0.88).join(' L ')}`} fill="none" stroke="#F4F1EA" strokeWidth={6} />
    {[0.02, 0.14, 0.26, 0.37, 0.47, 0.56, 0.64, 0.71, 0.77, 0.82, 0.86].map((t, i, a) => <path key={t} d={band(-0.03, 0.03, t, t + ((a[i + 1] ?? 0.9) - t) * 0.5)} fill="#F4F1EA" />)}
    {[0.42, 0.2].map((t) => <Tree key={`l${t}`} u={-1.6} t={t} />)}
    {[0.5, 0.3].map((t) => <Tree key={`r${t}`} u={1.6} t={t} s={0.9} />)}
    {/* the lay-by they stand on */}
    <path d="M 0 1452 L 1080 1440 L 1080 1920 L 0 1920 Z" fill="#B9B2A4" stroke={INK} strokeWidth={6} />
    <path d="M 0 1486 L 1080 1474" stroke="#D2CCBF" strokeWidth={10} opacity={0.7} />
    <path d="M 0 1760 L 1080 1748" stroke="#A39C8E" strokeWidth={6} opacity={0.6} />
  </FrameSvg>
);

export const Ep10Cover: React.FC = () => (
  <AbsoluteFill style={{background: POST.red, overflow: 'hidden'}}>
    <SvgDefs />
    <Backdrop />
    <FrameSvg>
      {/* the Classic rider at the tail, a hand on the tail bag's strap */}
      {shadow(150, 1600, 110)}
      <Place x={150} y={1600} s={3.6}><RiderFront look={PLAN} frame={F} pose="wipe" hold={{main: null, off: null}} headTurn={0.5} headPitch={0.35} tic={false} energy={0} /></Place>
      {/* the packed Hunter */}
      {shadow(540, 1584, 430)}
      <Place x={262} y={1584} s={3.95}><LoadedHunter look={null} frame={F} speed={0} /></Place>
      {/* Newbie beside it, ready */}
      {shadow(916, 1624, 110)}
      <Place x={916} y={1624} s={3.6}><RiderFront look={HUNTER} frame={F} pose="handsOnHips" headTurn={-0.15} tic={false} energy={0} emote={{kind: 'sparkle', at: 0, dur: 400, side: 1, size: 1}} /></Place>
    </FrameSvg>
    <AbsoluteFill style={{height: 640, background: POST.red}}><Halftone pitch={14} at="100% 0%" reach="120% 70%" /></AbsoluteFill>
    <FrameSvg>
      <rect x={0} y={634} width={1080} height={12} fill={POST.ink} />
      <T x={64} y={470} t="YOUR FIRST" size={150} face="head" anchor="start" maxW={952} fill={POST.ink} rc="c10-1" />
      <T x={64} y={596} t="SOLO RIDE?" size={150} face="head" anchor="start" maxW={952} fill="#FFFFFF" rc="c10-2" />
      <Pill x={446} y={702} t="THE COMPLETE GUIDE" size={50} face="head" bg={C4.ink} rc="c10-3" />
    </FrameSvg>
    <div style={{position: 'absolute', top: 300, left: 64}}><SeriesTag ep="EP. 10" ink={POST.ink} wordmark="white" size={40} /></div>
  </AbsoluteFill>
);
