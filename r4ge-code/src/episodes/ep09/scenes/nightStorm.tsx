import React from 'react';
import {AbsoluteFill} from 'remotion';
import {hash, noise1} from '../../../lib/anim';
import {FrameSvg, Parked, Stander, type Act} from './common';

const h01 = (n: number) => (hash(n) + 1) / 2;

/** Light filters for things drawn in daylight colours: the storm's dark, the phone's cold light, the lightning. */
export const LightDefs: React.FC = () => (
  <defs>
    <filter id="n9-dark" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB"><feColorMatrix values="0.46 0 0 0 0.012  0 0.5 0 0 0.022  0 0 0.66 0 0.045  0 0 0 1 0" /></filter>
    <filter id="n9-cold" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB"><feColorMatrix values="1.05 0 0 0 0.09  0 1.3 0 0 0.17  0 0 1.6 0 0.25  0 0 0 1 0" /></filter>
    <filter id="n9-soft" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="26" /></filter>
    <filter id="n9-soft2" x="-150%" y="-20%" width="400%" height="140%"><feGaussianBlur stdDeviation="9" /></filter>
  </defs>
);

/** Slanted rain in three depths; one path per depth, looping on the frame. */
export const Rain: React.FC<{f: number; k?: number; near?: boolean}> = ({f, k = 1, near = true}) => (
  <FrameSvg style={{opacity: k}}>
    {[{n: 90, len: 46, v: 62, w: 2.4, o: 0.32}, {n: 48, len: 92, v: 96, w: 3.6, o: 0.36}, ...(near ? [{n: 13, len: 210, v: 150, w: 7, o: 0.24}] : [])].map((L, d) => {
      const H = 2300;
      const p = Array.from({length: L.n}, (_, i) => {
        const y = ((h01(i * 3 + d * 500) * H + f * L.v * (0.9 + 0.2 * h01(i + d * 70))) % H) - 230;
        const x = h01(i * 7 + d * 900) * 1400 - 40 - y * 0.16;
        return `M ${x.toFixed(0)} ${y.toFixed(0)} l ${(-L.len * 0.16).toFixed(1)} ${L.len}`;
      }).join(' ');
      return <path key={d} d={p} stroke="#C4D6F2" strokeWidth={L.w} strokeLinecap="round" opacity={L.o} />;
    })}
  </FrameSvg>
);

export const boltPath = (x: number, y0: number, y1: number, seed: number, amp = 60, n = 11) => {
  const pts: [number, number][] = Array.from({length: n + 1}, (_, i) => [x + (i ? hash(seed + i * 3) * amp : 0) + (i / n) * hash(seed) * 120, y0 + ((y1 - y0) * i) / n]);
  const main = 'M ' + pts.map((p) => `${p[0].toFixed(0)} ${p[1].toFixed(0)}`).join(' L ');
  const forks = [3, 5, 7].map((i) => { const [a, b] = pts[i], s = i % 2 ? 1 : -1; return `M ${a.toFixed(0)} ${b.toFixed(0)} l ${s * 70} ${54 + hash(seed + i) * 16} l ${s * 26} 66 l ${s * 74} 58`; }).join(' ');
  return {main, forks};
};
export const Bolt: React.FC<{x: number; y0?: number; y1: number; seed: number; k: number; w?: number}> = ({x, y0 = -40, y1, seed, k, w = 14}) => {
  if (k <= 0.02) return null;
  const b = boltPath(x, y0, y1, seed);
  return (
    <g fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={Math.min(1, k * 1.3)}>
      <path d={b.main} stroke="#8FB4FF" strokeWidth={w * 5} opacity={0.4} filter="url(#n9-soft2)" />
      <path d={b.forks} stroke="#DCE8FF" strokeWidth={w * 0.5} />
      <path d={b.main} stroke="#FFFFFF" strokeWidth={w} />
    </g>
  );
};

/** three decks of heavy cloud: each a row of overlapping lumps, outlined together (outline first, fill on top) */
const CLOUDS = [
  {y: 40, ry: 170, c: '#0B111D', l: '#C9DAFF', v: 1.1, s: 1, n: 8},
  {y: 250, ry: 150, c: '#131D2F', l: '#A9C2F4', v: 0.7, s: 2, n: 9},
  {y: 470, ry: 105, c: '#1D2A40', l: '#8FACE4', v: 0.4, s: 3, n: 10},
];
const lumps = (c: (typeof CLOUDS)[number], f: number) => Array.from({length: c.n}, (_, i) => {
  const q = c.s * 50 + i;
  return {cx: -120 + (i * 1320) / (c.n - 1) + hash(q) * 50 + Math.sin(f * 0.02 + c.s) * 20 - f * 0.5 * c.v, cy: c.y + hash(q + 20) * c.ry * 0.42, rx: 150 + 95 * h01(q + 30), ry: c.ry * (0.62 + 0.5 * h01(q + 40))};
});
/** Storm sky, low horizon at `HOR`, wet two-lane road running to it. `flash` 0..1 = lightning. */
export const HOR = 1130;
export const StormSky: React.FC<{f: number; flash: number}> = ({f, flash}) => (
  <>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #0A0F19 0%, #16223A 34%, #38506F 57%, #4A6484 59%)'}} />
    <AbsoluteFill style={{opacity: flash, background: 'linear-gradient(180deg, #7F9CD6 0%, #C6D7F8 40%, #EEF4FF 60%)'}} />
    <FrameSvg>
      {CLOUDS.slice().reverse().map((c) => {
        const L = lumps(c, f);
        return (
          <g key={c.y}>
            <g opacity={0.14 + flash * 0.8}>{L.map((e, i) => <ellipse key={i} {...e} fill={c.l} stroke={c.l} strokeWidth={9} />)}</g>
            <rect x={-300} y={-300} width={1700} height={c.y + 300} fill={c.c} />
            {L.map((e, i) => <ellipse key={i} {...e} fill={c.c} />)}
            {L.map((e, i) => <ellipse key={i} cx={e.cx - e.rx * 0.2} cy={e.cy + e.ry * 0.35} rx={e.rx * 0.55} ry={e.ry * 0.3} fill={c.l} opacity={0.04 + flash * 0.16} />)}
          </g>
        );
      })}
    </FrameSvg>
  </>
);

const LAMP = {x: 905, top: 455};
export const WetRoad: React.FC<{f: number; flash: number; lamp: number}> = ({f, flash, lamp}) => (
  <g>
    {/* tree line, a far pole line */}
    <path d={`M -20 ${HOR} L -20 1050 ${Array.from({length: 23}, (_, i) => `Q ${i * 50 - 5} ${1000 + 34 * hash(i + 3)} ${i * 50 + 25} ${1052 + 16 * hash(i + 60)}`).join(' ')} L 1120 ${HOR} Z`} fill="#0B111B" />
    <rect x={-20} y={HOR} width={1120} height={820} fill="#111824" />
    <path d={`M 560 ${HOR} L 640 ${HOR} L 1700 1950 L -620 1950 Z`} fill="#1B2433" />
    <path d={`M 560 ${HOR} L 640 ${HOR} L 1700 1950 L -620 1950 Z`} fill="#A9C2F0" opacity={0.06 + flash * 0.45} />
    <path d={`M 599 ${HOR + 6} L 601 ${HOR + 6} L 604 ${HOR + 60} L 594 ${HOR + 60} Z M 590 ${HOR + 105} L 607 ${HOR + 105} L 614 ${HOR + 220} L 576 ${HOR + 220} Z M 566 ${HOR + 310} L 620 ${HOR + 310} L 634 ${HOR + 540} L 536 ${HOR + 540} Z`} fill="#D7DEE8" opacity={0.35} />
    {/* sky and lamp mirrored in the water: broken bands that shimmer */}
    {Array.from({length: 26}, (_, i) => {
      const y = HOR + 14 + i * i * 1.12, w = 24 + i * 9, sh = Math.sin(f * 0.35 + i * 1.7) * (4 + i * 0.8);
      return <g key={i}><ellipse cx={LAMP.x + sh} cy={y} rx={w * 0.55} ry={1.6 + i * 0.36} fill="#FFBE5A" opacity={0.42 * lamp * (1 - i / 34)} /><ellipse cx={120 + sh * 1.6 + 760 * h01(i + 5)} cy={y + 6} rx={40 + i * 7} ry={1.2 + i * 0.26} fill="#8FB0E6" opacity={0.16 + flash * 0.5} /></g>;
    })}
    {/* rain hitting the water */}
    {Array.from({length: 34}, (_, i) => {
      const t = f + i * 5, p = (t % 9) / 9, c = Math.floor(t / 9), dep = h01(i * 13 + c * 31), y = HOR + 30 + dep * dep * 700, r = (6 + dep * 38) * p;
      return <ellipse key={i} cx={h01(i * 29 + c * 17) * 1080} cy={y} rx={r} ry={r * 0.24} fill="none" stroke="#CFE0FF" strokeWidth={2 + dep * 1.5} opacity={(1 - p) * 0.55} />;
    })}
  </g>
);

export const Lamp: React.FC<{lamp: number}> = ({lamp}) => (
  <g>
    <defs><linearGradient id="n9-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFCB73" stopOpacity="0.5" /><stop offset="1" stopColor="#FFCB73" stopOpacity="0" /></linearGradient></defs>
    <path d={`M ${LAMP.x - 44} ${LAMP.top + 22} L ${LAMP.x + 44} ${LAMP.top + 22} L ${LAMP.x + 260} 1230 L ${LAMP.x - 300} 1230 Z`} fill="url(#n9-cone)" opacity={lamp} />
    <path d={`M 1010 1190 V 500 C 1010 440 980 430 ${LAMP.x + 40} 436`} fill="none" stroke="#080B12" strokeWidth={17} />
    <path d={`M ${LAMP.x - 58} 456 C ${LAMP.x - 48} 424 ${LAMP.x + 48} 416 ${LAMP.x + 62} 440 L ${LAMP.x + 56} 462 Z`} fill="#0B0E16" />
    <ellipse cx={LAMP.x} cy={LAMP.top + 8} rx={50} ry={11} fill="#FFE9B8" opacity={0.15 + 0.85 * lamp} />
    <circle cx={LAMP.x} cy={LAMP.top + 12} r={120} fill="#FFC05A" opacity={0.3 * lamp} filter="url(#n9-soft)" />
  </g>
);

export type StormProps = {f: number; flash: number; cap: Act; more?: Partial<React.ComponentProps<typeof Stander>['more']>; phone: {x: number; y: number; k: number; r?: number}; lampOn?: number; bolts?: React.ReactNode; children?: React.ReactNode};
export const CAP_AT = {x: 250, y: 1318, s: 4.15} as const;
/** The whole wide set in frame px: zoom it with <Focus>. The rain in front of the lens is a separate layer. */
export const StormSet: React.FC<StormProps> = ({f, flash, cap, more, phone, lampOn = 1, bolts, children}) => {
  const lamp = lampOn * (0.86 + 0.14 * noise1(f * 0.55, 4));
  const bike = <Parked who="CAPTAIN" f={0} x={455} y={1286} s={3.1} />;
  const man = <Stander who="CAPTAIN" f={f} {...CAP_AT} a={cap} more={more} />;
  const both = <>{bike}{man}</>;
  return (
    <>
      <StormSky f={f} flash={flash} />
      <FrameSvg>
        <LightDefs />
        <defs>
          <radialGradient id="n9-ph" gradientUnits="userSpaceOnUse" cx={phone.x} cy={phone.y} r={phone.r ?? 230}><stop offset="0" stopColor="#fff" stopOpacity={phone.k} /><stop offset="0.45" stopColor="#fff" stopOpacity={phone.k * 0.62} /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
          <mask id="n9-phm" maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}><rect width={1080} height={1920} fill="url(#n9-ph)" /></mask>
          <linearGradient id="n9-rf" gradientUnits="userSpaceOnUse" x1="0" y1="1290" x2="0" y2="1780"><stop offset="0" stopColor="#fff" stopOpacity="0.6" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <mask id="n9-rfm" maskUnits="userSpaceOnUse" x={0} y={1290} width={1080} height={630}><rect y={1290} width={1080} height={630} fill="url(#n9-rf)" /></mask>
          <filter id="n9-wet" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.008 0.06" numOctaves={2} seed={5 + Math.floor(f / 3)} />
            <feDisplacementMap in="SourceGraphic" scale={26} xChannelSelector="R" yChannelSelector="G" />
            <feColorMatrix values="0.6 0 0 0 0.02  0 0.6 0 0 0.03  0 0 0.75 0 0.05  0 0 0 1 0" />
          </filter>
        </defs>
        {bolts}
        <WetRoad f={f} flash={flash} lamp={lamp} />
        <Lamp lamp={lamp} />
        <g mask="url(#n9-rfm)"><g filter="url(#n9-wet)"><g transform="translate(0 2620) scale(1 -1)">{both}</g></g></g>
        <g filter="url(#n9-dark)">{both}</g>
        {/* lamp from the right, the phone's cold light, the lightning: the same drawing, lit, through a mask */}
        {phone.k > 0.02 ? <g mask="url(#n9-phm)"><g filter="url(#n9-cold)">{both}</g></g> : null}
        {flash > 0.03 ? <g opacity={flash * 0.7} filter="url(#n9-cold)">{both}</g> : null}
        {phone.k > 0.02 ? <circle cx={phone.x} cy={phone.y} r={120} fill="#9CC4FF" opacity={phone.k * 0.34} filter="url(#n9-soft)" /> : null}
        {children}
      </FrameSvg>
    </>
  );
};
