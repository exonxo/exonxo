import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BIKE, Motorcycle, type BikeVariant} from '../../../components/moto';
import {Officer, type OfficerProps} from '../../../components/characters/Officer';
import {RiderFront} from '../../../components/characters/RiderFront';
import {INTERCOM_C} from '../../../components/characters/v3/HelmetFrontV3';
import {CAP, CLASSIC_GUY, R15_GUY} from './looks';
import {Facades, Sky} from './stage/facades';
import {Barricade, Cone, SideStand, Table, Umbrella} from './stage/props';
import {RoadNear, Street, StreetLife, sc} from './stage/street';

/**
 * THE CHECKPOINT STAGE: one Kolkata avenue by clear day with the traffic checkpoint and the four people, for scenes
 * argue, the end of earlier, back and roast. The people stand at MARKS; `shot` is the camera. THE INTERFACE IS FIXED
 * (three people build on it).
 *
 * Eye-level camera (horizon at y 712 = the height of their helmets), so everything on the ground at y is drawn at
 * sc(y) px per cm. Four depths: sky, house fronts, street, checkpoint. When the shot moves or closes in, the far
 * depths move less and go softly out of focus. R15 Guy's bike stands in front of him and the officer: they argue across it.
 */
type RiderP = Omit<React.ComponentProps<typeof RiderFront>, 'look' | 'frame'>;
export type RiderCast = Partial<RiderP> & {x?: number; y?: number; hide?: boolean};
export type OfficerCast = Partial<Omit<OfficerProps, 'frame'>> & {x?: number; y?: number; hide?: boolean};
export type StageCast = {officer?: OfficerCast; r15?: RiderCast; classic?: RiderCast; captain?: RiderCast};
/** The stage point (1080×1920 space at zoom 1) that sits in the middle of the frame, and the zoom. {x: 540, y: 960, z: 1} = the wide shot. */
export type Shot = {x: number; y: number; z: number; rot?: number};
export const WIDE: Shot = {x: 540, y: 960, z: 1};
/** Feet positions (px) and size (px per cm) in the wide shot. The officer and R15 Guy face each other across the parked R15. */
export const MARKS = {
  officer: {x: 200, y: 1290, s: 3.3},
  r15: {x: 590, y: 1290, s: 3.3},
  classic: {x: 785, y: 1255, s: 3.1},
  captain: {x: 968, y: 1255, s: 3.1},
} as const;
/** Height of the middle of each head above the ground, cm (R15 Guy and Classic Guy are the short ones). */
export const HEAD_CM = {officer: 161, r15: 138, classic: 136, captain: 160} as const;
/** Close-ups that keep the head at about y 620 of the frame, clear of the captions. */
export const headShot = (who: keyof typeof MARKS, z = 2.6): Shot => ({x: MARKS[who].x, y: MARKS[who].y - HEAD_CM[who] * MARKS[who].s + 340 / z, z});
export const mixShot = (a: Shot, b: Shot, k: number): Shot => ({x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z * (b.z / a.z) ** k, rot: (a.rot ?? 0) + ((b.rot ?? 0) - (a.rot ?? 0)) * k});

/** the soft shadow a person throws to the lower left (the sun is up on the right) */
const Shade: React.FC = () => <g fill="#1E1812"><ellipse cx={-15} cy={2} rx={38} ry={4.6} opacity={0.13} /><ellipse cx={-6} cy={1} rx={25} ry={3} opacity={0.16} /></g>;
const Who: React.FC<{m: {x: number; y: number; s: number}; c?: {x?: number; y?: number; hide?: boolean}; children: React.ReactNode}> = ({m, c, children}) =>
  c?.hide ? null : <g transform={`translate(${c?.x ?? m.x} ${c?.y ?? m.y}) scale(${m.s})`}><Shade />{children}</g>;

/** a thing standing on the ground at stage point (x, y), at the size the camera gives it there */
const At: React.FC<{x: number; y: number; flip?: boolean; children: React.ReactNode}> = ({x, y, flip, children}) => <g transform={`translate(${x} ${y}) scale(${flip ? -sc(y) : sc(y)} ${sc(y)})`}>{children}</g>;
/** a bike on its side stand, facing right, its middle at x */
const Parked: React.FC<{x: number; y: number; variant: BikeVariant; livery?: string}> = React.memo(({x, y, variant, livery}) => (
  <At x={x - (BIKE[variant].wheelbase / 2) * sc(y)} y={y}><SideStand /><Motorcycle variant={variant} livery={livery} frame={0} bob={0} speed={0} headlight={false} /></At>
));
Parked.displayName = 'Parked';

/** the checkpoint behind the people: umbrella and table, two barricades, the two other bikes */
const Behind: React.FC = React.memo(() => (
  <g>
    <At x={-250} y={1060}><Barricade id="e12b0" /></At>
    <At x={412} y={1118}><Barricade id="e12b1" w={176} /></At>
    <At x={830} y={1048}><Barricade id="e12b2" /></At>
    <At x={1330} y={1090}><Cone /></At>
    <At x={668} y={1096}><Cone /></At>
    <Parked x={1080} y={1136} variant="ronin" />
    <Parked x={790} y={1178} variant="classic" livery="halcyon-green" />
    {/* a thin veil of light between them and the people */}
    <defs><linearGradient id="e12-veil" x1={0} y1={0} x2={0} y2={1}><stop offset={0} stopColor="#EFE6D6" stopOpacity={0} /><stop offset={0.3} stopColor="#EFE6D6" stopOpacity={0.24} /><stop offset={0.75} stopColor="#EFE6D6" stopOpacity={0.16} /><stop offset={1} stopColor="#EFE6D6" stopOpacity={0} /></linearGradient></defs>
    <rect x={-900} y={740} width={2900} height={560} fill="url(#e12-veil)" />
  </g>
));
Behind.displayName = 'Behind';

/** where R15 Guy's bike stands, in front of him and the officer */
const R15_SPOT = {x: 394, y: 1326} as const;

const Layer: React.FC<{shot: Shot; p: number; blur?: number; children: React.ReactNode}> = ({shot, p, blur = 0, children}) => (
  // drawn 40 px past every edge, so that the blur never fades the edge of the frame
  <svg viewBox="-40 -40 1160 2000" width={1160} height={2000} style={{position: 'absolute', left: -40, top: -40, filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : undefined}}>
    <g transform={`translate(540 960) rotate(${((shot.rot ?? 0) * p).toFixed(3)}) scale(${(shot.z ** p).toFixed(4)}) translate(${(-540 - (shot.x - 540) * p).toFixed(2)} ${(-960 - (shot.y - 960) * p).toFixed(2)})`}>{children}</g>
  </svg>
);

/**
 * The freeze: a second, coloured copy of R15 Guy of which only the intercom shows. The unit is the group that holds
 * the lit lamp (HelmetFrontV3 `IntercomFront`), so it is found by the lamp's colour; its glow follows its outline.
 */
const UNIT = `.e12-unit g:has(> g > circle[fill="${INTERCOM_C.on}"])`;
const UNIT_CSS = `.e12-unit * {visibility: hidden} ${UNIT}, ${UNIT} * {visibility: visible}`;

/**
 * `grey` 0..1 = everything loses its colour except R15 Guy's intercom (the freeze at the end of scene 1).
 * `children` are drawn in stage space over the cast (and over R15 Guy's bike). `bike={false}` leaves his bike out.
 */
export const Stage: React.FC<{frame: number; shot?: Shot; cast?: StageCast; grey?: number; bike?: boolean; children?: React.ReactNode}> = ({frame, shot = WIDE, cast = {}, grey = 0, bike = true, children}) => {
  const {officer, r15, classic, captain} = cast;
  const soft = Math.max(0, Math.min(1, (shot.z - 1.15) / 1.1));
  return (
    <AbsoluteFill style={{background: '#C9D8DE', overflow: 'hidden'}}>
      <AbsoluteFill style={{filter: grey ? `grayscale(${grey})` : undefined}}>
        <Layer shot={shot} p={0.3} blur={soft * 2}><Sky /></Layer>
        <Layer shot={shot} p={0.8} blur={soft * 5}><Facades /></Layer>
        <Layer shot={shot} p={0.88} blur={soft * 3.6}><Street /><StreetLife frame={frame} /></Layer>
        <Layer shot={shot} p={0.97} blur={soft * 1.8}>
          <RoadNear /><Behind />
          <At x={36} y={1142}><Umbrella sway={0.5 * Math.sin(frame / 38)} /></At>
          <At x={-6} y={1168}><Table /></At>
        </Layer>
        <Layer shot={shot} p={1}>
          <Who m={MARKS.captain} c={captain}><RiderFront pose="idle" {...captain} look={CAP} frame={frame} /></Who>
          <Who m={MARKS.classic} c={classic}><RiderFront pose="idle" {...classic} look={CLASSIC_GUY} frame={frame} /></Who>
          <Who m={MARKS.officer} c={officer}><Officer pose="stand" {...officer} frame={frame} /></Who>
          <Who m={MARKS.r15} c={r15}><RiderFront pose="idle" {...r15} look={R15_GUY} frame={frame} /></Who>
          {bike && <Parked x={R15_SPOT.x} y={R15_SPOT.y} variant="r15" />}
          <At x={-24} y={1404}><Cone /></At>
          <At x={1172} y={1420}><Cone /></At>
          {children}
        </Layer>
        {/* warm sun from the upper right */}
        <AbsoluteFill style={{background: 'linear-gradient(215deg, rgba(255,226,166,0.26) 0%, rgba(255,226,166,0.06) 42%, rgba(255,226,166,0) 60%)'}} />
      </AbsoluteFill>
      {grey > 0 && !r15?.hide && (
        <AbsoluteFill style={{opacity: Math.min(1, grey * 1.6), filter: `drop-shadow(0 0 ${(5 * shot.z * grey).toFixed(1)}px ${INTERCOM_C.on}) drop-shadow(0 0 ${(12 * shot.z * grey).toFixed(1)}px ${INTERCOM_C.on})`}}>
          <style>{UNIT_CSS}</style>
          <Layer shot={shot} p={1}><g className="e12-unit" transform={`translate(${r15?.x ?? MARKS.r15.x} ${r15?.y ?? MARKS.r15.y}) scale(${MARKS.r15.s})`}><RiderFront pose="idle" {...r15} look={R15_GUY} frame={frame} /></g></Layer>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
