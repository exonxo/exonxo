import React from 'react';
import {OFFSET, ROAD} from '../corner/motion';
import {GroupRoad, chaseCam, droneCam, groundPath, leadCam, makeTrack, project, sideCam} from '../corner/road';
import type {ChaseWho, GroupRiderDef, Item, RoadCam, RoadPalette, RoadWorld} from '../corner/road';
import type {GroupRider, GroupSample} from '../../episodes/ep07/group';

/**
 * COUNTRY RIDE (Ep09): the morning run from the city to the viewpoint, on the existing road kit (corner/road).
 * One two-lane country highway: 420 m dead straight between avenue trees and fields, over a small stream bridge, then
 * four gentle bends (left, right, left, right; radius 100 to 130 m) through open country towards the hills, then
 * straight again. India keeps left: the riders use the left lane and never leave it. The sun is low, ahead and to the
 * LEFT, as at the viewpoint (there the camera looks left across the road and has the sun on its right), so shadows fall
 * behind the riders and to their right.
 *
 * Everything is a plain export: the track, the world for `GroupRoad`, a ride builder that returns the Ep07 group type,
 * five camera presets and `CountryRoad`, a ready scene. All speeds and gaps are illustration values, not riding advice.
 */
const L_EDGE = OFFSET.leftEdge, R_EDGE = OFFSET.farEdge;
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ------------------------------------------------------------------ the road */
const SECTIONS = [
  {len: 420}, // the highway straight
  {len: 96, radius: 110}, // left
  {len: 56},
  {len: 108, radius: -104}, // right
  {len: 50},
  {len: 92, radius: 122}, // left
  {len: 44},
  {len: 78, radius: -130}, // right
  {len: 360}, // the run to the viewpoint
];
const starts = SECTIONS.reduce<number[]>((a, _sec, i) => [...a, i ? a[i - 1] + SECTIONS[i - 1].len : 0], []);
const BENDS = SECTIONS.map((sec, i) => ({from: starts[i], to: starts[i] + sec.len, radius: sec.radius ?? 0})).filter((b) => b.radius);
export const TRACK = makeTrack('ep09-country', SECTIONS, {ease: 26, run: 700});
const BRIDGE_S = 318, BRIDGE_HALF = 7;
const MILESTONES = [60, 260, 460, 660, 860, 1060];
/** +1 inside a left bend, −1 inside a right bend, 0 on a straight (with 30 m of run-in and run-out) */
const bendSide = (s: number) => { for (const b of BENDS) if (s > b.from - 30 && s < b.to + 30) return Math.sign(b.radius); return 0; };

/* ------------------------------------------------------------------ what stands beside it */
const ITEMS: Item[] = (() => {
  const out: Item[] = [];
  let n = 0;
  const put = (kind: Item['kind'], s: number, offset: number, h: number) => { const p = TRACK.point(s, offset); out.push({kind, x: p.x, y: p.y, h, seed: ++n, tone: rnd(n * 3.1)}); };
  const nearBridge = (s: number) => Math.abs(s - BRIDGE_S) < 16;
  for (let s = -420; s < 1620; s += 11) {
    const k = Math.round(s * 10), b = bendSide(s), avenue = s < 400;
    if (avenue) {
      // the highway: an even avenue, a tree every 22 m on each side, set well back from the tarmac
      if (!nearBridge(s) && Math.round(s / 11) % 3 === 0) { put('tree', s, L_EDGE - 6.6 - rnd(k) * 0.8, 8.5 + rnd(k + 1) * 2.5); put('tree', s + 16, R_EDGE + 6.6 + rnd(k + 2) * 0.8, 8.5 + rnd(k + 3) * 2.5); }
      if (!nearBridge(s) && rnd(k + 4) > 0.62) put('bush', s + 4, (rnd(k + 5) > 0.5 ? L_EDGE - 2.6 : R_EDGE + 2.6) + (rnd(k + 6) - 0.5), 1 + rnd(k + 7) * 0.7);
    } else {
      // open country: no trees on the inside of a bend (the group must stay in view), a loose line on the outside
      const left = b <= 0, right = b >= 0; // side that may carry trees
      if (left && rnd(k + 8) > (b ? 0.45 : 0.6)) put('tree', s + rnd(k) * 5, L_EDGE - (b ? 7 : 5) - rnd(k + 1) * 6, 7.5 + rnd(k + 2) * 4);
      if (right && rnd(k + 9) > (b ? 0.45 : 0.6)) put('tree', s + rnd(k + 3) * 5, R_EDGE + (b ? 7 : 5) + rnd(k + 4) * 6, 7.5 + rnd(k + 5) * 4);
      if (rnd(k + 10) > 0.5) put('bush', s + 3, L_EDGE - 2.4 - rnd(k + 11) * 1.4, 0.9 + rnd(k + 12) * 0.8);
      if (rnd(k + 13) > 0.5) put('bush', s + 7, R_EDGE + 2.4 + rnd(k + 14) * 1.4, 0.9 + rnd(k + 15) * 0.8);
    }
  }
  // black-and-white marker posts round the outside of every bend
  for (const b of BENDS) for (let s = b.from - 8; s < b.to + 8; s += 8) put('post', s, b.radius > 0 ? R_EDGE + 1.2 : L_EDGE - 1.2, 0.95);
  // tree lines between the fields, running away from the road, and scattered trees far out
  for (let row = 0; row < 26; row++) {
    const s = -380 + row * 76 + rnd(row * 3.3) * 30, right = row % 2 === 0, len = 6 + Math.floor(rnd(row * 5.1) * 6);
    for (let i = 0; i < len; i++) {
      const off = (right ? R_EDGE + 30 : L_EDGE - 30) + (right ? 1 : -1) * (i * 9 + rnd(row * 7 + i) * 4);
      if (bendSide(s) * (right ? -1 : 1) > 0 && Math.abs(off) < 60) continue;
      put(rnd(row * 11 + i) > 0.2 ? 'tree' : 'bush', s + i * 1.5 + rnd(row * 13 + i) * 3, off, 5.5 + rnd(row * 17 + i) * 4);
    }
  }
  for (let i = 0; i < 150; i++) { const s = -400 + i * 13.4, right = rnd(i + 700) > 0.5; put('tree', s + rnd(i + 701) * 9, right ? R_EDGE + 90 + rnd(i + 702) * 120 : L_EDGE - 90 - rnd(i + 703) * 120, 5 + rnd(i + 704) * 5); }
  return out;
})();
const AT = ITEMS.map((it) => TRACK.toRoad(it.x, it.y));
const CLEAR = AT.map((r) => (r.offset < 0 ? L_EDGE - r.offset : r.offset - R_EDGE));
const INSIDE = AT.map((r) => bendSide(r.s) * (r.offset < 0 ? 1 : -1) > 0);

const PATCHES: RoadWorld['patches'] = Array.from({length: 120}, (_, i) => {
  const s = -380 + i * 16.5, right = i % 2 === 0;
  const a = 9 + rnd(i * 3.7) * 16, b = 3 + rnd(i * 5.1 + 2) * 4;
  const c = TRACK.point(s, right ? R_EDGE + b + 3 + rnd(i * 7.3) * 12 : L_EDGE - b - 3 - rnd(i * 7.3) * 12);
  const h = (c.heading * Math.PI) / 180 + (rnd(i * 2.9) - 0.5) * 0.5, ch = Math.cos(h), sh = Math.sin(h);
  return {pale: rnd(i * 4.3 + 1) > 0.5, pts: Array.from({length: 16}, (_v, k) => { const t = (k / 16) * Math.PI * 2, u = Math.cos(t) * a, v = Math.sin(t) * b * (1 + 0.25 * Math.sin(3 * t + i)); return {x: c.x - sh * u + ch * v, y: c.y + ch * u + sh * v}; })};
});

/* ------------------------------------------------------------------ fields, the stream, the bridge, milestones */
type Field = {pts: {x: number; y: number}[]; fill: string; cx: number; cy: number};
const FIELD_TINT = ['#DCCB5E', '#A6D06E', '#C4B487', '#6EA54C', '#DCD69C', '#8FC25E', '#B7A36E'];
const FIELDS: Field[] = (() => {
  const out: Field[] = [];
  for (const side of [-1, 1]) {
    let s = -400, i = 0;
    while (s < 1600) {
      const len = 46 + rnd(i * 3.9 + side) * 44;
      let o = (side < 0 ? L_EDGE - 14 : R_EDGE + 14);
      for (let band = 0; band < 3; band++) {
        const depth = 26 + rnd(i * 7.7 + band * 3 + side) * 30 + band * 16;
        const o1 = o + side * depth;
        if (rnd(i * 5.3 + band * 11 + side * 2) > 0.3 && !(s < BRIDGE_S + 12 && s + len > BRIDGE_S - 12)) {
          const pts: {x: number; y: number}[] = [];
          const n = Math.max(1, Math.round(len / 16));
          for (let k = 0; k <= n; k++) pts.push(TRACK.point(s + (len * k) / n, o));
          for (let k = n; k >= 0; k--) pts.push(TRACK.point(s + (len * k) / n, o1));
          const c = TRACK.point(s + len / 2, (o + o1) / 2);
          out.push({pts, fill: FIELD_TINT[Math.floor(rnd(i * 2.3 + band * 5 + side * 9) * FIELD_TINT.length)], cx: c.x, cy: c.y});
        }
        o = o1 + side * 2.5;
      }
      s += len + 3;
      i++;
    }
  }
  return out;
})();
/** the stream: a ribbon of water crossing under the road at the bridge, with a pale bank either side */
const STREAM = (() => {
  const ribbon = (half: number) => {
    const a: {x: number; y: number}[] = [], b: {x: number; y: number}[] = [];
    for (let o = -170; o <= 170; o += 10) {
      const bend = Math.sin(o / 38) * 9 * Math.min(1, Math.abs(o) / 40), w = half + Math.abs(o) * 0.012;
      a.push(TRACK.point(BRIDGE_S + bend - w, o)); b.push(TRACK.point(BRIDGE_S + bend + w, o));
    }
    return [...a, ...b.reverse()];
  };
  return {water: ribbon(3.4), bank: ribbon(6.2)};
})();
const mixHex = (a: string, b: string, t: number) => { const p = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), q = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

const ground = (cam: RoadCam, pal: RoadPalette): string => {
  let svg = '';
  for (const f of FIELDS) {
    const p = project(cam, {x: f.cx, y: f.cy});
    if (p.depth < -40 || p.depth > 330) continue;
    const d = groundPath(cam, f.pts);
    if (d) svg += `<path d="${d}" fill="${mixHex(f.fill, pal.haze, Math.max(0, Math.min(0.6, (p.depth - 60) / 380)))}" opacity="0.7"/>`;
  }
  const b = project(cam, TRACK.point(BRIDGE_S));
  if (b.depth > -180 && b.depth < 330) {
    const hz = Math.max(0, Math.min(0.6, (b.depth - 40) / 300));
    svg += `<path d="${groundPath(cam, STREAM.bank)}" fill="${mixHex('#B9B08A', pal.haze, hz)}"/><path d="${groundPath(cam, STREAM.water)}" fill="${mixHex('#8EC3E6', pal.haze, hz)}"/>`;
    // the deck: a slab a little wider than the road, so the parapets have something to stand on
    const deck = [TRACK.point(BRIDGE_S - BRIDGE_HALF, L_EDGE - 1.3), TRACK.point(BRIDGE_S + BRIDGE_HALF, L_EDGE - 1.3), TRACK.point(BRIDGE_S + BRIDGE_HALF, R_EDGE + 1.3), TRACK.point(BRIDGE_S - BRIDGE_HALF, R_EDGE + 1.3)];
    svg += `<path d="${groundPath(cam, deck)}" fill="${mixHex('#B9B4A6', pal.haze, hz)}"/>`;
  }
  return svg;
};

const f1 = (v: number) => v.toFixed(1);
const quad = (cam: RoadCam, pts: {x: number; y: number; z: number}[]) => { const q = pts.map((p) => project(cam, p)); return q.every((p) => p.visible) ? `M${q.map((p) => `${f1(p.x)} ${f1(p.y)}`).join('L')}Z` : ''; };
const standing = (cam: RoadCam, pal: RoadPalette): {depth: number; svg: string}[] => {
  const out: {depth: number; svg: string}[] = [];
  const fog = (depth: number) => Math.max(0, Math.min(0.6, (depth - 30) / 260));
  // milestones on the left verge: white stone, yellow cap, no lettering
  for (const s of MILESTONES) {
    const w = TRACK.point(s, L_EDGE - 1.7), p = project(cam, w);
    if (!p.visible || p.depth < 1.5 || p.depth > 260 || p.x < -80 || p.x > 1160) continue;
    const f = fog(p.depth), c = (x: string) => mixHex(x, pal.haze, f);
    out.push({depth: p.depth, svg: `<g transform="translate(${f1(p.x)} ${f1(p.y)}) scale(${p.scale.toFixed(3)})"><ellipse cx="0.06" cy="0" rx="0.34" ry="0.07" fill="${pal.shade}" opacity="0.3"/><path d="M-.21 0V-.44Q-.21 -.66 0 -.66Q.21 -.66 .21 -.44V0Z" fill="${c('#F1EEE4')}"/><path d="M-.21 -.4V-.44Q-.21 -.66 0 -.66Q.21 -.66 .21 -.44V-.4Z" fill="${c('#F2C230')}"/><path d="M-.21 0V-.44Q-.21 -.66 0 -.66V0Z" fill="#1E2430" opacity="0.1"/><path d="M-.09 -.2H.09" stroke="${c('#26282C')}" stroke-width=".04"/></g>`});
  }
  // the bridge: a low white parapet on each side, red reflector at each end, a dark coping on top
  for (const off of [L_EDGE - 0.95, R_EDGE + 0.95]) {
    const a = TRACK.point(BRIDGE_S - BRIDGE_HALF, off), b = TRACK.point(BRIDGE_S + BRIDGE_HALF, off), m = project(cam, {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2});
    if (m.depth < -BRIDGE_HALF || m.depth > 300) continue;
    const f = fog(Math.max(0, m.depth)), c = (x: string) => mixHex(x, pal.haze, f), H = 0.78, T = 0.28;
    const n = {x: (TRACK.point(BRIDGE_S, off + T).x - TRACK.point(BRIDGE_S, off).x), y: (TRACK.point(BRIDGE_S, off + T).y - TRACK.point(BRIDGE_S, off).y)};
    // which long face looks at the camera
    const near = (cam.x - a.x) * n.x + (cam.y - a.y) * n.y > 0 ? 1 : 0;
    const A = {x: a.x + n.x * near, y: a.y + n.y * near}, B = {x: b.x + n.x * near, y: b.y + n.y * near};
    const face = quad(cam, [{...A, z: 0}, {...B, z: 0}, {...B, z: H}, {...A, z: H}]);
    if (!face) continue;
    const top = quad(cam, [{...a, z: H}, {...b, z: H}, {x: b.x + n.x, y: b.y + n.y, z: H}, {x: a.x + n.x, y: a.y + n.y, z: H}]);
    // the end that faces the camera
    const endAt = (cam.x - a.x) ** 2 + (cam.y - a.y) ** 2 < (cam.x - b.x) ** 2 + (cam.y - b.y) ** 2 ? a : b;
    const end = quad(cam, [{...endAt, z: 0}, {x: endAt.x + n.x, y: endAt.y + n.y, z: 0}, {x: endAt.x + n.x, y: endAt.y + n.y, z: H}, {...endAt, z: H}]);
    let stripes = '';
    for (let k = 0; k < 5; k++) {
      const t0 = (k * 2 + 0.5) / 10, t1 = (k * 2 + 1.5) / 10, P = (t: number, z: number) => ({x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t, z});
      stripes += quad(cam, [P(t0, 0.08), P(t1, 0.08), P(t1, H - 0.2), P(t0, H - 0.2)]);
    }
    out.push({depth: m.depth, svg: `<path d="${face}" fill="${c('#EDEAE0')}"/><path d="${stripes}" fill="${c('#D9D5C8')}"/>${end ? `<path d="${end}" fill="${c('#C9C5B8')}"/>` : ''}${top ? `<path d="${top}" fill="${c('#8E8C86')}"/>` : ''}`});
    for (const t of [0.04, 0.96]) {
      const r = project(cam, {x: A.x + (B.x - A.x) * t, y: A.y + (B.y - A.y) * t, z: H - 0.22});
      if (r.visible && r.depth < 120) out.push({depth: m.depth - 0.01, svg: `<rect x="${f1(r.x - r.scale * 0.07)}" y="${f1(r.y - r.scale * 0.07)}" width="${f1(r.scale * 0.14)}" height="${f1(r.scale * 0.14)}" fill="${c('#D8352A')}"/>`});
    }
  }
  return out;
};

/** the country road as a world for `GroupRoad` / `RoadScene` */
export const COUNTRY_WORLD: RoadWorld = {track: TRACK, items: ITEMS, clear: CLEAR, inside: INSIDE, patches: PATCHES, ground, standing};

export const COUNTRY = {
  track: TRACK,
  world: COUNTRY_WORLD,
  /** lane width, metres (same as the Ep06 road) */
  lane: ROAD.lane,
  /** lane distances: the highway straight, each bend [from, to, radius: + left / − right], the bridge, the milestones */
  highway: {from: 0, to: 420},
  bends: BENDS,
  bridge: {s: BRIDGE_S, half: BRIDGE_HALF},
  milestones: MILESTONES,
  /** the road ends its bends here and runs straight to the viewpoint */
  runOut: starts[starts.length - 1],
  /** compass bearing of the morning sun in the sense of `cam.yaw`: ahead and to the left of the highway straight */
  sunBearing: 52,
  time: 'morning' as const,
} as const;

/* ------------------------------------------------------------------ the riders */
const FPS = 30;
const deg = (r: number) => (r * 180) / Math.PI;
const smooth = (t: number) => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };
type Key = [t: number, kmh: number];
const speedAt = (keys: Key[], t: number) => {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) return keys[i - 1][1] + (keys[i][1] - keys[i - 1][1]) * smooth((t - keys[i - 1][0]) / (keys[i][0] - keys[i - 1][0]));
  return keys[keys.length - 1][1];
};
/** illustration gearing (km/h per 1000 rpm in top gear, idle); anyone not listed gets the middle of the road */
const GEAR: Partial<Record<ChaseWho, [number, number]>> = {CAPTAIN: [17.6, 1400], LATIF: [21.4, 1200], CREATOR: [18.4, 1300], CHAPRII: [12.2, 1500], PRIYA: [12.2, 1500], HUNTER: [20.3, 1150], PLAN: [21.2, 1050]};
/**
 * 1 on a straight, 0 in a bend: the stagger closes to single file well before each bend and opens again after it.
 * A table at 1 m steps, smoothed twice over 30 m, so a rider drifts across his lane over some 60 m and never darts.
 */
const STAG0 = -600, STAG = (() => {
  const n = 2800, raw = Array.from({length: n}, (_, i) => { let m = 0; for (let d = -12; d <= 44; d += 4) m = Math.max(m, Math.abs(TRACK.curvature(STAG0 + i + d))); return m < 0.0005 ? 1 : 0; });
  const box = (v: number[]) => { const out: number[] = []; let sum = 0; for (let i = 0; i < n; i++) { sum += v[i]; if (i >= 30) sum -= v[i - 30]; out.push(sum / Math.min(30, i + 1)); } return out; };
  return box(box(raw));
})();
const staggerAt = (s: number) => { const t = Math.max(0, Math.min(STAG.length - 1.001, s - STAG0 + 29)), i = Math.floor(t); return STAG[i] + (STAG[i + 1] - STAG[i]) * (t - i); };
/**
 * One rider along the country road, as an Ep07 `GroupRider` (so `sampleOf`, `find`, `gapM` and `ridersAt` all work).
 * `speed` = km/h over seconds; `side` = his track in the lane on a straight, metres (+ = right third, − = left third).
 * Lean comes from the road's own curvature at his speed (it eases in and out with the bend) and never passes 25 degrees.
 */
export const countryRide = (who: ChaseWho, s0: number, speed: Key[], side: number, seconds: number): GroupRider => {
  const [top, idle] = GEAR[who] ?? [18, 1300];
  const frames: GroupSample[] = [];
  let s = s0;
  for (let i = 0; i <= seconds * FPS; i++) {
    const t = i / FPS, kmh = speedAt(speed, t), v = kmh / 3.6;
    const acc = (speedAt(speed, t + 0.1) - speedAt(speed, t - 0.1)) / 3.6 / 0.2;
    const offset = side * staggerAt(s), p = TRACK.point(s, offset), k = TRACK.curvature(s);
    // a slight yaw while the stagger opens or closes, so nobody slides sideways
    const slip = side ? deg(Math.atan((side * (staggerAt(s + 3) - staggerAt(s - 3))) / 6)) : 0;
    const lean = Math.max(-25, Math.min(25, deg(Math.atan((v * v * k) / 9.81))));
    frames.push({
      x: p.x, y: p.y, heading: p.heading - slip, s, offset, kmh, acc, lean, bar: deg(k * 1.38),
      headYaw: 18 * Math.max(-1, Math.min(1, TRACK.curvature(s + v * 1.2) * 110)), stiff: 0.1, press: 0,
      spinRear: deg((s - s0) / 0.31), brakeLight: acc < -0.4, rpm: Math.max(idle, (kmh / top) * 1000), thr: kmh < 1 ? 0 : Math.max(0, Math.min(1, 0.16 + acc * 0.42)),
    });
    s += v / FPS;
  }
  return {who, s0, speed, side, frames};
};
/** cruise speed of the ready-made ride, km/h, and the gap between one rider and the next, metres (1.3 s) */
export const COUNTRY_KMH = 54;
export const COUNTRY_GAP = 20;
/**
 * Six riders in a tidy staggered line, `gap` metres apart, all at one steady speed: leader on the right third.
 * The leader starts at lane distance `leadS`. Stand-in order; pass your own for the episode.
 */
export const countryGroup = (order: ChaseWho[] = ['CAPTAIN', 'HUNTER', 'LATIF', 'CHAPRII', 'CREATOR', 'PLAN'], {leadS = 250, kmh = COUNTRY_KMH, gap = COUNTRY_GAP, seconds = 60}: {leadS?: number; kmh?: number; gap?: number; seconds?: number} = {}): GroupRider[] =>
  order.map((who, i) => countryRide(who, leadS - i * gap, [[0, kmh]], i % 2 ? -0.6 : 0.6, seconds));

/* ------------------------------------------------------------------ cameras */
const track = TRACK;
/**
 * Five ready cameras. Each is a function of ONE lane distance `s` (usually a rider's own `s`, so the camera travels with
 * him: every one of them is a tracking shot), and takes the usual options of its kind to override anything.
 */
export const COUNTRY_CAMS = {
  /** rear three-quarter: behind the subject and out over the far lane, looking up the line of riders */
  rearThreeQuarter: (s: number, o: Parameters<typeof chaseCam>[1] = {}): RoadCam => chaseCam(s, {back: 8.5, side: 3.7, height: 1.7, aimAhead: 8, offset: -0.8, aimHeight: 0.9, focal: 1900, tilt: 5, track, ...o}),
  /** low side: from the far verge at knee height, a little ahead of the subject so the next riders show behind him */
  lowSide: (s: number, o: Parameters<typeof sideCam>[1] = {}): RoadCam => sideCam(s, {from: 'right', distance: 3.5, height: 0.5, ahead: 2.6, aimHeight: 0.9, focal: 1250, tilt: 3, track, ...o}),
  /** lead: ahead of the leader, looking back down the formation */
  leadBack: (s: number, o: Parameters<typeof leadCam>[1] = {}): RoadCam => leadCam(s, {ahead: 13, side: 2.4, height: 2.2, aimBack: 18, aimHeight: 0.9, focal: 2800, tilt: 4, track, ...o}),
  /** aerial: high and behind the middle of the group; `span` = metres of road that must fit */
  aerial: (s: number, o: Parameters<typeof droneCam>[1] = {}): RoadCam => droneCam(s, {span: 150, height: 34, back: 118, side: 8, focal: 1500, tilt: -4, track, ...o}),
  /** close chase: tucked in behind one rider, in his own lane */
  closeChase: (s: number, o: Parameters<typeof chaseCam>[1] = {}): RoadCam => chaseCam(s, {back: 6, side: 0.5, height: 1.75, aimAhead: 12, aimHeight: 0.9, focal: 1500, tilt: 4, track, ...o}),
} as const;
export type CountryCam = keyof typeof COUNTRY_CAMS;

/** The country road with riders on it: `GroupRoad` with this world, the morning light and the sun where the viewpoint has it. */
export const CountryRoad: React.FC<{cam: RoadCam; riders: GroupRiderDef[]; headlights?: boolean; drawScale?: number; sunBearing?: number; onRoad?: React.ReactNode; children?: React.ReactNode}> = ({cam, riders, headlights, drawScale, sunBearing = COUNTRY.sunBearing, onRoad, children}) => (
  <GroupRoad cam={cam} riders={riders} world={COUNTRY_WORLD} time="morning" sunBearing={sunBearing} headlights={headlights} drawScale={drawScale} onRoad={onRoad}>{children}</GroupRoad>
);
