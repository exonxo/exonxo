import React from 'react';
import {PriyaTopHelmet, PriyaTopLeg, PriyaTopPack, PriyaTopTorso} from './Ep09PriyaRear';
import {RiderLook} from '../looks';
import {CONTOUR, DETAIL, INK} from '../parts/ink';
import {lightOf, mix} from '../parts/color';
import {EXTRA_COLORS} from '../parts/extras';
import {lookSeed, useRideActing} from './acting';
import {rideIdle} from './build';
import {HelmetX} from '../parts/HelmetX';
import {gearOf} from './gear';
import {MICRO, Stitch, V3C, coolShadow, has, stitchOf, warmRim} from './kit';
import {INTERCOM_C, intercomOf} from '../v3/HelmetFrontV3';

/**
 * ART-V3 rider seen from straight above (MotoTopDown). Same space as the bike: cm, bike centre at the
 * origin, facing −y. Gloves stay on the grips (±(bh−8), yBar+1), knees beside the tank.
 */
export type RiderTopV3Props = {
  look: RiderLook;
  frame: number;
  yHip: number;
  yKnee: number;
  yShoulder: number;
  yBar: number;
  yHead: number;
  /** bar half width */
  bh: number;
  headYaw?: number;
};

type TopPosture = {
  /** helmet / shoulders shift along the bike, cm (− = forward over the tank) */
  head: number;
  sh: number;
  kneeOut: number;
  elbowOut: number;
  /** shoulders rolled forward (rounded back) 0..1 */
  round: number;
};
const TOP: Record<string, TopPosture> = {
  captain: {head: 1, sh: 1, kneeOut: 0, elbowOut: 0, round: 0},
  plan: {head: 2.4, sh: 2, kneeOut: -3, elbowOut: -3.4, round: 0},
  creator: {head: -5, sh: -2, kneeOut: 1, elbowOut: 1, round: 0.2},
  latif: {head: -4, sh: -1, kneeOut: 1.4, elbowOut: 1.4, round: 1},
  priya: {head: 0.6, sh: 0, kneeOut: -1, elbowOut: -0.3, round: 0}, // Ep09
  chaprii: {head: -7, sh: -4, kneeOut: 6, elbowOut: 6.4, round: 0.3},
  nomad: {head: 5, sh: 4.4, kneeOut: 3, elbowOut: 2, round: 0},
  hunter: {head: -1.6, sh: -0.6, kneeOut: -1.6, elbowOut: -1.6, round: 0.45},
};
const S = {strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

export const RiderTopV3: React.FC<RiderTopV3Props> = ({look, frame, yHip, yKnee, yShoulder: yS0, yBar, yHead: yH0, bh, headYaw = 0}) => {
  const act = useRideActing({});
  const b = look.traits!.build;
  const gear = gearOf(look);
  const cut = gear.cut;
  const p = TOP[look.id] ?? {head: 0, sh: 0, kneeOut: 0, elbowOut: 0, round: 0};
  const seed = lookSeed(look);
  const idle = rideIdle(look, frame, act.idle ?? 1, act.mood);
  const j = look.jacket;
  const h = look.helmet;
  const belly = b.belly ?? 0;
  const limb = b.limbs ?? 1;
  const sw = 22 * b.shoulders; // shoulder half width
  const ww = 15.6 * (b.waist ?? 1) * (1 + belly * 0.12); // hip half width
  const yS = yS0 + p.sh;
  const yH = yH0 + p.head + (b.neck ?? 0) * -0.4;
  const yaw = Math.max(-80, Math.min(80, headYaw + ((act.gaze ? act.gaze[0] : 0) + idle.turn) * 55));
  const sh = coolShadow(j.base);
  const rimC = warmRim(j.base);
  const gx = bh - 8;
  const gy = yBar + 1;
  const aw = 7.6 * limb;
  const sx = sw - 3.4;
  const yArm = yS - p.round * 3;
  const arm = (s: number) => `M${s * sx} ${yArm} Q${s * (gx + 2 + p.elbowOut * 1.6)} ${(yArm + gy) / 2 + 5 + p.elbowOut * 0.4} ${s * gx} ${gy}`;
  const kx = 17 + p.kneeOut;
  const torso =
    `M0 ${yS - 8.4 - p.round * 2} C${sw * 0.78} ${yS - 8.4 - p.round * 2} ${sw} ${yS - 3 - p.round * 3} ${sw} ${yS + 5} ` +
    `C${sw - 1} ${yHip - 5} ${ww} ${yHip + 6 + belly * 1.5} 0 ${yHip + 6 + belly * 1.5} C${-ww} ${yHip + 6 + belly * 1.5} ${-sw + 1} ${yHip - 5} ${-sw} ${yS + 5} ` +
    `C${-sw} ${yS - 3 - p.round * 3} ${-sw * 0.78} ${yS - 8.4 - p.round * 2} 0 ${yS - 8.4 - p.round * 2} Z`;
  const padR = 6.2 * (1 + (b.shoulders - 1) * 1.2);
  const mid = (yS + yHip) / 2;
  const cid = `rt-${look.id}-${Math.round(yHip)}`;
  return (
    <g {...S}>
      {/* Plan's tool roll strapped across the seat behind him */}
      {has(look, 'tool-roll') && (act.luggage ?? true) && (
        <g transform={`translate(0 ${yHip + 17})`}>
          <rect x={-15} y={-5} width={30} height={10} rx={4.6} fill={V3C.toolRoll} stroke={INK} strokeWidth={CONTOUR * 1.2} />
          <path d="M -13 1 L 13 1 C 14 2.6 13.4 5 12 5 L -12 5 C -13.4 5 -14 2.6 -13 1 Z" fill={coolShadow(V3C.toolRoll)} />
          {[-7, 7].map((x) => (
            <g key={x}>
              <path d={`M ${x} -5.2 L ${x} 5.2`} stroke={INK} strokeWidth={3.2} />
              <path d={`M ${x} -5.2 L ${x} 5.2`} stroke={V3C.toolRollStrap} strokeWidth={2.1} />
              <rect x={x - 1.6} y={-1.4} width={3.2} height={2.8} rx={0.4} fill={V3C.brass} stroke={INK} strokeWidth={0.3} />
            </g>
          ))}
          <path d="M -11 -3.9 L 11 -3.9" stroke={warmRim(V3C.toolRoll)} strokeWidth={0.6} />
        </g>
      )}
      {/* thighs + knees beside the tank */}
      {[-1, 1].map((s) => (
        <g key={'l' + s}>
          <path d={`M${s * 10} ${yHip} L${s * kx} ${yKnee}`} stroke={INK} strokeWidth={10 * limb + CONTOUR * 2.6} />
          <path d={`M${s * 10} ${yHip} L${s * kx} ${yKnee}`} stroke={look.pants} strokeWidth={10 * limb} />
          <path d={`M${s * 10 - 2.2} ${yHip} L${s * kx - 2.2} ${yKnee}`} stroke={coolShadow(look.pants)} strokeWidth={3 * limb} opacity={0.8} />
          {gear.pants === 'print' && <PriyaTopLeg look={look} a={[s * 10, yHip]} b={[s * kx, yKnee]} w={10 * limb} s={s} />}
          {/* knee armour */}
          <ellipse cx={s * kx} cy={yKnee + 1.5} rx={4.6 * limb} ry={5 * limb} fill={gear.pants === 'jeans' || gear.pants === 'denim' ? lightOf(look.pants, 0.12) : look.jacket.trim} stroke={INK} strokeWidth={DETAIL} />
          {has(look, 'knee-sliders') && <rect x={s * (kx + 3.6) - 2} y={yKnee - 2} width={4} height={6.4} rx={1.4} fill={j.panel} stroke={INK} strokeWidth={DETAIL} />}
        </g>
      ))}
      {/* arms to the grips */}
      {[-1, 1].map((s) => (
        <g key={'a' + s}>
          <path d={arm(s)} stroke={INK} strokeWidth={aw + CONTOUR * 2.8} fill="none" />
          <path d={arm(s)} stroke={j.base} strokeWidth={aw} fill="none" />
          {s < 0 && <path d={arm(s)} stroke={sh} strokeWidth={aw} fill="none" opacity={0.6} />}
          {cut === 'plain' && <path d={arm(s)} stroke="#E9EEF2" strokeWidth={aw} strokeLinecap="butt" fill="none" strokeDasharray="0 13 2 100" />}
          {cut !== 'boxy' && cut !== 'hoodie' && cut !== 'plain' && <path d={arm(s)} stroke={j.panel} strokeWidth={2.4 * limb} fill="none" strokeDasharray="12 60" strokeDashoffset={-6} />}
          {has(look, 'neon-piping') && <path d={arm(s)} stroke={V3C.neon} strokeWidth={0.7} fill="none" />}
          {/* glove: gauntlet cuff or short */}
          {gear.glove === 'gauntlet' && <circle cx={s * (gx - 0.6)} cy={gy + 3.4} r={4.4 * limb} fill={look.gloves.base} stroke={INK} strokeWidth={DETAIL} />}
          <circle cx={s * gx} cy={gy} r={4.3} fill={look.gloves.base} stroke={INK} strokeWidth={CONTOUR} />
          <path d={`M${s * gx - 2.4} ${gy - 1.6} L${s * gx + 2.4} ${gy - 1.6}`} stroke={look.gloves.knuckle} strokeWidth={2} />
          {/* v4: finger gaps over the grip, wrist strap */}
          <path d={`M${s * gx - 1.5} ${gy - 4} L${s * gx - 1.5} ${gy - 2.7} M${s * gx} ${gy - 4.2} L${s * gx} ${gy - 2.7} M${s * gx + 1.5} ${gy - 4} L${s * gx + 1.5} ${gy - 2.7}`} stroke={INK} strokeWidth={0.4} />
          <path d={`M${s * gx - 3.4} ${gy + 2.2} L${s * gx + 3.4} ${gy + 2.2}`} stroke={INK} strokeWidth={0.45} opacity={0.75} />
          {s > 0 && has(look, 'red-glove-tab') && <rect x={gx - 1.2} y={gy + 2.2} width={2.4} height={1.6} rx={0.4} fill={V3C.redTab} />}
          {s < 0 && has(look, 'wrist-watch') && (
            <g>
              <circle cx={-gx + 0.8} cy={gy + 6.4} r={2.5} fill={V3C.brass} stroke={INK} strokeWidth={DETAIL} />
              <circle cx={-gx + 0.8} cy={gy + 6.4} r={1.6} fill={V3C.watchFace} />
            </g>
          )}
        </g>
      ))}
      {/* things on the back that stick out past the torso */}
      {has(look, 'tripod') && (
        <g transform={`translate(${sw - 1} ${mid + 2})`}>
          <rect x={-2.6} y={-24} width={5.2} height={44} rx={2} fill={EXTRA_COLORS.tripod} stroke={INK} strokeWidth={CONTOUR} />
          {[-16, 0, 13].map((y) => (
            <rect key={y} x={-3.2} y={y} width={6.4} height={2.4} rx={0.8} fill={EXTRA_COLORS.steel} stroke={INK} strokeWidth={DETAIL} />
          ))}
          <circle cx={0} cy={-25.4} r={3.2} fill="#26272A" stroke={INK} strokeWidth={DETAIL} />
        </g>
      )}
      {/* torso from above */}
      <defs>
        <clipPath id={cid}>
          <path d={torso} />
        </clipPath>
      </defs>
      <path d={torso} fill={j.base} stroke={INK} strokeWidth={CONTOUR * 2.4} />
      <g clipPath={`url(#${cid})`}>
        {cut === 'ridetop' && <PriyaTopTorso look={look} sw={sw} yS={yS} yHip={yHip} />}
        {cut === 'boxy' && (
          <g>
            <path d={`M -40 ${yS - 12} L 40 ${yS - 12} L 40 ${yS + 7} C 14 ${yS + 11} -14 ${yS + 11} -40 ${yS + 7} Z`} fill={mix(j.base, j.panel, 0.55)} />
            <g stroke={stitchOf(j.panel)} strokeWidth={MICRO} opacity={0.85}>
              {[-48, -40, -32, -24, -16, -8, 0, 8, 16, 24].map((x) => (
                <path key={x} d={`M ${x} ${yS + 11} L ${x + 24} ${yS - 12} M ${x + 24} ${yS + 11} L ${x} ${yS - 12}`} />
              ))}
            </g>
            <path d={`M -40 ${yS + 7} C -14 ${yS + 11} 14 ${yS + 11} 40 ${yS + 7}`} fill="none" stroke={INK} strokeWidth={DETAIL} />
            <path d={`M 0 ${yS + 10} L 0 ${yHip + 8}`} stroke={INK} strokeWidth={DETAIL} />
            <Stitch d={`M 1.2 ${yS + 10} L 1.2 ${yHip + 8}`} on={j.base} />
            <path d={`M -40 ${yHip - 1} L 40 ${yHip - 1}`} stroke="#2A1B12" strokeWidth={3.4} />
            {[-5, 5].map((x) => (
              <circle key={x} cx={x} cy={yHip - 1} r={0.9} fill={V3C.brass} />
            ))}
          </g>
        )}
        {cut === 'fitted' && (
          <g>
            {[-1, 1].map((s) => (
              <path key={s} d={`M ${s * 40} ${yS + 2} L ${s * (sw - 6)} ${yS + 4} C ${s * (sw - 8)} ${mid} ${s * (ww - 3)} ${yHip - 4} ${s * (ww - 3)} ${yHip + 10} L ${s * 40} ${yHip + 10} Z`} fill={j.panel} stroke={INK} strokeWidth={DETAIL} />
            ))}
            {/* segmented spine protector */}
            {[0, 1, 2, 3].map((i) => {
              const y = yS + 5 + i * ((yHip - yS - 6) / 4);
              return <path key={i} d={`M -5 ${y} C -2 ${y - 1.4} 2 ${y - 1.4} 5 ${y} L 4.6 ${y + 4.6} C 2 ${y + 3.4} -2 ${y + 3.4} -4.6 ${y + 4.6} Z`} fill={lightOf(j.base, 0.07)} stroke={INK} strokeWidth={DETAIL} />;
            })}
            <path d={`M -40 ${yHip + 0.4} L 40 ${yHip + 0.4}`} stroke={j.trim} strokeWidth={3} />
          </g>
        )}
        {cut === 'adv' && (
          <g>
            <path d={`M -40 ${mid + 4} L 40 ${mid + 4} L 40 ${yHip + 12} L -40 ${yHip + 12} Z`} fill={j.panel} />
            <path d={`M -40 ${mid + 3} L 40 ${mid + 3}`} stroke="#E9EEF2" strokeWidth={1.6} />
          </g>
        )}
        {cut === 'hoodie' && (
          <g>
            <path d={`M ${-sw + 4} ${mid - 4} C -8 ${mid - 1} -2 ${mid - 3} 4 ${mid} M -4 ${mid + 5} C 4 ${mid + 8} 9 ${mid + 5} ${sw - 5} ${mid + 8}`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.8} />
            <path d={`M -40 ${yHip + 3} L 40 ${yHip + 3}`} stroke={EXTRA_COLORS.hoodie} strokeWidth={4} />
          </g>
        )}
        {cut === 'race' && (
          <g>
            <path d={`M -40 ${yS - 1} L -6 ${yS + 6} L 0 ${mid + 6} L 6 ${yS + 6} L 40 ${yS - 1} L 40 ${yS + 9} L 8 ${yS + 14} L 3 ${yHip + 6} L -3 ${yHip + 6} L -8 ${yS + 14} L -40 ${yS + 9} Z`} fill={j.panel} stroke={INK} strokeWidth={DETAIL} />
            <path d={`M -40 ${yS - 2.2} L -6 ${yS + 4.8} L 0 ${mid + 4.6} L 6 ${yS + 4.8} L 40 ${yS - 2.2}`} fill="none" stroke={V3C.neon} strokeWidth={0.7} />
          </g>
        )}
        {cut === 'loose' && (
          <g>
            <path d={`M -40 ${yS - 12} L 40 ${yS - 12} L 40 ${yS + 6} C 14 ${yS + 10} -14 ${yS + 10} -40 ${yS + 6} Z`} fill={lightOf(j.base, 0.3)} opacity={0.5} />
            {[-1, 1].map((s) => (
              <path key={s} d={`M ${s * 40} ${yS + 2} L ${s * (sw - 5)} ${yS + 4} C ${s * (sw - 8)} ${mid} ${s * (ww - 3)} ${yHip - 4} ${s * (ww - 3)} ${yHip + 10} L ${s * 40} ${yHip + 10} Z`} fill={j.panel} opacity={0.85} />
            ))}
            <path d={`M -7 ${yS + 6} C -9 ${mid} -5 ${mid + 6} -8 ${yHip + 4} M 6 ${yS + 7} C 9 ${mid} 5 ${mid + 6} 8 ${yHip + 4}`} fill="none" stroke={INK} strokeWidth={MICRO} opacity={0.8} />
            <rect x={-13} y={mid + 1} width={8} height={8.6} rx={1} fill={mix(j.base, '#8A6A4A', 0.5)} stroke={INK} strokeWidth={DETAIL} transform={`rotate(-6 -9 ${mid + 5})`} />
          </g>
        )}
        {cut === 'plain' && (
          <g>
            <path d={`M -40 ${yS - 12} L 40 ${yS - 12} L 40 ${yS + 5} C 14 ${yS + 9} -14 ${yS + 9} -40 ${yS + 5} Z`} fill={lightOf(j.base, 0.07)} />
            <path d={`M -40 ${yS + 5} C -14 ${yS + 9} 14 ${yS + 9} 40 ${yS + 5}`} fill="none" stroke={j.panel} strokeWidth={1} />
            <path d={`M -40 ${mid + 6} C -14 ${mid + 8} 14 ${mid + 8} 40 ${mid + 6}`} fill="none" stroke="#E9EEF2" strokeWidth={2.4} />
          </g>
        )}
        {/* cool cut shadow: left half of the back + under the helmet */}
        <path d={`M -40 ${yS - 14} L ${-sw * 0.3} ${yS - 14} C ${-sw * 0.36} ${mid} ${-ww * 0.5} ${yHip} ${-ww * 0.5} ${yHip + 12} L -40 ${yHip + 12} Z`} fill={sh} opacity={0.72} />
        <ellipse cx={0} cy={yH + 12} rx={13} ry={7} fill={sh} opacity={0.6} />
        <path d={`M ${sw * 0.5} ${yS - 6.4 - p.round * 2} C ${sw - 1.6} ${yS - 5} ${sw - 1.2} ${yS + 1} ${sw - 1.4} ${yS + 6} C ${sw - 2.4} ${mid + 2} ${ww * 0.9} ${yHip} ${ww * 0.5} ${yHip + 4}`} fill="none" stroke={rimC} strokeWidth={1} opacity={0.85} />
      </g>
      <path d={torso} fill="none" stroke={INK} strokeWidth={CONTOUR * 1.2} />
      {/* shoulder armour */}
      {cut !== 'hoodie' &&
        [-1, 1].map((s) => (
          <g key={'p' + s}>
            <ellipse cx={s * (sw - 4)} cy={yS - p.round * 2.4} rx={padR} ry={padR * 1.3} fill={cut === 'boxy' ? mix(j.base, j.panel, 0.55) : cut === 'plain' ? lightOf(j.base, 0.1) : j.panel} stroke={INK} strokeWidth={CONTOUR} />
            {cut === 'race' && <ellipse cx={s * (sw - 4)} cy={yS - p.round * 2.4} rx={padR * 0.55} ry={padR * 0.8} fill="#C9CDD2" stroke={INK} strokeWidth={DETAIL} />}
            {cut === 'boxy' && <path d={`M ${s * (sw - 4) - padR * 0.7} ${yS - 4} l ${padR * 1.4} ${padR} M ${s * (sw - 4) - padR * 0.7} ${yS + 3} l ${padR * 1.4} ${-padR}`} stroke={stitchOf(j.panel)} strokeWidth={MICRO} />}
            {(cut === 'fitted' || cut === 'adv' || cut === 'loose') && <path d={`M ${s * (sw - 4) - padR * 0.8} ${yS + 1} C ${s * (sw - 4)} ${yS + 3} ${s * (sw - 4)} ${yS + 3} ${s * (sw - 4) + padR * 0.8} ${yS + 1}`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.7} />}
            {s > 0 && <path d={`M ${sw - 4 + padR * 0.2} ${yS - padR * 1.1} C ${sw - 4 + padR * 0.8} ${yS - padR * 0.7} ${sw - 4 + padR * 0.9} ${yS} ${sw - 4 + padR * 0.8} ${yS + padR * 0.5}`} fill="none" stroke={warmRim(cut === 'plain' ? j.base : j.panel)} strokeWidth={0.8} />}
          </g>
        ))}
      {/* ---- worn on the back */}
      {has(look, 'hydration-pack') && <PriyaTopPack look={look} sw={sw} yS={yS} yHip={yHip} />}
      {has(look, 'camera-backpack') && (
        <g>
          <rect x={-sw + 2.4} y={yS - 1} width={sw * 2 - 4.8} height={yHip - yS + 12} rx={7} fill={h.accent} stroke={INK} strokeWidth={CONTOUR * 1.4} />
          <path d={`M ${-sw + 2.4} ${yS + 6} L ${-sw + 2.4} ${yHip + 4} C ${-sw + 2.4} ${yHip + 9} ${-sw + 6} ${yHip + 11} ${-sw + 9} ${yHip + 11} L ${-sw + 9} ${yS - 1} C ${-sw + 5} ${yS - 1} ${-sw + 2.4} ${yS + 2} ${-sw + 2.4} ${yS + 6} Z`} fill={coolShadow(h.accent)} />
          <rect x={-sw + 6.4} y={yS + 9} width={sw * 2 - 12.8} height={13} rx={2.6} fill={j.panel} stroke={INK} strokeWidth={DETAIL} />
          <circle cx={0} cy={yS + 15.5} r={3.6} fill="#17181B" stroke={INK} strokeWidth={DETAIL} />
          <circle cx={0} cy={yS + 15.5} r={2} fill="#2E3A4A" />
          <path d={`M ${-sw + 4} ${yS + 5} C -6 ${yS + 7} 6 ${yS + 7} ${sw - 4} ${yS + 5}`} fill="none" stroke={INK} strokeWidth={0.9} />
          <path d={`M ${-sw + 4} ${yS + 5} C -6 ${yS + 7} 6 ${yS + 7} ${sw - 4} ${yS + 5}`} fill="none" stroke="#9EA3A9" strokeWidth={0.4} strokeDasharray="0.5 0.5" />
          {[yS + 25].map((y) => (
            <g key={y}>
              <path d={`M ${-sw + 2.6} ${y} L ${sw - 2.6} ${y}`} stroke={INK} strokeWidth={2.6} />
              <path d={`M ${-sw + 2.6} ${y} L ${sw - 2.6} ${y}`} stroke={j.trim} strokeWidth={1.4} />
              <rect x={-2} y={y - 1.5} width={4} height={3} rx={0.5} fill="#1B1C1F" />
            </g>
          ))}
          <path d={`M ${sw - 9} ${yS + 0.4} C ${sw - 4.4} ${yS + 0.6} ${sw - 3.6} ${yS + 4} ${sw - 3.6} ${yS + 8} L ${sw - 3.6} ${yHip + 2}`} fill="none" stroke={warmRim(h.accent)} strokeWidth={0.9} />
        </g>
      )}
      {has(look, 'one-strap-backpack') && (
        <g transform={`rotate(9 6 ${mid})`}>
          <path d={`M ${sw - 6} ${yS - 3} C ${sw - 4} ${yS + 2} ${sw - 6} ${yS + 6} ${sw - 9} ${yS + 9}`} fill="none" stroke={INK} strokeWidth={4.4} />
          <path d={`M ${sw - 6} ${yS - 3} C ${sw - 4} ${yS + 2} ${sw - 6} ${yS + 6} ${sw - 9} ${yS + 9}`} fill="none" stroke={V3C.latifPack} strokeWidth={2.6} />
          <rect x={-5} y={yS + 7} width={22} height={yHip - yS + 1} rx={5} fill={V3C.latifPack} stroke={INK} strokeWidth={CONTOUR * 1.3} />
          <path d={`M -5 ${yS + 12} L -5 ${yHip + 3} C -5 ${yHip + 6} -2 ${yHip + 8} 0 ${yHip + 8} L 1 ${yS + 7} C -3 ${yS + 7} -5 ${yS + 9} -5 ${yS + 12} Z`} fill={coolShadow(V3C.latifPack)} />
          <path d={`M -3 ${yS + 13} C 3 ${yS + 15} 9 ${yS + 15} 15 ${yS + 13}`} fill="none" stroke={V3C.latifPackTrim} strokeWidth={0.6} strokeDasharray="0.6 0.6" />
          <rect x={0} y={yS + 18} width={12} height={8} rx={2} fill={coolShadow(V3C.latifPack, 0.05)} stroke={INK} strokeWidth={DETAIL} />
        </g>
      )}
      {has(look, 'hoodie-collar') && (
        <g>
          <path d={`M -11 ${yS - 5} C -13 ${yS + 3} -6 ${yS + 9} 0 ${yS + 9} C 6 ${yS + 9} 13 ${yS + 3} 11 ${yS - 5} C 5 ${yS - 2} -5 ${yS - 2} -11 ${yS - 5} Z`} fill={EXTRA_COLORS.hoodie} stroke={INK} strokeWidth={CONTOUR} />
          <path d={`M -6 ${yS + 1} C -2 ${yS + 4} 2 ${yS + 4} 6 ${yS + 1}`} fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.6} />
        </g>
      )}
      {look.id === 'hunter' && (
        // hood lying on his back
        <g>
          <path d={`M -11 ${yS - 5} C -13.6 ${yS + 4} -7 ${yS + 12} 0 ${yS + 12} C 7 ${yS + 12} 13.6 ${yS + 4} 11 ${yS - 5} C 5 ${yS - 2} -5 ${yS - 2} -11 ${yS - 5} Z`} fill={lightOf(j.base, 0.05)} stroke={INK} strokeWidth={CONTOUR} />
          <path d={`M -9.4 ${yS - 1.6} C -8 ${yS + 5} -4 ${yS + 7} 0 ${yS + 7} C 4 ${yS + 7} 8 ${yS + 5} 9.4 ${yS - 1.6} C 5 ${yS + 0.6} -5 ${yS + 0.6} -9.4 ${yS - 1.6} Z`} fill={mix(j.panel, '#3A3F47', 0.45)} stroke={INK} strokeWidth={DETAIL} />
        </g>
      )}
      {look.id === 'chaprii' && (
        <g>
          <path d={`M 0 ${yS - 5} C 6 ${yS - 4} 7.4 ${yS + 4} 6 ${yS + 14} C 4 ${yS + 19} -4 ${yS + 19} -6 ${yS + 14} C -7.4 ${yS + 4} -6 ${yS - 4} 0 ${yS - 5} Z`} fill={j.base} stroke={INK} strokeWidth={CONTOUR * 1.2} />
          <path d={`M -1.8 ${yS - 3} L -1.2 ${yS + 16} L 1.2 ${yS + 16} L 1.8 ${yS - 3} Z`} fill={j.panel} />
          <path d={`M 3.4 ${yS - 2.6} C 5.4 ${yS + 3} 5.4 ${yS + 9} 4.4 ${yS + 14}`} fill="none" stroke={lightOf(j.base, 0.55)} strokeWidth={0.7} />
        </g>
      )}
      {has(look, 'first-aid-pouch') && (
        <g transform={`translate(${ww - 5} ${yHip + 3})`}>
          <rect x={-5} y={-3.6} width={10} height={7.2} rx={1.8} fill={EXTRA_COLORS.firstAid} stroke={INK} strokeWidth={CONTOUR} />
          <path d="M -0.9 -2.6 L 0.9 -2.6 L 0.9 -0.9 L 2.6 -0.9 L 2.6 0.9 L 0.9 0.9 L 0.9 2.6 L -0.9 2.6 L -0.9 0.9 L -2.6 0.9 L -2.6 -0.9 L -0.9 -0.9 Z" fill={EXTRA_COLORS.firstAidCross} />
        </g>
      )}
      {has(look, 'neck-buff') && (
        <g>
          <ellipse cx={0} cy={yH + 8} rx={10.6} ry={8} fill={V3C.buff} stroke={INK} strokeWidth={CONTOUR} />
          <path d={`M 1 ${yH + 15} C 3 ${yH + 20} ${2 + Math.sin((frame + seed) / 5) * 1.4} ${yH + 24} ${5 + Math.sin((frame + seed) / 5) * 2} ${yH + 28} L ${1.4 + Math.sin((frame + seed) / 5) * 2} ${yH + 29} C ${-1 + Math.sin((frame + seed) / 5)} ${yH + 24} -2 ${yH + 20} -2.4 ${yH + 15} Z`} fill={V3C.buff} stroke={INK} strokeWidth={CONTOUR} />
        </g>
      )}
      {/* ---- helmet from above: shell, opaque visor arc at the front, personal add-ons */}
      <g transform={`translate(0 ${yH}) rotate(${yaw})`}>
        {(h.style === 'adventure' || has(look, 'sun-bleached-peak')) && (
          <path d={has(look, 'sun-bleached-peak') ? 'M -9.6 -9 Q 0 -30 9.6 -9 L 7 -7 Q 0 -19 -7 -7 Z' : 'M -8.6 -10 Q 0 -25 8.6 -10 L 6.4 -8 Q 0 -17 -6.4 -8 Z'} fill={has(look, 'sun-bleached-peak') ? lightOf(h.base, 0.1) : h.accent} stroke={INK} strokeWidth={CONTOUR} />
        )}
        <ellipse cx={0} cy={0} rx={12.6} ry={15} fill={h.gradientId ? `url(#${h.gradientId})` : h.base} stroke={INK} strokeWidth={CONTOUR * 1.6} />
        <path d="M -12.2 -2 C -12 8 -6 14.6 0 14.8 C -4 10 -6 2 -5 -14.4 C -9 -12 -12 -8 -12.2 -2 Z" fill={coolShadow(h.base)} opacity={0.7} />
        <path d="M-11.6 -5 Q0 -20 11.6 -5 Q0 -12 -11.6 -5 Z" fill={h.visor === 'iridescent' || has(look, 'iridescent-visor') ? 'url(#visor-bro)' : 'url(#visor-dark)'} stroke={INK} strokeWidth={DETAIL} />
        {has(look, 'helmet-x') ? <HelmetX y={1.6} w={5.6} h={6.4} s={3.2} /> : h.style === 'fighter' ? <PriyaTopHelmet look={look} /> : <path d="M 0 -6 L 0 13" stroke={h.stripe ?? h.accent} strokeWidth={h.stripe ? 4 : 2.2} />}
        {/* v4 (from above): rear spoiler lip with its exhaust slot, shell seam ring, one crown intake on the centre line */}
        <path d="M -7.4 11.6 C -3 14.6 3 14.6 7.4 11.6 L 6.4 10 C 2.6 12.4 -2.6 12.4 -6.4 10 Z" fill={coolShadow(h.base)} stroke={INK} strokeWidth={DETAIL} />
        <path d="M -4.6 11.9 C -1.6 13.2 1.6 13.2 4.6 11.9" fill="none" stroke="#0B0B0D" strokeWidth={0.9} />
        <path d="M -10.6 3 C -9 9 -4.6 12.4 0 12.6 C 4.6 12.4 9 9 10.6 3" fill="none" stroke={INK} strokeWidth={0.4} opacity={0.35} />
        {!has(look, 'helmet-cam') && !has(look, 'helmet-fin') && !has(look, 'helmet-x') && <rect x={-1.5} y={-4.6} width={3} height={1.5} rx={0.5} fill="#0B0B0D" stroke={INK} strokeWidth={0.3} />}
        <path d="M 3 -11 C 7.6 -9 10.6 -5 11 0" stroke={warmRim(h.base)} strokeWidth={1.1} fill="none" opacity={0.9} />
        <path d="M -7 -2 Q -4 -8 2 -9" stroke="#FFFFFF" strokeWidth={1.1} fill="none" opacity={0.6} />
        {has(look, 'retro-goggles') && (
          <g>
            {/* strap round the shell, goggles parked on the brow */}
            <path d="M -12.4 -3 C -12.6 6 -7 12.6 0 12.8 C 7 12.6 12.6 6 12.4 -3" fill="none" stroke={INK} strokeWidth={3.6} />
            <path d="M -12.4 -3 C -12.6 6 -7 12.6 0 12.8 C 7 12.6 12.6 6 12.4 -3" fill="none" stroke={V3C.goggleStrap} strokeWidth={2.4} />
            <rect x={-2} y={11} width={4} height={3.4} rx={0.6} fill={V3C.brass} stroke={INK} strokeWidth={0.3} />
            {[-1, 1].map((s) => (
              <ellipse key={s} cx={s * 5.4} cy={-9.4} rx={4.4} ry={2.6} fill={V3C.goggleLens} stroke={V3C.goggleFrame} strokeWidth={1} transform={`rotate(${s * 14} ${s * 5.4} -9.4)`} />
            ))}
            {[-1, 1].map((s) => (
              <ellipse key={'o' + s} cx={s * 5.4} cy={-9.4} rx={5} ry={3.2} fill="none" stroke={INK} strokeWidth={DETAIL} transform={`rotate(${s * 14} ${s * 5.4} -9.4)`} />
            ))}
          </g>
        )}
        {intercomOf(look) !== null && (
          // Ep12: helmet intercom from above, on the rider's left
          <g>
            <rect x={-16.4} y={-4} width={4.6} height={9.6} rx={2} fill="none" stroke={INTERCOM_C.edge} strokeWidth={1.6} />
            <rect x={-16.4} y={-4} width={4.6} height={9.6} rx={2} fill={INTERCOM_C.body} stroke={INK} strokeWidth={0.7} />
            <path d="M -15.3 -2.4 L -15.3 3.8" stroke={INTERCOM_C.lit} strokeWidth={0.7} />
            <circle cx={-13.4} cy={-1} r={1} fill={intercomOf(look) ? INTERCOM_C.on : INTERCOM_C.off} stroke={INK} strokeWidth={0.3} />
          </g>
        )}
        {has(look, 'comms-unit') && intercomOf(look) === null && (
          <g>
            <rect x={-15.4} y={-2} width={3.8} height={7} rx={1.2} fill="#1B1C1F" stroke={INK} strokeWidth={DETAIL} />
            <circle cx={-13.6} cy={-0.2} r={0.6} fill={V3C.led} opacity={0.6 + 0.4 * Math.sin((frame + seed) / 9)} />
          </g>
        )}
        {has(look, 'helmet-cam') && (
          <g>
            <rect x={-3.6} y={-6} width={7.2} height={9.6} rx={1.4} fill="#1B1C1F" stroke={INK} strokeWidth={CONTOUR} />
            <rect x={-2.6} y={-7.4} width={5.2} height={2.4} rx={0.8} fill="#2E3A4A" stroke={INK} strokeWidth={DETAIL} />
            <circle cx={2} cy={1.4} r={0.8} fill={V3C.rec} opacity={Math.floor((frame + seed) / 15) % 2 ? 1 : 0.25} />
          </g>
        )}
        {has(look, 'chin-cam') && <rect x={-2.4} y={-18.6} width={4.8} height={3.6} rx={0.9} fill="#1B1C1F" stroke={INK} strokeWidth={DETAIL} />}
        {has(look, 'helmet-fin') && (
          <g>
            <path d="M -1.3 -4 C -1.5 4 -0.8 11 0 16.4 C 0.8 11 1.5 4 1.3 -4 Z" fill={h.accent} stroke={INK} strokeWidth={CONTOUR} />
            <circle cx={6.4} cy={5} r={1.8} fill={V3C.neon} stroke={INK} strokeWidth={0.25} />
            <path d="M -8.6 3 l 2.4 -0.8 l -0.5 1.6 l 2 -0.5 l -2.7 2.5 l 0.5 -1.6 l -2 0.6 z" fill="#F4F6FA" stroke={INK} strokeWidth={0.2} />
          </g>
        )}
        {has(look, 'scuffed-helmet') && <path d="M -8 6 l 3 1.2 M -7.4 8.4 l 2.4 0.9 M 5 9 l 2.6 -0.8" stroke={mix(h.base, '#FFFFFF', 0.55)} strokeWidth={0.4} />}
      </g>
    </g>
  );
};
