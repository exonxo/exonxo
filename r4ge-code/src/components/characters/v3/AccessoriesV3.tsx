import React from 'react';
import {RiderLook} from '../looks';
import {CONTOUR, DETAIL, INK} from '../parts/ink';
import {lightOf, mix, shadowOf} from '../parts/color';
import {EXTRA_COLORS} from '../parts/extras';
import {S, Stitch, cutOf, rimOf} from './shade';
import {Skel, skelOf} from './build';
import {Kit, V3_COLORS, hasTrait, kitOf} from './kit';
import {TorsoGeo} from './TorsoV3';
import {PriyaPackBack, PriyaPackOver} from './Ep09Priya';

type P = {look: RiderLook; kit: Kit; sk: Skel; g: TorsoGeo; frame: number};

/**
 * Signature items carried BEHIND the body (drawn before the legs and torso). These are what change
 * the outline: the Creator's huge camera pack + tripod, Latif's hood and the bag hanging off one
 * shoulder.
 */
export const BackV3: React.FC<P> = ({look, g}) => {
  const {Ys, T, cw} = g;
  if (hasTrait(look, 'hydration-pack')) return <PriyaPackBack look={look} kit={kitOf(look)} sk={skelOf(look)} g={g} frame={0} />; // Ep09
  if (hasTrait(look, 'camera-backpack')) {
    const pack = look.helmet.accent;
    const pk = shadowOf(pack);
    const pw = cw + 11.5;
    const top = Ys(-36);
    const bot = T(0.8);
    const strap = look.jacket.panel;
    return (
      <g {...S}>
        {/* tripod strapped to the sun side, standing well above the helmet */}
        {hasTrait(look, 'tripod') && (
          <g transform={`translate(${pw - 1.4} ${Ys(0)}) rotate(5)`}>
            <rect x={-3} y={-58} width={6} height={86} rx={1.8} fill={EXTRA_COLORS.tripod} strokeWidth={CONTOUR} />
            <path d="M -1.4 -56 L -1.4 26 M 1.4 -56 L 1.4 26" stroke="#55585E" strokeWidth={0.6} />
            <path d="M -3 -58 L -1 -58 L -1 28 L -3 28 Z" fill="#000" opacity={0.3} stroke="none" />
            {[-50, -28, -6, 16].map((v) => (
              <g key={v}>
                <rect x={-3.7} y={v} width={7.4} height={3} rx={0.9} fill={EXTRA_COLORS.steel} strokeWidth={DETAIL} />
                <path d={`M 3.7 ${v + 1.5} l 1.8 0.4`} stroke={INK} strokeWidth={1.2} />
              </g>
            ))}
            {/* rubber feet */}
            <rect x={-3.4} y={26} width={6.8} height={3.4} rx={1.2} fill="#1B1C1F" strokeWidth={DETAIL} />
            {/* ball head, quick-release plate, pan handle */}
            <rect x={-3.8} y={-65.4} width={7.6} height={7.6} rx={1.6} fill="#26272A" strokeWidth={CONTOUR} />
            <circle cx={0} cy={-68.4} r={3.1} fill={EXTRA_COLORS.steel} strokeWidth={DETAIL} />
            <rect x={-4.6} y={-73.4} width={9.2} height={2.6} rx={0.6} fill="#1B1C1F" strokeWidth={DETAIL} />
            <path d="M 3.8 -62.6 L 9.6 -58.4" stroke={INK} strokeWidth={2} />
            <path d="M 3.8 -62.6 L 9.6 -58.4" stroke="#55585E" strokeWidth={0.9} />
            <circle cx={-1} cy={-69.4} r={0.9} fill="#FFFFFF" opacity={0.7} stroke="none" />
            <path d="M 2 -57 L 2 24" stroke={rimOf(EXTRA_COLORS.tripod)} strokeWidth={0.6} opacity={0.8} />
          </g>
        )}
        {/* water bottle in the shade-side mesh pocket */}
        <g transform={`translate(${-pw - 0.6} ${T(0.42)}) rotate(-5)`}>
          <rect x={-3.4} y={-13} width={6.8} height={20} rx={2.2} fill="#D6E9F2" strokeWidth={CONTOUR} />
          <rect x={-3.4} y={-6} width={6.8} height={13} rx={2} fill="#8FC3DD" stroke="none" opacity={0.8} />
          <rect x={-2.2} y={-16.4} width={4.4} height={3.8} rx={0.8} fill="#2D5FA8" strokeWidth={DETAIL} />
        </g>
        {/* pack body: far wider and taller than the torso */}
        <path d={`M ${-pw} ${Ys(-12)} C ${-pw} ${top + 6} ${-pw + 6} ${top} ${-pw + 16} ${top} L ${pw - 16} ${top} C ${pw - 6} ${top} ${pw} ${top + 6} ${pw} ${Ys(-12)} L ${pw + 1} ${bot - 7} C ${pw + 1} ${bot - 2} ${pw - 2} ${bot} ${pw - 6} ${bot} L ${-pw + 6} ${bot} C ${-pw + 2} ${bot} ${-pw - 1} ${bot - 2} ${-pw - 1} ${bot - 7} Z`} fill={pack} strokeWidth={CONTOUR * 1.6} />
        <path d={`M ${-pw} ${Ys(-12)} C ${-pw} ${top + 6} ${-pw + 6} ${top} ${-pw + 16} ${top} L ${-pw * 0.3} ${top} L ${-pw * 0.36} ${bot} L ${-pw + 6} ${bot} C ${-pw + 2} ${bot} ${-pw - 1} ${bot - 2} ${-pw - 1} ${bot - 7} Z`} fill={pk} stroke="none" />
        {/* lid seam + zip, grab handle, daisy chain */}
        <path d={`M ${-pw + 2} ${top + 13} C ${-pw * 0.5} ${top + 9} ${pw * 0.5} ${top + 9} ${pw - 2} ${top + 13}`} fill="none" stroke={strap} strokeWidth={1} />
        <path d={`M ${-pw + 3} ${top + 15} C ${-pw * 0.5} ${top + 11} ${pw * 0.5} ${top + 11} ${pw - 3} ${top + 15}`} fill="none" stroke="#8E9399" strokeWidth={0.4} strokeDasharray="0.6 0.7" />
        <path d={`M -7.4 ${top} C -6.4 ${top - 6.6} 6.4 ${top - 6.6} 7.4 ${top}`} fill="none" strokeWidth={2.8} />
        <path d={`M -7.4 ${top} C -6.4 ${top - 6.6} 6.4 ${top - 6.6} 7.4 ${top}`} fill="none" stroke={strap} strokeWidth={1.4} />
        {/* side compression straps with buckles */}
        {[-1, 1].map((s) => (
          <g key={s}>
            {[Ys(-4), T(0.36)].map((y, i) => (
              <g key={i}>
                <path d={`M ${s * (pw - 6)} ${y} L ${s * (pw + 1.4)} ${y + 0.6}`} stroke={INK} strokeWidth={3.2} />
                <path d={`M ${s * (pw - 6)} ${y} L ${s * (pw + 1.4)} ${y + 0.6}`} stroke={strap} strokeWidth={1.9} />
                <rect x={s * (pw - 3) - 1.5} y={y - 1.6} width={3} height={3.4} rx={0.5} fill="#1B1C1F" strokeWidth={0.35} />
              </g>
            ))}
          </g>
        ))}
        {/* padded camera-cube outline + a blank rain-cover label */}
        <Stitch d={`M ${-pw + 4} ${T(0.2)} L ${-pw + 4} ${bot - 4} M ${pw - 4} ${T(0.2)} L ${pw - 4} ${bot - 4}`} on={pack} />
        <path d={`M ${pw - 14} ${top + 1.2} C ${pw - 6} ${top + 1.8} ${pw - 1.4} ${top + 6} ${pw - 1} ${Ys(-14)}`} fill="none" stroke={rimOf(pack)} strokeWidth={1} />
        <path d={`M ${pw - 0.4} ${Ys(-8)} L ${pw + 0.2} ${bot - 10}`} fill="none" stroke={rimOf(pack)} strokeWidth={0.8} opacity={0.7} />
      </g>
    );
  }
  if (hasTrait(look, 'hoodie-collar')) {
    const h = EXTRA_COLORS.hoodie;
    const bag = V3_COLORS.oneStrapPack;
    const bx = -(cw + 3.5);
    return (
      <g {...S}>
        {/* backpack hanging low off ONE shoulder: it has slid round to his side */}
        {hasTrait(look, 'one-strap-backpack') && (
          <g transform={`translate(${bx} ${T(0.66)}) rotate(9)`}>
            {/* the strap he is not using, dangling */}
            <path d="M -5 9 C -9 14 -8 22 -4.6 26" fill="none" stroke={INK} strokeWidth={2.8} />
            <path d="M -5 9 C -9 14 -8 22 -4.6 26" fill="none" stroke={lightOf(bag, 0.12)} strokeWidth={1.5} />
            <path d="M -9.6 -14 C -9.6 -19 -6 -21 0 -21 C 6 -21 9.6 -19 9.6 -14 L 10.4 11 C 10.4 15 8 16.6 4 16.6 L -4 16.6 C -8 16.6 -10.4 15 -10.4 11 Z" fill={bag} strokeWidth={CONTOUR * 1.5} />
            <path d="M -9.6 -14 C -9.6 -19 -6 -21 -1 -21 L -2 16.6 L -4 16.6 C -8 16.6 -10.4 15 -10.4 11 Z" fill={cutOf(bag)} stroke="none" />
            <path d="M -9 -9 C -3 -12 3 -12 9.4 -9" fill="none" stroke="#8E9399" strokeWidth={0.5} strokeDasharray="0.6 0.7" />
            <rect x={-6.4} y={-2} width={12.8} height={12} rx={1.6} fill={mix(bag, '#000', 0.14)} strokeWidth={DETAIL} />
            <path d="M -6 1 L 6 1" stroke="#8E9399" strokeWidth={0.5} strokeDasharray="0.6 0.7" />
            <rect x={4.4} y={0.2} width={1.3} height={2.8} rx={0.4} fill="#C9CDD2" strokeWidth={0.3} />
            {/* half-open top zip */}
            <path d="M -3 -20.4 C -1 -18.4 2 -18.4 4 -20" fill="none" stroke="#111" strokeWidth={1.4} />
          </g>
        )}
        {/* hood bunched up behind the neck */}
        <path d={`M -19 ${Ys(-4)} C -21 ${Ys(-17)} -11 ${Ys(-24)} 0 ${Ys(-24)} C 11 ${Ys(-24)} 21 ${Ys(-17)} 19 ${Ys(-4)} Z`} fill={h} strokeWidth={CONTOUR * 1.4} />
        <path d={`M -19 ${Ys(-4)} C -21 ${Ys(-17)} -11 ${Ys(-24)} -4 ${Ys(-24)} L -6 ${Ys(-4)} Z`} fill={shadowOf(h)} stroke="none" />
        <path d={`M 8 ${Ys(-22.4)} C 14 ${Ys(-19.6)} 18 ${Ys(-14)} 17.6 ${Ys(-7)}`} fill="none" stroke={rimOf(h)} strokeWidth={0.9} />
      </g>
    );
  }
  return null;
};

/** Signature items worn OVER the jacket, under the arms: straps, chest rig, pouch, tool roll, phone. */
export const OverV3: React.FC<P> = ({look, kit, g, frame}) => {
  const {Ys, T, cw, ww, hemY} = g;
  if (hasTrait(look, 'hydration-pack')) return <PriyaPackOver look={look} kit={kit} sk={skelOf(look)} g={g} frame={frame} />; // Ep09
  if (hasTrait(look, 'camera-backpack')) {
    const pack = look.helmet.accent;
    const rec = (((frame % 30) + 30) % 30) < 19;
    return (
      <g {...S}>
        {/* hydration tube over the shoulder, bite valve clipped to the strap */}
        <path d={`M ${-cw * 0.62} ${Ys(-7.4)} C ${-cw * 0.7} ${Ys(2)} ${-cw * 0.5} ${Ys(9)} ${-cw * 0.36} ${Ys(15)}`} fill="none" stroke={INK} strokeWidth={1.9} />
        <path d={`M ${-cw * 0.62} ${Ys(-7.4)} C ${-cw * 0.7} ${Ys(2)} ${-cw * 0.5} ${Ys(9)} ${-cw * 0.36} ${Ys(15)}`} fill="none" stroke={V3_COLORS.tube} strokeWidth={1} />
        <rect x={-cw * 0.36 - 1.3} y={Ys(14.4)} width={2.6} height={3.8} rx={0.8} fill="#2D5FA8" strokeWidth={0.35} />
        {/* padded shoulder straps */}
        {[-1, 1].map((s) => (
          <g key={s}>
            <path d={`M ${s * 9.4} ${Ys(-8)} C ${s * 10.6} ${Ys(0)} ${s * 11.8} ${T(0.3)} ${s * 12.6} ${T(0.62)}`} fill="none" strokeWidth={6.2} />
            <path d={`M ${s * 9.4} ${Ys(-8)} C ${s * 10.6} ${Ys(0)} ${s * 11.8} ${T(0.3)} ${s * 12.6} ${T(0.62)}`} fill="none" stroke={pack} strokeWidth={4.4} />
            <path d={`M ${s * 10.4} ${Ys(-6)} C ${s * 11.6} ${Ys(2)} ${s * 12.8} ${T(0.3)} ${s * 13.6} ${T(0.6)}`} fill="none" stroke={lightOf(pack, 0.22)} strokeWidth={0.5} strokeDasharray="1 1" />
            {/* adjuster + loose strap tail */}
            <rect x={s * 12.2 - 2.4} y={T(0.5)} width={4.8} height={2.6} rx={0.5} fill="#55585E" strokeWidth={0.35} />
            <path d={`M ${s * 12.6} ${T(0.62)} l ${s * 1.2} 5`} stroke={INK} strokeWidth={2.2} />
            <path d={`M ${s * 12.6} ${T(0.62)} l ${s * 1.2} 5`} stroke={look.jacket.panel} strokeWidth={1.1} />
          </g>
        ))}
        {/* sternum strap, buckle and the chest-rig camera mount he keeps fiddling with */}
        <path d={`M -11.4 ${Ys(11)} L 11.4 ${Ys(11)}`} strokeWidth={2.8} />
        <path d={`M -11.4 ${Ys(11)} L 11.4 ${Ys(11)}`} stroke={look.jacket.panel} strokeWidth={1.5} />
        <rect x={-4.4} y={Ys(7.6)} width={8.8} height={7.4} rx={1.5} fill="#1E1F22" strokeWidth={CONTOUR} />
        <circle cx={-0.6} cy={Ys(11.3)} r={2.3} fill="#2E3440" strokeWidth={DETAIL} />
        <circle cx={-0.6} cy={Ys(11.3)} r={1.25} fill="#5D7FA8" stroke="none" />
        <circle cx={-1.1} cy={Ys(10.8)} r={0.4} fill="#FFFFFF" stroke="none" />
        <circle cx={3} cy={Ys(9)} r={0.6} fill={rec ? '#FF3B2A' : '#5A1C16'} stroke="none" />
        {rec && <circle cx={3} cy={Ys(9)} r={1.4} fill="#FF3B2A" opacity={0.35} stroke="none" />}
        <path d={`M 3.6 ${Ys(8.2)} L 3.9 ${Ys(14.2)}`} stroke="#6A6D74" strokeWidth={0.4} />
      </g>
    );
  }
  if (hasTrait(look, 'first-aid-pouch') || hasTrait(look, 'tool-roll')) {
    const px = -ww * 0.5;
    const tx = ww * 0.52;
    const leather = V3_COLORS.toolRollStrap;
    return (
      <g {...S}>
        {hasTrait(look, 'first-aid-pouch') && (
          <g transform={`translate(${px} ${hemY - 2.2}) scale(1.22)`}>
            <rect x={-3.2} y={-3.6} width={6.4} height={3} rx={0.6} fill={mix(EXTRA_COLORS.firstAid, '#000', 0.4)} strokeWidth={DETAIL} />
            <rect x={-5.6} y={-1.4} width={11.2} height={11.6} rx={1.9} fill={EXTRA_COLORS.firstAid} strokeWidth={CONTOUR} />
            <path d="M -5.6 -1.4 L -1.2 -1.4 L -1.2 10.2 L -3.7 10.2 C -4.9 10.2 -5.6 9.4 -5.6 8.3 Z" fill={shadowOf(EXTRA_COLORS.firstAid)} stroke="none" />
            {/* lid + zip + pull */}
            <path d="M -5.6 2.2 L 5.6 2.2" strokeWidth={DETAIL} />
            <path d="M -5.2 1.4 L 5.2 1.4" stroke="#DDE8E0" strokeWidth={0.35} strokeDasharray="0.5 0.6" />
            <rect x={4} y={0.6} width={1.3} height={2.6} rx={0.4} fill="#DDE8E0" strokeWidth={0.3} />
            {/* white cross (never the Red Cross emblem) */}
            <path d="M -1 3.6 L 1 3.6 L 1 5.3 L 2.7 5.3 L 2.7 7.3 L 1 7.3 L 1 9 L -1 9 L -1 7.3 L -2.7 7.3 L -2.7 5.3 L -1 5.3 Z" fill={EXTRA_COLORS.firstAidCross} stroke="none" />
            <path d="M 4.6 -0.6 L 4.8 9" fill="none" stroke={rimOf(EXTRA_COLORS.firstAid)} strokeWidth={0.5} opacity={0.9} />
          </g>
        )}
        {hasTrait(look, 'tool-roll') && (
          <g transform={`translate(${tx} ${hemY + 4.6}) rotate(-4)`}>
            {/* waxed-canvas tool roll hanging from the belt on two leather straps */}
            {[-3.6, 3.6].map((x) => (
              <path key={x} d={`M ${x} -7 L ${x} 0`} stroke={INK} strokeWidth={2.6} />
            ))}
            <rect x={-7.4} y={-3.4} width={14.8} height={6.8} rx={3.2} fill={V3_COLORS.toolRoll} strokeWidth={CONTOUR} />
            <path d="M -7.4 0.4 C -6 3 -4 3.4 -2 3.4 L 5 3.4 C 6.6 3.4 7.4 2 7.4 0.6 C 4 1.6 -4 1.6 -7.4 0.4 Z" fill={cutOf(V3_COLORS.toolRoll)} stroke="none" opacity={0.8} />
            {/* rolled end: the spiral of canvas */}
            <ellipse cx={-5.9} cy={0} rx={1.9} ry={3.1} fill={mix(V3_COLORS.toolRoll, '#000', 0.18)} strokeWidth={DETAIL} />
            <path d="M -5.9 -1.6 C -4.8 -1.2 -4.8 1.2 -5.9 1.4 C -6.6 1 -6.6 -0.6 -5.9 -0.6" fill="none" strokeWidth={0.35} />
            {[-3.6, 3.6].map((x) => (
              <g key={'s' + x}>
                <rect x={x - 1.1} y={-7.4} width={2.2} height={11} rx={0.5} fill={leather} strokeWidth={DETAIL * 0.8} />
                <rect x={x - 1.5} y={-1.4} width={3} height={2.6} rx={0.5} fill={kit.metal} strokeWidth={0.3} />
              </g>
            ))}
            {/* a spanner handle that never quite fits */}
            <path d="M 6.6 -1.4 L 10.4 -2.4" stroke={INK} strokeWidth={2.2} />
            <path d="M 6.6 -1.4 L 10.4 -2.4" stroke="#C9CDD2" strokeWidth={1.2} />
            <path d="M -1 -2.6 L 2.6 -2.6" stroke={rimOf(V3_COLORS.toolRoll)} strokeWidth={0.5} />
          </g>
        )}
      </g>
    );
  }
  if (hasTrait(look, 'one-strap-backpack') || hasTrait(look, 'phone')) {
    const bag = V3_COLORS.oneStrapPack;
    return (
      <g {...S}>
        {hasTrait(look, 'one-strap-backpack') && (
          <g>
            <path d={`M ${-cw * 0.6} ${Ys(-7.6)} C ${-cw * 0.74} ${Ys(2)} ${-cw * 0.9} ${T(0.26)} ${-cw - 1} ${T(0.46)}`} fill="none" strokeWidth={5.4} />
            <path d={`M ${-cw * 0.6} ${Ys(-7.6)} C ${-cw * 0.74} ${Ys(2)} ${-cw * 0.9} ${T(0.26)} ${-cw - 1} ${T(0.46)}`} fill="none" stroke={lightOf(bag, 0.1)} strokeWidth={3.6} />
            <rect x={-cw * 0.82 - 2.2} y={T(0.22)} width={4.4} height={2.6} rx={0.5} fill="#8E9399" strokeWidth={0.35} transform={`rotate(14 ${-cw * 0.82} ${T(0.24)})`} />
          </g>
        )}
        {hasTrait(look, 'phone') && (
          // phone jammed in the chest pocket, screen still lit: another missed alarm
          <g transform={`translate(${cw * 0.5} ${T(0.46)}) rotate(7)`}>
            <rect x={-2.7} y={-5.4} width={5.4} height={8} rx={1} fill="#1C1D21" strokeWidth={DETAIL} />
            <rect x={-2} y={-4.7} width={4} height={5} rx={0.5} fill="#CFE6FF" stroke="none" opacity={0.55 + 0.25 * Math.max(0, Math.sin(frame * 0.2))} />
            <path d={`M ${-4.6} 1 L 4.8 0.2 L 5 8.4 L -4.4 9 Z`} fill={look.jacket.base} strokeWidth={DETAIL} />
            <Stitch d="M -3.6 2.2 L 3.9 1.6" on={look.jacket.base} />
          </g>
        )}
      </g>
    );
  }
  return null;
};
