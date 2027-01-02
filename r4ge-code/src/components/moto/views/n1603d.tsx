import type {P3} from '../../signals/cam';
import {INK} from '../ink';
import {gridMesh, loft, loftZ, pipe3, prism, Sec} from './mesh';
import {flat, gloss, Mark, Mat, matte, metal, Part, ring3, Seg} from './Model';
import {BLACK_PLASTIC, controlParts, IRON, mirrorHead, pair, SATIN, slimIndicator, wheelParts} from './parts';
import {arcFender, blankPlate, boltsX, canAlong, canOutlet, coilShock, crankcase, finnedSingle, flank, forkOf, pegs, roundCover, STEEL, swingarm, teleFork} from './kit';
import type {BikeLights} from './ronin3d';

/**
 * Pulsar N160 (the bike of VIIKAARA's leader) as a solid, after the maker's published numbers (wheelbase 1348 mm, 100/80-17 and
 * 130/70-17, 300 mm front disc, seat 795 mm) and brochure pictures: small wolf face with one round projector low between two
 * slanted LED strips, gold upside-down fork, broad tank with wings that reach the fork, silver frame plate, painted belly
 * pan over an underbelly exhaust, split seat with a high tail. Black with grey accents, yellow daytime strips (client). No maker or model marks; blank plate.
 */
const RR = 30.7, FR = 29.6, WB = 134.8;
const {fp, axis, up} = forkOf(WB, FR, 24.5);
export const N160_AXIS = axis;

const PAINT: Mat = gloss('#17181C', '#2A2D33', '#6B727E', '#DCE3EC');
/** the owner's yellow daytime strips */
const DRL = '#FFC21A';
const GREY = '#8E949E', DARKGREY = '#4A4F59', RED = '#C9281F';
const SEAT: Mat = matte('#121314', '#1F2023', '#33353A');
const GOLD: Mat = metal('#8A6A1E', '#C9A23A', '#F4DE92');
const SILVER: Mat = metal('#6A6F77', '#A9AEB5', '#E2E5E9');

export const N160_TANK: Sec[] = [
  {z: 50, t: -83, b: -78, w: 5}, {z: 56, t: -88, b: -76.6, w: 8.6}, {z: 64, t: -94.4, b: -75, w: 11.6, mid: 0.5}, {z: 74, t: -99.4, b: -74, w: 15.4, mid: 0.48, n: 2.6},
  {z: 84, t: -101.6, b: -73.6, w: 17.8, mid: 0.46, n: 2.8}, {z: 93, t: -101, b: -74, w: 17.6, mid: 0.46, n: 2.8}, {z: 101, t: -97.6, b: -76, w: 14, mid: 0.48, n: 2.6}, {z: 106, t: -93, b: -79, w: 8.6},
];
const HEAD: Sec[] = [
  {z: 104, t: -100, b: -83, w: 11.4, n: 3}, {z: 110, t: -99, b: -78.4, w: 11.8, mid: 0.36, n: 2.8}, {z: 116, t: -96, b: -74.6, w: 10.6, mid: 0.36, n: 2.7}, {z: 121, t: -91.4, b: -73.4, w: 7.8, mid: 0.4, n: 2.6}, {z: 123.4, t: -86.6, b: -75, w: 5, n: 2.6},
];
const SEATS: Sec[] = [
  {z: 13, t: -82.6, b: -77, w: 10.4, n: 3}, {z: 22, t: -80.6, b: -75.4, w: 13, n: 3}, {z: 34, t: -79.6, b: -74.6, w: 13.4, n: 3}, {z: 46, t: -80.6, b: -74.6, w: 10.6, n: 3}, {z: 57, t: -86, b: -77, w: 6, n: 3},
];
const PILLION: Sec[] = [{z: -24, t: -96.4, b: -93, w: 5.4, n: 3}, {z: -16, t: -96.6, b: -90.6, w: 8.6, n: 3}, {z: -2, t: -93.6, b: -87, w: 10.4, n: 3}, {z: 9, t: -90, b: -82.6, w: 10.8, n: 3}, {z: 15, t: -86.4, b: -80, w: 9.8, n: 3}];
const TAIL: Sec[] = [{z: -31, t: -95.4, b: -92, w: 4.6}, {z: -22, t: -94.6, b: -87.6, w: 8.6, n: 2.8}, {z: -6, t: -90.4, b: -80, w: 11.4, n: 2.8}, {z: 12, t: -84, b: -72.4, w: 13, n: 2.8}, {z: 30, t: -78.6, b: -70, w: 12, n: 2.8}, {z: 42, t: -76.4, b: -71.4, w: 9}];

export const n160Parts = ({brake = false, headlight = true, indicator = null}: BikeLights = {}): Part[] => {
  const P: Part[] = [];
  const add = (...p: Part[]) => P.push(...p);
  const rimMat = matte('#17181A', '#2A2C30', '#5F646B'), spokeMat = matte('#1D1F22', '#34373C', '#6A6F77'), cal = matte('#1B1C1F', '#303236', '#5A5E66');
  const FWD: P3 = [0, 0, 1];

  // ================================================================= front end (steers)
  add(...wheelParts({id: 'fw', z: WB, r: FR, hw: 5.2, rim: 21.6, seg: 'front', steer: true, spokes: 'split5', tread: 'road', rimMat, spokeMat, tape: DARKGREY, disc: {side: 1, r: 15, x: 6.4}, caliper: {mat: cal, at: 150}, hubR: 3}));
  const f: {seg: Seg; steer: boolean} = {seg: 'front', steer: true};
  add(...teleFork({fp, up, x: 9.6, lower: [-2.4, 30, 1.55], lowerMat: STEEL, upper: [25, 78, 2.6], upperMat: GOLD, yokes: [56, 76.6]}));
  add(...pair({...f, id: 'forkCollar', bias: 1, mesh: pipe3([fp(24, 0, 9.6), fp(28, 0, 9.6)], 2.9, 1, 14), mat: SATIN, edge: 0.45}));
  // black guards beside the wheel, amber reflectors on the gold tubes
  const g = (l: number, o: number): [number, number] => { const q = fp(l, o); return [q[2], q[1]]; };
  add(...pair({...f, id: 'forkGuard', unsprung: true, bias: 3, mesh: prism([g(-4, 2), g(2, 4.4), g(16, 5.4), g(25, 7.4), g(27, -1), g(20, -5), g(4, -4), g(-4, -2.4)], 10.6, 13, 0.7), mat: BLACK_PLASTIC, edge: 0.6, marks: boltsX(13.1, [g(1, 0), g(12, 2.4), g(21, 3)], 0.7)}));
  add(...pair({...f, id: 'reflector', bias: 3, mesh: prism([g(31, 2.8), g(39, 2.8), g(39, 1.2), g(31, 1.2)], 9.2, 11.4, 0), mat: flat('#D9822B'), edge: 0.35}));
  add(arcFender({id: 'ffender', axle: [0, -FR, WB], R: FR + 1.9, a0: 44, a1: 128, w: 7.2, mat: PAINT, seg: 'front', steer: true, unsprung: true, bias: 6}));

  // wolf face: painted cheeks, black mask, projector, two LED strips
  const onFace = (pts: [number, number][], off = 0.3): P3[] => pts.map(([x, y]) => [x, y, loftZ(HEAD, x, y) + off]);
  const both = (pts: [number, number][], m: Omit<Mark, 'pts' | 'n'>, off?: number): Mark[] => [1, -1].map((s) => ({...m, n: [s * 0.35, 0, 1] as P3, pts: onFace(pts.map(([x, y]): [number, number] => [s * x, y]), off)}));
  const LC: P3 = [0, -80.4, 124.4], lit = headlight ? '#FFF6D8' : '#B8C2CC';
  add({...f, id: 'face', bias: 6, mesh: loft(HEAD, 4, 36), mat: PAINT, edge: 0.95, marks: [
    {pts: onFace([[-3.6, -90.4], [0, -88.4], [3.6, -90.4], [7.6, -85.4], [7, -78.6], [3.6, -74.6], [-3.6, -74.6], [-7, -78.6], [-7.6, -85.4]]), n: FWD, fill: '#0B0C0E', c: INK, w: 0.5},
    ...both([[2.6, -89.6], [9.8, -93.8], [10.6, -92], [8.2, -88.2], [4, -87]], {fill: headlight ? DRL : '#8A6A1E', c: INK, w: 0.55}, 0.5),
    ...both([[4, -88.6], [9.4, -92]], {open: true, c: '#FFF0B0', w: 0.6}, 0.65),
    ...both([[8.4, -87], [10.4, -90.4], [10.6, -84], [8.4, -79.4]], {fill: '#25282E', c: INK, w: 0.4}),
    ...both([[4, -96.6], [9.2, -97.6]], {open: true, c: GREY, w: 0.9}),
    {pts: ring3(LC, FWD, 4.9, 24), n: FWD, round: true, fill: '#1D1F24', c: '#8C9197', w: 0.7},
    {pts: ring3([LC[0], LC[1], LC[2] + 0.4], FWD, 3.9, 24), n: FWD, round: true, fill: lit, c: INK, w: 0.4},
    {pts: ring3([LC[0], LC[1], LC[2] + 0.5], FWD, 2.4, 20), n: FWD, round: true, fill: headlight ? '#FFF7DD' : '#DCE4EC'},
  ]});
  add({...f, id: 'beak', bias: 5, mesh: loft([{z: 108, t: -80, b: -72.6, w: 8, n: 3}, {z: 117, t: -77, b: -70.4, w: 6.4, n: 3}, {z: 122, t: -76, b: -72.4, w: 4, n: 3}], 2, 20), mat: BLACK_PLASTIC, edge: 0.5});
  // console: low hexagonal hood over the face
  add({...f, id: 'console', bias: 7, mesh: loft([{z: 100, t: -106.4, b: -103, w: 8.6, n: 4}, {z: 107, t: -106.6, b: -100, w: 9.4, n: 3.4}, {z: 114, t: -103.6, b: -98.4, w: 7.8, n: 3}, {z: 117.4, t: -100.4, b: -97.6, w: 4.6}], 3, 26), mat: BLACK_PLASTIC, edge: 0.7, marks: [
    {pts: [[-7, -106.2, 100], [7, -106.2, 100], [6.2, -103.4, 99.7], [-6.2, -103.4, 99.7]], n: [0, -0.5, -1], fill: '#16324A', c: INK, w: 0.4}, {pts: [[-3, -105.3, 99.6], [3, -105.3, 99.6]], n: [0, -0.5, -1], open: true, c: '#EAF6FF', w: 0.8}]});
  add(...[1, -1].flatMap((s) => [slimIndicator('find' + s, [s * 9.6, -84, 108], [s * 18, -83.6, 107], (s > 0 ? 'right' : 'left') === indicator, 'front', true)]));

  // bar, controls, angular mirrors
  add({...f, id: 'bar', mesh: pipe3([[-30, -104.2, 91], [-20, -106.2, 95.4], [-9, -103.4, 99.4], [9, -103.4, 99.4], [20, -106.2, 95.4], [30, -104.2, 91]], 1.35, 4, 10), mat: SATIN, edge: 0.55, at: [0, -104, 97]});
  add(...pair({...f, id: 'riser', mesh: pipe3([fp(77, -1, 5), [5, -103.4, 99.6]], 1.8, 1, 10), mat: SATIN, edge: 0.5}));
  const lev = metal('#26282C', '#4A4E55', '#A3A9B1');
  add(...controlParts('cR', [29.4, -104, 90.8], [39, -103.2, 89.2], 'front', lev, {reservoir: true}));
  add(...controlParts('cL', [-29.4, -104, 90.8], [-39, -103.2, 89.2], 'front', lev));
  add(...([1, -1] as const).flatMap((s): Part[] => [{...f, id: 'mStalk' + s, mesh: pipe3([[s * 26, -105.4, 93.4], [s * 29, -113, 95], [s * 34, -118.4, 95.6]], 0.8, 4, 8), mat: SATIN, edge: 0.45}, mirrorHead('m' + s, [s * 36.4, -121, 95.6], 7, 4.2, SATIN, 'front', true, 3.4)]));
  add({...f, id: 'hoseR', edge: 0.3, mat: BLACK_PLASTIC, mesh: pipe3([[24, -105, 96], [17, -102, 104], fp(62, 5, 12.6), fp(34, 4, 13), fp(14, 0, 12)], 0.6, 4, 6), at: fp(48, 7, 12)});
  add({...f, id: 'cableL', edge: 0.3, mat: BLACK_PLASTIC, mesh: pipe3([[-24, -105, 96], [-16, -101, 104], [-13, -90, 106], [-10, -80, 103]], 0.55, 4, 6)});

  // ================================================================= frame, engine, tank
  const m: {seg: Seg} = {seg: 'mid'};
  add({...m, id: 'core', mesh: loft([{z: 46, t: -80, b: -40, w: 7, n: 4}, {z: 60, t: -78, b: -36, w: 8, n: 4}, {z: 84, t: -76, b: -42, w: 8, n: 4}, {z: 101, t: -78, b: -56, w: 6, n: 4}], 2, 20), mat: flat('#0E0F11'), edge: 0.4, bias: -8});
  add(...pair({...m, id: 'down', mesh: pipe3([[2, -88, 104], [4.6, -66, 100.6], [6, -44, 98], [6.4, -30, 95]], 1.5, 3, 10), mat: SATIN, edge: 0.55, at: [3, -60, 100], bias: 1}));
  add(...finnedSingle({o: [83, -46], tilt: 8, hx: 9, hz: 9, h: 25, fins: 7, over: 2, headH: 7.4, edge: '#7E848B'}));
  const caseP: [number, number][] = [[52, -45], [56, -49.6], [70, -49], [94, -47.6], [100, -41.6], [100.6, -32], [95, -24], [86, -21.4], [64, -21.4], [54.4, -25], [51, -33]];
  add(...crankcase(caseP, 11, matte('#17181A', '#25272B', '#474B52'), matte('#1A1B1E', '#292B30', '#4E5259'), [[55, -29], [55, -43], [84, -24.4], [97, -37]]));
  add(roundCover('clutch', 1, 11.4, [74, -35.4], 10.4, matte('#17181B', '#2B2E33', '#6A6F77'), 6, 4.2));
  add({...roundCover('clutchCap', 1, 15.4, [74, -35.4], 5, matte('#24262B', '#3D4148', '#8C9197'), 0, 1.2), bias: 9});
  add(roundCover('genL', -1, 11.4, [82, -35.4], 9.6, matte('#17181B', '#2B2E33', '#6A6F77'), 6, 3.8));
  add(roundCover('sprL', -1, 11.4, [60.6, -35.4], 6.6, matte('#17181B', '#26282D', '#565A61'), 4, 2.6));
  add({...m, id: 'header', bias: 5, mesh: pipe3([[2, -62, 92], [3, -56, 101], [4, -42, 103], [4.6, -28, 99], [5, -17.6, 86], [6, -15.4, 66]], 2, 5, 12), mat: metal('#17181A', '#2C2E33', '#8A9098'), edge: 0.6}, {...m, id: 'cat', bias: 1, mesh: prism([[40, -27], [50, -29], [74, -20], [74, -12.6], [44, -13.4]], -9, 11, 1.4), mat: matte('#121315', '#212327', '#474B52'), edge: 0.7});
  add(canAlong('can', [11, -20, 52], [15.6, -25.4, 28], [[-2, 3], [2, 4.6], [16, 5.2], [23, 4.8]], metal('#1A1B1E', '#383B41', '#A9AEB5'), 'rear', {bias: 9, edge: 0.7, marks: (pt, ax) => canOutlet(pt, ax, 23.4, 3.6)}));
  // belly pan: painted wedge under the engine, black lower edge
  add(...pair({...m, id: 'belly', bias: 9, mesh: prism([[101.4, -37], [97, -41], [84, -27], [67, -18.6], [66, -14.4], [98.4, -12.4], [101, -15]], 9.6, 13.4, 1.4), mat: PAINT, edge: 0.85, marks: [
    {pts: [[13.6, -15.6, 68], [13.6, -13.8, 97.6], [13.6, -17.4, 98.6], [13.6, -19, 74]], n: [1, 0, 0], fill: '#0D0E10'}, {pts: [[13.6, -36, 98.4], [13.6, -26.6, 87], [13.6, -30, 98.6]], n: [1, 0, 0], fill: GREY}, {pts: [[13.6, -28, 98.8], [13.6, -23, 88]], n: [1, 0, 0], open: true, c: RED, w: 0.9}]}));
  add({...m, id: 'bellyNose', bias: 7, mesh: prism([[101.4, -36], [103, -24], [101, -13.6], [90, -12.4], [90, -26]], -9.8, 9.8, 0), mat: BLACK_PLASTIC, edge: 0.7});
  // tank with its black spine line, grey blade on the flank, wings reaching the fork
  add({...m, id: 'tank', mesh: loft(N160_TANK, 4, 40), mat: PAINT, edge: 0.95, at: [0, -88, 82], bias: 3, marks: ([1, -1] as const).flatMap((s): Mark[] => [
    {pts: flank(N160_TANK, [[58, -80], [66, -84], [76, -86], [84, -84], [80, -78.4], [68, -76.6]], s, 0.3), n: [s, 0, 0], fill: '#0C0D0F', c: '#050506', w: 0.5},
    {pts: flank(N160_TANK, [[72, -91.6], [88, -95.6], [100, -92.6], [90, -92.4], [80, -89.4]], s, 0.35), n: [s, -0.3, 0], fill: GREY},
    {pts: flank(N160_TANK, [[62, -88], [74, -94.6], [88, -98]], s, 0.35), n: [s, -0.4, 0], open: true, round: true, c: '#6B727E', w: 0.6},
  ])});
  add({...m, id: 'tankCap', at: [0, -103, 86], bias: 14, mesh: prism([[82, -101.4], [91, -101.2], [90, -102.8], [83, -103]], -4, 4, 0.6), mat: SATIN, edge: 0.5});
  const wing = (k: number): P3[] => ([[74, -90], [92, -93.4], [106, -91], [112.4, -81.6], [111, -76.4], [98, -72.4], [82, -76], [76, -82]] as [number, number][]).map(([z, y]) => { const u = (z - 74) / 38, h = (y + 93) / 21; return [12.6 + 5.6 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.62) - h * 2.6 - (1 - k) * 2.2, y, z]; });
  add(...pair({...m, id: 'wing', bias: 8, mesh: gridMesh([wing(0), wing(1)]), mat: PAINT, edge: 0.95, marks: [
    {pts: [[18.4, -88.4, 96], [18, -85.6, 108], [15.6, -79, 110.4], [16.4, -81.4, 98], [17.4, -84.4, 86]], n: [1, 0, 0.3], fill: GREY, c: INK, w: 0.35},
    {pts: [[16.6, -78.8, 84], [16, -76.6, 98], [15.4, -78.2, 109]], n: [1, 0, 0.3], open: true, c: RED, w: 1.1}, {pts: [[17.6, -91.6, 92], [17.6, -89.6, 104.6], [16.4, -82, 111.6]], n: [1, 0, 0.3], open: true, c: '#A9B2C0', w: 0.6}]}));
  add(...pair({...m, id: 'wingIn', bias: 4, mesh: prism([[80, -78], [98, -75], [104, -70], [100, -62], [90, -66], [82, -72]], 9, 12, 0.6), mat: BLACK_PLASTIC, edge: 0.5}));
  // silver frame plate behind the engine
  add(...pair({...m, id: 'plate', bias: 7, mesh: prism([[74, -72], [58, -73], [47, -64], [44, -48], [46, -30], [55, -30], [57, -46], [62, -58]], 10.6, 13, 0.9), mat: SILVER, edge: 0.75, marks: boltsX(13.1, [[51, -36], [50, -58]], 1)}));
  add(...pegs('peg', [47, -38], 13, 24, 'mid'));
  add(...pair({...m, id: 'pegPlate', bias: 10, mesh: prism([[40, -46], [52, -44], [53, -34], [48, -30], [42, -36]], 12.4, 14.4, 0.5), mat: SILVER, edge: 0.5}));
  add({...m, id: 'pedal', bias: 12, mesh: pipe3([[15, -36, 50], [16.6, -31, 57], [17.4, -30, 63], [20, -30, 64]], 0.9, 4, 8), mat: IRON, edge: 0.45});
  add({...m, id: 'shift', bias: 12, mesh: pipe3([[-15, -36, 51], [-15.6, -33, 60], [-16, -33, 66], [-19, -33, 67]], 0.9, 4, 8), mat: IRON, edge: 0.45});
  add({...m, id: 'stand', bias: 6, mesh: pipe3([[-11, -23, 56], [-13, -19, 42], [-14, -17.6, 34]], 1, 2, 8), mat: SATIN, edge: 0.45});

  // ================================================================= rear end
  const r: {seg: Seg} = {seg: 'rear'};
  add(...wheelParts({id: 'rw', z: 0, r: RR, hw: 6.8, rim: 21.6, seg: 'rear', spokes: 'split5', tread: 'road', rimMat, spokeMat, tape: DARKGREY, disc: {side: 1, r: 11.5, x: 8}, caliper: {mat: cal, at: 35}, hubR: 5}));
  add({...r, id: 'inner', mesh: loft([{z: 6, t: -82, b: -68, w: 8, n: 4}, {z: 28, t: -77, b: -54, w: 9, n: 4}, {z: 48, t: -76, b: -42, w: 8.6, n: 4}], 2, 20), mat: flat('#0F1012'), edge: 0.5, bias: -9});
  add(arcFender({id: 'hugger', axle: [0, -RR, 0], R: RR + 3.4, a0: 24, a1: 104, w: 7.6, mat: matte('#0E0F11', '#1A1B1E', '#34373D'), seg: 'rear', bias: -3}));
  add(...swingarm({poly: [[52, -44], [2, -34.4], [-4, -30.7], [1.5, -27], [51, -36]], x0: 9, x1: 12, mat: matte('#1D1F22', '#30333A', '#5A5F66'), RR, sprR: 9, front: [58, -36]}));
  add(...coilShock('mono', [0, -70, 40], [0, -44, 34], 'rear', metal('#7A1712', RED, '#F09A8C'), 3.4, 7));
  add({...r, id: 'seat', bias: 4, mesh: loft(SEATS, 4, 30), mat: SEAT, edge: 0.95});
  add({...r, id: 'pillion', bias: 5, mesh: loft(PILLION, 4, 26), mat: SEAT, edge: 0.85});
  add({...r, id: 'tailBody', bias: 2, mesh: loft(TAIL, 4, 32), mat: PAINT, edge: 0.95, marks: ([1, -1] as const).flatMap((s): Mark[] => [
    {pts: flank(TAIL, [[-20, -91], [0, -85.6], [24, -76], [10, -76.8], [-8, -83.6]], s, 0.3), n: [s, 0, 0], fill: GREY}, {pts: flank(TAIL, [[-16, -88], [6, -79.4], [22, -73.4]], s, 0.35), n: [s, 0, 0], open: true, c: RED, w: 0.9}])});
  add(...pair({...r, id: 'pilHang', bias: 6, mesh: prism([[36, -70], [20, -52], [13, -44], [11, -46.6], [17, -56], [27, -71]], 11.4, 13, 0.5), mat: SILVER, edge: 0.5}));
  add(...pegs('pilPeg', [12, -45], 13, 20.4, 'rear', 8));

  // ================================================================= tail
  const t: {seg: Seg} = {seg: 'near'};
  add(...pair({...t, id: 'grab', bias: 3, mesh: pipe3([[10, -89, 2], [11, -94.6, -14], [7, -98.4, -28]], 1.1, 3, 8), mat: SATIN, edge: 0.45}));
  add(...pair({...t, id: 'tailLamp', bias: 5, mesh: prism([[-31.6, -95], [-27, -95.6], [-25.6, -88], [-30, -86.6]], 2.4, 6.6, 0.5), mat: flat(brake ? '#FF2A1F' : '#B3221A'), edge: 0.5}));
  add({...t, id: 'fender', bias: 2, mesh: gridMesh(([[-22, -87, 5], [-29, -80, 4.4], [-35, -70, 3.6], [-37.6, -62, 3.2]] as const).map(([z, y, w]) => Array.from({length: 12}, (_, j) => { const a = (j / 12) * Math.PI * 2; return [w * Math.cos(a), y + Math.sin(a) * 1.4, z] as P3; }))), mat: BLACK_PLASTIC, edge: 0.6});
  add(...[1, -1].map((s) => slimIndicator('rind' + s, [s * 4, -78, -31], [s * 13, -77.6, -32], (s > 0 ? 'right' : 'left') === indicator, 'near')));
  add(...blankPlate([0, -70, -37.6], 18.6, 12.6, 4.4));
  return P;
};
