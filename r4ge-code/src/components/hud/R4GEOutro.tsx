import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {COLORS, FONTS} from '../../brand/tokens';
import {EASE, hash, pop, ramp} from '../../lib/anim';
import {Grain} from '../fx/Grain';
import {InkBurst} from '../fx/InkBurst';
import {SAFE_CX, SAFE_W, SAFE_X0, fitSize, inkText} from './metrics';

/**
 * Outro on #0D0D0D (designed for 180 f; timings scale with `duration`).
 *   4–56   kinetic slams: SEND THIS TO / THAT ONE GUY (red, marker loop) / IN YOUR / RIDING GROUP.
 *   62     "forwarded" DM notification drops in (comedic beat for "You know exactly who.")
 *   84–90  type punches out
 *   92     LOGO HIT (bass): white PNG slams 1.5→0.97→1 over a red ink splat + halftone burst
 *   ≥102   logo fully static to the end (≈ 2.6 s at 180 f)  — aesthetic rule R1
 *   104 / 114  "THE R4GE CODE" + tagline settle; everything static after ~122.
 * The R4GE mark is ALWAYS the PNG.
 */
const LINES: {words: string[]; at: number[]; red?: boolean}[] = [
  {words: ['SEND', 'THIS', 'TO'], at: [4, 8, 12]},
  {words: ['THAT', 'ONE', 'GUY'], at: [20, 25, 30], red: true},
  {words: ['IN', 'YOUR'], at: [40, 44]},
  {words: ['RIDING', 'GROUP.'], at: [50, 56]},
];
export const OUTRO_LOGO_HIT = 92; // at duration 180

const PlaneIcon: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <rect x={0} y={0} width={40} height={40} rx={10} fill={COLORS.red} />
    <path d="M8,20 L32,10 L26,31 L19,23 Z" fill={COLORS.white} />
    <path d="M19,23 L32,10" stroke={COLORS.red} strokeWidth={2} />
  </svg>
);

export const R4GEOutro: React.FC<{frame: number; duration: number; logo?: 'white' | 'red'}> = ({frame, duration, logo = 'white'}) => {
  const k = Math.max(0.6, duration / 180);
  const T = (f: number) => Math.round(f * k);
  const f = frame;
  const tracking = -0.01;
  const maxW = SAFE_W - 40;
  const sizes = LINES.map((l) => fitSize(l.words.join(' '), 'headline', maxW, 160, tracking));
  const lhs = sizes.map((s) => s * 1.0);
  const GAP = [40, 44, 0, 0]; // extra space after each line (room for the marker loop)
  const total = lhs.reduce((a, b) => a + b, 0) + GAP.reduce((a, b) => a + b, 0);
  const y0 = 820 - total / 2;
  const typeOut = ramp(f, T(84), T(90), EASE.in);
  const logoHit = T(OUTRO_LOGO_HIT);
  const lf = f - logoHit;

  // stack micro-shake on every slam (element layer only)
  let shk = 0;
  LINES.forEach((l) => l.at.forEach((a) => {
    const d = f - T(a);
    if (d >= 0) shk += 7 * Math.exp(-d / 2);
  }));
  const sx = hash(f * 2.1) * shk;
  const sy = hash(f * 3.3 + 1) * shk;

  let acc = y0;
  const tops = lhs.map((h, i) => {
    const t = acc;
    acc += h + GAP[i];
    return t;
  });

  // marker loop around THAT ONE GUY
  const loopK = ramp(f, T(33), T(42), EASE.inOut);

  const notifK = pop(f, T(62), 13, 200, 0.6);
  const notifOut = typeOut;

  // logo
  const logoW = SAFE_W - 90;
  let logoScale = 0;
  let logoBlur = 0;
  if (lf >= -4) {
    if (lf < 0) {
      const p = ramp(lf, -4, 0, EASE.in);
      logoScale = 1.6 + (0.965 - 1.6) * p;
      logoBlur = (1 - p) * 12;
    } else {
      logoScale = 1 - 0.035 * Math.exp(-lf / 2.6) * Math.cos(lf * 0.75);
      if (lf >= 10) logoScale = 1; // hard-settle → fully static from hit+10
    }
  }
  const titleK = ramp(f, T(104), T(112), EASE.out);
  const tagK = ramp(f, T(114), T(122), EASE.out);
  const logoCy = 700;
  const flash = lf === 0 ? 1 : 0;

  return (
    <AbsoluteFill style={{background: COLORS.bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 50% at 50% 42%, ${COLORS.asphaltDark} 0%, ${COLORS.bg} 70%)`}} />
      {/* ---------------- kinetic type ---------------- */}
      {typeOut < 1 && (
        <div style={{position: 'absolute', inset: 0, transform: `translate(${sx.toFixed(2)}px, ${sy.toFixed(2)}px) scale(${(1 - typeOut * 0.12).toFixed(4)})`, transformOrigin: `${SAFE_CX}px 820px`, opacity: 1 - typeOut, filter: typeOut > 0 ? `blur(${(typeOut * 14).toFixed(1)}px)` : undefined}}>
          {LINES.map((line, li) => {
            const fs = sizes[li];
            return (
              <div key={li} style={{position: 'absolute', left: SAFE_X0 + 20, width: maxW, top: tops[li], height: lhs[li], display: 'flex', justifyContent: 'center', gap: fs * 0.28}}>
                {line.words.map((w, wi) => {
                  const d = f - T(line.at[wi]);
                  if (d < -3) return <span key={wi} style={{visibility: 'hidden', fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, fontSize: fs, lineHeight: `${lhs[li]}px`}}>{w}</span>;
                  const pin = ramp(d, -3, 0, EASE.in);
                  const sc = d < 0 ? 2 + (0.95 - 2) * pin : 1 - 0.05 * Math.exp(-d / 2.5) * Math.cos(d);
                  return (
                    <span
                      key={wi}
                      style={{
                        display: 'inline-block',
                        fontFamily: FONTS.headline,
                        fontStretch: FONTS.headlineStretch,
                        fontWeight: 900,
                        fontSize: fs,
                        lineHeight: `${lhs[li]}px`,
                        letterSpacing: `${tracking}em`,
                        color: line.red ? COLORS.red : COLORS.white,
                        ...(line.red ? inkText(0) : {}),
                        transform: `scale(${sc.toFixed(4)})`,
                        opacity: d < 0 ? 0.3 + 0.7 * pin : 1,
                        filter: d < 0 ? `blur(${((1 - pin) * 8).toFixed(1)}px)` : undefined,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {w}
                    </span>
                  );
                })}
              </div>
            );
          })}
          {/* hand-drawn marker loop around THAT ONE GUY */}
          {loopK > 0 && (
            <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
              <path
                d={(() => {
                  const cx = SAFE_CX;
                  const cy = tops[1] + lhs[1] * 0.5;
                  const rx = maxW * 0.55;
                  const ry = lhs[1] * 0.5 + 34;
                  let d = '';
                  const n = 60;
                  for (let i = 0; i <= n; i++) {
                    const a = -Math.PI * 0.9 + (i / n) * Math.PI * 2.15;
                    const wob = 1 + 0.035 * Math.sin(i * 0.7) + (i / n) * 0.06;
                    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rx * wob).toFixed(1)},${(cy + Math.sin(a) * ry * wob - (i / n) * 10).toFixed(1)}`;
                  }
                  return d;
                })()}
                fill="none"
                stroke={COLORS.white}
                strokeWidth={9}
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray={`${loopK} 1`}
              />
            </svg>
          )}
        </div>
      )}
      {/* ---------------- DM notification ---------------- */}
      {notifK > 0.01 && notifOut < 1 && (
        <div
          style={{
            position: 'absolute',
            left: SAFE_X0 + 20,
            width: SAFE_W - 40,
            top: 290,
            transform: `translateY(${((1 - notifK) * -220 - notifOut * 60).toFixed(1)}px)`,
            opacity: Math.min(1, notifK * 1.5) * (1 - notifOut),
            display: 'flex',
            alignItems: 'center',
            gap: 22,
            padding: '22px 26px',
            background: 'rgba(245,245,245,0.97)',
            borderRadius: 34,
            border: `4px solid ${COLORS.ink}`,
            boxShadow: `0 18px 40px rgba(0,0,0,0.5)`,
            boxSizing: 'border-box',
          }}
        >
          <PlaneIcon size={84} />
          <div style={{flex: 1, minWidth: 0}}>
            <div style={{display: 'flex', alignItems: 'baseline', fontFamily: FONTS.body}}>
              <span style={{fontWeight: 900, fontSize: 36, color: COLORS.ink}}>Forwarded to: that one guy</span>
            </div>
            <div style={{fontFamily: FONTS.body, fontWeight: 700, fontSize: 30, color: COLORS.asphalt, marginTop: 4, display: 'flex', alignItems: 'center', gap: 10}}>
              <span>Seen · typing</span>
              {[0, 1, 2].map((i) => {
                const b = Math.max(0, Math.sin(((f - T(62)) / 30) * Math.PI * 2 * 1.2 - i * 0.9));
                return <span key={i} style={{display: 'inline-block', width: 12, height: 12, borderRadius: 6, background: COLORS.asphalt, transform: `translateY(${(-b * 6).toFixed(1)}px)`, opacity: 0.5 + 0.5 * b}} />;
              })}
            </div>
          </div>
          <span style={{alignSelf: 'flex-start', fontFamily: FONTS.body, fontWeight: 700, fontSize: 26, color: COLORS.grey}}>now</span>
        </div>
      )}
      {/* ---------------- logo reveal ---------------- */}
      {lf >= 0 && (
        <InkBurst frame={lf} cx={SAFE_CX} cy={logoCy - 10} r={235} color={COLORS.red} dotColor={COLORS.red} mode="both" seed={21} dotsRest={0.14} splatOpacity={1} />
      )}
      {lf >= 0 && lf < 7 && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <ellipse cx={SAFE_CX} cy={logoCy} rx={200 + ramp(lf, 0, 7, EASE.out) * 420} ry={90 + ramp(lf, 0, 7, EASE.out) * 260} fill="none" stroke={COLORS.white} strokeWidth={16 * (1 - lf / 7)} />
        </svg>
      )}
      {lf >= -4 && (
        <div style={{position: 'absolute', left: SAFE_CX - logoW / 2, top: logoCy - (logoW * 1000) / 3654 / 2, width: logoW, transform: `scale(${logoScale.toFixed(4)})`, filter: logoBlur > 0.3 ? `blur(${logoBlur.toFixed(1)}px)` : undefined, opacity: lf < 0 ? 0.4 + 0.6 * ramp(lf, -4, 0) : 1}}>
          <Img src={staticFile(`brand/r4ge-logo-${logo}.png`)} style={{width: '100%', display: 'block', filter: 'drop-shadow(8px 10px 0 rgba(13,13,13,0.85))'}} />
        </div>
      )}
      {titleK > 0 && (
        <div style={{position: 'absolute', left: SAFE_X0, width: SAFE_W, top: logoCy + 190, textAlign: 'center', transform: `translateY(${((1 - titleK) * 30).toFixed(1)}px)`, opacity: titleK}}>
          <div style={{display: 'inline-flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap'}}>
            <div style={{width: 44, height: 8, background: COLORS.white}} />
            {/* "THE <wordmark PNG> CODE" — the R4GE letters are always the supplied artwork, never typeset */}
            <span style={{fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, fontSize: 52, letterSpacing: '0.04em', color: COLORS.white, ...inkText(10), textShadow: `5px 6px 0 ${COLORS.ink}`}}>THE</span>
            <Img src={staticFile('brand/r4ge-wordmark-red.png')} style={{height: 58, display: 'block', filter: 'drop-shadow(5px 6px 0 rgba(13,13,13,0.9))'}} />
            <span style={{fontFamily: FONTS.headline, fontStretch: FONTS.headlineStretch, fontWeight: 900, fontSize: 52, letterSpacing: '0.04em', color: COLORS.white, ...inkText(10), textShadow: `5px 6px 0 ${COLORS.ink}`}}>CODE</span>
            <div style={{width: 44, height: 8, background: COLORS.white}} />
          </div>
        </div>
      )}
      {tagK > 0 && (
        <div style={{position: 'absolute', left: SAFE_X0, width: SAFE_W, top: logoCy + 345, textAlign: 'center', whiteSpace: 'nowrap', transform: `translateY(${((1 - tagK) * 24).toFixed(1)}px)`, opacity: tagK, fontFamily: FONTS.body, fontWeight: 800, fontSize: 44, color: COLORS.white, letterSpacing: '-0.005em', textShadow: `0 4px 0 ${COLORS.ink}, 0 0 18px ${COLORS.ink}`}}>
          We grow together, <span style={{color: COLORS.red}}>RAGE</span> together.
        </div>
      )}
      {flash > 0 && <AbsoluteFill style={{background: COLORS.white, opacity: 0.45}} />}
      <Grain frame={f} opacity={0.06} />
    </AbsoluteFill>
  );
};
