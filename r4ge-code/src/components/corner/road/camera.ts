/**
 * Plain pinhole camera for the Ep06 road (world = motion.ts: metres, x right, y forward, z up, ground z = 0;
 * angles in degrees, heading / yaw 0 = looking along +y, positive = turned LEFT).
 * Screen = the 1080x1920 frame, optical centre in the middle.
 */
export const W = 1080;
export const H = 1920;
export const NEAR = 0.35;

export type RoadCam = {
  /** position on the ground plane and height above it, metres */
  x: number;
  y: number;
  height: number;
  /** degrees, 0 = along +y, positive = turned left (same sense as a heading in motion.ts) */
  yaw: number;
  /** degrees, positive = looking DOWN */
  pitch: number;
  /** focal length in pixels (1080 px wide frame) */
  focal: number;
  /** extended scenes only: scenery nearer than this many metres fades out, so nothing stands between lens and riders */
  near?: number;
};
export type WorldPoint = {x: number; y: number; z?: number};
export type Projected = {x: number; y: number; /** pixels per metre at that depth */ scale: number; /** metres along the lens axis */ depth: number; visible: boolean};
type C3 = [right: number, up: number, depth: number];

const rad = (d: number) => (d * Math.PI) / 180;

/** world point in camera axes: [right, up, depth along the lens] in metres */
export const toCamera = (cam: RoadCam, p: WorldPoint): C3 => {
  const a = rad(cam.yaw), b = rad(cam.pitch);
  const dx = p.x - cam.x, dy = p.y - cam.y, dz = (p.z ?? 0) - cam.height;
  const right = dx * Math.cos(a) + dy * Math.sin(a);
  const fwd = -dx * Math.sin(a) + dy * Math.cos(a);
  return [right, fwd * Math.sin(b) + dz * Math.cos(b), fwd * Math.cos(b) - dz * Math.sin(b)];
};
const toScreen = (cam: RoadCam, c: C3): [number, number] => [W / 2 + (cam.focal * c[0]) / c[2], H / 2 - (cam.focal * c[1]) / c[2]];

/** Where a world point lands in the frame. `visible` is false behind (or too close to) the camera. Pure. */
export const project = (cam: RoadCam, p: WorldPoint): Projected => {
  const c = toCamera(cam, p);
  const visible = c[2] > NEAR;
  const d = visible ? c[2] : NEAR;
  return {x: W / 2 + (cam.focal * c[0]) / d, y: H / 2 - (cam.focal * c[1]) / d, scale: cam.focal / d, depth: c[2], visible};
};
/** screen y of the horizon (flat ground) */
export const horizonY = (cam: RoadCam) => H / 2 - cam.focal * Math.tan(rad(cam.pitch));

const cut = (a: C3, b: C3): C3 => {
  const t = (NEAR - a[2]) / (b[2] - a[2]);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, NEAR];
};
/** closed world polygon -> screen points, clipped at the near plane (empty when wholly behind the camera) */
export const projectPolygon = (cam: RoadCam, pts: WorldPoint[]): [number, number][] => {
  const c = pts.map((p) => toCamera(cam, p));
  const out: C3[] = [];
  for (let i = 0; i < c.length; i++) {
    const a = c[i], b = c[(i + 1) % c.length];
    const ia = a[2] >= NEAR, ib = b[2] >= NEAR;
    if (ia) out.push(a);
    if (ia !== ib) out.push(cut(a, b));
  }
  return out.length < 3 ? [] : out.map((q) => toScreen(cam, q));
};
/** open world polyline -> runs of screen points, clipped at the near plane */
export const projectPolyline = (cam: RoadCam, pts: WorldPoint[]): [number, number][][] => {
  const c = pts.map((p) => toCamera(cam, p));
  const runs: [number, number][][] = [];
  let run: [number, number][] = [];
  for (let i = 0; i < c.length; i++) {
    const a = c[i], ia = a[2] >= NEAR;
    if (ia) run.push(toScreen(cam, a));
    if (i < c.length - 1) {
      const b = c[i + 1], ib = b[2] >= NEAR;
      if (ia !== ib) {
        run.push(toScreen(cam, cut(a, b)));
        if (ia) { runs.push(run); run = []; }
      }
    }
  }
  if (run.length > 1) runs.push(run);
  return runs;
};
const n1 = (v: number) => (Math.abs(v) > 20000 ? Math.sign(v) * 20000 : v).toFixed(1);
export const pathOf = (pts: [number, number][], close = true) => (pts.length ? `M${pts.map((p) => `${n1(p[0])} ${n1(p[1])}`).join('L')}${close ? 'Z' : ''}` : '');

/** the two edges of a flat strip `width` metres wide that follows a world polyline */
export const stripEdges = (pts: WorldPoint[], width: number | ((i: number) => number)): {left: WorldPoint[]; right: WorldPoint[]} => {
  const left: WorldPoint[] = [], right: WorldPoint[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const L = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = (b.y - a.y) / L, ny = -(b.x - a.x) / L; // to the right of travel
    const w = (typeof width === 'number' ? width : width(i)) / 2;
    left.push({x: p.x - nx * w, y: p.y - ny * w, z: p.z});
    right.push({x: p.x + nx * w, y: p.y + ny * w, z: p.z});
  });
  return {left, right};
};
/** SVG path of a ribbon lying flat on the road along world points */
export const ribbonPath = (cam: RoadCam, pts: WorldPoint[], width: number | ((i: number) => number)): string => {
  if (pts.length < 2) return '';
  const {left, right} = stripEdges(pts, width);
  return pathOf(projectPolygon(cam, [...left, ...right.reverse()]));
};

/**
 * closed world polygon -> SVG path, clipped to a generous view pyramid instead of clamped coordinates, so an edge keeps
 * its true slope however the camera is turned (looking back, across, or straight down the road). `lim` = tan of the half angle.
 */
export const groundPath = (cam: RoadCam, pts: WorldPoint[], lim = 3): string => {
  let c = pts.map((p) => toCamera(cam, p));
  const side = [(q: C3) => q[2] - NEAR, (q: C3) => lim * q[2] - q[0], (q: C3) => lim * q[2] + q[0], (q: C3) => lim * q[2] - q[1], (q: C3) => lim * q[2] + q[1]];
  for (const f of side) {
    if (c.length < 3) return '';
    const out: C3[] = [];
    let a = c[c.length - 1], fa = f(a);
    for (const b of c) {
      const fb = f(b);
      if (fa >= 0 !== fb >= 0) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); }
      if (fb >= 0) out.push(b);
      a = b; fa = fb;
    }
    c = out;
  }
  return c.length < 3 ? '' : pathOf(c.map((q) => toScreen(cam, q)));
};
