import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C4, T} from '../../../components/edu4/kit';
import {CHASE, ExpresswayChase} from '../../../components/env/ExpresswayChase';
import {Cockpit, type CockpitBike, type CockpitProps} from '../../../components/moto/cockpit';

/** Rear of a plain hatchback, origin = ground centre, 1 unit = 1 cm. No badge, blank plate. */
export const CarRear: React.FC<{brake: number}> = ({brake}) => (
  <g strokeLinejoin="round">
    <ellipse cx={0} cy={0} rx={96} ry={8} fill="#0D0F12" opacity={0.4} />
    <rect x={-78} y={-34} width={26} height={34} rx={6} fill="#17191C" /><rect x={52} y={-34} width={26} height={34} rx={6} fill="#17191C" />
    <path d="M -84 -26 Q -90 -78 -80 -92 L -62 -140 Q -58 -148 -46 -148 H 46 Q 58 -148 62 -140 L 80 -92 Q 90 -78 84 -26 Z" fill="#E8E6E0" stroke={C4.ink} strokeWidth={4} />
    <path d="M -66 -96 L -52 -136 H 52 L 66 -96 Z" fill="#27313C" stroke={C4.ink} strokeWidth={3} />
    <path d="M -40 -100 L -30 -132 H -14 L -24 -100 Z" fill="#FFFFFF" opacity={0.16} />
    <path d="M -84 -44 H 84 V -26 H -84 Z" fill="#8D9096" stroke={C4.ink} strokeWidth={3} />
    <rect x={-26} y={-66} width={52} height={15} rx={2} fill="#FFFFFF" stroke={C4.ink} strokeWidth={2} />
    {[-1, 1].map((s) => (
      <g key={s}>
        {brake > 0 ? <ellipse cx={s * 72} cy={-76} rx={62} ry={48} fill="#FF2A1A" opacity={0.34 * brake} /> : null}
        <rect x={s > 0 ? 58 : -84} y={-90} width={26} height={30} rx={6} fill={brake > 0.5 ? '#FF2A1A' : '#7A1C16'} stroke={C4.ink} strokeWidth={3} />
        {brake > 0.5 ? <rect x={s > 0 ? 64 : -78} y={-84} width={14} height={12} rx={4} fill="#FFD9D2" /> : null}
      </g>
    ))}
    {brake > 0.5 ? <rect x={-24} y={-145} width={48} height={7} rx={3} fill="#FF2A1A" /> : null}
  </g>
);

/** What the rider sees. focus 1 = eyes on the phone (road blurred), 0 = eyes on the road. */
export const RiderPOV: React.FC<{f: number; dist: number; gap: number; brake: number; focus: number; msg?: number; shakeY?: number; /** 0 = phone on the bar, 1 = put away */ away?: number; /** false = no phone or mount at all */ phone?: boolean; /** whose cockpit (default the R15) */ bike?: CockpitBike; /** km/h on the instruments (default 60) */ speed?: number} & Omit<CockpitProps, 'frame' | 'dist' | 'speed'>> = ({f, dist, gap, brake, focus, msg = 1, shakeY = 0, away = 0, phone = true, bike = 'r15', speed = 60, ...hud}) => {
  const p = CHASE.project(0, gap);
  const b = 7 * focus;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{filter: b > 0.2 ? `blur(${b.toFixed(1)}px)` : undefined, transform: `translateY(${(-120 + shakeY).toFixed(1)}px) scale(1.16)`}}>
        <ExpresswayChase frame={f} distance={dist}><g transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${p.s.toFixed(3)})`}><CarRear brake={brake} /></g></ExpresswayChase>
      </AbsoluteFill>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, transform: `translateY(${(shakeY * 0.4).toFixed(1)}px)`}}>
        <Cockpit bike={bike} frame={f} dist={dist} speed={speed} {...hud} />
        {phone ? <g transform={bike === 'ronin' ? 'translate(484 0)' : undefined}>
        {/* phone on its mount */}
        <rect x={273} y={1220} width={50} height={110} fill="#2A2C31" stroke={C4.ink} strokeWidth={8} />
        <g transform={`translate(${(298 - 60 * away).toFixed(1)} ${(1010 + 1150 * away).toFixed(1)}) rotate(${(-14 * away).toFixed(1)}) scale(${(1 + 0.03 * focus).toFixed(3)})`}>
          {focus > 0 ? <rect x={-200} y={-300} width={400} height={600} rx={70} fill="#FFFFFF" opacity={0.18 * focus} /> : null}
          <rect x={-162} y={-262} width={324} height={524} rx={42} fill="#0A0B0D" stroke="#5B5E63" strokeWidth={7} />
          <rect x={-144} y={-244} width={288} height={488} rx={28} fill="#1A2230" />
          <rect x={-46} y={-232} width={92} height={24} rx={12} fill="#000" />
          <T x={0} y={-164} t="9:14" size={56} face="mono" fill="#FFFFFF" rc="pov-clock" />
          {msg > 0 ? (
            <g transform={`translate(0 ${(-30 * (1 - msg)).toFixed(1)})`} opacity={msg}>
              <rect x={-130} y={-124} width={260} height={150} rx={26} fill="#F4F1EA" />
              <circle cx={-92} cy={-84} r={24} fill={C4.red} /><T x={-92} y={-73} t="B" size={30} fill="#FFFFFF" rc="pov-i" />
              <T x={-56} y={-73} t="Bhai" size={32} anchor="start" rc="pov-n" />
              <T x={-108} y={-10} t="Kahan ho??" size={38} anchor="start" maxW={216} rc="pov-m" />
            </g>
          ) : null}
          <rect x={-130} y={48} width={260} height={60} rx={30} fill="#2E3A4E" /><T x={-104} y={89} t={'typing' + '.'.repeat(1 + (Math.floor(f / 6) % 3))} size={30} anchor="start" fill="#C9D3E2" rc="pov-t" />
          {[0, 1, 2].map((r) => Array.from({length: 7}, (_, i) => <rect key={`${r}${i}`} x={-132 + i * 38} y={126 + r * 37} width={32} height={30} rx={6} fill={(Math.floor(f / 4) * 5 + 3) % 21 === r * 7 + i ? '#FFFFFF' : '#3A475C'} />))}
        </g>
        </g> : null}
      </svg>
    </AbsoluteFill>
  );
};

/** Red band that carries the promise from frame 1 (same look as the Ep01 opening). */
export const PromiseBand: React.FC<{k?: number; out?: number; lines?: [string, string, string]}> = ({k = 1, out = 0, lines = ['1 SECOND', '= 17 METRES', 'AT 60 KM/H']}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, transform: `translateY(${(-720 * out).toFixed(1)}px) scale(${k.toFixed(3)})`, transformOrigin: '540px 400px'}}>
    <rect x={-60} y={-60} width={1200} height={700} fill={C4.red} /><rect x={-60} y={632} width={1200} height={12} fill={C4.ink} />
    <T x={540} y={380} t={lines[0]} size={168} face="head" maxW={936} rc="pb-1" />
    <T x={540} y={546} t={lines[1]} size={168} face="head" fill="#FFFFFF" maxW={936} rc="pb-2" />
    <T x={540} y={606} t={lines[2]} size={38} rc="pb-3" />
  </svg>
);
