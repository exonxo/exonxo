import React from 'react';
import type {P3} from '../../signals/cam';
import {Glow, INK} from '../ink';
import {isR15Custom, R15_PAINT, slashAt} from '../bikes/r15CustomPaint';
import {box, gridMesh, interpSecs, lathe, loft, loftX, loftZ, merge, Mesh, pipe3, prism, Sec} from './mesh';
import {flat, gloss, Mark, Mat, matte, metal, Part, ring3, Seg} from './Model';
import {BLACK_PLASTIC, controlParts, IRON, mirrorHead, pair, SATIN, wheelParts} from './parts';
import type {BikeLights} from './ronin3d';

/**
 * The custom R15 of Episode 9 as a solid (liveries 'greypink' and 'pink', colours in bikes/r15CustomPaint.ts): the
 * same axes and steering axis as views/r153d.tsx, numbers from the side view bikes/R15Custom.tsx (x there = z here).
 * Against the black bike: longer, lower tail with open air under it and a long plate-hanger arm, clear indicators
 * (the front pair on the fairing flanks, not in the mirrors), gold upper fork tubes over bright inner tubes,
 * ten-spoke wheels, a taller brow under the screen, the stubby silencer. The slash is drawn in colour bands:
 * the solid model has no gradients. No maker or sponsor marks; blank plate.
 */
const RR = 31.4, FR = 29.6, WB = 132.5;
const RAKE = (25 * Math.PI) / 180;
const fp = (l: number, o = 0, x = 0): P3 => [x, -FR - Math.cos(RAKE) * l - Math.sin(RAKE) * o, WB - Math.sin(RAKE) * l + Math.cos(RAKE) * o];

const BLACK: Mat = matte('#17181B', '#26282C', '#454950');
const SEAT: Mat = matte('#121314', '#1F2023', '#33353A');
const ALU: Mat = metal('#5C6168', '#959AA1', '#DDE0E4');
const ARM: Mat = metal('#2A2D32', '#4A4E55', '#8E939A');
const GOLD: Mat = metal('#8A6A1E', '#C9A23A', '#F4DE92');
const CHROME: Mat = metal('#7B8088', '#C4C9CF', '#FFFFFF');
const dark = (c: string, k: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');

const FAIR: Sec[] = [
  {z: 63, t: -80, b: -68, w: 14.5, n: 3}, {z: 74, t: -81, b: -58, w: 18.4, n: 3}, {z: 86, t: -83, b: -51.6, w: 20.4, n: 2.8}, {z: 96, t: -86, b: -50.4, w: 21.6, n: 2.7}, {z: 104, t: -93, b: -53, w: 22, n: 2.4}, {z: 111, t: -98, b: -57, w: 21.4, n: 2.2},
  {z: 119, t: -97.6, b: -62, w: 19.6, n: 2.2}, {z: 126, t: -94.6, b: -64.6, w: 17, n: 2.2}, {z: 132, t: -90.4, b: -66.4, w: 13.6, n: 2.2}, {z: 137.4, t: -84.4, b: -67.4, w: 9.2, n: 2.2}, {z: 141.4, t: -78, b: -67.2, w: 4.8, n: 2.2}, {z: 143.6, t: -71.6, b: -67.4, w: 1.6, n: 2},
];
const BELLY: Sec[] = [
  {z: 55, t: -34, b: -17.6, w: 9, n: 3}, {z: 60, t: -46, b: -17, w: 12.4, n: 3}, {z: 70, t: -57, b: -17, w: 15, n: 3}, {z: 86, t: -58, b: -17.2, w: 16.4, n: 3}, {z: 98, t: -58, b: -20, w: 16.2, n: 3}, {z: 107, t: -58, b: -32, w: 14.6, n: 3}, {z: 113.6, t: -58, b: -46, w: 12.4, n: 3},
];
const TANK: Sec[] = [
  {z: 50.6, t: -86, b: -80.6, w: 7}, {z: 56, t: -91.4, b: -79.8, w: 11.4}, {z: 64, t: -95.2, b: -79.4, w: 15, mid: 0.6}, {z: 76, t: -96.8, b: -79.4, w: 17, mid: 0.6}, {z: 87, t: -95.8, b: -80, w: 16.2, mid: 0.6}, {z: 94, t: -92.4, b: -81.6, w: 13}, {z: 97, t: -88, b: -84, w: 8},
];
const TAIL: Sec[] = [
  {z: 31, t: -76, b: -74.2, w: 11, n: 2.6}, {z: 22, t: -79.4, b: -75, w: 11.4, n: 2.6}, {z: 12, t: -86, b: -79, w: 10.4, n: 2.6}, {z: 3, t: -92.4, b: -80.6, w: 8.8, n: 2.6}, {z: -8, t: -95, b: -83.6, w: 7.2, n: 2.6}, {z: -15, t: -96.2, b: -85, w: 6.2, n: 2.6},
];
const SEATS: Sec[] = [{z: 11, t: -84.8, b: -80, w: 8.6}, {z: 18, t: -82.6, b: -77, w: 11}, {z: 30, t: -81, b: -75.6, w: 12.6}, {z: 42, t: -81.2, b: -75.6, w: 11.6}, {z: 51, t: -83.6, b: -78, w: 7.6}];

const side = (secs: Sec[], pts: [number, number][], s: 1 | -1, off = 0.25): P3[] => pts.map(([z, y]) => [s * (loftX(secs, z, y) + off), y, z]);
/** shape on the nose, given as seen from the front: [x, y][] */
const nose = (pts: [number, number][], off = 0.3): P3[] => pts.map(([x, y]) => [x, y, loftZ(FAIR, x, y) + off]);

const BARS: [number, number, number, number, number][] = [[102, 136, -71.4, 3.4, 3], [96, 131, -66.4, 3.6, 3], [89, 122, -61.2, 3.4, 2.8], [80, 109, -56.4, 2.8, 2.4]];
const TAIL_BARS: [number, number, number, number, number][] = [[-9, 15, -90.6, 2.2, 2], [-3, 12, -87.4, 1.6, 1.6]];

export const r15CustomParts = ({brake = false, headlight = true, indicator = null, livery}: BikeLights = {}): Part[] => {
  const c = R15_PAINT[isR15Custom(livery) ? livery : 'greypink'];
  const PAINT: Mat = c.matt ? matte(c.bodySh, c.body, c.bodyHi) : gloss(c.bodySh, c.body, c.bodyHi, '#FFE9F3');
  /** the fairing skips the sun spot: it would sit on the nose graphics */
  const FAIRING: Mat = {...PAINT, tones: PAINT.tones.filter((t) => t.k !== 'h')};
  const BELLY_MAT: Mat = c.belly === c.body ? PAINT : matte(c.bellySh, c.belly, dark(c.belly, 1.5));
  const GUARD: Mat = c.guard === c.body ? PAINT : matte(c.guardSh, c.guard, '#454950');
  const RIM_MAT: Mat = matte(dark(c.rim, 0.66), c.rim, c.spokeHi);
  const SPOKE_MAT: Mat = matte(dark(c.spoke, 0.7), c.spoke, c.spokeHi);
  const END: Mat = metal(dark(c.barEnd, 0.6), c.barEnd, c.spokeHi);
  const lens = (on: boolean) => (on ? '#FFE07A' : '#E3E6EA');
  /** a slash blade cut into colour bands along the bike (t = 0 at the rear of the graphic) */
  const blades = (secs: Sec[], bars: [number, number, number, number, number][], s: 1 | -1, z0: number, z1: number, tilt = 0): Mark[] =>
    bars.flatMap(([x0, x1, y, h, sl]) => {
      const N = Math.max(3, Math.round((x1 - x0) / 5));
      const top = (u: number): [number, number] => [x0 + sl + (x1 - x0 - sl) * u, y + h * 0.5 * u + (x0 + (x1 - x0) * u) * tilt];
      const bot = (u: number): [number, number] => [x0 + (x1 - 2.4 - x0) * u, y + h - h * 0.14 * u + (x0 + (x1 - x0) * u) * tilt];
      return Array.from({length: N}, (_, i): Mark => {
        const u0 = i / N, u1 = (i + 1) / N;
        return {pts: side(secs, [top(u0), top(u1), bot(u1), bot(u0)], s, 0.5), n: [s, 0, 0], fill: slashAt(c, ((x0 + (x1 - x0) * (u0 + u1) * 0.5) - z0) / (z1 - z0))};
      });
    });
  const P: Part[] = [];
  const add = (...p: Part[]) => P.push(...p);
  const lit = (s: number) => (s > 0 ? 'right' : 'left') === indicator;

  // ================================================================= front end
  add(...wheelParts({id: 'fw', z: WB, r: FR, hw: 5, rim: 21.4, seg: 'front', steer: true, spokes: 'ten', tread: 'road', rimMat: RIM_MAT, spokeMat: SPOKE_MAT, stripe: c.rimLine, disc: {side: 1, r: 14.1, x: 5.9, petal: true}, caliper: {mat: matte(dark(c.caliper, 0.7), c.caliper, '#6A6F77'), at: 168}}));
  const f: {seg: Seg; steer: boolean} = {seg: 'front', steer: true};
  add(...pair({...f, id: 'forkLo', unsprung: true, mesh: pipe3([fp(-1, 0, 8), fp(31, 0, 8)], 1.9, 1, 14), mat: CHROME, edge: 0.6, at: fp(12, 3, 8)}));
  add(...pair({...f, id: 'forkFoot', unsprung: true, mesh: pipe3([fp(-3, 0, 8), fp(7, 0, 8)], 2.7, 1, 14), mat: SATIN, edge: 0.6, at: fp(4, 4, 8.2), marks: [{pts: ring3(fp(0, 0, 10.8), [1, 0, 0], 1.5, 14), n: [1, 0, 0], fill: '#A6AAB0', c: INK, w: 0.4}]}));
  add(...pair({...f, id: 'forkUp', mesh: pipe3([fp(22, 0, 8), fp(67, 0, 8)], [2.8, 2.8], 1, 16), mat: GOLD, edge: 0.8, at: fp(47), bias: -4}));
  // front mudguard: thin shell round the tyre, blue line on the crown
  const guard = (inner: number): P3[][] => [-22, -8, 6, 20, 34, 48, 58].map((a0) => { const a = ((a0 + 74) * Math.PI) / 180; const w = 6 - Math.abs(a0 - 14) * 0.03; return Array.from({length: 11}, (_, j) => { const x = -1 + (2 * j) / 10; const R = FR + 3.6 - inner - 3.2 * x * x * x * x; return [x * w, -FR - R * Math.sin(a), WB + R * Math.cos(a)] as P3; }); });
  add({...f, id: 'guard', unsprung: true, bias: 3, mesh: gridMesh(guard(0), false, false, true), mat: GUARD, edge: 0.75});
  add(...pair({...f, id: 'guardStay', unsprung: true, mesh: prism([[122, -52], [128, -60], [133, -58], [128, -40], [122, -40]], 5.6, 6.6), mat: BLACK, edge: 0.5}));
  add({...f, id: 'yokeLo', mesh: box(fp(48, -4, -11), fp(51, 3, 11)), mat: SATIN, edge: 0.5});
  add({...f, id: 'yokeUp', mesh: box(fp(65, -5, -11), fp(67.4, 3, 11)), mat: SATIN, edge: 0.6, marks: [8, -8].map((x) => ({pts: ring3(fp(67.6, 0, x), [0, -1, -0.45], 2, 14), n: [0, -1, 0] as P3, fill: '#2A2C30', c: INK, w: 0.4}))});
  const lever = metal('#5C6168', '#8E939A', '#DDE0E4');
  add(...pair({...f, id: 'clip', mesh: pipe3([fp(61, 0, 8), [23, -93.8, 96.5]], 1.4, 1, 10), mat: SATIN, edge: 0.5}));
  add(...controlParts('cR', [23, -93.8, 96.5], [32.2, -93.2, 95], 'front', lever, {reservoir: true, end: END}), ...controlParts('cL', [-23, -93.8, 96.5], [-32.2, -93.2, 95], 'front', lever, {end: END}));
  add({...f, id: 'hoseR', edge: 0.3, mat: BLACK_PLASTIC, mesh: pipe3([[17, -95, 100], [12, -92, 106], fp(48, 5, 10.6), fp(28, 4, 11), fp(12, 0, 9.4)], 0.6, 4, 6), at: fp(30, 6, 11), bias: -14});

  const n: {seg: Seg} = {seg: 'front'};
  // radiator between the fork legs and the lower fairing
  add({...n, id: 'rad', bias: -8, mesh: box([-11, -57, 108], [11, -33, 111]), mat: matte('#17181A', '#24262A'), edge: 0.6, marks: [...Array.from({length: 9}, (_, i): Mark => ({pts: [[-10, -55 + i * 2.5, 111.1], [10, -55 + i * 2.5, 111.1]], n: [0, 0, 1], open: true, c: '#50555D', w: 0.4})), ...[-6, 0, 6].map((x): Mark => ({pts: [[x, -56, 111.2], [x, -34, 111.2]], n: [0, 0, 1], open: true, c: '#0A0A0B', w: 0.5}))]});

  // upper fairing with its face: hooded eyes, centre projector, intake, blue edges, claw on each flank
  const eye = (s: 1 | -1): Mark[] => [
    // hooded recess, slim position-light strip, lower intake, and the blue line up the edge of the brow
    {pts: nose([[s * 2.6, -76.4], [s * 8, -79.8], [s * 14, -83.4], [s * 15.6, -81.4], [s * 10, -76.8], [s * 4, -74.4]]), n: [0, 0, 1], fill: '#0B0C0E', c: INK, w: 0.5},
    {pts: nose([[s * 3.8, -76.2], [s * 8.4, -79], [s * 14, -82.4], [s * 14.4, -81.6], [s * 9, -77.6], [s * 4.6, -75.4]], 0.5), n: [0, 0, 1], fill: headlight ? '#FFFFFF' : '#B9C6D4'},
    {pts: nose([[s * 3.4, -68.8], [s * 8, -70], [s * 13.4, -71.6], [s * 12.6, -68], [s * 7, -67.6]], 0.4), n: [0, 0, 1], fill: '#08090A', c: '#3B3F45', w: 0.4},
    {pts: nose([[s * 6, -84], [s * 9, -89], [s * 11.6, -93.6]], 0.5), n: [0, -0.3, 1], open: true, round: true, c: c.accent, w: 0.9},
  ];
  const flankMarks = (s: 1 | -1): Mark[] => [
    // the dark channel between the brow and the side fairing, with the gold fork tube showing in it
    {pts: side(FAIR, [[101, -79.6], [104.6, -88.6], [113, -94.6], [124, -90.4], [131.6, -79.6], [136, -72.6], [120, -74.6], [104, -77.6]], s, 0.3), n: [s, 0, 0], fill: '#101113', c: '#050506', w: 0.5},
    {pts: side(FAIR, [[105.6, -87], [110.4, -88.4], [115.4, -76.6], [110.4, -77.2]], s, 0.45), n: [s, 0, 0], fill: '#C9A23A', c: INK, w: 0.35},
    {pts: side(FAIR, [[109.4, -87.6], [114.2, -76.8]], s, 0.5), n: [s, 0, 0], open: true, c: '#F4DE92', w: 0.5},
    {pts: side(FAIR, [[116.6, -91], [124.6, -88.6], [127, -82.4], [119.4, -83.4]], s, 0.45), n: [s, 0, 0], fill: '#1B1C1F', c: '#454950', w: 0.35},
    ...(c.slashBack ? blades(FAIR, BARS.map(([x0, x1, y, h, sl]): [number, number, number, number, number] => [x0 + 0.6, x1 + 0.6, y + 0.7, h, sl]), s, 80, 138).map((k): Mark => ({...k, fill: c.slashBack as string})) : []),
    ...blades(FAIR, BARS, s, 80, 138).map((k): Mark => ({...k, pts: k.pts.map((q): P3 => [q[0] + s * 0.15, q[1], q[2]])})),
    {pts: side(FAIR, [[128.6, -89.4], [133.6, -83.6], [136.8, -76.6]], s, 0.5), n: [s, -0.2, 0.4], open: true, round: true, c: c.accent, w: 0.9},
    ...(c.matt ? [] : [{pts: side(FAIR, [[68, -78.4], [82, -80.6], [94, -83]], s, 0.4), n: [s, -0.4, 0] as P3, open: true, round: true, c: c.bodyHi, w: 0.6}]),
    ...([[84, -61], [119.6, -64.6], [74, -76]] as [number, number][]).map(([z, y]): Mark => ({pts: ring3([s * (loftX(FAIR, z, y) + 0.4), y, z], [1, 0, 0], 0.7, 9), n: [s, 0, 0], fill: '#6A6F77', c: INK, w: 0.25})),
  ];
  add({...n, id: 'fairing', bias: 8, at: [0, -74, 118], mesh: loft(FAIR, 4, 44), mat: FAIRING, edge: 0.95, marks: [
    ...flankMarks(1), ...flankMarks(-1), ...eye(1), ...eye(-1),
    {pts: nose([[-3.6, -75.4], [3.6, -75.4], [2.8, -69], [-2.8, -69]], 0.5), n: [0, 0, 1], fill: '#07080A', c: '#50555D', w: 0.5},
    {pts: ring3([0, -72, 144.4], [0, 0, 1], 1.7, 18), n: [0, 0, 1], round: true, fill: headlight ? '#FFF7DD' : '#2B3440', c: '#8A9098', w: 0.5},
    {pts: nose([[-1.6, -86], [0, -79.6], [1.6, -86]], 0.3), n: [0, -0.5, 1], open: true, c: c.matt ? c.bodySh : '#50555D', w: 0.5},
  ], draw: (v) => { const q = v.cam.p([0, -72, 146]); return headlight && v.eye[2] > 146 ? <Glow cx={q[0]} cy={q[1]} r={22} color="#FFF3C4" o={0.45} /> : null; }});
  // smoked screen: curved sheet, see-through
  const scr: [number, number, number][] = [[133.6, -90.6, 7], [130.4, -95.6, 10.6], [126, -101.4, 12.4], [121.6, -106.8, 12], [118, -110.8, 9.4], [115.6, -112.8, 5.6]];
  const scrF = interpSecs(scr.map(([z, y, w], i) => ({z: i, t: y, b: z, w})), 4).map((q): [number, number, number] => [q.b, q.t, q.w]);
  const scrMesh: Mesh = gridMesh(scrF.map(([z, y, w]) => Array.from({length: 25}, (_, j) => { const x = -1 + j / 12; return [x * w, y + x * x * 1.6, z - x * x * 9.5] as P3; })), false, false, true);
  add({...n, id: 'screen', bias: 13, at: [0, -103, 126], mesh: scrMesh, mat: {fill: c.screen, o: c.screenO, tones: [{k: 'd', lo: 0.6, fill: '#55606C'}, {k: 'h', lo: 0.92, fill: '#F3EFE6', o: 0.55}]}, edge: 0.7, marks: [
    {pts: [[-5.4, -97.4, 129.6], [-6.6, -104, 123.4], [-5.4, -110, 118.4]], open: true, round: true, c: '#F3EFE6', w: 0.8, o: 0.6},
    ...[[-9.6, -96.6, 123.6], [9.6, -96.6, 123.6], [-11.4, -103, 116.6], [11.4, -103, 116.6]].map((p): Mark => ({pts: ring3(p as P3, [0, -0.6, 1], 0.6, 8), fill: '#17181B'})),
  ]});
  // instrument cluster behind the screen
  add({...n, id: 'dash', bias: 2, mesh: box([-8.6, -99.4, 108], [8.6, -91.6, 110.4]), mat: BLACK_PLASTIC, edge: 0.5, marks: [{pts: [[-7.4, -98.6, 107.9], [7.4, -98.6, 107.9], [7.4, -92.6, 107.9], [-7.4, -92.6, 107.9]], n: [0, 0, -1], fill: '#0D1622'}, {pts: [[-6.6, -97.4, 107.8], [2.6, -97.4, 107.8]], n: [0, 0, -1], open: true, c: '#E9F4FF', w: 0.8}, {pts: [[-1, -94.8, 107.8], [2.6, -94.8, 107.8]], n: [0, 0, -1], open: true, c: '#E9F4FF', w: 2}, {pts: [[4.6, -94.8, 107.8], [5.8, -94.8, 107.8]], n: [0, 0, -1], open: true, c: '#4776B8', w: 2}]});
  // fairing mirrors on stalks; clear-lens indicators on short stalks on the fairing flanks
  add(...[1, -1].flatMap((s): Part[] => {
    const q = side(FAIR, [[107, -57]], s as 1 | -1, 0)[0];
    return [
      {...n, id: 'mStay' + s, bias: 6, mesh: pipe3([[s * 11, -91, 130], [s * 21, -99, 131.4], [s * 27, -103.6, 132]], 1, 4, 8), mat: SATIN, edge: 0.5},
      {...mirrorHead('m' + s, [s * 31, -105, 132], 6.4, 3.5, BLACK, 'front', false, 2.8), bias: 9},
      {...n, id: 'fStalk' + s, bias: 9, mesh: pipe3([[q[0] - s, -55, 107], [q[0] + s * 3, -54.6, 107.4]], 0.8, 1, 8), mat: SATIN, edge: 0.4},
      {...n, id: 'fInd' + s, bias: 10, mesh: lathe([q[0] + s * 4.6, -54.6, 105], [0, 0, 1], [[0, 0.3], [0.4, 1.5], [1.6, 2], [3.8, 1.5], [4.6, 0.2]], 18), mat: flat(lens(lit(s))), edge: 0.45, marks: [{pts: ring3([q[0] + s * 4.6, -54.6, 109.5], [0, 0, 1], 0.8, 10), n: [0, 0, 1], round: true, fill: lit(s) ? '#FFFFFF' : '#E19A3C'}]},
    ];
  }));

  // ================================================================= middle
  const m: {seg: Seg} = {seg: 'mid'};
  add({...m, id: 'core', bias: -16, mesh: loft([{z: 46, t: -82, b: -28, w: 8, n: 4}, {z: 62, t: -82, b: -24, w: 9, n: 4}, {z: 90, t: -82, b: -24, w: 9, n: 4}, {z: 106, t: -82, b: -50, w: 8, n: 4}], 2, 20), mat: flat('#0D0E10'), edge: 0.4});
  add({...m, id: 'belly', bias: -1, mesh: loft(BELLY, 4, 36), mat: BELLY_MAT, edge: 0.95, marks: ([1, -1] as const).flatMap((s): Mark[] => [
    // the cut-out over the crankcase cover
    {pts: side(BELLY, [[66, -28], [72, -36.4], [79, -38.4], [86, -37.4], [87.4, -31.6], [85, -28.4], [75, -26.4]], s), n: [s, 0, 0], round: true, fill: '#0E0F11', c: '#07080A', w: 0.5},
    {pts: ring3([s * (loftX(BELLY, 76.6, -31.6) + 0.5), -31.6, 76.6], [1, 0, 0], 4.2, 18), n: [s, 0, 0], round: true, fill: '#26282C', c: '#55595F', w: 0.4},
    {pts: side(BELLY, [[66, -52], [84, -53], [108, -53]], s, 0.3), n: [s, 0, 0], open: true, round: true, c: c.belly === c.body ? c.bodySh : '#08090A', w: 0.6},
    ...([[64, -26], [108, -50], [72, -50]] as [number, number][]).map(([z, y]): Mark => ({pts: ring3([s * (loftX(BELLY, z, y) + 0.4), y, z], [1, 0, 0], 0.7, 9), n: [s, 0, 0], fill: '#6A6F77', c: INK, w: 0.25})),
  ])});
  // engine glimpsed behind the fairing
  add(...pair({...m, id: 'case', bias: -2, mesh: prism([[48, -40], [51, -52], [60, -56], [72, -55], [74, -26], [58, -24], [50, -30]], 8, 12.6, 1), mat: matte('#1D1F22', '#33363B', '#5E636A'), edge: 0.6, marks: [{pts: ring3([12.7, -38, 60], [1, 0, 0], 5.4, 26), n: [1, 0, 0], round: true, fill: '#26282C', c: '#0A0A0B', w: 0.6}, ...[0, 72, 144, 216, 288].map((a): Mark => ({pts: ring3([12.8, -38 - 4.2 * Math.sin((a * Math.PI) / 180), 60 + 4.2 * Math.cos((a * Math.PI) / 180)], [1, 0, 0], 0.55, 8), n: [1, 0, 0], fill: '#8D9298'}))]}));
  add({...m, id: 'tank', bias: 3, mesh: loft(TANK, 4, 36), mat: PAINT, edge: 0.95, marks: [...([1, -1] as const).flatMap((s): Mark[] => [
    {pts: side(TANK, [[56, -84.6], [62, -87.6], [72, -90], [83, -89.4], [80, -85.4], [70, -83.4], [58, -83]], s), n: [s, 0, 0], round: true, fill: c.bodyDeep, c: c.bodySh, w: 0.5},
    // outline of the dark panel on top: rear half in the first colour, front half in the second
    {pts: [[s * 5, -93.6, 60], [s * 6.4, -96.2, 72]], n: [0, -1, 0], open: true, round: true, c: c.tankLine[0], w: 0.9},
    {pts: [[s * 6.4, -96.2, 72], [s * 5.4, -95.8, 86], [0, -95.9, 87.4]], n: [0, -1, 0], open: true, round: true, c: c.tankLine[1], w: 0.9},
  ]),
    {pts: [[-5, -93.5, 60], [5, -93.5, 60], [6.4, -96.1, 72], [5.4, -95.7, 86], [0, -95.8, 87.4], [-5.4, -95.7, 86], [-6.4, -96.1, 72]], n: [0, -1, 0], fill: c.tankPanel},
    {pts: [[-5, -93.6, 60], [5, -93.6, 60]], n: [0, -1, 0], open: true, c: c.tankLine[0], w: 0.9},
  ]});
  add({...m, id: 'cap', bias: 12, mesh: lathe([0, -96.6, 80], [0, -1, 0], [[0, 3.4], [0.7, 3.2], [0.8, 0.2]], 22), mat: metal('#26282C', '#3B3F45', '#8A9098'), edge: 0.45});
  add(...pair({...m, id: 'sidePanel', bias: 5, mesh: prism([[24, -78], [62, -79.6], [67, -64], [59, -52], [46, -50], [30, -66]], 7, 12, 1.4), mat: BLACK, edge: 0.7, marks: [{pts: [[12.1, -74.6, 32], [12.1, -75.8, 58], [12.1, -65, 61], [12.1, -56, 54], [12.1, -55, 48], [12.1, -66, 36]], n: [1, 0, 0], c: '#07080A', w: 0.6}, {pts: ring3([12.1, -58, 57.4], [1, 0, 0], 1.3, 12), n: [1, 0, 0], fill: '#6A6F77', c: INK, w: 0.4}]}));
  // rear-set hangers, pegs, pedal
  add(...pair({...m, id: 'hanger', bias: 9, mesh: prism([[34, -50], [45, -51], [49, -40], [46.6, -32], [40, -31], [36, -40]], 11.4, 13.4, 0.5), mat: ALU, edge: 0.5, marks: [[42, -44.6, 1.7], [41, -36.4, 1.2]].map(([z, y, q]) => ({pts: ring3([13.5, y, z], [1, 0, 0], q, 14), n: [1, 0, 0] as P3, fill: '#34373C', c: INK, w: 0.35}))}));
  add(...pair({...m, id: 'peg', bias: 12, mesh: pipe3([[13, -37, 43], [22.6, -37.4, 42.6]], 1.5, 1, 10), mat: metal('#2A2C30', '#6A6F77', '#B9BEC6'), edge: 0.5}));
  add({...m, id: 'pedal', bias: 12, mesh: pipe3([[14, -34, 45], [15, -31, 52], [17.4, -30.4, 57]], 0.85, 4, 8), mat: IRON, edge: 0.45}, {...m, id: 'shift', bias: 12, mesh: pipe3([[-14, -34, 45], [-15, -32.6, 53], [-18, -32.4, 58]], 0.85, 4, 8), mat: IRON, edge: 0.45});

  // ================================================================= rear end
  const r: {seg: Seg} = {seg: 'rear'};
  add(...wheelParts({id: 'rw', z: 0, r: RR, hw: 7.2, rim: 21.6, seg: 'rear', spokes: 'ten', tread: 'road', rimMat: RIM_MAT, spokeMat: SPOKE_MAT, stripe: c.rimLine, disc: {side: 1, r: 11, x: 8.2}, caliper: {mat: matte('#1D1F22', '#34373C', '#6A6F77'), at: 140}, hubR: 5}));
  add({...r, id: 'inner', bias: -9, mesh: loft([{z: 13, t: -79, b: -72, w: 6, n: 4}, {z: 24, t: -77, b: -62, w: 8.4, n: 4}, {z: 46, t: -77, b: -44, w: 8.4, n: 4}], 2, 20), mat: flat('#0F1012'), edge: 0.5});
  const armP: [number, number][] = [[50, -50.4], [30, -50], [12, -37.4], [1, -34.4], [-3, -30.6], [1.5, -28.2], [14, -28.2], [30, -40.6], [50, -42]];
  add(...pair({...r, id: 'arm', unsprung: true, bias: 3, mesh: prism(armP, 9, 11.8, 0.8), mat: ARM, edge: 0.7, marks: [{pts: [[11.9, -46, 42], [11.9, -45, 30], [11.9, -34, 12], [11.9, -31.6, 5]], n: [1, 0, 0], open: true, round: true, c: '#4A4E55', w: 0.9}, {pts: ring3([12, -RR, 0], [1, 0, 0], 2.5, 14), n: [1, 0, 0], fill: '#34373C', c: INK, w: 0.4}, {pts: ring3([12.1, -RR, 0], [1, 0, 0], 1.3, 10), n: [1, 0, 0], fill: '#C4C9CF', c: INK, w: 0.3}]}));
  add({...r, id: 'sprocket', unsprung: true, bias: 1, mesh: lathe([-8.4, -RR, 0], [-1, 0, 0], [[0, 9.4], [0.7, 9.4], [0.7, 6], [0.3, 0.2]], 36), mat: metal('#2A2C30', '#4A4E55', '#8A9098'), edge: 0.45});
  add({...r, id: 'chain', unsprung: true, bias: 1.6, at: [-9.2, -38, 20], marks: ([[-RR - 9.4, -46], [-RR + 9.2, -38.6]] as [number, number][]).flatMap(([y0, y1]): Mark[] => [{pts: [[-9.2, y0, 0], [-9.2, y1, 56]], open: true, c: INK, w: 2}, {pts: [[-9.2, y0, 0], [-9.2, y1, 56]], open: true, c: '#7A7F86', w: 1.1, dash: '0.9 0.6'}])});
  add({...r, id: 'hugger', unsprung: true, bias: 1, mat: BLACK, edge: 0.6, mesh: gridMesh([52, 66, 80, 95, 110, 124].map((d) => { const a = (d * Math.PI) / 180; return Array.from({length: 11}, (_, j) => { const x = -1 + j / 5; const R = RR + 3.4 - 3.4 * x * x * x * x; return [x * 8, -RR - R * Math.sin(a), R * Math.cos(a)] as P3; }); }), false, false, true)});
  // angular muffler on the right with an alloy cap
  add({...r, id: 'exPipe', bias: 4, mesh: pipe3([[6, -24, 88], [10, -23.4, 74], [12.6, -25, 57]], 2, 4, 12), mat: metal('#1D1F22', '#34373C', '#8A9098'), edge: 0.5});
  const CAN: Sec[] = [{z: 52, t: -27, b: -21.6, w: 2.4, x: 12.8, n: 3}, {z: 46, t: -32.4, b: -20.6, w: 4, x: 13, n: 3.6}, {z: 28, t: -39, b: -23, w: 4.4, x: 13.6, n: 3.6}, {z: 0, t: -48.6, b: -33.6, w: 4.6, x: 14.4, n: 3.6}];
  const canSide = (z: number, y: number, off = 0.2): P3 => { const x = 13 + ((50 - z) / 50) * 1.4 + 4.3 + off; return [x, y, z]; };
  add({...r, id: 'can', at: [40, -40, 4], bias: 11, mesh: loft(CAN, 5, 28), mat: matte('#17181B', '#2A2C31', '#5A5F66'), edge: 0.9, marks: [{pts: [canSide(45, -31.6), canSide(5, -45.4), canSide(4, -40.6), canSide(41, -27.6)], n: [1, 0, 0], fill: '#101113', c: '#07080A', w: 0.5}, {pts: [canSide(43, -30), canSide(7, -42.4)], n: [1, 0, 0], open: true, c: '#3E4148', w: 0.6}]});
  add({...r, id: 'canCap', bias: 12, at: [40, -40, 2], mesh: loft([{z: 0.4, t: -48.8, b: -33.4, w: 4.8, x: 14.4, n: 3.6}, {z: -6, t: -48, b: -34.6, w: 4.9, x: 14.6, n: 3.6}, {z: -8.8, t: -47, b: -35.6, w: 4, x: 14.7, n: 3.4}], 3, 28), mat: metal('#8A8F96', '#B9BEC4', '#F0F2F4'), edge: 0.6, marks: [{pts: ring3([14.7, -41.4, -9], [0, 0, 1], 2.7, 18), n: [0, 0, -1], round: true, fill: '#070708', c: INK, w: 0.5}, {pts: ring3([14.7, -41.4, -9.1], [0, 0, 1], 3.2, 18), n: [0, 0, -1], round: true, c: '#6A6F77', w: 0.4}]});
  add({...r, id: 'seat', bias: 5, mesh: loft(SEATS, 4, 28), mat: SEAT, edge: 0.9, marks: ([1, -1] as const).map((s): Mark => ({pts: side(SEATS, [[15, -81.4], [28, -79.2], [40, -79.4], [48, -81]], s, 0.2), n: [s, -0.5, 0], open: true, round: true, c: '#4A4E55', w: 0.5, dash: '1.2 0.9'}))});
  add(...pair({...r, id: 'pilHang', bias: 1, mesh: prism([[22, -60], [30, -74], [33, -73], [27, -58]], 9.6, 11, 0.3), mat: ALU, edge: 0.45}), ...pair({...r, id: 'pilPeg', bias: 8, mesh: pipe3([[11, -58.8, 21.6], [18, -59, 21]], 1.3, 1, 8), mat: matte('#141517', '#26282C', '#4A4E55'), edge: 0.45}));

  // ================================================================= tail
  const t: {seg: Seg} = {seg: 'near'};
  // black tip of the tail with the lamp under it; the painted side panel carries the small slash
  add({...t, id: 'under', bias: -1, mesh: loft([{z: -14, t: -96.4, b: -84.8, w: 6.4}, {z: -22, t: -97.4, b: -87, w: 5.4}, {z: -29, t: -97.8, b: -92.6, w: 4}, {z: -33.4, t: -97.6, b: -95.6, w: 2.4}], 3, 20), mat: BLACK, edge: 0.6});
  add({...t, id: 'tail', bias: 3, mesh: loft(TAIL, 4, 30), mat: PAINT, edge: 0.9, marks: [
    ...([1, -1] as const).flatMap((s): Mark[] => blades(TAIL, TAIL_BARS, s, -11, 16, 0.45)),
    {pts: [[0, -95.6, -9], [0, -96.2, -15]], n: [0, -1, -0.4], open: true, c: '#050506', w: 1},
  ]});
  add({...t, id: 'pad', bias: 6, mesh: loft([{z: 14, t: -91.6, b: -86.4, w: 8, n: 3}, {z: 9, t: -95.8, b: -89, w: 8.6, n: 3}, {z: 3, t: -95, b: -92, w: 8.4, n: 3}, {z: -8, t: -97, b: -94.6, w: 7, n: 3}, {z: -23, t: -98.2, b: -96.8, w: 4.6, n: 3}], 3, 24), mat: SEAT, edge: 0.6});
  // LED tail lamp on the slanted face under the tip
  const lp = (x: number, y: number, d = 0): P3 => [x, y, -33.2 + (y + 96.4) * 1.05 + Math.abs(x) * 0.3 - d];
  add({...t, id: 'lamp', bias: 9, at: [0, -92, -31], marks: [
    {pts: [lp(-3.4, -96), lp(3.4, -96), lp(3.2, -91), lp(2, -87.4), lp(-2, -87.4), lp(-3.2, -91)], n: [0, 0.4, -1], round: true, fill: brake ? '#FF2A1F' : '#8E1712', c: INK, w: 0.6},
    ...[1, -1].map((s): Mark => ({pts: [lp(s * 1.6, -95, 0.2), lp(s * 1.6, -89, 0.2)], n: [0, 0.4, -1], open: true, c: brake ? '#FFD2CA' : '#D0544A', w: 0.6})),
  ]});
  // plate hanger: a long slim arm from under the tail, open air above the tyre; clear indicators, blank plate
  add({...t, id: 'tidy', bias: 2, mesh: merge([box([-3, -85.6, -12], [3, -82.4, -6]), pipe3([[0, -84, -9], [0, -82.6, -22], [0, -80.8, -34], [0, -72, -37], [0, -60.6, -39.4]], [1.9, 1.7, 1.6, 1.5, 1.5], 1, 10)]), mat: BLACK_PLASTIC, edge: 0.6});
  add(...[1, -1].flatMap((s): Part[] => [
    {...t, id: 'iStalk' + s, bias: 3, mesh: pipe3([[s * 1.6, -77, -34.6], [s * 10.6, -76.2, -35.6]], 0.7, 1, 8), mat: SATIN, edge: 0.4},
    {...t, id: 'iHead' + s, bias: 4, mesh: lathe([s * 12.4, -76, -38], [0, 0, 1], [[0, 0.3], [0.4, 1.7], [1.6, 2.1], [3.6, 1.5], [4.2, 0.2]], 18), mat: flat(lens(lit(s))), edge: 0.45, marks: [{pts: ring3([s * 12.4, -76, -37.9], [0, 0, 1], 0.9, 12), n: [0, 0, -1], round: true, fill: lit(s) ? '#FFFFFF' : '#E19A3C'}]},
  ]));
  const plate = (x: number, v: number, off = 0): P3 => [x, -72.6 + v * 13, -37.4 - v * 2.6 - off];
  add({...t, id: 'plate', bias: 5, at: [0, -66, -39.6], mesh: {v: [plate(-10, 0), plate(10, 0), plate(10, 1), plate(-10, 1), plate(-10, 0, -0.6), plate(10, 0, -0.6), plate(10, 1, -0.6), plate(-10, 1, -0.6)], f: [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], smooth: false}, mat: flat('#E9E7E0'), edge: 0.7, marks: [
    {pts: [plate(-9.2, 0.1, 0.1), plate(9.2, 0.1, 0.1), plate(9.2, 0.9, 0.1), plate(-9.2, 0.9, 0.1)], n: [0, -0.2, -1], c: '#B9B5AA', w: 0.45},
    ...[-6.6, 6.6].map((x): Mark => ({pts: ring3(plate(x, 0.2, 0.2), [0, -0.2, -1], 0.5, 8), n: [0, -0.2, -1], fill: '#8C9095'})),
  ]});
  add({...t, id: 'plateLamp', bias: 6, mesh: box([-2.4, -76, -37.4], [2.4, -74, -35.8]), mat: BLACK_PLASTIC, edge: 0.4});
  add({...t, id: 'reflector', bias: 6, at: [0, -57.6, -41], marks: [{pts: [[-3.2, -58.4, -41], [3.2, -58.4, -41], [3.2, -56.8, -41.2], [-3.2, -56.8, -41.2]], n: [0, 0, -1], fill: '#A11E18', c: INK, w: 0.4}]});
  return P;
};
