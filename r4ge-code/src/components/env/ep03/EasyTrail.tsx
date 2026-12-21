import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useSvgId} from '../common';
import {
  Banyan, BambooClump, CoconutPalm, H, Neem, P3, Shrub, SideBackdrop, Stone, StubbleField, Tuft, W, f1, mix, rowScatter, scatter,
} from './kit3';

/**
 * EASY TRAIL — side-scrolling view of the short, easy, dry trail for the final ride (Ep03 §8).
 * A well-defined light-brown dirt path (#C49A6C) with light gravel and a few small stones, grassy
 * edges with tufts, flowering lantana bushes, neem / palms / bamboo / a banyan beyond, open paddy
 * country to the horizon. The ground only undulates a little (±3 cm): no slopes, no mud, no water.
 *
 * Riders travel RIGHT; the world slides left by `scroll` px. WORLD x = screen x + scroll on the
 * riding line. Wheels sit on EASY_TRAIL.trailY(worldX) — use bikeOn() to get the ground y and the
 * small pitch for a bike whose rear axle is at worldX.
 * Optional `bumps` add a small, smooth hump across the trail (for the "knees and elbows absorb it"
 * body-position beat); pass the same list to trailY/bikeOn.
 */
const HORIZON = 900;
const BASE_Y = 1300;
const PX = 2.4;
const FAR_EDGE = 1232;
const NEAR_EDGE = 1376;

export type TrailBump = {
  /** world x of the hump crest (px on the riding line) */
  x: number;
  /** crest height, cm (default 6) */
  h?: number;
  /** half-width, px (default 110) */
  w?: number;
};

const undulate = (wx: number) => 4.2 * Math.sin(wx / 290) + 2.4 * Math.sin(wx / 113 + 1.7) + 1.2 * Math.sin(wx / 47 + 0.4);
const bumpAt = (wx: number, bumps: TrailBump[] = []) => {
  let d = 0;
  for (const b of bumps) {
    const w = b.w ?? 110;
    const t = (wx - b.x) / w;
    if (Math.abs(t) < 1) d += (b.h ?? 6) * PX * 0.5 * (1 + Math.cos(Math.PI * t));
  }
  return d;
};
/** screen y of the riding surface at world x */
const trailY = (worldX: number, bumps: TrailBump[] = []) => BASE_Y + undulate(worldX) - bumpAt(worldX, bumps);

export const EASY_TRAIL = {
  horizonY: HORIZON,
  /** mean tyre-contact line (px) */
  baseY: BASE_Y,
  /** px per cm on the riding line */
  pxPerCm: PX,
  scale: PX,
  /** dirt band edges (approx, px) */
  farEdgeY: FAR_EDGE,
  nearEdgeY: NEAR_EDGE,
  /** ground y (px) under world x on the riding line */
  trailY,
  /** pitch (deg, + = nose down) of a bike whose rear axle is at worldX, wheelbase in cm */
  bikeOn: (worldX: number, wheelbaseCm: number, bumps: TrailBump[] = []) => {
    const yr = trailY(worldX, bumps);
    const yf = trailY(worldX + wheelbaseCm * PX, bumps);
    return {y: yr, rot: (Math.atan2(yf - yr, wheelbaseCm * PX) * 180) / Math.PI};
  },
} as const;

export const EasyTrail: React.FC<{
  frame: number;
  /** px travelled (world slides left) */
  scroll: number;
  bumps?: TrailBump[];
  /** soft out-of-focus foreground grass at the very bottom (default true) */
  foreground?: boolean;
  children?: React.ReactNode;
}> = ({frame, scroll, bumps = [], foreground = true, children}) => {
  const id = useSvgId('et');
  // edges follow the undulation (a hump lifts the whole cross-section)
  const step = 10;
  const top: string[] = [];
  const bot: string[] = [];
  const ride: string[] = [];
  for (let x = -40; x <= W + 40; x += step) {
    const wx = x + scroll;
    const d = undulate(wx) - bumpAt(wx, bumps);
    const nf = 3 * Math.sin(wx / 37) + 2 * Math.sin(wx / 13 + 2);
    const nn = 3 * Math.sin(wx / 41 + 1) + 2.5 * Math.sin(wx / 17);
    top.push(`${x} ${f1(FAR_EDGE + d * 0.7 + nf)}`);
    bot.push(`${x} ${f1(NEAR_EDGE + d * 1.1 + nn)}`);
    ride.push(`${x} ${f1(BASE_Y + d)}`);
  }
  const trailPath = `M ${top.join(' L ')} L ${bot.slice().reverse().join(' L ')} Z`;
  const yOfEdge = (x: number, near: boolean) => {
    const wx = x + scroll;
    const d = undulate(wx) - bumpAt(wx, bumps);
    return near ? NEAR_EDGE + d * 1.1 : FAR_EDGE + d * 0.7;
  };

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <linearGradient id={`${id}-dirt`} x1={0} y1={FAR_EDGE} x2={0} y2={NEAR_EDGE + 10} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor={mix(P3.soilLight, '#FFFFFF', 0.06)} />
            <stop offset={0.6} stopColor={P3.soilLight} />
            <stop offset={1} stopColor={P3.soil} />
          </linearGradient>
          <linearGradient id={`${id}-verge`} x1={0} y1={1120} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#93B860" />
            <stop offset={0.25} stopColor="#7AA64C" />
            <stop offset={1} stopColor="#5C8C3A" />
          </linearGradient>
          <linearGradient id={`${id}-stub`} x1={0} y1={1500} x2={0} y2={H} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#E2CF8A" stopOpacity={0.5} />
            <stop offset={1} stopColor="#9C8440" stopOpacity={0.35} />
          </linearGradient>
          <filter id={`${id}-soft`} x="-30%" y="-80%" width="160%" height="260%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
          <filter id={`${id}-fg`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={7} />
          </filter>
          <clipPath id={`${id}-clip`}>
            <path d={trailPath} />
          </clipPath>
        </defs>

        <SideBackdrop id={id} frame={frame} scroll={scroll} horizon={HORIZON} fieldsTo={1130} seed={7} />

        {/* the verge beyond + near the trail */}
        <rect x={-20} y={1120} width={W + 40} height={H - 1120} fill={`url(#${id}-verge)`} />
        {/* mowing / wind stripes in the grass (subtle value variation) */}
        {rowScatter(scroll, HORIZON, BASE_Y, 5, 3, 1130, 1215, 260).map((g) => (
          <ellipse key={g.key} cx={f1(g.x)} cy={f1(g.y)} rx={f1(90 * g.k)} ry={f1(5 * g.k)} fill={g.r2 > 0.5 ? '#A9CC70' : '#5E8E3C'} opacity={0.3} filter={`url(#${id}-soft)`} />
        ))}
        {/* trees + bushes just beyond the trail (0.75 – 0.85 parallax) */}
        {scatter(scroll, 0.72, 380, 23, 460).map(({k, x, r, r2}) =>
          r < 0.1 ? <Banyan key={`b${k}`} x={x} y={1150} size={380 + r2 * 120} seed={k * 3 + 1} haze={0.06} /> :
          r < 0.24 ? <Neem key={`n${k}`} x={x} y={1148} size={280 + r2 * 110} seed={k * 5} haze={0.05} /> :
          r < 0.42 ? <CoconutPalm key={`p${k}`} x={x} y={1152} h={420 + r2 * 160} seed={k * 7} haze={0.05} kind={r2 > 0.8 ? 'toddy' : 'coconut'} /> :
          r < 0.52 ? <BambooClump key={`c${k}`} x={x} y={1150} s={200 + r2 * 80} seed={k * 9} haze={0.05} /> : null,
        )}
        {scatter(scroll, 0.86, 170, 31, 300).map(({k, x, r, r2}) => (r < 0.7 ? <Shrub key={`s${k}`} x={x} y={1196 + r2 * 10} w={70 + r * 90} seed={k * 11} flowers={r2 > 0.45} /> : null))}
        {rowScatter(scroll, HORIZON, BASE_Y, 3, 41, 1200, FAR_EDGE - 4, 70).map((g) => (
          <Tuft key={g.key} x={g.x} y={g.y} h={(16 + g.r * 14) * g.k} seed={Math.round(g.x * 3 + g.y)} dry={g.r2 > 0.6} />
        ))}

        {/* THE TRAIL */}
        <path d={trailPath} fill={`url(#${id}-dirt)`} />
        <g clipPath={`url(#${id}-clip)`}>
          {/* compacted riding line (lighter) + a second faint line on the far side */}
          <path d={`M ${ride.join(' L ')}`} fill="none" stroke="#E4C89E" strokeWidth={26} opacity={0.5} filter={`url(#${id}-soft)`} />
          <path d={`M ${ride.join(' L ')}`} fill="none" stroke="#E4C89E" strokeWidth={14} opacity={0.35} transform="translate(0 -40)" filter={`url(#${id}-soft)`} />
          {/* gentle shade patches */}
          <g filter={`url(#${id}-soft)`}>
            {rowScatter(scroll, HORIZON, BASE_Y, 3, 53, FAR_EDGE + 10, NEAR_EDGE - 6, 380).map((g) => (
              <ellipse key={g.key} cx={f1(g.x)} cy={f1(g.y)} rx={f1((40 + g.r * 60) * g.k)} ry={f1((4 + g.r2 * 5) * g.k)} fill={P3.soilShade} opacity={0.24} />
            ))}
          </g>
          {/* hump shading: lit crest, shaded back face */}
          {bumps.map((b, i) => {
            const x = b.x - scroll;
            const w = b.w ?? 110;
            if (x < -w * 2 || x > W + w * 2) return null;
            return (
              <g key={i} filter={`url(#${id}-soft)`}>
                <ellipse cx={f1(x - w * 0.45)} cy={f1(BASE_Y - 4)} rx={f1(w * 0.5)} ry={60} fill={P3.soilShade} opacity={0.35} />
                <ellipse cx={f1(x + w * 0.2)} cy={f1(BASE_Y - 10)} rx={f1(w * 0.45)} ry={60} fill="#F0D6AE" opacity={0.45} />
              </g>
            );
          })}
          {/* gravel */}
          {rowScatter(scroll, HORIZON, BASE_Y, 16, 61, FAR_EDGE - 4, NEAR_EDGE + 8, 64).map((g) => {
            const r = (0.8 + g.r * 1.5) * g.k;
            return <ellipse key={g.key} cx={f1(g.x)} cy={f1(g.y)} rx={f1(r * 1.5)} ry={f1(r * 0.75)} fill={g.r2 > 0.55 ? P3.gravelDark : P3.gravelLight} opacity={g.r2 > 0.55 ? 0.5 : 0.85} />;
          })}
          {rowScatter(scroll, HORIZON, BASE_Y, 3, 71, FAR_EDGE + 6, NEAR_EDGE - 4, 460).map((g) =>
            Math.abs(g.y - BASE_Y) < 16 ? null : <Stone key={g.key} x={g.x} y={g.y} r={(2.5 + g.r * 3) * g.k} />,
          )}
        </g>
        {/* grassy edges (well-defined path) */}
        {scatter(scroll, 1, 34, 81, 80).map(({k, x, r, r2}) => (
          <Tuft key={`fe${k}`} x={x} y={yOfEdge(x, false) + 3} h={10 + r * 14} seed={k * 3} dry={r2 > 0.62} />
        ))}

        {children}

        {/* near edge tufts drawn over wheels' lower shadow area (short, so they never hide the tyres) */}
        {scatter(scroll, 1.04, 30, 91, 80).map(({k, x, r, r2}) => (
          <Tuft key={`ne${k}`} x={x} y={yOfEdge(x, true) + 4} h={9 + r * 12} seed={k * 5 + 1} dry={r2 > 0.7} />
        ))}
        {/* calm near verge (caption band): a few low tufts + tiny wildflowers */}
        {rowScatter(scroll, HORIZON, BASE_Y, 3, 97, NEAR_EDGE + 24, 1500, 120).map((g) => (
          <Tuft key={g.key} x={g.x} y={g.y} h={(12 + g.r * 12) * g.k} seed={Math.round(g.x + g.y)} dry={g.r2 > 0.7} />
        ))}
        {rowScatter(scroll, HORIZON, BASE_Y, 2, 99, NEAR_EDGE + 30, 1480, 210).map((g) => (
          <circle key={g.key} cx={f1(g.x)} cy={f1(g.y)} r={f1(2.4 * g.k)} fill={g.r2 > 0.5 ? '#FFF4C2' : '#F2C94C'} opacity={0.9} />
        ))}
        {/* lower foreground: a low grassy bund, then harvested paddy (golden stubble) */}
        <rect x={-20} y={1500} width={W + 40} height={H - 1500} fill="#C9AE6C" />
        <rect x={-20} y={1500} width={W + 40} height={H - 1500} fill={`url(#${id}-stub)`} />
        <StubbleField scroll={scroll} horizon={HORIZON} refY={BASE_Y} y0={1528} y1={1935} rows={15} seed={5} />
        <path d={`M -20 1484 Q 540 1476 ${W + 20} 1486 L ${W + 20} 1512 Q 540 1520 -20 1510 Z`} fill="#6E9A44" />
        {rowScatter(scroll, HORIZON, BASE_Y, 2, 107, 1484, 1506, 46).map((g) => (
          <Tuft key={g.key} x={g.x} y={g.y + 6} h={(12 + g.r * 12) * g.k} seed={Math.round(g.x * 2 + g.y)} dry={g.r2 > 0.6} />
        ))}
        {foreground && (
          <g filter={`url(#${id}-fg)`} opacity={0.95}>
            {scatter(scroll, 1.7, 140, 7, 300).map(({k, x, r}) =>
              r < 0.6 ? <Tuft key={k} x={x} y={H + 30} h={130 + r * 130} seed={k * 5 + 200} color="#4E7E34" hi="#86B256" dry={r > 0.45} /> : null,
            )}
            {scatter(scroll, 1.5, 900, 3, 600).map(({k, x, r}) => (r < 0.5 ? <Shrub key={`fs${k}`} x={x} y={H + 60} w={300 + r * 160} seed={k} flowers /> : null))}
          </g>
        )}
      </svg>
    </AbsoluteFill>
  );
};
