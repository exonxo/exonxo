import React from 'react';
import {AbsoluteFill, Easing} from 'remotion';
import {COLORS, FONTS, VIDEO} from '../../brand/tokens';
import {EASE, hash, ramp} from '../../lib/anim';
import {SAFE_X0, SAFE_X1, SAFE_Y0, SAFE_Y1, lerp} from './metrics';

/**
 * BRO CAM. Wraps the frozen scene art (children) and does:
 *   f0      freeze (art as-is)
 *   f1      1-frame white shutter flash; from here the bg is desaturated/contrasty and the
 *           tracked box area stays in colour
 *   f2–9    crash zoom (7 f, ease-in cubic, time-sampled motion blur) toward `target`,
 *           which travels to `focus` on screen
 *   f9      red tracking rectangle snaps on (2.1× → 0.94× → 1, corner brackets, jitter that
 *           settles), "● REC  BRO CAM" tag; readouts type on from f12; timecode + scanlines.
 * target: px in frame BEFORE zoom (helmet centre). The box stays on the helmet during the zoom.
 */
const ZOOM_A = 2;
const ZOOM_B = 9;
const inCubic = Easing.bezier(0.55, 0.055, 0.675, 0.19);

export const BroCam: React.FC<{
  frame: number;
  target: {x: number; y: number};
  zoomTo?: number;
  label?: string;
  children: React.ReactNode;
  /** tracked box size in pre-zoom px (default 150; a helmet at 3.5 px/cm is ~105 px) */
  targetSize?: number;
  /** where the target ends up on screen (default safe-area centre-ish, y 760) */
  focus?: {x: number; y: number};
  readouts?: string[];
  motionBlur?: boolean;
  /** timecode offset in frames (so it reads like the film's running time) */
  timecodeStart?: number;
}> = ({
  frame,
  target,
  zoomTo = 2.6,
  label = 'BRO CAM',
  children,
  targetSize = 150,
  focus = {x: 495, y: 760},
  readouts = ['EGO: 9000', 'BRAIN: LOADING…', 'FOLLOWING DIST: 0.4 s'],
  motionBlur = true,
  timecodeStart = 0,
}) => {
  const W = VIDEO.width;
  const H = VIDEO.height;
  const cam = (f: number) => {
    const p = ramp(f, ZOOM_A, ZOOM_B, inCubic);
    const s = lerp(1, zoomTo, p);
    // screen position of target
    let px = lerp(target.x, focus.x, p);
    let py = lerp(target.y, focus.y, p);
    let tx = px - target.x * s;
    let ty = py - target.y * s;
    // keep the art covering the frame
    tx = Math.min(0, Math.max(W - W * s, tx));
    ty = Math.min(0, Math.max(H - H * s, ty));
    return {s, tx, ty, p, sx: target.x * s + tx, sy: target.y * s + ty};
  };
  const c = cam(frame);
  const graded = frame >= 1;
  const flash = frame === 1;
  const flying = motionBlur && frame > ZOOM_A && frame < ZOOM_B;
  const n = flying ? 5 : 1;
  const SHUTTER = 0.7;

  const layer = (f: number, extra?: React.CSSProperties) => {
    const k = cam(f);
    return (
      <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${k.tx.toFixed(2)}px, ${k.ty.toFixed(2)}px) scale(${k.s.toFixed(4)})`, ...extra}}>
        {children}
      </AbsoluteFill>
    );
  };

  // tracking box (screen space)
  const box = targetSize * c.s;
  const lock = frame - ZOOM_B;
  const boxScale = lock < 0 ? 1 : lock < 2 ? lerp(2.1, 0.94, ramp(lock, 0, 2, EASE.out)) : 1 - 0.06 * Math.exp(-(lock - 2) / 2.2) * Math.cos((lock - 2) * 1.1);
  const jitAmp = lock >= 0 ? 10 * Math.exp(-lock / 5) + 1.6 : 0;
  const js = Math.floor(frame / 2);
  const jx = hash(js * 2.3) * jitAmp;
  const jy = hash(js * 3.9 + 1) * jitAmp;
  const bx = c.sx + jx;
  const by = c.sy + jy;
  const bw = box * boxScale;
  const showBox = lock >= 0;
  const brk = Math.max(34, bw * 0.2);

  const tcF = timecodeStart + frame;
  const tc = `${String(Math.floor(tcF / 1800)).padStart(2, '0')}:${String(Math.floor(tcF / 30) % 60).padStart(2, '0')}:${String(tcF % 30).padStart(2, '0')}`;
  const recOn = Math.floor(frame / 12) % 2 === 0;

  // readouts placement: below the box, left-aligned to the box, clamped to the safe area
  const roX = Math.max(SAFE_X0 + 10, Math.min(SAFE_X1 - 470, bx - bw / 2));
  const roY = by + bw / 2 + 34;
  const mono: React.CSSProperties = {fontFamily: FONTS.mono, fontWeight: 700, whiteSpace: 'nowrap'};

  return (
    <AbsoluteFill style={{overflow: 'hidden', background: COLORS.ink}}>
      {/* base art */}
      <AbsoluteFill style={{filter: graded ? 'grayscale(0.85) contrast(1.3) brightness(0.82)' : undefined}}>
        {Array.from({length: n}, (_, k) => layer(frame - (SHUTTER * k) / Math.max(1, n - 1), {opacity: k === 0 ? 1 : 1 / (k + 1)}))}
      </AbsoluteFill>
      {/* in-colour window on the tracked subject */}
      {graded && !flying && (
        <AbsoluteFill style={{clipPath: `inset(${(by - bw / 2).toFixed(1)}px ${(W - bx - bw / 2).toFixed(1)}px ${(H - by - bw / 2).toFixed(1)}px ${(bx - bw / 2).toFixed(1)}px)`}}>
          {layer(frame)}
        </AbsoluteFill>
      )}
      {/* scanlines + vignette */}
      {graded && (
        <>
          <AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(13,13,13,0.22) 0px, rgba(13,13,13,0.22) 2px, transparent 2px, transparent 6px)'}} />
          <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 55% at 50% 45%, transparent 55%, rgba(13,13,13,0.7) 100%)'}} />
        </>
      )}
      {/* tracking box */}
      {showBox && (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <g transform={`translate(${bx.toFixed(2)} ${by.toFixed(2)})`} fill="none" strokeLinecap="square">
            <rect x={-bw / 2} y={-bw / 2} width={bw} height={bw} stroke={COLORS.ink} strokeWidth={10} opacity={0.5} />
            <rect x={-bw / 2} y={-bw / 2} width={bw} height={bw} stroke={COLORS.red} strokeWidth={5} />
            {[
              [-1, -1],
              [1, -1],
              [1, 1],
              [-1, 1],
            ].map(([sx, sy], i) => {
              const ox = (sx * bw) / 2 + sx * 12;
              const oy = (sy * bw) / 2 + sy * 12;
              return (
                <path key={i} d={`M${ox},${oy - sy * brk} L${ox},${oy} L${ox - sx * brk},${oy}`} stroke={COLORS.red} strokeWidth={11} />
              );
            })}
            {/* centre crosshair ticks */}
            <path d={`M0,${-bw / 2 - 26} V${-bw / 2 + 14} M0,${bw / 2 - 14} V${bw / 2 + 26} M${-bw / 2 - 26},0 H${-bw / 2 + 14} M${bw / 2 - 14},0 H${bw / 2 + 26}`} stroke={COLORS.red} strokeWidth={5} />
          </g>
        </svg>
      )}
      {/* box tag */}
      {showBox && (
        <div
          style={{
            position: 'absolute',
            left: bx - bw / 2 - 12,
            top: by - bw / 2 - 12 - 62,
            height: 54,
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            padding: '0 18px',
            background: COLORS.red,
            color: COLORS.white,
            ...mono,
            fontSize: 34,
            letterSpacing: '0.06em',
            transform: `scaleX(${ramp(lock, 0, 3, EASE.out).toFixed(3)})`,
            transformOrigin: '0 50%',
          }}
        >
          <span style={{color: recOn ? COLORS.white : 'rgba(245,245,245,0.25)'}}>●</span>
          <span>REC</span>
          <span style={{opacity: 0.6}}>|</span>
          <span>{label}</span>
        </div>
      )}
      {/* readouts */}
      {showBox &&
        readouts.map((r, i) => {
          const start = 3 + i * 5;
          const nChars = Math.max(0, Math.floor((lock - start) * 2.4));
          if (nChars <= 0) return null;
          const txt = r.slice(0, nChars);
          const typing = nChars < r.length;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: roX,
                top: roY + i * 58,
                padding: '6px 14px',
                background: 'rgba(13,13,13,0.82)',
                borderLeft: `6px solid ${i === 0 ? COLORS.red : COLORS.white}`,
                color: COLORS.white,
                ...mono,
                fontSize: 34,
              }}
            >
              {txt}
              {typing || (i === readouts.length - 1 && Math.floor(frame / 8) % 2 === 0) ? '▌' : ''}
            </div>
          );
        })}
      {/* viewfinder chrome */}
      {graded && (
        <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
          <g stroke={COLORS.white} strokeWidth={6} fill="none" opacity={0.9}>
            {(() => {
              const x0 = SAFE_X0 + 10;
              const x1 = SAFE_X1 - 10;
              const y0 = SAFE_Y0 + 10;
              const y1 = SAFE_Y1 - 10;
              const L = 60;
              return (
                <path d={`M${x0},${y0 + L} V${y0} H${x0 + L} M${x1 - L},${y0} H${x1} V${y0 + L} M${x1},${y1 - L} V${y1} H${x1 - L} M${x0 + L},${y1} H${x0} V${y1 - L}`} />
              );
            })()}
          </g>
        </svg>
      )}
      {graded && (
        <>
          <div style={{position: 'absolute', left: SAFE_X0 + 34, top: SAFE_Y0 + 30, ...mono, fontSize: 32, color: COLORS.white, display: 'flex', gap: 12}}>
            <span style={{color: recOn ? COLORS.red : 'transparent'}}>●</span>
            <span>REC</span>
          </div>
          <div style={{position: 'absolute', right: VIDEO.width - SAFE_X1 + 34, top: SAFE_Y0 + 30, ...mono, fontSize: 32, color: COLORS.white, textAlign: 'right', lineHeight: 1.35}}>
            <div>{`TC ${tc}`}</div>
            <div style={{color: COLORS.red}}>{`ZOOM ${c.s.toFixed(1)}×`}</div>
          </div>
        </>
      )}
      {flash && <AbsoluteFill style={{background: COLORS.white}} />}
    </AbsoluteFill>
  );
};
