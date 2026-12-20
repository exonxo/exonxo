import React from 'react';
import {COLORS, FONTS} from '../../brand/tokens';
import {hash, noise1} from '../../lib/anim';
import {INK, rnd, useSvgId, wrap} from './common';

/**
 * Content of Bro's thought bubble: an exaggerated FICTIONAL action-movie poster.
 * Huge halftone explosion bloom, shipping-container + helicopter silhouettes, sparks, debris,
 * anamorphic lens flares, chrome title "FULL THROTTLE 11" + "PARATHA PROTOCOL" banner.
 * Renders an <svg> of exactly width x height (box coordinates). `children` render in that same
 * box space, in front of the explosion and behind flares/title — place Bro's mid-air silhouette
 * around actionFantasyAnchor(width, height).
 */
export const actionFantasyAnchor = (width: number, height: number) => ({x: width * 0.44, y: height * 0.38, scale: Math.min(width, height) / 1000});

export const ActionFantasy: React.FC<{
  frame: number; width: number; height: number; children?: React.ReactNode;
  /** hide the title block (e.g. while the bubble is still popping in) */
  hideTitle?: boolean;
}> = ({frame, width: w, height: h, children, hideTitle = false}) => {
  const id = useSvgId('af');
  const s = Math.min(w, h) / 1000;
  const ex = w * 0.56;
  const ey = h * 0.46;
  const R = Math.max(w, h) * 0.36;
  const pulse = 1 + 0.035 * Math.sin(frame * 0.35) + 0.02 * noise1(frame / 5, 2);

  const ring = (r: number, n: number, seed: number, jitter: number) => {
    const out: {x: number; y: number; r: number}[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + seed;
      const rr = r * (0.82 + 0.18 * (0.5 + 0.5 * hash(seed * 10 + i))) * pulse;
      const wob = noise1(frame / 9 + i, seed) * jitter;
      out.push({x: ex + Math.cos(a) * rr * 1.08, y: ey + Math.sin(a) * rr * 0.86 - r * 0.08, r: r * (0.3 + 0.12 * (0.5 + 0.5 * hash(seed * 3 + i))) + wob});
    }
    out.push({x: ex, y: ey, r: r * 0.9 * pulse});
    return out;
  };
  const layers = [
    {r: R, c: '#C8200E', seed: 1, ink: true},
    {r: R * 0.78, c: '#FF5A1F', seed: 2, ink: false},
    {r: R * 0.56, c: '#FF9A2A', seed: 3, ink: false},
    {r: R * 0.36, c: '#FFD34D', seed: 4, ink: false},
    {r: R * 0.18, c: '#FFF6D0', seed: 5, ink: false},
  ];

  // containers: [x, y(base), width, height, colour]
  const containers: [number, number, number, number, string][] = [
    [-0.04, 1.0, 0.36, 0.17, '#1A1A1E'],
    [0.02, 0.83, 0.3, 0.15, '#26262B'],
    [0.72, 1.0, 0.36, 0.2, '#1A1A1E'],
    [0.8, 0.8, 0.26, 0.14, '#222227'],
  ];

  // debris chunks flying out
  const debris = Array.from({length: 14}).map((_, i) => {
    const per = 40 + (i % 5) * 7;
    const t = wrap(frame + i * 9, per) / per;
    const a = rnd(i * 3.7) * Math.PI * 2;
    const d = R * (0.4 + t * 1.3);
    const x = ex + Math.cos(a) * d;
    const y = ey + Math.sin(a) * d * 0.8 + t * t * 120 * s;
    const sz = (10 + rnd(i * 1.9) * 22) * s;
    return (
      <path key={i} d={`M ${-sz} ${-sz * 0.4} L ${sz * 0.3} ${-sz} L ${sz} ${sz * 0.2} L ${-sz * 0.2} ${sz} Z`} fill={INK}
        transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(frame * 12 + i * 40) % 360})`} opacity={Math.min(1, (1 - t) * 3)} />
    );
  });

  // sparks
  const sparks = Array.from({length: 28}).map((_, i) => {
    const per = 18 + (i % 4) * 5;
    const t = wrap(frame + i * 5, per) / per;
    const a = rnd(i * 5.3) * Math.PI * 2;
    const d0 = R * (0.3 + t * 1.1);
    const len = (40 + rnd(i) * 60) * s * (1 - t * 0.5);
    return (
      <line key={i} x1={ex + Math.cos(a) * d0} y1={ey + Math.sin(a) * d0} x2={ex + Math.cos(a) * (d0 + len)} y2={ey + Math.sin(a) * (d0 + len)}
        stroke={i % 3 ? '#FFE08A' : '#FFFFFF'} strokeWidth={Math.max(2, 5 * s)} strokeLinecap="round" opacity={1 - t} />
    );
  });

  // shockwave
  const swT = wrap(frame, 36) / 36;

  const titleY = h * 0.84;
  const fs = Math.min(w * 0.115, h * 0.12);

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{display: 'block', overflow: 'hidden'}}>
      <defs>
        <radialGradient id={`${id}-bg`} cx={ex / w} cy={ey / h} r={0.85}>
          <stop offset={0} stopColor="#FFE3A0" />
          <stop offset={0.25} stopColor="#FF8A2A" />
          <stop offset={0.55} stopColor="#B8200E" />
          <stop offset={1} stopColor="#1E0503" />
        </radialGradient>
        <linearGradient id={`${id}-flare`} x1={0} y1={0} x2={1} y2={0}>
          <stop offset={0} stopColor="#9FD8FF" stopOpacity={0} />
          <stop offset={0.5} stopColor="#FFFFFF" stopOpacity={0.95} />
          <stop offset={1} stopColor="#9FD8FF" stopOpacity={0} />
        </linearGradient>
        <radialGradient id={`${id}-dot`} cx={0.5} cy={0.5} r={0.5}>
          <stop offset={0} stopColor="#FFFFFF" stopOpacity={0.5} />
          <stop offset={0.7} stopColor="#9FD8FF" stopOpacity={0.15} />
          <stop offset={1} stopColor="#9FD8FF" stopOpacity={0} />
        </radialGradient>
        <linearGradient id={`${id}-chrome`} x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor="#FFFFFF" />
          <stop offset={0.45} stopColor="#C9CED6" />
          <stop offset={0.52} stopColor="#5E6673" />
          <stop offset={0.75} stopColor="#E9EDF2" />
          <stop offset={1} stopColor="#9AA3AF" />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill={`url(#${id}-bg)`} />
      <rect width={w} height={h} fill="url(#ht-red-lg)" opacity={0.6} />
      {/* god-ray wedges from the blast */}
      {Array.from({length: 12}).map((_, i) => {
        const a = (i / 12) * Math.PI * 2 + frame * 0.01;
        const L = Math.max(w, h) * 1.2;
        return (
          <path key={i} d={`M ${ex} ${ey} L ${ex + Math.cos(a - 0.08) * L} ${ey + Math.sin(a - 0.08) * L} L ${ex + Math.cos(a + 0.08) * L} ${ey + Math.sin(a + 0.08) * L} Z`}
            fill="#FFD9A0" opacity={0.12} />
        );
      })}
      {/* helicopter silhouette */}
      <g transform={`translate(${w * 0.16 + Math.sin(frame * 0.05) * 10 * s} ${h * 0.17 + Math.sin(frame * 0.08) * 6 * s}) scale(${s}) rotate(-8)`}>
        <ellipse cx={0} cy={0} rx={70} ry={34} fill={INK} />
        <path d="M 50 -6 L 170 -14 L 176 -36 L 190 -36 L 186 6 L 60 14 Z" fill={INK} />
        <path d="M -40 30 L -50 48 M 30 30 L 40 48 M -70 48 L 70 48" stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <rect x={-6} y={-48} width={12} height={16} fill={INK} />
        <ellipse cx={0} cy={-50} rx={150 * Math.abs(Math.cos(frame * 1.7))} ry={6} fill={INK} />
        <path d="M -48 -14 Q -30 -30 -6 -26 L -6 4 L -56 6 Z" fill="#FF9A2A" opacity={0.55} />
      </g>
      {/* explosion bloom */}
      <circle cx={ex} cy={ey} r={R * 1.5} fill="#FFB050" opacity={0.25} />
      {layers.map((L, li) => {
        const blobs = ring(L.r, 11, L.seed, 6 * s);
        return (
          <g key={li}>
            {L.ink && blobs.map((b, i) => <circle key={`o${i}`} cx={b.x} cy={b.y} r={b.r + 7 * s} fill={INK} />)}
            {blobs.map((b, i) => (
              <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={L.c} />
            ))}
            {li < 2 && blobs.map((b, i) => <circle key={`h${i}`} cx={b.x} cy={b.y + b.r * 0.25} r={b.r * 0.8} fill="url(#ht-ink-lg)" opacity={0.7} />)}
          </g>
        );
      })}
      {/* shockwave ring */}
      <ellipse cx={ex} cy={ey + R * 0.4} rx={R * (0.6 + swT * 1.4)} ry={R * (0.15 + swT * 0.3)} fill="none" stroke="#FFF1C4" strokeWidth={Math.max(3, 10 * s * (1 - swT))} opacity={1 - swT} />
      {sparks}
      {debris}
      {/* container stacks (silhouettes) */}
      {containers.map(([fx, fy, fw, fh, c], i) => {
        const x = fx * w;
        const cw = fw * w;
        const ch = fh * h;
        const y = fy * h - ch;
        return (
          <g key={i}>
            <rect x={x} y={y} width={cw} height={ch} fill={c} stroke={INK} strokeWidth={5 * s} />
            {Array.from({length: Math.floor(cw / (16 * s))}).map((_, j) => (
              <line key={j} x1={x + 8 * s + j * 16 * s} y1={y + 6 * s} x2={x + 8 * s + j * 16 * s} y2={y + ch - 6 * s} stroke="#3A3A40" strokeWidth={3 * s} />
            ))}
            <rect x={x} y={y} width={cw} height={8 * s} fill="#FF7A2A" opacity={0.7} />
          </g>
        );
      })}
      {children}
      {/* lens flares */}
      <ellipse cx={ex} cy={ey} rx={w * 0.75} ry={6 * s + 3} fill={`url(#${id}-flare)`} opacity={0.85 + 0.15 * Math.sin(frame * 0.4)} />
      <ellipse cx={ex} cy={ey} rx={w * 0.35} ry={16 * s + 4} fill={`url(#${id}-flare)`} opacity={0.5} />
      {[0.35, 0.6, 0.85, 1.15].map((t, i) => {
        const fx = ex + (w * 0.15 - ex) * t;
        const fy = ey + (h * 0.12 - ey) * t;
        return <circle key={i} cx={fx} cy={fy} r={(20 + i * 18) * s} fill={`url(#${id}-dot)`} stroke="#BFE6FF" strokeOpacity={0.35} strokeWidth={2} />;
      })}
      {/* vignette */}
      <rect width={w} height={h} fill="url(#ht-ink-lg)" opacity={0.35} />
      {!hideTitle && (
        <g>
          {/* chrome title with extruded red shadow */}
          {Array.from({length: 6}).map((_, i) => (
            <text key={i} x={w / 2 + (i + 1) * 1.6 * s} y={titleY - fs * 0.62 + (i + 1) * 2.2 * s} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch}
              fontWeight={900} fontSize={fs} textLength={w * 0.86} lengthAdjust="spacingAndGlyphs" fill={i === 5 ? INK : '#7A0E06'}>FULL THROTTLE 11</text>
          ))}
          <text x={w / 2} y={titleY - fs * 0.62} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={fs}
            textLength={w * 0.86} lengthAdjust="spacingAndGlyphs" fill={`url(#${id}-chrome)`} stroke={INK} strokeWidth={Math.max(1.5, 3 * s)} strokeLinejoin="round">FULL THROTTLE 11</text>
          {/* banner */}
          <g transform={`translate(${w / 2} ${titleY + fs * 0.12}) rotate(-3)`}>
            <path d={`M ${-w * 0.36} ${-fs * 0.36} L ${w * 0.38} ${-fs * 0.36} L ${w * 0.36} ${fs * 0.36} L ${-w * 0.38} ${fs * 0.36} Z`} fill={COLORS.red} stroke={INK} strokeWidth={Math.max(2, 5 * s)} strokeLinejoin="round" />
            <text x={0} y={fs * 0.17} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={fs * 0.46}
              textLength={w * 0.62} lengthAdjust="spacingAndGlyphs" fill="#FFFFFF">PARATHA PROTOCOL</text>
          </g>
          <text x={w / 2} y={titleY + fs * 0.78} textAnchor="middle" fontFamily={FONTS.mono} fontWeight={700} fontSize={fs * 0.2} fill="#FFE3C0" letterSpacing={fs * 0.03}>THIS SUNDAY · IN CINEMAS NEVER</text>
        </g>
      )}
    </svg>
  );
};
