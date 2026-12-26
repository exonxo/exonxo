import React, {useId} from 'react';
import {COLORS, FONTS} from '../../brand/tokens';
import {EASE, hash, noise1, pop, ramp} from '../../lib/anim';
import {inkText, svgId} from './metrics';

/**
 * Comic thought bubble: scalloped ink-outlined cloud + 3 trail dots from the thinker's head.
 * Grows in (dots first, then the cloud springs open from the trail side). Content (children)
 * is clipped to the cloud. At `popAt` the cloud swells 2 f, then bursts into ink droplets with
 * a "POP!" stamp.
 * frame: local, 0 = first trail dot. x,y,w,h: cloud box (px). from: head point (default: below-left).
 */
const cloudPath = (w: number, h: number, frame: number, bumps = 13) => {
  const cx = w / 2;
  const cy = h / 2;
  const rx = w / 2 - w * 0.07;
  const ry = h / 2 - h * 0.09;
  const pts: [number, number][] = [];
  for (let i = 0; i < bumps; i++) {
    const a = (i / bumps) * Math.PI * 2 + hash(i * 2.1) * 0.12 - Math.PI / 2;
    pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < bumps; i++) {
    const p = pts[i];
    const q = pts[(i + 1) % bumps];
    const chord = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const breathe = 1 + 0.05 * noise1(frame / 14 + i * 1.3, 3);
    const r = chord * (0.56 + 0.06 * hash(i * 4.4)) * breathe;
    d += ` A${r.toFixed(1)},${r.toFixed(1)} 0 0 1 ${q[0].toFixed(1)},${q[1].toFixed(1)}`;
  }
  return d + 'Z';
};

export const ThoughtBubble: React.FC<{
  frame: number;
  x: number;
  y: number;
  w: number;
  h: number;
  popAt?: number;
  from?: {x: number; y: number};
  children?: React.ReactNode;
  fill?: string;
}> = ({frame, x, y, w, h, popAt, from, children, fill = COLORS.white}) => {
  const id = svgId(useId(), 'tb');
  if (frame < 0) return null;
  const head = from ?? {x: x + w * 0.22, y: y + h + 170};
  // trail dots: from the head toward the cloud's lower edge
  const anchor = {x: x + w * 0.32, y: y + h * 0.92};
  const dots = [0, 1, 2].map((i) => {
    const t = 0.2 + i * 0.3;
    return {x: head.x + (anchor.x - head.x) * t, y: head.y + (anchor.y - head.y) * t, r: 12 + i * 9, at: i * 3};
  });
  const cloudAt = 8;
  const open = pop(frame, cloudAt, 11, 170, 0.7);
  const popping = popAt !== undefined && frame >= popAt;
  const pf = popAt === undefined ? -1 : frame - popAt;
  const swell = popping && pf < 2 ? 1 + 0.06 * (pf + 1) : 1;
  const burst = popping && pf >= 2;
  const path = cloudPath(w, h, frame);
  const inset = 0.84;
  const ox = anchor.x - x;
  const oy = anchor.y - y;

  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
      {/* trail */}
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        {dots.map((d, i) => {
          const k = pop(frame, d.at, 10, 300, 0.4);
          const gone = popping && pf >= 2 + (2 - i) * 2;
          if (k <= 0.01 || gone) return null;
          return <ellipse key={i} cx={d.x} cy={d.y} rx={d.r * k * 1.15} ry={d.r * k} fill={fill} stroke={COLORS.ink} strokeWidth={6} />;
        })}
      </svg>
      {/* cloud */}
      {!burst && open > 0.01 && (
        <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${(open * swell).toFixed(4)})`, transformOrigin: `${ox}px ${oy}px`}}>
          <svg width={w} height={h} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            <defs>
              <clipPath id={id}>
                <path d={path} transform={`translate(${w / 2} ${h / 2}) scale(${inset}) translate(${-w / 2} ${-h / 2})`} />
              </clipPath>
            </defs>
            <path d={path} fill={fill} stroke={COLORS.ink} strokeWidth={16} strokeLinejoin="round" />
          </svg>
          <div style={{position: 'absolute', inset: 0, clipPath: `url(#${id})`, overflow: 'hidden'}}>
            <div style={{position: 'absolute', inset: 0, opacity: ramp(frame, cloudAt + 3, cloudAt + 9)}}>{children}</div>
          </div>
          <svg width={w} height={h} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
            <path d={path} fill="none" stroke={COLORS.ink} strokeWidth={9} strokeLinejoin="round" />
            {/* inner panel outline */}
            <path d={path} transform={`translate(${w / 2} ${h / 2}) scale(${inset}) translate(${-w / 2} ${-h / 2})`} fill="none" stroke={COLORS.ink} strokeWidth={5 / inset} strokeLinejoin="round" opacity={ramp(frame, cloudAt + 3, cloudAt + 9)} />
          </svg>
        </div>
      )}
      {/* pop */}
      {burst && <PopBurst frame={pf - 2} cx={x + w / 2} cy={y + h / 2} w={w} h={h} />}
    </div>
  );
};

const PopBurst: React.FC<{frame: number; cx: number; cy: number; w: number; h: number}> = ({frame, cx, cy, w, h}) => {
  const n = 22;
  const t = frame;
  const fade = 1 - ramp(t, 10, 20);
  const textK = pop(t, 0, 8, 320, 0.5);
  const textOut = 1 - ramp(t, 18, 24, EASE.in);
  return (
    <>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
        {/* shock ring */}
        <ellipse cx={cx} cy={cy} rx={(w / 2) * (0.8 + ramp(t, 0, 8, EASE.out) * 0.5)} ry={(h / 2) * (0.8 + ramp(t, 0, 8, EASE.out) * 0.5)} fill="none" stroke={COLORS.ink} strokeWidth={18 * (1 - ramp(t, 0, 6))} opacity={1 - ramp(t, 3, 6)} />
        {Array.from({length: n}, (_, i) => {
          const a = (i / n) * Math.PI * 2 + hash(i * 3.3) * 0.2;
          const sp = 0.55 + Math.abs(hash(i * 7.1)) * 0.5;
          const d = ramp(t, 0, 14, EASE.out) * sp;
          const px = cx + Math.cos(a) * (w / 2) * (0.75 + d * 0.9);
          const py = cy + Math.sin(a) * (h / 2) * (0.75 + d * 0.9) + t * t * 0.35;
          const r = (10 + Math.abs(hash(i * 9.7)) * 20) * (1 - ramp(t, 6, 20) * 0.7);
          const white = i % 3 === 0;
          const ang = (a * 180) / Math.PI + 90;
          return (
            <g key={i} transform={`translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${ang.toFixed(1)})`} opacity={fade}>
              <path d={`M0,${-r * 1.9} C${r * 0.6},${-r * 0.6} ${r},0 ${r},${r * 0.2} A${r},${r} 0 1 1 ${-r},${r * 0.2} C${-r},0 ${-r * 0.6},${-r * 0.6} 0,${-r * 1.9}Z`} fill={white ? COLORS.white : COLORS.ink} stroke={COLORS.ink} strokeWidth={white ? 4 : 0} />
            </g>
          );
        })}
      </svg>
      <div
        style={{
          position: 'absolute',
          left: cx,
          top: cy,
          transform: `translate(-50%, -50%) rotate(-9deg) scale(${(textK * (0.9 + 0.1 * textOut)).toFixed(4)})`,
          opacity: textOut,
          fontFamily: FONTS.headline,
          fontStretch: FONTS.headlineStretch,
          fontWeight: 900,
          fontSize: 180,
          lineHeight: 1,
          color: COLORS.white,
          ...inkText(16),
          textShadow: `10px 12px 0 ${COLORS.red}`,
          whiteSpace: 'nowrap',
        }}
      >
        POP!
      </div>
    </>
  );
};
