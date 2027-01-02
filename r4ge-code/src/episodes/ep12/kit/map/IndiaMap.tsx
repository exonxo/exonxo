import React from 'react';
import {C4} from '../../../../components/edu4/kit';
import india from './india.json';

/**
 * India's 28 states and 8 union territories, one colour each. The outline is the one the Survey of India shows (all of
 * Jammu and Kashmir and of Ladakh, with Aksai Chin, Gilgit-Baltistan and the Shaksgam valley, and Arunachal Pradesh):
 * NEVER draw it from another source, and never stand on a picture with the north cut off (a camera move into one state is fine). Source, licence, checks: README.md in this folder.
 *
 *   const v = fitView({x: 72, y: 430, w: 936, h: 860});
 *   <IndiaMap view={v} fills={{WB: CLASS.red.color}} base={CLASS.grey.color} />
 *
 * Draw it inside an <svg>. Lines and dots keep their size on screen at any zoom. Labels: do not put them inside the map,
 * place them with toScreen(view, centre('WB')) or toScreen(view, lonLat(88.36, 22.57)), so they keep their size as well.
 */
export type StateId = keyof typeof india.states;
export type StateFills = Partial<Record<StateId, string>>;
type Shape = {name: string; c: number[]; box: number[]; d: string; i: string; dots?: number[][]};
const S = india.states as Record<StateId, Shape>;
export const STATE_IDS = Object.keys(S) as StateId[];
export const stateName = (id: StateId) => S[id].name;
export const stateIdOf = (name: string): StateId => {
  const id = STATE_IDS.find((k) => S[k].name === name);
  if (!id) throw new Error(`No state "${name}"`);
  return id;
};

/** A point on the map in the map's own units (the map is MAP_W by MAP_H). */
export type MapPt = readonly [number, number];
export const MAP_W = india.w;
export const MAP_H = india.h;
/** The middle of a state (of its largest piece). */
export const centre = (id: StateId): MapPt => [S[id].c[0], S[id].c[1]];
/** x0, y0, x1, y1 of a state's largest piece. */
export const stateBox = (id: StateId) => S[id].box as [number, number, number, number];
/** A place given by its longitude and latitude. */
export const lonLat = (lon: number, lat: number): MapPt => {
  const p = india.proj;
  const r = p.f / Math.tan(Math.PI / 4 + (lat * Math.PI) / 360) ** p.n;
  const t = (p.n * (lon - 80) * Math.PI) / 180;
  return [(r * Math.sin(t) - p.x0) * p.s, (r * Math.cos(t) - p.rho0 - p.y0) * p.s];
};

/** The camera: where the map's top left corner is on screen, and screen pixels per map unit. */
export type MapView = {x: number; y: number; s: number};
/** The whole map inside a box on screen. `ax` 0..1 = where it sits if the box is wider than the map (0 left, 0.5 middle, 1 right). */
export const fitView = (b: {x: number; y: number; w: number; h: number}, ax = 0.5): MapView => {
  const s = Math.min(b.w / MAP_W, b.h / MAP_H);
  return {x: b.x + (b.w - MAP_W * s) * ax, y: b.y + (b.h - MAP_H * s) / 2, s};
};
/** The map point `p` at the screen point `at`, at a scale. */
export const viewAt = (p: MapPt, at: readonly [number, number], s: number): MapView => ({x: at[0] - p[0] * s, y: at[1] - p[1] * s, s});
/** From one camera to another, k 0..1 (ease k yourself): an even zoom about one fixed point, so nothing swings or jumps. */
export const mixView = (a: MapView, b: MapView, k: number): MapView => {
  if (Math.abs(b.s / a.s - 1) < 1e-4) return {x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, s: a.s};
  const s = a.s * (b.s / a.s) ** k;
  const u = (s - a.s) / (b.s - a.s);
  return {x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u, s};
};
export const toScreen = (v: MapView, p: MapPt): [number, number] => [v.x + p[0] * v.s, v.y + p[1] * v.s];

export type IndiaMapProps = {
  view: MapView;
  /** colour per state; a state that is left out gets `base` */
  fills?: StateFills;
  base?: string;
  /** borders between states, and their width in screen px */
  border?: string;
  borderW?: number;
  /** the line round the whole country, and its width in screen px */
  edge?: string;
  edgeW?: number;
  /** states drawn on top with a dark outline, 0..1 (the ones being talked about) */
  strong?: Partial<Record<StateId, number>>;
  /** radius in px of the mark for the four territories too small to see (Chandigarh, Puducherry, Lakshadweep, Dadra and Nagar Haveli and Daman and Diu) */
  dotR?: number;
  opacity?: number;
};

const ALL = STATE_IDS.map((id) => S[id].d + S[id].i).join('');
const r1 = (n: number) => +n.toFixed(2);
export const IndiaMap: React.FC<IndiaMapProps> = ({view, fills = {}, base = '#8E8E93', border = '#FFFFFF', borderW = 1.6, edge = C4.ink, edgeW = 3, strong = {}, dotR = 4.5, opacity = 1}) => {
  const px = 1 / view.s; // one screen pixel in map units
  const col = (id: StateId) => fills[id] ?? base;
  const top = STATE_IDS.filter((id) => (strong[id] ?? 0) > 0.01);
  return (
    <g opacity={opacity} transform={`translate(${view.x.toFixed(2)} ${view.y.toFixed(2)}) scale(${view.s.toFixed(6)})`} strokeLinejoin="round" fillRule="evenodd">
      {/* the line round the country, then the land with its borders, then islets and small pieces (no white border: it would hide them) */}
      <path d={ALL} fill={edge} stroke={edge} strokeWidth={r1(edgeW * 2 * px)} />
      {STATE_IDS.map((id) => <path key={id} d={S[id].d} fill={col(id)} stroke={border} strokeWidth={r1(borderW * px)} />)}
      {STATE_IDS.map((id) => (S[id].i ? <path key={id} d={S[id].i} fill={col(id)} stroke={col(id)} strokeWidth={r1(1.2 * px)} /> : null))}
      {top.map((id) => <path key={id} d={S[id].d + S[id].i} fill={edge} stroke={edge} strokeWidth={r1(edgeW * 1.6 * (strong[id] ?? 0) * px)} />)}
      {top.map((id) => <path key={id} d={S[id].d + S[id].i} fill={col(id)} stroke={col(id)} strokeWidth={r1(1.6 * px)} />)}
      {dotR > 0 ? STATE_IDS.flatMap((id) => (S[id].dots ?? []).map(([x, y], i) => <circle key={`${id}${i}`} cx={x} cy={y} r={r1(dotR * px)} fill={col(id)} stroke={edge} strokeWidth={r1(1.4 * px)} />)) : null}
    </g>
  );
};
