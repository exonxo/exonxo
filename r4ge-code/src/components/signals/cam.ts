/**
 * Tiny orthographic "camera" for the rear-view rig.
 *
 * World units are cm. World axes (rider-centric):
 *   x = lateral, + = rider's RIGHT (= viewer's right, the viewer is behind the bike)
 *   y = vertical, + = DOWN (SVG convention), ground at y = 0
 *   z = longitudinal, + = FORWARD (away from the viewer), rear axle at z = 0
 * World origin = rear-tyre contact patch on the ground.
 *
 * The camera sits behind the bike and slightly to the rider's LEFT (yaw), a little above (pitch),
 * so a following rider sees the back of the Captain plus a sliver of the bike's left side.
 * Screen = SVG user units (cm at scale 1), screen origin = projected world origin.
 */
export type V = [number, number];
export type P3 = [number, number, number];

export type Cam = {
  yaw: number; // deg, camera swung toward the rider's left
  pitch: number; // deg, camera looking down
  /** projected point */
  p: (q: P3) => V;
  /** depth along the view direction (bigger = farther) */
  depth: (q: P3) => number;
};

/**
 * Pinhole camera `dist` cm from `target`, swung `yaw` deg to the rider's left and tilted `pitch` deg down.
 * Scale is 1 screen unit per cm at the target's depth; screen origin = projected world origin.
 */
export const makeCam = (yaw: number, pitch: number, dist = 520, target: P3 = [0, -95, 50]): Cam => {
  const a = (yaw * Math.PI) / 180;
  const b = (pitch * Math.PI) / 180;
  const ca = Math.cos(a);
  const sa = Math.sin(a);
  const cb = Math.cos(b);
  const sb = Math.sin(b);
  const raw = (q: P3): [number, number, number] => {
    const x = q[0] - target[0];
    const y = q[1] - target[1];
    const z = q[2] - target[2];
    const x1 = x * ca - z * sa;
    const z1 = x * sa + z * ca;
    const y2 = y * cb - z1 * sb;
    const z2 = z1 * cb + y * sb;
    const k = dist / (dist + z2);
    return [x1 * k, y2 * k, z2];
  };
  const o = raw([0, 0, 0]);
  const p = (q: P3): V => {
    const r = raw(q);
    return [r[0] - o[0], r[1] - o[1]];
  };
  return {yaw, pitch, p, depth: (q) => raw(q)[2]};
};

// ---------------------------------------------------------------- 3D vector helpers
export const a3 = (p: P3, q: P3): P3 => [p[0] + q[0], p[1] + q[1], p[2] + q[2]];
export const s3 = (p: P3, q: P3): P3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
export const m3 = (p: P3, k: number): P3 => [p[0] * k, p[1] * k, p[2] * k];
export const l3 = (p: P3) => Math.hypot(p[0], p[1], p[2]);
export const n3 = (p: P3): P3 => m3(p, 1 / (l3(p) || 1));
export const dot3 = (p: P3, q: P3) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
export const cross3 = (p: P3, q: P3): P3 => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
export const lerp3 = (p: P3, q: P3, t: number): P3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
/** normalised lerp of two directions (good enough as a slerp for < 150° apart) */
export const nlerp3 = (p: P3, q: P3, t: number): P3 => n3(lerp3(p, q, t));
/** rotate p about the z axis (deg, + = clockwise on screen from behind: +x toward +y) */
export const rotZ = (p: P3, deg: number): P3 => {
  const r = (deg * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]];
};

// ---------------------------------------------------------------- path helpers
export const f2 = (v: V) => `${v[0].toFixed(2)} ${v[1].toFixed(2)}`;
export const poly = (pts: V[]) => `M${pts.map(f2).join(' L')} Z`;

/** Convex hull (monotone chain) of projected points, as a closed path. */
export const hull = (pts: V[]): V[] => {
  const p = [...pts].sort((u, v) => (u[0] === v[0] ? u[1] - v[1] : u[0] - v[0]));
  if (p.length < 3) return p;
  const cr = (o: V, u: V, v: V) => (u[0] - o[0]) * (v[1] - o[1]) - (u[1] - o[1]) * (v[0] - o[0]);
  const lo: V[] = [];
  for (const q of p) {
    while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  const up: V[] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i];
    while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
    up.push(q);
  }
  return lo.slice(0, -1).concat(up.slice(0, -1));
};

/** Sample a circle of radius r in the plane x = const (a wheel / disc seen in the bike's side plane). */
export const wheelRing = (x: number, cy: number, cz: number, r: number, n = 40): P3[] =>
  Array.from({length: n}, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    return [x, cy + r * Math.cos(t), cz + r * Math.sin(t)] as P3;
  });

/** Sample an ellipse in the plane z = const (cross-section seen from behind). */
export const ringZ = (cx: number, cy: number, z: number, rx: number, ry: number, n = 28): P3[] =>
  Array.from({length: n}, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    return [cx + rx * Math.cos(t), cy + ry * Math.sin(t), z] as P3;
  });

/** Smooth closed path through projected points (Catmull-Rom → cubic Bézier). */
export const smoothClosed = (pts: V[], k = 1): string => {
  const n = pts.length;
  let d = `M${f2(pts[0])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1: V = [p1[0] + ((p2[0] - p0[0]) / 6) * k, p1[1] + ((p2[1] - p0[1]) / 6) * k];
    const c2: V = [p2[0] - ((p3[0] - p1[0]) / 6) * k, p2[1] - ((p3[1] - p1[1]) / 6) * k];
    d += ` C${f2(c1)} ${f2(c2)} ${f2(p2)}`;
  }
  return d + ' Z';
};

/** Smooth open path through projected points. */
export const smoothOpen = (pts: V[], k = 1): string => {
  const n = pts.length;
  let d = `M${f2(pts[0])}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(n - 1, i + 2)];
    const c1: V = [p1[0] + ((p2[0] - p0[0]) / 6) * k, p1[1] + ((p2[1] - p0[1]) / 6) * k];
    const c2: V = [p2[0] - ((p3[0] - p1[0]) / 6) * k, p2[1] - ((p3[1] - p1[1]) / 6) * k];
    d += ` C${f2(c1)} ${f2(c2)} ${f2(p2)}`;
  }
  return d;
};

/** SVG matrix() that maps a local 2D frame (origin o, unit axes ex / ey) through the camera. */
export const frameMatrix = (cam: Cam, o: P3, ex: P3, ey: P3) => {
  const O = cam.p(o);
  const e = 0.5;
  const PX = cam.p([o[0] + ex[0] * e, o[1] + ex[1] * e, o[2] + ex[2] * e]);
  const PY = cam.p([o[0] + ey[0] * e, o[1] + ey[1] * e, o[2] + ey[2] * e]);
  const X: V = [(PX[0] - O[0]) / e, (PX[1] - O[1]) / e];
  const Y: V = [(PY[0] - O[0]) / e, (PY[1] - O[1]) / e];
  return `matrix(${X[0].toFixed(4)} ${X[1].toFixed(4)} ${Y[0].toFixed(4)} ${Y[1].toFixed(4)} ${O[0].toFixed(3)} ${O[1].toFixed(3)})`;
};
