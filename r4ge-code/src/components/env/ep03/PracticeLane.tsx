import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useSvgId} from '../common';
import {ConeSide, coneFall} from './Cones';
import {BambooClump, CoconutPalm, H, Neem, P3, Shrub, SideBackdrop, Tuft, W, f1, mix, rnd, rowScatter, scatter} from './kit3';

/**
 * PRACTICE LANE — side-scrolling strip of the practice ground for side-view riding demos at
 * walking pace (slow-speed control, braking drill). The camera looks straight across the lane;
 * riders travel to the RIGHT and the world slides left by `scroll` px (1:1 on the lane line).
 *
 *  surface 'paved': clean light-grey concrete, slab joints, crisp white paint.
 *  surface 'dirt' : firm, dry, level light-brown soil, light gravel, sparse tufts; markers are
 *                   rough lime-powder lines (what you would actually chalk on dirt).
 *
 * WORLD x is measured on the lane line (laneY) in px: a thing at world x is on screen at
 * x - scroll. Things nearer / farther than laneY use toScreen(worldX, scroll, y) (true perspective:
 * lines across the lane converge on the vanishing point at the frame centre).
 * Cones with y > laneY are drawn in FRONT of `children` (riders), the others behind.
 */
const HORIZON = 900;
const LANE_Y = 1300;
const LANE_FAR = 1226;
const LANE_NEAR = 1378;
const PX = 2.4; // px per cm on the lane line
const VPX = W / 2;
const BACK_Y = 1150; // far edge of the practice ground (fence)

/** parallax factor / scale ratio of a ground row at screen y relative to the lane line */
const depthK = (y: number) => (y - HORIZON) / (LANE_Y - HORIZON);
const toScreen = (worldX: number, scroll: number, y: number = LANE_Y) => {
  const k = depthK(y);
  const xs = worldX - scroll; // screen x on the lane line
  return {x: VPX + (xs - VPX) * k, y, s: PX * k};
};

export const PRACTICE_LANE = {
  horizonY: HORIZON,
  /** tyre-contact line for bikes riding the lane (facing right) */
  laneY: LANE_Y,
  /** px per cm at laneY (bikes/riders on the lane) */
  pxPerCm: PX,
  scale: PX,
  /** painted lane edges (px) */
  laneTop: LANE_FAR,
  laneBottom: LANE_NEAR,
  backY: BACK_Y,
  /** world x (on the lane line) → screen {x, y, s} at ground row y (default laneY) */
  toScreen,
  /** scale ratio of a ground row y relative to the lane line */
  depthK,
} as const;

export type LaneCone = {
  /** world x (px on the lane line) */
  x: number;
  /** ground row: 'far' / 'near' lane edge, 'lane' (= laneY) or a px y. Default 'far'. */
  row?: 'far' | 'near' | 'lane' | number;
  /** frame at which the cone is hit and falls (coneFall); omit for a standing cone */
  knockAt?: number;
  dir?: 1 | -1;
};

export type LaneMarkers = {
  /** world x of a start line across the lane */
  start?: number;
  /** world x range of a shaded braking zone */
  brakeZone?: [number, number];
  /** world x range of a stop box */
  stopBox?: [number, number];
  /** optional tint for the braking zone (e.g. an EDU highlight); default neutral paint/lime */
  brakeTint?: string;
};

const rowY = (r: LaneCone['row']) => (r === undefined || r === 'far' ? LANE_FAR + 6 : r === 'near' ? LANE_NEAR - 4 : r === 'lane' ? LANE_Y : r);

export const PracticeLane: React.FC<{
  frame: number;
  surface: 'paved' | 'dirt';
  /** px travelled (world slides left) */
  scroll: number;
  cones?: LaneCone[];
  markers?: LaneMarkers;
  children?: React.ReactNode;
}> = ({frame, surface, scroll, cones = [], markers = {}, children}) => {
  const id = useSvgId('pl');
  const paved = surface === 'paved';
  // across-lane line (world x on the lane line) as a polygon between rows y0..y1, half-width w px (at laneY)
  const across = (wx: number, w: number, y0: number, y1: number) => {
    const a = toScreen(wx - w, scroll, y0);
    const b = toScreen(wx + w, scroll, y0);
    const c = toScreen(wx + w, scroll, y1);
    const d = toScreen(wx - w, scroll, y1);
    return `M ${f1(a.x)} ${f1(y0)} L ${f1(b.x)} ${f1(y0)} L ${f1(c.x)} ${f1(y1)} L ${f1(d.x)} ${f1(y1)} Z`;
  };
  const zoneQuad = (x0: number, x1: number, y0: number, y1: number) => {
    const a = toScreen(x0, scroll, y0);
    const b = toScreen(x1, scroll, y0);
    const c = toScreen(x1, scroll, y1);
    const d = toScreen(x0, scroll, y1);
    return `M ${f1(a.x)} ${f1(y0)} L ${f1(b.x)} ${f1(y0)} L ${f1(c.x)} ${f1(y1)} L ${f1(d.x)} ${f1(y1)} Z`;
  };
  const paint = paved ? P3.paint : '#F3F0E6';
  const rough = paved ? undefined : `url(#${id}-lime)`;

  const groundItems = (n: number, seed: number, y0: number, y1: number, period: number) => rowScatter(scroll, HORIZON, LANE_Y, n, seed, y0, y1, period);

  const coneNode = (c: LaneCone, i: number) => {
    const y = rowY(c.row);
    const p = toScreen(c.x, scroll, y);
    if (p.x < -200 || p.x > W + 200) return null;
    const st = c.knockAt !== undefined ? coneFall(frame, c.knockAt, c.dir ?? 1) : null;
    return (
      <g key={`cone${i}`} transform={`translate(${f1(p.x)} ${f1(p.y)}) scale(${p.s.toFixed(3)})`}>
        <ConeSide angle={st?.angle} lift={st?.lift} dx={st?.dx} squash={st?.squash} dir={c.dir ?? 1} />
      </g>
    );
  };
  const backCones = cones.filter((c) => rowY(c.row) <= LANE_Y);
  const frontCones = cones.filter((c) => rowY(c.row) > LANE_Y);

  const joints: React.ReactNode[] = [];
  if (paved) {
    const per = 350 * PX;
    const k0 = Math.floor((scroll - 600) / per);
    const k1 = Math.ceil((scroll + W + 600) / per);
    for (let k = k0; k <= k1; k++) {
      joints.push(<path key={`j${k}`} d={across(k * per + 120, 1.2, BACK_Y + 4, H + 10)} fill={P3.joint} opacity={0.45} />);
    }
  }

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <linearGradient id={`${id}-ground`} x1={0} y1={BACK_Y} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            {paved ? (
              <>
                <stop offset={0} stopColor={mix(P3.concreteLight, P3.haze, 0.18)} />
                <stop offset={0.3} stopColor={P3.concreteLight} />
                <stop offset={1} stopColor={P3.concrete} />
              </>
            ) : (
              <>
                <stop offset={0} stopColor={mix(P3.soilLight, P3.haze, 0.2)} />
                <stop offset={0.3} stopColor={P3.soilLight} />
                <stop offset={1} stopColor={P3.soil} />
              </>
            )}
          </linearGradient>
          <linearGradient id={`${id}-grass`} x1={0} y1={1080} x2={0} y2={BACK_Y} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#8DB35A" />
            <stop offset={1} stopColor="#6E9E44" />
          </linearGradient>
          <linearGradient id={`${id}-fall`} x1={0} y1={1560} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#1E2A30" stopOpacity={0} />
            <stop offset={1} stopColor="#1E2A30" stopOpacity={0.14} />
          </linearGradient>
          <filter id={`${id}-dapple`} x="-30%" y="-100%" width="160%" height="300%">
            <feGaussianBlur stdDeviation={14} />
          </filter>
          <filter id={`${id}-soft`} x="-30%" y="-80%" width="160%" height="260%">
            <feGaussianBlur stdDeviation={7} />
          </filter>
          <filter id={`${id}-fg`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
          {/* rough edge for lime-powder lines on dirt */}
          <filter id={`${id}-lime`} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.18" numOctaves={2} seed={3} result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale={5} />
          </filter>
        </defs>

        <SideBackdrop id={id} frame={frame} scroll={scroll} horizon={HORIZON} fieldsTo={1085} seed={2} />

        {/* far edge of the practice ground: grass bank, shrubs, a few trees, bamboo fence */}
        <g>
          <rect x={-20} y={1080} width={W + 40} height={BACK_Y - 1076} fill={`url(#${id}-grass)`} />
          {scatter(scroll, 0.7, 330, 71, 400).map(({k, x, r, r2}) =>
            r < 0.25 ? <Neem key={`n${k}`} x={x} y={1092} size={260 + r2 * 90} seed={k * 3} haze={0.12} /> :
            r < 0.4 ? <BambooClump key={`b${k}`} x={x} y={1096} s={170 + r2 * 60} seed={k * 5} haze={0.1} /> :
            r < 0.55 ? <CoconutPalm key={`p${k}`} x={x} y={1094} h={320 + r2 * 120} seed={k * 7} haze={0.1} /> : null,
          )}
          {scatter(scroll, 0.8, 190, 13, 300).map(({k, x, r, r2}) => (r < 0.6 ? <Shrub key={`s${k}`} x={x} y={1128 + r2 * 8} w={70 + r * 70} seed={k * 9} haze={0.04} flowers={r2 > 0.7} /> : null))}
          {/* fence (0.85) */}
          {(() => {
            const fy = 1138;
            const posts = scatter(scroll, 0.85, 120, 5, 200).map((p) => p.k);
            const off = scroll * 0.85;
            return (
              <g>
                {[0.36, 0.72].map((t) => (
                  <rect key={t} x={-20} y={f1(fy - 50 * t - 3)} width={W + 40} height={5} rx={2.5} fill="#B89A62" />
                ))}
                {posts.map((k) => {
                  const x = k * 120 - off;
                  return (
                    <g key={k}>
                      <rect x={f1(x - 4)} y={fy - 52} width={8} height={54} rx={2} fill="#B89A62" />
                      <rect x={f1(x - 4)} y={fy - 52} width={3} height={54} fill="#8A7044" opacity={0.7} />
                    </g>
                  );
                })}
              </g>
            );
          })()}
          {scatter(scroll, 0.9, 60, 91, 100).map(({k, x, r}) => (
            <Tuft key={`gt${k}`} x={x} y={BACK_Y - 2 + r * 4} h={10 + r * 10} seed={k} dry={r > 0.65} />
          ))}
        </g>

        {/* GROUND */}
        <rect x={-20} y={BACK_Y} width={W + 40} height={H - BACK_Y} fill={`url(#${id}-ground)`} />
        {paved ? (
          <g>
            {joints}
            {/* long joint lines parallel to the lane */}
            {[1180, 1480, 1760].map((y) => (
              <rect key={y} x={-20} y={y} width={W + 40} height={f1(1.4 * depthK(y))} fill={P3.joint} opacity={0.4} />
            ))}
            {groundItems(10, 5, BACK_Y + 6, H, 60).map((g) => (
              <circle key={g.key} cx={f1(g.x)} cy={f1(g.y)} r={f1((0.5 + g.r * 0.7) * g.k)} fill={g.r2 > 0.6 ? '#F2F3F3' : '#8E9497'} opacity={0.4} />
            ))}
            {/* faint tyre sheen along the lane */}
            <rect x={-20} y={LANE_Y - 10} width={W + 40} height={12} fill="#2A2D31" opacity={0.03} />
          </g>
        ) : (
          <g>
            {/* compacted line where bikes ride (lighter) + soft irregularities */}
            <rect x={-20} y={LANE_Y - 22} width={W + 40} height={30} fill={P3.soilLight} opacity={0.55} filter={`url(#${id}-soft)`} />
            <g filter={`url(#${id}-soft)`}>
              {groundItems(6, 17, BACK_Y + 20, H, 420).map((g) => (
                <ellipse key={g.key} cx={f1(g.x)} cy={f1(g.y)} rx={f1((50 + g.r * 80) * g.k)} ry={f1((5 + g.r2 * 6) * g.k)} fill={g.r2 > 0.4 ? P3.soilShade : P3.soilLight} opacity={g.r2 > 0.4 ? 0.22 : 0.45} />
              ))}
            </g>
            {groundItems(14, 23, BACK_Y + 4, H, 70).map((g) => (
              <ellipse key={g.key} cx={f1(g.x)} cy={f1(g.y)} rx={f1((0.9 + g.r * 1.6) * g.k * 1.5)} ry={f1((0.9 + g.r * 1.6) * g.k * 0.75)} fill={g.r2 > 0.55 ? P3.gravelDark : P3.gravelLight} opacity={g.r2 > 0.55 ? 0.5 : 0.85} />
            ))}
            {groundItems(3, 41, BACK_Y + 30, H - 60, 520).map((g) => {
              const r = (3 + g.r * 4) * g.k;
              return (
                <g key={g.key}>
                  <ellipse cx={f1(g.x - r * 0.4)} cy={f1(g.y + r * 0.35)} rx={f1(r * 1.7)} ry={f1(r * 0.45)} fill={P3.shadow} opacity={0.2} />
                  <ellipse cx={f1(g.x)} cy={f1(g.y)} rx={f1(r * 1.3)} ry={f1(r * 0.8)} fill="#B9A68C" />
                  <ellipse cx={f1(g.x + r * 0.3)} cy={f1(g.y - r * 0.25)} rx={f1(r * 0.7)} ry={f1(r * 0.4)} fill="#DCCDB6" />
                </g>
              );
            })}
            {groundItems(4, 61, BACK_Y + 10, H, 300).map((g) =>
              Math.abs(g.y - LANE_Y) < 60 ? null : <Tuft key={g.key} x={g.x} y={g.y} h={(14 + g.r * 14) * g.k} seed={Math.round(g.x)} dry={g.r2 > 0.5} />,
            )}
          </g>
        )}

        {/* MARKERS */}
        {markers.brakeZone && (
          <g>
            <path d={zoneQuad(markers.brakeZone[0], markers.brakeZone[1], LANE_FAR, LANE_NEAR)} fill={markers.brakeTint ?? (paved ? P3.paintYellow : '#FFFFFF')} opacity={markers.brakeTint ? 0.28 : paved ? 0.16 : 0.12} />
            {/* diagonal hatching */}
            {(() => {
              const [z0, z1] = markers.brakeZone;
              const n = Math.max(2, Math.floor((z1 - z0) / 70));
              return Array.from({length: n}).map((_, i) => {
                const xa = z0 + ((i + 0.5) / n) * (z1 - z0);
                const a = toScreen(xa - 18, scroll, LANE_FAR + 4);
                const b = toScreen(xa + 18, scroll, LANE_NEAR - 4);
                return <path key={i} d={`M ${f1(a.x)} ${LANE_FAR + 4} L ${f1(b.x)} ${LANE_NEAR - 4}`} stroke={markers.brakeTint ?? (paved ? P3.paintYellow : paint)} strokeWidth={6} opacity={0.5} filter={rough} />;
              });
            })()}
            {markers.brakeZone.map((x, i) => (
              <path key={i} d={across(x, 4, LANE_FAR, LANE_NEAR)} fill={paved ? P3.paintYellow : paint} filter={rough} opacity={0.9} />
            ))}
          </g>
        )}
        {/* lane edges */}
        {[LANE_FAR, LANE_NEAR].map((y) => (
          <rect key={y} x={-20} y={f1(y - 4.5 * depthK(y))} width={W + 40} height={f1(9 * depthK(y))} fill={paint} opacity={paved ? 0.92 : 0.75} filter={rough} />
        ))}
        {markers.start !== undefined && <path d={across(markers.start, 7, LANE_FAR, LANE_NEAR)} fill={paint} filter={rough} />}
        {markers.stopBox && (
          <g>
            <path d={zoneQuad(markers.stopBox[0], markers.stopBox[1], LANE_FAR + 14, LANE_NEAR - 14)} fill={paved ? P3.paintYellow : paint} opacity={0.14} />
            <path d={across(markers.stopBox[0], 5, LANE_FAR + 14, LANE_NEAR - 14)} fill={paved ? P3.paintYellow : paint} filter={rough} />
            <path d={across(markers.stopBox[1], 5, LANE_FAR + 14, LANE_NEAR - 14)} fill={paved ? P3.paintYellow : paint} filter={rough} />
            {[LANE_FAR + 14, LANE_NEAR - 14].map((y, i) => (
              <path key={i} d={zoneQuad(markers.stopBox![0], markers.stopBox![1], y - (i ? 6 : 0) * depthK(y), y + (i ? 0 : 6) * depthK(y))} fill={paved ? P3.paintYellow : paint} filter={rough} />
            ))}
          </g>
        )}

        {backCones.map(coneNode)}
        {children}
        {frontCones.map(coneNode)}

        {/* ambient falloff toward the camera */}
        <rect x={-20} y={1560} width={W + 40} height={H - 1560} fill={`url(#${id}-fall)`} />
        {/* soft out-of-focus grass at the very bottom (well below the caption band) */}
        <g filter={`url(#${id}-fg)`} opacity={paved ? 0 : 0.95}>
          {scatter(scroll, 1.6, 150, 7, 300).map(({k, x, r}) =>
            r < 0.55 ? <Tuft key={k} x={x} y={H + 30} h={120 + r * 120} seed={k * 5 + 200} color="#5E8A3C" hi="#8DB65A" dry={r > 0.4} /> : null,
          )}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
