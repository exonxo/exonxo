import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C4, T} from '../../../components/edu4/kit';
import {CHAPRII} from '../../../components/characters/looks';
import {RiderFront} from '../../../components/characters/RiderFront';
import {HelmetSideV3} from '../../../components/characters/v3ride/HelmetSideV3';
import {MotoRider} from '../../../components/moto/Motorcycle';
import {EASE, ramp} from '../../../lib/anim';
import {IntercomSide} from '../kit/Intercom';
import {CLASSIC_GUY, R15_GUY} from '../kit/looks';
import {B, lWordOf} from '../timeline';

/**
 * Scene 4, three questions: BUY, MOUNT, USE. Three stacked panels wait in the dark; each lights up on its word.
 * On Classic Guy's line the first two go dark, he comes up behind the third like behind a wall, shrugs, and points down at it.
 */
const d1 = (p: string) => lWordOf('three', 'e12_d1_three', p);
const d2 = (p: string) => lWordOf('three', 'e12_d2_first', p);
/** the three numbers light on THREE, DIFFERENT, QUESTIONS */
const NUM = [d1('THREE'), d1('DIFFERENT'), d1('QUESTIONS')];
const BUY = d1('BUY'), MOUNT = d1('MOUNT'), USE = d1('USE');
const RISE = B.three.e12_d2_first.from - 13;
const SHRUG = d2('PROBABLY'), THIRD = d2('THIRD'), POINT = THIRD - 14;
const SOFT = (t: number) => t * t * (3 - 2 * t);

/** Sounds this scene asks for, LOCAL frames; `kind` is mapped to a file in ../sound.ts. */
export const CUES: {at: number; kind: string}[] = [
  ...NUM.map((at) => ({at, kind: 'tick'})),
  {at: BUY, kind: 'page'},
  {at: MOUNT + 11, kind: 'click'},
  {at: USE, kind: 'whoosh'},
  {at: RISE, kind: 'whoosh'},
  {at: THIRD, kind: 'tick'},
];

const INK = '#161516';
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const X = 72, W = 936;
const P = [{y: 270, h: 300}, {y: 590, h: 300}, {y: 910, h: 380}] as const;

const Panel: React.FC<{i: 0 | 1 | 2; word: string; lit: number; num: number; dim: number; pulse?: number; bg: string; children: React.ReactNode}> = ({i, word, lit, num, dim, pulse = 0, bg, children}) => {
  const {y, h} = P[i];
  const cx = X + W / 2, cy = y + h / 2;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${(1 + pulse * 0.022).toFixed(4)}) translate(${-cx} ${-cy})`}>
      <clipPath id={`ep12t-c${i}`}><rect x={X} y={y} width={W} height={h} rx={24} /></clipPath>
      <g clipPath={`url(#ep12t-c${i})`}>
        <rect x={X} y={y} width={W} height={h} fill={bg} />
        {children}
        {dim > 0 && <rect x={X} y={y} width={W} height={h} fill="#141416" opacity={0.6 * dim} />}
        <T x={X + 34} y={y + 250} t={word} size={84} face="head" anchor="start" fill={INK} maxW={360} rc={`th-w${i}`} />
        <rect x={X} y={y} width={W} height={h} fill="#141416" opacity={0.76 * (1 - lit)} />
        <T x={X + 34} y={y + 158} t={String(i + 1)} size={176} face="head" anchor="start" fill={C4.red} rc={`th-n${i}`} k={0.3 + 0.7 * num} rise={0} />
      </g>
      <rect x={X} y={y} width={W} height={h} rx={24} fill="none" stroke={lit > 0.5 ? C4.red : '#3D3F46'} strokeWidth={6 + pulse * 10} />
    </g>
  );
};

// ───────────────────────── 1 BUY: the parcel ─────────────────────────
/** Parcel, Mount and Ride come back in scene 9 (verdict/Cards.tsx) with the answers; x, y and s are for the smaller panels there. */
export const Parcel: React.FC<{f: number; x?: number; y?: number; s?: number}> = ({f, x = 722, y = 556, s = 1}) => {
  const open = ramp(f, BUY - 3, BUY + 10, EASE.inOut);
  const up = ramp(f, BUY + 5, BUY + 21, EASE.out);
  const th = open * 2.6;
  const vx = 118 * Math.cos(th), vy = -104 * Math.sin(th);
  const st = {stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  const flap = (s: number) => <path d={`M ${s * -150} -138 L ${s * -122} -184 L ${s * (-122 + vx)} ${-184 + vy} L ${s * (-150 + vx * 1.12)} ${-138 + vy} Z`} fill={th > 1.57 ? '#B98750' : '#D7A871'} {...st} />;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={210} ry={16} fill="#000" opacity={0.16} />
      <path d="M -150 -138 L -122 -184 H 122 L 150 -138 Z" fill="#6E4A26" {...st} />
      {open > 0.5 && <g>{flap(1)}{flap(-1)}</g>}
      {/* the unit in its packing paper */}
      {open > 0.12 && <g transform={`translate(62 ${(-70 - up * 132).toFixed(1)}) scale(12.6)`}><g transform="translate(0 -6.5)"><IntercomSide on={false} cable={false} /></g></g>}
      {open > 0.12 && <path d={`M -128 -130 C -112 ${-172 - up * 14} -84 -140 -62 ${-166 - up * 10} C -34 -150 -16 ${-176 - up * 6} 8 -152 C 34 ${-178 - up * 8} 58 -146 84 ${-170 - up * 8} C 104 -150 122 ${-168 - up * 10} 132 -130 Z`} fill="#F7EFDD" {...st} strokeWidth={4.5} />}
      <rect x={-150} y={-138} width={300} height={138} rx={4} fill="#CC9A60" {...st} />
      <path d="M 96 -135 H 147 V -3 H 96 Z" fill="#B58149" opacity={0.7} />
      <path d="M -22 -135 H 22 V -84 L 11 -92 L 0 -84 L -11 -92 L -22 -84 Z" fill="#E9D3A8" stroke="#9C6D3A" strokeWidth={3} />
      <rect x={-128} y={-62} width={92} height={44} rx={4} fill="#FFFDF6" stroke="#9C6D3A" strokeWidth={3} />
      <path d="M -116 -48 H -58 M -116 -34 H -74" stroke="#B9B2A2" strokeWidth={5} strokeLinecap="round" />
      {open <= 0.5 && <g>{flap(1)}{flap(-1)}</g>}
    </g>
  );
};

// ───────────────────────── 2 MOUNT: the unit clicks on ─────────────────────────
const HIT = MOUNT + 11;
export const Mount: React.FC<{f: number; x?: number; s?: number}> = ({f, x = 836, s = 1}) => {
  const k = ramp(f, MOUNT - 2, HIT, EASE.inOut);
  const dx = lerp(-34, 0, k), dy = lerp(6.6, 0, k) - Math.sin(k * Math.PI) * 7;
  const hit = ramp(f, HIT, HIT + 13, EASE.out);
  const nudge = f > HIT ? Math.exp(-(f - HIT) / 3) * 5 * Math.sin((f - HIT) / 1.6) : 0;
  const S = 6.7 * s, hx = x + nudge, hy = 868 - 121 * s;
  return (
    <g>
      <rect x={X} y={862} width={W} height={60} fill="#CFC4AE" />
      <path d={`M ${X} 862 H ${X + W}`} stroke={INK} strokeWidth={5} />
      <ellipse cx={x} cy={868} rx={120 * s} ry={9} fill="#000" opacity={0.25} />
      <g transform={`translate(${hx} ${hy}) scale(${S})`}>
        <HelmetSideV3 look={CHAPRII} frame={f} />
        <g transform={`translate(${dx.toFixed(2)} ${dy.toFixed(2)})`}><IntercomSide on={false} /></g>
        {hit > 0 && hit < 1 && (
          <g stroke={C4.red} strokeWidth={1.5} strokeLinecap="round" opacity={1 - hit ** 3}>
            {[150, 185, 220, 255].map((a) => { const r = (a * Math.PI) / 180, r0 = 12 + hit * 3, r1 = r0 + 5; return <path key={a} d={`M ${-6 + Math.cos(r) * r0} ${7 - Math.sin(r) * r0 * 0.8} L ${-6 + Math.cos(r) * r1} ${7 - Math.sin(r) * r1 * 0.8}`} />; })}
          </g>
        )}
      </g>
    </g>
  );
};

// ───────────────────────── 3 USE: talking on the move ─────────────────────────
const HOUSES: [number, number, number, string][] = [[0, 150, 150, '#E7C9A0'], [150, 120, 205, '#D9A58B'], [270, 170, 130, '#C9D3C2'], [440, 110, 185, '#E3D3B4'], [550, 160, 145, '#D8B79C'], [710, 130, 215, '#BFCBD6'], [840, 160, 160, '#E6CFA9']];
export const Ride: React.FC<{f: number; x?: number; s?: number}> = ({f, x: rx = 616, s = 2.12}) => {
  const y0 = P[2].y, gy = y0 + 334, sc = f * 13;
  const far = (sc * 0.22) % 1000, near = (sc * 0.62) % 520;
  const talk = ramp(f, USE, USE + 8);
  return (
    <g>
      <defs><linearGradient id="ep12t-fade" x1="0" y1="0" x2="1" y2="0"><stop offset="0.45" stopColor="#EAF4F8" stopOpacity={0.94} /><stop offset="1" stopColor="#EAF4F8" stopOpacity={0} /></linearGradient></defs>
      <rect x={X} y={y0} width={W} height={300} fill="#BFE0F2" />
      {[0, 1, 2].map((t) => (
        <g key={t} transform={`translate(${(X - 100 + t * 1000 - far).toFixed(1)} 0)`}>
          {HOUSES.map(([x, w, h, c], i) => (
            <g key={i}>
              <rect x={x} y={y0 + 284 - h} width={w - 6} height={h} fill={c} />
              <rect x={x - 4} y={y0 + 284 - h} width={w + 2} height={9} fill="#FFFFFF" opacity={0.55} />
              {Array.from({length: Math.floor(h / 48)}, (_, r) => Array.from({length: 3}, (_, q) => <rect key={`${r}${q}`} x={x + 16 + q * ((w - 30) / 3)} y={y0 + 304 - h + r * 48} width={18} height={26} rx={2} fill="#5B7A72" opacity={0.65} />))}
            </g>
          ))}
        </g>
      ))}
      {[0, 1, 2].map((t) => (
        <g key={t} transform={`translate(${(X + 120 + t * 520 - near).toFixed(1)} ${y0 + 296})`}>
          <path d="M -7 0 L -5 -90 H 6 L 8 0 Z" fill="#6B4F38" />
          <path d="M 0 -196 C 52 -200 84 -166 76 -128 C 96 -92 60 -62 22 -74 C -6 -56 -50 -62 -60 -92 C -92 -108 -82 -154 -50 -162 C -40 -186 -20 -196 0 -196 Z" fill="#5E9A52" />
          <path d="M -50 -96 C -20 -72 30 -80 66 -110 C 66 -80 44 -66 22 -74 C -6 -56 -44 -64 -50 -96 Z" fill="#3F7A41" />
        </g>
      ))}
      {/* footpath and the black-and-white kerb beyond him: he keeps to the left edge of the road */}
      <rect x={X} y={y0 + 284} width={W} height={22} fill="#C9BFAE" />
      {Array.from({length: 13}, (_, i) => <rect key={i} x={X - 90 + i * 90 - ((sc * 0.9) % 180) + (i % 2 ? 0 : 0)} y={y0 + 304} width={90} height={13} fill={i % 2 ? '#1F2226' : '#ECEDEB'} />)}
      <rect x={X} y={y0 + 317} width={W} height={80} fill="#4A4D54" />
      {Array.from({length: 6}, (_, i) => <rect key={i} x={X - 220 + i * 260 - (sc % 260)} y={y0 + 364} width={130} height={7} rx={3} fill="#F2F2F0" opacity={0.85} />)}
      {/* a soft light behind the words */}
      <rect x={X} y={y0} width={470} height={284} fill="url(#ep12t-fade)" />
      <g transform={`translate(${rx} ${gy}) scale(${s})`}><MotoRider variant="r15" look={R15_GUY} frame={f} speed={42} headTilt={talk * (2.4 * Math.sin(f / 4.6) + 1.2 * Math.sin(f / 2.9))} /></g>
      {/* his voice */}
      <g fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" transform={`translate(${rx + (262 * s) / 2.12} ${gy - (252 * s) / 2.12})`}>
        {[0, 1, 2].map((i) => {
          const a = talk * Math.max(0, Math.sin(f / 3.4 - i * 0.9)) ;
          return <path key={i} d={`M ${i * 17} ${-12 - i * 9} Q ${12 + i * 21} 0 ${i * 17} ${12 + i * 9}`} opacity={talk * (0.35 + 0.65 * a)} />;
        })}
      </g>
    </g>
  );
};

export const ThreeScene: React.FC = () => {
  const f = useCurrentFrame();
  const dark = ramp(f, RISE, RISE + 9);
  const lit = [ramp(f, BUY - 2, BUY + 3) * (1 - dark), ramp(f, MOUNT - 4, MOUNT + 1) * (1 - dark), ramp(f, USE - 3, USE + 2)];
  const pulse = Math.sin(ramp(f, THIRD, THIRD + 16, (t) => t) * Math.PI);
  const rise = ramp(f, RISE, RISE + 14, EASE.out);
  const toShrug = ramp(f, SHRUG, SHRUG + 11, EASE.inOut), toPoint = ramp(f, POINT, POINT + 17, SOFT);
  const pointing = f >= POINT;
  const num = NUM.map((a, i) => ramp(f, a, a + 5) * (i < 2 ? 1 - dark * 0.75 : 1));
  return (
    <AbsoluteFill style={{background: '#1B1B1E'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <defs>
          <linearGradient id="ep12t-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A2A2E" /><stop offset="1" stopColor="#131315" /></linearGradient>
          <clipPath id="ep12t-wall"><rect x={0} y={0} width={1080} height={P[2].y + 30} /></clipPath>
        </defs>
        <rect width={1080} height={1920} fill="url(#ep12t-bg)" />
        <Panel i={0} word="BUY" lit={lit[0]} num={num[0]} dim={dark} bg={C4.paper}><Parcel f={f} /></Panel>
        <Panel i={1} word="MOUNT" lit={lit[1]} num={num[1]} dim={dark} bg={C4.paper}><Mount f={f} /></Panel>
        {rise > 0 && (
          <g clipPath="url(#ep12t-wall)">
            <g transform={`translate(752 ${lerp(1760, 1312, rise).toFixed(1)}) scale(4.65)`}>
              <RiderFront
                look={CLASSIC_GUY} frame={f} contactShadow={false} mood="deadpan"
                poseFrom={pointing ? 'shrug' : 'idle'} pose={pointing ? 'idle' : 'shrug'} poseMix={pointing ? toPoint : toShrug}
                reach={{a: {to: [-48, -100], k: toPoint, hand: 'point', habs: 0, hs: 1.12, z: 2}}}
                headTurn={lerp(-0.12, -0.34, toPoint)} headTilt={2 * Math.sin((f - RISE) / 9)} headPitch={lerp(0, 0.45, toPoint)}
              />
            </g>
          </g>
        )}
        <Panel i={2} word="USE" lit={lit[2]} num={num[2]} dim={0} pulse={pulse} bg="#BFE0F2"><Ride f={f} /></Panel>
      </svg>
    </AbsoluteFill>
  );
};
