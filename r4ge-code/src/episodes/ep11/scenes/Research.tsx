import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C4, Pill, Stage, T, faceWidth, pk} from '../../../components/edu4/kit';
import {EASE, ramp} from '../../../lib/anim';
import {CLUTCH_BLUE, MythHead, Note} from '../kit';
import {bt, useSF, w, type Cue} from './common';

/**
 * Scene 4, "research": myths 03 and 04 against the one set of measurements found.
 *   A  the paper's page 9 (a local, git-ignored image), its heading and Table 1
 *   B  the three published averages on a test track seen from above, drawn to one metre scale
 *   C  the limits of the study, as a list, with the track still on screen
 * Every number is the paper's own (Table 1, "100 km/h to 0"); nothing is rounded and nothing is derived.
 */
const S = 'research' as const;
const c06 = bt(S, 'c06_study');
const c07 = bt(S, 'c07_result');
const c08 = bt(S, 'c08_limits');
const track = bt(S, 'track');
const SOURCE = 'PROMOCYCLE FOUNDATION, PUBLISHED 2004 · HOSTED BY MSF';

// ---------- the published averages (Table 1, column "100 km/h to 0") ----------
type Lane = {label: string; n: number; d: number; fig: string; color: string};
const LANES: Lane[] = [
  {label: 'WITH DOWNSHIFTING', n: 31, d: 43.17, fig: '43.17 m', color: C4.amber},
  {label: 'CLUTCH OUT', n: 35, d: 41.51, fig: '41.51 m', color: '#FFFFFF'},
  {label: 'CLUTCH IN', n: 11, d: 39.95, fig: '39.95 m', color: CLUTCH_BLUE},
];

const V = 100 / 3.6 / 30; // 100 km/h in metres per frame (the film runs at 30 frames a second)

// ---------- timing (local frames) ----------
const F = {
  myth3: 2,
  myth4: 14,
  pageIn: 34,
  source: w(S, 'c06_study', 'QUEBEC') - 4,
  push1: w(S, 'c06_study', 'RESEARCH') + 6, // to the heading and the table together
  head: w(S, 'c06_study', 'RAN'),
  n77: w(S, 'c06_study', '77'),
  push2: w(S, 'c06_study', 'HARD') + 16, // to Table 1
  kmh: w(S, 'c06_study', '100'),
  riders: w(S, 'c06_study', 'TWO'),
  moto: w(S, 'c06_study', 'ONE') - 3,
  pageOut: track.from - 12, // the page has done its work once the cells are boxed; the chips stay for "two riders, one motorcycle"
  trackIn: track.from - 6, // the empty track; no bike is seen before the line "…one motorcycle" has ended
  chipsOut: w(S, 'c06_study', 'ONE') + 41,
  cross: track.from + 8, // the three front tyres are on the start line
  shortest: w(S, 'c07_result', 'SHORTEST'),
  result: w(S, 'c07_result', '39.95'),
  zoom: w(S, 'c07_result', 'METRES'),
  longest: w(S, 'c07_result', 'LONGEST'),
  strike3: c07.end + 4,
  strike4: c07.end + 18,
  mythOut: c08.from - 6,
  up: c08.from, // the track moves up, the limits build under it
  l11: w(S, 'c08_limits', 'ELEVEN'),
  lRiders: w(S, 'c08_limits', 'STOPS') + 22,
  lAbs: w(S, 'c08_limits', 'PULLED') + 12,
  l2003: w(S, 'c08_limits', 'AND') + 12,
  lMargin: w(S, 'c08_limits', 'NO'),
  evidence: w(S, 'c08_limits', 'EVIDENCE'),
  notA: w(S, 'c08_limits', 'NOT'),
  closing: w(S, 'c08_limits', 'FOR') + 2,
};

/** The frame each lane's bike comes to rest: it crosses the line at 100 km/h and brakes steadily to its published distance, in real time. */
const STOP_F = LANES.map((l) => F.cross + (2 * l.d) / V);
/** SHORTEST AVERAGE lands when the clutch-in bike is at rest (that is inside the spoken word), never before. */
const TAG_SHORT = Math.max(F.shortest, Math.ceil(STOP_F[2]));
/** Each figure appears once its bike has stopped: 39.95 on the spoken number, the other two after it, one at a time. */
const FIG_F = [Math.max(F.result + 32, Math.ceil(STOP_F[0])), Math.max(F.result + 18, Math.ceil(STOP_F[1])), Math.max(F.result, Math.ceil(STOP_F[2]))];

export const CUES_RESEARCH: Cue[] = [
  {at: F.pageIn, kind: 'page'},
  {at: F.source, kind: 'tick'},
  {at: F.push1, kind: 'whoosh'},
  {at: F.n77, kind: 'tick'},
  {at: F.push2, kind: 'whoosh'},
  {at: F.kmh, kind: 'tick'},
  {at: F.riders, kind: 'tick'},
  {at: F.moto, kind: 'tick'},
  {at: F.pageOut, kind: 'whoosh'},
  {at: F.cross - 12, kind: 'roll'},
  {at: F.cross, kind: 'brake'},
  {at: TAG_SHORT, kind: 'tick'},
  {at: FIG_F[2], kind: 'bass'},
  {at: FIG_F[1], kind: 'tick'},
  {at: FIG_F[0], kind: 'tick'},
  {at: F.zoom, kind: 'tick'},
  {at: F.longest, kind: 'tick'},
  {at: F.strike3, kind: 'strike'},
  {at: F.strike4, kind: 'strike'},
  {at: F.up, kind: 'whoosh'},
  {at: F.l11, kind: 'tick'},
  {at: F.lRiders, kind: 'tick'},
  {at: F.lAbs, kind: 'tick'},
  {at: F.l2003, kind: 'tick'},
  {at: F.lMargin, kind: 'tick'},
  {at: F.evidence, kind: 'tick'},
  {at: F.closing, kind: 'tick'},
];

const mixN = (a: number, b: number, k: number) => a + (b - a) * k;

// =====================================================================================================
// A. The paper
// =====================================================================================================
const PAGE = {w: 1701, h: 1610};
const WIN = {top: 686, h: 514}; // the strip of the frame the page lives in (full width)
/** Camera stops: scale, and the page point that sits in the middle of the strip. */
const STOPS = [
  {s: 0.3, cx: 850, cy: 805}, // the whole sheet
  {s: 0.555, cx: 850, cy: 567}, // heading, the "77 tests" sentence and Table 1
  {s: 0.8, cx: 615.4, cy: 906}, // Table 1 from its left border (x 84) to the end of the 100 km/h columns (x 996): inside the safe type area
];

/** A marker stroke over a region of the page (page pixels), wiped from the left, with an ink outline. */
const Mark: React.FC<{x: number; y: number; w: number; h: number; k: number; lw: number; outline?: boolean}> = ({x, y, w: ww, h, k, lw, outline = true}) =>
  k <= 0 ? null : (
    <g>
      <rect x={x} y={y} width={ww * k} height={h} fill={C4.amber} opacity={0.42} style={{mixBlendMode: 'multiply'}} />
      {outline ? <rect x={x - lw / 2} y={y - lw / 2} width={ww * k + lw} height={h + lw} rx={lw} fill="none" stroke={C4.ink} strokeWidth={lw} /> : null}
    </g>
  );

const Paper: React.FC<{f: number}> = ({f}) => {
  if (f < F.pageIn || f > F.pageOut + 14) return null;
  const k1 = ramp(f, F.push1, F.push1 + 22, EASE.inOut);
  const k2 = ramp(f, F.push2, F.push2 + 24, EASE.inOut);
  const a = STOPS[0];
  const b = STOPS[1];
  const c = STOPS[2];
  const s = mixN(mixN(a.s, b.s, k1), c.s, k2);
  const cx = mixN(mixN(a.cx, b.cx, k1), c.cx, k2);
  const cy = mixN(mixN(a.cy, b.cy, k1), c.cy, k2);
  const kin = ramp(f, F.pageIn, F.pageIn + 16, EASE.out);
  const kout = ramp(f, F.pageOut, F.pageOut + 12, EASE.in);
  const slide = (1 - kin) * 1150 - kout * 1250;
  const rot = (1 - kin) * 2.5;
  const lw = 5 / s;
  const r = (at: number, len = 8) => ramp(f, at, at + len, EASE.out);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, top: WIN.top, width: 1080, height: WIN.h, overflow: 'hidden'}}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: PAGE.w,
            height: PAGE.h,
            transformOrigin: '0 0',
            transform: `translate(${(540 - cx * s + slide).toFixed(2)}px, ${(WIN.h / 2 - cy * s).toFixed(2)}px) scale(${s.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`,
            background: '#FFFFFF',
            boxShadow: `0 ${(8 / s).toFixed(1)}px ${(26 / s).toFixed(1)}px rgba(22,21,22,0.38), 0 0 0 ${(2 / s).toFixed(1)}px rgba(22,21,22,0.5)`,
          }}
        >
          <Img src={staticFile('ep11-local/paper-p09.png')} style={{display: 'block', width: PAGE.w, height: PAGE.h}} />
          <svg viewBox={`0 0 ${PAGE.w} ${PAGE.h}`} width={PAGE.w} height={PAGE.h} style={{position: 'absolute', left: 0, top: 0}}>
            {/* the heading */}
            <Mark x={40} y={122} w={345} h={46} k={r(F.head)} lw={lw} />
            {/* "we recorded 77 tests with two different riders on the same motorcycle" */}
            <Mark x={1095} y={383} w={548} h={38} k={r(F.n77)} lw={lw} outline={false} />
            <Mark x={44} y={421} w={502} h={38} k={r(F.n77 + 8)} lw={lw} outline={false} />
            {/* N = 77 */}
            <Mark x={402} y={972} w={76} h={38} k={r(F.n77 + 4)} lw={lw} />
            {/* "100 km/h to 0" and its three distance cells */}
            <Mark x={717} y={759} w={465} h={40} k={r(F.kmh)} lw={lw} />
            <Mark x={717} y={850} w={231} h={36} k={r(F.kmh + 12)} lw={lw} />
            <Mark x={717} y={890} w={231} h={36} k={r(F.kmh + 20)} lw={lw} />
            <Mark x={717} y={931} w={231} h={36} k={r(F.kmh + 28)} lw={lw} />
          </svg>
        </div>
        {/* the strip's edges, once the page is larger than the strip */}
        <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 5, background: C4.ink, opacity: k1 * (1 - kout)}} />
        <div style={{position: 'absolute', left: 0, bottom: 0, width: 1080, height: 5, background: C4.ink, opacity: k1 * (1 - kout)}} />
      </div>
    </AbsoluteFill>
  );
};

/** The four facts the Captain says about the tests, as chips under the page. */
const Chips: React.FC<{f: number}> = ({f}) => {
  const out = 1 - ramp(f, F.chipsOut, F.chipsOut + 6, EASE.in);
  if (out <= 0) return null;
  const chips: [string, number][] = [['77 TESTS', F.n77], ['100 KM/H', F.kmh], ['TWO RIDERS', F.riders], ['ONE MOTORCYCLE', F.moto]];
  const size = 28;
  const ws = chips.map(([t]) => faceWidth(t, 'label', size) + size * 1.1);
  const gap = (936 - ws.reduce((p, q) => p + q, 0)) / 3;
  let x = 72;
  return (
    <g opacity={out}>
      {chips.map(([t, at], i) => {
        const cxp = x + ws[i] / 2;
        x += ws[i] + gap;
        return <Pill key={t} x={cxp} y={1250} t={t} size={size} k={pk(f, at, 8)} rc={`rs-chip${i}`} />;
      })}
    </g>
  );
};

// =====================================================================================================
// B. The track
// =====================================================================================================
const X0 = 150; // 0 m: the start line
const PX = 18; // pixels per metre
const mx = (m: number) => X0 + m * PX;
const TOP = 632; // top of the block in phase B
const LANE_Y = 100; // first lane's top, inside the block
const LANE_H = 92;
const RULER_Y = LANE_Y + LANE_H * 3;
/** Distance past the start line, in metres, `t` frames after crossing it: steady speed, then steady braking to a stop at `d`. */
const travel = (t: number, d: number) => {
  if (t <= 0) return V * t;
  const stop = (2 * d) / V;
  return t >= stop ? d : V * t - (V * t * t) / (2 * stop);
};

/** One motorcycle and rider from above, facing right; (0,0) is the front tyre's leading edge. No make, no marks. Drawn larger than the metre scale. */
const BikeTop: React.FC<{brake: boolean}> = ({brake}) => (
  <g stroke={C4.ink} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
    <rect x={-86} y={-6} width={26} height={12} rx={5} fill="#1B1C1F" />
    <rect x={-22} y={-5} width={22} height={10} rx={4.5} fill="#1B1C1F" />
    <path d="M -70 -7 L -40 -11 C -30 -12 -22 -8 -20 0 C -22 8 -30 12 -40 11 L -70 7 Z" fill={C4.steel} />
    <rect x={-74} y={-5} width={7} height={10} rx={2} fill={brake ? C4.red : '#7A2A22'} />
    <path d="M -25 -19 L -25 19" fill="none" strokeWidth={5} />
    <path d="M -44 -14 L -27 -17 M -44 14 L -27 17" fill="none" stroke="#2F3136" strokeWidth={7} />
    <ellipse cx={-48} cy={0} rx={9} ry={15} fill="#2F3136" />
    <circle cx={-40} cy={0} r={8.5} fill="#ECE8DF" />
    <path d="M -34 -5.5 C -32 -2 -32 2 -34 5.5" fill="none" strokeWidth={3.5} />
  </g>
);

const Track: React.FC<{f: number}> = ({f}) => {
  const kin = ramp(f, F.trackIn, F.trackIn + 12, EASE.out);
  if (kin <= 0) return null;
  const up = ramp(f, F.up, F.up + 16, EASE.inOut);
  const y0 = TOP - up * (TOP - 270);
  const dim = 1 - 0.12 * up;
  const zk = ramp(f, F.zoom, F.zoom + 10, EASE.out) * (1 - ramp(f, F.up - 8, F.up, EASE.in));
  const noteK = ramp(f, F.chipsOut + 6, F.chipsOut + 14, EASE.out) * (1 - ramp(f, F.up - 8, F.up, EASE.in));
  const ZX0 = 150;
  const ZPX = 135; // the enlargement: 38 m to 44 m over the same width as the whole scale
  const zx = (m: number) => ZX0 + (m - 38) * ZPX;
  const ZY = 474; // top of the enlarged strip, inside the block
  const ZR = 28;
  const lim11 = ramp(f, F.l11, F.l11 + 9, EASE.out);
  return (
    <g>
      <g opacity={kin * dim} transform={`translate(0 ${y0.toFixed(1)})`}>
        <Note x={540} y={20} t={SOURCE} size={26} rc="rs-src-b" tone="light" />
        <Note x={1008 - (faceWidth('VISUAL RECONSTRUCTION OF PUBLISHED AVERAGES', 'label', 26) + 31.2)} y={72} anchor="start" t="VISUAL RECONSTRUCTION OF PUBLISHED AVERAGES" size={26} rc="rs-recon" />
        <clipPath id="rs-track-clip"><rect x={75} y={LANE_Y} width={930} height={LANE_H * 3} /></clipPath>
        {/* the track */}
        <rect x={72} y={LANE_Y} width={936} height={LANE_H * 3} rx={10} fill={C4.road} stroke={C4.ink} strokeWidth={5} />
        {[1, 2].map((i) => <path key={i} d={`M 78 ${LANE_Y + LANE_H * i} H 1002`} stroke="#F2EFE4" strokeWidth={3} strokeDasharray="18 14" opacity={0.55} />)}
        {/* the start line and the speed the bikes cross it at */}
        <rect x={X0 - 4} y={LANE_Y + 3} width={8} height={LANE_H * 3 - 6} fill="#FFFFFF" />
        <path d={`M ${X0} ${LANE_Y} V 90`} stroke={C4.ink} strokeWidth={5} />
        <Pill x={150} y={72} t="100 km/h" size={26} bg="#FFFFFF" fg={C4.ink} rc="rs-kmh" />
        <rect x={150 - (faceWidth('100 km/h', 'label', 26) + 28.6) / 2} y={72 - 21} width={faceWidth('100 km/h', 'label', 26) + 28.6} height={42} rx={10} fill="none" stroke={C4.ink} strokeWidth={3} />
        {/* lanes */}
        {LANES.map((L, i) => {
          const ly = LANE_Y + LANE_H * i;
          const t = f - F.cross;
          const m = travel(t, L.d);
          const sf = STOP_F[i];
          const stopped = f >= sf;
          const markK = ramp(f, sf, sf + 5, EASE.out);
          const figK = ramp(f, FIG_F[i], FIG_F[i] + 7, EASE.out);
          const front = mx(m);
          const lab = `${L.label} · ${L.n} TESTS`;
          const tag = i === 2 ? ramp(f, TAG_SHORT, TAG_SHORT + 8, EASE.out) : i === 0 ? ramp(f, F.longest, F.longest + 8, EASE.out) : 0;
          const tagT = i === 2 ? 'SHORTEST AVERAGE' : 'LONGEST AVERAGE';
          const tagW = faceWidth(tagT, 'label', 26) + 28.6;
          return (
            <g key={L.label}>
              <rect x={86} y={ly + 9} width={12} height={22} rx={3} fill={L.color} stroke={C4.ink} strokeWidth={2} />
              <T x={166} y={ly + 30} t={lab} size={26} anchor="start" fill="#FFFFFF" rc={`rs-lane${i}`} />
              {i === 2 && lim11 > 0 ? (
                <rect x={166 + faceWidth('CLUTCH IN · ', 'label', 26) - 4} y={ly + 36} width={(faceWidth('11 TESTS', 'label', 26) + 8) * lim11} height={6} rx={3} fill={C4.amber} />
              ) : null}
              {tag > 0 ? <Pill x={996 - tagW / 2} y={ly + 24} t={tagT} size={26} bg="#FFFFFF" fg={C4.ink} k={tag} rc={`rs-tag${i}`} /> : null}
              {/* the stop mark and its figure */}
              {stopped ? <rect x={front - 2.5} y={ly + 48} width={5} height={LANE_H - 52} fill={L.color} opacity={markK} /> : null}
              <T x={front - 116} y={ly + 82} t={L.fig} size={38} face="mono" anchor="end" fill="#FFFFFF" rc={`rs-fig${i}`} k={figK} rise={0} />
              {front > 60 ? (
                <g clipPath="url(#rs-track-clip)"><g transform={`translate(${front.toFixed(2)} ${ly + 67}) scale(1.2)`}>
                  <BikeTop brake={t >= 0} />
                </g></g>
              ) : null}
            </g>
          );
        })}
        {/* the metre scale: 0 to 45 m, a tick every 5 m */}
        <path d={`M ${mx(0)} ${RULER_Y + 10} H ${mx(45)}`} stroke={C4.ink} strokeWidth={4} />
        {Array.from({length: 10}, (_, i) => i * 5).map((m) => (
          <g key={m}>
            <path d={`M ${mx(m)} ${RULER_Y + 2} V ${RULER_Y + 18}`} stroke={C4.ink} strokeWidth={4} />
            <T x={mx(m)} y={RULER_Y + 44} t={`${m}`} size={26} face="mono" rc={`rs-m${m}`} />
          </g>
        ))}
        <T x={mx(45) + 24} y={RULER_Y + 44} t="m" size={26} face="mono" anchor="start" rc="rs-munit" />
        {/* the bikes are drawn larger than the scale so that they can be seen; only the front tyre's leading edge is to scale */}
        <T x={72} y={RULER_Y + 73} t="BIKES NOT TO SCALE" size={26} anchor="start" rc="rs-nts" />
        {/* the enlargement of 38 m to 44 m */}
        {zk > 0 ? (
          <g opacity={zk}>
            <path d={`M ${mx(38)} ${RULER_Y + 10} H ${mx(44)}`} stroke={C4.amber} strokeWidth={10} />
            <path d={`M ${mx(38)} ${RULER_Y + 52} L ${zx(38)} ${ZY} H ${zx(44)} L ${mx(44)} ${RULER_Y + 52} Z`} fill="#FFFFFF" opacity={0.7} stroke={C4.ink} strokeWidth={3} strokeLinejoin="round" />
            <T x={772} y={ZY - 11} t="ENLARGED · 38 TO 44 m" size={26} rc="rs-zoom" />
            <rect x={zx(38)} y={ZY} width={zx(44) - zx(38)} height={ZR * 3} fill={C4.road} stroke={C4.ink} strokeWidth={5} />
            {[1, 2].map((i) => <path key={i} d={`M ${zx(38) + 4} ${ZY + ZR * i} H ${zx(44) - 4}`} stroke="#F2EFE4" strokeWidth={2} strokeDasharray="14 12" opacity={0.5} />)}
            {LANES.map((L, i) => {
              const k = ramp(f, F.zoom + 6 + i * 4, F.zoom + 16 + i * 4, EASE.out);
              const x = zx(38) + (zx(L.d) - zx(38)) * k;
              return (
                <g key={L.label}>
                  {/* the front tyre, at the enlargement's own scale, and the stop mark at its leading edge */}
                  <rect x={Math.max(zx(38) + 3, x - 81)} y={ZY + ZR * i + 8} width={Math.max(0, Math.min(81, x - zx(38) - 3))} height={ZR - 16} rx={6} fill="#1B1C1F" stroke="#F2EFE4" strokeWidth={2} />
                  <rect x={x - 3} y={ZY + ZR * i + 3} width={6} height={ZR - 6} fill={L.color} />
                </g>
              );
            })}
            {[38, 39, 40, 41, 42, 43, 44].map((m) => (
              <g key={m}>
                <path d={`M ${zx(m)} ${ZY + ZR * 3} v 12`} stroke={C4.ink} strokeWidth={4} />
                <T x={zx(m)} y={ZY + ZR * 3 + 36} t={`${m}`} size={26} face="mono" rc={`rs-z${m}`} />
              </g>
            ))}
          </g>
        ) : null}
      </g>
      <Note x={540} y={1268} t="BRAKING DISTANCE ONLY · REACTION DISTANCE NOT INCLUDED" size={26} k={noteK} rc="rs-brk" />
    </g>
  );
};

// =====================================================================================================
// C. The limits
// =====================================================================================================
const Limits: React.FC<{f: number}> = ({f}) => {
  if (f < F.l11) return null;
  const rows: {y: number; parts: [string, number][]}[] = [
    {y: 780, parts: [['ONLY 11 CLUTCH-IN STOPS', F.l11]]},
    {y: 850, parts: [['TWO RIDERS, ONE MOTORCYCLE', F.lRiders]]},
    {y: 920, parts: [['NO ABS', F.lAbs], ['· TESTED IN 2003', F.l2003]]},
    {y: 990, parts: [['NO MARGIN OF ERROR GIVEN', F.lMargin]]},
  ];
  const size = 44;
  const ev = ramp(f, F.evidence, F.evidence + 9, EASE.out);
  const cl = ramp(f, F.closing, F.closing + 8, EASE.out);
  return (
    <g>
      {rows.map((r, i) => {
        const full = r.parts.map((p) => p[0]).join('');
        const s = Math.min(size, (size * 870) / (faceWidth(full, 'head', size) + (r.parts.length - 1) * size * 0.3));
        const k0 = ramp(f, r.parts[0][1], r.parts[0][1] + 8, EASE.out);
        let x = 132;
        return (
          <g key={i}>
            <g opacity={k0} transform={`translate(${((1 - k0) * -20).toFixed(1)} 0)`}>
              <rect x={74} y={r.y - 34} width={36} height={36} rx={8} fill={C4.amber} stroke={C4.ink} strokeWidth={4} />
            </g>
            {r.parts.map(([t, at], j) => {
              const x0 = x;
              x += faceWidth(t, 'head', s) + s * 0.3;
              return <T key={j} x={x0} y={r.y} t={t} size={s} face="head" anchor="start" rc={`rs-lim${i}-${j}`} k={ramp(f, at, at + 8, EASE.out)} />;
            })}
          </g>
        );
      })}
      {ev > 0 ? (
        <g opacity={ev} transform={`translate(0 ${((1 - ev) * 22).toFixed(1)})`}>
          <rect x={72} y={1018} width={936} height={150} rx={18} fill={C4.ink} />
          <rect x={72} y={1018} width={14} height={150} rx={7} fill={C4.amber} />
          <T x={547} y={1080} t="EVIDENCE," size={52} face="head" fill="#FFFFFF" rc="rs-ev0" />
          <T x={547} y={1144} t="NOT A GUARANTEE" size={52} face="head" fill={C4.amber} rc="rs-ev1" k={ramp(f, F.notA, F.notA + 8, EASE.out)} rise={0} />
        </g>
      ) : null}
      {cl > 0 ? (
        <g opacity={cl}>
          <rect x={120} y={1184} width={840} height={98} rx={12} fill="rgba(22,21,22,0.88)" />
          <T x={540} y={1225} t="EXPERIMENTAL AVERAGES. RESULTS VARY WITH" size={28} fill="#FFFFFF" rc="rs-close0" />
          <T x={540} y={1265} t="MOTORCYCLE, RIDER AND CONDITIONS." size={28} fill="#FFFFFF" rc="rs-close1" />
        </g>
      ) : null}
    </g>
  );
};

export const ResearchScene: React.FC = () => {
  const f = useSF();
  const srcA = ramp(f, F.source, F.source + 8, EASE.out) * (1 - ramp(f, F.trackIn + 4, F.trackIn + 12));
  return (
    <AbsoluteFill>
      <Stage roadY={1306}>
        <MythHead f={f} at={F.myth3} n="03" claim={['ENGINE BRAKING IS COMPULSORY', 'IN AN EMERGENCY STOP.']} size={34} strikeAt={F.strike3} out={F.mythOut} />
        <MythHead f={f} at={F.myth4} n="04" claim={['DOWNSHIFTING ALWAYS SHORTENS THE STOP.']} size={34} y={482} strikeAt={F.strike4} out={F.mythOut} />
        <Note x={540} y={652} t={SOURCE} size={26} k={srcA} rc="rs-src-a" tone="light" />
        <Chips f={f} />
        <Track f={f} />
        <Limits f={f} />
      </Stage>
      <Paper f={f} />
    </AbsoluteFill>
  );
};
