import type {P3} from '../../signals/cam';
import {INK} from '../ink';
import {box, lathe, loft, loftX, pipe3, prism, Sec} from './mesh';
import {flat, gloss, Mark, Mat, matte, metal, Part, ring3, Seg} from './Model';
import {BLACK_PLASTIC, controlParts, IRON, mirrorHead, pair, SATIN, wheelParts} from './parts';
import {ALLOY, arcFender, blankPlate, boltsX, bulletInd, canAlong, canOutlet, CHROME, coilShock, crankcase, finnedSingle, flank, forkOf, pegs, roundCover, roundLamp, seatStitch, swingarm, teleFork} from './kit';
import type {BikeLights} from './ronin3d';

/**
 * Plan's old-school single as a solid, in his dark green: same numbers as the side view (bikes/Classic.tsx,
 * x there = z here). Deep valanced mudguards with cream pinstripes, wire wheels with bright rims, headlamp
 * nacelle with two small pilot lamps and the dial set in its top, teardrop tank with knee pads, sprung brown
 * solo saddle, triangular toolbox, tall finned upright single, long bright silencer low on the right,
 * twin bright shocks, pulled-back bright bar with round mirrors. Blank plate.
 */
const RR = 32.5, FR = 33.1, WB = 139;
const {fp, axis, up} = forkOf(WB, FR, 27);
export const CLASSIC_AXIS = axis;

const PAINT: Mat = gloss('#1C3026', '#2F4A3A', '#6E9A80');
const STRIPE = '#E8DFC4';
const SEAT: Mat = matte('#2E2017', '#4A3424', '#6B4E38');
const FIN = '#A7ACB3';

export const CLASSIC_TANK: Sec[] = [
  {z: 55.6, t: -84, b: -78, w: 5}, {z: 60, t: -89, b: -76.4, w: 9.4}, {z: 68, t: -92, b: -75, w: 13, mid: 0.56}, {z: 80, t: -93.6, b: -74.2, w: 15.6, mid: 0.56},
  {z: 90, t: -93, b: -74.2, w: 15.4, mid: 0.54}, {z: 97, t: -90.4, b: -75, w: 12.6, mid: 0.54}, {z: 100.6, t: -86, b: -76, w: 8.6}, {z: 102, t: -82.6, b: -77.6, w: 5},
];
const SADDLE: Sec[] = [
  {z: 17.6, t: -82, b: -77, w: 9, n: 3}, {z: 22, t: -83, b: -74.6, w: 14, n: 3}, {z: 32, t: -81.6, b: -74, w: 16, n: 3}, {z: 42, t: -80.4, b: -74, w: 15, n: 3}, {z: 52, t: -81.4, b: -74.6, w: 11, n: 3}, {z: 57.4, t: -82.4, b: -77, w: 6.4, n: 3},
];

export const classicParts = ({brake = false, headlight = true, indicator = null}: BikeLights = {}): Part[] => {
  const P: Part[] = [];
  const add = (...p: Part[]) => P.push(...p);
  const rimMat = CHROME, spokeMat = metal('#4A4E54', '#9EA3A9', '#E4E7EB');
  const cal = matte('#1B1C1F', '#303236', '#5A5E66');

  // ================================================================= front end (steers)
  add(...wheelParts({id: 'fw', z: WB, r: FR, hw: 4.6, rim: 25.4, seg: 'front', steer: true, spokes: 'wire', wire: '#C9CDD2', tread: 'road', rimMat, spokeMat, disc: {side: 1, r: 14.6, x: 6}, caliper: {mat: cal, at: 150}, hubR: 4.4}));
  const f: {seg: Seg; steer: boolean} = {seg: 'front', steer: true};
  add(...teleFork({fp, up, x: 9, lower: [-2.4, 19, 2.8], lowerMat: gloss('#141517', '#222428', '#4A4E55', '#8A9098'), upper: [18, 40, 1.95], upperMat: CHROME, yokes: [52, 70]}));
  add(...pair({...f, id: 'shroud', bias: 1, mesh: pipe3([fp(34, 0, 9), fp(71, 0, 9)], 3.1, 1, 14), mat: gloss('#141517', '#222428', '#4A4E55', '#8A9098'), edge: 0.6, at: fp(52, 3, 9)}));
  add(arcFender({id: 'ffender', axle: [0, -FR, WB], R: FR + 1.8, a0: 30, a1: 198, w: 6.4, th: 1.2, skirt: 5.6, mat: PAINT, seg: 'front', steer: true, unsprung: true, bias: 6, stripe: STRIPE}));
  for (const a of [165, 24]) add(...pair({...f, id: 'fStay' + a, unsprung: true, mesh: pipe3([[7.4, -FR - 3, WB + (a > 90 ? -5 : 6)], [6.6, -FR - (FR + 3) * Math.sin((a * Math.PI) / 180), WB + (FR + 3) * Math.cos((a * Math.PI) / 180)]], 0.6, 1, 6), mat: CHROME, edge: 0.35}));
  // headlamp nacelle: lamp, peak, pilot lamps, dial in the top
  const hl: P3 = [0, -90, 124];
  const NAC: Sec[] = [{z: 103, t: -99, b: -81, w: 6.4, n: 2.6}, {z: 108, t: -102, b: -79.6, w: 9.6, n: 2.6}, {z: 116, t: -103, b: -78.6, w: 11.4, n: 2.4}, {z: 122, t: -101.6, b: -79, w: 11.2, n: 2.2}, {z: 125, t: -99.6, b: -80.4, w: 9.6, n: 2.1}];
  add({...f, id: 'nacelle', bias: 2, mesh: loft(NAC, 3, 30), mat: PAINT, edge: 0.95, at: [0, -92, 114]});
  add(...roundLamp({c: hl, r: 8.6, depth: 6, bucket: PAINT, ring: '#DADDE1', on: headlight, style: 'classic'}));
  add({...f, id: 'peak', bias: 14, mesh: prism([[124.6, -99.8], [130.4, -98.4], [130.2, -97.6], [124.6, -98]], -7, 7, 0.4), mat: PAINT, edge: 0.6});
  add(...([1, -1] as const).map((s): Part => ({...f, id: 'pilot' + s, bias: 14, at: [s * 8.6, -99.4, 124], marks: [
    {pts: ring3([s * 8.6, -99.6, 123.6], [s * 0.3, -0.2, 1], 1.9, 14), n: [0, 0, 1], round: true, fill: '#DADDE1', c: INK, w: 0.4},
    {pts: ring3([s * 8.6, -99.6, 123.8], [s * 0.3, -0.2, 1], 1.1, 12), n: [0, 0, 1], round: true, fill: headlight ? '#FFF6D8' : '#8A93A0'},
  ]})));
  add(...[1, -1].flatMap((s) => bulletInd('find' + s, [s * 9, -78.6, 117], [s * 16.4, -78.4, 117], (s > 0 ? 'right' : 'left') === indicator, 'front', true, CHROME, 2)));
  const pc: P3 = [0, -102.8, 113], pn: P3 = [0, -1, -0.12];
  add({...f, id: 'dial', bias: 16, at: [0, -104, 113], mesh: lathe(pc, [0, -1, -0.12], [[-0.4, 5.6], [0.9, 5.6], [1.1, 5], [1.1, 0.2]], 26), mat: CHROME, edge: 0.5, marks: [
    {pts: ring3([pc[0], pc[1] - 1.2, pc[2] - 0.14], pn, 4.8, 24), n: pn, round: true, fill: '#F1ECDD', c: INK, w: 0.4},
    {pts: ring3([pc[0], pc[1] - 1.25, pc[2] - 0.15], pn, 3.9, 18, 150, 390), n: pn, open: true, round: true, c: '#26282C', w: 0.5, dash: '0.5 1'},
    {pts: [[pc[0], pc[1] - 1.3, pc[2] - 0.16], [pc[0] - 2.8, pc[1] - 1.3, pc[2] + 1.6]], n: pn, open: true, c: '#C8352B', w: 0.6},
    {pts: ring3([pc[0], pc[1] - 1.3, pc[2] - 0.16], pn, 0.7, 8), n: pn, fill: '#26282C'},
  ]});
  // pulled-back bright bar, controls, round mirrors
  const barPts: P3[] = [[-31, -100.4, 90.6], [-25, -103.4, 95], [-14, -106, 105], [-6, -105.6, 108.6], [6, -105.6, 108.6], [14, -106, 105], [25, -103.4, 95], [31, -100.4, 90.6]];
  add({...f, id: 'bar', mesh: pipe3(barPts, 1.2, 4, 10), mat: CHROME, edge: 0.55, at: [0, -106, 102], bias: 2});
  add({...f, id: 'barClamp', bias: 3, mesh: box([-6, -107.4, 106.8], [6, -104.2, 110.4]), mat: SATIN, edge: 0.45});
  const lev = metal('#6F757D', '#C4C9CF', '#F4F6F8');
  add(...controlParts('cR', [30.4, -100.2, 90.4], [40.4, -99, 87.6], 'front', lev, {reservoir: true, end: CHROME}));
  add(...controlParts('cL', [-30.4, -100.2, 90.4], [-40.4, -99, 87.6], 'front', lev, {end: CHROME}));
  add(...([1, -1] as const).flatMap((s): Part[] => [{...f, id: 'mStalk' + s, mesh: pipe3([[s * 27.6, -102, 93], [s * 30, -112, 93.6], [s * 33.6, -120, 93]], 0.7, 4, 8), mat: CHROME, edge: 0.45}, mirrorHead('m' + s, [s * 35, -124.6, 92.4], 5.6, 5.6, CHROME, 'front', true, 2)]));
  add({...f, id: 'hoseR', edge: 0.3, mat: BLACK_PLASTIC, mesh: pipe3([[25, -103, 96], [17, -100, 108], fp(60, 6, 12), fp(34, 5, 12.4), fp(14, 0, 11.4)], 0.6, 4, 6), at: fp(44, 7, 12)});
  add({...f, id: 'cableL', edge: 0.3, mat: BLACK_PLASTIC, mesh: pipe3([[-25, -103, 96], [-17, -98, 104], [-12, -86, 104], [-8, -78, 100]], 0.55, 4, 6)});

  // ================================================================= frame, tank, engine
  const m: {seg: Seg} = {seg: 'mid'};
  add({...m, id: 'core', mesh: loft([{z: 48, t: -76, b: -42, w: 6.4, n: 4}, {z: 62, t: -76, b: -40, w: 7.6, n: 4}, {z: 86, t: -74, b: -44, w: 7.6, n: 4}, {z: 100, t: -74, b: -58, w: 5.6, n: 4}], 2, 20), mat: flat('#0E0F11'), edge: 0.4, bias: -14});
  add({...m, id: 'down', mesh: pipe3([[0, -86, 104], [0, -64, 101], [0, -42, 99], [0, -24, 96.4]], 1.7, 3, 10), mat: SATIN, edge: 0.55, at: [0, -56, 100], bias: 1});
  add(...pair({...m, id: 'cradle', mesh: pipe3([[3, -26, 97], [7, -19.4, 92], [7.6, -17, 70], [8, -22, 54], [8.6, -40, 49]], 1.4, 3, 8), mat: SATIN, edge: 0.45, bias: -1}));
  add(...finnedSingle({o: [84, -47], tilt: 2, hx: 9.8, hz: 10, h: 25, fins: 9, over: 2.8, headH: 5.4, edge: FIN}));
  const caseP: [number, number][] = [[60.4, -42], [62, -48], [70, -50.6], [78, -49.4], [97, -48], [101.6, -42], [102, -30], [98, -21.6], [86, -18.4], [72, -18.4], [63, -21.4], [60, -30]];
  const caseMat = matte('#1F2124', '#2F3136', '#50545B');
  add(...crankcase(caseP, 10.6, caseMat, matte('#222427', '#33363B', '#565A61'), [[63.4, -26], [64, -44], [86, -21], [98.6, -38], [80, -48]]));
  // big oval timing cover (right), round primary cover (left)
  add({...m, id: 'timing', bias: 2.4, mesh: lathe([12.4, -34.4, 80.6], [1, 0, 0], [[0, 11], [1.8, 10.6], [3, 8.6], [3.4, 0.2]], 30, false, 0.72), mat: ALLOY, edge: 0.6, marks: [...boltsX(15.9, [[72, -37], [80, -42], [89, -38.6], [89, -30], [80.6, -27], [72, -31]], 0.6, '#5E636A'), {pts: ring3([15.9, -34.4, 80.6], [1, 0, 0], 2.6, 14), n: [1, 0, 0], round: true, c: '#5E636A', w: 0.45}]});
  add(roundCover('primL', -1, 12.4, [80, -35], 10.4, ALLOY, 6, 3.4, '#5E636A'));
  add({...m, id: 'airbox', bias: 9, mesh: lathe([8.4, -58.6, 58], [1, 0, 0], [[0, 11], [4, 11], [5.4, 9.6], [5.8, 0.2]], 30), mat: matte('#141517', '#26272B', '#45484E'), edge: 0.7, marks: [{pts: ring3([14.3, -58.6, 58], [1, 0, 0], 7.6, 24), n: [1, 0, 0], round: true, c: '#3A3C41', w: 0.6}, {pts: ring3([14.3, -58.6, 58], [1, 0, 0], 1.2, 8), n: [1, 0, 0], fill: '#A6AAB0', c: INK, w: 0.3}]});
  const tool: [number, number][] = [[24, -66], [44, -66.6], [48, -62.6], [47, -44], [42, -41], [33, -43], [24, -47], [22, -55], [22, -62.4]];
  add(...pair({...m, id: 'toolbox', bias: 8, mesh: prism(tool, 7, 13, 1.6), mat: PAINT, edge: 0.8, marks: [{pts: [[13.1, -62.6, 27], [13.1, -63, 43.4], [13.1, -46, 42.6], [13.1, -47.6, 34], [13.1, -50, 28.6], [13.1, -56, 26]], n: [1, 0, 0], round: true, c: STRIPE, w: 0.5}, {pts: ring3([13.1, -62, 44.6], [1, 0, 0], 1.4, 10), n: [1, 0, 0], fill: '#DADDE1', c: INK, w: 0.3}]}));
  // bright header curling under the engine into the long silencer, low on the right
  add({...m, id: 'header', bias: 5, mesh: pipe3([[3, -68, 92], [5.4, -63, 100], [8, -46, 103.4], [10, -26, 101], [12, -18.4, 93], [13.6, -15.8, 70], [14.6, -18.6, 42]], 1.8, 5, 12), mat: CHROME, edge: 0.6});
  add(canAlong('can', [15, -19.6, 42], [15, -27.4, -30], [[-3, 2], [0, 2.6], [12, 4.4], [30, 4.9], [64, 5], [69, 4.6], [72, 3.4]], CHROME, 'rear', {bias: 11, at: [44, -24, 6], marks: (pt, ax) => [...canOutlet(pt, ax, 72.1, 3.2), {pts: ring3(pt(12, 0, 0), ax, 4.5, 20), round: true, c: '#6F757D', w: 0.45}]}));
  // tank: green, cream pinstripe panel, ribbed knee pads, bright cap
  const stripe: [number, number][] = [[80, -85.6], [86, -87.4], [94, -87], [97.4, -84], [96, -79], [90, -77.6], [84, -77.6], [80, -78.6], [79, -81], [79, -84]];
  const knee: [number, number][] = [[60, -84.4], [64, -86], [72, -86.6], [77, -85.4], [76.4, -78.6], [70, -78], [64, -78.4], [60.4, -79.6]];
  add({...m, id: 'tank', mesh: loft(CLASSIC_TANK, 4, 40), mat: PAINT, edge: 0.95, at: [0, -82, 80], bias: 3, marks: ([1, -1] as const).flatMap((s): Mark[] => [
    {pts: flank(CLASSIC_TANK, stripe, s), n: [s, -0.2, 0], round: true, c: STRIPE, w: 0.55},
    {pts: flank(CLASSIC_TANK, [[58, -79.6], [70, -77.6], [86, -77.2], [99.4, -78.6]], s, 0.15), n: [s, 0, 0], open: true, round: true, c: STRIPE, w: 0.45},
    {pts: flank(CLASSIC_TANK, knee, s, 0.4), n: [s, 0, 0], round: true, fill: '#1A1B1D', c: '#08090A', w: 0.5},
    ...[63, 66, 69, 72, 75].map((z): Mark => ({pts: flank(CLASSIC_TANK, [[z, -85], [z, -79]], s, 0.5), n: [s, 0, 0], open: true, c: '#3A3C41', w: 0.4})),
  ])});
  add({...m, id: 'tankCap', at: [0, -95, 87], bias: 14, mesh: lathe([0, -93.4, 87.4], [0, -1, 0.04], [[0, 3.6], [0.9, 3.4], [1.3, 2.4], [1.4, 0.2]], 22), mat: CHROME, edge: 0.5});
  add(...pegs('peg', [59, -30], 12.4, 23, 'mid'));
  add({...m, id: 'pedal', bias: 12, mesh: pipe3([[14, -30, 60], [15, -26.4, 66], [15.6, -24.6, 73], [19, -24.6, 74]], 0.9, 4, 8), mat: IRON, edge: 0.45});
  add({...m, id: 'shift', bias: 12, mesh: pipe3([[-14, -30, 62], [-15, -28, 70], [-15.6, -28, 77], [-19, -28, 78]], 0.9, 4, 8), mat: IRON, edge: 0.45});
  add({...m, id: 'stand', bias: 6, mesh: pipe3([[-10, -20, 64], [-12.4, -17, 48], [-13.4, -15.6, 40]], 1, 2, 8), mat: SATIN, edge: 0.45});

  // ================================================================= rear end
  const r: {seg: Seg} = {seg: 'rear'};
  add(...wheelParts({id: 'rw', z: 0, r: RR, hw: 6, rim: 23.6, seg: 'rear', spokes: 'wire', wire: '#C9CDD2', tread: 'road', rimMat, spokeMat, disc: {side: 1, r: 12, x: 7.4}, caliper: {mat: cal, at: 35}, hubR: 5}));
  add({...r, id: 'inner', mesh: loft([{z: 8, t: -74, b: -62, w: 7.6, n: 4}, {z: 24, t: -74, b: -56, w: 8.4, n: 4}, {z: 40, t: -75, b: -46, w: 8.4, n: 4}, {z: 50, t: -76, b: -42, w: 8, n: 4}], 2, 20), mat: flat('#0F1012'), edge: 0.5, bias: -10});
  add(...swingarm({poly: [[50, -43.6], [1, -35], [-3, -31.8], [1.5, -29.8], [49, -37]], x0: 8, x1: 10.6, mat: matte('#1D1F22', '#30333A', '#5A5F66'), RR, front: [60, -34], guard: [[4, -45], [46, -47.6], [46.6, -44.6], [4, -41.6]]}));
  add(...coilShock('shock', [12.6, -71, 12], [12.6, -37.6, 1.5], 'rear', CHROME, 2.7, 9).flatMap(pair));
  add(...pair({...r, id: 'rail', bias: 2, mesh: pipe3([[9.6, -72, 56], [10.6, -72, 30], [10.6, -70.4, 10]], 1.2, 3, 8), mat: SATIN, edge: 0.5}));
  add({...r, id: 'saddle', bias: 5, mesh: loft(SADDLE, 4, 30), mat: SEAT, edge: 0.95, at: [0, -82, 38], marks: [...seatStitch(SADDLE, [[22, -76.4], [36, -75.6], [52, -76.4]], '#1E1510'), {pts: [-9, -4.5, 0, 4.5, 9].map((x) => [x, -82.2 + x * x * 0.012, 24] as P3), n: [0, -1, 0], open: true, round: true, c: '#2E2017', w: 0.5}]});
  add(...pair({...r, id: 'spring', bias: 3, mesh: pipe3([[7, -74, 24], [7, -69, 22]], 2, 1, 10), mat: CHROME, edge: 0.4, marks: [-73, -71.6, -70.2].map((y): Mark => ({pts: ring3([7, y, 23.4], [0, 1, 0.3], 2.1, 12, 100, 260), open: true, c: '#3A3D43', w: 0.4}))}));

  // ================================================================= tail (in front of the rider, seen from behind)
  const t: {seg: Seg} = {seg: 'near'};
  add(arcFender({id: 'rfender', axle: [0, -RR, 0], R: RR + 1.6, a0: 60, a1: 178, w: 8.6, th: 1.3, skirt: 7.4, mat: PAINT, seg: 'near', bias: 2, stripe: STRIPE}));
  // bright grab rail round the mudguard with a stay down to the frame
  const gr = (a: number, x: number): P3 => [x, -RR - (RR + 10.8) * Math.sin((a * Math.PI) / 180), (RR + 10.8) * Math.cos((a * Math.PI) / 180)];
  add({...t, id: 'grab', bias: 6, mesh: pipe3([gr(66, 11.4), gr(96, 11.8), gr(122, 11), gr(138, 8), [0, gr(141, 0)[1], gr(141, 0)[2]], gr(138, -8), gr(122, -11), gr(96, -11.8), gr(66, -11.4)], 0.9, 4, 8), mat: CHROME, edge: 0.45, at: [0, -76, -12]});
  add(...pair({...t, id: 'grabStay', bias: 5, mesh: pipe3([gr(150, 9.4), [11, -46, -14], [11.4, -38, -5]], 0.7, 2, 6), mat: CHROME, edge: 0.4}));
  add({...t, id: 'tail', bias: 7, at: [0, -62, -42], mesh: loft([{z: -43, t: -65.6, b: -57.6, w: 3.6, n: 2.6}, {z: -40, t: -66.2, b: -57.2, w: 4.6, n: 2.6}, {z: -33, t: -67, b: -57.6, w: 4.4, n: 2.6}], 2, 20), mat: PAINT, edge: 0.7, marks: [
    {pts: ring3([0, -61.6, -43.1], [0, 0, -1], 1, 20).map((p): P3 => [p[0] * 3, -61.6 + (p[1] + 61.6) * 3.4, p[2]]), n: [0, 0, -1], round: true, fill: brake ? '#FF2A1F' : '#8E1712', c: INK, w: 0.5},
    {pts: ring3([0, -61.6, -43.2], [0, 0, -1], 1, 14).map((p): P3 => [p[0] * 1.5, -61.6 + (p[1] + 61.6) * 1.9, p[2]]), n: [0, 0, -1], round: true, c: brake ? '#FFD2CA' : '#D0544A', w: 0.5},
  ]});
  add(...[1, -1].flatMap((s) => bulletInd('rind' + s, [s * 5, -52.6, -36], [s * 14, -52.6, -36.6], (s > 0 ? 'right' : 'left') === indicator, 'near', false, CHROME, 2).map((p) => ({...p, bias: (p.bias ?? 0) + 6}))));
  add(...blankPlate([0, -56.4, -42.4], 20, 13, 3.4));
  return P;
};
