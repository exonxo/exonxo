import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLORS} from '../../brand/tokens';
import {hash} from '../../lib/anim';
import {BlobCanopy, H, PalmTop, W, rnd, treeBlobs, useSvgId, wrap} from './common';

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


type TdPal = {
  asphalt: string; asphaltEdge: string; shoulder: string; gravel: string; grass: string; grassDark: string;
  line: string; centre: string; stud: string;
  fields: string[]; flooded: string; seedling: string; furrow: string; bund: string;
  tree: string; treeShade: string; treeHi: string; palm: string; palmShade: string;
  water: string; waterDeep: string; waterHi: string; bank: string;
  shadow: string; concrete: string; edge: string;
  shadowDx: number; shadowDy: number; shadowStretch: number;
};

const PAL: Record<'day' | 'golden', TdPal> = {
  day: {
    asphalt: '#2C2E33', asphaltEdge: '#34373D', shoulder: '#3D4047', gravel: '#9C9483', grass: '#5E9442', grassDark: '#4A7E36',
    line: '#F2F2F0', centre: '#F2F2F0', stud: '#FFB43A',
    fields: ['#5C9A44', '#6FA84E', '#4E8A3E', '#86B456', '#A3BF5A', '#78A34A'], flooded: '#8EBFE4', seedling: '#5E9A44', furrow: '#3F7432', bund: '#B8A57E',
    tree: '#4E8A3E', treeShade: '#2F5E2E', treeHi: '#7CB056', palm: '#5E9A3E', palmShade: '#2F5E2E',
    water: '#5E9FCB', waterDeep: '#3B79A8', waterHi: '#CFE6F7', bank: '#3F6E36',
    shadow: 'rgba(14,30,26,0.42)', concrete: '#F1F1EE', edge: 'rgba(20,26,32,0.5)',
    shadowDx: -16, shadowDy: 14, shadowStretch: 1,
  },
  golden: {
    asphalt: '#3A383E', asphaltEdge: '#433F44', shoulder: '#47403F', gravel: '#B69C7E', grass: '#7E973C', grassDark: '#62782E',
    line: '#FFF3E2', centre: '#FFF3E2', stud: '#FFB43A',
    fields: ['#83A040', '#93AC46', '#6E8E38', '#A8B34E', '#C2B252', '#8FA244'], flooded: '#F4C796', seedling: '#7E9A3A', furrow: '#566E2A', bund: '#D2B486',
    tree: '#55773A', treeShade: '#2C4026', treeHi: '#A3AE52', palm: '#6A8A3C', palmShade: '#2E4426',
    water: '#E7B48A', waterDeep: '#B9826A', waterHi: '#FFE7C4', bank: '#4F6A2E',
    shadow: 'rgba(48,30,70,0.5)', concrete: '#FBEEDC', edge: 'rgba(40,24,24,0.5)',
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
const TruckTop: React.FC<{golden: boolean; p: TdPal}> = ({golden, p}) => {
  const w = 250;
  const L = 880;
  const cab = 190;
  const e = p.edge;
  return (
    <g>
      <rect x={-w / 2 + (golden ? -60 : -16)} y={-L / 2 + 16} width={w} height={L} rx={14} fill={p.shadow} filter="url(#td-soft-shadow)" />
      {/* cargo body w/ tarpaulin */}
      <rect x={-w / 2} y={-L / 2} width={w} height={L - cab - 20} rx={10} fill={COLORS.hiVis} stroke={e} strokeWidth={2.5} />
      <rect x={-w / 2 + 16} y={-L / 2 + 16} width={w - 32} height={L - cab - 52} rx={8} fill="#5F7F62" />
      <rect x={-w / 2 + 16} y={-L / 2 + 16} width={(w - 32) * 0.42} height={L - cab - 52} rx={8} fill="#000" opacity={0.14} />
      <rect x={w / 2 - 60} y={-L / 2 + 16} width={44} height={L - cab - 52} fill="#FFFFFF" opacity={0.08} />
      {Array.from({length: 7}).map((_, i) => {
        const y = -L / 2 + 40 + i * ((L - cab - 90) / 6);
        return <line key={i} x1={-w / 2 + 14} y1={y} x2={w / 2 - 14} y2={y + 24} stroke="#3C4E3C" strokeWidth={3} opacity={0.6} />;
      })}
      {/* painted frame bands */}
      <rect x={-w / 2 + 4} y={-L / 2 + 4} width={w - 8} height={9} fill={COLORS.red} />
      <rect x={-w / 2 + 4} y={L / 2 - cab - 34} width={w - 8} height={9} fill={COLORS.broBlue} />
      {/* cab roof */}
      <rect x={-w / 2 + 6} y={L / 2 - cab} width={w - 12} height={cab} rx={26} fill={COLORS.red} stroke={e} strokeWidth={2.5} />
      <rect x={-w / 2 + 30} y={L / 2 - cab + 28} width={w - 60} height={cab - 80} rx={14} fill={COLORS.hiVis} />
      <rect x={-w / 2 + 30} y={L / 2 - cab + 28} width={(w - 60) * 0.4} height={cab - 80} rx={14} fill="#000" opacity={0.12} />
      {/* windscreen edge + mirrors */}
      <rect x={-w / 2 + 22} y={L / 2 - 36} width={w - 44} height={22} rx={6} fill="#26313B" />
      <rect x={-w / 2 + 30} y={L / 2 - 33} width={(w - 60) * 0.5} height={5} rx={2} fill="#FFFFFF" opacity={0.35} />
      <rect x={-w / 2 - 28} y={L / 2 - 70} width={26} height={12} rx={3} fill="#1E2024" />
      <rect x={w / 2 + 2} y={L / 2 - 70} width={26} height={12} rx={3} fill="#1E2024" />
    </g>
  );
};

/** Irregular pond outline (closed path) around (0,0). */
const pondPath = (r: number, seed: number, sx = 1, sy = 1) => {
  const pts: string[] = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const rr = r * (0.82 + 0.18 * hash(seed + Math.round(i / 3) * 1.7) + 0.05 * hash(seed + i * 4.3));
    pts.push(`${(Math.cos(a) * rr * sx).toFixed(1)} ${(Math.sin(a) * rr * sy).toFixed(1)}`);
  }
  return `M ${pts.join(' L ')} Z`;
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
  const sdx = p.shadowDx * p.shadowStretch * 0.6;

  // Paddy plots on each side: lush, flooded (mirroring the sky) or young/mustard
  const fieldPlots = (side: -1 | 1) =>
    tilesV(scroll, 420, side === 1 ? 170 : 0).map(({k, y}) => {
      const seed = k * 7.7 + side * 31;
      const hgt = 420;
      const x0 = side === -1 ? -400 : roadR + shoulder + earth;
      const x1 = side === -1 ? roadL - shoulder - earth : W + 400;
      const dx = X(y + hgt / 2);
      const split = (side === -1 ? x1 - 150 - rnd(seed * 2) * 200 : x0 + 150 + rnd(seed * 2) * 200) + dx;
      const plot = (px0: number, px1: number, sd: number) => {
        const t = rnd(sd);
        const vertical = rnd(sd * 1.7) > 0.5;
        const n = vertical ? Math.ceil((px1 - px0) / 16) : Math.ceil(hgt / 16);
        if (t < 0.32) {
          return (
            <g key={sd}>
              <rect x={px0} y={y} width={px1 - px0} height={hgt} fill={p.flooded} />
              <rect x={px0} y={y} width={px1 - px0} height={hgt} fill={`url(#${id}-sheen)`} />
              {Array.from({length: n}).map((_, i) =>
                vertical ? (
                  <line key={i} x1={px0 + 8 + i * 16} x2={px0 + 8 + i * 16} y1={y + 6} y2={y + hgt - 6} stroke={p.seedling} strokeWidth={3} strokeDasharray="3 6" opacity={0.75} />
                ) : (
                  <line key={i} x1={px0 + 6} x2={px1 - 6} y1={y + 8 + i * 16} y2={y + 8 + i * 16} stroke={p.seedling} strokeWidth={3} strokeDasharray="3 6" opacity={0.75} />
                ),
              )}
            </g>
          );
        }
        const col = p.fields[Math.floor(rnd(sd * 2.3) * p.fields.length)];
        return (
          <g key={sd}>
            <rect x={px0} y={y} width={px1 - px0} height={hgt} fill={col} />
            {Array.from({length: n}).map((_, i) =>
              vertical ? (
                <line key={i} x1={px0 + 8 + i * 16} x2={px0 + 8 + i * 16} y1={y} y2={y + hgt} stroke={p.furrow} strokeWidth={4} opacity={0.16} />
              ) : (
                <line key={i} x1={px0} x2={px1} y1={y + 8 + i * 16} y2={y + 8 + i * 16} stroke={p.furrow} strokeWidth={4} opacity={0.16} />
              ),
            )}
          </g>
        );
      };
      const sx = split;
      return (
        <g key={`${side}-${k}`}>
          {side === -1 ? plot(x0 + dx, sx, seed) : plot(x0 + dx, sx, seed)}
          {plot(sx, x1 + dx, seed + 0.37)}
          {/* bunds (raised earth paths) */}
          <rect x={x0 + dx} y={y - 4} width={x1 - x0} height={9} fill={p.bund} />
          <rect x={x0 + dx} y={y + 5} width={x1 - x0} height={3} fill="#000" opacity={0.08} />
          <rect x={sx - 4} y={y} width={9} height={hgt} fill={p.bund} />
          <rect x={sx - 7} y={y} width={3} height={hgt} fill="#000" opacity={0.08} />
        </g>
      );
    });

  // Ponds (pukur) in the paddies, with palms on the bank
  const ponds = (side: -1 | 1) =>
    tilesV(scroll, 1700, side === 1 ? 1100 : 300, 500).flatMap(({k, y}) => {
      const seed = k * 4.1 + side * 9;
      if (rnd(seed) < 0.3) return [];
      const r = 120 + rnd(seed * 2) * 70;
      const edge = side === -1 ? roadL - shoulder - earth : roadR + shoulder + earth;
      const x = edge + side * (r + 70 + rnd(seed * 3) * 60) + X(y);
      return [{k, x, y, r, seed, side}];
    });
  const pondsAll = [...ponds(-1), ...ponds(1)];

  type TreeItem = {key: string; x: number; y: number; palm: boolean; s: number; seed: number};
  const trees = (side: -1 | 1): TreeItem[] =>
    tilesV(scroll, 300, side === 1 ? 90 : 0).flatMap(({k, y}) => {
      const seed = k * 5.3 + side * 17;
      if (rnd(seed) < 0.3) return [];
      const palm = rnd(seed * 4) > 0.45;
      const s = palm ? 140 + rnd(seed * 2) * 50 : 230 + rnd(seed * 2) * 140;
      const edge = side === -1 ? roadL - shoulder - earth + 10 : roadR + shoulder + earth - 10;
      const x = edge + side * ((palm ? s * 0.3 : s * 0.18) + rnd(seed * 3) * 70) + X(y);
      return [{key: `${side}${k}`, x, y, palm, s, seed}];
    });
  // palms around the ponds
  const pondPalms: TreeItem[] = pondsAll.flatMap((pd) =>
    [0, 1, 2].filter((j) => rnd(pd.seed + j * 3.3) > 0.3).map((j) => {
      const a = (j / 3) * Math.PI * 2 + rnd(pd.seed) * 2;
      return {key: `pp${pd.side}${pd.k}${j}`, x: pd.x + Math.cos(a) * pd.r * 1.15, y: pd.y + Math.sin(a) * pd.r * 1.0, palm: true, s: 120 + rnd(pd.seed + j) * 40, seed: pd.seed * 10 + j};
    }),
  );
  const allTrees = [...trees(-1), ...trees(1), ...pondPalms];
  const canopyBlobs = (t: TreeItem) =>
    treeBlobs(rnd(t.seed * 4.7) > 0.5 ? 'neem' : 'banyan', t.s, Math.round(t.seed * 10)).map((b) => ({...b, y: b.y + t.s * 0.62}));

  // Khal (irrigation canal) crossing under the road, with black/white culvert parapets
  const culverts = tilesV(scroll, 2600, 900, 400);

  // Oncoming truck: own speed down the screen on top of scroll
  const truckY = wrap(scroll + frame * 22 + 700, 3600) - 1100;
  const truckX = (TOPDOWN.oncomingLane.left + TOPDOWN.oncomingLane.right) / 2 + 10;

  return (
    <AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{display: 'block'}}>
        <defs>
          <pattern id={`${id}-agg`} width={40} height={44} patternUnits="userSpaceOnUse" patternTransform={`translate(0 ${wrap(scroll, 44)})`}>
            <circle cx={6} cy={7} r={1.3} fill="#FFFFFF" opacity={0.05} />
            <circle cx={25} cy={18} r={1.1} fill="#FFFFFF" opacity={0.045} />
            <circle cx={32} cy={36} r={1.5} fill="#000000" opacity={0.12} />
            <circle cx={13} cy={30} r={1.2} fill="#000000" opacity={0.1} />
          </pattern>
          <linearGradient id={`${id}-sheen`} x1={1} y1={0} x2={0} y2={1}>
            <stop offset={0} stopColor="#FFFFFF" stopOpacity={0.35} />
            <stop offset={0.5} stopColor="#FFFFFF" stopOpacity={0.05} />
            <stop offset={1} stopColor="#FFFFFF" stopOpacity={0.15} />
          </linearGradient>
          <radialGradient id={`${id}-pond`} cx={0.42} cy={0.4} r={0.6}>
            <stop offset={0} stopColor={p.waterDeep} />
            <stop offset={1} stopColor={p.water} />
          </radialGradient>
          <linearGradient id={`${id}-road`} x1={0} y1={0} x2={1} y2={0}>
            <stop offset={0} stopColor={p.asphaltEdge} />
            <stop offset={0.12} stopColor={p.asphalt} />
            <stop offset={0.88} stopColor={p.asphalt} />
            <stop offset={1} stopColor={p.asphaltEdge} />
          </linearGradient>
          <linearGradient id={`${id}-warm`} x1={1} y1={0} x2={0} y2={1}>
            <stop offset={0} stopColor="#FFB86A" stopOpacity={0.26} />
            <stop offset={0.55} stopColor="#FF9A5A" stopOpacity={0.08} />
            <stop offset={1} stopColor="#3A2A6A" stopOpacity={0.1} />
          </linearGradient>
          <filter id={`${id}-shadow`} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation={golden ? 9 : 6} />
          </filter>
          <filter id="td-soft-shadow" x="-20%" y="-10%" width="140%" height="120%">
            <feGaussianBlur stdDeviation={6} />
          </filter>
        </defs>
        <rect width={W} height={H} fill={p.fields[0]} />
        {fieldPlots(-1)}
        {fieldPlots(1)}

        {/* ponds */}
        {pondsAll.map((pd) => (
          <g key={`pd${pd.side}${pd.k}`} transform={`translate(${pd.x.toFixed(1)} ${pd.y.toFixed(1)})`}>
            <path d={pondPath(pd.r * 1.12, pd.seed)} fill={p.bank} />
            <path d={pondPath(pd.r * 1.04, pd.seed)} fill={p.grassDark} />
            <path d={pondPath(pd.r, pd.seed)} fill={`url(#${id}-pond)`} />
            <path d={pondPath(pd.r * 0.55, pd.seed + 2, 1.2, 0.35)} fill={p.waterHi} opacity={0.22} transform={`translate(${(pd.r * 0.15).toFixed(1)} ${(-pd.r * 0.35).toFixed(1)})`} />
            {/* bathing ghat steps */}
            <rect x={-pd.r * 0.15} y={-pd.r * 1.08} width={pd.r * 0.3} height={pd.r * 0.2} fill={golden ? '#C9906E' : '#B26F55'} />
            <rect x={-pd.r * 0.15} y={-pd.r * 0.98} width={pd.r * 0.3} height={pd.r * 0.05} fill="#000" opacity={0.15} />
          </g>
        ))}

        {/* khal beds (under trees/road) */}
        {culverts.map(({k, y}) => {
          const d = (x0: number, x1: number) => {
            const pts: string[] = [];
            for (let x = x0; x <= x1; x += 30) pts.push(`${x} ${(y + Math.sin(x / 90 + k) * 26 + hash(k) * 10 + (x < 540 ? (540 - x) * 0.25 : 0)).toFixed(1)}`);
            return `M ${pts.join(' L ')}`;
          };
          return (
            <g key={k}>
              <path d={d(-60, W + 60)} fill="none" stroke={p.bank} strokeWidth={104} strokeLinecap="round" />
              <path d={d(-60, W + 60)} fill="none" stroke={p.water} strokeWidth={74} strokeLinecap="round" />
              <path d={d(-60, W + 60)} fill="none" stroke={p.waterDeep} strokeWidth={34} strokeLinecap="round" opacity={0.5} />
              <path d={d(-60, W + 60)} fill="none" stroke={p.waterHi} strokeWidth={4} strokeDasharray="60 90" strokeLinecap="round" opacity={0.45} transform="translate(10 -16)" />
            </g>
          );
        })}

        {/* soft tree shadows (key light from upper right) */}
        <g filter={`url(#${id}-shadow)`}>
          {allTrees.map((t) => (
            <g key={`s${t.key}`} transform={`translate(${(t.x + sdx).toFixed(1)} ${(t.y + p.shadowDy).toFixed(1)}) scale(${p.shadowStretch.toFixed(2)} 1)`}>
              {t.palm ? (
                <circle cx={0} cy={0} r={t.s * 0.8} fill={p.shadow} opacity={0.75} />
              ) : (
                canopyBlobs(t).map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={b.r} fill={p.shadow} />)
              )}
            </g>
          ))}
        </g>

        {/* grass verges + gravel strip */}
        <path d={strip(roadL - shoulder - earth, roadL - shoulder)} fill={p.grass} />
        <path d={strip(roadR + shoulder, roadR + shoulder + earth)} fill={p.grass} />
        <path d={strip(roadL - shoulder - 18, roadL - shoulder)} fill={p.gravel} />
        <path d={strip(roadR + shoulder, roadR + shoulder + 18)} fill={p.gravel} />
        <path d={strip(roadL - shoulder - earth, roadL - shoulder - earth + 8)} fill={p.grassDark} opacity={0.6} />
        <path d={strip(roadR + shoulder + earth - 8, roadR + shoulder + earth)} fill={p.grassDark} opacity={0.6} />
        {/* road + paved shoulders */}
        <path d={strip(roadL - shoulder, roadR + shoulder)} fill={p.shoulder} />
        <path d={strip(roadL, roadR)} fill={p.asphalt} />
        <path d={strip(roadL - shoulder, roadR + shoulder)} fill={`url(#${id}-agg)`} />
        {/* faint polished wheel paths */}
        {[0.3, 0.7].map((f) => (
          <g key={f}>
            <path d={strip(roadL + 360 * f - 34, roadL + 360 * f + 34)} fill="#FFFFFF" opacity={0.025} />
            <path d={strip(540 + 360 * f - 34, 540 + 360 * f + 34)} fill="#FFFFFF" opacity={0.025} />
          </g>
        ))}
        {/* edge lines */}
        <path d={line(roadL + 10)} fill="none" stroke={p.line} strokeWidth={15} />
        <path d={line(roadR - 10)} fill="none" stroke={p.line} strokeWidth={15} />
        {/* centre dashes (move down with scroll) */}
        {tilesV(scroll, dPer, 0, dPer).map(({k, y}) => (
          <path key={k} d={`M ${(540 + X(y)).toFixed(1)} ${y} L ${(540 + X(y + dLen / 2)).toFixed(1)} ${y + dLen / 2} L ${(540 + X(y + dLen)).toFixed(1)} ${y + dLen}`} stroke={p.centre} strokeWidth={15} fill="none" />
        ))}
        {/* road studs (cat's eyes) between the dashes and along the edges */}
        {tilesV(scroll, dPer / 2, dLen + dGap / 4, dPer).map(({k, y}) => (
          <g key={`st${k}`}>
            <rect x={540 + X(y) - 6} y={y - 5} width={12} height={10} rx={2} fill={p.stud} />
            <rect x={roadL + 10 + X(y) - 5} y={y - 4} width={10} height={8} rx={2} fill="#FFFFFF" opacity={0.85} />
            <rect x={roadR - 10 + X(y) - 5} y={y - 4} width={10} height={8} rx={2} fill="#FFFFFF" opacity={0.85} />
          </g>
        ))}
        {/* culvert parapets on the road edges */}
        {culverts.map(({k, y}) => {
          const yc = y + hash(k) * 10;
          return (
            <g key={k}>
              {[roadL - shoulder - 26, roadR + shoulder + 4].map((x0, i) => (
                <g key={i} transform={`translate(${(x0 + X(yc)).toFixed(1)} ${(yc - 120).toFixed(1)})`}>
                  <rect x={p.shadowDx * 0.6} y={p.shadowDy} width={22 * (golden ? 2.4 : 1)} height={240} fill={p.shadow} />
                  <rect x={0} y={0} width={22} height={240} fill={p.concrete} />
                  {Array.from({length: 6}).map((_, j) => (
                    <rect key={j} x={0} y={j * 40} width={22} height={20} fill="#1F2226" />
                  ))}
                  <rect x={0} y={0} width={6} height={240} fill="#000" opacity={0.15} />
                </g>
              ))}
            </g>
          );
        })}
        {/* km stones (yellow tops) on the left verge */}
        {tilesV(scroll, 1300, 300, 200).map(({k, y}) => (
          <g key={k} transform={`translate(${(roadL - shoulder - 30 + X(y)).toFixed(1)} ${y.toFixed(1)})`}>
            <rect x={-18 + p.shadowDx * 0.5} y={-10 + p.shadowDy * 0.5} width={36 * (golden ? 2 : 1)} height={30} rx={8} fill={p.shadow} />
            <rect x={-18} y={-12} width={36} height={30} rx={8} fill={p.concrete} stroke={p.edge} strokeWidth={1.5} />
            <rect x={-18} y={-12} width={36} height={13} rx={6} fill="#F0C232" />
          </g>
        ))}

        {showOncomingTruck && (
          <g transform={`translate(${(truckX + X(truckY)).toFixed(1)} ${truckY.toFixed(1)}) rotate(${topDownHeading(truckY, curve).toFixed(2)})`}>
            <TruckTop golden={golden} p={p} />
          </g>
        )}

        {children}

        {/* tree canopies overhang the verges (above riders only at the far edges) */}
        {allTrees.map((t) =>
          t.palm ? (
            <PalmTop key={`c${t.key}`} x={t.x} y={t.y} r={t.s} seed={Math.round(t.seed * 10)} fill={p.palm} shade={p.palmShade} highlight={p.treeHi} />
          ) : (
            <g key={`c${t.key}`} transform={`translate(${t.x.toFixed(1)} ${t.y.toFixed(1)})`}>
              <BlobCanopy blobs={canopyBlobs(t)} fill={p.tree} shade={p.treeShade} highlight={p.treeHi} lw={0} />
            </g>
          ),
        )}

        {golden && <rect width={W} height={H} fill={`url(#${id}-warm)`} />}
      </svg>
    </AbsoluteFill>
  );
};
