import {staticFile} from 'remotion';
import React from 'react';
import {RiderLook} from '../looks';
import {CONTOUR, DETAIL, INK} from '../parts/ink';
import {isDark, lightOf, mix, shadowOf} from '../parts/color';
import {ClawMark, EXTRA_COLORS} from '../parts/extras';
import {COOL, S, Stitch, Tab, Vents, Zip, bevelOf, cutOf, rimOf, threadOf} from './shade';
import {Skel, hash01} from './build';
import {Kit, V3_COLORS, hasTrait} from './kit';
import {PriyaCollar, PriyaTop} from './Ep09Priya';
import {JerseyBody, JerseyCollar, NameBack, NameTag} from './Jersey';

const n = (v: number) => v.toFixed(2);

/** Torso geometry for a skeleton: everything the jacket drawings and the accessories hang off. */
export const torsoGeo = (sk: Skel, kit: Kit, sy: number) => {
  const S0 = sk.shoulderY;
  const H = sk.hipY;
  /** shoulder-line relative y (follows the shrug) */
  const Ys = (d: number) => S0 + d + sy;
  /** 0 = shoulder line … 1 = hip line (the shrug fades out down the torso) */
  const T = (f: number) => S0 + (H - S0) * f + sy * Math.max(0, 1 - 2.4 * f);
  const cw = sk.chest;
  const ww = sk.waist;
  const hw = sk.hem;
  const tip = sk.slump * 3;
  const hemY = H + kit.hem;
  const bulge = sk.belly * 2.6;
  const sag = 1.8 + sk.belly * 2.4;
  const half = (s: number, hemDy: number) => {
    const midX = cw - 2.6 + (ww - (cw - 2.6)) * 0.55 + sk.belly * 2;
    return {
      up:
        `C ${n(s * (hw + 0.1))} ${n(hemY + hemDy - 5)} ${n(s * (ww + bulge))} ${n(T(0.86))} ${n(s * (ww + bulge * 0.6))} ${n(T(0.74))} ` +
        `C ${n(s * (ww + bulge))} ${n(T(0.6))} ${n(s * midX)} ${n(T(0.48))} ${n(s * (cw - 2.6))} ${n(T(0.33))} ` +
        `C ${n(s * (cw + 0.2))} ${n(T(0.2) + tip * 0.4)} ${n(s * (cw + 2.6))} ${n(Ys(1 + tip))} ${n(s * cw)} ${n(Ys(-3 + tip))} ` +
        `C ${n(s * cw * 0.82)} ${n(Ys(-6.6 + tip * 0.5))} ${n(s * cw * 0.53)} ${n(Ys(-7 + tip * 0.15))} ${n(s * 7.4)} ${n(Ys(-7.6))}`,
      down:
        `C ${n(s * cw * 0.53)} ${n(Ys(-7 + tip * 0.15))} ${n(s * cw * 0.82)} ${n(Ys(-6.6 + tip * 0.5))} ${n(s * cw)} ${n(Ys(-3 + tip))} ` +
        `C ${n(s * (cw + 2.6))} ${n(Ys(1 + tip))} ${n(s * (cw + 0.2))} ${n(T(0.2) + tip * 0.4)} ${n(s * (cw - 2.6))} ${n(T(0.33))} ` +
        `C ${n(s * midX)} ${n(T(0.48))} ${n(s * (ww + bulge))} ${n(T(0.6))} ${n(s * (ww + bulge * 0.6))} ${n(T(0.74))} ` +
        `C ${n(s * (ww + bulge))} ${n(T(0.86))} ${n(s * (hw + 0.1))} ${n(hemY + hemDy - 5)} ${n(s * hw)} ${n(hemY + hemDy)}`,
    };
  };
  // Latif's open jacket hangs unevenly
  const dL = kit.jacket === 'open' ? 2.8 : 0;
  const dR = kit.jacket === 'open' ? -0.6 : 0;
  const L = half(-1, dL);
  const R = half(1, dR);
  const outline =
    `M ${n(-7.4)} ${n(Ys(-7.6))} ${L.down} ` +
    `C ${n(-hw * 0.45)} ${n(hemY + dL + sag)} ${n(hw * 0.45)} ${n(hemY + dR + sag)} ${n(hw)} ${n(hemY + dR)} ${R.up} Z`;
  return {S0, H, Ys, T, cw, ww, hw, tip, hemY, bulge, sag, dL, dR, outline};
};
export type TorsoGeo = ReturnType<typeof torsoGeo>;

type P = {look: RiderLook; kit: Kit; sk: Skel; g: TorsoGeo; uid: string; frame: number; extras: boolean; /** seen from behind (jersey, or a jacket with a name) */ back?: boolean};

// ───────────────────────────────────────────────────────────── jacket cuts

/** Captain: fitted race-cut textile, sculpted chest armour, waist belt, spotless. */
const RaceJacket: React.FC<P> = ({look, kit, g, extras}) => {
  const j = look.jacket;
  const {Ys, T, cw, ww, hemY} = g;
  const plate = lightOf(j.panel, 0.05);
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${s * (cw + 5)} ${T(0.24)} L ${s * cw * 0.76} ${T(0.31)} C ${s * ww * 0.94} ${T(0.5)} ${s * ww * 0.7} ${T(0.7)} ${s * ww * 0.74} ${hemY + 5} L ${s * (cw + 9)} ${hemY + 5} Z`} fill={j.panel} stroke="none" />
          <path d={`M ${s * cw * 0.76} ${T(0.31)} C ${s * ww * 0.94} ${T(0.5)} ${s * ww * 0.7} ${T(0.7)} ${s * ww * 0.74} ${hemY + 5}`} fill="none" strokeWidth={DETAIL} />
          <Stitch d={`M ${s * (cw * 0.76 - 1)} ${T(0.32)} C ${s * (ww * 0.94 - 1)} ${T(0.5)} ${s * (ww * 0.7 - 1)} ${T(0.7)} ${s * (ww * 0.74 - 1)} ${hemY}`} on={j.base} />
          {/* sculpted chest plate */}
          <path d={`M ${s * 3} ${Ys(0.6)} L ${s * cw * 0.74} ${Ys(-2.4)} L ${s * cw * 0.82} ${Ys(7)} L ${s * cw * 0.52} ${T(0.36)} L ${s * 3} ${T(0.32)} Z`} fill={plate} strokeWidth={DETAIL} />
          <path d={`M ${s * 3} ${Ys(0.6)} L ${s * cw * 0.74} ${Ys(-2.4)} ${s > 0 ? `L ${cw * 0.82} ${Ys(7)}` : ''}`} fill="none" stroke={bevelOf(plate)} strokeWidth={0.55} opacity={0.8} />
          <path d={`M ${s * 3.6} ${T(0.3)} L ${s * cw * 0.5} ${T(0.335)}`} stroke={cutOf(plate)} strokeWidth={0.9} />
          {/* chest vent zip */}
          <Zip d={`M ${s * 6.4} ${Ys(6.8)} L ${s * cw * 0.64} ${Ys(4)}`} metal={kit.metal} pull={[s * cw * 0.64, Ys(4)]} ang={s * -60} w={0.9} />
          {/* reflective piping along the yoke */}
          <path d={`M ${s * cw * 0.98} ${Ys(1.6)} C ${s * cw * 0.7} ${Ys(-1)} ${s * cw * 0.45} ${Ys(-4)} ${s * 7.4} ${Ys(-7)}`} fill="none" stroke="#8E9399" strokeWidth={0.5} opacity={0.85} />
          {/* rib stretch panel */}
          {[0.43, 0.48, 0.53, 0.58].map((f) => (
            <path key={f} d={`M ${s * 3.4} ${T(f)} L ${s * ww * 0.6} ${T(f) - 0.6}`} stroke={lightOf(j.base, 0.2)} strokeWidth={0.4} opacity={0.8} />
          ))}
          {/* waist adjuster */}
          <g transform={`translate(${s * ww * 0.5} ${T(0.7)}) scale(${s} 1)`}>
            <Tab fill={j.trim} len={4.6} h={2} />
          </g>
        </g>
      ))}
      {/* asymmetric race zip under a storm flap */}
      <path d={`M 1.8 ${Ys(-7.4)} C 3 ${T(0.2)} 2.8 ${T(0.6)} 1.8 ${hemY + 3} L 5.2 ${hemY + 3} C 6 ${T(0.6)} 6.2 ${T(0.2)} 5 ${Ys(-7.4)} Z`} fill={lightOf(j.base, 0.04)} stroke="none" />
      <Zip d={`M 3.4 ${Ys(-7)} C 4.6 ${T(0.2)} 4.2 ${T(0.6)} 3.2 ${hemY + 2}`} metal={kit.metal} pull={[3.6, Ys(-4.4)]} />
      <Stitch d={`M 5.6 ${Ys(-6.6)} C 6.8 ${T(0.2)} 6.4 ${T(0.6)} 5.4 ${hemY + 2}`} on={j.base} />
      {/* waist belt + buckle */}
      <path d={`M -40 ${T(0.82)} C -10 ${T(0.85)} 10 ${T(0.85)} 40 ${T(0.82)} L 40 ${T(0.925)} C 10 ${T(0.955)} -10 ${T(0.955)} -40 ${T(0.925)} Z`} fill={j.trim} strokeWidth={DETAIL} />
      <Stitch d={`M -40 ${T(0.84)} C -10 ${T(0.87)} 10 ${T(0.87)} 40 ${T(0.84)}`} on={j.trim} />
      <rect x={-3.4} y={T(0.835)} width={6.8} height={T(0.955) - T(0.835) + 0.4} rx={0.9} fill="#3C3E44" strokeWidth={DETAIL} />
      <rect x={-2.1} y={T(0.86)} width={4.2} height={T(0.93) - T(0.86)} rx={0.5} fill="#1B1C1F" stroke="none" />
      <path d={`M -2.9 ${T(0.845)} L 2.9 ${T(0.845)}`} stroke="#8A8E96" strokeWidth={0.4} />
      {/* the R4GE letters are always the supplied artwork, never typeset */}
      {extras && j.patch && (
        <g transform={`translate(${Math.min(cw * 0.43, cw - 19.4)} ${Ys(4.6)}) rotate(-3)`}>
          <rect x={-6.3} y={-2.3} width={12.6} height={4.5} rx={0.7} fill="#0B0B0C" strokeWidth={DETAIL * 0.8} />
          <image href={staticFile('brand/r4ge-wordmark-red.png')} x={-5.2} y={-1.05} width={10.4} height={(10.4 * 699) / 3654} preserveAspectRatio="xMidYMid meet" />
        </g>
      )}
    </g>
  );
};

/** Plan: boxy oiled leather, quilted shoulders, button-down pockets, brass zip, belt. */
const LeatherJacket: React.FC<P> = ({look, kit, g, uid}) => {
  const j = look.jacket;
  const {Ys, T, cw, ww, hemY} = g;
  const sheen = lightOf(j.base, 0.2);
  return (
    <g>
      <defs>
        <clipPath id={`${uid}-yq`}>
          <path d={`M -6.5 ${Ys(-11)} L ${-(cw + 6)} ${Ys(-11)} L ${-(cw + 6)} ${Ys(6)} C ${-cw * 0.6} ${Ys(4.4)} ${-cw * 0.36} ${Ys(0)} -6.5 ${Ys(-4.6)} Z M 6.5 ${Ys(-11)} L ${cw + 6} ${Ys(-11)} L ${cw + 6} ${Ys(6)} C ${cw * 0.6} ${Ys(4.4)} ${cw * 0.36} ${Ys(0)} 6.5 ${Ys(-4.6)} Z`} />
        </clipPath>
      </defs>
      {/* quilted shoulder yokes */}
      <g clipPath={`url(#${uid}-yq)`}>
        <rect x={-60} y={Ys(-14)} width={120} height={24} fill={j.panel} stroke="none" />
        {Array.from({length: 22}).map((_, i) => (
          <g key={i}>
            <path d={`M ${-44 + i * 4.2} ${Ys(-12)} l 12 18`} stroke={threadOf(j.panel)} strokeWidth={0.34} opacity={0.75} />
            <path d={`M ${-44 + i * 4.2} ${Ys(-12)} l -12 18`} stroke={threadOf(j.panel)} strokeWidth={0.34} opacity={0.75} />
          </g>
        ))}
      </g>
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${s * (cw + 6)} ${Ys(6)} C ${s * cw * 0.6} ${Ys(4.4)} ${s * cw * 0.36} ${Ys(0)} ${s * 6.5} ${Ys(-4.6)}`} fill="none" strokeWidth={DETAIL} />
          <Stitch d={`M ${s * (cw + 6)} ${Ys(7.1)} C ${s * cw * 0.6} ${Ys(5.5)} ${s * cw * 0.36} ${Ys(1.1)} ${s * 6.5} ${Ys(-3.5)}`} on={j.base} />
          {/* button-down chest pocket */}
          <g>
            <path d={`M ${s * cw * 0.26} ${T(0.31)} L ${s * cw * 0.76} ${T(0.3)} L ${s * cw * 0.74} ${T(0.52)} L ${s * cw * 0.28} ${T(0.53)} Z`} fill={mix(j.base, '#000', 0.08)} strokeWidth={DETAIL} />
            <Stitch d={`M ${s * (cw * 0.26 + 1)} ${T(0.38)} L ${s * (cw * 0.28 + 1)} ${T(0.515)} L ${s * (cw * 0.74 - 1)} ${T(0.505)} L ${s * (cw * 0.76 - 1)} ${T(0.38)}`} on={j.base} />
            <path d={`M ${s * cw * 0.24} ${T(0.3)} L ${s * cw * 0.78} ${T(0.29)} L ${s * cw * 0.78} ${T(0.355)} L ${s * cw * 0.51} ${T(0.4)} L ${s * cw * 0.24} ${T(0.365)} Z`} fill={j.base} strokeWidth={DETAIL} />
            <circle cx={s * cw * 0.51} cy={T(0.368)} r={0.95} fill={kit.metal} strokeWidth={0.3} />
            <circle cx={s * cw * 0.51 - 0.25} cy={T(0.368) - 0.25} r={0.3} fill="#FFF3CF" stroke="none" />
          </g>
          {/* slanted hand pocket with a brass zip */}
          <Zip d={`M ${s * ww * 0.42} ${T(0.7)} L ${s * (ww * 0.92)} ${T(0.8)}`} metal={kit.metal} pull={[s * ww * 0.42, T(0.7)]} ang={s * 70} w={1} />
          {/* tension folds where the leather pulls over the belly */}
          <path d={`M ${s * 2.2} ${T(0.62)} C ${s * ww * 0.3} ${T(0.6)} ${s * ww * 0.55} ${T(0.63)} ${s * ww * 0.78} ${T(0.6)}`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.5} />
          <path d={`M ${s * 2.2} ${T(0.9)} C ${s * ww * 0.3} ${T(0.93)} ${s * ww * 0.5} ${T(0.9)} ${s * ww * 0.7} ${T(0.92)}`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.45} />
        </g>
      ))}
      {/* oiled-leather sheen: broad soft shapes on the sun side */}
      <path d={`M ${cw * 0.3} ${T(0.56)} C ${ww * 0.7} ${T(0.54)} ${ww * 1.02} ${T(0.62)} ${ww * 1.04} ${T(0.76)} C ${ww * 0.8} ${T(0.68)} ${ww * 0.5} ${T(0.64)} ${cw * 0.3} ${T(0.56)} Z`} fill={sheen} opacity={0.6} stroke="none" />
      <path d={`M ${-cw * 0.3} ${T(0.57)} C ${-ww * 0.1} ${T(0.6)} ${-ww * 0.1} ${T(0.68)} ${-cw * 0.26} ${T(0.66)} Z`} fill={sheen} opacity={0.3} stroke="none" />
      {/* brass zip, dead centre, with a big pull */}
      <Zip d={`M 0.6 ${Ys(-2)} L 0.6 ${hemY + 2}`} metal={kit.metal} pull={[0.6, Ys(0.4)]} w={1.3} />
      <Stitch d={`M 2.5 ${Ys(-2)} L 2.5 ${hemY + 2}`} on={j.base} />
      <Stitch d={`M -1.3 ${Ys(-2)} L -1.3 ${hemY + 2}`} on={j.base} />
      {/* belt with a brass buckle */}
      <path d={`M -44 ${hemY - 5.6} C -12 ${hemY - 3.4} 12 ${hemY - 3.4} 44 ${hemY - 5.6} L 44 ${hemY + 4} L -44 ${hemY + 4} Z`} fill={j.trim} strokeWidth={DETAIL} />
      <Stitch d={`M -44 ${hemY - 4.4} C -12 ${hemY - 2.2} 12 ${hemY - 2.2} 44 ${hemY - 4.4}`} on={j.trim} />
      <rect x={-3.6} y={hemY - 4.4} width={7.2} height={5.6} rx={0.9} fill={kit.metal} strokeWidth={DETAIL} />
      <rect x={-2.2} y={hemY - 3.2} width={4.4} height={3.2} rx={0.4} fill={j.trim} strokeWidth={0.3} />
      <path d={`M -0.4 ${hemY - 1.6} L 3 ${hemY - 1.6}`} stroke={kit.metal} strokeWidth={0.7} />
      <path d={`M -3 ${hemY - 3.9} L 3 ${hemY - 3.9}`} stroke="#FFF3CF" strokeWidth={0.35} opacity={0.9} />
      {[7, 10, 13].map((x) => (
        <circle key={x} cx={x} cy={hemY - 1.7 - x * 0.03} r={0.4} fill="#120B06" stroke="none" />
      ))}
    </g>
  );
};

/** Creator: long ADV jacket, cargo pockets, storm flap with snaps, reflective strips, hydration tube. */
const AdvJacket: React.FC<P> = ({look, kit, g}) => {
  const j = look.jacket;
  const {Ys, T, cw, ww, hemY} = g;
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${s * (cw + 5)} ${T(0.22)} L ${s * cw * 0.72} ${T(0.3)} C ${s * ww * 0.98} ${T(0.46)} ${s * ww * 0.84} ${T(0.6)} ${s * ww * 0.86} ${T(0.68)} L ${s * (cw + 9)} ${T(0.68)} Z`} fill={j.panel} stroke="none" />
          <path d={`M ${s * cw * 0.72} ${T(0.3)} C ${s * ww * 0.98} ${T(0.46)} ${s * ww * 0.84} ${T(0.6)} ${s * ww * 0.86} ${T(0.68)}`} fill="none" strokeWidth={DETAIL} />
          {/* shoulder yoke in the panel colour */}
          <path d={`M ${s * 7} ${Ys(-9)} L ${s * (cw + 5)} ${Ys(-9)} L ${s * (cw + 5)} ${Ys(2.4)} C ${s * cw * 0.6} ${Ys(0.4)} ${s * cw * 0.36} ${Ys(-3)} ${s * 7} ${Ys(-5.4)} Z`} fill={j.panel} stroke="none" />
          <path d={`M ${s * (cw + 5)} ${Ys(2.4)} C ${s * cw * 0.6} ${Ys(0.4)} ${s * cw * 0.36} ${Ys(-3)} ${s * 7} ${Ys(-5.4)}`} fill="none" strokeWidth={DETAIL} />
          {/* reflective strip across the chest */}
          <path d={`M ${s * 3} ${Ys(5.2)} L ${s * (cw + 2)} ${Ys(4.2)} L ${s * (cw + 2)} ${Ys(6.4)} L ${s * 3} ${Ys(7.4)} Z`} fill={V3_COLORS.reflective} strokeWidth={DETAIL * 0.7} />
          <path d={`M ${s * 3} ${Ys(6.3)} L ${s * (cw + 2)} ${Ys(5.3)}`} stroke="#AEB5BC" strokeWidth={0.3} strokeDasharray="0.7 0.7" />
          {/* mesh-backed chest vent */}
          <Zip d={`M ${s * cw * 0.66} ${T(0.2)} L ${s * cw * 0.6} ${T(0.42)}`} metal={kit.metal} pull={[s * cw * 0.6, T(0.42)]} w={0.9} />
          {/* waist adjuster strap */}
          <g transform={`translate(${s * ww * 0.5} ${T(0.64)}) scale(${s} 1)`}>
            <Tab fill={j.trim} len={5.4} h={2.3} />
          </g>
          {/* cargo pocket: bellows, flap, velcro tab */}
          <g>
            <path d={`M ${s * 3.6} ${T(0.76)} L ${s * ww * 0.9} ${T(0.75)} L ${s * ww * 0.92} ${hemY - 1.2} L ${s * 3.8} ${hemY - 0.6} Z`} fill={mix(j.base, '#000', 0.07)} strokeWidth={DETAIL} />
            <path d={`M ${s * ww * 0.74} ${T(0.8)} L ${s * ww * 0.76} ${hemY - 1.2}`} stroke={INK} strokeWidth={DETAIL * 0.7} opacity={0.5} />
            <Stitch d={`M ${s * 4.6} ${T(0.86)} L ${s * 4.8} ${hemY - 1.6} L ${s * (ww * 0.92 - 1)} ${hemY - 2.2}`} on={j.base} />
            <path d={`M ${s * 3} ${T(0.745)} L ${s * (ww * 0.9 + 0.8)} ${T(0.735)} L ${s * (ww * 0.9 + 0.8)} ${T(0.745) + 3.8} L ${s * 3} ${T(0.745) + 4.4} Z`} fill={j.base} strokeWidth={DETAIL} />
            <rect x={s > 0 ? ww * 0.36 : -ww * 0.36 - 3.2} y={T(0.745) + 2.5} width={3.2} height={2.4} rx={0.4} fill={j.trim} strokeWidth={0.3} />
          </g>
        </g>
      ))}
      {/* storm flap with press studs */}
      <path d={`M -2.6 ${Ys(-7)} L 2.9 ${Ys(-7)} L 2.9 ${hemY + 3} L -2.6 ${hemY + 3} Z`} fill={lightOf(j.base, 0.07)} strokeWidth={DETAIL} />
      <Stitch d={`M 1.9 ${Ys(-6)} L 1.9 ${hemY + 2}`} on={j.base} />
      {[0.08, 0.3, 0.52, 0.74, 0.97].map((f) => (
        <g key={f}>
          <circle cx={0.2} cy={T(f)} r={0.9} fill={kit.metal} strokeWidth={0.3} />
          <circle cx={0} cy={T(f) - 0.2} r={0.3} fill="#FFFFFF" stroke="none" opacity={0.8} />
        </g>
      ))}
      {/* drawcord at the hem */}
      <Stitch d={`M -44 ${hemY - 0.6} C -10 ${hemY + 1.6} 10 ${hemY + 1.6} 44 ${hemY - 0.6}`} on={j.base} />
    </g>
  );
};

/** Latif: jacket half-zipped over a hoodie, fronts hanging open and uneven, creased everywhere. */
const OpenJacket: React.FC<P> = ({look, kit, g}) => {
  const j = look.jacket;
  const {Ys, T, cw, ww, hemY, dL} = g;
  const hd = EXTRA_COLORS.hoodie;
  const zipY = T(0.66);
  return (
    <g>
      {/* the hoodie showing in the open V */}
      <path d={`M -8.6 ${Ys(-9)} L 8.6 ${Ys(-9)} L 7 ${T(0.3)} L 1.2 ${zipY} L -1.2 ${zipY} L -7.4 ${T(0.3)} Z`} fill={hd} stroke="none" />
      <path d={`M -8.6 ${Ys(-9)} L -3.4 ${Ys(-9)} L -1.6 ${zipY} L -1.2 ${zipY} L -7.4 ${T(0.3)} Z`} fill={shadowOf(hd)} opacity={0.75} stroke="none" />
      {/* hoodie rib + fold */}
      <path d={`M -4 ${T(0.2)} C -1 ${T(0.24)} 2 ${T(0.24)} 5 ${T(0.2)}`} fill="none" stroke={shadowOf(hd)} strokeWidth={0.6} />
      <path d={`M -3 ${T(0.4)} C -1 ${T(0.43)} 1 ${T(0.43)} 3.4 ${T(0.4)}`} fill="none" stroke={shadowOf(hd)} strokeWidth={0.6} />
      {/* drawstrings */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${s * 2.8} ${Ys(-7)} C ${s * 3.6} ${Ys(0)} ${s * 2.2} ${Ys(6)} ${s * 3 + 0.4} ${T(0.36 + (s > 0 ? 0.05 : 0))}`} fill="none" stroke={INK} strokeWidth={1.7} />
          <path d={`M ${s * 2.8} ${Ys(-7)} C ${s * 3.6} ${Ys(0)} ${s * 2.2} ${Ys(6)} ${s * 3 + 0.4} ${T(0.36 + (s > 0 ? 0.05 : 0))}`} fill="none" stroke={EXTRA_COLORS.drawstring} strokeWidth={0.8} />
          <rect x={s * 3 - 0.4} y={T(0.36 + (s > 0 ? 0.05 : 0)) - 0.4} width={1.5} height={2.6} rx={0.4} fill="#C9C6BE" strokeWidth={0.35} />
        </g>
      ))}
      {/* jacket fronts falling open: lining shows on the folded edges */}
      {[-1, 1].map((s) => (
        <g key={'f' + s}>
          <path d={`M ${s * 8.6} ${Ys(-9)} L ${s * 13} ${Ys(-6)} L ${s * 9.6} ${T(0.34)} L ${s * 1.2} ${zipY} L ${s * 7} ${T(0.3)} Z`} fill={j.trim} strokeWidth={DETAIL} />
          <path d={`M ${s * 13} ${Ys(-6)} L ${s * 9.6} ${T(0.34)} L ${s * 1.2} ${zipY}`} fill="none" stroke={kit.metal} strokeWidth={0.5} strokeDasharray="0.5 0.6" />
          {/* side panel */}
          <path d={`M ${s * (cw + 5)} ${T(0.26)} L ${s * cw * 0.8} ${T(0.32)} C ${s * ww * 0.96} ${T(0.52)} ${s * ww * 0.8} ${T(0.74)} ${s * ww * 0.82} ${hemY + 7} L ${s * (cw + 9)} ${hemY + 7} Z`} fill={j.panel} stroke="none" opacity={0.9} />
          <path d={`M ${s * cw * 0.8} ${T(0.32)} C ${s * ww * 0.96} ${T(0.52)} ${s * ww * 0.8} ${T(0.74)} ${s * ww * 0.82} ${hemY + 7}`} fill="none" strokeWidth={DETAIL} />
          {/* slanted hand-warmer pocket */}
          <path d={`M ${s * ww * 0.42} ${T(0.66)} L ${s * ww * 0.86} ${T(0.78)}`} stroke={INK} strokeWidth={1.2} />
          <Stitch d={`M ${s * (ww * 0.42 - 1)} ${T(0.68)} L ${s * (ww * 0.86 - 1.2)} ${T(0.8)}`} on={j.base} />
          {/* creases: it has clearly been slept in */}
          <path d={`M ${s * cw * 0.7} ${T(0.38)} C ${s * cw * 0.5} ${T(0.42)} ${s * cw * 0.4} ${T(0.4)} ${s * cw * 0.28} ${T(0.45)}`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.6} />
          <path d={`M ${s * ww * 0.9} ${T(0.56)} C ${s * ww * 0.6} ${T(0.6)} ${s * ww * 0.5} ${T(0.57)} ${s * ww * 0.3} ${T(0.62)}`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.55} />
          <path d={`M ${s * ww * 0.86} ${T(0.9)} C ${s * ww * 0.6} ${T(0.86)} ${s * ww * 0.4} ${T(0.93)} ${s * ww * 0.16} ${T(0.9)}`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.55} />
          <path d={`M ${s * cw * 0.62} ${Ys(3)} C ${s * cw * 0.56} ${Ys(8)} ${s * cw * 0.62} ${Ys(11)} ${s * cw * 0.56} ${Ys(15)}`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.45} />
        </g>
      ))}
      {/* zip: closed only from the belly down, pull dangling */}
      <Zip d={`M 0 ${zipY} L 0.2 ${hemY + dL * 0.5 + 2}`} metal={kit.metal} pull={[0, zipY]} w={1.2} />
      {/* crumpled hem band */}
      <path d={`M -44 ${hemY + dL - 3} C -14 ${hemY + dL * 0.6 - 0.6} 10 ${hemY - 1} 44 ${hemY - 4}`} fill="none" strokeWidth={DETAIL} opacity={0.7} />
    </g>
  );
};

/** Chaprii: tight short race jacket, blank chest panel, neon piping, gloss, ONE green claw mark. */
const TightJacket: React.FC<P> = ({look, kit, g, extras}) => {
  const j = look.jacket;
  const {Ys, T, cw, ww, hemY} = g;
  const chest = `M ${-cw * 0.82} ${Ys(0.5)} L 0 ${Ys(6.5)} L ${cw * 0.82} ${Ys(0.5)} L ${cw * 0.7} ${T(0.42)} L 0 ${T(0.54)} L ${-cw * 0.7} ${T(0.42)} Z`;
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${s * (cw + 5)} ${T(0.3)} L ${s * cw * 0.72} ${T(0.46)} L ${s * ww * 0.82} ${hemY + 4} L ${s * (cw + 9)} ${hemY + 4} Z`} fill={j.trim} stroke="none" />
          <path d={`M ${s * ww * 1.3} ${T(0.52)} L ${s * ww * 0.86} ${T(0.6)} L ${s * ww * 0.9} ${T(0.78)} L ${s * ww * 1.3} ${T(0.72)} Z`} fill={j.panel} stroke="none" />
        </g>
      ))}
      {/* blank chest logo panel: abstract bars, no lettering */}
      <path d={chest} fill={j.panel} strokeWidth={DETAIL} />
      <path d={`M ${-cw * 0.82} ${Ys(0.5)} L 0 ${Ys(6.5)} L 0 ${T(0.54)} L ${-cw * 0.7} ${T(0.42)} Z`} fill={mix(j.panel, COOL, 0.35)} stroke="none" opacity={0.8} />
      {/* his own made-up emblem: a bolt in a black lozenge (no brand, no lettering) */}
      <g transform={`translate(${cw * 0.4} ${(T(0.24) + T(0.38)) / 2 + 0.4}) rotate(-8)`}>
        <path d="M -5 0 L 0 -3.9 L 5 0 L 0 3.9 Z" fill="#0B0C0F" strokeWidth={DETAIL * 0.8} />
        <path d="M 0.9 -2.9 L -1.7 0.5 L -0.2 0.5 L -0.9 2.9 L 1.8 -0.6 L 0.3 -0.6 Z" fill="#F4F6FA" stroke="none" />
      </g>
      {/* neon piping with a glow */}
      <path d={chest} fill="none" stroke={V3_COLORS.neonGlow} strokeWidth={2.6} opacity={0.22} />
      <path d={chest} fill="none" stroke="#9CC2FF" strokeWidth={0.55} />
      {[-1, 1].map((s) => (
        <g key={'n' + s}>
          <path d={`M ${s * cw * 0.72} ${T(0.46)} L ${s * ww * 0.82} ${hemY + 2}`} stroke={V3_COLORS.neonGlow} strokeWidth={2.4} opacity={0.22} />
          <path d={`M ${s * cw * 0.72} ${T(0.46)} L ${s * ww * 0.82} ${hemY + 2}`} stroke="#9CC2FF" strokeWidth={0.5} />
          <path d={`M ${s * cw} ${Ys(0)} C ${s * cw * 0.7} ${Ys(-3)} ${s * cw * 0.5} ${Ys(-5)} ${s * 7.4} ${Ys(-7)}`} fill="none" stroke="#9CC2FF" strokeWidth={0.5} />
        </g>
      ))}
      {/* race zip */}
      <Zip d={`M 0 ${Ys(-7)} L 0 ${hemY + 2}`} metal={kit.metal} pull={[0, Ys(-4.6)]} w={1} />
      {/* gloss: hard specular shapes, he polishes this thing */}
      <path d={`M ${cw * 0.34} ${Ys(-5.4)} L ${cw * 0.84} ${Ys(-2.6)} L ${cw * 0.8} ${Ys(-0.8)} L ${cw * 0.34} ${Ys(-3.6)} Z`} fill="#FFFFFF" opacity={0.5} stroke="none" />
      <path d={`M ${ww * 0.7} ${T(0.56)} C ${ww * 0.86} ${T(0.66)} ${ww * 0.86} ${T(0.8)} ${ww * 0.78} ${T(0.9)}`} fill="none" stroke="#FFFFFF" strokeWidth={0.8} opacity={0.6} />
      <path d={`M ${-cw * 0.5} ${Ys(-5)} L ${-cw * 0.26} ${Ys(-6)}`} stroke="#9FC0FF" strokeWidth={0.7} opacity={0.5} />
      {/* elastic waistband with a blue stripe */}
      <path d={`M -40 ${hemY - 3.4} C -10 ${hemY - 1.6} 10 ${hemY - 1.6} 40 ${hemY - 3.4} L 40 ${hemY + 4} L -40 ${hemY + 4} Z`} fill={j.trim} strokeWidth={DETAIL} />
      <path d={`M -40 ${hemY - 1.6} C -10 ${hemY + 0.2} 10 ${hemY + 0.2} 40 ${hemY - 1.6}`} fill="none" stroke={j.panel} strokeWidth={0.9} />
      {extras && (
        <g>
          {/* the ONE green claw mark (generic slashes, no brand) */}
          <g transform={`translate(${-cw * 0.44} ${T(0.66)}) rotate(-10)`}>
            <ClawMark color={EXTRA_COLORS.claw} size={1.35} />
          </g>
          {/* too many generic stickers */}
          <g transform={`translate(${cw * 0.42} ${T(0.66)})`}>
            <path d="M 0 -2.4 L 0.7 -0.8 L 2.4 -0.7 L 1.1 0.4 L 1.5 2.1 L 0 1.2 L -1.5 2.1 L -1.1 0.4 L -2.4 -0.7 L -0.7 -0.8 Z" fill="#FFD23A" strokeWidth={0.3} />
          </g>
          <rect x={cw * 0.2} y={T(0.76)} width={5.4} height={2.2} rx={0.4} fill="#F4F6FA" strokeWidth={0.3} transform={`rotate(-8 ${cw * 0.3} ${T(0.78)})`} />
          <path d={`M ${cw * 0.2 + 1} ${T(0.76) + 1.1} l 3.4 -0.5`} stroke="#FF3B2A" strokeWidth={0.7} />
          <circle cx={-cw * 0.2} cy={T(0.84)} r={1.5} fill="#FF3B2A" strokeWidth={0.3} />
          <circle cx={-cw * 0.2} cy={T(0.84)} r={0.7} fill="#F4F6FA" stroke="none" />
        </g>
      )}
    </g>
  );
};

/** Pending: short street-sport jacket. A chevron across the chest and piping in the theme colour, lighter side
 *  panels, perforated chest, slim waistband. No emblem, no lettering. */
const SportJacket: React.FC<P> = ({look, kit, g}) => {
  const j = look.jacket;
  const {Ys, T, cw, ww, hemY} = g;
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${s * (cw + 5)} ${T(0.28)} L ${s * cw * 0.74} ${T(0.36)} C ${s * ww * 0.9} ${T(0.52)} ${s * ww * 0.76} ${T(0.7)} ${s * ww * 0.8} ${hemY + 5} L ${s * (cw + 9)} ${hemY + 5} Z`} fill={j.trim} stroke="none" />
          <path d={`M ${s * cw * 0.74} ${T(0.36)} C ${s * ww * 0.9} ${T(0.52)} ${s * ww * 0.76} ${T(0.7)} ${s * ww * 0.8} ${hemY + 5}`} fill="none" strokeWidth={DETAIL} />
          {/* piping along the yoke */}
          <path d={`M ${s * cw * 0.98} ${Ys(2.2)} C ${s * cw * 0.7} ${Ys(-0.4)} ${s * cw * 0.45} ${Ys(-3.4)} ${s * 7.4} ${Ys(-6.6)}`} fill="none" stroke={j.panel} strokeWidth={0.7} />
          {/* the chevron: one broad blade and a hairline under it */}
          <path d={`M ${s * cw * 0.88} ${T(0.17)} L ${s * 2.4} ${T(0.4)} L ${s * 2.4} ${T(0.475)} L ${s * cw * 0.84} ${T(0.255)} Z`} fill={j.panel} strokeWidth={DETAIL * 0.8} />
          <path d={`M ${s * cw * 0.8} ${T(0.315)} L ${s * 2.4} ${T(0.515)}`} stroke={j.panel} strokeWidth={0.5} />
          {/* perforated panel above the chevron */}
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => <circle key={`${r}-${c}`} cx={s * (5.4 + c * 2.2 + r * 0.8)} cy={Ys(1.6 + r * 1.9) + c * 0.5} r={0.34} fill="#000" stroke="none" opacity={0.75} />),
          )}
          {/* hand pocket zip */}
          <Zip d={`M ${s * ww * 0.3} ${T(0.66)} L ${s * ww * 0.64} ${T(0.8)}`} metal={kit.metal} pull={[s * ww * 0.64, T(0.8)]} ang={s * 60} w={0.8} />
        </g>
      ))}
      <Zip d={`M 0 ${Ys(-7)} L 0 ${hemY + 2}`} metal={kit.metal} pull={[0, Ys(-4.6)]} w={1} />
      <path d={`M -40 ${hemY - 3.2} C -10 ${hemY - 1.4} 10 ${hemY - 1.4} 40 ${hemY - 3.2} L 40 ${hemY + 4} L -40 ${hemY + 4} Z`} fill={j.trim} strokeWidth={DETAIL} />
      <path d={`M -40 ${hemY - 1.4} C -10 ${hemY + 0.4} 10 ${hemY + 0.4} 40 ${hemY - 1.4}`} fill="none" stroke={j.panel} strokeWidth={0.8} />
    </g>
  );
};

/** Nomad: loose worn textile, sun-faded on top, patched, dusty at the hem, a lighter in the chest pocket. */
const WornJacket: React.FC<P> = ({look, kit, g, uid, extras}) => {
  const j = look.jacket;
  const {Ys, T, cw, ww, hemY} = g;
  const fadedPanel = mix(j.panel, j.base, 0.4);
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F3EBD8" stopOpacity={0.42} />
          <stop offset="100%" stopColor="#F3EBD8" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${uid}-dust`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={V3_COLORS.dust} stopOpacity={0} />
          <stop offset="100%" stopColor={V3_COLORS.dust} stopOpacity={0.5} />
        </linearGradient>
      </defs>
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={`M ${s * (cw + 5)} ${T(0.24)} L ${s * cw * 0.76} ${T(0.31)} C ${s * ww * 1} ${T(0.5)} ${s * ww * 0.78} ${T(0.72)} ${s * ww * 0.8} ${hemY + 6} L ${s * (cw + 12)} ${hemY + 6} Z`} fill={fadedPanel} stroke="none" />
          <path d={`M ${s * cw * 0.76} ${T(0.31)} C ${s * ww * 1} ${T(0.5)} ${s * ww * 0.78} ${T(0.72)} ${s * ww * 0.8} ${hemY + 6}`} fill="none" strokeWidth={DETAIL} />
          <Stitch d={`M ${s * (cw * 0.76 - 1.1)} ${T(0.32)} C ${s * (ww - 1.1)} ${T(0.5)} ${s * (ww * 0.78 - 1.1)} ${T(0.72)} ${s * (ww * 0.8 - 1.1)} ${hemY + 4}`} on={j.base} />
          {/* yoke seam */}
          <path d={`M ${s * (cw + 5)} ${Ys(4)} C ${s * cw * 0.6} ${Ys(2)} ${s * cw * 0.36} ${Ys(-2)} ${s * 7} ${Ys(-5)}`} fill="none" strokeWidth={DETAIL} opacity={0.8} />
          {/* loose drape folds */}
          <path d={`M ${s * ww * 0.36} ${T(0.6)} C ${s * ww * 0.3} ${T(0.72)} ${s * ww * 0.4} ${T(0.84)} ${s * ww * 0.34} ${hemY}`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.5} />
          <path d={`M ${s * ww * 0.6} ${T(0.52)} C ${s * ww * 0.5} ${T(0.56)} ${s * ww * 0.36} ${T(0.53)} ${s * ww * 0.2} ${T(0.57)}`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.5} />
        </g>
      ))}
      {/* sun-bleached shoulders and chest */}
      <rect x={-60} y={Ys(-12)} width={120} height={T(0.46) - Ys(-12)} fill={`url(#${uid}-fade)`} stroke="none" />
      {/* storm flap, studs dulled, one missing */}
      <path d={`M -2.8 ${Ys(-5)} L 3 ${Ys(-5)} L 3 ${hemY + 4} L -2.8 ${hemY + 4} Z`} fill={lightOf(j.base, 0.06)} strokeWidth={DETAIL} />
      <Stitch d={`M 2 ${Ys(-4)} L 2 ${hemY + 3}`} on={j.base} />
      {[0.16, 0.38, 0.6, 0.82].map((f, i) =>
        i === 2 ? (
          <circle key={f} cx={0.2} cy={T(f)} r={0.7} fill="none" stroke={INK} strokeWidth={0.3} opacity={0.6} />
        ) : (
          <circle key={f} cx={0.2} cy={T(f)} r={0.9} fill={kit.metal} strokeWidth={0.3} />
        ),
      )}
      {/* chest pocket with the lighter poking out */}
      <g>
        {extras && hasTrait(look, 'lighter-pocket') && (
          <g transform={`translate(${cw * 0.5} ${T(0.265)}) rotate(8)`}>
            <rect x={-1.5} y={-3.6} width={3} height={4.4} rx={0.5} fill={V3_COLORS.lighter} strokeWidth={0.35} />
            <path d="M -1.5 -2.2 L 1.5 -2.2" stroke={INK} strokeWidth={0.3} />
            <circle cx={0.5} cy={-3.1} r={0.55} fill="#6A6E74" strokeWidth={0.25} />
            <path d="M -0.9 -1.6 L -0.9 0.4" stroke="#FFFFFF" strokeWidth={0.35} opacity={0.9} />
          </g>
        )}
        <path d={`M ${cw * 0.28} ${T(0.29)} L ${cw * 0.74} ${T(0.275)} L ${cw * 0.72} ${T(0.5)} L ${cw * 0.3} ${T(0.51)} Z`} fill={mix(j.base, '#000', 0.08)} strokeWidth={DETAIL} />
        <Stitch d={`M ${cw * 0.28 + 1} ${T(0.37)} L ${cw * 0.3 + 1} ${T(0.495)} L ${cw * 0.72 - 1} ${T(0.485)} L ${cw * 0.74 - 1} ${T(0.36)}`} on={j.base} />
        <path d={`M ${cw * 0.26} ${T(0.285)} L ${cw * 0.5} ${T(0.275)} L ${cw * 0.5} ${T(0.345)} L ${cw * 0.26} ${T(0.35)} Z`} fill={j.base} strokeWidth={DETAIL} />
      </g>
      {/* the ghost of a patch he pulled off years ago */}
      <rect x={-cw * 0.72} y={T(0.3)} width={cw * 0.4} height={T(0.42) - T(0.3)} rx={0.6} fill={mix(j.base, '#000', 0.1)} stroke={threadOf(j.base)} strokeWidth={0.32} strokeDasharray="1 1" />
      {/* field repair, cross-stitched */}
      <g transform={`translate(${-ww * 0.52} ${T(0.76)}) rotate(-7)`}>
        <rect x={-3.6} y={-3} width={7.2} height={6} rx={0.5} fill={mix(j.base, '#6B5A3E', 0.55)} strokeWidth={DETAIL * 0.8} />
        {[-2.6, -0.9, 0.8, 2.5].map((x) => (
          <path key={x} d={`M ${x} -3.5 l 0.9 1 M ${x + 0.9} -3.5 l -0.9 1 M ${x} 2.5 l 0.9 1 M ${x + 0.9} 2.5 l -0.9 1`} stroke={threadOf(j.base)} strokeWidth={0.3} />
        ))}
      </g>
      {/* frayed hem, trail dust, drawcord ends */}
      <rect x={-60} y={T(0.7)} width={120} height={hemY + 8 - T(0.7)} fill={`url(#${uid}-dust)`} stroke="none" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
        <circle key={i} cx={-ww + hash01(look.id, i + 5) * ww * 2} cy={T(0.8) + hash01(look.id, i + 40) * (hemY - T(0.8))} r={0.3 + hash01(look.id, i + 60) * 0.5} fill={V3_COLORS.mud} opacity={0.6} stroke="none" />
      ))}
      <path d={`M ${ww * 0.3} ${hemY - 1} l 0.6 4.6 M ${ww * 0.42} ${hemY - 1.2} l -0.4 3.8`} stroke={INK} strokeWidth={0.9} />
      <path d={`M ${ww * 0.3} ${hemY - 1} l 0.6 4.6 M ${ww * 0.42} ${hemY - 1.2} l -0.4 3.8`} stroke={j.trim} strokeWidth={0.45} />
    </g>
  );
};

/** Newbie: plain short hooded textile, straight out of the shop. Thin light-grey piping, reflective strips, ribbed hem. */
const PlainJacket: React.FC<P> = ({look, kit, g}) => {
  const j = look.jacket;
  const {Ys, T, cw, ww, hemY} = g;
  const pipe = (d: string, w = 0.85) => (
    <>
      <path d={d} fill="none" stroke={INK} strokeWidth={w + 0.7} />
      <path d={d} fill="none" stroke={j.panel} strokeWidth={w} />
    </>
  );
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s}>
          {/* yoke: a lighter black, edged with piping that drops down the side seam */}
          <path d={`M ${s * 6} ${Ys(-10)} L ${s * (cw + 6)} ${Ys(-10)} L ${s * (cw + 6)} ${Ys(6.4)} L ${s * cw * 0.66} ${Ys(8.4)} L ${s * 2} ${Ys(3.4)} Z`} fill={lightOf(j.base, 0.07)} stroke="none" />
          {pipe(`M ${s * 2.2} ${Ys(3.4)} L ${s * cw * 0.66} ${Ys(8.4)} C ${s * ww * 0.86} ${T(0.46)} ${s * ww * 0.74} ${T(0.7)} ${s * ww * 0.8} ${hemY - 3}`)}
          <Stitch d={`M ${s * 2.4} ${Ys(4.8)} L ${s * (cw * 0.66 - 1)} ${Ys(9.8)} C ${s * (ww * 0.86 - 1.3)} ${T(0.46)} ${s * (ww * 0.74 - 1.3)} ${T(0.7)} ${s * (ww * 0.8 - 1.3)} ${hemY - 3}`} on={j.base} />
          {/* reflective strip low on the ribs */}
          <path d={`M ${s * ww * 0.3} ${T(0.565)} L ${s * (cw + 8)} ${T(0.535)} L ${s * (cw + 8)} ${T(0.595)} L ${s * ww * 0.3} ${T(0.625)} Z`} fill={V3_COLORS.reflective} strokeWidth={DETAIL * 0.8} />
          <path d={`M ${s * ww * 0.32} ${T(0.595)} L ${s * (cw + 8)} ${T(0.565)}`} stroke="#A7AFB7" strokeWidth={0.32} strokeDasharray="0.7 0.7" />
          {/* slanted hand pocket */}
          <Zip d={`M ${s * ww * 0.36} ${T(0.7)} L ${s * ww * 0.68} ${T(0.84)}`} metal={kit.metal} pull={[s * ww * 0.36, T(0.7)]} ang={s * 60} w={0.9} />
          {/* a few soft folds: light cloth, slim body */}
          <path d={`M ${s * 3} ${T(0.42)} C ${s * ww * 0.3} ${T(0.46)} ${s * ww * 0.42} ${T(0.44)} ${s * ww * 0.6} ${T(0.47)} M ${s * 3} ${T(0.88)} C ${s * ww * 0.24} ${T(0.85)} ${s * ww * 0.4} ${T(0.9)} ${s * ww * 0.62} ${T(0.88)}`} fill="none" stroke={lightOf(j.base, 0.2)} strokeWidth={0.5} opacity={0.7} />
        </g>
      ))}
      <Zip d={`M 0 ${Ys(-7)} L 0 ${hemY - 2}`} metal={kit.metal} pull={[0, Ys(-3.4)]} w={1.2} />
      {/* ribbed hem band */}
      <path d={`M -40 ${hemY - 4.6} C -10 ${hemY - 2.6} 10 ${hemY - 2.6} 40 ${hemY - 4.6} L 40 ${hemY + 5} L -40 ${hemY + 5} Z`} fill={j.trim} strokeWidth={DETAIL} />
      {Array.from({length: 15}).map((_, i) => <path key={i} d={`M ${-14 + i * 2} ${hemY - 2.2} l 0 4.4`} stroke={INK} strokeWidth={0.4} opacity={0.65} />)}
    </g>
  );
};

// ───────────────────────────────────────────────────────────── collars

const Collar: React.FC<P> = ({look, kit, sk: sk0, g, frame, extras}) => {
  const j = look.jacket;
  const {Ys} = g;
  const band = `M -9 ${Ys(-7.4)} C -4 ${Ys(-5.6)} 4 ${Ys(-5.6)} 9 ${Ys(-7.4)} L 8.2 ${Ys(-12.4)} C 4 ${Ys(-10.8)} -4 ${Ys(-10.8)} -8.2 ${Ys(-12.4)} Z`;
  if (kit.jacket === 'ridetop') return <PriyaCollar look={look} kit={kit} sk={sk0} g={g} uid="" frame={frame} extras={extras} />; // Ep09
  if (kit.jacket === 'leather') {
    return (
      <g>
        <path d={band} fill={j.trim} strokeWidth={CONTOUR} />
        {[-1, 1].map((s) => (
          <g key={s}>
            <path d={`M ${s * 0.8} ${Ys(-6.2)} L ${s * 10.6} ${Ys(-10.2)} L ${s * 13} ${Ys(-3.2)} L ${s * 5} ${Ys(-0.2)} Z`} fill={lightOf(j.base, 0.05)} strokeWidth={CONTOUR} />
            <Stitch d={`M ${s * 2.4} ${Ys(-5.6)} L ${s * 10} ${Ys(-8.7)} L ${s * 11.6} ${Ys(-3.9)} L ${s * 5.4} ${Ys(-1.6)}`} on={j.base} />
          </g>
        ))}
        <path d={`M 2 ${Ys(-9)} L 11.4 ${Ys(-11.4)} L 11.8 ${Ys(-9.2)} L 2.4 ${Ys(-6.9)} Z`} fill={j.trim} strokeWidth={DETAIL} />
        <circle cx={9.8} cy={Ys(-10.1)} r={0.85} fill={kit.metal} strokeWidth={0.3} />
        <path d={`M 9 ${Ys(-12)} C 11 ${Ys(-11.6)} 12.4 ${Ys(-9)} 12.6 ${Ys(-4.6)}`} fill="none" stroke={rimOf(j.base)} strokeWidth={0.7} />
      </g>
    );
  }
  if (kit.jacket === 'open') {
    const hd = EXTRA_COLORS.hoodie;
    return (
      <g>
        {/* hoodie neckline, then the jacket collar splayed open over it */}
        <path d={`M -10.4 ${Ys(-9)} C -5 ${Ys(-6)} 5 ${Ys(-6)} 10.4 ${Ys(-9)} L 9.6 ${Ys(-13.4)} C 4 ${Ys(-11.6)} -4 ${Ys(-11.6)} -9.6 ${Ys(-13.4)} Z`} fill={hd} strokeWidth={CONTOUR} />
        {[-3, 0, 3].map((x) => (
          <path key={x} d={`M ${x} ${Ys(-11.2)} L ${x} ${Ys(-7)}`} stroke={shadowOf(hd)} strokeWidth={0.4} />
        ))}
        {[-1, 1].map((s) => (
          <path key={s} d={`M ${s * 8.2} ${Ys(-10.6)} L ${s * 14.6} ${Ys(-8)} L ${s * 13.4} ${Ys(-3)} L ${s * 8.8} ${Ys(-5.4)} Z`} fill={j.trim} strokeWidth={CONTOUR} />
        ))}
      </g>
    );
  }
  if (kit.jacket === 'worn') {
    const bf = V3_COLORS.buff;
    return (
      <g>
        {/* soft rolled collar */}
        <path d={`M -11 ${Ys(-6.6)} C -5 ${Ys(-3.6)} 5 ${Ys(-3.6)} 11 ${Ys(-6.6)} C 12.6 ${Ys(-9.6)} 11 ${Ys(-12.4)} 8.6 ${Ys(-12.4)} C 4 ${Ys(-10.4)} -4 ${Ys(-10.4)} -8.6 ${Ys(-12.4)} C -11 ${Ys(-12.4)} -12.6 ${Ys(-9.6)} -11 ${Ys(-6.6)} Z`} fill={j.trim} strokeWidth={CONTOUR} />
        <path d={`M -9 ${Ys(-8)} C -4 ${Ys(-5.6)} 4 ${Ys(-5.6)} 9 ${Ys(-8)}`} fill="none" stroke={lightOf(j.trim, 0.25)} strokeWidth={0.5} />
        {/* neck buff, bunched up to the chin bar */}
        {extras && hasTrait(look, 'neck-buff') && (
          <g>
            <path d={`M -9.8 ${Ys(-9.4)} C -5 ${Ys(-7)} 5 ${Ys(-7)} 9.8 ${Ys(-9.4)} C 11 ${Ys(-12)} 10.6 ${Ys(-16)} 9.4 ${Ys(-18.4)} C 4 ${Ys(-17)} -4 ${Ys(-17)} -9.4 ${Ys(-18.4)} C -10.6 ${Ys(-16)} -11 ${Ys(-12)} -9.8 ${Ys(-9.4)} Z`} fill={bf} strokeWidth={CONTOUR} />
            <path d={`M -9.8 ${Ys(-9.4)} C -10.8 ${Ys(-12)} -10.6 ${Ys(-16)} -9.4 ${Ys(-18.4)} C -6 ${Ys(-17.4)} -4 ${Ys(-17.2)} -3 ${Ys(-17.2)} L -3.6 ${Ys(-7.8)} C -6 ${Ys(-8)} -8 ${Ys(-8.6)} -9.8 ${Ys(-9.4)} Z`} fill={cutOf(bf)} stroke="none" opacity={0.8} />
            <path d={`M -10 ${Ys(-11.6)} C -4 ${Ys(-9.4)} 4 ${Ys(-9.4)} 10 ${Ys(-11.6)} M -10.2 ${Ys(-14.4)} C -4 ${Ys(-12.4)} 4 ${Ys(-12.4)} 10.2 ${Ys(-14.4)}`} fill="none" stroke={V3_COLORS.buffStripe} strokeWidth={0.8} />
            <path d={`M -9.6 ${Ys(-13)} C -4 ${Ys(-11)} 4 ${Ys(-11)} 9.6 ${Ys(-13)} M -9.4 ${Ys(-16.2)} C -4 ${Ys(-14.6)} 4 ${Ys(-14.6)} 9.4 ${Ys(-16.2)}`} fill="none" strokeWidth={DETAIL * 0.8} opacity={0.5} />
          </g>
        )}
      </g>
    );
  }
  if (kit.jacket === 'plain') {
    // hood lying on the shoulders behind the neck (light-grey lining), two short cords
    const lining = mix(j.panel, '#3A3F47', 0.45);
    return (
      <g>
        {[-1, 1].map((s) => (
          <g key={s}>
            <path d={`M ${s * 5} ${Ys(-5)} C ${s * 10} ${Ys(-3.4)} ${s * 15.4} ${Ys(-5)} ${s * 16.6} ${Ys(-9.4)} C ${s * 17} ${Ys(-13.4)} ${s * 13.4} ${Ys(-16)} ${s * 8.4} ${Ys(-15)} Z`} fill={lightOf(j.base, 0.05)} strokeWidth={CONTOUR} />
            <path d={`M ${s * 6} ${Ys(-7.2)} C ${s * 10} ${Ys(-6)} ${s * 13.6} ${Ys(-7.4)} ${s * 14.2} ${Ys(-10)} C ${s * 14.2} ${Ys(-12.6)} ${s * 11.6} ${Ys(-14)} ${s * 8.4} ${Ys(-13.4)} Z`} fill={s < 0 ? shadowOf(lining) : lining} strokeWidth={DETAIL} />
          </g>
        ))}
        <path d={band} fill={j.trim} strokeWidth={CONTOUR} />
        <path d={`M -8 ${Ys(-8.8)} C -4 ${Ys(-7.2)} 4 ${Ys(-7.2)} 8 ${Ys(-8.8)}`} fill="none" stroke={j.panel} strokeWidth={0.7} />
        {[-1, 1].map((s) => (
          <g key={'c' + s}>
            <path d={`M ${s * 4.4} ${Ys(-6)} C ${s * 5} ${Ys(-2)} ${s * 4} ${Ys(1)} ${s * 4.6} ${Ys(s > 0 ? 5 : 3.6)}`} fill="none" stroke={INK} strokeWidth={1.6} />
            <path d={`M ${s * 4.4} ${Ys(-6)} C ${s * 5} ${Ys(-2)} ${s * 4} ${Ys(1)} ${s * 4.6} ${Ys(s > 0 ? 5 : 3.6)}`} fill="none" stroke={j.panel} strokeWidth={0.8} />
          </g>
        ))}
        <path d={`M 10 ${Ys(-15)} C 14 ${Ys(-15)} 16.2 ${Ys(-12.6)} 15.9 ${Ys(-9.2)}`} fill="none" stroke={rimOf(j.base)} strokeWidth={0.7} />
      </g>
    );
  }
  const rec = (((frame % 30) + 30) % 30) < 19;
  return (
    <g>
      <path d={band} fill={j.trim} strokeWidth={CONTOUR} />
      <path d={`M -8 ${Ys(-8.8)} C -4 ${Ys(-7.2)} 4 ${Ys(-7.2)} 8 ${Ys(-8.8)}`} fill="none" stroke={lightOf(j.trim, 0.25)} strokeWidth={0.4} />
      {kit.jacket === 'tight' && <path d={`M -8.4 ${Ys(-11.6)} C -4 ${Ys(-10)} 4 ${Ys(-10)} 8.4 ${Ys(-11.6)}`} fill="none" stroke={look.jacket.panel} strokeWidth={0.9} />}
      {kit.jacket !== 'tight' && (
        <g transform={`translate(1.6 ${Ys(-8.4)}) rotate(-6)`}>
          <Tab fill={mix(j.trim, '#000', 0.2)} len={5.6} h={2.2} />
        </g>
      )}
      {/* Creator: lavalier mic clipped to the collar, cable tidied away */}
      {extras && hasTrait(look, 'lav-mic') && (
        <g>
          <path d={`M 6.4 ${Ys(-6.2)} C 8 ${Ys(-2)} 9.4 ${Ys(2)} 10.4 ${Ys(6)}`} fill="none" stroke={V3_COLORS.mic} strokeWidth={0.6} />
          <rect x={5.2} y={Ys(-8.6)} width={2.4} height={3.4} rx={0.7} fill={V3_COLORS.mic} strokeWidth={0.3} />
          <ellipse cx={6.4} cy={Ys(-9.6)} rx={1.7} ry={1.5} fill="#2B2D31" strokeWidth={0.35} />
          <circle cx={7.2} cy={Ys(-6)} r={0.42} fill={rec ? '#FF3B2A' : '#5A1C16'} stroke="none" />
        </g>
      )}
    </g>
  );
};

// ───────────────────────────────────────────────────────────── the torso

/**
 * V3 torso: the jacket is cut per rider (kit.jacket), built on that rider's own shoulders, waist and
 * belly. Shading is the ART-V3 stack: one cool cut shadow on the far side, the helmet's cast shadow
 * on the chest, a cut under the belly, and a warm rim on the sun-side shoulder and flank.
 */
export const TorsoV3: React.FC<P> = (p) => {
  const {look, kit, sk, g, uid} = p;
  const j = look.jacket;
  const {Ys, T, cw, ww, hw, hemY, outline} = g;
  const dark = isDark(j.base);
  const shade = dark ? '#000000' : '#0A1022';
  const rim = rimOf(j.base);
  return (
    <g {...S}>
      <defs>
        <clipPath id={`${uid}-t`}>
          <path d={outline} />
        </clipPath>
      </defs>
      <path d={outline} fill={j.base} strokeWidth={CONTOUR * 2} />
      <g clipPath={`url(#${uid}-t)`}>
        {kit.jacket === 'jersey' && <JerseyBody g={g} back={p.back} />}
        {kit.jacket === 'race' && p.back && <NameBack g={g} name={look.nameTag ?? ''} panel={j.panel} />}
        {kit.jacket === 'race' && !p.back && <RaceJacket {...p} />}
        {kit.jacket === 'leather' && <LeatherJacket {...p} />}
        {kit.jacket === 'adv' && <AdvJacket {...p} />}
        {kit.jacket === 'open' && <OpenJacket {...p} />}
        {kit.jacket === 'tight' && <TightJacket {...p} />}
        {kit.jacket === 'worn' && <WornJacket {...p} />}
        {kit.jacket === 'plain' && <PlainJacket {...p} />}
        {kit.jacket === 'sport' && <SportJacket {...p} />}
        {kit.jacket === 'ridetop' && <PriyaTop {...p} />}
        {/* ONE cut shadow: the side away from the sun */}
        <path d={`M -70 ${Ys(-30)} L ${-cw * 0.56} ${Ys(-30)} C ${-cw * 0.46} ${T(0.3)} ${-ww * 0.52} ${T(0.7)} ${-hw * 0.3} ${hemY + 9} L -70 ${hemY + 9} Z`} fill={shade} opacity={dark ? 0.5 : kit.jacket === 'jersey' ? 0.13 : 0.3} stroke="none" />
        {/* the helmet's shadow on the chest */}
        <path visibility={p.back ? 'hidden' : undefined} d={`M -13.5 ${Ys(-9)} C -10 ${Ys(-1.4)} -4.6 ${Ys(2.6)} 0 ${Ys(3)} C 4.6 ${Ys(2.6)} 9.4 ${Ys(-2)} 12 ${Ys(-9)} Z`} fill={shade} opacity={dark ? 0.45 : 0.26} stroke="none" />
        {/* volume: the cut under a belly, or under a puffed chest */}
        {sk.belly > 0.2 && (
          <g>
            <path d={`M ${-ww * 1.2} ${T(0.8)} C ${-ww * 0.5} ${T(1.0)} ${ww * 0.5} ${T(1.0)} ${ww * 1.2} ${T(0.78)} L ${ww * 1.2} ${hemY + 9} L ${-ww * 1.2} ${hemY + 9} Z`} fill={shade} opacity={(dark ? 0.4 : 0.22) * Math.min(1, sk.belly * 1.5)} stroke="none" />
            <path d={`M ${ww * 0.32} ${T(0.5)} C ${ww * 0.8} ${T(0.52)} ${ww * 1.06} ${T(0.62)} ${ww * 1.05} ${T(0.74)}`} fill="none" stroke={rim} strokeWidth={0.7} opacity={kit.jacket === 'jersey' ? 0 : 0.5} />
          </g>
        )}
        {kit.jacket === 'tight' && <path d={`M ${-cw * 0.7} ${T(0.42)} L 0 ${T(0.54)} L ${cw * 0.7} ${T(0.42)} L ${cw * 0.66} ${T(0.5)} L 0 ${T(0.63)} L ${-cw * 0.66} ${T(0.5)} Z`} fill="#000" opacity={0.4} stroke="none" />}
        {/* under-arm shadows */}
        {[-1, 1].map((s) => (
          <path key={s} d={`M ${s * (cw + 3)} ${T(0.2)} C ${s * (cw - 1.6)} ${T(0.3)} ${s * (cw - 3.4)} ${T(0.42)} ${s * (cw - 3)} ${T(0.56)} L ${s * (cw + 6)} ${T(0.56)} Z`} fill={shade} opacity={dark ? 0.4 : 0.2} stroke="none" />
        ))}
        {/* warm rim: sun-side shoulder and flank */}
        <path d={`M 9 ${Ys(-6.9)} C ${cw * 0.6} ${Ys(-6.6 + g.tip * 0.3)} ${cw * 0.9} ${Ys(-5 + g.tip * 0.7)} ${cw - 0.7} ${Ys(-2.2 + g.tip)}`} fill="none" stroke={rim} strokeWidth={1} opacity={0.95} />
        <path d={`M ${cw - 3.6} ${T(0.36)} C ${(cw + ww) / 2 - 1.2 + sk.belly * 2} ${T(0.5)} ${ww + g.bulge - 1} ${T(0.6)} ${ww + g.bulge * 0.6 - 0.9} ${T(0.74)}`} fill="none" stroke={rim} strokeWidth={0.8} opacity={0.7} />
        {look.nameTag && !p.back && <NameTag text={look.nameTag} y={T(0.215)} w={cw * 1.02} />}
      </g>
      <path d={outline} fill="none" strokeWidth={CONTOUR} />
      {kit.jacket === 'jersey' ? <JerseyCollar g={g} back={p.back} /> : <Collar {...p} />}
    </g>
  );
};
