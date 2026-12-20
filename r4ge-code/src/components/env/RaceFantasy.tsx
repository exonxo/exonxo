import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, FONTS} from '../../brand/tokens';
import {noise1} from '../../lib/anim';
import {H, INK, VGrad, W, rnd, tiles, useSvgId, wrap} from './common';

/**
 * Bro's imaginary "BRO GRAND PRIX" (fictional — no real series marks): night circuit, sweeping
 * spotlights, god-rays, a grandstand of crowd silhouettes with phone flashes and waving flags,
 * a giant screen, fireworks and confetti. Over the top on purpose.
 * Side view, riders face RIGHT; place Bro + bike at RACE.groundY with RACE.pxPerCm.
 */
export const RACE = {groundY: 1580, pxPerCm: 3.4} as const;

const CONF_COLS = [COLORS.red, COLORS.broBlue, '#F2C45A', '#FFFFFF', COLORS.broBlueLight];

export const RaceFantasy: React.FC<{
  frame: number; children?: React.ReactNode;
  /** px travelled (kerbs/boards parallax). Default frame * 55 */
  scroll?: number;
  /** 0..1 amount of confetti (default 1) */
  confetti?: number;
}> = ({frame, children, scroll, confetti = 1}) => {
  const id = useSvgId('rf');
  const sc = scroll ?? frame * 55;
  const gY = RACE.groundY;
  const trackTop = 1330;
  const standTop = 880;
  const standBot = 1240;

  // spotlights from the top edge, sweeping
  const spots = [
    {x: 120, a0: 18, sp: 0.045, ph: 0, c: '#FFFFFF'},
    {x: 420, a0: -12, sp: 0.06, ph: 1.7, c: COLORS.broBlueLight},
    {x: 700, a0: 10, sp: 0.05, ph: 3.1, c: '#FFFFFF'},
    {x: 980, a0: -20, sp: 0.04, ph: 4.4, c: COLORS.broBlueLight},
  ];

  // crowd rows
  const rows = 6;
  const crowd: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    const y = standTop + 70 + r * 54;
    const step = 34 + r * 2;
    const off = wrap(sc * (0.18 + r * 0.01), step);
    for (let i = -1; i < W / step + 2; i++) {
      const k = i + Math.floor((sc * (0.18 + r * 0.01)) / step);
      const x = i * step - off + (r % 2) * step * 0.5;
      const bob = Math.max(0, Math.sin(frame * 0.35 + k * 1.3 + r)) * 8;
      const armUp = rnd(k * 3.1 + r * 17) > 0.72;
      crowd.push(
        <g key={`${r}-${i}`} transform={`translate(${x.toFixed(1)} ${(y - bob).toFixed(1)})`}>
          <path d={`M -15 40 Q -16 4 0 4 Q 16 4 15 40 Z`} fill="#05060C" />
          <circle cx={0} cy={-6} r={10} fill="#05060C" />
          {armUp && <line x1={8} y1={8} x2={16 + Math.sin(frame * 0.4 + k) * 5} y2={-30} stroke="#05060C" strokeWidth={6} strokeLinecap="round" />}
        </g>,
      );
      // phone flashes
      const fl = Math.sin(frame * 0.9 + k * 7.7 + r * 3.3);
      if (armUp && fl > 0.6) {
        const fx = x + 16;
        const fy = y - bob - 34;
        const s = 6 + (fl - 0.6) * 30;
        crowd.push(
          <g key={`f${r}-${i}`}>
            <circle cx={fx} cy={fy} r={s * 1.3} fill="#FFFFFF" opacity={0.12} />
            <path d={`M ${fx - s} ${fy} Q ${fx} ${fy} ${fx} ${fy - s} Q ${fx} ${fy} ${fx + s} ${fy} Q ${fx} ${fy} ${fx} ${fy + s} Q ${fx} ${fy} ${fx - s} ${fy} Z`} fill="#FFFFFF" />
            <rect x={fx - 4} y={fy - 1} width={8} height={12} rx={1.5} fill="#05060C" />
          </g>,
        );
      }
    }
  }

  // flags waving above the crowd
  const flags = tiles(sc, 0.2, 230, 60, 200).map(({k, x}) => {
    const y = standTop + 70 + Math.floor(rnd(k) * 3) * 54;
    const blue = rnd(k * 2.2) > 0.4;
    const pts: string[] = [];
    for (let j = 0; j <= 6; j++) {
      const t = j / 6;
      pts.push(`${(x + 6 + t * 110).toFixed(1)} ${(y - 120 + Math.sin(frame * 0.35 - t * 4 + k) * 10 * t).toFixed(1)}`);
    }
    const ptsB = pts.map((p) => {
      const [a, b] = p.split(' ').map(Number);
      return `${a} ${b + 66}`;
    });
    return (
      <g key={k}>
        <line x1={x} y1={y + 20} x2={x + 4} y2={y - 130} stroke="#05060C" strokeWidth={5} />
        <path d={`M ${pts.join(' L ')} L ${ptsB.reverse().join(' L ')} Z`} fill={blue ? COLORS.broBlue : '#FFFFFF'} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        {blue ? (
          <text x={x + 62} y={y - 70 + Math.sin(frame * 0.35 - 2 + k) * 5} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={34} fill="#FFFFFF">07</text>
        ) : (
          Array.from({length: 4}).map((_, j) => (
            <rect key={j} x={x + 10 + j * 26} y={y - 112 + (j % 2) * 30 + Math.sin(frame * 0.35 - (j / 4) * 4 + k) * 6} width={26} height={28} fill={INK} />
          ))
        )}
      </g>
    );
  });

  // fireworks bursts
  const bursts = [
    {x: 230, y: 330, per: 46, ph: 0, c: '#F2C45A'},
    {x: 840, y: 250, per: 52, ph: 20, c: COLORS.broBlueLight},
    {x: 600, y: 470, per: 60, ph: 38, c: COLORS.red},
  ].map((b, i) => {
    const t = wrap(frame + b.ph, b.per) / b.per;
    const r = 40 + t * 170;
    const a = t < 0.15 ? t / 0.15 : Math.max(0, 1 - (t - 0.15) / 0.85);
    return (
      <g key={i} opacity={a}>
        {Array.from({length: 14}).map((_, j) => {
          const ang = (j / 14) * Math.PI * 2 + i;
          return (
            <line key={j} x1={b.x + Math.cos(ang) * r * 0.55} y1={b.y + Math.sin(ang) * r * 0.55 + t * 30} x2={b.x + Math.cos(ang) * r} y2={b.y + Math.sin(ang) * r + t * 40}
              stroke={b.c} strokeWidth={6} strokeLinecap="round" />
          );
        })}
        <circle cx={b.x} cy={b.y} r={r * 0.3} fill={b.c} opacity={0.25} />
      </g>
    );
  });

  // confetti
  const conf: React.ReactNode[] = [];
  const nConf = Math.round(70 * confetti);
  for (let i = 0; i < nConf; i++) {
    const sp = 6 + rnd(i * 1.7) * 7;
    const y = wrap(rnd(i * 3.3) * 2200 + frame * sp, 2200) - 150;
    const x = wrap(rnd(i * 5.1) * 1200 + noise1(frame / 20 + i, i) * 80 - sc * 0.3, 1200) - 60;
    const rot = frame * (8 + rnd(i) * 10) + i * 40;
    const flip = Math.abs(Math.cos(frame * 0.2 + i));
    conf.push(
      <rect key={i} x={-9} y={-5} width={18} height={10 * flip + 2} fill={CONF_COLS[i % CONF_COLS.length]}
        transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`} />,
    );
  }

  const boardText = ['BRO GP', 'EGO FUEL', 'MAIN CHARACTER ENERGY', '#07', 'VROOM OIL', 'P1 OR BUST'];
  const kerbPer = 120;
  const kerbOff = wrap(sc, kerbPer * 2);

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <VGrad id={`${id}-sky`} stops={[[0, '#03040A'], [0.45, '#0A1030'], [0.62, '#16205A'], [1, '#05060C']]} />
          <VGrad id={`${id}-beam`} stops={[[0, '#FFFFFF', 0.55], [1, '#FFFFFF', 0]]} />
          <VGrad id={`${id}-beamB`} stops={[[0, COLORS.broBlueLight, 0.55], [1, COLORS.broBlueLight, 0]]} />
          <radialGradient id={`${id}-screen`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor={COLORS.broBlue} stopOpacity={0.65} />
            <stop offset={1} stopColor={COLORS.broBlue} stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${id}-pool`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor="#FFFFFF" stopOpacity={0.35} />
            <stop offset={1} stopColor="#FFFFFF" stopOpacity={0} />
          </radialGradient>
          <VGrad id={`${id}-track`} stops={[[0, '#2A2C36'], [1, '#14151B']]} />
        </defs>

        <rect width={W} height={H} fill={`url(#${id}-sky)`} />
        <rect width={W} height={H * 0.6} fill="url(#ht-white-lg)" opacity={0.35} />
        {bursts}

        {/* god rays from behind the stand */}
        <g opacity={0.5}>
          {Array.from({length: 9}).map((_, i) => {
            const a = -70 + i * 17.5 + Math.sin(frame * 0.02 + i) * 3;
            const rad = (a * Math.PI) / 180;
            const L = 1500;
            const x0 = 540;
            const y0 = standTop + 20;
            const w = 0.05;
            return (
              <path key={i} d={`M ${x0} ${y0} L ${x0 + Math.sin(rad - w) * L} ${y0 - Math.cos(rad - w) * L} L ${x0 + Math.sin(rad + w) * L} ${y0 - Math.cos(rad + w) * L} Z`}
                fill={`url(#${id}-beam)`} opacity={0.18 + 0.1 * Math.sin(frame * 0.1 + i * 2)} />
            );
          })}
        </g>

        {/* giant screen */}
        <g transform="translate(540 700)">
          <ellipse cx={0} cy={0} rx={520} ry={300} fill={`url(#${id}-screen)`} opacity={0.8 + 0.2 * Math.sin(frame * 0.3)} />
          <rect x={-18} y={100} width={36} height={standTop - 800} fill="#05060C" stroke={INK} strokeWidth={4} />
          <rect x={-330} y={-150} width={660} height={260} rx={10} fill="#0B1240" stroke="#05060C" strokeWidth={14} />
          <rect x={-310} y={-130} width={620} height={220} fill={COLORS.broBlue} opacity={0.55} />
          <rect x={-310} y={-130} width={620} height={220} fill="url(#ht-white-lg)" />
          <text x={0} y={-50} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={66} fill="#FFFFFF" textLength={560} lengthAdjust="spacingAndGlyphs">BRO GRAND PRIX</text>
          <rect x={-200} y={-22} width={400} height={84} fill={COLORS.red} />
          <text x={0} y={40} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={60} fill="#FFFFFF">P1 · #07</text>
          {/* LED scan line */}
          <rect x={-310} y={-130 + wrap(frame * 9, 220)} width={620} height={8} fill="#FFFFFF" opacity={0.25} />
        </g>

        {/* spotlight beams from the stand roof */}
        {spots.map((s, i) => {
          const a = s.a0 + Math.sin(frame * s.sp + s.ph) * 28;
          const rad = (a * Math.PI) / 180;
          const L = 1900;
          const y0 = standTop - 40;
          const w = 0.07;
          return (
            <g key={i}>
              <path d={`M ${s.x} ${y0} L ${s.x + Math.sin(rad - w) * L} ${y0 - Math.cos(rad - w) * L} L ${s.x + Math.sin(rad + w) * L} ${y0 - Math.cos(rad + w) * L} Z`}
                fill={`url(#${id}-${s.c === '#FFFFFF' ? 'beam' : 'beamB'})`} opacity={0.55} />
              <circle cx={s.x} cy={y0} r={22} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
              <circle cx={s.x} cy={y0} r={60} fill="#FFFFFF" opacity={0.2} />
            </g>
          );
        })}

        {/* grandstand */}
        <path d={`M -20 ${standTop} L ${W + 20} ${standTop} L ${W + 20} ${standBot} L -20 ${standBot} Z`} fill="#0B0E1E" />
        <rect x={-20} y={standTop - 40} width={W + 40} height={40} fill="#11152A" stroke={INK} strokeWidth={5} />
        {tiles(sc, 0.18, 270, 0, 100).map(({k, x}) => (
          <line key={k} x1={x} y1={standTop - 40} x2={x} y2={standBot} stroke="#1E2547" strokeWidth={10} />
        ))}
        <rect x={-20} y={standTop} width={W + 40} height={standBot - standTop} fill={COLORS.broBlue} opacity={0.12} />
        {flags}
        {crowd}

        {/* pit wall boards (fictional sponsors) */}
        <rect x={-20} y={standBot} width={W + 40} height={90} fill="#07080F" stroke={INK} strokeWidth={5} />
        {tiles(sc, 0.75, 420, 0, 400).map(({k, x}) => {
          const t = boardText[wrap(k, boardText.length)];
          const red = wrap(k, 2) === 0;
          return (
            <g key={k}>
              <rect x={x + 6} y={standBot + 12} width={408} height={66} fill={red ? COLORS.red : '#F2F2F2'} stroke={INK} strokeWidth={4} />
              <text x={x + 210} y={standBot + 58} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={t.length > 10 ? 22 : 36}
                fill={red ? '#FFFFFF' : INK}>{t}</text>
            </g>
          );
        })}

        {/* track */}
        <rect x={0} y={trackTop} width={W} height={H - trackTop} fill={`url(#${id}-track)`} />
        <rect x={0} y={trackTop} width={W} height={H - trackTop} fill="url(#ht-white-lg)" opacity={0.25} />
        {/* far kerb */}
        {Array.from({length: Math.ceil(W / kerbPer) + 3}).map((_, i) => (
          <path key={i} d={`M ${i * kerbPer - wrap(sc * 0.85, kerbPer * 2)} ${trackTop} l ${kerbPer} 0 l -14 24 l ${-kerbPer} 0 Z`} fill={i % 2 ? '#F2F2F2' : COLORS.red} />
        ))}
        <line x1={0} y1={trackTop} x2={W} y2={trackTop} stroke={INK} strokeWidth={5} />
        {/* light pool under the hero */}
        <ellipse cx={420} cy={gY - 10} rx={520} ry={110} fill={`url(#${id}-pool)`} />
        {/* track streak lines */}
        {Array.from({length: 10}).map((_, i) => {
          const y = trackTop + 60 + rnd(i * 2.3) * 280;
          const x = wrap(-sc * 1.2 + rnd(i * 7.1) * 2000, 1700) - 400;
          return <line key={i} x1={x} y1={y} x2={x + 260 + rnd(i) * 200} y2={y} stroke="#FFFFFF" strokeWidth={3} opacity={0.25} strokeLinecap="round" />;
        })}

        {children}

        {/* near kerb (in front of the bike's ground line) */}
        {Array.from({length: Math.ceil(W / kerbPer) + 3}).map((_, i) => (
          <path key={i} d={`M ${i * kerbPer - kerbOff} ${gY + 70} l ${kerbPer} 0 l -24 70 l ${-kerbPer} 0 Z`} fill={i % 2 ? '#F2F2F2' : COLORS.red} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        ))}
        <rect x={0} y={gY + 140} width={W} height={H - gY - 140} fill="#0A2A1A" />
        <rect x={0} y={gY + 140} width={W} height={H - gY - 140} fill="url(#ht-white-lg)" opacity={0.3} />

        {/* confetti on top */}
        {conf}
        {/* sparkle glints */}
        {Array.from({length: 6}).map((_, i) => {
          const t = wrap(frame + i * 11, 30) / 30;
          const s = Math.sin(t * Math.PI) * 26;
          const x = 80 + rnd(i * 9.9 + Math.floor((frame + i * 11) / 30)) * 900;
          const y = 200 + rnd(i * 4.4 + Math.floor((frame + i * 11) / 30)) * 900;
          return <path key={i} d={`M ${x - s} ${y} Q ${x} ${y} ${x} ${y - s} Q ${x} ${y} ${x + s} ${y} Q ${x} ${y} ${x} ${y + s} Q ${x} ${y} ${x - s} ${y} Z`} fill="#FFFFFF" />;
        })}
        {/* vignette-ish top darkening for headline legibility */}
        <rect x={0} y={0} width={W} height={260} fill="#000" opacity={0.25} />
      </svg>
    </AbsoluteFill>
  );
};
