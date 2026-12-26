import {bikePoint, type ChaseSample} from '../../../../components/corner/road/ChaseRider';
import {H, W, project, toCamera, type RoadCam} from '../../../../components/corner/road/camera';
import {drawFast, type FastPart, type M34} from '../../../../components/corner/road/fastModel';
import {headCentre, riderBody} from '../../../../components/corner/road/riderBody';
import {SEATING, WHO, blob, clamp, cloth, lerp3, rad, shade, tube, type ChaseWho} from '../../../../components/corner/road/riderParts';
import {BIKE_MODELS} from '../../../../components/moto/views/BikeView';
import {loft, mapMesh} from '../../../../components/moto/views/mesh';
import {matte, type Mark} from '../../../../components/moto/views/Model';
import {a3, m3, n3, s3, type P3} from '../../../../components/signals/cam';

/**
 * The three riders of Ep12 on their bikes, from any side: the solid riders of the group-ride kit (Ep07) with what this
 * scene needs on top: the intercom on the left of every helmet, a helmet that nods and tips, shoulders that dance while
 * both gloves stay on the grips, and feet that come down when the bike stands. Metres on the road, cm on the bike
 * (+x the rider's right, +y down, +z forward).
 */
export type CrewWho = 'CAPTAIN' | 'PLAN' | 'CHAPRII';
export type CrewSample = ChaseSample & {
  /** helmet, degrees: + = down */ pitch?: number;
  /** helmet, degrees: + = tipped to the rider's right */ tip?: number;
  /** 0..1 feet off the pegs and flat on the ground */ feet?: number;
  /** shoulders up, 0..1 */ shrug?: number;
  /** the light on the intercom; default: lit for R15 Guy only */ led?: boolean;
};
export type CrewDraw = {svg: string; depth: number; /** screen points */ unit: [number, number]; head: [number, number]; top: [number, number]; /** px per metre */ scale: number};
const LED = {on: '#35E07A', off: '#4A5A52'};

const bikes = new Map<string, FastPart[]>();
const bikeParts = (who: CrewWho, brake: boolean): FastPart[] => {
  const key = `${who}${brake}`, bike = WHO[who as ChaseWho].bike;
  let p = bikes.get(key);
  if (!p) { p = BIKE_MODELS[bike].parts({brake, headlight: true, indicator: null}) as FastPart[]; bikes.set(key, p); }
  return p;
};
/** hip, knee, ankle with fixed bone lengths; the knee points forward and out */
const kneeOf = (hip: P3, ank: P3, side: number): P3 => {
  const v = s3(ank, hip), d = Math.min(Math.hypot(...v), 87.5), u = n3(v), a = (40.5 ** 2 - 47.5 ** 2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, 40.5 ** 2 - a * a));
  const pole: P3 = [side * 0.45, -0.1, 1], k = pole[0] * u[0] + pole[1] * u[1] + pole[2] * u[2];
  return a3(a3(hip, m3(u, a)), m3(n3(s3(pole, m3(u, k))), h));
};
/** the legs of riderBody, with the ankle anywhere between the peg and the ground */
const legs = (who: CrewWho, feet: number): FastPart[] => {
  const {look, bike} = WHO[who as ChaseWho], seat = SEATING[bike], L = {CAPTAIN: 1.06, PLAN: 1.06, CHAPRII: 0.88}[who], out: FastPart[] = [];
  const add = (p: Omit<FastPart, 'seg'>) => { out.push({seg: 'mid', live: true, ...p}); };
  const pants = cloth(look.pants), boot = cloth(look.boots.base), sole = matte('#0C0D0E', '#191A1C', '#2B2D30');
  ([1, -1] as const).forEach((s) => {
    const hip: P3 = [s * 9.5, seat.hipY + 3, seat.hipZ - 1], peg: P3 = [s * seat.foot[0], seat.foot[1], seat.foot[2]], floor: P3 = [s * 31, -8.8, seat.hipZ + 15];
    const arc = Math.sin(Math.PI * feet) * 7, ank = a3(lerp3(peg, floor, feet), [s * arc, 0, 0]);
    const knee = lerp3([s * seat.knee[0], seat.knee[1], seat.knee[2]], kneeOf(hip, ank, s), clamp(feet * 2.5, 0, 1));
    add({id: 'rThigh' + s, mesh: tube([hip, lerp3(hip, knee, 0.5), knee], [9.4 * L, 8.7 * L, 7 * L], 14), mat: pants, edge: 0.75, at: lerp3(hip, knee, 0.4)});
    add({id: 'rShin' + s, mesh: tube([knee, lerp3(knee, ank, 0.45), ank], [6.9 * L, 6 * L, 4.6 * L], 14), mat: pants, edge: 0.75, at: lerp3(knee, ank, 0.45)});
    add({id: 'rShaft' + s, bias: 1, mesh: tube([lerp3(knee, ank, 0.52), lerp3(knee, ank, 0.8), a3(ank, [0, 1.5, 0])], [6.3 * L, 5.6 * L, 4.9], 14), mat: cloth(shade(look.boots.base, -0.08)), edge: 0.6, at: lerp3(knee, ank, 0.8), marks: [0.66, 0.84].map((k): Mark => { const c = lerp3(knee, ank, k); return {pts: [-1, 0, 1].map((q): P3 => a3(c, [s * (5.9 - Math.abs(q) * 1.6) * L, q * 0.8, q * 4.2])), n: [s, 0, 0], open: true, round: true, c: look.boots.accent, w: 1.1}; })});
    const toe = 0.1 * s, sec = [[-7, -0.5, 7, 2.4], [-5, -3, 7.2, 3.6], [1, -4, 7.2, 4.1], [7, 0.4, 7.2, 4.4], [13, 2.8, 7, 4.6], [17.4, 4, 6.8, 3.8], [19.4, 5.2, 6.4, 1.6]] as const;
    add({id: 'rBoot' + s, bias: 1, mesh: loft(sec.map(([z, t, b, w]) => ({z: ank[2] + z, t: ank[1] + t, b: ank[1] + b, w, x: ank[0] + s * 0.4 + toe * (z + 6), n: 2.7})), 2, 16), mat: boot, edge: 0.6});
    add({id: 'rSole' + s, bias: 0.8, mesh: loft(sec.map(([z, , , w]) => ({z: ank[2] + z, t: ank[1] + 6.6, b: ank[1] + 8.8 - (z > 15 ? 0.7 : 0), w: w + 0.25, x: ank[0] + s * 0.4 + toe * (z + 6), n: 3.4})), 1, 14), mat: sole, edge: 0.45});
    add({id: 'rKnee' + s, bias: 3, mesh: blob(a3(knee, [s * 1, -0.6, 3.9 * L]), 5.3 * L, 6.4, 3.8, 2.6, 6, 12), mat: who === 'CHAPRII' ? cloth(look.jacket.panel) : cloth(shade(look.pants, 0.14)), edge: 0.6});
  });
  return out;
};
const HEADISH = /^(h[A-Z]|rHelmet$)/, LEG = /^r(Thigh|Shin|Shaft|Boot|Sole|Knee|Slider)/;
const UNIT_AT: P3 = [-14.6, -5.4, 1.2];

/** One rider on their bike, projected through the road camera. */
export const crewSvg = (who: CrewWho, s: CrewSample, cam: RoadCam, uid: string): CrewDraw => {
  const id = who as ChaseWho, {bike} = WHO[id], seat = SEATING[bike], yaw = s.headYaw ?? 0, stiff = s.shrug ?? 0;
  const body = riderBody(id, {headYaw: yaw, lean: s.lean ?? 0, stiff, press: s.press ?? 0, steer: 0}, BIKE_MODELS[bike].axis);
  // the helmet: its own yaw is in riderBody; nod and tip turn it about the neck
  const hc = headCentre(id), y0 = rad(yaw), base = rad(stiff * 3 + (who === 'CHAPRII' ? 3 : 0));
  const pivot: P3 = [0, hc[1] + 9 - stiff * 3, hc[2] - 2 - stiff * 4];
  const P = rad(s.pitch ?? 0), R = rad(s.tip ?? 0);
  const dir = (q: P3): P3 => { const y = q[1] * Math.cos(P) + q[2] * Math.sin(P), z = q[2] * Math.cos(P) - q[1] * Math.sin(P); return [q[0] * Math.cos(R) - y * Math.sin(R), q[0] * Math.sin(R) + y * Math.cos(R), z]; };
  const nod = (q: P3): P3 => a3(pivot, dir(s3(q, pivot)));
  const inHelmet = (q: P3): P3 => { const y = q[1] * Math.cos(base) - q[2] * Math.sin(base), z = q[1] * Math.sin(base) + q[2] * Math.cos(base); return nod(a3(pivot, [q[0] * Math.cos(y0) - z * Math.sin(y0), y, q[0] * Math.sin(y0) + z * Math.cos(y0)])); };
  const parts: FastPart[] = [...bikeParts(who, !!s.brakeLight)];
  for (const p of body) {
    if (LEG.test(p.id) || p.id.startsWith('hComms')) continue;
    if (!HEADISH.test(p.id)) { parts.push(p); continue; }
    parts.push({...p, at: p.at && nod(p.at), mesh: p.mesh && mapMesh(p.mesh, nod), marks: p.marks?.map((m) => ({...m, pts: m.pts.map(nod), n: m.n && dir(m.n)}))});
  }
  parts.push(...legs(who, clamp(s.feet ?? 0, 0, 1)));
  const on = s.led ?? who === 'CHAPRII', at = inHelmet(UNIT_AT);
  const unit = (name: string, c: P3, rx: number, ry: number, rz: number, mat: ReturnType<typeof matte>, bias: number, edge: number) =>
    parts.push({id: name, seg: 'mid', live: true, at, bias, mesh: mapMesh(blob(c, rx, ry, rz, 3.2, 7, 14), inHelmet), mat, edge});
  unit('iBody', UNIT_AT, 2.7, 6.2, 5.4, matte('#24272D', '#3A3F48', '#8A93A0'), 9, 0.6);
  unit('iDial', a3(UNIT_AT, [-2.4, 1.2, 0]), 1, 3, 3, matte('#101216', '#5A616C', '#A9B1BC'), 10, 0.4);
  unit('iLed', a3(UNIT_AT, [-1.4, -4.6, 2.4]), 1.9, 1.5, 2.2, matte(on ? LED.on : LED.off, on ? LED.on : LED.off, on ? '#D8FFE8' : '#8FA39A'), 11, 0.3);

  const cm = (q: P3): P3 => { const [r, u, d] = toCamera(cam, bikePoint(id, s, q)); return [r, -u, d]; };
  const o = cm([0, 0, 0]), ax = [cm([100, 0, 0]), cm([0, 100, 0]), cm([0, 0, 100])];
  const toCam: M34 = [0, 1, 2].flatMap((i) => [(ax[0][i] - o[i]) / 100, (ax[1][i] - o[i]) / 100, (ax[2][i] - o[i]) / 100, o[i]]);
  const p = rad(cam.pitch), mid: P3 = [0, -80, seat.wheelbase / 2];
  const r = drawFast(parts, mid, {toCam, focal: cam.focal, cx: W / 2, cy: H / 2, down: [0, Math.cos(p), Math.sin(p)], axis: BIKE_MODELS[bike].axis, steer: 0, bob: s.bob ?? 0, spinFront: s.spinFront ?? 0, spinRear: s.spinRear ?? 0, blur: clamp(((s.speedKmh ?? 0) - 8) / 26, 0, 1), uid});
  const eyeZ = -(toCam[2] * toCam[3] + toCam[6] * toCam[7] + toCam[10] * toCam[11]) * 1e4;
  const glow = (n: string, q: P3, rr: number, c: string, a: number) => { const h = r.point(q); return `<radialGradient id="${uid}${n}"><stop offset="0" stop-color="#FFFFFF" stop-opacity="${a}"/><stop offset="0.25" stop-color="${c}" stop-opacity="${a * 0.7}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><circle cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="${rr}" fill="url(#${uid}${n})"/>`; };
  let lamps = '';
  if (eyeZ > seat.headLamp[2]) lamps += glow('h', seat.headLamp, 24, '#FFF0C0', 0.8);
  if (s.brakeLight && eyeZ < seat.tailLamp[2]) lamps += glow('b', seat.tailLamp, 36, '#FF2A1A', 1);
  const scr = (q: P3): [number, number] => { const a = project(cam, bikePoint(id, s, q)); return [a.x, a.y]; };
  const g = project(cam, s);
  return {
    svg: `<g transform="translate(${r.ox.toFixed(2)} ${r.oy.toFixed(2)}) scale(${r.k.toFixed(5)})" stroke-linejoin="round" stroke-linecap="round">${r.svg}${lamps}</g>`,
    depth: g.depth, scale: g.scale, unit: scr(at), head: scr(inHelmet([0, -9, 2])), top: scr(inHelmet([0, -24, 2])),
  };
};
/** degrees a wheel has turned after `m` metres */
export const spinOf = (who: CrewWho, m: number) => { const r = {CAPTAIN: 0.315, PLAN: 0.335, CHAPRII: 0.3}[who]; return ((m / r) * 180) / Math.PI; };

