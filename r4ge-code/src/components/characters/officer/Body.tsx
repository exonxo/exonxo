import React from 'react';
import {CONTOUR, DETAIL, INK} from '../parts/ink';
import {V, add, angleOf, len, lerp, lerpV, mul, norm, perpCW, sub} from '../parts/geom';
import type {ArmP} from './poses';
import {solveArm} from './rig';
import {Hand} from './Hand';
import {O, S, clamp, limb, mir, warp} from './shade';

/** Standing legs: the hips move (`hip` cm, + = viewer's right), the shoes never do. */
export const Legs: React.FC<{hip: number; back: boolean; uid: string}> = ({hip, back, uid}) => {
  const f = (x: number, y: number) => [x + hip * clamp((-y - 6) / 88), y] as const;
  const leg = 'M -0.4 -96 L 18.2 -96 C 19.6 -86 19.4 -74 18.6 -62 C 18.2 -44 19 -26 19.4 -7.6 C 16 -5.4 9.4 -5.4 6 -7.6 C 6 -28 5.4 -48 4 -64 C 3 -72 1.4 -78 -0.4 -81 Z';
  const crease = 'M 11.6 -90 C 12.4 -70 11.8 -40 12.6 -8';
  return (
    <g {...S}>
      {[-1, 1].map((s) => {
        const c = s * 12.8, t = s * 2.2;
        const w = 6.7;
        return back ? (
          <g key={s}>
            <path d={`M ${c - w} -11 L ${c + w} -11 C ${c + w + 1.2} -6 ${c + w + 1} -2 ${c + w + 0.4} 0.4 L ${c - w - 0.4} 0.4 C ${c - w - 1} -2 ${c - w - 1.2} -6 ${c - w} -11 Z`} fill={O.shoe} strokeWidth={CONTOUR} />
            <path d={`M ${c - w - 0.2} -2.2 L ${c + w + 0.2} -2.2`} stroke="#3B3D44" strokeWidth={0.6} /><path d={`M ${c + 2} -8 C ${c + 4.6} -7 ${c + 5} -5 ${c + 4.8} -3.4`} fill="none" stroke={O.shoeLit} strokeWidth={0.7} />
          </g>
        ) : (
          <g key={s}>
            <path d={`M ${c - w} -11 L ${c + w} -11 C ${c + w + 1.6 + t} -7 ${c + w + 2.2 + t} -2.8 ${c + w + 1 + t} 0.6 L ${c - w - 1 + t} 0.6 C ${c - w - 2.2 + t} -2.8 ${c - w - 1.6 + t} -7 ${c - w} -11 Z`} fill={O.shoe} strokeWidth={CONTOUR} />
            {/* toe cap, laces, welt */}
            <path d={`M ${c - 6.6 + t} -4.4 C ${c - 3 + t} -7 ${c + 3 + t} -7 ${c + 6.6 + t} -4.4`} fill="none" stroke="#3D4048" strokeWidth={DETAIL} />
            {[-8.6, -7.3].map((y) => <path key={y} d={`M ${c - 2 + t * 0.5} ${y} L ${c + 2 + t * 0.5} ${y + 0.2}`} stroke="#4A4D55" strokeWidth={0.6} />)}
            <path d={`M ${c - w - 1.2 + t} -1.6 L ${c + w + 1.2 + t} -1.6`} stroke="#3B3D44" strokeWidth={0.6} />
            <path d={`M ${c + 1.6 + t} -4.4 C ${c + 4 + t} -4 ${c + 5.4 + t} -3.4 ${c + 5.8 + t} -2.6`} fill="none" stroke={O.shoeLit} strokeWidth={0.9} />
          </g>
        );
      })}
      {([-1, 1] as const).map((s) => {
        const g = (d: string) => warp(s > 0 ? d : mir(d), f);
        return (
          <g key={s}>
            <defs><clipPath id={`${uid}-leg${s}`}><path d={g(leg)} /></clipPath></defs>
            <path d={g(leg)} fill={O.khaki} strokeWidth={CONTOUR * 1.6} />
            <g clipPath={`url(#${uid}-leg${s})`}>
              {/* shade: the side away from the sun, and the inside of the far leg */}
              <path d={warp(s > 0 ? 'M -2 -98 L 4 -98 C 7 -78 8.4 -50 9 -4 L 3 -4 Z' : 'M -22 -98 L -13.6 -98 C -13.8 -70 -13.6 -40 -13.6 -4 L -22 -4 Z', f)} fill={O.khakiShade} opacity={0.85} stroke="none" />
              <path d={g(crease)} fill="none" stroke={O.khakiLine} strokeWidth={0.5} opacity={0.75} />
              <path d={warp(s > 0 ? 'M 17.6 -84 C 17.6 -60 17 -40 18.2 -10' : 'M -5.2 -60 C -6.4 -44 -7 -28 -7.2 -10', f)} fill="none" stroke={O.khakiLit} strokeWidth={0.9} opacity={0.9} />
              {/* folds: hip, knee, the break over the shoe */}
              <path d={g(back ? 'M 3 -80 C 7 -77 12 -76.4 17 -78 M 6 -50 C 9 -48.6 13 -48.8 16 -50.4 M 7 -46.6 C 10 -45.6 12 -45.6 14 -46.4 M 7 -13 C 10 -11.4 14 -11.4 18 -13.4' : 'M 1.6 -82 C 4.6 -81 7.6 -82.4 10 -85 M 2.6 -76.6 C 5 -76 7 -77 8.6 -78.4 M 6.2 -52 C 9 -49.8 13 -49.8 17 -52.4 M 8 -47 C 10.4 -46 13 -46.2 15 -47.4 M 6.8 -15 C 10 -12.8 14 -13 18.4 -15.6 M 7.4 -11 C 10 -9.8 13 -9.8 16 -11')} fill="none" stroke={O.khakiLine} strokeWidth={0.55} opacity={0.85} />
              {back ? <path d={g('M 5 -90 L 14.4 -90.6 L 14 -80.6 L 9.6 -78.6 L 5.6 -80.6 Z')} fill="none" stroke={O.khakiLine} strokeWidth={0.55} /> : <path d={g('M 13.4 -93 C 14 -88 15.6 -84 18.6 -81')} fill="none" stroke={O.khakiLine} strokeWidth={0.65} />}
            </g>
          </g>
        );
      })}
      <path d={warp(back ? 'M 0 -94 L 0 -80.6' : 'M 0.4 -94 C 1.4 -89 1 -84 -0.2 -80.6', f)} fill="none" strokeWidth={DETAIL} />
    </g>
  );
};

/** Shirt, straps, pockets, vest, whistle, belt. `sy` = shoulders up (cm, - = up), `br` = breath 0..1, `yaw` turns the chest. */
type BodyP = {sy: number; br: number; yaw: number; tense: number; back: boolean; swing: number; uid: string};
const shape = ({sy, br, yaw, back}: BodyP) => {
  const a = yaw * 0.55, ca = Math.cos(a), sa = Math.sin(a);
  const hw = (y: number) => (y < -112 ? 21.4 : 22.2);
  /** the chest as a turned barrel: the front details slide round it */
  const f = (x: number, y: number) => {
    const w = hw(y), t = clamp(x / w, -1, 1), z = 9 * Math.sqrt(1 - t * t);
    const up = clamp((-y - 104) / 36);
    return [x * (0.35 + 0.65 * ca) + z * sa * 0.95, y + sy * up - br * 0.45 * clamp((-y - 100) / 20)] as const;
  };
  const p = (d: string) => warp(d, f);
  const right = 'C 12 -146.4 18.4 -145 22 -141.4 C 24 -138.4 22.8 -131 21.2 -126 C 20.4 -120 22 -113 22.2 -107 C 22.2 -102 20.6 -98.4 18.6 -95.8';
  const outline = p(`M 6.8 -148 ${right} C 11 -92.6 -11 -92.6 -18.6 -95.8 C -20.6 -98.4 -22.2 -102 -22.2 -107 C -22 -113 -20.4 -120 -21.2 -126 C -22.8 -131 -24 -138.4 -22 -141.4 C -18.4 -145 -12 -146.4 -6.8 -148 Z`);
  const panel = 'M 9.6 -147.2 C 12.6 -146.8 15 -146.2 17 -145.4 C 17.8 -139 18.6 -133 21.4 -125.4 C 20.8 -118 22.6 -111 22.6 -105 L 21.2 -98.4 C 17.8 -97 14.4 -97 12.2 -97.2 C 14 -104 15.4 -110 14.6 -117 C 13.8 -127 11 -136 7 -145.6 Z';
  const tapeV = 'M 12.6 -146.4 L 15.4 -145.6 C 16.8 -136 17.6 -126 17.8 -112.6 L 15 -112.4 C 15 -124 14.4 -135 12.6 -146.4 Z';
  const tapeH = 'M 14.6 -112.6 C 17 -112.4 20 -112.8 23.4 -113.8 L 23.4 -109.4 C 20 -108.6 17 -108.2 14.9 -108.4 Z';
  const vest = back ? 'M -9 -146.6 C -5 -143.6 5 -143.6 9 -146.6 C 13 -146.6 16 -145.8 18.4 -144.6 C 18.6 -139 18.6 -133 21.4 -125.4 C 20.8 -118 22.6 -111 22.6 -105 L 21.2 -97.8 C 10 -95 -10 -95 -21.2 -97.8 L -22.6 -105 C -22.6 -111 -20.8 -118 -21.4 -125.4 C -18.6 -133 -18.6 -139 -18.4 -144.6 C -16 -145.8 -13 -146.6 -9 -146.6 Z' : '';
  return {f, p, outline, panel, tapeV, tapeH, vest};
};
/** Shirt, collar, pockets, neck, belt. */
export const Torso: React.FC<BodyP> = (q) => {
  const {tense, back, uid} = q;
  const {f, p, outline} = shape(q);
  const swell = p('M -8 -96.4 C -13 -98 -16.6 -100 -18.6 -103');
  return (
    <g {...S}>
      <defs>
        <clipPath id={`${uid}-to`}><path d={outline} /></clipPath>
      </defs>
      {/* belt over the trousers */}
      <path d={p('M -18.6 -98 C -8 -95.6 8 -95.6 18.6 -98 L 18.9 -90.8 C 8 -88 -8 -88 -18.9 -90.8 Z')} fill={O.belt} strokeWidth={CONTOUR} />
      <path d={p('M -17.8 -91.7 C -8 -89.2 8 -89.2 17.8 -91.7')} fill="none" stroke={O.beltLit} strokeWidth={0.4} strokeDasharray="1.1 0.9" />
      <path d={p('M 5 -92.2 C 10 -92.5 14 -93.2 17.8 -94.2')} fill="none" stroke={O.beltLit} strokeWidth={0.7} />
      {[-11.6, 11.6].map((x) => <path key={x} d={p(`M ${x - 1.1} -97.4 L ${x + 1.1} -97.4 L ${x + 1.1} -89.6 L ${x - 1.1} -89.6 Z`)} fill={O.khaki} strokeWidth={DETAIL} />)}
      {!back && <g><path d={p('M -3.8 -94.6 L 3.8 -94.6 L 3.8 -87.4 L -3.8 -87.4 Z')} fill={O.steel} strokeWidth={CONTOUR * 0.8} /><path d={p('M -2.2 -93 L 2.2 -93 L 2.2 -89 L -2.2 -89 Z')} fill={O.belt} strokeWidth={0.4} /><path d={p('M -0.4 -91 L 3.4 -91')} stroke={O.steel} strokeWidth={0.9} /><path d={p('M -3 -93.9 L 3 -93.9')} stroke="#fff" strokeWidth={0.45} /></g>}
      {/* shirt */}
      <path d={outline} fill={O.shirt} strokeWidth={CONTOUR * 2} />
      <g clipPath={`url(#${uid}-to)`}>
        <path d={warp('M -30 -152 L -13 -152 C -12.4 -136 -13.6 -118 -11.4 -92 L -30 -92 Z', f)} fill={O.shirtShade} stroke="none" />
        <path d={p('M -23 -103 C -12 -95.6 12 -95.6 23 -103 L 23 -91 L -23 -91 Z')} fill={O.shirtShade} stroke="none" opacity={0.95} />
        {back ? (
          <path d={p('M -21 -134 C -8 -130.4 8 -130.4 21 -134')} fill="none" stroke={O.shirtLine} strokeWidth={0.5} />
        ) : (
          <g>
            {/* placket, buttons, the pull of the cloth over the belly */}
            <path d={p('M -1.7 -140 L -1.7 -95 M 1.7 -140 L 1.7 -95')} fill="none" stroke={O.shirtLine} strokeWidth={0.5} />
            {[-133, -124.6, -116.2, -107.8, -99.8].map((y) => { const [x, yy] = f(0, y); return <g key={y}><circle cx={x} cy={yy} r={0.85} fill="#E9E4D6" stroke={O.shirtLine} strokeWidth={0.35} /><circle cx={x} cy={yy} r={0.2} fill={INK} stroke="none" /></g>; })}
            <path d={p('M 2.2 -108 C 5.6 -109.4 8.4 -109.2 11.6 -107.6 M -2.2 -108 C -5.6 -109.4 -8.4 -109.2 -11.6 -107.6 M 2.4 -103.6 C 5 -103.8 7.4 -103 9.6 -101 M -2.4 -103.6 C -5 -103.8 -7.4 -103 -9.6 -101')} fill="none" stroke={O.shirtLine} strokeWidth={0.6} />
            <path d={p('M -13.4 -121 C -15.4 -113 -15 -104 -11 -98.6 C -4 -96.6 4 -96.6 11 -98.4 C 5 -100 -3 -100.4 -7 -103.4 C -10.6 -106.4 -12.6 -112 -13.4 -121 Z')} fill={O.shirtShade} opacity={0.6} stroke="none" />
            <path d={swell} fill="none" stroke={O.shirtLine} strokeWidth={0.6} />
            {/* two chest pockets with buttoned flaps */}
            {([-1, 1] as const).map((s) => { const g = (d: string) => p(s > 0 ? d : mir(d)); const [bx, by] = f(s * 8.3, -125.4); return (
              <g key={s}>
                <path d={g('M 4 -128.4 L 12.6 -128.8 L 12.8 -119.4 L 8.5 -117.4 L 4.3 -119.2 Z')} fill={s > 0 ? O.shirt : '#DCDFE6'} stroke={O.shirtLine} strokeWidth={0.55} />
                <path d={g('M 8.4 -124.6 L 8.5 -117.6')} fill="none" stroke={O.shirtLine} strokeWidth={0.4} />
                <path d={g('M 3.8 -129 L 12.8 -129.4 L 12.8 -126.2 L 8.4 -124 L 3.9 -126 Z')} fill={s > 0 ? O.shirtLit : '#E6E8EE'} stroke="#6D7484" strokeWidth={0.55} />
                <circle cx={bx} cy={by} r={0.65} fill="#E9E4D6" stroke="#6D7484" strokeWidth={0.3} />
              </g>
            ); })}
          </g>
        )}
      </g>
      {/* neck and collar */}
      {back ? (
        <g>
          <path d={p('M -7.6 -153 L 7.6 -153 L 8.4 -145 C 4 -143.4 -4 -143.4 -8.4 -145 Z')} fill={O.skin} strokeWidth={CONTOUR} />
          <path d={p('M -9.4 -149.4 C -4 -147.2 4 -147.2 9.4 -149.4 L 10.4 -144.4 C 4 -141.8 -4 -141.8 -10.4 -144.4 Z')} fill={O.shirt} strokeWidth={CONTOUR} />
        </g>
      ) : (
        <g>
          <path d={p('M -7.6 -156 L 7.6 -156 L 8 -146.6 C 5.4 -142.6 2.2 -140 0 -137.6 C -2.2 -140 -5.4 -142.6 -8 -146.6 Z')} fill={O.skin} strokeWidth={CONTOUR} />
          <path d={p('M -7.6 -156 L 7.6 -156 L 7.8 -146 C 4 -141 -4 -141 -7.8 -146 Z')} fill={O.skinShade} opacity={0.85} stroke="none" />
          {/* neck: two tendons when he is angry */}
          <path d={p('M -5.6 -147 C -4.6 -144.4 -2.8 -142 -1 -140 M 5.6 -147 C 4.6 -144.4 2.8 -142 1 -140')} fill="none" stroke={O.skinLine} strokeWidth={0.5 + tense * 0.35} opacity={0.35 + tense * 0.6} />
          {([-1, 1] as const).map((s) => { const g = (d: string) => p(s > 0 ? d : mir(d)); return (
            <g key={s}>
              <path d={g('M 7 -149.6 C 8.8 -148.6 10 -147.2 10.6 -145.4 L 8.6 -135.4 L 0.2 -138.4 C 3.6 -141.4 6 -145 7 -149.6 Z')} fill={s > 0 ? O.shirtLit : '#E1E4EA'} strokeWidth={CONTOUR * 0.9} />
              <path d={g('M 9.4 -145 L 7.7 -136.7 L 1.8 -138.8')} fill="none" stroke={O.shirtLine} strokeWidth={0.36} strokeDasharray="1 0.8" />
            </g>
          ); })}
        </g>
      )}
    </g>
  );
};

/** What sits over the sleeves: the vest, the shoulder straps, the whistle. */
export const Vest: React.FC<BodyP> = (q) => {
  const {back, swing, uid} = q;
  const {f, p, panel, tapeV, tapeH, vest} = shape(q);
  return (
    <g {...S}>
      <defs><clipPath id={`${uid}-ve`}>{back ? <path d={p(vest)} /> : <><path d={p(panel)} /><path d={p(mir(panel))} /></>}</clipPath></defs>
      {/* vest: blank fluorescent cloth with plain reflective tape */}
      {(back ? [vest] : [panel, mir(panel)]).map((d, i) => <path key={i} d={p(d)} fill={O.vest} strokeWidth={CONTOUR * 1.3} />)}
      <g clipPath={`url(#${uid}-ve)`}>
        <path d={warp(back ? 'M -30 -152 L -14 -152 C -13 -136 -13 -118 -12 -92 L -30 -92 Z' : 'M -30 -152 L -15.6 -152 C -17 -136 -19 -118 -17.6 -92 L -30 -92 Z M 6 -150 L 9.6 -148 C 13.4 -137 15.8 -127 16.4 -117 C 17 -110 15.8 -104 14 -96 L 10 -96 Z', f)} fill={O.vestShade} opacity={0.75} stroke="none" />
        {([-1, 1] as const).map((s) => { const g = (d: string) => p(s > 0 ? d : mir(d)); return (
          <g key={s}>
            <path d={g(tapeV)} fill={s > 0 ? O.tape : O.tapeShade} strokeWidth={DETAIL * 0.8} />
            {!back && <path d={g(tapeH)} fill={s > 0 ? O.tape : O.tapeShade} strokeWidth={DETAIL * 0.8} />}
          </g>
        ); })}
        {back && <path d={p('M -24 -113.8 C -8 -110.6 8 -110.6 24 -113.8 L 24 -109.2 C 8 -106 -8 -106 -24 -109.2 Z')} fill={O.tape} strokeWidth={DETAIL * 0.8} />}
        {back && <path d={p('M -22 -113.6 C -17 -112.6 -14 -112.2 -11 -112 L -11 -107.4 C -15 -107.6 -18 -108 -22 -109 Z')} fill={O.tapeShade} stroke="none" />}
        <path d={p(back ? 'M 19.4 -143 C 20 -136 20 -130 20.8 -124.6 C 20 -118 20.6 -110 20.6 -104' : 'M 18 -143.6 C 19 -137 18.8 -131 20.8 -124.6 C 20 -118 20.6 -110 20.6 -104')} fill="none" stroke={O.vestLit} strokeWidth={1} />
        <path d={p(back ? 'M -6 -124 C -2 -121.6 3 -121.8 7 -124.4 M 8 -101 C 11 -100.4 14 -101 17 -102.6' : 'M 16.6 -106 C 18 -104.4 19.4 -104 21 -104.4 M 15.6 -101.6 C 17.4 -100.6 19 -100.6 20.6 -101.2')} fill="none" stroke={O.vestTrim} strokeWidth={0.55} />
      </g>
      {/* shoulder straps: plain, buttoned */}
      {([-1, 1] as const).map((s) => { const g = (d: string) => p(s > 0 ? d : mir(d)); const [bx, by] = f(s * 12, -145.6); return (
        <g key={s}>
          <path d={g('M 10.4 -147.6 C 14 -147.5 17.6 -146.5 20.6 -144.2 L 19.4 -140.6 C 16.8 -142.6 13.6 -143.6 10.4 -143.8 Z')} fill={s > 0 ? O.shirtLit : '#D3D8E1'} strokeWidth={CONTOUR * 0.8} />
          <circle cx={bx} cy={by} r={0.7} fill={O.steel} strokeWidth={0.35} />
        </g>
      ); })}
      {/* whistle on its cord: from the strap round to the pocket, the whistle hanging free */}
      {!back && (() => {
        const w0 = f(9.4, -118.6), w: V = [w0[0] + swing, w0[1]];
        const [a0, a1] = f(15.4, -143), [c0, c1] = f(12.4, -128), [e0, e1] = f(4.6, -141);
        return (
          <g fill="none">
            {[INK, O.cord].map((c, i) => <path key={c} d={`M ${e0} ${e1} C ${e0 + 1} ${e1 + 8} ${w[0] - 3} ${w[1] - 12} ${w[0]} ${w[1] - 1} C ${w[0] + 2} ${w[1] - 8} ${c0 + 1} ${c1 - 4} ${a0} ${a1}`} stroke={c} strokeWidth={i ? 0.85 : 1.7} />)}
            <g transform={`translate(${w[0]} ${w[1]}) rotate(${swing * 9})`}>
              <circle cx={0} cy={0} r={0.9} stroke={INK} strokeWidth={0.9} /><circle cx={0} cy={0} r={0.9} stroke={O.steel} strokeWidth={0.45} />
              <path d="M -2.6 1 L 1 1 C 3.2 1 3.8 2.6 3.4 4 C 2.8 5.8 0.2 5.8 -0.4 3.8 L -2.6 3.4 Z" fill={O.steel} stroke={INK} strokeWidth={0.6} />
              <circle cx={1.5} cy={3.3} r={0.75} fill="#4B5059" stroke="none" /><path d="M -1.8 1.6 L 0.8 1.6" stroke="#fff" strokeWidth={0.4} />
            </g>
          </g>
        );
      })()}
    </g>
  );
};

export type ArmRig = {s: 1 | -1; S: V; E: V; W: V; p: ArmP};
const joints = (s: 1 | -1, sh: V, p: ArmP): {E: V; W: V} => {
  const own = solveArm(s, sh, p.to, p.e);
  if (!p.mix || p.mix.w <= 0) return own;
  const a = joints(s, sh, p.mix.p), b = joints(s, sh, p.mix.q);
  return {W: own.W, E: lerpV(own.E, lerpV(a.E, b.E, p.mix.t), p.mix.w)};
};
export const solve = (s: 1 | -1, sh: V, p: ArmP): ArmRig => ({s, S: sh, p, ...joints(s, sh, p)});

export const SleeveArm: React.FC<{r: ArmRig; uid: string}> = ({r, uid}) => {
  const id = `${uid}-sl${r.s}`;
  const {S: a, E: e, s} = r;
  const d = norm(sub(e, a)), L = len(sub(e, a));
  const c = add(a, mul(d, L * 0.68)), n = perpCW(d);
  const lit = n[0] * 0.6 - n[1] * 0.8 > 0 ? 1 : -1; // which edge faces the sun (upper right)
  const o = (q: V, k: number): V => add(q, mul(n, k * lit));
  const P = (v: V) => `${v[0].toFixed(2)} ${v[1].toFixed(2)}`;
  const st = add(a, mul(d, -1.5));
  const ang = angleOf(d) - 90;
  return (
    <g {...S}>
      <path d={limb(add(a, mul(d, L * 0.4)), e, 5.2, 5.2, 4.7)} fill={O.skin} strokeWidth={CONTOUR * 1.6} />
      <path d={`M ${P(o(c, -3.4))} L ${P(o(e, -3.2))}`} stroke={O.skinShade} strokeWidth={2.8} opacity={0.75} />
      {/* half sleeve: shoulder cap to a stitched hem */}
      <path d={limb(st, c, 6.6, 7.5, 7.1)} fill={O.shirt} strokeWidth={CONTOUR * 1.7} />
      <clipPath id={id}><path d={limb(st, c, 6.6, 7.5, 7.1)} /></clipPath>
      <path d={`M ${P(o(add(st, mul(d, -8)), -5.2))} L ${P(o(add(c, mul(d, 4)), -5))}`} stroke={O.shirtShade} strokeWidth={6} strokeLinecap="butt" clipPath={`url(#${id})`} />
      <path d={`M ${P(o(add(a, mul(d, 2)), 5.7))} L ${P(o(add(c, mul(d, -1.6)), 6))}`} stroke="#FFE9CC" strokeWidth={0.8} />
      <g transform={`translate(${c[0]} ${c[1]}) rotate(${ang})`}>
        <path d="M -7.1 -2.4 C -3 -1.6 3 -1.6 7.1 -2.4" fill="none" stroke={O.shirtLine} strokeWidth={0.5} />
        <path d="M -7.2 0 C -3 0.9 3 0.9 7.2 0" fill="none" strokeWidth={CONTOUR} />
        <path d={`M ${s * -5} -6.4 C ${s * -2.4} -5 ${s * 0.4} -5 ${s * 2.6} -6.2 M ${s * -5.6} -10 C ${s * -3.6} -9 ${s * -1.6} -9 ${s * 0.4} -9.8`} fill="none" stroke={O.shirtLine} strokeWidth={0.6} opacity={clamp((L - 9) / 8)} />
      </g>
    </g>
  );
};

/** Bare forearm, watch (his left wrist = the viewer's right), hand. */
export const ForeArm: React.FC<{r: ArmRig; back: boolean}> = ({r, back}) => {
  const {E: e, W: w, p, s} = r;
  const d = norm(sub(w, e)), L = len(sub(w, e)), n = perpCW(d);
  const lit = n[0] * 0.6 - n[1] * 0.8 > 0 ? 1 : -1;
  const o = (q: V, k: number): V => add(q, mul(n, k * lit));
  const P = (v: V) => `${v[0].toFixed(2)} ${v[1].toFixed(2)}`;
  const ang = angleOf(d) - 90;
  const fore = clamp((L - 5) / 10);
  const ww = 3.2 * lerp(1, p.hs, 0.7);
  const wa = add(w, mul(d, -3.4));
  const palm = p.hand.roll > 0.5;
  return (
    <g {...S}>
      <path d={limb(e, w, 4.7, 5.5, ww)} fill={O.skin} strokeWidth={CONTOUR * 1.6} />
      {/* the elbow end runs into the upper arm: no line across it */}
      <circle cx={e[0]} cy={e[1]} r={4.55} fill={O.skin} stroke="none" />
      <path d={`M ${P(o(e, -3.2))} C ${P(o(add(e, mul(d, L * 0.3)), -4.2))} ${P(o(add(e, mul(d, L * 0.5)), -4))} ${P(o(w, -ww * 0.66))}`} fill="none" stroke={O.skinShade} strokeWidth={2.1} opacity={0.75} />
      <path d={`M ${P(o(add(e, mul(d, 1.5)), 4.3))} C ${P(o(add(e, mul(d, L * 0.35)), 4.5))} ${P(o(add(e, mul(d, L * 0.55)), 3.9))} ${P(o(w, ww - 0.9))}`} fill="none" stroke={O.skinLit} strokeWidth={0.8} opacity={0.9} />
      <path d={`M ${P(o(add(e, mul(d, 1)), -2))} L ${P(o(add(e, mul(d, 1.6)), 1.2))}`} fill="none" stroke={O.skinLine} strokeWidth={0.5} opacity={0.55 * fore} />
      <g transform={`translate(${w[0]} ${w[1]}) rotate(${ang + p.wr}) scale(${p.hs})`}><Hand h={p.hand} side={back ? -s : s} /></g>
      {s > 0 && !back && (
        <g transform={`translate(${wa[0]} ${wa[1]}) rotate(${ang})`}>
          <path d={`M ${-ww - 0.5} -1.5 C ${-ww * 0.4} -0.8 ${ww * 0.4} -0.8 ${ww + 0.5} -1.5 L ${ww + 0.4} 1.3 C ${ww * 0.4} 2 ${-ww * 0.4} 2 ${-ww - 0.4} 1.3 Z`} fill="#3A2A1E" strokeWidth={0.6} />
          {palm ? <rect x={-1.1} y={-1.3} width={2.2} height={2.9} rx={0.4} fill={O.steel} strokeWidth={0.4} /> : (
            <g><circle cx={0} cy={0.2} r={2.5} fill={O.steel} strokeWidth={0.6} /><circle cx={0} cy={0.2} r={1.75} fill="#F4F1E6" strokeWidth={0.3} /><path d="M 0 0.2 L 0 -1 M 0 0.2 L 0.8 0.6" strokeWidth={0.35} /></g>
          )}
        </g>
      )}
    </g>
  );
};
