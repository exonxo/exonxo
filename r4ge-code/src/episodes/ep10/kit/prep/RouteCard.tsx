import React from 'react';
import {C4, T} from '../../../../components/edu4/kit';

/**
 * THE ROUTE CARD of Ep10: Newbie's plan from Kolkata to Siliguri. Our own plain design (no app is copied): a dark card,
 * a line running north, the text "ABOUT 550 KM · ROUTE-DEPENDENT". No road names, no travel times, no road conditions;
 * the stop markers are labelled EXAMPLE.
 *
 *   <RouteCard x y w k={{route, estimate, weather, fuel, rest, share, night}} />   the plan card (design box 936 x 1020)
 *   <RouteCardMini x y w k={route} />                                            the same route on a phone (360 x 560)
 *
 * Both return an SVG <g>; `w` is the width on screen (the height follows). Every `k` is a 0..1 progress and defaults
 * to 1, so the bare component is the finished card. Nothing depends on the frame: the caller drives the progress.
 */
export const ROUTE_CARD = {w: 936, h: 1020, miniW: 360, miniH: 560} as const;
export type RouteK = {
  /** the red line drawn from Kolkata to Siliguri */
  route?: number;
  /** the tile ESTIMATE ONLY (the clock) */
  estimate?: number;
  /** the weather tile, its three cells one after the other */
  weather?: number;
  /** the three fuel markers on the line, and FUEL in the legend */
  fuel?: number;
  /** the three rest markers on the line, and REST in the legend */
  rest?: number;
  /** the two contacts the route is shared with */
  share?: number;
  /** the bed marker halfway and its label BACKUP NIGHT STOP */
  night?: number;
};

type P = [number, number];
const INK = C4.ink;
const K = {bg: '#1B1C20', zone: '#23252B', grid: '#2D3037', off: '#22242A', on: '#2E3139', edge: '#3A3D46', dim: '#5A5E68', white: '#FFFFFF', muted: '#A8A8A8', sky: '#8FD0FF'} as const;
const c01 = (v: number) => Math.max(0, Math.min(1, v));
/** sub-progress of step i of n inside one 0..1 progress (the steps overlap a little) */
const step = (k: number, i: number, n: number, len = 1.6) => c01((k * (n - 1 + len) - i) / len);
const easeOut = (t: number) => 1 - (1 - t) ** 3;
/** a pop: grows a little past its size and settles */
const popS = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 0.14 * Math.sin(Math.PI * t) - (1 - t) ** 3);

/** the route in the plan card's own coordinates: Kolkata at the bottom, north is up, a gentle bow to the west */
const ROUTE: P[] = [[432, 936], [414, 856], [356, 768], [318, 668], [326, 566], [368, 466], [398, 372], [450, 268]];
const sampleRoute = (src: P[]) => {
  const out: P[] = [];
  for (let i = 0; i < src.length - 1; i++) {
    const p0 = src[Math.max(0, i - 1)], p1 = src[i], p2 = src[i + 1], p3 = src[Math.min(src.length - 1, i + 2)];
    for (let n = 0; n < 14; n++) {
      const t = n / 14, t2 = t * t, t3 = t2 * t;
      const q = (j: 0 | 1) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t3);
      out.push([q(0), q(1)]);
    }
  }
  out.push(src[src.length - 1]);
  const cum = [0];
  for (let i = 1; i < out.length; i++) cum.push(cum[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  return {pts: out, cum, total: cum[cum.length - 1]};
};
const R = sampleRoute(ROUTE);
const pathOf = (pts: P[]) => 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L');
const D = pathOf(R.pts);
/** the point at fraction u of the route (0 = Kolkata, 1 = Siliguri) */
export const routePoint = (u: number): P => {
  const L = c01(u) * R.total;
  let i = 1;
  while (i < R.cum.length - 1 && R.cum[i] < L) i++;
  const t = (L - R.cum[i - 1]) / Math.max(1e-6, R.cum[i] - R.cum[i - 1]);
  return [R.pts[i - 1][0] + (R.pts[i][0] - R.pts[i - 1][0]) * t, R.pts[i - 1][1] + (R.pts[i][1] - R.pts[i - 1][1]) * t];
};
/** where the markers sit along the route */
export const ROUTE_STOPS = {fuel: [0.14, 0.4, 0.72], rest: [0.27, 0.64, 0.86], night: 0.52} as const;

/* ------------------------------------------------------------------ small glyphs (drawn about 0 0, about 40 px across) */
const G = {fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
const Pump: React.FC<{c?: string}> = ({c = INK}) => (
  <g {...G} stroke={c} strokeWidth={4}>
    <path d="M -13 16 V -12 Q -13 -16 -9 -16 H 3 Q 7 -16 7 -12 V 16 Z" fill={c} stroke="none" />
    <rect x={-8.6} y={-11} width={11.2} height={9} rx={1.6} fill={C4.amber} stroke="none" />
    <path d="M -16 17 H 10" />
    <path d="M 7 -4 H 11 Q 15 -4 15 0 V 9 Q 15 12.4 18 12.4 Q 21 12.4 21 9 V -6 L 15 -12" strokeWidth={3.2} />
  </g>
);
const Cup: React.FC<{c?: string}> = ({c = INK}) => (
  <g {...G} stroke={c} strokeWidth={4}>
    <path d="M -13 -3 H 9 L 6.6 14 Q 6 17 3 17 H -7 Q -10 17 -10.6 14 Z" fill={c} />
    <path d="M 9 1 H 13 Q 17.4 1 17.4 5.6 Q 17.4 10 13 10 H 8" strokeWidth={3.4} />
    <path d="M -7 -9 Q -10 -13 -7 -17 M 0 -9 Q -3 -13 0 -17" strokeWidth={3} />
  </g>
);
const Bed: React.FC<{c?: string}> = ({c = INK}) => (
  <g {...G} stroke={c} strokeWidth={4.4}>
    <path d="M -19 -13 V 14 M -19 6 H 19 V 14 M 19 6 V -1 Q 19 -5 15 -5 H -4 V 6" />
    <rect x={-15.4} y={-5.4} width={9.6} height={7.4} rx={3} fill={c} stroke="none" />
  </g>
);
const Clock: React.FC<{c?: string; k?: number}> = ({c = K.white, k = 1}) => (
  <g {...G} stroke={c} strokeWidth={4}>
    <circle r={17} />
    {/* the hands swing and settle: the time is not fixed */}
    <path d="M 0 0 V -10.6" transform={`rotate(${((1 - k) * -150).toFixed(1)})`} />
    <path d="M 0 0 H 7.6" transform={`rotate(${((1 - k) * 220).toFixed(1)})`} strokeWidth={3.4} />
  </g>
);
const Sun: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <circle r={9.6} fill={C4.amber} />
    {Array.from({length: 8}, (_, i) => <path key={i} d="M 0 -14.6 V -19.6" transform={`rotate(${i * 45})`} stroke={C4.amber} strokeWidth={3.4} strokeLinecap="round" />)}
  </g>
);
const CLOUD = 'M -17 9 Q -24 9 -24 2 Q -24 -5 -16.6 -5.6 Q -14.4 -15 -4.6 -15 Q 3.6 -15 6.4 -8 Q 8.4 -9.6 11.4 -9.6 Q 18 -9.6 18.6 -3 Q 24 -2 24 3.4 Q 24 9 18 9 Z';
const Cloud: React.FC<{c?: string}> = ({c = '#DDE3EA'}) => <path d={CLOUD} fill={c} />;
const Download: React.FC<{c?: string}> = ({c = C4.good}) => (
  <g {...G} stroke={c} strokeWidth={4.6}>
    <path d="M 0 -15 V 5 M -8.6 -3 L 0 5.6 L 8.6 -3" />
    <path d="M -15 9 V 15 H 15 V 9" />
  </g>
);
const Home: React.FC<{c?: string}> = ({c = K.white}) => (
  <g {...G} stroke={c} strokeWidth={5}>
    <path d="M -22 -1 L 0 -21 L 22 -1" />
    <path d="M -15 -5 V 19 H 15 V -5" />
    <path d="M 0 13 C -11 5 -7 -3 -2.6 -3 C -1 -3 0 -1.6 0 -0.4 C 0 -1.6 1 -3 2.6 -3 C 7 -3 11 5 0 13 Z" fill={C4.red} stroke="none" />
  </g>
);
/** a plain helmet, for the second contact when no drawing is passed in */
const HelmetGlyph: React.FC = () => (
  <g {...G} stroke={K.white} strokeWidth={5}>
    <path d="M -21 8 Q -23 -21 0 -21 Q 22 -21 22 4 V 14 Q 22 19 17 19 H -12 Q -20 19 -21 8 Z" />
    <path d="M -3 -3 H 21 V 7 H 1 Q -4 7 -3 -3 Z" fill={K.white} />
  </g>
);
const Tick: React.FC<{x: number; y: number; k: number; r?: number}> = ({x, y, k, r = 15}) =>
  k <= 0.01 ? null : (
    <g transform={`translate(${x} ${y}) scale(${popS(k).toFixed(3)})`}>
      <circle r={r} fill={C4.good} stroke={K.bg} strokeWidth={3} />
      <path d={`M ${-r * 0.44} ${r * 0.04} L ${-r * 0.1} ${r * 0.38} L ${r * 0.48} ${-r * 0.32}`} fill="none" stroke={INK} strokeWidth={r * 0.26} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

/* ------------------------------------------------------------------ the route itself */
/** the planned line (dim), the red line drawn over it, both ends */
const Line: React.FC<{k: number; w?: number}> = ({k, w = 13}) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={D} stroke={INK} strokeWidth={w + 9} opacity={0.5} />
    <path d={D} stroke={K.dim} strokeWidth={w} />
    <path d={D} stroke={K.zone} strokeWidth={w * 0.3} strokeDasharray="2 18" />
    {k > 0.001 ? <path d={D} stroke={C4.red} strokeWidth={w} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - c01(k)} /> : null}
  </g>
);
const Ends: React.FC<{k: number}> = ({k}) => {
  const a = R.pts[0], b = R.pts[R.pts.length - 1], hit = popS(c01((k - 0.92) / 0.08));
  return (
    <g>
      <circle cx={a[0]} cy={a[1]} r={19} fill={K.white} stroke={INK} strokeWidth={5} />
      <circle cx={a[0]} cy={a[1]} r={7.6} fill={C4.red} />
      {/* the destination pin: grey until the line reaches it */}
      <g transform={`translate(${b[0]} ${b[1]}) scale(${(1 + 0.16 * (hit > 1 ? hit - 1 : 0) * 6).toFixed(3)})`}>
        <path d="M 0 0 C -22 -26 -27 -36 -27 -47 A 27 27 0 1 1 27 -47 C 27 -36 22 -26 0 0 Z" fill={hit > 0 ? C4.red : K.dim} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <circle cx={0} cy={-47} r={10} fill={K.white} />
      </g>
    </g>
  );
};
/** a round marker that drops onto the line */
const Stop: React.FC<{u: number; k: number; bg: string; r?: number; ring?: string; children: React.ReactNode}> = ({u, k, bg, r = 24, ring = INK, children}) => {
  if (k <= 0.01) return null;
  const [x, y] = routePoint(u), e = easeOut(c01(k / 0.7)), land = popS(c01((k - 0.5) / 0.5));
  return (
    <g transform={`translate(${x.toFixed(1)} ${(y - (1 - e) * 46).toFixed(1)}) scale(${(0.6 + 0.4 * e + (land > 1 ? land - 1 : 0)).toFixed(3)})`} opacity={c01(k * 4)}>
      <circle r={r} fill={bg} stroke={ring} strokeWidth={5} />
      <g transform={`scale(${(r / 30).toFixed(3)})`}>{children}</g>
    </g>
  );
};

/* ------------------------------------------------------------------ the plan card */
const CX = 556, CW = 356;
/** one slot of the right-hand column: an empty outline until its `k` lights it */
const Tile: React.FC<{y: number; h: number; k: number; children?: React.ReactNode}> = ({y, h, k, children}) => (
  <g>
    <rect x={CX} y={y} width={CW} height={h} rx={20} fill={K.off} stroke={K.edge} strokeWidth={3} />
    <rect x={CX} y={y} width={CW} height={h} rx={20} fill={K.on} stroke={K.dim} strokeWidth={3} opacity={c01(k * 2.5)} />
    {children}
  </g>
);
/** an icon that sits dim in its slot and lights with a small pop */
const Lit: React.FC<{x: number; y: number; k: number; s?: number; children: (on: boolean) => React.ReactNode}> = ({x, y, k, s = 1, children}) => {
  const p = popS(c01(k * 1.6));
  return <g transform={`translate(${x} ${y}) scale(${(s * (0.9 + 0.1 * p)).toFixed(3)})`} opacity={0.34 + 0.66 * c01(k * 3)}>{children(k > 0.02)}</g>;
};

export const RouteCard: React.FC<{x?: number; y?: number; w?: number; k?: RouteK; /** drawn in the second contact's circle (about 0 0, radius 58): the scene passes the Classic rider's head */ contact?: React.ReactNode; rc?: string}> = ({x = 72, y = 270, w = ROUTE_CARD.w, k = {}, contact, rc = 'rcard'}) => {
  const {route = 1, estimate = 1, weather = 1, fuel = 1, rest = 1, share = 1, night = 1} = k;
  const s = w / ROUTE_CARD.w;
  const nightP = routePoint(ROUTE_STOPS.night), nl = easeOut(c01((night - 0.35) / 0.65));
  const lab = (kk: number) => easeOut(c01((kk - 0.25) / 0.75));
  return (
    <g transform={`translate(${x} ${y}) scale(${s.toFixed(4)})`}>
      <rect x={0} y={0} width={ROUTE_CARD.w} height={ROUTE_CARD.h} rx={40} fill={K.bg} stroke={INK} strokeWidth={6} />
      {/* header: the distance, and what it depends on */}
      <path d="M 44 58 q 0 -18 14 -18 q 14 0 14 18 q 0 12 -14 28 q -14 -16 -14 -28 Z" fill={C4.red} /><circle cx={58} cy={57} r={5.4} fill={K.bg} />
      <T x={92} y={72} t="ABOUT 550 KM · ROUTE-DEPENDENT" size={34} anchor="start" fill={K.white} maxW={800} rc={`${rc}-dist`} />
      {/* the map: a plain ground, a faint grid, the hills beyond Siliguri */}
      <rect x={24} y={108} width={516} height={888} rx={26} fill={K.zone} />
      <path d={[196, 368].map((gx) => `M ${gx} 108 V 996`).join(' ') + [256, 404, 552, 700, 848].map((gy) => ` M 24 ${gy} H 540`).join('')} stroke={K.grid} strokeWidth={2} fill="none" />
      <path d="M 300 214 L 352 150 L 384 186 L 420 132 L 468 190 L 496 164 L 540 214 Z" fill={K.grid} />
      <path d="M 420 132 L 436 152 L 426 150 L 418 160 L 408 150 Z M 352 150 L 364 164 L 354 162 L 346 168 L 342 162 Z" fill={K.dim} opacity={0.7} />
      {/* north */}
      <g transform="translate(74 806)"><path d="M 0 22 V -20 M -11 -8 L 0 -21 L 11 -8" fill="none" stroke={K.muted} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /><T x={0} y={62} t="N" size={30} fill={K.muted} rc={`${rc}-n`} /></g>
      <Line k={route} />
      {ROUTE_STOPS.fuel.map((u, i) => <Stop key={u} u={u} k={step(fuel, i, 3)} bg={C4.amber}><Pump /></Stop>)}
      {ROUTE_STOPS.rest.map((u, i) => <Stop key={u} u={u} k={step(rest, i, 3)} bg={C4.good}><Cup /></Stop>)}
      <Ends k={route} />
      <T x={R.pts[0][0] - 40} y={R.pts[0][1] + 16} t="KOLKATA" size={46} face="head" anchor="end" fill={K.white} rc={`${rc}-kol`} />
      <T x={R.pts[R.pts.length - 1][0] - 44} y={R.pts[R.pts.length - 1][1] - 26} t="SILIGURI" size={46} face="head" anchor="end" fill={K.white} rc={`${rc}-sil`} />
      {/* the backup night stop, halfway: the label slides out of the marker */}
      {night > 0.01 ? (
        <g>
          <g opacity={nl} transform={`translate(${((1 - nl) * 60).toFixed(1)} 0)`}>
            <rect x={44} y={nightP[1] - 50} width={nightP[0] - 44 - 8} height={100} rx={18} fill={K.white} stroke={INK} strokeWidth={5} />
            <T x={62} y={nightP[1] - 9} t="BACKUP" size={32} anchor="start" fill={INK} rc={`${rc}-ng1`} />
            <T x={62} y={nightP[1] + 30} t="NIGHT STOP" size={32} anchor="start" fill={INK} rc={`${rc}-ng2`} />
          </g>
          <Stop u={ROUTE_STOPS.night} k={c01(night / 0.6)} bg={K.white} r={33} ring={C4.red}><Bed /></Stop>
        </g>
      ) : null}

      {/* right-hand column: the plan, slot by slot */}
      <Tile y={120} h={84} k={1}>
        <g transform={`translate(${CX + 44} 162)`}><Download /></g>
        <T x={CX + 80} y={173} t="OFFLINE MAP" size={31} anchor="start" fill={K.white} rc={`${rc}-off`} />
      </Tile>
      <Tile y={220} h={92} k={estimate}>
        <Lit x={CX + 44} y={266} k={estimate}>{(on) => <Clock c={on ? C4.amber : K.dim} k={easeOut(c01(estimate))} />}</Lit>
        <T x={CX + 78} y={277} t="ESTIMATE ONLY" size={31} anchor="start" fill={K.white} k={lab(estimate)} rise={0} maxW={CW - 92} rc={`${rc}-est`} />
      </Tile>
      <Tile y={328} h={170} k={weather}>
        <T x={CX + 24} y={374} t="WEATHER" size={31} anchor="start" fill={K.white} k={lab(step(weather, 0, 3, 1.2))} rise={0} rc={`${rc}-wx`} />
        {[0, 1, 2].map((i) => {
          const kk = step(weather, i, 3, 1.2), gx = CX + 66 + i * 112;
          return (
            <g key={i}>
              <rect x={gx - 46} y={396} width={92} height={84} rx={14} fill={K.bg} stroke={K.edge} strokeWidth={2.4} />
              <Lit x={gx} y={438} k={kk} s={1.15}>{(on) => (i === 0 ? (on ? <Sun /> : <circle r={9.6} fill={K.dim} />) : i === 1 ? <g>{on ? <g transform="translate(9 -9)"><Sun s={0.8} /></g> : null}<Cloud c={on ? '#DDE3EA' : K.dim} /></g> : <Cloud c={on ? '#B9C2CD' : K.dim} />)}</Lit>
              <Tick x={gx + 36} y={404} k={c01((kk - 0.5) * 2)} r={13} />
            </g>
          );
        })}
      </Tile>
      <Tile y={514} h={176} k={Math.max(fuel, rest)}>
        <Lit x={CX + 50} y={562} k={fuel}>{(on) => <g><circle r={25} fill={on ? C4.amber : K.off} stroke={on ? INK : K.dim} strokeWidth={4} /><g transform="scale(0.8)"><Pump c={on ? INK : K.dim} /></g></g>}</Lit>
        <T x={CX + 86} y={573} t="FUEL" size={31} anchor="start" fill={K.white} k={lab(fuel)} rise={0} rc={`${rc}-fuel`} />
        <Lit x={CX + 222} y={562} k={rest}>{(on) => <g><circle r={25} fill={on ? C4.good : K.off} stroke={on ? INK : K.dim} strokeWidth={4} /><g transform="scale(0.8)"><Cup c={on ? INK : K.dim} /></g></g>}</Lit>
        <T x={CX + 258} y={573} t="REST" size={31} anchor="start" fill={K.white} k={lab(rest)} rise={0} rc={`${rc}-rest`} />
        <g opacity={lab(fuel)}>
          <rect x={CX + 24} y={612} width={184} height={56} rx={28} fill="none" stroke={K.muted} strokeWidth={3} strokeDasharray="9 7" />
          <T x={CX + 116} y={651} t="EXAMPLE" size={30} fill={K.muted} rc={`${rc}-ex`} />
        </g>
      </Tile>
      <Tile y={706} h={278} k={share}>
        {[0, 1].map((i) => {
          const kk = step(share, i, 2, 1.3), bx = CX + 96 + i * 164, by = 800;
          return (
            <g key={i}>
              <circle cx={bx} cy={by} r={62} fill={K.bg} stroke={kk > 0.02 ? K.white : K.edge} strokeWidth={5} />
              <g opacity={0.3 + 0.7 * c01(kk * 3)} transform={`translate(${bx} ${by}) scale(${(0.9 + 0.1 * popS(c01(kk * 1.6))).toFixed(3)})`}>{i === 0 ? <Home c={kk > 0.02 ? K.white : K.dim} /> : contact ?? <HelmetGlyph />}</g>
              <Tick x={bx + 46} y={by - 46} k={c01((kk - 0.45) * 2)} r={17} />
            </g>
          );
        })}
        {/* the route going out to them */}
        <path d={`M ${CX + 158} 800 H ${CX + 198}`} stroke={share > 0.5 ? C4.good : K.dim} strokeWidth={5} strokeDasharray="6 9" strokeLinecap="round" />
        <T x={CX + CW / 2} y={944} t="ROUTE SHARED" size={34} fill={K.white} k={lab(step(share, 1, 2, 1.3))} rise={0} rc={`${rc}-shr`} />
      </Tile>
    </g>
  );
};

/** The same route on a phone screen: distance, both names, the line. Design box 360 x 560. */
export const RouteCardMini: React.FC<{x?: number; y?: number; w?: number; k?: number; rc?: string}> = ({x = 0, y = 0, w = ROUTE_CARD.miniW, k = 1, rc = 'rmini'}) => {
  const s = w / ROUTE_CARD.miniW;
  // the plan card's route, scaled down into the phone's map: Kolkata lands at (290, 512)
  const ms = 0.45, mx = 290 - 432 * ms, my = 512 - 936 * ms;
  const a = R.pts[0], b = R.pts[R.pts.length - 1];
  return (
    <g transform={`translate(${x} ${y}) scale(${s.toFixed(4)})`}>
      <rect x={0} y={0} width={ROUTE_CARD.miniW} height={ROUTE_CARD.miniH} rx={26} fill={K.bg} />
      <T x={180} y={62} t="ABOUT 550 KM" size={40} face="head" fill={K.white} maxW={320} rc={`${rc}-d1`} />
      <T x={180} y={106} t="ROUTE-DEPENDENT" size={30} fill={K.muted} maxW={320} rc={`${rc}-d2`} />
      <rect x={16} y={132} width={328} height={412} rx={20} fill={K.zone} />
      <path d="M 16 270 H 344 M 16 408 H 344 M 180 132 V 544" stroke={K.grid} strokeWidth={2} fill="none" />
      <g transform={`translate(${mx} ${my}) scale(${ms})`}><Line k={k} w={20} /><g transform={`translate(${a[0]} ${a[1]}) scale(1.6) translate(${-a[0]} ${-a[1]})`}><circle cx={a[0]} cy={a[1]} r={19} fill={K.white} stroke={INK} strokeWidth={5} /><circle cx={a[0]} cy={a[1]} r={7.6} fill={C4.red} /></g>
        <g transform={`translate(${b[0]} ${b[1]}) scale(1.5)`}><path d="M 0 0 C -22 -26 -27 -36 -27 -47 A 27 27 0 1 1 27 -47 C 27 -36 22 -26 0 0 Z" fill={k >= 0.98 ? C4.red : K.dim} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><circle cx={0} cy={-47} r={10} fill={K.white} /></g>
      </g>
      <T x={mx + a[0] * ms - 30} y={my + a[1] * ms + 12} t="KOLKATA" size={32} face="head" anchor="end" fill={K.white} rc={`${rc}-kol`} />
      <T x={mx + b[0] * ms - 34} y={my + b[1] * ms - 22} t="SILIGURI" size={32} face="head" anchor="end" fill={K.white} rc={`${rc}-sil`} />
    </g>
  );
};

/**
 * The phone itself, for a rider's hand, in rig centimetres (7.6 x 15.6 cm, origin where the hand takes it, a third up
 * from its lower end): a plain dark phone, the route as a red line on its screen. No maker's mark.
 */
export const RoutePhone: React.FC = () => (
  <g>
    <rect x={-4} y={-11.4} width={8} height={16} rx={1.5} fill="#C9CED3" stroke={INK} strokeWidth={0.75} strokeLinejoin="round" />
    <rect x={-3.2} y={-10.4} width={6.4} height={13.6} rx={0.7} fill={K.bg} />
    <rect x={-3.2} y={-10.4} width={6.4} height={2.6} rx={0.7} fill={K.on} />
    <path d="M 1.4 1.6 C 0.6 -0.6 -1.8 -1.6 -1.2 -3.6 C -0.8 -5 1 -5.4 1.6 -6.8" fill="none" stroke={C4.red} strokeWidth={0.9} strokeLinecap="round" />
    <circle cx={1.4} cy={1.6} r={0.8} fill={K.white} /><circle cx={1.6} cy={-6.8} r={0.9} fill={C4.red} stroke={K.white} strokeWidth={0.35} />
  </g>
);
/**
 * The phone's screen, large, standing on the phone: a frame round <RouteCardMini>, with a tail down to the point (px, py)
 * where the phone is. (x, y, w) = the screen inside the frame; `k` 0..1 = the screen growing out of the phone,
 * `route` = the line on the map, `fade` 0..1 takes it away again.
 */
export const PhoneCallout: React.FC<{x: number; y: number; w: number; px: number; py: number; k: number; route?: number; fade?: number; rc?: string}> = ({x, y, w, px, py, k, route = 1, fade = 0, rc}) => {
  if (k <= 0.01 || fade >= 0.99) return null;
  const h = (w * ROUTE_CARD.miniH) / ROUTE_CARD.miniW, s = easeOut(c01(k)), bx = Math.max(x + 60, Math.min(x + w - 60, px));
  return (
    <g transform={`translate(${px} ${py}) scale(${s.toFixed(3)}) translate(${-px} ${-py})`} opacity={1 - c01(fade)}>
      <path d={`M ${bx - 30} ${y + h + 4} L ${px} ${py} L ${bx + 30} ${y + h + 4} Z`} fill={INK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={x - 12} y={y - 12} width={w + 24} height={h + 24} rx={38} fill={INK} />
      <RouteCardMini x={x} y={y} w={w} k={route} rc={rc} />
    </g>
  );
};
/** an ache: a small red burst that throbs, for a sore back (frame pixels; `k` 0..1 pops it in, `f` drives the throb) */
export const AcheMark: React.FC<{x: number; y: number; k: number; f: number; r?: number}> = ({x, y, k, f, r = 34}) => {
  if (k <= 0.01) return null;
  const s = popS(c01(k)) * (1 + 0.1 * Math.sin(f * 0.9));
  const star = Array.from({length: 14}, (_, i) => { const a = (i / 14) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.5 : r; return `${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`; }).join(' L ');
  return (
    <g transform={`translate(${x} ${y}) scale(${s.toFixed(3)})`}>
      <path d={`M ${star} Z`} fill={C4.red} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M ${-r * 0.2} ${-r * 0.3} L ${r * 0.12} ${-r * 0.04} L ${-r * 0.12} ${r * 0.06} L ${r * 0.2} ${r * 0.32}`} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
