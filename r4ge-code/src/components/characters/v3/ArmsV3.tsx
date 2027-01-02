import React, {useId} from 'react';
import {RiderLook} from '../looks';
import {V, add, angleOf, cleanId, deg, len, mul, norm, sub} from '../parts/geom';
import {CONTOUR, DETAIL, INK} from '../parts/ink';
import {isDark, lightOf, mix, shadowOf} from '../parts/color';
import {shadowSide} from '../parts/Limb';
import {HandFront, HandType} from '../parts/HandFront';
import {HeldProp, HeldPropView} from '../parts/props';
import {EXTRA_COLORS} from '../parts/extras';
import {LimbV3, Plate, S, Stitch, Tab, cutOf, farOf, rimOf, threadOf} from './shade';
import {Skel} from './build';
import {Kit, V3_COLORS, hasTrait} from './kit';
import {PriyaElbow, PriyaShoulder} from './Ep09Priya';
import {SleevePrint} from './Jersey';
// Episode 09: the generic hand slot
import {Held, HeldView, heldUnder} from '../ep09/hold';

export type ArmRigV3 = {
  s: number;
  S: V;
  E: V;
  W: V;
  def: {hand: HandType; hs?: number; z?: number; prop?: HeldProp; pocket?: boolean; pocketFill?: 'jacket' | 'pants'; behind?: boolean; held?: Held};
};

type P = {look: RiderLook; kit: Kit; sk: Skel; r: ArmRigV3};

/** Upper arm + the shoulder protection of this rider's jacket. */
export const UpperArmV3: React.FC<P> = ({look, kit, sk, r}) => {
  const uid = cleanId(useId());
  const j = look.jacket;
  const far = r.s < 0;
  const w = 12.6 * sk.arm;
  const d = norm(sub(r.E, r.S));
  const L = len(sub(r.E, r.S));
  const ua = angleOf(sub(r.E, r.S));
  const pad = add(r.S, mul(d, 1.6));
  const k = 0.94 + (sk.arm - 1) * 0.75;
  const panel = far ? farOf(j.panel) : j.panel;
  const base = far ? farOf(j.base) : j.base;
  const stripe = kit.jacket === 'adv' || kit.jacket === 'tight' || kit.jacket === 'worn' || kit.jacket === 'race';
  const pc = kit.jacket === 'worn' ? mix(panel, base, 0.4) : panel;
  const neon = kit.jacket === 'tight' && hasTrait(look, 'neon-piping');
  return (
    <g {...S}>
      <LimbV3 pts={[r.S, r.E]} w={w} fill={j.base} far={far} seam={kit.jacket === 'leather' || kit.jacket === 'open' ? -0.2 : undefined} />
      {kit.jacket === 'jersey' && (
        <g transform={`translate(${r.S[0]} ${r.S[1]}) rotate(${ua - 90})`}>
          <SleevePrint id={`${uid}-u`} w={w} from={0} to={L} len={sk.upper + sk.fore} side={r.s} out={r.s * w * 0.12} />
          <rect x={r.s < 0 ? -w / 2 : -w / 2} y={-w * 0.3} width={w * 0.34} height={L + w * 0.3} rx={w * 0.17} fill="#0A1022" opacity={far ? 0.16 : 0.08} stroke="none" />
          <path d={`M ${-w * 0.5} ${L * 0.86} c 2 1.4 4.4 1.2 ${w * 0.6} -0.8`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.4} />
        </g>
      )}
      {/* arm-local frame: origin at the shoulder, +y down the arm, +x toward the outside of the body */}
      <g transform={`translate(${r.S[0]} ${r.S[1]}) rotate(${ua - 90}) scale(${r.s} 1)`}>
        {stripe && <path d={`M ${w * 0.27} 4 L ${w * 0.27} ${L - 2}`} stroke={pc} strokeWidth={w * 0.36} strokeLinecap="round" />}
        {neon && (
          <g>
            <path d={`M ${w * 0.06} 6 L ${w * 0.06} ${L - 1}`} stroke={V3_COLORS.neonGlow} strokeWidth={2.4} opacity={0.22} />
            <path d={`M ${w * 0.06} 6 L ${w * 0.06} ${L - 1}`} stroke="#9CC2FF" strokeWidth={0.5} />
          </g>
        )}
        {kit.jacket === 'adv' && (
          <g>
            {/* reflective band + sleeve pocket */}
            <rect x={-w * 0.5} y={L * 0.5} width={w} height={2.2} fill={V3_COLORS.reflective} strokeWidth={DETAIL * 0.7} />
            <rect x={-w * 0.3} y={L * 0.62} width={w * 0.5} height={5} rx={0.6} fill={mix(base, '#000', 0.08)} strokeWidth={DETAIL * 0.8} />
          </g>
        )}
        {kit.jacket === 'plain' && (
          <g>
            {/* piping down the sleeve, reflective band round it */}
            <path d={`M ${w * 0.2} 6 L ${w * 0.2} ${L - 1}`} stroke={panel} strokeWidth={0.8} />
            <rect x={-w * 0.5} y={L * 0.56} width={w} height={2.4} fill={far ? farOf(V3_COLORS.reflective) : V3_COLORS.reflective} strokeWidth={DETAIL * 0.7} />
          </g>
        )}
        {kit.jacket === 'sport' && <path d={`M ${w * 0.24} 7 L ${w * 0.24} ${L - 1}`} stroke={panel} strokeWidth={0.8} />}
        {kit.jacket === 'open' && <path d={`M ${-w * 0.4} ${L * 0.52} c 2 1.2 4 1 ${w * 0.6} -0.6 M ${-w * 0.36} ${L * 0.72} c 2 1 3.6 0.8 ${w * 0.5} -0.4`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.55} />}
        {kit.jacket === 'leather' && <path d={`M ${-w * 0.42} ${L * 0.74} c 2 1.4 4.4 1.2 ${w * 0.7} -0.8 M ${-w * 0.4} ${L * 0.86} c 2 1.2 4 1 ${w * 0.6} -0.6`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.6} />}
        {kit.jacket === 'worn' && <path d={`M ${-w * 0.5} 3 L ${w * 0.5} 3 L ${w * 0.5} ${L * 0.4} L ${-w * 0.5} ${L * 0.55} Z`} fill="#F3EBD8" opacity={0.16} stroke="none" />}
      </g>
      {/* shoulder protection */}
      <g transform={`translate(${pad[0]} ${pad[1]}) rotate(${ua - 90}) scale(${r.s * k} ${k})`}>
        {kit.jacket === 'ridetop' && <PriyaShoulder look={look} far={far} />}
        {kit.jacket === 'race' && (
          <Plate
            d="M -8.8 -2.6 C -9 -8.8 -3 -10.6 1.4 -10.4 C 6.4 -10.2 9.8 -7.6 10 -3 C 10.2 2 8.4 7.4 3.4 9.2 L -1 10.2 L -5.6 7.6 C -8.2 5 -8.8 1 -8.8 -2.6 Z"
            fill={lightOf(panel, 0.04)}
            lit="M 1.4 -9.7 C 6 -9.5 9 -7.2 9.3 -3 C 9.4 1 8.2 5 5.4 7.6"
            dark="M -8.2 -1 C -8 3 -7 5.6 -5.2 7.2 L -1 9.6"
          >
            <path d="M -8.4 -1.4 C -3 1.6 4 1.6 9.6 -1.6 M -6.6 4.4 C -2 6.8 3 6.8 7.6 4" fill="none" strokeWidth={DETAIL} opacity={0.8} />
            <path d="M -2.4 -6.6 l 4.8 0 M -2.2 -5 l 4.4 0" stroke={INK} strokeWidth={0.55} opacity={0.7} />
          </Plate>
        )}
        {kit.jacket === 'leather' && (
          <g>
            <path d="M -8.6 -3 C -8.8 -8.8 7.8 -9.8 8.8 -3.4 C 9.6 2.6 7.2 8 0 8.8 C -7.2 8 -9 3 -8.6 -3 Z" fill={panel} strokeWidth={CONTOUR} />
            {/* diamond quilting, kept inside the pad */}
            <path d="M -5.6 -7 L 2.6 7.6 M -1.6 -8.4 L 6 5 M 2.6 -8.4 L 8 1 M -8 -2.6 L -2 8 M 5.6 -7 L -2.6 7.6 M 1.6 -8.4 L -6 5 M -2.6 -8.4 L -8 1 M 8 -2.6 L 2 8" fill="none" stroke={threadOf(panel)} strokeWidth={0.32} opacity={0.6} />
            <Stitch d="M -7.4 -2.6 C -7.4 -7.2 6.6 -8.2 7.6 -3 C 8.2 1.8 6.2 6.6 0 7.4 C -6.2 6.6 -7.6 2.4 -7.4 -2.6 Z" on={panel} />
            <path d="M 2 -8.2 C 6 -7.6 8 -5.4 8.2 -2.4" fill="none" stroke={rimOf(j.panel)} strokeWidth={0.9} />
          </g>
        )}
        {kit.jacket === 'adv' && (
          <Plate d="M -8.4 -3 C -8.6 -8.6 7.6 -9.6 8.6 -3.4 C 9.4 2.4 7 7.6 0 8.4 C -7 7.6 -8.8 3 -8.4 -3 Z" fill={panel} lit="M 2 -8 C 6 -7.4 8 -5.2 8.1 -2.2 C 8.2 0.6 7.4 3 6 4.8" dark="M -7.8 -1 C -7.8 2.6 -6.6 5.4 -3.6 7">
            <path d="M -7.8 1 C -3 3 3 3 8.4 0.6" fill="none" strokeWidth={DETAIL} opacity={0.75} />
            <rect x={-3.4} y={3.6} width={6.8} height={1.7} rx={0.4} fill={V3_COLORS.reflective} strokeWidth={0.3} />
            <path d="M -2 -5.4 l 4 0 M -1.8 -4 l 3.6 0 M -1.6 -2.6 l 3.2 0" stroke={INK} strokeWidth={0.5} opacity={0.6} />
          </Plate>
        )}
        {kit.jacket === 'open' && (
          <g>
            {/* soft textile shoulder: armour inside, only the seam and creases show */}
            <path d="M -8 -2.6 C -8.2 -7.6 7.2 -8.6 8.2 -3 C 8.8 1.6 6.6 5.6 0 6.4 C -6.6 5.6 -8.4 2 -8 -2.6 Z" fill={panel} strokeWidth={CONTOUR} />
            <Stitch d="M -6.8 -2.2 C -6.8 -6.2 6 -7 6.9 -2.6 C 7.4 1 5.6 4.2 0 5 C -5.6 4.2 -7 1.4 -6.8 -2.2 Z" on={panel} />
            <path d="M -5 0.6 c 3 1.6 6 1.4 9 -0.6" fill="none" strokeWidth={DETAIL * 0.8} opacity={0.5} />
            <path d="M 2 -7.2 C 5.6 -6.6 7.4 -4.8 7.6 -2.2" fill="none" stroke={rimOf(j.panel)} strokeWidth={0.8} />
          </g>
        )}
        {kit.jacket === 'plain' && (
          <g>
            {/* soft textile shoulder, armour inside: a piped seam, no plate */}
            <path d="M -8 -2.6 C -8.2 -7.8 7 -8.8 8 -3 C 8.6 1.8 6.4 6 0 6.8 C -6.6 6 -8.4 2 -8 -2.6 Z" fill={lightOf(base, 0.07)} strokeWidth={CONTOUR} />
            <path d="M -7.4 1.4 C -3 4.4 3.4 4.2 7.6 0.4" fill="none" stroke={INK} strokeWidth={1.5} />
            <path d="M -7.4 1.4 C -3 4.4 3.4 4.2 7.6 0.4" fill="none" stroke={panel} strokeWidth={0.8} />
            <path d="M 2 -7.4 C 5.6 -6.8 7.2 -5 7.4 -2.4" fill="none" stroke={rimOf(j.base)} strokeWidth={0.8} />
          </g>
        )}
        {kit.jacket === 'sport' && (
          <Plate d="M -8.4 -2.6 C -8.6 -8.6 -3 -10 1.2 -9.8 C 6 -9.6 9 -7.2 9.2 -3 C 9.4 1.6 7.6 5.6 3 7.2 L -3.6 6.4 C -7 4.4 -8.4 1 -8.4 -2.6 Z" fill={far ? farOf(j.trim) : j.trim} lit="M 1.2 -9.1 C 5.6 -8.9 8.4 -6.8 8.6 -3 C 8.7 0.4 7.6 3.4 5 5.2" dark="M -7.8 -1 C -7.6 2.4 -6.4 4.6 -3.4 5.8">
            <path d="M -6.6 3.6 L -3.6 6.4 L 3 7.2 L 6.4 4.6" fill="none" stroke={panel} strokeWidth={0.9} />
            <path d="M -3 -6.4 l 5.4 -0.2 M -2.6 -4.8 l 4.8 -0.2" stroke={INK} strokeWidth={0.55} opacity={0.7} />
          </Plate>
        )}
        {kit.jacket === 'tight' && (
          <g>
            {/* glossy race shoulder with a metal slider */}
            <path d="M -8.2 -2.6 C -8.4 -8.6 -3 -10 1.2 -9.8 C 6 -9.6 9 -7.2 9.2 -3 C 9.4 2 7.4 7 2 8.6 C -4 8.4 -8.2 4 -8.2 -2.6 Z" fill={panel} strokeWidth={CONTOUR} />
            <path d="M -8.2 -2.6 C -8.2 1 -6.8 5 -3.6 7.2 C -5 3 -5 -3 -3 -9.2 C -6.2 -8.4 -8.2 -6 -8.2 -2.6 Z" fill={cutOf(panel)} stroke="none" opacity={0.85} />
            <ellipse cx={1.6} cy={-4.4} rx={4.4} ry={3} fill="#B9C2D0" strokeWidth={DETAIL} transform="rotate(-12 1.6 -4.4)" />
            <ellipse cx={1.6} cy={-4.4} rx={2.8} ry={1.7} fill="#7D8794" stroke="none" transform="rotate(-12 1.6 -4.4)" />
            <path d="M 0.2 -6.2 C 2 -6.8 4 -6.4 5 -5.2" fill="none" stroke="#FFFFFF" strokeWidth={0.6} opacity={0.9} />
            <path d="M 5.6 -1 C 7.4 1 7 4.6 4.6 6.6" fill="none" stroke="#FFFFFF" strokeWidth={0.9} opacity={0.75} />
            <path d="M -8.2 -2.6 C -8.4 -8.6 -3 -10 1.2 -9.8 C 6 -9.6 9 -7.2 9.2 -3" fill="none" stroke="#9CC2FF" strokeWidth={0.45} />
          </g>
        )}
        {kit.jacket === 'worn' && (
          <Plate d="M -9 -3 C -9.2 -9.2 8.2 -10.2 9.2 -3.6 C 10 2.6 7.6 8.2 0 9 C -7.6 8.2 -9.4 3.2 -9 -3 Z" fill={mix(panel, '#E9E2D0', 0.22)} lit="M 2 -8.6 C 6.4 -8 8.6 -5.6 8.7 -2.4 C 8.8 0.8 7.8 3.4 6.4 5.2" dark="M -8.4 -1 C -8.4 2.8 -7 5.8 -3.8 7.6">
            <path d="M -8.4 1 C -3 3.2 3 3.2 9 0.6" fill="none" strokeWidth={DETAIL} opacity={0.75} />
            {/* scuffs */}
            <path d="M -4 -5.6 l 3.4 1.2 M -2.6 -3.6 l 2.6 0.8 M 2 5 l 2.4 -1.4" stroke="#E9E2D0" strokeWidth={0.4} opacity={0.7} />
          </Plate>
        )}
      </g>
    </g>
  );
};

const angDiff = (a: number, b: number) => Math.abs((((a - b) % 360) + 540) % 360 - 180);

/** Forearm, elbow protection, cuff, glove (gauntlet or short), knuckle guard, wrist-watch, pockets. */
export const ForearmV3: React.FC<P & {frame: number; handRot: number; extras: boolean}> = ({look, kit, sk, r, frame, handRot, extras}) => {
  const uid = cleanId(useId());
  const j = look.jacket;
  const d = r.def;
  const far = r.s < 0;
  const w = 10.8 * sk.arm;
  const fd = norm(sub(r.W, r.E));
  const pushed = kit.jacket === 'open' && !d.pocket; // Latif shoves his sleeves up
  const cuffEnd = add(r.W, mul(fd, d.pocket ? 1.5 : pushed ? -6.4 : -1.5));
  const o = mul(shadowSide(r.E, r.W), -w * 0.28);
  const ua = angleOf(sub(r.E, r.S));
  const fa = angleOf(sub(r.W, r.E));
  const hs = d.hs ?? 1;
  const base = far ? farOf(j.base) : j.base;
  const panel = far ? farOf(j.panel) : j.panel;
  const trim = far ? farOf(j.trim) : j.trim;
  const prop = d.prop ? <HeldPropView p={d.prop} frame={frame} /> : null;
  const aligned = angDiff(handRot, deg(Math.atan2(-fd[0], fd[1]))) < 38;
  const g0 = look.gloves;
  const gb = isDark(g0.base) ? lightOf(g0.base, 0.1) : g0.base;
  const stripe = kit.jacket === 'adv' || kit.jacket === 'tight' || kit.jacket === 'worn' || kit.jacket === 'race';
  const pc = kit.jacket === 'worn' ? mix(panel, base, 0.4) : panel;
  const k = 0.94 + (sk.arm - 1) * 0.75;
  const watch = extras && hasTrait(look, 'wrist-watch') && r.s > 0 && !d.pocket && d.prop?.kind !== 'watch';
  const fist = d.hand === 'fist' || d.hand === 'point';
  const knuckleFill = kit.jacket === 'tight' || kit.jacket === 'sport' ? look.jacket.panel : '#2B2D31';
  return (
    <g {...S}>
      {pushed && (
        // the hoodie sleeve shows below the shoved-up jacket cuff
        <LimbV3 pts={[cuffEnd, add(r.W, mul(fd, -1.5))]} w={w * 0.86} fill={EXTRA_COLORS.hoodie} far={far} />
      )}
      <LimbV3 pts={[r.E, cuffEnd]} w={w} fill={j.base} far={far} seam={kit.jacket === 'leather' || kit.jacket === 'open' ? -0.2 : undefined} />
      {kit.jacket === 'jersey' && (
        <g>
          <g transform={`translate(${r.E[0]} ${r.E[1]}) rotate(${fa - 90}) translate(0 ${-sk.upper})`}>
            <SleevePrint id={`${uid}-f`} w={w} from={sk.upper} to={sk.upper + len(sub(cuffEnd, r.E))} len={sk.upper + sk.fore + 6} side={r.s} out={r.s * w * 0.12} />
            <rect x={-w / 2} y={sk.upper - w * 0.4} width={w * 0.34} height={len(sub(cuffEnd, r.E)) + w * 0.6} rx={w * 0.17} fill="#0A1022" opacity={far ? 0.16 : 0.08} stroke="none" />
          </g>
          {/* cloth runs over the elbow: the round end of the forearm must not show as a doll's joint */}
          <g transform={`translate(${r.S[0]} ${r.S[1]}) rotate(${ua - 90})`}>
            <SleevePrint id={`${uid}-e`} w={w * 0.98} from={len(sub(r.E, r.S)) - w * 0.2} to={len(sub(r.E, r.S)) - w * 0.04} len={sk.upper + sk.fore} side={r.s} out={r.s * w * 0.12} />
          </g>
        </g>
      )}
      {stripe && <line x1={r.E[0] + o[0]} y1={r.E[1] + o[1]} x2={cuffEnd[0] + o[0]} y2={cuffEnd[1] + o[1]} stroke={pc} strokeWidth={w * 0.33} strokeLinecap="round" />}
      {/* forearm-local frame: origin at the elbow, +x down the forearm */}
      <g transform={`translate(${r.E[0]} ${r.E[1]}) rotate(${fa})`}>
        {(() => {
          const L = len(sub(cuffEnd, r.E));
          return (
            <g>
              {/* folds inside the elbow, bunching at the cuff */}
              <path d={`M 3.4 ${-w * 0.42} c 1.4 2.4 1.4 5 0 ${w * 0.6}`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.5} />
              {pushed ? (
                <g>
                  <path d={`M ${L - 2.6} ${-w * 0.56} L ${L + 0.4} ${-w * 0.56} L ${L + 0.4} ${w * 0.56} L ${L - 2.6} ${w * 0.56} Z`} fill={trim} strokeWidth={CONTOUR} />
                  <path d={`M ${L - 6} ${-w * 0.4} c 1 2 1 4 0 ${w * 0.5} M ${L - 9} ${-w * 0.36} c 1 2 1 3.6 0 ${w * 0.44}`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.55} />
                </g>
              ) : (
                !d.pocket && (
                  <g>
                    <path d={`M ${L - 5.6} ${-w * 0.5} L ${L - 5.6} ${w * 0.5}`} strokeWidth={DETAIL} opacity={0.7} />
                    <g transform={`translate(${L - 4.6} ${w * 0.12}) rotate(90)`}>
                      <Tab fill={trim} len={w * 0.36} h={2.2} />
                    </g>
                  </g>
                )
              )}
              {kit.jacket === 'adv' && <rect x={L * 0.5} y={-w * 0.5} width={2} height={w} fill={V3_COLORS.reflective} strokeWidth={DETAIL * 0.7} />}
              {kit.jacket === 'sport' && <path d={`M 5 ${-w * 0.2} L ${L - 6} ${-w * 0.2}`} stroke={panel} strokeWidth={0.8} />}
              {kit.jacket === 'tight' && hasTrait(look, 'neon-piping') && (
                <g>
                  <path d={`M 5 ${-w * 0.06} L ${L - 3} ${-w * 0.06}`} stroke={V3_COLORS.neonGlow} strokeWidth={2.2} opacity={0.22} />
                  <path d={`M 5 ${-w * 0.06} L ${L - 3} ${-w * 0.06}`} stroke="#9CC2FF" strokeWidth={0.5} />
                </g>
              )}
            </g>
          );
        })()}
      </g>
      {/* elbow protection */}
      <g transform={`translate(${r.E[0]} ${r.E[1]}) rotate(${ua}) scale(${k})`}>
        {kit.jacket === 'ridetop' && <PriyaElbow look={look} far={far} />}
        {(kit.jacket === 'race' || kit.jacket === 'sport') && (
          <Plate d="M -5.6 -5 L -1 -7 L 4.6 -5 L 6 0 L 4.6 5 L -1 7 L -5.6 5 Z" fill={trim} lit="M -1 -6.4 L 4.3 -4.5 L 5.4 0" dark="M -5 4.4 L -1 6.4 L 4 4.6">
            <path d="M -5.4 0 L 5.8 0" strokeWidth={DETAIL} opacity={0.7} />
          </Plate>
        )}
        {(kit.jacket === 'adv' || kit.jacket === 'tight') && (
          <Plate d="M -5.4 0 C -5.4 -8.6 5.4 -8.6 5.4 0 C 5.4 8.6 -5.4 8.6 -5.4 0 Z" fill={kit.jacket === 'tight' ? panel : trim} lit="M -1 -5.8 C 3 -5.8 4.8 -3 4.8 0" dark="M -4.8 1 C -4.4 4 -2.4 5.8 0 5.9">
            {kit.jacket === 'tight' ? <ellipse cx={0.4} cy={0} rx={2.6} ry={3.4} fill="#B9C2D0" strokeWidth={0.4} /> : <path d="M 0 -6 L 0 6" strokeWidth={DETAIL} opacity={0.7} />}
          </Plate>
        )}
        {kit.jacket === 'leather' && (
          <g>
            <ellipse cx={0} cy={0} rx={5.6} ry={6.8} fill={panel} strokeWidth={CONTOUR} />
            <ellipse cx={0} cy={0} rx={4.5} ry={5.7} fill="none" stroke={threadOf(panel)} strokeWidth={0.32} strokeDasharray="1 1" />
            <path d="M -3 -2 c 2 1 4 1 6 -0.4 M -3 1.4 c 2 1 4 1 6 -0.4" fill="none" strokeWidth={DETAIL * 0.8} opacity={0.6} />
            <path d="M -1 -6 C 2.6 -6 4.8 -3.4 4.9 -0.4" fill="none" stroke={rimOf(j.panel)} strokeWidth={0.7} />
          </g>
        )}
        {(kit.jacket === 'open' || kit.jacket === 'plain') && (
          <g>
            <ellipse cx={0} cy={0} rx={5.2} ry={6.2} fill={mix(base, '#000', 0.1)} strokeWidth={DETAIL} />
            <path d="M -3.4 -2.6 c 2.4 1.4 4.6 1.2 6.8 -0.6 M -3.2 1 c 2.2 1.2 4.4 1 6.4 -0.6" fill="none" strokeWidth={DETAIL * 0.8} opacity={0.6} />
          </g>
        )}
        {kit.jacket === 'worn' && (
          <g>
            {/* elbow patch, hand-sewn */}
            <rect x={-5.4} y={-6.4} width={10.8} height={12.8} rx={1.4} fill={mix(base, '#6B5A3E', 0.6)} strokeWidth={CONTOUR} transform="rotate(6)" />
            {[-4.6, -2, 0.6, 3.2].map((y) => (
              <path key={y} d={`M -5.9 ${y} l 1.4 0.9 M 4.4 ${y + 0.6} l 1.4 0.9`} stroke={threadOf(base)} strokeWidth={0.34} />
            ))}
            <path d="M -2 -3 l 3 5 M 1.4 -3.4 l -3 5.4" stroke={shadowOf(base)} strokeWidth={0.34} opacity={0.6} />
          </g>
        )}
      </g>
      {d.pocket ? (
        d.pocketFill === 'jacket' ? (
          // hand buried in the jacket's slanted hand-warmer pocket
          <g transform={`translate(${r.W[0]} ${r.W[1]}) rotate(${r.s * -24})`}>
            <path d={`M ${-r.s * 7.4} -2.4 L ${r.s * 7.4} -2.4 L ${r.s * 7.4} 7.6 C ${r.s * 2} 9.6 ${-r.s * 3} 9.6 ${-r.s * 7.4} 7.6 Z`} fill={base} stroke="none" />
            <path d={`M ${-r.s * 7.4} -2.4 L ${r.s * 7.4} -2.4`} stroke={INK} strokeWidth={1.3} />
            <Stitch d={`M ${-r.s * 7.2} -0.9 L ${r.s * 7.2} -0.9`} on={j.base} />
            <path d={`M ${-r.s * 4} 3 c ${r.s * 2.6} 1.6 ${r.s * 5.4} 1.4 ${r.s * 8} -0.6`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.5} />
          </g>
        ) : (
          <g transform={`translate(${r.W[0]} ${r.W[1]})`}>
            <path d={`M ${-r.s * 6.4} -1.4 C ${-r.s * 2} 1.6 ${r.s * 3} 1.6 ${r.s * 6.4} -0.4 L ${r.s * 6.4} 6 L ${-r.s * 6.4} 6 Z`} fill={far ? farOf(look.pants) : look.pants} stroke="none" />
            <path d={`M ${-r.s * 6.4} -1.4 C ${-r.s * 2} 1.6 ${r.s * 3} 1.6 ${r.s * 6.4} -0.4`} fill="none" strokeWidth={CONTOUR} />
            <Stitch d={`M ${-r.s * 6.2} 0.2 C ${-r.s * 2} 3.1 ${r.s * 3} 3.1 ${r.s * 6.2} 1.1`} on={look.pants} />
          </g>
        )
      ) : (
        <g transform={`translate(${r.W[0]} ${r.W[1]}) rotate(${handRot}) scale(${hs * r.s} ${hs})`}>
          {/* long gauntlet cuff over the sleeve */}
          {kit.cuffs === 'gauntlet' && aligned && (
            <g>
              <path d="M -8 -13 L 8 -13 L 6.8 -5.6 L -6.8 -5.6 Z" fill={gb} strokeWidth={CONTOUR} />
              <path d="M -8 -13 L -3 -13 L -2.6 -5.6 L -6.8 -5.6 Z" fill={shadowOf(g0.base)} stroke="none" />
              <path d="M -7.5 -9.6 L 7.5 -9.6" strokeWidth={DETAIL} />
              <rect x={-1.2} y={-10.8} width={5.4} height={2.4} rx={0.5} fill={g0.knuckle} strokeWidth={DETAIL * 0.8} />
              <path d="M 6.6 -12.2 L 5.8 -6.4" stroke={rimOf(g0.base)} strokeWidth={0.7} />
              {extras && hasTrait(look, 'red-glove-tab') && <rect x={-6.2} y={-12.2} width={3.6} height={2} rx={0.4} fill={V3_COLORS.redTab} strokeWidth={0.3} />}
            </g>
          )}
          {prop && !d.prop?.over && prop}
          {/* Episode 09: item held in this hand, behind the fingers */}
          {d.held && heldUnder(d.held) && <HeldView h={d.held} look={look} handRot={handRot} side={r.s} hs={hs} />}
          <HandFront look={look} type={d.hand} />
          {/* hard knuckle guard */}
          {kit.knuckles && fist && (
            <g>
              <path d="M -4.8 5.2 C -2 4 2 4 5 5.2 L 5 8.4 C 2 7.5 -2 7.5 -5 8.4 Z" fill={knuckleFill} strokeWidth={DETAIL} />
              <path d="M -2.6 4.9 L -2.6 7.8 M 0 4.6 L 0 7.6 M 2.6 4.9 L 2.6 7.8" stroke={INK} strokeWidth={0.35} opacity={0.7} />
              <path d="M -4 5.5 C -2 4.7 2 4.7 4.2 5.5" fill="none" stroke={lightOf(knuckleFill, 0.5)} strokeWidth={0.45} />
            </g>
          )}
          {kit.knuckles && d.hand === 'flat' && (
            <g>
              <path d="M -4.8 6.6 C -2 5.4 2 5.4 5 6.6 L 5 10.4 C 2 9.4 -2 9.4 -5 10.4 Z" fill={knuckleFill} strokeWidth={DETAIL} />
              <path d="M -4 6.9 C -2 6.1 2 6.1 4.2 6.9" fill="none" stroke={lightOf(knuckleFill, 0.5)} strokeWidth={0.45} />
            </g>
          )}
          {/* short cuff: the sleeve closes over the glove with a strap */}
          {kit.cuffs === 'short' && aligned && !pushed && (
            <g>
              <path d="M -7.2 -7.6 L 7.2 -7.6 L 6.9 -3.2 L -6.9 -3.2 Z" fill={trim} strokeWidth={CONTOUR} />
              <rect x={-0.6} y={-6.6} width={5} height={2.4} rx={0.5} fill={mix(trim, '#000', 0.25)} strokeWidth={0.3} />
              <path d="M 6.2 -7 L 6 -3.8" stroke={rimOf(j.trim)} strokeWidth={0.6} />
            </g>
          )}
          {pushed && aligned && (
            <g>
              {/* ribbed hoodie cuff */}
              <path d="M -6.6 -7 L 6.6 -7 L 6.2 -2.8 L -6.2 -2.8 Z" fill={far ? farOf(EXTRA_COLORS.hoodie) : EXTRA_COLORS.hoodie} strokeWidth={CONTOUR} />
              {[-4, -2, 0, 2, 4].map((x) => (
                <path key={x} d={`M ${x} -6.6 L ${x * 0.94} -3.2`} stroke={shadowOf(EXTRA_COLORS.hoodie)} strokeWidth={0.4} />
              ))}
            </g>
          )}
          {watch && <HeldPropView p={{kind: 'watch', y: -2.6, over: true}} frame={frame} />}
          {prop && d.prop?.over && prop}
          {/* Episode 09: item held in this hand, in front of it */}
          {d.held && !heldUnder(d.held) && <HeldView h={d.held} look={look} handRot={handRot} side={r.s} hs={hs} />}
        </g>
      )}
    </g>
  );
};
