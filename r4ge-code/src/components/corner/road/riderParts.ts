import type {P3} from '../../signals/cam';
import {a3, cross3, dot3, l3, m3, n3, s3} from '../../signals/cam';
import {CAPTAIN, CHAPRII, CREATOR, HUNTER, LATIF, PLAN, PRIYA} from '../../characters/looks';
import type {RiderLook} from '../../characters/looks';
import {gridMesh} from '../../moto/views/mesh';
import type {Mesh} from '../../moto/views/mesh';
import {flat, gloss, matte} from '../../moto/views/Model';
import type {Mark, Mat, Part, SteerAxis} from '../../moto/views/Model';

/**
 * The rider as solid parts in the bike's own axes (signals/cam.ts: cm, +x = rider's right, +y = DOWN, +z = forward,
 * origin = rear tyre contact), so he is painted, sorted and leaned by the same renderer as the bike (moto/views/Model).
 * Helmet on, visor opaque, no eyes, full gear. No knee out: knees stay on the tank, body in line with the bike.
 */
export type ChaseWho = 'LATIF' | 'CAPTAIN' | 'CHAPRII' | 'CREATOR' | 'PLAN' | 'HUNTER' | 'PRIYA' | 'GUEST';
export type ChaseBike = 'cb350rs' | 'ronin' | 'r15' | 'himalayan' | 'classic' | 'hunter350' | 'n160';
export const WHO: Record<ChaseWho, {look: RiderLook; bike: ChaseBike}> = {
  LATIF: {look: LATIF, bike: 'cb350rs'},
  CAPTAIN: {look: CAPTAIN, bike: 'ronin'},
  CHAPRII: {look: CHAPRII, bike: 'r15'},
  CREATOR: {look: CREATOR, bike: 'himalayan'},
  PLAN: {look: PLAN, bike: 'classic'},
  HUNTER: {look: HUNTER, bike: 'hunter350'},
  PRIYA: {look: PRIYA, bike: 'r15'}, // Ep09; her bike's paint is the `livery` of her GroupRiderDef
  GUEST: {look: HUNTER, bike: 'n160'}, // New Year Ride 2027: a partner crew's leader, always dressed by the scene
};

/** where the rider meets each bike (cm) */
export const SEATING: Record<ChaseBike, {hipY: number; hipZ: number; grip: P3; knee: P3; ankle: P3; tailLamp: P3; headLamp: P3; /** ankle with the ball of the foot on the peg (the all-round rider) */ foot: P3; wheelbase: number}> = {
  ronin: {hipY: -90, hipZ: 40, grip: [27.5, -106.6, 90.3], knee: [19.5, -88, 78], ankle: [17.5, -44, 57], tailLamp: [0, -78.7, -18.2], headLamp: [0, -86, 129], foot: [17.5, -47, 48], wheelbase: 136},
  cb350rs: {hipY: -89, hipZ: 41, grip: [28.5, -108.6, 97.4], knee: [19.5, -86.5, 77], ankle: [17.5, -40.5, 59], tailLamp: [0, -79.1, -14.4], headLamp: [0, -91.2, 133.4], foot: [17.5, -46.4, 50], wheelbase: 144.1},
  r15: {hipY: -88.5, hipZ: 31, grip: [27, -93.8, 95.4], knee: [19.5, -84, 70], ankle: [16.5, -43.5, 46], tailLamp: [0, -98.4, -24.4], headLamp: [0, -72, 146], foot: [16.5, -47.4, 39], wheelbase: 132.5},
  himalayan: {hipY: -89, hipZ: 43, grip: [38.5, -116.3, 99.6], knee: [20.5, -84, 82], ankle: [17.5, -46.5, 57], tailLamp: [0, -85.7, -26.8], headLamp: [0, -103, 140], foot: [18, -49.4, 50], wheelbase: 151},
  classic: {hipY: -87.5, hipZ: 38, grip: [34.5, -100, 89.6], knee: [19.5, -82, 76], ankle: [17, -37.5, 62], tailLamp: [0, -61.6, -43.4], headLamp: [0, -90, 127.6], foot: [17.5, -40.4, 55], wheelbase: 139},
  hunter350: {hipY: -88.5, hipZ: 39, grip: [30.5, -103.7, 91.6], knee: [19.5, -84.5, 77], ankle: [17, -43, 54], tailLamp: [0, -82.4, -17.8], headLamp: [0, -87.8, 128.6], foot: [17.5, -46.2, 46], wheelbase: 137},
  n160: {hipY: -88.5, hipZ: 36, grip: [34, -103.8, 90], knee: [20.5, -85, 74], ankle: [17, -45.5, 50], tailLamp: [0, -91, -30], headLamp: [0, -80.4, 125], foot: [17.5, -48.4, 43], wheelbase: 134.8},
};

export type RiderPose = {
  /** deg, + = helmet turned to the rider's LEFT */
  headYaw: number;
  /** deg, + = bike leaned LEFT (the head rolls back a little to stay nearer level) */
  lean: number;
  /** 0 = elbows bent and loose, 1 = arms locked straight, shoulders up */
  stiff: number;
  /** +1 = pressing the LEFT grip forward, −1 = the right */
  press: number;
  /** deg, handlebar turn, + = to the rider's RIGHT (the Model's sense) */
  steer: number;
};

export const rad = (d: number) => (d * Math.PI) / 180;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: P3, b: P3, t: number): P3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const shade = (c: string, k: number) => {
  const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const t = k < 0 ? 0 : 255, p = Math.abs(k);
  return '#' + v.map((x) => Math.round(x + (t - x) * p).toString(16).padStart(2, '0')).join('');
};
export const cloth = (c: string): Mat => matte(shade(c, -0.22), c, shade(c, 0.16));
/** same turn the Model gives the steering parts */
export const turnAbout = (p: P3, ax: SteerAxis, deg: number): P3 => {
  const t = rad(deg), k = n3(ax.d), q = s3(p, ax.o);
  return a3(ax.o, a3(a3(m3(q, Math.cos(t)), m3(cross3(k, q), Math.sin(t))), m3(k, dot3(k, q) * (1 - Math.cos(t)))));
};

export const spow = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);
/** horizontal ring (superellipse) at height y */
export const ring = (cx: number, y: number, cz: number, rx: number, rz: number, n = 2.4, m = 22): P3[] =>
  Array.from({length: m}, (_, j) => {
    const t = (j / m) * Math.PI * 2;
    return [cx + rx * spow(Math.cos(t), 2 / n), y, cz + rz * spow(Math.sin(t), 2 / n)] as P3;
  });
/** rounded lump */
export const blob = (c: P3, rx: number, ry: number, rz: number, n = 2.3, rows = 9, m = 18): Mesh =>
  gridMesh(Array.from({length: rows}, (_, i) => {
    const v = -1 + (2 * (i + 0.5)) / rows;
    const k = Math.pow(1 - Math.pow(Math.abs(v), n), 1 / n);
    return ring(c[0], c[1] + v * ry, c[2], rx * k, rz * k, n, m);
  }));
/** limb: a tube through points with a radius per point, corners rounded */
export const tube = (pts: P3[], radii: number[], m = 12): Mesh => gridMesh(tubeRows(pts, radii, m));
export const tubeRows = (pts: P3[], radii: number[], m = 12): P3[][] => {
  // one Chaikin pass keeps the ends and rounds the joints
  const p: P3[] = [pts[0]], r: number[] = [radii[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    p.push(lerp3(pts[i], pts[i + 1], 0.25), lerp3(pts[i], pts[i + 1], 0.75));
    r.push(lerp(radii[i], radii[i + 1], 0.25), lerp(radii[i], radii[i + 1], 0.75));
  }
  p.push(pts[pts.length - 1]);
  r.push(radii[radii.length - 1]);
  let up: P3 = [0, 1, 0];
  return p.map((q, i) => {
    const d = n3(s3(p[Math.min(p.length - 1, i + 1)], p[Math.max(0, i - 1)]));
    if (Math.abs(dot3(d, up)) > 0.95) up = Math.abs(d[0]) < 0.8 ? [1, 0, 0] : [0, 0, 1];
    const u = n3(cross3(d, up));
    const w = cross3(d, u);
    up = m3(w, -1);
    return Array.from({length: m}, (_, j) => {
      const a = (j / m) * Math.PI * 2;
      return a3(q, a3(m3(u, r[i] * Math.cos(a)), m3(w, r[i] * Math.sin(a))));
    });
  });
};
const UPPER = 29, FORE = 26.5;
/** elbow of a two-bone arm from shoulder S to wrist Wr, bending toward `pole` */
export const elbowOf = (S: P3, Wr: P3, pole: P3): P3 => {
  const d = s3(Wr, S);
  const dist = Math.min(l3(d), UPPER + FORE - 0.1);
  const ax = n3(d);
  const a = (UPPER * UPPER - FORE * FORE + dist * dist) / (2 * dist);
  const h = Math.sqrt(Math.max(0, UPPER * UPPER - a * a));
  const pp = n3(s3(pole, m3(ax, dot3(pole, ax))));
  return a3(S, a3(m3(ax, a), m3(pp, h)));
};

export const riderParts = (who: ChaseWho, pose: RiderPose, axis: SteerAxis): Part[] => {
  const {look, bike} = WHO[who];
  const seat = SEATING[bike];
  const cap = who === 'CAPTAIN';
  const stiff = clamp(pose.stiff, 0, 1);
  const P: Part[] = [];
  const base = {seg: 'mid' as const};

  // ---------------------------------------------------------------- torso (rings from the seat up)
  const sh = cap ? 1.1 : 0.95; // shoulder width
  const slump = cap ? 0 : 1; // Latif rides round-shouldered
  const dz = seat.hipZ - 40, dy = seat.hipY + 90;
  const up = stiff * 3.2; // tense shoulders ride high
  const back = stiff * 4.5 - slump * 1.5; // and the chest sits back off the bars
  const rows: [y: number, z: number, rx: number, rz: number, n: number][] = [
    [-80, 37, 15.5, 10.5, 2.5],
    [-87, 37.5, cap ? 18 : 16.5, cap ? 12.5 : 11.5, 2.5],
    [-99, 41.5, cap ? 17.6 : 15.6, cap ? 12.8 : 11, 2.4],
    [-113, 48 - back * 0.4, cap ? 18 : 16, cap ? 12.2 : 10.8, 2.4],
    [-126 - up * 0.5, 55 - back * 0.8, 19.6 * sh, 11.6, 2.5],
    [-135.5 - up, 60 - back, 21.6 * sh, 10.4, 2.8],
    [-141 - up, 62.4 - back, 17 * sh, 8.6, 2.6],
    [-145 - up * 0.8, 64 - back, 8.6, 7.4, 2.2],
  ];
  const torsoRows = rows.map(([y, z, rx, rz, n]) => ring(0, y + dy, z + dz, rx, rz, n, 26));
  const backZ = (y: number) => {
    // z of the back surface at height y (for things that sit on the jacket)
    const r = rows.map(([ry, z, , rz]) => [ry + dy, z + dz - rz] as const);
    for (let i = 0; i < r.length - 1; i++) if (y <= r[i][0] && y >= r[i + 1][0]) return lerp(r[i][1], r[i + 1][1], (r[i][0] - y) / (r[i][0] - r[i + 1][0]));
    return r[0][1];
  };
  const jacket = cloth(look.jacket.base);
  const onBack = (pts: [number, number][], off = 0.5): P3[] => pts.map(([x, y]) => [x, y + dy, backZ(y + dy) - off + Math.abs(x) * Math.abs(x) * 0.012]);
  const backMarks: Mark[] = cap
    ? [
        {pts: onBack([[-9, -134], [9, -134], [10.5, -118], [8.5, -100], [-8.5, -100], [-10.5, -118]]), n: [0, 0, -1], round: true, fill: look.jacket.panel, c: '#34353A', w: 0.5},
        {pts: onBack([[-13.5, -128], [-15, -108], [-13.5, -94]]), n: [0, 0, -1], open: true, round: true, c: '#5A5D64', w: 0.7},
        {pts: onBack([[13.5, -128], [15, -108], [13.5, -94]]), n: [0, 0, -1], open: true, round: true, c: '#5A5D64', w: 0.7},
        {pts: onBack([[-13, -91.5], [13, -91.5]]), n: [0, 0, -1], open: true, c: '#3A3B40', w: 1.6},
      ]
    : [{pts: onBack([[-13, -92], [13, -92]]), n: [0, 0, -1], open: true, c: look.jacket.trim, w: 1.6}];
  P.push({...base, id: 'rTorso', mesh: gridMesh(torsoRows), mat: jacket, edge: 0.9, marks: backMarks});

  // Latif: hood bunched behind the neck and a small pack on his back
  if (!cap) {
    P.push({...base, id: 'rHood', bias: 3, mesh: blob([0, -139.5 - up + dy, 54.6 - back + dz], 10.5, 5, 5.6), mat: cloth('#9A9EA5'), edge: 0.6});
    const pc: P3 = [0, -116 - up * 0.5 + dy, backZ(-116 + dy) - 5.4];
    P.push({...base, id: 'rPack', bias: 6, mesh: blob(pc, 13.4, 16.5, 7, 3.4, 9, 20), mat: cloth('#3B4A56'), edge: 0.8, marks: [
      {pts: [[-8, pc[1] + 1, pc[2] - 7.1], [0, pc[1] + 2.4, pc[2] - 7.3], [8, pc[1] + 1, pc[2] - 7.1]], n: [0, 0, -1], open: true, round: true, c: '#1E2830', w: 0.7},
      {pts: [[-7.4, pc[1] + 5, pc[2] - 7], [7.4, pc[1] + 5, pc[2] - 7], [7, pc[1] + 12, pc[2] - 6.4], [-7, pc[1] + 12, pc[2] - 6.4]], n: [0, 0, -1], round: true, fill: '#33414C', c: '#1E2830', w: 0.5},
      {pts: [[-2.6, pc[1] - 12.6, pc[2] - 6.2], [2.6, pc[1] - 12.6, pc[2] - 6.2]], n: [0, 0, -1], open: true, c: '#F2C230', w: 1.5},
    ]});
  }

  // ---------------------------------------------------------------- head
  const neck: P3 = [0, -146 - up * 0.8 + dy, 65 - back + dz];
  const hc: P3 = [0, neck[1] - 17.4 + slump * 1.0, neck[2] + 3.4 + slump * 1.6];
  const yaw = rad(pose.headYaw), roll = rad(-pose.lean * 0.4);
  const pitch = rad(stiff * 3 - slump * 3);
  const head = (q: P3): P3 => {
    // helmet axes: x right, y down, z forward, about the neck pivot
    let [x, y, z] = [q[0], q[1], q[2]];
    [y, z] = [y * Math.cos(pitch) - z * Math.sin(pitch), y * Math.sin(pitch) + z * Math.cos(pitch)];
    [x, z] = [x * Math.cos(yaw) - z * Math.sin(yaw), x * Math.sin(yaw) + z * Math.cos(yaw)];
    // counter-roll: leaning LEFT rolls the bike anticlockwise from behind, the head comes back clockwise
    [x, y] = [x * Math.cos(roll) + y * Math.sin(roll), -x * Math.sin(roll) + y * Math.cos(roll)];
    return [hc[0] + x, hc[1] + 9 + y, hc[2] - 2 + z];
  };
  // shell: latitude e (deg, + = up), longitude t (deg, 0 = straight ahead, + = toward the rider's right)
  const shellPt = (e: number, t: number, k = 1): P3 => {
    const E = rad(e), T = rad(t);
    const front = Math.max(0, Math.cos(T));
    const chin = e < 0 ? Math.min(1, -e / 35) : 0;
    const rxz = Math.cos(E) * (1 + 0.1 * chin * front);
    const rx = 13, ry = e > 0 ? 14 : 15, rz = Math.cos(T) > 0 ? 15.2 + 1.6 * chin : 14.2;
    return [k * rx * rxz * Math.sin(T), -9 - k * ry * Math.sin(E), 2 + k * rz * rxz * Math.cos(T)];
  };
  const lats = [84, 70, 54, 38, 22, 8, -6, -20, -34, -48, -60];
  const helmetMesh = gridMesh(lats.map((e) => Array.from({length: 26}, (_, j) => head(shellPt(e, (j / 26) * 360 - 180)))));
  const nrm = (e: number, t: number): P3 => s3(head(shellPt(e, t, 1.5)), head(shellPt(e, t, 1)));
  const patch = (e0: number, e1: number, t0: number, t1: number, fill: string, slices: number, o?: number): Mark[] =>
    Array.from({length: slices}, (_, i) => {
      const a = lerp(t0, t1, i / slices), b = lerp(t0, t1, (i + 1) / slices);
      // overlap neighbours a touch so no hairline shows between slices
      const b2 = b + (i < slices - 1 ? (b - a) * 0.08 : 0);
      return {pts: [shellPt(e0, a, 1.012), shellPt(e0, b2, 1.012), shellPt(e1, b2, 1.012), shellPt(e1, a, 1.012)].map(head), n: nrm((e0 + e1) / 2, (a + b) / 2), fill, o};
    });
  const stripe = look.helmet.stripe ?? look.helmet.accent;
  const hm: Mark[] = [
    // opaque visor round the front, and the dark chin vent under it
    ...patch(-12, 26, -78, 78, '#15171B', 12),
    ...patch(8, 20, -40, 40, '#3A4350', 6, 0.55),
    // centre stripe over the crown, front to back
    ...[84, 62, 40, 18, -4, -26, -46].slice(0, -1).map((e, i, arr): Mark => {
      const e1 = i < arr.length - 1 ? arr[i + 1] : -46;
      return {pts: [shellPt(e, 180 - 9, 1.014), shellPt(e, 180 + 9, 1.014), shellPt(e1 - 1, 180 + 9, 1.014), shellPt(e1 - 1, 180 - 9, 1.014)].map(head), n: nrm((e + e1) / 2, 180), fill: stripe};
    }),
    ...[84, 62].map((e, i): Mark => ({pts: [shellPt(e, -9, 1.014), shellPt(e, 9, 1.014), shellPt([62, 30][i] - 1, 9, 1.014), shellPt([62, 30][i] - 1, -9, 1.014)].map(head), n: nrm(e - 12, 0), fill: stripe})),
    // rear vent and the rim trim
    {pts: [shellPt(30, 180 - 22, 1.02), shellPt(30, 180 + 22, 1.02), shellPt(22, 180 + 26, 1.02), shellPt(22, 180 - 26, 1.02)].map(head), n: nrm(26, 180), fill: '#111214'},
    ...patch(-60, -50, 95, 265, '#1A1B1E', 10),
    // v4: lit spoiler lip over the rear vent, three exhaust louvres at each flank, shell part line above the neck roll
    ...patch(30.5, 34, 180 - 21, 180 + 21, shade(look.helmet.base, 0.42), 4),
    ...[-1, 1].flatMap((sd) => [2, -8, -18].flatMap((e) => patch(e - 3.4, e, 180 + sd * 50, 180 + sd * 66, '#111214', 2))),
    {pts: Array.from({length: 9}, (_, i) => head(shellPt(-40, 110 + i * 17.5, 1.02))), n: nrm(-40, 180), open: true, round: true, c: shade(look.helmet.base, -0.45), w: 0.6},
  ];
  if (cap) hm.push(...patch(-22, 4, 248, 276, '#1B1C1F', 3), {pts: [shellPt(-12, 262, 1.03), shellPt(-6, 262, 1.03)].map(head), n: nrm(-9, 262), open: true, c: '#FF3B2A', w: 1.1});
  P.push({...base, id: 'rNeck', mesh: tube([neck, a3(neck, [0, -9, 1.8])], [6.4, 5.8], 12), mat: cloth('#1C1D20'), edge: 0.5});
  P.push({...base, id: 'rHelmet', bias: 2, mesh: helmetMesh, mat: gloss(shade(look.helmet.base, -0.2), look.helmet.base, shade(look.helmet.base, 0.3), '#FFFFFF'), edge: 0.9, marks: hm});

  // ---------------------------------------------------------------- arms (hands stay on the grips as the bar turns)
  const sleeve = cloth(look.jacket.base), glove = cloth(look.gloves.base);
  ([1, -1] as const).forEach((s) => {
    // press > 0 = LEFT grip (s = −1) pushed forward
    const pr = Math.max(0, s < 0 ? pose.press : -pose.press);
    const grip = turnAbout([s * seat.grip[0], seat.grip[1], seat.grip[2]], axis, pose.steer);
    const wrist = a3(grip, [s * 0.6, -2.6, -7.2]);
    const S: P3 = [s * (19.2 * sh), -135 - up + dy, 60.5 - back + dz + pr * 3];
    const bent = elbowOf(S, wrist, [s * 0.85, 0.95, -0.55]);
    const E = lerp3(bent, lerp3(S, wrist, UPPER / (UPPER + FORE)), clamp(stiff + pr * 0.35 * (1 - stiff), 0, 1));
    P.push({...base, id: 'rArmU' + s, mesh: tube([S, lerp3(S, E, 0.5), E], [6.6, 6, 5.3]), mat: sleeve, edge: 0.75, at: lerp3(S, E, 0.5)});
    P.push({...base, id: 'rArmF' + s, mesh: tube([E, lerp3(E, wrist, 0.55), wrist], [5.3, 4.8, 4.1]), mat: sleeve, edge: 0.75, at: lerp3(E, wrist, 0.5), marks: cap ? [] : []});
    P.push({...base, id: 'rGlove' + s, bias: 2, mesh: blob(a3(grip, [0, -1.6, -2]), 5.4, 4.8, 6.4, 2.6, 7, 14), mat: glove, edge: 0.6});
    // v4: flared gauntlet cuff over the sleeve end and a hard knuckle pad on top of the fist
    const fore = n3(s3(E, wrist));
    P.push({...base, id: 'rCuff' + s, bias: 1, mesh: tube([a3(wrist, m3(fore, -1.5)), a3(wrist, m3(fore, 7))], [4.7, 5.9], 10), mat: cloth(shade(look.gloves.base, -0.12)), edge: 0.6});
    P.push({...base, id: 'rKnuckle' + s, bias: 4, mesh: blob(a3(grip, [0, -5.6, 0.4]), 4.5, 1.5, 2.6, 2.6, 4, 10), mat: cloth(look.gloves.knuckle), edge: 0.5});
  });

  // ---------------------------------------------------------------- legs: knees on the tank, feet on the pegs
  const pants = cloth(look.pants), boot = cloth(look.boots.base);
  ([1, -1] as const).forEach((s) => {
    const hip: P3 = [s * 10.5, seat.hipY + 4, seat.hipZ - 1];
    const knee: P3 = [s * seat.knee[0], seat.knee[1], seat.knee[2]];
    const ankle: P3 = [s * seat.ankle[0], seat.ankle[1], seat.ankle[2]];
    P.push({...base, id: 'rThigh' + s, mesh: tube([hip, lerp3(hip, knee, 0.5), knee], [9.6, 8.8, 7.4]), mat: pants, edge: 0.75, at: lerp3(hip, knee, 0.4)});
    P.push({...base, id: 'rShin' + s, mesh: tube([knee, lerp3(knee, ankle, 0.5), ankle], [7.2, 6.2, 5.2]), mat: pants, edge: 0.75, at: lerp3(knee, ankle, 0.5)});
    P.push({...base, id: 'rBoot' + s, bias: 1, mesh: blob([ankle[0] + s * 0.6, ankle[1] + 5.4, ankle[2] + 4], 5.2, 5.6, 11.5, 2.8, 7, 14), mat: boot, edge: 0.6, marks: [{pts: [[ankle[0] + s * 5.6, ankle[1] + 10.4, ankle[2] - 6], [ankle[0] + s * 5.6, ankle[1] + 10.4, ankle[2] + 14]], n: [s, 0, 0], open: true, c: look.boots.accent, w: 1}]});
    // v4: boot shaft over the trouser leg, knee armour on the front of the knee, heel block under the ankle
    P.push({...base, id: 'rShaft' + s, bias: 1, mesh: tube([lerp3(knee, ankle, 0.62), a3(ankle, [0, 2.5, 0])], [6.5, 5.6], 10), mat: cloth(shade(look.boots.base, -0.1)), edge: 0.6, at: lerp3(knee, ankle, 0.8)});
    P.push({...base, id: 'rKnee' + s, bias: 3, mesh: blob(a3(knee, [s * 1.2, -1.5, 4.6]), 5.6, 6.4, 3.4, 2.6, 5, 10), mat: cloth(shade(look.jacket.trim, look.jacket.trim === look.pants ? 0.12 : 0)), edge: 0.6});
    P.push({...base, id: 'rHeel' + s, mesh: blob([ankle[0] + s * 0.6, ankle[1] + 11.4, ankle[2] - 3.4], 4.4, 1.5, 3.4, 3, 3, 8), mat: cloth('#111214'), edge: 0.5});
  });
  void flat;
  return P;
};
