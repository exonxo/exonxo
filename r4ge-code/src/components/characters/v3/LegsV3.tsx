import React from 'react';
import {RiderLook} from '../looks';
import {V} from '../parts/geom';
import {CONTOUR, DETAIL, INK} from '../parts/ink';
import {isDark, lightOf, mix} from '../parts/color';
import {LimbV3, Plate, S, Stitch, bevelOf, cutOf, farOf, rimOf} from './shade';
import {Skel, hash01} from './build';
import {Kit, V3_COLORS, hasTrait} from './kit';
import {PriyaBootFront, PriyaKnee, PriyaLegPrint} from './Ep09Priya';

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** Leg skeleton for the current pelvis position (px sideways, py down). Feet never move. */
export const legGeo = (sk: Skel, px: number, py: number) => {
  const mk = (s: number) => {
    // the hip on the unloaded side drops, that knee softens and the foot turns out
    const relax = clamp01((s * -px) / 3.4);
    const hip: V = [px + s * sk.hipX, sk.hipY + py + s * -px * 0.42];
    const ankle: V = [s * sk.feet, -14];
    const knee: V = [hip[0] + (ankle[0] - hip[0]) * 0.52 + s * (0.5 + 2.4 * relax + py * 0.9), hip[1] + (ankle[1] - hip[1]) * 0.52 + 1.4 * relax];
    return {s, hip, knee, ankle, relax, toe: sk.toe + 2.2 * relax};
  };
  return [mk(-1), mk(1)];
};

type BootP = {look: RiderLook; kit: Kit; sk: Skel; s: number; toe: number};

/** One boot, drawn round the fixed ankle. Six real types: race, classic lace-up, ADV, short shoe, MX, pull-on. */
const Boot: React.FC<BootP> = ({look, kit, sk, s, toe}) => {
  if (kit.boots === 'tall') return <PriyaBootFront look={look} kit={kit} sk={sk} s={s} toe={toe} />; // Ep09
  const b = look.boots;
  const far = s < 0;
  const base = far ? farOf(b.base) : b.base;
  const acc = far ? farOf(b.accent) : b.accent;
  const c = s * sk.feet;
  const t = s * toe;
  const type = kit.boots;
  const hw = type === 'mx' ? 8.3 : type === 'short' ? 6.9 : 7.2 + (sk.limb - 1) * 3;
  const top = type === 'mx' ? -42 : type === 'adv' ? -38 : type === 'race' ? -36 : type === 'classic' ? -31 : type === 'pull' ? -26 : -22;
  const cut = cutOf(base);
  const rim = rimOf(b.base);
  const metal = kit.metal;
  // outer side of this boot (buckles live there)
  const o = s;
  const buckle = (y: number, k: number) => (
    <g key={k}>
      <path d={`M ${c - o * (hw - 1)} ${y + 0.6} L ${c + o * (hw + 0.4)} ${y - 0.6}`} stroke={INK} strokeWidth={2.3} />
      <path d={`M ${c - o * (hw - 1)} ${y + 0.6} L ${c + o * (hw + 0.4)} ${y - 0.6}`} stroke={mix(acc, '#000', 0.15)} strokeWidth={1.4} />
      <rect x={c + o * (hw - 2.4) - 1.5} y={y - 1.9} width={3} height={3} rx={0.5} fill={metal} strokeWidth={0.35} />
      <path d={`M ${c + o * (hw - 2.4) - 0.8} ${y - 1.2} l 1.6 0`} stroke="#FFFFFF" strokeWidth={0.3} opacity={0.8} />
    </g>
  );
  const footTop = type === 'short' ? -11 : -12;
  const foot = `M ${c - hw - 0.6} ${footTop} L ${c + hw + 0.6} ${footTop} C ${c + hw + 2 + t} -7 ${c + hw + 2.4 + t} -2.6 ${c + hw + 1.4 + t} 0.6 L ${c - hw - 1.4 + t} 0.6 C ${c - hw - 2.4 + t} -2.6 ${c - hw - 2 + t} -7 ${c - hw - 0.6} ${footTop} Z`;
  return (
    <g {...S}>
      {/* shaft */}
      <path d={`M ${c - hw + 0.4} ${top} L ${c + hw - 0.4} ${top} L ${c + hw + 0.4} -9 L ${c - hw - 0.4} -9 Z`} fill={base} strokeWidth={CONTOUR} />
      <path d={`M ${c - hw + 0.4} ${top} L ${c - hw * 0.36} ${top} L ${c - hw * 0.34} -9 L ${c - hw - 0.4} -9 Z`} fill={cut} stroke="none" />
      {type === 'race' && (
        <g>
          {/* shin plate + two ratchet buckles + ankle pivot */}
          <Plate d={`M ${c - 3.4} ${top + 1.4} L ${c + 3.4} ${top + 1.4} L ${c + 2.8} -15 L ${c - 2.8} -15 Z`} fill={acc} lit={`M ${c - 3} ${top + 1.9} L ${c + 3} ${top + 1.9} L ${c + 2.5} -16`} dark={`M ${c - 2.9} ${top + 4} L ${c - 2.5} -15.6`}>
            <path d={`M ${c - 1.8} ${top + 6} l 3.6 0 M ${c - 1.7} ${top + 8} l 3.4 0 M ${c - 1.6} ${top + 10} l 3.2 0`} stroke={INK} strokeWidth={0.5} opacity={0.7} />
          </Plate>
          {buckle(top + 5.5, 0)}
          {buckle(-19, 1)}
          <circle cx={c - o * (hw - 2)} cy={-13.4} r={1.7} fill={mix(acc, '#000', 0.1)} strokeWidth={DETAIL} />
          <path d={`M ${c - hw + 0.2} ${top + 0.2} L ${c + hw - 0.2} ${top + 0.2} L ${c + hw - 0.1} ${top + 2.4} L ${c - hw + 0.1} ${top + 2.4} Z`} fill={mix(acc, '#000', 0.2)} strokeWidth={DETAIL} />
        </g>
      )}
      {type === 'adv' && (
        <g>
          <Plate d={`M ${c - 3.6} ${top + 1.6} L ${c + 3.6} ${top + 1.6} L ${c + 3} -17 L ${c - 3} -17 Z`} fill={acc} lit={`M ${c - 3.2} ${top + 2.1} L ${c + 3.2} ${top + 2.1} L ${c + 2.7} -18`} dark={`M ${c - 3.1} ${top + 4} L ${c - 2.7} -17.6`} />
          {buckle(top + 6, 0)}
          {buckle(top + 13.5, 1)}
          {buckle(-17, 2)}
          <path d={`M ${c - hw + 0.2} ${top + 0.2} L ${c + hw - 0.2} ${top + 0.2} L ${c + hw - 0.1} ${top + 3} L ${c - hw + 0.1} ${top + 3} Z`} fill={mix(base, '#FFFFFF', 0.08)} strokeWidth={DETAIL} />
          <Stitch d={`M ${c - hw + 1} ${top + 1.6} L ${c + hw - 1} ${top + 1.6}`} on={base} />
        </g>
      )}
      {type === 'mx' && (
        <g>
          <Plate d={`M ${c - 4.6} ${top + 1.6} L ${c + 4.6} ${top + 1.6} L ${c + 3.6} -18 L ${c - 3.6} -18 Z`} fill={acc} lit={`M ${c - 4.2} ${top + 2.1} L ${c + 4.2} ${top + 2.1} L ${c + 3.3} -19`} dark={`M ${c - 4.1} ${top + 4} L ${c - 3.3} -18.6`}>
            <path d={`M ${c - 2.4} ${top + 7} l 4.8 0 M ${c - 2.2} ${top + 13} l 4.4 0`} stroke={INK} strokeWidth={0.5} opacity={0.7} />
          </Plate>
          {buckle(top + 5, 0)}
          {buckle(top + 12, 1)}
          {buckle(top + 19, 2)}
          {buckle(-16, 3)}
          <path d={`M ${c - hw + 0.2} ${top + 0.2} L ${c + hw - 0.2} ${top + 0.2} L ${c + hw} ${top + 3.4} L ${c - hw} ${top + 3.4} Z`} fill={mix(base, '#FFFFFF', 0.1)} strokeWidth={DETAIL} />
        </g>
      )}
      {type === 'classic' && (
        <g>
          {/* lace-up front, brass eyelets, strap and buckle at the top */}
          <path d={`M ${c - 2.2} ${top + 4} L ${c + 2.2} ${top + 4} L ${c + 2.6} -10 L ${c - 2.6} -10 Z`} fill={mix(base, '#000', 0.25)} stroke="none" />
          {[0, 1, 2, 3].map((i) => {
            const y = top + 6.5 + i * 3.9;
            return (
              <g key={i}>
                <path d={`M ${c - 2.4} ${y} L ${c + 2.4} ${y + 2.6} M ${c + 2.4} ${y} L ${c - 2.4} ${y + 2.6}`} stroke="#C9B89A" strokeWidth={0.55} />
                <circle cx={c - 2.6} cy={y} r={0.55} fill={metal} stroke="none" />
                <circle cx={c + 2.6} cy={y} r={0.55} fill={metal} stroke="none" />
              </g>
            );
          })}
          {buckle(top + 2.6, 0)}
          <path d={`M ${c - hw} -13.4 C ${c - 2} -11.6 ${c + 2} -11.6 ${c + hw} -13.4`} fill="none" strokeWidth={DETAIL} opacity={0.6} />
          <path d={`M ${c - hw + 0.4} -16 C ${c - 2} -14.6 ${c + 2} -14.6 ${c + hw - 0.4} -16`} fill="none" strokeWidth={DETAIL} opacity={0.45} />
        </g>
      )}
      {type === 'short' && (
        <g>
          {/* short riding shoe: laces, velcro strap, ankle cup */}
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M ${c - 2.2} ${top + 3.6 + i * 2.6} l 4.4 1.6 M ${c + 2.2} ${top + 3.6 + i * 2.6} l -4.4 1.6`} stroke="#D9CFBC" strokeWidth={0.5} />
          ))}
          <path d={`M ${c - hw + 0.2} ${top + 0.4} L ${c + hw - 0.2} ${top - 0.4} L ${c + hw - 0.1} ${top + 2.4} L ${c - hw + 0.1} ${top + 3.2} Z`} fill={acc} strokeWidth={DETAIL} />
          <circle cx={c + o * (hw - 2)} cy={-13.6} r={1.9} fill={mix(base, '#000', 0.2)} strokeWidth={DETAIL} />
        </g>
      )}
      {type === 'pull' && (
        <g>
          {/* plain pull-on boot: elastic gusset on the outside, ankle strap with a buckle, creases over the instep */}
          <path d={`M ${c + o * 1.6} ${top} L ${c + o * (hw - 1.2)} ${top} L ${c + o * (hw - 2)} -13 C ${c + o * 3.6} -11.6 ${c + o * 2.2} -12.6 ${c + o * 1.8} -15 Z`} fill={acc} strokeWidth={DETAIL} />
          {[0, 1, 2].map((i) => <path key={i} d={`M ${c + o * (2.6 + i * 1.3)} ${top + 1} L ${c + o * (2.7 + i * 1.2)} -14`} stroke={INK} strokeWidth={0.35} opacity={0.6} />)}
          {buckle(-14.4, 0)}
          <path d={`M ${c - hw + 1} -11.6 C ${c - 2} -10 ${c + 2} -10 ${c + hw - 1} -11.6`} fill="none" strokeWidth={DETAIL} opacity={0.6} />
        </g>
      )}
      {/* foot */}
      <path d={foot} fill={base} strokeWidth={CONTOUR} />
      <path d={`M ${c - hw - 0.6} ${footTop} L ${c - hw * 0.3} ${footTop} L ${c - hw * 0.3 + t * 0.4} 0.6 L ${c - hw - 1.4 + t} 0.6 C ${c - hw - 2.4 + t} -2.6 ${c - hw - 2 + t} -7 ${c - hw - 0.6} ${footTop} Z`} fill={cut} stroke="none" />
      {/* toe cap */}
      <path d={`M ${c - 5.4 + t} -6.4 C ${c - 3 + t} -8.6 ${c + 3 + t} -8.6 ${c + 5.4 + t} -6.4 L ${c + hw + 1.2 + t} -1.6 L ${c - hw - 1.2 + t} -1.6 Z`} fill={type === 'mx' ? '#8D9298' : type === 'pull' ? mix(base, '#000', 0.12) : acc} strokeWidth={DETAIL} />
      {(type === 'classic' || type === 'short' || type === 'pull') && <Stitch d={`M ${c - 5 + t} -5.8 C ${c - 3 + t} -7.8 ${c + 3 + t} -7.8 ${c + 5 + t} -5.8`} on={acc} />}
      {type === 'race' && <path d={`M ${c + o * (hw - 0.2) + t} -6.6 l ${o * 2.2} 1 l ${o * 0.2} 3.2 l ${-o * 2.6} 0.4 Z`} fill={metal} strokeWidth={0.4} />}
      {/* sole */}
      <rect x={c - hw - 1.6 + t} y={-2.4} width={2 * hw + 3.2} height={type === 'adv' || type === 'mx' ? 4 : 3.4} rx={1.2} fill={INK} stroke="none" />
      {(type === 'adv' || type === 'mx') && [-5, -2, 1, 4].map((x) => <rect key={x} x={c + x + t} y={0.2} width={1.3} height={1.6} fill="#3A3C40" stroke="none" />)}
      {type === 'pull' && <path d={`M ${c - hw - 1.2 + t} -2.3 L ${c + hw + 1.2 + t} -2.3`} stroke="#D9C29A" strokeWidth={0.7} />}
      {type === 'classic' && <path d={`M ${c - hw - 1.2 + t} -2.3 L ${c + hw + 1.2 + t} -2.3`} stroke="#B48A5A" strokeWidth={0.5} />}
      {/* warm rim, sun side */}
      <path d={`M ${c + hw - 1.6} ${top + 1.6} L ${c + hw - 0.9} -12`} fill="none" stroke={rim} strokeWidth={0.8} opacity={far ? 0.6 : 0.95} />
      {/* trail dust and mud */}
      {hasTrait(look, 'dusty-boots') && (
        <g>
          <path d={foot} fill={V3_COLORS.dust} opacity={0.42} stroke="none" />
          <path d={`M ${c - hw} -24 L ${c + hw} -26 L ${c + hw + 0.4} -9 L ${c - hw - 0.4} -9 Z`} fill={V3_COLORS.dust} opacity={0.26} stroke="none" />
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <circle key={i} cx={c - hw + hash01(look.id, i + s * 11 + 30) * 2 * hw} cy={top + 6 + hash01(look.id, i + s * 7 + 80) * (-top - 8)} r={0.35 + hash01(look.id, i + 99) * 0.6} fill={V3_COLORS.mud} opacity={0.75} stroke="none" />
          ))}
        </g>
      )}
    </g>
  );
};

type KneeP = {look: RiderLook; kit: Kit; sk: Skel; s: number; at: V};

/** Knee protection per kit: sculpted plate, slider, stitched panel, MX guard. */
const Knee: React.FC<KneeP> = ({look, kit, sk, s, at}) => {
  const tr = look.jacket.trim;
  const far = s < 0;
  const fill = far ? farOf(tr) : tr;
  const k = 0.92 + (sk.limb - 1) * 0.7;
  const pant = far ? farOf(look.pants) : look.pants;
  return (
    <g transform={`translate(${at[0]} ${at[1] + 1}) scale(${k})`} {...S}>
      {kit.pants === 'print' && <PriyaKnee look={look} far={far} half={7.3 * sk.limb} k={k} />}
      {kit.pants === 'armour' && (
        <Plate d="M -6 -8.6 L 6 -8.6 L 7 -1 L 5.4 7 L 0 9 L -5.4 7 L -7 -1 Z" fill={fill} lit="M -5.4 -8 L 5.6 -8 L 6.5 -1.2" dark="M -6.4 -1 L -5 6.6 L 0 8.4">
          <path d="M -6.6 -2 L 0 0.4 L 6.6 -2 M -5.6 4 L 0 6 L 5.6 4" fill="none" strokeWidth={DETAIL} opacity={0.75} />
        </Plate>
      )}
      {kit.pants === 'race' && (
        <g>
          <Plate d="M -5.6 -8 L 5.6 -8 L 6.4 0 L 4.8 7.6 L -4.8 7.6 L -6.4 0 Z" fill={fill} lit="M -5 -7.4 L 5.2 -7.4 L 5.9 0" dark="M -5.9 0 L -4.5 7" />
          {/* knee slider on the outside of the knee */}
          <g transform={`translate(${s * 7.6} 1)`}>
            <rect x={-2.6} y={-6.6} width={5.2} height={13.2} rx={2.4} fill={look.jacket.panel} strokeWidth={CONTOUR} />
            <rect x={-1.5} y={-5.2} width={3} height={10.4} rx={1.4} fill={INK} stroke="none" opacity={0.7} />
            <path d={`M ${s * 1.6} -5.4 L ${s * 1.6} 4`} stroke={rimOf(look.jacket.panel)} strokeWidth={0.5} />
            <path d="M -1 4.4 l 2 -1.6 M -1 2.6 l 2 -1.6" stroke="#8D9298" strokeWidth={0.4} />
          </g>
        </g>
      )}
      {kit.pants === 'mx' && (
        <g>
          <Plate d="M -6.6 -9 L 6.6 -9 L 7.4 0 L 6 12 L -6 12 L -7.4 0 Z" fill={fill} lit="M -6 -8.4 L 6.2 -8.4 L 6.9 0 L 5.6 11" dark="M -6.9 0 L -5.6 11.4">
            <path d="M -7 -1 L 7 -1" strokeWidth={DETAIL} opacity={0.75} />
            <path d="M -2.4 3 l 4.8 0 M -2.2 5.4 l 4.4 0 M -2 7.8 l 4 0" stroke={INK} strokeWidth={0.6} opacity={0.7} />
          </Plate>
          <path d="M -7.4 -4 L -9.4 -3.6 M 7.4 -4 L 9.4 -3.6" stroke={INK} strokeWidth={1.6} />
        </g>
      )}
      {kit.pants === 'denim' && (
        // ordinary jeans: no panel, no plate. The knee has faded and the cloth breaks in two soft folds
        <g>
          <ellipse cx={0.6} cy={-1} rx={4.6} ry={6.4} fill={lightOf(pant, 0.16)} opacity={0.7} stroke="none" />
          <path d="M -6.4 5.4 C -2.4 7.6 2 7.4 5.8 5 M -5.4 8.4 C -2 9.8 1.4 9.6 4 8.2 M 6.6 -6 C 4.2 -5 2.6 -5.2 1 -6.2" fill="none" strokeWidth={DETAIL * 0.8} opacity={0.6} />
        </g>
      )}
      {(kit.pants === 'classic' || kit.pants === 'jeans' || kit.pants === 'cargo') && (
        <g>
          {/* armour worn inside: only the stitched knee panel shows */}
          <path d="M -6.2 -7 C -2 -8.6 2 -8.6 6.2 -7 L 6.6 6 C 2 7.8 -2 7.8 -6.6 6 Z" fill={mix(pant, isDark(pant) ? '#FFFFFF' : '#000000', 0.07)} strokeWidth={DETAIL} />
          <Stitch d="M -5.2 -5.8 C -2 -7 2 -7 5.2 -5.8 L 5.5 4.9 C 2 6.4 -2 6.4 -5.5 4.9 Z" on={pant} />
          {kit.pants === 'cargo' && <path d="M -6 -2.4 L 6 -2.4 M -6 0 L 6 0 M -6 2.4 L 6 2.4" stroke={INK} strokeWidth={0.4} opacity={0.5} />}
          <path d="M 2 -7 C 4 -6.8 5.6 -6 5.8 -4" fill="none" stroke={bevelOf(pant)} strokeWidth={0.5} opacity={0.6} />
        </g>
      )}
    </g>
  );
};

/**
 * V3 legs: per-rider proportions and stance (feet apart, toes out, weight on one leg), trousers cut
 * per kit (armoured textile, riding jeans, cargo, race leather, MX), real boot types, creases where
 * the cloth bends, the jacket's cast shadow on the hips, and a contact shadow under each boot.
 */
export const LegsV3: React.FC<{look: RiderLook; kit: Kit; sk: Skel; px: number; py: number; uid: string; extras: boolean; contact: boolean}> = ({look, kit, sk, px, py, uid, extras, contact}) => {
  const p = look.pants;
  const legs = legGeo(sk, px, py);
  const H = sk.hipY + py;
  const pw = sk.pelvis;
  const thigh = (18 + sk.belly * 1.4) * sk.limb + (kit.pants === 'denim' ? 0.8 : 0);
  const denim = kit.pants === 'jeans' || kit.pants === 'denim';
  const shin = (kit.pants === 'jeans' ? 15.4 : kit.pants === 'denim' ? 14.8 : kit.pants === 'mx' ? 15.6 : 14.6) * sk.limb;
  const tilt = -px * 0.42;
  const rise = denim && kit.jacket === 'plain' ? 1.4 : 6; // a waist-length jacket: the jeans start under its hem band
  const pelvis =
    `M ${px - pw} ${H - rise - tilt} L ${px + pw} ${H - rise + tilt} L ${px + pw} ${H + 5 + tilt} ` +
    `C ${px + pw * 0.68} ${H + 7.4} ${px + pw * 0.28} ${H + 9} ${px} ${H + 10.4} C ${px - pw * 0.28} ${H + 9} ${px - pw * 0.68} ${H + 7.4} ${px - pw} ${H + 5 - tilt} Z`;
  const dark = isDark(p);
  const seamAt = denim ? 0.62 : kit.pants === 'race' ? undefined : 0.55;
  const piping = kit.pants === 'race' && hasTrait(look, 'neon-piping') ? {color: '#9CC2FF', at: 0.55, w: 0.6, glow: true} : undefined;
  const belt = kit.jacket === 'tight' || kit.jacket === 'race' || kit.jacket === 'sport';
  return (
    <g {...S}>
      {/* contact shadows: nothing floats */}
      {contact &&
        legs.map((l) => (
          <g key={'c' + l.s}>
            <ellipse cx={l.s * sk.feet + l.s * l.toe * 0.5} cy={1.2} rx={13.5} ry={2.5} fill="#000" opacity={0.2} stroke="none" />
            <ellipse cx={l.s * sk.feet + l.s * l.toe * 0.5} cy={1} rx={10.4} ry={1.5} fill="#000" opacity={0.42} stroke="none" />
          </g>
        ))}
      {legs.map((l) => (
        <LimbV3 key={'i' + l.s} pts={[l.hip, l.knee, l.ankle]} w={[thigh, shin]} fill={p} layer="ink" />
      ))}
      <path d={pelvis} fill={p} strokeWidth={CONTOUR * 2} />
      {legs.map((l) => (
        <LimbV3 key={'f' + l.s} pts={[l.hip, l.knee, l.ankle]} w={[thigh, shin]} fill={p} far={l.s < 0} layer="fill" seam={seamAt === undefined ? undefined : l.s > 0 ? seamAt : -seamAt} piping={piping ? {...piping, at: l.s > 0 ? 0.55 : -0.55} : undefined} />
      ))}
      <path d={pelvis} fill={p} stroke="none" />
      {kit.pants === 'print' && <PriyaLegPrint look={look} legs={legs} thigh={thigh} shin={shin} pelvis={pelvis} px={px} H={H} pw={pw} uid={uid} />}
      <defs>
        <clipPath id={`${uid}-pv`}>
          <path d={pelvis} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid}-pv)`}>
        <path d={`M ${px - pw - 2} ${H - 8} L ${px - 1.4} ${H - 8} L ${px} ${H + 10.4} L ${px - pw - 2} ${H + 9} Z`} fill={cutOf(farOf(p))} opacity={0.75} stroke="none" />
        {/* the jacket hem's cast shadow */}
        <path d={`M ${px - pw - 2} ${H - 8} L ${px + pw + 2} ${H - 8} L ${px + pw + 2} ${H + kit.hem + 3.4} C ${px + pw * 0.4} ${H + kit.hem + 5.4} ${px - pw * 0.4} ${H + kit.hem + 5.4} ${px - pw - 2} ${H + kit.hem + 3.4} Z`} fill="#000" opacity={dark ? 0.5 : 0.3} stroke="none" />
        {belt && (
          <g>
            <path d={`M ${px - pw - 2} ${H - 5.2 - tilt} L ${px + pw + 2} ${H - 5.2 + tilt} L ${px + pw + 2} ${H - 1.4 + tilt} L ${px - pw - 2} ${H - 1.4 - tilt} Z`} fill={mix(p, '#000', 0.35)} strokeWidth={DETAIL} />
            <rect x={px - 2.6} y={H - 5.8} width={5.2} height={5} rx={0.7} fill={kit.metal} strokeWidth={DETAIL} />
            <rect x={px - 1.5} y={H - 4.7} width={3} height={2.8} rx={0.3} fill={mix(p, '#000', 0.4)} stroke="none" />
            {[-1, 1].map((s) => (
              <rect key={s} x={px + s * pw * 0.62 - 0.9} y={H - 6} width={1.8} height={5.4} rx={0.4} fill={p} strokeWidth={0.35} />
            ))}
          </g>
        )}
      </g>
      {/* fly, pockets, crotch tension folds */}
      <path d={`M ${px} ${H - 1} L ${px} ${H + 9.6}`} strokeWidth={DETAIL} />
      {denim && <Stitch d={`M ${px + 1.3} ${H - 1} C ${px + 1.5} ${H + 4} ${px + 1} ${H + 6.4} ${px} ${H + 7.6}`} on="#6A4A10" />}
      {kit.pants === 'denim' && [-1, 1].map((s) => (
        <g key={'dn' + s}>
          {/* twin orange stitching on the front pockets, rivet, thigh fade */}
          <Stitch d={`M ${px + s * pw * 0.9} ${H + 1 + s * tilt} C ${px + s * pw * 0.66} ${H + 1.8} ${px + s * pw * 0.48} ${H + 3.4} ${px + s * pw * 0.42} ${H + 5.6}`} on="#6A4A10" />
          <circle cx={px + s * pw * 0.48} cy={H + 5.2} r={0.55} fill="#C98A3A" strokeWidth={0.25} />
        </g>
      ))}
      {[-1, 1].map((s) => (
        <g key={'pk' + s}>
          <path d={`M ${px + s * pw * 0.94} ${H - 0.6 + s * tilt} C ${px + s * pw * 0.7} ${H + 0.2} ${px + s * pw * 0.52} ${H + 2} ${px + s * pw * 0.48} ${H + 4.6}`} fill="none" strokeWidth={DETAIL} opacity={0.75} />
          <path d={`M ${px + s * 2} ${H + 8} C ${px + s * 5} ${H + 6.6} ${px + s * 8} ${H + 6.8} ${px + s * pw * 0.8} ${H + 8.2}`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.5} />
        </g>
      ))}
      {legs.map((l) => {
        const far = l.s < 0;
        const base = far ? farOf(p) : p;
        const mid: V = [(l.hip[0] + l.knee[0]) / 2, (l.hip[1] + l.knee[1]) / 2];
        const low: V = [l.knee[0] + (l.ankle[0] - l.knee[0]) * 0.6, l.knee[1] + (l.ankle[1] - l.knee[1]) * 0.6];
        return (
          <g key={'d' + l.s}>
            {/* creases behind the knee and where the shin bunches into the boot */}
            <path d={`M ${l.knee[0] - l.s * shin * 0.5} ${l.knee[1] - 10} c ${l.s * 2.4} 1 ${l.s * 3} 2.4 ${l.s * 3.4} 3.6`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.6} />
            <path d={`M ${l.knee[0] - l.s * shin * 0.5} ${l.knee[1] + 11} c ${l.s * 2.2} -1 ${l.s * 3} -2 ${l.s * 3.6} -3.4`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.6} />
            <path d={`M ${low[0] - shin * 0.42} ${low[1] + 6} c 2.4 1.2 4.4 1.2 ${shin * 0.6} 0.2`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.5} />
            {kit.pants === 'denim' && (
              <g>
                <path d={`M ${mid[0] + 1} ${mid[1] - 9} C ${mid[0] + 3.4} ${mid[1] - 3} ${mid[0] + 3} ${mid[1] + 6} ${mid[0] + 1} ${mid[1] + 11} C ${mid[0] - 2} ${mid[1] + 5} ${mid[0] - 1.6} ${mid[1] - 4} ${mid[0] + 1} ${mid[1] - 9} Z`} fill={lightOf(base, 0.2)} opacity={0.6} stroke="none" />
                <path d={`M ${low[0] - shin * 0.4} ${low[1] + 1} c 2.6 1.6 5 1.4 ${shin * 0.66} -0.4 M ${low[0] - shin * 0.36} ${low[1] - 5} c 2 1 3.6 1 ${shin * 0.4} 0`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.45} />
              </g>
            )}
            {kit.pants === 'cargo' && (
              <g transform={`translate(${mid[0] + l.s * thigh * 0.2} ${mid[1] + 1})`}>
                {/* cargo pocket on the thigh */}
                <rect x={-4.6} y={-6} width={9.2} height={12} rx={0.9} fill={mix(base, '#FFFFFF', 0.06)} strokeWidth={DETAIL} />
                <path d="M -4.9 -6.2 L 4.9 -6.2 L 4.9 -2.6 L 0 -1.4 L -4.9 -2.6 Z" fill={base} strokeWidth={DETAIL} />
                <rect x={-1.1} y={-3.2} width={2.2} height={1.8} rx={0.3} fill={INK} opacity={0.5} stroke="none" />
                <Stitch d="M -3.6 -1.6 L -3.6 5 L 3.6 5 L 3.6 -1.6" on={base} />
              </g>
            )}
            {kit.pants === 'armour' && (
              <g transform={`translate(${mid[0] + l.s * thigh * 0.16} ${mid[1] - 2})`}>
                {/* thigh vent zip + hip armour seam */}
                <path d={`M ${-l.s * 3} -5 L ${l.s * 2.4} 4`} stroke={INK} strokeWidth={1} />
                <path d={`M ${-l.s * 3} -5 L ${l.s * 2.4} 4`} stroke={kit.metal} strokeWidth={0.4} strokeDasharray="0.5 0.6" />
              </g>
            )}
            {kit.pants === 'mx' && (
              <g>
                <path d={`M ${mid[0] - thigh * 0.42} ${mid[1] - 2} L ${mid[0] + thigh * 0.42} ${mid[1] + 2}`} stroke={look.boots.accent} strokeWidth={2.2} opacity={far ? 0.6 : 0.9} />
                <path d={`M ${low[0] - shin * 0.5} ${low[1]} L ${low[0] + shin * 0.5} ${low[1]}`} stroke={V3_COLORS.dust} strokeWidth={shin * 1.2} opacity={0.2} strokeLinecap="butt" />
              </g>
            )}
            {kit.pants === 'classic' && <path d={`M ${mid[0] - thigh * 0.3} ${mid[1] - 6} c 1.6 3 1.2 7 -0.4 11`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.45} />}
            <Knee look={look} kit={kit} sk={sk} s={l.s} at={l.knee} />
          </g>
        );
      })}
      {legs.map((l) => (
        <Boot key={'b' + l.s} look={look} kit={kit} sk={sk} s={l.s} toe={l.toe} />
      ))}
      {/* trouser cuffs worn OVER the boot (riding jeans, classic trousers) */}
      {(denim || kit.pants === 'classic') &&
        legs.map((l) => {
          const far = l.s < 0;
          const base = far ? farOf(p) : p;
          const c = l.s * sk.feet;
          const w = shin * 0.5 + 1.1;
          const y = kit.pants === 'jeans' ? -19 : kit.pants === 'denim' ? -17.6 : -24;
          return (
            <g key={'cf' + l.s}>
              {kit.pants === 'denim' && <path d={`M ${c - shin * 0.48} ${y - 12} L ${c + shin * 0.48} ${y - 12} L ${c + w} ${y} L ${c - w} ${y} Z`} fill={base} stroke="none" />}
              <path d={`M ${c - w + 1} ${y - 8} L ${c + w - 1} ${y - 8} L ${c + w} ${y} L ${c - w} ${y} Z`} fill={base} stroke="none" />
              {kit.pants === 'denim' && <path d={`M ${c - shin * 0.48} ${y - 12} L ${c - shin * 0.12} ${y - 12} L ${c - w * 0.3} ${y + 0.6} L ${c - w + 0.4} ${y} Z`} fill={cutOf(base)} stroke="none" />}
              <path d={`M ${c - w + 1} ${y - 8} L ${c - w} ${y} M ${c + w - 1} ${y - 8} L ${c + w} ${y}`} strokeWidth={CONTOUR} />
              {kit.pants === 'jeans' ? (
                <g>
                  {/* rolled cuff showing the lighter inside of the denim */}
                  <path d={`M ${c - w - 0.5} ${y - 3.2} L ${c + w + 0.5} ${y - 3.2} L ${c + w + 0.5} ${y + 0.6} L ${c - w - 0.5} ${y + 0.6} Z`} fill={lightOf(base, 0.28)} strokeWidth={CONTOUR} />
                  <Stitch d={`M ${c - w} ${y - 1.4} L ${c + w} ${y - 1.4}`} on="#6A4A10" />
                </g>
              ) : kit.pants === 'denim' ? (
                <g>
                  {/* plain hem, double orange stitch, not rolled */}
                  <path d={`M ${c - w} ${y} C ${c - 2} ${y + 1.6} ${c + 2} ${y + 1.6} ${c + w} ${y}`} fill={base} strokeWidth={CONTOUR} />
                  <Stitch d={`M ${c - w + 0.4} ${y - 1.4} C ${c - 2} ${y + 0.2} ${c + 2} ${y + 0.2} ${c + w - 0.4} ${y - 1.4}`} on="#6A4A10" />
                  <path d={`M ${c - w + 1.4} ${y - 4.4} c 2.6 1.6 5.4 1.6 8 0.2`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.5} />
                </g>
              ) : (
                <g>
                  <path d={`M ${c - w} ${y} C ${c - 2} ${y + 1.4} ${c + 2} ${y + 1.4} ${c + w} ${y}`} fill="none" strokeWidth={CONTOUR} />
                  <Stitch d={`M ${c - w + 0.4} ${y - 1.6} C ${c - 2} ${y - 0.2} ${c + 2} ${y - 0.2} ${c + w - 0.4} ${y - 1.6}`} on={base} />
                </g>
              )}
            </g>
          );
        })}
      {extras && kit.pants === 'jeans' && (
        // worn patch on one knee: these jeans have history
        <path d={`M ${legs[1].knee[0] - 3} ${legs[1].knee[1] + 9} l 2 0.8 m 0.6 -1.8 l 2.2 1 m -3.4 2.2 l 2.4 0.8`} stroke={lightOf(p, 0.4)} strokeWidth={0.45} opacity={0.8} />
      )}
    </g>
  );
};
