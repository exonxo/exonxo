import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {lookAt} from '../../../components/corner/road/cameras';
import {Cockpit} from '../../../components/moto/cockpit';
import {EASE, ramp} from '../../../lib/anim';
import {StrapShot} from '../kit/closeups';
import {Breath, Flash, Full, Motes} from '../kit/fx';
import {night} from '../kit/light';
import type {Sample, Who} from '../kit/rider';
import {Set3} from '../kit/world';
import {CUT, HIT} from '../timeline';

/** Half past five: the ignition of the Captain's bike. The dash wakes, the rev bar sweeps, the tank is full, the starter turns. */
const Dash: React.FC<{f: number}> = ({f}) => {
  // f = frames since the cut
  const on = f >= 2, crank = f >= HIT.starter - HIT.ignition, shake = crank ? Math.sin(f * 2.6) * 2.2 : 0, wake = ramp(f, 2, 8, EASE.out);
  const sweep = f < 7 ? ramp(f, 2, 7) : 1 - ramp(f, 7, 12), z = 4.3 + f * 0.01;
  return (
    <AbsoluteFill style={{background: '#0D1730'}}>
      <Full>
        <g transform={`translate(${540 + shake} ${830 + shake * 0.6}) scale(${z}) rotate(-7) translate(-402 -1168)`}>
          <Cockpit bike="ronin" speed={0} gear="N" neutral={on} fuel={1} time="5:41" rpm={crank ? 700 + Math.sin(f * 1.9) * 300 : 9800 * sweep} hands={false} mirrors={false} frame={f} />
        </g>
        {/* the dark of the hour, and the dial lighting it */}
        <rect width={1080} height={1920} fill="#7C93C4" style={{mixBlendMode: 'multiply'}} opacity={0.9} />
        <radialGradient id="nyDash" gradientUnits="userSpaceOnUse" cx={540} cy={830} r={620}><stop offset="0" stopColor="#BFD9FF" stopOpacity={0.3} /><stop offset="0.5" stopColor="#6D97DA" stopOpacity={0.2} /><stop offset="1" stopColor="#7FA8E6" stopOpacity={0} /></radialGradient>
        <rect width={1080} height={1920} fill="url(#nyDash)" opacity={wake} style={{mixBlendMode: 'screen'}} />
        {!on ? <rect width={1080} height={1920} fill="#0A1430" opacity={0.3} /> : null}
        <Motes f={f + 30} k={0.4} col="#CFE0F6" />
      </Full>
    </AbsoluteFill>
  );
};

/** The engine catches; the headlight cuts the mist; one lamp after another comes on behind. */
const CREW: [Who, number, number, number][] = [['CAPTAIN', 0, 0, 0], ['PLAN', -1.9, -3.2, 4], ['CHAPRII', 0.7, -5.2, -5], ['CREATOR', -3.4, -7.4, 3], ['LATIF', 1.4, -9.4, -4], ['HUNTER', -1.7, -12.5, 0]];
const Front: React.FC<{f: number}> = ({f}) => {
  const k = ramp(f, 0, 120, (t) => t), cam = lookAt({x: 0.82 - 0.34 * k, y: 3.3 - 0.62 * k}, 0.6 + 0.06 * k, {x: 0.04, y: 0.2, z: 0.86}, 1700, 180);
  const lampAt = (i: number) => HIT.lamps[i] - HIT.fire;
  const power = (w: Who) => { const i = CREW.findIndex((c) => c[0] === w), t = f - lampAt(i); return t < 0 ? 0 : t < 2 ? 0.55 : 1 + 0.5 * Math.exp(-t / 4); };
  const riders = CREW.map(([w, x, y, h], i): [Who, Sample] => {
    const t = f - lampAt(i), run = t > -4 ? 1 : 0, look = i === 0 ? ramp(f, 26, 44, EASE.inOut) - 0 : 0;
    return [w, {x, y, heading: h, feet: 1, lamp: t >= 0, bob: run * (Math.sin(f * 2.3 + i * 2) * 0.22 + (t < 8 && t > -4 ? Math.sin(f * 1.4) * 0.5 : 0)), headYaw: i === 0 ? 16 - 16 * look : 0, pitch: i === 0 ? 12 - 12 * look : 4, dim: i === 0 ? 1 : 0.95}];
  });
  return (
    <AbsoluteFill>
      <Set3 cam={cam} mood="night" f={f} light={night({ro: 0.8})} riders={riders} power={power} near={2.5}
        mist={[{depth: 30, y: 1010, h: 110, o: 0.8, v: 0.8}, {depth: 9.5, y: 1090, h: 110, o: 0.5, v: -1.4}, {depth: 5.6, y: 1210, h: 100, o: 0.42, v: 1.8}, {depth: 1.6, y: 1720, h: 190, o: 0.4, v: 3.2, n: 4}]}
        out={(d) => {
          const c = d.CAPTAIN, p = d.PLAN;
          return <>{c ? <Breath x={c.head[0] - 6} y={c.head[1] + 78} f={f} at={[14, 50]} s={1.15} vx={-2.6} vy={-0.3} k={0.85} /> : null}{p ? <Breath x={p.head[0]} y={p.head[1] + 36} f={f} at={[32, 74]} s={0.6} vx={2} vy={-0.3} k={0.8} /> : null}</>;
        }}>
        <Motes f={f} k={0.55 * ramp(f, 4, 12)} />
      </Set3>
      <Flash f={f} at={lampAt(0)} k={0.75} len={10} x={640} y={960} />
    </AbsoluteFill>
  );
};

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  return f < CUT.hook.dash ? <StrapShot f={f} click={HIT.click} /> : f < CUT.hook.front ? <Dash f={f - CUT.hook.dash} /> : <Front f={f - CUT.hook.front} />;
};
