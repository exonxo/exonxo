import React from 'react';
import {PriyaRearBackArt, PriyaRearGear} from './Ep09PriyaRear';
import {Mood, RiderLook} from '../looks';
import {CONTOUR, DETAIL, INK} from '../parts/ink';
import {lightOf, mix} from '../parts/color';
import {EXTRA_COLORS} from '../parts/extras';
import {lookSeed, moodDelta} from './acting';
import {rideIdle} from './build';
import {HelmetX} from '../parts/HelmetX';
import {gearOf} from './gear';
import {Flecks, MICRO, Stitch, V3C, Zip, coolShadow, has, stitchOf, warmRim} from './kit';
import {INTERCOM_C, intercomOf} from '../v3/HelmetFrontV3';

/**
 * ART-V3 rear view (RiderRear): per-character BUILD, back-of-jacket art and worn gear.
 *
 * The back art is authored in the STANDARD back frame of RiderRear: x = cm across the back (viewer's
 * right = +), y = the legacy world height (hem −97 … yoke −137 … collar −147). RiderRear supplies the
 * matrix, so the art follows the build (torso height), the R15 tuck and the camera.
 */
export type RearBuild = {
  /** shoulder half-width, waist half-width multipliers */
  sK: number;
  wK: number;
  /** torso height multiplier (about the hip) */
  tk: number;
  limb: number;
  pad: number;
  belly: number;
  /** head: extra height (cm, + = up), forward shift (cm), tilt (deg) */
  headUp: number;
  headFwd: number;
  headTilt: number;
  /** shoulders: both up (+cm), left lower than right (cm), rounded forward (cm) */
  shrug: number;
  drop: number;
  round: number;
  /** knees out (+cm) / gripping the tank (−) and elbows out 0..1 */
  kneeOut: number;
  elbowOut: number;
  /** leaning back on the seat, cm the shoulders come toward the camera */
  back: number;
};

const ID: RearBuild = {sK: 1, wK: 1, tk: 1, limb: 1, pad: 1, belly: 0, headUp: 0, headFwd: 0, headTilt: 0, shrug: 0, drop: 0, round: 0, kneeOut: 0, elbowOut: 0, back: 0};

const REAR_POSTURE: Record<string, Partial<RearBuild>> = {
  captain: {},
  plan: {shrug: 1.2, kneeOut: -2.2, elbowOut: -0.5},
  creator: {headFwd: 3, kneeOut: 0.5},
  latif: {shrug: -2.4, drop: 2.2, round: 3, headUp: -6.5, headFwd: 4, headTilt: -7},
  chaprii: {kneeOut: 5.5, elbowOut: 1, headUp: -1.5},
  nomad: {back: 5, drop: -1.4, kneeOut: 2.5, elbowOut: 0.3, headUp: 0.6},
  hunter: {shrug: 1.8, round: 1, headFwd: 2, kneeOut: -1.6, elbowOut: -0.3},
  priya: {kneeOut: -1.4, elbowOut: -0.2, headUp: 0.6}, // Ep09: tidy, knees on the tank, head up
};

export const rearBuild = (look: RiderLook, mood?: Mood): RearBuild => {
  const b = look.traits?.build;
  if (!b) return ID;
  const md = moodDelta(look, mood);
  const p = {...ID, ...(REAR_POSTURE[look.id] ?? {})};
  const belly = b.belly ?? 0;
  return {
    ...p,
    sK: b.shoulders,
    wK: (b.waist ?? 1) * (1 + belly * 0.1),
    tk: b.height * b.torso,
    limb: b.limbs ?? 1,
    pad: 1 + (b.shoulders - 1) * 1.1,
    belly,
    headUp: p.headUp + (b.neck ?? 0) * 0.8 - md.nod * 0.25 - md.slump * 3,
    headTilt: p.headTilt,
    shrug: p.shrug + md.shrug * 0.9,
  };
};

/** Rear-view idle: helmet turn / tilt the character adds by itself (pure function of frame). */
export const rearIdle = (look: RiderLook, frame: number, mood?: Mood) => {
  const i = rideIdle(look, frame, 1, mood);
  return {turn: i.turn, tilt: i.nod * 0.35 + i.lean * 0.6, bob: i.bob};
};

type ArtProps = {look: RiderLook; frame: number; hwS: number; hwW: number; dust?: number};
const S = {strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/** Inside the jacket outline (clipped by RiderRear). */
export const RearBackArt: React.FC<ArtProps> = ({look, frame, hwS, hwW, dust = 0}) => {
  const j = look.jacket;
  const gear = gearOf(look);
  const cut = gear.cut;
  const sh = coolShadow(j.base);
  const rimC = warmRim(j.base);
  const seed = lookSeed(look);
  const w = (y: number) => hwW + (hwS - hwW) * Math.max(0, Math.min(1, (-97 - y) / 35));
  return (
    <g {...S}>
      {cut === 'ridetop' && <PriyaRearBackArt look={look} hwS={hwS} hwW={hwW} />}
      {cut === 'fitted' && (
        <g>
          {[-1, 1].map((s) => (
            <path key={s} d={`M ${s * 30} -134 L ${s * (hwS - 2.2)} -130 C ${s * (hwS - 5)} -122 ${s * (hwW - 3.4)} -112 ${s * (hwW - 3)} -94 L ${s * 30} -94 Z`} fill={j.panel} stroke={INK} strokeWidth={DETAIL} />
          ))}
          {/* sculpted shoulder-blade armour */}
          {[-1, 1].map((s) => (
            <g key={'b' + s}>
              <path d={`M ${s * 4.2} -139 C ${s * 9} -141.4 ${s * (hwS - 5)} -139 ${s * (hwS - 3.4)} -133.4 C ${s * (hwS - 5)} -127.4 ${s * 10} -124.4 ${s * 5} -126.4 Z`} fill={lightOf(j.base, 0.075)} stroke={INK} strokeWidth={DETAIL} />
              <path d={`M ${s * 6} -134.6 C ${s * 10} -136 ${s * (hwS - 6)} -134.6 ${s * (hwS - 4.4)} -132`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.8} />
              {s > 0 && <path d={`M 5.4 -138.4 C 9.4 -140.6 ${hwS - 5.4} -138.4 ${hwS - 4} -134`} fill="none" stroke={rimC} strokeWidth={0.5} />}
            </g>
          ))}
          {/* segmented spine protector */}
          {[-124.6, -119.4, -114.2, -109, -103.8].map((y, i) => (
            <g key={y}>
              <path d={`M ${-5.6 + i * 0.3} ${y} C -2 ${y - 1.5} 2 ${y - 1.5} ${5.6 - i * 0.3} ${y} L ${5.2 - i * 0.3} ${y + 4.4} C 2 ${y + 3} -2 ${y + 3} ${-5.2 + i * 0.3} ${y + 4.4} Z`} fill={lightOf(j.base, 0.06)} stroke={INK} strokeWidth={DETAIL} />
              <path d={`M ${1 - i * 0.1} ${y - 0.5} C 3 ${y - 0.4} 4.4 ${y} ${5 - i * 0.3} ${y + 0.6}`} fill="none" stroke={rimC} strokeWidth={0.4} opacity={0.8} />
            </g>
          ))}
          {/* waist belt with side adjusters */}
          <path d={`M -30 -100.6 C -10 -99.6 10 -99.6 30 -100.6 L 30 -96.4 C 10 -95.4 -10 -95.4 -30 -96.4 Z`} fill={j.trim} stroke={INK} strokeWidth={DETAIL} />
          {[-1, 1].map((s) => (
            <g key={'a' + s}>
              <rect x={s * (hwW - 6.4) - 2.2} y={-100.4} width={4.4} height={4.2} rx={0.6} fill="#3A3C41" stroke={INK} strokeWidth={0.3} />
              <path d={`M ${s * (hwW - 6.4) - 1} -98.3 l 2 0`} stroke={INK} strokeWidth={0.3} />
            </g>
          ))}
          <Stitch d={`M -30 -101.8 C -10 -100.8 10 -100.8 30 -101.8`} on={j.base} opacity={0.7} />
        </g>
      )}
      {cut === 'boxy' && (
        <g>
          {/* quilted leather yoke */}
          <path d={`M -32 -150 L 32 -150 L 32 -129 C 12 -125.6 -12 -125.6 -32 -129 Z`} fill={mix(j.base, j.panel, 0.55)} />
          <g stroke={stitchOf(j.panel)} strokeWidth={MICRO} opacity={0.85}>
            {[-44, -36, -28, -20, -12, -4, 4, 12, 20, 28].map((x) => (
              <path key={x} d={`M ${x} -125 L ${x + 24} -149 M ${x + 24} -125 L ${x} -149`} />
            ))}
          </g>
          <path d={`M -32 -129 C -12 -125.6 12 -125.6 32 -129`} fill="none" stroke={INK} strokeWidth={DETAIL} />
          <Stitch d={`M -32 -127.8 C -12 -124.4 12 -124.4 32 -127.8`} on={j.base} />
          {/* centre seam + action-back pleats */}
          <path d={`M 0 -125.6 L 0 -101`} stroke={INK} strokeWidth={DETAIL} />
          <Stitch d={`M 1.1 -125.4 L 1.1 -101`} on={j.base} />
          {[-1, 1].map((s) => (
            <path key={s} d={`M ${s * (hwS - 7.4)} -127 C ${s * (hwS - 9)} -118 ${s * (hwW - 5.4)} -110 ${s * (hwW - 5)} -101.4`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.75} />
          ))}
          {/* oiled-leather sheen */}
          <path d={`M ${hwS - 10.4} -124 C ${hwS - 11.4} -116 ${hwW - 8} -110 ${hwW - 7.6} -104`} fill="none" stroke={lightOf(j.base, 0.32)} strokeWidth={1.6} opacity={0.55} />
          {/* waist creases over the belt */}
          <path d={`M ${-hwW + 2} -105 C -8 -103.4 -4 -104.6 0 -103.2 M 3 -104.4 C 8 -103 12 -104.2 ${hwW - 2} -103.4`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.8} />
          {/* half belt, two brass buttons */}
          <path d={`M -32 -101.2 C -10 -100 10 -100 32 -101.2 L 32 -96.6 C 10 -95.4 -10 -95.4 -32 -96.6 Z`} fill="#2A1B12" stroke={INK} strokeWidth={DETAIL} />
          {[-5.4, 5.4].map((x) => (
            <circle key={x} cx={x} cy={-98.2} r={0.95} fill={V3C.brass} stroke={INK} strokeWidth={0.25} />
          ))}
          <Stitch d={`M -32 -99.8 C -10 -98.6 10 -98.6 32 -99.8`} on="#2A1B12" opacity={0.6} />
        </g>
      )}
      {cut === 'adv' && (
        <g>
          <path d={`M -32 -112 C -10 -110.4 10 -110.4 32 -112 L 32 -80 L -32 -80 Z`} fill={j.panel} />
          <path d={`M -32 -112 C -10 -110.4 10 -110.4 32 -112`} fill="none" stroke={INK} strokeWidth={DETAIL} />
          <path d={`M -32 -113.8 C -10 -112.2 10 -112.2 32 -113.8`} fill="none" stroke="#E9EEF2" strokeWidth={1.6} />
          {[-1, 1].map((s) => (
            <g key={s}>
              <Zip d={`M ${s * (hwS - 5)} -131 L ${s * (hwW - 3.4)} -114.6`} pull={[s * (hwW - 3.4), -114.6]} dir={80} />
              <rect x={s * (hwW - 7.4) - 3} y={-108.4} width={6} height={7} rx={0.9} fill={lightOf(j.panel, 0.06)} stroke={INK} strokeWidth={DETAIL} />
            </g>
          ))}
          <path d={`M -32 -94.4 C -10 -93 10 -93 32 -94.4`} fill="none" stroke="#E9EEF2" strokeWidth={1.1} />
        </g>
      )}
      {cut === 'hoodie' && (
        <g>
          <path d={`M 0 -140 C 0.6 -126 -0.4 -112 0.2 -99`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.6} />
          {/* slept-in creases */}
          <path d={`M ${-hwS + 3} -124 C -9 -120.6 -4 -122.6 2 -120 M -4 -116 C 3 -113.6 9 -115.6 ${hwS - 4} -113 M ${-hwW + 2} -108.4 C -6 -106 2 -108 9 -105.6 M -2 -103.4 C 4 -102 9 -103 ${hwW - 2} -102`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.8} />
          <path d={`M ${-hwS + 5} -131 C -10 -127 -7 -122 -9.4 -116`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.6} />
          {/* hoodie rib hanging below the jacket hem */}
          <path d={`M -32 -97.6 C -10 -96.2 10 -96.2 32 -97.6 L 32 -80 L -32 -80 Z`} fill={EXTRA_COLORS.hoodie} />
          <path d={`M -32 -97.6 C -10 -96.2 10 -96.2 32 -97.6`} fill="none" stroke={INK} strokeWidth={DETAIL} />
          <path d={`M -32 -95.4 C -10 -94 10 -94 32 -95.4`} fill="none" stroke={coolShadow(EXTRA_COLORS.hoodie)} strokeWidth={2.4} strokeDasharray="0.5 1.1" strokeLinecap="butt" />
        </g>
      )}
      {cut === 'race' && (
        <g>
          {/* angular colour panels */}
          <path d={`M -32 -136 L -6 -128 L 0 -112 L 6 -128 L 32 -136 L 32 -124 L 8.4 -119 L 3 -100 L -3 -100 L -8.4 -119 L -32 -124 Z`} fill={j.panel} stroke={INK} strokeWidth={DETAIL} />
          <path d={`M -32 -137.2 L -6 -129.2 L 0 -113.4 L 6 -129.2 L 32 -137.2`} fill="none" stroke={V3C.neon} strokeWidth={0.7} />
          {[-1, 1].map((s) => (
            <g key={s}>
              <path d={`M ${s * 32} -116 L ${s * (hwW - 5)} -111 L ${s * (hwW - 6)} -99 L ${s * 32} -99 Z`} fill={j.panel} />
              <path d={`M ${s * 32} -116 L ${s * (hwW - 5)} -111 L ${s * (hwW - 6)} -99`} fill="none" stroke={V3C.neon} strokeWidth={0.6} />
            </g>
          ))}
          {/* perforation + a generic bolt, no brand */}
          <g fill={lightOf(j.base, 0.3)}>
            {[0, 1, 2].flatMap((r) => [-1, 0, 1].map((c) => <circle key={`${r}${c}`} cx={c * 1.8} cy={-108.4 + r * 1.9} r={0.32} />))}
          </g>
          <path d={`M -32 -100.4 C -10 -99.2 10 -99.2 32 -100.4`} fill="none" stroke={INK} strokeWidth={DETAIL} />
          <path d={`M -32 -99 C -10 -97.8 10 -97.8 32 -99`} fill="none" stroke={V3C.neon} strokeWidth={0.6} />
        </g>
      )}
      {cut === 'loose' && (
        <g>
          {/* sun-bleached shoulders */}
          <path d={`M -34 -152 L 34 -152 L 34 -131 C 12 -126 -12 -126 -34 -131 Z`} fill={lightOf(j.base, 0.3)} opacity={0.5} />
          {[-1, 1].map((s) => (
            <path key={s} d={`M ${s * 34} -134 L ${s * (hwS - 3)} -131 C ${s * (hwS - 6.4)} -122 ${s * (hwW - 4)} -112 ${s * (hwW - 3.6)} -94 L ${s * 34} -94 Z`} fill={j.panel} opacity={0.85} />
          ))}
          {/* baggy folds */}
          <path d={`M -7 -136 C -9 -124 -5 -113 -8 -101 M 6 -134 C 9 -124 5 -112 8.4 -101 M ${-hwS + 6} -127 C ${-hwS + 9} -120 ${-hwW + 5} -112 ${-hwW + 6.4} -103 M ${hwS - 7} -126 C ${hwS - 10} -119 ${hwW - 6} -112 ${hwW - 7} -104`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.8} />
          <path d={`M -12 -106 C -5 -103.6 5 -103.6 12 -106`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.6} />
          {/* stitched repair patch */}
          <g transform="rotate(-6 -9 -114)">
            <rect x={-13} y={-119} width={8.6} height={9.4} rx={1} fill={mix(j.base, '#8A6A4A', 0.5)} stroke={INK} strokeWidth={DETAIL} />
            <rect x={-12} y={-118} width={6.6} height={7.4} rx={0.7} fill="none" stroke={stitchOf(j.base)} strokeWidth={MICRO} strokeDasharray="1 0.8" strokeLinecap="butt" />
          </g>
          {/* drawcord hem */}
          <path d={`M -34 -98.6 C -10 -97.2 10 -97.2 34 -98.6 L 34 -80 L -34 -80 Z`} fill={j.trim} />
          <path d={`M -34 -98.6 C -10 -97.2 10 -97.2 34 -98.6`} fill="none" stroke={INK} strokeWidth={DETAIL} />
          {has(look, 'mud-flecks') && <Flecks n={30} x={-hwW} y={-114} w={hwW * 2} h={18} seed={seed} color={V3C.dustDark} opacity={0.6} />}
        </g>
      )}
      {cut === 'plain' && (
        <g>
          <path d={`M -34 -152 L 34 -152 L 34 -130 C 12 -125.6 -12 -125.6 -34 -130 Z`} fill={lightOf(j.base, 0.07)} />
          <path d={`M -34 -130 C -12 -125.6 12 -125.6 34 -130`} fill="none" stroke={INK} strokeWidth={1.8} />
          <path d={`M -34 -130 C -12 -125.6 12 -125.6 34 -130`} fill="none" stroke={j.panel} strokeWidth={1} />
          {[-1, 1].map((s) => (
            <g key={s}>
              <path d={`M ${s * (hwS - 6.4)} -128.4 C ${s * (hwS - 8.4)} -119 ${s * (hwW - 5)} -110 ${s * (hwW - 4.6)} -100`} fill="none" stroke={INK} strokeWidth={1.6} />
              <path d={`M ${s * (hwS - 6.4)} -128.4 C ${s * (hwS - 8.4)} -119 ${s * (hwW - 5)} -110 ${s * (hwW - 4.6)} -100`} fill="none" stroke={j.panel} strokeWidth={0.85} />
            </g>
          ))}
          {/* reflective strip across the back */}
          <path d={`M -34 -114.4 C -10 -112.8 10 -112.8 34 -114.4`} fill="none" stroke={INK} strokeWidth={4} />
          <path d={`M -34 -114.4 C -10 -112.8 10 -112.8 34 -114.4`} fill="none" stroke="#E9EEF2" strokeWidth={3} />
          <path d={`M -34 -114.4 C -10 -112.8 10 -112.8 34 -114.4`} fill="none" stroke="#A7AFB7" strokeWidth={0.4} strokeDasharray="0.8 0.8" strokeLinecap="butt" />
          <path d={`M -34 -99.8 C -10 -98.6 10 -98.6 34 -99.8 L 34 -80 L -34 -80 Z`} fill={j.trim} stroke={INK} strokeWidth={DETAIL} />
        </g>
      )}
      {/* one flat cool cut shadow on the left (away from the sun) + hem shadow */}
      <path d={`M -36 -152 L ${-w(-140) * 0.62} -152 C ${-w(-124) * 0.6} -130 ${-w(-110) * 0.66} -112 ${-w(-97) * 0.66} -92 L -36 -92 Z`} fill={sh} opacity={0.78} />
      <path d={`M -36 -100 C -10 -98.8 10 -98.8 36 -100 L 36 -88 L -36 -88 Z`} fill={sh} opacity={0.45} />
      {dust > 0 && (
        <g>
          <path d={`M -36 -112 L 36 -112 L 36 -88 L -36 -88 Z`} fill={V3C.dust} opacity={0.28 * dust} />
          <Flecks n={Math.round(26 * dust)} x={-hwW} y={-116} w={hwW * 2} h={20} seed={seed + 5} color={V3C.dustDark} opacity={0.6} />
        </g>
      )}
      {/* warm rim: lit right flank */}
      <path d={`M ${w(-128) - 1.1} -127 C ${w(-118) - 1.2} -119 ${w(-106) - 1} -110 ${w(-100) - 1} -102`} fill="none" stroke={rimC} strokeWidth={0.9} opacity={0.75} />
    </g>
  );
};

/** Worn ON the back, over the jacket and (being nearer the camera) over the helmet's lower edge. */
export const RearGear: React.FC<ArtProps> = ({look, frame, hwS, hwW}) => {
  const j = look.jacket;
  const seed = lookSeed(look);
  if (has(look, 'hydration-pack')) return <PriyaRearGear look={look} hwS={hwS} hwW={hwW} />; // Ep09
  if (has(look, 'camera-backpack')) {
    const pack = look.helmet.accent;
    const pk = coolShadow(pack);
    const W = Math.max(18.6, hwS + 1.6);
    return (
      <g {...S}>
        {/* shoulder straps over the jacket */}
        {[-1, 1].map((s) => (
          <path key={s} d={`M ${s * (hwS - 6.4)} -139 C ${s * (hwS - 5)} -134 ${s * (W - 1)} -130 ${s * (W - 2)} -124`} fill="none" stroke={INK} strokeWidth={5} />
        ))}
        {has(look, 'tripod') && (
          <g transform={`translate(${W + 2.2} 0) rotate(2 0 -120)`}>
            {[-2.1, 0, 2.1].map((x, i) => (
              <rect key={i} x={x - 1.25} y={-170} width={2.5} height={68} rx={1.1} fill={i === 2 ? EXTRA_COLORS.tripod : coolShadow(EXTRA_COLORS.tripod)} stroke={INK} strokeWidth={DETAIL} />
            ))}
            {[-158, -134, -110].map((y) => (
              <rect key={y} x={-3.9} y={y} width={7.8} height={2.6} rx={0.8} fill={EXTRA_COLORS.steel} stroke={INK} strokeWidth={DETAIL} />
            ))}
            <rect x={-3.7} y={-177.6} width={7.4} height={7.8} rx={1.4} fill="#26272A" stroke={INK} strokeWidth={CONTOUR} />
            <circle cx={0} cy={-180} r={2.9} fill={EXTRA_COLORS.steel} stroke={INK} strokeWidth={DETAIL} />
            <path d="M 3.7 -174 L 8 -172.4" stroke={INK} strokeWidth={1.6} />
            <path d="M 0.6 -181.4 a 1.3 1.3 0 0 1 1.4 1.2" fill="none" stroke="#FFFFFF" strokeWidth={0.4} />
          </g>
        )}
        {/* the huge camera pack */}
        <path d={`M ${-W + 3} -144 C ${-W - 1.4} -143 ${-W - 2} -136 ${-W - 1.6} -128 L ${-W - 0.6} -106 C ${-W} -100.6 ${-W + 4} -98.6 ${-W + 8} -98.6 L ${W - 8} -98.6 C ${W - 4} -98.6 ${W} -100.6 ${W + 0.6} -106 L ${W + 1.6} -128 C ${W + 2} -136 ${W + 1.4} -143 ${W - 3} -144 Z`} fill={pack} stroke={INK} strokeWidth={CONTOUR * 1.4} />
        <path d={`M ${-W + 3} -144 C ${-W - 1.4} -143 ${-W - 2} -136 ${-W - 1.6} -128 L ${-W - 0.6} -106 C ${-W} -100.6 ${-W + 4} -98.6 ${-W + 8} -98.6 L ${-W + 9.4} -98.6 C ${-W + 7} -112 ${-W + 6.4} -130 ${-W + 8} -144 Z`} fill={pk} />
        {/* lid + zip */}
        <path d={`M ${-W - 1.4} -134.4 C -8 -131.6 8 -131.6 ${W + 1.4} -134.4`} fill="none" stroke={INK} strokeWidth={DETAIL} />
        <Zip d={`M ${-W + 1} -137.4 C -8 -134.8 8 -134.8 ${W - 1} -137.4`} pull={[W - 1.4, -137.3]} dir={10} />
        <path d={`M -3.4 -144 C -3 -149.6 3 -149.6 3.4 -144`} fill="none" stroke={INK} strokeWidth={2.2} />
        {/* padded camera door (jacket grey) with a lens window + stitched frame */}
        <rect x={-W + 4.4} y={-129.4} width={W * 2 - 8.8} height={17} rx={2.6} fill={j.panel} stroke={INK} strokeWidth={DETAIL} />
        <rect x={-W + 5.6} y={-128.2} width={W * 2 - 11.2} height={14.6} rx={2} fill="none" stroke={stitchOf(j.panel)} strokeWidth={MICRO} strokeDasharray="1 0.8" strokeLinecap="butt" />
        <circle cx={0} cy={-121} r={4.4} fill="#17181B" stroke={INK} strokeWidth={DETAIL} />
        <circle cx={0} cy={-121} r={2.5} fill="#2E3A4A" />
        <path d="M -1.6 -122.8 a 2.4 2.4 0 0 1 3 -0.6" fill="none" stroke="#FFFFFF" strokeWidth={0.45} />
        {/* compression straps with buckles */}
        {[-131.4, -109.4].map((y) => (
          <g key={y}>
            <path d={`M ${-W - 1} ${y} L ${W + 1} ${y}`} stroke={INK} strokeWidth={2.6} />
            <path d={`M ${-W - 1} ${y} L ${W + 1} ${y}`} stroke={j.trim} strokeWidth={1.4} />
            <rect x={-2} y={y - 1.5} width={4} height={3} rx={0.5} fill="#1B1C1F" stroke={INK} strokeWidth={0.3} />
          </g>
        ))}
        {/* lower pocket */}
        <rect x={-W + 3.4} y={-107.4} width={W * 2 - 6.8} height={6.6} rx={2} fill={lightOf(pack, 0.1)} stroke={INK} strokeWidth={DETAIL} />
        <Stitch d={`M ${-W + 5} -106 L ${W - 5} -106`} on={pack} />
        {/* warm rim on the sunny edge */}
        <path d={`M ${W - 3.6} -142.8 C ${W + 0.4} -142 ${W + 0.8} -136 ${W + 0.5} -128 L ${W - 0.4} -108`} fill="none" stroke={warmRim(pack)} strokeWidth={0.9} />
        {/* small tally light on the lid */}
        <rect x={W - 7.4} y={-142.2} width={3.2} height={2.6} rx={0.6} fill="#1B1C1F" stroke={INK} strokeWidth={0.3} />
        <circle cx={W - 5.8} cy={-140.9} r={0.7} fill={V3C.rec} opacity={Math.floor((frame + seed) / 15) % 2 ? 1 : 0.25} />
      </g>
    );
  }
  if (has(look, 'hoodie-collar') || has(look, 'one-strap-backpack')) {
    const h = EXTRA_COLORS.hoodie;
    const sway = Math.sin((frame + seed) / 21) * 0.8;
    return (
      <g {...S}>
        {has(look, 'one-strap-backpack') && (
          <g>
            {/* the one strap in use, over the RIGHT shoulder */}
            <path d={`M ${hwS - 7.4} -140 C ${hwS - 5} -133 ${hwS - 5} -128 ${hwS - 8} -121`} fill="none" stroke={INK} strokeWidth={4.6} />
            <path d={`M ${hwS - 7.4} -140 C ${hwS - 5} -133 ${hwS - 5} -128 ${hwS - 8} -121`} fill="none" stroke={V3C.latifPack} strokeWidth={2.8} />
            <g transform={`rotate(${11 + sway} 8 -128)`}>
              {/* the unused strap dangling */}
              <path d="M -5 -126 C -9 -118 -9 -110 -6 -102" fill="none" stroke={INK} strokeWidth={2.4} />
              <path d="M -5 -126 C -9 -118 -9 -110 -6 -102" fill="none" stroke={coolShadow(V3C.latifPack)} strokeWidth={1.2} />
              <path d="M -4 -131 C -5.6 -132.4 -6 -126 -5.6 -120 L -4.6 -106 C -4.2 -102.4 -1.6 -101 1.4 -101 L 14.6 -101 C 17.6 -101 20.2 -102.4 20.6 -106 L 21.6 -120 C 22 -126 21.6 -132.4 20 -131 C 14 -133 2 -133 -4 -131 Z" fill={V3C.latifPack} stroke={INK} strokeWidth={CONTOUR * 1.3} />
              <path d="M -4 -131 C -5.6 -132.4 -6 -126 -5.6 -120 L -4.6 -106 C -4.2 -102.4 -1.6 -101 1.4 -101 L 3 -101 C 1 -110 0.6 -122 2 -132 Z" fill={coolShadow(V3C.latifPack)} />
              <Zip d="M -4.6 -125.4 C 2 -123.6 14 -123.6 20.8 -125.4" pull={[-4.2, -125.2]} dir={170} metal={V3C.latifPackTrim} />
              <rect x={1} y={-118} width={14.6} height={11} rx={2} fill={coolShadow(V3C.latifPack, 0.05)} stroke={INK} strokeWidth={DETAIL} />
              <Zip d="M 2.4 -114.6 L 14.2 -114.6" pull={[14, -114.6]} dir={0} metal={V3C.latifPackTrim} />
              <path d="M 5 -134.6 C 5.6 -138.6 10.4 -138.6 11 -134.6" fill="none" stroke={INK} strokeWidth={2} />
              <path d="M 16 -130.8 C 20 -130.6 21 -126 20.8 -121" fill="none" stroke={warmRim(V3C.latifPack)} strokeWidth={0.7} />
            </g>
          </g>
        )}
        {has(look, 'hoodie-collar') && (
          <g>
            <path d={`M -10.4 -142.6 C -13.4 -138.6 -11.6 -131.4 -6 -128.4 C -2 -126.6 2.6 -126.6 6.8 -128.6 C 12 -131.4 13.4 -138.6 10.6 -142.6 C 5 -144.6 -5 -144.6 -10.4 -142.6 Z`} fill={h} stroke={INK} strokeWidth={CONTOUR} />
            <path d={`M -10.4 -142.6 C -13.4 -138.6 -11.6 -131.4 -6 -128.4 C -7.4 -133 -7.4 -138.6 -5.6 -143.6 Z`} fill={coolShadow(h)} />
            <path d={`M 0.4 -143.4 C 0 -138 0.6 -133 0.2 -127.6`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.7} />
            <path d={`M -7.4 -139 C -6 -135 -4.6 -132.4 -2.6 -130.4 M 7.6 -138 C 6.4 -134.6 5 -132.4 3.2 -130.6`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.7} />
            <path d={`M 7 -142.6 C 10.4 -140 10.8 -134.6 8 -130.8`} fill="none" stroke={lightOf(h, 0.5)} strokeWidth={0.7} />
          </g>
        )}
      </g>
    );
  }
  if (look.id === 'hunter') {
    // Newbie's hood, down
    return (
      <g {...S}>
        <path d={`M -10 -143 C -13.4 -138 -11.4 -129.6 -5.6 -126 C -2 -124 2 -124 5.6 -126 C 11.4 -129.6 13.4 -138 10 -143 C 5 -145 -5 -145 -10 -143 Z`} fill={lightOf(j.base, 0.05)} stroke={INK} strokeWidth={CONTOUR} />
        <path d={`M -8.4 -142 C -7.6 -136.4 -4 -134 0 -134 C 4 -134 7.6 -136.4 8.4 -142 C 4 -143.6 -4 -143.6 -8.4 -142 Z`} fill={mix(j.panel, '#3A3F47', 0.45)} stroke={INK} strokeWidth={DETAIL} />
        <path d={`M 0 -134 L 0 -125 M -8 -133 C -6.6 -130 -5 -128.4 -3 -127.4 M 8 -133 C 6.6 -130 5 -128.4 3 -127.4`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.7} />
        <path d={`M 9 -141 C 11 -137 10 -131 6.6 -127.6`} fill="none" stroke={warmRim(j.base)} strokeWidth={0.6} opacity={0.8} />
      </g>
    );
  }
  if (look.id === 'chaprii') {
    return (
      <g {...S}>
        {/* aero hump */}
        <path d={`M 0 -147 C 6.4 -146.4 8.4 -140 7.6 -131 C 6.8 -124.6 3.6 -120.6 0 -120 C -3.6 -120.6 -6.8 -124.6 -7.6 -131 C -8.4 -140 -6.4 -146.4 0 -147 Z`} fill={j.base} stroke={INK} strokeWidth={CONTOUR * 1.2} />
        <path d={`M 0 -147 C -6.4 -146.4 -8.4 -140 -7.6 -131 C -6.8 -124.6 -3.6 -120.6 0 -120 C -2.6 -127 -2.6 -139 0 -147 Z`} fill={coolShadow(j.base)} />
        <path d={`M -2 -145 C -3.2 -138 -3 -129 -1.4 -122 L 1.4 -122 C 3 -129 3.2 -138 2 -145 Z`} fill={j.panel} />
        <path d={`M 3.4 -144.6 C 6.4 -141.6 6.8 -134 5.6 -127.6`} fill="none" stroke={lightOf(j.base, 0.55)} strokeWidth={0.7} />
        <path d={`M -2 -145 C -3.2 -138 -3 -129 -1.4 -122 M 2 -145 C 3.2 -138 3 -129 1.4 -122`} fill="none" stroke={V3C.neon} strokeWidth={0.45} />
      </g>
    );
  }
  if (look.id === 'plan' && has(look, 'first-aid-pouch')) {
    return (
      <g {...S} transform="translate(9.6 -99.6) rotate(3)">
        <rect x={-2.2} y={-7.4} width={4.4} height={3} rx={0.6} fill={mix(EXTRA_COLORS.firstAid, '#000', 0.35)} stroke={INK} strokeWidth={DETAIL} />
        <rect x={-6.2} y={-5.4} width={12.4} height={10.4} rx={2} fill={EXTRA_COLORS.firstAid} stroke={INK} strokeWidth={CONTOUR} />
        <path d="M -6.2 2 L 6.2 2 L 6.2 3.2 C 6.2 4.4 5.4 5 4.2 5 L -4.2 5 C -5.4 5 -6.2 4.4 -6.2 3.2 Z" fill={coolShadow(EXTRA_COLORS.firstAid)} />
        <Zip d="M -5.4 -3.4 L 5.4 -3.4" pull={[5, -3.4]} dir={0} metal={V3C.steel} />
        <path d="M -1 -1.6 L 1 -1.6 L 1 0.2 L 2.8 0.2 L 2.8 2.2 L 1 2.2 L 1 4 L -1 4 L -1 2.2 L -2.8 2.2 L -2.8 0.2 L -1 0.2 Z" fill={EXTRA_COLORS.firstAidCross} />
        <path d="M -5.2 -4.8 L 5 -4.8" stroke={warmRim(EXTRA_COLORS.firstAid)} strokeWidth={0.5} />
      </g>
    );
  }
  return null;
};

/** Round the neck, UNDER the helmet (Nomad's buff). */
export const RearNeck: React.FC<{look: RiderLook; frame: number}> = ({look, frame}) => {
  if (!has(look, 'neck-buff')) return null;
  const seed = lookSeed(look);
  const fl = Math.sin((frame + seed) / 5) * 1.4;
  const fl2 = Math.sin((frame + seed) / 3.7 + 1) * 1.2;
  return (
    <g {...S}>
      <path d={`M -9.4 -150.6 C -4 -153 4 -153 9.4 -150.6 L 9.8 -143.6 C 4 -141.4 -4 -141.4 -9.8 -143.6 Z`} fill={V3C.buff} stroke={INK} strokeWidth={CONTOUR} />
      <path d={`M -9.4 -150.6 L -9.8 -143.6 C -7 -142.6 -5 -142.2 -3.4 -142 L -3.6 -152 Z`} fill={coolShadow(V3C.buff)} />
      <path d={`M -9 -147 C -4 -145 4 -145 9.4 -147`} fill="none" stroke={V3C.buffPattern} strokeWidth={0.9} strokeDasharray="0.9 1.2" strokeLinecap="butt" />
      {/* knot + tails */}
      <path d={`M -1 -144 C -3 -140 ${-5 + fl * 0.4} -136 ${-8 + fl} -132 L ${-4.6 + fl} -130.6 C ${-2.6 + fl * 0.4} -135 -0.4 -139 1 -143 Z`} fill={V3C.buff} stroke={INK} strokeWidth={CONTOUR} />
      <path d={`M 0.6 -144 C 1 -139 ${1.4 + fl2 * 0.4} -134 ${0.4 + fl2} -129 L ${4 + fl2} -129.4 C ${4.4 + fl2 * 0.4} -134 3.6 -139 2.6 -143.6 Z`} fill={coolShadow(V3C.buff)} stroke={INK} strokeWidth={CONTOUR} />
      <circle cx={0.6} cy={-144} r={2} fill={V3C.buff} stroke={INK} strokeWidth={DETAIL} />
    </g>
  );
};

/** Drawn in HelmetRear's local frame (origin = helmet centre, shell ±15.5 × −16.8…16), over the shell. */
export const RearHelmetExtras: React.FC<{look: RiderLook; frame: number; turn?: number}> = ({look, frame, turn = 0}) => {
  const h = look.helmet;
  const seed = lookSeed(look);
  const fx = -Math.max(-1, Math.min(1, turn)) * 7.5;
  return (
    <g {...S}>
      {has(look, 'helmet-x') && <HelmetX x={fx} y={-1.6} w={6} h={6.6} s={3.2} />}
      {intercomOf(look) !== null && (
        // Ep12: helmet intercom, edge-on from behind on the rider's left
        <g transform="translate(-14.2 5.6)">
          <path d="M 2 -5 C 0 -5.6 -2.4 -5.2 -3.2 -4 C -4 -2.4 -4 2 -3 4 C -2.2 5.4 0.4 5.8 2.6 5.2 Z" fill="none" stroke={INTERCOM_C.edge} strokeWidth={1.6} />
          <rect x={-5} y={-2} width={2.4} height={3.8} rx={0.9} fill={INTERCOM_C.dial} stroke={INTERCOM_C.edge} strokeWidth={0.4} />
          <path d="M 2 -5 C 0 -5.6 -2.4 -5.2 -3.2 -4 C -4 -2.4 -4 2 -3 4 C -2.2 5.4 0.4 5.8 2.6 5.2 Z" fill={INTERCOM_C.body} stroke={INK} strokeWidth={0.7} />
          <path d="M 1 -4 C -0.8 -4.3 -2 -3.8 -2.5 -2.8 C -3 -1.4 -2.9 0.8 -2.5 2.4" fill="none" stroke={INTERCOM_C.lit} strokeWidth={0.6} />
          {intercomOf(look) && <circle cx={-0.2} cy={-1.2} r={2.6} fill={INTERCOM_C.on} opacity={0.3} />}
          <circle cx={-0.2} cy={-1.2} r={1} fill={intercomOf(look) ? INTERCOM_C.on : INTERCOM_C.off} stroke={INK} strokeWidth={0.3} />
        </g>
      )}
      {has(look, 'comms-unit') && intercomOf(look) === null && (
        <g transform="translate(-14.6 6.4)">
          <rect x={-2.4} y={-3.4} width={4.4} height={7.6} rx={1.2} fill="#1B1C1F" stroke={INK} strokeWidth={DETAIL} />
          <path d="M -1.4 -2.4 L -1.4 3" stroke="#3A3C41" strokeWidth={0.6} />
          <circle cx={0.3} cy={-1.6} r={0.6} fill={V3C.led} opacity={0.6 + 0.4 * Math.sin((frame + seed) / 9)} />
          <path d="M 0 -3.4 L 0.6 -7.4" stroke={INK} strokeWidth={0.7} />
        </g>
      )}
      {has(look, 'retro-goggles') && (
        <g transform={`translate(${fx * 0.4} 0)`}>
          {/* goggle strap round the back of the shell, brass slider buckle */}
          <path d="M -15.5 -4.6 C -8 -1.4 8 -1.4 15.5 -4.6 L 15.6 -0.4 C 8 2.8 -8 2.8 -15.6 -0.4 Z" fill={V3C.goggleStrap} stroke={INK} strokeWidth={DETAIL} />
          <path d="M -15.4 -3.4 C -8 -0.2 8 -0.2 15.4 -3.4" fill="none" stroke={lightOf(V3C.goggleStrap, 0.3)} strokeWidth={0.4} strokeDasharray="1 0.8" strokeLinecap="butt" />
          <path d="M -15.4 -1.4 C -8 1.8 8 1.8 15.4 -1.4" fill="none" stroke={lightOf(V3C.goggleStrap, 0.3)} strokeWidth={0.4} strokeDasharray="1 0.8" strokeLinecap="butt" />
          <rect x={-2.6} y={-2.6} width={5.2} height={5.2} rx={0.8} fill={V3C.brass} stroke={INK} strokeWidth={0.35} />
          <rect x={-1.3} y={-1.5} width={2.6} height={3} rx={0.4} fill={V3C.goggleStrap} stroke={INK} strokeWidth={0.25} />
          {/* the goggle frames just show past each side of the brow */}
          {[-1, 1].map((s) => (
            <path key={s} d={`M ${s * 15} -6.4 C ${s * 17.4} -6.6 ${s * 17.8} -2.4 ${s * 15.4} -1.6 Z`} fill={V3C.goggleFrame} stroke={INK} strokeWidth={DETAIL} />
          ))}
        </g>
      )}
      {has(look, 'helmet-cam') && (
        <g transform={`translate(${fx * 0.25} -17.4)`}>
          <rect x={-2.2} y={-1.4} width={4.4} height={2.6} rx={0.5} fill="#2A2B2F" stroke={INK} strokeWidth={DETAIL} />
          <rect x={-4.6} y={-8} width={9.2} height={6.8} rx={1.3} fill="#1B1C1F" stroke={INK} strokeWidth={CONTOUR} />
          <rect x={-3.4} y={-6.9} width={5.2} height={4.4} rx={0.6} fill="#2E3A4A" stroke={INK} strokeWidth={0.3} />
          <path d="M -2.8 -6.2 L 0.6 -6.2" stroke="#7FB6E8" strokeWidth={0.45} opacity={0.8} />
          <circle cx={3.2} cy={-6} r={0.75} fill={V3C.rec} opacity={Math.floor((frame + seed) / 15) % 2 ? 1 : 0.25} />
          <path d="M -3.8 -7.6 L 3.8 -7.6" stroke="#5A5C62" strokeWidth={0.4} />
        </g>
      )}
      {has(look, 'helmet-fin') && (
        <g transform={`translate(${fx * 0.5} 0)`}>
          {/* the fin, edge-on, and two generic stickers */}
          <path d="M -1.5 -9 C -1.8 -16 -0.9 -22.4 0 -25.4 C 0.9 -22.4 1.8 -16 1.5 -9 Z" fill={h.accent} stroke={INK} strokeWidth={CONTOUR} />
          <path d="M 0.2 -23.6 C 0.9 -19 1.1 -14 0.9 -10" fill="none" stroke={lightOf(h.accent, 0.5)} strokeWidth={0.45} />
          <path d="M -9.4 2 l 2.6 -0.9 l -0.5 1.7 l 2.2 -0.5 l -2.9 2.7 l 0.5 -1.7 l -2.2 0.7 z" fill="#F4F6FA" stroke={INK} strokeWidth={0.2} />
          <circle cx={7.6} cy={3.4} r={1.9} fill={V3C.neon} stroke={INK} strokeWidth={0.25} />
          <path d="M 6.6 3.4 l 2 0 M 7.6 2.4 l 0 2" stroke="#FFFFFF" strokeWidth={0.45} />
        </g>
      )}
      {has(look, 'sun-bleached-peak') && (
        // MX peak seen from behind: a pale sliver standing above the crown
        <g transform={`translate(${fx * 0.6} 0)`}>
          <path d="M -9.6 -15 C -5 -19.6 5 -19.6 9.6 -15 C 5 -17 -5 -17 -9.6 -15 Z" fill={lightOf(h.base, 0.2)} stroke={INK} strokeWidth={DETAIL * 1.4} />
          <path d="M -6 -17.6 C -2 -18.9 2 -18.9 6 -17.6" fill="none" stroke={mix(h.accent, '#FFFFFF', 0.5)} strokeWidth={0.5} />
        </g>
      )}
      {has(look, 'scuffed-helmet') && (
        <g stroke={mix(h.base, '#FFFFFF', 0.55)} strokeWidth={0.4} opacity={0.8}>
          <path d="M -11 -2 l 3.6 1.4 M -10.4 0.4 l 2.6 1 M 6 7.6 l 3 -0.8 M -3 -11 l 2.4 0.6" />
        </g>
      )}
    </g>
  );
};

/** Plan's waxed-canvas tool roll strapped across the Classic's rear seat (screen coords from RiderRear). */
export const RearToolRoll: React.FC<{a: [number, number]; b: [number, number]; r: number}> = ({a, b, r}) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const L = Math.hypot(dx, dy);
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <g transform={`translate(${a[0]} ${a[1]}) rotate(${ang})`} {...S}>
      <rect x={0} y={-r} width={L} height={r * 2} rx={r * 0.9} fill={V3C.toolRoll} stroke={INK} strokeWidth={CONTOUR * 1.2} />
      <path d={`M ${r * 0.5} ${r * 0.2} L ${L - r * 0.5} ${r * 0.2} C ${L - r * 0.2} ${r * 0.6} ${L - r * 0.5} ${r} ${L - r} ${r} L ${r} ${r} C ${r * 0.4} ${r} ${r * 0.2} ${r * 0.6} ${r * 0.5} ${r * 0.2} Z`} fill={coolShadow(V3C.toolRoll)} />
      {[0.26, 0.74].map((t) => (
        <g key={t}>
          <path d={`M ${L * t} ${-r - 0.2} L ${L * t} ${r + 0.2}`} stroke={INK} strokeWidth={3.2} />
          <path d={`M ${L * t} ${-r - 0.2} L ${L * t} ${r + 0.2}`} stroke={V3C.toolRollStrap} strokeWidth={2.1} />
          <rect x={L * t - 1.6} y={-r * 0.5} width={3.2} height={2.8} rx={0.4} fill={V3C.brass} stroke={INK} strokeWidth={0.3} />
        </g>
      ))}
      {/* the rolled end: a spiral */}
      <path d={`M ${L * 0.44} ${-r * 0.5} C ${L * 0.5} ${-r * 0.7} ${L * 0.56} ${-r * 0.5} ${L * 0.56} ${0} C ${L * 0.56} ${r * 0.4} ${L * 0.47} ${r * 0.4} ${L * 0.47} ${0}`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.7} />
      <path d={`M ${r} ${-r + 0.9} L ${L - r} ${-r + 0.9}`} stroke={warmRim(V3C.toolRoll)} strokeWidth={0.6} />
      <Stitch d={`M ${r} ${-r + 2.2} L ${L - r} ${-r + 2.2}`} on={V3C.toolRoll} />
    </g>
  );
};
