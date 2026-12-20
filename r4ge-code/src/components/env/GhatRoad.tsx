import React from 'react';
import {AbsoluteFill} from 'remotion';
import {hash, noise1} from '../../lib/anim';
import {Bird, H, VGrad, W, rnd, tiles, useSvgId, wrap} from './common';

/**
 * Sunrise sweeper on a Bengal-plains highway near Kolkata, side view — premium travel-film look
 * (ART-V2 v2.1). (Component keeps its historical "Ghat" name so scene files stay unchanged.)
 * Flat horizon with a low golden sun (soft disc + bloom, no rays), blue sky warming to the horizon,
 * hazy village groves, mist lying over green paddy fields, a pond mirroring the sky, coconut and
 * toddy palms, banana and bamboo clumps; a clean W-beam crash barrier and a chevron board because
 * the road sweeps gently; fresh asphalt with crisp markings and road studs.
 * Riders face RIGHT; place them at GHAT.groundY with GHAT.pxPerCm. `children` sit between the
 * road surface and the foreground (grassy embankment, defocused).
 */
export const GHAT = {
  groundY: 1480,
  pxPerCm: 3.2,
  roadTop: 1330,
  roadBottom: 1545,
} as const;

const HORIZON = 1078;

const P = {
  // sky: zenith blue -> clear blue -> haze -> warm sunrise at the (flat) horizon
  sky: [
    [0, '#2A64C2'], [0.15, '#3D7DD5'], [0.29, '#69A1E2'], [0.39, '#A4C6E8'],
    [0.47, '#E9DCC8'], [0.52, '#FDD3A0'], [0.565, '#FFC27F'], [0.6, '#FFD3A2'], [1, '#FFE6C6'],
  ] as [number, string][],
  sunCore: '#FFFBEA', sunWarm: '#FFE2A0', sunGlow: '#FFB45E',
  mist: '#F7E9D8',
  groveFar: '#B7BCCB', groveMid: '#8FA3A6',
  field: ['#A9BE97', '#93B47A', '#7FAA5E', '#6E9F4E', '#5E9443', '#4F873A'],
  bund: '#C9CF9A',
  palm: {far: '#6F8A79', mid: '#3F6447', dark: '#2A4A30', lit: '#5F8E4A', trunk: '#6B5B4C', trunkLit: '#9A8670'},
  banana: {shade: '#3C7234', lit: '#6FA84C', hi: '#9CC765'},
  bamboo: {shade: '#355F2E', lit: '#5E9142', culm: '#8E9A5A'},
  asphaltHi: '#3A3D44', asphalt: '#2C2E33', asphaltLo: '#232529',
  edge: '#F2F2F0', yellow: '#E6B620',
  shoulder: '#77726B', shoulderLo: '#5A5652',
  grass: '#4E8A3E', grassMid: '#2F5E2E', grassLo: '#162E1A',
  steelHi: '#F3F5F7', steel: '#BCC4CC', steelMid: '#8D97A2', steelLo: '#6D7782', steelLine: '#3B4249',
};

/** Quadratic bezier point. */
const qp = (t: number, a: [number, number], c: [number, number], b: [number, number]): [number, number] => [
  (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0],
  (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1],
];

/** Coconut palm: curved slender trunk, drooping feathery fronds. Base at (0,0), height h. */
const CoconutPalm: React.FC<{x: number; y: number; h: number; seed: number; frame: number; color: string; lit?: string; trunk: string}> = ({x, y, h, seed, frame, color, lit, trunk}) => {
  const lean = (hash(seed) * 0.22 + (hash(seed + 1) > 0 ? 0.08 : -0.08)) * h;
  const top: [number, number] = [lean, -h];
  const tw = Math.max(2, h * 0.022);
  const n = 10;
  const sway = Math.sin(frame * 0.05 + seed) * 0.04;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      <path d={`M ${-tw} 0 Q ${lean * 0.15 - tw} ${-h * 0.55} ${top[0] - tw * 0.6} ${top[1]} L ${top[0] + tw * 0.6} ${top[1]} Q ${lean * 0.15 + tw} ${-h * 0.55} ${tw} 0 Z`} fill={trunk} />
      {Array.from({length: n}).map((_, i) => {
        const a = -Math.PI / 2 + ((i / (n - 1)) - 0.5) * Math.PI * 1.9 + hash(seed * 3 + i) * 0.15 + sway;
        const L = h * (0.24 + 0.06 * rnd(seed + i));
        const dx = Math.cos(a);
        const dy = Math.sin(a);
        const droop = 0.35 + 0.45 * Math.abs(dx);
        const c: [number, number] = [top[0] + dx * L * 0.55, top[1] + dy * L * 0.55 - L * 0.12];
        const tip: [number, number] = [top[0] + dx * L, top[1] + dy * L * 0.6 + L * droop];
        const leaflets: string[] = [];
        for (let t = 0.12; t <= 0.96; t += 0.07) {
          const [px, py] = qp(t, top, c, tip);
          const ll = L * 0.16 * (1 - t * 0.55);
          leaflets.push(`M ${px.toFixed(1)} ${py.toFixed(1)} l ${(dx * ll * 0.4 - ll * 0.25).toFixed(1)} ${(ll * 0.9).toFixed(1)}`);
          leaflets.push(`M ${px.toFixed(1)} ${py.toFixed(1)} l ${(dx * ll * 0.4 + ll * 0.25).toFixed(1)} ${(ll * 0.9).toFixed(1)}`);
        }
        const isLit = lit && dx > -0.1 && dy < 0.2;
        return (
          <g key={i}>
            <path d={`M ${top[0]} ${top[1]} Q ${c[0]} ${c[1]} ${tip[0]} ${tip[1]}`} stroke={isLit ? lit : color} strokeWidth={Math.max(1.2, h * 0.01)} fill="none" strokeLinecap="round" />
            <path d={leaflets.join(' ')} stroke={isLit ? lit : color} strokeWidth={Math.max(1, h * 0.007)} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
      <circle cx={top[0]} cy={top[1] + h * 0.01} r={h * 0.028} fill={color} />
    </g>
  );
};

/** Toddy (palmyra) palm: straight trunk, round spiky crown of fan leaves. */
const ToddyPalm: React.FC<{x: number; y: number; h: number; seed: number; color: string; lit?: string; trunk: string}> = ({x, y, h, seed, color, lit, trunk}) => {
  const tw = Math.max(2.5, h * 0.03);
  const cy = -h;
  const R = h * 0.17;
  const fans: React.ReactNode[] = [];
  const n = 11;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + hash(seed + i) * 0.3;
    const cx0 = Math.cos(a) * R * 0.35;
    const cy0 = cy + Math.sin(a) * R * 0.3;
    const pts: string[] = [];
    const spread = 0.55;
    for (let j = 0; j <= 8; j++) {
      const b = a - spread / 2 + (j / 8) * spread;
      const rr = R * (j % 2 ? 0.78 : 1) * (0.85 + 0.15 * rnd(seed + i * 3));
      pts.push(`${(cx0 + Math.cos(b) * rr).toFixed(1)} ${(cy0 + Math.sin(b) * rr * 0.85).toFixed(1)}`);
    }
    const isLit = lit && Math.cos(a) > -0.2 && Math.sin(a) < 0.3;
    fans.push(<path key={i} d={`M ${cx0.toFixed(1)} ${cy0.toFixed(1)} L ${pts.join(' L ')} Z`} fill={isLit ? lit : color} />);
  }
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      <path d={`M ${-tw} 0 L ${-tw * 0.75} ${cy} L ${tw * 0.75} ${cy} L ${tw} 0 Z`} fill={trunk} />
      <circle cx={0} cy={cy} r={R * 0.55} fill={color} />
      {fans}
    </g>
  );
};

/** Banana clump: a few broad arching leaves on short pseudo-stems. */
const BananaClump: React.FC<{x: number; y: number; h: number; seed: number; frame: number}> = ({x, y, h, seed, frame}) => {
  const C = P.banana;
  const leaves: React.ReactNode[] = [];
  const stems = 3;
  for (let s = 0; s < stems; s++) {
    const sx = (s - 1) * h * 0.16 + hash(seed + s) * h * 0.05;
    const sh = h * (0.45 + 0.2 * rnd(seed + s * 2));
    leaves.push(<path key={`st${s}`} d={`M ${sx - h * 0.025} 0 L ${sx - h * 0.018} ${-sh} L ${sx + h * 0.018} ${-sh} L ${sx + h * 0.025} 0 Z`} fill="#6E8F48" />);
    const nl = 5;
    for (let i = 0; i < nl; i++) {
      const side = i % 2 ? 1 : -1;
      const a = -Math.PI / 2 + side * (0.35 + 0.28 * (i / nl)) + Math.sin(frame * 0.06 + seed + i) * 0.03;
      const L = h * (0.42 + 0.12 * rnd(seed * 5 + s * 7 + i));
      const bx = sx;
      const by = -sh;
      const tx = bx + Math.cos(a) * L;
      const ty = by + Math.sin(a) * L * 0.75 + L * 0.28;
      const mx = bx + Math.cos(a) * L * 0.5;
      const my = by + Math.sin(a) * L * 0.62 - L * 0.06;
      const wdt = L * 0.17;
      const nx = -Math.sin(a) * wdt;
      const ny = Math.cos(a) * wdt;
      const lit = Math.cos(a) > 0;
      leaves.push(
        <g key={`l${s}-${i}`}>
          <path d={`M ${bx} ${by} Q ${mx + nx} ${my + ny} ${tx} ${ty} Q ${mx - nx} ${my - ny} ${bx} ${by} Z`} fill={lit ? C.lit : C.shade} />
          <path d={`M ${bx} ${by} Q ${mx} ${my} ${tx} ${ty}`} stroke={lit ? C.hi : '#5C8A43'} strokeWidth={Math.max(1, h * 0.006)} fill="none" opacity={0.8} />
        </g>,
      );
    }
  }
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>{leaves}</g>
  );
};

/** Bamboo clump: arching culms with feathery leaf sprays. */
const BambooClump: React.FC<{x: number; y: number; h: number; seed: number; frame: number}> = ({x, y, h, seed, frame}) => {
  const C = P.bamboo;
  const culms: React.ReactNode[] = [];
  const sprays: React.ReactNode[] = [];
  const n = 11;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) - 0.5;
    const base: [number, number] = [t * h * 0.12, 0];
    const L = h * (0.75 + 0.3 * rnd(seed + i));
    const ang = -Math.PI / 2 + t * 1.5 + hash(seed * 2 + i) * 0.12 + Math.sin(frame * 0.05 + i + seed) * 0.02;
    const tip: [number, number] = [base[0] + Math.cos(ang) * L * 0.85, base[1] + Math.sin(ang) * L * 0.85 + Math.abs(t) * L * 0.35];
    const c: [number, number] = [base[0] + Math.cos(ang) * L * 0.6, base[1] + Math.sin(ang) * L * 0.75];
    culms.push(<path key={i} d={`M ${base[0]} ${base[1]} Q ${c[0]} ${c[1]} ${tip[0]} ${tip[1]}`} stroke={C.culm} strokeWidth={Math.max(1, h * 0.008)} fill="none" />);
    for (let j = 0; j < 14; j++) {
      const u = 0.32 + (j / 13) * 0.68;
      const [px, py] = qp(u, base, c, tip);
      const r = h * (0.03 + 0.025 * rnd(seed + i * 9 + j));
      const lit = px > 0 && py < -h * 0.5;
      sprays.push(
        <ellipse key={`${i}-${j}`} cx={px} cy={py + r * 0.3} rx={r * 1.9} ry={r * 0.36} transform={`rotate(${(Math.cos(ang) * 40 + hash(i * 5 + j) * 35).toFixed(1)} ${px.toFixed(1)} ${(py + r * 0.3).toFixed(1)})`}
          fill={lit ? C.lit : C.shade} />,
      );
    }
  }
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      {culms}
      {sprays}
    </g>
  );
};

/** Distant tree-line skyline (village groves) with palm crowns poking above. */
const grovePath = (scroll: number, factor: number, baseY: number, amp: number, seed: number) => {
  const pts: string[] = [];
  for (let x = -24; x <= W + 24; x += 6) {
    const wx = x + scroll * factor;
    const n = 0.5 + 0.5 * noise1(wx / 140, seed) * 0.8 + 0.2 * noise1(wx / 23, seed + 4);
    const gap = noise1(wx / 400, seed + 9) > 0.45 ? 0.25 : 1;
    pts.push(`${x} ${(baseY - amp * Math.max(0.08, n) * gap).toFixed(1)}`);
  }
  return `M -24 ${baseY + 60} L ${pts.join(' L ')} L ${W + 24} ${baseY + 60} Z`;
};

/** chevrons: curve boards (off when a staggered group is shown: MSF = single file in real corners). */
export const GhatRoad: React.FC<{frame: number; scroll: number; children?: React.ReactNode; speedBlur?: number; chevrons?: boolean}> = ({frame, scroll, children, speedBlur = 1, chevrons = true}) => {
  const id = useSvgId('gh');
  const {roadTop, roadBottom} = GHAT;
  const sunX = 930;
  const sunY = 1008;

  const barrierF = 0.95;
  const postPer = 150;
  const postOff = wrap(scroll * barrierF, postPer);
  const railTop = roadTop - 74;
  const railH = 30;

  const fgPath = (() => {
    const pts: string[] = [];
    for (let x = -20; x <= W + 20; x += 20) {
      const wx = x + scroll * 1.3;
      pts.push(`${x} ${(roadBottom + 22 + 16 * (0.5 + 0.5 * noise1(wx / 160, 5))).toFixed(1)}`);
    }
    return `M -20 ${H} L ${pts.join(' L ')} L ${W + 20} ${H} Z`;
  })();

  // paddy-field bands from the horizon down to the barrier (taller as they come nearer)
  const fieldBands: {y0: number; y1: number; f: number}[] = [];
  {
    let y = HORIZON;
    let hgt = 8;
    for (let i = 0; y < roadTop; i++) {
      fieldBands.push({y0: y, y1: y + hgt, f: 0.04 + (y - HORIZON) / (roadTop - HORIZON) * 0.55});
      y += hgt;
      hgt *= 1.32;
    }
  }

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <VGrad id={`${id}-sky`} stops={P.sky} />
          <radialGradient id={`${id}-bloom`} cx={sunX} cy={sunY} r={820} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#FFF2CF" stopOpacity={0.95} />
            <stop offset={0.12} stopColor={P.sunWarm} stopOpacity={0.7} />
            <stop offset={0.38} stopColor={P.sunGlow} stopOpacity={0.26} />
            <stop offset={1} stopColor={P.sunGlow} stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${id}-core`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor="#FFFFFF" stopOpacity={1} />
            <stop offset={0.22} stopColor="#FFF3CC" stopOpacity={0.95} />
            <stop offset={0.45} stopColor="#FFD98A" stopOpacity={0.5} />
            <stop offset={1} stopColor="#FFC060" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${id}-disc`} cx={0.45} cy={0.4} r={0.6}>
            <stop offset={0} stopColor="#FFFBE8" />
            <stop offset={0.55} stopColor="#FFEAA6" />
            <stop offset={1} stopColor="#FFCB62" />
          </radialGradient>
          <radialGradient id={`${id}-haloH`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor="#FFE7B8" stopOpacity={0.8} />
            <stop offset={1} stopColor="#FFC98A" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${id}-scatter`} cx={sunX} cy={sunY + 60} r={640} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#FFE3B8" stopOpacity={0.55} />
            <stop offset={1} stopColor="#FFE3B8" stopOpacity={0} />
          </radialGradient>
          <VGrad id={`${id}-mist`} stops={[[0, P.mist, 0], [0.6, P.mist, 0.7], [1, P.mist, 0]]} />
          <VGrad id={`${id}-fieldHaze`} stops={[[0, P.mist, 0.5], [0.35, P.mist, 0.2], [1, P.mist, 0]]} />
          <VGrad id={`${id}-pond`} stops={[[0, '#FFD9A8'], [0.35, '#CFD6DE'], [1, '#7EA8DA']]} />
          <VGrad id={`${id}-road`} stops={[[0, P.asphaltHi], [0.3, P.asphalt], [1, P.asphaltLo]]} />
          <VGrad id={`${id}-rail`} stops={[[0, P.steelHi], [0.22, P.steel], [0.48, P.steelLo], [0.56, P.steelMid], [0.78, P.steelHi], [1, P.steelMid]]} />
          <VGrad id={`${id}-post`} x2={1} y2={0} stops={[[0, P.steelLo], [0.5, P.steel], [1, P.steelHi]]} />
          <VGrad id={`${id}-sign`} x1={1} y1={0} x2={0} y2={1} stops={[[0, '#FFD84A'], [1, '#E3AE18']]} />
          <VGrad id={`${id}-fg`} stops={[[0, '#55863F'], [0.1, '#3F7234'], [0.35, '#2A5229'], [1, P.grassLo]]} />
          <VGrad id={`${id}-fgshade`} stops={[[0, '#000', 0], [1, '#000', 0.35]]} />
          <radialGradient id={`${id}-sheen`} cx={sunX} cy={roadTop} r={520} gradientUnits="userSpaceOnUse">
            <stop offset={0} stopColor="#FFD9A6" stopOpacity={0.22} />
            <stop offset={1} stopColor="#FFD9A6" stopOpacity={0} />
          </radialGradient>
          <filter id={`${id}-cloud`} x="-30%" y="-100%" width="160%" height="300%">
            <feGaussianBlur stdDeviation="9 3.5" />
          </filter>
          <filter id={`${id}-soft`} x="-20%" y="-80%" width="140%" height="260%">
            <feGaussianBlur stdDeviation="12 6" />
          </filter>
          <filter id={`${id}-haze1`} x="-5%" y="-20%" width="110%" height="140%">
            <feGaussianBlur stdDeviation="1.2" />
          </filter>
          <filter id={`${id}-glint`} x="-50%" y="-200%" width="200%" height="500%">
            <feGaussianBlur stdDeviation="2" />
          </filter>
          <filter id={`${id}-fgblur`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation={`${(3 + 12 * speedBlur).toFixed(1)} 3`} />
          </filter>
          <filter id={`${id}-dof`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={`${(8 + 14 * speedBlur).toFixed(1)} 7`} />
          </filter>
        </defs>

        {/* sky */}
        <rect width={W} height={H} fill={`url(#${id}-sky)`} />

        {/* high cirrus + a few soft, sun-warmed morning wisps (blurred, no outlines) */}
        <g filter={`url(#${id}-cloud)`}>
          {[
            {x: 160, y: 190, w: 520, n: 5, o: 0.42, c: '#FFFFFF', tilt: -4},
            {x: 760, y: 150, w: 460, n: 4, o: 0.32, c: '#FFFFFF', tilt: -3},
            {x: 520, y: 300, w: 380, n: 4, o: 0.3, c: '#F4F8FF', tilt: -5},
            {x: 230, y: 640, w: 560, n: 6, o: 0.45, c: '#FFEBDD', tilt: -2},
            {x: 620, y: 860, w: 520, n: 5, o: 0.5, c: '#FFE0C0', tilt: -1},
            {x: 120, y: 950, w: 420, n: 4, o: 0.45, c: '#FFD9B8', tilt: 0},
          ].map((c, i) => {
            const x = wrap(c.x - scroll * 0.006 - frame * 0.15 + 300, W + 800) - 400;
            return (
              <g key={i} opacity={c.o} transform={`translate(${x.toFixed(1)} ${c.y}) rotate(${c.tilt})`}>
                {Array.from({length: c.n}).map((_, j) => {
                  const t = j / (c.n - 1) - 0.5;
                  const len = c.w * (0.3 + 0.35 * rnd(i * 11 + j));
                  return <ellipse key={j} cx={t * c.w * 0.7 + hash(i * 7 + j) * 30} cy={hash(i * 3 + j) * 14 + t * 10} rx={len / 2} ry={3 + rnd(i * 5 + j * 2) * 7} fill={c.c} />;
                })}
              </g>
            );
          })}
        </g>

        {/* low golden sun: bloom, horizontal halo, clean disc (no rays) */}
        <circle cx={sunX} cy={sunY} r={820} fill={`url(#${id}-bloom)`} />
        <ellipse cx={sunX} cy={sunY + 20} rx={640} ry={60} fill={`url(#${id}-haloH)`} opacity={0.6} />
        <circle cx={sunX} cy={sunY} r={200} fill={`url(#${id}-core)`} />
        <circle cx={sunX} cy={sunY} r={50} fill={`url(#${id}-disc)`} />

        {/* distant birds (egrets heading out over the fields) */}
        {[0, 1, 2, 3].map((i) => {
          const bx = wrap(200 + i * 46 + frame * 1.4 - scroll * 0.01, 1400) - 160;
          const by = 760 + (i % 2) * 22 + i * 10 + noise1(frame / 40 + i, i) * 10;
          return <Bird key={i} x={bx} y={by} s={10 - i * 1.2} frame={frame} seed={i} ink="#3A4552" />;
        })}

        {/* far village groves on the flat horizon: hazy, no outlines */}
        <g filter={`url(#${id}-haze1)`}>
          <path d={grovePath(scroll, 0.02, HORIZON, 26, 3)} fill={P.groveFar} />
          {tiles(scroll, 0.02, 70, 11, 100).map(({k, x}) => {
            if (rnd(k * 2.1) < 0.55) return null;
            return <CoconutPalm key={k} x={x} y={HORIZON - 8} h={44 + rnd(k) * 20} seed={k} frame={frame} color={P.groveFar} trunk={P.groveFar} />;
          })}
        </g>
        {/* sun burning through the far groves */}
        <circle cx={sunX} cy={sunY} r={130} fill={`url(#${id}-core)`} opacity={0.5} />
        <g filter={`url(#${id}-haze1)`}>
          <path d={grovePath(scroll, 0.05, HORIZON + 14, 44, 7)} fill={P.groveMid} />
          {tiles(scroll, 0.05, 90, 31, 100).map(({k, x}) => {
            if (rnd(k * 3.7) < 0.5) return null;
            const toddy = rnd(k * 1.9) > 0.6;
            const h = 70 + rnd(k) * 36;
            return toddy
              ? <ToddyPalm key={k} x={x} y={HORIZON + 4} h={h} seed={k} color={P.groveMid} trunk={P.groveMid} />
              : <CoconutPalm key={k} x={x} y={HORIZON + 4} h={h} seed={k} frame={frame} color={P.groveMid} trunk={P.groveMid} />;
          })}
        </g>
        <rect width={W} height={H} fill={`url(#${id}-scatter)`} opacity={0.8} />

        {/* paddy fields: flat bands, hazed in the distance, crisper and greener up close */}
        {fieldBands.map((b, i) => {
          const c = P.field[Math.min(P.field.length - 1, Math.floor(((b.y0 - HORIZON) / (roadTop - HORIZON)) * P.field.length))];
          return (
            <g key={i}>
              <rect x={0} y={b.y0} width={W} height={b.y1 - b.y0 + 1} fill={c} opacity={i % 2 ? 1 : 0.92} />
              <rect x={0} y={b.y0} width={W} height={Math.max(1, (b.y1 - b.y0) * 0.08)} fill={P.bund} opacity={0.45} />
              {/* bund dividers crossing each band (parallax by depth) */}
              {tiles(scroll, b.f, 260 + i * 40, i * 77, 100).map(({k, x}) => {
                if (rnd(k * 1.3 + i) < 0.4) return null;
                const sk = (b.y1 - b.y0) * 1.6;
                return <path key={k} d={`M ${x} ${b.y0} L ${x - sk} ${b.y1}`} stroke={P.bund} strokeWidth={Math.max(1, (b.y1 - b.y0) * 0.06)} opacity={0.4} />;
              })}
            </g>
          );
        })}
        {/* the pond: mirrors the warm horizon and blue sky, glints toward the sun */}
        {tiles(scroll, 0.32, 1500, 200, 600).map(({k, x}) => {
          const pw = 300 + rnd(k) * 160;
          const py = 1188;
          return (
            <g key={k}>
              <path d={`M ${x - pw / 2} ${py} Q ${x - pw * 0.3} ${py - 14} ${x} ${py - 12} Q ${x + pw * 0.35} ${py - 12} ${x + pw / 2} ${py + 2} Q ${x + pw * 0.3} ${py + 30} ${x} ${py + 30} Q ${x - pw * 0.4} ${py + 30} ${x - pw / 2} ${py} Z`}
                fill={`url(#${id}-pond)`} />
              <path d={`M ${x - pw / 2} ${py} Q ${x - pw * 0.3} ${py - 14} ${x} ${py - 12} Q ${x + pw * 0.35} ${py - 12} ${x + pw / 2} ${py + 2}`} stroke="#4C7A3E" strokeWidth={3} fill="none" opacity={0.7} />
              {[0, 1, 2, 3].map((j) => (
                <rect key={j} x={x - pw * 0.3 + hash(k + j) * pw * 0.25 + Math.sin(frame * 0.1 + j) * 6} y={py - 4 + j * 7} width={pw * (0.18 + 0.1 * rnd(j + k))} height={1.6} fill="#FFFFFF" opacity={0.55} />
              ))}
              {/* reflected palm */}
              <path d={`M ${x + pw * 0.22} ${py - 10} l 3 34`} stroke="#5B6E5E" strokeWidth={3} opacity={0.35} />
            </g>
          );
        })}
        {/* mist lying over the paddy */}
        <rect x={0} y={HORIZON - 30} width={W} height={roadTop - HORIZON} fill={`url(#${id}-fieldHaze)`} />
        <g filter={`url(#${id}-soft)`}>
          {[0, 1, 2, 3, 4].map((i) => {
            const x = wrap(i * 300 - scroll * 0.12 - frame * 0.4, W + 900) - 450;
            return <ellipse key={i} cx={x} cy={1110 + (i % 3) * 26} rx={240 + i * 40} ry={14 + (i % 2) * 8} fill={P.mist} opacity={0.65} />;
          })}
        </g>

        {/* mid-distance palms, banana + bamboo clumps along the field edge, lightly hazed */}
        <g opacity={0.92}>
          {tiles(scroll, 0.3, 210, 60, 400).map(({k, x}) => {
            const r0 = rnd(k * 4.1);
            if (r0 < 0.35) return null;
            const kind = rnd(k * 2.3);
            const gy = 1160 + rnd(k * 7.7) * 20;
            const h = 150 + rnd(k) * 60;
            if (kind < 0.45) return <CoconutPalm key={k} x={x} y={gy} h={h} seed={k + 3} frame={frame} color={P.palm.far} trunk="#8C8A7A" />;
            if (kind < 0.7) return <ToddyPalm key={k} x={x} y={gy} h={h * 0.85} seed={k + 3} color={P.palm.far} trunk="#8C8A7A" />;
            return <BambooClump key={k} x={x} y={gy} h={h * 0.6} seed={k} frame={frame} />;
          })}
          <rect x={0} y={1000} width={W} height={200} fill={`url(#${id}-mist)`} opacity={0.5} />
        </g>
        {/* nearer roadside clumps just beyond the barrier */}
        {tiles(scroll, 0.62, 330, 150, 400).map(({k, x}) => {
          const r0 = rnd(k * 5.3);
          if (r0 < 0.3) return null;
          const kind = rnd(k * 1.7);
          const gy = roadTop - 10 + rnd(k * 3.1) * 20;
          if (kind < 0.4) return <CoconutPalm key={k} x={x} y={gy} h={330 + rnd(k) * 120} seed={k * 7} frame={frame} color={P.palm.mid} lit={P.palm.lit} trunk={P.palm.trunkLit} />;
          if (kind < 0.6) return <ToddyPalm key={k} x={x} y={gy} h={280 + rnd(k) * 80} seed={k * 7} color={P.palm.mid} lit={P.palm.lit} trunk={P.palm.trunk} />;
          if (kind < 0.8) return <BananaClump key={k} x={x} y={gy} h={190 + rnd(k) * 50} seed={k * 7} frame={frame} />;
          return <BambooClump key={k} x={x} y={gy} h={230 + rnd(k) * 60} seed={k * 7} frame={frame} />;
        })}

        {/* field-side shoulder + clean W-beam crash barrier */}
        <rect x={0} y={roadTop - 22} width={W} height={22} fill={P.shoulder} />
        <rect x={0} y={roadTop - 22} width={W} height={4} fill="#9A948B" />
        {Array.from({length: Math.ceil(W / postPer) + 2}).map((_, i) => {
          const x = i * postPer - postOff;
          return (
            <g key={i}>
              <ellipse cx={x - 10} cy={roadTop - 6} rx={22} ry={4} fill="#000" opacity={0.18} />
              <rect x={x - 7} y={railTop - 4} width={14} height={roadTop - railTop - 2} fill={`url(#${id}-post)`} />
              {/* delineator reflector */}
              <rect x={x - 6} y={railTop - 16} width={12} height={12} rx={2} fill="#F7A21B" />
              <rect x={x - 3} y={railTop - 13} width={4} height={6} rx={1} fill="#FFE2A0" />
            </g>
          );
        })}
        <rect x={-10} y={railTop} width={W + 20} height={railH} fill={`url(#${id}-rail)`} />
        <line x1={-10} y1={railTop} x2={W + 10} y2={railTop} stroke={P.steelLine} strokeWidth={1.2} opacity={0.6} />
        <line x1={-10} y1={railTop + railH} x2={W + 10} y2={railTop + railH} stroke={P.steelLine} strokeWidth={1.2} opacity={0.6} />
        {/* bolts / splice plates */}
        {Array.from({length: Math.ceil(W / (postPer * 2)) + 2}).map((_, i) => {
          const x = i * postPer * 2 - wrap(scroll * barrierF, postPer * 2);
          return <rect key={i} x={x - 2} y={railTop + 4} width={4} height={railH - 8} fill={P.steelLo} opacity={0.5} />;
        })}
        {/* sun catching the top of the rail */}
        <rect x={0} y={railTop + 1} width={W} height={3} fill={`url(#${id}-sheen)`} />

        {/* chevron curve board every so often (behind the barrier) */}
        {chevrons && tiles(scroll, barrierF, 1900, 500).map(({k, x}) => (
          <g key={k} transform={`translate(${x} ${roadTop - 22})`}>
            <rect x={-5} y={-300} width={10} height={300} fill={`url(#${id}-post)`} />
            <rect x={-82} y={-318} width={164} height={104} rx={6} fill="#2A2E33" />
            <rect x={-77} y={-313} width={154} height={94} rx={4} fill={`url(#${id}-sign)`} />
            {[-44, -4, 36].map((dx) => (
              <path key={dx} d={`M ${dx - 12} -301 L ${dx + 18} -266 L ${dx - 12} -231 L ${dx + 6} -231 L ${dx + 36} -266 L ${dx + 6} -301 Z`} fill="#16181B" />
            ))}
            {/* reflective sheen */}
            <path d="M -77 -313 L 20 -313 L -40 -219 L -77 -219 Z" fill="#FFFFFF" opacity={0.12} />
          </g>
        ))}

        {/* road */}
        <rect x={0} y={roadTop} width={W} height={roadBottom - roadTop} fill={`url(#${id}-road)`} />
        <rect x={0} y={roadTop} width={W} height={roadBottom - roadTop} fill={`url(#${id}-sheen)`} />
        {/* subtle wheel-path polish in each lane */}
        {[1372, 1398, 1470, 1500].map((y, i) => (
          <rect key={i} x={0} y={y} width={W} height={9} fill="#3B3E45" opacity={0.35} />
        ))}
        {/* crisp edge lines */}
        <rect x={0} y={roadTop + 8} width={W} height={7} fill={P.edge} />
        <rect x={0} y={roadBottom - 20} width={W} height={8} fill={P.edge} />
        {/* centre line: double solid yellow (no overtaking on the curve) */}
        <rect x={0} y={1424} width={W} height={6} fill={P.yellow} />
        <rect x={0} y={1438} width={W} height={6} fill={P.yellow} />
        {/* reflective road studs between the yellow lines + on the edge lines */}
        {Array.from({length: Math.ceil(W / 180) + 2}).map((_, i) => {
          const x = i * 180 - wrap(scroll, 180);
          return (
            <g key={i}>
              <rect x={x - 8} y={1430} width={16} height={8} rx={2} fill="#E9EDF0" />
              <rect x={x - 6} y={1431} width={5} height={3} fill="#FFFFFF" />
              <rect x={x + 82} y={roadTop + 8} width={12} height={6} rx={2} fill="#F7F7F2" />
            </g>
          );
        })}
        {/* warm glints on the road surface */}
        <g filter={`url(#${id}-glint)`}>
          {Array.from({length: 5}).map((_, i) => {
            const x = wrap(-scroll + i * 300 + hash(i) * 80, 1500) - 200;
            return <rect key={i} x={x} y={roadTop + 26 + i * 16} width={90 + i * 10} height={2} fill="#FFD8A8" opacity={0.3} />;
          })}
        </g>
        {/* near shoulder */}
        <rect x={0} y={roadBottom} width={W} height={26} fill={P.shoulderLo} />
        <rect x={0} y={roadBottom} width={W} height={3} fill="#1C1D20" opacity={0.5} />

        {children}

        {/* foreground: grassy embankment with shrubs and wildflowers, moves fastest, defocused */}
        <g filter={speedBlur > 0.05 ? `url(#${id}-fgblur)` : undefined}>
          <path d={fgPath} fill={`url(#${id}-fg)`} />
          {/* cast shadow under the road edge */}
          <rect x={0} y={roadBottom + 20} width={W} height={34} fill="#0E1C10" opacity={0.35} />
          {/* low shrub masses on the embankment (lit from upper right) */}
          {tiles(scroll, 1.3, 230, 140, 300).map(({k, x}) => {
            if (rnd(k * 1.9) < 0.3) return null;
            const rw = 60 + rnd(k) * 90;
            const y = roadBottom + 95 + rnd(k * 3.3) * 70;
            return (
              <g key={k} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
                <ellipse cx={0} cy={0} rx={rw} ry={rw * 0.42} fill="#1F3D22" />
                <ellipse cx={rw * 0.15} cy={-rw * 0.14} rx={rw * 0.75} ry={rw * 0.28} fill="#2F5E2E" />
                <ellipse cx={rw * 0.3} cy={-rw * 0.24} rx={rw * 0.42} ry={rw * 0.15} fill="#4E8A3E" />
                {rnd(k * 6.1) > 0.55 &&
                  [0, 1, 2, 3].map((j) => <circle key={j} cx={(hash(k + j) * 0.7) * rw} cy={-rw * (0.15 + 0.12 * rnd(k + j * 3))} r={4} fill={j % 2 ? '#F2C94C' : '#F6F1E4'} opacity={0.85} />)}
              </g>
            );
          })}
          {tiles(scroll, 1.5, 26, 0, 100).map(({k, x}) => {
            const hgt = 40 + rnd(k * 2.7) * 90;
            const base = roadBottom + 50 + rnd(k * 5.1) * 60;
            const r = rnd(k * 3.7);
            const c = r > 0.75 ? '#8DB15A' : r > 0.45 ? P.grass : r > 0.15 ? P.grassMid : '#A8B868';
            return <path key={k} d={`M ${x.toFixed(1)} ${base.toFixed(1)} q -6 ${-hgt * 0.5} ${-18 - speedBlur * 18} ${-hgt}`} fill="none" stroke={c} strokeWidth={4} strokeLinecap="round" />;
          })}
          <rect x={0} y={roadBottom + 20} width={W} height={H - roadBottom - 20} fill={`url(#${id}-fgshade)`} />
        </g>
        {/* very near defocused foliage at the frame bottom */}
        <g filter={`url(#${id}-dof)`}>
          {tiles(scroll, 1.8, 280, 40, 300).map(({k, x}) => {
            const s = 160 + rnd(k * 2.2) * 120;
            return (
              <g key={k} transform={`translate(${(x + hash(k) * 50).toFixed(1)} ${H + 50})`}>
                <ellipse cx={0} cy={-s * 0.3} rx={s * 0.85} ry={s * 0.55} fill="#132716" />
                <ellipse cx={s * 0.25} cy={-s * 0.55} rx={s * 0.4} ry={s * 0.22} fill="#2F5A2B" opacity={0.8} />
              </g>
            );
          })}
        </g>

        {/* atmosphere: warm sun scatter from upper right, cool fill on the lower frame */}
        <rect width={W} height={H} fill={`url(#${id}-scatter)`} opacity={0.35} />
        <rect width={W} height={H} fill="#FFB060" opacity={0.03} />
      </svg>
    </AbsoluteFill>
  );
};
