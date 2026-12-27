import type {P3} from '../../signals/cam';
import {a3, cross3, dot3, l3, m3, n3, s3} from '../../signals/cam';
import {box, gridMesh, loft, mapMesh, merge, prism} from '../../moto/views/mesh';
import type {Mesh} from '../../moto/views/mesh';
import {flat, gloss, matte, ring3} from '../../moto/views/Model';
import type {Mark, Mat, SteerAxis} from '../../moto/views/Model';
import type {RiderLook} from '../../characters/looks';
import type {FastPart} from './fastModel';
import {SEATING, WHO, blob, clamp, cloth, elbowOf, lerp, lerp3, rad, ring, shade, spow, tube, tubeRows, turnAbout} from './riderParts';
import type {ChaseWho, RiderPose} from './riderParts';

/**
 * The all-round rider (Ep07): the same body as riderParts, finished on every side so the camera can go anywhere. Jacket
 * front with zip and panels, shaped boots on the pegs, fingers round the grips, a full-face helmet with an OPAQUE dark
 * visor that only reflects the sky. No eyes, no face, ever. Axes: bike cm (+x rider's right, +y down, +z forward).
 */
type Body = {
  /** multipliers: shoulders, waist, chest depth, arm and leg thickness, torso length */
  sh: number; w: number; d: number; limb: number; torso: number;
  /** degrees of extra crouch over the bars (− = more upright) */
  tilt: number;
  slump: number;
  neck: number;
};
const BODY: Record<ChaseWho, Body> = {
  CAPTAIN: {sh: 1.1, w: 1.1, d: 1.06, limb: 1.06, torso: 1, tilt: -3, slump: 0, neck: 0},
  LATIF: {sh: 0.95, w: 0.99, d: 0.94, limb: 0.97, torso: 1, tilt: -3, slump: 1, neck: -0.8},
  CHAPRII: {sh: 0.94, w: 0.86, d: 0.9, limb: 0.88, torso: 0.96, tilt: 20, slump: 0, neck: 0},
  CREATOR: {sh: 0.92, w: 0.92, d: 0.9, limb: 0.9, torso: 1.02, tilt: -11, slump: 0.2, neck: 1.6},
  PLAN: {sh: 1.05, w: 1.08, d: 1.1, limb: 1.06, torso: 0.99, tilt: -10, slump: 0.1, neck: -0.8},
  HUNTER: {sh: 0.98, w: 0.96, d: 0.94, limb: 0.96, torso: 0.99, tilt: -7, slump: 0, neck: 0.4},
  GUEST: {sh: 0.99, w: 0.95, d: 0.94, limb: 0.96, torso: 1, tilt: 2, slump: 0, neck: -1},
  PRIYA: {sh: 0.9, w: 0.9, d: 0.92, limb: 0.92, torso: 0.95, tilt: 16, slump: 0, neck: 0},
};
/** jacket rings from the seat up, about a hip at y −90, z 40 */
const ROWS: [y: number, z: number, rx: number, rz: number, n: number, shoulder: boolean][] = [
  [-80, 37, 15.5, 10.5, 2.5, false], [-87, 37.5, 16.8, 11.8, 2.5, false], [-99, 41.5, 16.2, 12, 2.4, false], [-113, 48, 17, 11.8, 2.4, false],
  [-126, 55, 19.6, 11.8, 2.5, true], [-135.5, 60, 21.4, 10.4, 2.8, true], [-141, 62.4, 16.6, 8.6, 2.6, true], [-145, 64, 8.6, 7.4, 2.2, true],
];

/** a piece of a surface as its own thin shell, wound outward from `c` */
export const sheetOf = (rows: P3[][], c: P3): Mesh => {
  const m = gridMesh(rows, false, false, true);
  const f = m.f[Math.floor(m.f.length / 2)];
  let n: P3 = [0, 0, 0];
  for (let i = 0; i < f.length; i++) n = a3(n, cross3(m.v[f[i]], m.v[f[(i + 1) % f.length]]));
  const out = dot3(n, s3(m.v[f[0]], c)) > 0;
  return {...m, sheet: false, f: out ? m.f : m.f.map((q) => [...q].reverse())};
};
const range = (a: number, b: number, n: number) => Array.from({length: n + 1}, (_, i) => a + ((b - a) * i) / n);

export type Torso = {pt: (t: number, y: number, off?: number) => P3; map: (p: P3) => P3; rows: P3[][]};
export const torsoOf = (who: ChaseWho, up: number, back: number): Torso => {
  const b = BODY[who], seat = SEATING[WHO[who].bike];
  const a = rad(b.tilt), c = Math.cos(a), s = Math.sin(a);
  const bk = back - b.slump * 0;
  const map = (p: P3): P3 => {
    const u = -(p[1] + 90) * b.torso, z = p[2] - 40;
    // the bend comes in gradually above the belt, so the seat of the trousers stays on the seat
    const k = clamp((u + 4) / 14, 0, 1);
    const zz = z * lerp(1, c, k) + u * s * k, uu = u * lerp(1, c, k) - z * s * k;
    return [p[0], seat.hipY - uu, seat.hipZ + zz];
  };
  const R = ROWS.map(([y, z, rx, rz, n, sh], i) => ({y: y - (i > 3 ? up * (i > 4 ? 1 : 0.5) : 0), z: z - bk * clamp((-y - 100) / 40, 0, 1), rx: rx * (sh ? b.sh : b.w), rz: rz * b.d, n}));
  const at = (y: number) => {
    let i = 0;
    while (i < R.length - 2 && y < R[i + 1].y) i++;
    const p = R[i], q = R[i + 1], k = clamp((p.y - y) / (p.y - q.y), 0, 1);
    return {z: lerp(p.z, q.z, k), rx: lerp(p.rx, q.rx, k), rz: lerp(p.rz, q.rz, k), n: lerp(p.n, q.n, k)};
  };
  return {
    map,
    rows: R.map((r) => ring(0, r.y, r.z, r.rx, r.rz, r.n, 26).map(map)),
    /** t in degrees: 90 = middle of the chest, 0 = right side, 180 = left side, 270 = middle of the back */
    pt: (t, y, off = 0.4) => { const r = at(y), T = rad(t); return map([(r.rx + off) * spow(Math.cos(T), 2 / r.n), y, r.z + (r.rz + off) * spow(Math.sin(T), 2 / r.n)]); },
  };
};

/** where the shoulders and helmet end up (for labels) */
export const headCentre = (who: ChaseWho): P3 => {
  const t = torsoOf(who, 0, 0), n = t.map([0, -146, 65]);
  return [0, n[1] - 13.4 - BODY[who].neck, n[2] + 3.4 + BODY[who].slump * 1.6];
};

/** the pane is opaque and near-black. Its shine is one sky band under the brow and one short glint on ONE side: never a pair of shapes */
const VISOR = {
  dark: {pane: '#12151B', lit: '#1C222B', sky: '#33424F', glint: '#A8BCCB'},
  mirror: {pane: '#0E1426', lit: '#15254A', sky: '#1D4C8C', glint: '#6FD0DE'},
} as const;

/** `dress` = other clothes on the same body (nyr27's guest riders); default = the rider's own look */
export const riderBody = (who: ChaseWho, pose: RiderPose, axis: SteerAxis, dress?: RiderLook): FastPart[] => {
  const {look: own, bike} = WHO[who], look = dress ?? own;
  const seat = SEATING[bike], B = BODY[who];
  const stiff = clamp(pose.stiff, 0, 1);
  const P: FastPart[] = [];
  const add = (p: Omit<FastPart, 'seg'>) => { P.push({seg: 'mid', live: true, ...p}); };
  const up = stiff * 3.2, back = stiff * 4.5 - B.slump * 1.5;
  const T = torsoOf(who, up, back);
  const J = look.jacket;
  const jacket = cloth(J.base), panel = cloth(J.panel), trim = cloth(J.trim);
  const mid = T.map([0, -112, 47]);

  // ---------------------------------------------------------------- jacket
  const line = (pts: [t: number, y: number][], c: string, w: number, off = 0.7, round = true): Mark => {
    const v = pts.map(([t, y]) => T.pt(t, y, off));
    const [tm, ym] = pts[Math.floor(pts.length / 2)];
    return {pts: v, n: s3(T.pt(tm, ym, 2), T.pt(tm, ym, 0)), open: true, round, c, w};
  };
  const seam = shade(J.base, J.base === '#141415' || J.base === '#121316' ? 0.26 : -0.4);
  const marks: Mark[] = [
    line([[90, -84], [90, -112], [90, -139]], shade(J.trim, 0.45), 0.9),
    line([[86, -86], [86, -112], [86, -137]], seam, 0.35),
    ...[52, 128].map((t) => line([[t, -97], [t + (t < 90 ? 10 : -10), -104]], seam, 1)),
    ...[24, 156].map((t) => line([[t, -88], [t, -108], [t, -124]], seam, 0.5)),
    line([[222, -94], [270, -92], [318, -94]], seam, 0.9),
    line([[232, -132], [270, -130.5], [308, -132]], seam, 0.6),
  ];
  add({id: 'rTorso', at: mid, mesh: gridMesh(T.rows), mat: jacket, edge: 0.9, marks});
  const patch = (id: string, t0: number, t1: number, y0: number, y1: number, mat: Mat, off = 0.45, bias = 0.6, edge = 0.4) =>
    add({id, at: mid, bias, mesh: sheetOf(range(y0, y1, Math.max(1, Math.round(Math.abs(y1 - y0) / 6))).map((y) => range(t0, t1, Math.max(2, Math.round(Math.abs(t1 - t0) / 14))).map((t) => T.pt(t, y, off))), mid), mat, edge});
  if (who === 'CAPTAIN') {
    patch('pChest', 48, 132, -118, -133, panel);
    patch('pBack', 236, 304, -101, -133, panel);
    patch('pSideR', -14, 16, -90, -122, panel);
    patch('pSideL', 164, 194, -90, -122, panel);
  } else if (who === 'CHAPRII') {
    patch('pSideR', -30, 34, -89, -124, panel);
    patch('pSideL', 146, 210, -89, -124, panel);
    patch('pChest', 40, 140, -127, -134, panel);
    patch('pBack', 226, 314, -121, -133, panel);
    patch('pHump', 254, 286, -128, -141, trim, 2.2, 1.2, 0.6);
  } else if (who === 'CREATOR') {
    patch('pYokeF', 22, 158, -127, -140, panel);
    patch('pYokeB', 202, 338, -127, -140, panel);
    patch('pPocR', 46, 78, -100, -110, panel);
    patch('pPocL', 102, 134, -100, -110, panel);
  } else if (who === 'PLAN') {
    patch('pYokeF', 24, 156, -130, -139, panel);
    patch('pYokeB', 204, 336, -124, -139, panel);
    patch('pBelt', 0, 360, -88, -92, cloth('#1A120C'), 0.7);
    patch('pBuckle', 84, 96, -87.6, -92.4, matte('#8A7440', '#B99C58', '#E8D9A8'), 1.2, 1);
  } else if (who === 'LATIF') {
    patch('pPocR', 44, 78, -116, -127, panel);
    patch('pPocL', 102, 136, -116, -127, panel);
    patch('pHemF', 0, 360, -84, -88, trim, 0.5);
  } else {
    // short black jacket: reflective strip low round the waist, light-grey piping, panels a step off black
    patch('pStrip', 0, 360, -99.5, -103, flat(J.panel), 0.6, 0.8, 0.3);
    patch('pSideR', -18, 20, -86, -118, trim);
    patch('pSideL', 160, 198, -86, -118, trim);
    for (const t of [50, 130]) add({id: 'pPipe' + t, at: mid, bias: 0.9, marks: [line([[t, -86], [t, -106], [t + (t < 90 ? -10 : 10), -122], [t + (t < 90 ? 14 : -14), -132]], J.panel, 0.8, 0.8, false)]});
    for (const t of [226, 314]) add({id: 'pPipe' + t, at: mid, bias: 0.9, marks: [line([[t, -86], [t, -108], [t, -128]], J.panel, 0.8, 0.8)]});
  }
  // collar
  const nk = T.map([0, -146 - up * 0.8, 65 - back]);
  add({id: 'rCollar', bias: 1, mesh: gridMesh([[-141.5, 9.6, 8.6], [-145, 9, 8], [-149, 8, 7.2]].map(([y, rx, rz]) => ring(0, y - up * 0.9, 64.4 - back + (-141.5 - y) * 0.3, rx, rz, 2.2, 18).map(T.map))), mat: who === 'LATIF' ? cloth('#9A9EA5') : trim, edge: 0.6});

  // straps and luggage
  const strap = (id: string, t0: number, t1: number, c: string) => patch(id, t0, t1, -104, -139, cloth(c), 0.9, 1);
  const pack = (rx: number, ry: number, rz: number, y: number, c: string, zip: string) => {
    const zb = T.pt(270, y, 0), pc: P3 = [0, zb[1], zb[2] - rz + 1.2];
    const N: P3 = [0, 0, -1];
    add({id: 'rPack', bias: 5, mesh: blob(pc, rx, ry, rz, 3.4, 9, 20), mat: cloth(c), edge: 0.8, marks: [
      {pts: [[-rx * 0.6, pc[1] - ry * 0.1, pc[2] - rz], [0, pc[1], pc[2] - rz - 0.2], [rx * 0.6, pc[1] - ry * 0.1, pc[2] - rz]], n: N, open: true, round: true, c: shade(c, -0.45), w: 0.7},
      {pts: [[-rx * 0.56, pc[1] + ry * 0.24, pc[2] - rz], [rx * 0.56, pc[1] + ry * 0.24, pc[2] - rz], [rx * 0.52, pc[1] + ry * 0.7, pc[2] - rz * 0.92], [-rx * 0.52, pc[1] + ry * 0.7, pc[2] - rz * 0.92]], n: N, round: true, fill: shade(c, -0.14), c: shade(c, -0.45), w: 0.5},
      {pts: [[-2.6, pc[1] - ry * 0.74, pc[2] - rz * 0.9], [2.6, pc[1] - ry * 0.74, pc[2] - rz * 0.9]], n: N, open: true, c: zip, w: 1.5},
    ]});
    return pc;
  };
  if (who === 'LATIF') {
    add({id: 'rHood', bias: 3, mesh: blob(a3(T.map([0, -140 - up, 54.4 - back]), [0, 0, 0]), 10.5, 5, 5.6), mat: cloth('#9A9EA5'), edge: 0.6});
    pack(13.4, 16.5, 7, -116 - up * 0.5, '#3B4A56', '#F2C230');
    strap('sR', 58, 70, '#2A353E'); strap('sL', 110, 122, '#2A353E');
  }
  if (who === 'PRIYA') {
    // slim hydration pack, black with her neon: chevron and side piping (the same pack as in the drawn views)
    const neon = look.gloves.knuckle, pc = pack(11.6, 17.5, 5.6, -117 - up * 0.5, '#17181C', neon), N: P3 = [0, 0, -1], z = pc[2] - 5.7;
    add({id: 'rPackNeon', bias: 6, at: pc, mesh: blob([0, pc[1], pc[2] - 3], 2, 2, 2), mat: cloth('#17181C'), edge: 0, marks: [
      {pts: [[-6.4, pc[1] - 7, z], [0, pc[1] - 2.6, z - 0.2], [6.4, pc[1] - 7, z]], n: N, open: true, c: neon, w: 2.2},
      {pts: [[-9.6, pc[1] - 11, z + 1.2], [-10.2, pc[1] + 9, z + 1.2]], n: N, open: true, round: true, c: neon, w: 1.1},
      {pts: [[9.6, pc[1] - 11, z + 1.2], [10.2, pc[1] + 9, z + 1.2]], n: N, open: true, round: true, c: neon, w: 1.1},
    ]});
    strap('sR', 58, 68, '#101114'); strap('sL', 112, 122, '#101114');
  }
  if (who === 'HUNTER') {
    // hood, down, with its paler lining
    add({id: 'rHood', bias: 3, mesh: blob(T.map([0, -139 - up, 53.6 - back]), 11, 6.6, 5.4), mat: jacket, edge: 0.7});
    add({id: 'rHoodIn', bias: 5, mesh: blob(T.map([0, -143.6 - up, 56 - back]), 8.6, 2.6, 4.2), mat: cloth('#7C8188'), edge: 0.45});
  }
  if (who === 'CREATOR') {
    const pc = pack(15.4, 21, 9.4, -117, '#34363B', '#C2AD86');
    strap('sR', 56, 68, '#232428'); strap('sL', 112, 124, '#232428');
    // tripod strapped to the side of the bag
    const x = 17.6;
    add({id: 'rTripod', bias: 5, mesh: tube([[x, pc[1] - 24, pc[2] + 1], [x, pc[1] - 14, pc[2] + 1], [x, pc[1] + 18, pc[2]]], [1.2, 2.3, 2], 10), mat: matte('#1A1B1E', '#34363B', '#6F757E'), edge: 0.6});
  }
  if (who === 'PLAN') {
    const c = T.pt(338, -87, 2.6);
    add({id: 'rPouch', bias: 4, mesh: mapMesh(box([-2.4, -5, -5], [2.4, 5, 5]), (q) => a3(q, c)), mat: cloth('#2C7A45'), edge: 0.6, marks: [
      {pts: ([[-1, -3], [1, -3], [1, -1], [3, -1], [3, 1], [1, 1], [1, 3], [-1, 3], [-1, 1], [-3, 1], [-3, -1], [-1, -1]] as [number, number][]).map(([z, y]): P3 => [c[0] + 2.5, c[1] + y, c[2] + z]), n: [1, 0, 0], fill: '#F1EFE8'},
    ]});
  }

  // ---------------------------------------------------------------- helmet
  const hc: P3 = [0, nk[1] - 13.4 - B.neck + B.slump, nk[2] + 3.4 + B.slump * 1.6];
  const yaw = rad(pose.headYaw), roll = rad(-pose.lean * 0.4), pitch = rad(stiff * 3 - B.slump * 3 + (who === 'CHAPRII' ? 3 : 0));
  const head = (q: P3): P3 => {
    let [x, y, z] = q;
    [y, z] = [y * Math.cos(pitch) - z * Math.sin(pitch), y * Math.sin(pitch) + z * Math.cos(pitch)];
    [x, z] = [x * Math.cos(yaw) - z * Math.sin(yaw), x * Math.sin(yaw) + z * Math.cos(yaw)];
    [x, y] = [x * Math.cos(roll) + y * Math.sin(roll), -x * Math.sin(roll) + y * Math.cos(roll)];
    return [hc[0] + x, hc[1] + 9 + y, hc[2] - 2 + z];
  };
  /** shell: e = degrees up, t = degrees toward the rider's right, 0 = straight ahead; the chin bar juts below the visor */
  const shell = (e: number, t: number, k = 1): P3 => {
    const E = rad(e), A = rad(t), f = Math.max(0, Math.cos(A));
    const chin = e < 0 ? Math.min(1, -e / 32) : 0;
    const rxz = Math.cos(E) * (1 + 0.16 * chin * f * f);
    return [k * 13 * rxz * Math.sin(A), -9 - k * (e > 0 ? 14 : 15) * Math.sin(E), 2 + k * (Math.cos(A) > 0 ? 15.2 + 1.8 * chin : 14.2) * rxz * Math.cos(A)];
  };
  const hAt = head([0, -9, 2]);
  const base = look.helmet.base, dark = parseInt(base.slice(1, 3), 16) + parseInt(base.slice(3, 5), 16) < 80;
  const shellMat = gloss(shade(base, -0.24), base, dark ? '#565E6A' : shade(base, 0.35), dark ? '#C6CDD6' : '#FFFFFF');
  add({id: 'rNeck', mesh: tube([nk, a3(nk, [0, -9, 1.8])], [6.4, 5.8], 12), mat: cloth('#1C1D20'), edge: 0.5});
  add({id: 'rHelmet', at: hAt, bias: 2, mesh: gridMesh([86, 74, 60, 46, 32, 18, 6, -6, -18, -30, -42, -52, -60].map((e) => Array.from({length: 30}, (_, j) => head(shell(e, j * 12 - 180))))), mat: shellMat, edge: 0.9});
  let hb = 2;
  /** shaped piece of the shell between two latitudes; `edgeE` bends the outline (e as a function of t) */
  const piece = (id: string, e0: number | ((t: number) => number), e1: number | ((t: number) => number), t0: number, t1: number, mat: Mat, k = 1.012, edge = 0, ne = 4) => {
    const g = (e: number | ((t: number) => number), t: number) => (typeof e === 'number' ? e : e(t));
    const ts = range(t0, t1, Math.max(2, Math.round(Math.abs(t1 - t0) / 10)));
    hb += 0.05;
    add({id, at: hAt, bias: hb, mesh: sheetOf(range(0, 1, ne).map((v) => ts.map((t) => head(shell(lerp(g(e0, t), g(e1, t), v), t, k)))), hAt), mat, edge});
  };
  const flatM = (c: string): Mat => matte(shade(c, -0.25), c, shade(c, 0.18));
  const black = matte('#0B0C0E', '#17181B', '#2A2D32');
  const stripe = look.helmet.stripe;
  if (stripe) piece('hStripeF', 90, 31, -8, 8, flatM(stripe), 1.01, 0, 5), piece('hStripeB', 90, -44, 172, 188, flatM(stripe), 1.01, 0, 9);
  // visor: rubber rim, then one opaque curved pane. Taller in the middle, tapering to the hinges
  const vis = (e: number, drop: number) => (t: number) => e - drop * Math.pow(Math.abs(t) / 84, 2.4);
  piece('hRim', vis(30, 10), vis(-15, -5), -86, 86, black, 1.012, 0.3, 5);
  const V = who === 'CHAPRII' ? VISOR.mirror : who === 'PRIYA' ? {pane: '#2438E8', lit: '#5A34E4', sky: '#7A2CE0', glint: '#7FB4FF'} : VISOR.dark;
  piece('hVisor', vis(27, 10), vis(-12, -5), -81, 81, matte(V.pane, V.lit), 1.03, 0.35, 7);
  piece('hSky', vis(25, 9.5), vis(17, 11), -74, 74, flat(V.sky), 1.034, 0, 2);
  piece('hGlint', vis(23, 9.5), vis(19.6, 10.5), 22, 58, flat(V.glint, 0.8), 1.038, 0, 1);
  for (const s of [-1, 1]) piece('hHinge' + s, 10, -2, s * 82, s * 97, flatM(dark ? '#2B2F36' : shade(base, -0.12)), 1.03, 0.3, 2);
  // chin bar: one wide vent, a lip above it, brow vents
  piece('hChinVent', -37, -41, -14, 14, flatM(shade(base, dark ? -0.5 : -0.5)), 1.014, 0.3, 1);
  piece('hChinLine', -24, -25.4, -70, 70, flatM(shade(base, dark ? 0.24 : -0.3)), 1.012, 0, 1);
  if (who !== 'HUNTER') piece('hBrow', 44, 48, -9, 9, black, 1.02, 0.25, 1);
  piece('hNeckRoll', -51, -60, 100, 260, flatM('#1A1B1E'), 1.012, 0, 1);
  // back: lip, one low vent, louvres stacked at the flanks (never two round holes side by side)
  piece('hLip', 31, 35, 158, 202, flatM(shade(base, dark ? 0.3 : -0.1)), 1.03, 0.25, 1);
  if (who !== 'HUNTER') piece('hRearVent', 23, 30, 157, 203, black, 1.014, 0.2, 1);
  for (const s of [-1, 1]) for (const e of [2, -9, -20]) piece(`hLouv${s}${e}`, e - 3.6, e, 180 + s * 50, 180 + s * 67, black, 1.012, 0, 1);
  const face = (q: P3[], n: P3): P3 => { void q; return s3(head(n), head([0, 0, 0])); };
  if (who === 'CAPTAIN') {
    piece('hComms', -22, 2, -96, -118, flatM('#1B1C1F'), 1.06, 0.4, 2);
    piece('hCommsLed', -12, -8, -104, -111, flatM('#FF3B2A'), 1.075, 0, 1);
  }
  if (who === 'PLAN') piece('hStrap', 33, 42, 34, 326, flatM(look.helmet.accent), 1.025, 0.35, 2), piece('hChinBand', -44, -50, -60, 60, flatM(look.helmet.accent), 1.012, 0, 1);
  if (who === 'CHAPRII') {
    for (const s of [-1, 1]) piece('hSlash' + s, (t) => 4 + (Math.abs(t) - 100) * 0.35, (t) => -8 + (Math.abs(t) - 100) * 0.5, s * 100, s * 150, flatM(look.helmet.accent), 1.012, 0, 2);
    const pl: [number, number][] = [[0, -23.4], [-9, -24], [-16.4, -19.4], [-15.4, -15], [-11, -17], [-5, -21]];
    add({id: 'hFin', at: head([0, -22, -14]), bias: 3, mesh: mapMesh(prism(pl, -2.6, 2.6, 0.5), head), mat: flatM(look.helmet.accent), edge: 0.5});
  }
  if (who === 'PRIYA') {
    // one neon panel sweeping back from each cheek, and a neon chevron on the back of the shell
    const neon = flatM(look.helmet.stripe ?? '#D8F022');
    for (const s of [-1, 1]) piece('hSweep' + s, (t) => -30 + (Math.abs(t) - 60) * 0.62, (t) => -46 + (Math.abs(t) - 60) * 0.5, s * 62, s * 150, neon, 1.014, 0, 2);
    for (const d of [1, -1]) piece('hChev' + d, (t) => 12 - d * (t - 180) * 0.55 + 5, (t) => 12 - d * (t - 180) * 0.55 - 5, d > 0 ? 180 : 150, d > 0 ? 210 : 180, neon, 1.016, 0, 1);
  }
  if (who === 'HUNTER') {
    // painted white X: brow, sides, crown and back. The back one is much larger than the sides, so no two ever read as a pair of eyes
    const white = flatM('#ECEEF0');
    const X = (id: string, t: number, e: number, w: number, h: number, b: number) => {
      for (const d of [1, -1]) piece(id + d, (q) => e + d * ((q - t) / w) * h + b, (q) => e + d * ((q - t) / w) * h - b, t - w, t + w, white, 1.014, 0, 1);
    };
    X('hXr', 103, 22, 11, 13, 4); X('hXl', -103, 22, 11, 13, 4); X('hXb', 180, 4, 23, 21, 5.4); X('hXf', 0, 47, 16, 8, 3.4);
    for (const d of [1, -1]) add({id: 'hXt' + d, at: hAt, bias: 3.4, mesh: sheetOf([-1, 1].map((q) => range(-1, 1, 6).map((u): P3 => { const x = u * 5.4 + q * d * 1.2, z = d * u * 5.4 - q * 1.2, k = Math.sqrt(Math.max(0, 1 - (x / 13) ** 2 - (z / 14.6) ** 2)); return head([x * 1.014, -9 - 14.25 * k, 2 + z * 1.014]); })), hAt), mat: white, edge: 0});
  }
  if (look.helmet.style === 'adventure') {
    // peak: a blade over the visor, wide at the root, tapering forward and a little upward
    const ts = range(-64, 64, 12);
    const top = [0, 0.35, 0.7, 1].map((v) => ts.map((t): P3 => { const a = shell(lerp(44, 38, v), t, 1.05), q = Math.cos(rad(t)); return head([a[0] * (1 - 0.3 * v), a[1] - 2.6 * v * q - 0.4, a[2] + 11.5 * v * Math.pow(q, 0.6)]); }));
    const under = top.map((l) => l.map((q) => a3(q, [0, 1.5, 0] as P3)));
    add({id: 'hPeak', at: head([0, -20, 20]), bias: 4, mesh: gridMesh(ts.map((_, i) => [...top.map((l) => l[i]), ...[...under].reverse().map((l) => l[i])])), mat: flatM(stripe ?? base), edge: 0.6});
    for (const s of [-1, 1]) piece('hPeakBolt' + s, 22, 32, s * 66, s * 78, black, 1.05, 0.3, 1);
  }
  if (look.traits?.accessories.includes('helmet-cam')) {
    // action camera on the crown: mount, body, one lens, a red recording light
    const cb = (a: P3, b: P3) => mapMesh(box(a, b), head);
    const F: P3 = face([], [0, 0, 1]);
    const lens = (r: number, z: number) => ring3([0.7, -27.4, z], [0, 0, 1], r, 16).map(head);
    add({id: 'cMount', at: head([0, -22, 2]), bias: 4, mesh: cb([-2.4, -24.4, -1], [2.4, -20, 5]), mat: black, edge: 0.4});
    add({id: 'cBody', at: head([0, -27, 3]), bias: 5, mesh: cb([-3.8, -30, -0.6], [3.8, -24.2, 6]), mat: matte('#1B1D21', '#34383F', '#6C737D'), edge: 0.6, marks: [
      {pts: lens(2.2, 6.1), n: F, round: true, fill: '#050608', c: '#8A929C', w: 0.6},
      {pts: lens(1.05, 6.2), n: F, round: true, fill: '#2F4A66'},
      {pts: ring3([-2.8, -29, 6.1], [0, 0, 1], 0.6, 8).map(head), n: F, round: true, fill: '#FF3B2A'},
      {pts: ring3([2.6, -28.8, -0.7], [0, 0, -1], 0.6, 8).map(head), n: m3(F, -1), round: true, fill: '#FF3B2A'},
      {pts: [[-2.8, -28.9, -0.7], [1.4, -28.9, -0.7], [1.4, -25.4, -0.7], [-2.8, -25.4, -0.7]].map((q) => head(q as P3)), n: m3(F, -1), fill: '#101318', c: '#4A515B', w: 0.35},
    ]});
  }

  // ---------------------------------------------------------------- arms: hands stay on the grips as the bar turns
  const L = B.limb, G = look.gloves;
  const glove = cloth(G.base), knuckle = cloth(G.knuckle);
  const sleevePanel = who === 'CHAPRII' ? panel : who === 'CREATOR' ? panel : cloth(who === 'CAPTAIN' ? J.panel : shade(J.base, -0.18));
  ([1, -1] as const).forEach((s) => {
    const pr = Math.max(0, s < 0 ? pose.press : -pose.press);
    const grip = turnAbout([s * seat.grip[0], seat.grip[1], seat.grip[2]], axis, pose.steer);
    const wrist = a3(grip, [s * 0.4, -3.2, -7]);
    const S0 = T.map([s * 18.4 * B.sh, -134.6 - up, 60.2 - back]);
    const S: P3 = [S0[0], S0[1], S0[2] + pr * 3];
    const bent = elbowOf(S, wrist, [s * 0.95, 0.8, -0.5]);
    const E = lerp3(bent, lerp3(S, wrist, 0.52), clamp(stiff + pr * 0.35 * (1 - stiff), 0, 1));
    const uRows = tubeRows([S, lerp3(S, E, 0.5), E], [6.9 * L, 6.1 * L, 5.3 * L], 14);
    add({id: 'rArmU' + s, mesh: gridMesh(uRows), mat: jacket, edge: 0.75, at: lerp3(S, E, 0.5)});
    add({id: 'rArmF' + s, mesh: tube([E, lerp3(E, wrist, 0.55), wrist], [5.3 * L, 4.8 * L, 3.9 * L], 14), mat: jacket, edge: 0.75, at: lerp3(E, wrist, 0.5)});
    add({id: 'rShould' + s, bias: 2.2, mesh: blob(a3(S, [s * 1, -1.4, 0]), 6.9 * L, 5.4 * L, 6.7 * L, 2.4, 6, 14), mat: sleevePanel, edge: 0.55});
    if (who === 'HUNTER') {
      // reflective band on the upper arm, piping down the sleeve
      const q0 = lerp3(S, E, 0.5), q1 = lerp3(S, E, 0.62);
      add({id: 'rBand' + s, at: lerp3(S, E, 0.5), bias: 1.2, mesh: sheetOf(tubeRows([q0, q1], [6.5 * L, 6.3 * L], 14).map((l) => [...l, l[0]]), lerp3(q0, q1, 0.5)), mat: flat(J.panel), edge: 0.35});
      add({id: 'rPipe' + s, at: lerp3(S, E, 0.5), bias: 1.4, marks: [{pts: [0.14, 0.4, 0.7, 0.96].map((k): P3 => a3(lerp3(S, E, k), [s * (6.6 - k * 1.2) * L, 0, 0])), n: [s, 0, 0], open: true, round: true, c: J.panel, w: 0.7}]});
    }
    const elbowDir = n3(s3(E, lerp3(S, wrist, 0.5)));
    add({id: 'rElbow' + s, bias: 1.5, mesh: blob(a3(E, m3(elbowDir, 2.2)), 4.6 * L, 5 * L, 4.6 * L, 2.6, 5, 12), mat: sleevePanel, edge: 0.5});
    const fore = n3(s3(E, wrist));
    add({id: 'rCuff' + s, bias: 1, mesh: tube([a3(wrist, m3(fore, -1.6)), a3(wrist, m3(fore, 6.6))], [4.3, 5.5 * Math.max(0.95, L)], 12), mat: cloth(shade(G.base, G.base === '#121213' || G.base === '#121316' ? 0.12 : -0.12)), edge: 0.6});
    const back1: P3 = a3(grip, [s * 0.1, -2.6, -2.8]);
    add({id: 'rGlove' + s, bias: 2, mesh: blob(back1, 4.9, 3.6, 5.2, 2.5, 7, 14), mat: glove, edge: 0.6});
    // four fingers curl over the front of the grip, thumb under it
    add({id: 'rFingers' + s, bias: 2.4, at: a3(grip, [0, 0, 2]), mesh: merge([-3.6, -1.2, 1.2, 3.6].map((dx) => tube([a3(grip, [dx, -3.4, -1]), a3(grip, [dx, -2.7, 2.6]), a3(grip, [dx, 0.6, 3.5]), a3(grip, [dx, 2.3, 1.2])], [1.3, 1.35, 1.25, 1.1], 8))), mat: glove, edge: 0.45});
    add({id: 'rKnuckle' + s, bias: 4, mesh: blob(a3(grip, [0, -5.4, 0]), 4.4, 1.5, 2.6, 2.6, 4, 10), mat: knuckle, edge: 0.5});
  });

  // ---------------------------------------------------------------- legs: knees on the tank, ball of the foot on the peg
  const pants = cloth(look.pants), boot = cloth(look.boots.base), sole = matte('#0C0D0E', '#191A1C', '#2B2D30');
  const armour = cloth(shade(look.pants, 0.14)), jeans = who === 'HUNTER';
  ([1, -1] as const).forEach((s) => {
    const hip: P3 = [s * 9.5, seat.hipY + 3, seat.hipZ - 1];
    const knee: P3 = [s * seat.knee[0], seat.knee[1], seat.knee[2]];
    const ank: P3 = [s * seat.foot[0], seat.foot[1], seat.foot[2]];
    add({id: 'rThigh' + s, mesh: tube([hip, lerp3(hip, knee, 0.5), knee], [9.4 * L, 8.7 * L, 7 * L], 14), mat: pants, edge: 0.75, at: lerp3(hip, knee, 0.4), marks: [
      {pts: [0.25, 0.5, 0.78].map((k): P3 => a3(lerp3(hip, knee, k), [s * (8.9 - k * 1.2) * L, 0, 0])), n: [s, 0, 0], open: true, round: true, c: shade(look.pants, 0.3), w: 0.45},
    ]});
    add({id: 'rShin' + s, mesh: tube([knee, lerp3(knee, ank, 0.45), ank], [6.9 * L, 6 * L, 4.6 * L], 14), mat: pants, edge: 0.75, at: lerp3(knee, ank, 0.45)});
    add({id: 'rShaft' + s, bias: 1, mesh: tube([lerp3(knee, ank, 0.52), lerp3(knee, ank, 0.8), a3(ank, [0, 1.5, 0])], [6.3 * L, 5.6 * L, 4.9], 14), mat: jeans ? pants : cloth(shade(look.boots.base, -0.08)), edge: 0.6, at: lerp3(knee, ank, 0.8), marks: jeans ? undefined : [0.66, 0.84].map((k): Mark => { const c = lerp3(knee, ank, k); return {pts: [-1, 0, 1].map((q): P3 => a3(c, [s * (5.9 - Math.abs(q) * 1.6) * L, q * 0.8, q * 4.2])), n: [s, 0, 0], open: true, round: true, c: look.boots.accent === look.boots.base ? '#3A3B40' : look.boots.accent, w: 1.1}; })});
    const toe = 0.1 * s;
    const foot = (y: number, h: { t: number; b: number }[]) => { void y; return h; };
    void foot;
    const sec = [[-7, -0.5, 7, 2.4], [-5, -3, 7.2, 3.6], [1, -4, 7.2, 4.1], [7, 0.4, 7.2, 4.4], [13, 2.8, 7, 4.6], [17.4, 4, 6.8, 3.8], [19.4, 5.2, 6.4, 1.6]] as const;
    add({id: 'rBoot' + s, bias: 1, mesh: loft(sec.map(([z, t, b, w]) => ({z: ank[2] + z, t: ank[1] + t, b: ank[1] + b, w, x: ank[0] + s * 0.4 + toe * (z + 6), n: 2.7})), 2, 16), mat: boot, edge: 0.6, marks: [
      {pts: [[4.2, -1.6, 3.5], [4.7, 1.6, 6], [4.8, 5, 7]].map(([x, y, z]): P3 => [ank[0] + s * x + toe * (z + 6), ank[1] + y, ank[2] + z]), n: [s, 0, 0], open: true, round: true, c: look.boots.accent, w: 1},
    ]});
    add({id: 'rSole' + s, bias: 0.8, mesh: loft(sec.map(([z, , , w]) => ({z: ank[2] + z, t: ank[1] + 6.6, b: ank[1] + 8.8 - (z > 15 ? 0.7 : 0), w: w + 0.25, x: ank[0] + s * 0.4 + toe * (z + 6), n: 3.4})), 1, 14), mat: sole, edge: 0.45});
    add({id: 'rKnee' + s, bias: jeans ? 1 : 3, mesh: jeans ? blob(a3(knee, [0, -0.2, 1.4]), 6.6 * L, 6.6 * L, 6 * L, 2.1, 7, 14) : blob(a3(knee, [s * 1, -0.6, 3.9 * L]), 5.3 * L, 6.4, 3.8, 2.6, 6, 12), mat: jeans ? pants : who === 'CHAPRII' ? panel : who === 'CREATOR' ? panel : armour, edge: 0.6});
    if (who === 'CHAPRII') add({id: 'rSlider' + s, bias: 4, mesh: blob(a3(knee, [s * 6.4, 1.5, -1]), 1.5, 3.4, 4.2, 2.6, 4, 10), mat: cloth('#F4F6FA'), edge: 0.45});
  });
  void l3;
  return P;
};
