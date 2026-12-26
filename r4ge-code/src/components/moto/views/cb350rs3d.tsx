import type {P3} from '../../signals/cam';
import {INK} from '../ink';
import {box, gridMesh, lathe, loft, loftX, pipe3, prism, Sec} from './mesh';
import {flat, gloss, Mark, Mat, matte, metal, Part, ring3, Seg} from './Model';
import {BLACK_PLASTIC, controlParts, IRON, mirrorHead, pair, SATIN, wheelParts} from './parts';
import {ALLOY, arcFender, blankPlate, boltsX, bulletInd, canAlong, canOutlet, CHROME, coilShock, crankcase, finnedSingle, flank, forkOf, pegs, roundCover, roundLamp, swingarm, teleFork} from './kit';
import type {BikeLights} from './ronin3d';

/**
 * Latif's heavy modern-classic roadster as a solid: same numbers as the side view (bikes/Cb350rs.tsx, x there = z here).
 * Gloss black with yellow tank panels and a yellow line round the side covers, round LED lamp with a bright ring,
 * fork gaiters, big finned upright single with a bright clutch cover, short upswept megaphone with a slotted heat
 * shield on the right, twin chrome-spring shocks, flat ribbed seat, wide bar, one round dial left of centre. Blank plate.
 */
const RR = 32.1, FR = 33.1, WB = 144.1;
const {fp, axis, up} = forkOf(WB, FR, 27.5);
export const CB350_AXIS = axis;

const PAINT: Mat = gloss('#18191C', '#26282C', '#565B63');
const SEAT: Mat = matte('#131416', '#1F2023', '#34363B');
const YEL = '#F2C230';
const FIN = '#A7ACB3';
const BLACKPIPE: Mat = metal('#141517', '#26282C', '#6A6F77');

export const CB350_TANK: Sec[] = [
  {z: 56.6, t: -86, b: -80, w: 5}, {z: 60, t: -91, b: -78.4, w: 9.6}, {z: 68, t: -96, b: -76, w: 13.6, mid: 0.56}, {z: 80, t: -99, b: -74.2, w: 16.4, mid: 0.56},
  {z: 92, t: -99.2, b: -73.8, w: 16.8, mid: 0.54}, {z: 101, t: -96.8, b: -74, w: 15.2, mid: 0.54}, {z: 107, t: -90.4, b: -75, w: 11}, {z: 109.6, t: -84.6, b: -77.4, w: 6},
];
const SEATS: Sec[] = [
  {z: -13.6, t: -86, b: -80.8, w: 7, n: 3}, {z: -8, t: -88, b: -79.4, w: 10.6, n: 3}, {z: 6, t: -87.4, b: -78, w: 12, n: 3.2}, {z: 18, t: -86, b: -77.4, w: 12.6, n: 3.2},
  {z: 30, t: -84.6, b: -77, w: 12.8, n: 3.2}, {z: 44, t: -83.2, b: -76.6, w: 12, n: 3}, {z: 54, t: -83.8, b: -76.6, w: 9.6, n: 3}, {z: 58.6, t: -84.4, b: -78.4, w: 6, n: 3},
];

export const cb350rsParts = ({brake = false, headlight = true, indicator = null}: BikeLights = {}): Part[] => {
  const P: Part[] = [];
  const add = (...p: Part[]) => P.push(...p);
  const rimMat = matte('#17181A', '#2A2C30', '#55595F'), spokeMat = matte('#1D1F22', '#34373C', '#6A6F77');

  // ================================================================= front end (steers)
  add(...wheelParts({id: 'fw', z: WB, r: FR, hw: 5.2, rim: 24.1, seg: 'front', steer: true, spokes: 'ten', tread: 'block', rimMat, spokeMat, disc: {side: 1, r: 15.5, x: 6}, caliper: {mat: matte('#1B1C1F', '#303236', '#5A5E66'), at: 150}}));
  const f: {seg: Seg; steer: boolean} = {seg: 'front', steer: true};
  add(...teleFork({fp, up, x: 9.4, lower: [-2.4, 30, 2.8], lowerMat: gloss('#141517', '#222428', '#4A4E55', '#8A9098'), upper: [29, 82, 2.05], upperMat: CHROME, gaiter: [29, 56, 3.5], yokes: [57.6, 80], reflector: true}));
  add({...arcFender({id: 'ffender', axle: [0, -FR, WB], R: FR + 2.2, a0: 50, a1: 140, w: 6.6, mat: PAINT, seg: 'front', steer: true, unsprung: true, bias: 6})});
  add(...pair({...f, id: 'fStay', unsprung: true, mesh: pipe3([fp(16, 2.6, 9.4), [6.4, -FR - (FR + 3.6) * Math.sin((118 * Math.PI) / 180), WB + (FR + 3.6) * Math.cos((118 * Math.PI) / 180)]], 0.7, 1, 6), mat: SATIN, edge: 0.35}));
  const hl = fp(59, 12.5);
  add(...roundLamp({c: hl, r: 9.6, bucket: PAINT, ring: '#C9CDD2', on: headlight, style: 'halo'}));
  add(...pair({...f, id: 'lampEar', mesh: prism([[fp(70, 1)[2], fp(70, 1)[1]], [hl[2] - 3, hl[1] - 5], [hl[2] - 3, hl[1] + 5], [fp(60, 1)[2], fp(60, 1)[1]]], 9.4, 10.6), mat: SATIN, edge: 0.45}));
  add(...[1, -1].flatMap((s) => bulletInd('find' + s, [s * 10.4, hl[1] + 10.6, hl[2] - 7], [s * 17.4, hl[1] + 10.6, hl[2] - 7], (s > 0 ? 'right' : 'left') === indicator, 'front', true)));
  // one round dial, left of centre: analogue face with a small display
  const pc: P3 = [-5.6, -111.4, 105.6], pn: P3 = [0, -0.5, -1];
  add({...f, id: 'pod', bias: 3, mesh: lathe(pc, [0, 0.5, 1], [[0, 5.2], [0.6, 5.7], [2.6, 5.5], [5, 3.6], [5.4, 0.2]], 26), mat: SATIN, edge: 0.6, marks: [
    {pts: ring3([pc[0], pc[1] - 0.05, pc[2] - 0.1], pn, 5.3, 24), n: pn, round: true, fill: '#D7DBE0', c: INK, w: 0.4},
    {pts: ring3([pc[0], pc[1] - 0.1, pc[2] - 0.2], pn, 4.6, 24), n: pn, round: true, fill: '#111214', c: INK, w: 0.4},
    {pts: ring3([pc[0], pc[1] - 0.12, pc[2] - 0.24], pn, 3.8, 18, 150, 390), n: pn, open: true, round: true, c: '#F3EFE6', w: 0.5, dash: '0.5 1'},
    {pts: [[pc[0], pc[1] - 0.14, pc[2] - 0.28], [pc[0] - 2.4, pc[1] - 2.2, pc[2] + 0.8]], n: pn, open: true, c: '#FF5A3C', w: 0.6},
    {pts: [[pc[0] - 1.8, pc[1] + 1.5, pc[2] - 1], [pc[0] + 1.8, pc[1] + 1.5, pc[2] - 1], [pc[0] + 1.8, pc[1] + 2.9, pc[2] - 1.7], [pc[0] - 1.8, pc[1] + 2.9, pc[2] - 1.7]], n: pn, fill: '#7FA7B8'},
  ]});
  add({...f, id: 'podStay', mesh: pipe3([fp(81, -1, -5), [pc[0], pc[1] + 2.6, pc[2] + 4.4]], 1, 1, 6), mat: SATIN, edge: 0.4});
  // wide bar on short risers, controls, mirrors
  const barPts: P3[] = [[-31, -108.2, 96.4], [-22, -110.6, 100.6], [-10, -109.4, 105.2], [10, -109.4, 105.2], [22, -110.6, 100.6], [31, -108.2, 96.4]];
  add({...f, id: 'bar', mesh: pipe3(barPts, 1.3, 4, 10), mat: SATIN, edge: 0.55, at: [0, -109, 102]});
  add(...pair({...f, id: 'riser', mesh: pipe3([fp(80.6, -1, 5), [5, -108.6, 105.4]], 1.8, 1, 10), mat: SATIN, edge: 0.5}));
  add({...f, id: 'barClamp', bias: 1, mesh: box([-7, -111.2, 103.6], [7, -109.6, 106.8]), mat: SATIN, edge: 0.45, marks: [-5, 5].flatMap((x): Mark[] => [104.2, 106.2].map((z) => ({pts: ring3([x, -111.3, z], [0, -1, 0], 0.55, 8), n: [0, -1, 0] as P3, fill: '#A6AAB0'})))});
  const lev = metal('#26282C', '#4A4E55', '#A3A9B1');
  add(...controlParts('cR', [30.4, -108, 96.2], [40, -107.2, 95], 'front', lev, {reservoir: true, end: CHROME}));
  add(...controlParts('cL', [-30.4, -108, 96.2], [-40, -107.2, 95], 'front', lev, {end: CHROME}));
  add(...([1, -1] as const).flatMap((s): Part[] => [{...f, id: 'mStalk' + s, mesh: pipe3([[s * 27.6, -109.6, 98.4], [s * 30, -119, 99.6], [s * 34.4, -126, 100.6]], 0.75, 4, 8), mat: SATIN, edge: 0.45}, mirrorHead('m' + s, [s * 36, -129.4, 100], 6.6, 4.3, PAINT, 'front', true, 3.2)]));
  add({...f, id: 'hoseR', edge: 0.3, mat: BLACK_PLASTIC, mesh: pipe3([[25, -109.6, 101], [16, -110, 110], fp(72, 6, 11.6), fp(40, 5, 12.4), fp(14, 0, 11.4)], 0.6, 4, 6), at: fp(50, 7, 12)});
  add({...f, id: 'cableL', edge: 0.3, mat: BLACK_PLASTIC, mesh: pipe3([[-25, -109, 101], [-15, -108, 110], [-9, -98, 113], [-7, -86, 110]], 0.55, 4, 6)});
  add({...f, id: 'cableM', edge: 0.3, mat: BLACK_PLASTIC, mesh: pipe3([[23, -108.6, 100], [12, -110.6, 108], [3, -104, 113], [-4, -92, 111]], 0.55, 4, 6)});

  // ================================================================= frame, tank, engine
  const m: {seg: Seg} = {seg: 'mid'};
  add({...m, id: 'core', mesh: loft([{z: 50, t: -80, b: -44, w: 7, n: 4}, {z: 62, t: -78, b: -40, w: 8, n: 4}, {z: 86, t: -76, b: -44, w: 8, n: 4}, {z: 104, t: -76, b: -58, w: 6, n: 4}], 2, 20), mat: flat('#0E0F11'), edge: 0.4, bias: -14});
  add({...m, id: 'down', mesh: pipe3([[0, -90, 108.6], [0, -70, 105], [0, -52, 102], [0, -30, 100]], 1.8, 3, 10), mat: SATIN, edge: 0.55, at: [0, -60, 103], bias: 1});
  add(...pair({...m, id: 'cradle', mesh: pipe3([[3, -32, 100.4], [7.4, -23, 95], [8, -20.4, 70], [8, -24, 56], [9, -42, 53]], 1.5, 3, 8), mat: SATIN, edge: 0.45, bias: -1}));
  add(...finnedSingle({o: [83, -48], tilt: 4, hx: 9.6, hz: 10, h: 28, fins: 8, over: 2.3, headH: 6.6, edge: FIN}));
  add({...m, id: 'throttle', mesh: box([-5, -70, 62], [5, -61, 73]), mat: matte('#1D1F22', '#34373C', '#5E636A'), edge: 0.5, bias: -1});
  const caseP: [number, number][] = [[53, -47], [57, -51.4], [70, -50.4], [98, -49], [103.6, -43], [104.2, -34], [99.4, -25], [90, -22.4], [65, -22.4], [55.4, -26], [52.4, -34]];
  add(...crankcase(caseP, 11, matte('#1A1B1E', '#2B2D32', '#474B52'), matte('#1D1E21', '#2E3035', '#4E5259'), [[56.4, -30], [56.6, -44], [86, -25.4], [101, -38], [80, -48.6]]));
  add(roundCover('clutch', 1, 12.8, [70, -36], 9.2, ALLOY, 6, 3.4, '#5E636A'));
  add({...roundCover('genR', 1, 12.8, [91.6, -37], 6.4, matte('#1D1F22', '#2E3035', '#50545B'), 4, 2), bias: 1.4});
  add(roundCover('genL', -1, 12.8, [84, -37], 10, ALLOY, 6, 3.6, '#5E636A'));
  add({...m, id: 'sprCover', bias: 1.6, mesh: prism([[54, -47], [66, -48], [68, -34], [62, -27], [54.6, -30]], -12.8, -15, 0.8), mat: matte('#1A1B1E', '#2B2D31', '#4A4E55'), edge: 0.5, marks: boltsX(-15.1, [[57.4, -44], [64.6, -44.4], [58.6, -31]], 0.65, FIN)});
  add({...m, id: 'bash', bias: 3, mesh: prism([[58, -24.6], [62, -18.4], [90, -18.4], [99.6, -23.4], [103.4, -32.6], [100.4, -33.6], [95, -25.4], [62, -25.4]], -9.4, 9.4, 0), mat: matte('#151618', '#232528', '#454950'), edge: 0.7, marks: [-5, 0, 5].map((x) => ({pts: [[x, -30.6, 102.5], [x, -22.4, 98.4]] as P3[], n: [0, 0.5, 1] as P3, open: true, c: '#060607', w: 1}))});
  // exhaust: black header round the right of the downtube, short upswept megaphone with a slotted heat shield
  add({...m, id: 'header', bias: 5, mesh: pipe3([[3, -66, 93], [5, -63, 101], [7, -52, 105.6], [8.6, -38, 104.6], [10.4, -27, 99], [12.6, -21.8, 84], [14.6, -21.6, 66], [16.2, -24.6, 51]], 1.95, 5, 12), mat: BLACKPIPE, edge: 0.6, marks: [{pts: ring3([4, -64.6, 97], [0.1, 0.4, 0.8], 2.4, 14), c: '#8C9095', w: 0.5}]});
  const CA: P3 = [16.6, -25.6, 52], CB: P3 = [16.6, -48, -13.4];
  add(canAlong('can', CA, CB, [[-4, 2.2], [0, 3], [10, 4.3], [38, 5.4], [62, 5.9], [66.4, 5.3], [68.4, 4.2]], BLACKPIPE, 'rear', {bias: 11, at: [44, -40, 16], marks: (pt, ax) => [...canOutlet(pt, ax, 68.5, 4.1), {pts: ring3(pt(61, 0, 0), ax, 6.05, 24), round: true, c: '#6A6F77', w: 0.5}]}));
  {
    const ax: P3 = [0, (CB[1] - CA[1]) / 68.86, (CB[2] - CA[2]) / 68.86];
    const upv: P3 = [0, -ax[2], ax[1]];
    const sp = (u: number, ang: number, R: number): P3 => { const t = (ang * Math.PI) / 180; return [CA[0] + R * Math.cos(t), CA[1] + ax[1] * u - upv[1] * R * Math.sin(t), CA[2] + ax[2] * u - upv[2] * R * Math.sin(t)]; };
    const Rs = (u: number) => 4.3 + ((u - 10) / 28) * 1.1 + 0.9;
    const rows = [12, 20, 28, 36, 44].map((u) => [-52, -30, -10, 10, 30, 52].map((a) => sp(u, a, Rs(u))));
    add({seg: 'rear', id: 'shield', bias: 13, at: [48, -40, 16], mesh: gridMesh(rows, false, false, true), mat: matte('#202226', '#34373C', '#6A6F77'), edge: 0.5, marks: [18, 24, 30, 36].map((u): Mark => ({pts: [sp(u, -24, Rs(u) + 0.1), sp(u + 4, 16, Rs(u + 4) + 0.1)], n: [1, 0, 0], open: true, c: '#060607', w: 1})).concat(boltsX(CA[0] + 5.5, [[sp(14, 0, 1)[2], sp(14, 0, 1)[1]], [sp(42, 0, 1)[2], sp(42, 0, 1)[1]]], 0.55))});
  }
  add({seg: 'rear', id: 'canStrap', bias: 6, mesh: pipe3([[15.6, -43, 6], [13.4, -52, 12]], 0.9, 1, 8), mat: SATIN, edge: 0.4});
  // tank: gloss black, yellow shoulder panel, rubber knee pad, bright filler cap
  const yel: [number, number][] = [[60, -84.6], [61, -88.4], [66, -92], [76, -94.6], [88, -95.6], [98, -95], [103, -93], [105.4, -90.2], [98, -91.4], [86, -91.4], [74, -89.4], [66, -87.4]];
  const knee: [number, number][] = [[63, -83], [69, -85], [76, -85.4], [82, -84], [81.4, -78.6], [74, -77.6], [67, -78], [63.4, -79.4]];
  add({...m, id: 'tank', mesh: loft(CB350_TANK, 4, 40), mat: PAINT, edge: 0.95, at: [0, -86, 84], bias: 3, marks: ([1, -1] as const).flatMap((s): Mark[] => [
    {pts: flank(CB350_TANK, yel, s), n: [s, -0.5, 0], round: true, fill: YEL, c: '#8A6A10', w: 0.4},
    {pts: flank(CB350_TANK, knee, s, 0.4), n: [s, 0, 0], round: true, fill: '#1B1C1F', c: '#08090A', w: 0.5},
    ...[-83.4, -81.6, -79.8].map((y): Mark => ({pts: flank(CB350_TANK, [[66, y], [73, y - 0.6], [80, y]], s, 0.5), n: [s, 0, 0], open: true, c: '#4A4E55', w: 0.4})),
    {pts: flank(CB350_TANK, [[60, -79.6], [72, -76.6], [90, -75.4], [106, -76.4]], s, 0.1), n: [s, 0, 0], open: true, round: true, c: '#050506', w: 0.5},
  ])});
  add({...m, id: 'tankCap', at: [0, -100, 90], bias: 14, mesh: lathe([0, -99, 90], [0, -1, 0.06], [[0, 3.8], [0.9, 3.6], [1.3, 2.6], [1.4, 0.2]], 22), mat: CHROME, edge: 0.5, marks: [{pts: ring3([0, -100.5, 90.1], [0, -1, 0.06], 1.5, 12), n: [0, -1, 0], round: true, fill: '#3B3F45', c: INK, w: 0.3}]});
  // side covers with the yellow line
  const cover: [number, number][] = [[24, -70.8], [59, -73], [61.6, -70.4], [60, -58.4], [55.6, -55], [33, -55], [25.6, -59], [22.6, -65.4]];
  add(...pair({...m, id: 'cover', bias: 8, mesh: prism(cover, 7, 13.4, 1.6), mat: PAINT, edge: 0.8, marks: [{pts: [[13.5, -67.6, 30], [13.5, -69.4, 55.6], [13.5, -59, 54.4], [13.5, -59, 34.4], [13.5, -62.4, 29.6]], n: [1, 0, 0], c: YEL, w: 0.9}, ...boltsX(13.5, [[27, -62], [58, -64]], 0.6)]}));
  add(...pegs('peg', [54, -36], 13, 24, 'mid'));
  add(...pair({...m, id: 'pegPlate', bias: 10, mesh: prism([[51, -45], [60, -46], [61, -38], [56.4, -33], [51.4, -34]], 12, 14, 0.5), mat: matte('#1D1F22', '#2E3035', '#50545B'), edge: 0.5}));
  add({...m, id: 'pedal', bias: 12, mesh: pipe3([[14.6, -34, 57], [15.4, -30.4, 63], [16, -29.4, 68.4], [19, -29.4, 69.6]], 0.9, 4, 8), mat: IRON, edge: 0.45});
  add({...m, id: 'shift', bias: 12, mesh: pipe3([[-14.6, -34, 58], [-15.4, -32, 66], [-16, -32, 72], [-19, -32, 73]], 0.9, 4, 8), mat: IRON, edge: 0.45});
  add({...m, id: 'stand', bias: 6, mesh: pipe3([[-11, -24, 64], [-13, -20, 48], [-14, -18.6, 40]], 1, 2, 8), mat: SATIN, edge: 0.45});

  // ================================================================= rear end
  const r: {seg: Seg} = {seg: 'rear'};
  add(...wheelParts({id: 'rw', z: 0, r: RR, hw: 8.2, rim: 21.6, seg: 'rear', spokes: 'ten', tread: 'block', rimMat, spokeMat, disc: {side: 1, r: 12, x: 9}, caliper: {mat: matte('#1B1C1F', '#303236', '#5A5E66'), at: 35}, hubR: 5}));
  add({...r, id: 'inner', mesh: loft([{z: -6, t: -80, b: -68, w: 8.6, n: 4}, {z: 10, t: -79, b: -64, w: 9.4, n: 4}, {z: 30, t: -78, b: -50, w: 9.4, n: 4}, {z: 50, t: -78, b: -44, w: 9, n: 4}], 2, 20), mat: flat('#0F1012'), edge: 0.5, bias: -10});
  // v4: undertray over the tyre and the battery box behind the side covers
  add(arcFender({id: 'undertray', axle: [0, -RR, 0], R: RR + 6.2, a0: 24, a1: 112, w: 9, mat: matte('#0E0F11', '#1A1B1E', '#34373D'), seg: 'rear', bias: -4}));
  add({...r, id: 'battery', bias: 0.6, mesh: box([-8.6, -56, 32], [8.6, -45.6, 52]), mat: matte('#17181B', '#282A2E', '#565A61'), edge: 0.5});
  add(arcFender({id: 'hugger', axle: [0, -RR, 0], R: RR + 1.4, a0: 52, a1: 128, w: 9, mat: PAINT, seg: 'rear', bias: 1}));
  add(...swingarm({poly: [[54, -45.2], [1, -34.9], [-3, -31.5], [1.5, -29.3], [53, -39]], x0: 9.8, x1: 12.6, mat: matte('#1D1F22', '#30333A', '#5A5F66'), RR, front: [60, -38], guard: [[6, -44.6], [44, -50.2], [45, -47], [7, -41.4]]}));
  add(...coilShock('shock', [13.6, -72, 18], [13.6, -40, 6], 'rear', CHROME, 2.7, 9).flatMap(pair));
  add(...pair({...r, id: 'rail', bias: 2, mesh: pipe3([[10.6, -66, 54], [11.6, -74, 24], [10.4, -78.4, -6]], 1.3, 3, 8), mat: SATIN, edge: 0.5}));
  add(...pair({...r, id: 'pilHang', bias: 6, mesh: pipe3([[11.4, -66, 30], [12.6, -50, 18], [13, -43, 15]], 1.1, 2, 8), mat: SATIN, edge: 0.45}));
  add(...pegs('pilPeg', [13, -43], 13, 20.4, 'rear', 8));
  const ribs: Mark[] = [50, 44, 38, 32, 26, 20, 14, 8, 2, -4].map((z) => { const t = z < 44 ? -83.3 - (44 - z) * 0.085 : -83.6; return {pts: [-10, -5, 0, 5, 10].map((x) => [x, t - 0.5 + Math.abs(x) * Math.abs(x) * 0.012, z] as P3), n: [0, -1, 0] as P3, open: true, round: true, c: '#3A3C41', w: 0.55}; });
  add({...r, id: 'seat', bias: 4, mesh: loft(SEATS, 4, 30), mat: SEAT, edge: 0.95, marks: [...ribs, ...([1, -1] as const).map((s): Mark => ({pts: [[-8, -82], [6, -81], [20, -80.2], [36, -79.4], [52, -79.4]].map(([z, y]) => [s * (loftX(SEATS, z, y) + 0.2), y, z] as P3), n: [s, -0.4, 0], open: true, round: true, c: '#55585F', w: 0.45, dash: '1.2 0.9'}))]});

  // ================================================================= tail (in front of the rider, seen from behind)
  const t: {seg: Seg} = {seg: 'near'};
  add({...t, id: 'grab', bias: 3, mesh: pipe3([[11.4, -75, 18], [12, -79.6, -6], [9.4, -82.6, -13.6], [0, -83.4, -16], [-9.4, -82.6, -13.6], [-12, -79.6, -6], [-11.4, -75, 18]], 1.05, 4, 8), mat: gloss('#141517', '#25272B', '#565B63', '#8A9098'), edge: 0.5, at: [0, -82, -12]});
  const fen: [number, number, number][] = [[-2, -78.4, 7.6], [-10, -77.6, 7.6], [-18, -75.6, 7.2], [-25, -71.4, 6.4], [-30.6, -65.4, 5.4], [-34.4, -58.6, 4.4]];
  add({...t, id: 'fender', bias: 2, mat: PAINT, edge: 0.8, mesh: gridMesh(fen.map(([z, y, w]) => Array.from({length: 14}, (_, j) => { const a = (j / 14) * Math.PI * 2; const c = Math.cos(a); return [w * c, y + (Math.sin(a) < 0 ? 0 : 1.4) + 2 * c * c, z] as P3; })))});
  add({...t, id: 'tail', bias: 3, mesh: loft([{z: -14, t: -81.6, b: -76.6, w: 6.4, n: 3.4}, {z: -9, t: -82, b: -76, w: 8, n: 3.2}, {z: 0, t: -81, b: -75.6, w: 9, n: 3}], 2, 24), mat: PAINT, edge: 0.7, marks: [
    {pts: ring3([0, -79.1, -14.2], [0, 0, -1], 1, 20).map((p): P3 => [p[0] * 4.8, -79.1 + (p[1] + 79.1) * 2.1, p[2]]), n: [0, 0, -1], round: true, fill: brake ? '#FF2A1F' : '#8E1712', c: INK, w: 0.5},
    {pts: [[-3.4, -79.3, -14.3], [3.4, -79.3, -14.3]], n: [0, 0, -1], open: true, c: brake ? '#FFD2CA' : '#D0544A', w: 0.7},
  ]});
  add(...[1, -1].flatMap((s) => bulletInd('rind' + s, [s * 5, -70.4, -27.4], [s * 14.6, -70.6, -28.4], (s > 0 ? 'right' : 'left') === indicator, 'near').map((p) => ({...p, bias: (p.bias ?? 0) + 4}))));
  add(...blankPlate([0, -61.4, -35.2], 20, 13.4, 5.4));
  return P;
};
