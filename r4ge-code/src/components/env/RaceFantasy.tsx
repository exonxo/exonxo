import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS, FONTS} from '../../brand/tokens';
import {noise1} from '../../lib/anim';
import {H, VGrad, W, rnd, tiles, useSvgId, wrap} from './common';

/**
 * Bro's imaginary "BRO GRAND PRIX" (fictional — no real series marks), shot like a premium night-race
 * broadcast: floodlight towers with bloom and soft volumetric beams through haze, a defocused
 * grandstand (crowd silhouettes + phone-light bokeh), a clean broadcast-graphics giant screen,
 * LED trackside boards, kerbs and a light pool on the asphalt, gold fireworks and metallic confetti.
 * Side view, riders face RIGHT; place Bro + bike at RACE.groundY with RACE.pxPerCm.
 */
export const RACE = {groundY: 1580, pxPerCm: 3.4} as const;

const CONF_COLS = ['#F4D58A', '#FFFFFF', '#D9B25A', COLORS.red, COLORS.broBlueLight, '#E8E8EC'];
const BOKEH_COLS = ['#FFF3D6', '#FFFFFF', '#9CC0FF', '#FFD08A', '#FF6A5A', '#BFD4FF'];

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

  // floodlight towers (lamp banks) at the top of the frame + sweeping follow-spots on the stand roof
  const towers = [
    {x: 70, y: 210, cols: 4, rows: 3},
    {x: 1010, y: 160, cols: 4, rows: 3},
  ];
  const spots = [
    {x: 150, a0: 22, sp: 0.045, ph: 0, c: '#FFFFFF'},
    {x: 400, a0: -14, sp: 0.06, ph: 1.7, c: '#BFD4FF'},
    {x: 690, a0: 12, sp: 0.05, ph: 3.1, c: '#FFFFFF'},
    {x: 950, a0: -22, sp: 0.04, ph: 4.4, c: '#BFD4FF'},
  ];

  // crowd silhouettes (rendered through a defocus blur)
  const rows = 6;
  const crowd: React.ReactNode[] = [];
  const bokeh: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    const y = standTop + 70 + r * 54;
    const step = 34 + r * 2;
    const f0 = sc * (0.18 + r * 0.01);
    const off = wrap(f0, step);
    for (let i = -1; i < W / step + 2; i++) {
      const k = i + Math.floor(f0 / step);
      const x = i * step - off + (r % 2) * step * 0.5;
      const bob = Math.max(0, Math.sin(frame * 0.35 + k * 1.3 + r)) * 7;
      const armUp = rnd(k * 3.1 + r * 17) > 0.74;
      const tone = ['#0A0E1F', '#0D1328', '#111833'][Math.floor(rnd(k * 1.7 + r) * 3)];
      crowd.push(
        <g key={`${r}-${i}`} transform={`translate(${x.toFixed(1)} ${(y - bob).toFixed(1)})`}>
          <path d="M -16 42 Q -17 6 0 5 Q 17 6 16 42 Z" fill={tone} />
          <circle cx={0} cy={-6} r={10} fill={tone} />
          {armUp && <line x1={8} y1={8} x2={15 + Math.sin(frame * 0.4 + k) * 5} y2={-28} stroke={tone} strokeWidth={6} strokeLinecap="round" />}
        </g>,
      );
      // phone lights / camera flashes as bokeh
      const fl = Math.sin(frame * 0.9 + k * 7.7 + r * 3.3);
      const steady = rnd(k * 5.3 + r * 2.9) > 0.8;
      if ((armUp && fl > 0.2) || steady) {
        const bx = armUp ? x + 15 : x + (rnd(k) - 0.5) * 20;
        const by = armUp ? y - bob - 30 : y - bob + 6;
        const flash = armUp && fl > 0.9;
        const rad = flash ? 9 + (fl - 0.85) * 60 : 5 + rnd(k * 9.1 + r) * 7;
        bokeh.push(
          <circle key={`b${r}-${i}`} cx={bx} cy={by} r={rad} fill={flash ? '#FFFFFF' : BOKEH_COLS[Math.floor(rnd(k * 2.3 + r) * BOKEH_COLS.length)]}
            opacity={flash ? 0.8 : 0.3 + 0.35 * rnd(k * 4.4 + r)} />,
        );
      }
    }
  }

  // flags waving above the crowd (soft, out of focus)
  const flags = tiles(sc, 0.2, 260, 60, 200).map(({k, x}) => {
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
        <line x1={x} y1={y + 20} x2={x + 4} y2={y - 130} stroke="#0A0E1F" strokeWidth={4} />
        <path d={`M ${pts.join(' L ')} L ${ptsB.reverse().join(' L ')} Z`} fill={blue ? COLORS.broBlue : '#E9ECF2'} opacity={0.9} />
        {blue && (
          <text x={x + 62} y={y - 72 + Math.sin(frame * 0.35 - 2 + k) * 5} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={800} fontSize={30} fill="#FFFFFF">07</text>
        )}
      </g>
    );
  });

  // fireworks: soft gold particle bursts with glow
  const bursts = [
    {x: 250, y: 330, per: 46, ph: 0, c: '#FFD98A'},
    {x: 840, y: 260, per: 52, ph: 20, c: '#CFE0FF'},
    {x: 620, y: 470, per: 60, ph: 38, c: '#FFC27A'},
  ].map((b, i) => {
    const t = wrap(frame + b.ph, b.per) / b.per;
    const r = 30 + (1 - Math.pow(1 - t, 2)) * 170;
    const a = t < 0.1 ? t / 0.1 : Math.max(0, 1 - (t - 0.1) / 0.9);
    const n = 26;
    return (
      <g key={i} opacity={a * 0.85}>
        <circle cx={b.x} cy={b.y + t * 30} r={r * 0.9} fill={b.c} opacity={0.08} />
        {Array.from({length: n}).map((_, j) => {
          const ang = (j / n) * Math.PI * 2 + i;
          const rr = r * (0.55 + 0.45 * rnd(j * 3 + i));
          const px = b.x + Math.cos(ang) * rr;
          const py = b.y + Math.sin(ang) * rr + t * t * 70;
          return (
            <g key={j}>
              <line x1={b.x + Math.cos(ang) * rr * 0.82} y1={b.y + Math.sin(ang) * rr * 0.82 + t * t * 60} x2={px} y2={py} stroke={b.c} strokeWidth={2} strokeLinecap="round" opacity={0.5} />
              <circle cx={px} cy={py} r={3.2 * (1 - t * 0.5)} fill="#FFFFFF" />
            </g>
          );
        })}
      </g>
    );
  });

  // confetti: metallic, a few big defocused pieces in front
  const conf: React.ReactNode[] = [];
  const confNear: React.ReactNode[] = [];
  const nConf = Math.round(64 * confetti);
  for (let i = 0; i < nConf; i++) {
    const near = i % 9 === 0;
    const sp = (near ? 11 : 6) + rnd(i * 1.7) * 7;
    const y = wrap(rnd(i * 3.3) * 2200 + frame * sp, 2200) - 150;
    const x = wrap(rnd(i * 5.1) * 1200 + noise1(frame / 20 + i, i) * 80 - sc * (near ? 0.6 : 0.3), 1200) - 60;
    const rot = frame * (8 + rnd(i) * 10) + i * 40;
    const flip = Math.abs(Math.cos(frame * 0.2 + i));
    const s = near ? 2.4 : 1;
    const el = (
      <rect key={i} x={-8 * s} y={-4 * s} width={16 * s} height={(9 * flip + 1.5) * s} fill={CONF_COLS[i % CONF_COLS.length]}
        opacity={0.55 + 0.45 * flip} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`} />
    );
    (near ? confNear : conf).push(el);
  }

  const boardText = ['BRO GP', 'EGO FUEL', 'MAIN CHARACTER ENERGY', '#07', 'VROOM OIL', 'P1 OR BUST'];
  const boardAccent = ['#FF3B2A', '#6FA0FF', '#F4D58A'];
  const kerbPer = 120;
  const kerbOff = wrap(sc, kerbPer * 2);

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <VGrad id={`${id}-sky`} stops={[[0, '#03050D'], [0.3, '#070C1E'], [0.45, '#0D1736'], [0.6, '#16244F'], [0.7, '#0A1028'], [1, '#05060C']]} />
          <VGrad id={`${id}-beam`} stops={[[0, '#FFFFFF', 0.42], [0.6, '#FFFFFF', 0.08], [1, '#FFFFFF', 0]]} />
          <VGrad id={`${id}-beamB`} stops={[[0, '#BFD4FF', 0.42], [0.6, '#BFD4FF', 0.08], [1, '#BFD4FF', 0]]} />
          <radialGradient id={`${id}-glow`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor="#FFFFFF" stopOpacity={0.9} />
            <stop offset={0.15} stopColor="#E8F0FF" stopOpacity={0.5} />
            <stop offset={0.5} stopColor="#8FB0FF" stopOpacity={0.12} />
            <stop offset={1} stopColor="#8FB0FF" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${id}-haze`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor="#3B5BA8" stopOpacity={0.45} />
            <stop offset={1} stopColor="#3B5BA8" stopOpacity={0} />
          </radialGradient>
          <radialGradient id={`${id}-screenGlow`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor={COLORS.broBlue} stopOpacity={0.4} />
            <stop offset={1} stopColor={COLORS.broBlue} stopOpacity={0} />
          </radialGradient>
          <linearGradient id={`${id}-screen`} x1={0} y1={0} x2={1} y2={1}>
            <stop offset={0} stopColor="#16244F" />
            <stop offset={0.55} stopColor="#0B1330" />
            <stop offset={1} stopColor="#070B1C" />
          </linearGradient>
          <linearGradient id={`${id}-gloss`} x1={0} y1={0} x2={0.6} y2={1}>
            <stop offset={0} stopColor="#FFFFFF" stopOpacity={0.12} />
            <stop offset={0.45} stopColor="#FFFFFF" stopOpacity={0.03} />
            <stop offset={0.46} stopColor="#FFFFFF" stopOpacity={0} />
          </linearGradient>
          <linearGradient id={`${id}-flare`} x1={0} y1={0} x2={1} y2={0}>
            <stop offset={0} stopColor="#7FA8FF" stopOpacity={0} />
            <stop offset={0.5} stopColor="#E4EEFF" stopOpacity={0.8} />
            <stop offset={1} stopColor="#7FA8FF" stopOpacity={0} />
          </linearGradient>
          <radialGradient id={`${id}-pool`} cx={0.5} cy={0.5} r={0.5}>
            <stop offset={0} stopColor="#DDE8FF" stopOpacity={0.3} />
            <stop offset={1} stopColor="#DDE8FF" stopOpacity={0} />
          </radialGradient>
          <VGrad id={`${id}-track`} stops={[[0, '#2A2D38'], [0.4, '#1C1E26'], [1, '#121318']]} />
          <VGrad id={`${id}-grass`} stops={[[0, '#123A24'], [1, '#06140C']]} />
          <VGrad id={`${id}-board`} stops={[[0, '#141A2E'], [1, '#080B15']]} />
          <VGrad id={`${id}-stand`} stops={[[0, '#121A38'], [1, '#070A16']]} />
          <VGrad id={`${id}-top`} stops={[[0, '#000', 0.45], [1, '#000', 0]]} />
          <filter id={`${id}-beamBlur`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
          <filter id={`${id}-defocus`} x="-5%" y="-20%" width="110%" height="140%">
            <feGaussianBlur stdDeviation="2.6" />
          </filter>
          <filter id={`${id}-bokeh`} x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="2" />
          </filter>
          <filter id={`${id}-bloom`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <filter id={`${id}-near`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <filter id={`${id}-textGlow`} x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect width={W} height={H} fill={`url(#${id}-sky)`} />
        {/* stadium-light haze in the night air */}
        <ellipse cx={540} cy={820} rx={900} ry={420} fill={`url(#${id}-haze)`} />
        {bursts}

        {/* soft volumetric beams from the floodlight towers + sweeping follow-spots */}
        <g filter={`url(#${id}-beamBlur)`}>
          {towers.map((t, i) => {
            const dir = t.x < W / 2 ? 1 : -1;
            return (
              <path key={`t${i}`} d={`M ${t.x - 40} ${t.y} L ${t.x + 40} ${t.y} L ${t.x + dir * 900} ${standTop + 380} L ${t.x + dir * 420} ${standTop + 420} Z`}
                fill="#DCE6FF" opacity={0.07} />
            );
          })}
          {spots.map((s, i) => {
            const a = s.a0 + Math.sin(frame * s.sp + s.ph) * 26;
            const rad = (a * Math.PI) / 180;
            const L = 1900;
            const y0 = standTop - 40;
            const w = 0.065;
            return (
              <path key={i} d={`M ${s.x} ${y0} L ${s.x + Math.sin(rad - w) * L} ${y0 - Math.cos(rad - w) * L} L ${s.x + Math.sin(rad + w) * L} ${y0 - Math.cos(rad + w) * L} Z`}
                fill={`url(#${id}-${s.c === '#FFFFFF' ? 'beam' : 'beamB'})`} opacity={0.6} />
            );
          })}
        </g>

        {/* floodlight towers: lattice mast + lamp bank with bloom */}
        {towers.map((t, i) => {
          const bw = t.cols * 34;
          const bh = t.rows * 30;
          return (
            <g key={i}>
              <path d={`M ${t.x - 10} ${t.y + bh / 2} L ${t.x - 26} ${standTop} L ${t.x + 26} ${standTop} L ${t.x + 10} ${t.y + bh / 2} Z`} fill="#0A0F22" />
              {Array.from({length: 8}).map((_, j) => {
                const y = t.y + bh / 2 + j * ((standTop - t.y - bh / 2) / 8);
                const hw = 10 + (j / 8) * 16;
                return <path key={j} d={`M ${t.x - hw} ${y} L ${t.x + hw + 3} ${y + 40} M ${t.x + hw} ${y} L ${t.x - hw - 3} ${y + 40}`} stroke="#18213F" strokeWidth={2} />;
              })}
              <rect x={t.x - bw / 2 - 8} y={t.y - bh / 2 - 8} width={bw + 16} height={bh + 16} rx={4} fill="#0B1020" />
              <circle cx={t.x} cy={t.y} r={330} fill={`url(#${id}-glow)`} />
              <g filter={`url(#${id}-bloom)`}>
                {Array.from({length: t.cols * t.rows}).map((_, j) => (
                  <rect key={j} x={t.x - bw / 2 + (j % t.cols) * 34 + 3} y={t.y - bh / 2 + Math.floor(j / t.cols) * 30 + 3} width={28} height={24} rx={3} fill="#FFFFFF" />
                ))}
              </g>
              {Array.from({length: t.cols * t.rows}).map((_, j) => (
                <rect key={j} x={t.x - bw / 2 + (j % t.cols) * 34 + 6} y={t.y - bh / 2 + Math.floor(j / t.cols) * 30 + 6} width={22} height={18} rx={2} fill="#FFFFFF" />
              ))}
              {/* anamorphic streak */}
              <ellipse cx={t.x} cy={t.y} rx={520} ry={3.5} fill={`url(#${id}-flare)`} opacity={0.7 + 0.2 * Math.sin(frame * 0.2 + i)} />
            </g>
          );
        })}

        {/* giant screen: clean broadcast graphics */}
        <g transform="translate(540 700)">
          <ellipse cx={0} cy={0} rx={560} ry={300} fill={`url(#${id}-screenGlow)`} opacity={0.85 + 0.15 * Math.sin(frame * 0.3)} />
          <rect x={-60} y={110} width={24} height={standTop - 810} fill="#0A0F22" />
          <rect x={36} y={110} width={24} height={standTop - 810} fill="#0A0F22" />
          <rect x={-336} y={-156} width={672} height={272} rx={8} fill="#05070F" />
          <rect x={-326} y={-146} width={652} height={252} rx={4} fill={`url(#${id}-screen)`} />
          {/* header bar */}
          <rect x={-326} y={-146} width={652} height={6} fill={COLORS.red} />
          <text x={-296} y={-92} fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={800} fontSize={44} fill="#FFFFFF" letterSpacing={2}
            textLength={420} lengthAdjust="spacingAndGlyphs">BRO GRAND PRIX</text>
          <text x={296} y={-94} textAnchor="end" fontFamily={FONTS.mono} fontWeight={700} fontSize={24} fill="#9CB4E8" letterSpacing={2}>LAP 23/23</text>
          <rect x={-296} y={-72} width={592} height={2} fill="#FFFFFF" opacity={0.18} />
          {/* timing row: P1 leader */}
          <rect x={-296} y={-52} width={592} height={92} rx={4} fill="#FFFFFF" opacity={0.06} />
          <rect x={-296} y={-52} width={96} height={92} rx={4} fill={COLORS.red} />
          <text x={-248} y={14} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={52} fill="#FFFFFF">P1</text>
          <rect x={-184} y={-36} width={8} height={60} fill={COLORS.broBlue} />
          <text x={-160} y={12} fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={900} fontSize={56} fill="#FFFFFF">#07</text>
          <text x={0} y={12} fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={700} fontSize={40} fill="#E6ECFA" letterSpacing={3}>BRO</text>
          <text x={282} y={8} textAnchor="end" fontFamily={FONTS.mono} fontWeight={700} fontSize={26} fill="#F4D58A">LEADER</text>
          <text x={282} y={34} textAnchor="end" fontFamily={FONTS.mono} fontWeight={500} fontSize={18} fill="#9CB4E8">+0.000</text>
          {/* footer ticker */}
          <text x={-296} y={84} fontFamily={FONTS.mono} fontWeight={700} fontSize={20} fill="#9CB4E8" letterSpacing={3}>FASTEST LAP · NEW RECORD · 1:21.007</text>
          <rect x={-326} y={-146} width={652} height={252} rx={4} fill={`url(#${id}-gloss)`} />
          {/* LED refresh shimmer */}
          <rect x={-326} y={-146 + wrap(frame * 9, 252)} width={652} height={5} fill="#FFFFFF" opacity={0.06} />
        </g>

        {/* follow-spot heads on the stand roof */}
        {spots.map((s, i) => (
          <g key={i}>
            <circle cx={s.x} cy={standTop - 40} r={70} fill={`url(#${id}-glow)`} />
            <circle cx={s.x} cy={standTop - 40} r={11} fill="#FFFFFF" />
          </g>
        ))}

        {/* grandstand: roof fascia + tiers, crowd defocused with phone-light bokeh */}
        <rect x={-20} y={standTop} width={W + 40} height={standBot - standTop} fill={`url(#${id}-stand)`} />
        <rect x={-20} y={standTop - 40} width={W + 40} height={40} fill="#0B1024" />
        <rect x={-20} y={standTop - 40} width={W + 40} height={3} fill="#4C6BB8" opacity={0.6} />
        {tiles(sc, 0.18, 270, 0, 100).map(({k, x}) => (
          <rect key={k} x={x - 4} y={standTop - 40} width={8} height={standBot - standTop + 40} fill="#18203F" />
        ))}
        <g filter={`url(#${id}-defocus)`}>
          {flags}
          {crowd}
        </g>
        <g filter={`url(#${id}-bokeh)`}>{bokeh}</g>
        <rect x={-20} y={standTop} width={W + 40} height={standBot - standTop} fill={COLORS.broBlue} opacity={0.07} />

        {/* LED trackside boards (fictional sponsors) */}
        <rect x={-20} y={standBot} width={W + 40} height={90} fill="#05070E" />
        {tiles(sc, 0.75, 420, 0, 400).map(({k, x}) => {
          const t = boardText[wrap(k, boardText.length)];
          const acc = boardAccent[wrap(k, boardAccent.length)];
          return (
            <g key={k}>
              <rect x={x + 6} y={standBot + 12} width={408} height={66} rx={3} fill={`url(#${id}-board)`} />
              <rect x={x + 6} y={standBot + 12} width={408} height={2} fill="#FFFFFF" opacity={0.15} />
              <rect x={x + 6} y={standBot + 12} width={10} height={66} fill={acc} />
              <text x={x + 214} y={standBot + 56} textAnchor="middle" fontFamily={FONTS.headline} fontStretch={FONTS.headlineStretch} fontWeight={800} fontSize={t.length > 10 ? 22 : 32}
                fill={wrap(k, 2) === 0 ? '#FFFFFF' : acc} letterSpacing={t.length > 10 ? 1 : 3} filter={`url(#${id}-textGlow)`}>{t}</text>
            </g>
          );
        })}

        {/* track */}
        <rect x={0} y={trackTop} width={W} height={H - trackTop} fill={`url(#${id}-track)`} />
        {/* reflections of the stadium lights in the asphalt */}
        <g filter={`url(#${id}-beamBlur)`} opacity={0.5}>
          {[150, 400, 690, 950].map((x, i) => (
            <rect key={i} x={x - 10} y={trackTop + 30} width={20} height={260} fill="#BFD4FF" opacity={0.25} />
          ))}
        </g>
        {/* far kerb */}
        {Array.from({length: Math.ceil(W / kerbPer) + 3}).map((_, i) => (
          <path key={i} d={`M ${i * kerbPer - wrap(sc * 0.85, kerbPer * 2)} ${trackTop} l ${kerbPer} 0 l -14 22 l ${-kerbPer} 0 Z`} fill={i % 2 ? '#E9EAEE' : '#D8302A'} />
        ))}
        <rect x={0} y={trackTop + 22} width={W} height={5} fill="#000" opacity={0.35} />
        <rect x={0} y={trackTop + 40} width={W} height={6} fill="#ECEEF2" opacity={0.85} />
        {/* light pool under the hero */}
        <ellipse cx={460} cy={gY - 10} rx={560} ry={120} fill={`url(#${id}-pool)`} />
        {/* motion streaks */}
        {Array.from({length: 10}).map((_, i) => {
          const y = trackTop + 70 + rnd(i * 2.3) * 270;
          const x = wrap(-sc * 1.2 + rnd(i * 7.1) * 2000, 1700) - 400;
          return <rect key={i} x={x} y={y} width={260 + rnd(i) * 200} height={2} fill="#FFFFFF" opacity={0.12} />;
        })}

        {children}

        {/* near kerb (in front of the bike's ground line) */}
        {Array.from({length: Math.ceil(W / kerbPer) + 3}).map((_, i) => (
          <path key={i} d={`M ${i * kerbPer - kerbOff} ${gY + 70} l ${kerbPer} 0 l -24 70 l ${-kerbPer} 0 Z`} fill={i % 2 ? '#ECEDF0' : '#D8302A'} />
        ))}
        <rect x={0} y={gY + 70} width={W} height={4} fill="#FFFFFF" opacity={0.35} />
        <rect x={0} y={gY + 128} width={W} height={12} fill="#000" opacity={0.3} />
        <rect x={0} y={gY + 140} width={W} height={H - gY - 140} fill={`url(#${id}-grass)`} />

        {/* confetti on top: crisp mid-ground + big defocused foreground pieces */}
        {conf}
        <g filter={`url(#${id}-near)`}>{confNear}</g>
        {/* lens-star glints */}
        {Array.from({length: 5}).map((_, i) => {
          const t = wrap(frame + i * 11, 30) / 30;
          const s = Math.sin(t * Math.PI) * 30;
          const x = 80 + rnd(i * 9.9 + Math.floor((frame + i * 11) / 30)) * 900;
          const y = 200 + rnd(i * 4.4 + Math.floor((frame + i * 11) / 30)) * 900;
          return (
            <g key={i} opacity={Math.sin(t * Math.PI)}>
              <rect x={x - s} y={y - 0.8} width={s * 2} height={1.6} fill="#FFFFFF" />
              <rect x={x - 0.8} y={y - s * 0.6} width={1.6} height={s * 1.2} fill="#FFFFFF" />
              <circle cx={x} cy={y} r={3} fill="#FFFFFF" />
            </g>
          );
        })}
        {/* top darkening for headline legibility */}
        <rect x={0} y={0} width={W} height={320} fill={`url(#${id}-top)`} />
      </svg>
    </AbsoluteFill>
  );
};
