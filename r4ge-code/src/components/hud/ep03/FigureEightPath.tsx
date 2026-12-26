import React, {useId} from 'react';
import {AbsoluteFill} from 'remotion';
import {EASE, ramp} from '../../../lib/anim';
import {PLAN, RiderLook} from '../../characters/looks';
import {BikeVariant} from '../../moto/geometry';
import {svgId} from '../metrics';
import {Chevron, ConeTop, E, GazeCone, Tag, VerdictMark, arcTable, popK} from './common';
import {PadSurface, Surface, TopBike, padShadow, poly} from './topdown';

/**
 * DRILL 02, overhead: two cones FAR apart and a WIDE figure-8 around them (vertical for 9:16).
 *
 * variant 'good' (default): the path draws itself (at → at+drawDur) with direction chevrons; from
 *   rideAt the bike follows it at walking pace, slowing into each end of the 8 (slow before the
 *   turn), with a green GAZE CONE from the rider to a point well AHEAD on the path (look through
 *   the turn). The ridden part of the path turns green. ✓ at markAt.
 * variant 'fixation': same 8 (dashed, faint = the intended line). From fixAt the gaze swings onto
 *   the lower cone (red) and the bike's line bends toward it; it nudges the soft cone over at
 *   hitAt (walking pace; the cone tips and slides a little) and stops. ✗ at markAt (default hitAt+6).
 * Optional `label` tag at the top of the pad from labelAt (e.g. "LOOK THROUGH THE TURN").
 * Panel 936×1000 at (x, y) = (72, 270) → ends y 1270. Path: centre (468, 500), lobes ±400 tall,
 * ±340 wide; cones at (468, 249) and (468, 751) (FIG8.cones).
 */
const PW = 936;
const PH = 1000;
const CX = 468;
const CY = 500;
const A = 340;
const B = 405;
export const FIG8 = {w: PW, h: PH, cones: [[CX, CY - 0.62 * B], [CX, CY + 0.62 * B]] as [number, number][]};

const lemn = (u: number): [number, number] => {
  const th = u * Math.PI * 2;
  return [CX + A * Math.sin(2 * th), CY - B * Math.sin(th)];
};
const TABLE = arcTable(lemn, 600);
/** time-warp: slower at the two ends of the 8, quicker through the crossover */
const warp = (u: number) => u + (0.22 / (4 * Math.PI)) * Math.sin(4 * Math.PI * u);

export const FigureEightPath: React.FC<{
  frame: number;
  variant?: 'good' | 'fixation';
  at?: number;
  drawDur?: number;
  rideAt?: number;
  lapDur?: number;
  fixAt?: number;
  hitAt?: number;
  markAt?: number;
  exitAt?: number;
  label?: string;
  labelAt?: number;
  surface?: Surface;
  bike?: {variant: BikeVariant; livery?: string; look: RiderLook | null};
  x?: number;
  y?: number;
  scale?: number;
}> = ({
  frame: f,
  variant = 'good',
  at = 0,
  drawDur = 36,
  rideAt,
  lapDur = 200,
  fixAt,
  hitAt,
  markAt,
  exitAt,
  label,
  labelAt,
  surface = 'paved',
  bike = {variant: 'classic', livery: 'halcyon-green', look: PLAN},
  x = 72,
  y = 270,
  scale = 1,
}) => {
  const uid = svgId(useId(), 'f8');
  if (f < at) return null;
  const out = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 9, EASE.in);
  if (out >= 1) return null;
  const fix = variant === 'fixation';
  const inK = ramp(f, at, at + 10, EASE.out);
  const drawK = fix ? 1 : ramp(f, at + 4, at + 4 + drawDur, EASE.inOut);
  const rAt = rideAt ?? at + drawDur + 8;
  const fAt = fixAt ?? rAt + Math.round(lapDur * 0.32);
  const hAt = hitAt ?? fAt + 40;
  const mAt = markAt ?? (fix ? hAt + 6 : rAt + lapDur + 4);
  const START = fix ? 0.62 : 0; // fixation demo starts on the upper-left leg, heading for the lower lobe
  const sAt = (fr: number) => {
    const u = Math.max(0, (fr - rAt) / lapDur);
    return START + warp(u);
  };
  const lowerCone = FIG8.cones[1];

  // bike position (with the fixation bend)
  const pos = (fr: number) => {
    const p = TABLE.at(sAt(Math.min(fr, fix ? fAt : 1e9)) % 1);
    if (!fix || fr <= fAt) return {x: p.x, y: p.y};
    // after fixAt: the bike is pulled off the line toward the cone it stares at
    const p0 = TABLE.at(sAt(fAt) % 1);
    const w = ramp(fr, fAt, hAt, EASE.inOut);
    const dirx = lowerCone[0] - p0.x;
    const diry = lowerCone[1] - p0.y;
    const L = Math.hypot(dirx, diry) || 1;
    const target = {x: lowerCone[0] - (dirx / L) * 104, y: lowerCone[1] - (diry / L) * 104};
    // curved approach: blend the path continuation with the straight pull to the target
    const pc = TABLE.at(sAt(fAt + (fr - fAt) * 0.6) % 1);
    const mix = w * w;
    const bx = pc.x + (target.x - pc.x) * Math.min(1, w * 1.25);
    const by = pc.y + (target.y - pc.y) * Math.min(1, w * 1.25);
    return {x: bx + (target.x - bx) * mix, y: by + (target.y - by) * mix};
  };
  const cur = pos(Math.min(f, fix ? hAt : rAt + lapDur));
  const prev = pos(Math.min(f, fix ? hAt : rAt + lapDur) - 1.5);
  let heading = (Math.atan2(cur.x - prev.x, -(cur.y - prev.y)) * 180) / Math.PI;
  if (f < rAt + 2) heading = TABLE.at(START).heading;
  if (fix && f >= hAt) {
    const a = pos(hAt - 2);
    heading = (Math.atan2(cur.x - a.x, -(cur.y - a.y)) * 180) / Math.PI;
  }

  // ridden trace
  const tEnd = Math.min(f, fix ? hAt : rAt + lapDur);
  const trace: [number, number][] = [];
  for (let fr = rAt; fr <= tEnd; fr += 2) {
    const p = pos(fr);
    trace.push([p.x, p.y]);
  }
  // gaze
  const gazeK = ramp(f, rAt - 6, rAt + 4, EASE.out);
  const head = {x: cur.x + Math.sin((heading * Math.PI) / 180) * 18, y: cur.y - Math.cos((heading * Math.PI) / 180) * 18};
  const ahead = TABLE.at((sAt(Math.min(f, rAt + lapDur)) + 0.1) % 1);
  const lockK = fix ? ramp(f, fAt - 6, fAt + 6, EASE.inOut) : 0;
  const tgt = {x: ahead.x + (lowerCone[0] - ahead.x) * lockK, y: ahead.y + (lowerCone[1] - ahead.y) * lockK};
  const gHead = (Math.atan2(tgt.x - head.x, -(tgt.y - head.y)) * 180) / Math.PI;
  const gLen = Math.max(170, Math.min(340, Math.hypot(tgt.x - head.x, tgt.y - head.y)));
  const gazeCol = lockK > 0.5 ? E.bad : E.good;

  // knocked cone
  const hitK = fix ? ramp(f, hAt, hAt + 10, EASE.out) : 0;
  const kn = {x: lowerCone[0] + Math.sin((heading * Math.PI) / 180) * 26 * hitK, y: lowerCone[1] - Math.cos((heading * Math.PI) / 180) * 26 * hitK};

  // chevrons along the path
  const chevrons = Array.from({length: 12}, (_, i) => (i + 0.5) / 12);
  const pathD = TABLE.d(0, 1, 2) + 'Z';

  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 1 - out}}>
      <div style={{position: 'absolute', left: x, top: y, width: PW, height: PH, transformOrigin: '0 0', transform: `translateY(${((1 - inK) * 40).toFixed(1)}px) scale(${scale})`, opacity: inK}}>
        <div style={{position: 'absolute', inset: 0, ...padShadow}} />
        <svg width={PW} height={PH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <PadSurface w={PW} h={PH} surface={surface} seed={13} />
          {/* intended path */}
          {fix ? (
            <path d={pathD} fill="none" stroke="#F2F0EA" strokeWidth={6} strokeDasharray="14 14" opacity={0.55} />
          ) : (
            <>
              <path d={TABLE.d(0, drawK, 2)} fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
              <path d={TABLE.d(0, drawK, 2)} fill="none" stroke="#F2F0EA" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
            </>
          )}
          {/* ridden part */}
          {trace.length > 1 ? (
            <>
              {fix ? <path d={poly(trace)} fill="none" stroke="rgba(0,0,0,0.45)" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" /> : null}
              <path d={poly(trace)} fill="none" stroke={fix && f > fAt ? E.bad : E.good} strokeWidth={fix ? 9 : 14} strokeLinecap="round" strokeLinejoin="round" />
            </>
          ) : null}
          {!fix &&
            chevrons.map((c, i) =>
              c <= drawK ? <Chevron key={i} {...TABLE.at(c)} s={1.5 * popK(f, at + 4 + c * drawDur, 7)} color={E.ink} /> : null,
            )}
          {/* cones */}
          <ConeTop x={FIG8.cones[0][0]} y={FIG8.cones[0][1]} s={1.7} />
          <ConeTop x={kn.x} y={kn.y} s={1.7} rot={hitK > 0 ? heading - 90 + 90 * (1 - hitK) : 0} fallen={hitK > 0.4 ? 1 : 0} />
          {/* gaze + bike */}
          <TopBike x={cur.x} y={cur.y} heading={heading} s={0.95} variant={bike.variant} livery={bike.livery} look={bike.look} frame={f} brakeLight={fix && f >= hAt - 8} />
          <GazeCone x={head.x} y={head.y} heading={gHead} L={gLen} half={15} color={gazeCol} k={gazeK} id={uid + 'g'} />
          {hitK > 0 ? (
            <g opacity={1 - ramp(f, hAt + 8, hAt + 18)}>
              {[0, 1, 2, 3, 4].map((i) => {
                const a = (i / 5) * Math.PI * 2 + 0.4;
                const r0 = 50 + hitK * 10;
                const r1 = 70 + hitK * 18;
                return <line key={i} x1={lowerCone[0] + Math.cos(a) * r0} y1={lowerCone[1] + Math.sin(a) * r0} x2={lowerCone[0] + Math.cos(a) * r1} y2={lowerCone[1] + Math.sin(a) * r1} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />;
              })}
            </g>
          ) : null}
          <VerdictMark x={PW - 70} y={70} r={42} kind={fix ? 'bad' : 'good'} k={popK(f, mAt, 10)} />
        </svg>
        {label ? <Tag text={label} x={PW / 2} y={56} size={32} rc="fig8-label" k={ramp(f, labelAt ?? rAt, (labelAt ?? rAt) + 8, EASE.out)} bg={fix ? E.bad : E.good} /> : null}
      </div>
    </AbsoluteFill>
  );
};
