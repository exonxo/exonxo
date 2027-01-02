import React from 'react';
import {H, W, groundPath, horizonY, project, type RoadCam, type WorldPoint} from '../../../components/corner/road/camera';
import {useSafeId} from '../../../components/moto/ink';
import {drawRider, longShadow, shadowOf, wheelbaseOf, type Drawn, type Sample, type Who} from './rider';
import {HAZE, farLight, type Grade} from './light';

/**
 * One divided highway, in the dark blue of six o'clock and in the gold of half past six, from any camera. Metres: x to
 * the riders' right, y along the road, z up. India keeps left: our side is x -5.2 to 4.2 with the crew in the left lane
 * (centre -1.85); a planted median; the far side beyond. Everything stands at a fixed place, so it moves truthfully
 * past the lens. Generic: no names, no boards, no signs. Painted far to near as SVG text, with mist between the layers.
 */
export type Mood = 'night' | 'gold';
export const ROAD = {l: -5.2, r: 4.2, laneX: -1.85, dash: 0, medR: 6.8, farR: 16.2} as const;
export const rnd = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mixC = (a: string, b: string, t: number) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join(''); };
const f1 = (v: number) => (Math.abs(v) > 20000 ? Math.sign(v) * 20000 : v).toFixed(1);
const f3 = (v: number) => v.toFixed(3);

type Pal = {sky: [number, string][]; ground: [number, string][]; tar: [number, string][]; paint: string; haze: string; leaf: [string, string, string]; trunk: string; wall: string; kerb: string; reach: number};
export const PAL: Record<Mood, Pal> = {
  night: {
    sky: [[0, '#0A1330'], [0.45, '#172A52'], [0.78, '#35507E'], [0.93, '#66799B'], [1, '#A08C8E']], ground: [[0, '#3C5072'], [0.2, '#1E2D47'], [1, '#0E1626']],
    tar: [[0, '#56698A'], [0.08, '#35466A'], [0.35, '#1C2944'], [1, '#101829']], paint: '#AFC0DA', haze: HAZE.night, leaf: ['#172542', '#101B33', '#263A5E'], trunk: '#0F182C', wall: '#1B2A49', kerb: '#8495B0', reach: 85,
  },
  gold: {
    sky: [[0, '#5E8FBF'], [0.34, '#A7B8BE'], [0.64, '#F0C592'], [0.88, '#FFC26C'], [1, '#FFDF9E']], ground: [[0, '#EFC07C'], [0.12, '#B9A052'], [0.5, '#6F7A38'], [1, '#48562C']],
    tar: [[0, '#F0BE86'], [0.07, '#B58B70'], [0.3, '#6C5A5A'], [1, '#3D383F']], paint: '#FFEFD6', haze: HAZE.gold, leaf: ['#6B7034', '#474E2A', '#B8A248'], trunk: '#4A3726', wall: '#B08058', kerb: '#F1D9B4', reach: 130,
  },
};
export type Thing = {depth: number; svg: string};
const fogOf = (d: number, reach: number) => 1 - Math.exp(-Math.max(0, d - 6) / reach);

/* ------------------------------------------------------------------ what stands beside the road */
type Item = {kind: 'tree' | 'palm' | 'bush' | 'lamp' | 'lampL' | 'house' | 'shrub' | 'post'; x: number; y: number; h: number; seed: number; w?: number};
const build = (mood: Mood): Item[] => {
  const out: Item[] = [];
  let n = mood === 'night' ? 0 : 5000;
  const put = (kind: Item['kind'], x: number, y: number, h: number, w?: number) => out.push({kind, x, y, h, w, seed: ++n});
  for (let y = -420; y < 620; y += 3) {
    const k = y * 1.7 + (mood === 'night' ? 11 : 77);
    if (y % 6 === 0) put('shrub', 5.5, y + rnd(k) * 2, 0.8 + rnd(k + 1) * 0.5);
    if (mood === 'night') {
      if (y % 30 === 0) { put('lamp', 5.5, y + 6, 10.5); put('lampL', -12.6, y + 21, 9); }
      if (y % 12 === 0 && rnd(k + 2) > 0.35) put('tree', -17 - rnd(k + 3) * 6, y, 7 + rnd(k + 4) * 5);
      if (y % 12 === 0 && rnd(k + 5) > 0.3) put('tree', 20 + rnd(k + 6) * 7, y, 7 + rnd(k + 7) * 5);
      if (y % 15 === 0) { const w = 9 + rnd(k + 8) * 9; put('house', (rnd(k + 9) > 0.5 ? 1 : -1) * (32 + rnd(k + 10) * 40), y, 9 + rnd(k + 11) * 22, w); }
    } else {
      if (y % 9 === 0 && rnd(k + 2) > 0.42) put(rnd(k + 3) > 0.72 ? 'palm' : 'tree', -10.5 - rnd(k + 4) * 7, y, 7 + rnd(k + 5) * 4.5);
      if (y % 9 === 0 && rnd(k + 6) > 0.4) put(rnd(k + 7) > 0.68 ? 'palm' : 'tree', 21 + rnd(k + 8) * 9, y, 7.5 + rnd(k + 9) * 5);
      if (y % 6 === 0 && rnd(k + 10) > 0.45) put('bush', -7.6 - rnd(k + 11) * 2.4, y, 0.8 + rnd(k + 12) * 0.8);
      if (y % 6 === 0) put(rnd(k + 13) > 0.62 ? 'palm' : 'tree', (rnd(k + 14) > 0.5 ? 1 : -1) * (48 + rnd(k + 15) * 90), y, 7 + rnd(k + 16) * 5);
      if (y % 12 === 0) put('post', -5.75, y, 0.9);
    }
  }
  return out;
};
const ITEMS: Record<Mood, Item[]> = {night: build('night'), gold: build('gold')};

const disc = (x: number, y: number, r: number, ry = r) => `M${f3(x - r)} ${f3(y)}a${f3(r)} ${f3(ry)} 0 1 1 ${f3(2 * r)} 0a${f3(r)} ${f3(ry)} 0 1 1 ${f3(-2 * r)} 0`;
const itemSvg = (it: Item, mood: Mood, fog: number, side: number, px: number): string => {
  const P = PAL[mood], c = (x: string) => mixC(x, P.haze, fog), h = it.h, s = it.seed;
  const [base, dark, lit] = P.leaf.map(c);
  if (it.kind === 'tree') {
    // a crown of many clumps on a short trunk; the lit side carries small bright ones
    const cy = -h * 0.63, rx = h * (0.34 + rnd(s) * 0.09), ry = h * 0.35, n = px > 60 ? 17 : 9, b: number[][] = [[0, cy, rx * 0.74]];
    for (let i = 0; i < n; i++) { const a = i * 2.39996 + rnd(s + i) * 0.7, q = Math.sqrt((i + 0.6) / n); b.push([Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q * (Math.sin(a) > 0 ? 0.72 : 1), rx * (0.27 + rnd(s + i * 5) * 0.2)]); }
    const lump = (k: number, dx: number, dy: number, from = 0) => b.slice(from).map(([x, y, q]) => disc(x + side * q * dx, y + q * dy, q * k)).join('');
    const top = b.slice(1).filter(([x, y]) => x * side > -rx * 0.35 && y < cy + ry * 0.2);
    return `<path d="M${f3(-h * 0.03)} 0Q${f3(-h * 0.014)} ${f3(-h * 0.2)} ${f3(-h * 0.07)} ${f3(-h * 0.5)}L0 ${f3(-h * 0.4)}L${f3(h * 0.08)} ${f3(-h * 0.52)}Q${f3(h * 0.016)} ${f3(-h * 0.2)} ${f3(h * 0.032)} 0Z" fill="${c(P.trunk)}"/><path d="${lump(1, 0, 0)}" fill="${dark}"/><path d="${lump(0.8, 0.2, -0.2)}" fill="${base}"/>${px > 26 ? `<path d="${top.map(([x, y, q]) => disc(x + side * q * 0.4, y - q * 0.4, q * 0.3, q * 0.2)).join('')}" fill="${lit}" opacity=".2"/>` : ''}`;
  }
  if (it.kind === 'palm') {
    // a slim, slightly leaning trunk and long fronds that arch and droop
    const n = 13, lean = (rnd(s) - 0.5) * h * 0.09, tx = lean, ty = -h * 0.86;
    const frond = (i: number, k: number) => { const a = (-188 + (i * 196) / (n - 1) + (rnd(s + i) - 0.5) * 12) * (Math.PI / 180), L = h * (0.27 + rnd(s + i * 3) * 0.05) * k, c0 = Math.cos(a), s0 = Math.sin(a), ex = tx + c0 * L, ey = ty + s0 * L * 0.62 + L * 0.42 * Math.abs(c0), mx = tx + c0 * L * 0.55, my = ty + s0 * L * 0.8 - L * 0.12, w = h * 0.03 * k; return `M${f3(tx)} ${f3(ty)}Q${f3(mx)} ${f3(my - w)} ${f3(ex)} ${f3(ey)}Q${f3(mx - w * 0.4)} ${f3(my + w * 1.9)} ${f3(tx)} ${f3(ty)}Z`; };
    const all = (k: number, m = 0) => Array.from({length: n}, (_, i) => (i % 2 === m || k === 1 ? frond(i, k) : '')).join('');
    return `<path d="M${f3(-h * 0.02)} 0Q${f3(lean * 0.2 - h * 0.013)} ${f3(-h * 0.5)} ${f3(tx - h * 0.009)} ${f3(ty)}H${f3(tx + h * 0.009)}Q${f3(lean * 0.2 + h * 0.014)} ${f3(-h * 0.5)} ${f3(h * 0.022)} 0Z" fill="${c(P.trunk)}"/><path d="${all(1)}" fill="${dark}"/><path d="${all(0.96, 1)}" fill="${base}"/>`;
  }
  if (it.kind === 'bush' || it.kind === 'shrub') {
    const w = h * 0.85;
    return `<path d="M${f3(-w)} 0${[[-0.5, 0.45], [0, 0.62], [0.52, 0.42]].map(([x, r]) => disc(x * w, -h * r, h * 0.42)).join('')}M${f3(-w)} 0V${f3(-h * 0.4)}H${f3(w)}V0Z" fill="${dark}"/><path d="${[[-0.45, 0.5], [0.05, 0.68], [0.52, 0.46]].map(([x, r]) => disc((x + side * 0.08) * w, -h * r, h * 0.33)).join('')}" fill="${base}"/>`;
  }
  if (it.kind === 'post') return `<path d="M-.07 0V${f3(-h)}H.07V0Z" fill="${c('#F4E8D2')}"/><path d="M-.07 ${f3(-h * 0.55)}V${f3(-h * 0.8)}H.07V${f3(-h * 0.55)}Z" fill="${c('#2A2226')}"/>`;
  if (it.kind === 'house') {
    const w = it.w ?? 10, cols = Math.floor(w / 2.6), rows = Math.floor(h / 3.2);
    let win = '';
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if (rnd(s * 3.1 + i * 7 + j * 13) > 0.78) win += `M${f3(-w / 2 + 0.8 + i * 2.6)} ${f3(-h + 1 + j * 3.2)}h1.1v1.4h-1.1Z`;
    return `<path d="M${f3(-w / 2)} 0V${f3(-h)}H${f3(w / 2)}V0Z" fill="${c(P.wall)}"/><path d="M${f3(-w / 2 + 1)} ${f3(-h)}v-1.6h2.4v1.6Z" fill="${c(P.wall)}"/><path d="${win}" fill="#FFCF8C" opacity="${f3(0.85 * (1 - fog * 0.8))}"/>`;
  }
  // street lamps: a tall pole with two arms over the median, one arm at the left kerb
  const arms = it.kind === 'lamp' ? [-1, 1] : [1];
  return `<path d="M-.1 0L-.06 ${f3(-h)}H.06L.1 0Z${arms.map((a) => `M0 ${f3(-h + 0.5)}Q${f3(a * 0.4)} ${f3(-h - 0.25)} ${f3(a * 2.1)} ${f3(-h - 0.3)}v.14Q${f3(a * 0.5)} ${f3(-h - 0.05)} 0 ${f3(-h + 0.8)}Z`).join('')}" fill="${c('#0D1528')}"/>`;
};
const LAMP = '#FFC98A';
/** the light of a street lamp: head, halo in the mist, and the cone below it */
const lampLight = (it: Item, cam: RoadCam, uid: string, k: number): Thing[] => {
  const out: Thing[] = [];
  for (const a of it.kind === 'lamp' ? [-2.1, 2.1] : [2.1]) {
    const p = project(cam, {x: it.x + a, y: it.y, z: it.h + 0.15}), g = project(cam, {x: it.x + a, y: it.y});
    if (!p.visible || p.depth < 3 || p.depth > 320 || p.x < -500 || p.x > W + 500) continue;
    const s = p.scale, o = k * Math.exp(-p.depth / 190), r = Math.max(16, s * 2.6);
    out.push({depth: p.depth - 0.2, svg: `<g opacity="${f3(o)}"><path d="M${f1(p.x)} ${f1(p.y)}L${f1(g.x - s * 3)} ${f1(g.y)}H${f1(g.x + s * 3)}Z" fill="url(#${uid}cone)"/><ellipse cx="${f1(g.x)}" cy="${f1(g.y)}" rx="${f1(s * 4.2)}" ry="${f1(s * 4.2 * Math.min(0.5, cam.height / Math.max(4, g.depth)) + 1)}" fill="url(#${uid}lamp)" opacity="0.4"/><circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="${f1(r)}" fill="url(#${uid}lamp)"/><ellipse cx="${f1(p.x)}" cy="${f1(p.y)}" rx="${f1(Math.max(2.4, s * 0.34))}" ry="${f1(Math.max(1.4, s * 0.12))}" fill="#FFF3DC"/></g>`});
  }
  return out;
};

/* ------------------------------------------------------------------ mist: soft banks that drift, each at its own distance */
export type Mist = {depth: number; y: number; h: number; o: number; v?: number; seed?: number; n?: number; col?: 'mist' | 'warm'};
const mistSvg = (m: Mist, f: number, uid: string): string => {
  const n = m.n ?? 5, per = (W + 900) / n, s = m.seed ?? m.depth;
  let out = '';
  for (let i = 0; i < n; i++) {
    const w = 520 + rnd(s + i) * 520, x = (((i * per + rnd(s + i * 3) * 200 + f * (m.v ?? 1.2)) % (W + 900)) + W + 900) % (W + 900) - 450, y = m.y + (rnd(s + i * 5) - 0.5) * m.h * 0.9 + Math.sin(f / 50 + i * 2 + s) * 8;
    // a bank fades at the two ends of its path, so none appears or vanishes in view
    const e = Math.min(1, Math.min(x + 450, W + 450 - x) / 300);
    out += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(w)}" ry="${f1(m.h * (0.6 + rnd(s + i * 7) * 0.5))}" fill="url(#${uid}${m.col ?? 'mist'})" opacity="${f3(e)}"/>`;
  }
  return `<g opacity="${f3(m.o)}">${out}</g>`;
};

/** headlamp: hot core, halo in the mist, a flat lens streak; stronger the straighter it looks at us */
export const headGlow = (d: Drawn, uid: string, k: number, power = 1, mirror = false): string => {
  if (!d.lamp || k <= 0 || d.facing < -0.1) return '';
  const q = Math.max(0, d.facing), s = Math.min(420, d.scale), a = k * power * (0.25 + 0.75 * q * q), [x, y] = d.lampAt, r = s * (0.42 + 0.72 * q * q) * (0.75 + 0.25 * power), gy = d.ground[1];
  const wet = q > 0.5 ? `<ellipse cx="${f1(x + (d.ground[0] - x) * 0.3)}" cy="${f1(gy + s * 0.52)}" rx="${f1(s * 0.15)}" ry="${f1(s * 0.72)}" fill="url(#${uid}head)" opacity="${f3((q - 0.5) * 0.62)}"/>` : '';
  return `<g opacity="${f3(Math.min(1, a))}">${mirror ? wet : ''}<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 1.9)}" fill="url(#${uid}halo)" opacity="0.42"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.7)}" fill="url(#${uid}head)"/>${q > 0.75 ? `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r * 2.3)}" ry="${f1(Math.max(2, s * 0.028))}" fill="url(#${uid}streak)" opacity="${f3(Math.min(1, (q - 0.75) * 3.2))}"/>` : ''}<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s * 0.085)}" fill="#FFFDF4"/></g>`;
};
/** the beam on the ground, in front of a bike */
export const beamOf = (who: Who, s: Sample, cam: RoadCam, uid: string, k: number): string => {
  if (k <= 0 || s.lamp === false) return '';
  const a = (s.heading * Math.PI) / 180, fx = -Math.sin(a), fy = Math.cos(a), rx = Math.cos(a), ry = Math.sin(a), wb = wheelbaseOf(who) / 2 + 0.05;
  const at = (d: number, w: number, z = 0): WorldPoint => ({x: s.x + fx * (wb + d) + rx * w, y: s.y + fy * (wb + d) + ry * w, z});
  const pool = groundPath(cam, Array.from({length: 40}, (_, i) => { const t = (i / 40) * Math.PI * 2, c = Math.cos(t); return at(6.6 + c * 5.9, Math.sin(t) * (1.25 + c * 0.55)); }));
  const p0 = project(cam, at(0.8, 0)), p1 = project(cam, at(13, 0));
  if (!pool || !p0.visible) return '';
  const id = `${uid}bm${who}`, e = p1.visible ? p1 : {x: p0.x, y: p0.y + 900};
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(p0.x)}" y1="${f1(p0.y)}" x2="${f1(e.x)}" y2="${f1(e.y)}"><stop offset="0" stop-color="#FFE9BE" stop-opacity="0.62"/><stop offset="0.35" stop-color="#FFE2AE" stop-opacity="0.3"/><stop offset="1" stop-color="#FFDFA8" stop-opacity="0"/></linearGradient><path d="${pool}" fill="url(#${id})" opacity="${f3(k)}"/>`;
};

const Stops: React.FC<{s: [number, string][]}> = ({s}) => <>{s.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}</>;
const Glow: React.FC<{id: string; s: [number, string, number][]}> = ({id, s}) => <radialGradient id={id}>{s.map(([o, c, a]) => <stop key={o} offset={o} stopColor={c} stopOpacity={a} />)}</radialGradient>;

export type SetProps = {
  cam: RoadCam; mood: Mood; f: number; light: Grade;
  riders?: [Who, Sample][];
  /** 0..1 all street lamps */ lamps?: number;
  /** strength of the headlamps (default 1; 0.35 in the gold) */ power?: number | ((w: Who) => number);
  mist?: Mist[];
  /** gold only: bearing and height of the sun */ sun?: {bearing: number; elev: number; k?: number};
  /** a paved forecourt instead of lane markings (the meeting place) */ open?: boolean;
  /** draw furrows in the fields (side views) */ fields?: boolean;
  /** scenery nearer than this fades out */ near?: number;
  /** no trees between the lens and the road (the lens stands among them) */ clear?: boolean;
  /** more things that stand up, sorted with the rest */ things?: (Thing | null)[];
  /** SVG that lies on the road */ flat?: string;
  out?: (d: Partial<Record<Who, Drawn>>) => React.ReactNode;
  children?: React.ReactNode;
};
/** where the sun (or any far light) stands in the picture */
export const sunAt = (cam: RoadCam, sun: {bearing: number; elev: number}): [number, number] => { const d = farLight(cam, sun.bearing, sun.elev); return d[2] > 0.05 ? [W / 2 + (cam.focal * d[0]) / d[2], H / 2 + (cam.focal * d[1]) / d[2]] : [NaN, NaN]; };
/** The set with its riders, painted far to near. */
export const Set3: React.FC<SetProps> = ({cam, mood, f, light, riders = [], lamps = 1, power = mood === 'night' ? 1 : 0.35, mist = [], sun, open, fields, clear, near = 0, things = [], flat = '', out, children}) => {
  const uid = useSafeId(), P = PAL[mood], hy = Math.max(-4000, Math.min(H + 2000, horizonY(cam))), kf = cam.focal / 1500;
  const drawn: Partial<Record<Who, Drawn>> = {};
  let ground = '', beams = '';
  const list: Thing[] = things.filter((t): t is Thing => !!t);
  riders.forEach(([who, s], i) => {
    const c = project(cam, {x: s.x, y: s.y, z: 0.8});
    if (!c.visible || c.depth < 1.2 || c.x < -c.scale * 2.2 || c.x > W + c.scale * 2.2) return;
    const d = drawRider(who, s, cam, `${uid}r${i}`, light), pw = typeof power === 'function' ? power(who) : power;
    drawn[who] = d;
    ground += (sun ? longShadow(who, s, cam, sun.bearing, 3.4, `${uid}r${i}`) : '') + shadowOf(who, s, cam, mood === 'gold' ? 0.62 : 1);
    beams += beamOf(who, s, cam, uid, (mood === 'night' ? 0.85 : 0.12) * Math.max(0, Math.min(1, (0.55 - d.facing) / 0.5)) * (s.lamp === false ? 0 : pw));
    list.push({depth: d.depth, svg: d.svg}, {depth: d.depth - 0.9, svg: headGlow(d, uid, s.lamp === false ? 0 : 1, pw, mood === 'night')});
    if (d.facing < -0.2) list.push({depth: d.depth - 0.9, svg: `<circle cx="${f1(d.tailAt[0])}" cy="${f1(d.tailAt[1])}" r="${f1(d.scale * (s.brakeLight ? 0.34 : 0.17))}" fill="url(#${uid}tail)" opacity="${s.brakeLight ? 1 : 0.8}"/>`});
  });
  const sideOf = sun ? Math.sign(farLight(cam, sun.bearing, 5)[0]) || 1 : -1;
  for (const it of ITEMS[mood]) {
    if (open && it.x > -30 && it.x < 30 && (it.kind === 'shrub' || it.kind === 'tree') && Math.abs(it.y) < 26) continue;
    if (clear && (it.kind === 'tree' || it.kind === 'palm') && it.x < 0) continue;
    if (open && it.kind === 'lamp' && it.y > -14) continue;
    const p = project(cam, it);
    if (!p.visible || p.depth < 1.4 + near || p.depth > 330 || p.x < -p.scale * 9 || p.x > W + p.scale * 9) continue;
    const o = near ? Math.min(1, (p.depth - near - 1.4) / 2.5) : Math.min(1, (p.depth - 1.4) / 1.5);
    const g = itemSvg(it, mood, fogOf(p.depth, P.reach) * 0.92, sideOf, it.h * p.scale);
    list.push({depth: p.depth, svg: `<g transform="translate(${f1(p.x)} ${f1(p.y)}) scale(${f3(p.scale)})"${o < 0.98 ? ` opacity="${f3(o)}"` : ''}>${g}</g>`});
    if ((it.kind === 'lamp' || it.kind === 'lampL') && lamps > 0) list.push(...lampLight(it, cam, uid, lamps));
  }
  for (const m of mist) list.push({depth: m.depth, svg: mistSvg(m, f, uid)});
  list.sort((a, b) => b.depth - a.depth);

  // ---- the ground
  const Y0 = cam.y - 330, Y1 = cam.y + 330;
  const strip = (x0: number, x1: number, y0 = Y0, y1 = Y1) => groundPath(cam, [{x: x0, y: y0}, {x: x1, y: y0}, {x: x1, y: y1}, {x: x0, y: y1}]);
  let dash = '';
  for (let y = Math.floor((cam.y - 150) / 9) * 9; y < cam.y + 150; y += 9) dash += strip(ROAD.dash - 0.07, ROAD.dash + 0.07, y, y + 3.4) + strip(11.4, 11.54, y, y + 3.4);
  let rows = '';
  if (fields) for (let y = Math.floor((cam.y - 90) / 2.4) * 2.4; y < cam.y + 90; y += 2.4) rows += strip(-60, -8.4, y, y + 0.7) + strip(19, 80, y, y + 0.7);
  const patches: string[] = [];
  for (let i = Math.floor((cam.y - 120) / 11); i < (cam.y + 120) / 11; i++) { const x = ROAD.l + 0.8 + rnd(i + 0.4) * 7, y = i * 11 + rnd(i + 0.7) * 6; patches.push(strip(x, x + 0.7 + rnd(i) * 1.1, y, y + 2 + rnd(i + 0.2) * 4)); }
  // ---- the sun
  const [sx, sy] = sun ? sunAt(cam, sun) : [NaN, NaN];
  const sunIn = !!sun && Number.isFinite(sx) && sx > -900 && sx < W + 900, sk = sun?.k ?? 1;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id={`${uid}sky`} gradientUnits="userSpaceOnUse" x1="0" y1={Math.min(0, hy - 900 * kf)} x2="0" y2={hy}><Stops s={P.sky} /></linearGradient>
        <linearGradient id={`${uid}gr`} gradientUnits="userSpaceOnUse" x1="0" y1={hy} x2="0" y2={Math.max(H, hy + 700)}><Stops s={P.ground} /></linearGradient>
        <linearGradient id={`${uid}tar`} gradientUnits="userSpaceOnUse" x1="0" y1={hy} x2="0" y2={Math.max(H, hy + 700)}><Stops s={P.tar} /></linearGradient>
        <linearGradient id={`${uid}cone`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={LAMP} stopOpacity={0.4} /><stop offset="0.5" stopColor={LAMP} stopOpacity={0.12} /><stop offset="1" stopColor={LAMP} stopOpacity={0.02} /></linearGradient>
        <Glow id={`${uid}lamp`} s={[[0, '#FFE6BE', 0.95], [0.12, LAMP, 0.6], [0.4, '#FFB566', 0.2], [1, '#FFA956', 0]]} />
        <Glow id={`${uid}head`} s={[[0, '#FFFFFF', 1], [0.2, '#FFF8E2', 0.9], [0.5, '#FFE9B6', 0.32], [1, '#FFE2A4', 0]]} />
        <Glow id={`${uid}halo`} s={[[0, '#FFF1CC', 0.75], [0.3, '#FFE2A8', 0.28], [0.65, '#CFE0F6', 0.09], [1, '#CFE0F6', 0]]} />
        <Glow id={`${uid}streak`} s={[[0, '#FFFFFF', 0.95], [0.4, '#FFEBC0', 0.4], [1, '#FFE2A4', 0]]} />
        <Glow id={`${uid}tail`} s={[[0, '#FF6A52', 1], [0.25, '#FF2A1A', 0.75], [1, '#FF2A1A', 0]]} />
        <Glow id={`${uid}mist`} s={mood === 'night' ? [[0, '#A9BEDC', 0.62], [0.5, '#8FA8CC', 0.26], [1, '#8FA8CC', 0]] : [[0, '#FFF0D2', 0.7], [0.5, '#FFDDA4', 0.28], [1, '#FFD898', 0]]} />
        <Glow id={`${uid}warm`} s={[[0, '#FFD9A6', 0.6], [0.5, '#FFC98C', 0.22], [1, '#FFC080', 0]]} />
        <Glow id={`${uid}sun`} s={[[0, '#FFFBEA', 1], [0.1, '#FFF0C4', 0.85], [0.3, '#FFD48A', 0.42], [0.62, '#FFBE66', 0.14], [1, '#FFB65A', 0]]} />
        <clipPath id={`${uid}low`}><rect y={hy} width={W} height={Math.max(1, H - hy)} /></clipPath>
      </defs>
      <rect width={W} height={Math.max(0, Math.min(H, hy + 4))} fill={`url(#${uid}sky)`} />
      {sunIn ? <g opacity={sk}><circle cx={sx} cy={sy} r={760 * kf} fill={`url(#${uid}sun)`} /><circle cx={sx} cy={sy} r={58 * kf} fill="#FFFCEB" /></g> : null}
      <rect y={Math.max(0, hy)} width={W} height={Math.max(0, H - Math.max(0, hy))} fill={`url(#${uid}gr)`} />
      {rows ? <path d={rows} fill={mood === 'gold' ? '#4E5A28' : '#0C1424'} opacity={0.32} /> : null}
      {open ? <path d={strip(-26, 26)} fill={`url(#${uid}tar)`} /> : (
        <>
          <path d={strip(ROAD.l - 1.6, ROAD.l + 0.1) + strip(ROAD.farR - 0.1, ROAD.farR + 1.6)} fill={mood === 'gold' ? '#B98F5C' : '#26344F'} opacity={0.8} />
          <path d={strip(ROAD.l, ROAD.r) + strip(ROAD.medR, ROAD.farR)} fill={`url(#${uid}tar)`} />
          <path d={patches.join('')} fill={mood === 'gold' ? '#2F2A32' : '#0A1120'} opacity={0.16} />
          <path d={strip(-3.78, -3.64) + strip(3.64, 3.78) + strip(7.4, 7.54) + strip(15.4, 15.54)} fill={P.paint} opacity={0.75} />
          <path d={dash} fill={P.paint} opacity={0.85} />
          <path d={strip(ROAD.r, ROAD.r + 0.22) + strip(ROAD.medR - 0.22, ROAD.medR)} fill={P.kerb} opacity={0.8} />
        </>
      )}
      {sunIn ? <ellipse cx={sx} cy={hy} rx={420 * kf} ry={980 * kf} fill={`url(#${uid}sun)`} opacity={0.34 * sk} clipPath={`url(#${uid}low)`} /> : null}
      <g dangerouslySetInnerHTML={{__html: ground + beams + flat}} />
      <g dangerouslySetInnerHTML={{__html: list.map((t) => t.svg).join('')}} />
      {out?.(drawn)}
      {children}
    </svg>
  );
};

/** light rays from a point, slow and faint; drawn over the picture */
export const Rays: React.FC<{x: number; y: number; f: number; k?: number; col?: string; n?: number; len?: number; from?: number; to?: number}> = ({x, y, f, k = 1, col = '#FFE3A6', n = 9, len = 1900, from = 20, to = 160}) => {
  const id = useSafeId();
  return (
    <g opacity={k}>
      <radialGradient id={id} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={len}><stop offset="0" stopColor={col} stopOpacity={0.55} /><stop offset="0.35" stopColor={col} stopOpacity={0.2} /><stop offset="1" stopColor={col} stopOpacity={0} /></radialGradient>
      {Array.from({length: n}, (_, i) => {
        const a = ((from + ((to - from) * (i + 0.5)) / n + Math.sin(f / 70 + i * 1.7) * 2.2) * Math.PI) / 180, w = ((1.6 + rnd(i + 3) * 3.4) * Math.PI) / 180;
        return <path key={i} d={`M${x} ${y}L${(x + Math.cos(a - w) * len).toFixed(0)} ${(y + Math.sin(a - w) * len).toFixed(0)}L${(x + Math.cos(a + w) * len).toFixed(0)} ${(y + Math.sin(a + w) * len).toFixed(0)}Z`} fill={`url(#${id})`} opacity={0.35 + 0.45 * rnd(i + 11) + 0.12 * Math.sin(f / 23 + i * 2.4)} />;
      })}
    </g>
  );
};
