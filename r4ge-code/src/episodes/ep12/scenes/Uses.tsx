import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {T, faceWidth} from '../../../components/edu4/kit';
import {EASE, ramp} from '../../../lib/anim';
import {CLASS, type ClassKey} from '../kit/classes';
import {lWordOf} from '../timeline';

/**
 * Scene 7, the six uses. The tiles light up one after another in the class the research gives them
 * (research/ep12/intercom-law.json, use_cases): five AMBER, and GREY for a unit that is switched off. Nothing moves in the 'tiles' beat.
 */
const w = (p: string, after = 0) => lWordOf('uses', 'e12_g1_nowhere', p, after);
const YES = w('YES') - 11, NO = w('NO.') - 10;
const FIRST = w('RIDING') - 2, STEP = (YES - 4 - FIRST) / 6;
const at = (i: number) => Math.round(FIRST + i * STEP);

/** Sounds this scene asks for, LOCAL frames; `kind` is mapped to a file in ../sound.ts. */
export const CUES: {at: number; kind: string}[] = [...[0, 1, 2, 3, 4, 5].map((i) => ({at: at(i), kind: 'tick'})), {at: YES, kind: 'stamp'}, {at: NO, kind: 'stamp'}];

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
type Use = {t: string; c: ClassKey; icon: (c: string) => React.ReactNode};
const helmet = 'M -30 18 C -34 -12 -20 -32 4 -32 C 22 -32 32 -20 34 -4 L 36 14 C 35 22 28 25 20 25 L -22 25 C -27 25 -29 23 -30 18 Z';
const USES: Use[] = [
  {t: 'GROUP TALK', c: 'amber', icon: () => (
    <g>
      <g transform="translate(-78 0)"><path d={helmet} /><path d="M 34 -6 L 6 -7 C 2 2 6 9 12 10 L 35 10" /></g>
      <g transform="translate(78 0) scale(-1 1)"><path d={helmet} /><path d="M 34 -6 L 6 -7 C 2 2 6 9 12 10 L 35 10" /></g>
      <path d="M -26 -12 Q -14 2 -26 16 M 26 -12 Q 14 2 26 16 M -8 -8 Q 0 2 -8 12 M 8 -8 Q 0 2 8 12" strokeWidth={6} />
    </g>
  )},
  {t: 'MESH', c: 'amber', icon: (c) => (
    <g>
      <path d="M -70 28 L -36 -34 L 36 -34 L 70 28 Z M -70 28 L 36 -34 M 70 28 L -36 -34 M 0 38 L -70 28 M 0 38 L 70 28 M 0 38 L -36 -34 M 0 38 L 36 -34" strokeWidth={5} />
      {[[-70, 28], [-36, -34], [36, -34], [70, 28], [0, 38]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={13} fill={c} stroke="none" />)}
    </g>
  )},
  {t: 'CALLS', c: 'amber', icon: (c) => <path d="M -36 -36 C -28 -46 -16 -44 -10 -34 L -2 -18 C 2 -10 0 -4 -6 1 L -12 6 C -6 18 4 28 16 34 L 21 28 C 26 22 32 20 40 24 L 56 32 C 66 38 68 50 58 58 C 44 70 20 62 -8 36 C -36 8 -48 -18 -36 -36 Z" fill={c} stroke="none" transform="translate(-8 -10)" />},
  {t: 'MUSIC', c: 'amber', icon: (c) => (
    <g><path d="M -26 30 V -34 L 38 -46 V 18" strokeWidth={9} /><path d="M -26 -18 L 38 -30" strokeWidth={11} /><ellipse cx={-38} cy={32} rx={17} ry={13} fill={c} stroke="none" transform="rotate(-18 -38 32)" /><ellipse cx={26} cy={20} rx={17} ry={13} fill={c} stroke="none" transform="rotate(-18 26 20)" /></g>
  )},
  {t: 'NAVIGATION', c: 'amber', icon: (c) => (
    <g><path d="M -78 42 H -30 C -4 42 -8 14 16 14 H 24" strokeDasharray="15 13" strokeWidth={8} strokeLinecap="butt" /><path d="M 46 40 C 20 8 14 -6 14 -18 A 32 32 0 0 1 78 -18 C 78 -6 72 8 46 40 Z" fill={c} stroke="none" /></g>
  )},
  {t: 'SWITCHED OFF', c: 'grey', icon: () => (
    <g><rect x={-66} y={-32} width={104} height={64} rx={24} /><path d="M 30 28 C 48 46 66 46 80 34" strokeWidth={6} /><path d="M -30 -9 A 17 17 0 1 0 2 -9 M -14 -20 V -2" strokeWidth={7} /></g>
  )},
];
const X0 = 72, Y0 = 492, TW = 460, TH = 252, GAP = 16;

const Tile: React.FC<{i: number; f: number}> = ({i, f}) => {
  const {t, c, icon} = USES[i];
  const C = CLASS[c];
  const k = ramp(f, at(i), at(i) + 5), hit = Math.sin(ramp(f, at(i), at(i) + 12, (u) => u) * Math.PI);
  const x = X0 + (i % 2) * (TW + GAP), y = Y0 + Math.floor(i / 2) * (TH + GAP);
  const face = (col: string, bg: string) => (
    <g>
      <rect x={-TW / 2} y={-TH / 2} width={TW} height={TH} rx={22} fill={bg} stroke={bg === C.color ? '#FFFFFF' : '#3C3E45'} strokeOpacity={bg === C.color ? 0.35 : 1} strokeWidth={4} />
      <g transform="translate(0 -58) scale(1.06)" fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" style={{color: bg}}>{icon(col)}</g>
      {t === 'NAVIGATION' && <circle cx={46 * 1.06} cy={-58 - 18 * 1.06} r={13} fill={bg} />}
      <T x={0} y={47} t={t} size={46} face="head" fill={col} maxW={TW - 48} rc={`us-t${i}`} />
    </g>
  );
  const cw = faceWidth(C.label, 'label', 32) + 44;
  return (
    <g transform={`translate(${x + TW / 2} ${y + TH / 2}) scale(${(1 + hit * 0.035).toFixed(4)})`}>
      {face('#6C6F78', '#242529')}
      {k > 0 && (
        <g opacity={k}>
          {face(C.ink, C.color)}
          <rect x={-cw / 2} y={67} width={cw} height={46} rx={9} fill={C.ink} />
          <T x={0} y={101} t={C.label} size={32} face="label" fill={C.color} rc={`us-c${i}`} />
        </g>
      )}
    </g>
  );
};

export const UsesScene: React.FC = () => {
  const f = useCurrentFrame();
  const up = ramp(f, YES - 9, YES + 1, EASE.inOut), y1 = ramp(f, YES, YES + 8, EASE.out), y2 = ramp(f, NO, NO + 8, EASE.out);
  return (
    <AbsoluteFill style={{background: '#19191B'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <defs><linearGradient id="ep12u-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2B2B2F" /><stop offset="0.7" stopColor="#17171A" /><stop offset="1" stopColor="#101012" /></linearGradient></defs>
        <rect width={1080} height={1920} fill="url(#ep12u-bg)" />
        <T x={X0} y={lerp(404, 300, up)} t="RIDING WITH AN INTERCOM" size={lerp(61, 38, up)} face="head" anchor="start" fill={up > 0.5 ? '#C9CACF' : '#FFFFFF'} maxW={936} rc="us-h0" />
        <rect x={X0} y={lerp(428, 316, up)} width={150} height={9} fill="#FF3B2A" />
        <T x={X0} y={390} t="NOWHERE A CLEAR YES." size={64} face="head" anchor="start" fill="#FFFFFF" maxW={936} k={y1} rc="us-h1" />
        <T x={X0} y={457} t="NOWHERE A CLEAR NO." size={64} face="head" anchor="start" fill="#FFFFFF" maxW={936} k={y2} rc="us-h2" />
        {USES.map((u, i) => <Tile key={u.t} i={i} f={f} />)}
      </svg>
    </AbsoluteFill>
  );
};
