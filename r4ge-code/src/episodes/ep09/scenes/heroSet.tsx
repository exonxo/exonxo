import React from 'react';
import {hash, noise1} from '../../../lib/anim';
import {mix} from '../../../components/characters/parts/color';
import {riderSvg} from '../../../components/corner/road/GroupRider';
import {project, type RoadCam} from '../../../components/corner/road/camera';
import {bikePoint, type ChaseSample} from '../../../components/corner/road/ChaseRider';
import {headCentre} from '../../../components/corner/road/riderBody';
import {SEATING} from '../../../components/corner/road/riderParts';
import {RiderFront} from '../../../components/characters';
import {LOOK9, PRIYA_LIVERY} from '../cast';

/**
 * Ep09 hero entry: the street of the meet point seen along its length, straight into a film-poster sunrise, and Priya riding out of
 * it. One pinhole lens for everything: metres, x to the viewer's right of her lane, z up, d away from the lens.
 */
export type Lens = {/** focal length px */ F: number; /** lens height, m */ eye: number; /** vanishing point */ vx: number; hy: number};
const r01 = (n: number) => (hash(n) + 1) / 2;
type P = [number, number];
const at = (L: Lens, x: number, z: number, d: number): P => [L.vx + (x * L.F) / d, L.hy + ((L.eye - z) * L.F) / d];
const poly = (p: P[]) => `M${p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;

const HAZE = '#F7A24E', DARK = '#23142E';
/** colour of a thing `d` metres away in this air */
const air = (c: string, d: number) => mix(c, HAZE, Math.min(0.9, 1 - Math.exp(-d / 46)));

/** one house front along the street: x = the plane of the facade, from depth a to b, h metres high */
const House: React.FC<{L: Lens; x: number; a: number; b: number; h: number; seed: number}> = ({L, x, a, b, h, seed}) => {
  const s = Math.sign(x), m = (a + b) / 2, wall = air(mix(DARK, '#6A2F45', r01(seed) * 0.5), m), lit = air('#FFB45E', m * 0.4), trim = air('#54304A', m * 0.9), hole = air('#170C20', m * 0.8);
  const q = (d0: number, d1: number, z0: number, z1: number, off = 0) => poly([at(L, x - s * off, z0, d0), at(L, x - s * off, z1, d0), at(L, x - s * off, z1, d1), at(L, x - s * off, z0, d1)]);
  const n = Math.max(2, Math.round((b - a) / 2.6)), w = (b - a) / n, floors = Math.max(1, Math.floor((h - 4.2) / 3.4));
  return (
    <g>
      <path d={q(a, b, 0, h)} fill={wall} />
      {/* the end wall that looks at the lens, and the sun on the far edge */}
      <path d={poly([at(L, x, 0, a), at(L, x, h, a), at(L, x + s * 9, h, a), at(L, x + s * 9, 0, a)])} fill={mix(wall, '#0D0714', 0.32)} />
      <path d={q(b - 0.5, b, 0, h)} fill={lit} opacity={0.55} />
      {Array.from({length: floors}, (_, fl) => {
        const z = 4.2 + fl * 3.4, bal = r01(seed + fl * 3) > 0.35;
        return (
          <g key={fl}>
            {Array.from({length: n}, (_u, i) => {
              const d0 = a + (i + 0.28) * w, d1 = a + (i + 0.74) * w, on = r01(seed + fl * 7 + i * 13) > 0.88;
              return <g key={i}><path d={q(d0 - 0.12, d1 + 0.12, z + 0.45, z + 2.75)} fill={trim} /><path d={q(d0, d1, z + 0.55, z + 2.6)} fill={on ? '#FFC873' : hole} opacity={on ? 0.9 : 1} /><path d={q((d0 + d1) / 2 - 0.05, (d0 + d1) / 2 + 0.05, z + 0.55, z + 2.6)} fill={trim} /><path d={q(d1 - 0.1, d1 + 0.12, z + 0.45, z + 2.75, 0.05)} fill={lit} opacity={0.45} /></g>;
            })}
            <path d={q(a, b, z - 0.12, z + 0.12, 0.15)} fill={trim} />
            {bal ? (
              <g>
                {/* cast-iron balcony: slab, end panel, rail */}
                <path d={poly([at(L, x, z, a + w * 0.2), at(L, x - s * 0.95, z, a + w * 0.2), at(L, x - s * 0.95, z, b - w * 0.2), at(L, x, z, b - w * 0.2)])} fill={hole} />
                <path d={q(a + w * 0.2, b - w * 0.2, z, z + 0.16, 0.95)} fill={trim} /><path d={q(a + w * 0.2, b - w * 0.2, z + 0.92, z + 1.02, 0.95)} fill={trim} />
                {Array.from({length: n * 5}, (_u, i) => { const d = a + w * 0.2 + ((b - a - w * 0.4) * i) / (n * 5 - 1); return <path key={i} d={q(d, d + 0.06, z, z + 1, 0.95)} fill={trim} />; })}
                <path d={q(a + w * 0.2, b - w * 0.2, z + 1.0, z + 1.05, 0.95)} fill={lit} opacity={0.8} />
              </g>
            ) : null}
          </g>
        );
      })}
      {/* ground floor: shutters down; cornice and parapet */}
      {Array.from({length: n}, (_, i) => <path key={i} d={q(a + (i + 0.14) * w, a + (i + 0.86) * w, 0.2, 3.2)} fill={mix(hole, trim, 0.35)} />)}
      <path d={q(a - 0.1, b, h - 0.35, h, 0.35)} fill={trim} /><path d={q(a - 0.1, b, h, h + 0.09, 0.35)} fill={lit} opacity={0.9} />
      {Array.from({length: n * 2 + 1}, (_, i) => <path key={i} d={q(a + (i * w) / 2, a + (i * w) / 2 + 0.3, h, h + 0.7, 0.1)} fill={trim} />)}
    </g>
  );
};
const SIDE = (side: 1 | -1, x: number): {x: number; a: number; b: number; h: number; seed: number}[] =>
  [[2.4, 9, 12.5], [9.6, 17, 10.4], [17.4, 27, 14], [27.6, 38, 11], [39, 52, 13.4], [53, 70, 10.6], [71, 96, 13], [98, 135, 11]].map(([a, b, h], i) => ({x: side * x, a: a + (side > 0 ? 0 : 1.6), b: b + (side > 0 ? 0 : 1.4), h: h + (side > 0 ? 0 : (i % 2 ? 2 : -1.6)), seed: i * 11 + (side > 0 ? 3 : 57)}));
const HOUSES = [...SIDE(1, 5.6), ...SIDE(-1, 9.4)].sort((p, q) => q.a - p.a);

/** soft-edged defs shared by a frame; `u` keeps two streets on one page apart */
export const StreetDefs: React.FC<{u: string}> = ({u}) => (
  <defs>
    <linearGradient id={`${u}sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A1B4E" /><stop offset="0.28" stopColor="#6B2C63" /><stop offset="0.55" stopColor="#D8505A" /><stop offset="0.8" stopColor="#FF9A4A" /><stop offset="1" stopColor="#FFD98E" /></linearGradient>
    <linearGradient id={`${u}road`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFC271" /><stop offset="0.1" stopColor="#D97A48" /><stop offset="0.3" stopColor="#7C3F4A" /><stop offset="0.65" stopColor="#3A2238" /><stop offset="1" stopColor="#22142A" /></linearGradient>
    <radialGradient id={`${u}sun`}><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.6" stopColor="#FFF6D8" /><stop offset="1" stopColor="#FFDF96" /></radialGradient>
    <radialGradient id={`${u}halo`}><stop offset="0" stopColor="#FFF0C4" stopOpacity={0.95} /><stop offset="0.2" stopColor="#FFC76E" stopOpacity={0.62} /><stop offset="0.5" stopColor="#FF8A48" stopOpacity={0.24} /><stop offset="1" stopColor="#FF6A4A" stopOpacity={0} /></radialGradient>
    <radialGradient id={`${u}ray`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1700"><stop offset="0" stopColor="#FFE2A2" stopOpacity={0.75} /><stop offset="0.3" stopColor="#FFC074" stopOpacity={0.34} /><stop offset="1" stopColor="#FFB060" stopOpacity={0} /></radialGradient>
    <radialGradient id={`${u}mist`}><stop offset="0" stopColor="#FFD6A0" stopOpacity={0.85} /><stop offset="0.5" stopColor="#FFBE88" stopOpacity={0.36} /><stop offset="1" stopColor="#FFB07A" stopOpacity={0} /></radialGradient>
    <radialGradient id={`${u}lamp`}><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.1" stopColor="#FFFBEA" stopOpacity={0.95} /><stop offset="0.28" stopColor="#FFE9B0" stopOpacity={0.45} /><stop offset="1" stopColor="#FFD58A" stopOpacity={0} /></radialGradient>
    <linearGradient id={`${u}glit`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF3C8" stopOpacity={0.95} /><stop offset="0.45" stopColor="#FFC26A" stopOpacity={0.5} /><stop offset="1" stopColor="#FF9A50" stopOpacity={0} /></linearGradient>
  </defs>
);

export const Street: React.FC<{L: Lens; f: number; u: string; /** sun: centre px, radius px */ sun: [number, number, number]; /** long rays 0..1 */ rays?: number}> = ({L, f, u, sun, rays = 1}) => {
  const [sx, sy, sr] = sun, near = 1.2;
  const strip = (x0: number, x1: number, d0: number, d1: number) => poly([at(L, x0, 0, d0), at(L, x1, 0, d0), at(L, x1, 0, d1), at(L, x0, 0, d1)]);
  const wire = (x: number, z: number) => { const a = at(L, x, z, near), b = at(L, x, z, 130); return `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`; };
  return (
    <g>
      <rect x={-300} y={-300} width={1680} height={L.hy + 306} fill={`url(#${u}sky)`} />
      {/* long torn clouds, lit from below */}
      {Array.from({length: 9}, (_, i) => { const y = L.hy - 330 - i * 92 - r01(i) * 40, x = r01(i * 5) * 1200 - 60 + f * (0.25 + r01(i) * 0.3), w = 260 + r01(i * 3) * 380; return <g key={i} opacity={0.5}><path d={`M${x - w} ${y} C${x - w * 0.4} ${y - 24} ${x + w * 0.2} ${y - 30} ${x + w} ${y - 4} C${x + w * 0.3} ${y + 10} ${x - w * 0.3} ${y + 14} ${x - w} ${y}Z`} fill="#5A2858" /><path d={`M${x - w * 0.8} ${y + 3} C${x - w * 0.3} ${y + 15} ${x + w * 0.3} ${y + 11} ${x + w * 0.86} ${y - 1} C${x + w * 0.3} ${y + 4} ${x - w * 0.3} ${y + 7} ${x - w * 0.8} ${y + 3}Z`} fill="#FFB26A" /></g>; })}
      <circle cx={sx} cy={sy} r={sr * 4.2} fill={`url(#${u}halo)`} /><circle cx={sx} cy={sy} r={sr} fill={`url(#${u}sun)`} />
      {/* the road: wet setts, two tram rails in the middle of the street, on her right */}
      <rect x={-300} y={L.hy - 1} width={1680} height={2400 - L.hy} fill={`url(#${u}road)`} />
      {HOUSES.filter((h) => h.b > near + 1).map((h) => <House key={h.seed} L={L} {...h} a={Math.max(near, h.a)} />)}
      <path d={strip(3.9, 5.7, near, 130)} fill="#1C1024" opacity={0.6} /><path d={strip(3.82, 3.95, near, 130)} fill="#FFBE74" opacity={0.6} /><path d={strip(-7.6, -9.5, near, 130)} fill="#1C1024" opacity={0.55} /><path d={strip(-7.55, -7.66, near, 130)} fill="#FFBE74" opacity={0.5} />
      {Array.from({length: 26}, (_, i) => { const d = 1.6 * 1.18 ** i; return <path key={i} d={strip(-4.6, -2.2, d, d * 1.02)} fill="#140B1C" opacity={0.4} />; })}
      {[-2.7, -4.13].map((x) => <g key={x}><path d={strip(x - 0.07, x + 0.07, near, 130)} fill="#1A0F20" /><path d={strip(x - 0.03, x + 0.03, near, 130)} fill="#FFDFA0" opacity={0.9} /></g>)}
      {/* the sun lies on the wet road in broken bars */}
      <g style={{mixBlendMode: 'screen'}}>
        {Array.from({length: 30}, (_, i) => { const k = i / 30, y = L.hy + 6 + k * k * (1980 - L.hy), w = sr * (0.5 + 1.1 * k) * (0.55 + 0.45 * noise1(f / 7 + i * 3.1, i)), x = sx + noise1(f / 11 + i, 4) * 18 * (1 + k * 3); return <ellipse key={i} cx={x} cy={y} rx={Math.max(20, w)} ry={2 + 9 * k} fill="#FFD48A" opacity={0.62 * (1 - k) ** 1.2} />; })}
      </g>
      {/* tram wires, span wires and poles */}
      <g stroke="#2A1530" fill="none">
        {[-3.4, -3.2].map((x) => <path key={x} d={wire(x, 5.6)} strokeWidth={2.4} opacity={0.8} />)}
        {[7, 16, 30, 52, 86].map((d) => { const a = at(L, 4.6, 6.4, d), b = at(L, -8.4, 6.6, d), m = at(L, -3.3, 5.6, d), g = at(L, 4.6, 0, d), g2 = at(L, -8.4, 0, d), w = (0.13 * L.F) / d, c = air('#1E1026', d); return <g key={d} stroke={c}><path d={`M${a[0]} ${a[1]}Q${m[0]} ${m[1] + 6} ${b[0]} ${b[1]}`} strokeWidth={Math.max(1.2, w * 0.22)} /><path d={`M${g[0]} ${g[1]}V${a[1] - w * 3}M${g2[0]} ${g2[1]}V${b[1] - w * 3}`} strokeWidth={w} /></g>; })}
      </g>
      {/* birds */}
      {[0, 1, 2, 3, 4].map((i) => { const x = sx - 260 + i * 74 + f * 1.5, y = sy - sr - 130 - ((i * 53) % 90) - f * 0.5, w = 13 + (i % 3) * 3, q = Math.sin(f * 0.55 + i * 1.7) * 7; return <path key={i} d={`M${x - w} ${y - q}Q${x - w * 0.4} ${y - 4} ${x} ${y}Q${x + w * 0.4} ${y - 4} ${x + w} ${y - q}`} fill="none" stroke="#3A1B3C" strokeWidth={3} strokeLinecap="round" />; })}
      <Mist f={f} u={u} y={L.hy + 8} o={0.95} h={74} seed={1} />
      {rays > 0 ? <Rays f={f} u={u} x={sx} y={sy} k={rays} /> : null}
    </g>
  );
};
/** long light rays that turn very slowly about the sun */
export const Rays: React.FC<{f: number; u: string; x: number; y: number; k: number}> = ({f, u, x, y, k}) => (
  <g transform={`translate(${x} ${y})`} style={{mixBlendMode: 'screen'}} opacity={k}>
    {Array.from({length: 17}, (_, i) => { const a = ((i * 21.2 + hash(i) * 7 + f * 0.09 * (i % 2 ? 1 : -0.7)) * Math.PI) / 180, w = 0.022 + r01(i * 3) * 0.05, R = 1750; return <path key={i} d={`M0 0L${(Math.cos(a - w) * R).toFixed(0)} ${(Math.sin(a - w) * R).toFixed(0)}L${(Math.cos(a + w) * R).toFixed(0)} ${(Math.sin(a + w) * R).toFixed(0)}Z`} fill={`url(#${u}ray)`} opacity={0.5 + 0.35 * noise1(f / 16 + i * 5, i)} />; })}
  </g>
);
/** banks of mist drifting across at one height */
export const Mist: React.FC<{f: number; u: string; y: number; h: number; o: number; seed?: number; v?: number}> = ({f, u, y, h, o, seed = 0, v = 1}) => (
  <g opacity={o}>{Array.from({length: 7}, (_, i) => { const x = ((r01(i * 3 + seed) * 1900 + f * v * (1 + r01(i + seed) * 1.6) + 9000) % 1900) - 400; return <ellipse key={i} cx={x} cy={y + hash(i + seed * 5) * h * 0.4} rx={330 + r01(i * 7 + seed) * 260} ry={h * (0.7 + r01(i * 5 + seed) * 0.7)} fill={`url(#${u}mist)`} opacity={0.6} />; })}</g>
);
/** dust and water drops hanging in slow motion: gold points, a few large ones out of focus */
export const Drops: React.FC<{f: number; n?: number; seed?: number; k?: number; up?: number}> = ({f, n = 46, seed = 0, k = 1, up = 1}) => (
  <g style={{mixBlendMode: 'screen'}} opacity={k}>
    {Array.from({length: n}, (_, i) => {
      const z = r01(i * 13 + seed), big = i % 9 === 0, x = r01(i * 3 + seed) * 1160 - 40 + f * (0.3 + z) * (i % 2 ? 0.9 : -0.6), y = 380 + r01(i * 7 + seed) * 1450 - f * up * (0.3 + z * 1.2), r = big ? 16 + z * 20 : 1.8 + z * 5;
      const tw = 0.55 + 0.45 * Math.sin(f * 0.21 + i * 2.3);
      return big ? <circle key={i} cx={x} cy={y} r={r} fill="#FFC477" opacity={0.17 * tw} stroke="#FFE3AE" strokeWidth={2} strokeOpacity={0.6} /> : <g key={i} opacity={0.85 * tw}><circle cx={x} cy={y} r={r} fill="#FFD894" /><circle cx={x - r * 0.25} cy={y - r * 0.25} r={r * 0.45} fill="#FFFFFF" /></g>;
    })}
  </g>
);

/** gold light round the edges of whatever is drawn inside, from a sun behind it */
export const RimFilter: React.FC<{id: string; w?: number; col?: string; dy?: number}> = ({id, w = 7, col = '#FFC469', dy = 3}) => (
  <filter id={id} filterUnits="userSpaceOnUse" x={-200} y={-100} width={1480} height={2140} colorInterpolationFilters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation={w} result="b" /><feOffset in="b" dy={dy} result="o" />
    <feComponentTransfer in="o" result="inv"><feFuncA type="linear" slope={-1.9} intercept={1.72} /></feComponentTransfer>
    <feFlood floodColor={col} result="c" /><feComposite in="c" in2="inv" operator="in" result="e" /><feComposite in="e" in2="SourceAlpha" operator="in" result="rim" />
    <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="rim" /></feMerge>
  </filter>
);

const SEAT = SEATING.r15, HC = headCentre('PRIYA'), FIT = 0.97;
/** middle of her helmet above the floor in RiderFront's own units, cm */
export const HER_HEAD = 160;
/** leopard print for the plain trousers of the solid model: open dark rosettes with a deeper middle, laid over every tan face (cm) */
const LEOPARD = Array.from({length: 20}, (_, i) => {
  const x = (i % 4) * 5 + (Math.floor(i / 4) % 2 ? 2.5 : 0) + hash(i) * 0.7 + 1.6, y = Math.floor(i / 4) * 4 + 2 + hash(i * 3) * 0.6, r = 1.35 + r01(i * 7) * 0.4, a = r01(i * 5) * 360;
  // drawn twice where the tile wraps
  return [0, -20].map((dx) => `<g transform="translate(${(x + dx).toFixed(2)} ${y.toFixed(2)}) rotate(${a.toFixed(0)})"><ellipse rx="${(r * 0.75).toFixed(2)}" ry="${(r * 0.62).toFixed(2)}" fill="#8A5A2C"/><circle r="${r.toFixed(2)}" fill="none" stroke="#2A1D12" stroke-width="0.8" stroke-dasharray="${(r * 1.7).toFixed(2)} ${(r * 0.55).toFixed(2)}"/></g>`).join('');
}).join('');
const leopard = (html: string, u: string) => `<defs><pattern id="${u}lp" width="20" height="20" patternUnits="userSpaceOnUse">${LEOPARD}</pattern></defs>${html.replace(/<path d="([^"]+)" fill="#(?:99784c|C49A62|cdaa7b)"[^>]*\/>/g, (m, d) => `${m}<path d="${d}" fill="url(#${u}lp)"/>`).replace(/#9f835e/g, '#15161A').replace(/#cca878/g, '#26282E').replace(/#d4b68e/g, '#3A3D45')}`; // black knee armour, as in her drawn views
const LEGS = /^r(Thigh|Shin|Knee|Boot|Sole|Shaft|Slider|Glove|Fingers|Knuckle|Cuff|Band)/;
/**
 * Priya on her R15, coming at the lens: torso, arms and helmet are the detailed RiderFront, both gloves on the grips; bike, legs and
 * gloves come from the solid model through the same lens. d = metres from the lens to the middle of the bike.
 */
export const HeroRider: React.FC<{L: Lens; f: number; d: number; x?: number; u: string; /** 0 = black against the sun, 1 = full colour */ lit: number; heading?: number; turn?: number; tilt?: number; pitch?: number; spin: number; rim?: string; art?: React.ReactNode}> = ({L, f, d, x = 0, u, lit, heading = 0, turn = 0, tilt = 0, pitch = 0, spin, rim, art}) => {
  const cam: RoadCam = {x: 0, y: 0, height: L.eye, yaw: 180, pitch: 0, focal: L.F};
  const bob = Math.sin(f * 1.9) * 0.18 + Math.sin(f * 0.8) * 0.22;
  const s: ChaseSample = {x: -x, y: -d, heading, headYaw: 0, bob, spinFront: spin, spinRear: spin, speedKmh: 34};
  const scr = (q: readonly [number, number, number]) => { const p = project(cam, bikePoint('PRIYA', s, [q[0], q[1], q[2]])); return {x: p.x - 540 + L.vx, y: p.y - 960 + L.hy, k: p.scale / 100}; };
  const h = scr(HC), k = h.k * FIT, top = h.y + bob * k + HER_HEAD * k, [gx, gy, gz] = SEAT.grip;
  const hand = (q: number): [number, number] => { const g = scr([q * gx, gy - 1.5 + bob, gz - 3]); return [(g.x - h.x) / k, (g.y - top) / k]; };
  const html = riderSvg('PRIYA', s, cam, `${u}r`, {time: 'morning', sunBearing: 184, headlight: true}, PRIYA_LIVERY, (id) => LEGS.test(id));
  return (
    <g filter={rim ? `url(#${rim})` : undefined}>
      <g style={{filter: `brightness(${(0.07 + 0.95 * lit).toFixed(3)}) saturate(${(0.5 + 0.62 * lit).toFixed(3)})`}}>
        <clipPath id={`${u}t`}><rect x={-95} y={-235} width={190} height={158} /></clipPath>
        <g transform={`translate(${h.x.toFixed(2)} ${top.toFixed(2)}) scale(${k.toFixed(4)})`}><g clipPath={`url(#${u}t)`}>
          <RiderFront look={LOOK9.PRIYA} frame={f} pose="idle" breathe tic={false} energy={0} contactShadow={false} headTurn={turn} headTilt={tilt} headPitch={pitch} visorArt={art} reach={{a: {to: hand(1), k: 1, z: 1, fs: 0.66}, b: {to: hand(-1), k: 1, z: 1, fs: 0.66}}} />
        </g></g>
        <g transform={`translate(${(L.vx - 540).toFixed(2)} ${(L.hy - 960).toFixed(2)})`} dangerouslySetInnerHTML={{__html: leopard(html, u)}} />
      </g>
    </g>
  );
};
/** where her headlamp and her front tyre land on the screen */
export const heroPoints = (L: Lens, d: number, x = 0, heading = 0) => {
  const cam: RoadCam = {x: 0, y: 0, height: L.eye, yaw: 180, pitch: 0, focal: L.F}, s: ChaseSample = {x: -x, y: -d, heading};
  const scr = (q: [number, number, number]) => { const p = project(cam, bikePoint('PRIYA', s, q)); return {x: p.x - 540 + L.vx, y: p.y - 960 + L.hy, k: p.scale / 100}; };
  return {lamp: scr([0, -72, 146]), tyre: scr([0, 0, SEAT.wheelbase]), rear: scr([0, 0, 0]), head: scr([HC[0], HC[1], HC[2]])};
};
/** her shadow falls towards us, away from the sun */
export const HeroShadow: React.FC<{L: Lens; d: number; x?: number}> = ({L, d, x = 0}) => {
  const a = Math.max(0.75, d - 3.6), g = (xx: number, dd: number) => at(L, x + xx, 0, dd);
  const y0 = at(L, 0, 0, d)[1], y1 = Math.min(1960, at(L, 0, 0, a)[1]);
  return <g fill="#120818" style={{filter: 'blur(12px)'}}><linearGradient id="hsh" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={y0} y2={y1}><stop offset="0" stopColor="#120818" stopOpacity={0.62} /><stop offset="1" stopColor="#120818" stopOpacity={0} /></linearGradient><path d={poly([g(-0.17, d + 0.7), g(0.17, d + 0.7), g(0.3, a), g(-0.3, a)])} fill="url(#hsh)" /><path d={poly([g(-0.22, d + 0.9), g(0.22, d + 0.9), g(0.2, Math.max(0.9, d - 0.95)), g(-0.2, Math.max(0.9, d - 0.95))])} opacity={0.6} /></g>;
};
/** headlamp: core, halo and one long thin streak across the lens */
export const Lamp: React.FC<{u: string; x: number; y: number; r: number; k?: number; f: number}> = ({u, x, y, r, k = 1, f}) => {
  const q = k * (1 + 0.05 * Math.sin(f * 1.3));
  return <g style={{mixBlendMode: 'screen'}}><circle cx={x} cy={y} r={r * q} fill={`url(#${u}lamp)`} /><ellipse cx={x} cy={y} rx={r * 3.4 * q} ry={r * 0.05} fill={`url(#${u}lamp)`} /><ellipse cx={x} cy={y} rx={r * 1.7 * q} ry={r * 0.11} fill={`url(#${u}lamp)`} opacity={0.7} /></g>;
};
