import React from 'react';
import {AbsoluteFill} from 'remotion';
import {hash, noise1} from '../../lib/anim';
import {BlobCanopy, H, Trunk, W, mix, rnd, treeBlobs, useSvgId} from './common';
import {Pebbles, SkyGrad, SoftCloud2, Streak2, Sun, f1, groundScale, mixStops} from './kit2';
import type {SkyStops} from './kit2';

/**
 * VIEWPOINT: a roadside lay-by on a hill road, early morning (Ep09, the photo stop).
 * The camera stands across the road, a little above head height, and looks over a wide gravel lay-by and a steel
 * guard rail into a valley: a river winding between terraced slopes, five ridges fading into haze, mist lying in the
 * folds, a low sun on the right. One big tree frames the left, two slim trees and a "viewpoint" pictogram sign stand
 * on the right, a blank-numbered milestone sits by the road at the near edge. India keeps left: the lane next to the
 * lay-by runs left to right, so parked bikes face right.
 *
 * Same contract as KolkataMeetPoint: children are drawn in the set's own pixel space, and `VIEWPOINT.scaleAt(y)` gives
 * px per cm for anything standing on the ground at screen y. The hero spot is the middle of the rail.
 * The band y 1340 to 1500 (captions) is plain gravel.
 *
 * time: 'sunrise' (about 6:30, warm, sun low, more mist) or 'morning' (about 8:00, clear and bright). `light` (0..1)
 * blends between them. `pan` (px) slides the layers against each other for a camera move: the ground and the children
 * move 1:1, the far ridges hardly at all. Everything is painted 180 px past both frame edges, so keep |pan| under 150.
 * Key light from the upper right, as everywhere in the series: shadows fall down and to the left.
 */
const HORIZON = 770;
const CAM_H = 440;
const scaleAt = groundScale(HORIZON, CAM_H);
const RAIL_Y = 1196;
const ROAD_Y = 1800;
const BLEED = 180;
const X0 = -BLEED, X1 = W + BLEED;
const slot = (x: number, y: number) => ({x, y, s: scaleAt(y)});

export const VIEWPOINT = {
  /** eye-level line and camera height (cm): px per cm at ground y = (y - horizonY) / camH */
  horizonY: HORIZON,
  camH: CAM_H,
  scaleAt,
  /** foot of the guard rail (the edge of the lay-by) */
  railY: RAIL_Y,
  /** main ground line for a row of bikes or riders in the middle of the lay-by */
  groundY: 1420,
  pxPerCm: scaleAt(1420), // about 1.48
  /** where the gravel ends and the road's edge line begins */
  roadY: ROAD_Y,
  /** gravel band the cast may use */
  castBand: {y0: 1230, y1: 1760},
  /**
   * The hero spot at the rail: one bike side-on (rear-axle ground point, facing right) and one person beside it.
   * `centre` is the middle of the pair on the ground; `head` is roughly where the person's helmet is.
   */
  hero: {bike: slot(432, 1246), person: slot(690, 1252), centre: {x: 560, y: 1246}, head: {x: 690, y: 1068}},
  /** three places for the photographer (origin between the feet): left, low in front, right */
  shooter: [slot(262, 1350), slot(560, 1432), slot(852, 1350)],
  /** tripod feet for each of those three places */
  tripod: [slot(348, 1338), slot(470, 1418), slot(770, 1338)],
  /** more room for stands and cases round the hero spot: light stands either side at the rail, cases on the ground in front */
  gear: {standL: slot(318, 1262), standR: slot(812, 1262), reflector: slot(912, 1296), cases: [slot(388, 1452), slot(668, 1470), slot(742, 1420)], ladder: slot(636, 1372)},
  /**
   * Six parked bikes, side-on, facing right (rear-axle ground point), all fully inside the frame: three along the rail,
   * three one row nearer. Draw in this order (back row first). Slot 1 is the hero spot's neighbour: for the shoot,
   * leave slots 1 and 4 empty and use `shootSlots`.
   */
  bikeSlots: [slot(52, 1262), slot(410, 1262), slot(768, 1262), slot(86, 1424), slot(440, 1424), slot(794, 1424)],
  /**
   * Five parked bikes that leave the hero spot and the ground in front of it clear: two beside the rail, three in one
   * row at the near edge, below the caption band (the first is half out of frame on the left, the last hides the milestone).
   */
  shootSlots: [slot(14, 1296), slot(846, 1296), slot(-190, 1700), slot(250, 1700), slot(690, 1700)],
  /** Six standing riders in a loose line across the middle of the lay-by (origin between the feet), left to right. */
  riderSlots: [130, 292, 454, 616, 778, 940].map((x, i) => slot(x, 1560 + (i % 2) * 26)),
  /** Waiting places for riders who are not in the shoot: beside the parked bikes, out of the photographer's way. */
  waitSlots: [slot(250, 1500), slot(132, 1470), slot(960, 1486), slot(1010, 1330), slot(70, 1330)],
  /** the sun disc (px) at `light` 0 and 1, for flares and rim light */
  sun: {x: 846, y0: 548, y1: 404},
  /**
   * Long morning shadow: a thing `h` cm tall standing at scale `s` throws its shadow this far (px) over the ground.
   * `light` as for the set (default 0.6). Use <ViewpointShadow> for the drawing.
   */
  shadow: (h: number, s: number, light = 0.6) => ({dx: -h * s * (1.5 - 0.6 * light), dy: h * s * (0.4 - 0.14 * light)}),
  /** `Focus` values (episodes/ep08/scenes/common) for the two framings */
  framing: {wide: {s: 1, px: 540, py: 960, cy: 960}, close: {s: 2.3, px: 568, py: 1150, cy: 990}},
  /** the "viewpoint" sign and the milestone, for scenes that refer to them */
  sign: slot(948, RAIL_Y + 4),
  milestone: slot(1004, 1772),
} as const;

/**
 * The long, soft morning shadow of something standing on the lay-by. (x, y) = its ground point, `s` = px per cm,
 * `w` = its width on the ground in cm, `h` = its height in cm. Draw it before the thing itself.
 */
export const ViewpointShadow: React.FC<{x: number; y: number; s: number; w: number; h: number; light?: number; opacity?: number}> = ({x, y, s, w, h, light = 0.6, opacity = 1}) => {
  const {dx, dy} = VIEWPOINT.shadow(h, s, light);
  const a = (w * s) / 2;
  const shape = (k: number, top: number) => `M ${f1(x - a)} ${f1(y)} L ${f1(x + a)} ${f1(y)} L ${f1(x + dx * k + a * top)} ${f1(y + dy * k)} L ${f1(x + dx * k - a * top)} ${f1(y + dy * k)} Z`;
  return (
    <g fill="#2B2440" opacity={opacity}>
      <path d={shape(1, 0.55)} opacity={0.05} />
      <path d={shape(0.78, 0.7)} opacity={0.06} />
      <path d={shape(0.5, 0.85)} opacity={0.07} />
      <ellipse cx={x} cy={y} rx={a * 1.06} ry={Math.max(2, a * 0.13)} opacity={0.3} />
    </g>
  );
};

/* ------------------------------------------------------------------ drawing helpers */

/** rounded ridge line from summed noise; returns the closed shape and a height function */
const ridge = (o: {base: number; amp: number; scale: number; seed: number; tilt?: number; bottom?: number}) => {
  const y = (x: number) => {
    const n = noise1(x / o.scale, o.seed) * 0.6 + noise1(x / (o.scale * 0.43), o.seed + 3) * 0.28 + noise1(x / (o.scale * 0.17), o.seed + 7) * 0.12;
    return o.base - o.amp * (0.5 + 0.5 * n) + (o.tilt ?? 0) * (x - W / 2);
  };
  const pts: string[] = [];
  for (let x = X0; x <= X1; x += 10) pts.push(`${x} ${f1(y(x))}`);
  return {y, d: `M ${X0} ${o.bottom ?? H} L ${pts.join(' L ')} L ${X1} ${o.bottom ?? H} Z`};
};

/** a hillside coming in from one side and falling, ever more steeply, to a foot hidden below the rail */
const shoulder = (side: -1 | 1, top: number, foot: number, reach: number, seed: number, pow = 1.5) => {
  const y = (x: number) => {
    const t = Math.max(0, Math.min(1, side < 0 ? (x - X0) / (reach - X0) : (X1 - x) / (X1 - reach)));
    return top + (foot - top) * t ** pow + (noise1(x / 110, seed) * 20 + noise1(x / 37, seed + 4) * 6) * (1 - t * t);
  };
  const pts: string[] = [];
  const a = side < 0 ? X0 : reach, b = side < 0 ? reach : X1;
  for (let x = a; x <= b + 0.1; x += 8) pts.push(`${f1(x)} ${f1(y(x))}`);
  return {y, a, b, d: `M ${a} ${foot + 60} L ${pts.join(' L ')} L ${b} ${foot + 60} Z`};
};

/** the river's centre line and width, far to near */
const RIVER: [x: number, y: number, w: number][] = [[660, 906, 4], [612, 926, 7], [676, 954, 12], [742, 982, 18], [640, 1016, 28], [548, 1052, 40], [612, 1100, 58], [640, 1160, 76], [628, 1230, 90]];
const riverEdges = () => {
  const cr = (p0: number, p1: number, p2: number, p3: number, t: number) => 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t);
  const L: [number, number][] = [], R: [number, number][] = [], C: [number, number, number][] = [];
  for (let i = 0; i < RIVER.length - 1; i++) {
    const p = [RIVER[Math.max(0, i - 1)], RIVER[i], RIVER[i + 1], RIVER[Math.min(RIVER.length - 1, i + 2)]];
    for (let k = 0; k < 10; k++) {
      const t = k / 10, x = cr(p[0][0], p[1][0], p[2][0], p[3][0], t), y = cr(p[0][1], p[1][1], p[2][1], p[3][1], t), w = cr(p[0][2], p[1][2], p[2][2], p[3][2], t);
      L.push([x - w / 2, y]); R.push([x + w / 2, y]); C.push([x, y, w]);
    }
  }
  return {L, R, C};
};
const RIV = riverEdges();
const RIVER_D = `M ${[...RIV.L, ...[...RIV.R].reverse()].map((p) => `${f1(p[0])} ${f1(p[1])}`).join(' L ')} Z`;

/** small clump of round trees on a far slope, px */
const Clump: React.FC<{x: number; y: number; r: number; seed: number; fill: string; lit: string}> = ({x, y, r, seed, fill, lit}) => (
  <g>
    {[0, 1, 2, 3, 4].map((i) => {
      const cx = x + (i - 2) * r * 0.95 + hash(seed + i) * r * 0.3, cy = y - Math.abs(hash(seed + i * 3)) * r * 0.5, q = r * (0.75 + 0.3 * rnd(seed + i * 2));
      return <g key={i}><circle cx={f1(cx)} cy={f1(cy)} r={f1(q)} fill={fill} /><circle cx={f1(cx + q * 0.28)} cy={f1(cy - q * 0.3)} r={f1(q * 0.55)} fill={lit} opacity={0.7} /></g>;
    })}
  </g>
);

/** grass plumes that lean with the breeze; base at (0,0) */
const Plumes: React.FC<{h: number; seed: number; frame: number; blade: string; plume: string; n?: number}> = ({h, seed, frame, blade, plume, n = 6}) => (
  <g>
    {Array.from({length: n}).map((_, i) => {
      const t = (i / (n - 1) - 0.5) * 2;
      const sway = (noise1(frame / 46 + i * 0.7, seed) + 0.6 * Math.sin(frame / 31 + seed + i)) * h * 0.045;
      const hh = h * (0.7 + 0.35 * rnd(seed + i));
      const tx = t * h * 0.24 + sway, ty = -hh;
      return (
        <g key={i}>
          <path d={`M ${f1(t * h * 0.06)} 0 Q ${f1(t * h * 0.1)} ${f1(-hh * 0.5)} ${f1(tx)} ${f1(ty)}`} stroke={blade} strokeWidth={Math.max(1, h * 0.014)} fill="none" strokeLinecap="round" />
          {i % 2 === 0 ? <path d={`M ${f1(tx)} ${f1(ty + hh * 0.04)} q ${f1(h * 0.03 + sway * 0.5)} ${f1(-h * 0.1)} ${f1(h * 0.07 + sway)} ${f1(-h * 0.17)} q ${f1(-h * 0.02)} ${f1(h * 0.09)} ${f1(-h * 0.06 - sway)} ${f1(h * 0.19)} Z`} fill={plume} opacity={0.92} /> : null}
        </g>
      );
    })}
  </g>
);

/** "Viewpoint" sign: a blue square on a grey post with a camera-and-hills pictogram. No lettering. cm, foot at (0,0). */
const ViewSign: React.FC = () => (
  <g>
    <rect x={-3} y={-232} width={6} height={232} fill="#8D959C" />
    <rect x={0.6} y={-232} width={2.4} height={232} fill="#5E666E" />
    <rect x={-34} y={-250} width={68} height={68} rx={5} fill="#F3F4F2" />
    <rect x={-30.5} y={-246.5} width={61} height={61} rx={3.5} fill="#1F5FA8" />
    {/* hills and a sun */}
    <path d="M -25 -196 L -10 -216 L -2 -206 L 9 -222 L 25 -196 Z" fill="#FFFFFF" />
    <circle cx={-15} cy={-229} r={4.6} fill="#FFFFFF" />
    {/* camera */}
    <rect x={3} y={-240} width={21} height={14} rx={2.2} fill="#FFFFFF" />
    <rect x={8} y={-243.4} width={8} height={4} rx={1} fill="#FFFFFF" />
    <circle cx={13.5} cy={-233} r={4.2} fill="#1F5FA8" />
    <rect x={-30.5} y={-246.5} width={61} height={7} rx={3.5} fill="#FFFFFF" opacity={0.14} />
    <circle cx={0} cy={-254} r={1.6} fill="#5E666E" />
  </g>
);

/** Milestone: white stone, yellow rounded cap, a number only. cm, foot at (0,0). */
const Milestone: React.FC<{n: string}> = ({n}) => (
  <g>
    <ellipse cx={-6} cy={1} rx={34} ry={5} fill="#2B2440" opacity={0.22} />
    <path d="M -22 0 L -22 -44 Q -22 -66 0 -66 Q 22 -66 22 -44 L 22 0 Z" fill="#F1EEE4" />
    <path d="M -22 -40 L -22 -44 Q -22 -66 0 -66 Q 22 -66 22 -44 L 22 -40 Z" fill="#F2C230" />
    <path d="M -22 0 L -22 -44 Q -22 -66 0 -66 L 0 0 Z" fill="#2B2440" opacity={0.1} />
    <rect x={-22} y={-6} width={44} height={6} fill="#2B2440" opacity={0.12} />
    <text x={0} y={-14} textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontWeight={800} fontSize={20} fill="#26282C">{n}</text>
    <rect x={-9} y={-52} width={18} height={3} rx={1.5} fill="#26282C" opacity={0.75} />
  </g>
);

export type ViewpointProps = {
  frame: number;
  time?: 'sunrise' | 'morning';
  /** 0 = sunrise, 1 = bright morning; overrides `time` */
  light?: number;
  /** camera truck in px (+ = the camera moves right, the set slides left); the layers part by depth */
  pan?: number;
  /** leave out the sign or the milestone */
  noSign?: boolean;
  noMilestone?: boolean;
  /** bikes, riders and props, in the set's pixel space (they move with the ground when `pan` is used) */
  children?: React.ReactNode;
  /** drawn over the children and under the morning glow (a tripod in front of the cast) */
  foreground?: React.ReactNode;
};

export const Viewpoint: React.FC<ViewpointProps> = ({frame, time = 'morning', light: lightProp, pan = 0, noSign, noMilestone, children, foreground}) => {
  const id = useSvgId('vp');
  const light = Math.max(0, Math.min(1, lightProp ?? (time === 'morning' ? 1 : 0)));
  const dawn = 1 - light;
  const SKY0: SkyStops = [[0, '#3D6FC6'], [0.36, '#7FA2DA'], [0.62, '#C6CADB'], [0.84, '#FBD5A6'], [1, '#FFC98C']];
  const SKY1: SkyStops = [[0, '#2A6ACF'], [0.36, '#4B8ADE'], [0.62, '#86B7EB'], [0.84, '#CDE2F3'], [1, '#F8E9D0']];
  const sky = mixStops(SKY0, SKY1, light);
  const haze = mix('#FCD9AE', '#E2EEF6', light);
  const warm = (c: string, k = 1) => mix(c, '#F3A873', 0.2 * dawn * k);
  const sunX = VIEWPOINT.sun.x, sunY = VIEWPOINT.sun.y0 + (VIEWPOINT.sun.y1 - VIEWPOINT.sun.y0) * light;
  const layer = (p: number) => `translate(${f1(-pan * p)} 0)`;

  const r1 = ridge({base: 724, amp: 262, scale: 620, seed: 2, tilt: 0.05});
  const r2 = ridge({base: 772, amp: 226, scale: 430, seed: 5, tilt: 0.06});
  const r3 = ridge({base: 822, amp: 190, scale: 330, seed: 9, tilt: -0.04});
  const r4 = ridge({base: 874, amp: 140, scale: 250, seed: 13, tilt: 0.02});
  const r5 = ridge({base: 928, amp: 100, scale: 190, seed: 17, tilt: -0.03});
  const sl = shoulder(-1, 650, 1226, 720, 21, 1.55);
  const sr = shoulder(1, 742, 1226, 500, 27, 1.5);
  const near = ridge({base: 1184, amp: 46, scale: 120, seed: 31, bottom: 1230});
  const shade = '#2B2440';

  const mist = (x: number, y: number, w: number, h: number, o: number, sp: number, ph: number) => {
    const span = W + 2 * w + 2 * BLEED;
    const cx = ((x + w + BLEED + frame * sp) % span) - w - BLEED;
    return <ellipse cx={f1(cx)} cy={f1(y + Math.sin(frame / 90 + ph) * 3)} rx={w} ry={h} fill="#FFFFFF" opacity={o} filter={`url(#${id}-mist)`} />;
  };
  // valley fields: rows of plots whose boundaries run to one vanishing point
  const VP = {x: 640, y: 846};
  const fields: React.ReactNode[] = [];
  const rows = [900, 920, 946, 980, 1024, 1082, 1156, 1250];
  const greens = ['#9BC06A', '#86B25C', '#B4C96E', '#D9CC6E', '#7BAA58', '#C2B26A', '#A7C77A'];
  for (let r = 0; r < rows.length - 1; r++) {
    const y0 = rows[r], y1 = rows[r + 1], hz = 0.62 * (1 - r / (rows.length - 1)) ** 1.3;
    const per = 40 + r * 30;
    for (let k = -22; k <= 22; k++) {
      const xa = VP.x + k * per + hash(r * 7 + k) * per * 0.22, xb = xa + per * (0.94 + hash(r * 3 + k * 5) * 0.12);
      const at = (x: number, y: number) => VP.x + ((x - VP.x) * (y - VP.y)) / (y1 - VP.y);
      if (at(xb, y1) < X0 || at(xa, y1) > X1) continue;
      const c = mix(warm(greens[Math.floor(rnd(r * 13.7 + k * 3.1) * greens.length)]), haze, hz);
      fields.push(<path key={`${r}-${k}`} d={`M ${f1(at(xa, y0))} ${y0} L ${f1(at(xb, y0))} ${y0} L ${f1(xb)} ${y1} L ${f1(xa)} ${y1} Z`} fill={c} />);
      if (r > 1 && rnd(r * 5.3 + k * 1.9) > 0.55) fields.push(<circle key={`t${r}-${k}`} cx={f1(at(xa, y1 - 2))} cy={y1 - 3 - r} r={2.2 + r * 1.1} fill={mix(warm('#3F7A46'), haze, hz * 0.8)} />);
    }
    fields.push(<rect key={`b${r}`} x={X0} y={y0 - 0.6} width={X1 - X0} height={1.2 + r * 0.25} fill={mix('#EDE3B6', haze, hz)} opacity={0.55} />);
  }
  // terraces: the shoulder's own outline, stepped down the slope
  const terraces = (s: ReturnType<typeof shoulder>, base: string, lit: string, clip: string, n: number, step: number) => (
    <g clipPath={`url(#${clip})`}>
      {Array.from({length: n}).map((_, i) => {
        const dy = 26 + i * step + i * i * 1.4;
        const pts: string[] = [];
        for (let x = s.a; x <= s.b + 0.1; x += 12) pts.push(`${f1(x)} ${f1(s.y(x) + dy + noise1(x / 60, 40 + i) * 5)}`);
        return (
          <g key={i}>
            <path d={`M ${s.a} ${H} L ${pts.join(' L ')} L ${s.b} ${H} Z`} fill={i % 2 ? base : lit} opacity={0.5} />
            <path d={`M ${pts.join(' L ')}`} fill="none" stroke="#F3EBC0" strokeWidth={1.4} opacity={0.34} />
          </g>
        );
      })}
    </g>
  );
  const posts: number[] = [];
  for (let x = X0 + 22; x <= X1; x += 196) posts.push(x);
  const sShadow = VIEWPOINT.shadow(100, 1, light);

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <SkyGrad id={`${id}-sky`} stops={sky} y1={HORIZON + 30} />
          <linearGradient id={`${id}-valley`} x1={0} y1={896} x2={0} y2={1200} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={haze} /><stop offset={0.3} stopColor={mix(warm('#B9D0A6'), haze, 0.4)} /><stop offset={1} stopColor={warm('#8DB868')} />
          </linearGradient>
          <linearGradient id={`${id}-river`} x1={0} y1={840} x2={0} y2={1200} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={mix('#FFF3DC', '#F4FAFD', light)} /><stop offset={0.35} stopColor={mix('#F3D9B8', '#CFE6F5', light)} /><stop offset={1} stopColor={mix('#9DB6C8', '#7FB4DC', light)} />
          </linearGradient>
          <linearGradient id={`${id}-gravel`} x1={0} y1={RAIL_Y - 20} x2={0} y2={ROAD_Y} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={warm('#D9CCAE', 0.8)} /><stop offset={0.35} stopColor={warm('#CDBE9E', 0.8)} /><stop offset={1} stopColor={warm('#B3A283', 0.8)} />
          </linearGradient>
          <linearGradient id={`${id}-tar`} x1={0} y1={ROAD_Y} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#5C5F66" /><stop offset={1} stopColor="#3E4046" />
          </linearGradient>
          <linearGradient id={`${id}-slL`} x1={0} y1={650} x2={0} y2={1200} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={mix(warm('#6E9E62'), haze, 0.34)} /><stop offset={1} stopColor={warm('#4F8A4A')} />
          </linearGradient>
          <linearGradient id={`${id}-slR`} x1={0} y1={740} x2={0} y2={1200} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={mix(warm('#5B8E6A'), haze, 0.4)} /><stop offset={1} stopColor={warm('#3F7A4C')} />
          </linearGradient>
          <linearGradient id={`${id}-beam`} x1={0} y1={0} x2={0} y2={1}>
            <stop offset={0} stopColor="#F4F6F7" /><stop offset={0.2} stopColor="#D5DADE" /><stop offset={0.46} stopColor="#8D969E" /><stop offset={0.56} stopColor="#C4CAD0" /><stop offset={0.8} stopColor="#A9B1B8" /><stop offset={1} stopColor="#737C85" />
          </linearGradient>
          <radialGradient id={`${id}-glow`} gradientUnits="userSpaceOnUse" cx={sunX} cy={sunY} r={1150}>
            <stop offset={0} stopColor={mix('#FFC27A', '#FFF1D2', light)} stopOpacity={0.5 - 0.22 * light} /><stop offset={0.4} stopColor="#FFD9A0" stopOpacity={0.16 - 0.06 * light} /><stop offset={1} stopColor="#FFD9A0" stopOpacity={0} />
          </radialGradient>
          <linearGradient id={`${id}-pool`} x1={1} y1={0} x2={0} y2={1}>
            <stop offset={0} stopColor="#FFE9BE" stopOpacity={0.3 - 0.1 * light} /><stop offset={0.6} stopColor="#FFE9BE" stopOpacity={0.04} /><stop offset={1} stopColor="#FFE9BE" stopOpacity={0} />
          </linearGradient>
          <filter id={`${id}-mist`} x="-30%" y="-200%" width="160%" height="500%"><feGaussianBlur stdDeviation="26 9" /></filter>
          <filter id={`${id}-blurC`} x="-50%" y="-150%" width="200%" height="400%"><feGaussianBlur stdDeviation={8} /></filter>
          <filter id={`${id}-blurS`} x="-30%" y="-600%" width="160%" height="1300%"><feGaussianBlur stdDeviation="22 6" /></filter>
          <filter id={`${id}-soft`} x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation={5} /></filter>
          <clipPath id={`${id}-cl`}><path d={sl.d} /></clipPath>
          <clipPath id={`${id}-cr`}><path d={sr.d} /></clipPath>
          <clipPath id={`${id}-riv`}><path d={RIVER_D} /></clipPath>
        </defs>

        {/* SKY */}
        <rect x={0} y={0} width={W} height={HORIZON + 40} fill={`url(#${id}-sky)`} />
        <g transform={layer(0.02)}>
          <Sun id={`${id}-sun`} x={sunX} y={sunY} r={46 + 10 * light} glow={560} color="#FFFBEF" glowColor={mix('#FFCB8C', '#FFF3D6', light)} glowOpacity={0.9 - 0.2 * light} />
          <Streak2 x={300 - frame * 0.1} y={236} w={600} filter={`url(#${id}-blurS)`} color={mix('#FFE3CC', '#FFFFFF', light)} opacity={0.5} />
          <Streak2 x={720 - frame * 0.08} y={356} w={440} filter={`url(#${id}-blurS)`} color={mix('#FFD9BE', '#FFFFFF', light)} opacity={0.42} />
          <SoftCloud2 x={250 - frame * 0.12} y={470} w={300} seed={7} filter={`url(#${id}-blurC)`} fill={mix('#FFE6D0', '#FFFFFF', light)} base={mix('#EDBE9E', '#DCE8F4', light)} opacity={0.78} />
          <SoftCloud2 x={1010 - frame * 0.09} y={300} w={220} seed={3} filter={`url(#${id}-blurC)`} fill={mix('#FFE6D0', '#FFFFFF', light)} base={mix('#EDBE9E', '#DCE8F4', light)} opacity={0.6} />
        </g>
        {/* a few birds crossing high over the valley */}
        {[0, 1, 2, 3, 4].map((i) => {
          const bx = ((frame * (0.62 + i * 0.03) + 180 + i * 47 + (i % 2) * 18) % (W + 300)) - 150;
          const by = 520 - i * 13 + (i % 2) * 30 + Math.sin(frame * 0.045 + i * 1.3) * 6;
          const fl = Math.sin(frame * 0.42 + i * 1.7) * (4.5 - i * 0.3), k = 9 - i * 0.6;
          return <path key={i} d={`M ${f1(bx - k)} ${f1(by + fl)} Q ${f1(bx - k * 0.4)} ${f1(by - 3.5)} ${f1(bx)} ${f1(by)} Q ${f1(bx + k * 0.4)} ${f1(by - 3.5)} ${f1(bx + k)} ${f1(by + fl)}`} stroke="#39364A" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.6} />;
        })}

        {/* FAR RIDGES, palest first, with mist lying in the folds between them */}
        <g transform={layer(0.04)}>
          <path d={r1.d} fill={mix(warm('#BCC9E6', 1.6), haze, 0.34)} />
          <path d={r1.d} fill={`url(#${id}-glow)`} opacity={0.8} />
        </g>
        {mist(240, 704, 340, 17, 0.42 + 0.2 * dawn, 0.1, 0)}
        <g transform={layer(0.08)}><path d={r2.d} fill={mix(warm('#9DB4DA', 1.4), haze, 0.2)} /></g>
        {mist(780, 760, 380, 16, 0.44 + 0.22 * dawn, 0.14, 2)}
        <g transform={layer(0.13)}>
          <path d={r3.d} fill={mix(warm('#7E9DCB', 1.2), haze, 0.06)} />
          {Array.from({length: 26}).map((_, i) => { const x = X0 + 30 + i * 56 + hash(i * 3.7) * 18; return <ellipse key={i} cx={f1(x)} cy={f1(r3.y(x) + 22 + rnd(i) * 40)} rx={24 + rnd(i * 2) * 18} ry={7} fill="#6386BA" opacity={0.26} />; })}
        </g>
        {mist(420, 814, 430, 16, 0.4 + 0.26 * dawn, 0.19, 4)}
        <g transform={layer(0.18)}>
          <path d={r4.d} fill={warm('#628CAE')} />
          {Array.from({length: 30}).map((_, i) => { const x = X0 + 20 + i * 50 + hash(i * 5.1) * 16; return <ellipse key={i} cx={f1(x)} cy={f1(r4.y(x) + 14 + rnd(i * 3) * 34)} rx={16 + rnd(i * 2.2) * 14} ry={6} fill="#4A769A" opacity={0.34} />; })}
        </g>
        {mist(900, 872, 300, 13, 0.34 + 0.26 * dawn, 0.22, 5)}
        <g transform={layer(0.24)}>
          <path d={r5.d} fill={warm('#4F8388')} />
          {Array.from({length: 44}).map((_, i) => { const x = X0 + 10 + i * 34 + hash(i * 6.3) * 12; const y = r5.y(x) + 8 + rnd(i * 3.9) * 26; const q = 7 + rnd(i * 2.6) * 7; return <g key={i}><circle cx={f1(x)} cy={f1(y)} r={f1(q)} fill={warm('#3C6E74')} /><circle cx={f1(x + q * 0.3)} cy={f1(y - q * 0.3)} r={f1(q * 0.5)} fill={warm('#6E9E8E', 1.4)} opacity={0.6} /></g>; })}
        </g>

        {/* VALLEY FLOOR: fields, the river */}
        <g transform={layer(0.3)}>
          <rect x={X0} y={896} width={X1 - X0} height={380} fill={`url(#${id}-valley)`} />
          {fields}
          <path d={RIVER_D} fill={`url(#${id}-river)`} />
          {/* pale sandbars on the inside of each curve, and the bank's shade */}
          <g clipPath={`url(#${id}-riv)`}>
            {RIV.C.filter((_, i) => i % 9 === 4).map(([x, y, w], i) => <ellipse key={i} cx={f1(x + (i % 2 ? -1 : 1) * w * 0.42)} cy={y} rx={w * 0.2} ry={Math.max(1.5, w * 0.06)} fill="#F2E6C4" opacity={0.85} />)}
            <path d={`M ${RIV.L.map((p) => `${f1(p[0])} ${f1(p[1])}`).join(' L ')}`} stroke="#3E6C74" strokeWidth={5} fill="none" opacity={0.22} />
            {/* sun glitter: short strokes that twinkle */}
            {RIV.C.filter((_, i) => i % 2 === 0).map(([x, y, w], i) => {
              const on = hash(i * 3.3 + Math.floor(frame / 5)) > 0.1;
              return on ? <rect key={i} x={f1(x + hash(i * 7.7 + Math.floor(frame / 7)) * w * 0.3 - w * 0.12)} y={f1(y)} width={f1(Math.max(3, w * 0.26))} height={f1(1 + w * 0.016)} rx={1} fill="#FFFFFF" opacity={0.55 + 0.35 * Math.abs(hash(i + Math.floor(frame / 4)))} /> : null;
            })}
          </g>
          {/* three small roofs: a hamlet by the river */}
          {[[716, 1040, 1], [734, 1047, 0.9], [700, 1050, 0.8]].map(([x, y, k], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
              <rect x={-7} y={-6} width={14} height={7} fill="#EFE7D6" /><path d="M -9 -6 L 0 -12 L 9 -6 Z" fill={i === 1 ? '#B5694A' : '#8E9AA6'} /><rect x={-7} y={-6} width={5} height={7} fill="#000" opacity={0.12} />
            </g>
          ))}
        </g>

        {/* THE TWO SLOPES that close the valley, terraced, with clumps of trees */}
        <g transform={layer(0.42)}>
          <path d={sl.d} fill={`url(#${id}-slL)`} />
          {terraces(sl, '#4F8A4A', '#8CB866', `${id}-cl`, 13, 24)}
          {[[340, 30, 10], [470, 44, 11], [250, 96, 12], [560, 30, 12], [400, 120, 14], [520, 110, 14], [300, 190, 16], [620, 70, 13], [450, 210, 17], [580, 190, 17], [660, 150, 15]].map(([x, d, r], i) => <Clump key={i} x={x} y={sl.y(x) + d} r={r} seed={i * 7 + 2} fill={warm('#2F6A3C')} lit={warm('#79AC56', 1.4)} />)}
          <path d={sr.d} fill={`url(#${id}-slR)`} />
          {terraces(sr, '#3F7A4C', '#6FA560', `${id}-cr`, 12, 22)}
          {[[1000, 28, 10], [880, 34, 11], [760, 30, 12], [940, 110, 13], [820, 120, 14], [690, 70, 13], [1040, 170, 15], [900, 200, 16], [760, 190, 16], [640, 130, 14], [990, 260, 17], [840, 280, 18]].map(([x, d, r], i) => <Clump key={i} x={x} y={sr.y(x) + d} r={r} seed={i * 5 + 40} fill={warm('#28603C')} lit={warm('#5E9652', 1.4)} />)}
          {/* the right slope stands against the light: a cool veil, a warm rim along its top */}
          <path d={sr.d} fill="#27406A" opacity={0.12} />
        </g>
        {mist(610, 1000, 240, 12, 0.3 + 0.3 * dawn, 0.24, 1)}
        {mist(250, 1090, 260, 11, 0.14 + 0.24 * dawn, 0.3, 3)}

        {/* JUST BEYOND THE RAIL: the brow of the slope, bushes and grass, the trees */}
        <g transform={layer(0.8)}>
          {/* two slim trees on the right */}
          <g transform="translate(1018 1196)">
            <Trunk kind="eucalyptus" size={560} fill="#8A7B6A" lw={0} seed={4} />
            <BlobCanopy blobs={treeBlobs('eucalyptus', 560, 11)} fill={warm('#55893F')} shade="#2F5A34" lw={0} highlight={warm('#93B458', 1.5)} />
          </g>
          <g transform="translate(1108 1200)">
            <Trunk kind="eucalyptus" size={470} fill="#8A7B6A" lw={0} seed={8} />
            <BlobCanopy blobs={treeBlobs('eucalyptus', 470, 17)} fill={warm('#4F823C')} shade="#2B5431" lw={0} highlight={warm('#8CB054', 1.5)} />
          </g>
          <path d={near.d} fill={warm('#2F6B3A')} />
          {Array.from({length: 34}).map((_, i) => { const x = X0 + 10 + i * 43 + hash(i * 4.3) * 14; const y = near.y(x); const r = 15 + rnd(i * 2.7) * 13; return <g key={i}><circle cx={f1(x)} cy={f1(y + r * 0.5)} r={f1(r)} fill={warm(i % 3 ? '#356F3C' : '#2A6135')} /><circle cx={f1(x + r * 0.3)} cy={f1(y + r * 0.2)} r={f1(r * 0.55)} fill={warm('#6FA14A', 1.5)} opacity={0.7} /></g>; })}
          {Array.from({length: 15}).map((_, i) => { const x = X0 + 40 + i * 99 + hash(i * 6.1) * 26; return x > 330 && x < 820 && i % 2 ? null : <g key={i} transform={`translate(${f1(x)} ${f1(near.y(x) + 26)})`}><Plumes h={54 + rnd(i * 3.3) * 34} seed={i * 3 + 1} frame={frame} blade={warm('#7C9A46')} plume={mix('#FFE9C6', '#FBF6E6', light)} /></g>; })}
          {/* the big tree on the left: trunk beyond the rail, crown over the top-left of the frame */}
          <g transform={`translate(-6 1206) rotate(${f1(Math.sin(frame / 70) * 0.25)})`}>
            <Trunk kind="neem" size={800} fill="#5B4636" lw={0} seed={5} />
            <BlobCanopy blobs={treeBlobs('neem', 800, 9).map((b) => ({...b, x: b.x + Math.sin(frame / 38 + b.y / 90) * 1.6}))} fill={warm('#44753A')} shade="#25422B" lw={0} highlight={warm('#7DA24C', 1.6)} />
          </g>
        </g>

        {/* THE LAY-BY: gravel, the guard rail, the sign, the road at the near edge */}
        <g transform={layer(1)}>
          <rect x={X0} y={RAIL_Y - 26} width={X1 - X0} height={ROAD_Y - RAIL_Y + 60} fill={`url(#${id}-gravel)`} />
          <rect x={X0} y={RAIL_Y - 26} width={X1 - X0} height={ROAD_Y - RAIL_Y + 60} fill={`url(#${id}-pool)`} />
          {/* grass creeping in under the rail */}
          {Array.from({length: 40}).map((_, i) => { const x = X0 + i * 37 + hash(i * 2.9) * 12; const h = 7 + rnd(i * 5.5) * 9; return <path key={i} d={`M ${f1(x - 5)} ${RAIL_Y - 22} q 2 ${f1(-h)} -3 ${f1(-h * 1.5)} q 6 ${f1(h * 0.6)} 8 ${f1(h * 1.5)} q 2 ${f1(-h * 0.9)} 7 ${f1(-h * 1.2)} q -1 ${f1(h * 0.7)} -2 ${f1(h * 1.2)} Z`} fill={warm(i % 2 ? '#5E8C40' : '#4B7A38')} />; })}
          <rect x={X0} y={RAIL_Y - 30} width={X1 - X0} height={14} fill={warm('#8E9A62')} opacity={0.5} />
          {/* broad, faint patches: dust where wheels turn, darker where the ground stays damp */}
          {[[220, 1300, 260, 26, 1], [760, 1380, 300, 30, 0], [420, 1600, 380, 44, 1], [900, 1660, 280, 40, 0], [80, 1500, 240, 34, 0]].map(([x, y, rx, ry, pale], i) => <ellipse key={i} cx={x} cy={y} rx={rx} ry={ry} fill={pale ? '#EFE4C8' : '#8F7F66'} opacity={pale ? 0.2 : 0.09} filter={`url(#${id}-soft)`} />)}
          {/* fine gravel far away, pebbles only below the caption band and at the very back */}
          <g opacity={0.55}><Pebbles y0={RAIL_Y + 4} y1={1320} n={150} seed={3} light="#E8DCC0" dark="#9C8C70" s0={0.7} s1={2.2} /></g>
          <g opacity={0.3}><Pebbles y0={1320} y1={1520} n={70} seed={11} light="#E2D6B8" dark="#A39478" s0={1} s1={2.4} /></g>
          <g opacity={0.6}><Pebbles y0={1520} y1={ROAD_Y - 6} n={230} seed={7} light="#E4D8BC" dark="#8F7F66" s0={1.4} s1={5} /></g>
          {/* old tyre tracks sweeping in from the road and out again */}
          {[0, 1].map((i) => <path key={i} d={`M ${X0} ${1700 + i * 34} C 300 ${1560 + i * 30} 760 ${1560 + i * 30} ${X1} ${1716 + i * 36}`} stroke="#8F7F66" strokeWidth={13 + i * 4} fill="none" opacity={0.1} />)}
          {/* long shadows of the slim trees, thrown down and to the left */}
          <g filter={`url(#${id}-soft)`} fill={shade} opacity={0.11 + 0.05 * dawn}>
            <path d={`M 1010 ${RAIL_Y + 2} L 1030 ${RAIL_Y + 2} L ${1030 + sShadow.dx * 3.6} ${RAIL_Y + sShadow.dy * 3.9} L ${930 + sShadow.dx * 3.6} ${RAIL_Y + sShadow.dy * 4.4} Z`} />
            <path d={`M 1100 ${RAIL_Y + 6} L 1120 ${RAIL_Y + 6} L ${1150 + sShadow.dx * 3.2} ${RAIL_Y + sShadow.dy * 5.4} L ${1060 + sShadow.dx * 3.2} ${RAIL_Y + sShadow.dy * 5.8} Z`} />
          </g>
          {/* the big tree's shade lies over the left corner */}
          <path d={`M ${X0} ${RAIL_Y - 10} L 60 ${RAIL_Y - 10} Q 20 ${RAIL_Y + 70} ${X0} ${RAIL_Y + 150} Z`} fill={shade} opacity={0.12} filter={`url(#${id}-soft)`} />

          {/* guard rail: its shadow first, then posts, then the two-wave steel beam */}
          <g fill={shade} opacity={0.13}>
            <path d={`M ${X0} ${RAIL_Y + 12} L ${X1} ${RAIL_Y + 12} L ${X1} ${RAIL_Y + 22} L ${X0} ${RAIL_Y + 22} Z`} filter={`url(#${id}-soft)`} />
            {posts.map((x) => <path key={x} d={`M ${x - 5} ${RAIL_Y} L ${x + 5} ${RAIL_Y} L ${x + 5 + sShadow.dx * 0.42} ${RAIL_Y + sShadow.dy * 0.42} L ${x - 5 + sShadow.dx * 0.42} ${RAIL_Y + sShadow.dy * 0.42} Z`} />)}
          </g>
          {posts.map((x, i) => (
            <g key={x}>
              <rect x={x - 5} y={RAIL_Y - 74} width={10} height={76} fill="#7E878F" />
              <rect x={x - 5} y={RAIL_Y - 74} width={3.4} height={76} fill="#4E565E" />
              <rect x={x + 2.4} y={RAIL_Y - 74} width={2.6} height={76} fill="#C9CFD4" />
              <rect x={x - 6.5} y={RAIL_Y - 78} width={13} height={5} rx={1.5} fill="#8D969E" />
              <ellipse cx={x} cy={RAIL_Y + 1.5} rx={9} ry={2.4} fill={shade} opacity={0.3} />
              {i % 2 === 0 ? <rect x={x - 4} y={RAIL_Y - 24} width={8} height={11} rx={1.5} fill="#D8352A" /> : null}
              {i % 2 === 0 ? <rect x={x - 4} y={RAIL_Y - 24} width={8} height={3.4} rx={1.5} fill="#FFFFFF" opacity={0.5} /> : null}
            </g>
          ))}
          <rect x={X0} y={RAIL_Y - 70} width={X1 - X0} height={31} fill={`url(#${id}-beam)`} />
          <rect x={X0} y={RAIL_Y - 70} width={X1 - X0} height={2.2} fill="#FFFFFF" opacity={0.75} />
          <rect x={X0} y={RAIL_Y - 39.6} width={X1 - X0} height={1.6} fill="#3F474F" opacity={0.55} />
          <rect x={X0} y={RAIL_Y - 70} width={X1 - X0} height={31} fill="#FFD9A0" opacity={0.1 + 0.1 * dawn} />
          {posts.map((x) => (
            <g key={`b${x}`}>
              <rect x={x - 12} y={RAIL_Y - 70} width={1.2} height={31} fill="#59626A" opacity={0.5} />
              <circle cx={x} cy={RAIL_Y - 62.5} r={2.3} fill="#5B646C" /><circle cx={x} cy={RAIL_Y - 46.5} r={2.3} fill="#5B646C" />
              <circle cx={x + 0.6} cy={RAIL_Y - 63.1} r={0.9} fill="#E8ECEF" /><circle cx={x + 0.6} cy={RAIL_Y - 47.1} r={0.9} fill="#E8ECEF" />
            </g>
          ))}
          {!noSign ? (
            <g>
              <ViewpointShadow x={VIEWPOINT.sign.x} y={VIEWPOINT.sign.y} s={VIEWPOINT.sign.s} w={8} h={150} light={light} opacity={0.7} />
              <g transform={`translate(${VIEWPOINT.sign.x} ${VIEWPOINT.sign.y}) scale(${VIEWPOINT.sign.s})`}><ViewSign /></g>
            </g>
          ) : null}

          {/* THE ROAD at the near edge: grass verge, edge line, tarmac. The near lane runs left to right */}
          <rect x={X0} y={ROAD_Y - 8} width={X1 - X0} height={22} fill={warm('#9A9072')} />
          <rect x={X0} y={ROAD_Y + 12} width={X1 - X0} height={H - ROAD_Y} fill={`url(#${id}-tar)`} />
          <rect x={X0} y={ROAD_Y + 30} width={X1 - X0} height={9} fill="#F1EFE8" opacity={0.92} />
          <rect x={X0} y={ROAD_Y + 12} width={X1 - X0} height={5} fill="#000" opacity={0.16} />
          {Array.from({length: 26}).map((_, i) => { const x = X0 + i * 58 + hash(i * 3.1) * 20; const h = 12 + rnd(i * 4.7) * 16; const sway = Math.sin(frame / 27 + i) * 2.4; return <path key={i} d={`M ${f1(x - 7)} ${ROAD_Y + 4} Q ${f1(x - 6)} ${f1(ROAD_Y - h * 0.5)} ${f1(x - 10 + sway)} ${f1(ROAD_Y - h)} Q ${f1(x)} ${f1(ROAD_Y - h * 0.4)} ${f1(x + 1 + sway)} ${f1(ROAD_Y - h * 1.2)} Q ${f1(x + 4)} ${f1(ROAD_Y - h * 0.4)} ${f1(x + 11 + sway)} ${f1(ROAD_Y - h * 0.9)} Q ${f1(x + 7)} ${f1(ROAD_Y - h * 0.3)} ${f1(x + 8)} ${ROAD_Y + 4} Z`} fill={warm(i % 2 ? '#6C9444' : '#577F3A')} />; })}
          {!noMilestone ? <g transform={`translate(${VIEWPOINT.milestone.x} ${VIEWPOINT.milestone.y}) scale(${f1(VIEWPOINT.milestone.s * 0.82)})`}><Milestone n="24" /></g> : null}

          {children}
          {foreground}
        </g>

        {/* the low sun's glow over everything, strongest towards the right */}
        <rect x={0} y={0} width={W} height={H} fill={`url(#${id}-glow)`} style={{mixBlendMode: 'screen'}} />
      </svg>
    </AbsoluteFill>
  );
};
