import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../../brand/tokens';
import {hash} from '../../lib/anim';
import {BlobCanopy, H, INK, W, rnd, treeBlobs, useSvgId, wrap} from './common';

/**
 * 2-lane Indian highway from directly above. Traffic keeps LEFT: our direction travels UP the
 * screen in the LEFT lane; oncoming traffic comes DOWN the RIGHT lane. `scroll` (px) moves the world
 * DOWN the screen. Diagram scale: 1 px = 1 cm (a 3.6 m lane = 360 px; MotoTopDown at scale 1).
 * Distances along the road are NOT to scale for gap diagrams (2 s @ 60 km/h = 33 m won't fit):
 * scenes should compress following distance explicitly.
 *
 * With `curve` != 0 the road bends toward the top of the frame; use topDownOffsetX / topDownLaneX /
 * topDownHeading to place riders on the bend. All TOPDOWN x values are for curve = 0.
 */
export const TOPDOWN = {
  pxPerCm: 1,
  roadCenterX: 540,
  ourLane: {left: 180, right: 540},
  oncomingLane: {left: 540, right: 900},
  laneWidth: 360,
  /** centre-line dash pattern (px along the road) */
  dash: {len: 300, gap: 450},
} as const;

const BEND = 300;
/** Horizontal offset (px) of the road centre at screen y for a given curve (0 at the bottom edge). */
export const topDownOffsetX = (y: number, curve = 0) => curve * BEND * Math.pow((H - y) / H, 2);
/** Road heading at y in degrees (0 = straight up, + = bending right). Rotate top-down bikes by this. */
export const topDownHeading = (y: number, curve = 0) => (Math.atan((curve * BEND * 2 * (H - y)) / (H * H)) * 180) / Math.PI;
/** x of a point inside a lane: frac 0 = lane's left edge, 1 = right edge (staggered: leader 0.67, next 0.33). */
export const topDownLaneX = (lane: 'our' | 'oncoming', frac: number, y: number, curve = 0) => {
  const L = lane === 'our' ? TOPDOWN.ourLane : TOPDOWN.oncomingLane;
  return L.left + (L.right - L.left) * frac + topDownOffsetX(y, curve);
};

const PAL = {
  day: {
    asphalt: COLORS.asphalt, asphaltWorn: '#333335', shoulder: '#4C4C50', earth: '#C9BC9F', earthDark: '#B3A585',
    line: '#F1EEE7', fields: ['#B9B79C', '#C9BE9F', '#A9AC92', '#D2C7A6', '#B3A98B', '#C4C3A6'], furrow: '#8E8C74', bund: '#DCD3BC',
    tree: '#9EA38C', treeShade: '#727863', shadow: 'rgba(13,13,13,0.28)', nala: '#D9CFBA', nalaStone: '#A9A193', concrete: '#E4E0D7',
    shadowDx: -16, shadowDy: 14, shadowStretch: 1,
  },
  golden: {
    asphalt: '#3A3637', asphaltWorn: '#322E2F', shoulder: '#4F4748', earth: '#D6B88E', earthDark: '#BF9E74',
    line: '#F7E8D3', fields: ['#C9B48A', '#D7BF93', '#B9A47E', '#DEC69B', '#C2A47A', '#D0B88B'], furrow: '#977A57', bund: '#E8D2AE',
    tree: '#A79F7E', treeShade: '#736A50', shadow: 'rgba(60,24,8,0.42)', nala: '#E6CFAE', nalaStone: '#B49B7E', concrete: '#EFDCC2',
    shadowDx: -70, shadowDy: 26, shadowStretch: 2.4,
  },
};

/** Vertical tiling: item k sits at screen y = k*period + scroll + phase (moves DOWN as scroll grows). */
const tilesV = (scroll: number, period: number, phase = 0, margin = 600) => {
  const off = scroll + phase;
  const k0 = Math.floor((-margin - off) / period);
  const k1 = Math.ceil((H + margin - off) / period);
  const out: {k: number; y: number}[] = [];
  for (let k = k0; k <= k1; k++) out.push({k, y: k * period + off});
  return out;
};

/** Colourful Indian goods truck seen from above, facing DOWN (front at +y). Centre origin, px=cm. */
const TruckTop: React.FC<{golden: boolean}> = ({golden}) => {
  const w = 250;
  const L = 880;
  const cab = 190;
  return (
    <g>
      <rect x={-w / 2 + (golden ? -60 : -14)} y={-L / 2 + 14} width={w} height={L} rx={14} fill={golden ? 'rgba(60,24,8,0.36)' : 'rgba(13,13,13,0.3)'} />
      {/* cargo body w/ tarpaulin */}
      <rect x={-w / 2} y={-L / 2} width={w} height={L - cab - 20} rx={10} fill={COLORS.hiVis} stroke={INK} strokeWidth={6} />
      <rect x={-w / 2 + 16} y={-L / 2 + 16} width={w - 32} height={L - cab - 52} rx={8} fill="#8E9A7A" stroke={INK} strokeWidth={4} />
      <rect x={-w / 2 + 16} y={-L / 2 + 16} width={(w - 32) * 0.45} height={L - cab - 52} fill="url(#ht-ink-lg)" />
      {Array.from({length: 7}).map((_, i) => {
        const y = -L / 2 + 40 + i * ((L - cab - 90) / 6);
        return <line key={i} x1={-w / 2 + 10} y1={y} x2={w / 2 - 10} y2={y + 30} stroke={INK} strokeWidth={3} />;
      })}
      {/* painted frame bands (red/white/blue trim) */}
      <rect x={-w / 2 + 4} y={-L / 2 + 4} width={w - 8} height={10} fill={COLORS.red} />
      <rect x={-w / 2 + 4} y={L / 2 - cab - 34} width={w - 8} height={10} fill={COLORS.broBlue} />
      {/* cab roof */}
      <rect x={-w / 2 + 6} y={L / 2 - cab} width={w - 12} height={cab} rx={26} fill={COLORS.red} stroke={INK} strokeWidth={6} />
      <rect x={-w / 2 + 30} y={L / 2 - cab + 28} width={w - 60} height={cab - 80} rx={14} fill={COLORS.hiVis} stroke={INK} strokeWidth={4} />
      <rect x={-w / 2 + 30} y={L / 2 - cab + 28} width={(w - 60) * 0.4} height={cab - 80} fill="url(#ht-ink-lg)" />
      {/* windscreen edge + mirrors */}
      <rect x={-w / 2 + 22} y={L / 2 - 36} width={w - 44} height={22} rx={6} fill="#2A3138" stroke={INK} strokeWidth={4} />
      <rect x={-w / 2 - 28} y={L / 2 - 70} width={26} height={12} fill={INK} />
      <rect x={w / 2 + 2} y={L / 2 - 70} width={26} height={12} fill={INK} />
    </g>
  );
};

export const TopDownRoad: React.FC<{
  frame: number; scroll: number; time?: 'day' | 'golden'; curve?: number; showOncomingTruck?: boolean; children?: React.ReactNode;
}> = ({frame, scroll, time = 'day', curve = 0, showOncomingTruck = false, children}) => {
  const p = PAL[time];
  const golden = time === 'golden';
  const id = useSvgId('td');
  const X = (y: number) => topDownOffsetX(y, curve);
  const ys: number[] = [];
  for (let y = -80; y <= H + 80; y += 40) ys.push(y);
  /** polygon strip between two x offsets (relative to straight-road x) following the curve */
  const strip = (x0: number, x1: number) =>
    `M ${ys.map((y) => `${(x0 + X(y)).toFixed(1)} ${y}`).join(' L ')} L ${ys
      .slice()
      .reverse()
      .map((y) => `${(x1 + X(y)).toFixed(1)} ${y}`)
      .join(' L ')} Z`;
  const line = (x0: number) => `M ${ys.map((y) => `${(x0 + X(y)).toFixed(1)} ${y}`).join(' L ')}`;

  const roadL = TOPDOWN.ourLane.left;
  const roadR = TOPDOWN.oncomingLane.right;
  const shoulder = 46;
  const earth = 60;
  const {len: dLen, gap: dGap} = TOPDOWN.dash;
  const dPer = dLen + dGap;

  // Fields: plots on each side, rows of varying heights
  const fieldPlots = (side: -1 | 1) =>
    tilesV(scroll, 420, side === 1 ? 170 : 0).map(({k, y}) => {
      const seed = k * 7.7 + side * 31;
      const hgt = 420;
      const col = p.fields[Math.floor(rnd(seed) * p.fields.length)];
      const furrows = rnd(seed * 1.3) > 0.35;
      const x0 = side === -1 ? -400 : roadR + shoulder + earth;
      const x1 = side === -1 ? roadL - shoulder - earth : W + 400;
      const dx = X(y + hgt / 2);
      const split = (side === -1 ? x1 - 150 - rnd(seed * 2) * 200 : x0 + 150 + rnd(seed * 2) * 200) + dx;
      return (
        <g key={`${side}-${k}`}>
          <rect x={x0 + dx} y={y} width={x1 - x0} height={hgt} fill={col} />
          {furrows &&
            Array.from({length: 12}).map((_, i) => (
              <line key={i} x1={x0 + dx} x2={x1 + dx} y1={y + 18 + i * 33} y2={y + 18 + i * 33} stroke={p.furrow} strokeWidth={4} opacity={0.55} />
            ))}
          {!furrows && <rect x={x0 + dx} y={y} width={x1 - x0} height={hgt} fill="url(#ht-ink-lg)" opacity={0.45} />}
          {/* bund lines */}
          <line x1={x0 + dx} x2={x1 + dx} y1={y} y2={y} stroke={p.bund} strokeWidth={10} />
          <line x1={x0 + dx} x2={x1 + dx} y1={y + 5} y2={y + 5} stroke={INK} strokeWidth={2.5} opacity={0.6} />
          <line x1={split} x2={split} y1={y} y2={y + hgt} stroke={p.bund} strokeWidth={10} />
          <line x1={split + 5} x2={split + 5} y1={y} y2={y + hgt} stroke={INK} strokeWidth={2.5} opacity={0.6} />
        </g>
      );
    });

  const trees = (side: -1 | 1) =>
    tilesV(scroll, 300, side === 1 ? 90 : 0).map(({k, y}) => {
      const seed = k * 5.3 + side * 17;
      if (rnd(seed) < 0.3) return null;
      const s = 230 + rnd(seed * 2) * 140;
      const edge = side === -1 ? roadL - shoulder - earth + 10 : roadR + shoulder + earth - 10;
      const x = edge + side * (s * 0.18 + rnd(seed * 3) * 70) + X(y);
      // top-down canopy: re-centre blobs at origin
      const blobs = treeBlobs(rnd(seed * 4) > 0.5 ? 'neem' : 'banyan', s, Math.round(seed * 10)).map((b) => ({...b, y: b.y + s * 0.62}));
      const sdx = p.shadowDx * p.shadowStretch * 0.6;
      return {
        shadow: (
          <g key={`s${side}${k}`} transform={`translate(${(x + sdx).toFixed(1)} ${(y + p.shadowDy).toFixed(1)}) scale(${p.shadowStretch.toFixed(2)} 1)`}>
            {blobs.map((b, i) => (
              <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={p.shadow} />
            ))}
          </g>
        ),
        canopy: (
          <g key={`c${side}${k}`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
            <BlobCanopy blobs={blobs} fill={p.tree} shade={p.treeShade} lw={5} />
          </g>
        ),
      };
    });
  const treesL = trees(-1).filter(Boolean) as {shadow: React.ReactNode; canopy: React.ReactNode}[];
  const treesR = trees(1).filter(Boolean) as {shadow: React.ReactNode; canopy: React.ReactNode}[];

  // Culverts: dry nala crossing under the road with black/white parapets
  const culverts = tilesV(scroll, 2600, 900, 400);

  // Oncoming truck: own speed down the screen on top of scroll
  const truckY = wrap(scroll + frame * 22 + 700, 3600) - 1100;
  const truckX = (TOPDOWN.oncomingLane.left + TOPDOWN.oncomingLane.right) / 2 + 10;

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <pattern id={`${id}-agg`} width={40} height={44} patternUnits="userSpaceOnUse" patternTransform={`translate(0 ${wrap(scroll, 44)})`}>
            <circle cx={6} cy={7} r={1.8} fill="#FFFFFF" opacity={0.1} />
            <circle cx={25} cy={18} r={1.4} fill="#FFFFFF" opacity={0.09} />
            <circle cx={32} cy={36} r={2} fill="#000000" opacity={0.2} />
            <circle cx={13} cy={30} r={1.5} fill="#000000" opacity={0.16} />
          </pattern>
          <linearGradient id={`${id}-warm`} x1={1} y1={0} x2={0} y2={1}>
            <stop offset={0} stopColor="#FFB070" stopOpacity={0.16} />
            <stop offset={1} stopColor="#7A2A10" stopOpacity={0.08} />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill={p.fields[0]} />
        {fieldPlots(-1)}
        {fieldPlots(1)}

        {/* nala beds (under trees/road) */}
        {culverts.map(({k, y}) => {
          const d = (x0: number, x1: number) => {
            const pts: string[] = [];
            for (let x = x0; x <= x1; x += 30) pts.push(`${x} ${(y + Math.sin(x / 90 + k) * 26 + hash(k) * 10 + (x < 540 ? (540 - x) * 0.25 : 0)).toFixed(1)}`);
            return `M ${pts.join(' L ')}`;
          };
          return (
            <g key={k}>
              <path d={d(-60, W + 60)} fill="none" stroke={INK} strokeWidth={96} strokeLinecap="round" opacity={0.85} />
              <path d={d(-60, W + 60)} fill="none" stroke={p.nala} strokeWidth={86} strokeLinecap="round" />
              <path d={d(-60, W + 60)} fill="none" stroke={p.nalaStone} strokeWidth={20} strokeDasharray="6 34" strokeLinecap="round" />
            </g>
          );
        })}

        {treesL.map((t) => t.shadow)}
        {treesR.map((t) => t.shadow)}

        {/* earth shoulders */}
        <path d={strip(roadL - shoulder - earth, roadL - shoulder)} fill={p.earth} />
        <path d={strip(roadR + shoulder, roadR + shoulder + earth)} fill={p.earth} />
        <path d={strip(roadL - shoulder - earth, roadL - shoulder - earth + 18)} fill="url(#ht-ink-lg)" />
        <path d={strip(roadR + shoulder + earth - 18, roadR + shoulder + earth)} fill="url(#ht-ink-lg)" />
        {/* road + paved shoulders */}
        <path d={strip(roadL - shoulder, roadR + shoulder)} fill={p.shoulder} stroke={INK} strokeWidth={6} />
        <path d={strip(roadL, roadR)} fill={p.asphalt} />
        <path d={strip(roadL - shoulder, roadR + shoulder)} fill={`url(#${id}-agg)`} />
        {/* worn wheel paths */}
        {[0.28, 0.72].map((f) => (
          <g key={f}>
            <path d={strip(roadL + 360 * f - 40, roadL + 360 * f + 40)} fill={p.asphaltWorn} opacity={0.8} />
            <path d={strip(540 + 360 * f - 40, 540 + 360 * f + 40)} fill={p.asphaltWorn} opacity={0.8} />
          </g>
        ))}
        {/* edge lines */}
        <path d={line(roadL + 10)} fill="none" stroke={p.line} strokeWidth={15} />
        <path d={line(roadR - 10)} fill="none" stroke={p.line} strokeWidth={15} />
        {/* centre dashes (move down with scroll) */}
        {tilesV(scroll, dPer, 0, dPer).map(({k, y}) => (
          <path key={k} d={`M ${(540 + X(y)).toFixed(1)} ${y} L ${(540 + X(y + dLen / 2)).toFixed(1)} ${y + dLen / 2} L ${(540 + X(y + dLen)).toFixed(1)} ${y + dLen}`} stroke={p.line} strokeWidth={15} fill="none" />
        ))}
        {/* culvert parapets on the road edges */}
        {culverts.map(({k, y}) => {
          const yc = y + hash(k) * 10;
          return (
            <g key={k}>
              {[roadL - shoulder - 26, roadR + shoulder + 4].map((x0, i) => (
                <g key={i} transform={`translate(${(x0 + X(yc)).toFixed(1)} ${(yc - 120).toFixed(1)})`}>
                  <rect x={p.shadowDx * 0.6} y={p.shadowDy} width={22 * (golden ? 2.4 : 1)} height={240} fill={p.shadow} />
                  <rect x={0} y={0} width={22} height={240} fill={p.concrete} stroke={INK} strokeWidth={4} />
                  {Array.from({length: 6}).map((_, j) => (
                    <rect key={j} x={0} y={j * 40} width={22} height={20} fill={INK} />
                  ))}
                </g>
              ))}
            </g>
          );
        })}
        {/* km stones (yellow tops) on the left verge */}
        {tilesV(scroll, 1300, 300, 200).map(({k, y}) => (
          <g key={k} transform={`translate(${(roadL - shoulder - 30 + X(y)).toFixed(1)} ${y.toFixed(1)})`}>
            <rect x={-18 + p.shadowDx * 0.5} y={-10 + p.shadowDy * 0.5} width={36 * (golden ? 2 : 1)} height={30} fill={p.shadow} />
            <rect x={-18} y={-12} width={36} height={30} rx={8} fill={p.concrete} stroke={INK} strokeWidth={4} />
            <rect x={-18} y={-12} width={36} height={13} rx={6} fill="#E8BD3C" stroke={INK} strokeWidth={3} />
          </g>
        ))}

        {showOncomingTruck && (
          <g transform={`translate(${(truckX + X(truckY)).toFixed(1)} ${truckY.toFixed(1)}) rotate(${topDownHeading(truckY, curve).toFixed(2)})`}>
            <TruckTop golden={golden} />
          </g>
        )}

        {children}

        {/* tree canopies overhang the verges (above riders only at the far edges) */}
        {treesL.map((t) => t.canopy)}
        {treesR.map((t) => t.canopy)}

        {golden && <rect width={W} height={H} fill={`url(#${id}-warm)`} />}
      </svg>
    </AbsoluteFill>
  );
};
