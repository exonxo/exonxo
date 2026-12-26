import React from 'react';
import {H, W, horizonY, pathOf, project, projectPolygon, type RoadCam, type WorldPoint} from '../../../../components/corner/road/camera';
import {useSafeId} from '../../../../components/moto/ink';

/**
 * A straight North-Kolkata street in perspective, from any camera. Metres: x = to the riders' RIGHT of the middle of
 * their lane, y = along the road, z = up. India drives on the left: our lane is x −1.75..1.75 with the kerb and the
 * footpath to its left, the other lane beyond the dashed line. Everything has a fixed place, so nothing shimmers.
 * No lettering on any shop.
 */
export const ROAD = {kerbL: -1.9, kerbR: 5.4, wallL: -5, wallR: 8.6, centre: 1.75, kerbH: 0.16} as const;
const INK = '#23262B', HAZE: [number, number, number] = [214, 228, 236];
const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** colour in the light (k 1) or shade, and paler with distance */
const tint = (c: string, k: number, fog: number) => `rgb(${hex(c).map((v, i) => Math.round(v * k + (HAZE[i] - v * k) * fog)).join(',')})`;

const PALS = [
  {wall: '#E2B86C', trim: '#F3EAD8', shut: '#3E7A5C'}, {wall: '#B95A44', trim: '#F1E6D6', shut: '#3B6E58'}, {wall: '#9FC1A6', trim: '#F4F1E8', shut: '#2F6A58'},
  {wall: '#E3AE9E', trim: '#F6EEE4', shut: '#3C7462'}, {wall: '#D9D2C0', trim: '#FFFFFF', shut: '#7A4A34'}, {wall: '#A9C3D6', trim: '#FFFFFF', shut: '#2C6FA4'},
];
const SHOP = ['#C8372D', '#2F7F86', '#E0A52B', '#3B6FB5', '#6E8F3A', '#B0562E'];
type House = {side: -1 | 1; a: number; b: number; floors: number; pal: number; seed: number};
const HOUSES: House[] = (() => {
  const out: House[] = [];
  for (const side of [-1, 1] as const) {
    let y = -420, n = side > 0 ? 40 : 700, last = -1;
    while (y < 420) {
      const w = 7.5 + rnd(++n) * 5;
      let pal = Math.floor(rnd(n + 0.3) * PALS.length);
      if (pal === last) pal = (pal + 1) % PALS.length;
      last = pal;
      out.push({side, a: y, b: y + w, floors: 2 + Math.floor(rnd(n + 0.7) * 2.6), pal, seed: n});
      y += w + (rnd(n + 0.9) > 0.86 ? 3.4 : 0);
    }
  }
  return out;
})();
const GF = 3.6, FH = 3.3;

/** one house as SVG text */
const house = (cam: RoadCam, h: House): {depth: number; svg: string} | null => {
  const X = h.side < 0 ? ROAD.wallL : ROAD.wallR, near = project(cam, {x: X, y: h.a}), far = project(cam, {x: X, y: h.b});
  const lo = Math.min(near.depth, far.depth), hi = Math.max(near.depth, far.depth);
  if (hi < 1.5 || lo > 330) return null;
  const top = GF + h.floors * FH;
  if (lo > 2) {
    const xs = [near.x, far.x, project(cam, {x: X + h.side * 9, y: h.a}).x, project(cam, {x: X + h.side * 9, y: h.b}).x];
    if (Math.max(...xs) < -60 || Math.min(...xs) > W + 60) return null;
  }
  const P = PALS[h.pal], fog = Math.min(0.62, Math.max(0, (hi - 45) / 330)), sun = h.side < 0 ? 0.97 : 0.88, len = h.b - h.a;
  const c = (col: string, k = 1) => tint(col, k * sun, fog);
  const out: string[] = [];
  const poly = (pts: WorldPoint[], fill: string, ink = 0) => { const d = pathOf(projectPolygon(cam, pts)); if (d) out.push(`<path d="${d}" fill="${fill}"${ink ? ` stroke="${tint(INK, 1, fog)}" stroke-width="${ink}" stroke-linejoin="round"` : ''}/>`); };
  /** a rectangle on the front, u along the street, `o` metres out over the footpath */
  const q = (u0: number, u1: number, v0: number, v1: number, fill: string, ink = 0, o = 0) => { const x = X - h.side * o; poly([{x, y: h.a + u0, z: v0}, {x, y: h.a + u1, z: v0}, {x, y: h.a + u1, z: v1}, {x, y: h.a + u0, z: v1}], fill, ink); };
  /** a shelf or awning sticking out over the footpath */
  const lip = (u0: number, u1: number, v0: number, v1: number, o: number, fill: string, ink = 0) => { const x0 = X, x1 = X - h.side * o; poly([{x: x0, y: h.a + u0, z: v0}, {x: x0, y: h.a + u1, z: v0}, {x: x1, y: h.a + u1, z: v1}, {x: x1, y: h.a + u0, z: v1}], fill, ink); };
  const line = Math.max(0.8, Math.min(2.6, near.scale * 0.018));
  // the end wall that faces us
  const fwd = Math.cos((cam.yaw * Math.PI) / 180) > 0, ye = fwd ? h.a : h.b;
  poly([{x: X, y: ye, z: 0}, {x: X + h.side * 9, y: ye, z: 0}, {x: X + h.side * 9, y: ye, z: top}, {x: X, y: ye, z: top}], c(P.wall, 0.8), line);
  q(0, len, 0, top, c(P.wall), line);
  q(0, len, 0, 0.7, c(P.wall, 0.78));
  const px = cam.focal / Math.max(1, lo), detail = px > 8, fine = Math.min(1, Math.max(0, (px - 24) / 24));
  // upper floors
  const n = Math.max(2, Math.round(len / 2.3)), step = len / n;
  for (let f = 0; f < h.floors; f++) {
    const v = GF + f * FH;
    q(0, len, v - 0.12, v + 0.12, c(P.trim));
    for (let i = 0; i < n; i++) {
      const u = step * (i + 0.5);
      if (detail) q(u - 0.66, u + 0.66, v + 0.6, v + 2.75, c(P.trim, 0.98));
      const open = rnd(h.seed * 9 + f * 31 + i) > 0.55;
      q(u - 0.5, u + 0.5, v + 0.72, v + 2.6, open ? c('#3A4650') : c(P.shut));
      if (open) { q(u - 0.5, u - 0.26, v + 0.72, v + 2.6, c(P.shut, 1.08)); q(u + 0.26, u + 0.5, v + 0.72, v + 2.6, c(P.shut, 1.08)); }
      else if (fine > 0) { q(u - 0.02, u + 0.02, v + 0.72, v + 2.6, c(P.shut, 1 - 0.4 * fine)); for (const z of [1.2, 1.7, 2.2]) q(u - 0.44, u + 0.44, v + z, v + z + 0.05, c(P.shut, 1 - 0.28 * fine)); }
    }
    // a balcony along some floors
    if (rnd(h.seed * 5 + f) > 0.5) {
      const u0 = 0.4, u1 = len - 0.4;
      lip(u0, u1, v + 0.02, v + 0.02, 0.95, c('#8D877B'));
      q(u0, u1, v - 0.12, v + 0.06, c('#B9B2A2'), 0, 0.95);
      if (detail) { q(u0, u1, v + 0.95, v + 1.04, c('#24302C'), 0, 0.95); q(u0, u1, v + 0.5, v + 0.55, c('#24302C'), 0, 0.95); const bars = Math.min(16, Math.round((u1 - u0) / 0.55)); for (let i = 0; i <= bars; i++) { const u = u0 + ((u1 - u0) * i) / bars; q(u - 0.03, u + 0.03, v + 0.06, v + 1, c('#24302C'), 0, 0.95); } }
      else q(u0, u1, v + 0.06, v + 1, `rgba(40,50,48,${0.45 * (1 - fog)})`, 0, 0.95);
    }
  }
  // cornice and parapet
  q(-0.1, len + 0.1, top - 0.35, top + 0.1, c(P.trim), 0, 0.25);
  lip(-0.1, len + 0.1, top - 0.35, top - 0.35, 0.25, c(P.trim, 0.7));
  // shops
  const m = Math.max(2, Math.round(len / 3.6)), sw = len / m;
  for (let i = 0; i < m; i++) {
    const u0 = sw * i + 0.25, u1 = sw * (i + 1) - 0.25, r = rnd(h.seed * 13 + i), col = SHOP[Math.floor(rnd(h.seed * 17 + i) * SHOP.length)];
    if (r > 0.42) {
      q(u0, u1, 0.1, 2.6, c('#3A332C'));
      if (detail) for (const [z, k] of [[0.9, 0], [1.5, 1], [2.05, 2]] as const) for (let j = 0; j < 5; j++) { const w = (u1 - u0 - 0.3) / 5; q(u0 + 0.15 + j * w, u0 + 0.05 + (j + 1) * w, z, z + 0.42, c(SHOP[Math.floor(rnd(h.seed + i * 7 + j * 3 + k * 11) * SHOP.length)], 0.86)); }
      q(u0, u1, 0.1, 0.8, c('#8C6A46'));
    } else {
      q(u0, u1, 0.1, 2.6, c('#8E99A2'), line * 0.7);
      if (detail) for (let z = 0.5; z < 2.5; z += 0.4) q(u0, u1, z, z + 0.05, c('#6C7780'));
    }
    q(u0 - 0.1, u1 + 0.1, 2.75, 3.35, c(col), line * 0.7, 0.08);
    if (detail) q(u0 + 0.12, u1 - 0.12, 2.86, 3.24, c(col, 1.16), 0, 0.09);
    if (r > 0.6) {
      const stripes = detail ? 6 : 1, w = (u1 - u0 + 0.2) / stripes;
      for (let j = 0; j < stripes; j++) lip(u0 - 0.1 + j * w, u0 - 0.1 + (j + 1) * w, 2.72, 2.2, 1.35, j % 2 ? c('#F1ECDF') : c(SHOP[(Math.floor(r * 50) + 2) % SHOP.length]));
      const x1 = 1.35;
      q(u0 - 0.1, u1 + 0.1, 2.02, 2.2, c(SHOP[(Math.floor(r * 50) + 2) % SHOP.length], 0.84), 0, x1);
    }
  }
  return {depth: hi, svg: `<g>${out.join('')}</g>`};
};

const strip = (cam: RoadCam, x0: number, x1: number, y0: number, y1: number, z = 0) => pathOf(projectPolygon(cam, [{x: x0, y: y0, z}, {x: x1, y: y0, z}, {x: x1, y: y1, z}, {x: x0, y: y1, z}]));

/** Kerbside trees and the blue-and-white lamp posts, each at a fixed place. */
type Prop = {kind: 'tree' | 'lamp'; x: number; y: number; h: number; seed: number};
const PROPS: Prop[] = (() => {
  const out: Prop[] = [];
  for (let i = -15; i < 15; i++) {
    const r = rnd(i + 90);
    out.push({kind: 'lamp', x: ROAD.kerbR + 0.5, y: i * 27 + 6, h: 7.4, seed: i});
    out.push({kind: 'lamp', x: ROAD.kerbL - 0.55, y: i * 27 + 19, h: 7.4, seed: i + 50});
    if (r > 0.5) out.push({kind: 'tree', x: ROAD.kerbR + 0.9, y: i * 27 + 17 + r * 4, h: 6 + r * 1.4, seed: i + 100});
    if (r < 0.7 && Math.abs(i) > 0) out.push({kind: 'tree', x: ROAD.kerbL - 1, y: i * 27 + 4 + r * 5, h: 7.4 + r * 2.4, seed: i + 200});
  }
  return out;
})();
const prop = (cam: RoadCam, p: Prop): {depth: number; svg: string} | null => {
  const g = project(cam, p);
  if (!g.visible || g.depth < 1.2 || g.depth > 300 || g.x < -g.scale * 4 || g.x > W + g.scale * 4) return null;
  const fog = Math.min(0.6, Math.max(0, (g.depth - 45) / 330)), c = (k: string, q = 1) => tint(k, q, fog), h = p.h;
  let s = '';
  if (p.kind === 'lamp') {
    s += `<ellipse cx="0" cy="0" rx="0.35" ry="0.07" fill="#000" opacity="0.2"/><rect x="-0.07" y="${-h}" width="0.14" height="${h}" fill="${c('#F2F4F5')}"/>`;
    for (let i = 0; i < 9; i++) s += `<rect x="-0.07" y="${-0.5 - i * 0.76}" width="0.14" height="0.38" fill="${c('#2E6FB8')}"/>`;
    s += `<path d="M -0.75 ${-h + 0.35} Q 0 ${-h - 0.25} 0.75 ${-h + 0.35} M 0 ${-h} V ${-h - 0.35}" fill="none" stroke="${c('#2F4A40')}" stroke-width="0.08"/>`;
    for (const [x, y] of [[-0.75, 0.35], [0.75, 0.35], [0, -0.35]]) s += `<path d="M ${x - 0.17} ${-h + y} H ${x + 0.17} L ${x + 0.11} ${-h + y - 0.42} H ${x - 0.11} Z" fill="${c('#F6EFD8')}" stroke="${c('#2F4A40')}" stroke-width="0.04"/>`;
  } else {
    const [b, d, l] = [['#4C9440', '#336F33', '#78B655'], ['#3F8A3C', '#2C6A31', '#67A94A']][Math.abs(p.seed) % 2].map((k) => c(k)), r = h * 0.21;
    s += `<ellipse cx="0" cy="0" rx="1.6" ry="0.2" fill="#000" opacity="0.16"/><path d="M -0.2 0 L -0.12 ${-h * 0.62} H 0.12 L 0.22 0 Z" fill="${c('#6A5644')}"/>`;
    const blobs = [[0, -h + r, r], [-r * 0.95, -h + r * 1.7, r * 0.92], [r * 0.95, -h + r * 1.6, r * 0.95], [0.1, -h + r * 2.2, r * 0.95]];
    s += blobs.map(([x, y, q]) => `<circle cx="${x}" cy="${y + 0.14}" r="${q}" fill="${d}"/>`).join('') + blobs.map(([x, y, q]) => `<circle cx="${x + 0.06}" cy="${y - 0.08}" r="${q * 0.9}" fill="${b}"/>`).join('') + blobs.slice(0, 3).map(([x, y, q]) => `<ellipse cx="${x + q * 0.3}" cy="${y - q * 0.4}" rx="${q * 0.45}" ry="${q * 0.32}" fill="${l}" opacity="0.8"/>`).join('');
  }
  return {depth: g.depth, svg: `<g transform="translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) scale(${g.scale.toFixed(3)})">${s}</g>`};
};

export type Thing = {key: string; /** metres along the lens */ depth: number; node: React.ReactNode};
/** something drawn in cm (origin on the ground, up = −y) that stands at a place on the street and faces the camera */
export const stand = (cam: RoadCam, key: string, at: WorldPoint, node: React.ReactNode, flip = false): Thing | null => {
  const g = project(cam, at);
  if (!g.visible || g.depth < 0.8) return null;
  const s = g.scale / 100;
  return {key, depth: g.depth, node: <g transform={`translate(${g.x.toFixed(2)} ${g.y.toFixed(2)}) scale(${((flip ? -1 : 1) * s).toFixed(4)} ${s.toFixed(4)})`}>{node}</g>};
};

/** The street with things on it, painted far to near. `flat` lies on the tarmac; `children` are screen pixels on top. */
export const CityStreet: React.FC<{cam: RoadCam; things?: (Thing | null)[]; flat?: React.ReactNode; children?: React.ReactNode; /** no trees on our own kerb: a long lens looking back would put their crowns over the riders */ openKerb?: boolean}> = ({cam, things = [], flat, children, openKerb}) => {
  const id = useSafeId(), hy = horizonY(cam), fwd = Math.cos((cam.yaw * Math.PI) / 180) > 0;
  // the ground starts just below the frame: nearer than that a long lens would throw its corners off the scale
  const n0 = Math.max(0.6, ((cam.focal * cam.height) / Math.max(400, H - hy)) * 0.72);
  const y0 = fwd ? cam.y + n0 : cam.y - 330, y1 = fwd ? cam.y + 330 : cam.y - n0;
  const back: Thing[] = [...HOUSES.map((h) => house(cam, h)), ...PROPS.map((p) => (openKerb && p.x < 0 && (p.kind === 'tree' || p.seed % 3) ? null : prop(cam, p)))].flatMap((r, i) => (r ? [{key: `s${i}`, depth: r.depth, node: <g dangerouslySetInnerHTML={{__html: r.svg}} />}] : []));
  const all = [...back, ...things.filter((t): t is Thing => !!t)].sort((a, b) => b.depth - a.depth);
  const dashes: string[] = [];
  for (let y = Math.ceil(y0 / 6) * 6; y < Math.min(y1, y0 + 335); y += 6) { const d = strip(cam, ROAD.centre - 0.07, ROAD.centre + 0.07, y, y + 3); if (d) dashes.push(d); }
  const kerb = (side: -1 | 1) => {
    const x = side < 0 ? ROAD.kerbL : ROAD.kerbR, out: React.ReactNode[] = [];
    const a = fwd ? cam.y + n0 * 0.6 : cam.y - 120, b = fwd ? cam.y + 100 : cam.y - n0 * 0.6;
    for (let y = Math.floor(a); y < b; y += 1) { const d = pathOf(projectPolygon(cam, [{x, y, z: 0}, {x, y: y + 1, z: 0}, {x, y: y + 1, z: ROAD.kerbH}, {x, y, z: ROAD.kerbH}])); if (d) out.push(<path key={`${side}${y}`} d={d} fill={((y % 2) + 2) % 2 ? '#F0C22E' : '#26282C'} />); }
    return out;
  };
  const patch = Array.from({length: 26}, (_, i) => ({x: -1.3 + rnd(i + 3) * 5.6, y: -330 + i * 27 + rnd(i + 8) * 12, w: 0.7 + rnd(i + 5) * 1.1, l: 1.6 + rnd(i + 6) * 3.4}));
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3E8FDB" /><stop offset="0.6" stopColor="#92C7EC" /><stop offset="1" stopColor="#DCEAF1" /></linearGradient>
        <linearGradient id={`${id}t`} gradientUnits="userSpaceOnUse" x1="0" y1={hy} x2="0" y2={Math.max(hy + 700, H)}><stop offset="0" stopColor="#A9B1B6" /><stop offset="0.1" stopColor="#7B8087" /><stop offset="0.45" stopColor="#565A62" /><stop offset="1" stopColor="#474B52" /></linearGradient>
        <linearGradient id={`${id}p`} gradientUnits="userSpaceOnUse" x1="0" y1={hy} x2="0" y2={H}><stop offset="0" stopColor="#D2D6D3" /><stop offset="0.4" stopColor="#BDB7AB" /><stop offset="1" stopColor="#A69F92" /></linearGradient>
      </defs>
      <rect width={W} height={Math.max(0, hy + 8)} fill={`url(#${id}s)`} />
      {[[180, 250, 1.1], [820, 150, 0.9], [560, 420, 0.7]].map(([x, y, k], i) => <g key={i} transform={`translate(${x} ${y + hy - 690}) scale(${k})`} fill="#FFFFFF" opacity={0.85}><ellipse rx={130} ry={26} /><ellipse cx={-46} cy={-20} rx={60} ry={30} /><ellipse cx={34} cy={-30} rx={74} ry={40} /></g>)}
      <rect y={hy - 60} width={W} height={64} fill="#CBDCE6" />
      <rect y={hy} width={W} height={Math.max(0, H - hy)} fill={`url(#${id}p)`} />
      <path d={strip(cam, ROAD.kerbL, ROAD.kerbR, y0, y1)} fill={`url(#${id}t)`} />
      {patch.map((p, i) => { const d = strip(cam, p.x, Math.min(p.x + p.w, 5.2), p.y, p.y + p.l); return d ? <path key={i} d={d} fill="#2F3338" opacity={0.2} /> : null; })}
      {dashes.map((d, i) => <path key={i} d={d} fill="#F1EFE8" />)}
      <path d={strip(cam, ROAD.kerbL + 0.02, ROAD.kerbL + 0.34, y0, y1)} fill="#2B2E33" opacity={0.28} />
      <path d={strip(cam, ROAD.kerbR - 0.34, ROAD.kerbR - 0.02, y0, y1)} fill="#2B2E33" opacity={0.28} />
      <path d={strip(cam, ROAD.wallL, ROAD.kerbL, y0, y1, ROAD.kerbH)} fill={`url(#${id}p)`} />
      <path d={strip(cam, ROAD.kerbR, ROAD.wallR, y0, y1, ROAD.kerbH)} fill={`url(#${id}p)`} />
      {kerb(-1)}{kerb(1)}
      {flat}
      {all.map((t) => <React.Fragment key={t.key}>{t.node}</React.Fragment>)}
      {children}
    </svg>
  );
};

/** soft contact shadow of a bike, lying on the road */
export const bikeShadow = (cam: RoadCam, x: number, y: number) => {
  const oval = (l: number, w: number) => pathOf(projectPolygon(cam, Array.from({length: 36}, (_, i) => { const t = (i / 36) * Math.PI * 2; return {x: x + Math.sin(t) * w + 0.08, y: y + Math.cos(t) * l}; })));
  return <g key={`${x}${y}`} fill="#0B0C0E"><path d={oval(1.2, 0.46)} opacity={0.18} /><path d={oval(1, 0.26)} opacity={0.3} /><path d={oval(0.92, 0.1)} opacity={0.4} /></g>;
};

/** An orange traffic cone, cm. */
export const Cone: React.FC = () => (
  <g stroke={INK} strokeWidth={1.6} strokeLinejoin="round">
    <ellipse cx={2} cy={0} rx={24} ry={4} fill="#000" stroke="none" opacity={0.25} />
    <path d="M -20 -1 L -18 -6 L 18 -6 L 20 -1 Z" fill="#D9480F" />
    <path d="M -13 -6 L -4 -66 C -3 -69 3 -69 4 -66 L 13 -6 Z" fill="#F2611C" />
    <path d="M -9.9 -26 L -7.5 -42 L 7.5 -42 L 9.9 -26 Z" fill="#F7F5EE" /><path d="M -5.9 -53 L -4.9 -59 L 4.9 -59 L 5.9 -53 Z" fill="#F7F5EE" stroke="none" />
    <path d="M 5 -62 L 11 -8 L 13 -6 L 4 -66 Z" fill="#000" stroke="none" opacity={0.14} />
  </g>
);
