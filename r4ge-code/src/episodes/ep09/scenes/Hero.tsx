import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C4} from '../../../components/edu4/kit';
import {KolkataMeetPoint} from '../../../components/env/KolkataMeetPoint';
import {RiderFront} from '../../../components/characters';
import {EASE, ramp, shake} from '../../../lib/anim';
import {LOOK9, type Who9} from '../cast';
import {bt, mix, useSF} from './common';
import {VisorHearts, pulseOf} from './heroHearts';
import {Drops, HER_HEAD, HeroRider, HeroShadow, Lamp, Mist, Rays, RimFilter, Street, StreetDefs, heroPoints, type Lens} from './heroSet';

/**
 * Ep09 sixth cut. HeroEntry: Priya rides out of the sunrise in three shots (the `hero` beat of the arrival, 96 frames). TeaseScene: the
 * first 74 frames of the film: her, the three men with hearts on their visors, a comic freeze.
 * She rides normally, both hands on the bars, on the left of the street (the viewer's right).
 */
/** local to the `hero` beat: the starts of its three shots, and the frame the sun crosses her visor */
export const HERO_CUTS = [0, 36, 70] as const;
export const GLEAM_AT = 84;
/** local to the tease: her, the men, and the frame the picture freezes */
export const TEASE_CUTS = [0, bt('tease', 'hearts').from] as const;
export const FREEZE_AT = bt('tease', 'freeze').from;
/** local to the tease: the thumps of the hearts */
export const TEASE_BEATS = [4, 14, 24].map((q) => TEASE_CUTS[1] + q);

const Svg: React.FC<{children: React.ReactNode; s?: number; r?: number; x?: number; y?: number; style?: React.CSSProperties}> = ({children, s = 1, r = 0, x = 0, y = 0, style}) => (
  <AbsoluteFill style={{...style}}><svg viewBox="0 0 1080 1920" width={1080} height={1920}><g transform={`translate(${540 + x} ${960 + y}) rotate(${r.toFixed(3)}) scale(${s.toFixed(4)}) translate(-540 -960)`}>{children}</g></svg></AbsoluteFill>
);
const Flash: React.FC<{k: number}> = ({k}) => (k > 0.01 ? <AbsoluteFill style={{background: '#FFF2CF', opacity: k}} /> : null);
/** metres rolled to degrees of wheel */
const roll = (m: number) => (m / 0.31) * 57.3;

/* ---------- 1. a headlamp blooms out of the sun; a silhouette grows ---------- */
const Shot1: React.FC<{l: number}> = ({l}) => {
  const L: Lens = {F: 4300, eye: mix(1.02, 0.94, l / 36), vx: 540, hy: 1120}, d = mix(33, 10.4, l / 36), p = heroPoints(L, d), show = ramp(l, 3, 12);
  const bloom = ramp(l, 1, 14, EASE.out);
  return (
    <Svg s={1.02 + 0.0016 * l}>
      <StreetDefs u="h1" /><RimFilter id="h1rim" w={3.4} />
      <Street L={L} f={l + 40} u="h1" sun={[540, 985, 232]} />
      <g opacity={show}><HeroShadow L={L} d={d} /><HeroRider L={L} f={l} d={d} u="h1" lit={0.06 + 0.1 * ramp(l, 20, 36)} spin={roll(-d)} rim="h1rim" /></g>
      <Mist f={l} u="h1" y={mix(1190, 1235, l / 36)} h={62} o={0.75 - 0.35 * ramp(l, 10, 36)} seed={5} v={2} />
      <Lamp u="h1" x={p.lamp.x} y={p.lamp.y} r={(70 + 12 * p.lamp.k * 10) * bloom} f={l} />
      <Drops f={l} seed={2} n={40} /><Mist f={l} u="h1" y={1800} h={150} o={0.32} seed={9} v={-3} />
    </Svg>
  );
};

/* ---------- 2. out of the light: low in front of her, the colours arrive ---------- */
const Front: React.FC<{l: number; u: string; L: Lens; d: number; lit: number; r: number; s: number; x?: number; sun: [number, number, number]; heading?: number; turn?: number; tilt?: number; lampK?: number; y?: number; /** metres to the viewer's right of the lens */ rx?: number}> = ({l, u, L, d, rx = 0, lit, r, s, x = 0, y = 0, sun, heading = 0, turn = 0, tilt = 0, lampK = 1}) => {
  const p = heroPoints(L, d, rx, heading);
  return (
    <Svg s={s} r={r} x={x} y={y}>
      <StreetDefs u={u} /><RimFilter id={`${u}rim`} w={8} dy={5} />
      <Street L={L} f={l + 90} u={u} sun={sun} />
      <HeroShadow L={L} d={d} x={rx} />
      <Mist f={l} u={u} y={p.rear.y - 30} h={90} o={0.6} seed={3} v={3} />
      <HeroRider L={L} f={l} d={d} x={rx} u={u} lit={lit} heading={heading} turn={turn} tilt={tilt} spin={roll(-d)} rim={`${u}rim`} />
      <Lamp u={u} x={p.lamp.x} y={p.lamp.y} r={p.lamp.k * 34 * lampK} f={l} />
      <Rays f={l + 90} u={u} x={sun[0]} y={sun[1]} k={0.3} />
      <Drops f={l * 0.6} seed={11} n={64} up={1.4} /><Mist f={l} u={u} y={1880} h={130} o={0.45} seed={8} v={-4} />
    </Svg>
  );
};
const Shot2: React.FC<{l: number}> = ({l}) => {
  const q = l / 34, d = mix(5, 3.3, EASE.out(q) * 0.6 + q * 0.4);
  return <><Front l={l} u="h2" L={{F: 2050, eye: mix(0.52, 0.6, q), vx: 540, hy: 1070}} d={d} lit={mix(0.1, 1, ramp(l, 1, 13))} r={mix(-3.2, -1.2, q)} s={mix(1.16, 1.24, q)} y={-10} sun={[480, 780, 260]} heading={-13} rx={(d - 3.6) * 0.23} turn={-0.1} /><Flash k={0.55 * (1 - ramp(l, 0, 6))} /></>;
};

/* ---------- 3. close on the helmet: the sunrise slides across the mirror ---------- */
/** what her visor reflects: the street and the sun, sliding against the turn of her head. Visor space, opaque */
const Sunrise: React.FC<{x: number; f: number}> = ({x, f}) => (
  <g stroke="none">
    <linearGradient id="hvs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2438E8" /><stop offset="0.3" stopColor="#7A2CE0" /><stop offset="0.52" stopColor="#F0488A" /><stop offset="0.72" stopColor="#FF9A3E" /><stop offset="0.8" stopColor="#FFE3A0" /></linearGradient>
    <linearGradient id="hvg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B0503E" /><stop offset="0.35" stopColor="#3A1450" /><stop offset="1" stopColor="#160A34" /></linearGradient>
    <radialGradient id="hvh"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.22" stopColor="#FFF3C8" stopOpacity={0.95} /><stop offset="0.5" stopColor="#FFC060" stopOpacity={0.5} /><stop offset="1" stopColor="#FF8A40" stopOpacity={0} /></radialGradient>
    <rect x={-15} y={-10} width={30} height={13.2} fill="url(#hvs)" /><path d="M-15 1.9Q0 0.3 15 1.9V8H-15Z" fill="url(#hvg)" />
    {/* the houses of the street, bent by the glass */}
    {[-1, 1].map((s) => <path key={s} d={`M${x + s * 1.6} 1.1L${x + s * 3} 0V-0.8L${x + s * 5} -1.4V-2.6L${x + s * 8} -3.4V-5.4L${x + s * 12.5} -6.4V-8.6L${x + s * 34} -12V3H${x + s * 1.6}Z`} fill="#2A1148" opacity={0.86} />)}
    {[-1, 1].map((s) => <path key={s} d={`M${x + s * 3} -0.8L${x + s * 5} -1.4M${x + s * 5} -2.6L${x + s * 8} -3.4M${x + s * 8} -5.4L${x + s * 12.5} -6.4`} stroke="#FFC67A" strokeWidth={0.28} fill="none" />)}
    <circle cx={x} cy={0} r={8.5} fill="url(#hvh)" /><circle cx={x} cy={0} r={1.9} fill="#FFFFFF" />
    <path d={`M${x - 0.5} 1.6H${x + 0.5}L${x + 2.2} 8H${x - 2.2}Z`} fill="#FFD890" opacity={0.75} />
    <path d={`M${x * 0.6 + 6} -10H${x * 0.6 + 8.6}L${x * 0.6 + 4} 8H${x * 0.6 + 1.4}Z`} fill="#FFFFFF" opacity={0.2 + 0.03 * Math.sin(f / 5)} /><path d={`M${x * 0.6 + 9.6} -10H${x * 0.6 + 10.4}L${x * 0.6 + 5.8} 8H${x * 0.6 + 5}Z`} fill="#FFFFFF" opacity={0.18} />
    <path d="M-12 -6.4C-6 -8.6 6 -8.6 12 -6.4" fill="none" stroke="#FFFFFF" strokeWidth={0.45} opacity={0.7} />
  </g>
);
const Shot3: React.FC<{l: number}> = ({l}) => {
  const q = l / 26, turn = mix(-0.62, -0.06, ramp(l, 3, 20, EASE.inOut)), S = mix(23.5, 25.2, q), X = 556, Y = 850;
  const sun = mix(-15, 6.5, ramp(l, 2, 25, EASE.inOut)), g = GLEAM_AT - HERO_CUTS[2], star = l < g - 4 ? 0 : ramp(l, g - 4, g) * (1 - 0.75 * ramp(l, g + 1, g + 10));
  const L: Lens = {F: 1500, eye: 1.3, vx: 230, hy: 1130};
  // the star sits where the sun is on her glass
  const gx = X + (turn * 4 + sun * 0.95 - 3.4) * 1.08 * S, gy = Y + 54;
  return (
    <>
      <Svg s={1.12} x={-q * 16} style={{filter: 'blur(9px)', transform: 'scale(1.06)'}}><StreetDefs u="h3" /><Street L={L} f={l + 140} u="h3" sun={[230, 880, 240]} rays={0.8} /></Svg>
      <Svg>
        <StreetDefs u="h3b" /><RimFilter id="h3rim" w={11} dy={4} />
        <Mist f={l} u="h3b" y={1420} h={190} o={0.7} seed={4} v={2} />
        <g filter="url(#h3rim)"><g transform={`translate(${X} ${(Y + HER_HEAD * S + Math.sin(l * 0.9) * 2).toFixed(2)}) scale(${S.toFixed(3)})`}>
          <RiderFront look={LOOK9.PRIYA} frame={l} pose="idle" breathe tic={false} energy={0} contactShadow={false} headTurn={turn} headTilt={mix(2.5, -1.5, ramp(l, 4, 22, EASE.inOut))} headPitch={mix(0.12, -0.04, q)} visorArt={<Sunrise x={sun} f={l} />} reach={{a: {to: [-24, -104], k: 1, z: 1, fs: 0.84}, b: {to: [24, -104], k: 1, z: 1, fs: 0.84}}} />
        </g></g>
        <Rays f={l + 140} u="h3b" x={-190} y={700} k={0.4} />
        {star > 0 ? <g transform={`translate(${gx.toFixed(1)} ${gy}) rotate(${(l * 1.5).toFixed(1)})`} style={{mixBlendMode: 'screen'}}><circle r={300 * star} fill="url(#h3blamp)" opacity={0.7} /><path d={`M0 ${-330 * star}L9 -9L${430 * star} 0L9 9L0 ${330 * star}L-9 9L${-430 * star} 0L-9 -9Z`} fill="#FFFFFF" /></g> : null}
        <Drops f={l * 0.5} seed={31} n={34} />
      </Svg>
      <Flash k={0.4 * (1 - ramp(l, 0, 5))} />
    </>
  );
};
/** the hero entry inside the arrival scene; l = frames since the start of the `hero` beat */
export const HeroEntry: React.FC<{l: number}> = ({l}) => (
  <AbsoluteFill style={{background: '#2A1B4E', overflow: 'hidden'}}>
    {l < HERO_CUTS[1] ? <Shot1 l={l} /> : l < HERO_CUTS[2] ? <Shot2 l={l - HERO_CUTS[1]} /> : <Shot3 l={l - HERO_CUTS[2]} />}
  </AbsoluteFill>
);

/* ---------- the tease ---------- */
const TRIO: {who: Who9; x: number; y: number; s: number; lag: number; lean: number}[] = [
  {who: 'CREATOR', x: 505, y: 2370, s: 10, lag: 2, lean: 3}, {who: 'LATIF', x: 195, y: 2480, s: 9.8, lag: 4, lean: 2}, {who: 'CHAPRII', x: 805, y: 2440, s: 10, lag: 0, lean: 4},
];
const Trio: React.FC<{l: number}> = ({l}) => (
  <>
    {TRIO.map(({who, x, y, s, lag, lean}, i) => {
      const t = l - 3 - lag, snap = ramp(t, 0, 4, EASE.out), ring = Math.exp(-Math.max(0, t) / 4) * Math.cos(Math.max(0, t) * 0.95), sq = t < 0 ? Math.sin(Math.min(1, Math.max(0, (t + 4) / 4)) * Math.PI * 0.5) : 0;
      const thump = pulseOf(l, TEASE_BEATS.map((b) => b - TEASE_CUTS[1]));
      const sy = t < 0 ? 1 - 0.05 * sq : 1 + 0.045 * snap * ring + 0.012 * thump, rot = lean * snap * (0.8 + 0.3 * ring);
      return (
        <g key={who} transform={`translate(${x} ${y}) rotate(${rot.toFixed(2)}) scale(${(s * (2 - sy)).toFixed(3)} ${(s * sy).toFixed(3)})`}>
          <RiderFront look={LOOK9[who]} frame={l + i * 13} pose="idle" tic={false} contactShadow={false} headTurn={mix(-0.2, 0.22, snap)} headTilt={snap * (4 + i * 3)} headPitch={-0.12 * snap} shrug={0.3 * snap * (1 - ramp(t, 8, 26))} jaw={t < 0 ? 0 : snap * (1 - 0.3 * ramp(t, 12, 30))}
            visorArt={<VisorHearts id={`tz${i}`} f={l} on={3 + lag} beats={TEASE_BEATS.map((b) => b - TEASE_CUTS[1])} />} />
        </g>
      );
    })}
  </>
);
const TeaseHearts: React.FC<{l: number}> = ({l}) => {
  const k = l / 30, sh = shake(l, 7, 7, 3);
  return (
    <>
      <AbsoluteFill style={{filter: 'blur(7px)', transform: `scale(${2.1 + 0.1 * k}) translate(${20 - k * 10}px, -120px)`}}><KolkataMeetPoint frame={l} light={0.3} noTaxi /></AbsoluteFill>
      <Svg s={1.02 + 0.09 * EASE.out(k)} x={sh.x} y={sh.y}><RimFilter id="tzr" w={6} /><g filter="url(#tzr)"><Trio l={l} /></g></Svg>
      <Flash k={0.35 * (1 - ramp(l, 0, 4))} />
    </>
  );
};
/** the picture freezes: flat colour, white cut-out line, halftone */
const TeaseFreeze: React.FC<{l: number}> = ({l}) => {
  const p = 1 + 0.07 * (1 - ramp(l, 0, 4, EASE.out)) + 0.0015 * l;
  return (
    <AbsoluteFill style={{background: C4.red}}>
      <Svg s={1.1 * p} r={-2}>
        <pattern id="tzd" width={44} height={44} patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx={22} cy={22} r={15} fill="#FF7FB0" /></pattern>
        <pattern id="tzi" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(24)"><circle cx={8} cy={8} r={4.6} fill="#161516" /></pattern>
        <linearGradient id="tzg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF" /><stop offset="0.7" stopColor="#000" /></linearGradient><mask id="tzm"><rect x={-200} y={-200} width={1480} height={2320} fill="url(#tzg)" /></mask>
        <linearGradient id="tzh" x1="0" y1="0" x2="0" y2="1"><stop offset="0.35" stopColor="#000" /><stop offset="1" stopColor="#FFF" /></linearGradient><mask id="tzn"><rect x={-200} y={-200} width={1480} height={2320} fill="url(#tzh)" /></mask>
        <filter id="tzo" filterUnits="userSpaceOnUse" x={-200} y={-100} width={1480} height={2140} colorInterpolationFilters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius={11} result="d" /><feFlood floodColor="#FFFFFF" /><feComposite in2="d" operator="in" result="w" /><feMerge><feMergeNode in="w" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <rect x={-200} y={-200} width={1480} height={2320} fill="url(#tzd)" mask="url(#tzm)" />
        <g filter="url(#tzo)"><g style={{filter: 'contrast(1.3) saturate(1.35) brightness(1.1)'}}><Trio l={29} /></g></g>
        <rect x={-200} y={-200} width={1480} height={2320} fill="url(#tzi)" mask="url(#tzn)" opacity={0.42} />
      </Svg>
      <Flash k={0.85 * (1 - ramp(l, 0, 3))} />
    </AbsoluteFill>
  );
};
export const TeaseScene: React.FC = () => {
  const f = useSF();
  if (f < TEASE_CUTS[1]) {
    const q = f / 34, dT = mix(4.1, 3.05, EASE.out(q) * 0.5 + q * 0.5);
    return <AbsoluteFill style={{background: '#2A1B4E', overflow: 'hidden'}}><Front l={f} u="tz" L={{F: 2250, eye: mix(0.42, 0.5, q), vx: 540, hy: 1120}} d={dT} rx={-(dT - 3.2) * 0.25} lit={mix(0.75, 1, ramp(f, 0, 8))} r={mix(7.5, 4.5, q)} s={1.16} sun={[660, 760, 270]} heading={14} turn={mix(0.14, 0, q)} lampK={1.1} /></AbsoluteFill>;
  }
  return <AbsoluteFill style={{overflow: 'hidden', background: '#161516'}}>{f < FREEZE_AT ? <TeaseHearts l={f - TEASE_CUTS[1]} /> : <TeaseFreeze l={f - FREEZE_AT} />}</AbsoluteFill>;
};
