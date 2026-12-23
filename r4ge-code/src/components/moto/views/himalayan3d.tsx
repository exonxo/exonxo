import type {P3} from '../../signals/cam';
import {INK} from '../ink';
import {box, gridMesh, lathe, loft, pipe3, prism, Sec} from './mesh';
import {flat, gloss, Mark, Mat, matte, metal, Part, ring3, Seg} from './Model';
import {BLACK_PLASTIC, controlParts, IRON, mirrorHead, pair, SATIN, wheelParts} from './parts';
import {ALLOY, arcFender, blankPlate, boltsX, bulletInd, canAlong, canOutlet, CHROME, coilShock, crankcase, flank, forkOf, pegs, roundCover, roundLamp, seatStitch, swingarm, teleFork} from './kit';
import type {BikeLights} from './ronin3d';

/**
 * The Creator's tall adventure single as a solid, in his black: same numbers as the side view (bikes/Himalayan.tsx,
 * x there = z here). 21" front / 17" rear wire wheels on knobbly tyres, upside-down fork, high front blade plus a
 * low hugger, round LED lamp in a nacelle with a smoked rally screen and one round display, tall tank inside
 * tubular guards, radiator, stepped seat, tubular rear rack, fat angular silencer on the right, alloy bash plate.
 * Blank plate.
 */
const RR = 32.8, FR = 34.8, WB = 151;
const {fp, axis, up} = forkOf(WB, FR, 27);
export const HIMALAYAN_AXIS = axis;

const PAINT: Mat = gloss('#101113', '#1B1C1F', '#5C6068');
const PANEL: Mat = matte('#1E1F22', '#3A3C41', '#5C6068');
const SEAT: Mat = matte('#111214', '#1D1E21', '#34363B');
const GUARD: Mat = matte('#141517', '#26282C', '#4E5158');
const CAN: Mat = metal('#1C1D20', '#3A3C40', '#7E848B');

export const HIMALAYAN_TANK: Sec[] = [
  {z: 61.6, t: -86, b: -79, w: 6}, {z: 66, t: -93, b: -78, w: 10.6}, {z: 72, t: -102, b: -77.4, w: 14.6, mid: 0.6}, {z: 82, t: -105, b: -76.8, w: 17.4, mid: 0.6},
  {z: 94, t: -105.2, b: -76.6, w: 17.8, mid: 0.58}, {z: 103, t: -104, b: -77, w: 16, mid: 0.56}, {z: 108, t: -99, b: -78, w: 12}, {z: 110.4, t: -92, b: -80, w: 6.4},
];
const RIDER: Sec[] = [{z: 22, t: -84.6, b: -79.6, w: 9.6, n: 3}, {z: 28, t: -83, b: -77.6, w: 13, n: 3}, {z: 44, t: -82, b: -77, w: 14, n: 3}, {z: 58, t: -83.6, b: -77.4, w: 11.4, n: 3}, {z: 66.4, t: -85.4, b: -79.4, w: 6.6, n: 3}];
const PILLION: Sec[] = [{z: -4.4, t: -90.4, b: -86, w: 8, n: 3.2}, {z: 0, t: -91.8, b: -85.4, w: 10.6, n: 3.2}, {z: 12, t: -91.8, b: -84.6, w: 11.6, n: 3.2}, {z: 21, t: -91.4, b: -83.6, w: 11.4, n: 3.2}, {z: 25, t: -88, b: -82, w: 9.6, n: 3}];

export const himalayanParts = ({brake = false, headlight = true, indicator = null}: BikeLights = {}): Part[] => {
  const P: Part[] = [];
  const add = (...p: Part[]) => P.push(...p);
  const rimMat = matte('#17181A', '#2A2C30', '#55595F'), spokeMat = metal('#4A4E54', '#9EA3A9', '#E4E7EB');
  const cal = matte('#1B1C1F', '#303236', '#5A5E66');

  // ================================================================= front end (steers)
  add(...wheelParts({id: 'fw', z: WB, r: FR, hw: 4.5, rim: 28, seg: 'front', steer: true, spokes: 'wire', wire: '#B9BDC3', tread: 'knobby', rimMat, spokeMat, disc: {side: 1, r: 16, x: 5.6}, caliper: {mat: cal, at: 150}, hubR: 4.4}));
  const f: {seg: Seg; steer: boolean} = {seg: 'front', steer: true};
  // upside-down: bright inner tubes on the axle, fat black outers in the yokes
  add(...teleFork({fp, up, x: 9.6, lower: [4, 43, 2.1], lowerMat: CHROME, upper: [40, 88, 3.1], upperMat: gloss('#101113', '#1A1B1E', '#3E4148', '#8A9098'), yokes: [64, 86]}));
  add(...pair({...f, id: 'axleClamp', unsprung: true, bias: 1, mesh: pipe3([fp(-2.6, 0.4, 9.6), fp(10, 0.4, 9.6)], [3.2, 2.8], 1, 12), mat: SATIN, edge: 0.55}));
  add(...pair({...f, id: 'forkGuard', unsprung: true, bias: 2, mesh: prism([[fp(8, 3)[2], fp(8, 3)[1]], [fp(36, 3.4)[2], fp(36, 3.4)[1]], [fp(36, 1)[2], fp(36, 1)[1]], [fp(8, 0.6)[2], fp(8, 0.6)[1]]], 11.6, 12.4, 0.2), mat: BLACK_PLASTIC, edge: 0.4}));
  add(arcFender({id: 'hugger', axle: [0, -FR, WB], R: FR + 1.8, a0: 50, a1: 150, w: 5.6, mat: matte('#101113', '#1D1F22', '#3A3D43'), seg: 'front', steer: true, unsprung: true, bias: 6}));
  const BLADE: Sec[] = [{z: 123, t: -85.4, b: -83.4, w: 5.4, n: 2.6}, {z: 130, t: -86.6, b: -81.4, w: 8, n: 2.6}, {z: 146, t: -86.6, b: -81.4, w: 8.6, n: 2.6}, {z: 160, t: -84.6, b: -81, w: 7, n: 2.6}, {z: 171, t: -82, b: -80.2, w: 3.4, n: 2.6}];
  add({...f, id: 'blade', bias: 7, mesh: loft(BLADE, 3, 22), mat: gloss('#141517', '#26272B', '#5C6068'), edge: 0.85, at: [0, -86, 148], marks: [{pts: [[0, -86.8, 134], [0, -86.4, 158]], n: [0, -1, 0], open: true, c: '#5C6068', w: 0.6}]});
  const hl: P3 = [0, -103, 136.5];
  const NAC: Sec[] = [{z: 121, t: -110, b: -95, w: 7, n: 2.6}, {z: 126, t: -112.6, b: -93.4, w: 9.6, n: 2.6}, {z: 132, t: -113.6, b: -93, w: 10.4, n: 2.4}, {z: 138, t: -112, b: -94, w: 9.6, n: 2.2}];
  add({...f, id: 'nacelle', bias: 2, mesh: loft(NAC, 3, 28), mat: PAINT, edge: 0.95, at: [0, -104, 130]});
  add(...roundLamp({c: hl, r: 8.4, depth: 6, bucket: PAINT, ring: '#2A2E35', on: headlight, style: 'halo'}));
  add(...[1, -1].flatMap((s) => bulletInd('find' + s, [s * 9, -92, 130], [s * 16.6, -91.6, 130], (s > 0 ? 'right' : 'left') === indicator, 'front', true)));
  // smoked rally screen
  const scr = (v: number, x: number): P3 => [x * (1 - v * 0.22), -111 - v * 16.6, 133.6 - v * 5.2 - Math.abs(x) * Math.abs(x) * 0.03];
  add({...f, id: 'screen', bias: 15, at: [0, -120, 134], mesh: gridMesh([0, 0.34, 0.68, 1].map((v) => [-11, -7, -3, 3, 7, 11].map((x) => scr(v, x))), false, false, true), mat: flat('#55606C', 0.55), edge: 0.8, marks: [{pts: [scr(0.2, -8), scr(0.86, -7)], open: true, c: '#FFFFFF', w: 0.7, o: 0.7}]});
  add(...pair({...f, id: 'screenStay', mesh: pipe3([[8, -112, 131], [9.4, -118, 131.4]], 0.6, 1, 6), mat: SATIN, edge: 0.3}));
  // one round display behind the screen
  const pc: P3 = [0, -117, 121.6], pn: P3 = [0, -0.5, -1];
  add({...f, id: 'pod', bias: 3, mesh: lathe(pc, [0, 0.5, 1], [[0, 5.6], [0.6, 6], [2.6, 5.8], [5, 3.8], [5.4, 0.2]], 26), mat: SATIN, edge: 0.6, marks: [
    {pts: ring3([pc[0], pc[1] - 0.1, pc[2] - 0.2], pn, 5, 24), n: pn, round: true, fill: '#0C0D0F', c: INK, w: 0.4},
    {pts: ring3([pc[0], pc[1] - 0.12, pc[2] - 0.24], pn, 4.2, 18, 140, 320), n: pn, open: true, round: true, c: '#3BC7F0', w: 0.6},
    {pts: [[pc[0] - 1.6, pc[1] + 0.2, pc[2] - 0.4], [pc[0] + 1.6, pc[1] + 0.2, pc[2] - 0.4]], n: pn, open: true, c: '#F3EFE6', w: 1},
  ]});
  // wide bar on tall risers, controls, mirrors
  const barPts: P3[] = [[-35, -116.6, 100], [-25, -119.4, 103.6], [-11, -118, 107.6], [11, -118, 107.6], [25, -119.4, 103.6], [35, -116.6, 100]];
  add({...f, id: 'bar', mesh: pipe3(barPts, 1.3, 4, 10), mat: SATIN, edge: 0.55, at: [0, -118, 105]});
  add(...pair({...f, id: 'riser', mesh: pipe3([fp(86, -1, 5), [5, -117.2, 107.6]], 1.8, 1, 10), mat: SATIN, edge: 0.5}));
  add({...f, id: 'barClamp', bias: 1, mesh: box([-7, -120, 105.8], [7, -118.2, 109.2]), mat: SATIN, edge: 0.45});
  const lev = metal('#26282C', '#4A4E55', '#A3A9B1');
  add(...controlParts('cR', [34.4, -116.4, 99.8], [44.6, -115.6, 98.4], 'front', lev, {reservoir: true}));
  add(...controlParts('cL', [-34.4, -116.4, 99.8], [-44.6, -115.6, 98.4], 'front', lev, {}));
  add(...([1, -1] as const).flatMap((s): Part[] => [{...f, id: 'mStalk' + s, mesh: pipe3([[s * 31, -118, 101.6], [s * 33, -128, 100.6], [s * 36.4, -136, 99]], 0.75, 4, 8), mat: SATIN, edge: 0.45}, mirrorHead('m' + s, [s * 38, -139.6, 98.4], 6.6, 4.4, matte('#101113', '#1D1F22', '#3A3D43'), 'front', true, 3.2)]));
  add({...f, id: 'hoseR', edge: 0.3, mat: BLACK_PLASTIC, mesh: pipe3([[29, -118, 104], [18, -114, 114], fp(74, 6, 12), fp(40, 5, 12.6), fp(14, 0, 11.6)], 0.6, 4, 6), at: fp(50, 7, 12)});
  add({...f, id: 'cableL', edge: 0.3, mat: BLACK_PLASTIC, mesh: pipe3([[-29, -118, 104], [-18, -112, 113], [-10, -100, 116], [-7, -90, 113]], 0.55, 4, 6)});

  // ================================================================= frame, tank, engine
  const m: {seg: Seg} = {seg: 'mid'};
  add({...m, id: 'core', mesh: loft([{z: 48, t: -80, b: -44, w: 7, n: 4}, {z: 62, t: -78, b: -40, w: 8, n: 4}, {z: 86, t: -78, b: -44, w: 8, n: 4}, {z: 100, t: -78, b: -52, w: 6.4, n: 4}], 2, 20), mat: flat('#0E0F11'), edge: 0.4, bias: -14});
  add(...pair({...m, id: 'spar', bias: 2, mesh: pipe3([[9, -80, 72], [10.6, -70, 60], [11, -56, 52], [10.6, -46, 49]], 1.9, 3, 10), mat: SATIN, edge: 0.55}));
  // v4: the middle is packed like the real machine (same numbers as the side view): undertray over the rear tyre,
  // airbox and battery box under the seat, shock reservoir, linkage, throttle body, starter, downtubes, hoses, loom
  const dark = matte('#131417', '#202226', '#3A3D43');
  add(arcFender({id: 'undertray', axle: [0, -RR, 0], R: RR + 6.6, a0: 28, a1: 118, w: 9.2, mat: matte('#0E0F11', '#1A1B1E', '#34373D'), seg: 'rear', bias: -4}));
  add({seg: 'rear', id: 'airbox', bias: 1, mesh: prism([[27, -79.4], [60, -77.4], [57.6, -59], [52.6, -54.4], [36, -55], [29.4, -60.4]], -9.8, 9.8, 1.2), mat: matte('#141518', '#24262A', '#474B52'), edge: 0.6, marks: ([1, -1] as const).flatMap((s) => [-72, -68.4, -64.8, -61.2].flatMap((y): Mark[] => [
    {pts: [[s * 9.9, y, 30], [s * 9.9, y + 0.8, 44]], n: [s, 0, 0], open: true, c: '#08090A', w: 1},
    {pts: [[s * 9.9, y + 0.8, 30], [s * 9.9, y + 1.6, 44]], n: [s, 0, 0], open: true, c: '#3A3D43', w: 0.35},
  ]))});
  add({seg: 'rear', id: 'battery', bias: 0.6, mesh: box([-8.6, -56, 31], [8.6, -46, 46]), mat: matte('#17181B', '#282A2E', '#565A61'), edge: 0.5, marks: ([1, -1] as const).map((s): Mark => ({pts: [[s * 8.7, -56, 37.6], [s * 8.7, -46, 37.2]], n: [s, 0, 0], open: true, c: '#3E4147', w: 1.2}))});
  add({seg: 'rear', id: 'shockRes', bias: 3, mesh: pipe3([[8.6, -62, 41], [8.6, -52, 42.4]], 1.8, 1, 10), mat: metal('#26282C', '#4A4E55', '#A3A9B1'), edge: 0.45, marks: [{pts: ring3([8.6, -61.6, 41], [0, 1, 0.14], 1.9, 12), round: true, c: '#B5892E', w: 0.8}]});
  add(...pair({seg: 'rear', id: 'linkage', bias: 2, mesh: prism([[43, -48.8], [47, -50], [49.8, -47.2], [49.4, -43.4], [46, -41.6], [43, -44]], 3.4, 4.4, 0.3), mat: IRON, edge: 0.45}));
  add({...m, id: 'throttle', bias: 0.5, mesh: box([-4, -71.6, 59], [4, -62.6, 75.6]), mat: matte('#1A1B1E', '#383B41', '#7A7F87'), edge: 0.5, marks: ([1, -1] as const).flatMap((s): Mark[] => [
    {pts: ring3([s * 4.1, -67, 71.6], [s, 0, 0], 1.7, 12), n: [s, 0, 0], round: true, fill: '#111214', c: INK, w: 0.3},
    {pts: [[s * 4.1, -70.4, 61], [s * 4.1, -64.2, 61]], n: [s, 0, 0], open: true, c: '#8C9095', w: 0.7},
    {pts: [[s * 4.1, -70, 66.6], [s * 4.1, -64.2, 66.6]], n: [s, 0, 0], open: true, c: '#8C9095', w: 0.7},
  ])});
  add({...m, id: 'starter', bias: 0.5, mesh: pipe3([[-9.6, -57.6, 66], [9.6, -57.6, 66]], 3.3, 1, 14), mat: matte('#1A1B1E', '#2E3035', '#5E636A'), edge: 0.5});
  add(...pair({...m, id: 'downtube', bias: 1, mesh: pipe3([[4.5, -87, 107], [6, -62, 102.6], [8, -36, 101], [9, -28, 97]], 1.6, 3, 8), mat: SATIN, edge: 0.5}));
  add({...m, id: 'bottle', bias: 2.5, mesh: box([9, -62, 93], [11.2, -51, 98.4]), mat: matte('#2A2E33', '#3B4046', '#8A9098'), edge: 0.4});
  add({...m, id: 'hoseLow', bias: 3, mesh: pipe3([[8, -42, 102], [9.4, -37.4, 98], [9.6, -36.4, 93]], 1.3, 3, 8), mat: BLACK_PLASTIC, edge: 0.4});
  add({...m, id: 'loom', bias: 4, mesh: pipe3([[9.4, -79, 96], [10.2, -78, 78], [11.6, -75.4, 66], [12, -64, 55.6]], 0.55, 3, 6), mat: dark, edge: 0.3});
  add({...m, id: 'rearRes', bias: 9, mesh: box([12.2, -64.6, 52.6], [14, -60, 56.2]), mat: matte('#33373D', '#4A4F56', '#C9CDD2'), edge: 0.35});
  add({...m, id: 'horn', bias: 1, mesh: lathe([0, -84, 104], [0, 0.2, 1], [[0, 3.2], [1.2, 3.4], [2, 2.2], [2.2, 0.2]], 16), mat: dark, edge: 0.4});
  // liquid-cooled single: cylinder canted forward, head with bolts
  const cyl = (u: number, v: number): [number, number] => [82 + u * Math.cos(0.21) - v * Math.sin(0.21), -46 + u * Math.sin(0.21) + v * Math.cos(0.21)];
  add({...m, id: 'cyl', bias: 0, mesh: prism([cyl(-10, 0), cyl(-10, -17), cyl(10, -17), cyl(10, 0)], -8.6, 8.6, 0.6), mat: matte('#202125', '#45484E', '#6A6F77'), edge: 0.6, marks: [-5, -10].flatMap((v): Mark[] => ([1, -1] as const).map((s) => ({pts: [[s * 8.7, cyl(-9, v)[1], cyl(-9, v)[0]], [s * 8.7, cyl(9, v)[1], cyl(9, v)[0]]] as P3[], n: [s, 0, 0] as P3, open: true, c: '#5C6067', w: 0.6})))});
  add({...m, id: 'head', bias: 1, mesh: prism([cyl(-11, -16), cyl(-11.4, -21.4), cyl(-7, -24), cyl(7, -24), cyl(11.4, -21.4), cyl(11, -16)], -9.4, 9.4, 1), mat: matte('#17181B', '#3A3C42', '#5E636A'), edge: 0.6, marks: ([1, -1] as const).flatMap((s) => boltsX(s * 9.5, [-7, -2.4, 2.4, 7].map((u) => cyl(u, -20)), 0.6, '#8C9095'))});
  const caseP: [number, number][] = [[57, -36], [58, -50], [62, -53.6], [70, -54.6], [76, -52.6], [96, -50], [102, -45], [103.4, -36], [101, -28], [90, -25], [68, -25], [60, -28]];
  add(...crankcase(caseP, 11, matte('#1F2124', '#3A3C42', '#565A61'), matte('#222427', '#3A3C42', '#5A5E66'), [[60.6, -31], [60.6, -47], [88, -27.6], [100, -40], [80, -51]]));
  add(roundCover('clutch', 1, 12.8, [76, -38], 8.4, matte('#17181B', '#33353A', '#5E636A'), 6, 3.2, '#8C9095'));
  add(roundCover('genL', -1, 12.8, [80, -38], 9.6, matte('#17181B', '#33353A', '#5E636A'), 6, 3.4, '#8C9095'));
  add({...m, id: 'sprCover', bias: 1.6, mesh: prism([[60, -48], [65, -50], [68, -46], [68, -36], [65, -31], [61, -32], [58.6, -38]], -12.8, -15, 0.8), mat: matte('#141517', '#27292D', '#4A4E55'), edge: 0.5});
  // radiator with side shrouds and hose
  const fins: Mark[] = [-72, -68, -64, -60, -56, -52, -48, -44].map((y) => ({pts: [[-10.6, y, 109.5], [10.6, y, 109.5]] as P3[], n: [0, 0, 1] as P3, open: true, c: '#383A40', w: 0.6}));
  add({...m, id: 'radiator', bias: 2, mesh: box([-11.4, -76, 104], [11.4, -40, 109.4]), mat: matte('#141517', '#202125', '#3A3C42'), edge: 0.6, marks: [...fins, {pts: [[-10.8, -75.2, 109.5], [10.8, -75.2, 109.5], [10.8, -40.8, 109.5], [-10.8, -40.8, 109.5]], n: [0, 0, 1], c: '#4A4E55', w: 0.5}]});
  add(...pair({...m, id: 'radShroud', bias: 6, mesh: prism([[99, -76], [107, -76.4], [109.6, -73], [108.6, -42], [105, -39], [100.6, -39.4], [98, -58]], 11.4, 13, 0.5), mat: BLACK_PLASTIC, edge: 0.55, marks: [-70, -62, -54, -46].map((y): Mark => ({pts: [[13.1, y, 100.4], [13.1, y - 0.4, 107.4]], n: [1, 0, 0], open: true, c: '#383A40', w: 0.7}))}));
  add({...m, id: 'hose', bias: 3, mesh: pipe3([[6, -66, 90], [9, -71, 97], [10, -66, 103]], 1.2, 3, 8), mat: BLACK_PLASTIC, edge: 0.4});
  add({...m, id: 'bash', bias: 3, mesh: prism([[56, -25.6], [58, -22.6], [100, -22.4], [106, -24], [107.4, -29], [106, -31.4], [100, -27.2], [58, -27.6]], -10.4, 10.4, 0), mat: ALLOY, edge: 0.7, marks: [-5, 0, 5].map((x) => ({pts: [[x, -29.6, 107], [x, -24, 104.6]] as P3[], n: [0, 0.4, 1] as P3, open: true, c: '#4A4E55', w: 1}))});
  // exhaust: header under the engine into the fat angular silencer on the right
  add({...m, id: 'header', bias: 5, mesh: pipe3([[3, -60, 96], [6, -56, 102], [9, -42, 103.6], [11, -30, 99], [13, -26.2, 86], [14.6, -26, 66], [16.4, -30.6, 46]], 1.9, 5, 12), mat: metal('#17181B', '#2E3034', '#62666D'), edge: 0.6});
  add(canAlong('can', [17.2, -31.4, 45.6], [17.2, -50.6, 2.4], [[-3, 2.4], [0, 3.6], [5, 5.6], [36, 6.6], [43.6, 6.6], [46.4, 5.6], [47.2, 4.4]], CAN, 'rear', {bias: 11, at: [44, -42, 22], marks: (pt, ax) => [...canOutlet(pt, ax, 47.3, 3), {pts: ring3(pt(41, 0, 0), ax, 6.7, 24), round: true, c: '#141517', w: 1.6}, {pts: [pt(8, 20, 6.4), pt(36, 20, 6.9)], open: true, c: '#FFFFFF', w: 0.5, o: 0.6}]}));
  // tall tank: black top, dark grey skirt, cap
  const skirt: [number, number][] = [[62.6, -80.6], [66, -86], [74, -89], [86, -89.4], [109, -89], [109.6, -82], [108, -78], [96, -77], [80, -77.4], [66, -78.6]];
  add({...m, id: 'tank', mesh: loft(HIMALAYAN_TANK, 4, 40), mat: PAINT, edge: 0.95, at: [0, -92, 86], bias: 3, marks: ([1, -1] as const).flatMap((s): Mark[] => [
    {pts: flank(HIMALAYAN_TANK, skirt, s), n: [s, 0.1, 0], round: true, fill: '#3A3C41', c: '#08090A', w: 0.5},
    {pts: flank(HIMALAYAN_TANK, [[104, -94], [108.4, -94.4], [108.6, -90.4], [104, -89.8]], s, 0.4), n: [s, 0, 0], fill: '#3A3C41', c: INK, w: 0.4},
  ])});
  add({...m, id: 'tankCap', at: [0, -107, 90], bias: 14, mesh: lathe([0, -105, 90], [0, -1, 0.04], [[0, 4], [0.9, 3.8], [1.3, 2.8], [1.4, 0.2]], 22), mat: matte('#17181B', '#34373C', '#5E636A'), edge: 0.5, marks: [{pts: ring3([0, -106.5, 90.1], [0, -1, 0.04], 1.6, 12), n: [0, -1, 0], round: true, fill: '#0C0D0F', c: INK, w: 0.3}]});
  // tubular tank guards
  add(...pair({...m, id: 'guard', bias: 9, mesh: pipe3([[17, -101.4, 96], [18.4, -101, 116], [15, -97.6, 128.4], [15.6, -86, 126], [16.4, -75, 122], [14.4, -70.4, 106]], 1.2, 4, 8), mat: GUARD, edge: 0.5, at: [19, -92, 120]}));
  add(...pair({...m, id: 'guardBar', bias: 9.5, mesh: pipe3([[17.6, -94, 104], [17.4, -94.4, 119.6]], 1, 1, 8), mat: GUARD, edge: 0.4, at: [19.4, -94, 114]}));
  add(...pair({...m, id: 'sidePanel', bias: 8, mesh: prism([[44, -73.6], [64, -76.6], [66.6, -74], [64.6, -66], [60.6, -63.8], [47, -64.4], [43, -68.6]], 8, 13, 1.4), mat: PANEL, edge: 0.7, marks: [{pts: [[13.1, -70, 50], [13.1, -71.4, 60], [13.1, -68, 59.4], [13.1, -67.4, 50.4]], n: [1, 0, 0], fill: '#0C0D0F'}]}));
  add(...pegs('peg', [54, -39], 13, 24, 'mid'));
  add(...pair({...m, id: 'pegPlate', bias: 10, mesh: prism([[51, -48], [59, -49], [60, -41], [56, -36], [51.4, -37]], 12, 14, 0.5), mat: matte('#1D1F22', '#2E3035', '#50545B'), edge: 0.5}));
  add({...m, id: 'pedal', bias: 12, mesh: pipe3([[14.6, -37, 57], [15.4, -33.4, 63], [16, -32.4, 68.4], [19, -32.4, 69.6]], 0.9, 4, 8), mat: IRON, edge: 0.45});
  add({...m, id: 'shift', bias: 12, mesh: pipe3([[-14.6, -37, 58], [-15.4, -35, 66], [-16, -35, 72], [-19, -35, 73]], 0.9, 4, 8), mat: IRON, edge: 0.45});
  add({...m, id: 'stand', bias: 6, mesh: pipe3([[-11, -27, 64], [-13, -22, 48], [-14, -20.6, 40]], 1, 2, 8), mat: SATIN, edge: 0.45});

  // ================================================================= rear end
  const r: {seg: Seg} = {seg: 'rear'};
  add(...wheelParts({id: 'rw', z: 0, r: RR, hw: 7.6, rim: 22.6, seg: 'rear', spokes: 'wire', wire: '#B9BDC3', tread: 'knobby', rimMat, spokeMat, disc: {side: 1, r: 13.4, x: 8.6}, caliper: {mat: cal, at: 35}, hubR: 5}));
  add({...r, id: 'inner', mesh: loft([{z: -6, t: -82, b: -68, w: 8.6, n: 4}, {z: 10, t: -82, b: -64, w: 9.4, n: 4}, {z: 30, t: -79, b: -50, w: 9.4, n: 4}, {z: 50, t: -78, b: -44, w: 9, n: 4}], 2, 20), mat: flat('#0F1012'), edge: 0.5, bias: -10});
  add(arcFender({id: 'rhugger', axle: [0, -RR, 0], R: RR + 1.6, a0: 64, a1: 150, w: 8.4, mat: matte('#101113', '#1D1F22', '#3A3D43'), seg: 'rear', bias: 1}));
  add(...swingarm({poly: [[50, -49.6], [1, -35.8], [-3, -32.2], [1.5, -29.8], [49, -42.6]], x0: 9.6, x1: 12.4, mat: matte('#141517', '#26282C', '#4A4E55'), RR, sprR: 9.4, front: [58, -42], guard: [[6, -45.6], [44, -53.6], [45, -50.4], [7, -42.4]]}));
  add(...coilShock('shock', [0, -72, 52], [0, -46, 46], 'rear', matte('#1D1F22', '#34373C', '#5E636A'), 3, 7));
  add(...pair({...r, id: 'rail', bias: 2, mesh: pipe3([[10.6, -70, 60], [11.6, -79, 24], [10.6, -83, -14]], 1.3, 3, 8), mat: SATIN, edge: 0.5}));
  add(...pair({...r, id: 'pilHang', bias: 6, mesh: pipe3([[11.4, -74, 24], [12.6, -52, 14], [13, -46, 11]], 1.1, 2, 8), mat: SATIN, edge: 0.45}));
  add(...pegs('pilPeg', [10, -46], 13, 20.4, 'rear', 8));
  add({...r, id: 'seat', bias: 4, mesh: loft(RIDER, 4, 30), mat: SEAT, edge: 0.95, marks: seatStitch(RIDER, [[26, -80], [40, -79.4], [60, -80]], '#3A3C41')});

  // ================================================================= tail (in front of the rider, seen from behind)
  const t: {seg: Seg} = {seg: 'near'};
  add({...t, id: 'pillion', bias: 3, mesh: loft(PILLION, 4, 28), mat: SEAT, edge: 0.95, marks: seatStitch(PILLION, [[-2, -87.6], [10, -86.6], [22, -85.6]], '#3A3C41')});
  add({...t, id: 'tail', bias: 2, mesh: loft([{z: -26.4, t: -88.6, b: -82.6, w: 5, n: 3.4}, {z: -22, t: -89, b: -82, w: 8, n: 3.2}, {z: -2, t: -89.6, b: -81.4, w: 10.6, n: 3}, {z: 22, t: -88.6, b: -79.6, w: 11.4, n: 3}], 2, 24), mat: PANEL, edge: 0.7, marks: [
    {pts: [[-4.4, -87.4, -26.5], [4.4, -87.4, -26.5], [4.4, -84, -26.5], [-4.4, -84, -26.5]], n: [0, 0, -1], round: true, fill: brake ? '#FF2A1F' : '#8E1712', c: INK, w: 0.5},
    {pts: [[-3.2, -85.8, -26.6], [3.2, -85.8, -26.6]], n: [0, 0, -1], open: true, c: brake ? '#FFD2CA' : '#D0544A', w: 0.7},
  ]});
  // tubular rack
  add({...t, id: 'rack', bias: 6, at: [0, -97, -8], mesh: pipe3([[10, -86.4, 16], [10.6, -94.8, 8], [10.6, -96.4, -10], [9.6, -97.4, -27], [0, -97.6, -29], [-9.6, -97.4, -27], [-10.6, -96.4, -10], [-10.6, -94.8, 8], [-10, -86.4, 16]], 0.95, 3, 8), mat: GUARD, edge: 0.45});
  for (const z of [-4, -16]) add({...t, id: 'rackBar' + z, bias: 6.5, mesh: pipe3([[-10.4, -96.4, z], [10.4, -96.4, z]], 0.8, 1, 8), mat: GUARD, edge: 0.4});
  add(...pair({...t, id: 'rackStay', bias: 5, mesh: pipe3([[10, -97, -24], [10.4, -88, -21]], 0.8, 1, 8), mat: GUARD, edge: 0.4}));
  const hang: [number, number, number][] = [[-14, -81, 7], [-22, -78.6, 6.6], [-28, -73, 6], [-32, -67, 5.2], [-35.6, -60.6, 4.4]];
  add({...t, id: 'hanger', bias: 2, mat: BLACK_PLASTIC, edge: 0.7, mesh: gridMesh(hang.map(([z, y, w]) => Array.from({length: 12}, (_, j) => { const a = (j / 12) * Math.PI * 2; return [w * Math.cos(a), y + 1.3 * Math.sin(a) + 1.6 * Math.cos(a) * Math.cos(a), z] as P3; })))});
  add(...[1, -1].flatMap((s) => bulletInd('rind' + s, [s * 5, -82.4, -22], [s * 14.6, -82.6, -24], (s > 0 ? 'right' : 'left') === indicator, 'near').map((p) => ({...p, bias: (p.bias ?? 0) + 4}))));
  add(...blankPlate([0, -71, -31.6], 20, 13, 5.8));
  return P;
};
