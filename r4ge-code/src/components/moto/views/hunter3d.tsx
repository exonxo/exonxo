import type {P3} from '../../signals/cam';
import {INK} from '../ink';
import {box, gridMesh, lathe, loft, merge, pipe3, prism, Sec} from './mesh';
import {flat, gloss, Mark, Mat, matte, metal, Part, ring3, Seg} from './Model';
import {BLACK_PLASTIC, controlParts, IRON, mirrorHead, pair, SATIN, wheelParts} from './parts';
import {arcFender, blankPlate, boltsX, bulletInd, canAlong, canOutlet, CHROME, coilShock, crankcase, finnedSingle, flank, forkOf, pegs, roundCover, roundLamp, seatStitch, swingarm, teleFork} from './kit';
import type {BikeLights} from './ronin3d';

/**
 * Newbie's red Hunter 350 as a solid: same numbers as the side view (bikes/Hunter350.tsx, x there = z here).
 * Red teardrop tank over a black lower section that sweeps up into the knee recess, black engine and five-pair 17"
 * plain black alloys, thin-ringed halogen lamp, fork gaiters, twin shocks, scooped seat with a
 * step, stubby fat black silencer on the right, two round pods (big left, small right), round mirrors, blank plate.
 */
const RR = 31.4, FR = 29.3, WB = 137;
const {fp, axis, up} = forkOf(WB, FR, 25);
export const HUNTER_AXIS = axis;

const PAINT: Mat = gloss('#A81615', '#D0211C', '#EE5A48', '#FFD9CF');
const RED = '#D0211C';
const BLACK: Mat = gloss('#151619', '#26282C', '#5A5F67');
const SEAT: Mat = matte('#141517', '#202226', '#383B41');
const FIN = '#A7ACB3';
const PIPE: Mat = metal('#121315', '#232529', '#7C828A');

export const HUNTER_TANK: Sec[] = [
  {z: 50.4, t: -83, b: -79.6, w: 4.6}, {z: 56, t: -86.2, b: -78, w: 8.6}, {z: 64, t: -90.6, b: -76.6, w: 11.4, mid: 0.5}, {z: 74, t: -94.8, b: -75.2, w: 14.8, mid: 0.52},
  {z: 84, t: -97.4, b: -74.2, w: 17, mid: 0.54}, {z: 93, t: -97.6, b: -74, w: 17, mid: 0.54}, {z: 101, t: -94.2, b: -74.8, w: 14.6, mid: 0.52}, {z: 106, t: -88.6, b: -76, w: 9.8}, {z: 108.4, t: -84, b: -78.6, w: 5},
];
const SEATS: Sec[] = [
  {z: -16.6, t: -87.8, b: -83.6, w: 6.4, n: 3}, {z: -11, t: -89, b: -81.4, w: 9.8, n: 3}, {z: 2, t: -87.8, b: -79.4, w: 11.6, n: 3.2}, {z: 13, t: -86.8, b: -78, w: 12.6, n: 3.2}, {z: 20, t: -84, b: -77.4, w: 13.2, n: 3},
  {z: 28, t: -81.2, b: -76.8, w: 13.6, n: 3}, {z: 38, t: -80, b: -76.2, w: 13, n: 3}, {z: 48, t: -81, b: -75.6, w: 10.6, n: 3}, {z: 57, t: -84, b: -77.4, w: 6, n: 3},
];

export const hunterParts = ({brake = false, headlight = true, indicator = null}: BikeLights = {}): Part[] => {
  const P: Part[] = [];
  const add = (...p: Part[]) => P.push(...p);
  const rimMat = matte('#17181A', '#2A2C30', '#5F646B'), spokeMat = matte('#1D1F22', '#34373C', '#6A6F77');
  const cal = matte('#1B1C1F', '#303236', '#5A5E66');
  const forkMat = gloss('#141517', '#25272B', '#5A5E66', '#A0A6AE');

  // ================================================================= front end (steers)
  add(...wheelParts({id: 'fw', z: WB, r: FR, hw: 5.6, rim: 21.6, seg: 'front', steer: true, spokes: 'split5', tread: 'road', rimMat, spokeMat, disc: {side: 1, r: 15, x: 6.6}, caliper: {mat: cal, at: 150}}));
  const f: {seg: Seg; steer: boolean} = {seg: 'front', steer: true};
  add(...teleFork({fp, up, x: 9.8, lower: [-2.4, 28, 2.8], lowerMat: forkMat, upper: [27, 80, 2.05], upperMat: forkMat, gaiter: [27, 54, 3.6], yokes: [55.6, 78], reflector: true}));
  add(arcFender({id: 'ffender', axle: [0, -FR, WB], R: FR + 1.8, a0: 52, a1: 146, w: 7, mat: BLACK, seg: 'front', steer: true, unsprung: true, bias: 6}));
  add(...pair({...f, id: 'fStay', unsprung: true, mesh: pipe3([fp(15, 2.6, 9.6), [6.8, -FR - (FR + 3) * Math.sin((120 * Math.PI) / 180), WB + (FR + 3) * Math.cos((120 * Math.PI) / 180)]], 0.75, 1, 6), mat: SATIN, edge: 0.35}));
  const hl = fp(59, 12);
  add(...roundLamp({c: hl, r: 9.4, bucket: BLACK, ring: '#E4E7EB', on: headlight, style: 'classic'}));
  add(...pair({...f, id: 'lampEar', mesh: prism([[fp(70, 1)[2], fp(70, 1)[1]], [hl[2] - 3, hl[1] - 5], [hl[2] - 3, hl[1] + 5], [fp(57, 1)[2], fp(57, 1)[1]]], 9.4, 10.6), mat: SATIN, edge: 0.45}));
  add(...[1, -1].flatMap((s) => bulletInd('find' + s, fp(50, 2, s * 11), fp(50, 3, s * 19), (s > 0 ? 'right' : 'left') === indicator, 'front', true)));
  // two pods: big dial left of centre, small round navigation display to its right
  const pn: P3 = [0, -0.5, -1];
  const podOf = (id: string, c: P3, r: number, face: Mark[]): Part => ({...f, id, bias: 3, mesh: lathe(c, [0, 0.5, 1], [[0, r], [0.6, r + 0.5], [2.6, r + 0.3], [5, r * 0.66], [5.4, 0.2]], 26), mat: SATIN, edge: 0.6, marks: [
    {pts: ring3([c[0], c[1] - 0.05, c[2] - 0.1], pn, r + 0.1, 24), n: pn, round: true, fill: '#3A3D43', c: INK, w: 0.4},
    {pts: ring3([c[0], c[1] - 0.1, c[2] - 0.2], pn, r - 0.6, 24), n: pn, round: true, fill: '#101113', c: INK, w: 0.4},
    ...face,
  ]});
  const pc: P3 = [-4.6, -109, 102.6], nc: P3 = [6.2, -108, 103.2];
  add(podOf('pod', pc, 5.6, [
    {pts: ring3([pc[0], pc[1] - 0.12, pc[2] - 0.24], pn, 4.2, 18, 150, 390), n: pn, open: true, round: true, c: '#F3EFE6', w: 0.5, dash: '0.5 1'},
    {pts: [[pc[0], pc[1] - 0.14, pc[2] - 0.28], [pc[0] - 2.6, pc[1] - 2.3, pc[2] + 0.8]], n: pn, open: true, c: '#FF5A3C', w: 0.6},
    {pts: [[pc[0] - 1.9, pc[1] + 1.5, pc[2] - 1], [pc[0] + 1.9, pc[1] + 1.5, pc[2] - 1], [pc[0] + 1.9, pc[1] + 3, pc[2] - 1.7], [pc[0] - 1.9, pc[1] + 3, pc[2] - 1.7]], n: pn, fill: '#9FB8C6'},
  ]));
  add(podOf('nav', nc, 3.5, [
    {pts: ring3([nc[0], nc[1] - 0.12, nc[2] - 0.24], pn, 2.5, 18), n: pn, round: true, fill: '#16324A'},
    {pts: [[nc[0], nc[1] + 1.5, nc[2] - 1], [nc[0], nc[1] - 0.6, nc[2] - 0.1], [nc[0] + 1.2, nc[1] - 1.5, nc[2] + 0.5]], n: pn, open: true, c: '#EAF6FF', w: 0.7},
  ]));
  add({...f, id: 'podStay', mesh: pipe3([fp(79, -1, -5), [pc[0], pc[1] + 2.6, pc[2] + 4.2]], 1, 1, 6), mat: SATIN, edge: 0.4});
  add({...f, id: 'navStay', mesh: pipe3([fp(79, -1, 5), [nc[0], nc[1] + 2, nc[2] + 4]], 0.9, 1, 6), mat: SATIN, edge: 0.4});
  // bar, controls, round mirrors
  const barPts: P3[] = [[-31, -104.2, 92.4], [-22, -106.4, 97], [-10, -105.6, 101.6], [10, -105.6, 101.6], [22, -106.4, 97], [31, -104.2, 92.4]];
  add({...f, id: 'bar', mesh: pipe3(barPts, 1.3, 4, 10), mat: SATIN, edge: 0.55, at: [0, -105, 98.4]});
  add(...pair({...f, id: 'riser', mesh: pipe3([fp(78.6, -1, 5), [5, -104.8, 101.8]], 1.8, 1, 10), mat: SATIN, edge: 0.5}));
  add({...f, id: 'barClamp', bias: 1, mesh: box([-7, -107.2, 100], [7, -105.8, 103.2]), mat: SATIN, edge: 0.45, marks: [-5, 5].flatMap((x): Mark[] => [100.8, 102.6].map((z) => ({pts: ring3([x, -107.3, z], [0, -1, 0], 0.55, 8), n: [0, -1, 0] as P3, fill: '#A6AAB0'})))});
  const lev = metal('#26282C', '#4A4E55', '#A3A9B1');
  add(...controlParts('cR', [30.4, -104, 92.2], [40, -103.2, 91], 'front', lev, {reservoir: true}));
  add(...controlParts('cL', [-30.4, -104, 92.2], [-40, -103.2, 91], 'front', lev));
  add(...([1, -1] as const).flatMap((s): Part[] => [{...f, id: 'mStalk' + s, mesh: pipe3([[s * 27.6, -105.6, 94.4], [s * 30.4, -114, 95.6], [s * 35, -119.6, 96.4]], 0.75, 4, 8), mat: SATIN, edge: 0.45}, mirrorHead('m' + s, [s * 36.6, -123.6, 96], 5.4, 5.4, BLACK, 'front', true, 2)]));
  add({...f, id: 'hoseR', edge: 0.3, mat: BLACK_PLASTIC, mesh: pipe3([[25, -105.6, 97], [16, -106, 106], fp(70, 6, 12), fp(38, 5, 12.8), fp(14, 0, 11.8)], 0.6, 4, 6), at: fp(48, 7, 12)});
  add({...f, id: 'cableL', edge: 0.3, mat: BLACK_PLASTIC, mesh: pipe3([[-25, -105, 97], [-15, -104, 106], [-9, -94, 109], [-7, -82, 106]], 0.55, 4, 6)});
  add({...f, id: 'cableM', edge: 0.3, mat: BLACK_PLASTIC, mesh: pipe3([[23, -104.6, 96], [14, -106.6, 104], [3, -100, 109], [-4, -88, 107]], 0.55, 4, 6)});

  // ================================================================= frame, tank, engine
  const m: {seg: Seg} = {seg: 'mid'};
  add({...m, id: 'core', mesh: loft([{z: 48, t: -80, b: -43, w: 7, n: 4}, {z: 60, t: -78, b: -39, w: 8, n: 4}, {z: 84, t: -76, b: -43, w: 8, n: 4}, {z: 101, t: -77, b: -57, w: 6, n: 4}], 2, 20), mat: flat('#0E0F11'), edge: 0.4, bias: -14});
  add(...pair({...m, id: 'down', mesh: pipe3([[2, -90, 105.6], [3.4, -70, 102], [4, -52, 99.4], [4.4, -30, 97.6]], 1.4, 3, 10), mat: SATIN, edge: 0.55, at: [3, -60, 100], bias: 1}));
  add(...finnedSingle({o: [81, -47], tilt: 2, hx: 9.4, hz: 9.6, h: 25.6, fins: 6, over: 2.4, headH: 8, edge: FIN}));
  add({...m, id: 'throttle', mesh: box([-5, -69, 60], [5, -60, 71]), mat: matte('#1D1F22', '#34373C', '#5E636A'), edge: 0.5, bias: -1});
  const caseP: [number, number][] = [[51.6, -45.6], [55.4, -50], [69, -49.6], [95, -48.4], [101, -42.4], [101.8, -33], [97, -24.4], [87.6, -21.6], [64, -21.6], [54.4, -25], [51, -33]];
  add(...crankcase(caseP, 11, matte('#17181A', '#25272B', '#474B52'), matte('#1A1B1E', '#292B30', '#4E5259'), [[55, -29], [55, -43], [84, -24.4], [98.6, -37.4], [78, -47.8]]));
  // right: one oval cover with a thin polished rim and two bosses; left: big round generator cover
  const oval: [number, number][] = [[66, -45.4], [80, -46.6], [93, -44.8], [98, -40], [97.6, -31], [92, -26], [80, -25.2], [69, -25.4], [62, -29], [60, -35.4], [61.6, -42]];
  add({...m, id: 'ovalR', bias: 2, mesh: prism(oval, 12.8, 15, 1), mat: BLACK, edge: 0.6, marks: [{pts: oval.map(([z, y]) => [15.1, y + (y < -35 ? 0.9 : -0.9), z + (z < 80 ? 0.9 : -0.9)] as P3), n: [1, 0, 0], round: true, c: '#A9AEB5', w: 0.45}, ...boltsX(15.1, [[65.6, -42.8], [81, -44.2], [94.6, -41], [94.6, -31.6], [82, -27.2], [67, -27.8]], 0.55, FIN), {pts: ring3([15.15, -29.6, 82.4], [1, 0, 0], 1.3, 12), n: [1, 0, 0], round: true, fill: '#B87A2C', c: INK, w: 0.4}]});
  add({...roundCover('clutch', 1, 15, [72, -35.6], 7.6, matte('#1D1F22', '#33363B', '#6A6F77'), 0, 2.4), bias: 7});
  add({...roundCover('boss', 1, 15, [91, -36], 4.4, matte('#1D1F22', '#33363B', '#6A6F77'), 0, 1.6), bias: 7});
  add(roundCover('genL', -1, 12.8, [82, -36], 10, BLACK, 6, 3.4, FIN));
  add({...m, id: 'sprCover', bias: 1.6, mesh: prism([[52.6, -46], [64, -47], [66, -33], [60, -26], [53, -29]], -12.8, -15, 0.8), mat: matte('#1A1B1E', '#2B2D31', '#4A4E55'), edge: 0.5, marks: boltsX(-15.1, [[56, -43], [62.6, -43.4], [57, -30]], 0.65, FIN)});
  add({...m, id: 'sump', bias: 1, mesh: prism([[60, -23], [66, -18.8], [86, -18.8], [92, -23]], -8, 8, 0), mat: matte('#121315', '#202226', '#3A3D43'), edge: 0.5});
  // exhaust: black header, low run, stubby fat silencer
  add({...m, id: 'header', bias: 5, mesh: pipe3([[3, -63, 91], [5, -60, 98.6], [7, -50, 102.8], [8.6, -36, 101.8], [10.4, -25, 96], [12.6, -20.2, 82], [14.6, -19.6, 66], [16, -21.8, 51]], 2, 5, 12), mat: PIPE, edge: 0.6, marks: [{pts: ring3([4, -61.6, 95], [0.1, 0.4, 0.8], 2.5, 14), c: '#8C9197', w: 0.5}]});
  const CA: P3 = [16.8, -22, 52], CB: P3 = [17.4, -39.6, 2];
  const cl = (k: number): P3 => [CA[0] + (CB[0] - CA[0]) * k, CA[1] + (CB[1] - CA[1]) * k, CA[2] + (CB[2] - CA[2]) * k];
  add(canAlong('can', CA, CB, [[-3, 2.2], [1, 3.6], [8, 5.2], [20, 6.6], [44, 7], [49, 6.8]], PIPE, 'rear', {bias: 11, at: [44, -36, 24], marks: (pt, ax) => [{pts: ring3(pt(5, 0, 0), ax, 4.8, 22), round: true, c: '#8C9197', w: 0.6}]}));
  add(canAlong('canCap', cl(0.92), CB, [[0, 7.1], [3, 7], [5.6, 5.8], [6.4, 4.4]], metal('#1D1E21', '#3A3D43', '#A9AEB5'), 'rear', {bias: 12, at: [44, -40, 6], edge: 0.6, marks: (pt, ax) => canOutlet(pt, ax, 6.5, 3.8)}));
  {
    const L = Math.hypot(CB[1] - CA[1], CB[2] - CA[2]);
    const ax: P3 = [0, (CB[1] - CA[1]) / L, (CB[2] - CA[2]) / L], upv: P3 = [0, -ax[2], ax[1]];
    const sp = (u: number, ang: number, R: number): P3 => { const t = (ang * Math.PI) / 180; return [CA[0] + 0.3 + R * Math.cos(t), CA[1] + ax[1] * u - upv[1] * R * Math.sin(t), CA[2] + ax[2] * u - upv[2] * R * Math.sin(t)]; };
    const Rs = (u: number) => (u < 20 ? 5.2 + ((u - 8) / 12) * 1.4 : 6.7) + 0.8;
    add({seg: 'rear', id: 'shield', bias: 13, at: [48, -36, 22], mesh: gridMesh([12, 18, 26, 34, 41].map((u) => [-46, -28, -10, 10, 28, 46].map((a) => sp(u, a, Rs(u)))), false, false, true), mat: matte('#232529', '#383B41', '#7C828A'), edge: 0.5, marks: [{pts: [sp(15, 6, Rs(15) + 0.1), sp(38, 6, Rs(38) + 0.1)], n: [1, 0, 0], open: true, c: '#6A6F77', w: 0.6}, ...boltsX(CA[0] + 7.7, [[sp(14, 0, 1)[2], sp(14, 0, 1)[1]], [sp(39, 0, 1)[2], sp(39, 0, 1)[1]]], 0.55)]});
  }
  add({seg: 'rear', id: 'canStrap', bias: 6, mesh: pipe3([[16, -34, 14], [13.4, -42, 13]], 0.9, 1, 8), mat: SATIN, edge: 0.4});
  // tank: red, black lower section running up into the knee recess, thin off-white join line, bright cap
  const split: [number, number][] = [[107.8, -84], [100, -83.6], [92, -83.4], [86, -84.2], [81, -86.6], [75, -88.2], [68, -87.2], [60, -84.6], [52, -82]];
  const under: [number, number][] = [[52, -79.6], [60, -77.4], [70, -75.9], [80, -74.8], [92, -74.2], [102, -75], [107.4, -78.2]];
  const recess: [number, number][] = [[59, -83.4], [64, -86], [70, -87.2], [75.4, -86.8], [78, -84], [77, -80.4], [74, -78.4], [67, -78.4], [62, -80.4]];
  // the black lower section goes on as small patches, each culled by its own direction, so it wraps the curve from behind too
  const lerpAt = (line: [number, number][], z: number) => {
    const L = [...line].sort((a, b) => a[0] - b[0]);
    const i = Math.max(1, L.findIndex((q) => q[0] >= z));
    const [a, b] = [L[i - 1], L[i]];
    return a[1] + ((b[1] - a[1]) * (z - a[0])) / (b[0] - a[0]);
  };
  const lowerQuads = (s: 1 | -1): Mark[] => {
    const zs = [52, 56, 60, 65, 70, 75, 80, 85, 90, 95, 100, 104, 107.4], rows = 4, out: Mark[] = [];
    for (let i = 0; i < zs.length - 1; i++) {
      for (let r = 0; r < rows; r++) {
        const at = (z: number, k: number): [number, number] => [z, lerpAt(split, z) + ((lerpAt(under, z) - lerpAt(split, z)) * k) / rows];
        const pts = flank(HUNTER_TANK, [at(zs[i], r), at(zs[i + 1], r), at(zs[i + 1], r + 1), at(zs[i], r + 1)], s);
        const u = [0, 1, 2].map((k) => pts[2][k] - pts[0][k]), v = [0, 1, 2].map((k) => pts[3][k] - pts[1][k]);
        const c: P3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = (Math.hypot(...c) || 1) * (c[0] * s < 0 ? -1 : 1);
        const fill = r === rows - 1 ? '#121316' : '#1B1C1F';
        out.push({pts, n: [c[0] / l, c[1] / l, c[2] / l], fill, c: fill, w: 0.25});
      }
    }
    return out;
  };
  add({...m, id: 'tank', mesh: loft(HUNTER_TANK, 4, 40), mat: PAINT, edge: 0.95, at: [0, -86, 82], bias: 3, marks: ([1, -1] as const).flatMap((s): Mark[] => [
    ...lowerQuads(s),
    {pts: flank(HUNTER_TANK, [[106, -80], [96, -78.8], [84, -78.6], [74, -77.6], [82, -75.8], [92, -75.4], [102, -76.2]], s, 0.3), n: [s, 0, 0], round: true, fill: '#0B0C0D'},
    {pts: flank(HUNTER_TANK, split.slice(0, 7), s, 0.3), n: [s, 0, 0.25], open: true, round: true, c: '#EDEAE1', w: 0.7},
    {pts: flank(HUNTER_TANK, recess, s, 0.35), n: [s, 0, 0], round: true, fill: '#0F1012', c: '#050506', w: 0.5},
    {pts: flank(HUNTER_TANK, recess.slice(4), s, 0.4), n: [s, 0, 0], open: true, round: true, c: '#5A5E66', w: 0.5},
    {pts: flank(HUNTER_TANK, [[88, -82.6], [96, -82.4], [105, -83]], s, 0.4), n: [s, 0, 0], open: true, round: true, c: '#5A5F67', w: 0.6},
  ])});
  add({...m, id: 'tankCap', at: [0, -99, 88], bias: 14, mesh: lathe([0, -97.6, 87], [0, -1, 0], [[0, 4], [0.8, 3.8], [1.2, 2.8], [1.3, 0.2]], 22), mat: CHROME, edge: 0.5, marks: [{pts: ring3([0, -99, 87], [0, -1, 0], 1.7, 12), n: [0, -1, 0], round: true, fill: '#3B3F45', c: INK, w: 0.3}]});
  // black side panels: rounded triangle, pressed crease, two louvres
  const cover: [number, number][] = [[28.4, -74.4], [58, -73.6], [60.4, -71], [56.6, -58], [52.6, -55.4], [42, -58.8], [33, -65.4], [27.2, -72]];
  add(...pair({...m, id: 'cover', bias: 8, mesh: prism(cover, 7, 13.4, 1.6), mat: matte('#1A1B1E', '#292B30', '#5A5F67'), edge: 0.8, marks: [
    {pts: [[13.5, -71, 32.6], [13.5, -70, 56], [13.5, -59.4, 53]], n: [1, 0, 0], open: true, c: '#5A5E66', w: 0.6},
    {pts: [[13.5, -67, 38.6], [13.5, -66.6, 48.6]], n: [1, 0, 0], open: true, c: '#060607', w: 1.1}, {pts: [[13.5, -63.8, 41.4], [13.5, -63.4, 47.8]], n: [1, 0, 0], open: true, c: '#060607', w: 1.1},
    ...boltsX(13.5, [[57.2, -71.6], [51.6, -58]], 0.6)]}));
  add(...pegs('peg', [50, -36], 13, 24, 'mid'));
  add(...pair({...m, id: 'pegPlate', bias: 10, mesh: prism([[47, -44.6], [56, -45.6], [57, -37.6], [52.4, -32.6], [47.4, -33.6]], 12, 14, 0.5), mat: matte('#1D1F22', '#2E3035', '#50545B'), edge: 0.5}));
  add({...m, id: 'pedal', bias: 12, mesh: pipe3([[14.6, -34, 53], [16.4, -30.4, 59], [17, -29.4, 64.4], [20, -29.4, 65.6]], 0.9, 4, 8), mat: IRON, edge: 0.45});
  add({...m, id: 'shift', bias: 12, mesh: pipe3([[-14.6, -34, 54], [-15.4, -32, 62], [-16, -32, 68], [-19, -32, 69]], 0.9, 4, 8), mat: IRON, edge: 0.45});
  add({...m, id: 'stand', bias: 6, mesh: pipe3([[-11, -23, 62], [-13, -19, 46], [-14, -17.6, 38]], 1, 2, 8), mat: SATIN, edge: 0.45});

  // ================================================================= rear end
  const r: {seg: Seg} = {seg: 'rear'};
  add(...wheelParts({id: 'rw', z: 0, r: RR, hw: 7.6, rim: 21.6, seg: 'rear', spokes: 'split5', tread: 'road', rimMat, spokeMat, disc: {side: 1, r: 13.5, x: 8.6}, caliper: {mat: cal, at: 35}, hubR: 5}));
  add({...r, id: 'inner', mesh: loft([{z: -7, t: -82, b: -70, w: 8, n: 4}, {z: 10, t: -80, b: -64, w: 9.4, n: 4}, {z: 30, t: -77.6, b: -50, w: 9.4, n: 4}, {z: 49, t: -77, b: -43, w: 9, n: 4}], 2, 20), mat: flat('#0F1012'), edge: 0.5, bias: -10});
  add(arcFender({id: 'undertray', axle: [0, -RR, 0], R: RR + 5.6, a0: 22, a1: 114, w: 8.6, mat: matte('#0E0F11', '#1A1B1E', '#34373D'), seg: 'rear', bias: -4}));
  add({...r, id: 'battery', bias: 0.6, mesh: box([-8.6, -58, 31], [8.6, -44.6, 52]), mat: matte('#17181B', '#282A2E', '#565A61'), edge: 0.5});
  add(...swingarm({poly: [[53, -44.4], [1, -34.4], [-3.4, -30.8], [1.5, -28.4], [52, -37.8]], x0: 9.4, x1: 12.4, mat: matte('#1D1F22', '#30333A', '#5A5F66'), RR, sprR: 9.2, front: [58, -37], guard: [[6, -43.4], [43, -48.6], [44, -45.4], [7, -40.2]]}));
  add(...coilShock('shock', [13.6, -73, 15], [13.6, -39, 4], 'rear', metal('#3A3D43', '#8C9197', '#C4C9CF'), 2.7, 9).flatMap(pair));
  add(...pair({...r, id: 'rail', bias: 2, mesh: pipe3([[10.6, -68, 54], [11.6, -75, 26], [9.6, -81.4, -9]], 1.3, 3, 8), mat: SATIN, edge: 0.5}));
  add(...pair({...r, id: 'pilHang', bias: 6, mesh: pipe3([[11.4, -66, 30], [12.6, -50, 18], [13, -42, 14]], 1.1, 2, 8), mat: SATIN, edge: 0.45}));
  add(...pegs('pilPeg', [12, -42], 13, 20.4, 'rear', 8));
  const top = (z: number) => { let i = 0; while (i < SEATS.length - 2 && SEATS[i + 1].z < z) i++; const a = SEATS[i], b = SEATS[i + 1]; return a.t + ((b.t - a.t) * (z - a.z)) / (b.z - a.z); };
  const across = (z: number, w: number, c: string): Mark => ({pts: [-1, -0.5, 0, 0.5, 1].map((k) => [k * 9.6, top(z) - 0.4 + k * k * 1.3, z] as P3), n: [0, -1, 0], open: true, round: true, c, w});
  add({...r, id: 'seat', bias: 4, mesh: loft(SEATS, 4, 30), mat: SEAT, edge: 0.95, marks: [across(17, 0.8, '#050506'), across(16, 0.5, '#4A4E55'), ...[-6, 1, 8].map((z) => across(z, 0.5, '#34363B')), ...seatStitch(SEATS, [[-12, -84.4], [0, -82.8], [12, -81.2], [24, -79.2], [38, -78.2], [52, -79]], '#8A8E95')]});

  // ================================================================= tail (in front of the rider, seen from behind)
  const t: {seg: Seg} = {seg: 'near'};
  add(...pair({...t, id: 'grab', bias: 3, mesh: pipe3([[11.6, -78, 16], [12.8, -83, -4], [10.6, -86, -14]], 1, 3, 8), mat: BLACK, edge: 0.45}));
  const fen: [number, number, number][] = [[-4, -82, 7], [-12, -81.6, 7], [-19, -79, 6.4], [-25, -73.4, 5.4], [-30, -65.6, 4.6], [-33.4, -59, 4]];
  add({...t, id: 'fender', bias: 2, mat: BLACK, edge: 0.8, mesh: gridMesh(fen.map(([z, y, w]) => Array.from({length: 14}, (_, j) => { const a = (j / 14) * Math.PI * 2; const c = Math.cos(a); return [w * c, y + (Math.sin(a) < 0 ? 0 : 1.4) + 1.8 * c * c, z] as P3; })))});
  add({...t, id: 'tail', bias: 3, mesh: lathe([0, -82.4, -8], [0, 0, -1], [[0, 4.6], [6, 4.6], [8.6, 4.4], [9.2, 3.8]], 26), mat: BLACK, edge: 0.7, marks: [
    {pts: ring3([0, -82.4, -17.3], [0, 0, -1], 3.7, 22), n: [0, 0, -1], round: true, fill: brake ? '#FF2A1F' : '#8E1712', c: INK, w: 0.5},
    {pts: ring3([0, -82.4, -17.4], [0, 0, -1], 2.5, 18), n: [0, 0, -1], round: true, c: brake ? '#FFD2CA' : '#D0544A', w: 0.6},
  ]});
  add(...[1, -1].flatMap((s) => bulletInd('rind' + s, [s * 4.6, -73, -22], [s * 14, -72.4, -23.6], (s > 0 ? 'right' : 'left') === indicator, 'near').map((p) => ({...p, bias: (p.bias ?? 0) + 4}))));
  add(...blankPlate([0, -62, -33.6], 18.6, 12.6, 5.4));
  return P;
};
