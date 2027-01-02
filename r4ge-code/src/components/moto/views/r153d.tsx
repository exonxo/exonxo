import React from 'react';
import type {P3} from '../../signals/cam';
import {Glow, INK} from '../ink';
import {box, gridMesh, interpSecs, lathe, loft, loftX, loftZ, merge, Mesh, pipe3, prism, Sec} from './mesh';
import {flat, gloss, Mark, Mat, matte, metal, Part, ring3, Seg, SteerAxis} from './Model';
import {BLACK_PLASTIC, controlParts, IRON, mirrorHead, pair, SATIN, wheelParts} from './parts';
import type {BikeLights} from './ronin3d';
import {isR15Custom} from '../bikes/r15CustomPaint';
import {r15CustomParts} from './r15custom3d';

/**
 * The R15 rider's bike as a solid: numbers from the side view (bikes/R15.tsx, x there = z here). Black, blue pinstripes,
 * blue rim tape and caliper, gold inner fork tubes, one three-slash green claw per flank. No maker or sponsor marks.
 */
const RR = 31.4, FR = 29.6, WB = 132.5;
const RAKE = (25 * Math.PI) / 180;
const fp = (l: number, o = 0, x = 0): P3 => [x, -FR - Math.cos(RAKE) * l - Math.sin(RAKE) * o, WB - Math.sin(RAKE) * l + Math.cos(RAKE) * o];
export const R15_AXIS: SteerAxis = {o: fp(0, -5), d: [0, -Math.cos(RAKE), -Math.sin(RAKE)]};

const BLUE = '#1F5BFF';
const GREEN = '#3BE36B';
const PAINT: Mat = gloss('#131417', '#212328', '#4E535C');
/** the fairing skips the sun spot: it would sit on the nose graphics */
const FAIRING: Mat = {...PAINT, tones: PAINT.tones.filter((t) => t.k !== 'h')};
const MATTE: Mat = matte('#1A1B1E', '#292B30', '#454950');
const SEAT: Mat = matte('#121314', '#1F2023', '#33353A');
const ALU: Mat = metal('#5C6168', '#959AA1', '#DDE0E4');
const GOLD: Mat = metal('#8A6A1E', '#C9A23A', '#F4DE92');
const BLUE_MAT: Mat = metal('#143A9E', '#1F5BFF', '#8FB0FF');

const FAIR: Sec[] = [
  {z: 63, t: -80, b: -68, w: 14.5, n: 3}, {z: 74, t: -81, b: -58, w: 18.4, n: 3}, {z: 86, t: -83, b: -51.6, w: 20.4, n: 2.8}, {z: 98, t: -85.6, b: -50.4, w: 21.8, n: 2.7}, {z: 110, t: -89.4, b: -56, w: 22.4, n: 2.6},
  {z: 121, t: -89.4, b: -63, w: 20.6, n: 2.5}, {z: 130, t: -85.8, b: -66, w: 16.4, n: 2.4}, {z: 137.4, t: -80.8, b: -68.4, w: 10.6, n: 2.3}, {z: 142, t: -76, b: -69.6, w: 5, n: 2.2}, {z: 143.8, t: -74, b: -70.6, w: 1.6, n: 2},
];
const BELLY: Sec[] = [
  {z: 55, t: -34, b: -17.6, w: 9, n: 3}, {z: 60, t: -46, b: -17, w: 12.4, n: 3}, {z: 70, t: -57, b: -17, w: 15, n: 3}, {z: 86, t: -58, b: -17.2, w: 16.4, n: 3}, {z: 98, t: -58, b: -20, w: 16.2, n: 3}, {z: 107, t: -58, b: -32, w: 14.6, n: 3}, {z: 113.6, t: -58, b: -46, w: 12.4, n: 3},
];
const TANK: Sec[] = [
  {z: 50.6, t: -86, b: -80.6, w: 7}, {z: 56, t: -91.4, b: -79.8, w: 11.4}, {z: 64, t: -95.2, b: -79.4, w: 15, mid: 0.6}, {z: 76, t: -96.8, b: -79.4, w: 17, mid: 0.6}, {z: 87, t: -95.8, b: -80, w: 16.2, mid: 0.6}, {z: 94, t: -92.4, b: -81.6, w: 13}, {z: 97, t: -88, b: -84, w: 8},
];
const TAIL: Sec[] = [
  {z: 34, t: -84.6, b: -78.6, w: 11.4, n: 2.6}, {z: 24, t: -90, b: -80.4, w: 11.8, n: 2.6}, {z: 10, t: -95.6, b: -85, w: 10.8, n: 2.6}, {z: -4, t: -98.8, b: -89.6, w: 8.6, n: 2.6}, {z: -15, t: -100.6, b: -94, w: 6.4, n: 2.6}, {z: -23, t: -101.8, b: -97.4, w: 4.4, n: 2.6},
];
const SEATS: Sec[] = [{z: 13, t: -87.4, b: -80.6, w: 8.6}, {z: 18, t: -85.4, b: -79.6, w: 11}, {z: 28, t: -83.4, b: -78.8, w: 12.6}, {z: 40, t: -83.6, b: -78.8, w: 11.6}, {z: 52, t: -86.4, b: -80, w: 7.6}];

const side = (secs: Sec[], pts: [number, number][], s: 1 | -1, off = 0.25): P3[] => pts.map(([z, y]) => [s * (loftX(secs, z, y) + off), y, z]);
/** shape on the nose, given as seen from the front: [x, y][] */
const nose = (pts: [number, number][], off = 0.3): P3[] => pts.map(([x, y]) => [x, y, loftZ(FAIR, x, y) + off]);

export const r15Parts = ({brake = false, headlight = true, indicator = null, livery}: BikeLights = {}): Part[] => {
  if (isR15Custom(livery)) return r15CustomParts({brake, headlight, indicator, livery});
  const P: Part[] = [];
  const add = (...p: Part[]) => P.push(...p);
  const lit = (s: number) => (s > 0 ? 'right' : 'left') === indicator;

  // ================================================================= front end
  add(...wheelParts({id: 'fw', z: WB, r: FR, hw: 5, rim: 21.4, seg: 'front', steer: true, spokes: 'y5', tread: 'road', rimMat: matte('#141518', '#26282C', '#50545B'), spokeMat: matte('#1B1C20', '#33363C', '#6E737B'), stripe: BLUE, disc: {side: 1, r: 14.5, x: 5.9}, caliper: {mat: BLUE_MAT, at: 150}}));
  const f: {seg: Seg; steer: boolean} = {seg: 'front', steer: true};
  add(...pair({...f, id: 'forkLo', unsprung: true, mesh: pipe3([fp(-1, 0, 8), fp(31, 0, 8)], 2, 1, 14), mat: GOLD, edge: 0.6, at: fp(12, 3, 8)}));
  add(...pair({...f, id: 'forkFoot', unsprung: true, mesh: pipe3([fp(-3, 0, 8), fp(7, 0, 8)], 2.7, 1, 14), mat: SATIN, edge: 0.6, at: fp(4, 4, 8.2), marks: [{pts: ring3(fp(0, 0, 10.8), [1, 0, 0], 1.5, 14), n: [1, 0, 0], fill: '#A6AAB0', c: INK, w: 0.4}]}));
  add(...pair({...f, id: 'forkUp', mesh: pipe3([fp(27.5, 0, 8), fp(67, 0, 8)], [3.1, 3.1], 1, 16), mat: gloss('#141517', '#222428', '#4A4E55', '#8A9098'), edge: 0.8, at: fp(47), bias: -4}));
  // front mudguard: thin shell round the tyre, blue line on the crown
  const guard = (inner: number): P3[][] => [-22, -8, 6, 20, 34, 48, 58].map((a0) => { const a = ((a0 + 74) * Math.PI) / 180; const w = 6 - Math.abs(a0 - 14) * 0.03; return Array.from({length: 11}, (_, j) => { const x = -1 + (2 * j) / 10; const R = FR + 3.6 - inner - 3.2 * x * x * x * x; return [x * w, -FR - R * Math.sin(a), WB + R * Math.cos(a)] as P3; }); });
  add({...f, id: 'guard', unsprung: true, bias: 3, mesh: gridMesh(guard(0), false, false, true), mat: PAINT, edge: 0.75, marks: [-1, 1].map((s) => ({pts: [54, 66, 80, 94, 108, 122].map((d) => { const a = (d * Math.PI) / 180; const R = FR + 3.4; return [s * 4.1, -FR - R * Math.sin(a), WB + R * Math.cos(a)] as P3; }), n: [s * 0.3, -1, 0.35] as P3, open: true, round: true, c: BLUE, w: 0.8}))});
  add(...pair({...f, id: 'guardStay', unsprung: true, mesh: prism([[122, -52], [128, -60], [133, -58], [128, -40], [122, -40]], 5.6, 6.6), mat: PAINT, edge: 0.5}));
  add({...f, id: 'yokeLo', mesh: box(fp(48, -4, -11), fp(51, 3, 11)), mat: SATIN, edge: 0.5});
  add({...f, id: 'yokeUp', mesh: box(fp(65, -5, -11), fp(67.4, 3, 11)), mat: SATIN, edge: 0.6, marks: [8, -8].map((x) => ({pts: ring3(fp(67.6, 0, x), [0, -1, -0.45], 2, 14), n: [0, -1, 0] as P3, fill: '#1F3F8F', c: INK, w: 0.4}))});
  const lever = metal('#5C6168', '#8E939A', '#DDE0E4');
  add(...pair({...f, id: 'clip', mesh: pipe3([fp(61, 0, 8), [23, -93.8, 96.5]], 1.4, 1, 10), mat: SATIN, edge: 0.5}));
  add(...controlParts('cR', [23, -93.8, 96.5], [32.2, -93.2, 95], 'front', lever, {reservoir: true, end: BLUE_MAT}), ...controlParts('cL', [-23, -93.8, 96.5], [-32.2, -93.2, 95], 'front', lever, {end: BLUE_MAT}));
  add({...f, id: 'hoseR', edge: 0.3, mat: BLACK_PLASTIC, mesh: pipe3([[17, -95, 100], [12, -92, 106], fp(48, 5, 10.6), fp(28, 4, 11), fp(12, 0, 9.4)], 0.6, 4, 6), at: fp(30, 6, 11), bias: -14});

  const n: {seg: Seg} = {seg: 'front'};
  // radiator between the fork legs and the lower fairing
  add({...n, id: 'rad', bias: -8, mesh: box([-11, -57, 108], [11, -33, 111]), mat: matte('#17181A', '#24262A'), edge: 0.6, marks: [...Array.from({length: 9}, (_, i): Mark => ({pts: [[-10, -55 + i * 2.5, 111.1], [10, -55 + i * 2.5, 111.1]], n: [0, 0, 1], open: true, c: '#50555D', w: 0.4})), ...[-6, 0, 6].map((x): Mark => ({pts: [[x, -56, 111.2], [x, -34, 111.2]], n: [0, 0, 1], open: true, c: '#0A0A0B', w: 0.5}))]});

  // upper fairing with its face: hooded eyes, centre projector, intake, blue edges, claw on each flank
  const eye = (s: 1 | -1): Mark[] => [
    {pts: nose([[s * 2.6, -77.2], [s * 8, -80.2], [s * 14, -83], [s * 15.6, -81.4], [s * 10, -77.6], [s * 4, -75.6]]), n: [0, 0, 1], fill: '#0B0C0E', c: INK, w: 0.5},
    {pts: nose([[s * 3.6, -77], [s * 8.4, -79.4], [s * 14, -82.2], [s * 14.4, -81.6], [s * 9, -78.2], [s * 4.4, -76.2]], 0.5), n: [0, 0, 1], fill: headlight ? '#FFFFFF' : '#B9C6D4'},
    {pts: nose([[s * 3.4, -69.4], [s * 8, -70.2], [s * 13.4, -71.4], [s * 12.6, -67.8], [s * 7, -67.4]], 0.4), n: [0, 0, 1], fill: '#08090A', c: '#3B3F45', w: 0.4},
    {pts: nose([[s * 2.4, -70.6], [s * 8, -71.6], [s * 14.6, -73], [s * 17.4, -74.8]], 0.5), n: [0, 0, 1], open: true, c: BLUE, w: 1},
  ];
  const flankMarks = (s: 1 | -1): Mark[] => [
    {pts: side(FAIR, [[80, -73.6], [92, -76.4], [108, -79], [119, -77], [122, -73.4], [112, -67], [98, -59.6], [86, -58.6]], s), n: [s, 0, 0], fill: '#202226', c: '#07080A', w: 0.55},
    {pts: side(FAIR, [[101, -63.6], [117, -71.4], [120.4, -69.8], [107, -61]], s, 0.4), n: [s, 0, 0], fill: '#060607', c: '#3B3F45', w: 0.4},
    ...[0, 1, 2].map((k): Mark => { const z = 88 + k * 4.8; const y = -75.2 - k * 0.8; return {pts: side(FAIR, [[z, y], [z + 2.4, y + 4.8], [z + 3.2, y + 9], [z + 2.4, y + 13.6], [z + 4.2, y + 12.8], [z + 5.2, y + 8.6], [z + 4.2, y + 4]], s, 0.6), n: [s, 0, 0.1], round: true, fill: GREEN}; }),
    {pts: side(FAIR, [[136, -69.6], [124, -65.2], [112, -59], [100, -53.6]], s, 0.5), n: [s, 0, 0], open: true, round: true, c: BLUE, w: 1.1},
    {pts: side(FAIR, [[68, -78.4], [82, -80.6], [96, -82.8], [110, -86]], s, 0.4), n: [s, -0.4, 0], open: true, round: true, c: '#5C626B', w: 0.6},
    ...([[84, -61], [118, -80], [74, -76]] as [number, number][]).map(([z, y]): Mark => ({pts: ring3([s * (loftX(FAIR, z, y) + 0.4), y, z], [1, 0, 0], 0.7, 9), n: [s, 0, 0], fill: '#6A6F77', c: INK, w: 0.25})),
  ];
  add({...n, id: 'fairing', bias: 8, at: [0, -74, 118], mesh: loft(FAIR, 4, 44), mat: FAIRING, edge: 0.95, marks: [
    ...flankMarks(1), ...flankMarks(-1), ...eye(1), ...eye(-1),
    {pts: nose([[-3.4, -73.4], [3.4, -73.4], [2.6, -70.6], [-2.6, -70.6]], 0.5), n: [0, 0, 1], fill: '#07080A', c: '#50555D', w: 0.5},
    {pts: ring3([0, -72, 144.4], [0, 0, 1], 1.7, 18), n: [0, 0, 1], round: true, fill: headlight ? '#FFF7DD' : '#2B3440', c: '#8A9098', w: 0.5},
    {pts: nose([[-1.4, -84.6], [0, -79], [1.4, -84.6]], 0.3), n: [0, -0.5, 1], open: true, c: '#50555D', w: 0.5},
  ], draw: (v) => { const q = v.cam.p([0, -72, 146]); return headlight && v.eye[2] > 146 ? <Glow cx={q[0]} cy={q[1]} r={22} color="#FFF3C4" o={0.45} /> : null; }});
  // smoked screen: curved sheet, see-through
  const scr: [number, number, number][] = [[137, -81.4, 8.4], [131.6, -87.6, 11.8], [124.4, -95.6, 13.4], [118, -103.4, 12.6], [113.6, -108.8, 9.8], [111.4, -111.4, 5.6]];
  const scrF = interpSecs(scr.map(([z, y, w], i) => ({z: i, t: y, b: z, w})), 4).map((q): [number, number, number] => [q.b, q.t, q.w]);
  const scrMesh: Mesh = gridMesh(scrF.map(([z, y, w]) => Array.from({length: 25}, (_, j) => { const x = -1 + j / 12; return [x * w, y + x * x * 1.6, z - x * x * 9.5] as P3; })), false, false, true);
  add({...n, id: 'screen', bias: 13, at: [0, -96, 124], mesh: scrMesh, mat: {fill: '#46525F', o: 0.66, tones: [{k: 'd', lo: 0.6, fill: '#6E7F90'}, {k: 'h', lo: 0.92, fill: '#F3EFE6', o: 0.55}]}, edge: 0.7, marks: [
    {pts: [[-6.6, -88, 129.6], [-7.4, -96, 122], [-6, -104, 116.4]], open: true, round: true, c: '#F3EFE6', w: 0.8, o: 0.6},
    ...[[-10.6, -87.6, 124.4], [10.6, -87.6, 124.4], [-12, -95, 116], [12, -95, 116]].map((p): Mark => ({pts: ring3(p as P3, [0, -0.6, 1], 0.6, 8), fill: '#17181B'})),
  ]});
  // instrument cluster behind the screen
  add({...n, id: 'dash', bias: 2, mesh: box([-8.6, -99.4, 108], [8.6, -91.6, 110.4]), mat: BLACK_PLASTIC, edge: 0.5, marks: [{pts: [[-7.4, -98.6, 107.9], [7.4, -98.6, 107.9], [7.4, -92.6, 107.9], [-7.4, -92.6, 107.9]], n: [0, 0, -1], fill: '#0D1622'}, {pts: [[-6.6, -97.4, 107.8], [2.6, -97.4, 107.8]], n: [0, 0, -1], open: true, c: '#E9F4FF', w: 0.8}, {pts: [[-1, -94.8, 107.8], [2.6, -94.8, 107.8]], n: [0, 0, -1], open: true, c: '#E9F4FF', w: 2}, {pts: [[4.6, -94.8, 107.8], [5.8, -94.8, 107.8]], n: [0, 0, -1], open: true, c: '#4776B8', w: 2}]});
  // fairing mirrors with built-in indicators
  add(...[1, -1].flatMap((s): Part[] => [
    {...n, id: 'mStay' + s, bias: 6, mesh: pipe3([[s * 13, -84, 121], [s * 21.6, -98, 125.6], [s * 28, -104.4, 128.6]], 1, 4, 8), mat: SATIN, edge: 0.5},
    {...mirrorHead('m' + s, [s * 31.5, -106, 128.5], 6.6, 3.5, PAINT, 'front', false, 2.8), bias: 9},
    {...n, id: 'mInd' + s, bias: 13, at: [s * 33, -106, 131], marks: [{pts: [[s * 29.6, -105.4, 131.6], [s * 35.6, -105.8, 131.1], [s * 35, -104.4, 131], [s * 30, -104.2, 131.5]], n: [0, 0, 1], fill: lit(s) ? '#FFE07A' : '#C8812C', c: INK, w: 0.3}]},
  ]));

  // ================================================================= middle
  const m: {seg: Seg} = {seg: 'mid'};
  add({...m, id: 'core', bias: -16, mesh: loft([{z: 46, t: -82, b: -28, w: 8, n: 4}, {z: 62, t: -82, b: -24, w: 9, n: 4}, {z: 90, t: -82, b: -24, w: 9, n: 4}, {z: 106, t: -82, b: -50, w: 8, n: 4}], 2, 20), mat: flat('#0D0E10'), edge: 0.4});
  add({...m, id: 'belly', bias: -1, mesh: loft(BELLY, 4, 36), mat: MATTE, edge: 0.95, marks: ([1, -1] as const).flatMap((s): Mark[] => [
    {pts: side(BELLY, [[68, -42], [104, -44], [97, -30], [73, -28]], s), n: [s, 0, 0], fill: '#101113', c: '#07080A', w: 0.5},
    ...[0, 1, 2, 3].map((k): Mark => ({pts: side(BELLY, [[75 + k * 6, -39.6], [79 + k * 6, -31.6]], s, 0.4), n: [s, 0, 0], open: true, c: '#454950', w: 1})),
    {pts: side(BELLY, [[60, -20.4], [72, -20], [88, -20.4], [98, -23]], s, 0.3), n: [s, 0, 0], open: true, round: true, c: BLUE, w: 1},
    {pts: side(BELLY, [[66, -52], [84, -53], [108, -53]], s, 0.3), n: [s, 0, 0], open: true, round: true, c: '#08090A', w: 0.6},
    ...([[64, -26], [108, -50], [72, -50]] as [number, number][]).map(([z, y]): Mark => ({pts: ring3([s * (loftX(BELLY, z, y) + 0.4), y, z], [1, 0, 0], 0.7, 9), n: [s, 0, 0], fill: '#6A6F77', c: INK, w: 0.25})),
  ])});
  // engine glimpsed behind the fairing
  add(...pair({...m, id: 'case', bias: -2, mesh: prism([[48, -40], [51, -52], [60, -56], [72, -55], [74, -26], [58, -24], [50, -30]], 8, 12.6, 1), mat: matte('#1D1F22', '#33363B', '#5E636A'), edge: 0.6, marks: [{pts: ring3([12.7, -38, 60], [1, 0, 0], 5.4, 26), n: [1, 0, 0], round: true, fill: '#26282C', c: '#0A0A0B', w: 0.6}, ...[0, 72, 144, 216, 288].map((a): Mark => ({pts: ring3([12.8, -38 - 4.2 * Math.sin((a * Math.PI) / 180), 60 + 4.2 * Math.cos((a * Math.PI) / 180)], [1, 0, 0], 0.55, 8), n: [1, 0, 0], fill: '#8D9298'}))]}));
  add({...m, id: 'tank', bias: 3, mesh: loft(TANK, 4, 36), mat: PAINT, edge: 0.95, marks: [...([1, -1] as const).flatMap((s): Mark[] => [
    {pts: side(TANK, [[56, -84.6], [62, -87.6], [72, -90], [83, -89.4], [80, -85.4], [70, -83.4], [58, -83]], s), n: [s, 0, 0], round: true, fill: '#1C1E22', c: '#07080A', w: 0.5},
    {pts: side(TANK, [[58, -91.4], [66, -94], [78, -95], [90, -92.6]], s, 0.3), n: [s, -1, 0], open: true, round: true, c: BLUE, w: 0.7},
  ])]});
  add({...m, id: 'cap', bias: 12, mesh: lathe([0, -96.6, 80], [0, -1, 0], [[0, 3.4], [0.7, 3.2], [0.8, 0.2]], 22), mat: metal('#26282C', '#3B3F45', '#8A9098'), edge: 0.45});
  add(...pair({...m, id: 'sidePanel', bias: 5, mesh: prism([[24, -78], [62, -79.6], [67, -64], [59, -52], [46, -50], [30, -66]], 7, 12, 1.4), mat: MATTE, edge: 0.7, marks: [{pts: [[12.1, -74.6, 32], [12.1, -75.8, 58], [12.1, -65, 61], [12.1, -56, 54], [12.1, -55, 48], [12.1, -66, 36]], n: [1, 0, 0], c: '#07080A', w: 0.6}, {pts: ring3([12.1, -58, 57.4], [1, 0, 0], 1.3, 12), n: [1, 0, 0], fill: '#6A6F77', c: INK, w: 0.4}]}));
  // rear-set hangers, pegs, pedal
  add(...pair({...m, id: 'hanger', bias: 9, mesh: prism([[34, -50], [45, -51], [49, -40], [46.6, -32], [40, -31], [36, -40]], 11.4, 13.4, 0.5), mat: ALU, edge: 0.5, marks: [[42, -44.6, 1.7], [41, -36.4, 1.2]].map(([z, y, q]) => ({pts: ring3([13.5, y, z], [1, 0, 0], q, 14), n: [1, 0, 0] as P3, fill: '#34373C', c: INK, w: 0.35}))}));
  add(...pair({...m, id: 'peg', bias: 12, mesh: pipe3([[13, -37, 43], [22.6, -37.4, 42.6]], 1.5, 1, 10), mat: metal('#2A2C30', '#6A6F77', '#B9BEC6'), edge: 0.5}));
  add({...m, id: 'pedal', bias: 12, mesh: pipe3([[14, -34, 45], [15, -31, 52], [17.4, -30.4, 57]], 0.85, 4, 8), mat: IRON, edge: 0.45}, {...m, id: 'shift', bias: 12, mesh: pipe3([[-14, -34, 45], [-15, -32.6, 53], [-18, -32.4, 58]], 0.85, 4, 8), mat: IRON, edge: 0.45});

  // ================================================================= rear end
  const r: {seg: Seg} = {seg: 'rear'};
  add(...wheelParts({id: 'rw', z: 0, r: RR, hw: 7.2, rim: 21.6, seg: 'rear', spokes: 'y5', tread: 'road', rimMat: matte('#141518', '#26282C', '#50545B'), spokeMat: matte('#1B1C20', '#33363C', '#6E737B'), stripe: BLUE, disc: {side: 1, r: 11, x: 8.2}, caliper: {mat: matte('#1D1F22', '#34373C', '#6A6F77'), at: 40}, hubR: 5}));
  add({...r, id: 'inner', bias: -9, mesh: loft([{z: 6, t: -88, b: -72, w: 7, n: 4}, {z: 22, t: -82, b: -62, w: 8.4, n: 4}, {z: 46, t: -80, b: -44, w: 8.4, n: 4}], 2, 20), mat: flat('#0F1012'), edge: 0.5});
  const armP: [number, number][] = [[50, -50.4], [30, -50], [12, -37.4], [1, -34.4], [-3, -30.6], [1.5, -28.2], [14, -28.2], [30, -40.6], [50, -42]];
  add(...pair({...r, id: 'arm', unsprung: true, bias: 3, mesh: prism(armP, 9, 11.8, 0.8), mat: ALU, edge: 0.7, marks: [{pts: [[11.9, -46, 42], [11.9, -45, 30], [11.9, -34, 12], [11.9, -31.6, 5]], n: [1, 0, 0], open: true, round: true, c: '#4A4E55', w: 0.9}, {pts: ring3([12, -RR, 0], [1, 0, 0], 2.5, 14), n: [1, 0, 0], fill: '#34373C', c: INK, w: 0.4}, {pts: ring3([12.1, -RR, 0], [1, 0, 0], 1.3, 10), n: [1, 0, 0], fill: '#C4C9CF', c: INK, w: 0.3}]}));
  add({...r, id: 'sprocket', unsprung: true, bias: 1, mesh: lathe([-8.4, -RR, 0], [-1, 0, 0], [[0, 9.4], [0.7, 9.4], [0.7, 6], [0.3, 0.2]], 36), mat: metal('#2A2C30', '#4A4E55', '#8A9098'), edge: 0.45});
  add({...r, id: 'chain', unsprung: true, bias: 1.6, at: [-9.2, -38, 20], marks: ([[-RR - 9.4, -46], [-RR + 9.2, -38.6]] as [number, number][]).flatMap(([y0, y1]): Mark[] => [{pts: [[-9.2, y0, 0], [-9.2, y1, 56]], open: true, c: INK, w: 2}, {pts: [[-9.2, y0, 0], [-9.2, y1, 56]], open: true, c: '#7A7F86', w: 1.1, dash: '0.9 0.6'}])});
  add({...r, id: 'hugger', unsprung: true, bias: 1, mat: MATTE, edge: 0.6, mesh: gridMesh([52, 66, 80, 95, 110, 124].map((d) => { const a = (d * Math.PI) / 180; return Array.from({length: 11}, (_, j) => { const x = -1 + j / 5; const R = RR + 3.4 - 3.4 * x * x * x * x; return [x * 8, -RR - R * Math.sin(a), R * Math.cos(a)] as P3; }); }), false, false, true)});
  // angular muffler on the right with an alloy cap
  add({...r, id: 'exPipe', bias: 4, mesh: pipe3([[6, -24, 88], [10, -23.4, 74], [12.6, -25, 57]], 2, 4, 12), mat: metal('#1D1F22', '#34373C', '#8A9098'), edge: 0.5});
  const CAN: Sec[] = [{z: 57, t: -27.4, b: -22.8, w: 2.4, x: 12.8, n: 3}, {z: 50, t: -33, b: -21.4, w: 4, x: 13, n: 3.6}, {z: 30, t: -39, b: -27.4, w: 4.4, x: 13.6, n: 3.6}, {z: 0, t: -48.4, b: -36.4, w: 4.6, x: 14.4, n: 3.6}];
  const canSide = (z: number, y: number, off = 0.2): P3 => { const x = 13 + ((50 - z) / 50) * 1.4 + 4.3 + off; return [x, y, z]; };
  add({...r, id: 'can', at: [40, -40, 4], bias: 11, mesh: loft(CAN, 5, 28), mat: matte('#17181B', '#2A2C31', '#5A5F66'), edge: 0.9, marks: [{pts: [canSide(46, -30), canSide(24, -37), canSide(4, -43.2)], n: [1, 0, 0], open: true, c: '#07080A', w: 0.6}, {pts: [canSide(40, -27.6), canSide(6, -38.4), canSide(6, -41), canSide(38, -31)], n: [1, 0, 0], fill: '#101113'}, {pts: [canSide(36, -29.6, 0.3), canSide(12, -37.2, 0.3)], n: [1, 0, 0], open: true, c: BLUE, w: 0.8}]});
  add({...r, id: 'canCap', bias: 12, at: [40, -40, 2], mesh: loft([{z: 0.4, t: -48.6, b: -36.2, w: 4.8, x: 14.4, n: 3.6}, {z: -7, t: -51, b: -38.8, w: 4.9, x: 14.6, n: 3.6}, {z: -10.4, t: -50.6, b: -40.6, w: 4, x: 14.7, n: 3.4}], 3, 28), mat: metal('#8A8F96', '#B9BEC4', '#F0F2F4'), edge: 0.6, marks: [{pts: ring3([14.7, -45.6, -10.6], [0, 0, 1], 2.7, 18), n: [0, 0, -1], round: true, fill: '#070708', c: INK, w: 0.5}, {pts: ring3([14.7, -45.6, -10.7], [0, 0, 1], 3.2, 18), n: [0, 0, -1], round: true, c: '#6A6F77', w: 0.4}]});
  add({...r, id: 'seat', bias: 5, mesh: loft(SEATS, 4, 28), mat: SEAT, edge: 0.9, marks: ([1, -1] as const).map((s): Mark => ({pts: side(SEATS, [[17, -82.4], [28, -81.2], [40, -81.4], [48, -83]], s, 0.2), n: [s, -0.5, 0], open: true, round: true, c: '#4A4E55', w: 0.5, dash: '1.2 0.9'}))});
  add(...pair({...r, id: 'pilHang', bias: 1, mesh: prism([[22, -60], [30, -74], [33, -73], [27, -58]], 9.6, 11, 0.3), mat: ALU, edge: 0.45}), ...pair({...r, id: 'pilPeg', bias: 8, mesh: pipe3([[11, -58.8, 21.6], [18, -59, 21]], 1.3, 1, 8), mat: matte('#141517', '#26282C', '#4A4E55'), edge: 0.45}));

  // ================================================================= tail
  const t: {seg: Seg} = {seg: 'near'};
  add({...t, id: 'under', bias: -1, mesh: loft([{z: 20, t: -86, b: -78, w: 9}, {z: 2, t: -92, b: -83.6, w: 8}, {z: -12, t: -96, b: -89, w: 5.6}, {z: -20, t: -98.6, b: -95, w: 3.4}], 3, 20), mat: MATTE, edge: 0.6});
  add({...t, id: 'tail', bias: 3, mesh: loft(TAIL, 4, 30), mat: PAINT, edge: 0.9, marks: [
    ...([1, -1] as const).map((s): Mark => ({pts: side(TAIL, [[28, -83.6], [12, -89.8], [-4, -94], [-18, -98.2]], s, 0.3), n: [s, 0, 0], open: true, round: true, c: BLUE, w: 0.9})),
    {pts: [[0, -100.4, -9], [0, -102, -22.6]], n: [0, -1, -0.4], open: true, c: '#050506', w: 1},
  ]});
  add({...t, id: 'pad', bias: 6, mesh: loft([{z: 16, t: -94.4, b: -91.6, w: 8.4, n: 3}, {z: 8, t: -97.6, b: -93, w: 8.8, n: 3}, {z: -4, t: -100.2, b: -96, w: 7, n: 3}, {z: -9, t: -100.8, b: -98, w: 5, n: 3}], 3, 24), mat: SEAT, edge: 0.6});
  // V-shaped LED tail lamp under the tip
  const lp = (x: number, y: number, d = 0): P3 => [x, y, -23.4 + Math.abs(x) * 0.55 - d];
  add({...t, id: 'lamp', bias: 9, at: [0, -97.6, -24], marks: [
    {pts: [lp(-6, -98), lp(-1.2, -96.6), lp(0, -97), lp(1.2, -96.6), lp(6, -98), lp(5.2, -100.2), lp(0, -99.4), lp(-5.2, -100.2)], n: [0, 0, -1], fill: brake ? '#FF2A1F' : '#8E1712', c: INK, w: 0.6},
    ...[1, -1].map((s): Mark => ({pts: [lp(s * 0.9, -98.1, 0.2), lp(s * 5, -99.1, 0.2)], n: [0, 0, -1], open: true, c: brake ? '#FFD2CA' : '#D0544A', w: 0.6})),
  ]});
  // tail tidy, indicators, blank plate
  add({...t, id: 'tidy', bias: 2, mesh: merge([box([-3.6, -88, -13], [3.6, -84, -8]), pipe3([[0, -86, -11], [0, -84, -18], [0, -80.4, -26], [0, -73, -30.4], [0, -66, -33]], [2.4, 2.1, 1.8, 1.6, 1.6], 1, 10)]), mat: BLACK_PLASTIC, edge: 0.6});
  add(...[1, -1].flatMap((s): Part[] => [
    {...t, id: 'iStalk' + s, bias: 3, mesh: pipe3([[s * 2, -71, -31.6], [s * 11, -69.6, -34]], 0.7, 1, 8), mat: SATIN, edge: 0.4},
    {...t, id: 'iHead' + s, bias: 4, mesh: lathe([s * 12.6, -69.4, -36], [0, 0, 1], [[0, 0.3], [0.4, 1.7], [1.6, 2.1], [3.6, 1.5], [4.2, 0.2]], 18), mat: BLACK_PLASTIC, edge: 0.45, marks: [{pts: ring3([s * 12.6, -69.4, -35.9], [0, 0, 1], 1.6, 14), n: [0, 0, -1], round: true, fill: lit(s) ? '#FFE07A' : '#C8812C'}]},
  ]));
  const plate = (x: number, v: number, off = 0): P3 => [x, -66.4 + v * 12, -34.2 - v * 3.4 - off];
  add({...t, id: 'plate', bias: 5, at: [0, -60, -36], mesh: {v: [plate(-9.6, 0), plate(9.6, 0), plate(9.6, 1), plate(-9.6, 1), plate(-9.6, 0, -0.6), plate(9.6, 0, -0.6), plate(9.6, 1, -0.6), plate(-9.6, 1, -0.6)], f: [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], smooth: false}, mat: flat('#E9E7E0'), edge: 0.7, marks: [
    {pts: [plate(-8.8, 0.1, 0.1), plate(8.8, 0.1, 0.1), plate(8.8, 0.9, 0.1), plate(-8.8, 0.9, 0.1)], n: [0, -0.25, -1], c: '#B9B5AA', w: 0.45},
    ...[-6.4, 6.4].map((x): Mark => ({pts: ring3(plate(x, 0.2, 0.2), [0, -0.25, -1], 0.5, 8), n: [0, -0.25, -1], fill: '#8C9095'})),
  ]});
  add({...t, id: 'plateLamp', bias: 6, mesh: box([-2.4, -68.4, -35], [2.4, -66.2, -33.4]), mat: BLACK_PLASTIC, edge: 0.4});
  add({...t, id: 'reflector', bias: 6, at: [0, -52, -38], marks: [{pts: [[-3.2, -53, -38], [3.2, -53, -38], [3.2, -51.4, -38.2], [-3.2, -51.4, -38.2]], n: [0, 0, -1], fill: '#A11E18', c: INK, w: 0.4}]});
  return P;
};
