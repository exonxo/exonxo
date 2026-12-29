import React, {useId} from 'react';
import {RiderLook} from '../looks';
import {cleanId} from '../parts/geom';
import {CONTOUR, DETAIL, INK, RIM} from '../parts/ink';
import {isDark, lightOf, mix} from '../parts/color';
import {shellFill} from '../parts/visor';
import {Flecks, MICRO, V3C, coolShadow, has, warmRim} from './kit';
import {lookSeed} from './acting';
import {HelmetX} from '../parts/HelmetX';
import {HelmetSideEp08} from './HelmetSideEp08';
import {PriyaHelmetSide} from './Ep09PriyaSide';
import {INTERCOM_C, intercomOf} from '../v3/HelmetFrontV3';

/**
 * ART-V3 side helmet (facing RIGHT, origin = head centre, same size / neck pivot as parts/HelmetSide).
 * The visor is ALWAYS opaque (no eyes, ever): dark / smoke / iridescent per the look, with a moving
 * sky-and-horizon reflection so it is never a dead shape. Each character's shell is its own silhouette:
 * comms unit (Captain), retro goggles worn up on the brow + strap (Plan), action cam + chin cam (Creator),
 * visor cracked open + scuffs (Latif), sharkfin + stickers (Chaprii), long MX peak + chin guard (Nomad).
 */
const SHELL =
  'M -12 11 C -16.6 5 -16.9 -5 -11.6 -11.4 C -6 -16.6 4 -16.9 10 -12.1 C 13 -9.6 15 -6.6 15.8 -3 ' +
  'L 16.3 2.5 C 17 6 16.6 9.6 14 12 C 11 13.6 6 13.6 2.5 12.6 C -2 11.6 -8 12.6 -12 11 Z';
const VISOR = 'M -0.6 -6.8 C 4 -8.9 11 -8.5 15.6 -4.3 L 16.3 2.4 C 11.5 3.9 5.5 4.1 1.6 3.1 C -0.5 0.6 -1.4 -3.8 -0.6 -6.8 Z';
const CHIN = 'M 11.6 5.6 C 13.6 5.4 15.4 5 16.7 4.4 C 16.9 7.2 16.4 9.4 14.6 11.1 C 13.2 9.8 12 7.8 11.6 5.6 Z';
const PIVOT: [number, number] = [-1.6, -1.8];

export type VisorKind = 'dark' | 'black' | 'smoke' | 'iridescent';
export const visorKindOf = (look: RiderLook): VisorKind =>
  look.helmet.visor === 'iridescent' || has(look, 'iridescent-visor') ? 'iridescent' : look.helmet.visor === 'black' ? 'black' : look.helmet.visor === 'dark' ? 'dark' : 'smoke';

/** Opaque visor paint + moving sky / horizon reflection, clipped by the caller. Local = helmet coords. */
export const VisorPaint: React.FC<{kind: VisorKind; frame: number; seed: number; uid: string; tilt: number}> = ({kind, frame, seed, uid, tilt}) => {
  const t = frame + seed * 11;
  // horizon dips / rises a touch as the helmet nods
  const hy = -1.6 + Math.max(-2, Math.min(2, tilt * 0.08)) + Math.sin(t / 47) * 0.25;
  const slide = Math.sin(t / 36) * 1.3;
  const base = kind === 'black' ? '#08090A' : kind === 'dark' ? '#0E1013' : kind === 'smoke' ? '#2B3138' : '#1A1030';
  const sky = kind === 'black' ? '#7C828B' : kind === 'dark' ? '#5F86C2' : kind === 'smoke' ? '#8FB2D8' : '#7FD0FF';
  const skyO = kind === 'black' ? 0.28 : kind === 'dark' ? 0.5 : kind === 'smoke' ? 0.62 : 0.3;
  // things passing in the reflection (trees / poles), drifting rearward
  const pass = [0, 1, 2, 3].map((i) => {
    const x = 17 - ((((t * 0.11 + i * 5.3 + seed) % 21) + 21) % 21);
    return {x, h: 0.9 + ((i * 37 + seed) % 5) * 0.28, w: 0.9 + ((i * 13) % 3) * 0.5};
  });
  const sweep = (t * 0.1) % 26;
  return (
    <g>
      <rect x={-3} y={-10} width={21} height={15} fill={base} />
      {kind === 'iridescent' ? (
        <>
          <defs>
            <linearGradient id={`${uid}-ir`} gradientUnits="userSpaceOnUse" x1={-6 + sweep} y1={-9} x2={7 + sweep} y2={5} spreadMethod="reflect">
              <stop offset="0" stopColor="#7A3CFF" />
              <stop offset="0.3" stopColor="#1FA8FF" />
              <stop offset="0.55" stopColor="#2CF2C0" />
              <stop offset="0.8" stopColor="#FFD23F" />
              <stop offset="1" stopColor="#FF4FA3" />
            </linearGradient>
          </defs>
          <rect x={-3} y={-10} width={21} height={15} fill={`url(#${uid}-ir)`} opacity={0.92} />
        </>
      ) : null}
      {/* sky above the horizon, ground below */}
      <path d={`M -3 -10 L 18 -10 L 18 ${hy + 0.9} Q 8 ${hy - 1.3} -3 ${hy + 0.4} Z`} fill={sky} opacity={skyO} />
      <path d={`M -3 ${hy + 0.4} Q 8 ${hy - 1.3} 18 ${hy + 0.9} L 18 5 L -3 5 Z`} fill="#000000" opacity={kind === 'iridescent' ? 0.22 : 0.34} />
      {pass.map((p, i) => {
        const y = hy + 0.4 - 1.3 * (1 - Math.pow((p.x - 8) / 10.5, 2));
        return <path key={i} d={`M ${p.x - p.w} ${y + 0.5} Q ${p.x} ${y - p.h * 1.8} ${p.x + p.w} ${y + 0.5} Z`} fill="#06080C" opacity={kind === 'iridescent' ? 0.3 : 0.45} />;
      })}
      <path d={`M -3 ${hy + 0.4} Q 8 ${hy - 1.3} 18 ${hy + 0.9}`} fill="none" stroke="#EAF2FB" strokeWidth={0.45} opacity={0.75} />
      {/* soft cloud wisp + the sun's glint */}
      <path d={`M ${3 + slide} -6.2 q 2.2 -1 4.4 -0.2 q 1.6 -0.6 3 0.3`} fill="none" stroke="#FFFFFF" strokeWidth={0.7} strokeLinecap="round" opacity={0.35} />
      <path d={`M ${8.6 + slide} -10 L ${11.4 + slide} -10 L ${6.4 + slide} 5 L ${3.6 + slide} 5 Z`} fill={RIM} opacity={0.5} />
      <path d={`M ${12.8 + slide} -10 L ${13.8 + slide} -10 L ${8.8 + slide} 5 L ${7.8 + slide} 5 Z`} fill={RIM} opacity={0.32} />
      <ellipse cx={12.4} cy={-5.2} rx={1.5} ry={0.7} fill="#FFFFFF" opacity={0.85} transform="rotate(32 12.4 -5.2)" />
      <path d="M 0 -6.4 C 4.4 -8.2 10.6 -7.9 14.8 -4.2" fill="none" stroke={RIM} strokeWidth={0.6} opacity={0.6} />
    </g>
  );
};

/** Ep12: the helmet intercom in the SIDE view, in helmet space, low on the shell with its microphone cable under the chin bar. */
export const IntercomSide: React.FC<{on: boolean; /** false = the unit alone, no microphone cable */ cable?: boolean}> = ({on, cable = true}) => {
  const body = 'M -10.2 3 C -7 2.4 -3 2.7 0.4 3.7 C 2.2 4.3 2.7 5.6 2.5 7 C 2.3 8.8 1.4 10 -0.6 10.2 C -4 10.4 -7.6 9.9 -10.4 9 C -12 8.4 -12.5 7.2 -12.3 5.7 C -12.1 4.2 -11.6 3.3 -10.2 3 Z';
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {cable && (
        <g>
          <path d="M 0.6 9.8 C 3 13.4 7.4 14.6 11.4 13.4" fill="none" stroke={INK} strokeWidth={1.7} />
          <path d="M 0.6 9.8 C 3 13.4 7.4 14.6 11.4 13.4" fill="none" stroke={INTERCOM_C.lit} strokeWidth={0.65} />
          <ellipse cx={12.2} cy={13} rx={1.9} ry={1.35} fill={INTERCOM_C.foam} stroke={INTERCOM_C.lit} strokeWidth={0.35} transform="rotate(-14 12.2 13)" />
        </g>
      )}
      <path d={body} fill="none" stroke={INTERCOM_C.edge} strokeWidth={1.6} />
      <path d={body} fill={INTERCOM_C.body} stroke={INK} strokeWidth={0.7} />
      <path d="M -10.6 4.5 C -7 3.7 -3 4 0 4.8" fill="none" stroke={INTERCOM_C.lit} strokeWidth={0.65} />
      <path d="M -10.6 6.2 L -7.6 6.5 M -10.6 7.6 L -7.6 7.9" stroke={INTERCOM_C.dial} strokeWidth={0.6} />
      <circle cx={-0.5} cy={7} r={2.15} fill={INTERCOM_C.dial} stroke={INK} strokeWidth={0.5} />
      <path d="M -2 6 A 1.8 1.8 0 0 1 0.6 5.6" fill="none" stroke={INTERCOM_C.edge} strokeWidth={0.45} />
      {on && <circle cx={-4.9} cy={6.8} r={2.7} fill={INTERCOM_C.on} opacity={0.3} />}
      <circle cx={-4.9} cy={6.8} r={1.05} fill={on ? INTERCOM_C.on : INTERCOM_C.off} stroke={INK} strokeWidth={0.3} />
      {on && <circle cx={-4.9} cy={6.8} r={0.45} fill="#E4FFF1" />}
    </g>
  );
};

/**
 * `turn` −1..1: a hint of yaw in profile (+ = the rider looks toward the camera side, his right):
 * the face of the helmet (visor, chin vent) slides and widens a little on the shell.
 */
export const HelmetSideV3: React.FC<{look: RiderLook; frame: number; tilt?: number; turn?: number; dust?: number}> = ({look, frame, tilt = 0, turn = 0, dust = 0}) => {
  const uid = cleanId(useId());
  const h = look.helmet;
  // the Ep08 shells (retro / motocross / sport) are their own drawings
  if (h.style === 'retro' || h.style === 'motocross' || h.style === 'sport') return <HelmetSideEp08 look={look} frame={frame} tilt={tilt} turn={turn} />;
  if (h.style === 'fighter') return <PriyaHelmetSide look={look} frame={frame} tilt={tilt} turn={turn} />; // Ep09
  const seed = lookSeed(look);
  const sh = coolShadow(h.base);
  const adv = h.style === 'adventure';
  const mx = adv && has(look, 'sun-bleached-peak');
  const retro = has(look, 'retro-goggles') || has(look, 'vintage-goggle-strap');
  const fin = has(look, 'helmet-fin');
  const gloss = has(look, 'gloss-everything');
  const cracked = has(look, 'visor-cracked-open');
  const kind = visorKindOf(look);
  const rimC = warmRim(h.base);
  const rec = Math.floor((frame + seed) / 15) % 2 === 0;
  const tn = Math.max(-1, Math.min(1, turn));
  // face group: anchored at the front edge so it never leaves the shell
  const face = tn === 0 ? undefined : `translate(${(16.3 * (1 - (1 + tn * 0.16)) - Math.max(0, -tn) * 2.2).toFixed(3)} 0) scale(${(1 + tn * 0.16).toFixed(3)} 1)`;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <clipPath id={`${uid}-shell`}>
          <path d={SHELL} />
        </clipPath>
        <clipPath id={`${uid}-visor`}>
          <path d={VISOR} />
        </clipPath>
      </defs>
      {/* ---- behind the shell: spoiler / fin / MX chin guard */}
      {!retro && (
        <path d={fin ? 'M -12.6 -9 L -19 -5.4 L -17.4 -1.6 L -14.2 -2.6 Z' : 'M -13.2 -7.6 L -17.4 -4.6 L -16.6 -2.2 L -14.4 -2.8 Z'} fill={h.accent} stroke={INK} strokeWidth={CONTOUR} />
      )}
      {fin && (
        <g>
          <path d="M -10.6 -12.6 C -11.6 -16.6 -13.4 -19.6 -16.2 -21.4 C -10.6 -21.2 -5.4 -19 -1.6 -15.6 Z" fill={h.stripe ?? h.accent} stroke={INK} strokeWidth={CONTOUR} />
          <path d="M -13.6 -19.6 C -9.6 -19.4 -6 -17.8 -3.4 -15.6" fill="none" stroke="#FFFFFF" strokeWidth={0.5} opacity={0.7} />
          <path d="M -11.4 -14.4 C -9.4 -15.4 -7 -15.8 -4.6 -15.4" fill="none" stroke={INK} strokeWidth={DETAIL} opacity={0.6} />
        </g>
      )}
      {mx && <path d="M 10.4 4.6 C 14.6 4 19.4 5 20.8 7.8 C 21.4 10.6 18.6 13.2 13.4 12.6 Z" fill={h.base} stroke={INK} strokeWidth={CONTOUR} />}
      {/* ---- shell */}
      <path d={SHELL} fill={shellFill(look)} />
      <g clipPath={`url(#${uid}-shell)`}>
        {h.stripe && (
          <>
            <path d="M 17 4.4 C 8 6.6 -2 5.6 -17 1.4 L -17 5.4 C -2 9.6 8 10.4 17 8 Z" fill={h.accent} />
            <path d="M -13.6 -9.6 C -7 -17.2 4.6 -17.6 11.4 -11.4" fill="none" stroke={h.stripe} strokeWidth={3.6} />
          </>
        )}
        {mx && <path d="M -17 -3 C -8 -6 0 -2 6 9 L 1 11 C -3 3 -9 0 -17 1 Z" fill={h.accent} opacity={0.9} />}
        {fin && (
          // "race" graphics + too many generic stickers (shapes only, never a brand)
          <g>
            <path d="M -17 -6 L -6 -3 L -10 2 L -17 0 Z" fill={h.accent} opacity={0.9} />
            <path d="M -8.4 4.2 l 1.1 -2.4 l 0.5 1.6 l 1.7 0.1 l -1.3 1.1 l 0.4 1.7 l -1.4 -0.9 l -1.5 0.9 l 0.5 -1.7 l -1.3 -1.1 z" fill="#FFD23F" stroke={INK} strokeWidth={0.2} />
            <path d="M -12.4 6.6 l 2.2 -3.2 l -0.4 2.2 l 1.6 0.2 l -2.4 3.2 l 0.4 -2.2 z" fill="#F4F6FA" stroke={INK} strokeWidth={0.2} />
            <circle cx={-4.2} cy={-9.6} r={1.7} fill="#F4F6FA" stroke={INK} strokeWidth={0.25} />
            <circle cx={-4.2} cy={-9.6} r={0.9} fill={h.accent} />
            <rect x={-7.6} y={8.2} width={3.6} height={1.6} rx={0.4} fill="#FF4FA3" stroke={INK} strokeWidth={0.2} transform="rotate(-8 -6 9)" />
          </g>
        )}
        {/* lower-back cut shadow (cool) + rear flank */}
        <path d="M -18 -3 C -12 3.6 -2 7 8 8.4 L 18 14 L -18 14 Z" fill={sh} opacity={0.92} />
        <path d="M -18 -18 C -15.4 -10 -15 -2 -12.6 6 L -18 10 Z" fill={sh} opacity={0.5} />
        {/* bottom rubber trim (retro: leather edge roll) */}
        <path d="M -13 10.8 C -8.6 12.5 -3 12 1.4 12.9 C 5 13.7 10 13.6 13.8 12" fill="none" stroke={retro ? V3C.goggleStrap : INK} strokeWidth={2.6} />
        {retro && <path d="M -13 10.2 C -8.6 11.9 -3 11.4 1.4 12.3 C 5 13.1 10 13 13.8 11.4" fill="none" stroke={lightOf(V3C.goggleStrap, 0.3)} strokeWidth={MICRO} strokeDasharray="1 0.9" strokeLinecap="butt" />}
        {/* gloss */}
        <path d="M -7.5 -12.8 C -2 -15.4 5 -14.6 8.4 -11.6 C 3 -13 -2.5 -12.8 -7.5 -12.8 Z" fill="#FFFFFF" opacity={gloss ? 0.75 : 0.5} />
        {gloss && <path d="M -13.4 -6 C -12.6 -9 -10.6 -11.4 -8.4 -12.8 C -10 -10 -11.2 -7.6 -11.6 -4.6 Z" fill="#FFFFFF" opacity={0.4} />}
        {has(look, 'helmet-x') && <HelmetX x={-8.2} y={-3.4} w={4.4} h={5.4} s={2.8} rotate={-8} shade={false} />}
        {has(look, 'scuffed-helmet') && (
          <g stroke={mix(h.base, '#000000', 0.38)} strokeWidth={0.35} fill="none" opacity={0.9}>
            <path d="M -13.6 -3.4 l 4.2 1.2 M -12.8 -1.6 l 3 0.9 M -9.8 -7.4 l 2.6 2 M -6 8.4 l 3.6 0.6" />
            <path d="M -12.4 1.4 l 2.2 0.4 l -0.6 1.2 l -1.8 -0.2 z" fill={mix(h.base, '#000000', 0.3)} stroke="none" />
            <path d="M 3 -14.2 l 2.4 0.8" stroke={lightOf(h.base, 0.5)} />
          </g>
        )}
        {dust > 0 && <Flecks n={Math.round(10 * dust)} x={4} y={5} w={12} h={8} seed={seed + 3} color={V3C.dust} opacity={0.75} />}
      </g>
      <g clipPath={tn !== 0 ? `url(#${uid}-shell)` : undefined}>
        <g transform={face}>
          {/* chin vent block */}
          <path d={CHIN} fill={h.accent} stroke={INK} strokeWidth={DETAIL} />
          {[0, 1, 2].map((i) => (
            <line key={i} x1={13.4 + i * 1.1} y1={6.6 - i * 0.2} x2={13.9 + i * 1.0} y2={8.6 - i * 0.6} stroke={lightOf(h.accent, 0.45)} strokeWidth={0.6} />
          ))}
          <path d="M 4 10.6 C 7 11.4 10 11.4 12.6 10.8" fill="none" stroke={h.accent} strokeWidth={1.6} />
          {/* ---- visor: gasket, opaque shield with reflection */}
          <path d={VISOR} fill="#07080A" stroke={INK} strokeWidth={2.4} />
          <g transform={cracked ? `rotate(-5.5 ${PIVOT[0]} ${PIVOT[1]})` : undefined}>
            <g clipPath={`url(#${uid}-visor)`}>
              <VisorPaint kind={kind} frame={frame} seed={seed} uid={uid} tilt={tilt} />
            </g>
            <path d={VISOR} fill="none" stroke={INK} strokeWidth={DETAIL} />
            {/* shield lip + lift tab */}
            <path d="M 1.6 3.1 C 5.5 4.1 11.5 3.9 16.3 2.4" fill="none" stroke={cracked ? lightOf(INK, 0.35) : INK} strokeWidth={cracked ? 0.7 : 0.4} />
            <path d="M 9.6 3.3 L 11.6 3.1 L 11.4 4.2 L 9.9 4.3 Z" fill="#1B1C1F" stroke={INK} strokeWidth={0.25} />
          </g>
          {/* visor pivot plate */}
          <ellipse cx={PIVOT[0]} cy={PIVOT[1]} rx={2.3} ry={2.6} fill={mix(h.accent, '#000', 0.2)} stroke={INK} strokeWidth={DETAIL} />
          <circle cx={PIVOT[0]} cy={PIVOT[1]} r={0.7} fill={lightOf(h.accent, 0.4)} />
          <path d="M -3.2 -3.4 C -2.2 -4.4 -0.8 -4.4 0 -3.4" fill="none" stroke={lightOf(h.accent, 0.5)} strokeWidth={0.35} />
        </g>
      </g>
      {mx && (
        <g>
          <path d="M 13.4 6.4 C 16 6 18.6 6.6 19.6 8.2" fill="none" stroke={INK} strokeWidth={DETAIL} />
          {[0, 1, 2].map((i) => (
            <line key={i} x1={15 + i * 1.4} y1={8.2} x2={15.4 + i * 1.4} y2={10.6} stroke={INK} strokeWidth={0.6} />
          ))}
          <path d="M 11 5 C 15 4.4 19 5.4 20.4 7.6" fill="none" stroke={rimC} strokeWidth={0.6} opacity={0.8} />
          {has(look, 'mud-flecks') && <Flecks n={9} x={12} y={6} w={8} h={6} seed={seed} color={V3C.dustDark} opacity={0.85} />}
        </g>
      )}
      {/* v4: neck roll and chin-strap tail under the shell, rear exhaust vent, brow vent, shell part line, visor seal */}
      <path d="M -10.6 11.4 C -6.6 12.6 -2 12.2 1.6 13 C 4.6 13.7 8 13.7 11 13 C 10.4 14.8 8.4 15.6 5.6 15.5 C 1 15.3 -5 14.9 -8.6 13.9 C -9.8 13.4 -10.6 12.6 -10.6 11.4 Z" fill="#1B1C1F" stroke={INK} strokeWidth={DETAIL} />
      <path d="M -6.6 12.6 L -6.4 14.4 M -2.4 12.9 L -2.4 14.9 M 2 13.4 L 2 15.3 M 6.4 13.8 L 6.2 15.5" stroke={INK} strokeWidth={0.35} opacity={0.8} />
      <path d="M -9.4 12.6 C -5 13.6 0 13.4 4 14.2" fill="none" stroke="#4A4D54" strokeWidth={0.35} />
      <path d="M 3.4 14.6 L 2.6 17 L 4.2 17.3 L 5 14.9 Z" fill="#26282C" stroke={INK} strokeWidth={0.3} />
      <rect x={2.2} y={16.6} width={2.2} height={1.2} rx={0.4} fill="#B9BEC5" stroke={INK} strokeWidth={0.22} transform="rotate(10 3.3 17.2)" />
      {!retro && (
        <g>
          <path d="M -14.6 -1.2 C -14.2 0.6 -13.4 2.4 -12.2 3.9 L -10.6 3 C -11.6 1.6 -12.2 0.2 -12.6 -1.4 Z" fill="#0B0B0D" stroke={INK} strokeWidth={0.35} />
          <path d="M -12.2 4.2 L -10.5 3.3" stroke={lightOf(h.base, 0.5)} strokeWidth={0.35} opacity={0.85} />
          <path d="M 9.2 -11.2 C 10.6 -10.2 11.8 -8.9 12.6 -7.6 L 11.6 -7 C 10.8 -8.2 9.8 -9.3 8.6 -10.2 Z" fill="#0B0B0D" stroke={INK} strokeWidth={0.3} />
          <path d="M 9.6 -10.4 L 11.6 -8.2" stroke={lightOf(h.accent, 0.5)} strokeWidth={0.3} />
        </g>
      )}
      <path d="M -13.8 6.6 C -9 9.2 -3.6 9.6 1 9.2" fill="none" stroke={INK} strokeWidth={DETAIL * 0.7} opacity={0.4} />
      <path d="M -5.4 -13.6 C -8.6 -11 -10.6 -7.4 -11 -3.4" fill="none" stroke={INK} strokeWidth={DETAIL * 0.7} opacity={0.35} />
      {/* panel seam + top vent */}
      <path d="M -9.8 9.8 C -11 4 -8.4 -1 -3.8 -1.8" fill="none" stroke={INK} strokeWidth={DETAIL * 0.8} opacity={0.5} />
      {!retro && (
        <g>
          <path d="M 1.6 -14.9 C 3.6 -15.3 5.8 -14.9 7.4 -13.8 L 6.6 -12.9 C 5.2 -13.7 3.4 -14 1.8 -13.7 Z" fill={h.accent} stroke={INK} strokeWidth={0.3} />
          <path d="M 2.6 -14.3 L 6 -13.5" stroke={lightOf(h.accent, 0.5)} strokeWidth={0.3} />
        </g>
      )}
      {/* shell contour + warm rim on the sun side */}
      <path d={SHELL} fill="none" stroke={INK} strokeWidth={CONTOUR} />
      <path d="M -9.4 -11.4 C -4.6 -15.2 3.6 -15.4 8.8 -11.6 C 11.6 -9.4 13.2 -6.8 14 -4.4" fill="none" stroke={isDark(h.base) ? rimC : RIM} strokeWidth={0.95} opacity={0.95} />

      {/* ---- Captain: comms unit low on the shell + boom mic along the chin bar, tiny status LED */}
      {has(look, 'comms-unit') && intercomOf(look) === null && (
        <g>
          <path d="M -4.4 8.8 C -1 9.4 3 10.6 6.4 10.4" fill="none" stroke={INK} strokeWidth={1.5} />
          <path d="M -4.4 8.8 C -1 9.4 3 10.6 6.4 10.4" fill="none" stroke="#3A3C41" strokeWidth={0.7} />
          <ellipse cx={7.2} cy={10.3} rx={1.5} ry={1.1} fill={V3C.micFoam} stroke={INK} strokeWidth={0.3} />
          <path d="M -11.4 4.4 L -4.6 5.4 C -3.6 5.6 -3.2 6.4 -3.4 7.4 L -3.8 9.6 C -4 10.4 -4.8 10.8 -5.8 10.6 L -12 9.6 C -12.8 8 -12.4 5.8 -11.4 4.4 Z" fill="#1B1C1F" stroke={INK} strokeWidth={DETAIL * 1.3} />
          <path d="M -10.8 5.4 L -4.8 6.3" stroke={lightOf('#1B1C1F', 0.4)} strokeWidth={0.4} />
          <rect x={-9.6} y={6.8} width={2.6} height={1.7} rx={0.5} fill="#2E3034" stroke={INK} strokeWidth={0.25} />
          <circle cx={-5.6} cy={8.2} r={0.55} fill={V3C.led} opacity={0.6 + 0.4 * Math.sin((frame + seed) / 9)} />
          <path d="M -11.6 4.6 L -13.4 0.6" stroke={INK} strokeWidth={0.8} />
          <circle cx={-13.5} cy={0.4} r={0.6} fill={INK} />
        </g>
      )}

      {/* ---- Plan: retro goggles worn UP on the brow + leather strap round the shell */}
      {retro && (
        <g>
          <path d="M 10.4 -12.4 C 2 -14.6 -9 -11 -15.6 -3.6" fill="none" stroke={INK} strokeWidth={3.5} />
          <path d="M 10.4 -12.4 C 2 -14.6 -9 -11 -15.6 -3.6" fill="none" stroke={V3C.goggleStrap} strokeWidth={2.5} />
          <path d="M 9.6 -13.2 C 2 -15.2 -8.6 -11.8 -15 -4.6" fill="none" stroke={lightOf(V3C.goggleStrap, 0.32)} strokeWidth={MICRO} strokeDasharray="1.1 0.9" strokeLinecap="butt" />
          <rect x={-9.4} y={-12.6} width={3.2} height={3.6} rx={0.5} fill={V3C.brass} stroke={INK} strokeWidth={0.3} transform="rotate(-38 -7.8 -10.8)" />
          {/* goggle body: padded leather cup, chrome frame, amber lens (opaque, reflective) */}
          <g transform="translate(10.6 -11.6) rotate(34)">
            <path d="M -4.2 -1.6 C -4 -4.6 4.4 -5 5 -1.4 C 5.4 1.6 3.6 3.4 0.2 3.2 C -2.8 3 -4.4 1 -4.2 -1.6 Z" fill="#2A1B12" stroke={INK} strokeWidth={CONTOUR * 0.8} />
            <path d="M -3 -1.6 C -2.8 -3.6 3.2 -3.9 3.8 -1.4 C 4 0.8 2.8 2 0.3 1.9 C -2 1.8 -3.2 0.4 -3 -1.6 Z" fill={V3C.goggleLens} stroke={V3C.goggleFrame} strokeWidth={0.7} />
            <path d="M -3 -1.6 C -2.8 -3.6 3.2 -3.9 3.8 -1.4 C 4 0.8 2.8 2 0.3 1.9 C -2 1.8 -3.2 0.4 -3 -1.6 Z" fill="none" stroke={INK} strokeWidth={0.25} />
            <path d="M -2 -2 C -0.6 -3 1.6 -3 2.8 -2.2" fill="none" stroke="#FFF6DC" strokeWidth={0.55} opacity={0.9} />
            <path d="M -1.6 0.6 L 0.6 -2.4 L 1.6 -2.4 L -0.6 0.6 Z" fill="#FFFFFF" opacity={0.45} />
          </g>
        </g>
      )}

      {/* ---- Creator: action cam on top + chin cam, red REC light (blinks) */}
      {has(look, 'helmet-cam') && (
        <g transform="translate(1 -15.2) rotate(-6)">
          <path d="M -2.4 1 L 2.4 1 L 1.8 -1.4 L -1.8 -1.4 Z" fill="#2A2B2F" stroke={INK} strokeWidth={DETAIL} />
          <rect x={-3.4} y={-6.8} width={7.8} height={5.6} rx={1} fill="#1B1C1F" stroke={INK} strokeWidth={CONTOUR} />
          <rect x={4.4} y={-6} width={1.6} height={4} rx={0.5} fill="#2E3440" stroke={INK} strokeWidth={DETAIL} />
          <path d="M 5.2 -5.4 L 5.2 -2.8" stroke="#7FB6E8" strokeWidth={0.5} />
          <path d="M -3 -6.2 L 4 -6.2" stroke="#55575C" strokeWidth={0.4} />
          <rect x={-2.4} y={-5} width={3} height={2.2} rx={0.3} fill="#26282D" stroke={INK} strokeWidth={0.2} />
          <circle cx={2.4} cy={-5.2} r={0.75} fill={rec ? V3C.rec : '#5A1712'} />
          {rec && <circle cx={2.4} cy={-5.2} r={1.5} fill={V3C.rec} opacity={0.25} />}
        </g>
      )}
      {has(look, 'chin-cam') && (
        <g transform="translate(15.6 9.4) rotate(8)">
          <path d="M -2.4 -1.6 L 0 -1.4 L 0 1.8 L -2.6 1.6 Z" fill="#2A2B2F" stroke={INK} strokeWidth={DETAIL} />
          <rect x={-0.4} y={-2.8} width={5.4} height={5.2} rx={0.9} fill="#1B1C1F" stroke={INK} strokeWidth={CONTOUR * 0.85} />
          <rect x={5} y={-1.9} width={1.3} height={3.2} rx={0.45} fill="#2E3440" stroke={INK} strokeWidth={DETAIL} />
          <path d="M 5.7 -1.3 L 5.7 0.7" stroke="#7FB6E8" strokeWidth={0.45} />
          <path d="M 0 -2.3 L 4.6 -2.3" stroke="#55575C" strokeWidth={0.35} />
          <circle cx={1.2} cy={-1.2} r={0.7} fill={rec ? V3C.rec : '#5A1712'} />
          {rec && <circle cx={1.2} cy={-1.2} r={1.4} fill={V3C.rec} opacity={0.25} />}
        </g>
      )}

      {/* ---- Ep12: helmet intercom (in place of the comms unit) */}
      {intercomOf(look) !== null && <IntercomSide on={!!intercomOf(look)} />}

      {/* ---- peak (ADV / MX) */}
      {adv && (
        <g>
          <path
            d={mx ? 'M -3 -15.2 C 6 -15.4 16 -13.4 26 -9.6 L 25.2 -7 C 17 -8.8 10 -9.4 3 -9.6 Z' : 'M -1 -14.6 C 7 -14 15 -11.6 22.4 -8.6 L 21.8 -6.2 C 15 -7.8 9 -8.8 3 -9.4 Z'}
            fill={mx ? mix(h.base, '#F6EBCF', 0.35) : h.base}
            stroke={INK}
            strokeWidth={CONTOUR}
          />
          <path d={mx ? 'M 3 -9.6 C 10 -9.4 17 -8.8 25.2 -7 L 25 -7.9 C 17 -9.7 10 -10.4 4.4 -10.6 Z' : 'M 3 -9.4 C 9 -8.8 15 -7.8 21.8 -6.2 L 21.7 -7.1 C 15 -8.7 9 -9.7 4.2 -10.2 Z'} fill={sh} opacity={0.85} />
          {mx ? (
            <>
              <path d="M 2 -14.2 C 9 -14.2 15 -12.8 20 -11.2 L 19 -9.8 C 14 -11 9 -11.6 4 -11.8 Z" fill={h.accent} opacity={0.9} />
              <path d="M 20 -10.8 C 22.2 -10.2 24 -9.6 25.6 -8.9" fill="none" stroke="#FFFFFF" strokeWidth={1} opacity={0.5} />
              <circle cx={0.4} cy={-13.4} r={0.8} fill="#2A2B2F" stroke={INK} strokeWidth={0.25} />
            </>
          ) : (
            <path d="M 5 -9.2 C 11 -8.6 16.5 -7.6 21.8 -6.2" fill="none" stroke={h.accent} strokeWidth={1.2} />
          )}
          <path d={mx ? 'M -2 -14.6 C 7 -14.8 16 -12.8 25 -9.6' : 'M 0 -14 C 7 -13.4 14.5 -11.4 21 -8.8'} fill="none" stroke={RIM} strokeWidth={0.8} opacity={0.85} />
        </g>
      )}
    </g>
  );
};
