import React from 'react';
import {LATIF, CAPTAIN, type RiderLook} from '../../characters/looks';
import {rnd} from '../../hud/ep03/common';
import {C4} from '../../edu4/kit';
import {MotoTopDown} from '../../moto/MotoTopDown';
import {BIKE} from '../../moto/geometry';
import {ARC_LEN, OFFSET, ROAD, ROAD_LEN, projectPath, roadPoint, sampleRun, toRoad, type RunDef, type Sample} from '../motion';

/**
 * Ep06 top view of the bend in motion.ts, cream "paper" diagram style (shots 2.1, 2.2, 4.2, 7.2).
 * Pure function of its props. Draws SVG children for a 1080x1920 <svg> (e.g. the edu4 <Stage>).
 * India = left-hand traffic: the rider is always in the LEFT lane of his direction of travel, also when
 * `mirror` turns the road into a right-hand bend (he is then in the OUTSIDE lane and the centre line is
 * on the inside of his turn).
 */

const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const LINE = '#F2EFE4';

/* ------------------------------------------------------------------ view ------------------------------------------------------------------ */

/** World point (metres) shown at the middle of the diagram area, and pixels per metre. */
export type BendView = {cx: number; cy: number; ppm: number; /** heading (degrees, left positive) that points UP the screen. Default 0 = the entry straight runs up the screen */ rot?: number};
/** middle of the diagram area on screen (below the title band, above the captions) */
export const VIEW_MID: [number, number] = [540, 850];
/** The whole bend: end of the entry straight, all of the arc, start of the exit. */
export const VIEW_BEND: BendView = {cx: -22, cy: 79, ppm: 13.2};
/** The turn-in, large enough to read on a phone: last of the straight and the first half of the arc. */
export const VIEW_TURN: BendView = {cx: -8.5, cy: 80.5, ppm: 26};
/** Moving view that travels round the bend with the rider, looking `lead` metres ahead of him along the road. */
export const trackView = (smp: Pick<Sample, 's'>, ppm = 24, lead = 13, inside = 3): BendView => {
  const p = roadPoint(smp.s + lead, -inside);
  return {cx: p.x, cy: p.y, ppm};
};
/** Close view centred a little ahead of a sample (for the lane / outline shot). */
export const followView = (smp: Pick<Sample, 's' | 'heading'>, ppm = 110, lead = 1.2, sideways = 0): BendView => {
  const p = roadPoint(smp.s + lead, sideways);
  return {cx: p.x, cy: p.y, ppm, rot: smp.heading};
};
export const lerpView = (a: BendView, b: BendView, k: number): BendView => ({cx: a.cx + (b.cx - a.cx) * k, cy: a.cy + (b.cy - a.cy) * k, ppm: a.ppm * Math.pow(b.ppm / a.ppm, k), rot: (a.rot ?? 0) + ((b.rot ?? 0) - (a.rot ?? 0)) * k});

/** world metres -> screen px. `mirror` flips left/right (right-hand bend). */
export const toScreen = (x: number, y: number, view: BendView = VIEW_BEND, mirror = false): [number, number] => {
  const t = (-(view.rot ?? 0) * Math.PI) / 180;
  const dx = x - view.cx;
  const dy = y - view.cy;
  return [VIEW_MID[0] + (mirror ? -1 : 1) * (dx * Math.cos(t) - dy * Math.sin(t)) * view.ppm, VIEW_MID[1] - (dx * Math.sin(t) + dy * Math.cos(t)) * view.ppm];
};

/* ------------------------------------------------------------------ geometry ------------------------------------------------------------------ */

/** In mirror mode the rider uses the other lane of the same road (so he is still on the left of his direction). */
export const laneShiftOf = (mirror: boolean) => (mirror ? ROAD.lane : 0);
/** canopy edge of the trees on the inside of the bend, as a radius about the bend centre */
const TREE_R = ROAD.radius + OFFSET.leftEdge - 1.7;
const BEND_C = {x: -ROAD.radius, y: ROAD.straight};

const segHitsTrees = (ax: number, ay: number, bx: number, by: number) => {
  const dx = bx - ax;
  const dy = by - ay;
  const L2 = dx * dx + dy * dy || 1;
  const t = clamp(((BEND_C.x - ax) * dx + (BEND_C.y - ay) * dy) / L2, 0, 1);
  return Math.hypot(ax + dx * t - BEND_C.x, ay + dy * t - BEND_C.y) < TREE_R;
};
/**
 * How far along his lane the rider can see past the inside trees: the lane-centre distance `s` of the furthest
 * visible point of the lane (`laneShift` = sideways position of that lane's centre). Eye = the given point.
 */
export const sightLimit = (eyeX: number, eyeY: number, fromS: number, laneShift = 0, maxS = ROAD_LEN): number => {
  let last = fromS;
  for (let s = fromS + 1; s <= maxS; s += 0.5) {
    const p = roadPoint(s, laneShift);
    if (segHitsTrees(eyeX, eyeY, p.x, p.y)) break;
    last = s;
  }
  return last;
};
/** sideways reach (m) of the leaned rider's shoulder line beyond the tyre line, towards the inside of the turn */
export const leanOverhang = (leanDeg: number) => 1.1 * Math.sin(rad(Math.abs(leanDeg))) + 0.27;

const lookOf = (def: RunDef): RiderLook => (def.bike === 'ronin' ? CAPTAIN : LATIF);

type Pt = [number, number];
const cut = (pts: Pt[], k: number): Pt[] => {
  if (pts.length < 2) return pts;
  let total = 0;
  for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let left = total * clamp(k, 0, 1);
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length && left > 0; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (d <= left) out.push(pts[i]);
    else out.push([pts[i - 1][0] + ((pts[i][0] - pts[i - 1][0]) * left) / d, pts[i - 1][1] + ((pts[i][1] - pts[i - 1][1]) * left) / d]);
    left -= d;
  }
  return out;
};
const dOf = (pts: Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');

/** Path arrow: cased stroke with a clean head, drawn on by `k`. */
const PathArrow: React.FC<{pts: Pt[]; color: string; k: number; w?: number; dash?: string}> = ({pts, color, k, w = 15, dash}) => {
  const p = cut(pts, k);
  if (p.length < 2) return null;
  const b = p[p.length - 1];
  let a = p[p.length - 2];
  for (let i = p.length - 2; i >= 0; i--) {
    a = p[i];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 10) break;
  }
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  const h = w * 2.1;
  const body = dOf(cut(p, 1 - Math.min(0.9, (h * 0.55) / Math.max(1, p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0)))));
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={body} stroke={C4.ink} strokeWidth={w + 9} />
      <path d={`M ${-h * 0.62} ${-w * 1.3} L ${h * 0.5} 0 L ${-h * 0.62} ${w * 1.3} Z`} transform={`translate(${b[0].toFixed(1)} ${b[1].toFixed(1)}) rotate(${ang.toFixed(1)})`} fill={color} stroke={C4.ink} strokeWidth={9} />
      <path d={body} stroke={color} strokeWidth={w} strokeDasharray={dash} />
      <path d={`M ${-h * 0.62} ${-w * 1.3} L ${h * 0.5} 0 L ${-h * 0.62} ${w * 1.3} Z`} transform={`translate(${b[0].toFixed(1)} ${b[1].toFixed(1)}) rotate(${ang.toFixed(1)})`} fill={color} />
    </g>
  );
};

/* ------------------------------------------------------------------ scenery ------------------------------------------------------------------ */

type Tree = {x: number; y: number; r: number; tone: number};
const TREES: Tree[] = (() => {
  const out: Tree[] = [];
  // canopy line that hides the exit: a tight row just inside the bend, then a looser wood behind it
  const rows: [number, number, number][] = [
    [TREE_R - 1.9, 3.5, 1.85],
    [TREE_R - 5.6, 4.6, 2.1],
    [TREE_R - 9.8, 6.2, 2.3],
    [TREE_R - 14.5, 8.5, 2.2],
  ];
  rows.forEach(([r, step, size], ri) => {
    const a0 = -8 + ri * 3;
    const a1 = ROAD.sweep + 8 - ri * 3;
    const n = Math.max(2, Math.round((rad(a1 - a0) * r) / step));
    for (let i = 0; i <= n; i++) {
      const j = ri * 97 + i;
      const a = rad(a0 + ((a1 - a0) * i) / n + (rnd(j) - 0.5) * 2.2);
      const rr = r - rnd(j + 31) * 1.4;
      const sz = size * (0.82 + rnd(j + 57) * 0.36);
      out.push({x: BEND_C.x + rr * Math.cos(a), y: BEND_C.y + rr * Math.sin(a), r: Math.min(sz, TREE_R - rr - 0.1), tone: rnd(j + 11)});
    }
  });
  // a few along the left verge of the entry straight and the exit
  for (let i = 0; i < 7; i++) {
    const s = 30 + i * 5.6 + rnd(300 + i) * 2;
    const p = roadPoint(s, OFFSET.leftEdge - 4 - rnd(320 + i) * 3);
    out.push({x: p.x, y: p.y, r: 1.7 + rnd(340 + i) * 1.1, tone: rnd(360 + i)});
  }
  for (let i = 0; i < 4; i++) {
    const p = roadPoint(ROAD.straight + ARC_LEN + 6 + i * 6, OFFSET.leftEdge - 4 - rnd(400 + i) * 3);
    out.push({x: p.x, y: p.y, r: 1.8 + rnd(420 + i) * 1, tone: rnd(440 + i)});
  }
  return out.sort((a, b) => b.y - a.y);
})();
/** low bushes on the outside of the road, well clear of the far edge */
const BUSHES: Tree[] = Array.from({length: 9}, (_, i) => {
  const p = roadPoint(34 + i * 13.5 + rnd(500 + i) * 4, OFFSET.farEdge + 3.4 + rnd(520 + i) * 3.5);
  return {x: p.x, y: p.y, r: 1 + rnd(540 + i) * 0.7, tone: rnd(560 + i)};
});
const GREENS = ['#86B97A', '#75AB6C', '#96C487'];

const TreeTop: React.FC<{c: Pt; r: number; tone: number; bush?: boolean}> = ({c, r, tone, bush}) => {
  const fill = bush ? '#A9CB98' : GREENS[Math.floor(tone * 2.999)];
  return (
    <g>
      <circle cx={c[0]} cy={c[1]} r={r} fill={fill} stroke={C4.ink} strokeWidth={Math.max(2, Math.min(3.5, r * 0.1))} />
      {r > 9 ? <path d={`M ${c[0] - r * 0.5} ${c[1] - r * 0.1} a ${r * 0.52} ${r * 0.52} 0 0 1 ${r * 0.6} ${-r * 0.5}`} fill="none" stroke="#FFFFFF" strokeOpacity={0.3} strokeWidth={Math.max(2, r * 0.12)} strokeLinecap="round" /> : null}
    </g>
  );
};

/** Small stopped tractor seen from above, nose up (-y). Units: metres. No brand, no markings. */
const TractorTop: React.FC = () => (
  <g stroke={C4.ink} strokeWidth={0.09} strokeLinejoin="round">
    <ellipse cx={0.1} cy={0.15} rx={1.25} ry={1.9} fill={C4.ink} opacity={0.18} stroke="none" />
    {/* rear tyres, front tyres */}
    {[-1, 1].map((s) => (
      <g key={s}>
        <rect x={s * 0.86 - 0.24} y={0.15} width={0.48} height={1.5} rx={0.16} fill="#1E1F22" />
        <path d={`M ${s * 0.86 - 0.24} 0.5 h 0.48 M ${s * 0.86 - 0.24} 0.85 h 0.48 M ${s * 0.86 - 0.24} 1.2 h 0.48`} stroke="#3F4045" strokeWidth={0.07} />
        <rect x={s * 0.62 - 0.13} y={-1.62} width={0.26} height={0.66} rx={0.1} fill="#1E1F22" />
      </g>
    ))}
    <rect x={-0.62} y={-1.34} width={1.24} height={0.1} fill="#2A2C31" />
    {/* bonnet, mudguards, platform, canopy */}
    <rect x={-0.36} y={-1.72} width={0.72} height={1.75} rx={0.16} fill="#3C7FB5" />
    <rect x={-0.36} y={-1.72} width={0.72} height={0.22} rx={0.1} fill="#2A2C31" />
    <circle cx={0.2} cy={-1.0} r={0.09} fill="#1E1F22" />
    <rect x={-0.6} y={-0.02} width={1.2} height={1.75} rx={0.14} fill="#356E9E" />
    <rect x={-0.7} y={0.14} width={1.4} height={1.2} rx={0.16} fill="#F1EDE4" />
    <rect x={-0.5} y={0.32} width={1} height={0.84} rx={0.1} fill="none" strokeWidth={0.06} />
    {/* tail lamps, on: it is stopped */}
    <rect x={-0.56} y={1.6} width={0.26} height={0.16} rx={0.05} fill={C4.red} />
    <rect x={0.3} y={1.6} width={0.26} height={0.16} rx={0.05} fill={C4.red} />
  </g>
);

/* ------------------------------------------------------------------ component ------------------------------------------------------------------ */

export type TopBendProps = {
  run: RunDef;
  frame: number;
  view?: BendView;
  /** mirror image = a RIGHT-hand bend (shot 7.2). The rider is then in the outside lane: still the left lane of his direction. */
  mirror?: boolean;
  /** draw the bike this many times real size so it reads on a phone. Default: grown to about 170 px long; 1 in outline mode. */
  bikeScale?: number;
  showBike?: boolean;
  /** screen band the diagram may use; everything is clipped to it */
  clip?: {top: number; bottom: number};
  /** unique id prefix when two TopBends share a frame */
  id?: string;
  /** where the rider looks, degrees relative to the bike, LEFT positive (the motion model's headYaw). */
  eyeLine?: {yawDeg: number; color: string; k?: number; /** 'limit' = ignore yawDeg and aim at the furthest part of his lane he can see (the vanishing point) */ aim?: 'yaw' | 'limit'};
  /** press on the grips, -1..1: + = left grip pressed forward, - = right grip */
  barInput?: number;
  barColor?: string;
  /** where the bike will go. 'projected' = the run carried on unchanged; 'ideal' = the centre of his lane. */
  path?: {kind: 'projected' | 'ideal'; color: string; progress: number; seconds?: number};
  /** the part of his lane he can see (green) and the part the trees hide (grey, "?") */
  sight?: {progress: number};
  /** metres: stopping-distance bracket ahead of the bike; green while it fits in what he can see (and ends short of a visible tractor), red if not */
  stopBracket?: number;
  /** stopped tractor in his lane at lane-centre distance s. Only drawn once the rider can actually see it. */
  tractor?: {s: number; show: number};
  /** shot 7.2: tyre line and the leaned rider's outline. offset = tyre line from his lane centre, + = towards the centre line. */
  outline?: {offset: number; ok: boolean; k?: number};
};

export const TopBend: React.FC<TopBendProps> = ({run, frame, view = VIEW_BEND, mirror = false, bikeScale, showBike = true, clip = {top: 350, bottom: 1330}, id = 'tb', eyeLine, barInput, barColor = '#FFFFFF', path, sight, stopBracket, tractor, outline}) => {
  const smp = sampleRun(run, frame);
  const spec = BIKE[run.bike];
  const m = mirror ? -1 : 1;
  const shift = laneShiftOf(mirror);
  /** + lane offset "towards the centre line" -> world offset */
  const towardsLine = mirror ? -1 : 1;
  const S = (x: number, y: number): Pt => toScreen(x, y, view, mirror);
  const at = (s: number, off: number): Pt => {
    const p = roadPoint(s, off);
    return S(p.x, p.y);
  };
  const strip = (s0: number, s1: number, off: number, step = 1.5): Pt[] => {
    const out: Pt[] = [];
    for (let s = s0; s < s1; s += step) out.push(at(s, off));
    out.push(at(s1, off));
    return out;
  };
  const band = (s0: number, s1: number, o0: number, o1: number) => dOf([...strip(s0, s1, o0), ...strip(s0, s1, o1).reverse()]) + ' Z';

  // the bike: tyre line position, heading, and the (leaned) body drawn a little to the inside of it
  const tyreOff = outline ? shift + towardsLine * outline.offset : smp.offset + shift;
  const here = roadPoint(smp.s, tyreOff);
  const hd = rad(smp.heading);
  const fwd = {x: -Math.sin(hd), y: Math.cos(hd)};
  const left = {x: -Math.cos(hd), y: -Math.sin(hd)};
  const k = outline ? 1 : bikeScale ?? Math.max(1, 170 / ((spec.length / 100) * view.ppm));
  const bodyShift = outline ? 1.1 * Math.sin(rad(smp.lean)) : (0.2 * Math.sin(rad(smp.lean))) / Math.max(1, k * 0.5);
  const body = {x: here.x + left.x * bodyShift, y: here.y + left.y * bodyShift};
  const half = (spec.rearX + spec.frontX) / 2;
  /** bike-local cm (forward, to the rider's left) -> world, on the scaled drawing */
  const onBike = (fwdCm: number, leftCm = 0) => ({x: body.x + ((fwd.x * (fwdCm - half) + left.x * leftCm) / 100) * k, y: body.y + ((fwd.y * (fwdCm - half) + left.y * leftCm) / 100) * k});
  const head = onBike(spec.pose.head[0]);
  const nose = onBike(spec.frontX);
  const bikePx = S(body.x, body.y);
  const vr = view.rot ?? 0;
  const rot = -m * (smp.heading - vr);

  const sMin = -30;
  const sMax = ROAD_LEN;
  const laneIn = shift + OFFSET.leftEdge;
  const laneOut = shift + OFFSET.leftEdge + ROAD.lane;

  const sMax0 = ROAD_LEN;
  /* eye-line: march until it leaves the road */
  let eye: {a: Pt; b: Pt} | null = null;
  if (eyeLine && (eyeLine.k ?? 1) > 0.01) {
    let a = hd + rad(eyeLine.yawDeg);
    let d = 2;
    if (eyeLine.aim === 'limit') {
      const t = roadPoint(sightLimit(head.x, head.y, smp.s, shift, sMax0), shift);
      a = Math.atan2(-(t.x - head.x), t.y - head.y);
      d = Math.min(60, Math.hypot(t.x - head.x, t.y - head.y));
    }
    const dx = -Math.sin(a);
    const dy = Math.cos(a);
    if (eyeLine.aim !== 'limit') {
      for (; d < 70; d += 0.5) {
        const r = toRoad(head.x + dx * d, head.y + dy * d);
        if (r.offset < OFFSET.leftEdge - 0.6 || r.offset > OFFSET.farEdge + 0.6) break;
      }
    }
    d *= clamp(eyeLine.k ?? 1, 0, 1);
    eye = {a: S(head.x, head.y), b: S(head.x + dx * d, head.y + dy * d)};
  }

  /* path */
  let pathPts: Pt[] = [];
  if (path && path.progress > 0.01) {
    const secs = path.seconds ?? 3;
    if (path.kind === 'projected') {
      pathPts = projectPath(run, frame, secs, 2).map((p) => {
        if (!shift) return S(p.x, p.y);
        const q = roadPoint(p.s, p.offset + shift);
        return S(q.x, q.y);
      });
    } else {
      const len = Math.max(18, (smp.speedKmh / 3.6) * secs);
      for (let d = 0; d <= len; d += 1.5) pathPts.push(at(smp.s + d, shift + smp.offset * Math.max(0, 1 - d / 12)));
    }
    // start at the front wheel of the drawn bike
    const n = S(nose.x, nose.y);
    const reach = Math.hypot(n[0] - bikePx[0], n[1] - bikePx[1]);
    const i0 = pathPts.findIndex((p) => Math.hypot(p[0] - bikePx[0], p[1] - bikePx[1]) > reach + 4);
    pathPts = i0 < 0 ? [] : [n, ...pathPts.slice(i0)];
    // stop inside the picture so the arrowhead is always on screen
    const out = pathPts.findIndex((p) => p[0] < 44 || p[0] > 1036 || p[1] < clip.top + 44 || p[1] > clip.bottom - 30);
    if (out > 1) pathPts = pathPts.slice(0, out);
  }

  /* sight */
  const sVis = sight || stopBracket !== undefined || tractor ? sightLimit(head.x, head.y, smp.s, shift, sMax) : 0;
  const noseS = toRoad(nose.x, nose.y).s;
  const sightK = clamp(sight?.progress ?? 0, 0, 1);
  const tractorK = tractor ? clamp(tractor.show, 0, 1) * clamp((sVis - tractor.s + 2) / 5, 0, 1) : 0;

  /* grips, for the bar arrow */
  const gripSide = (barInput ?? 0) >= 0 ? 1 : -1;
  const grip = onBike(spec.pose.hand[0], gripSide * (spec.barHalf + 14));
  const gripPx = S(grip.x, grip.y);
  const pressAmt = Math.abs(barInput ?? 0);

  /* outline */
  const ov = outline ? leanOverhang(smp.lean) : 0;
  const oc = outline ? (outline.ok ? C4.good : C4.red) : C4.ink;
  const okk = clamp(outline?.k ?? 1, 0, 1);
  const centreOff = OFFSET.centreLine;

  const qPos = at(Math.min(sMax - 4, sVis + Math.max(7, 90 / view.ppm)), shift);
  const clipId = `${id}-clip`;

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={0} y={clip.top} width={1080} height={clip.bottom - clip.top} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`} strokeLinejoin="round">
        {/* verge + asphalt */}
        <path d={dOf(strip(sMin, sMax, (OFFSET.leftEdge + OFFSET.farEdge) / 2))} fill="none" stroke="#D9D0B8" strokeWidth={(ROAD.lane * 2 + 3.4) * view.ppm} />
        <path d={dOf(strip(sMin, sMax, (OFFSET.leftEdge + OFFSET.farEdge) / 2))} fill="none" stroke={C4.ink} strokeWidth={ROAD.lane * 2 * view.ppm + 8} />
        <path d={dOf(strip(sMin, sMax, (OFFSET.leftEdge + OFFSET.farEdge) / 2))} fill="none" stroke={C4.road} strokeWidth={ROAD.lane * 2 * view.ppm} />

        {/* what he can see / what is hidden */}
        {sightK > 0.01 ? (
          <g opacity={sightK}>
            {sVis > noseS + 0.5 ? <path d={band(noseS, sVis, laneIn + 0.12, laneOut - 0.12)} fill={C4.good} opacity={0.62} /> : null}
            {sVis < sMax - 1 ? <path d={band(sVis, sMax, laneIn + 0.12, laneOut - 0.12)} fill="#8A8E96" opacity={0.6} /> : null}
            {sVis < sMax - 1 ? <path d={dOf([at(sVis, laneIn + 0.12), at(sVis, laneOut - 0.12)])} stroke={C4.ink} strokeWidth={6} /> : null}
          </g>
        ) : null}

        {/* paint: edge lines and the dashed centre line */}
        <path d={dOf(strip(sMin, sMax, OFFSET.leftEdge + 0.22))} fill="none" stroke={LINE} strokeWidth={Math.max(3, view.ppm * 0.13)} opacity={0.9} />
        <path d={dOf(strip(sMin, sMax, OFFSET.farEdge - 0.22))} fill="none" stroke={LINE} strokeWidth={Math.max(3, view.ppm * 0.13)} opacity={0.9} />
        <path d={dOf(strip(sMin, sMax, centreOff))} fill="none" stroke={LINE} strokeWidth={Math.max(4, view.ppm * 0.16)} strokeDasharray={`${(3 * view.ppm).toFixed(1)} ${(3 * view.ppm).toFixed(1)}`} />

        {/* scenery */}
        {BUSHES.map((t, i) => (
          <TreeTop key={'b' + i} c={S(t.x, t.y)} r={t.r * view.ppm} tone={t.tone} bush />
        ))}
        {TREES.map((t, i) => (
          <TreeTop key={i} c={S(t.x, t.y)} r={t.r * view.ppm} tone={t.tone} />
        ))}

        {/* hidden-part question mark */}
        {sightK > 0.01 && sVis < sMax - 12 ? (
          <g opacity={sightK} transform={`translate(${qPos[0].toFixed(1)} ${qPos[1].toFixed(1)})`}>
            <circle r={34} fill={C4.paper} stroke={C4.ink} strokeWidth={5} />
            <text data-rc={`${id}-q`} x={0} y={19} textAnchor="middle" fontSize={54} fontWeight={900} fill={C4.ink} style={{fontFamily: 'Inter, sans-serif'}}>
              ?
            </text>
          </g>
        ) : null}

        {/* tractor, once it is in view */}
        {tractor && tractorK > 0.01
          ? (() => {
              const p = roadPoint(tractor.s, shift);
              const c = S(p.x, p.y);
              const ts = view.ppm * Math.min(1.5, Math.max(1, k * 0.5));
              return (
                <g opacity={tractorK} transform={`translate(${c[0].toFixed(1)} ${c[1].toFixed(1)}) rotate(${(-m * (p.heading - vr)).toFixed(2)}) scale(${ts.toFixed(3)})`}>
                  <TractorTop />
                </g>
              );
            })()
          : null}

        {/* stopping-distance bracket beside his lane */}
        {stopBracket !== undefined && stopBracket > 0.5
          ? (() => {
              const fits = noseS + stopBracket <= sVis + 0.01 && !(tractor && tractorK > 0.5 && noseS + stopBracket > tractor.s - 3);
              const c = fits ? C4.good : C4.red;
              const o = laneOut + 0.2 * towardsLine + (mirror ? -ROAD.lane - 0.4 - 0.9 : 0.9);
              const side = mirror ? -1 : 1;
              const line = strip(noseS, noseS + stopBracket, o);
              const tick = (s: number) => dOf([at(s, o - side * 0.9), at(s, o)]);
              const d = `${dOf(line)} ${tick(noseS)} ${tick(noseS + stopBracket)}`;
              return (
                <g fill="none" strokeLinecap="round">
                  <path d={d} stroke={C4.ink} strokeWidth={15} />
                  <path d={d} stroke={c} strokeWidth={8} />
                </g>
              );
            })()
          : null}

        {/* shot 7.2: the tyres' line */}
        {outline && okk > 0.01 ? (
          <g opacity={okk} fill="none" strokeLinecap="round">
            {!outline.ok ? <path d={dOf(strip(smp.s - 1.2, smp.s + 2.6, centreOff, 0.4))} stroke={C4.red} strokeWidth={Math.max(18, view.ppm * 0.3)} opacity={0.55} /> : null}
            <path d={dOf(strip(smp.s - 14, smp.s + 16, tyreOff, 0.75))} stroke={C4.ink} strokeWidth={15} />
            <path d={dOf(strip(smp.s - 14, smp.s + 16, tyreOff, 0.75))} stroke={oc} strokeWidth={8} strokeDasharray="22 16" />
            {[spec.wheelbase / 200, -spec.wheelbase / 200].map((d) => {
              const c = at(smp.s + d, tyreOff);
              return <ellipse key={d} cx={c[0]} cy={c[1]} rx={0.085 * view.ppm} ry={0.17 * view.ppm} transform={`rotate(${rot.toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)})`} fill={oc} stroke={C4.ink} strokeWidth={5} />;
            })}
          </g>
        ) : null}

        {/* path arrow */}
        {pathPts.length > 1 && path ? <PathArrow pts={pathPts} color={path.color} k={path.progress} w={clamp(view.ppm * 0.62, 12, 18)} /> : null}

        {/* bike */}
        {showBike && !outline ? <circle cx={bikePx[0]} cy={bikePx[1]} r={(spec.length / 100) * view.ppm * k * 0.6} fill="#FFFFFF" fillOpacity={0.2} stroke="#FFFFFF" strokeOpacity={0.75} strokeWidth={3} strokeDasharray="5 9" /> : null}
        {showBike ? (
          <g transform={`translate(${bikePx[0].toFixed(1)} ${bikePx[1].toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${((view.ppm / 100) * k).toFixed(4)})`}>
            <MotoTopDown variant={run.bike} look={lookOf(run)} frame={Math.round(frame)} brakeLight={smp.brakeLight} headlight={false} headYaw={-m * smp.headYaw} />
          </g>
        ) : null}

        {/* shot 7.2: outline of the leaned rider (shoulders + helmet), drawn over him */}
        {outline && okk > 0.01
          ? (() => {
              const sh = onBike(spec.pose.shoulder[0] + 2);
              const c = S(sh.x, sh.y);
              const hx = ((spec.pose.head[0] - spec.pose.shoulder[0] - 2) / 100) * view.ppm;
              const w = 0.31 * view.ppm;
              const d = 0.17 * view.ppm;
              const hr = 0.165 * view.ppm;
              return (
                <g opacity={okk} transform={`translate(${c[0].toFixed(1)} ${c[1].toFixed(1)}) rotate(${rot.toFixed(2)})`} fill={oc} fillOpacity={0.1}>
                  <rect x={-w - 5} y={-d - 5} width={w * 2 + 10} height={d * 2 + 10} rx={d + 5} stroke={C4.ink} strokeWidth={13} />
                  <circle cx={0} cy={-hx} r={hr + 5} stroke={C4.ink} strokeWidth={13} />
                  <rect x={-w - 5} y={-d - 5} width={w * 2 + 10} height={d * 2 + 10} rx={d + 5} stroke={oc} strokeWidth={7} />
                  <circle cx={0} cy={-hx} r={hr + 5} stroke={oc} strokeWidth={7} />
                </g>
              );
            })()
          : null}

        {/* eye-line */}
        {eye && eyeLine ? (
          <g fill="none" strokeLinecap="round">
            <path d={dOf([eye.a, eye.b])} stroke={C4.ink} strokeWidth={13} strokeDasharray="2 22" />
            <path d={dOf([eye.a, eye.b])} stroke={eyeLine.color} strokeWidth={8} strokeDasharray="2 22" />
            <circle cx={eye.b[0]} cy={eye.b[1]} r={17} fill={C4.paper} stroke={C4.ink} strokeWidth={5} />
            <circle cx={eye.b[0]} cy={eye.b[1]} r={8} fill={eyeLine.color} stroke={C4.ink} strokeWidth={3} />
          </g>
        ) : null}

        {/* press on a grip: a short arrow pushing that grip forward */}
        {pressAmt > 0.04
          ? (() => {
              const L = 52 + 40 * pressAmt;
              const w = 19;
              const hdL = 30;
              const d = `M ${-w / 2} 0 L ${-w / 2} ${-(L - hdL)} L ${-w * 1.2} ${-(L - hdL)} L 0 ${-L} L ${w * 1.2} ${-(L - hdL)} L ${w / 2} ${-(L - hdL)} L ${w / 2} 0 Z`;
              return (
                <g transform={`translate(${gripPx[0].toFixed(1)} ${gripPx[1].toFixed(1)}) rotate(${rot.toFixed(2)})`} opacity={clamp(pressAmt * 4, 0, 1)}>
                  <circle r={13} fill={barColor} stroke={C4.ink} strokeWidth={4} />
                  <path d={d} transform="translate(0 -6)" fill={barColor} stroke={C4.ink} strokeWidth={4} strokeLinejoin="round" />
                </g>
              );
            })()
          : null}
      </g>
    </g>
  );
};

/** true when the leaned rider's shoulder line is over the centre line although the tyres (at `offset` from lane centre) are inside */
export const overTheLine = (offset: number, leanDeg: number) => offset + leanOverhang(leanDeg) > OFFSET.centreLine;
