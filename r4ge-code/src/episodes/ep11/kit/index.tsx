import React from 'react';
import {C4, T, faceWidth} from '../../../components/edu4/kit';
import {VerdictMark} from '../../../components/hud/ep03/common';
import {FONTS} from '../../../brand/tokens';
import {EASE, ramp} from '../../../lib/anim';

/**
 * Ep11 shared kit: everything that must look the same in every scene. Scene files import from here and do not
 * redraw these. All of it is SVG, meant to sit inside a 1080x1920 viewBox (edu4's <Stage> or common's <FrameSvg>).
 * Colour code of the series: red = wrong or danger, green = correct, amber = caution, light blue = the clutch.
 */
export const CLUTCH_BLUE = '#6FB7FF';
export const ENGINE_AMBER = C4.amber;
/** safe type area: x 72..1008; nothing under y 250 (app header) and nothing important below y 1300 (captions at 1340..1500) */
export const SAFE = {x0: 72, x1: 1008, top: 262, bottom: 1290} as const;

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const HEAD: React.CSSProperties = {fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, letterSpacing: '-0.01em'};
const BODY = (w: number): React.CSSProperties => ({fontFamily: FONTS.body, fontWeight: w});

/**
 * The claim being tested, top of the frame: a red tab "MYTH 01" and the claim in capitals on one or two rows.
 * `strikeAt`: a red line runs through the claim (the claim has been answered). `out`: it leaves.
 * Occupies y 262..(262 + 86 + rows * 66). Use `y` to move the whole block.
 */
export const MythHead: React.FC<{f: number; at: number; n: string; claim: string[]; strikeAt?: number; out?: number; y?: number; size?: number; ink?: string}> = ({f, at, n, claim, strikeAt, out, y = 262, size = 54, ink = C4.ink}) => {
  const k = ramp(f, at, at + 8, EASE.out) * (out === undefined ? 1 : 1 - ramp(f, out, out + 6, EASE.in));
  if (k <= 0.01) return null;
  const tab = `MYTH ${n}`;
  const tw = faceWidth(tab, 'head', 34) + 40;
  return (
    <g opacity={k} transform={`translate(${((1 - k) * -30).toFixed(1)} 0)`}>
      <rect x={72} y={y} width={tw} height={58} rx={10} fill={C4.red} />
      <T x={72 + tw / 2} y={y + 42} t={tab} size={34} face="head" fill="#FFFFFF" rc={`myth-${n}-tab`} />
      {claim.map((t, i) => {
        const s = Math.min(size, (size * 936) / Math.max(1, faceWidth(t, 'head', size)));
        const wpx = faceWidth(t, 'head', s);
        const yy = y + 86 + 42 + i * (size + 12);
        const sk = strikeAt === undefined ? 0 : ramp(f, strikeAt + i * 5, strikeAt + i * 5 + 9, EASE.out);
        return (
          <g key={t}>
            <T x={72} y={yy} t={t} size={s} face="head" anchor="start" fill={ink} rc={`myth-${n}-${i}`} k={ramp(f, at + 3 + i * 3, at + 10 + i * 3)} />
            {sk > 0 ? <rect x={66} y={yy - s * 0.36} width={(wpx + 12) * sk} height={8} rx={4} fill={C4.red} /> : null}
          </g>
        );
      })}
    </g>
  );
};

/** A drawn "is not equal to" sign (the headline face has no such glyph). Centred on x, y; `s` = height. */
export const Neq: React.FC<{x: number; y: number; s: number; color?: string}> = ({x, y, s, color = C4.red}) => (
  <g transform={`translate(${x} ${y})`} stroke={color} strokeWidth={s * 0.17} strokeLinecap="round">
    <path d={`M ${-s * 0.42} ${-s * 0.17} H ${s * 0.42} M ${-s * 0.42} ${s * 0.17} H ${s * 0.42} M ${-s * 0.2} ${s * 0.46} L ${s * 0.2} ${-s * 0.46}`} fill="none" />
  </g>
);

/**
 * The answer to a claim: a dark band with "LEFT ≠ RIGHT" on two rows (white, the sign and the second row's rule in red).
 * Centred on x 540; `y` is the band's top; height 196.
 */
export const VerdictBand: React.FC<{f: number; at: number; left: string; right: string; y: number; out?: number; rc: string}> = ({f, at, left, right, y, out, rc}) => {
  const k = ramp(f, at, at + 9, EASE.out) * (out === undefined ? 1 : 1 - ramp(f, out, out + 6, EASE.in));
  if (k <= 0.01) return null;
  const s = Math.min(56, (56 * 800) / Math.max(1, Math.max(faceWidth(left, 'head', 56), faceWidth(right, 'head', 56) + 90)));
  const rw = faceWidth(right, 'head', s);
  return (
    <g opacity={k} transform={`translate(0 ${((1 - k) * 26).toFixed(1)})`}>
      <rect x={72} y={y} width={936} height={196} rx={18} fill={C4.ink} />
      <rect x={72} y={y} width={14} height={196} rx={7} fill={C4.red} />
      <T x={540} y={y + 80} t={left} size={s} face="head" fill="#FFFFFF" rc={`${rc}-l`} />
      <Neq x={540 - rw / 2 - 20} y={y + 136} s={s * 0.8} />
      <T x={540 + 34} y={y + 156} t={right} size={s} face="head" fill="#FFFFFF" rc={`${rc}-r`} />
    </g>
  );
};

/** A small fixed label (what kind of picture this is): ILLUSTRATION, CONCEPTUAL TIMING, VISUAL RECONSTRUCTION… `x` is its centre unless `anchor` is start. */
export const Note: React.FC<{x: number; y: number; t: string; k?: number; rc: string; size?: number; tone?: 'dark' | 'light' | 'amber'; anchor?: 'middle' | 'start'}> = ({x, y, t, k = 1, rc, size = 28, tone = 'dark', anchor = 'middle'}) => {
  if (k <= 0.01) return null;
  const wpx = faceWidth(t, 'label', size) + size * 1.2;
  const h = size * 1.7;
  const x0 = anchor === 'middle' ? x - wpx / 2 : x;
  const bg = tone === 'dark' ? 'rgba(22,21,22,0.88)' : tone === 'amber' ? C4.amber : '#FFFFFF';
  const fg = tone === 'dark' ? '#FFFFFF' : C4.ink;
  return (
    <g opacity={clamp(k)}>
      <rect x={x0} y={y - h / 2} width={wpx} height={h} rx={h * 0.22} fill={bg} stroke={tone === 'dark' ? 'none' : C4.ink} strokeWidth={3} />
      <T x={x0 + wpx / 2} y={y + size * 0.36} t={t} size={size} fill={fg} rc={rc} />
    </g>
  );
};

/** One run of a comment's text; a run with `hot: n` belongs to highlight group n (1, 2…). */
export type Seg = {t: string; hot?: number};
export const commentH = (rows: number, size = 32) => 100 + rows * Math.round(size * 1.38) + 30;

/**
 * A comment as the app shows it in dark mode, redrawn: the picture and the name are GREY BLOCKS (never a real name or
 * face); the words are the commenter's own, with "…" where words are left out. `rows` are the wrapped lines;
 * `hot[n-1]` (0..1) wipes the highlighter over group n; `tick` (0..1) pops a green tick at the top right.
 * Width `w`; height = commentH(rows).
 */
export const CommentCard: React.FC<{x: number; y: number; w: number; rows: Seg[][]; k?: number; hot?: number[]; tick?: number; size?: number; rc: string; nameW?: number; likes?: number}> = ({x, y, w, rows, k = 1, hot = [], tick = 0, size = 32, rc, nameW = 190, likes = 1}) => {
  if (k <= 0.01) return null;
  const lh = Math.round(size * 1.38);
  const h = commentH(rows.length, size);
  const tx = 104;
  const hk = (s: Seg) => (s.hot ? clamp(hot[s.hot - 1] ?? 0) : 0);
  return (
    <g opacity={clamp(k)} transform={`translate(${x} ${(y + (1 - clamp(k)) * 40).toFixed(1)})`}>
      <rect x={0} y={6} width={w} height={h} rx={26} fill="rgba(0,0,0,0.35)" />
      <rect x={0} y={0} width={w} height={h} rx={26} fill="#1C1C1F" stroke="#3A3A3F" strokeWidth={2} />
      {/* picture and name: plain grey blocks */}
      <circle cx={56} cy={56} r={30} fill="#55555C" />
      <rect x={tx} y={30} width={nameW} height={24} rx={12} fill="#55555C" />
      <rect x={tx + nameW + 14} y={34} width={44} height={16} rx={8} fill="#3C3C42" />
      {/* the heart and its count */}
      <path d="M 0 8 C -16 -6 -11 -18 0 -9 C 11 -18 16 -6 0 8 Z" transform={`translate(${w - 48} 54) scale(1.25)`} fill="none" stroke="#8E8E96" strokeWidth={2.4} strokeLinejoin="round" />
      <text data-rc={`${rc}-n`} x={w - 48} y={92} textAnchor="middle" fontSize={20} fill="#8E8E96" style={BODY(600)}>{likes || ''}</text>
      {/* the words: real HTML text, so the highlighter sits exactly behind its phrase */}
      <foreignObject x={tx} y={100 - size} width={w - tx - 84} height={rows.length * lh + 12}>
        <div style={{...BODY(600), fontSize: size, lineHeight: `${lh}px`, color: '#F2F2F4', whiteSpace: 'pre'}}>
          {rows.map((row, i) => (
            <div key={i} data-rc={`${rc}-${i}`}>
              {row.map((s, j) => {
                const kk = hk(s);
                return kk > 0 ? <span key={j} style={{color: kk > 0.5 ? C4.ink : '#F2F2F4', backgroundImage: `linear-gradient(${C4.amber}, ${C4.amber})`, backgroundRepeat: 'no-repeat', backgroundSize: `${(kk * 100).toFixed(1)}% 86%`, backgroundPosition: '0 60%', borderRadius: 6, padding: '0 5px', margin: '0 -5px'}}>{s.t}</span> : <span key={j}>{s.t}</span>;
              })}
            </div>
          ))}
        </div>
      </foreignObject>
      <rect x={tx} y={h - 30} width={62} height={14} rx={7} fill="#3C3C42" />
      {tick > 0 ? <VerdictMark x={w - 14} y={10} r={44} kind="good" k={tick} /> : null}
    </g>
  );
};

/**
 * The commenters' own words under Ep04, copied from the client's screenshots of 25 December 2026 and wrapped for a
 * card 936 wide at size 32. "…" marks words left out; nothing is reworded. No account name is stored anywhere in
 * this repository, and the screenshots themselves never enter it.
 */
export const COMMENTS: Record<'first' | 'stall' | 'fast', Seg[][]> = {
  first: [[{t: '… '}, {t: 'Brakes first, clutch in right after', hot: 1}, {t: ' …'}], [{t: 'No stall, and you’re ready to move.'}]],
  stall: [[{t: 'The most common mistake … IS pulling'}], [{t: 'in the clutch while braking … '}, {t: 'Better to', hot: 1}], [{t: 'stall the bike', hot: 1}, {t: ' than '}, {t: 'increasing the', hot: 2}], [{t: 'braking distance', hot: 2}, {t: ' …'}]],
  fast: [[{t: '… it crams '}, {t: 'way too much technical info', hot: 1}], [{t: 'into 2:41 …'}]],
};

/**
 * The comments IN FULL, word for word from the client's screenshots of 25 and 26 December 2026 (client: "it's not
 * showing what exactly the comments were"). Spelling and punctuation are the commenters' own. Left out, and nothing
 * else: account names, @mentions, emoji, and (in `always`, marked "…") an insult before the quoted sentence.
 * `hot` groups are the phrases the Captain reads or answers.
 */
export const FULL: Record<'cloud' | 'mistake' | 'free' | 'always' | 'speeds', Seg[][]> = {
  cloud: [
    [{t: 'I think to clear the cloud, best way to'}], [{t: 'sum this up would be - Engine braking is'}], [{t: 'for slowing down. Emergency braking is'}],
    [{t: 'for stopping NOW. '}, {t: 'Brakes first, clutch', hot: 1}], [{t: 'in right after', hot: 1}, {t: ', NOT clutch first & breaks'}], [{t: 'after. No stall, and you’re ready to'}], [{t: 'move. Cheers!'}],
  ],
  mistake: [
    [{t: 'The most common mistake people do in'}], [{t: 'emergency braking IS pulling in the'}], [{t: 'clutch while braking, freeing the bike'}],
    [{t: 'from engine braking. '}, {t: 'Better to stall', hot: 1}], [{t: 'the bike', hot: 1}, {t: ' than '}, {t: 'increasing the braking', hot: 2}], [{t: 'distance', hot: 2}, {t: ' through something.'}],
  ],
  free: [
    [{t: 'in emergency braking u have to do', hot: 1}], [{t: 'engine braking', hot: 1}, {t: '...for every level we'}], [{t: 'should follow this...'}, {t: 'if u press clutch', hot: 2}],
    [{t: 'engine will be free and it will', hot: 2}], [{t: 'accelerate', hot: 2}, {t: '...don’t misjudge people..'}],
  ],
  always: [[{t: '… for every riders or in any situation'}], [{t: 'engine brake and revv matching is', hot: 1}], [{t: 'always important', hot: 1}, {t: '..'}]],
  speeds: [
    [{t: 'Thanks for pinning my comment! Just to'}], [{t: 'make one thing clear:'}],
    [{t: '◆ Lower speeds: '}, {t: 'brakes first, clutch in', hot: 1}], [{t: 'right after.', hot: 1}],
    [{t: '◆ Higher speeds: brakes first, '}, {t: 'let', hot: 2}], [{t: 'engine braking assist, then clutch in as', hot: 2}], [{t: 'your speed drops', hot: 2}, {t: ', before the engine stalls.'}],
    [{t: 'NEVER pull the clutch first and coast', hot: 3}, {t: ' at'}], [{t: 'high speed. You could be meeting God in'}], [{t: 'no time! Engine braking helps, but '}, {t: 'your', hot: 4}], [{t: 'brakes do the real stopping', hot: 4}, {t: '. Ride safe!'}],
  ],
};
