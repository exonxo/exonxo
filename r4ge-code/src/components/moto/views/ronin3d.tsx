import React from 'react';
import {staticFile} from 'remotion';
import type {P3} from '../../signals/cam';
import {a3, cross3, m3, n3, s3} from '../../signals/cam';
import {Glow, INK} from '../ink';
import {box, gridMesh, lathe, loft, loftX, merge, pipe3, prism, Sec} from './mesh';
import {flat, gloss, Mark, Mat, matte, metal, Part, ring3, Seg, SteerAxis} from './Model';
import {BLACK_PLASTIC, controlParts, IRON, mirrorHead, pair, SATIN, slimIndicator, wheelParts} from './parts';

/**
 * The Captain's bike as a solid: same numbers as the side view (bikes/Ronin.tsx, x there = z here) and the old rear rig.
 * All black. High front blade, round lamp, tall right / low left mirror, yellow-black bar pad, engine guard, copper header,
 * short fat carbon can on the right, luggage plate + backrest, blank plate.
 */
const RR = 30.7, FR = 29.3, WB = 136;
const RAKE = (24 * Math.PI) / 180;
/** fork frame: l cm up the steering axis from the front axle, o cm forward */
const fp = (l: number, o = 0, x = 0): P3 => [x, -FR - Math.cos(RAKE) * l - Math.sin(RAKE) * o, WB - Math.sin(RAKE) * l + Math.cos(RAKE) * o];
export const RONIN_AXIS: SteerAxis = {o: fp(0, -5), d: [0, -Math.cos(RAKE), -Math.sin(RAKE)]};

const PAINT: Mat = gloss('#17181B', '#25272B', '#565B63');
const SEAT: Mat = matte('#121314', '#1E1F22', '#303236');
const CARBON: Mat = {fill: '#121315', tones: [{k: 'd', lo: 0.45, fill: '#1D1F22'}, {k: 'd', lo: 0.75, fill: '#33363B'}, {k: 'h', lo: 0.9, fill: '#9BA2AB', o: 0.6}]};
const GOLD: Mat = metal('#8A6A1E', '#D0A93C', '#F4DE92');
const COPPER: Mat = metal('#6E4027', '#B4744C', '#EDC1A0');
const SILVER: Mat = metal('#6C7178', '#AEB3BA', '#E4E7EB');
const FIN = '#8D9298';
const STITCH = '#C6392E';

export const RONIN_TANK: Sec[] = [
  {z: 45.4, t: -83, b: -78.6, w: 4}, {z: 50, t: -88.6, b: -76.6, w: 8.6}, {z: 58, t: -93.6, b: -74.4, w: 12.4, mid: 0.56}, {z: 68, t: -97, b: -72.8, w: 15.4, mid: 0.56},
  {z: 80, t: -98.4, b: -72, w: 16.6, mid: 0.54}, {z: 91, t: -96.6, b: -71.8, w: 15.6, mid: 0.54}, {z: 98.4, t: -91.8, b: -72.4, w: 12.6}, {z: 102, t: -84.4, b: -75, w: 7},
];
const SEATS: Sec[] = [
  {z: -18, t: -87.6, b: -81.6, w: 8}, {z: -12, t: -90.4, b: -80.6, w: 10.4}, {z: 0, t: -90, b: -78.4, w: 11.6}, {z: 9.6, t: -87.6, b: -76, w: 12}, {z: 16, t: -83.8, b: -74.4, w: 12.4},
  {z: 28, t: -82.4, b: -73, w: 13.4}, {z: 40, t: -82.4, b: -72.4, w: 12.4}, {z: 48.6, t: -85, b: -74, w: 8.4},
];
const E_A = (14.6 * Math.PI) / 180;

const flank = (secs: Sec[], pts: [number, number][], side: 1 | -1, off = 0.25): P3[] => pts.map(([z, y]) => [side * (loftX(secs, z, y) + off), y, z]);

export type BikeLights = {brake?: boolean; headlight?: boolean; indicator?: 'left' | 'right' | null; /** paint scheme, for the models that have more than one (r15: 'greypink' | 'pink') */ livery?: string};

export const roninParts = ({brake = false, headlight = true, indicator = null}: BikeLights = {}): Part[] => {
  const P: Part[] = [];
  const add = (...p: Part[]) => P.push(...p);

  // ================================================================= front end (steers)
  add(...wheelParts({id: 'fw', z: WB, r: FR, hw: 5.6, rim: 21.6, seg: 'front', steer: true, spokes: 'thin9', tread: 'block', rimMat: matte('#17181A', '#2A2C30', '#55595F'), spokeMat: matte('#1D1F22', '#34373C', '#6A6F77'), tape: '#F1EEE6', disc: {side: 1, r: 15, x: 6.3, petal: true}, caliper: {mat: GOLD, at: 163}}));
  const f: {seg: Seg; steer: boolean} = {seg: 'front', steer: true};
  add(...pair({...f, id: 'forkLo', unsprung: true, mesh: pipe3([fp(-1, 0, 8.6), fp(33, 0, 8.6)], 2.1, 1, 14), mat: metal('#202226', '#3B3F45', '#8A9098'), edge: 0.6, at: fp(12, 3, 8.6)}));
  add(...pair({...f, id: 'forkFoot', unsprung: true, mesh: pipe3([fp(-3, 0, 8.6), fp(8, 0, 8.6)], 2.8, 1, 14), mat: SATIN, edge: 0.6, at: fp(4, 4, 8.8), marks: [{pts: ring3(fp(0, 0, 11.5), [1, 0, 0], 1.5, 14), n: [1, 0, 0], fill: '#A6AAB0', c: INK, w: 0.4}]}));
  add(...pair({...f, id: 'forkUp', mesh: pipe3([fp(29.5, 0, 8.6), fp(76, 0, 8.6)], [3.2, 3.1], 1, 16), mat: gloss('#141517', '#222428', '#4A4E55', '#8A9098'), edge: 0.8, marks: [{pts: ring3(fp(31.4, 0, 8.6), [0, Math.cos(RAKE), Math.sin(RAKE)], 3.3, 14), c: '#7A7F86', w: 0.4, o: 0.6}]}));
  add({...f, id: 'yokeLo', mesh: merge([box(fp(55.6, -4, -12), fp(59, 3, 12))]), mat: SATIN, edge: 0.6});
  add({...f, id: 'yokeUp', mesh: box(fp(73.4, -5, -12), fp(76, 3, 12)), mat: SATIN, edge: 0.6, marks: [8.6, -8.6].map((x) => ({pts: ring3(fp(76.1, 0, x), [0, -1, -0.45], 2, 14), n: [0, -1, 0] as P3, fill: '#3B3F45', c: INK, w: 0.4}))});
  // high front blade: long, thin, crowned
  const blade: [number, number, number][] = [[107, -69.6, 4.6], [112, -73.4, 5.8], [120, -75.4, 6.8], [130, -76, 7], [140, -75.4, 6.6], [148, -73.4, 5.4], [152.6, -71, 3.2]];
  add({...f, id: 'blade', edge: 0.8, mat: PAINT, bias: 6, mesh: gridMesh(blade.map(([z, y, w]) => Array.from({length: 14}, (_, j) => { const a = (j / 14) * Math.PI * 2; const c = Math.cos(a); return [w * c, y + (Math.sin(a) < 0 ? 0 : 1.2) + 1.7 * c * c, z] as P3; }))), marks: [{pts: [[0, -75.6, 116], [0, -76.2, 130], [0, -75.4, 141], [0, -73.2, 149]], n: [0, -1, 0.2], open: true, round: true, c: '#6A6F77', w: 0.5}]});
  add(...pair({...f, id: 'bladeStay', mesh: pipe3([fp(56, 3, 5), [4.4, -74, 118]], 0.7, 1, 6), mat: SATIN, edge: 0.35}));

  // round headlamp: bucket, brow, lens with the T-shaped day light
  const hl = fp(57, 11.5);
  const Lz = hl[2] + 5;
  const lensN: P3 = [0, 0, 1];
  add({...f, id: 'lampBucket', bias: 4, mesh: lathe([0, hl[1], hl[2]], [0, 0, 1], [[-10, 0.2], [-9.4, 5], [-6.4, 8.2], [-1, 9.8], [3.4, 10], [4.8, 9.6]], 40), mat: PAINT, edge: 0.95});
  add({...f, id: 'lampLens', bias: 12, at: [0, hl[1], Lz], marks: [
    {pts: ring3([0, hl[1], Lz], lensN, 9.4, 36), n: lensN, round: true, fill: '#2A2E35', c: INK, w: 0.6},
    {pts: ring3([0, hl[1], Lz + 0.2], lensN, 8.2, 36), n: lensN, round: true, fill: headlight ? '#F2DDA2' : '#39424D', c: INK, w: 0.4},
    // reflector bowl halves, projector, T
    {pts: ring3([0, hl[1], Lz + 0.25], lensN, 7.6, 20, 200, 340), n: lensN, fill: headlight ? '#FFF1C4' : '#55616E', o: 0.9},
    ...[-30, -15, 0, 15, 30].flatMap((a): Mark[] => [1, -1].map((s) => ({pts: [[Math.sin((a * Math.PI) / 180) * 3.4, hl[1] + s * 3.4, Lz + 0.3], [Math.sin((a * Math.PI) / 180) * 7.4, hl[1] + s * 6.8, Lz + 0.3]] as P3[], n: lensN, open: true, c: headlight ? '#E3CE95' : '#6D7986', w: 0.35}))),
    {pts: ring3([0, hl[1] + 2.4, Lz + 0.35], lensN, 2.7, 22), n: lensN, round: true, fill: headlight ? '#FFFFFF' : '#1D232B', c: headlight ? '#C9B06C' : INK, w: 0.5},
    ...(headlight ? [{pts: [[-6.6, hl[1] - 2.6, Lz + 0.4], [6.6, hl[1] - 2.6, Lz + 0.4]] as P3[], n: lensN, open: true, c: '#A98A45', w: 2.7}, {pts: [[0, hl[1] - 2.6, Lz + 0.4], [0, hl[1] - 7.2, Lz + 0.4]] as P3[], n: lensN, open: true, c: '#A98A45', w: 2.5}] : []),
    {pts: [[-6.6, hl[1] - 2.6, Lz + 0.4], [6.6, hl[1] - 2.6, Lz + 0.4]], n: lensN, open: true, c: headlight ? '#FFFFFF' : '#C9D2DC', w: 1.7},
    {pts: [[0, hl[1] - 2.6, Lz + 0.4], [0, hl[1] - 7.2, Lz + 0.4]], n: lensN, open: true, c: headlight ? '#FFFFFF' : '#C9D2DC', w: 1.5},
    {pts: [[-5.4, hl[1] - 5.2, Lz + 0.5], [-3.2, hl[1] - 7, Lz + 0.5]], n: lensN, open: true, c: '#FFFFFF', w: 0.7, o: 0.8},
  ], draw: (v) => { const q = v.cam.p([0, hl[1], Lz + 2]); return headlight && v.eye[2] > Lz ? <Glow cx={q[0]} cy={q[1]} r={26} color="#FFF3C4" o={0.4} /> : null; }});
  add({...f, id: 'lampRing', bias: 13, at: [0, hl[1], Lz], marks: [{pts: ring3([0, hl[1], Lz + 0.6], lensN, 9.5, 24, 100, 200), n: lensN, open: true, round: true, c: '#B9BEC6', w: 0.5}]});
  // small cowl above the lamp
  add({...f, id: 'cowl', bias: 5, edge: 0.8, mat: matte('#141517', '#24262A', '#4A4E55'), mesh: gridMesh([[-94.8, 9.4, 126], [-99, 8.8, 124.6], [-103.6, 7.2, 122.4], [-107, 4.4, 119.6], [-107.8, 1.6, 118.4]].map(([y, w, z]) => Array.from({length: 16}, (_, j) => { const a = (j / 16) * Math.PI * 2; return [w * Math.cos(a), y, z - 3 - w * 0.42 * (1 - Math.sin(a) * 1)] as P3; })))});
  add(...[1, -1].map((s) => slimIndicator('find' + s, [s * 9.6, hl[1] + 6, hl[2] - 5], [s * 17.4, hl[1] + 5.6, hl[2] - 5.4], (s > 0 ? 'right' : 'left') === indicator, 'front', true)));

  // bar, risers, pad, controls
  const barPts: P3[] = [[-30, -106.5, 90.4], [-22, -106.9, 90.2], [-9, -105.4, 87.6], [9, -105.4, 87.6], [22, -106.9, 90.2], [30, -106.5, 90.4]];
  add({...f, id: 'bar', mesh: pipe3(barPts, 1.35, 4, 10), mat: SATIN, edge: 0.55, at: [0, -106, 88]});
  add(...pair({...f, id: 'riser', mesh: pipe3([fp(75, -1, 4.4), [4.4, -104.6, 88.4]], 1.7, 1, 10), mat: SATIN, edge: 0.5}));
  const pad = (x: number, y: number, z: number): P3 => [x, y, z];
  add({...f, id: 'pad', bias: 2, mesh: pipe3([[-9.4, -109, 88], [9.4, -109, 88]], 2.5, 1, 16), mat: metal('#A17F16', '#F2C230', '#FFE68A'), edge: 0.7, marks: [-6.4, -2.4, 1.6, 5.6].flatMap((x): Mark[] => [1, -1].map((s) => ({pts: [pad(x, -111.3, 88 + s * 1), pad(x + 1.7, -111.3, 88 + s * 1), pad(x + 2.8, -109, 88 + s * 2.55), pad(x + 1.7, -106.8, 88 + s * 1.1), pad(x, -106.8, 88 + s * 1.1), pad(x + 1.1, -109, 88 + s * 2.55)], n: [0, 0, s] as P3, fill: '#141416'})))});
  add(...controlParts('cR', [29, -106.4, 90.6], [38, -106.2, 91], 'front', metal('#26282C', '#4A4E55', '#A3A9B1'), {reservoir: true}));
  add(...controlParts('cL', [-29, -106.4, 90.6], [-38, -106.2, 91], 'front', metal('#26282C', '#4A4E55', '#A3A9B1')));
  // instrument, phone
  add({...f, id: 'pod', mesh: lathe([-11.5, -113, 88.4], [0, -0.28, 1], [[0, 4.4], [0.6, 4.9], [2.4, 4.7], [4, 3], [4.2, 0.2]], 24), mat: SATIN, edge: 0.6, marks: [
    {pts: ring3([-11.5, -113, 88.2], [0, -0.28, 1], 4, 22), n: [0, 0.28, -1], round: true, fill: '#15140F', c: INK, w: 0.5},
    {pts: ring3([-11.5, -113, 88.1], [0, -0.28, 1], 3.4, 18, 20, 250), n: [0, 0.28, -1], open: true, round: true, c: '#FFF4DC', w: 0.7},
    {pts: [[-13.2, -113.8, 88], [-10.2, -113.8, 88]], n: [0, 0.28, -1], open: true, c: '#FFF4DC', w: 1.2},
    {pts: [[-12.8, -111.6, 88], [-10.8, -111.6, 88]], n: [0, 0.28, -1], open: true, c: '#A79F8D', w: 0.6}]});
  add({...f, id: 'phone', mesh: box([10, -121.4, 87.6], [17.2, -110.6, 88.8]), mat: BLACK_PLASTIC, edge: 0.5, marks: [{pts: [[10.7, -120.6, 87.5], [16.5, -120.6, 87.5], [16.5, -111.4, 87.5], [10.7, -111.4, 87.5]], n: [0, 0, -1], fill: '#232D36'}, {pts: [[10.7, -120.6, 87.4], [13, -120.6, 87.4], [10.7, -116.4, 87.4]], n: [0, 0, -1], fill: '#4A5B68'}, {pts: ring3([15.4, -119.6, 88.9], [0, 0, 1], 0.9, 10), n: [0, 0, 1], fill: '#33383F'}]});
  add({...f, id: 'phoneStem', mesh: pipe3([[13, -106.8, 89], [13.6, -111, 88.6]], 0.8, 1, 8), mat: SATIN, edge: 0.4});
  // mirrors: tall right, low left
  add({...f, id: 'mStalkR', mesh: pipe3([[27, -107.4, 90.4], [30.4, -121, 90.4], [34, -133.4, 91]], 0.75, 4, 8), mat: SATIN, edge: 0.45}, mirrorHead('mR', [34.5, -137, 90], 6, 4.5, PAINT, 'front', true));
  add({...f, id: 'mStalkL', mesh: pipe3([[-27, -107.4, 90.4], [-32, -114, 88.6], [-37, -118.6, 87.4]], 0.75, 4, 8), mat: SATIN, edge: 0.45}, mirrorHead('mL', [-39.5, -121.5, 86], 6, 4.5, PAINT, 'front', true));
  // hoses and cables: brake line down the right leg, clutch + throttle into the tank
  add({...f, id: 'hoseR', edge: 0.3, mat: BLACK_PLASTIC, mesh: pipe3([[24, -108, 94], [15, -108, 101], fp(70, 5, 11), fp(40, 4, 11.4), fp(16, 0, 10.6)], 0.6, 4, 6), at: fp(50, 6, 11)});
  add({...f, id: 'cableL', edge: 0.3, mat: BLACK_PLASTIC, mesh: pipe3([[-24, -107, 94], [-14, -106, 101], [-8, -98, 104], [-7, -84, 102]], 0.55, 4, 6)});
  add({...f, id: 'cableM', edge: 0.3, mat: BLACK_PLASTIC, mesh: pipe3([[22, -106, 93], [12, -108.6, 99], [2, -104, 105], [-5, -92, 104]], 0.55, 4, 6)});

  // ================================================================= frame, tank, engine
  const m: {seg: Seg} = {seg: 'mid'};
  add({...m, id: 'core', mesh: loft([{z: 46, t: -80, b: -44, w: 7, n: 4}, {z: 60, t: -78, b: -40, w: 8, n: 4}, {z: 84, t: -76, b: -42, w: 8, n: 4}, {z: 100, t: -76, b: -56, w: 6, n: 4}], 2, 20), mat: flat('#0E0F11'), edge: 0.4, bias: -14});
  add({...m, id: 'down', mesh: pipe3([[0, -90, 104.6], [0, -70, 102.6], [0, -52, 100]], 1.8, 3, 10), mat: SATIN, edge: 0.55, at: [0, -70, 100], bias: 1});
  // cylinder: tilted 7°, stacked cooling fins, head, spark plug
  const cy = (z: number, y: number, x: number): P3 => { const t = (7 * Math.PI) / 180; const u = z - 86, v = y + 48; return [x, -48 + v * Math.cos(t) + u * Math.sin(t), 86 + u * Math.cos(t) - v * Math.sin(t)]; };
  const slab = (x: number, y0: number, y1: number, z0: number, z1: number) => { const b = box([-x, y0, z0], [x, y1, z1]); return {...b, v: b.v.map((p) => cy(p[2], p[1], p[0]))}; };
  add({...m, id: 'barrel', at: [0, -60, 86], mesh: slab(9.6, -76, -48, 76.6, 95.4), mat: flat('#0C0D0E'), edge: 0.5, bias: 0});
  [-51, -53.9, -56.8, -59.7, -62.6, -65.5, -68.4].forEach((y, i) => add({...m, id: 'fin' + i, at: [0, -60, 86], bias: 0.1 * (i + 1), edge: 0.32, mat: {fill: '#1B1C1F', tones: [{k: 'd', lo: 0.4, fill: '#2A2C31'}, {k: 'd', lo: 0.86, fill: '#4A4E55'}]}, mesh: slab(11.8, y - 0.6, y + 0.6, 74.6, 97.4), marks: [{pts: [cy(97.45, y - 0.2, -11.6), cy(97.45, y - 0.2, 11.6)], n: [0, 0, 1], open: true, c: FIN, w: 0.4}, ...[1, -1].map((s): Mark => ({pts: [cy(74.8, y - 0.2, s * 11.85), cy(97.2, y - 0.2, s * 11.85)], n: [s, 0, 0], open: true, c: FIN, w: 0.4}))]}));
  add({...m, id: 'head', at: [0, -60, 86], bias: 1, edge: 0.6, mat: matte('#1D1F22', '#303338', '#5E636A'), mesh: slab(11, -77.4, -70.4, 75, 97), marks: [-72.4, -74.8].flatMap((y): Mark[] => [{pts: [cy(75.4, y, 11.1), cy(96.6, y, 11.1)], n: [1, 0, 0], open: true, c: FIN, w: 0.4}, {pts: [cy(75.4, y, -11.1), cy(96.6, y, -11.1)], n: [-1, 0, 0], open: true, c: FIN, w: 0.4}, {pts: [cy(97.1, y, -10.6), cy(97.1, y, 10.6)], n: [0, 0, 1], open: true, c: FIN, w: 0.4}])});
  add({...m, id: 'plug', mesh: pipe3([cy(97, -73.6, 5), cy(101, -75, 6.4), cy(101, -80, 5)], 0.8, 3, 8), mat: flat('#1A1B1D'), edge: 0.35, bias: 3});
  // crankcase + covers
  const caseP: [number, number][] = [[54, -46], [58, -51], [70, -50.4], [96, -49], [101.6, -43], [102.4, -34], [98, -25], [88, -22.5], [66, -22.5], [56, -26], [53.5, -34]];
  add({...m, id: 'case', mesh: prism(caseP, -11, 11), mat: matte('#17181B', '#282A2E', '#44484F'), edge: 0.8, at: [0, -36, 78], bias: -2});
  add(...pair({...m, id: 'caseSide', mesh: prism(caseP.map(([z, y]) => [78 + (z - 78) * 0.94, -36 + (y + 36) * 0.94] as [number, number]), 11, 13, 1), mat: matte('#1A1B1E', '#2A2C30', '#4A4E55'), edge: 0.5, marks: [[57, -30], [57, -44], [84, -25.6], [99, -38], [69, -48]].map(([z, y]) => ({pts: ring3([13.05, y, z], [1, 0, 0], 0.7, 9), n: [1, 0, 0] as P3, fill: FIN, c: INK, w: 0.25}))}));
  add({...m, id: 'clutch', bias: 2, mesh: lathe([12.6, -37.2, 76.5], [1, 0, 0], [[0, 9.2], [1.6, 9], [2.6, 7.6], [2.9, 5.6], [3.4, 5.2], [3.5, 0.2]], 34), mat: matte('#1D1F22', '#303338', '#5A5F66'), edge: 0.6, marks: [0, 60, 120, 180, 240, 300].map((a) => ({pts: ring3([15.1, -37.2 - 8 * Math.sin((a * Math.PI) / 180), 76.5 + 8 * Math.cos((a * Math.PI) / 180)], [1, 0, 0], 0.6, 8), n: [1, 0, 0] as P3, fill: FIN, c: INK, w: 0.25}))});
  add({...m, id: 'genR', bias: 1.4, mesh: lathe([12.6, -37.6, 93], [1, 0, 0], [[0, 6.6], [1.2, 6.2], [1.8, 4.6], [1.9, 0.2]], 26), mat: matte('#1D1F22', '#2E3035', '#50545B'), edge: 0.45, marks: [{pts: ring3([14.7, -37.6, 93], [1, 0, 0], 1.6, 12), n: [1, 0, 0], fill: '#0F1011', c: '#5E636A', w: 0.4}]});
  add({...m, id: 'genL', bias: 2, mesh: lathe([-12.6, -37, 86], [-1, 0, 0], [[0, 10], [2, 9.6], [3.2, 7.4], [3.6, 0.2]], 34), mat: matte('#1D1F22', '#303338', '#5A5F66'), edge: 0.6, marks: [{pts: ring3([-16.3, -37, 86], [-1, 0, 0], 5, 22), n: [-1, 0, 0], round: true, c: '#5E636A', w: 0.45}, ...[30, 90, 150, 210, 270, 330].map((a): Mark => ({pts: ring3([-15, -37 - 8.7 * Math.sin((a * Math.PI) / 180), 86 + 8.7 * Math.cos((a * Math.PI) / 180)], [-1, 0, 0], 0.6, 8), n: [-1, 0, 0], fill: FIN, c: INK, w: 0.25}))]});
  add({...m, id: 'sprCover', bias: 1.6, mesh: prism([[54, -47], [66, -48], [68, -34], [62, -27], [54.6, -30]], -12.8, -15, 0.8), mat: matte('#1A1B1E', '#2B2D31', '#4A4E55'), edge: 0.5, marks: [[57.4, -44], [64.6, -44.4], [58.6, -31]].map(([z, y]) => ({pts: ring3([-15.1, y, z], [-1, 0, 0], 0.65, 8), n: [-1, 0, 0] as P3, fill: FIN}))});
  // copper header from the exhaust port, tucked round the right of the downtube, then the link pipe
  add({...m, id: 'header', bias: 5, mesh: pipe3([[3, -66, 96.5], [4, -64, 102], [5.4, -55, 107], [6.6, -44, 107], [8.6, -33, 103.6], [10.4, -25, 96]], 2.15, 5, 14), mat: COPPER, edge: 0.6, marks: [{pts: ring3([4.6, -60.4, 104.8], [0.1, 0.6, 0.6], 2.55, 16), c: '#5E3520', w: 0.5}, {pts: ring3([6.2, -47.6, 107.4], [0.1, 1, 0], 2.55, 16), c: '#5E3520', w: 0.5}]});
  add({...m, id: 'link', mesh: pipe3([[10.6, -24.6, 95], [13, -20.6, 82], [15, -21.4, 64], [17.4, -22.2, 38]], 2.7, 4, 14), mat: metal('#141517', '#24262A', '#6A6F77'), edge: 0.6, at: [14, -21.6, 66], bias: 16});
  add({...m, id: 'bash', bias: 3, mesh: prism([[56.5, -26], [61, -17.6], [66, -16.4], [89, -16.4], [97, -18.6], [105.2, -33.6], [102.6, -36.6], [93, -25.4]], -10, 10, 0), mat: matte('#151618', '#232528', '#454950'), edge: 0.7, marks: [-6, -2, 2, 6].map((x) => ({pts: [[x, -31, 103.9], [x, -21.6, 98.8]] as P3[], n: [0, 0.5, 1] as P3, open: true, c: '#060607', w: 1.1}))});
  // engine guard, one loop each side
  add(...pair({...m, id: 'guard', bias: 14, mesh: pipe3([[4, -69.6, 98.6], [14, -69.4, 99], [21, -68.8, 99.4], [23.6, -65.4, 99.4], [23.6, -58, 98.8], [23.6, -50, 97.6], [21, -46.6, 97], [13, -45.4, 95.4], [9, -45, 94.6]], 1.75, 3, 12), mat: gloss('#141517', '#25272B', '#6A6F77', '#B9BEC6'), edge: 0.7}));
  // tank: gloss black, grey knee panel with a ribbed pad, sticker, filler cap
  const kneeO: [number, number][] = [[49, -80.4], [53, -86], [59, -90], [67, -92], [76, -92.4], [83, -90.8], [84.6, -86], [83.6, -80], [80.6, -76.4], [70, -75.2], [58, -76.6]];
  const kneeI: [number, number][] = [[52, -80.4], [57, -85], [63.4, -88], [70, -88.6], [74.4, -86], [73.6, -81.6], [69, -79.4], [60, -78.8]];
  add({...m, id: 'tank', mesh: loft(RONIN_TANK, 4, 40), mat: PAINT, edge: 0.95, at: [0, -86, 78], bias: 3, marks: ([1, -1] as const).flatMap((s): Mark[] => [
    {pts: flank(RONIN_TANK, kneeO, s), n: [s, 0, 0], round: true, fill: '#4D5158', c: '#08090A', w: 0.7},
    {pts: flank(RONIN_TANK, [[56, -88.4], [62, -90.8], [70, -91.4], [78, -91.2], [82, -89.6], [76, -89.6], [66, -89.6]], s, 0.3), n: [s, 0, 0], round: true, fill: '#7B818A', o: 0.7},
    {pts: flank(RONIN_TANK, kneeI, s, 0.4), n: [s, 0, 0], round: true, fill: '#121315', c: '#08090A', w: 0.5},
    ...[-87, -85.4, -83.8, -82.2, -80.6].map((y, i): Mark => ({pts: flank(RONIN_TANK, [[58 - i * 1.2 + (i === 0 ? 5 : 0), y], [66, y], [73 - (i === 4 ? 3 : 0), y]], s, 0.5), n: [s, 0, 0], open: true, c: '#565B63', w: 0.45})),
  ])});
  add({...m, id: 'tankTop', at: [0, -99, 84], bias: 14, mesh: lathe([0, -98, 91], [0, -1, 0.25], [[0, 3.6], [1, 3.4], [1.3, 2.4], [1.4, 0.2]], 22), mat: metal('#26282C', '#3B3F45', '#8A9098'), edge: 0.5, draw: (v, tf) => {
    const c = (p: P3) => v.cam.p(tf(p));
    const o = c([-4.4, -98.6, 85]), x = c([4.4, -98.6, 85]), y = c([-4.4, -98.9, 80]);
    if (v.eye[1] > -110) return null;
    return <g transform={`matrix(${((x[0] - o[0]) / 100).toFixed(5)} ${((x[1] - o[1]) / 100).toFixed(5)} ${((y[0] - o[0]) / 55.6).toFixed(5)} ${((y[1] - o[1]) / 55.6).toFixed(5)} ${o[0].toFixed(2)} ${o[1].toFixed(2)})`}><image href={staticFile('brand/r4ge-sticker.png')} width={100} height={55.6} preserveAspectRatio="none" /></g>;
  }});
  add(...pair({...m, id: 'shroud', bias: 2, mesh: prism([[98, -87], [104, -87.4], [106.6, -83], [105.6, -74.6], [98, -71.6]], 6, 11, 1.4), mat: matte('#151618', '#25272B', '#454950'), edge: 0.6}));
  // side covers, silver accent, grey plastic
  const cover: [number, number][] = [[25, -66.6], [60, -68], [63, -65], [62, -56.6], [56, -50.4], [40, -48.4], [30, -51.6], [24, -60]];
  add(...pair({...m, id: 'cover', bias: 8, mesh: prism(cover, 7, 13.6, 1.6), mat: PAINT, edge: 0.8, marks: [{pts: [[13.7, -63.6, 31], [13.7, -64.8, 57], [13.7, -57, 57.6], [13.7, -53.4, 52], [13.7, -52, 41], [13.7, -54.6, 33.6]], n: [1, 0, 0], fill: '#2A2C31', c: '#08090A', w: 0.5}, {pts: [[13.8, -62.6, 33], [13.8, -63.4, 49], [13.8, -61, 47.6], [13.8, -60.4, 34]], n: [1, 0, 0], fill: '#454950'}]}));
  add(...pair({...m, id: 'accent', bias: 9, mesh: prism([[64.4, -69], [75.4, -69.6], [76.6, -66], [75, -58.4], [63.8, -57.6]], 9, 13.8, 0.9), mat: SILVER, edge: 0.55, marks: [0, 1, 2].flatMap((i) => [0, 1].map((j): Mark => ({pts: [[13.9, -64.8 + j * 2.4, 66.4 + i * 2.8], [13.9, -64.8 + j * 2.4, 68.2 + i * 2.8], [13.9, -63.4 + j * 2.4, 68.2 + i * 2.8], [13.9, -63.4 + j * 2.4, 66.4 + i * 2.8]], n: [1, 0, 0], fill: '#4A4E55'})))}));
  add(...pair({...m, id: 'accent2', bias: 7, mesh: prism([[41, -50.4], [56.4, -51.2], [61.6, -57], [70, -57.4], [66, -49], [57, -42.4], [42.4, -41.4]], 8, 12.4, 0.8), mat: matte('#2A2C30', '#3F434A', '#6A6F77'), edge: 0.5, marks: [[44.6, -47.6], [53.6, -47.8], [55, -43.8]].map(([z, y]) => ({pts: ring3([12.5, y, z], [1, 0, 0], 0.6, 8), n: [1, 0, 0] as P3, fill: '#A6AAB0'}))}));
  // pegs, heel plate, brake pedal (right), gear lever + side stand (left)
  add(...pair({...m, id: 'heel', bias: 10, mesh: prism([[50, -45.6], [58.4, -46.6], [60, -38.6], [55.4, -32.8], [50.4, -34]], 12, 14.4, 0.5), mat: SILVER, edge: 0.5}));
  add(...pair({...m, id: 'peg', bias: 12, mesh: pipe3([[13, -36.4, 52], [24, -36.8, 51.6]], 1.6, 1, 10), mat: matte('#0E0F10', '#232528', '#454950'), edge: 0.5, marks: [16, 18, 20, 22].map((x) => ({pts: [[x, -38.1, 50.8], [x, -38.1, 52.8]] as P3[], n: [0, -1, 0] as P3, open: true, c: '#5E636A', w: 0.5}))}));
  add({...m, id: 'pedal', bias: 12, mesh: pipe3([[14.6, -34, 54], [15.4, -29.6, 60], [16, -28.4, 68], [18.6, -28.4, 70]], 0.9, 4, 8), mat: IRON, edge: 0.45});
  add({...m, id: 'shift', bias: 12, mesh: pipe3([[-14.6, -34, 56], [-15.4, -32, 64], [-16, -32, 71], [-19, -32, 72]], 0.9, 4, 8), mat: IRON, edge: 0.45});
  add({...m, id: 'stand', bias: 6, mesh: pipe3([[-11, -24, 62], [-13, -20, 46], [-14, -18.6, 38]], 1, 2, 8), mat: SATIN, edge: 0.45});

  // ================================================================= rear end
  const r: {seg: Seg} = {seg: 'rear'};
  add(...wheelParts({id: 'rw', z: 0, r: RR, hw: 7.6, rim: 21.6, seg: 'rear', spokes: 'thin9', tread: 'block', rimMat: matte('#17181A', '#2A2C30', '#55595F'), spokeMat: matte('#1D1F22', '#34373C', '#6A6F77'), tape: '#F1EEE6', disc: {side: 1, r: 12, x: 8.4, petal: true}, caliper: {mat: GOLD, at: 104}, hubR: 5}));
  add({...r, id: 'inner', mesh: loft([{z: -6, t: -81, b: -68, w: 8.6, n: 4}, {z: 10, t: -80, b: -64, w: 9.4, n: 4}, {z: 30, t: -78, b: -50, w: 9.4, n: 4}, {z: 46, t: -78, b: -44, w: 9, n: 4}], 2, 20), mat: flat('#0F1012'), edge: 0.5, bias: -10});
  add({...r, id: 'hugger', unsprung: true, bias: 1, mat: matte('#141517', '#24262A', '#454950'), edge: 0.6, mesh: gridMesh([38, 48, 58, 68, 78, 86].map((a) => { const t = (a * Math.PI) / 180; return Array.from({length: 14}, (_, j) => { const q = (j / 14) * Math.PI * 2; const c = Math.cos(q); const R = RR + 2.8 - 2.6 * c * c * c * c + (Math.sin(q) < 0 ? 0 : -0.8); return [8.6 * c, -RR - R * Math.sin(t), R * Math.cos(t)] as P3; }); }))});
  // swingarm: right arm, left arm with chain
  const armP: [number, number][] = [[50, -46.6], [2, -34.4], [-3.6, -31], [-3, -28.4], [2, -27.4], [49, -39.4]];
  add(...pair({...r, id: 'arm', unsprung: true, bias: 3, mesh: prism(armP, 9.6, 12.6, 0.8), mat: matte('#17181B', '#2A2C30', '#50545B'), edge: 0.7, marks: [{pts: [[12.7, -40.6, 38], [12.7, -32.4, 6]], n: [1, 0, 0], open: true, c: '#060607', w: 0.9}, {pts: ring3([12.8, -RR, 0], [1, 0, 0], 2.6, 14), n: [1, 0, 0], fill: '#4A4E55', c: INK, w: 0.4}, {pts: ring3([12.9, -RR, 0], [1, 0, 0], 1.4, 10), n: [1, 0, 0], fill: '#A6AAB0', c: INK, w: 0.3}]}));
  add({...r, id: 'sprocket', unsprung: true, bias: 1, mesh: lathe([-8.8, -RR, 0], [-1, 0, 0], [[0, 9.6], [0.8, 9.6], [0.8, 6], [0.4, 0.2]], 36), mat: metal('#2A2C30', '#4A4E55', '#8A9098'), edge: 0.45, marks: [0, 72, 144, 216, 288].map((a) => ({pts: ring3([-9.8, -RR - 7.2 * Math.sin((a * Math.PI) / 180), 7.2 * Math.cos((a * Math.PI) / 180)], [-1, 0, 0], 0.6, 8), n: [-1, 0, 0] as P3, fill: '#A6AAB0'}))});
  add({...r, id: 'chain', unsprung: true, bias: 1.6, at: [-9.6, -36, 20], marks: ([[-RR - 9.6, -45.4], [-RR + 9.4, -36.4]] as [number, number][]).flatMap(([y0, y1]): Mark[] => [{pts: [[-9.6, y0, 0], [-9.6, y1, 54]], open: true, c: INK, w: 2}, {pts: [[-9.6, y0, 0], [-9.6, y1, 54]], open: true, c: '#7A7F86', w: 1.1, dash: '0.9 0.6'}])});
  add({...r, id: 'chainGuard', bias: 4, unsprung: true, mesh: prism([[4, -43.6], [40, -51.4], [42, -48.6], [5, -40.6]], -9, -12.4, 0.5), mat: BLACK_PLASTIC, edge: 0.45});
  // carbon can on the right, slightly upswept
  const ax: P3 = [0, -Math.sin(E_A), -Math.cos(E_A)];
  const CO: P3 = [18, -23.8, 32];
  const canPt = (u: number, a: number, R: number): P3 => { const t = (a * Math.PI) / 180; const up = n3(cross3([1, 0, 0], ax)); return a3(a3(CO, m3(ax, u)), a3([R * Math.cos(t), 0, 0], m3(up, -R * Math.sin(t)))); };
  const radial = (a: number): P3 => s3(canPt(0, a, 1), CO);
  const canRow = (u: number) => 5.9 + (0.9 * Math.min(u, 42)) / 42;
  const weave: Mark[] = [];
  for (let u = 11; u < 39; u += 2.4) for (const a of [-20, 10, 40, 70, 100]) weave.push({pts: [canPt(u, a, canRow(u) + 0.05), canPt(u + 2, a + 22, canRow(u) + 0.05)], n: radial(a + 10), open: true, c: '#4A4E55', w: 0.28, o: 0.8});
  const decal = (u0: number, u1: number, a0: number, a1: number, fill: string): Mark => ({pts: [canPt(u0, a0, 6.75), canPt(u1, a0, 6.85), canPt(u1 - 0.8, a1, 6.85), canPt(u0 - 0.8, a1, 6.75)], n: radial((a0 + a1) / 2), fill});
  add({...r, id: 'can', at: [44, -32, 8], bias: 11, mesh: lathe(CO, ax, [[-7, 2.8], [-6, 3], [0, 5.7], [2, 5.9], [20, 6.3], [40, 6.7]], 36), mat: CARBON, edge: 0.9, marks: [...weave, {pts: ring3(canPt(8.6, 0, 0), ax, 6.25, 26), n: undefined, round: true, c: '#5B5F66', w: 0.01, o: 0}, decal(20, 32.6, -14, 14, '#F4F4EF'), decal(21.4, 25.4, -9, 9, '#58C23A'), decal(26.6, 31, 2, 7, '#58C23A')]});
  add({...r, id: 'canClamp', bias: 12, at: [44, -32, 8], mesh: lathe(canPt(7.4, 0, 0), ax, [[0, 5.9], [0.2, 6.6], [2.2, 6.7], [2.4, 5.9]], 30, true), mat: metal('#26282C', '#5B5F66', '#B9BEC6'), edge: 0.4});
  add({...r, id: 'canStrap', bias: 6, mesh: pipe3([canPt(8.6, 90, 6.4), [14, -40, 26.4]], 0.9, 1, 8), mat: SATIN, edge: 0.4});
  add({...r, id: 'canCap', bias: 13, at: [44, -32, 6], mesh: lathe(canPt(39.6, 0, 0), ax, [[0, 6.75], [2.6, 6.8], [7, 6.4], [9.6, 4.9], [10.4, 4.5]], 34), mat: matte('#1A1B1E', '#2B2D31', '#6A6F77'), edge: 0.7, marks: [{pts: ring3(canPt(50.1, 0, 0), ax, 4.3, 26), n: ax, round: true, fill: '#3B3F45', c: INK, w: 0.5}, {pts: ring3(canPt(50.2, 0, 0), ax, 2.9, 22), n: ax, round: true, fill: '#050506', c: '#6A6F77', w: 0.4}, ...[45, 135, 225, 315].map((a): Mark => ({pts: ring3(canPt(47.4, a, 6.1), radial(a), 0.45, 8), n: radial(a), fill: '#8C9095'}))]});
  // pillion pegs
  add(...pair({...r, id: 'pilHang', bias: 6, mesh: merge([pipe3([[11.4, -62, 33], [12.4, -50, 29.5], [13, -40.5, 27]], 1, 1, 8), pipe3([[11.4, -63, 24], [12.4, -50, 24.5], [13, -40.5, 26]], 0.9, 1, 8)]), mat: SATIN, edge: 0.45}));
  add(...pair({...r, id: 'pilPeg', bias: 8, mesh: pipe3([[13, -39.6, 26], [20, -40, 25.6]], 1.4, 1, 8), mat: matte('#0E0F10', '#1E2023', '#3B3F45'), edge: 0.45}));
  add({...r, id: 'seat', bias: 4, mesh: loft(SEATS, 4, 30), mat: SEAT, edge: 0.95, marks: [
    ...([1, -1] as const).map((s): Mark => ({pts: [[-15, -87.6], [-6, -88], [4, -87], [11, -84.4], [17, -81.2], [28, -80.2], [40, -80]].map(([z, y]) => [s * (loftX(SEATS, z, y) + 0.2), y, z] as P3), n: [s, -0.6, 0], open: true, round: true, c: STITCH, w: 0.55, dash: '1.2 0.9'})),
    {pts: [[-8, -86.8, 11.6], [-4, -87.4, 11.2], [0, -87.5, 11.1], [4, -87.4, 11.2], [8, -86.8, 11.6]], n: [0, -1, 0.1], open: true, round: true, c: STITCH, w: 0.55, dash: '1.2 0.9'},
  ]});

  // ================================================================= tail (in front of the rider, seen from behind)
  const t: {seg: Seg} = {seg: 'near'};
  const fen: [number, number, number][] = [[11, -68.6, 7.2], [2, -71.2, 7.4], [-8, -73.2, 7.6], [-18, -73.2, 7.2], [-25, -71.8, 6], [-29.8, -69.8, 4.2]];
  add({...t, id: 'fender', bias: 2, mat: PAINT, edge: 0.8, mesh: gridMesh(fen.map(([z, y, w]) => Array.from({length: 14}, (_, j) => { const a = (j / 14) * Math.PI * 2; const c = Math.cos(a); return [w * c, y + (Math.sin(a) < 0 ? 0 : 1.4) + 2 * c * c, z] as P3; }))), marks: [{pts: [[-1.3, -69.4, -29.9], [1.3, -69.4, -29.9], [1.3, -68.2, -30], [-1.3, -68.2, -30]], n: [0, 0, -1], fill: '#A11E18', c: INK, w: 0.3}]});
  add({...t, id: 'underTail', mesh: loft([{z: -16, t: -79.6, b: -72, w: 8, n: 4}, {z: -4, t: -80, b: -70, w: 9.4, n: 4}, {z: 8, t: -80, b: -68, w: 10, n: 4}], 2, 20), mat: flat('#111214'), edge: 0.5, bias: -2});
  const TAIL: Sec[] = [{z: -17.6, t: -80.8, b: -76.6, w: 9.4, n: 3.4}, {z: -8, t: -82.4, b: -75, w: 11, n: 3}, {z: 6, t: -84, b: -73, w: 11.6, n: 3}];
  add({...t, id: 'tail', mesh: loft(TAIL, 3, 28), mat: PAINT, edge: 0.8, marks: [
    {pts: [[-8.6, -79.6, -17.4], [-4, -80.2, -18], [4, -80.2, -18], [8.6, -79.6, -17.4], [8, -77.6, -17.4], [4, -77, -18], [-4, -77, -18], [-8, -77.6, -17.4]], n: [0, 0, -1], round: true, fill: brake ? '#FF2A1F' : '#8E1712', c: INK, w: 0.5},
    {pts: [[-7, -78.7, -18.1], [7, -78.7, -18.1]], n: [0, 0, -1], open: true, c: brake ? '#FFD2CA' : '#D0544A', w: 0.7},
    ...[-6, -3, 0, 3, 6].map((x): Mark => ({pts: [[x, -79.8, -18.1], [x, -77.4, -18.1]], n: [0, 0, -1], open: true, c: brake ? '#C81C12' : '#5E0F0B', w: 0.35})),
  ]});
  add({...t, id: 'hanger', bias: 3, mesh: pipe3([[0, -71, -22], [0, -67.6, -26.4], [0, -65, -28.6]], [1.8, 1.5, 1.2], 1, 8), mat: SATIN, edge: 0.45});
  add({...t, id: 'indBar', bias: 3.4, mesh: pipe3([[-12.6, -66.6, -26.4], [12.6, -66.6, -26.4]], 0.8, 1, 8), mat: SATIN, edge: 0.4});
  add(...[1, -1].map((s) => ({...slimIndicator('rind' + s, [s * 12.2, -66.6, -26.5], [s * 20.8, -66.8, -25.4], (s > 0 ? 'right' : 'left') === indicator, 'near'), bias: 4})));
  const plate = (x: number, v: number, off = 0): P3 => [x, -64.8 + v * 9.6, -29.2 - v * 7.4 - off];
  add({...t, id: 'plate', bias: 5, at: [0, -60, -33], mesh: {v: [plate(-10, 0), plate(10, 0), plate(10, 1), plate(-10, 1), plate(-10, 0, -0.6), plate(10, 0, -0.6), plate(10, 1, -0.6), plate(-10, 1, -0.6)], f: [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], smooth: false}, mat: flat('#E9E7E0'), edge: 0.7, marks: [
    {pts: [plate(-9.2, 0.1, 0.1), plate(9.2, 0.1, 0.1), plate(9.2, 0.9, 0.1), plate(-9.2, 0.9, 0.1)], n: [0, -0.6, -0.8], c: '#B9B5AA', w: 0.45},
    ...[-6.6, 6.6].map((x): Mark => ({pts: ring3(plate(x, 0.2, 0.2), [0, -0.6, -0.8], 0.5, 8), n: [0, -0.6, -0.8], fill: '#8C9095'})),
  ]});
  add({...t, id: 'plateLamp', bias: 6, mesh: box([-2.4, -66.8, -29.2], [2.4, -64.8, -27.8]), mat: BLACK_PLASTIC, edge: 0.4, marks: [{pts: [[-1.6, -65.4, -29.3], [1.6, -65.4, -29.3]], n: [0, 0, -1], open: true, c: '#FFF6D8', w: 0.5}]});
  // rail, laser-cut plate, backrest
  add(...pair({...t, id: 'rail', bias: 2, mesh: pipe3([[12.4, -68.6, 9.4], [12.2, -78, -8], [11.4, -86.4, -17.6]], 1.05, 3, 8), mat: gloss('#141517', '#25272B', '#565B63', '#8A9098'), edge: 0.5}));
  const RY = -88.4;
  const rk = (s: number): [number, number][] => [[9 * s, -16.5], [15.5 * s, -22], [15.5 * s, -36], [12.5 * s, -39]];
  const rackO: [number, number][] = [...rk(1), ...rk(-1).reverse()];
  const rn = rackO.length;
  add({...t, id: 'rack', bias: 5, at: [0, RY, -28], mat: matte('#141517', '#26282C', '#33363B'), edge: 0.7, mesh: {v: [...rackO.map(([x, z]) => [x, RY - 0.4, z] as P3), ...rackO.map(([x, z]) => [x, RY + 0.4, z] as P3)], f: [Array.from({length: rn}, (_, i) => rn - 1 - i), Array.from({length: rn}, (_, i) => rn + i), ...Array.from({length: rn}, (_, i) => [i, (i + 1) % rn, rn + ((i + 1) % rn), rn + i])], smooth: false}, marks: [
    ...[1, -1].flatMap((s): Mark[] => [-24.4, -28.4, -32.4].map((z) => ({pts: [[s * 3, RY - 0.5, z], [s * 13, RY - 0.5, z], [s * 12, RY - 0.5, z - 2.4], [s * 3, RY - 0.5, z - 2.4]], n: [0, -1, 0] as P3, fill: '#050506'}))),
    {pts: [[-12.5, RY, -39.1], [12.5, RY, -39.1]], n: [0, 0, -1], open: true, c: '#6A6F77', w: 0.5},
  ]});
  add(...pair({...t, id: 'post', bias: 5, mesh: pipe3([[6, RY, -19.6], [6, -93.4, -19.8]], 0.95, 1, 8), mat: SATIN, edge: 0.45}));
  add({...t, id: 'backrest', bias: 6, mesh: loft([{z: -24.4, t: -102, b: -93.6, w: 11, n: 3}, {z: -22.8, t: -103.2, b: -92.6, w: 12.8, n: 3}, {z: -18, t: -103.6, b: -92.4, w: 13.4, n: 3}, {z: -15.4, t: -102.6, b: -93, w: 12.2, n: 3}], 3, 30), mat: SEAT, edge: 0.9, marks: [-1, 1].flatMap((d): Mark[] => [{pts: [[-10, -94.8, 0], [0, -94.2, 0], [10, -94.8, 0]].map(([x, y]) => [x, y, d < 0 ? -24.5 : -15.4] as P3), n: [0, 0, d], open: true, round: true, c: STITCH, w: 0.5, dash: '1.2 0.9'}])});
  return P;
};
