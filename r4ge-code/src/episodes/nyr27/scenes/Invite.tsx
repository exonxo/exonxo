import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {project, type WorldPoint} from '../../../components/corner/road/camera';
import {lookAt} from '../../../components/corner/road/cameras';
import {EASE, ramp} from '../../../lib/anim';
import {Breath, Flash, Motes} from '../kit/fx';
import {night} from '../kit/light';
import {spinOf, type Sample, type Who} from '../kit/rider';
import {Set3, type Thing} from '../kit/world';
import {CUT} from '../timeline';

/**
 * Two groups roll in from two sides at walking pace and stop side by side, lamps on. Between them one place stays free.
 * Each bike follows its own curve to its slot; a bike in front has the place farther in, so no two paths cross.
 */
type Seat = {who: Who; x: number; y: number; /** frame at which it stands */ t: number};
const seats = (who: Who[], side: 1 | -1, t0: number): Seat[] => who.map((w, i) => ({who: w, x: side * [1.02, 2.3, 1.7, 2.95][i], y: [0, -0.35, -3.2, -3.7][i], t: t0 + i * 15}));
const SEATS = [...seats(['CAPTAIN', 'PLAN', 'CHAPRII', 'CREATOR'], 1, 62), ...seats(['V1', 'V2', 'V3', 'V4'], -1, 66)];
const V0 = 0.26, TAU = 34;
const ride = ({x, y, t}: Seat, f: number, i: number): Sample => {
  const u = t - f, left = u <= 0 ? 0 : u < TAU ? (0.5 * V0 * u * u) / TAU : V0 * (u - TAU / 2), side = Math.sign(x);
  const p0 = {x: side * 11, y: -13}, c1 = {x: side * 6.5, y: -11.6}, c2 = {x, y: y - 6.5};
  const pos = (q: number) => { const a = 1 - q, k = [a * a * a, 3 * a * a * q, 3 * a * q * q, q * q * q]; return {x: k[0] * p0.x + k[1] * c1.x + k[2] * c2.x + k[3] * x, y: k[0] * p0.y + k[1] * c1.y + k[2] * c2.y + k[3] * y}; };
  // walk back from the slot by the distance still to go
  const N = 60;
  let rest = left, a = pos(1), dir = {x: 0, y: 1}, k = N;
  while (rest > 0 && k > 0) { const b = pos((k - 1) / N), d = Math.hypot(a.x - b.x, a.y - b.y); dir = {x: (a.x - b.x) / d, y: (a.y - b.y) / d}; if (d >= rest) { a = {x: a.x - dir.x * rest, y: a.y - dir.y * rest}; rest = 0; } else { a = b; rest -= d; k--; } }
  if (rest > 0) a = {x: a.x - dir.x * rest, y: a.y - dir.y * rest};
  const v = u <= 0 ? 0 : V0 * Math.min(1, u / TAU), dip = Math.max(0, 1 - Math.abs(f - t) / 7);
  return {
    x: a.x, y: a.y, heading: (Math.atan2(-dir.x, dir.y) * 180) / Math.PI, speedKmh: v * 108, spinFront: spinOf(-left), spinRear: spinOf(-left),
    feet: ramp(f, t - 9, t + 1, EASE.inOut), brakeLight: u < TAU, bob: Math.sin(f * 2.3 + i * 2) * 0.17 - dip * 1.1, headYaw: f > t + 6 ? -side * 13 * ramp(f, t + 8, t + 20, EASE.inOut) * (1 - ramp(f, CUT.invite.stop + 8, CUT.invite.stop + 22, EASE.inOut)) : 0, pitch: 2,
  };
};
const GAP: WorldPoint = {x: 0, y: -0.2};
/** the free place: a street lamp stands over it */
const freePlace = (cam: Parameters<typeof project>[0], uid: string, k: number): {flat: string; cone: Thing | null} => {
  const g = project(cam, GAP), t = project(cam, {...GAP, z: 7.5});
  if (!g.visible || k <= 0) return {flat: '', cone: null};
  const s = g.scale, sq = Math.min(0.5, cam.height / g.depth);
  return {
    flat: `<radialGradient id="${uid}fp"><stop offset="0" stop-color="#FFE3B4" stop-opacity="0.95"/><stop offset="0.55" stop-color="#FFC98A" stop-opacity="0.5"/><stop offset="1" stop-color="#FFB566" stop-opacity="0"/></radialGradient><ellipse cx="${g.x.toFixed(1)}" cy="${g.y.toFixed(1)}" rx="${(s * 1.5).toFixed(1)}" ry="${(s * 2.6 * sq + 6).toFixed(1)}" fill="url(#${uid}fp)" opacity="${k.toFixed(3)}"/>`,
    cone: {depth: g.depth + 0.9, svg: `<linearGradient id="${uid}fc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE2B0" stop-opacity="0.5"/><stop offset="0.7" stop-color="#FFC98A" stop-opacity="0.24"/><stop offset="1" stop-color="#FFC98A" stop-opacity="0"/></linearGradient><path style="filter:blur(${(s * 0.16).toFixed(0)}px)" d="M${(t.x - s * 0.1).toFixed(1)} ${t.y.toFixed(1)}H${(t.x + s * 0.1).toFixed(1)}L${(g.x + s * 0.95).toFixed(1)} ${g.y.toFixed(1)}H${(g.x - s * 0.95).toFixed(1)}Z" fill="url(#${uid}fc)" opacity="${k.toFixed(3)}"/>`},
  };
};
export const Invite: React.FC = () => {
  const f = useCurrentFrame(), {wall, stop} = CUT.invite, shot = f < wall ? 0 : f < stop ? 1 : 2;
  const a = f / wall, b = (f - wall) / (stop - wall), c = (f - stop) / 60;
  const cam = shot === 0 ? lookAt({x: 0.5 - a, y: 7.4}, 1.15 + 0.3 * a, {x: 0, y: -6, z: 2.45}, 1360, 180)
    : shot === 1 ? lookAt({x: -5.1 + 0.7 * b, y: 4.9 + 0.2 * b}, 0.5 + 0.08 * b, {x: 0.35, y: -0.7, z: 1.5}, 1330, 225)
      : lookAt({x: 0, y: 5.0 - 0.45 * c}, 0.95, {x: 0, y: -1, z: 1.24}, 1500, 180);
  const free = freePlace(cam, 'nyf' + shot, shot === 2 ? 0.55 + 0.45 * ramp(f, stop + 4, stop + 20) : shot === 1 ? 0.4 * ramp(f, wall, wall + 30) : 0);
  return (
    <AbsoluteFill>
      <Set3 cam={cam} mood="night" f={f + 300} open light={night({ro: 0.85})} riders={SEATS.map((s, i): [Who, Sample] => [s.who, {...ride(s, f, i), front: shot === 2}])} power={shot === 2 ? 0.62 : 0.8} near={shot === 0 ? 9 : 8} things={[free.cone]} flat={free.flat}
        mist={shot === 0 ? [{depth: 34, y: 1130, h: 120, o: 0.9, v: 0.9}, {depth: 16.5, y: 1200, h: 90, o: 0.5, v: -1.4}, {depth: 4, y: 1600, h: 130, o: 0.4, v: 2.4}] : [{depth: 30, y: 1060, h: 130, o: 0.9, v: 0.8}, {depth: 13.4, y: 1190, h: 90, o: 0.45, v: -1.2}, {depth: 3, y: 1620, h: 140, o: 0.42, v: 2.2}]}
        out={(d) => shot === 2 ? <>{(['CAPTAIN', 'V1'] as const).map((n, i) => { const q = d[n]; return q ? <Breath key={n} x={q.head[0]} y={q.head[1] + 40} f={f - stop} at={[-10 + i * 16, 30 + i * 14]} s={0.85} vx={i ? -2.2 : 2.2} vy={-0.1} k={0.45} /> : null; })}</> : null}>
        <Motes f={f} k={0.5} />
      </Set3>
      <Flash f={f} at={wall} k={0.35} len={6} y={1100} />
    </AbsoluteFill>
  );
};
