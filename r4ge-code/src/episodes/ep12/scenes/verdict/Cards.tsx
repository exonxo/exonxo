import React from 'react';
import {AbsoluteFill, interpolateColors} from 'remotion';
import {C4, Header, Stage, T} from '../../../../components/edu4/kit';
import {slam} from '../../../../components/hud/ep03/common';
import {EASE, ramp} from '../../../../lib/anim';
import {CLASS, type ClassKey} from '../../kit/classes';
import {EarphoneArt} from '../States';
import {Mount, Parcel, Ride, W, X} from '../Three';
import {CUT, w} from './timing';

/**
 * Scene 9, first half.
 *   1  THE VERDICT: the three panels of scene 4 come back, finished, and each gets its answer as a stamp on its word.
 *      Never "allowed": finding no ban is not permission.
 *   2  WHY NOT EARPHONES?: the same ear twice. Above, an earphone goes into the canal and fills it; below, the thin
 *      speaker in the helmet's padding stays beside the ear, and the sound of traffic reaches it.
 */
const INK = C4.ink;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const F = {
  buy: w('v2_answer', 'BUYING'),
  ban: w('v2_answer', 'BAN'),
  mount: w('v2_answer', 'MOUNTING'),
  rule: w('v2_answer', 'RULE'),
  use: w('v2_answer', 'USING'),
  grey: w('v2_answer', 'GREY'),
  risk: w('v2_answer', 'AREA') + 1, // four words need 1.8 s: the plate opens on "area", the marker follows the voice
  said: ['AT', 'YOUR', 'OWN', 'RISK'].map((x) => w('v2_answer', x)),
  plug: w('v3_earphones', 'PLUG'),
  inEar: w('v3_earphones', 'YOUR'),
  banned: w('v3_earphones', 'BANNED'),
  helmet: w('v3_earphones', 'HELMET') - 12, // in the pause after "here"
  outside: w('v3_earphones', 'SIT') - 18, // "outside your ear" needs 1.5 s before the cut
  sit: w('v3_earphones', 'SIT'),
  wave: w('v3_earphones', 'OUTSIDE'),
};

/** Sounds this half asks for, LOCAL frames; `kind` is mapped to a file in ../../sound.ts. */
export const CARD_CUES: {at: number; kind: string}[] = [
  {at: F.ban, kind: 'stamp'},
  {at: F.rule, kind: 'stamp'},
  {at: F.grey, kind: 'stamp'},
  {at: F.said[0], kind: 'marker'},
  {at: CUT.ears, kind: 'page'},
  {at: F.plug + 5, kind: 'click'},
  {at: F.banned, kind: 'stamp'},
  {at: F.helmet, kind: 'whoosh'},
  {at: F.outside, kind: 'tick'},
  {at: F.wave - 8, kind: 'horn'},
];

/** A stamp in a class colour; it is down on the frame `at`. One or two rows. */
const Stamp: React.FC<{f: number; at: number; x: number; y: number; w: number; h: number; rows: string[]; size: number; c: ClassKey; rc: string; rot?: number}> = ({f, at, x, y, w: bw, h, rows, size, c, rc, rot = -1.6}) => {
  const t = f - at + 4;
  if (t < 0) return null;
  const pitch = size * 1.02;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${slam(t, 1.3, 4).toFixed(3)})`} opacity={Math.min(1, 0.4 + t / 4)}>
      <rect x={-bw / 2 + 5} y={-h / 2 + 7} width={bw} height={h} rx={14} fill={INK} opacity={0.3} />
      <rect x={-bw / 2} y={-h / 2} width={bw} height={h} rx={14} fill={CLASS[c].color} stroke={INK} strokeWidth={6} />
      <rect x={-bw / 2 + 11} y={-h / 2 + 11} width={bw - 22} height={h - 22} rx={8} fill="none" stroke={CLASS[c].ink} strokeWidth={3} opacity={0.75} />
      {rows.map((r, i) => <T key={r} x={0} y={size * 0.35 + (i - (rows.length - 1) / 2) * pitch} t={r} size={size} face="head" fill={CLASS[c].ink} maxW={bw - 52} rc={`${rc}${i}`} />)}
    </g>
  );
};

// ───────────────────────── 1 the three answers ─────────────────────────
const P = [{y: 376, h: 280}, {y: 672, h: 280}, {y: 968, h: 322}] as const;
/** scene 4's own frame at which everything in its pictures is done */
const DONE = 200;
const Question: React.FC<{f: number; i: 0 | 1 | 2; word: string; on: number; down: number; c: ClassKey; bg: string; picture: React.ReactNode; children: React.ReactNode}> = ({f, i, word, on, down, c, bg, picture, children}) => {
  const {y, h} = P[i];
  const lit = ramp(f, on - 3, on + 2);
  const hit = ramp(f, down, down + 4);
  const jolt = f >= down ? 5 * Math.exp(-(f - down) / 3) : 0;
  return (
    <g transform={`translate(0 ${jolt.toFixed(2)})`}>
      <clipPath id={`ve-p${i}`}><rect x={X} y={y} width={W} height={h} rx={24} /></clipPath>
      <g clipPath={`url(#ve-p${i})`}>
        <rect x={X} y={y} width={W} height={h} fill={bg} />
        {picture}
        <T x={X + 90} y={y + 68} t={word} size={62} face="head" anchor="start" fill={INK} rc={`ve-w${i}`} />
        <rect x={X} y={y} width={W} height={h} fill="#141416" opacity={0.76 * (1 - lit)} />
        <T x={X + 26} y={y + 68} t={String(i + 1)} size={66} face="head" anchor="start" fill={C4.red} rc={`ve-n${i}`} />
      </g>
      <rect x={X} y={y} width={W} height={h} rx={24} fill="none" stroke={interpolateColors(hit, [0, 1], [lit > 0.5 ? '#FFFFFF' : '#3D3F46', CLASS[c].color])} strokeWidth={6 + 3 * hit} />
      {children}
    </g>
  );
};

const Answers: React.FC<{f: number}> = ({f}) => {
  const plate = ramp(f, F.risk, F.risk + 6, EASE.out);
  const mark = ramp(f, F.said[0], F.said[3] + 8, (t) => t);
  const r = P[2].y;
  return (
    <AbsoluteFill style={{background: '#1B1B1E'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <defs><linearGradient id="ve-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A2A2E" /><stop offset="1" stopColor="#131315" /></linearGradient></defs>
        <rect width={1080} height={1920} fill="url(#ve-bg)" />
        <Header f={f} at={-20} t="THE VERDICT" y={326} size={84} fill="#FFFFFF" rc="ve-h1" />
        <Question f={f} i={0} word="BUY" on={F.buy} down={F.ban} c="green" bg={C4.paper} picture={<Parcel f={f + DONE} x={804} y={P[0].y + P[0].h - 16} s={0.72} />}>
          <Stamp f={f} at={F.ban} x={352} y={P[0].y + 174} w={520} h={172} rows={['NO BAN', 'FOUND']} size={76} c="green" rc="ve-a0" />
        </Question>
        <Question f={f} i={1} word="MOUNT" on={F.mount} down={F.rule} c="grey" bg={C4.paper} picture={<g transform={`translate(0 ${P[1].y + P[1].h - 890})`}><Mount f={f + DONE} x={816} s={0.86} /></g>}>
          <Stamp f={f} at={F.rule} x={352} y={P[1].y + 174} w={520} h={172} rows={['NO RULE', 'FOUND']} size={76} c="grey" rc="ve-a1" />
        </Question>
        <Question f={f} i={2} word="USE" on={F.use} down={F.grey} c="amber" bg="#BFE0F2" picture={<Ride f={f + DONE} x={692} s={1.8} />}>
          {/* the second line comes out from under the stamp */}
          {plate > 0 && (
            <g transform={`translate(0 ${(-(1 - plate) * 74).toFixed(1)})`}>
              <rect x={100} y={r + 180} width={504} height={104} rx={12} fill={INK} stroke={CLASS.amber.color} strokeWidth={5} />
              <T x={352} y={r + 262} t="AT YOUR OWN RISK" size={40} face="head" fill="#FFFFFF" maxW={470} rc="ve-risk" />
              <rect x={118} y={r + 270} width={468 * mark} height={6} fill={CLASS.amber.color} />
            </g>
          )}
          <Stamp f={f} at={F.grey} x={352} y={r + 148} w={520} h={122} rows={['UNCLEAR']} size={76} c="amber" rc="ve-a2" />
        </Question>
      </svg>
    </AbsoluteFill>
  );
};

// ───────────────────────── 2 the ear, twice ─────────────────────────
const SKIN = '#C98D5E', LIT = '#E0AB7E', SHADE = '#A3683F', LINE = '#56291A', FLESH = '#EFCDB0';
const TILT = -14, RAD = (TILT * Math.PI) / 180;
/** The outer ear, and the canal behind it cut open. Origin = the mouth of the canal; the canal runs up to the right. */
const EarArt: React.FC<{glow?: number}> = ({glow = 0}) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M 48 -118 C 32 -166 -20 -192 -72 -184 C -135 -174 -172 -118 -168 -52 C -165 2 -140 38 -122 72 C -108 98 -112 128 -84 146 C -54 164 -14 148 -4 112 C 2 92 22 86 48 84 Z" fill={SKIN} stroke={INK} strokeWidth={7} />
    {/* the head, cut: its skin, and a plain cut face */}
    <path d="M 26 -330 C 46 -200 46 -140 34 -60 L 34 60 C 46 120 44 220 30 330 L 186 330 C 172 250 202 190 188 110 C 176 40 204 -20 190 -90 C 178 -160 200 -230 186 -330 Z" fill={FLESH} />
    {/* the bone above and below the canal */}
    <g fill="#FBF1DE" stroke="#C99A72" strokeWidth={4}>
      <path d="M 76 -340 V -96 C 76 -80 84 -74 98 -78 L 156 -92 C 166 -95 170 -102 168 -112 C 160 -160 176 -230 166 -340 Z" />
      <path d="M 76 340 V 58 C 76 46 82 40 94 37 L 150 24 C 160 22 165 27 167 36 C 178 90 154 130 164 180 C 172 230 158 280 164 340 Z" />
    </g>
    <g fill="#E9D3B2">{[[98, -110], [132, -122], [110, -146], [146, -160], [94, -178], [124, -192], [104, 66], [138, 52], [118, 92], [148, 100], [98, 118], [134, 136], [108, 160]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={i % 3 ? 5 : 7} ry={i % 2 ? 4 : 5.5} />)}</g>
    <path d="M 26 -330 C 46 -200 46 -140 34 -60 L 34 60 C 46 120 44 220 30 330" fill="none" stroke={INK} strokeWidth={24} />
    <path d="M 26 -330 C 46 -200 46 -140 34 -60 L 34 60 C 46 120 44 220 30 330" fill="none" stroke={SKIN} strokeWidth={12} />
    <path d="M 186 -330 C 200 -230 178 -160 190 -90 C 204 -20 176 40 188 110 C 202 190 172 250 186 330" fill="none" stroke={INK} strokeWidth={5} />
    {/* the folds */}
    <path d="M 22 -112 C 4 -150 -36 -164 -72 -156 C -118 -146 -144 -100 -140 -48 C -137 -10 -122 14 -106 44" fill="none" stroke={LINE} strokeWidth={8} opacity={0.85} />
    <path d="M -58 -172 C -116 -168 -158 -122 -156 -62" fill="none" stroke={LIT} strokeWidth={8} />
    <path d="M -92 108 C -88 126 -70 136 -50 132" fill="none" stroke={LIT} strokeWidth={8} />
    <path d="M -22 -118 C -76 -120 -112 -76 -106 -26 C -100 24 -84 62 -48 86" fill="none" stroke={SHADE} strokeWidth={13} />
    <path d="M 30 -66 C -10 -92 -72 -76 -80 -22 C -86 26 -62 68 -18 76 C 6 80 24 66 32 52 Z" fill={SHADE} stroke={LINE} strokeWidth={5} />
    {/* the canal */}
    <g transform={`rotate(${TILT})`}>
      <path d="M -30 -58 C -6 -46 14 -42 40 -41 L 150 -34 L 150 34 L 40 41 C 14 42 -6 48 -30 60 C -46 26 -46 -26 -30 -58 Z" fill="#5A2E20" />
      <path d="M -32 30 C -6 24 14 20 40 20 L 150 16 L 150 34 L 40 41 C 14 42 -6 48 -30 60 Z" fill="#7C4531" />
      <path d="M 147 -40 C 168 -16 168 16 147 40 C 156 14 156 -14 147 -40 Z" fill="#F7EBDD" stroke={INK} strokeWidth={6} />
      <path d="M -30 -58 C -6 -46 14 -42 40 -41 L 148 -34 M -30 60 C -6 48 14 42 40 41 L 148 34" fill="none" stroke={INK} strokeWidth={7} />
      {glow > 0 && <path d="M 40 -41 L 148 -34 M 40 41 L 148 34" fill="none" stroke={C4.red} strokeWidth={8} opacity={glow} />}
    </g>
  </g>
);

const A = {y: 376, h: 398}, BB = {y: 790, h: 398};
/** the ear's place in both panels (panel x is X), and its size */
const EAR = {x: 362, y: 210, s: 0.95};
const TX = 566, TW = 344;
const Card: React.FC<{y: number; h: number; id: string; children: React.ReactNode; over?: React.ReactNode}> = ({y, h, id, children, over}) => (
  <g transform={`translate(${X} ${y})`}>
    <clipPath id={id}><rect x={3} y={3} width={W - 6} height={h - 6} rx={21} /></clipPath>
    <rect x={6} y={10} width={W} height={h} rx={24} fill={INK} opacity={0.2} />
    <rect width={W} height={h} rx={24} fill="#FFFFFF" />
    <g clipPath={`url(#${id})`}>{children}</g>
    <rect width={W} height={h} rx={24} fill="none" stroke={INK} strokeWidth={6} />
    {over}
  </g>
);

const InEar: React.FC<{f: number}> = ({f}) => {
  const t0 = CUT.ears;
  const come = ramp(f, t0, t0 + 22, EASE.out), wait = ramp(f, t0 + 16, F.plug - 3, (t) => t), push = ramp(f, F.plug - 3, F.plug + 6, EASE.inOut);
  const land = F.plug + 5;
  const at = lerp(lerp(lerp(-430, -236, come), -214, wait), -24, push) + (f >= land ? 7 * Math.exp(-(f - land) / 3) * Math.sin((f - land) / 1.5) : 0);
  const hit = ramp(f, land, land + 12, EASE.out);
  return (
    <Card y={A.y} h={A.h} id="ve-ca" over={
      <g>
        <T x={TX} y={82} t="EARPHONE" size={46} face="head" anchor="start" maxW={TW} rc="ve-e0" />
        <T x={TX} y={144} t="IN YOUR EAR" size={48} anchor="start" maxW={TW} k={ramp(f, F.inEar, F.inEar + 6, EASE.out)} rc="ve-e1" />
        <Stamp f={f} at={F.banned} x={TX + TW / 2} y={232} w={TW} h={104} rows={['BANNED']} size={56} c="red" rot={-2} rc="ve-e2" />
        <T x={TX} y={334} t="WEST BENGAL," size={40} anchor="start" k={ramp(f, F.banned + 2, F.banned + 8, EASE.out)} rc="ve-e3" />
        <T x={TX} y={378} t="BIHAR" size={40} anchor="start" k={ramp(f, F.banned + 2, F.banned + 8, EASE.out)} rc="ve-e4" />
      </g>
    }>
      <g transform={`translate(${EAR.x} ${EAR.y}) scale(${EAR.s})`}>
        <EarArt glow={ramp(f, land - 1, land + 2)} />
        <g transform={`translate(${(Math.cos(RAD) * at).toFixed(1)} ${(Math.sin(RAD) * at).toFixed(1)}) scale(0.74)`}><EarphoneArt /></g>
        {hit > 0 && hit < 1 && (
          <g transform={`rotate(${TILT})`} stroke={C4.red} strokeWidth={8} strokeLinecap="round" opacity={1 - hit ** 3}>
            {[[24, -1, -10], [58, -1, 0], [92, -1, 10], [24, 1, -10], [58, 1, 0], [92, 1, 10]].map(([x, s, d]) => <path key={`${x}${s}`} d={`M ${x + d * hit} ${s * (56 + 10 * hit)} L ${x + d * (hit + 0.8)} ${s * (74 + 14 * hit)}`} />)}
          </g>
        )}
      </g>
    </Card>
  );
};

/**
 * The helmet's side, cut open round the ear: shell, thick foam, a thin dark lining with a hollow for the ear, and in it the
 * thin round speaker. It is drawn behind the ear and closes on the head above it, so that it cannot be taken for a headphone. Panel units.
 */
const HOLLOW = 'C 143 206 142 152 156 108 C 176 56 224 22 300 10 C 340 4 376 -2 404 -24';
const HelmetWall: React.FC = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <pattern id="ve-foam" width="13" height="13" patternUnits="userSpaceOnUse"><rect width="13" height="13" fill="#E9E2D2" /><circle cx="3.5" cy="3.5" r="2" fill="#CFC6B2" /><circle cx="10" cy="9.5" r="1.7" fill="#D6CEBB" /></pattern>
      <pattern id="ve-mesh" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#23262B" /><circle cx="4" cy="4" r="2.2" fill="#8A929D" /></pattern>
    </defs>
    <path d={`M 66 -24 C 24 56 8 140 13 222 C 16 266 28 292 56 292 H 108 C 136 292 148 276 146 250 ${HOLLOW} Z`} fill="#59606A" stroke={INK} strokeWidth={7} />
    <path d="M 66 -24 C 24 56 8 140 13 222 C 16 264 26 288 54 291 C 48 262 46 236 46 214 C 44 140 58 56 106 -24 Z" fill="#8E949C" />
    <path d="M 60 24 C 34 84 23 150 25 212" fill="none" stroke="#D5D9DE" strokeWidth={6} />
    <path d="M 106 -24 C 58 56 42 150 49 262 H 130 C 126 206 126 152 141 104 C 162 46 214 8 296 -5 C 334 -11 356 -18 368 -24 Z" fill="url(#ve-foam)" stroke={INK} strokeWidth={4} />
    <path d="M 58 277 H 122" fill="none" stroke="#7D848E" strokeWidth={5} />
    {/* its pocket, the flat cable, and the speaker: a thin disc seen nearly from its edge */}
    <ellipse cx={116} cy={200} rx={18} ry={62} fill="#23262B" stroke={INK} strokeWidth={4} />
    <path d="M 118 250 C 118 266 108 272 96 291" fill="none" stroke="#C9CDD2" strokeWidth={5} />
    <path d="M 114 150 H 129 C 139 150 147 172 147 200 C 147 228 139 250 129 250 H 114 C 104 250 98 228 98 200 C 98 172 104 150 114 150 Z" fill="#C3C8CE" stroke={INK} strokeWidth={5} />
    <ellipse cx={132} cy={200} rx={17} ry={51} fill="#23262B" stroke={INK} strokeWidth={5} />
    <ellipse cx={133} cy={200} rx={11} ry={40} fill="url(#ve-mesh)" />
  </g>
);

/** A small plain car from the front. About 116 wide, wheels on y 0. */
const Car: React.FC = () => (
  <g stroke={INK} strokeWidth={5} strokeLinejoin="round">
    <path d="M -50 -14 H -28 V 0 H -50 Z M 28 -14 H 50 V 0 H 28 Z" fill="#2A2C31" />
    <path d="M -36 -44 L -26 -70 C -24 -75 -20 -77 -15 -77 H 15 C 20 -77 24 -75 26 -70 L 36 -44 Z" fill="#A9CFEA" />
    <path d="M -56 -12 V -32 C -56 -40 -50 -45 -42 -45 H 42 C 50 -45 56 -40 56 -32 V -12 Z" fill="#F2F2F0" />
    <path d="M -20 -26 H 20" stroke="#6B7280" strokeWidth={7} strokeLinecap="round" />
    <circle cx={-39} cy={-28} r={8} fill="#FFE08A" strokeWidth={4} /><circle cx={39} cy={-28} r={8} fill="#FFE08A" strokeWidth={4} />
  </g>
);

// the way of the traffic sound: from the car, under the helmet's rim, into the canal (panel units)
const WAY = [[118, 340], [206, 300], [282, 232], [362, 210]] as const;
const WAY_L = 280, CANAL_L = 128;
const onWay = (s: number): [number, number, number] => {
  if (s >= WAY_L) { const d = s - WAY_L; return [EAR.x + Math.cos(RAD) * d, EAR.y + Math.sin(RAD) * d, TILT]; }
  const t = s / WAY_L, u = 1 - t;
  const q = [0, 1].map((i) => u ** 3 * WAY[0][i] + 3 * u * u * t * WAY[1][i] + 3 * u * t * t * WAY[2][i] + t ** 3 * WAY[3][i]);
  const d = [0, 1].map((i) => u * u * (WAY[1][i] - WAY[0][i]) + 2 * u * t * (WAY[2][i] - WAY[1][i]) + t * t * (WAY[3][i] - WAY[2][i]));
  return [q[0], q[1], (Math.atan2(d[1], d[0]) * 180) / Math.PI];
};
const Wave: React.FC<{f: number}> = ({f}) => {
  const from = F.wave - 11;
  return (
    <g fill="none" strokeLinecap="round">
      {Array.from({length: 13}, (_, i) => {
        const s = 14 + (f - from - i * 3) * 22;
        if (f < from + i * 3 || s > WAY_L + CANAL_L) return null;
        const [x, y, a] = onWay(s);
        const h = s < WAY_L ? lerp(16, 36, Math.min(1, s / 130)) - 14 * ramp(s, 200, WAY_L) : 22;
        const d = `M 0 ${-h} Q ${h * 0.62} 0 0 ${h}`;
        const o = 1 - ramp(s, WAY_L + CANAL_L - 30, WAY_L + CANAL_L);
        return <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})`} opacity={o}><path d={d} stroke="#FFFFFF" strokeWidth={17} /><path d={d} stroke="#1E7FCB" strokeWidth={9} /></g>;
      })}
    </g>
  );
};

const Beside: React.FC<{f: number}> = ({f}) => {
  const on = ramp(f, F.helmet, F.helmet + 6);
  const drop = ramp(f, F.helmet + 1, F.helmet + 16, EASE.out);
  const drawer = ramp(f, F.helmet + 2, F.helmet + 10, EASE.out);
  const gap = ramp(f, F.sit, F.sit + 7, EASE.out);
  const car = ramp(f, F.sit - 10, F.sit + 3, EASE.out);
  const say = ramp(f, F.outside, F.outside + 7, EASE.out);
  return (
    <g>
      {/* what the speaker is good for: a drawer under the panel */}
      <g transform={`translate(0 ${(-(1 - drawer) * 104).toFixed(1)})`}>
        <rect x={X} y={BB.y + BB.h - 60} width={W} height={160} rx={24} fill={INK} />
        <g transform={`translate(${X + 70} ${BB.y + BB.h + 48})`}>
          <path d="M -30 -30 H 30 C 38 -30 42 -26 42 -18 V 10 C 42 18 38 22 30 22 H -8 L -26 38 L -24 22 H -30 C -38 22 -42 18 -42 10 V -18 C -42 -26 -38 -30 -30 -30 Z" fill="#FFFFFF" />
          {[-19, 0, 19].map((x) => <circle key={x} cx={x} cy={-4} r={5.5} fill={INK} />)}
        </g>
        <T x={X + 134} y={BB.y + BB.h + 63} t="YOUR GROUP CAN WARN YOU" size={48} anchor="start" fill="#FFFFFF" maxW={778} rc="ve-group" />
      </g>
      <Card y={BB.y} h={BB.h} id="ve-cb" over={
        <g>
          {on < 1 && <rect x={3} y={3} width={W - 6} height={BB.h - 6} rx={21} fill={C4.paper} opacity={0.72 * (1 - on)} />}
          <T x={TX} y={80} t="HELMET" size={52} face="head" anchor="start" fill={interpolateColors(on, [0, 1], ['#77736C', INK])} maxW={TW} rc="ve-s0" />
          <T x={TX} y={138} t="SPEAKER" size={52} face="head" anchor="start" fill={interpolateColors(on, [0, 1], ['#77736C', INK])} maxW={TW} rc="ve-s1" />
          <T x={TX} y={210} t="OUTSIDE" size={48} anchor="start" k={say} rc="ve-s2" />
          <T x={TX} y={264} t="YOUR EAR" size={48} anchor="start" k={say} rc="ve-s3" />
          <Stamp f={f} at={F.helmet + 6} x={TX + 130} y={332} w={260} h={76} rows={['UNCLEAR']} size={34} c="amber" rot={-2} rc="ve-s4" />
        </g>
      }>
        <g transform={`translate(0 ${(-(1 - drop) * 330).toFixed(1)})`}><HelmetWall /></g>
        <g transform={`translate(${EAR.x} ${EAR.y}) scale(${EAR.s})`}><EarArt /></g>
        {/* the clear space between the two */}
        {gap > 0 && (
          <g transform={`translate(177 200) scale(${gap.toFixed(3)} 1)`} opacity={Math.min(1, gap * 2)}>
            <path d="M -22 0 L -7 -12 V -4 H 7 V -12 L 22 0 L 7 12 V 4 H -7 V 12 Z" fill={INK} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
          </g>
        )}
        {car > 0 && <g transform={`translate(${lerp(-90, 74, car).toFixed(1)} ${BB.h - 13}) scale(0.86)`}><Car /></g>}
        <Wave f={f} />
      </Card>
    </g>
  );
};

const Ears: React.FC<{f: number}> = ({f}) => (
  <Stage roadY={1312}>
    <Header f={f} at={CUT.ears - 4} t="WHY NOT EARPHONES?" y={326} size={57} rc="ve-h2" />
    <InEar f={f} />
    <Beside f={f} />
  </Stage>
);

export const VerdictCards: React.FC<{f: number}> = ({f}) => (f < CUT.ears ? <Answers f={f} /> : <Ears f={f} />);
