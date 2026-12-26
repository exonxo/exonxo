import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {COLORS, POST} from '../../brand/tokens';
import type {RiderLook} from '../../components/characters/looks';
import {HelmetFrontV3} from '../../components/characters/v3';
import {C4, T, faceWidth, pk} from '../../components/edu4/kit';
import {WordmarkWall} from '../../components/fx/BrandTexture';
import {useSafeId} from '../../components/moto/ink';
import {ramp} from '../../lib/anim';

/**
 * Ep08 group chat: a plain made-up messaging screen in the R4GE colours (not a copy of any real app).
 * Large type, one column, newest message at the bottom; everything is a pure function of the frame.
 * Riders are shown by helmet picture and bike nickname, never by a real name.
 */
export type Sender = {name: string; color: string; look?: RiderLook; me?: boolean};
export type Msg =
  | {at: number; from: Sender; kind?: 'text'; text: string}
  | {at: number; from: Sender; kind: 'post'; title: string; lines: string[]}
  | {at: number; from: Sender; kind: 'poll'; title: string; count: (f: number) => number; of: number}
  | {at: number; from: Sender; kind: 'voice'; play: number; len: number}
  | {at: number; from: Sender; kind: 'images'; n: (f: number) => number}
  | {at: number; kind: 'chip'; text: string};

export const CHAT = {left: 72, right: 1000, bubble: '#2A2A2E', ink: '#FFFFFF', dim: '#A8A8A8', bg: '#151516'} as const;
const SIZE = 56;
const LINE = 68;
const GAP = 20;
const NAME = 30;

const wrap = (t: string, size: number, maxW: number) => {
  const out: string[] = [];
  let cur = '';
  for (const word of t.split(' ')) {
    const next = cur ? `${cur} ${word}` : word;
    if (cur && faceWidth(next, 'label', size) > maxW) { out.push(cur); cur = word; } else cur = next;
  }
  if (cur) out.push(cur);
  return out;
};

/** Round helmet picture: the rider's own helmet, or a plain coloured one for the rest of the group. */
export const Avatar: React.FC<{who: Sender; x: number; y: number; r?: number}> = ({who, x, y, r = 44}) => {
  const id = useSafeId();
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs><clipPath id={id}><circle r={r} /></clipPath></defs>
      <circle r={r} fill={who.look ? '#3A3A40' : '#2F3036'} />
      <g clipPath={`url(#${id})`}>
        {who.look ? <g transform={`translate(0 ${r * 1.02}) scale(${r / 19})`}><HelmetFrontV3 look={who.look} frame={0} /></g> : (
          <g transform={`scale(${r / 44})`}>
            <path d="M -27 14 C -29 -16 -15 -31 0 -31 C 15 -31 29 -16 27 14 C 26 28 14 34 0 34 C -14 34 -26 28 -27 14 Z" fill={who.color} />
            <path d="M -22 -6 H 22 C 23 4 20 12 16 12 H -16 C -20 12 -23 4 -22 -6 Z" fill="#101114" />
            <path d="M -16 -2 H 6" stroke="rgba(255,255,255,0.4)" strokeWidth={3} strokeLinecap="round" />
          </g>
        )}
      </g>
      <circle r={r} fill="none" stroke={who.color} strokeWidth={4} />
    </g>
  );
};

/* ---------- weather pictures (scene 4): drawn, generic, no real map or product ---------- */
export type ShotKind = 'sat' | 'radar' | 'wind' | 'graph' | 'temp';
export const WeatherShot: React.FC<{kind: ShotKind; w: number; h: number; seed?: number}> = ({kind, w, h, seed = 0}) => {
  const id = useSafeId();
  const r = (i: number) => { const v = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453; return v - Math.floor(v); };
  const sea = kind === 'radar' ? '#0E2A1F' : kind === 'graph' ? '#14161C' : kind === 'temp' ? '#1B2440' : '#0B1F3A';
  return (
    <g>
      <defs><clipPath id={id}><rect width={w} height={h} rx={18} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <rect width={w} height={h} fill={sea} />
        {kind !== 'graph' ? <path d={`M ${w * 0.18} ${h} L ${w * 0.3} ${h * 0.5} L ${w * 0.46} ${h * 0.36} L ${w * 0.62} ${h * 0.44} L ${w * 0.7} ${h * 0.7} L ${w * 0.86} ${h * 0.86} L ${w} ${h} Z`} fill={kind === 'radar' ? '#17382B' : kind === 'temp' ? '#2D3A63' : '#16335A'} /> : null}
        {kind === 'sat' ? [0, 1, 2, 3, 4, 5].map((i) => <ellipse key={i} cx={w * (0.5 + 0.32 * Math.cos(i * 1.05 + seed))} cy={h * (0.5 + 0.3 * Math.sin(i * 1.05 + seed))} rx={w * (0.2 - i * 0.02)} ry={h * (0.1 - i * 0.01)} transform={`rotate(${i * 52 + seed * 30} ${w * (0.5 + 0.32 * Math.cos(i * 1.05 + seed))} ${h * (0.5 + 0.3 * Math.sin(i * 1.05 + seed))})`} fill="#E9EEF5" opacity={0.78 - i * 0.07} />) : null}
        {kind === 'radar' ? (
          <g>
            {[0.16, 0.3, 0.44].map((k) => <circle key={k} cx={w / 2} cy={h / 2} r={w * k} fill="none" stroke="#3E7D62" strokeWidth={3} />)}
            <path d={`M ${w / 2} 0 V ${h} M 0 ${h / 2} H ${w}`} stroke="#3E7D62" strokeWidth={3} />
            {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={w * (0.14 + r(i) * 0.2)} cy={h * (0.14 + r(i + 9) * 0.2)} rx={w * (0.1 - i * 0.012)} ry={h * (0.06 - i * 0.006)} fill={['#3CD070', '#B6E04A', '#FFD23A', '#FF8A2A', '#FF3B2A'][i]} opacity={0.92} />)}
            <path d={`M ${w / 2} ${h / 2} L ${w * 0.9} ${h * 0.2}`} stroke="#9CF2C8" strokeWidth={5} opacity={0.8} />
            <circle cx={w / 2} cy={h / 2} r={11} fill="#FFFFFF" />
          </g>
        ) : null}
        {kind === 'wind' ? Array.from({length: 20}, (_, i) => { const x = w * (0.1 + (i % 5) * 0.2), y = h * (0.14 + Math.floor(i / 5) * 0.24), a = -24 + r(i) * 30; return <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}><path d="M -26 0 H 22 M 10 -11 L 24 0 L 10 11" fill="none" stroke="#9FD2FF" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></g>; }) : null}
        {kind === 'temp' ? [0, 1, 2, 3].map((i) => <path key={i} d={`M 0 ${h * (0.24 + i * 0.2)} C ${w * 0.3} ${h * (0.1 + i * 0.2)}, ${w * 0.6} ${h * (0.4 + i * 0.2)}, ${w} ${h * (0.2 + i * 0.2)}`} fill="none" stroke={['#FFD23A', '#FF8A2A', '#FF5A3A', '#C9D6FF'][i]} strokeWidth={5} opacity={0.9} />) : null}
        {kind === 'graph' ? (
          <g>
            {[0.25, 0.5, 0.75].map((k) => <path key={k} d={`M 0 ${h * k} H ${w}`} stroke="#2B2F3A" strokeWidth={3} />)}
            <path d={`M ${w * 0.06} ${h * 0.7} ${[1, 2, 3, 4, 5, 6, 7].map((i) => `L ${w * (0.06 + i * 0.126)} ${h * (0.72 - r(i) * 0.46)}`).join(' ')}`} fill="none" stroke="#5AB6FF" strokeWidth={7} strokeLinejoin="round" />
            {[1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x={w * (0.03 + i * 0.126)} y={h * (0.94 - r(i + 20) * 0.16)} width={w * 0.06} height={h * 0.2} fill="#2E86DE" opacity={0.8} />)}
          </g>
        ) : null}
        <rect width={w} height={h * 0.13} fill="rgba(0,0,0,0.5)" />
        <rect x={w * 0.05} y={h * 0.045} width={w * 0.34} height={h * 0.04} rx={5} fill="rgba(255,255,255,0.7)" />
        <rect x={w * 0.76} y={h * 0.045} width={w * 0.19} height={h * 0.04} rx={5} fill="rgba(255,255,255,0.35)" />
      </g>
      <rect width={w} height={h} rx={18} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth={5} />
    </g>
  );
};

/* ---------- one message ---------- */
type Box = {h: number; node: (f: number, y: number, k: number, key: string) => React.ReactNode};
const box = (m: Msg, i: number): Box => {
  if (m.kind === 'chip') {
    const w = faceWidth(m.text, 'label', 28) + 56;
    return {h: 60, node: (_f, y, k, key) => <g key={key} opacity={k}><rect x={540 - w / 2} y={y} width={w} height={54} rx={27} fill="rgba(255,255,255,0.1)" /><T x={540} y={y + 38} t={m.text} size={28} fill={CHAT.dim} rc={`ch-${i}`} /></g>};
  }
  const me = !!m.from.me;
  const nameH = me ? 0 : 46;
  const shell = (w: number, h: number, inner: (x0: number) => React.ReactNode, fill?: string) => ({
    h,
    node: (_f: number, y: number, k: number, key: string) => {
      const x0 = me ? CHAT.right - w : CHAT.left + 116;
      const ox = me ? CHAT.right : x0;
      return (
        <g key={key} opacity={Math.min(1, k * 1.4)} transform={`translate(${ox} ${y + h}) scale(${(0.72 + 0.28 * Math.min(1, k)).toFixed(3)}) translate(${-ox} ${-(y + h)})`}>
          {me ? null : <Avatar who={m.from} x={CHAT.left + 50} y={y + h - 50} r={50} />}
          <g transform={`translate(0 ${y})`}>
            <rect x={x0} width={w} height={h} rx={28} fill={fill ?? (me ? COLORS.red : CHAT.bubble)} />
            {me ? null : <T x={x0 + 30} y={46} t={m.from.name} size={NAME} anchor="start" fill={m.from.color} rc={`nm-${i}`} />}
            {inner(x0)}
          </g>
        </g>
      );
    },
  });
  if (m.kind === 'post') {
    const w = 780;
    return shell(w, 100 + m.lines.length * 56 + 26, (x0) => (
      <g>
        <T x={x0 + 30} y={66} t={m.title} size={50} face="head" anchor="start" fill="#FFFFFF" maxW={w - 60} rc={`pt-${i}`} />
        {m.lines.map((l, j) => <T key={l} x={x0 + 30} y={134 + j * 56} t={l} size={40} anchor="start" fill="#FFFFFF" maxW={w - 60} rc={`pl-${i}-${j}`} />)}
      </g>
    ));
  }
  if (m.kind === 'poll') {
    const w = CHAT.right - CHAT.left;
    const b: Box = {
      h: 250,
      node: (f, y, k, key) => {
        const n = m.count(f);
        const bw = w - 60;
        return (
          <g key={key} opacity={Math.min(1, k * 1.4)} transform={`translate(0 ${y + (1 - Math.min(1, k)) * 30})`}>
            <rect x={CHAT.left} width={w} height={250} rx={28} fill={CHAT.bubble} stroke={COLORS.red} strokeWidth={5} />
            <T x={CHAT.left + 30} y={58} t={m.title} size={34} anchor="start" fill={CHAT.dim} rc={`po-${i}`} />
            <T x={CHAT.left + 30} y={150} t="COMING" size={58} face="head" anchor="start" fill="#FFFFFF" rc={`pc-${i}`} />
            <T x={CHAT.right - 30} y={156} t={String(n)} size={104} face="head" anchor="end" fill={COLORS.red} rc={`pn-${i}`} />
            <rect x={CHAT.left + 30} y={186} width={bw} height={30} rx={15} fill="#17171A" />
            <rect x={CHAT.left + 30} y={186} width={Math.max(30, (bw * n) / m.of)} height={30} rx={15} fill={COLORS.red} />
          </g>
        );
      },
    };
    return b;
  }
  if (m.kind === 'voice') {
    const w = 780;
    const b = shell(w, 96 + nameH + 40, () => null);
    return {
      h: b.h,
      node: (f, y, k, key) => {
        const x0 = CHAT.left + 116;
        const p = ramp(f, m.play, m.play + m.len, (t) => t);
        const on = f >= m.play && f < m.play + m.len;
        return (
          <g key={key}>
            {b.node(f, y, k, `${key}-s`)}
            <g opacity={Math.min(1, k * 1.4)} transform={`translate(${x0} ${y + nameH + 18})`}>
              <circle cx={66} cy={48} r={44} fill={COLORS.red} />
              {on ? <path d="M 52 30 V 66 M 80 30 V 66" stroke="#FFFFFF" strokeWidth={11} strokeLinecap="round" /> : <path d="M 54 28 L 88 48 L 54 68 Z" fill="#FFFFFF" />}
              {Array.from({length: 26}, (_, j) => { const hh = 12 + 62 * Math.abs(Math.sin(j * 1.7) * Math.cos(j * 0.6 + 1)); const live = on && Math.abs(j / 26 - p) < 0.07 ? 1.25 : 1; return <rect key={j} x={136 + j * 19} y={48 - (hh * live) / 2} width={10} height={hh * live} rx={5} fill={j / 26 < p ? '#FFFFFF' : '#6C6C74'} />; })}
              <T x={w - 28} y={62} t={`0:0${Math.min(3, Math.floor(p * 3.2))}`} size={34} anchor="end" fill={CHAT.dim} rc={`vt-${i}`} />
            </g>
          </g>
        );
      },
    };
  }
  if (m.kind === 'images') {
    const w = 520;
    const b = shell(w, nameH + 330, () => null);
    return {
      h: b.h,
      node: (f, y, k, key) => {
        const x0 = CHAT.left + 116;
        const n = m.n(f);
        const kinds: ShotKind[] = ['sat', 'radar', 'wind', 'graph', 'temp', 'radar', 'sat'];
        return (
          <g key={key}>
            {b.node(f, y, k, `${key}-s`)}
            <g opacity={Math.min(1, k * 1.4)} transform={`translate(${x0 + 24} ${y + nameH + 22})`}>
              {kinds.slice(0, n).map((kind, j) => <g key={j} transform={`translate(${j * 26} ${j * 6}) rotate(${(j % 2 ? 1 : -1) * (j * 0.8)} 150 140)`}><WeatherShot kind={kind} w={300} h={280} seed={j} /></g>)}
              {n > 0 ? <g transform="translate(408 250)"><circle r={38} fill={COLORS.red} /><T x={0} y={17} t={String(n)} size={48} face="head" fill="#FFFFFF" rc={`im-${i}`} /></g> : null}
            </g>
          </g>
        );
      },
    };
  }
  const lines = wrap(m.text, SIZE, me ? 860 : 700);
  const w = Math.max(...lines.map((l) => faceWidth(l, 'label', SIZE)), me ? 0 : faceWidth(m.from.name, 'label', NAME)) + 60;
  return shell(w, nameH + lines.length * LINE + 36, (x0) => <g>{lines.map((l, j) => <T key={j} x={x0 + 30} y={nameH + 58 + j * LINE} t={l} size={SIZE} anchor="start" fill="#FFFFFF" rc={`tx-${i}-${j}`} />)}</g>);
};

/** The message column. `bottom` = y of the bottom edge of the newest message; anything above `top` is cut off. */
export const Feed: React.FC<{f: number; msgs: Msg[]; bottom?: number; top?: number}> = ({f, msgs, bottom = 1290, top = 400}) => {
  const id = useSafeId();
  const live = msgs.map((m, i) => ({m, i, b: box(m, i)})).filter((x) => f >= x.m.at);
  let y = bottom;
  const out: React.ReactNode[] = [];
  for (let j = live.length - 1; j >= 0; j--) {
    const {m, i, b} = live[j];
    const k = pk(f, m.at, 5);
    y -= b.h * Math.min(1, k);
    // a message leaves before it reaches the header, so nothing is ever half hidden under it
    const vis = Math.max(0, Math.min(1, (y - top) / 36));
    if (vis > 0) out.push(b.node(f, y, k * vis, `m${i}`));
    y -= GAP * Math.min(1, k);
  }
  return (
    <g>
      <defs><clipPath id={id}><rect x={0} y={top} width={1080} height={1920 - top} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>{out}</g>
    </g>
  );
};

/** Chat ground: charcoal with the faint wordmark wall. */
export const ChatGround: React.FC = () => <AbsoluteFill style={{background: CHAT.bg}}><WordmarkWall color="#1B1B1D" tile={230} /></AbsoluteFill>;

/** Header bar (scenes without the series band): logo picture, group name, member count. Sits under the top safe line. */
export const ChatHeader: React.FC<{sub?: string}> = ({sub = '42 MEMBERS'}) => (
  <AbsoluteFill>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 388, background: '#1E1E21', borderBottom: '3px solid rgba(255,255,255,0.08)'}} />
    <div style={{position: 'absolute', left: 72, top: 262, width: 100, height: 100, borderRadius: 50, background: POST.charcoal, border: `4px solid ${COLORS.red}`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
      <Img src={staticFile('brand/r4ge-logo-white.png')} style={{width: 74, display: 'block'}} />
    </div>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <T x={196} y={308} t="SUNDAY RIDES" size={46} face="head" anchor="start" fill="#FFFFFF" rc="hd-1" />
      <T x={198} y={352} t={sub} size={28} anchor="start" fill={CHAT.dim} rc="hd-2" />
    </svg>
  </AbsoluteFill>
);

/** The reply box: text typed so far, caret, send button. `typed` 0..1; `flash` 0..1 lights the send button. */
export const Composer: React.FC<{f: number; text: string; typed: number; y?: number; flash?: number; tag?: string}> = ({f, text, typed, y = 1200, flash = 0, tag}) => {
  const shown = text.slice(0, Math.round(text.length * Math.max(0, Math.min(1, typed))));
  const w = faceWidth(shown, 'label', 40);
  return (
    <g transform={`translate(0 ${y})`}>
      <rect x={CHAT.left} width={790} height={92} rx={46} fill="#232326" stroke="rgba(255,255,255,0.16)" strokeWidth={3} />
      {shown ? <T x={CHAT.left + 36} y={60} t={shown} size={40} anchor="start" fill="#FFFFFF" rc="cp" /> : <T x={CHAT.left + 36} y={60} t="Message" size={40} anchor="start" fill="#6C6C74" rc="cp" />}
      {Math.floor(f / 8) % 2 === 0 && typed < 1 ? <rect x={CHAT.left + 40 + w} y={24} width={4} height={46} fill={COLORS.red} /> : null}
      <circle cx={CHAT.right - 46} cy={46} r={46 + 6 * flash} fill={COLORS.red} />
      <path d={`M ${CHAT.right - 62} 30 L ${CHAT.right - 26} 46 L ${CHAT.right - 62} 62 L ${CHAT.right - 54} 46 Z`} fill="#FFFFFF" />
      {tag ? <g><rect x={CHAT.right - faceWidth(tag, 'label', 32) - 56} y={108} width={faceWidth(tag, 'label', 32) + 56} height={62} rx={31} fill="#FFFFFF" /><T x={CHAT.right - 28} y={151} t={tag} size={32} anchor="end" fill={C4.ink} rc="cp-tag" /></g> : null}
    </g>
  );
};
