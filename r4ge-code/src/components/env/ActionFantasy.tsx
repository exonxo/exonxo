import React from 'react';
import {FONTS} from '../../brand/tokens';
import {hash, noise1} from '../../lib/anim';
import {rnd, useSvgId, wrap} from './common';

/**
 * Content of Bro's thought bubble: a FICTIONAL blockbuster one-sheet, graded teal/orange.
 * Volumetric fireball (turbulence-displaced, layered gradients) under a rolling smoke column,
 * shipping-container and helicopter silhouettes rim-lit by the blast, embers, sparks, debris,
 * a restrained anamorphic flare, and refined title type: "FULL THROTTLE 11" / "PARATHA PROTOCOL".
 * Renders an <svg> of exactly width x height (box coordinates). `children` render in that same
 * box space, in front of the explosion and behind flares/title — place Bro's mid-air silhouette
 * around actionFantasyAnchor(width, height).
 */
export const actionFantasyAnchor = (width: number, height: number) => ({x: width * 0.44, y: height * 0.38, scale: Math.min(width, height) / 1000});

const SIL = '#0B0F12';

export const ActionFantasy: React.FC<{
  frame: number; width: number; height: number; children?: React.ReactNode;
  /** hide the title block (e.g. while the bubble is still popping in) */
  hideTitle?: boolean;
}> = ({frame, width: w, height: h, children, hideTitle = false}) => {
  const id = useSvgId('af');
  const s = Math.min(w, h) / 1000;
  const ex = w * 0.56;
  const ey = h * 0.46;
  const R = Math.max(w, h) * 0.34;
  const pulse = 1 + 0.03 * Math.sin(frame * 0.3) + 0.02 * noise1(frame / 5, 2);

  // fireball lobes: billowing puffs around the core, slowly rolling outward/upward
  const lobes = (r: number, n: number, seed: number) =>
    Array.from({length: n}).map((_, i) => {
      const a = (i / n) * Math.PI * 2 + seed + frame * 0.004 * (i % 2 ? 1 : -1);
      const rr = r * (0.55 + 0.3 * rnd(seed * 10 + i)) * pulse;
      const wob = noise1(frame / 14 + i, seed) * r * 0.06;
      return {
        x: ex + Math.cos(a) * rr * 1.1 + wob,
        y: ey + Math.sin(a) * rr * 0.8 - r * 0.12 + wob,
        r: r * (0.38 + 0.18 * rnd(seed * 3 + i)),
      };
    });
  const fireLayers = [
    {r: R * 1.0, n: 12, seed: 1, g: 'f0', op: 0.95},
    {r: R * 0.78, n: 11, seed: 2, g: 'f1', op: 1},
    {r: R * 0.55, n: 9, seed: 3, g: 'f2', op: 1},
    {r: R * 0.32, n: 7, seed: 4, g: 'f3', op: 1},
  ];

  // smoke column: dark rolling puffs rising above the blast, lit orange from below
  const smoke = Array.from({length: 16}).map((_, i) => {
    const per = 140 + (i % 4) * 20;
    const t = wrap(frame + i * 23, per) / per;
    const x = ex + hash(i * 3.3) * R * 0.9 + noise1(frame / 30 + i, 9) * 20 * s;
    const y = ey - R * 0.5 - t * h * 0.42;
    const r = R * (0.35 + 0.25 * rnd(i * 1.7)) * (0.8 + t * 0.6);
    return {x, y, r, a: Math.sin(Math.min(1, t * 1.4) * Math.PI) * 0.95};
  });

  // embers rising
  const embers = Array.from({length: 34}).map((_, i) => {
    const per = 50 + (i % 6) * 9;
    const t = wrap(frame + i * 7, per) / per;
    const x = ex + hash(i * 5.1) * R * 1.6 + Math.sin(frame * 0.08 + i) * 12 * s;
    const y = ey + R * 0.2 - t * h * 0.7;
    const r = (2 + rnd(i) * 3.5) * s * 1.6;
    return <circle key={i} cx={x} cy={y} r={r} fill={i % 3 ? '#FFB24A' : '#FFE3A0'} opacity={Math.sin(t * Math.PI) * 0.9} />;
  });

  // sparks: thin fast streaks
  const sparks = Array.from({length: 22}).map((_, i) => {
    const per = 18 + (i % 4) * 5;
    const t = wrap(frame + i * 5, per) / per;
    const a = rnd(i * 5.3) * Math.PI * 2;
    const d0 = R * (0.45 + t * 1.1);
    const len = (30 + rnd(i) * 50) * s * (1 - t * 0.5);
    return (
      <line key={i} x1={ex + Math.cos(a) * d0} y1={ey + Math.sin(a) * d0 * 0.8} x2={ex + Math.cos(a) * (d0 + len)} y2={ey + Math.sin(a) * (d0 + len) * 0.8}
        stroke={i % 3 ? '#FFD38A' : '#FFFFFF'} strokeWidth={Math.max(1, 2.4 * s)} strokeLinecap="round" opacity={(1 - t) * 0.9} />
    );
  });

  // debris chunks flying out (silhouettes)
  const debris = Array.from({length: 12}).map((_, i) => {
    const per = 40 + (i % 5) * 7;
    const t = wrap(frame + i * 9, per) / per;
    const a = rnd(i * 3.7) * Math.PI * 2;
    const d = R * (0.5 + t * 1.2);
    const x = ex + Math.cos(a) * d;
    const y = ey + Math.sin(a) * d * 0.75 + t * t * 120 * s;
    const sz = (6 + rnd(i * 1.9) * 14) * s;
    return (
      <path key={i} d={`M ${-sz} ${-sz * 0.4} L ${sz * 0.3} ${-sz} L ${sz} ${sz * 0.2} L ${-sz * 0.2} ${sz} Z`} fill={SIL}
        transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(frame * 12 + i * 40) % 360})`} opacity={Math.min(1, (1 - t) * 3)} />
    );
  });

  // containers: [x, y(base), width, height]
  const containers: [number, number, number, number][] = [
    [-0.04, 1.0, 0.36, 0.17],
    [0.02, 0.83, 0.3, 0.15],
    [0.72, 1.0, 0.36, 0.2],
    [0.8, 0.8, 0.26, 0.14],
  ];

  const swT = wrap(frame, 36) / 36;
  const titleY = h * 0.8;
  const fs = Math.min(w * 0.1, h * 0.105);

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{display: 'block', overflow: 'hidden'}}>
      <defs>
        <linearGradient id={`${id}-bg`} x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor="#0A1519" />
          <stop offset={0.45} stopColor="#162127" />
          <stop offset={0.75} stopColor="#3A1D10" />
          <stop offset={1} stopColor="#0C0705" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx={0.5} cy={0.5} r={0.5}>
          <stop offset={0} stopColor="#FFB45A" stopOpacity={0.75} />
          <stop offset={0.35} stopColor="#E0621E" stopOpacity={0.35} />
          <stop offset={1} stopColor="#7A2A0C" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}-f0`} cx={0.5} cy={0.55} r={0.5}>
          <stop offset={0} stopColor="#E8501A" stopOpacity={0.95} />
          <stop offset={0.7} stopColor="#9C2A0C" stopOpacity={0.75} />
          <stop offset={1} stopColor="#4A1306" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}-f1`} cx={0.5} cy={0.55} r={0.5}>
          <stop offset={0} stopColor="#FF9A2E" />
          <stop offset={0.75} stopColor="#E85A18" stopOpacity={0.85} />
          <stop offset={1} stopColor="#C8400F" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}-f2`} cx={0.5} cy={0.5} r={0.5}>
          <stop offset={0} stopColor="#FFD878" />
          <stop offset={0.7} stopColor="#FFA236" stopOpacity={0.85} />
          <stop offset={1} stopColor="#FF8A2A" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}-f3`} cx={0.5} cy={0.5} r={0.5}>
          <stop offset={0} stopColor="#FFFBEA" />
          <stop offset={0.6} stopColor="#FFE9A8" stopOpacity={0.9} />
          <stop offset={1} stopColor="#FFC860" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}-smoke`} cx={0.5} cy={0.62} r={0.55}>
          <stop offset={0} stopColor="#5A3524" />
          <stop offset={0.55} stopColor="#2A2624" />
          <stop offset={1} stopColor="#171A1C" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}-flare`} x1={0} y1={0} x2={1} y2={0}>
          <stop offset={0} stopColor="#5FB4FF" stopOpacity={0} />
          <stop offset={0.5} stopColor="#E6F4FF" stopOpacity={0.9} />
          <stop offset={1} stopColor="#5FB4FF" stopOpacity={0} />
        </linearGradient>
        <radialGradient id={`${id}-ghost`} cx={0.5} cy={0.5} r={0.5}>
          <stop offset={0} stopColor="#9FD8FF" stopOpacity={0.12} />
          <stop offset={0.8} stopColor="#9FD8FF" stopOpacity={0.06} />
          <stop offset={1} stopColor="#9FD8FF" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}-foot`} x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor="#050505" stopOpacity={0} />
          <stop offset={0.55} stopColor="#050505" stopOpacity={0.75} />
          <stop offset={1} stopColor="#050505" stopOpacity={0.95} />
        </linearGradient>
        <radialGradient id={`${id}-vig`} cx={0.5} cy={0.45} r={0.75}>
          <stop offset={0.55} stopColor="#000" stopOpacity={0} />
          <stop offset={1} stopColor="#000" stopOpacity={0.6} />
        </radialGradient>
        <linearGradient id={`${id}-metal`} x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor="#FFF8EC" />
          <stop offset={0.48} stopColor="#E9DCC6" />
          <stop offset={0.52} stopColor="#B9A88E" />
          <stop offset={1} stopColor="#F2E6D2" />
        </linearGradient>
        <filter id={`${id}-fire`} x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency={(0.014 / Math.max(0.4, s)).toFixed(4)} numOctaves={3} seed={7} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={60 * s} xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation={2.2 * s} />
        </filter>
        <filter id={`${id}-smokeF`} x="-30%" y="-30%" width="160%" height="160%">
          <feTurbulence type="fractalNoise" baseFrequency={(0.02 / Math.max(0.4, s)).toFixed(4)} numOctaves={3} seed={3} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={50 * s} xChannelSelector="R" yChannelSelector="G" result="d" />
          <feGaussianBlur in="d" stdDeviation={3 * s} />
        </filter>
        <filter id={`${id}-blur`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={2.5 * s} />
        </filter>
        <filter id={`${id}-shadow`} x="-10%" y="-40%" width="120%" height="180%">
          <feDropShadow dx={0} dy={3 * s} stdDeviation={6 * s} floodColor="#000" floodOpacity={0.85} />
        </filter>
      </defs>

      <rect width={w} height={h} fill={`url(#${id}-bg)`} />
      {/* blast light filling the air */}
      <ellipse cx={ex} cy={ey} rx={R * 2.1} ry={R * 1.7} fill={`url(#${id}-glow)`} />

      {/* helicopter silhouette in the haze, rim-lit by the fire */}
      <g transform={`translate(${w * 0.16 + Math.sin(frame * 0.05) * 10 * s} ${h * 0.17 + Math.sin(frame * 0.08) * 6 * s}) scale(${s}) rotate(-8)`} opacity={0.92}>
        <ellipse cx={0} cy={0} rx={70} ry={32} fill={SIL} />
        <path d="M 50 -6 L 170 -14 L 176 -36 L 190 -36 L 186 6 L 60 14 Z" fill={SIL} />
        <path d="M -40 30 L -50 48 M 30 30 L 40 48 M -70 48 L 70 48" stroke={SIL} strokeWidth={6} strokeLinecap="round" />
        <rect x={-6} y={-48} width={12} height={16} fill={SIL} />
        <ellipse cx={0} cy={-50} rx={150} ry={3} fill={SIL} opacity={0.35} />
        <path d="M 20 28 Q 60 20 70 0" stroke="#FF9A4A" strokeWidth={3} fill="none" opacity={0.6} />
        <path d="M -48 -14 Q -30 -28 -8 -24 L -8 2 L -54 4 Z" fill="#6FA6B8" opacity={0.25} />
      </g>

      {/* smoke column */}
      <g filter={`url(#${id}-smokeF)`}>
        {smoke.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={`url(#${id}-smoke)`} opacity={p.a} />)}
      </g>

      {/* fireball */}
      <g filter={`url(#${id}-fire)`}>
        {fireLayers.map((L) => (
          <g key={L.g} opacity={L.op}>
            {lobes(L.r, L.n, L.seed).map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={`url(#${id}-${L.g})`} />)}
            <circle cx={ex} cy={ey - L.r * 0.1} r={L.r * 0.62 * pulse} fill={`url(#${id}-${L.g})`} />
          </g>
        ))}
      </g>
      {/* hot core bloom */}
      <circle cx={ex} cy={ey - R * 0.05} r={R * 0.38} fill={`url(#${id}-f3)`} opacity={0.75} />

      {/* ground shockwave dust */}
      <ellipse cx={ex} cy={ey + R * 0.55} rx={R * (0.7 + swT * 1.3)} ry={R * (0.1 + swT * 0.12)} fill="none" stroke="#FFD9A0" strokeWidth={Math.max(1.5, 6 * s * (1 - swT))} opacity={(1 - swT) * 0.55} filter={`url(#${id}-blur)`} />
      {sparks}
      {debris}

      {/* container stacks: silhouettes with a hot rim along the blast side */}
      {containers.map(([fx, fy, fw, fh], i) => {
        const x = fx * w;
        const cw = fw * w;
        const ch = fh * h;
        const y = fy * h - ch;
        const rightSide = x > ex;
        return (
          <g key={i}>
            <rect x={x} y={y} width={cw} height={ch} fill={i % 2 ? '#12171B' : SIL} />
            {Array.from({length: Math.floor(cw / (18 * s))}).map((_, j) => (
              <rect key={j} x={x + 8 * s + j * 18 * s} y={y + 6 * s} width={2.5 * s} height={ch - 12 * s} fill="#1C2328" />
            ))}
            <rect x={x} y={y} width={cw} height={3 * s + 1} fill="#FF9A4A" opacity={0.85} />
            <rect x={rightSide ? x : x + cw - 3 * s - 1} y={y} width={3 * s + 1} height={ch} fill="#FF8A3A" opacity={0.6} />
          </g>
        );
      })}

      {/* embers drift over everything behind the hero */}
      <g filter={`url(#${id}-blur)`}>{embers}</g>

      {children}

      {/* restrained anamorphic flare */}
      <ellipse cx={ex} cy={ey} rx={w * 0.7} ry={2.5 * s + 1.5} fill={`url(#${id}-flare)`} opacity={0.75 + 0.15 * Math.sin(frame * 0.4)} />
      <ellipse cx={ex} cy={ey} rx={w * 0.3} ry={9 * s + 2} fill={`url(#${id}-flare)`} opacity={0.3} />
      {[0.45, 0.8, 1.15].map((t, i) => {
        const fx = ex + (w * 0.18 - ex) * t;
        const fy = ey + (h * 0.14 - ey) * t;
        return <circle key={i} cx={fx} cy={fy} r={(26 + i * 22) * s} fill={`url(#${id}-ghost)`} />;
      })}

      {/* grade: vignette + footer darkening for the billing block */}
      <rect width={w} height={h} fill={`url(#${id}-vig)`} />
      <rect x={0} y={h * 0.6} width={w} height={h * 0.4} fill={`url(#${id}-foot)`} />

      {!hideTitle && (
        <g>
          <g filter={`url(#${id}-shadow)`}>
            <text x={w / 2} y={titleY} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={800} fontSize={fs}
              textLength={w * 0.72} lengthAdjust="spacingAndGlyphs" fill={`url(#${id}-metal)`}>FULL THROTTLE 11</text>
          </g>
          {/* subtitle with fine rules */}
          <rect x={w * 0.17} y={titleY + fs * 0.45} width={w * 0.09} height={Math.max(1, 1.6 * s)} fill="#F2A65A" opacity={0.85} />
          <rect x={w * 0.74} y={titleY + fs * 0.45} width={w * 0.09} height={Math.max(1, 1.6 * s)} fill="#F2A65A" opacity={0.85} />
          <text x={w / 2} y={titleY + fs * 0.57} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={700} fontSize={fs * 0.36}
            textLength={w * 0.42} lengthAdjust="spacingAndGlyphs" fill="#F6B46A">PARATHA PROTOCOL</text>
          <text x={w / 2} y={titleY + fs * 1.02} textAnchor="middle" fontFamily={FONTS.mono} fontWeight={500} fontSize={fs * 0.19} fill="#A9B1B4" letterSpacing={fs * 0.05}>THIS SUNDAY · IN CINEMAS NEVER</text>
        </g>
      )}
    </svg>
  );
};
