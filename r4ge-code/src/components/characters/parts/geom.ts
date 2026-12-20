/** Tiny 2D vector helpers for character rigs (cm units, y down). */
export type V = [number, number];

export const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
export const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
export const mul = (a: V, k: number): V => [a[0] * k, a[1] * k];
export const len = (a: V) => Math.hypot(a[0], a[1]);
export const norm = (a: V): V => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l];
};
/** Rotate 90° clockwise on screen (x right, y down): (x,y) -> (-y, x). */
export const perpCW = (a: V): V => [-a[1], a[0]];
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerpV = (a: V, b: V, t: number): V => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export const deg = (rad: number) => (rad * 180) / Math.PI;
export const rad = (d: number) => (d * Math.PI) / 180;
/** Angle in degrees of a vector (SVG rotate convention: 0 = +x, clockwise positive). */
export const angleOf = (a: V) => deg(Math.atan2(a[1], a[0]));
export const fromAngle = (degrees: number, l = 1): V => [Math.cos(rad(degrees)) * l, Math.sin(rad(degrees)) * l];
export const rot = (p: V, degrees: number): V => {
  const c = Math.cos(rad(degrees));
  const s = Math.sin(rad(degrees));
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
};
export const pt = (p: V) => `${p[0].toFixed(2)} ${p[1].toFixed(2)}`;
/** Sanitise React useId() output for use inside url(#...). */
export const cleanId = (id: string) => 'c' + id.replace(/[^a-zA-Z0-9_-]/g, '');
