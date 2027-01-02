import React from 'react';
import {HUNTER} from '../../../../components/characters/looks';
import {LeverArt, PedalArt} from '../../../../components/edu4/CloseupArt';
import {BikeView, bikeViewPoint} from '../../../../components/moto/views/BikeView';
import {EASE, ramp} from '../../../../lib/anim';
import {Backdrop, Glint, INK, W, XY, pol, pt} from './art';

/**
 * L, lights (panel units). Engine off, ignition on.
 *   LightsFront  the Hunter head-on in a dimmed garage: headlight on (dip, one flash of main beam), then the left and the right indicator
 *   LightsRear   from behind: tail light on; the brake light answers the front lever, then the pedal (two round insets show which);
 *                last a glint on each mirror
 */
const S = 5;
const P = (view: 'front' | 'rear', q: [number, number, number], o: XY): XY => { const p = bikeViewPoint('hunter350', view, q); return [o[0] + p[0] * S, o[1] + p[1] * S]; };
const Defs: React.FC = () => (
  <defs>
    <radialGradient id="gl-white"><stop offset="0" stopColor="#FFFFFF" stopOpacity={1} /><stop offset="0.25" stopColor="#FFF6CF" stopOpacity={0.85} /><stop offset="1" stopColor="#FFE9A0" stopOpacity={0} /></radialGradient>
    <radialGradient id="gl-amber"><stop offset="0" stopColor="#FFF2C2" stopOpacity={1} /><stop offset="0.3" stopColor="#FFB01F" stopOpacity={0.9} /><stop offset="1" stopColor="#FF9A00" stopOpacity={0} /></radialGradient>
    <radialGradient id="gl-red"><stop offset="0" stopColor="#FFD9D2" stopOpacity={1} /><stop offset="0.3" stopColor="#FF3B2A" stopOpacity={0.9} /><stop offset="1" stopColor="#FF2A1A" stopOpacity={0} /></radialGradient>
  </defs>
);
const Rays: React.FC<{c: XY; r0: number; r1: number; n: number; color: string; w?: number; a0?: number}> = ({c, r0, r1, n, color, w = 7, a0 = 0}) => (
  <g strokeLinecap="round">
    {Array.from({length: n}, (_, i) => { const a = a0 + (i * 360) / n; return <g key={i}><path d={`M ${pt(pol(c, r0, a))} L ${pt(pol(c, r1, a))}`} stroke={INK} strokeWidth={w + 6} /><path d={`M ${pt(pol(c, r0, a))} L ${pt(pol(c, r1, a))}`} stroke={color} strokeWidth={w} /></g>; })}
  </g>
);
const Dim: React.FC<{floorY: number}> = ({floorY}) => (
  <g>
    <Backdrop floorY={floorY} />
    <rect x={0} y={0} width={818} height={700} fill="#15171C" opacity={0.46} />
  </g>
);

export type FrontTimes = {from: number; head: number; ind: number};
export const LightsFront: React.FC<{f: number; t: FrontTimes}> = ({f, t}) => {
  const O: XY = [409, 652];
  const on = f >= t.head;
  const k = ramp(f, t.head, t.head + 5, EASE.out), main = ramp(f, t.head + 9, t.head + 12, EASE.out) * (1 - ramp(f, t.head + 17, t.head + 20, EASE.in));
  const left = f >= t.ind - 1 && f < t.ind + 8, right = f >= t.ind + 11 && f < t.ind + 20;
  const hl = P('front', [0, -87.85, 122.9], O), il = P('front', [-19, -75.9, 118.6], O), ir = P('front', [19, -75.9, 118.6], O);
  const blink = (p: XY, s: 1 | -1) => (
    <g>
      <circle cx={p[0]} cy={p[1]} r={96} fill="url(#gl-amber)" />
      <g strokeLinecap="round">{[-34, 0, 34].map((a) => { const b = s > 0 ? a : 180 + a; return <g key={a}><path d={`M ${pt(pol(p, 54, b))} L ${pt(pol(p, 92, b))}`} stroke={INK} strokeWidth={15} /><path d={`M ${pt(pol(p, 54, b))} L ${pt(pol(p, 92, b))}`} stroke="#FFB01F" strokeWidth={8} /></g>; })}</g>
    </g>
  );
  return (
    <g>
      <Defs />
      <Dim floorY={O[1] - 10} />
      {/* the pool the headlight throws on the floor toward us */}
      {k > 0.01 ? <ellipse cx={O[0]} cy={O[1] + 26} rx={300 + 60 * main} ry={34} fill="#FFF0B8" opacity={(0.3 + 0.2 * main) * k} /> : null}
      <g transform={`translate(${O[0]} ${O[1]}) scale(${S})`}><BikeView variant="hunter350" view="front" headlight={on} indicator={left ? 'left' : right ? 'right' : null} /></g>
      {k > 0.01 ? (
        <g opacity={k}>
          <circle cx={hl[0]} cy={hl[1]} r={150 + 70 * main} fill="url(#gl-white)" />
          <Rays c={hl} r0={74 + 10 * main} r1={112 + 44 * main} n={10} color="#FFE48A" a0={18} />
        </g>
      ) : null}
      {left ? blink(il, il[0] > O[0] ? 1 : -1) : null}
      {right ? blink(ir, ir[0] > O[0] ? 1 : -1) : null}
    </g>
  );
};

export type RearTimes = {from: number; tail: number; lever: number; pedal: number; mirrors: number};
const Inset: React.FC<{f: number; at: number; c: XY; r: number; id: string; hot: boolean; to: XY; children: React.ReactNode}> = ({f, at, c, r, id, hot, to, children}) => {
  const k = ramp(f, at, at + 8, EASE.out);
  if (k <= 0.01) return null;
  const d = Math.hypot(to[0] - c[0], to[1] - c[1]) || 1, e: XY = [c[0] + ((to[0] - c[0]) / d) * (r + 6), c[1] + ((to[1] - c[1]) / d) * (r + 6)];
  return (
    <g>
      {/* the wire from the control to the lamp: it lights when the control is worked */}
      <g opacity={k} strokeLinecap="round" fill="none">
        <path d={`M ${pt(e)} L ${pt(to)}`} stroke={INK} strokeWidth={14} /><path d={`M ${pt(e)} L ${pt(to)}`} stroke={hot ? '#FF4A38' : '#F4F0E6'} strokeWidth={7} strokeDasharray={hot ? undefined : '2 14'} />
      </g>
      <g transform={`translate(${c[0]} ${c[1]}) scale(${k.toFixed(3)}) translate(${-c[0]} ${-c[1]})`}>
        <clipPath id={id}><circle cx={c[0]} cy={c[1]} r={r - 3} /></clipPath>
        <circle cx={c[0]} cy={c[1]} r={r} fill="#EDE7DA" />
        <g clipPath={`url(#${id})`}>{children}</g>
        <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={INK} strokeWidth={W + 3} />
        <circle cx={c[0]} cy={c[1]} r={r} fill="none" stroke={hot ? '#FF4A38' : '#F4F0E6'} strokeWidth={5} />
      </g>
    </g>
  );
};
export const LightsRear: React.FC<{f: number; t: RearTimes}> = ({f, t}) => {
  const O: XY = [286, 652];
  const tail = ramp(f, t.tail, t.tail + 6, EASE.out);
  const sq = ramp(f, t.lever, t.lever + 6, EASE.out) * (1 - ramp(f, t.lever + 14, t.lever + 20, EASE.inOut));
  const pr = ramp(f, t.pedal, t.pedal + 6, EASE.out) * (1 - ramp(f, t.pedal + 14, t.pedal + 20, EASE.inOut));
  const byLever = sq > 0.3, byPedal = pr > 0.3, brake = byLever || byPedal;
  const tl = P('rear', [0, -82.4, -17.3], O), ml = P('rear', [-36.6, -123.6, 96], O), mr = P('rear', [36.6, -123.6, 96], O);
  const cL: XY = [634, 176], cP: XY = [634, 468];
  return (
    <g>
      <Defs />
      <Dim floorY={O[1] - 10} />
      <g transform={`translate(${O[0]} ${O[1]}) scale(${S})`}><BikeView variant="hunter350" view="rear" headlight={false} brakeLight={brake} /></g>
      {tail > 0.01 ? <circle cx={tl[0]} cy={tl[1]} r={brake ? 150 : 76} fill="url(#gl-red)" opacity={tail * (brake ? 1 : 0.8)} /> : null}
      {tail > 0.01 && !brake ? <circle cx={tl[0]} cy={tl[1]} r={13} fill="#FF6A55" opacity={tail} /> : null}
      {brake ? <g><circle cx={tl[0]} cy={tl[1]} r={22} fill="#FFE9E4" /><Rays c={tl} r0={46} r1={86} n={10} color="#FF4A38" a0={18} /></g> : null}
      <Inset f={f} at={t.lever - 20} c={cL} r={132} id="gl-in-lever" hot={byLever} to={[tl[0] + 30, tl[1] - 12]}>
        <g transform={`translate(${cL[0] - 8} ${cL[1] - 70}) scale(1.32)`}><LeverArt look={HUNTER} reach={1} squeeze={0.5 * sq} hot={byLever} /></g>
      </Inset>
      <Inset f={f} at={t.pedal - 20} c={cP} r={132} id="gl-in-pedal" hot={byPedal} to={[tl[0] + 30, tl[1] + 12]}>
        <rect x={cP[0] - 140} y={cP[1] + 74} width={280} height={70} fill="#BDB6A8" />
        <g transform={`translate(${cP[0] - 40} ${cP[1] + 30}) scale(1.24)`}><PedalArt look={HUNTER} reach={1} press={0.8 * pr} /></g>
      </Inset>
      <Glint f={f} at={t.mirrors} x={ml[0]} y={ml[1]} r={44} /><Glint f={f} at={t.mirrors + 3} x={mr[0]} y={mr[1]} r={44} />
    </g>
  );
};
