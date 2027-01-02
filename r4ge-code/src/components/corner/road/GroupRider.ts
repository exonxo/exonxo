import {staticFile} from 'remotion';
import type {P3} from '../../signals/cam';
import {BIKE_MODELS} from '../../moto/views/BikeView';
import {H, W, groundPath, project, toCamera} from './camera';
import type {RoadCam, WorldPoint} from './camera';
import {MAX_LEAN, bikeFrame, bikePoint} from './ChaseRider';
import type {ChaseSample} from './ChaseRider';
import {drawFast} from './fastModel';
import type {FastPart, M34} from './fastModel';
import {MORNING_ELEVATION, duskGear, sunInCamera} from './light';
import type {RoadTime} from './light';
import {riderBody} from './riderBody';
import {SEATING, WHO} from './riderParts';
import type {ChaseBike, ChaseWho} from './riderParts';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const rad = (d: number) => (d * Math.PI) / 180;
const f1 = (v: number) => Math.round(v * 10) / 10;

// a bike's parts never change shape: build them once per lamp state
const bikes = new Map<string, FastPart[]>();
export const modelOf = (bike: ChaseBike) => BIKE_MODELS[bike];
const bikeParts = (bike: ChaseBike, brake: boolean, headlight: boolean, livery?: string): FastPart[] => {
  const key = `${bike}${brake ? 'b' : ''}${headlight ? 'h' : ''}${livery ? ':' + livery : ''}`;
  let p = bikes.get(key);
  if (!p) { p = modelOf(bike).parts(livery ? {brake, headlight, indicator: null, livery} : {brake, headlight, indicator: null}); bikes.set(key, p); }
  return p;
};
// a rider's body depends on his pose; steps are far below a pixel, and a steady rider is built once
const bodies = new Map<string, FastPart[]>();
const bodyParts = (who: ChaseWho, s: ChaseSample, steer: number): FastPart[] => {
  const q = (v: number, step: number) => Math.round(v / step) * step;
  const pose = {headYaw: q(s.headYaw ?? 0, 0.25), lean: q(clamp(s.lean ?? 0, -MAX_LEAN, MAX_LEAN), 0.25), stiff: q(s.stiff ?? 0, 0.02), press: q(s.press ?? 0, 0.02), steer: q(steer, 0.05)};
  const key = `${who}|${pose.headYaw}|${pose.lean}|${pose.stiff}|${pose.press}|${pose.steer}`;
  let p = bodies.get(key);
  if (!p) {
    if (bodies.size > 240) bodies.clear();
    p = riderBody(who, pose, modelOf(WHO[who].bike).axis);
    bodies.set(key, p);
  }
  return p;
};

/** bike axes (cm) → camera axes (metres: right, down, depth) */
const toCamOf = (who: ChaseWho, s: ChaseSample, cam: RoadCam): M34 => {
  const c = (q: P3) => { const [r, u, d] = toCamera(cam, bikePoint(who, s, q)); return [r, -u, d]; };
  const o = c([0, 0, 0]), x = c([100, 0, 0]), y = c([0, 100, 0]), z = c([0, 0, 100]);
  return [0, 1, 2].flatMap((i) => [(x[i] - o[i]) / 100, (y[i] - o[i]) / 100, (z[i] - o[i]) / 100, o[i]]);
};

export type RiderLight = {time: RoadTime; sunBearing: number; headlight: boolean};
/** true when any of the bike can be in the frame */
export const riderInFrame = (sample: ChaseSample, cam: RoadCam): boolean => {
  const c = project(cam, {x: sample.x, y: sample.y, z: 0.8});
  if (!c.visible || c.depth < 1.3) return false;
  const r = c.scale * 1.7;
  return c.x > -r && c.x < W + r && c.y > -r && c.y < H + r && c.scale * 1.75 > 4;
};

const glow = (id: string, x: number, y: number, r: number, stops: [number, string, number][]) =>
  `<radialGradient id="${id}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient><circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="url(#${id})"/>`;

/** One bike with its rider as SVG text, projected through the real camera from any side. `keep` = draw only these parts of the rider (default all). */
export const riderSvg = (who: ChaseWho, sample: ChaseSample, cam: RoadCam, uid: string, light: RiderLight, livery?: string, keep?: (id: string) => boolean): string => {
  const {bike} = WHO[who];
  const seat = SEATING[bike];
  const steer = -clamp(sample.bar ?? 0, -6, 6);
  const brake = !!sample.brakeLight;
  const toCam = toCamOf(who, sample, cam);
  const p = rad(cam.pitch);
  const dusk = light.time === 'sunset';
  const mid: P3 = [0, -80, seat.wheelbase / 2];
  // which end of the bike faces the lens: some layers sit over others only from that side
  const eyeZ = -(toCam[2] * toCam[3] + toCam[6] * toCam[7] + toCam[10] * toCam[11]) * 1e4;
  const fromFront = eyeZ > seat.wheelbase / 2;
  const r = drawFast([...bikeParts(bike, brake, light.headlight, livery), ...(keep ? bodyParts(who, sample, steer).filter((q) => keep(q.id)) : bodyParts(who, sample, steer))], mid, {
    toCam, focal: cam.focal, cx: W / 2, cy: H / 2, down: [0, Math.cos(p), Math.sin(p)],
    axis: modelOf(bike).axis, steer, bob: sample.bob ?? 0, spinFront: sample.spinFront ?? 0, spinRear: sample.spinRear ?? 0, blur: clamp(((sample.speedKmh ?? 0) - 8) / 26, 0, 1), uid,
    grade: dusk ? duskGear : undefined,
    rim: dusk ? {dir: sunInCamera(cam, light.sunBearing), fill: '#FFC078', o: 0.8} : light.time === 'morning' ? {dir: sunInCamera(cam, light.sunBearing, MORNING_ELEVATION), fill: '#FFE9BE', o: 0.55} : undefined,
    after: (id, X, k, facing) => {
      // the crew sticker (brand PNG) on the Captain's tank and chest
      if (who !== 'CAPTAIN' || k < 1.6) return '';
      const img = (o: P3, x: P3, y: P3, n: P3) => {
        if (!facing(n, o)) return '';
        const a = X(o), b = X(x), c = X(y);
        return `<image href="${staticFile('brand/r4ge-sticker.png')}" width="100" height="55.6" preserveAspectRatio="none" transform="matrix(${[(b[0] - a[0]) / 100, (b[1] - a[1]) / 100, (c[0] - a[0]) / 55.6, (c[1] - a[1]) / 55.6, a[0], a[1]].map((v) => v.toFixed(4)).join(' ')})"/>`;
      };
      if (id === 'tankTop') return img([-4.4, -98.6, 85], [4.4, -98.6, 85], [-4.4, -98.9, 80], [0, -1, 0]);
      return '';
    },
  });
  // lamps
  let lamps = '';
  const lit = (q: P3, forward: boolean) => (forward ? fromFront && eyeZ > q[2] : eyeZ < q[2]);
  if (light.headlight && lit(seat.headLamp, true)) {
    const h = r.point(seat.headLamp);
    lamps += glow(`${uid}h`, h[0], h[1], dusk ? 44 : 34, [[0, '#FFFFFF', 0.95], [0.16, '#FFF6D2', 0.72], [0.42, '#FFE9A8', 0.26], [1, '#FFE9A8', 0]]);
  }
  if (brake && lit(seat.tailLamp, false)) {
    const h = r.point(seat.tailLamp);
    lamps += glow(`${uid}b`, h[0], h[1], 28, [[0, '#FF3A28', 0.95], [0.35, '#FF2A1A', 0.5], [1, '#FF2A1A', 0]]) + `<ellipse cx="${f1(h[0])}" cy="${f1(h[1])}" rx="6" ry="2.4" fill="#FFE3DC"/>`;
  }
  return `<g transform="translate(${r.ox.toFixed(2)} ${r.oy.toFixed(2)}) scale(${r.k.toFixed(5)})" stroke-linejoin="round" stroke-linecap="round">${r.svg}${lamps}</g>`;
};

/** side and front outlines of a rider on a bike, metres: [along or across, height] */
const SIDE_OUT = [[-0.98, 0], [-1.05, 0.4], [-0.98, 0.8], [-0.5, 0.93], [-0.34, 1.25], [-0.14, 1.6], [0.08, 1.72], [0.24, 1.55], [0.4, 1.12], [0.72, 1.0], [0.92, 0.66], [1.06, 0.36], [0.98, 0]];
const FRONT_OUT = [[-0.14, 0], [-0.26, 0.35], [-0.42, 0.95], [-0.36, 1.28], [-0.15, 1.5], [-0.13, 1.68], [0, 1.76], [0.13, 1.68], [0.15, 1.5], [0.36, 1.28], [0.42, 0.95], [0.26, 0.35], [0.14, 0]];
const round = (p: number[][]): number[][] => p.flatMap((q, i) => { const n = p[(i + 1) % p.length]; return i === p.length - 1 ? [q] : [[q[0] * 0.75 + n[0] * 0.25, q[1] * 0.75 + n[1] * 0.25], [q[0] * 0.25 + n[0] * 0.75, q[1] * 0.25 + n[1] * 0.75]]; });
const SIDE_R = round(round(SIDE_OUT)), FRONT_R = round(round(FRONT_OUT));
/** Contact shadow by day; at sunset also the long shadow that falls away from the sun. Lies on the road, under every bike. */
export const riderShadow = (who: ChaseWho, sample: ChaseSample, cam: RoadCam, light: RiderLight, uid: string): string => {
  const {fwd, right} = bikeFrame(who, sample);
  const lean = clamp(sample.lean ?? 0, -MAX_LEAN, MAX_LEAN);
  const at = (a: number, b: number): WorldPoint => ({x: sample.x + fwd.x * a + right.x * b, y: sample.y + fwd.y * a + right.y * b});
  const oval = (len: number, wid: number, side: number, o: number) => {
    const d = groundPath(cam, Array.from({length: 44}, (_, i) => { const t = (i / 44) * Math.PI * 2; return at(Math.cos(t) * len, Math.sin(t) * wid + side); }));
    return d ? `<path d="${d}" opacity="${o}"/>` : '';
  };
  const side = -Math.sin(rad(lean)) * 0.55 + 0.12;
  let long = '';
  // evening: very long and warm; morning: shorter and cooler
  const low = light.time === 'sunset' ? {col: '#22150F', len: 5.6, cast: [[1.3, 3.2, 0.12], [1.08, 3.05, 0.17], [0.86, 2.9, 0.2]]} : light.time === 'morning' ? {col: '#1C1B2B', len: 3.4, cast: [[1.3, 1.9, 0.07], [1.08, 1.8, 0.1], [0.86, 1.7, 0.12]]} : null;
  if (low) {
    const b = rad(light.sunBearing), dx = Math.sin(b), dy = -Math.cos(b); // away from the sun
    const roll = Math.sin(rad(lean));
    const cast = (k: number, reach: number) => [SIDE_R.map(([a, h]) => ({p: at(a * k, -roll * h), h})), FRONT_R.map(([c, h]) => ({p: at(0, c * k - roll * h), h}))]
      .map((poly) => `<path d="${groundPath(cam, poly.map(({p, h}) => ({x: p.x + dx * h * reach, y: p.y + dy * h * reach})))}"/>`).join('');
    const a = project(cam, sample), e = project(cam, {x: sample.x + dx * low.len, y: sample.y + dy * low.len});
    if (a.visible) {
      // it fades towards its far end; three nested shapes make the soft edge
      const g = e.visible ? `<linearGradient id="${uid}s" gradientUnits="userSpaceOnUse" x1="${f1(a.x)}" y1="${f1(a.y)}" x2="${f1(e.x)}" y2="${f1(e.y)}"><stop offset="0" stop-color="${low.col}"/><stop offset="0.45" stop-color="${low.col}" stop-opacity="0.75"/><stop offset="1" stop-color="${low.col}" stop-opacity="0.1"/></linearGradient>` : '';
      long = `${g}<g fill="${g ? `url(#${uid}s)` : low.col}">${low.cast.map(([k, q, o]) => `<g opacity="${o}">${cast(k, q)}</g>`).join('')}</g>`;
    }
  }
  return `${long}<g fill="#0B0C0E">${oval(1.15, 0.42, side, 0.18)}${oval(0.98, 0.24, side * 0.5, 0.28)}${oval(0.92, 0.1, 0, 0.4)}</g>`;
};
