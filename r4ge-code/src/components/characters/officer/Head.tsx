import React from 'react';
import {CONTOUR, DETAIL, INK} from '../parts/ink';
import type {MoodP} from './poses';
import {O, S, clamp, mir, smooth, warp} from './shade';

/** Head frame: cm, origin (0, -161) of the body: goggles at y -1, moustache 8, mouth 11, chin 18.6, helmet top -17.4. */
type HP = {turn: number; pitch: number; mouth: number; mood: MoodP; uid: string};

const faceW = (y: number) => (y < 5 ? 12 : y < 13 ? 12 - ((y - 5) / 8) * 1.9 : 10.1 - ((Math.min(y, 19) - 13) / 6) * 4.1);
/** The face as a turned solid: every drawn point sits on it, `d` cm in front. That is what makes the turn believable. */
const solid = (turn: number, pitch: number, drop: number) => {
  const a = turn * 0.6, ca = Math.cos(a), sa = Math.sin(a), cp = Math.cos(pitch * 0.36), sp = Math.sin(pitch * 0.36);
  const face = (d = 0) => (x: number, y0: number) => {
    const w = faceW(y0), D = 10.5 + d, z0 = y0 < 3 ? 0 : ((y0 - 3) / 16) * 3.4;
    const lim = Math.atan2(w * ca, D * Math.abs(sa) + 1e-6) * Math.sign(sa || 1);
    let t = Math.asin(clamp(x / w, -1, 1));
    if (sa > 0) t = Math.min(t, lim); else if (sa < 0) t = Math.max(t, lim);
    const X = w * Math.sin(t) + (x - clamp(x, -w, w)), z = z0 + D * Math.cos(t);
    const y = y0 + drop * smooth((y0 - 9.5) / 5);
    return [X * ca + z * sa, y * cp + (z * ca - X * sa) * sp] as const;
  };
  return face;
};

const SHELL = 'M -14.5 6.6 C -16 2 -16.3 -4.6 -14.8 -9 C -12.6 -15 -6.4 -17.6 0 -17.6 C 6.4 -17.6 12.6 -15 14.8 -9 C 16.3 -4.6 16 2 14.5 6.6 C 14 8.6 -14 8.6 -14.5 6.6 Z';
const JAW = 'M -11.9 -9 C -12 0 -11.9 5 -10.9 9 C -10.2 12.6 -8.8 15 -6 17.2 C -3.4 19 3.4 19 6 17.2 C 8.8 15 10.2 12.6 10.9 9 C 11.9 5 12 0 11.9 -9 Z';
const LENS_R = 'M 1.5 -2.4 C 4 -3.5 8.2 -3.5 10.3 -2.4 C 11.1 -0.8 10.8 1.6 9.2 2.8 C 7 4 3.8 3.7 2.4 1.9 C 1.6 0.7 1.2 -1.1 1.5 -2.4 Z';
const FRAME = 'M -11.7 -3.3 C -8 -4.8 8 -4.8 11.7 -3.3 C 12.5 -1 12 2.4 10 3.8 C 7 5.2 3.2 4.7 1.6 2.6 C 0.9 1.7 -0.9 1.7 -1.6 2.6 C -3.2 4.7 -7 5.2 -10 3.8 C -12 2.4 -12.5 -1 -11.7 -3.3 Z';

/** Half of the moustache, viewer's right. `up` lifts the tip. */
const tache = (up: number, wide: number) =>
  `M 0 5.7 C 1.4 4.9 3.2 5 5 6 C 6.8 7 ${8 + wide * 0.4} ${7.4 - up} ${9.5 + wide * 0.5} ${5.7 - up * 1.35} C ${9.6 + wide * 0.5} ${8.6 - up} ${7.6 + wide * 0.3} ${10.7 - up * 0.6} 5 10.7 C 3 10.7 1.2 10.1 0 9.1 Z`;

export const HeadFront: React.FC<HP> = ({turn, pitch, mouth, mood, uid}) => {
  const m = clamp(mouth);
  const drop = m * 2.5;
  const F = solid(turn, pitch, drop);
  const p = (d: string, depth = 0) => warp(d, F(depth));
  const at = (x: number, y: number, depth = 0) => F(depth)(x, y);
  const rise = m * 0.8 + mood.cheek * 0.35;
  const jaw = p(JAW);
  const pc = clamp(pitch, -1, 1);
  // moustache: rises with the open mouth; amused lifts the viewer's right corner
  const upR = mood.smirk * 2.4 - mood.corner * 0.25 + m * 0.2, upL = mood.smirk * 0.7 - mood.corner * 0.25 + m * 0.2;
  const lift = (d: string) => warp(d, (x, y) => [x, y - rise]);
  const mR = p(lift(tache(upR, mood.wide)), 1.5), mL = p(lift(mir(tache(upL, mood.wide))), 1.5);
  // mouth: hangs under the moustache; corners by mood
  const w = 4.7 + mood.wide * 0.8 - m * (0.9 - mood.wide * 0.8);
  const cL = 11.5 + mood.corner * 0.9 + mood.smirk * 0.9 + m * 1.1, cR = 11.5 + mood.corner * 0.9 - mood.smirk * 0.7 + m * 1.1;
  const mid = 11.35 - mood.corner * 0.75 + mood.smirk * 0.3;
  const top = mid - 0.12 - m * 1.1, bot = mid + 0.12 + m * 2.7; // the jaw drop is added by the solid
  const hole = p(`M ${-w} ${cL} C ${-w * 0.6} ${top} ${w * 0.6} ${top} ${w} ${cR} C ${w * 0.82} ${bot} ${w * 0.4} ${bot + 0.5 * m} 0 ${bot + 0.5 * m} C ${-w * 0.4} ${bot + 0.5 * m} ${-w * 0.82} ${bot} ${-w} ${cL} Z`);
  const lipLow = p(`M ${-w * 0.86} ${cL + 0.35 + m * 0.9} C ${-w * 0.5} ${bot + 0.3} ${w * 0.5} ${bot + 0.3} ${w * 0.86} ${cR + 0.35 + m * 0.9} C ${w * 0.6} ${bot + 1.75} ${-w * 0.6} ${bot + 1.75} ${-w * 0.86} ${cL + 0.35 + m * 0.9} Z`, 0.4);
  const brow = (s: 1 | -1) => {
    const i = -5.9 + mood.browIn * 0.8, o = -6 + mood.browOut * 0.8, mid = (i + o) / 2 - 1.1 + mood.frown * 0.55;
    const d = `M 1.5 ${i - 0.75} C 4 ${mid - 0.7} 7 ${mid - 0.8} 10.4 ${o + 0.7} C 7.4 ${mid + 1.2} 4.4 ${mid + 1.7} 1.7 ${i + 1.15} Z`;
    return p(s > 0 ? d : mir(d), 0.4);
  };
  const nose = p('M -1.6 0.6 C -1.9 2.4 -3.7 3 -3.7 4.5 C -3.7 5.9 -2.4 6.2 -1.5 5.8 C -0.7 6.6 0.7 6.6 1.5 5.8 C 2.4 6.2 3.7 5.9 3.7 4.5 C 3.7 3 1.9 2.4 1.6 0.6 Z', 2.6);
  const noseShade = p('M -1.6 0.6 C -1.9 2.4 -3.7 3 -3.7 4.5 C -3.7 5.9 -2.4 6.2 -1.5 5.8 C -0.7 6.6 0.2 6.5 0.6 6.3 C -0.9 5 -0.9 3 -0.6 0.6 Z', 2.6);
  const lug = (s: number) => at(s * 11.2, 6.4);
  const [lx, ly] = lug(-1), [rx, ry] = lug(1);
  const under = at(0, 18.8);
  const shellShift = turn * 0.5;
  // the edge of the helmet's face opening, turned with the face; everything outside it is shell
  const open = p('M -11.2 8.4 C -11.7 3 -11.9 -5 -11 -9.2 C -7 -11.4 7 -11.4 11 -9.2 C 11.9 -5 11.7 3 11.2 8.4', 0.2);
  const shellD = `${warp(SHELL, (x, y) => [x + shellShift, y])}`;
  const bandY = pc * 1.6 - 1.5;
  const peakF = (x: number, y: number) => { const q = F(0)(x * 0.86, y); return [q[0] * 1.13 + turn * 1.6, q[1] + Math.abs(x) * 0.02] as const; };
  const peak = warp('M -13.4 -10 C -9 -14.3 9 -14.3 13.4 -10 C 13 -8.3 11.4 -7.6 10.2 -8 C 5 -10.2 -5 -10.2 -10.2 -8 C -11.4 -7.6 -13 -8.3 -13.4 -10 Z', peakF);
  const dots = Array.from({length: 46}, (_, i) => { const x = -9.4 + ((i * 7.37) % 18.8), y = 11.6 + ((i * 3.11) % 6.9); return Math.abs(x) < w + 0.4 && y < 14.2 ? null : at(x, y); });
  return (
    <g {...S}>
      <defs>
        <clipPath id={`${uid}-jaw`}><path d={jaw} /></clipPath>
        <clipPath id={`${uid}-hole`}><path d={hole} /></clipPath>
        <clipPath id={`${uid}-shell`}><path d={shellD} /></clipPath>
        <clipPath id={`${uid}-lens`}><path d={p(LENS_R, 1.6)} /><path d={p(mir(LENS_R), 1.6)} /></clipPath>
        <clipPath id={`${uid}-tache`}><path d={mR} /><path d={mL} /></clipPath>
        <linearGradient id={`${uid}-lg`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={O.lens} /><stop offset="0.55" stopColor="#111722" /><stop offset="1" stopColor={O.lensLow} /></linearGradient>
        {/* shell = the dome with the face opening cut out of it */}
        <mask id={`${uid}-cut`} maskUnits="userSpaceOnUse" x={-26} y={-26} width={52} height={52}>
          <rect x={-26} y={-26} width={52} height={52} fill="#fff" stroke="none" />
          <path d={`${open} L ${rx.toFixed(2)} 24 L ${lx.toFixed(2)} 24 Z`} fill="#000" stroke="none" />
        </mask>
      </defs>
      {/* inside of the helmet, seen past the cheeks */}
      <path d={shellD} fill="#26282D" strokeWidth={CONTOUR * 2} />
      {/* ear lobes below the ear pads */}
      {[-1, 1].map((s) => { const [ex, ey] = at(s * 12, 6.6); const vis = clamp(1 + s * turn * -0.2 - (s * turn > 0.35 ? 1 : 0)); return vis > 0.2 ? <g key={s}><ellipse cx={ex + s * 0.7} cy={ey + 1.6} rx={1.5} ry={2.5} fill={O.skin} strokeWidth={CONTOUR} /><path d={`M ${ex + s * 0.8} ${ey + 0.4} q ${s * 0.7} 1.2 0 2.4`} fill="none" stroke={O.skinLine} strokeWidth={0.4} /></g> : null; })}
      {/* face */}
      <path d={jaw} fill={O.skin} strokeWidth={CONTOUR * 1.5} />
      <g clipPath={`url(#${uid}-jaw)`}>
        <path d={p('M -13 -12 L -5.6 -12 C -7.4 -2 -8 5 -6.6 10 C -5.4 14 -3 17 0.4 19.6 L -9 20.5 L -13 14 Z')} fill={O.skinShade} opacity={0.62} stroke="none" />
        {/* the peak's shadow on the forehead */}
        <path d={p('M -12 -13 L 12 -13 L 12 -7.4 C 5 -8.9 -5 -8.9 -12 -7.4 Z')} fill={O.skinShade} opacity={0.85} stroke="none" />
        {/* stubble: a cool tone over the jaw and upper lip, single hairs up close */}
        <path d={p('M -12 7 C -10 8.6 -9 9 -7.6 8.2 L 7.6 8.2 C 9 9 10 8.6 12 7 L 11 21 L -11 21 Z')} fill="#3A3230" opacity={0.24} stroke="none" />
        {dots.map((q, i) => q && <circle key={i} cx={q[0]} cy={q[1]} r={0.17} fill={O.hair} opacity={0.5} stroke="none" />)}
        {/* sideburns */}
        {[-1, 1].map((s) => <path key={s} d={p(s > 0 ? 'M 12.4 -2 L 10.4 0 L 10 7.6 C 10.6 8.6 11.4 8.4 12.4 6 Z' : 'M -12.4 -2 L -10.4 0 L -10 7.6 C -10.6 8.6 -11.4 8.4 -12.4 6 Z')} fill={O.hair} stroke="none" opacity={0.9} />)}
        {/* cheeks: a lit plane that lifts when he smiles */}
        <path d={p(`M 5.2 ${5.4 - mood.cheek} C 7 ${3.7 - mood.cheek} 9.4 ${3.8 - mood.cheek} 10 ${5.2 - mood.cheek} C 9.8 ${6.8 - mood.cheek * 0.6} 8 7.4 6.6 7 Z`)} fill={O.skinLit} opacity={0.75} stroke="none" />
        <path d={p(`M -9.4 ${4.6 - mood.cheek} C -8.2 ${3.9 - mood.cheek} -6.4 ${4.1 - mood.cheek} -5.6 ${5.4 - mood.cheek}`)} fill="none" stroke={O.skinLit} strokeWidth={0.7} opacity={0.6} />
        {/* laugh lines */}
        {[1, -1].map((s) => { const k = Math.max(mood.cheek, m * 0.8, mood.tense * 0.7); const d = `M 3.9 4.9 C 6.2 5.4 8.6 ${7.4 - k} ${9 + k * 0.3} ${11.6 + m}`; return <path key={s} d={p(s > 0 ? d : mir(d))} fill="none" stroke={O.skinLine} strokeWidth={0.42 + k * 0.22} opacity={0.65 + 0.3 * k} />; })}
        {mood.cheek > 0.3 && [1, -1].map((s) => <path key={s} d={p(s > 0 ? 'M 9.6 3.4 C 10.4 3.2 11 2.6 11.4 1.8 M 9.8 4.4 C 10.6 4.4 11.2 4 11.6 3.4' : 'M -9.6 3.4 C -10.4 3.2 -11 2.6 -11.4 1.8 M -9.8 4.4 C -10.6 4.4 -11.2 4 -11.6 3.4')} fill="none" stroke={O.skinLine} strokeWidth={0.4} opacity={mood.cheek * 0.8} />)}
        {/* chin: a soft dent, the fold under the lip */}
        <path d={p(`M -2.6 ${14.8 + m * 0.6} C -1 ${14.2 + m * 0.6} 1 ${14.2 + m * 0.6} 2.6 ${14.8 + m * 0.6}`)} fill="none" stroke={O.skinLine} strokeWidth={0.4} opacity={0.7} />
        <path d={p('M 0.3 16.4 L 0.2 17.6')} fill="none" stroke={O.skinLine} strokeWidth={0.35} opacity={0.5} />
        <path d={p('M 3.4 17 C 6 16.2 8.4 14.2 9.6 10.6')} fill="none" stroke={O.skinLit} strokeWidth={0.7} opacity={0.75} />
        {/* frown lines and the tight jaw muscle */}
        {mood.frown > 0.2 && <path d={p('M -0.8 -8 C -0.5 -7 -0.5 -6 -0.8 -4.9 M 0.8 -8 C 0.5 -7 0.5 -6 0.8 -4.9')} fill="none" stroke={O.skinLine} strokeWidth={0.5} opacity={mood.frown * 0.9} />}
        {mood.tense > 0.2 && <path d={p('M 9.6 9.4 C 8.8 10.8 8.8 12 9 13.4 M -9.6 9.4 C -8.8 10.8 -8.8 12 -9 13.4')} fill="none" stroke={O.skinLine} strokeWidth={0.45} opacity={mood.tense * 0.8} />}
      </g>
      {/* mouth: lower lip first, then the opening with teeth and tongue */}
      <path d={lipLow} fill={O.lip} stroke={O.skinLine} strokeWidth={0.35} />
      <path d={p(`M ${-w * 0.4} ${bot + 1.05} C 0 ${bot + 1.35} ${w * 0.2} ${bot + 1.3} ${w * 0.45} ${bot + 1}`, 0.4)} fill="none" stroke={O.lipLit} strokeWidth={0.45} />
      <path d={hole} fill={O.mouth} strokeWidth={m < 0.08 ? 0.5 : DETAIL} />
      {m > 0.06 && (
        <g clipPath={`url(#${uid}-hole)`}>
          <path d={p(`M -4 ${bot + 1.6} C -3 ${bot - 1.1 * m - 0.2} 3 ${bot - 1.1 * m - 0.2} 4 ${bot + 1.6} Z`)} fill={O.tongue} stroke="none" />
          <path d={p(`M ${-w} ${top - 0.6} L ${w} ${top - 0.6} L ${w * 0.8} ${top + 0.75 + m * 0.75} C ${w * 0.4} ${top + 1.15 + m} ${-w * 0.4} ${top + 1.15 + m} ${-w * 0.8} ${top + 0.75 + m * 0.75} Z`)} fill={O.teeth} strokeWidth={0.35} />
          {[-2.2, -0.75, 0.75, 2.2].map((x) => <path key={x} d={p(`M ${x} ${top} L ${x} ${top + 0.75 + m * 0.8}`)} fill="none" stroke="#B9AE9C" strokeWidth={0.22} />)}
        </g>
      )}
      {/* moustache: his signature */}
      <path d={mL} fill={O.hair} strokeWidth={0.7} />
      <path d={mR} fill={O.hair} strokeWidth={0.7} />
      <g clipPath={`url(#${uid}-tache)`} fill="none" stroke={O.hairLit} strokeWidth={0.42}>
        {([[1, upR], [-1, upL]] as const).map(([s, up]) => [0, 1, 2, 3, 4].map((i) => {
          const d = `M ${0.9 + i * 1.05} ${6.1 + i * 0.12 - rise} C ${2 + i * 1.15} ${7 + i * 0.1 - rise} ${3 + i * 1.3} ${8.4 - up * 0.25 * i * 0.4 - rise} ${3.7 + i * 1.5} ${9.9 - i * 0.55 - up * 0.3 * i * 0.5 - rise}`;
          return <path key={`${s}${i}`} d={p(s > 0 ? d : mir(d), 1.5)} opacity={s > 0 ? 0.95 : 0.55} />;
        }))}
      </g>
      <path d={p(lift(`M 1.6 5.6 C 3.2 5.3 4.8 6 6 6.7`), 1.5)} fill="none" stroke="#7A6C5C" strokeWidth={0.5} />
      {/* nose */}
      <path d={nose} fill={O.skin} stroke="none" />
      <path d={noseShade} fill={O.skinShade} opacity={0.7} stroke="none" />
      <path d={p('M -1.6 1.6 C -1.9 2.6 -3.7 3 -3.7 4.5 C -3.7 5.9 -2.4 6.2 -1.5 5.8 C -0.7 6.6 0.7 6.6 1.5 5.8 C 2.4 6.2 3.7 5.9 3.7 4.5 C 3.7 3.3 2.4 2.8 1.9 1.8', 2.6)} fill="none" strokeWidth={0.62} />
      <path d={p('M -2.6 5.7 C -2.2 5.1 -1.6 5.1 -1.2 5.6 M 2.6 5.7 C 2.2 5.1 1.6 5.1 1.2 5.6', 2.6)} fill="none" stroke={O.skinLine} strokeWidth={0.55} />
      <path d={p('M 0.9 3.4 C 1.5 3.6 1.8 4.2 1.6 4.8', 2.8)} fill="none" stroke={O.skinLit} strokeWidth={0.85} />
      {/* brows */}
      <path d={brow(-1)} fill={O.hair} strokeWidth={0.3} />
      <path d={brow(1)} fill={O.hair} strokeWidth={0.3} />

      {/* helmet shell */}
      <g mask={`url(#${uid}-cut)`}>
        <path d={shellD} fill={O.helmet} stroke="none" />
        <g clipPath={`url(#${uid}-shell)`}>
          <path d="M -18 -20 C -10 -13 -9.4 -2 -10.6 10 L -18 10 Z" fill={O.helmetShade} stroke="none" />
          <path d={`M -17 ${-9 + bandY} C -8 ${-15.4 + bandY} 8 ${-15.4 + bandY} 17 ${-9 + bandY} L 17 ${-5.6 + bandY} C 8 ${-12 + bandY} -8 ${-12 + bandY} -17 ${-5.6 + bandY} Z`} fill={O.band} strokeWidth={DETAIL} />
          <path d={`M 5 ${-13 + bandY} C 9 ${-12.2 + bandY} 13 ${-10.4 + bandY} 15.4 ${-8.8 + bandY}`} fill="none" stroke="#4F6695" strokeWidth={0.6} />
          {/* ear pads: a pressed line and a stud */}
          {[-1, 1].map((s) => { const [x, y] = at(s * 11.9, 3.6); const sx = x + s * (1.6 - s * turn * 1.6); return Math.abs(sx) < 15 && s * turn < 0.6 ? <g key={s}><circle cx={sx} cy={y} r={0.85} fill={O.steel} strokeWidth={0.35} /><path d={`M ${sx - 0.3} ${y - 0.3} l 0.5 -0.1`} stroke="#fff" strokeWidth={0.3} /></g> : null; })}
        </g>
        {/* rubber edge round the opening */}
        <path d={open} fill="none" strokeWidth={2.3} />
        <path d={open} fill="none" stroke="#4A4E57" strokeWidth={0.45} />
      </g>
      <path d={shellD} fill="none" strokeWidth={CONTOUR} mask={`url(#${uid}-cut)`} />
      <path d={`M ${5 + shellShift} -16.6 C ${11.4 + shellShift} -14.8 ${14.6 + shellShift} -9 ${14.5 + shellShift} -2 C ${14.5 + shellShift} 1.4 ${14.2 + shellShift} 3.6 ${13.7 + shellShift} 5.6`} fill="none" stroke="#FFE3BE" strokeWidth={0.9} />

      {/* chin strap: from both ear pads under the chin, with its buckle */}
      {(() => {
        const j1 = at(-9.6, 13.4), j2 = at(-4.6, 18.2), k1 = at(9.6, 13.4), k2 = at(4.6, 18.2);
        const d = `M ${lx - 0.4} ${ly} C ${j1[0] - 1} ${j1[1] - 2} ${j1[0]} ${j1[1]} ${j2[0]} ${j2[1] + 0.5} C ${under[0] - 2} ${under[1] + 1} ${under[0] + 2} ${under[1] + 1} ${k2[0]} ${k2[1] + 0.5} C ${k1[0]} ${k1[1]} ${k1[0] + 1} ${k1[1] - 2} ${rx + 0.4} ${ry}`;
        const b = at(9.3, 12.8);
        return (
          <g fill="none">
            <path d={d} strokeWidth={2.1} />
            <path d={d} stroke="#8B93A1" strokeWidth={1.15} />
            <path d={d} stroke="#C6CBD4" strokeWidth={0.3} strokeDasharray="0.9 0.8" />
            {turn < 0.75 && <g transform={`translate(${b[0]} ${b[1]}) rotate(16)`}><rect x={-1.5} y={-1.5} width={3} height={2.8} rx={0.5} fill={O.steel} strokeWidth={0.4} /><rect x={-0.7} y={-0.8} width={1.4} height={1.4} fill={O.strap} strokeWidth={0.25} /></g>}
          </g>
        );
      })()}

      {/* goggles: strap over the shell, frame, two dark lenses, ONE reflection */}
      {[-1, 1].map((s) => { const a = at(s * 11.2, -2.4, 0.6), b = at(s * 11.2, 0.8, 0.6), o = s * 15.6 + shellShift; return (
        <g key={s}>
          <path d={`M ${a[0]} ${a[1]} L ${o} ${-4.4 + pc} L ${o} ${-1.2 + pc} L ${b[0]} ${b[1]} Z`} fill={O.strap} strokeWidth={DETAIL} />
          <path d={`M ${a[0]} ${a[1] + 0.8} L ${o} ${-3.6 + pc}`} stroke="#5D616B" strokeWidth={0.35} />
        </g>
      ); })}
      <path d={p(FRAME, 1.4)} fill={O.frame} strokeWidth={CONTOUR} />
      <path d={p('M 1 -4 C 5 -4.2 9 -3.7 11.3 -2.7 C 11.7 -1.2 11.4 0.9 10.6 2.3', 1.4)} fill="none" stroke={O.frameLit} strokeWidth={0.55} />
      <path d={p('M -10.8 -2.9 C -7 -4.1 -4 -4.2 -1 -4', 1.4)} fill="none" stroke={O.frameLit} strokeWidth={0.4} opacity={0.7} />
      {[LENS_R, mir(LENS_R)].map((d, i) => <path key={i} d={p(d, 1.6)} fill={`url(#${uid}-lg)`} stroke="#050608" strokeWidth={0.4} />)}
      <g clipPath={`url(#${uid}-lens)`}>
        <path d={p('M 6.6 -4.6 L 9 -4.6 L 6 4.6 L 3.6 4.6 Z', 1.6)} fill={O.glint} opacity={0.86} stroke="none" />
        <path d={p('M 9.8 -4.6 L 10.5 -4.6 L 7.5 4.6 L 6.8 4.6 Z', 1.6)} fill={O.glint} opacity={0.6} stroke="none" />
        <path d={p('M -11 3.4 C -8 4 -5 3.8 -2.6 2 L -2.8 1 C -5 2.4 -8 2.4 -10.6 1.6 Z', 1.6)} fill="#5A7299" opacity={0.5} stroke="none" />
      </g>

      {/* short peak, over the brow */}
      <path d={peak} fill={O.helmet} strokeWidth={CONTOUR} />
      <path d={warp('M -13.4 -10 C -11 -12.4 -7 -13.1 -4 -13.2 C -5.4 -12.1 -6.8 -10.7 -7.6 -9.2 C -8.6 -8.8 -9.5 -8.4 -10.2 -8 C -11.4 -7.6 -13 -8.3 -13.4 -10 Z', peakF)} fill={O.helmetShade} stroke="none" />
      <path d={warp('M -12.6 -8.8 C -11.8 -8.1 -10.8 -8.1 -10 -8.6 C -5 -10.7 5 -10.7 10 -8.6 C 10.8 -8.1 11.8 -8.1 12.6 -8.8', peakF)} fill="none" stroke="#8D95A6" strokeWidth={0.5} />
      <path d={warp('M 3 -12.8 C 7 -12.5 10.4 -11.5 12.6 -9.8', peakF)} fill="none" stroke="#FFE3BE" strokeWidth={0.7} />
      {[-1, 1].map((s) => { const q = peakF(s * 11.6, -10.1); return <circle key={s} cx={q[0]} cy={q[1]} r={0.7} fill={O.steel} stroke={INK} strokeWidth={0.35} />; })}
    </g>
  );
};

/** The head from behind: dome, band, goggle strap with its slider, short hair and the neck fold. */
export const HeadBack: React.FC<{turn: number; pitch: number; uid: string}> = ({turn, pitch, uid}) => {
  const y = -pitch * 1.6, t = turn * 3;
  const D = 'M -14.4 8 C -16 2 -16.3 -4.6 -14.8 -9 C -12.6 -15 -6.4 -17.6 0 -17.6 C 6.4 -17.6 12.6 -15 14.8 -9 C 16.3 -4.6 16 2 14.4 8 C 9 10.6 -9 10.6 -14.4 8 Z';
  return (
    <g {...S}>
      <defs><clipPath id={`${uid}-bk`}><path d={D} /></clipPath></defs>
      {[-1, 1].map((s) => <ellipse key={s} cx={s * 11.9 - t * 0.2} cy={9.6} rx={1.7} ry={2.6} fill={O.skin} strokeWidth={CONTOUR} />)}
      <path d="M -8 6 L 8 6 L 7.6 17 L -7.6 17 Z" fill={O.skin} strokeWidth={CONTOUR} />
      <path d="M -8 6 L -2.6 6 C -3.4 10 -3 14 -3.6 17 L -7.6 17 Z" fill={O.skinShade} opacity={0.7} stroke="none" />
      <path d="M -4.4 14.8 C -1.6 15.6 1.6 15.6 4.4 14.8" fill="none" stroke={O.skinLine} strokeWidth={0.5} />
      <path d={`M ${-9 + t * 0.2} 6 L ${9 + t * 0.2} 6 L ${7.9 + t * 0.2} 11.6 C 4 13.4 -4 13.4 ${-7.9 + t * 0.2} 11.6 Z`} fill={O.hair} strokeWidth={DETAIL} />
      {[-6, -3.6, -1.2, 1.2, 3.6, 6].map((x) => <path key={x} d={`M ${x + t * 0.2} 10.4 l 0.1 1.6`} stroke={O.hairLit} strokeWidth={0.4} />)}
      <path d={D} fill={O.helmet} strokeWidth={CONTOUR * 2} />
      <g clipPath={`url(#${uid}-bk)`}>
        <path d="M -18 -20 C -8 -12 -6.6 0 -7.6 12 L -18 12 Z" fill={O.helmetShade} stroke="none" />
        <path d={`M -17 ${-7 + y} C -8 ${-3.4 + y} 8 ${-3.4 + y} 17 ${-7 + y} L 17 ${-10.4 + y} C 8 ${-6.8 + y} -8 ${-6.8 + y} -17 ${-10.4 + y} Z`} fill={O.band} strokeWidth={DETAIL} />
        <path d={`M -17 ${-2.6 + y} C -8 ${1.6 + y} 8 ${1.6 + y} 17 ${-2.6 + y} L 17 ${0.8 + y} C 8 ${5 + y} -8 ${5 + y} -17 ${0.8 + y} Z`} fill={O.strap} strokeWidth={DETAIL} />
        <path d={`M -16 ${-1.8 + y} C -8 ${2.4 + y} 8 ${2.4 + y} 16 ${-1.8 + y}`} fill="none" stroke="#5D616B" strokeWidth={0.35} />
        <g transform={`translate(${5.6 + t} ${1.9 + y}) rotate(-8)`}><rect x={-1.6} y={-2} width={3.2} height={4} rx={0.6} fill={O.steel} strokeWidth={0.4} /><path d="M 0 -1.2 L 0 1.2" stroke={O.strap} strokeWidth={0.7} /></g>
        <path d="M -16 6.4 C -8 9 8 9 16 6.4 L 16 12 L -16 12 Z" fill="#26282D" strokeWidth={DETAIL} />
      </g>
      <path d="M 5 -16.6 C 11.4 -14.8 14.4 -9 14.3 -2 C 14.3 1.4 14 3.6 13.5 5.4" fill="none" stroke="#FFE3BE" strokeWidth={0.9} />
    </g>
  );
};
