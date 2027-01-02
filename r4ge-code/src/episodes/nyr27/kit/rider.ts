import {staticFile} from 'remotion';
import {CAPTAIN, CHAPRII, CREATOR, HUNTER, LATIF, PLAN, RIDER_ADV, RIDER_CLASSIC, RIDER_SPEED, RIDER_TOUR, RIDER_XTREME, type RiderLook} from '../../../components/characters/looks';
import {bikeFrame, bikePoint, type ChaseSample} from '../../../components/corner/road/ChaseRider';
import {H, W, groundPath, project, toCamera, type RoadCam, type WorldPoint} from '../../../components/corner/road/camera';
import {drawFast, type FastPart, type M34} from '../../../components/corner/road/fastModel';
import {headCentre, riderBody, sheetOf, torsoOf} from '../../../components/corner/road/riderBody';
import {SEATING, WHO, blob, clamp, cloth, lerp3, rad, shade, tube, type ChaseWho} from '../../../components/corner/road/riderParts';
import {INK} from '../../../components/moto/ink';
import {BIKE_MODELS} from '../../../components/moto/views/BikeView';
import {loft, mapMesh} from '../../../components/moto/views/mesh';
import {matte, type Mark, type Mat} from '../../../components/moto/views/Model';
import {a3, m3, n3, s3, type P3} from '../../../components/signals/cam';
import {FIT, HEAD_AT, leadSvg} from './leads';
import type {Grade} from './light';

/**
 * Every rider of the film on their bike, from any side, in any light: the solid riders of the group-ride kit (Ep07)
 * with what this film needs on top: feet that come down when the bike stands, a helmet that nods, a colour grade for
 * the dark morning and the golden one, a rim of light, and four guest riders. R4GE's crew wear their own looks and
 * paint, unchanged. The guests (VIIKAARA) use the same bodies in plain gear and plain paint. Their leader V1 is dressed
 * after the client's photo (see leads.tsx); in front views from close up both leaders get their detailed drawing (`front`). Metres on the road, cm on the bike (+x the rider's right, +y down, +z forward).
 */
export type Who = 'CAPTAIN' | 'PLAN' | 'CHAPRII' | 'CREATOR' | 'LATIF' | 'HUNTER' | 'V1' | 'V2' | 'V3' | 'V4';
type Paint = {from: [string, string]; to: [string, string, string]}[];
type Dress = {body: ChaseWho; look: RiderLook; /** parts of that body left off */ off?: RegExp; paint?: Paint; /** single colours of decals */ dye?: Record<string, string>; /** other material for a part of the body */ skin?: Record<string, Mat>; limb: number};
const own = (body: ChaseWho, look: RiderLook, limb: number): Dress => ({body, look, limb});
/** VIIKAARA's leader: all black, grey armour, sunset mirror visor */
const LEAD: RiderLook = {...RIDER_SPEED, helmet: {...RIDER_SPEED.helmet, base: '#1B1D23', accent: '#2A2D35', stripe: undefined}, jacket: {base: '#16181D', panel: '#2F333C', trim: '#202329'}, pants: '#15171C', boots: {base: '#111216', accent: '#3A3E48'}, gloves: {base: '#15171C', knuckle: '#3A3E48'}};
const MIRROR = {hVisor: matte('#CF4A2E', '#E2702F', '#D9B62B'), hSky: matte('#B9C23A', '#B9C23A', '#9ED8B4'), hGlint: matte('#F0B392', '#F0B392', '#F0B392')};
const CAST: Record<Who, Dress> = {
  CAPTAIN: own('CAPTAIN', CAPTAIN, 1.06), PLAN: own('PLAN', PLAN, 1.06), CHAPRII: own('CHAPRII', CHAPRII, 0.88), CREATOR: own('CREATOR', CREATOR, 0.9), LATIF: own('LATIF', LATIF, 0.97), HUNTER: own('HUNTER', HUNTER, 0.96),
  // the guests: four ordinary riders on four ordinary bikes
  V1: {body: 'GUEST', look: LEAD, skin: MIRROR, limb: 0.96, off: /^(p(Strip|Side|Pipe)|hStripe)/},
  V2: {body: 'CREATOR', look: RIDER_ADV, limb: 0.94, off: /^(rPack|rTripod|sR|sL|cMount|cBody)/, paint: [{from: ['#101113', '#1B1C1F'], to: ['#B9BCBC', '#DADCDA', '#F4F6F6']}, {from: ['#1E1F22', '#3A3C41'], to: ['#6D7478', '#8E9599', '#B9BFC2']}]},
  V3: {body: 'PLAN', look: RIDER_CLASSIC, limb: 1.02, off: /^(rPouch|hStrap|hChinBand)/, paint: [{from: ['#1C3026', '#2F4A3A'], to: ['#22344E', '#34507A', '#87A4C8']}]},
  V4: {body: 'HUNTER', look: {...RIDER_TOUR, pants: '#2A2D33'}, limb: 0.96, off: /^(hX|rHood)/, paint: [{from: ['#A81615', '#D0211C'], to: ['#8F8A7C', '#B9B3A2', '#E6E1D2']}], dye: {'#D0211C': '#B9B3A2', '#A81615': '#8F8A7C'}},
};
void RIDER_XTREME;
export const bodyOf = (who: Who): ChaseWho => CAST[who].body;
export const wheelbaseOf = (who: Who) => SEATING[WHO[CAST[who].body].bike].wheelbase / 100;

export type Sample = ChaseSample & {
  /** helmet, degrees: + = down */ pitch?: number;
  /** helmet, degrees: + = tipped to the rider's right */ tip?: number;
  /** 0..1 feet off the pegs and flat on the ground */ feet?: number;
  /** shoulders up, 0..1 */ shrug?: number;
  /** headlamp on (default true) */ lamp?: boolean;
  /** a leader seen from the front, close up: torso, arms and helmet are the detailed drawing */ front?: boolean;
  /** brightness of the whole rider, 1 = as graded (a rider still in the dark) */ dim?: number;
};
export type Drawn = {svg: string; depth: number; /** px per metre */ scale: number; ground: [number, number]; head: [number, number]; lampAt: [number, number]; /** how squarely the headlamp faces the lens, −1..1 */ facing: number; tailAt: [number, number]; lamp: boolean};

const paintMat = (m: Mat, p: Paint): Mat => {
  const hit = p.find((q) => m.fill === q.from[0] && m.tones[0]?.fill === q.from[1]);
  if (!hit) return m;
  const [base, lit, sky] = hit.to;
  return {...m, fill: base, tones: m.tones.map((t, i) => ({...t, fill: i === 0 ? lit : i === 1 ? sky : t.fill}))};
};
const bikes = new Map<string, FastPart[]>();
const bikeParts = (who: Who, brake: boolean, headlight: boolean): FastPart[] => {
  const key = `${who}${brake}${headlight}`, d = CAST[who];
  let p = bikes.get(key);
  if (!p) {
    p = BIKE_MODELS[WHO[d.body].bike].parts({brake, headlight, indicator: null}) as FastPart[];
    if (d.paint) p = p.map((q) => (q.mat ? {...q, mat: paintMat(q.mat, d.paint!)} : q));
    if (d.dye) p = p.map((q) => (q.marks ? {...q, marks: q.marks.map((m) => ({...m, fill: m.fill ? d.dye![m.fill] ?? m.fill : m.fill, c: m.c ? d.dye![m.c] ?? m.c : m.c}))} : q));
    bikes.set(key, p);
  }
  return p;
};

/** hip, knee, ankle with fixed bone lengths; the knee points forward and out */
const kneeOf = (hip: P3, ank: P3, side: number): P3 => {
  const v = s3(ank, hip), d = Math.min(Math.hypot(...v), 87.5), u = n3(v), a = (40.5 ** 2 - 47.5 ** 2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, 40.5 ** 2 - a * a));
  const pole: P3 = [side * 0.45, -0.1, 1], k = pole[0] * u[0] + pole[1] * u[1] + pole[2] * u[2];
  return a3(a3(hip, m3(u, a)), m3(n3(s3(pole, m3(u, k))), h));
};
/** the legs of riderBody, with the ankle anywhere between the peg and the ground */
const legs = (who: Who, feet: number, footLift: number): FastPart[] => {
  const {look, body, limb: L} = CAST[who], seat = SEATING[WHO[body].bike], out: FastPart[] = [];
  const add = (p: Omit<FastPart, 'seg'>) => { out.push({seg: 'mid', live: true, ...p}); };
  const pants = cloth(look.pants), boot = cloth(look.boots.base), sole = matte('#0C0D0E', '#191A1C', '#2B2D30');
  ([1, -1] as const).forEach((s) => {
    const hip: P3 = [s * 9.5, seat.hipY + 3, seat.hipZ - 1], peg: P3 = [s * seat.foot[0], seat.foot[1], seat.foot[2]], floor: P3 = [s * 31, -8.8, seat.hipZ + 15];
    const k = clamp(feet - (s > 0 ? footLift : 0), 0, 1), arc = Math.sin(Math.PI * k) * 7, ank = a3(lerp3(peg, floor, k), [s * arc, 0, 0]);
    const knee = lerp3([s * seat.knee[0], seat.knee[1], seat.knee[2]], kneeOf(hip, ank, s), clamp(k * 2.5, 0, 1));
    add({id: 'rThigh' + s, mesh: tube([hip, lerp3(hip, knee, 0.5), knee], [9.4 * L, 8.7 * L, 7 * L], 14), mat: pants, edge: 0.75, at: lerp3(hip, knee, 0.4)});
    add({id: 'rShin' + s, mesh: tube([knee, lerp3(knee, ank, 0.45), ank], [6.9 * L, 6 * L, 4.6 * L], 14), mat: pants, edge: 0.75, at: lerp3(knee, ank, 0.45)});
    add({id: 'rShaft' + s, bias: 1, mesh: tube([lerp3(knee, ank, 0.52), lerp3(knee, ank, 0.8), a3(ank, [0, 1.5, 0])], [6.3 * L, 5.6 * L, 4.9], 14), mat: cloth(shade(look.boots.base, -0.08)), edge: 0.6, at: lerp3(knee, ank, 0.8), marks: [0.66, 0.84].map((q): Mark => { const c = lerp3(knee, ank, q); return {pts: [-1, 0, 1].map((r): P3 => a3(c, [s * (5.9 - Math.abs(r) * 1.6) * L, r * 0.8, r * 4.2])), n: [s, 0, 0], open: true, round: true, c: look.boots.accent, w: 1.1}; })});
    const toe = 0.1 * s, sec = [[-7, -0.5, 7, 2.4], [-5, -3, 7.2, 3.6], [1, -4, 7.2, 4.1], [7, 0.4, 7.2, 4.4], [13, 2.8, 7, 4.6], [17.4, 4, 6.8, 3.8], [19.4, 5.2, 6.4, 1.6]] as const;
    add({id: 'rBoot' + s, bias: 1, mesh: loft(sec.map(([z, t, b, w]) => ({z: ank[2] + z, t: ank[1] + t, b: ank[1] + b, w, x: ank[0] + s * 0.4 + toe * (z + 6), n: 2.7})), 2, 16), mat: boot, edge: 0.6});
    add({id: 'rSole' + s, bias: 0.8, mesh: loft(sec.map(([z, , , w]) => ({z: ank[2] + z, t: ank[1] + 6.6, b: ank[1] + 8.8 - (z > 15 ? 0.7 : 0), w: w + 0.25, x: ank[0] + s * 0.4 + toe * (z + 6), n: 3.4})), 1, 14), mat: sole, edge: 0.45});
    add({id: 'rKnee' + s, bias: 3, mesh: blob(a3(knee, [s * 1, -0.6, 3.9 * L]), 5.3 * L, 6.4, 3.8, 2.6, 6, 12), mat: body === 'CHAPRII' ? cloth(look.jacket.panel) : cloth(shade(look.pants, 0.14)), edge: 0.6});
  });
  return out;
};
/** what V1 wears over the jacket: chest and back plates, shoulder and elbow cups, belt, chin camera, yellow armband */
const armour = (body: FastPart[], stiff: number, yaw: number): FastPart[] => {
  const T = torsoOf('GUEST', stiff * 3.2, stiff * 4.5), out: FastPart[] = [], mid = T.map([0, -112, 47]), plate = cloth('#3A3E48'), dark = cloth('#23262D');
  const add = (p: Omit<FastPart, 'seg'>) => { out.push({seg: 'mid', live: true, ...p}); };
  const sheet = (id: string, t0: number, t1: number, y0: number, y1: number, mat: Mat, off: number, bias: number, marks?: Mark[]) => add({id, at: mid, bias, mat, edge: 0.5, marks, mesh: sheetOf([0, 1, 2, 3, 4].map((i) => y0 + ((y1 - y0) * i) / 4).map((y) => [0, 1, 2, 3, 4].map((j) => T.pt(t0 + ((t1 - t0) * j) / 4, y, off))), mid)});
  const seam = (pts: [number, number][], c: string, w: number): Mark => { const m = pts[pts.length >> 1]; return {pts: pts.map(([t, y]) => T.pt(t, y, 1.7)), n: s3(T.pt(m[0], m[1], 2), T.pt(m[0], m[1], 0)), open: true, round: true, c, w}; };
  for (const [a, b] of [[52, 84], [96, 128]] as const) sheet('vChest' + a, a, b, -106, -134, plate, 1.4, 1.4, [seam([[a + 4, -131], [(a + b) / 2, -118], [b - 4, -131]], '#15171C', 1.1), seam([[a + 5, -112], [b - 5, -112]], '#15171C', 0.9), seam([[a + 5, -108.6], [b - 5, -108.6]], '#15171C', 0.9)]);
  sheet('vSpine', 254, 286, -96, -136, plate, 1.8, 1.4, [-102, -109, -116, -123, -130].map((y) => seam([[257, y], [270, y + 1.6], [283, y]], '#15171C', 1)));
  sheet('vBelt', 0, 360, -88, -97, dark, 0.8, 0.9);
  const centre = (id: string): P3 | null => { const v = body.find((q) => q.id === id)?.mesh?.v; if (!v?.length) return null; const c: P3 = [0, 0, 0]; for (const q of v) { c[0] += q[0]; c[1] += q[1]; c[2] += q[2]; } return m3(c, 1 / v.length); };
  for (const s of [1, -1]) {
    const S = centre('rShould' + s), E = centre('rElbow' + s);
    if (!S || !E) continue;
    add({id: 'vShould' + s, bias: 3, mesh: blob(a3(S, [s * 0.8, -0.8, 0]), 7.6, 6.2, 7.6, 2.5, 6, 14), mat: plate, edge: 0.6});
    add({id: 'vElbow' + s, bias: 2.4, mesh: blob(E, 5.6, 6, 5.6, 2.6, 5, 12), mat: plate, edge: 0.6});
    if (s < 0) add({id: 'vBand', bias: 2.2, at: lerp3(S, E, 0.55), mesh: tube([lerp3(S, E, 0.4), lerp3(S, E, 0.66)], [6.9, 6.5], 14), mat: matte('#D9AE1E', '#D9AE1E', '#D9B62B'), edge: 0.6});
  }
  const hc = headCentre('GUEST'), Y = rad(yaw), h = (q: P3): P3 => [hc[0] + q[0] * Math.cos(Y) - q[2] * Math.sin(Y), hc[1] + 9 + q[1], hc[2] - 2 + q[0] * Math.sin(Y) + q[2] * Math.cos(Y)];
  const ringAt = (r: number, z: number) => Array.from({length: 16}, (_, i): P3 => h([-1.4 + r * Math.cos((i / 8) * Math.PI), 2 + r * Math.sin((i / 8) * Math.PI), z]));
  add({id: 'cBodyV', at: h([0, 1, 22]), bias: 5, mesh: mapMesh(blob([0, 1.6, 20.4], 4.8, 3.6, 2.8, 5, 6, 14), h), mat: dark, edge: 0.6, marks: [{pts: ringAt(3.6, 23.4), n: s3(h([0, 0, 1]), h([0, 0, 0])), round: true, fill: '#0B0C10', c: '#77808F', w: 0.6}, {pts: ringAt(1.3, 23.5), n: s3(h([0, 0, 1]), h([0, 0, 0])), round: true, fill: '#2C4A74'}]});
  return out;
};
const HEADISH = /^(h[A-Z]|rHelmet$|c(Mount|Body|BodyV)$)/, LEG = /^r(Thigh|Shin|Shaft|Boot|Sole|Knee|Slider)/;

/** One rider on their bike, projected through the road camera. */
export const drawRider = (who: Who, s: Sample, cam: RoadCam, uid: string, light: Grade): Drawn => {
  const d = CAST[who], id = d.body, {bike} = WHO[id], seat = SEATING[bike], yaw = s.headYaw ?? 0, stiff = s.shrug ?? 0, lamp = s.lamp ?? true;
  const body = riderBody(id, {headYaw: yaw, lean: s.lean ?? 0, stiff, press: s.press ?? 0, steer: 0}, BIKE_MODELS[bike].axis, d.look);
  const hc = headCentre(id), pivot: P3 = [0, hc[1] + 9 - stiff * 3, hc[2] - 2 - stiff * 4];
  const P = rad(s.pitch ?? 0), R = rad(s.tip ?? 0);
  const dir = (q: P3): P3 => { const y = q[1] * Math.cos(P) + q[2] * Math.sin(P), z = q[2] * Math.cos(P) - q[1] * Math.sin(P); return [q[0] * Math.cos(R) - y * Math.sin(R), q[0] * Math.sin(R) + y * Math.cos(R), z]; };
  const nod = (q: P3): P3 => a3(pivot, dir(s3(q, pivot)));
  const parts: FastPart[] = [...bikeParts(who, !!s.brakeLight, lamp)];
  const front = !!s.front && (who === 'CAPTAIN' || who === 'V1');
  for (const p0 of who === 'V1' && !front ? [...body, ...armour(body, stiff, yaw)] : body) {
    const p = d.skin?.[p0.id] ? {...p0, mat: d.skin[p0.id]} : p0;
    if (d.off?.test(p.id)) continue;
    if (front && !/^r(Glove|Fingers|Knuckle|Cuff|Thigh|Shin|Shaft|Boot|Sole|Knee)/.test(p.id)) continue;
    // feet up on the pegs: riderBody's own legs; otherwise legs that can reach the ground
    if (LEG.test(p.id) && s.feet !== undefined) continue;
    if (!HEADISH.test(p.id) || (!P && !R)) { parts.push(p); continue; }
    parts.push({...p, at: p.at && nod(p.at), mesh: p.mesh && mapMesh(p.mesh, nod), marks: p.marks?.map((m) => ({...m, pts: m.pts.map(nod), n: m.n && dir(m.n)}))});
  }
  if (s.feet !== undefined) parts.push(...legs(who, clamp(s.feet, 0, 1), 0));

  const cm = (q: P3): P3 => { const [r, u, z] = toCamera(cam, bikePoint(id, s, q)); return [r, -u, z]; };
  const o = cm([0, 0, 0]), ax = [cm([100, 0, 0]), cm([0, 100, 0]), cm([0, 0, 100])];
  const toCam: M34 = [0, 1, 2].flatMap((i) => [(ax[0][i] - o[i]) / 100, (ax[1][i] - o[i]) / 100, (ax[2][i] - o[i]) / 100, o[i]]);
  const p = rad(cam.pitch), mid: P3 = [0, -80, seat.wheelbase / 2], g = project(cam, s);
  const fog = 0.8 * (1 - Math.exp(-Math.max(0, g.depth - 5) / light.reach));
  const r = drawFast(parts, mid, {
    toCam, focal: cam.focal, cx: W / 2, cy: H / 2, down: [0, Math.cos(p), Math.sin(p)], axis: BIKE_MODELS[bike].axis, steer: 0, bob: s.bob ?? 0,
    spinFront: s.spinFront ?? 0, spinRear: s.spinRear ?? 0, blur: clamp(((s.speedKmh ?? 0) - 8) / 26, 0, 1), uid,
    grade: light.gradeAt(s.dim ?? 1, fog), rim: light.rim ? {dir: light.rim.dir(cam, s), fill: light.rim.fill, o: light.rim.o * (1 - 0.6 * fog)} : undefined,
    after: (pid, X, k, facing) => {
      // the crew sticker (brand PNG) on the Captain's tank, as in every episode
      if (who !== 'CAPTAIN' || k < 1.6 || pid !== 'tankTop' || !facing([0, -1, 0], [-4.4, -98.6, 85])) return '';
      const a = X([-4.4, -98.6, 85]), b = X([4.4, -98.6, 85]), c = X([-4.4, -98.9, 80]);
      return `<image href="${staticFile('brand/r4ge-sticker.png')}" width="100" height="55.6" preserveAspectRatio="none" opacity="${light.sticker}" transform="matrix(${[(b[0] - a[0]) / 100, (b[1] - a[1]) / 100, (c[0] - a[0]) / 55.6, (c[1] - a[1]) / 55.6, a[0], a[1]].map((v) => v.toFixed(4)).join(' ')})"/>`;
    },
  });
  const scr = (q: P3): [number, number] => { const a = project(cam, bikePoint(id, s, q)); return [a.x, a.y]; };
  // the lamp shines along +z of the bike: compare that with the direction to the lens
  const L0 = cm(seat.headLamp), L1 = cm([seat.headLamp[0], seat.headLamp[1], seat.headLamp[2] + 100]), dl = Math.hypot(...L0) || 1;
  const facing = -((L1[0] - L0[0]) * L0[0] + (L1[1] - L0[1]) * L0[1] + (L1[2] - L0[2]) * L0[2]) / dl;
  const ink = fog < 0.05 ? light.ink : light.gradeAt(1, fog)('#0D0D0D');
  // the detailed leader stands behind their own bike; every colour passes through the same light
  let lead = '';
  if (front) {
    const q = project(cam, bikePoint(id, s, hc)), u = (q.scale / 100) * FIT, top = q.y - HEAD_AT * u, [gx, gy, gz] = seat.grip, tone = light.gradeAt(s.dim ?? 1, fog);
    const hand = (k: number): [number, number] => { const g1 = scr([k * gx, gy - 1.5, gz - 3]); return [(g1[0] - q.x) / u, (g1[1] - top) / u]; };
    lead = `<clipPath id="${uid}lc"><rect x="-95" y="-235" width="190" height="${-seat.hipY + 73}"/></clipPath><g transform="translate(${q.x.toFixed(2)} ${top.toFixed(2)}) scale(${u.toFixed(5)})"><g clip-path="url(#${uid}lc)">${leadSvg(who as 'CAPTAIN' | 'V1', {a: hand(1), b: hand(-1), turn: clamp(yaw / 32, -1, 1)}).replace(/(?<!url\()#[0-9a-fA-F]{6}\b/g, (c) => tone(c.toUpperCase()))}</g></g>`;
  }
  return {
    svg: `${lead}<g transform="translate(${r.ox.toFixed(2)} ${r.oy.toFixed(2)}) scale(${r.k.toFixed(5)})" stroke-linejoin="round" stroke-linecap="round">${r.svg.split(`stroke="${INK}"`).join(`stroke="${ink}"`)}</g>`,
    depth: g.depth, scale: g.scale, ground: [g.x, g.y], head: scr([hc[0], hc[1], hc[2]]), lampAt: scr(seat.headLamp), facing, tailAt: scr(seat.tailLamp), lamp,
  };
};
/** degrees a wheel has turned after `m` metres (0.32 m wheel) */
export const spinOf = (m: number) => ((m / 0.32) * 180) / Math.PI;

/** contact shadow on the road */
export const shadowOf = (who: Who, s: Sample, cam: RoadCam, k = 1): string => {
  const {fwd, right} = bikeFrame(CAST[who].body, s), at = (a: number, b: number): WorldPoint => ({x: s.x + fwd.x * a + right.x * b, y: s.y + fwd.y * a + right.y * b});
  const oval = (len: number, wid: number, o: number) => { const d = groundPath(cam, Array.from({length: 36}, (_, i) => { const t = (i / 36) * Math.PI * 2; return at(Math.cos(t) * len, Math.sin(t) * wid); })); return d ? `<path d="${d}" opacity="${(o * k).toFixed(3)}"/>` : ''; };
  return `<g fill="#05070B">${oval(1.25, 0.5, 0.22)}${oval(1.02, 0.28, 0.35)}${oval(0.94, 0.12, 0.45)}</g>`;
};
/** side and front outlines of a rider on a bike, metres: [along or across, height] */
const SIDE_OUT = [[-0.98, 0], [-1.05, 0.4], [-0.98, 0.8], [-0.5, 0.93], [-0.34, 1.25], [-0.14, 1.6], [0.08, 1.72], [0.24, 1.55], [0.4, 1.12], [0.72, 1.0], [0.92, 0.66], [1.06, 0.36], [0.98, 0]];
const FRONT_OUT = [[-0.14, 0], [-0.26, 0.35], [-0.42, 0.95], [-0.36, 1.28], [-0.15, 1.5], [-0.13, 1.68], [0, 1.76], [0.13, 1.68], [0.15, 1.5], [0.36, 1.28], [0.42, 0.95], [0.26, 0.35], [0.14, 0]];
/** the long shadow of a low sun: `bearing` = where the sun stands (degrees, sense of cam.yaw), `reach` = metres of shadow per metre of height */
export const longShadow = (who: Who, s: Sample, cam: RoadCam, bearing: number, reach: number, uid: string, col = '#2A1A22'): string => {
  const {fwd, right} = bikeFrame(CAST[who].body, s), b = rad(bearing), dx = Math.sin(b), dy = -Math.cos(b);
  const pt = (a: number, c: number, h: number, k: number): WorldPoint => ({x: s.x + fwd.x * a * k + right.x * c * k + dx * h * reach, y: s.y + fwd.y * a * k + right.y * c * k + dy * h * reach});
  const a = project(cam, s), e = project(cam, {x: s.x + dx * 1.7 * reach, y: s.y + dy * 1.7 * reach});
  const one = (k: number) => `<path d="${groundPath(cam, SIDE_OUT.map(([q, h]) => pt(q, 0, h, k)))}"/><path d="${groundPath(cam, FRONT_OUT.map(([q, h]) => pt(0, q, h, k)))}"/>`;
  const g = a.visible && e.visible ? `<linearGradient id="${uid}ls" gradientUnits="userSpaceOnUse" x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${e.x.toFixed(1)}" y2="${e.y.toFixed(1)}"><stop offset="0" stop-color="${col}"/><stop offset="0.5" stop-color="${col}" stop-opacity="0.7"/><stop offset="1" stop-color="${col}" stop-opacity="0.12"/></linearGradient>` : '';
  return `${g}<g fill="${g ? `url(#${uid}ls)` : col}"><g opacity="0.2">${one(1.25)}</g><g opacity="0.34">${one(0.95)}</g></g>`;
};
