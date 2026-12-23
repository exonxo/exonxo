import React, {useId} from 'react';
import {ARC_LEN, OFFSET, ROAD, roadPoint, toRoad} from '../motion';
import type {Pose} from '../motion';
import {H, W, groundPath, horizonY, project, stripEdges} from './camera';
import type {RoadCam, WorldPoint} from './camera';
import type {RoadSceneProps} from './RoadScene';
import {SCENERY, SHOULDER, mix, rnd} from './scenery';
import type {Item} from './scenery';
import {DEFAULT_SUN_BEARING, MORNING_ELEVATION, SUN_ELEVATION, bearingDiff, duskLeaf} from './light';
import type {RoadTime} from './light';
import {EP06_TRACK} from './track';
import type {RoadPalette, RoadWorld} from './track';

/**
 * The same road and the same trees as RoadScene, for cameras that look back, across or down: the straights run on for
 * 700 m each way, trees are drawn as seen from the camera's height, foreground scenery clears out of the way (`cam.near`),
 * and everything that stands up (trees, `sprites`) is painted in one far-to-near order. Also holds the sunset.
 */
const L_EDGE = OFFSET.leftEdge, R_EDGE = OFFSET.farEdge;
const BEND0 = ROAD.straight, BEND1 = ROAD.straight + ARC_LEN;
const FAR = 340;
const EXTRA: Item[] = (() => {
  const out: Item[] = [];
  let n = 5000;
  const put = (kind: Item['kind'], s: number, offset: number, h: number) => { const p = roadPoint(s, offset); out.push({kind, x: p.x, y: p.y, h, seed: ++n, tone: rnd(n * 3.1)}); };
  const run = (a: number, b: number) => {
    for (let s = a; s < b; s += 7) {
      const k = Math.round(s * 10) + 70000;
      put('tree', s + rnd(k) * 3, L_EDGE - 3.6 - rnd(k + 1) * 3.2, 7.5 + rnd(k + 2) * 3.5);
      if (rnd(k + 3) > 0.45) put('bush', s + 3 + rnd(k + 4) * 2, L_EDGE - 2.4 - rnd(k + 5) * 1.2, 1.2 + rnd(k + 6) * 0.9);
      if (rnd(k + 7) > 0.5) put('tree', s + rnd(k + 8) * 5, L_EDGE - 11 - rnd(k + 9) * 9, 8 + rnd(k + 10) * 4);
      put('tree', s + rnd(k + 11) * 4, R_EDGE + 3.8 + rnd(k + 12) * 4, 7 + rnd(k + 13) * 4);
      if (rnd(k + 14) > 0.4) put('bush', s + 4 + rnd(k + 15) * 3, R_EDGE + 2.4 + rnd(k + 16) * 1.6, 1.1 + rnd(k + 17) * 0.9);
      if (rnd(k + 18) > 0.35) put('tree', s + rnd(k + 19) * 6, R_EDGE + 16 + rnd(k + 20) * 16, 8 + rnd(k + 21) * 5);
    }
  };
  run(-430, -60);
  run(420, 800);
  // open country further out, so the view from above and the horizon are not bare
  for (let i = 0; i < 230; i++) {
    const s = -380 + i * 4.6, right = rnd(i + 900) > 0.42;
    const bend = s > BEND0 - 55 && s < BEND1 + 55;
    if (!right && bend) continue;
    put(rnd(i + 901) > 0.25 ? 'tree' : 'bush', s + rnd(i + 902) * 5, right ? R_EDGE + 34 + rnd(i + 903) * 110 : L_EDGE - 24 - rnd(i + 904) * 90, 5 + rnd(i + 905) * 5);
  }
  return out;
})();
const ALL = [...SCENERY, ...EXTRA];
/** how far each piece stands from the tarmac (for clearing the view from above) */
const CLEAR = ALL.map((it) => { const o = toRoad(it.x, it.y).offset; return o < 0 ? L_EDGE - o : o - R_EDGE; });
const INSIDE = ALL.map((it) => { const r = toRoad(it.x, it.y); return r.offset < 0 && r.s > BEND0 - 30 && r.s < BEND1 + 30; });

/** soft patches of paler and darker grass */
const PATCHES: {pts: WorldPoint[]; pale: boolean}[] = Array.from({length: 74}, (_, i) => {
  const s = -300 + i * 13, right = i % 2 === 0;
  const a = 9 + rnd(i * 3.7) * 17, b = 4 + rnd(i * 5.1 + 2) * 6;
  const c = roadPoint(s, right ? R_EDGE + b + 5 + rnd(i * 7.3) * 42 : L_EDGE - b - 5 - rnd(i * 7.3) * 14);
  const h = (c.heading * Math.PI) / 180 + rnd(i * 2.9) - 0.5, ch = Math.cos(h), sh = Math.sin(h);
  return {pale: rnd(i * 4.3 + 1) > 0.5, pts: Array.from({length: 18}, (_v, k) => { const t = (k / 18) * Math.PI * 2, u = Math.cos(t) * a, v = Math.sin(t) * b * (1 + 0.25 * Math.sin(3 * t + i)); return {x: c.x - sh * u + ch * v, y: c.y + ch * u + sh * v}; })};
});

/** the Ep06 road and its trees: what every scene draws unless it is given another `world` */
const EP06_WORLD: RoadWorld = {track: EP06_TRACK, items: ALL, clear: CLEAR, inside: INSIDE, patches: PATCHES};
const strip = (cam: RoadCam, at: (s: number, offset?: number) => Pose, st: number[], a: number, b: number) => groundPath(cam, [...st.map((s) => at(s, a)), ...[...st].reverse().map((s) => at(s, b))]);

const PAL: Record<RoadTime, RoadPalette> = {
  day: {
    sky: [[0, '#2F86DA'], [0.55, '#7FBDEB'], [1, '#D5EBF8']], hillFar: '#A8C6DC', hillNear: '#8FB79A', haze: '#CFE6F5',
    grass: [[0, '#A9CB8C'], [0.12, '#7FB262'], [1, '#4E8F3F']], tar: [[0, '#7C8088'], [0.1, '#5B5F67'], [0.45, '#43464D'], [1, '#36383E']], dirt: [[0, '#B9B193'], [1, '#8F8568']],
    paint: '#F1EFE8', cloud: '#FFFFFF', shade: '#1E3A22', pale: '#9CC46E', deep: '#3D7A36',
  },
  sunset: {
    sky: [[0, '#4F86B4'], [0.4, '#A9B7B4'], [0.68, '#F3BE82'], [0.88, '#FBCB86'], [1, '#FFE3AE']], hillFar: '#D79F72', hillNear: '#9C8F5C', haze: '#F6CB93',
    grass: [[0, '#D6B768'], [0.12, '#A79F50'], [1, '#5F7434']], tar: [[0, '#9C8776'], [0.1, '#6F635C'], [0.45, '#504947'], [1, '#403B3C']], dirt: [[0, '#D8AE78'], [1, '#8E7350']],
    paint: '#FFEBD0', cloud: '#FFE2BC', shade: '#33301C', pale: '#C9B65A', deep: '#57692F',
  },
  // Ep09: about seven in the morning. Clear blue above, a pale warm band low down, hills fading into haze, fresh green
  morning: {
    sky: [[0, '#2C6ED0'], [0.45, '#5E9BE4'], [0.78, '#A9CFF0'], [0.93, '#E6E9E2'], [1, '#FBE9CC']], hillFar: '#8EA9CC', hillNear: '#6F9A92', haze: '#DDE9EE',
    grass: [[0, '#BFD596'], [0.12, '#8DBB62'], [1, '#55963F']], tar: [[0, '#8C8D8E'], [0.1, '#63656A'], [0.45, '#474A50'], [1, '#393B41']], dirt: [[0, '#CDBF98'], [1, '#97896A']],
    paint: '#F6F1E4', cloud: '#FFFFFF', shade: '#23331F', pale: '#B4D078', deep: '#3F7C36',
    ridges: [[330, 4.4, '#CBD6EA'], [236, 1.3, '#B1C3DF'], [150, 2.9, '#97B1D1']],
  },
};
const LEAF = [['#3F8A3C', '#2C6A31', '#67A94A'], ['#4C9440', '#336F33', '#78B655'], ['#37803F', '#265F30', '#5A9E4A']];
const BUSH = [['#3B7F38', '#27592C', '#5E9E46'], ['#44883B', '#2C6230', '#6BA94C']];
const r2 = (v: number) => Math.round(v * 100) / 100;
const disc = (x: number, y: number, rx: number, ry = rx) => `M${r2(x - rx)} ${r2(y)}a${r2(rx)} ${r2(ry)} 0 1 1 ${r2(rx * 2)} 0a${r2(rx)} ${r2(ry)} 0 1 1 ${r2(-rx * 2)} 0`;

/** scenery as text: one path per tone. `up` = how much of its height is seen, `flat` = how much of its footprint, `sun` = side the light comes from */
const itemSvg = (it: Item, f: number, up: number, flat: number, c: (x: string) => string, haze: string, shade: string, cast: [number, number] | null, px: number): string => {
  const s = it.seed, h = it.h, mx = (x: string) => mix(c(x), haze, f);
  const sh = (rx: number, ry: number, o: number) => (cast ? `<path d="M${r2(-rx * 0.7)} 0L${r2(cast[0] * h - rx * 0.5)} ${r2(cast[1] * h)}L${r2(cast[0] * h + rx * 0.5)} ${r2(cast[1] * h)}L${r2(rx * 0.7)} 0Z" fill="${shade}" opacity="0.14"/>` : '') + `<path d="${disc(0.2, 0, rx, Math.max(ry, rx * flat * 0.8))}" fill="${shade}" opacity="${o}"/>`;
  if (it.kind === 'post') return `<path d="M-.09 0V${r2(-h * up)}H.09V0Z" fill="${mx('#F1EFE8')}"/><path d="M-.09 ${r2(-h * up * 0.48)}V${r2(-h * up * 0.78)}H.09V${r2(-h * up * 0.48)}Z" fill="${mx('#1E1E1E')}"/>`;
  if (it.kind === 'bush') {
    const [base, dark, lit] = BUSH[s % 2].map(mx), w = h * (0.8 + it.tone * 0.22);
    const lobes = [[-w * 0.46, -h * (0.42 + rnd(s) * 0.08), h * 0.41], [w * 0.04, -h * 0.58, h * 0.42], [w * 0.48, -h * (0.4 + rnd(s + 1) * 0.1), h * 0.4]].map(([x, y, r]) => [x, y * up, r]);
    const m = `M${r2(-w)} 0C${r2(-w * 1.05)} ${r2(-h * 0.5 * up)} ${r2(-w * 0.6)} ${r2(-h * 0.62)} 0 ${r2(-h * 0.6)}C${r2(w * 0.6)} ${r2(-h * 0.62)} ${r2(w * 1.05)} ${r2(-h * 0.5 * up)} ${r2(w)} 0Z`;
    return sh(w * 1.05, h * 0.12, 0.3) + `<path d="${m}${lobes.map(([x, y, r]) => disc(x, y, r)).join('')}" fill="${dark}"/>` +
      `<path d="M${r2(-w * 0.8)} ${r2(-h * 0.06)}C${r2(-w * 0.84)} ${r2(-h * 0.42)} ${r2(-w * 0.4)} ${r2(-h * 0.5)} 0 ${r2(-h * 0.5)}C${r2(w * 0.5)} ${r2(-h * 0.52)} ${r2(w * 0.9)} ${r2(-h * 0.4)} ${r2(w * 0.88)} ${r2(-h * 0.08)}Z${lobes.map(([x, y, r]) => disc(x + r * 0.08, y - r * 0.08, r * 0.86)).join('')}" fill="${base}"/>` +
      (px < 14 ? '' : `<path d="${lobes.map(([x, y, r]) => disc(x + r * 0.28, y - r * 0.36, r * 0.44, r * 0.3)).join('')}" fill="${lit}" opacity=".7"/>`);
  }
  const [base, dark, lit] = LEAF[s % 3].map(mx), r = h * 0.3;
  const blobs = [[0, -h + r * 1.05, r * 1.05], [-r * (0.75 + rnd(s) * 0.3), -h + r * 1.75, r * (0.85 + rnd(s + 1) * 0.2)], [r * (0.75 + rnd(s + 2) * 0.3), -h + r * 1.65, r * (0.85 + rnd(s + 3) * 0.2)], [(rnd(s + 4) - 0.5) * r * 0.6, -h + r * 2.25, r * 0.95]].map(([x, y, q]) => [x, y * up, q]);
  const t = r2(-h * 0.62 * up);
  return sh(r * 1.5, r * 0.3, 0.28) + `<path d="M${r2(-h * 0.028)} 0L${r2(-h * 0.02)} ${t}L${r2(h * 0.02)} ${t}L${r2(h * 0.03)} 0Z" fill="${mx('#5B4A3A')}"/>` +
    (px < 60 ? '' : `<path d="M0 0L${r2(h * 0.02)} ${t}L${r2(h * 0.03)} 0Z" fill="${mx('#3F342A')}"/>`) +
    `<path d="${blobs.map(([x, y, q]) => disc(x, y + q * 0.1, q)).join('')}" fill="${dark}"/><path d="${blobs.map(([x, y, q]) => disc(x + q * 0.05, y - q * 0.06, q * 0.9)).join('')}" fill="${base}"/>` +
    `<path d="${blobs.slice(0, 3).map(([x, y, q]) => disc(x + q * 0.3, y - q * 0.4, q * 0.48, q * 0.36)).join('')}" fill="${lit}" opacity=".75"/>`;
};

const Stops: React.FC<{s: readonly (readonly [number, string])[]}> = ({s}) => <>{s.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}</>;
const smooth = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

export const ExtendedScene: React.FC<RoadSceneProps> = ({cam, onRoad, children, sprites = [], flatSvg = '', time = 'day', sunBearing = DEFAULT_SUN_BEARING, world}) => {
  const wd = world ?? EP06_WORLD, at = wd.track.point;
  const id = 'rx' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const pal = wd.palette ?? PAL[time], dusk = time === 'sunset', morning = time === 'morning', low = dusk || morning;
  const c = dusk ? duskLeaf : (x: string) => x;
  const hy = Math.max(-6000, horizonY(cam));
  const kf = cam.focal / 1500;
  const half = (Math.atan(W / 2 / cam.focal) * 180) / Math.PI + 4;
  const bx = (off: number) => W / 2 - cam.focal * Math.tan((off * Math.PI) / 180);
  // ---- how far the road runs each way
  const here = wd.track.toRoad(cam.x, cam.y).s;
  const look = Math.cos(((cam.yaw - at(here).heading) * Math.PI) / 180);
  const back = look > 0.72 ? 60 : FAR + 60, on = look < -0.72 ? 60 : FAR + 60;
  const s0 = Math.max(wd.track.sMin, Math.floor((here - back) / 9) * 9), s1 = Math.min(wd.track.sMax, here + on);
  const st = wd.track.stations(s0, s1);
  let dashes = '';
  for (let s = s0; s < s1; s += 9) {
    const q = [0, 1, 2, 3].map((i) => at(s + i, OFFSET.centreLine));
    const p = project(cam, q[1]);
    if (p.depth < -4 || p.depth > 260) continue;
    const {left, right} = stripEdges(q, 0.14);
    dashes += groundPath(cam, [...left, ...right.reverse()]);
  }
  const lines = strip(cam, at, st, L_EDGE + 0.12, L_EDGE + 0.27) + strip(cam, at, st, R_EDGE - 0.27, R_EDGE - 0.12);

  // ---- sky: only when the horizon is in the frame
  const skyIn = hy > -60;
  const hills = (amp: number, ph: number) => {
    // a whole number of waves round the compass, so no seam wherever the camera turns
    const y = (b: number) => (0.55 + 0.25 * Math.sin(((b * Math.PI) / 180) * 3 + ph) + 0.2 * Math.sin(((b * Math.PI) / 180) * 8 + ph * 2.3)) * amp * kf;
    let d = '';
    for (let o = Math.ceil(half); o >= -half - 1; o -= 1) d += `${d ? 'L' : `M${bx(o).toFixed(1)} ${(hy + 4).toFixed(1)}L`}${bx(o).toFixed(1)} ${(hy - y(cam.yaw + o)).toFixed(1)}`;
    return `${d}L${bx(-half - 1).toFixed(1)} ${(hy + 4).toFixed(1)}Z`;
  };
  const clouds = [[38, 300, 1], [8, 380, 0.8], [-22, 250, 1.15], [-55, 340, 0.9], [-90, 280, 1.1], [70, 330, 1], [104, 270, 1.05], [136, 350, 0.85], [165, 290, 1.1], [194, 370, 0.85], [222, 260, 1.1], [250, 330, 0.9]]
    .map(([b, y, k]) => [bearingDiff(b, cam.yaw), y, k]).filter(([d]) => Math.abs(d) < half + 12);
  const sunOff = bearingDiff(sunBearing, cam.yaw);
  const sunX = Math.abs(sunOff) < 75 ? bx(sunOff) : NaN, sunY = hy - cam.focal * Math.tan(((morning ? MORNING_ELEVATION : SUN_ELEVATION) * Math.PI) / 180);
  const sunIn = low && skyIn && Math.abs(sunOff) < half + 25;

  // ---- everything that stands up, far to near, with the riders in their places
  const high = smooth(5, 16, cam.height);
  const away = [Math.sin((sunBearing * Math.PI) / 180), -Math.cos((sunBearing * Math.PI) / 180)];
  const things: {depth: number; svg: string}[] = sprites.map(({depth, svg}) => ({depth, svg}));
  wd.items.forEach((it, i) => {
    const p = project(cam, it);
    if (!p.visible || p.depth < 1.2 || p.depth > FAR || Math.abs(p.x - W / 2) > W / 2 + p.scale * 7 || p.y - it.h * p.scale * 1.2 > H || p.y < -p.scale * 3) return;
    let o = 1 - smooth(FAR - 60, FAR, p.depth);
    if (cam.near) o *= smooth(cam.near, cam.near + 2.5, p.depth);
    else o *= smooth(1.5, 4, p.depth);
    // from a drone the trees must not hide the riders: those at the roadside shrink, most of all inside the bend
    const k = 1 - high * (it.kind === 'tree' ? (wd.inside[i] ? 0.74 : 0.56) * (1 - 0.45 * smooth(10, 30, wd.clear[i])) : wd.inside[i] ? 0.5 : 0.15);
    if (o < 0.02) return;
    const d = Math.hypot(it.x - cam.x, it.y - cam.y), D = Math.hypot(d, cam.height);
    const scale = p.scale * k;
    let cast: [number, number] | null = null;
    if (low && p.depth < 120 && it.kind !== 'post') { const reach = dusk ? 1.7 : 1.05, e = project(cam, {x: it.x + away[0], y: it.y + away[1]}); if (e.visible) cast = [((e.x - p.x) / p.scale) * reach, ((e.y - p.y) / p.scale) * reach]; }
    const f = Math.max(0, Math.min(dusk ? 0.55 : 0.6, (p.depth - 30) / 260));
    const g = itemSvg(it, f, d / D, cam.height / D, c, pal.haze, pal.shade, cast, it.h * scale);
    things.push({depth: p.depth, svg: `<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${scale.toFixed(3)})"${o < 0.98 ? ` opacity="${r2(o)}"` : ''}>${g}</g>`});
  });
  // haze round the low sun lies over the distance, never over the riders in front
  if (sunIn) things.push({depth: 48, svg: `<circle cx="${sunX.toFixed(1)}" cy="${hy.toFixed(1)}" r="${(900 * kf).toFixed(0)}" fill="url(#${id}-sun)" opacity="${dusk ? '0.28' : '0.16'}"/>`});
  if (wd.standing) things.push(...wd.standing(cam, pal));
  things.sort((a, b) => b.depth - a.depth);
  const standing = things.map((t) => t.svg).join('');

  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id={`${id}-sky`} gradientUnits="userSpaceOnUse" x1="0" y1={Math.min(0, hy - 700)} x2="0" y2={hy + 6}><Stops s={pal.sky} /></linearGradient>
        <linearGradient id={`${id}-gr`} gradientUnits="userSpaceOnUse" x1="0" y1={hy} x2="0" y2={H}><Stops s={pal.grass} /></linearGradient>
        <linearGradient id={`${id}-tar`} gradientUnits="userSpaceOnUse" x1="0" y1={hy} x2="0" y2={H}><Stops s={pal.tar} /></linearGradient>
        <linearGradient id={`${id}-dirt`} gradientUnits="userSpaceOnUse" x1="0" y1={hy} x2="0" y2={H}><Stops s={pal.dirt} /></linearGradient>
        {sunIn && dusk ? <radialGradient id={`${id}-sun`}><stop offset="0" stopColor="#FFF3CF" stopOpacity={0.95} /><stop offset="0.18" stopColor="#FFDf9C" stopOpacity={0.6} /><stop offset="0.5" stopColor="#FFC27A" stopOpacity={0.22} /><stop offset="1" stopColor="#FFB266" stopOpacity={0} /></radialGradient> : null}
        {sunIn && morning ? <radialGradient id={`${id}-sun`}><stop offset="0" stopColor="#FFFDF0" stopOpacity={0.95} /><stop offset="0.16" stopColor="#FFF1CC" stopOpacity={0.55} /><stop offset="0.5" stopColor="#FFE6B4" stopOpacity={0.16} /><stop offset="1" stopColor="#FFE6B4" stopOpacity={0} /></radialGradient> : null}
      </defs>
      {skyIn ? (
        <>
          <rect x={0} y={0} width={W} height={Math.max(0, Math.min(H, hy + 6))} fill={`url(#${id}-sky)`} />
          {clouds.map(([d, y, k], i) => (
            <g key={i} transform={`translate(${bx(d).toFixed(1)} ${(hy - y * kf).toFixed(1)}) scale(${(k * kf).toFixed(3)}${dusk ? ` ${(k * kf * 0.62).toFixed(3)}` : ''})`} fill={pal.cloud} opacity={dusk ? 0.6 : morning ? 0.82 : 0.9}>
              <ellipse cx={0} cy={0} rx={120} ry={26} /><ellipse cx={-50} cy={-18} rx={62} ry={30} /><ellipse cx={30} cy={-28} rx={74} ry={38} /><ellipse cx={95} cy={-8} rx={50} ry={22} />
            </g>
          ))}
          {sunIn ? <><circle cx={sunX} cy={sunY} r={620 * kf} fill={`url(#${id}-sun)`} /><circle cx={sunX} cy={sunY} r={(morning ? 44 : 52) * kf} fill={morning ? '#FFFDF2' : '#FFF6DC'} /></> : null}
          {pal.ridges?.map(([amp, ph, col]) => <path key={ph} d={hills(amp, ph)} fill={col} />)}
          <path d={hills(46, 0.6)} fill={pal.hillFar} />
          <path d={hills(24, 2.1)} fill={pal.hillNear} />
        </>
      ) : null}
      <rect x={0} y={Math.max(0, hy)} width={W} height={Math.max(0, H - Math.max(0, hy))} fill={`url(#${id}-gr)`} />
      {[true, false].map((pale) => <path key={String(pale)} d={wd.patches.filter((q) => q.pale === pale).map((q) => (q.pts.some((v) => { const p = project(cam, v); return p.depth > 0 && p.depth < 260; }) ? groundPath(cam, q.pts) : '')).join('')} fill={pale ? pal.pale : pal.deep} opacity={0.26} />)}
      {wd.ground ? <g dangerouslySetInnerHTML={{__html: wd.ground(cam, pal)}} /> : null}
      <path d={strip(cam, at, st, L_EDGE - SHOULDER, R_EDGE + SHOULDER)} fill={`url(#${id}-dirt)`} />
      <path d={strip(cam, at, st, L_EDGE, R_EDGE)} fill={`url(#${id}-tar)`} />
      <path d={lines} fill={pal.paint} opacity={0.95} />
      <path d={dashes} fill={pal.paint} />
      {onRoad}
      {flatSvg ? <g dangerouslySetInnerHTML={{__html: flatSvg}} /> : null}
      <g dangerouslySetInnerHTML={{__html: standing}} />
      {children}
    </svg>
  );
};
