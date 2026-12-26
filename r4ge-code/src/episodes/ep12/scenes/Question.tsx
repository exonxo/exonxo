import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {T} from '../../../components/edu4/kit';
import {HelmetFrontV3} from '../../../components/characters/v3/HelmetFrontV3';
import {SeriesIntro} from '../../../components/hud/series';
import {EASE, ramp} from '../../../lib/anim';
import {IntercomUnit, INTERCOM_C, UNIT_FOOT} from '../kit/Intercom';
import {R15_GUY, R15_GUY_OFF} from '../kit/looks';
import {B, SCENES, lWordOf} from '../timeline';
import {ArgueScene} from './Argue';

/**
 * Scene 2, the question. One long red studio with three stands side by side; the camera pans from stand to stand:
 * 1 three plain units with the makers' names (the only place in the episode), 2 R15 Guy's helmet, whose unit lights up
 * while the lane markings of the road rise into a question mark, 3 a shop shelf without a single name.
 */
const w1 = (p: string) => lWordOf('question', 'e12_b1_fifteen', p);
const w2 = (p: string) => lWordOf('question', 'e12_b2_sell', p);
const REW = B.question.rewind.len;
const LIT = [w1('FIFTEEN'), w1('THOUSAND'), w1('RUPEES')];
/** the names fade before "BUT CAN YOU LEGALLY"; the camera leaves the units right after */
const NAMES_OUT = w1('BUT') - 6;
const PAN1 = w1('BUT') - 1;
const LEGALLY = w1('LEGALLY');
const DASH0 = w1('USE') - 2;
const PAN2 = w1('ROADS') + 13;
const TAKE = w2('SELL');

/** Sounds this scene asks for, LOCAL frames; `kind` is mapped to a file in ../sound.ts. */
export const CUES: {at: number; kind: string}[] = [
  {at: 0, kind: 'rewind'},
  {at: 2, kind: 'whoosh'},
  ...LIT.map((at) => ({at, kind: 'tick'})),
  {at: PAN1, kind: 'whoosh'},
  {at: LEGALLY, kind: 'click'},
  {at: DASH0, kind: 'whoosh'},
  {at: PAN2, kind: 'whoosh'},
  {at: TAKE, kind: 'click'},
];

const INK = '#161516';
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ───────────────────────── stand 1: the three units ─────────────────────────
const UNITS = [{v: 0, x: 218, n: 'BLUARMOR'}, {v: 1, x: 526, n: 'CARDO'}, {v: 2, x: 834, n: 'SENA'}] as const;
const Stand1: React.FC<{f: number}> = ({f}) => {
  const names = 1 - ramp(f, NAMES_OUT, NAMES_OUT + 6);
  return (
    <g>
      <ellipse cx={540} cy={760} rx={560} ry={300} fill="#C8261A" opacity={0.42} filter="url(#ep12q-soft)" />
      <rect x={-600} y={1000} width={2300} height={1000} fill="url(#ep12q-floor)" />
      <path d="M -600 1000 H 1700" stroke="#8E2018" strokeWidth={3} />
      {UNITS.map(({v, x, n}, i) => {
        const on = ramp(f, LIT[i], LIT[i] + 5);
        const up = Math.sin(Math.min(1, ramp(f, LIT[i] - 2, LIT[i] + 14, (t) => t)) * Math.PI) * 16;
        const s = 1.1;
        return (
          <g key={n}>
            <ellipse cx={x} cy={1000} rx={150} ry={32} fill="#1B0503" opacity={0.6} transform="translate(0 40)" />
            <path d={`M ${x - 136} 972 V 1008 A 136 27 0 0 0 ${x + 136} 1008 V 972 Z`} fill="#5F140E" />
            <path d={`M ${x - 136} 1008 A 136 27 0 0 0 ${x + 136} 1008`} fill="none" stroke="#3A0A07" strokeWidth={5} />
            <ellipse cx={x} cy={972} rx={136} ry={27} fill={i < 3 && on > 0 ? '#A32A1E' : '#8A2219'} stroke="#D65A48" strokeWidth={2.5} />
            <ellipse cx={x + 4} cy={974} rx={92} ry={15} fill="#2A0705" opacity={0.75 - up * 0.014} />
            <IntercomUnit variant={v} on={on} x={x - (v === 2 ? 4 : 0)} y={972 - UNIT_FOOT[v] * s - up} s={s} />
            <T x={x} y={1108} t={n} size={46} face="label" fill="#FFFFFF" k={names} rise={0} maxW={300} rc={`q-n${i}`} />
          </g>
        );
      })}
      <T x={540} y={1236} t="SOLD IN INDIA" size={58} face="label" fill="#FFD9D3" k={names} rise={0} rc="q-sold" />
    </g>
  );
};

// ───────────────────────── stand 2: the helmet and the road ─────────────────────────
/** the question mark as lane dashes: [x, y, angle, length] around (0, 0) */
const Q: [number, number, number, number][] = (() => {
  const R = 122, cy = -140;
  const arc = [196, 236, 276, 316, 356, 396].map((a): [number, number, number, number] => {
    const r = (a * Math.PI) / 180;
    return [Math.cos(r) * R, cy + Math.sin(r) * R, a + 90, 80];
  });
  return [...arc, [32, 16, 122, 80], [0, 94, 90, 74], [0, 200, 90, 50]];
})();
const HX = 336, HY = 936, HS = 12.2;
const QX = 800, QY = 880, ROAD_Y = 1206;
const Stand2: React.FC<{f: number}> = ({f}) => {
  const turn = lerp(0.42, -0.72, ramp(f, PAN1, LEGALLY + 44, EASE.inOut));
  const lit = f >= LEGALLY;
  const glow = ramp(f, LEGALLY, LEGALLY + 10, EASE.out);
  const breathe = 0.86 + 0.14 * Math.sin((f - LEGALLY) / 9);
  const t = turn;
  const k = t < 0 ? 1 - t * 0.5 : 1 - t * 0.3;
  const ux = (t < 0 ? t * 3.4 : -t * 0.9) + 14.6 * k + 12 * (1 - k);
  return (
    <g>
      <ellipse cx={HX} cy={880} rx={430} ry={330} fill="#C8261A" opacity={0.36} filter="url(#ep12q-soft)" />
      <rect x={-600} y={ROAD_Y} width={2300} height={900} fill="url(#ep12q-road)" />
      <path d={`M -600 ${ROAD_Y} H 1700`} stroke="#6D6F76" strokeWidth={4} />
      {/* the round stand */}
      <path d={`M ${HX - 196} 1184 V 1206 A 196 26 0 0 0 ${HX + 196} 1206 V 1184 Z`} fill="#1B1C1F" />
      <ellipse cx={HX} cy={1184} rx={196} ry={26} fill="#34363B" stroke="#7D828B" strokeWidth={2.5} />
      <ellipse cx={HX} cy={1186} rx={132} ry={15} fill="#0E0F11" />
      <g transform={`translate(${HX} ${HY}) scale(${HS})`}>
        {/* light outline: a black helmet on a dark set */}
        <path d="M 0 -17.2 C 9.4 -17.2 15.3 -10.4 15.4 -1 C 15.5 6.4 14 12.8 10.6 16.2 C 7 18.8 -7 18.8 -10.6 16.2 C -14 12.8 -15.5 6.4 -15.4 -1 C -15.3 -10.4 -9.4 -17.2 0 -17.2 Z" fill="#FF8A78" opacity={0.55} />
        <HelmetFrontV3 look={lit ? R15_GUY : R15_GUY_OFF} frame={f} turn={turn} />
      </g>
      {glow > 0 && <circle cx={HX + ux * HS} cy={HY + 5.4 * HS} r={128} fill="url(#ep12q-green)" opacity={glow * 0.42 * breathe} />}
      {/* the lane dashes leave the road one after another */}
      {Q.map(([qx, qy, qa, ql], i) => {
        const a = DASH0 + i * 4;
        const p = ramp(f, a, a + 15, EASE.inOut);
        const x0 = 62 + i * 120, y0 = 1262;
        const x = lerp(x0, QX + qx, p), y = lerp(y0, QY + qy, p) - Math.sin(p * Math.PI) * 50;
        const rot = lerp(0, qa > 180 ? qa - 360 : qa, p), L = lerp(76, ql, p), W = lerp(17, 48, p);
        return (
          <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}>
            {p > 0 && <rect x={-L / 2} y={-W / 2} width={L} height={W} rx={5} fill="#000" opacity={0.4 * p} transform={`rotate(${-rot}) translate(6 9) rotate(${rot})`} />}
            <rect x={-L / 2} y={-W / 2} width={L} height={W} rx={5} fill="#F4F1E8" />
            <path d={`M ${-L * 0.3} ${-W * 0.22} l ${L * 0.14} ${W * 0.1} M ${L * 0.12} ${W * 0.2} l ${L * 0.18} ${-W * 0.08}`} stroke="#C9C4B6" strokeWidth={W * 0.1} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

// ───────────────────────── stand 3: the shop shelf, no names, no prices ─────────────────────────
const BOX_X = [140, 407, 674, 941], ROWS = [862, 1226], BW = 196, BH = 236;
const TONES = [['#F2EEE6', '#C73A2C'], ['#3C4149', '#E9E4DA'], ['#D7DCE0', '#5B6470'], ['#8E2A20', '#F0E9DE']] as const;
const Box: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => {
  const [a, b] = TONES[t % 4];
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-BW / 2} y={-BH} width={BW} height={BH} rx={6} fill={a} stroke={INK} strokeWidth={5} />
      <path d={`M ${-BW / 2 + 3} ${-BH + 44} H ${BW / 2 - 3} V ${-BH + 8} Q ${BW / 2 - 3} ${-BH + 3} ${BW / 2 - 8} ${-BH + 3} H ${-BW / 2 + 8} Q ${-BW / 2 + 3} ${-BH + 3} ${-BW / 2 + 3} ${-BH + 8} Z`} fill={b} />
      <path d={`M ${BW / 2 - 24} ${-BH + 4} V -4`} stroke="#000" strokeWidth={42} opacity={0.1} />
      {/* the same plain picture on every box: a helmet outline and two sound waves */}
      <g fill="none" stroke={b} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" transform="translate(-14 -94)">
        <path d="M -50 34 C -58 -14 -34 -48 6 -48 C 34 -48 50 -30 54 -4 L 58 26 C 56 38 46 42 34 42 L -36 42 C -44 42 -48 40 -50 34 Z" />
        <path d="M 54 -6 L 8 -8 C 2 6 8 16 18 18 L 56 18" strokeWidth={7} />
      </g>
      <path d="M 62 -64 q 12 -14 0 -28 M 74 -54 q 22 -24 0 -48" fill="none" stroke={b} strokeWidth={6} strokeLinecap="round" transform="translate(0 -18) scale(0.94)" />
    </g>
  );
};
const Tag: React.FC<{x: number; y: number; a: number}> = ({x, y, a}) => (
  <g transform={`translate(${x} ${y}) rotate(${a.toFixed(2)})`}>
    <path d="M 0 -8 V 16" stroke="#5B4632" strokeWidth={3} />
    <path d="M -34 28 L -16 12 H 16 L 34 28 V 62 H -34 Z" fill="#FFFDF6" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
    <circle cx={0} cy={23} r={5} fill="#5B4632" />
  </g>
);
/** a rider's glove that takes a box by its right edge: (0, 0) = the middle of that edge. `front` = the thumb, over the box. */
const Glove: React.FC<{part: 'back' | 'front'}> = ({part}) => {
  const G = '#26282E', S = '#141519', L = '#6D7580', BL = '#1F5BFF';
  const st = {stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  return part === 'back' ? (
    <g transform="rotate(20)" {...st}>
      {/* sleeve */}
      <path d="M 170 -66 L 620 -96 L 620 118 L 170 82 Z" fill="#17181C" />
      <path d="M 196 -30 L 620 -44 V 10 L 196 6 Z" fill={BL} strokeWidth={4} />
      <path d="M 180 -60 L 610 -88" stroke={L} strokeWidth={4} />
      <path d="M 260 60 L 300 -60 M 420 74 L 466 -76" stroke="#0B0C0E" strokeWidth={4} fill="none" />
      {/* hand: the palm at the edge of the box, the fingers behind it */}
      <path d="M -40 -62 C 0 -80 52 -78 92 -60 L 116 60 C 84 84 26 82 -10 66 C -34 54 -46 -20 -40 -62 Z" fill={G} />
      <path d="M -10 66 C 26 82 84 84 116 60 L 112 34 C 74 52 20 48 -20 34 Z" fill={S} stroke="none" />
      {/* cuff with its strap */}
      <path d="M 88 -72 C 124 -82 160 -82 190 -76 L 194 88 C 160 98 124 94 94 82 Z" fill={G} />
      <path d="M 122 -78 L 152 -80 L 158 92 L 128 90 Z" fill={S} strokeWidth={3.5} />
      <rect x={124} y={-20} width={32} height={34} rx={6} fill="#B9BEC5" strokeWidth={3.5} />
      <path d="M -26 -58 C 8 -70 48 -68 84 -54" stroke={L} strokeWidth={4} fill="none" />
    </g>
  ) : (
    <g transform="rotate(20)" {...st}>
      <path d="M 78 -34 C 40 -50 -4 -48 -50 -30 C -78 -18 -76 12 -46 16 C -20 18 10 14 34 24 C 60 34 84 22 88 0 Z" fill={G} />
      <path d="M -46 16 C -20 18 10 14 34 24 C 60 34 84 22 88 0 C 60 10 20 0 -56 8 Z" fill={S} stroke="none" />
      <path d="M 20 -42 L 52 -40 L 56 -14 L 18 -16 Z" fill={BL} strokeWidth={3.5} />
      <path d="M -14 -38 C -18 -28 -18 -18 -14 -8" fill="none" strokeWidth={3.5} />
      <path d="M -60 -18 C -46 -30 -26 -36 -6 -38" stroke={L} strokeWidth={4} fill="none" />
    </g>
  );
};
const Stand3: React.FC<{f: number}> = ({f}) => {
  const dolly = ramp(f, PAN2 + 6, w2('COMPANIES') + 4, EASE.inOut);
  const z = lerp(1.32, 1, dolly);
  // the hand: in, grip on SELL, lift, away
  const inn = ramp(f, TAKE - 20, TAKE - 1, EASE.out);
  const lift = ramp(f, TAKE + 4, TAKE + 13, EASE.inOut);
  const away = ramp(f, TAKE + 11, TAKE + 34, EASE.in);
  const gx = BOX_X[2] + BW / 2, gy = ROWS[1] - 118;
  const bx = away * 620, by = -lift * 26 + away * 40, bs = 1 + lift * 0.05;
  const hx = gx + (1 - inn) * 560 + bx, hy = gy + (1 - inn) * 170 + by;
  const showHand = inn > 0 && away < 1;
  const sway = (i: number) => 3.2 * Math.sin(f / 13 + i * 1.7) + (i === 6 ? 13 * Math.exp(-Math.max(0, f - TAKE - 4) / 13) * Math.sin(Math.max(0, f - TAKE - 4) / 3.4) : 0);
  return (
    <g transform={`translate(540 905) scale(${z.toFixed(4)}) translate(-540 -905)`}>
      <rect x={-600} y={300} width={2300} height={1700} fill="url(#ep12q-wall)" />
      <path d={Array.from({length: 13}, (_, i) => `M ${-300 + i * 140} 300 V 1226`).join(' ')} stroke="#B99E74" strokeWidth={3} opacity={0.55} />
      {/* lamp light on the wall */}
      <ellipse cx={540} cy={560} rx={620} ry={210} fill="#FFF3D6" opacity={0.55} filter="url(#ep12q-soft)" />
      {/* marigold garland over the shelf */}
      {Array.from({length: 57}, (_, i) => {
        const x = -60 + i * 21.4, u = ((x + 60) % 240) / 240, y = 520 + 52 * 4 * u * (1 - u);
        return <circle key={i} cx={x} cy={y} r={13.5} fill={i % 3 === 0 ? '#F2C21C' : '#F28A1C'} stroke="#A8520C" strokeWidth={2} />;
      })}
      {ROWS.map((y, r) => (
        <g key={y}>
          <rect x={-600} y={y - BH - 26} width={2300} height={BH + 26} fill="#6B4322" opacity={0.13} />
          <ellipse cx={540} cy={y - 4} rx={700} ry={12} fill="#3A220F" opacity={0.35} />
          {BOX_X.map((x, i) => (r === 1 && i === 2 ? null : <Box key={x} x={x} y={y} t={r ? [3, 2, 0, 1][i] : i} />))}
        </g>
      ))}
      {ROWS.map((y) => (
        <g key={y}>
          <rect x={-600} y={y} width={2300} height={34} fill="#8A5A33" stroke={INK} strokeWidth={4} />
          <path d={`M -600 ${y + 6} H 1700`} stroke="#C08A55" strokeWidth={5} />
        </g>
      ))}
      {/* the counter below: quiet, the captions sit here */}
      <rect x={-600} y={1300} width={2300} height={800} fill="#3B2415" />
      <path d="M -600 1302 H 1700" stroke={INK} strokeWidth={6} />
      {ROWS.map((y, r) => BOX_X.map((x, i) => <Tag key={`${r}${i}`} x={x} y={y + 14} a={sway(r * 4 + i)} />))}
      {showHand && <g transform={`translate(${hx} ${hy})`}><Glove part="back" /></g>}
      {away < 1 && <g transform={`translate(${BOX_X[2] + bx} ${ROWS[1] + by}) scale(${bs})`}><Box x={0} y={0} t={0} /></g>}
      {showHand && <g transform={`translate(${hx} ${hy})`}><Glove part="front" /></g>}
    </g>
  );
};

// ───────────────────────── the scene ─────────────────────────
/** the freeze of scene 1 spools away to the right, a few streaks run with it */
const Rewind: React.FC<{f: number; k: number}> = ({f, k}) => (
  <AbsoluteFill style={{transform: `translateX(${(k * 1080).toFixed(1)}px)`}}>
    <Freeze frame={SCENES.argue.dur - 1}><ArgueScene /></Freeze>
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g opacity={0.35 + 0.35 * ramp(f, 0, 6)}>
          {[560, 655, 742, 838, 1010, 1122, 1216, 1392, 1560].map((y, i) => (
            <path key={y} d={`M ${-700 + ((i * 331) % 900) + f * 26} ${y} h ${340 + ((i * 97) % 280)}`} stroke="#FFFFFF" strokeWidth={5 + (i % 3) * 4} strokeLinecap="round" />
          ))}
        </g>
        <g transform="translate(540 900)" fill="#FFFFFF" stroke={INK} strokeWidth={8} strokeLinejoin="round">
          <path d="M 0 -70 V 70 L -104 0 Z M 112 -70 V 70 L 8 0 Z" />
        </g>
      </svg>
    </AbsoluteFill>
  </AbsoluteFill>
);

export const QuestionScene: React.FC = () => {
  const f = useCurrentFrame();
  const spool = ramp(f, 3, REW, EASE.inOut);
  const pan = ramp(f, PAN1, PAN1 + 14, EASE.inOut) + ramp(f, PAN2, PAN2 + 14, EASE.inOut);
  const STEP = 1180;
  const cam = -pan * STEP;
  return (
    <AbsoluteFill style={{background: '#2B0806'}}>
      <AbsoluteFill style={{transform: `translateX(${((spool - 1) * 1080).toFixed(1)}px)`}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          <defs>
            <linearGradient id="ep12q-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0.2" stopColor="#5E120C" /><stop offset="0.62" stopColor="#3A0B07" /><stop offset="1" stopColor="#1E0504" /></linearGradient>
            <linearGradient id="ep12q-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5A120C" /><stop offset="0.35" stopColor="#2E0906" /><stop offset="1" stopColor="#170403" /></linearGradient>
            <linearGradient id="ep12q-road" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3C3E44" /><stop offset="0.2" stopColor="#2A2B30" /><stop offset="1" stopColor="#141518" /></linearGradient>
            <linearGradient id="ep12q-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E2CDA6" /><stop offset="0.6" stopColor="#CDB388" /><stop offset="1" stopColor="#A98C5F" /></linearGradient>
            <radialGradient id="ep12q-green"><stop offset="0" stopColor={INTERCOM_C.on} stopOpacity={0.8} /><stop offset="1" stopColor={INTERCOM_C.on} stopOpacity={0} /></radialGradient>
            <filter id="ep12q-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={70} /></filter>
          </defs>
          <rect width={1080} height={1920} fill="url(#ep12q-bg)" />
          {cam > -STEP && <g transform={`translate(${cam.toFixed(1)} 0)`}><Stand1 f={f} /></g>}
          {pan > 0 && pan < 2 && <svg x={cam + STEP - 50} y={0} width={STEP} height={1920} viewBox={`-50 0 ${STEP} 1920`}><rect x={-50} width={STEP} height={1920} fill="url(#ep12q-bg)" /><Stand2 f={f} /></svg>}
          {pan > 1 && <svg x={cam + STEP * 2 - 50} y={0} width={STEP} height={1920} viewBox={`-50 0 ${STEP} 1920`}><Stand3 f={f} /></svg>}
        </svg>
      </AbsoluteFill>
      {spool < 1 && <Rewind f={f} k={spool} />}
      <AbsoluteFill style={{transform: `translateY(${(-(1 - ramp(f, 0, 9, EASE.out)) * 510).toFixed(1)}px)`}}>
        <SeriesIntro f={f} ep="EP. 12" title={['CAN TRAFFIC POLICE FINE YOU', 'FOR USING AN INTERCOM?']} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
