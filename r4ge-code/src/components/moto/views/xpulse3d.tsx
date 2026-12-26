import type {P3} from '../../signals/cam';
import {INK} from '../ink';
import {box, gridMesh, lathe, loft, pipe3, prism, Sec} from './mesh';
import {flat, gloss, Mark, Mat, matte, metal, Part, ring3, Seg} from './Model';
import {BLACK_PLASTIC, controlParts, IRON, mirrorHead, pair, SATIN, wheelParts} from './parts';
import {ALLOY, arcFender, blankPlate, boltsX, bulletInd, canAlong, canOutlet, CHROME, coilShock, crankcase, flank, forkOf, pegs, roundCover, roundLamp, seatStitch, swingarm, teleFork} from './kit';
import type {BikeLights} from './ronin3d';

/**
 * Nomad's tall, slim dual-sport as a solid: same numbers as the side view (bikes/Xpulse210.tsx, x there = z here).
 * Blue tank and tail, white radiator wings and a long white beak fender high over the 21" knobbly front wheel,
 * fork gaiters, small round lamp in a black cowl under a tall screen, upright slim display, wide bar with white
 * hand guards, long flat seat climbing onto the tank, champagne engine covers, alloy bash plate, red-spring
 * monoshock, upswept black silencer under the tail on the right, tubular rack, long plate hanger. Blank plate.
 */
const RR = 32.5, FR = 34.8, WB = 144.6;
const {fp, axis, up} = forkOf(WB, FR, 27);
export const XPULSE_AXIS = axis;

const BLUE: Mat = gloss('#0F2C66', '#1E4FA8', '#5B86D6');
const WHITE: Mat = gloss('#B9BDC0', '#F1F2F0', '#FFFFFF', '#FFFFFF');
const SEAT: Mat = matte('#151618', '#232427', '#3A3C41');
const CHAMP: Mat = metal('#5C553F', '#8E8466', '#B9AF8E');

export const XPULSE_TANK: Sec[] = [
  {z: 54, t: -86, b: -72, w: 7, n: 2.6}, {z: 60, t: -90, b: -62, w: 10, n: 2.6}, {z: 68, t: -98, b: -58, w: 12, mid: 0.4}, {z: 78, t: -102, b: -60, w: 13.4, mid: 0.36},
  {z: 90, t: -102.4, b: -72, w: 13.6, mid: 0.4}, {z: 98, t: -100, b: -78, w: 11.6}, {z: 102.6, t: -93, b: -80, w: 7},
];
const SEATS: Sec[] = [
  {z: -15.4, t: -92.6, b: -88.6, w: 6.4, n: 3}, {z: -8, t: -92.2, b: -86.6, w: 9, n: 3}, {z: 8, t: -89.4, b: -83.4, w: 10.4, n: 3}, {z: 24, t: -85.6, b: -79.6, w: 11, n: 3},
  {z: 40, t: -83.2, b: -77.6, w: 11, n: 3}, {z: 52, t: -84, b: -78, w: 10, n: 3}, {z: 62, t: -90, b: -84, w: 8, n: 3}, {z: 71.4, t: -98.4, b: -94, w: 5, n: 3},
];

export const xpulseParts = ({brake = false, headlight = true, indicator = null}: BikeLights = {}): Part[] => {
  const P: Part[] = [];
  const add = (...p: Part[]) => P.push(...p);
  const rimMat = matte('#17181A', '#2A2C30', '#55595F'), spokeMat = metal('#4A4E54', '#9EA3A9', '#E4E7EB');
  const cal = matte('#1B1C1F', '#303236', '#5A5E66');

  // ================================================================= front end (steers)
  add(...wheelParts({id: 'fw', z: WB, r: FR, hw: 4.4, rim: 28, seg: 'front', steer: true, spokes: 'wire', wire: '#B9BDC3', tread: 'knobby', rimMat, spokeMat, disc: {side: 1, r: 14.6, x: 5.4, petal: true}, caliper: {mat: cal, at: 150}, hubR: 4.2}));
  const f: {seg: Seg; steer: boolean} = {seg: 'front', steer: true};
  add(...teleFork({fp, up, x: 9.4, lower: [-2.6, 40, 2.8], lowerMat: gloss('#141517', '#222428', '#4A4E55', '#8A9098'), upper: [39, 86, 2], upperMat: CHROME, gaiter: [39, 62, 3.4], yokes: [63, 84], reflector: true}));
  const BEAK: Sec[] = [{z: 103, t: -92, b: -89.6, w: 5, n: 2.6}, {z: 110, t: -93, b: -86.4, w: 7.6, n: 2.6}, {z: 126, t: -92.6, b: -85.6, w: 8.4, n: 2.6}, {z: 146, t: -90, b: -84.4, w: 7.6, n: 2.6}, {z: 160, t: -86.4, b: -82.6, w: 5.6, n: 2.6}, {z: 167.6, t: -83, b: -81.4, w: 2.6, n: 2.6}];
  add({...f, id: 'beak', bias: 7, mesh: loft(BEAK, 3, 22), mat: WHITE, edge: 0.85, at: [0, -92, 136], marks: [{pts: [[-3, -93.1, 128], [3, -93.1, 128], [2.4, -90.6, 150], [-2.4, -90.6, 150]], n: [0, -1, 0.1], fill: '#1E4FA8', c: INK, w: 0.35}]});
  const hl: P3 = [0, -104, 118];
  const COWL: Sec[] = [{z: 105, t: -112, b: -95, w: 6.4, n: 2.8}, {z: 110, t: -115, b: -94, w: 9, n: 2.8}, {z: 116, t: -114.6, b: -94, w: 9.6, n: 2.6}, {z: 120.4, t: -112, b: -95.4, w: 8.4, n: 2.4}];
  add({...f, id: 'cowl', bias: 2, mesh: loft(COWL, 3, 28), mat: matte('#101113', '#1E1F22', '#3A3D43'), edge: 0.95, at: [0, -104, 113]});
  add(...roundLamp({c: hl, r: 6.6, depth: 5, bucket: matte('#101113', '#1E1F22', '#3A3D43'), ring: '#2A2E35', on: headlight, style: 'led'}));
  add(...[1, -1].flatMap((s) => bulletInd('find' + s, [s * 8.4, -92.6, 114], [s * 16, -92, 114], (s > 0 ? 'right' : 'left') === indicator, 'front', true)));
  const scr = (v: number, x: number): P3 => [x * (1 - v * 0.26), -113.6 - v * 17, 115.6 - v * 6 - Math.abs(x) * Math.abs(x) * 0.035];
  add({...f, id: 'screen', bias: 15, at: [0, -122, 116], mesh: gridMesh([0, 0.34, 0.68, 1].map((v) => [-10, -6.4, -2.6, 2.6, 6.4, 10].map((x) => scr(v, x))), false, false, true), mat: flat('#55606C', 0.5), edge: 0.8, marks: [{pts: [scr(0.2, -7), scr(0.86, -6)], open: true, c: '#FFFFFF', w: 0.7, o: 0.7}]});
  // slim upright display
  add({...f, id: 'lcd', bias: 3, mesh: prism([[103, -121.6], [105.4, -120.6], [107.6, -113], [105, -112.4]], -4.6, 4.6, 0.5), mat: SATIN, edge: 0.55, marks: [{pts: [[-3.6, -120.4, 103.3], [3.6, -120.4, 103.3], [3.6, -114, 105.1], [-3.6, -114, 105.1]], n: [0, -0.3, -1], fill: '#9DB7A8', c: INK, w: 0.4}, {pts: [[-2, -117.4, 104.1], [2, -117.4, 104.1]], n: [0, -0.3, -1], open: true, c: '#1B2A22', w: 1.2}]});
  // wide bar on risers, white hand guards, controls, mirrors
  const barPts: P3[] = [[-33, -113.6, 93], [-24, -116.6, 97], [-10, -115.4, 101.6], [10, -115.4, 101.6], [24, -116.6, 97], [33, -113.6, 93]];
  add({...f, id: 'bar', mesh: pipe3(barPts, 1.3, 4, 10), mat: SATIN, edge: 0.55, at: [0, -115, 99]});
  add({...f, id: 'barBrace', mesh: pipe3([[-17, -118.6, 99.6], [17, -118.6, 99.6]], 0.8, 1, 8), mat: SATIN, edge: 0.4, bias: 1});
  add(...pair({...f, id: 'riser', mesh: pipe3([fp(84, -1, 5), [5, -114.6, 101.6]], 1.8, 1, 10), mat: SATIN, edge: 0.5}));
  const lev = metal('#26282C', '#4A4E55', '#A3A9B1');
  add(...controlParts('cR', [32.4, -113.4, 92.8], [42.6, -112.6, 91.4], 'front', lev, {reservoir: true}));
  add(...controlParts('cL', [-32.4, -113.4, 92.8], [-42.6, -112.6, 91.4], 'front', lev, {}));
  add(...pair({...f, id: 'handGuard', bias: 6, at: [38, -114, 101], mesh: gridMesh([[-116.4, 96.6, 0], [-117.6, 99.6, 0.4], [-117, 101.6, 1], [-113.6, 102.2, 1], [-110.6, 100.6, 0.4], [-109.6, 97.4, 0]].map(([y, z, dx]) => [[31 - dx, y, z - 2.4], [35, y, z], [40, y, z], [44.4 + dx * 0.4, y, z - 3.2]] as P3[]), false, false, true), mat: WHITE, edge: 0.6}));
  add(...([1, -1] as const).flatMap((s): Part[] => [{...f, id: 'mStalk' + s, mesh: pipe3([[s * 29, -115, 95], [s * 32, -125, 96], [s * 36, -133, 96]], 0.75, 4, 8), mat: SATIN, edge: 0.45}, mirrorHead('m' + s, [s * 37.6, -136.4, 95.6], 6.2, 4.2, matte('#101113', '#1D1F22', '#3A3D43'), 'front', true, 3.2)]));
  add({...f, id: 'hoseR', edge: 0.3, mat: BLACK_PLASTIC, mesh: pipe3([[27, -115, 98], [17, -112, 108], fp(72, 6, 12), fp(40, 5, 12.4), fp(14, 0, 11.4)], 0.6, 4, 6), at: fp(50, 7, 12)});
  add({...f, id: 'cableL', edge: 0.3, mat: BLACK_PLASTIC, mesh: pipe3([[-27, -115, 98], [-17, -110, 107], [-10, -98, 109], [-7, -88, 106]], 0.55, 4, 6)});

  // ================================================================= frame, tank, engine
  const m: {seg: Seg} = {seg: 'mid'};
  add({...m, id: 'core', mesh: loft([{z: 50, t: -78, b: -44, w: 6.4, n: 4}, {z: 62, t: -76, b: -40, w: 7.4, n: 4}, {z: 86, t: -76, b: -44, w: 7.4, n: 4}, {z: 98, t: -78, b: -54, w: 5.6, n: 4}], 2, 20), mat: flat('#0E0F11'), edge: 0.4, bias: -14});
  add({...m, id: 'down', mesh: pipe3([[0, -92, 104], [0, -74, 98], [0, -56, 92], [0, -36, 88]], 1.6, 3, 10), mat: SATIN, edge: 0.55, at: [0, -60, 95], bias: 1});
  add(...pair({...m, id: 'spar', bias: 2, mesh: pipe3([[8, -78, 74], [9.6, -62, 64], [10, -44, 58]], 1.8, 3, 10), mat: SATIN, edge: 0.55}));
  const cyl = (u: number, v: number): [number, number] => [80 + u * Math.cos(0.105) - v * Math.sin(0.105), -46 + u * Math.sin(0.105) + v * Math.cos(0.105)];
  add({...m, id: 'cyl', mesh: prism([cyl(-10, 0), cyl(-10, -18), cyl(10, -18), cyl(10, 0)], -8.4, 8.4, 0.6), mat: matte('#1A1B1E', '#3A3C42', '#5E636A'), edge: 0.6, marks: [-6, -11].flatMap((v): Mark[] => ([1, -1] as const).map((s) => ({pts: [[s * 8.5, cyl(-9, v)[1], cyl(-9, v)[0]], [s * 8.5, cyl(9, v)[1], cyl(9, v)[0]]] as P3[], n: [s, 0, 0] as P3, open: true, c: '#4E5157', w: 0.6})))});
  add({...m, id: 'head', bias: 1, mesh: prism([cyl(-11, -17), cyl(-11.4, -22.4), cyl(-7, -25), cyl(7, -25), cyl(11.4, -22.4), cyl(11, -17)], -9.2, 9.2, 1), mat: matte('#141517', '#303237', '#565A61'), edge: 0.6, marks: ([1, -1] as const).flatMap((s) => boltsX(s * 9.3, [-7, 0, 7].map((u) => cyl(u, -21)), 0.6, '#8C9095'))});
  const caseP: [number, number][] = [[58, -36], [59, -50], [63, -53.6], [70, -54.6], [78, -52.6], [94, -50], [99.4, -45], [100.4, -36], [98, -28], [87, -25], [68, -25], [61, -28]];
  add(...crankcase(caseP, 10.6, CHAMP, metal('#5C553F', '#8E8466', '#B9AF8E'), [[61.6, -31], [61.6, -47], [86, -27.6], [97, -40], [80, -51]]));
  add(roundCover('clutch', 1, 12.4, [80, -38.4], 8.6, metal('#6A6248', '#A39A7A', '#CFC6A6'), 6, 3.2, '#5C553F'));
  add(roundCover('genL', -1, 12.4, [80, -38], 9.6, metal('#6A6248', '#A39A7A', '#CFC6A6'), 6, 3.4, '#5C553F'));
  add({...m, id: 'sprCover', bias: 1.6, mesh: prism([[61, -48], [66, -50], [69, -46], [69, -36], [66, -31], [62, -32], [59.6, -38]], -12.4, -14.6, 0.8), mat: metal('#4E4834', '#7C7458', '#A39A7A'), edge: 0.5});
  add({...m, id: 'radiator', bias: 2, mesh: box([-10.6, -86, 96], [10.6, -62, 100.6]), mat: matte('#141517', '#202125', '#3A3C42'), edge: 0.6, marks: [-82, -78, -74, -70, -66].map((y): Mark => ({pts: [[-9.8, y, 100.7], [9.8, y, 100.7]], n: [0, 0, 1], open: true, c: '#383A40', w: 0.6}))});
  add({...m, id: 'bash', bias: 3, mesh: prism([[48, -25.4], [50, -22.4], [96, -22], [102, -23.6], [103.8, -28.6], [102.6, -31], [96, -27.2], [50, -27.6]], -10, 10, 0), mat: ALLOY, edge: 0.7, marks: [-5, 0, 5].map((x) => ({pts: [[x, -29.4, 103.4], [x, -23.6, 101]] as P3[], n: [0, 0.4, 1] as P3, open: true, c: '#4A4E55', w: 1}))});
  // exhaust: header down the front, back under the engine and up to the silencer under the tail (right)
  add({...m, id: 'header', bias: 5, mesh: pipe3([[3, -60, 96], [6, -52, 100.6], [9, -36, 100], [11, -27, 94], [12.6, -25, 78], [13.6, -30, 60], [14.6, -42, 50], [15.6, -54, 40]], 1.7, 5, 12), mat: metal('#17181B', '#2B2C30', '#5E626A'), edge: 0.6});
  add(canAlong('can', [16, -54.6, 40], [16, -78.6, -16.6], [[-3, 2.2], [0, 3.2], [8, 4.8], [44, 5.6], [56, 5.6], [60, 4.8], [61.6, 3.6]], matte('#101113', '#1E1F22', '#3A3C41'), 'rear', {bias: 11, at: [44, -66, 12], marks: (pt, ax) => [...canOutlet(pt, ax, 61.7, 2.6), {pts: ring3(pt(55, 0, 0), ax, 5.75, 24), round: true, c: '#B4B8BE', w: 1.2}, {pts: ring3(pt(60.4, 0, 0), ax, 4.9, 24), round: true, c: '#80858C', w: 1}, {pts: [pt(10, 30, 5), pt(46, 30, 5.7)], open: true, c: '#3A3C41', w: 0.7}]}));
  // slim blue tank, cap, white wings with a blue flash
  add({...m, id: 'tank', mesh: loft(XPULSE_TANK, 4, 36), mat: BLUE, edge: 0.95, at: [0, -92, 80], bias: 3, marks: ([1, -1] as const).flatMap((s): Mark[] => [{pts: flank(XPULSE_TANK, [[58, -66], [76, -68], [75, -64], [59.4, -62.6]], s, 0.3), n: [s, 0, 0], fill: '#F1F2F0', c: INK, w: 0.3}])});
  add({...m, id: 'tankCap', at: [0, -104, 86], bias: 14, mesh: lathe([0, -102.2, 86.4], [0, -1, 0.03], [[0, 3.6], [0.9, 3.4], [1.3, 2.4], [1.4, 0.2]], 22), mat: matte('#17181B', '#34373C', '#5E636A'), edge: 0.5, marks: [{pts: ring3([0, -103.7, 86.5], [0, -1, 0.03], 1.4, 12), n: [0, -1, 0], round: true, fill: '#0C0D0F', c: INK, w: 0.3}]});
  const wing: [number, number][] = [[80, -94], [101, -95.4], [104.6, -92], [101.6, -62], [95, -55], [91, -55.6], [86, -66], [82, -78]];
  add(...pair({...m, id: 'wing', bias: 9, at: [17, -78, 94], mesh: prism(wing, 12.4, 15.2, 1.2), mat: WHITE, edge: 0.85, marks: [{pts: [[15.3, -90, 88], [15.3, -90.6, 100], [15.3, -72, 97], [15.3, -64, 93], [15.3, -74, 89]], n: [1, 0, 0], fill: '#1E4FA8', c: INK, w: 0.3}, {pts: [[15.3, -92, 84], [15.3, -92.6, 99]], n: [1, 0, 0], open: true, c: '#1E1F22', w: 0.8}]}));
  add(...pegs('peg', [52, -38], 12.6, 23.6, 'mid'));
  add(...pair({...m, id: 'pegPlate', bias: 10, mesh: prism([[49, -47], [57, -48], [58, -40], [54, -35], [49.4, -36]], 11.6, 13.6, 0.5), mat: matte('#1D1F22', '#2E3035', '#50545B'), edge: 0.5}));
  add({...m, id: 'pedal', bias: 12, mesh: pipe3([[14.2, -36, 55], [15, -32.4, 62], [15.6, -31, 68.4], [18.6, -31, 69.6]], 0.9, 4, 8), mat: IRON, edge: 0.45});
  add({...m, id: 'shift', bias: 12, mesh: pipe3([[-14.2, -36, 56], [-15, -34, 64], [-15.6, -34, 71], [-18.6, -34, 72]], 0.9, 4, 8), mat: IRON, edge: 0.45});
  add({...m, id: 'stand', bias: 6, mesh: pipe3([[-10.6, -27, 62], [-12.6, -22, 46], [-13.6, -20.6, 38]], 1, 2, 8), mat: SATIN, edge: 0.45});

  // ================================================================= rear end
  const r: {seg: Seg} = {seg: 'rear'};
  add(...wheelParts({id: 'rw', z: 0, r: RR, hw: 6.4, rim: 24, seg: 'rear', spokes: 'wire', wire: '#B9BDC3', tread: 'knobby', rimMat, spokeMat, disc: {side: 1, r: 12, x: 7.6, petal: true}, caliper: {mat: cal, at: 35}, hubR: 5}));
  add({...r, id: 'inner', mesh: loft([{z: -6, t: -84, b: -70, w: 7.6, n: 4}, {z: 10, t: -82, b: -64, w: 8.4, n: 4}, {z: 30, t: -78, b: -50, w: 8.6, n: 4}, {z: 52, t: -76, b: -44, w: 8.4, n: 4}], 2, 20), mat: flat('#0F1012'), edge: 0.5, bias: -10});
  // v4: undertray over the tyre, airbox and battery box under the seat (same numbers as the side view)
  add(arcFender({id: 'undertray', axle: [0, -RR, 0], R: RR + 6.4, a0: 26, a1: 122, w: 8.4, mat: matte('#0E0F11', '#1A1B1E', '#34373D'), seg: 'rear', bias: -4}));
  add({...r, id: 'airbox', bias: 1, mesh: prism([[22, -77.4], [50, -69], [48.4, -57.6], [44, -54.6], [33, -56], [26, -61.6]], -9, 9, 1.2), mat: matte('#141518', '#24262A', '#474B52'), edge: 0.6, marks: ([1, -1] as const).flatMap((s) => [-70, -66.6, -63.2, -59.8].map((y): Mark => ({pts: [[s * 9.1, y, 27], [s * 9.1, y + 2.6, 40]], n: [s, 0, 0], open: true, c: '#08090A', w: 1})))});
  add({...r, id: 'battery', bias: 0.6, mesh: box([-8, -55, 30], [8, -45.6, 44]), mat: matte('#17181B', '#282A2E', '#565A61'), edge: 0.5});
  add(arcFender({id: 'rhugger', axle: [0, -RR, 0], R: RR + 1.6, a0: 70, a1: 140, w: 7.4, mat: matte('#101113', '#1D1F22', '#3A3D43'), seg: 'rear', bias: 1}));
  add(...swingarm({poly: [[54, -47.2], [1, -35.3], [-3, -31.9], [1.5, -29.7], [53, -41]], x0: 8.6, x1: 11.2, mat: matte('#141517', '#26282C', '#4A4E55'), RR, sprR: 9.4, front: [60, -40], guard: [[6, -45], [46, -51.6], [47, -48.4], [7, -41.8]]}));
  add(...coilShock('shock', [0, -70, 54], [0, -46, 49], 'rear', metal('#8E1F17', '#D23A2E', '#F08A80'), 3, 7));
  add(...pair({...r, id: 'rail', bias: 2, mesh: pipe3([[9.6, -66, 62], [10.4, -78, 26], [9.6, -86, -20]], 1.2, 3, 8), mat: SATIN, edge: 0.5}));
  add(...pair({...r, id: 'pilHang', bias: 6, mesh: pipe3([[10.6, -70, 24], [12, -52, 14], [12.4, -48, 12]], 1.1, 2, 8), mat: SATIN, edge: 0.45}));
  add(...pegs('pilPeg', [10, -48], 12.4, 19.6, 'rear', 8));
  add({...r, id: 'seat', bias: 5, mesh: loft(SEATS, 4, 30), mat: SEAT, edge: 0.95, marks: seatStitch(SEATS, [[-8, -88.6], [8, -85.4], [24, -81.6], [40, -79.6], [52, -80]], '#3A3C41')});
  const TAILS: Sec[] = [{z: -30.6, t: -94.6, b: -89, w: 4.6, n: 3.2}, {z: -24, t: -93.6, b: -86.6, w: 7.6, n: 3.2}, {z: -4, t: -90.6, b: -82.6, w: 10.6, n: 3}, {z: 18, t: -85, b: -76.6, w: 11.8, n: 3}, {z: 40, t: -79, b: -71, w: 12, n: 3}, {z: 52, t: -75, b: -68.6, w: 10.4, n: 3}];
  add({...r, id: 'tailPanel', bias: 3, mesh: loft(TAILS, 3, 26), mat: BLUE, edge: 0.85, at: [0, -84, 10], marks: ([1, -1] as const).map((s): Mark => ({pts: flank(TAILS, [[-20, -89], [0, -86], [24, -80.6], [46, -73]], s, 0.25), n: [s, 0, 0], open: true, round: true, c: '#F1F2F0', w: 0.9}))});

  // ================================================================= tail (in front of the rider, seen from behind)
  const t: {seg: Seg} = {seg: 'near'};
  add({...t, id: 'tailLamp', bias: 6, at: [0, -92, -31], marks: [
    {pts: [[-3.6, -94, -30.8], [3.6, -94, -30.8], [3.6, -89.6, -30.8], [-3.6, -89.6, -30.8]], n: [0, 0, -1], round: true, fill: brake ? '#FF2A1F' : '#8E1712', c: INK, w: 0.5},
    {pts: [[-2.4, -91.8, -30.9], [2.4, -91.8, -30.9]], n: [0, 0, -1], open: true, c: brake ? '#FFD2CA' : '#D0544A', w: 0.7},
  ]});
  add({...t, id: 'rack', bias: 6, at: [0, -97, -16], mesh: pipe3([[9, -91.4, 4], [9.6, -94.4, -8], [9, -97.4, -33], [0, -97.6, -35], [-9, -97.4, -33], [-9.6, -94.4, -8], [-9, -91.4, 4]], 0.9, 3, 8), mat: matte('#141517', '#26282C', '#4E5158'), edge: 0.45});
  for (const z of [-8, -20]) add({...t, id: 'rackBar' + z, bias: 6.5, mesh: pipe3([[-9.4, -95 - (-8 - z) * 0.12, z], [9.4, -95 - (-8 - z) * 0.12, z]], 0.8, 1, 8), mat: matte('#141517', '#26282C', '#4E5158'), edge: 0.4});
  const hang: [number, number, number][] = [[-18, -85, 6.6], [-27, -81, 6.4], [-35, -74, 5.6], [-40, -66, 4.8], [-43.4, -58.6, 4.2]];
  add({...t, id: 'hanger', bias: 2, mat: BLACK_PLASTIC, edge: 0.7, mesh: gridMesh(hang.map(([z, y, w]) => Array.from({length: 12}, (_, j) => { const a = (j / 12) * Math.PI * 2; return [w * Math.cos(a), y + 1.3 * Math.sin(a) + 1.6 * Math.cos(a) * Math.cos(a), z] as P3; })))});
  add(...[1, -1].flatMap((s) => bulletInd('rind' + s, [s * 5, -73, -34], [s * 14.4, -72.6, -37], (s > 0 ? 'right' : 'left') === indicator, 'near').map((p) => ({...p, bias: (p.bias ?? 0) + 4}))));
  add(...blankPlate([0, -67.6, -39], 20, 13, 6.2));
  return P;
};
