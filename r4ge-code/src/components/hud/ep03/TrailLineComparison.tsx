import React, {useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {EASE, ramp} from '../../../lib/anim';
import {PLAN, RiderLook} from '../../characters/looks';
import {BikeVariant} from '../../moto/geometry';
import {fitSize, svgId} from '../metrics';
import {CARD_SHADOW, Callout, E, GazeCone, HEAD, LABEL, Speckle, VerdictMark, arcTable, drawOn, popK, rnd} from './common';
import {TopBike, padShadow, poly} from './topdown';

/**
 * READ THE TERRAIN, overhead: an easy dry dirt trail between its edges (grass + bushes outside).
 * Inside the trail: a cluster of LOOSE ROCKS (lower left) and a DEEP RUT (upper right). Both lines
 * stay INSIDE the trail edges:
 *   RED line   straight through the rocks and down the rut (✗)
 *   GREEN line on the firmer, clearer ground, weaving around both (✓)
 * The rider waits at the trail mouth; the ATTENTION CONE sweeps far ahead (scan), then commits to
 * the green line; the bike then rides it slowly.
 *
 * Beats (LOCAL frames): at = panel; scanAt (default at+10) cone sweeps for 40 f; hazardsAt
 * (default scanAt+8) hazard callouts (optional, `hazardLabels`); redAt (default scanAt+24) red
 * line draws + ✗; greenAt (default redAt+24) green line draws + ✓; pickAt (default greenAt+12)
 * cone locks onto green; rideAt (default pickAt+12) bike rides the green line for rideDur (150 f).
 * insetAt (optional): panel dims, inset card "NO GOOD LINE?" / "TURN BACK." with a U-turn arrow.
 * exitAt fades. Panel 936×1000 at (72, 270) → ends 1270.
 */
const PW = 936;
const PH = 1000;
const HW = 236; // trail half width
const cxAt = (y: number) => 468 + 92 * Math.sin(Math.PI * (y / PH) * 1.35 + 0.35);
const P = (y: number, u: number): [number, number] => [cxAt(y) + u * HW, y];

// hazard placement (trail coords: y, u)
const ROCKS = {y0: 560, y1: 720, u0: -0.78, u1: -0.12};
const RUT = {y0: 250, y1: 520, u: 0.38};

const smooth = (a: number, b: number, t: number) => a + (b - a) * (t * t * (3 - 2 * t));
/** lateral offset of the RED line at y */
const redU = (y: number) => (y > 620 ? smooth(-0.3, -0.45, (900 - y) / 280) : y > 470 ? smooth(-0.45, RUT.u, (620 - y) / 150) : RUT.u);
/** lateral offset of the GREEN line at y */
const greenU = (y: number) => (y > 600 ? smooth(0.12, 0.5, Math.min(1, (900 - y) / 200)) : y > 330 ? smooth(0.5, -0.42, (600 - y) / 270) : smooth(-0.42, -0.25, (330 - y) / 230));

const RED = arcTable((s) => {
  const y = 900 - s * 800;
  return P(y, redU(y));
}, 300);
const GREEN = arcTable((s) => {
  const y = 900 - s * 800;
  return P(y, greenU(y));
}, 300);

export const TrailLineComparison: React.FC<{
  frame: number;
  at?: number;
  scanAt?: number;
  hazardsAt?: number;
  redAt?: number;
  greenAt?: number;
  pickAt?: number;
  rideAt?: number;
  rideDur?: number;
  insetAt?: number;
  exitAt?: number;
  hazardLabels?: boolean;
  bike?: {variant: BikeVariant; livery?: string; look: RiderLook | null};
  x?: number;
  y?: number;
  scale?: number;
}> = ({
  frame: f,
  at = 0,
  scanAt,
  hazardsAt,
  redAt,
  greenAt,
  pickAt,
  rideAt,
  rideDur = 150,
  insetAt,
  exitAt,
  hazardLabels = true,
  bike = {variant: 'classic', livery: 'halcyon-green', look: PLAN},
  x = 72,
  y = 270,
  scale = 1,
}) => {
  const uid = svgId(useId(), 'trl');
  if (f < at) return null;
  const out = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 9, EASE.in);
  if (out >= 1) return null;
  const inK = ramp(f, at, at + 10, EASE.out);
  const scAt = scanAt ?? at + 10;
  const hzAt = hazardsAt ?? scAt + 8;
  const rdAt = redAt ?? scAt + 24;
  const grAt = greenAt ?? rdAt + 24;
  const pkAt = pickAt ?? grAt + 12;
  const riAt = rideAt ?? pkAt + 12;
  const redK = ramp(f, rdAt, rdAt + 20, EASE.inOut);
  const greenK = ramp(f, grAt, grAt + 20, EASE.inOut);
  const pickK = ramp(f, pkAt, pkAt + 10, EASE.inOut);
  const redDim = 1 - 0.55 * pickK;
  const insetK = insetAt === undefined ? 0 : ramp(f, insetAt, insetAt + 10, EASE.out);

  // trail polygon
  const left: [number, number][] = [];
  const right: [number, number][] = [];
  for (let yy = -20; yy <= PH + 20; yy += 20) {
    left.push(P(yy, -1));
    right.push(P(yy, 1));
  }
  const trailD = poly([...left, ...right.reverse()]) + 'Z';

  // bike on the green line
  const rideU = ramp(f, riAt, riAt + rideDur, EASE.inOut) * 0.92;
  const start = {x: GREEN.at(0).x, y: GREEN.at(0).y, heading: GREEN.at(0).heading};
  const b = f >= riAt ? GREEN.at(rideU) : start;
  const head = {x: b.x + Math.sin((b.heading * Math.PI) / 180) * 20, y: b.y - Math.cos((b.heading * Math.PI) / 180) * 20};
  // attention cone: sweep (scan) -> commit to a point well ahead on the green line
  const scanK = ramp(f, scAt, scAt + 6, EASE.out);
  const sweep = 34 * Math.sin(((f - scAt) / 40) * Math.PI * 2);
  const aheadPt = GREEN.at(Math.min(1, rideU + 0.3));
  const toGreen = (Math.atan2(aheadPt.x - head.x, -(aheadPt.y - head.y)) * 180) / Math.PI;
  const scanHeading = b.heading + sweep;
  const gH = scanHeading + (toGreen - scanHeading) * pickK;
  const gL = 300 + 60 * (1 - pickK);
  const gCol = pickK > 0.5 ? E.good : E.paper;

  // bushes along the edges (deterministic)
  const bushes = Array.from({length: 26}, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const yy = 20 + (i >> 1) * 80 + rnd(i * 3.1) * 40;
    const off = 1.16 + rnd(i * 5.7) * 0.55;
    const p = P(yy, side * off);
    return {x: p[0], y: p[1], r: 24 + rnd(i * 2.3) * 22};
  });

  const rocks = Array.from({length: 40}, (_, i) => {
    const yy = ROCKS.y0 + rnd(i * 1.7 + 3) * (ROCKS.y1 - ROCKS.y0);
    const u = ROCKS.u0 + rnd(i * 2.9 + 1) * (ROCKS.u1 - ROCKS.u0);
    const p = P(yy, u);
    return {x: p[0], y: p[1], r: 8 + rnd(i * 4.1) * 14, rot: rnd(i * 6.3) * 180};
  });
  const rutPts: [number, number][] = [];
  for (let yy = RUT.y0; yy <= RUT.y1; yy += 10) rutPts.push(P(yy, RUT.u + 0.06 * Math.sin(yy / 40)));
  const rutD = poly(rutPts);
  const rockAnchor = P(640, -0.45);
  const rutAnchor = P(400, RUT.u);

  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 1 - out}}>
      <div style={{position: 'absolute', left: x, top: y, width: PW, height: PH, transformOrigin: '0 0', transform: `translateY(${((1 - inK) * 40).toFixed(1)}px) scale(${scale})`, opacity: inK}}>
        <div style={{position: 'absolute', inset: 0, ...padShadow}} />
        <svg width={PW} height={PH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - 0.45 * insetK}}>
          <defs>
            <clipPath id={uid + 'c'}>
              <rect width={PW} height={PH} rx={30} />
            </clipPath>
            <clipPath id={uid + 't'}>
              <path d={trailD} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${uid}c)`}>
            {/* vegetation */}
            <rect width={PW} height={PH} fill={E.grass} />
            <Speckle x={0} y={0} w={PW} h={PH} n={260} seed={51} colors={[E.grassDark, '#5E9C4A', '#467D37']} rMin={2.5} rMax={6} />
            {/* trail */}
            <path d={trailD} fill={E.soil} />
            <g clipPath={`url(#${uid}t)`}>
              <Speckle x={0} y={0} w={PW} h={PH} n={240} seed={52} colors={[E.soilShade, E.soilLight, '#B58A5C']} rMin={1.5} rMax={4} />
              {/* firmer, packed ground along the good line */}
              <path d={GREEN.d(0, 1, 3)} stroke={E.soilLight} strokeWidth={110} fill="none" strokeLinecap="round" opacity={0.55} />
              {/* deep rut */}
              <path d={rutD} stroke="#6E4E2E" strokeWidth={46} fill="none" strokeLinecap="round" />
              <path d={rutD} stroke="#4E3520" strokeWidth={26} fill="none" strokeLinecap="round" />
              <path d={rutD} stroke="#8A6744" strokeWidth={4} fill="none" strokeLinecap="round" transform="translate(-14 0)" opacity={0.8} />
              {/* loose rocks */}
              {rocks.map((r, i) => (
                <g key={i} transform={`translate(${r.x.toFixed(1)} ${r.y.toFixed(1)}) rotate(${r.rot.toFixed(0)})`}>
                  <ellipse cx={2} cy={3} rx={r.r * 1.15} ry={r.r * 0.85} fill="rgba(0,0,0,0.28)" />
                  <ellipse rx={r.r * 1.15} ry={r.r * 0.85} fill={i % 3 ? E.rock : E.rockLight} stroke={E.rockDark} strokeWidth={2} />
                  <ellipse cx={-r.r * 0.3} cy={-r.r * 0.25} rx={r.r * 0.4} ry={r.r * 0.25} fill="#D9D5CC" opacity={0.6} />
                </g>
              ))}
            </g>
            {/* trail edges */}
            <path d={poly(left)} fill="none" stroke={E.grassShade} strokeWidth={6} opacity={0.5} />
            <path d={poly([...right].reverse())} fill="none" stroke={E.grassShade} strokeWidth={6} opacity={0.5} />
            {bushes.map((bu, i) => (
              <g key={i}>
                <circle cx={bu.x + 4} cy={bu.y + 6} r={bu.r} fill="rgba(0,0,0,0.25)" />
                <circle cx={bu.x} cy={bu.y} r={bu.r} fill={E.grassDark} />
                <circle cx={bu.x - bu.r * 0.3} cy={bu.y - bu.r * 0.3} r={bu.r * 0.55} fill="#3E7536" />
              </g>
            ))}
          </g>
          {/* lines */}
          <g opacity={redDim}>
            <path d={RED.d(0, redK, 3)} fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
            <path d={RED.d(0, redK, 3)} fill="none" stroke={E.bad} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <path d={GREEN.d(0, greenK, 3)} fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
          <path d={GREEN.d(0, greenK, 3)} fill="none" stroke={E.good} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
          <VerdictMark x={RED.at(1).x} y={RED.at(1).y - 10} r={34} kind="bad" k={popK(f, rdAt + 18, 10) * (redK > 0 ? 1 : 0)} />
          <VerdictMark x={GREEN.at(1).x} y={GREEN.at(1).y - 10} r={34} kind="good" k={popK(f, grAt + 18, 10)} />
          {/* rider + attention cone */}
          <TopBike x={b.x} y={b.y} heading={b.heading} s={0.8} variant={bike.variant} livery={bike.livery} look={bike.look} frame={f} />
          <g clipPath={`url(#${uid}c)`}>
            <GazeCone x={head.x} y={head.y} heading={gH} L={gL} half={17} color={gCol} k={scanK} id={uid + 'g'} />
          </g>
        </svg>
        {hazardLabels ? (
          <div style={{position: 'absolute', left: 0, top: 0, opacity: 1 - 0.45 * insetK}}>
            <Callout frame={f} at={hzAt} anchor={rockAnchor} label={[110, 820]} text="LOOSE ROCKS" kind="bad" size={30} side="right" rc="trail-rocks" dim={redDim > 0.6 ? 1 : 0.75} />
            <Callout frame={f} at={hzAt + 8} anchor={rutAnchor} label={[560, 190]} text="DEEP RUT" kind="bad" size={30} side="right" rc="trail-rut" dim={redDim > 0.6 ? 1 : 0.75} />
          </div>
        ) : null}
        {insetK > 0 ? (
          <div
            style={{
              position: 'absolute',
              left: PW / 2 - 350,
              top: PH / 2 - 200,
              width: 700,
              height: 400,
              background: E.charcoal,
              borderRadius: 30,
              boxShadow: CARD_SHADOW,
              opacity: insetK,
              transform: `scale(${(0.9 + 0.1 * insetK).toFixed(3)})`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width={130} height={130} viewBox="0 0 150 170" style={{flex: 'none'}}>
              <path d="M40 160 L40 70 A35 35 0 0 1 110 70 L110 120" fill="none" stroke={E.paper} strokeWidth={22} strokeLinecap="round" {...drawOn(ramp(f, (insetAt ?? 0) + 4, (insetAt ?? 0) + 18, EASE.out))} />
              <path d="M84 104 L110 136 L136 104" fill="none" stroke={E.paper} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" opacity={ramp(f, (insetAt ?? 0) + 14, (insetAt ?? 0) + 18)} />
            </svg>
            <div data-rc="trail-inset-q" style={{...LABEL, fontWeight: 900, fontSize: 34, color: E.muted, letterSpacing: '0.08em', marginTop: 22}}>
              NO GOOD LINE?
            </div>
            <div data-rc="trail-inset-a" style={{...HEAD, fontSize: fitSize('TURN BACK.', 'headline', 600, 92, -0.01), color: E.paper, marginTop: 16}}>
              TURN BACK.
            </div>
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
