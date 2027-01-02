import React from 'react';
import {COLORS, FONTS} from '../../brand/tokens';
import {EASE, pop, ramp} from '../../lib/anim';
import {SAFE_X0, SAFE_W} from './metrics';

/**
 * Group-nav HUD card: stylised route, the group already waiting at the planned regroup pin,
 * Bro's dot travelling at a steady, legal pace (linear in distance — no speeding), ETA ticking.
 * frame: local, 0 = card starts entering.
 */
// Gentle plains highway (NH 16, Bengal): long straights, soft bends, no ghat hairpins.
const ROUTE: [number, number][] = [
  [0.14, 0.94],
  [0.22, 0.78],
  [0.3, 0.64],
  [0.4, 0.52],
  [0.52, 0.42],
  [0.64, 0.3],
  [0.74, 0.2],
  [0.84, 0.12],
];

// Catmull-Rom sample → polyline with cumulative length
const sampleRoute = (w: number, h: number) => {
  const P = ROUTE.map(([u, v]) => [u * w, v * h] as [number, number]);
  const out: [number, number][] = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)];
    const p1 = P[i];
    const p2 = P[i + 1];
    const p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < 16; k++) {
      const t = k / 16;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(P[P.length - 1]);
  const cum = [0];
  for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return {pts: out, cum, total: cum[cum.length - 1]};
};
const at = (r: ReturnType<typeof sampleRoute>, u: number): [number, number] => {
  const L = Math.max(0, Math.min(1, u)) * r.total;
  let i = 1;
  while (i < r.cum.length - 1 && r.cum[i] < L) i++;
  const t = (L - r.cum[i - 1]) / Math.max(1e-6, r.cum[i] - r.cum[i - 1]);
  return [r.pts[i - 1][0] + (r.pts[i][0] - r.pts[i - 1][0]) * t, r.pts[i - 1][1] + (r.pts[i][1] - r.pts[i - 1][1]) * t];
};
const pathOf = (pts: [number, number][]) => 'M' + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' L');

export const RouteMap: React.FC<{
  frame: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  /** Bro's progress along the route: start..end over `travel` frames */
  broFrom?: number;
  broTo?: number;
  travel?: number;
  /** km markers */
  kmFrom?: number;
  kmTo?: number;
  speed?: number;
  /** frame Bro's dot starts moving */
  startBro?: number;
}> = ({frame, x = SAFE_X0, y = 270, w = SAFE_W, h = 880, broFrom = 0.08, broTo = 0.9, travel = 210, kmFrom = 31, kmTo = 42, speed = 60, startBro = 24}) => {
  if (frame < 0) return null;
  const inK = ramp(frame, 0, 9, EASE.out);
  const mapX = 40;
  const mapY = 290;
  const mapW = w - 80;
  const mapH = h - mapY - 190;
  const r = sampleRoute(mapW, mapH);
  const draw = ramp(frame, 6, 26, EASE.inOut);
  const u = broFrom + (broTo - broFrom) * Math.max(0, Math.min(1, (frame - startBro) / travel)); // linear = steady pace
  const bro = at(r, u);
  const pin = r.pts[r.pts.length - 1];
  const pinK = pop(frame, 18, 10, 240, 0.5);
  const broK = pop(frame, startBro - 4, 12, 220, 0.5);
  const km = kmFrom + (kmTo - kmFrom) * u;
  const remainingKm = kmTo - km;
  const etaSec = Math.max(0, Math.round((remainingKm / speed) * 3600));
  const eta = `${String(Math.floor(etaSec / 60)).padStart(2, '0')}:${String(etaSec % 60).padStart(2, '0')}`;
  const travelled = r.pts.filter((_, i) => r.cum[i] <= u * r.total).concat([bro]);
  const mono: React.CSSProperties = {fontFamily: FONTS.mono, fontWeight: 700, whiteSpace: 'nowrap'};
  const pulse = (frame % 24) / 24;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `translateY(${((1 - inK) * 80).toFixed(1)}px) scale(${(0.94 + 0.06 * inK).toFixed(4)})`,
        opacity: inK,
        background: 'rgba(13,13,13,0.94)',
        border: `4px solid ${COLORS.ink}`,
        outline: `2px solid rgba(245,245,245,0.35)`,
        outlineOffset: -12,
        boxShadow: `12px 12px 0 rgba(13,13,13,0.5)`,
        overflow: 'hidden',
        clipPath: 'polygon(0 0, calc(100% - 40px) 0, 100% 40px, 100% 100%, 40px 100%, 0 calc(100% - 40px))',
      }}
    >
      {/* grid */}
      <div style={{position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(245,245,245,0.06) 2px, transparent 2px), linear-gradient(90deg, rgba(245,245,245,0.06) 2px, transparent 2px)', backgroundSize: '60px 60px'}} />
      {/* header */}
      <div style={{position: 'absolute', left: 36, top: 30, right: 36, display: 'flex', alignItems: 'center', ...mono, color: COLORS.white}}>
        <span style={{fontSize: 34, letterSpacing: '0.1em'}}>GROUP NAV</span>
        <span style={{marginLeft: 16, fontSize: 28, padding: '2px 12px', background: COLORS.green, color: COLORS.ink}}>PLAN ACTIVE</span>
        <span style={{marginLeft: 'auto', fontSize: 28, color: COLORS.grey}}>NH-16</span>
      </div>
      <div style={{position: 'absolute', left: 36, top: 82, ...mono, fontSize: 28, color: COLORS.grey, letterSpacing: '0.04em'}}>RIDE YOUR OWN RIDE · NO CHASING</div>
      {/* map */}
      <svg width={mapW} height={mapH} style={{position: 'absolute', left: mapX, top: mapY, overflow: 'visible'}}>
        {/* planned route */}
        <path d={pathOf(r.pts)} fill="none" stroke={COLORS.asphalt} strokeWidth={34} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${draw} 1`} />
        <path d={pathOf(r.pts)} fill="none" stroke={COLORS.grey} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="14 16" opacity={draw > 0.98 ? 1 : 0} />
        {/* travelled */}
        {broK > 0.01 && <path d={pathOf(travelled)} fill="none" stroke={COLORS.broBlueLight} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
        {/* km ticks */}
        {[0.25, 0.5, 0.75].map((t, i) => {
          const p = at(r, t);
          return draw > t ? (
            <g key={i}>
              <circle cx={p[0]} cy={p[1]} r={8} fill={COLORS.ink} stroke={COLORS.grey} strokeWidth={4} />
              <text x={p[0] + (i === 1 ? 26 : -26)} y={p[1] + 10} textAnchor={i === 1 ? 'start' : 'end'} fill={COLORS.grey} style={{...mono, fontSize: 28}}>
                {`KM ${Math.round(kmFrom + (kmTo - kmFrom) * t)}`}
              </text>
            </g>
          ) : null;
        })}
        {/* regroup pin + group */}
        {pinK > 0.01 && (
          <g transform={`translate(${pin[0]} ${pin[1]})`}>
            <ellipse cx={0} cy={6} rx={40 * pinK} ry={14 * pinK} fill={COLORS.red} opacity={0.35} />
            <g transform={`scale(${pinK.toFixed(4)})`}>
              <path d="M0,0 C-8,-20 -30,-34 -30,-58 A30,30 0 1 1 30,-58 C30,-34 8,-20 0,0Z" fill={COLORS.red} stroke={COLORS.ink} strokeWidth={5} />
              <circle cx={0} cy={-58} r={11} fill={COLORS.white} />
            </g>
            {/* group dots, already there */}
            {[
              [-40, 18],
              [40, 18],
              [0, 34],
            ].map(([gx, gy], i) => (
              <circle key={i} cx={gx} cy={gy} r={17 * pinK} fill={COLORS.green} stroke={COLORS.ink} strokeWidth={5} />
            ))}
            <text x={0} y={92} textAnchor="middle" fill={COLORS.green} opacity={pinK} style={{...mono, fontSize: 30}}>GROUP</text>
          </g>
        )}
        {/* Bro */}
        {broK > 0.01 && (
          <g transform={`translate(${bro[0].toFixed(1)} ${bro[1].toFixed(1)})`}>
            <circle r={18 + pulse * 40} fill="none" stroke={COLORS.broBlueLight} strokeWidth={4} opacity={1 - pulse} />
            <circle r={20 * broK} fill={COLORS.broBlue} stroke={COLORS.white} strokeWidth={6} />
          </g>
        )}
      </svg>
      {/* destination banner */}
      <div
        style={{
          position: 'absolute',
          left: 36,
          right: 36,
          top: 132,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          padding: '12px 18px',
          background: COLORS.white,
          border: `4px solid ${COLORS.ink}`,
          color: COLORS.ink,
          ...mono,
          lineHeight: 1.15,
          transform: `scaleY(${pinK.toFixed(4)})`,
          transformOrigin: '50% 0',
          opacity: pinK > 0.01 ? 1 : 0,
        }}
      >
        <svg width={44} height={56} viewBox="-30 -92 60 96">
          <path d="M0,0 C-8,-20 -30,-34 -30,-58 A30,30 0 1 1 30,-58 C30,-34 8,-20 0,0Z" fill={COLORS.red} stroke={COLORS.ink} strokeWidth={5} />
          <circle cx={0} cy={-58} r={11} fill={COLORS.white} />
        </svg>
        <div style={{flex: 1}}>
          <div style={{fontSize: 34, color: COLORS.red}}>PLANNED REGROUP</div>
          <div style={{fontSize: 32}}>KM 42 · AAZAD HIND DHABA</div>
        </div>
        <div style={{alignSelf: 'stretch', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-end', fontSize: 26, color: COLORS.asphalt}}>
          <span style={{color: COLORS.green, fontSize: 30}}>●●●</span>
          <span>WAITING</span>
        </div>
      </div>
      {/* footer readouts */}
      <div style={{position: 'absolute', left: 36, right: 36, bottom: 34, display: 'flex', gap: 16, ...mono}}>
        {[
          {k: 'BRO', v: `KM ${km.toFixed(1)}`, c: COLORS.broBlueLight},
          {k: 'SPEED', v: `${speed} km/h`, c: COLORS.green},
          {k: 'ETA', v: eta, c: COLORS.white},
        ].map((b, i) => (
          <div key={i} style={{flex: i === 1 ? 1.15 : 1, padding: '10px 16px', border: `3px solid rgba(245,245,245,0.3)`, background: 'rgba(245,245,245,0.04)', opacity: broK}}>
            <div style={{fontSize: 26, color: COLORS.grey, letterSpacing: '0.1em'}}>{b.k}</div>
            <div style={{fontSize: 40, color: b.c}}>{b.v}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
