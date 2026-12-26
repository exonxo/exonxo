import {ARC_LEN, OFFSET, ROAD, roadPoint} from '../motion';

// ------------------------------------------------------------------ fixed scenery
export const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export type Item = {kind: 'tree' | 'bush' | 'post'; x: number; y: number; h: number; seed: number; tone: number};
export const SHOULDER = 0.9;
const L_EDGE = OFFSET.leftEdge, R_EDGE = OFFSET.farEdge;
const BEND0 = ROAD.straight, BEND1 = ROAD.straight + ARC_LEN;

export const SCENERY: Item[] = (() => {
  const out: Item[] = [];
  let n = 0;
  const put = (kind: Item['kind'], s: number, offset: number, h: number) => {
    const p = roadPoint(s, offset);
    out.push({kind, x: p.x, y: p.y, h, seed: ++n, tone: rnd(n * 3.1)});
  };
  // LEFT of the road (the rider's side). Straights: a loose avenue. Bend: handled below as a wood.
  for (let s = -60; s < 420; s += 6.5) {
    if (s > BEND0 - 14 && s < BEND1 + 10) continue;
    const k = Math.round(s * 10);
    put('tree', s + rnd(k) * 3, L_EDGE - 3.4 - rnd(k + 1) * 3.2, 7.5 + rnd(k + 2) * 3.5);
    if (rnd(k + 3) > 0.45) put('bush', s + 3 + rnd(k + 4) * 2, L_EDGE - 2.2 - rnd(k + 5) * 1.2, 1.2 + rnd(k + 6) * 0.9);
    if (rnd(k + 7) > 0.5) put('tree', s + rnd(k + 8) * 5, L_EDGE - 11 - rnd(k + 9) * 9, 8 + rnd(k + 10) * 4);
  }
  // the wood on the INSIDE of the bend: a hedge of tall bushes at the verge, then rows of trees to the middle
  for (let s = BEND0 - 14; s < BEND1 + 10; s += 2.1) {
    const k = Math.round(s * 10) + 5000;
    put('bush', s + rnd(k) * 0.8, L_EDGE - 3.7 - rnd(k + 1) * 0.7, 2.7 + rnd(k + 2) * 0.9);
  }
  [4.6, 7.8, 11.5, 15.5, 20, 25, 30.5].forEach((d, row) => {
    const r = ROAD.radius + L_EDGE - d;
    const gap = 4.2 + row * 0.5;
    const count = Math.max(2, Math.round(((ARC_LEN + 24) * (r / ROAD.radius)) / gap));
    for (let i = 0; i < count; i++) {
      const k = 9000 + row * 100 + i;
      const s = BEND0 - 14 + ((i + rnd(k) * 0.6) / count) * (ARC_LEN + 24);
      put('tree', s, L_EDGE - d - rnd(k + 1) * 1.6, 8 + rnd(k + 2) * 4);
    }
  });
  // RIGHT of the road (far side). Sparser on the outside of the bend so the sky shows and the bend reads.
  for (let s = -60; s < 420; s += 8.5) {
    const k = Math.round(s * 10) + 20000;
    const outside = s > BEND0 - 6 && s < BEND1 + 6;
    if (outside && rnd(k + 11) > 0.72) continue;
    put('tree', s + rnd(k) * 4, R_EDGE + (outside ? 6.5 : 3.6) + rnd(k + 1) * 4, 7 + rnd(k + 2) * 4);
    if (rnd(k + 3) > 0.4) put('bush', s + 4 + rnd(k + 4) * 3, R_EDGE + 2.4 + rnd(k + 5) * 1.6, 1.1 + rnd(k + 6) * 0.9);
    if (rnd(k + 7) > 0.35) put('tree', s + rnd(k + 8) * 6, R_EDGE + 16 + rnd(k + 9) * 16, 8 + rnd(k + 10) * 5);
  }
  // black-and-white marker posts round the outside of the bend
  for (let s = BEND0 - 6; s < BEND1 + 8; s += 6) put('post', s, R_EDGE + 1.1, 0.95);
  return out;
})();

const hex = (c: string) => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
export const mix = (a: string, b: string, t: number) => {
  const p = hex(a), q = hex(b);
  return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',')})`;
};
