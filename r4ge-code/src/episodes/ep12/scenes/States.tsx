import React from 'react';
import {interpolateColors, useCurrentFrame} from 'remotion';
import {C4, Header, Stage, T, faceWidth, pk} from '../../../components/edu4/kit';
import {drawOn, slam} from '../../../components/hud/ep03/common';
import {EASE, ramp} from '../../../lib/anim';
import {CLASS} from '../kit/classes';
import {FONTS} from '../../../brand/tokens';
import {IndiaMap, centre, fitView, lonLat, mixView, stateBox, toScreen, viewAt, STATE_IDS, type StateFills, type StateId} from '../kit/map/IndiaMap';
import {classesOf} from '../kit/map/law36';
import {B, VO_TIMINGS, lWordOf} from '../timeline';

/**
 * Scene 6, "states": the map of India in layers.
 *   A  PHONES: handheld is banned everywhere (the quiet tint); Maharashtra and Odisha ban any phone use (solid red)
 *   B  EARPHONES: West Bengal and Bihar turn red; the camera goes to West Bengal; rule 218(2) word for word
 *   C  HELMET SPEAKERS: an earphone and a helmet cut open; the rule does not define the word, no court ruling found
 * Every colour comes from research/ep12/intercom-law.json through kit/map/law36.ts. A state without a rule of its own
 * is grey, "no separate rule found", never green.
 */
const S = 'states' as const;
const f1 = B.states.e12_f1_phones;
const f2 = B.states.e12_f2_rule218;
const f3 = B.states.e12_f3_speakers;
const w = (id: string, p: string, a = 0) => lWordOf(S, `e12_${id}`, p, a);

const F = {
  borders: w('f1_phones', 'STATES'),
  mh: w('f1_phones', 'MAHARASHTRA'),
  od: w('f1_phones', 'ODISHA'),
  strike: w('f1_phones', "CAN'T"),
  all: w('f1_phones', 'ALL'),
  layer2: f2.from - 10, // in the pause between the two lines
  wb: w('f2_rule218', 'WEST'),
  br: w('f2_rule218', 'BENGAL') + 5,
  push: w('f2_rule218', 'BENGAL') + 2,
  rule: w('f2_rule218', 'RULE'),
  pin: w('f2_rule218', '218') + 20,
  quote: w('f2_rule218', '218') + 4,
  layer3: f3.from - 9,
  open: w('f3_speakers', 'SPEAKERS'),
  same: w('f3_speakers', 'EARPHONES'),
  silent: w('f3_speakers', "DOESN'T"),
  stamp: w('f3_speakers', 'FOUND'), // "we found no court ruling": the stamp needs 1.8 s to be read, so it lands as the finding starts
};
const PUSH_END = F.push + 44;

export const CUES: {at: number; kind: string}[] = [
  {at: F.mh, kind: 'tick'},
  {at: F.od, kind: 'tick'},
  {at: F.strike, kind: 'click'},
  {at: F.layer2, kind: 'page'},
  {at: F.wb, kind: 'tick'},
  {at: F.push, kind: 'whoosh'},
  {at: F.rule, kind: 'page'},
  {at: F.pin, kind: 'click'},
  {at: F.layer3, kind: 'whoosh'},
  {at: F.open, kind: 'click'},
  {at: F.same, kind: 'tick'},
  {at: F.silent, kind: 'page'},
  {at: F.stamp + 3, kind: 'stamp'},
];

// ---------- colours of the layers ----------
const RED = CLASS.red.color;
const AMBER = CLASS.amber.color;
const GREY = CLASS.grey.color;
/** the quiet tint of the first layer: the central ban on a phone in the hand, true in all 36 */
const TINT = '#EFC3B8';
const PHONE = classesOf('any_mobile_phone_use');
const EAR = classesOf('earphones_while_riding');
/** the frame each red state takes its colour (all other colours stand from the layer's first frame) */
const RED1: Partial<Record<StateId, number>> = {MH: F.mh, OD: F.od};
const RED2: Partial<Record<StateId, number>> = {WB: F.wb, BR: F.br};

const layerFills = (f: number): StateFills =>
  Object.fromEntries(STATE_IDS.map((id) => {
    const one = PHONE[id] === 'amber' ? AMBER : PHONE[id] === 'red' ? interpolateColors(ramp(f, RED1[id]!, RED1[id]! + 5), [0, 1], [TINT, RED]) : TINT;
    // the second layer washes over the map from north to south
    const at = F.layer2 + (centre(id)[1] / 10000) * 9;
    const base2 = EAR[id] === 'amber' ? AMBER : GREY;
    const two = EAR[id] === 'red' ? interpolateColors(ramp(f, RED2[id]!, RED2[id]! + 5), [0, 1], [GREY, RED]) : base2;
    return [id, interpolateColors(ramp(f, at, at + 7), [0, 1], [one, two])];
  }));

// ---------- the camera ----------
const WHOLE = fitView({x: 72, y: 456, w: 936, h: 836}, 1);
const DRIFT = viewAt(centre('MP'), toScreen(WHOLE, centre('MP')), WHOLE.s * 1.012);
const wbBox = stateBox('WB');
const WB_MID = [(wbBox[0] + wbBox[2]) / 2, (wbBox[1] + wbBox[3]) / 2] as const;
const CLOSE = viewAt(WB_MID, [572, 710], 0.246);
const CLOSER = viewAt(lonLat(88.36, 22.57), toScreen(CLOSE, lonLat(88.36, 22.57)), 0.254);
const KOLKATA = lonLat(88.36, 22.57);
const lin = (t: number) => t;
const cam = (f: number) => {
  const a = mixView(WHOLE, DRIFT, ramp(f, 0, F.push, lin));
  const b = mixView(CLOSE, CLOSER, ramp(f, F.push, f3.from + 4, lin));
  return mixView(a, b, ramp(f, F.push, PUSH_END, EASE.inOut));
};
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

// ---------- small parts ----------
/** A row of the key: swatches with words, at the left of the type area. */
const Key: React.FC<{y: number; items: [string, string][]; k: number; rc: string}> = ({y, items, k, rc}) => {
  if (k <= 0.01) return null;
  const gap = 34;
  const wide = (s: number) => items.reduce((a, [, t]) => a + 42 + faceWidth(t, 'label', s), 0) + gap * (items.length - 1);
  const size = Math.min(31, (31 * 936) / wide(31));
  let x = 72;
  return (
    <g opacity={k}>
      {items.map(([c, t], i) => {
        const x0 = x;
        x += 42 + faceWidth(t, 'label', size) + gap;
        return (
          <g key={t}>
            <rect x={x0} y={y - 26} width={30} height={30} rx={6} fill={c} stroke={C4.ink} strokeWidth={3} />
            <T x={x0 + 42} y={y} t={t} size={size} anchor="start" rc={`${rc}-${i}`} />
          </g>
        );
      })}
    </g>
  );
};

/** A label box with a line to its state: name, and the number of the rule. Its size never follows the camera. */
const Tag: React.FC<{box: [number, number, number, number]; to: [number, number]; from: [number, number]; name: string; rule?: string; /** the second row is part of the name */ two?: boolean; k: number; line: number; rc: string}> = ({box, to, from, name, rule, two, k, line, rc}) => {
  if (k <= 0.01 && line <= 0.01) return null;
  const [x, y, bw, bh] = box;
  return (
    <g>
      <path d={`M ${to[0].toFixed(1)} ${to[1].toFixed(1)} L ${from[0].toFixed(1)} ${from[1].toFixed(1)}`} stroke={C4.ink} strokeWidth={5} fill="none" strokeLinecap="round" {...drawOn(line)} />
      <circle cx={to[0]} cy={to[1]} r={9 * Math.min(1, line * 3)} fill="#FFFFFF" stroke={C4.ink} strokeWidth={5} />
      <g opacity={Math.min(1, k)} transform={`translate(${(x + bw / 2).toFixed(1)} ${(y + bh / 2).toFixed(1)}) scale(${(0.86 + 0.14 * k).toFixed(3)}) translate(${-bw / 2} ${-bh / 2})`}>
        <rect width={bw} height={bh} rx={12} fill="#FFFFFF" stroke={C4.ink} strokeWidth={4} />
        <path d={`M 12 2 H 16 V ${bh - 2} H 12 C 6 ${bh - 2} 2 ${bh - 6} 2 ${bh - 12} V 12 C 2 6 6 2 12 2 Z`} fill={RED} />
        <T x={30} y={44} t={name} size={33} anchor="start" maxW={bw - 44} rc={`${rc}-n`} />
        {rule ? <T x={30} y={86} t={rule} size={33} anchor="start" fill={two ? C4.ink : '#C4220F'} maxW={bw - 44} rc={`${rc}-r`} /> : null}
      </g>
    </g>
  );
};

/** What the layer is about, in the empty corner north-east of the map: a phone, then an earphone pair. Turns over like a coin. */
const LayerIcon: React.FC<{f: number; out: number}> = ({f, out}) => {
  const turn = ramp(f, F.layer2, F.layer2 + 14, EASE.inOut);
  const phone = turn < 0.5;
  const sx = Math.abs(Math.cos(turn * Math.PI));
  const strike = ramp(f, F.strike, F.strike + 8, EASE.out);
  if (out <= 0.01) return null;
  return (
    <g transform={`translate(836 548) scale(${Math.max(0.02, sx).toFixed(3)} 1)`} opacity={out}>
      <defs><clipPath id="st-coin"><circle r={83} /></clipPath></defs>
      <circle r={86} fill="#FFFFFF" stroke={C4.ink} strokeWidth={6} />
      {phone ? (
        <g>
          <g transform="rotate(9)">
            <rect x={-33} y={-60} width={66} height={120} rx={13} fill="#2A2C31" stroke={C4.ink} strokeWidth={5} />
            <rect x={-25} y={-47} width={50} height={86} rx={4} fill="#A9CFEA" />
            <path d="M -25 -47 H 25 V -20 L -25 14 Z" fill="#C9E3F5" />
            <path d="M -13 -14 C -13 -22 -5 -24 -2 -18 C 0 -13 -4 -10 -2 -5 C 0 1 4 4 8 3 C 13 1 18 8 12 13 C 4 20 -13 4 -13 -14 Z" fill={C4.ink} />
            <rect x={-10} y={46} width={20} height={5} rx={2.5} fill="#8D949E" />
          </g>
          <path d="M -61 61 L 61 -61" stroke="#FFFFFF" strokeWidth={24} {...drawOn(strike)} />
          <path d="M -61 61 L 61 -61" stroke={RED} strokeWidth={14} {...drawOn(strike)} />
        </g>
      ) : (
        <g clipPath="url(#st-coin)"><g transform="translate(-8 -8) scale(0.47)"><EarphoneArt /></g></g>
      )}
    </g>
  );
};

const Pin: React.FC<{at: [number, number]; f: number; from: number}> = ({at, f, from}) => {
  const k = ramp(f, from, from + 9, EASE.in);
  if (f < from) return null;
  const land = ramp(f, from + 9, from + 30, EASE.out);
  return (
    <g transform={`translate(${at[0].toFixed(1)} ${at[1].toFixed(1)})`}>
      {land > 0 && land < 1 ? <ellipse rx={14 + 52 * land} ry={(14 + 52 * land) * 0.5} fill="none" stroke="#FFFFFF" strokeWidth={6 * (1 - land)} /> : null}
      <ellipse rx={13 * k} ry={6 * k} fill="#000000" opacity={0.35} />
      <g transform={`translate(0 ${(-(1 - k) * 90).toFixed(1)})`} opacity={Math.min(1, k * 4)}>
        <path d="M 0 0 C -8 -22 -30 -36 -30 -62 C -30 -80 -16 -92 0 -92 C 16 -92 30 -80 30 -62 C 30 -36 8 -22 0 0 Z" fill="#FFFFFF" stroke={C4.ink} strokeWidth={6} strokeLinejoin="round" />
        <circle cy={-62} r={12} fill={C4.ink} />
      </g>
    </g>
  );
};

// ---------- the rule, word for word (docs/SCRIPT-EP12.md, rule 218(2)) ----------
const QUOTE = ['“No person shall wear', 'earphones while driving', 'any motor vehicle.”'];
const Q_SIZE = 62;
const CARD = {x: 72, y: 976, w: 936, h: 312};
/** Start frame of each spoken word of the quote, and the end of the last one (local frames). */
const Q_WORDS = (() => {
  const all = VO_TIMINGS.e12_f2_rule218.words;
  const from = all.findIndex((x) => x.text === 'NO');
  return all.slice(from).map((x) => f2.from + Math.round(x.startSec * 30));
})();
const Q_END = f2.from + f2.len;
/** The quote with a red marker line that moves under each word while it is spoken; `ask` 0..1 paints the word "earphones" amber. */
const Quote: React.FC<{f: number; k: number; ask: number}> = ({f, k, ask}) => {
  let n = -1;
  return (
    <foreignObject x={104} y={CARD.y + 78} width={880} height={230} opacity={k}>
      <div style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: Q_SIZE, lineHeight: '72px', letterSpacing: '0.005em', color: C4.ink}}>
        {QUOTE.map((r, i) => (
          <div key={r} data-rc={`st-q${i}`} style={{whiteSpace: 'pre', height: 72, width: 'max-content'}}>
            {r.split(' ').map((word, j, all) => {
              n += 1;
              const a = Q_WORDS[n];
              const m = ramp(f, a, Math.min(Q_WORDS[n + 1] ?? Q_END, a + 14), EASE.out);
              const hot = word === 'earphones' ? ask : 0;
              return (
                <span key={j} style={{backgroundImage: `linear-gradient(${RED}, ${RED})`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 96%', backgroundSize: `${(m * 100).toFixed(1)}% 9px`, paddingBottom: 3, paddingRight: 1, marginRight: -1}}>
                  {hot > 0 ? <span style={{backgroundImage: `linear-gradient(${AMBER}, ${AMBER})`, backgroundRepeat: 'no-repeat', backgroundPosition: '0 40%', backgroundSize: `${(hot * 100).toFixed(1)}% 58px`}}>{word}</span> : word}
                  {j < all.length - 1 ? ' ' : ''}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </foreignObject>
  );
};

const RuleCard: React.FC<{f: number}> = ({f}) => {
  const k = ramp(f, F.rule - 6, F.rule + 8, EASE.out);
  if (k <= 0) return null;
  const q = ramp(f, F.quote, F.quote + 9, EASE.out) * (1 - ramp(f, F.silent - 6, F.silent, EASE.in));
  const d = ramp(f, F.silent, F.silent + 7, EASE.out);
  const ask = ramp(f, F.same, F.same + 8, EASE.out);
  const x = 108;
  const st = f - F.stamp;
  return (
    <g transform={`translate(0 ${((1 - k) * 380).toFixed(1)})`} opacity={Math.min(1, k * 3)}>
      <rect x={CARD.x + 6} y={CARD.y + 10} width={CARD.w} height={CARD.h} rx={20} fill={C4.ink} opacity={0.22} />
      <rect x={CARD.x} y={CARD.y} width={CARD.w} height={CARD.h} rx={20} fill="#FFFFFF" stroke={C4.ink} strokeWidth={5} />
      <path d={`M ${CARD.x} ${CARD.y + 70} v -50 q 0 -20 20 -20 h ${CARD.w - 40} q 20 0 20 20 v 50 Z`} fill={C4.ink} stroke={C4.ink} strokeWidth={5} strokeLinejoin="round" />
      <T x={x} y={CARD.y + 50} t="WEST BENGAL RULE 218(2)" size={40} face="head" anchor="start" fill="#FFFFFF" maxW={860} rc="st-rule" />
      {q > 0.01 ? <Quote f={f} k={q} ask={ask} /> : null}
      {d > 0.01 ? <T x={540} y={1115} t="“EARPHONES”: NOT DEFINED" size={56} maxW={864} rc="st-undefined" k={d} /> : null}
      {st >= 0 ? (
        <g transform={`translate(540 1205) rotate(-2.4) scale(${slam(st, 1.2, 4).toFixed(3)})`} opacity={Math.min(1, 0.4 + st / 4)}>
          <rect x={-434} y={-49} width={868} height={98} rx={12} fill={AMBER} stroke={C4.ink} strokeWidth={5} />
          <rect x={-423} y={-38} width={846} height={76} rx={7} fill="none" stroke={CLASS.amber.ink} strokeWidth={3} />
          <T x={0} y={17} t="NO COURT RULING FOUND" size={46} face="head" fill={CLASS.amber.ink} maxW={810} rc="st-stamp" />
        </g>
      ) : null}
    </g>
  );
};

// ---------- the two things of the last question ----------
const INK = C4.ink;
/** One in-ear earphone on a cable, seen from the side, the soft tip to the right. About 300 wide. No maker's shape. */
const EarphoneArt: React.FC = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M 1 112 C 8 158 -40 168 -70 196 C -92 216 -104 240 -106 340" fill="none" stroke={INK} strokeWidth={17} />
    <path d="M 1 112 C 8 158 -40 168 -70 196 C -92 216 -104 240 -106 340" fill="none" stroke="#5A6069" strokeWidth={8} />
    <g transform="rotate(-14)">
      {/* the stem with its cable guard */}
      <path d="M -52 50 H -4 L -10 116 C -11 126 -45 126 -46 116 Z" fill="#33373D" stroke={INK} strokeWidth={6} />
      <path d="M -46 84 H -10 M -45 98 H -11" stroke={INK} strokeWidth={4} />
      <path d="M -42 58 L -38 112" stroke="#7D848E" strokeWidth={5} />
      {/* nozzle and soft tip */}
      <path d="M 40 -24 H 74 V 24 H 40 Z" fill="#9AA0A8" stroke={INK} strokeWidth={6} />
      <path d="M 62 -48 C 66 -60 82 -62 100 -56 C 132 -46 148 -24 148 0 C 148 24 132 46 100 56 C 82 62 66 60 62 48 C 76 30 76 -30 62 -48 Z" fill="#DDE1E6" stroke={INK} strokeWidth={6} />
      <path d="M 82 -45 C 108 -40 126 -24 131 -6" fill="none" stroke="#FFFFFF" strokeWidth={8} />
      <path d="M 84 48 C 106 44 124 32 132 16" fill="none" stroke="#B4BAC2" strokeWidth={8} />
      <ellipse cx={141} cy={0} rx={8} ry={17} fill="#3A3E45" stroke={INK} strokeWidth={4} />
      {/* the body */}
      <path d="M 48 -46 C 30 -74 -24 -84 -62 -70 C -92 -58 -104 -30 -104 0 C -104 30 -92 58 -62 70 C -24 84 30 74 48 46 C 56 28 56 -28 48 -46 Z" fill="#3E434B" stroke={INK} strokeWidth={6} />
      <path d="M 38 -44 C 20 -64 -22 -72 -54 -60" fill="none" stroke="#7D848E" strokeWidth={7} />
      <path d="M -36 -72 C -52 -40 -52 40 -36 72" fill="none" stroke={INK} strokeWidth={5} />
      <ellipse cx={-76} cy={0} rx={19} ry={44} fill="#59606A" stroke={INK} strokeWidth={5} />
      <ellipse cx={-79} cy={-5} rx={9} ry={27} fill="#7D848E" />
    </g>
  </g>
);

const SHELL = 'M -98 132 C -130 128 -148 108 -149 80 L -143 40 C -145 6 -136 -40 -110 -78 C -78 -126 -26 -152 26 -152 C 100 -152 150 -98 152 -26 C 154 26 144 68 126 106 C 120 122 108 131 92 131 Z';
const CUT = 'M 2 -62 C 26 -84 78 -88 106 -62 C 126 -40 128 8 118 48 C 110 78 88 92 58 90 C 24 90 -2 78 -8 48 C -14 14 -16 -40 2 -62 Z';
/** the same opening, one layer further in: a scale about its middle */
const inCut = (k: number) => `translate(56 6) scale(${k}) translate(-56 -6)`;
/**
 * A plain full-face helmet from the side, facing left. `open` 0..1 opens a window in the shell: the shell's thickness, the
 * foam, the cloth lining, and in its ear pocket the thin round speaker with a flat cable to the unit on the shell.
 * No rider in it; the visor is opaque. About 300 wide.
 */
const HelmetArt: React.FC<{open: number; ring: number}> = ({open, ring}) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <clipPath id="st-cut"><path d={CUT} transform={inCut(Math.max(0.001, open))} /></clipPath>
      <clipPath id="st-shell"><path d={SHELL} /></clipPath>
      <pattern id="st-foam" width="11" height="11" patternUnits="userSpaceOnUse"><rect width="11" height="11" fill="#E9E2D2" /><circle cx="3" cy="3" r="1.7" fill="#CFC6B2" /><circle cx="8.5" cy="8" r="1.4" fill="#D6CEBB" /></pattern>
      <pattern id="st-cloth" width="15" height="15" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="15" height="15" fill="#59606A" /><path d="M 0 0 H 15 M 0 0 V 15" stroke="#444A53" strokeWidth="2.4" /></pattern>
      <pattern id="st-mesh" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#23262B" /><circle cx="4.5" cy="4.5" r="2.5" fill="#6E7681" /></pattern>
    </defs>
    {/* neck roll and shell */}
    <path d="M -84 124 C -60 148 60 150 96 122 L 92 104 H -84 Z" fill="#2A2C31" stroke={INK} strokeWidth={6} />
    <path d={SHELL} fill="#8E949C" stroke={INK} strokeWidth={7} />
    <g clipPath="url(#st-shell)">
      <path d="M -120 -90 C -70 -140 30 -160 90 -118 C 30 -138 -50 -118 -92 -64 Z" fill="#C9CDD2" />
      <path d="M 160 -20 C 160 60 120 140 60 140 L 160 150 Z" fill="#6C727A" />
      <path d="M -150 84 C -100 96 -40 98 20 92 L 20 140 H -150 Z" fill="#7A8088" />
      <path d="M -118 70 H -84 M -120 82 H -86" stroke={INK} strokeWidth={5} />
    </g>
    {/* the opaque visor */}
    <path d="M -145 42 C -147 6 -138 -38 -112 -76 C -104 -86 -88 -88 -70 -86 L -22 -80 C -10 -78 -6 -70 -8 -60 L -20 24 C -22 34 -30 40 -40 41 Z" fill="#1D2126" stroke={INK} strokeWidth={6} />
    <path d="M -128 20 C -128 -14 -118 -42 -98 -66 L -78 -66 C -100 -40 -110 -10 -110 22 Z" fill="#5C6672" />
    <path d="M -98 23 C -98 -8 -88 -40 -66 -66 L -58 -66 C -80 -38 -89 -8 -89 23 Z" fill="#3B434D" />
    {/* the opening */}
    {open > 0.01 ? (
      <g>
        <g clipPath="url(#st-cut)">
          <path d={CUT} fill="#2A2C31" />
          <path d={CUT} transform={inCut(0.93)} fill="url(#st-foam)" stroke={INK} strokeWidth={3.5} />
          <path d={CUT} transform={inCut(0.72)} fill="url(#st-cloth)" stroke={INK} strokeWidth={5} />
          <path d={CUT} transform={inCut(0.72)} fill="none" stroke="#8D949E" strokeWidth={2.5} strokeDasharray="7 6" />
          {/* the ear pocket and the flat cable */}
          <ellipse cx={57} cy={-4} rx={43} ry={45} fill="#2F343B" stroke={INK} strokeWidth={4} />
          <path d="M 58 34 C 60 60 46 70 40 96" fill="none" stroke={INK} strokeWidth={10} />
          <path d="M 58 34 C 60 60 46 70 40 96" fill="none" stroke="#C9CDD2" strokeWidth={4.5} />
          {/* the speaker: a thin disc, its edge shows how thin */}
          <ellipse cx={63} cy={-1} rx={34} ry={36} fill="#9AA0A8" stroke={INK} strokeWidth={4} />
          <ellipse cx={56} cy={-4} rx={34} ry={36} fill="#23262B" stroke={INK} strokeWidth={4} />
          <ellipse cx={56} cy={-4} rx={27} ry={29} fill="url(#st-mesh)" />
          <path d="M 32 -20 C 38 -34 52 -38 64 -35" fill="none" stroke="#C9CDD2" strokeWidth={4} />
        </g>
        <path d={CUT} transform={inCut(Math.max(0.001, open))} fill="none" stroke={INK} strokeWidth={6 / Math.max(0.2, open)} />
        {ring > 0.01 ? <path d="M 58 -52 A 47 49 0 1 1 57.9 -52" fill="none" stroke={AMBER} strokeWidth={8} {...drawOn(ring)} /> : null}
      </g>
    ) : null}
    {/* the unit on the shell's lower edge */}
    <g transform="translate(30 116)">
      <rect x={-42} y={-23} width={84} height={46} rx={14} fill="#23262B" stroke={INK} strokeWidth={5} />
      <circle cx={14} cy={0} r={13} fill="#59606A" stroke={INK} strokeWidth={4} />
      <path d="M -29 -9 H -10" stroke="#7D848E" strokeWidth={5} />
      <circle cx={-24} cy={7} r={4.5} fill="#7D848E" />
    </g>
  </g>
);

const PANEL = {y: 448, w: 452, h: 420};
const Panel: React.FC<{x: number; label: string; rc: string; children: React.ReactNode}> = ({x, label, rc, children}) => (
  <g transform={`translate(${x.toFixed(1)} ${PANEL.y})`}>
    <rect x={6} y={10} width={PANEL.w} height={PANEL.h} rx={24} fill={INK} opacity={0.2} />
    <rect width={PANEL.w} height={PANEL.h} rx={24} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
    <T x={PANEL.w / 2} y={56} t={label} size={38} maxW={400} rc={rc} />
    {children}
  </g>
);

const Compare: React.FC<{f: number}> = ({f}) => {
  const k = ramp(f, F.layer3, F.layer3 + 15, EASE.out);
  if (k <= 0) return null;
  const open = ramp(f, F.open, F.open + 13, EASE.inOut);
  const push = ramp(f, F.open + 2, F.open + 24, EASE.inOut);
  const same = pk(f, F.same, 10);
  const bw = faceWidth('SAME THING?', 'head', 62) + 76;
  return (
    <g>
      <defs><clipPath id="st-pan"><rect x={3} y={70} width={PANEL.w - 6} height={PANEL.h - 73} rx={20} /></clipPath></defs>
      <Panel x={72 - (1 - k) * 560} label="EARPHONE" rc="st-ear">
        <g clipPath="url(#st-pan)"><g transform="translate(212 208) scale(1.02)"><EarphoneArt /></g></g>
      </Panel>
      <Panel x={556 + (1 - k) * 560} label="HELMET SPEAKER" rc="st-spk">
        <g clipPath="url(#st-pan)"><g transform={`translate(${mix(226, 222, push).toFixed(1)} ${mix(226, 233, push).toFixed(1)}) scale(${mix(0.94, 1.03, push).toFixed(4)})`}><HelmetArt open={open} ring={ramp(f, F.open + 14, F.open + 26, EASE.out)} /></g></g>
      </Panel>
      {same > 0.01 ? (
        <g transform={`translate(540 884) scale(${same.toFixed(3)})`} opacity={Math.min(1, same)}>
          <rect x={-bw / 2} y={-50} width={bw} height={100} rx={22} fill={INK} stroke="#FFFFFF" strokeWidth={5} />
          <T x={0} y={22} t="SAME THING?" size={62} face="head" fill="#FFFFFF" rc="st-same" />
        </g>
      ) : null}
    </g>
  );
};

// ---------- the scene ----------
export const StatesScene: React.FC = () => {
  const f = useCurrentFrame();
  const v = cam(f);
  const z = ramp(f, F.push, PUSH_END, EASE.inOut); // 0 whole map, 1 West Bengal
  const moving = Math.sin(Math.min(1, Math.max(0, (f - F.push + 4) / (PUSH_END - F.push + 4))) * Math.PI) ** 0.6; // the window's edges are softest while the camera moves
  const gone = ramp(f, F.layer3, F.layer3 + 13, EASE.inOut);
  const lay = (a: number, b?: number) => (a <= 0 ? 1 : ramp(f, a + 6, a + 13)) * (b === undefined ? 1 : 1 - ramp(f, b, b + 6));
  const pulse = (a: number, len = 16) => (f < a || f > a + len ? 0 : Math.sin(((f - a) / len) * Math.PI));
  const tagOut = 1 - ramp(f, F.layer2 - 2, F.layer2 + 5, EASE.in);
  const [mhx, mhy] = toScreen(v, centre('MH'));
  const [odx, ody] = toScreen(v, centre('OD'));
  const wb = toScreen(v, WB_MID);
  const wbTo: [number, number] = [mix(wb[0] + 8, toScreen(v, centre('WB'))[0] + 24, z), mix(wb[1] + 16, wb[1] + 26, z)];
  const wbBoxAt: [number, number, number, number] = [830, mix(884, 636, z), 178, 106];
  const br = toScreen(v, centre('BR'));
  const kol = toScreen(v, KOLKATA);
  const brK = ramp(f, PUSH_END - 14, PUSH_END - 4, EASE.out) * (1 - gone);
  const wbK = pk(f, F.wb + 2) * (1 - gone);
  const pinK = ramp(f, F.pin + 6, F.pin + 14, EASE.out) * (1 - gone);
  return (
    <Stage roadY={1312}>
      {gone < 1 ? (
        <g opacity={1 - gone} mask="url(#st-win)">
          <defs>
            <linearGradient id="st-wing" gradientUnits="userSpaceOnUse" x1="0" y1="440" x2="0" y2="1312">
              {[[442, 0], [446 + 18 * z + 74 * moving, 1], [mix(1302, 942, z) - 70 * moving, 1], [mix(1306, 974, z), 0]].map(([y, o]) => <stop key={`${y}${o}`} offset={((y - 440) / 872).toFixed(4)} stopColor="#FFFFFF" stopOpacity={o} />)}
            </linearGradient>
            <mask id="st-win" maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}><rect x={0} y={440} width={1080} height={872} fill="url(#st-wing)" /></mask>
          </defs>
          <IndiaMap
            view={v}
            fills={layerFills(f)}
            border="#FFFFFF"
            borderW={mix(1.7, 2.6, z) + 1.9 * pulse(F.borders, 22)}
            edge={C4.ink}
            edgeW={mix(3, 4, z)}
            dotR={mix(4.5, 6, z)}
            strong={{
              MH: ramp(f, F.mh, F.mh + 6) * tagOut * (1 + 1.1 * pulse(F.mh) + pulse(F.all)),
              OD: ramp(f, F.od, F.od + 6) * tagOut * (1 + 1.1 * pulse(F.od) + pulse(F.all)),
              BR: ramp(f, F.br, F.br + 6),
              WB: ramp(f, F.wb, F.wb + 6) * (1.15 + pulse(F.wb)),
            }}
          />
        </g>
      ) : null}
      <LayerIcon f={f} out={1 - ramp(f, F.push - 4, F.push + 10)} />

      {/* labels: their size does not follow the camera */}
      <Tag box={[72, 948, 292, 106]} from={[364, 992]} to={[mhx - 44, mhy + 6]} name="MAHARASHTRA" rule="RULE 250-A" k={pk(f, F.mh + 2) * tagOut} line={ramp(f, F.mh, F.mh + 9, EASE.out) * tagOut} rc="st-mh" />
      <Tag box={[776, 948, 232, 106]} from={[776, 992]} to={[odx + 14, ody + 10]} name="ODISHA" rule="RULE 164A" k={pk(f, F.od + 2) * tagOut} line={ramp(f, F.od, F.od + 9, EASE.out) * tagOut} rc="st-od" />
      <Tag box={wbBoxAt} from={[wbBoxAt[0], wbBoxAt[1] + mix(34, 53, z)]} to={wbTo} name="WEST" rule="BENGAL" two k={wbK} line={ramp(f, F.wb, F.wb + 9, EASE.out) * (1 - gone)} rc="st-wb" />
      {brK > 0.01 ? (
        <g opacity={brK}>
          <T x={br[0] - 6} y={br[1] - 2} t="BIHAR" size={32} fill="#FFFFFF" rc="st-br" />
          <T x={br[0] - 6} y={br[1] + 36} t="RULE 173(5)" size={32} fill="#FFFFFF" rc="st-br-r" />
        </g>
      ) : null}
      {gone < 1 ? <g opacity={1 - gone}><Pin at={kol} f={f} from={F.pin} /></g> : null}
      {pinK > 0.01 ? (
        <g opacity={pinK}>
          <path d={`M ${(kol[0] + 34).toFixed(1)} ${(kol[1] - 58).toFixed(1)} H 830`} stroke={C4.ink} strokeWidth={5} strokeLinecap="round" />
          <rect x={830} y={kol[1] - 89} width={178} height={62} rx={12} fill="#FFFFFF" stroke={C4.ink} strokeWidth={4} />
          <T x={919} y={kol[1] - 46} t="KOLKATA" size={33} maxW={150} rc="st-kol" />
        </g>
      ) : null}

      <Compare f={f} />
      <RuleCard f={f} />

      {/* the layer's name and its key */}
      <Header f={f} at={-20} out={F.layer2} t="PHONES" rc="st-t1" y={326} size={78} />
      <Header f={f} at={F.layer2 + 6} out={F.layer3} t="EARPHONES" rc="st-t2" y={326} size={78} />
      <Header f={f} at={F.layer3 + 6} t="HELMET SPEAKERS" rc="st-t3" y={326} size={78} />
      <Key y={396} items={[[TINT, 'HANDHELD PHONE: BANNED EVERYWHERE']]} k={lay(0, F.layer2)} rc="st-k1" />
      <Key y={436} items={[[RED, 'ANY PHONE USE: BANNED'], [AMBER, 'UNCLEAR']]} k={lay(0, F.layer2)} rc="st-k1b" />
      <Key y={404} items={[[RED, 'BANNED'], [AMBER, 'UNCLEAR'], [GREY, 'NO SEPARATE RULE FOUND']]} k={lay(F.layer2, F.layer3)} rc="st-k2" />
      <Key y={404} items={[[AMBER, 'UNCLEAR']]} k={lay(F.layer3)} rc="st-k3" />
    </Stage>
  );
};
