import React from 'react';
import {hash} from '../../../lib/anim';
import {Bamboo, H, Palm, Tree, W, mix, rnd, tiles, wrap} from '../common';
import {PlainsHorizon, SKIES, SkyGrad, SoftCloud2, Streak2, Sun, f1} from '../kit2';

/**
 * Episode 03 environment kit: the outskirts of Kolkata on a clear, bright late morning.
 * Flat Bengal plains (paddy stubble + green plots, palms, bamboo, a banyan, a far brick-kiln
 * chimney, power poles), dry light-brown soil, a clean practice pad. Outline-free premium vector
 * (ART-V2): depth by value, one key light from the upper right, soft contact shadows.
 * All px-scale unless noted.
 */

export const P3 = {
  // sky + haze
  haze: '#C9E2F6',
  hazeWarm: '#DDE7EA',
  // vegetation
  green: '#4E8A3E',
  greenDark: '#2F5E2E',
  greenShade: '#24452A',
  greenHi: '#8FC060',
  greenFar: '#5D8F55',
  greenFarShade: '#3F6E47',
  bambooFill: '#6FA14A',
  bambooShade: '#3A6A32',
  trunk: '#5A4A3C',
  palmTrunk: '#8C7E6A',
  // fields
  stubble: ['#C9B36E', '#BFA65E', '#D4C07E', '#B39A55'],
  paddy: ['#7FAE52', '#6A9E44', '#93BC5C', '#5E9440'],
  bund: '#B7A577',
  // soil (EP03 brief)
  soil: '#C49A6C',
  soilShade: '#A47A4E',
  soilLight: '#D6B285',
  soilDeep: '#8E6640',
  gravelLight: '#E4D2B4',
  gravelDark: '#7E6448',
  tuft: '#6E9A42',
  tuftHi: '#A6C866',
  tuftDry: '#B4A25E',
  // paved
  concrete: '#BFC2C3',
  concreteLight: '#CDD0D1',
  concreteShade: '#A3A7A9',
  joint: '#8E9396',
  paint: '#F4F4F0',
  paintYellow: '#E6B620',
  asphalt: '#45484E',
  asphaltLight: '#5A5E65',
  moorum: '#A9654A', // red laterite gravel shoulder of Bengal village roads
  moorumLight: '#C17E5E',
  // misc
  pole: '#D9DBDA',
  poleShade: '#A9ADAE',
  wire: '#2E3440',
  shadow: '#101820',
  ink: '#0D0D0D',
};

/* ------------------------------------------------------------------ sky + horizon */

/**
 * Clear blue Bengal sky + soft sun + a few thin clouds + far tree lines with palms.
 * `scroll` drives a gentle parallax (side-scroll sets); `pan` shifts like a camera pan.
 */
export const PlainsSky: React.FC<{id: string; horizon: number; frame: number; scroll?: number; sunX?: number; sunY?: number; clouds?: boolean}> = ({
  id, horizon, frame, scroll = 0, sunX = 860, sunY = 240, clouds = true,
}) => (
  <g>
    <defs>
      <SkyGrad id={`${id}-sky`} stops={SKIES.morning} y1={horizon + 30} />
      <filter id={`${id}-blurC`} x="-50%" y="-150%" width="200%" height="400%">
        <feGaussianBlur stdDeviation={9} />
      </filter>
      <filter id={`${id}-blurS`} x="-30%" y="-600%" width="160%" height="1300%">
        <feGaussianBlur stdDeviation="22 6" />
      </filter>
      <filter id={`${id}-smoke`} x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur stdDeviation={5} />
      </filter>
    </defs>
    <rect x={-40} y={-40} width={W + 80} height={horizon + 80} fill={`url(#${id}-sky)`} />
    <Sun id={`${id}-sun`} x={sunX} y={sunY} r={54} glow={460} />
    {clouds && (
      <g>
        <Streak2 x={wrap(260 - frame * 0.12 - scroll * 0.01 + 400, 1700) - 400} y={330} w={540} filter={`url(#${id}-blurS)`} opacity={0.38} />
        <Streak2 x={wrap(820 - frame * 0.09 - scroll * 0.01 + 400, 1700) - 400} y={470} w={360} filter={`url(#${id}-blurS)`} opacity={0.3} />
        <SoftCloud2 x={wrap(300 - frame * 0.14 - scroll * 0.015 + 400, 1800) - 400} y={horizon - 190} w={280} seed={12} filter={`url(#${id}-blurC)`} opacity={0.85} />
        <SoftCloud2 x={wrap(930 - frame * 0.11 - scroll * 0.015 + 400, 1800) - 400} y={horizon - 120} w={200} seed={6} filter={`url(#${id}-blurC)`} opacity={0.7} />
      </g>
    )}
  </g>
);

/** Distant brick-kiln chimney (hazy, no outline) with a faint, slow smoke drift. (x, y) = base. */
export const KilnChimney: React.FC<{id: string; x: number; y: number; h: number; frame: number; haze?: number}> = ({id, x, y, h, frame, haze = 0.5}) => {
  const c = mix('#9C5E4A', P3.haze, haze);
  const cd = mix('#7A4636', P3.haze, haze);
  const w0 = h * 0.075;
  const w1 = h * 0.04;
  return (
    <g>
      <path d={`M ${f1(x - w0)} ${f1(y)} L ${f1(x - w1)} ${f1(y - h)} L ${f1(x + w1)} ${f1(y - h)} L ${f1(x + w0)} ${f1(y)} Z`} fill={c} />
      <path d={`M ${f1(x - w0)} ${f1(y)} L ${f1(x - w1)} ${f1(y - h)} L ${f1(x - w1 * 0.2)} ${f1(y - h)} L ${f1(x - w0 * 0.2)} ${f1(y)} Z`} fill={cd} opacity={0.45} />
      {[0.06, 0.1].map((t) => (
        <rect key={t} x={f1(x - w1 * 1.15)} y={f1(y - h * (1 - t))} width={f1(w1 * 2.3)} height={f1(Math.max(1, h * 0.018))} fill={cd} opacity={0.6} />
      ))}
      {/* kiln mound at the base */}
      <path d={`M ${f1(x - h * 0.45)} ${f1(y)} Q ${f1(x - h * 0.3)} ${f1(y - h * 0.1)} ${f1(x)} ${f1(y - h * 0.11)} Q ${f1(x + h * 0.3)} ${f1(y - h * 0.1)} ${f1(x + h * 0.45)} ${f1(y)} Z`} fill={mix(c, P3.haze, 0.25)} />
      <g filter={`url(#${id}-smoke)`} opacity={0.35}>
        {Array.from({length: 4}).map((_, j) => (
          <ellipse key={j} cx={f1(x - 4 - j * h * 0.16 - wrap(frame * 0.3, h * 0.16))} cy={f1(y - h - 8 - j * h * 0.05)} rx={f1(h * (0.06 + j * 0.05))} ry={f1(h * (0.03 + j * 0.015))} fill="#E2E6EA" />
        ))}
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ fields */

/**
 * Bands of paddy plots between y0 (far) and y1 (near): post-harvest golden stubble mixed with
 * green plots, thin bunds, faint row striations. `scroll` gives parallax (near rows faster).
 */
export const FieldRows: React.FC<{y0: number; y1: number; rows?: number; seed?: number; scroll?: number; f0?: number; f1?: number; stubbleShare?: number; x0?: number; x1?: number}> = ({
  y0, y1, rows = 4, seed = 0, scroll = 0, f0 = 0.12, f1: fN = 0.4, stubbleShare = 0.45, x0 = 0, x1 = W,
}) => {
  const out: React.ReactNode[] = [];
  let y = y0;
  for (let r = 0; r < rows; r++) {
    const t = (r + 1) / rows;
    const hh = (y1 - y0) * (t * t - (r / rows) ** 2);
    const per = 150 + r * 110;
    const fac = f0 + (fN - f0) * (r / Math.max(1, rows - 1));
    const hz = 0.42 * (1 - t);
    const off = scroll * fac - x0;
    for (let k = Math.floor((off - 300) / per); k <= Math.ceil((off + (x1 - x0) + 300) / per); k++) {
      const x = k * per - off;
      const sd = k * 3.7 + r * 19 + seed;
      const cut = per * (0.4 + rnd(sd * 1.9) * 0.45);
      ([[x, cut, sd], [x + cut, per - cut, sd + 0.5]] as const).forEach(([px, pw, s2]) => {
        const st = rnd(s2 * 1.3) < stubbleShare;
        const pal = st ? P3.stubble : P3.paddy;
        const c = mix(pal[Math.floor(rnd(s2 * 2.1) * pal.length)], P3.haze, hz);
        out.push(<rect key={`${r}-${k}-${s2}`} x={f1(px - 1)} y={f1(y)} width={f1(pw + 2)} height={f1(hh + 0.6)} fill={c} />);
        // row striations (stubble lines / transplant rows)
        const nLines = Math.max(1, Math.floor(hh / (3 + r * 3)));
        for (let j = 1; j < nLines; j++) {
          out.push(<rect key={`s${r}-${k}-${s2}-${j}`} x={f1(px)} y={f1(y + (j / nLines) * hh)} width={f1(pw)} height={f1(Math.max(0.6, 0.5 + r * 0.5))} fill={st ? '#8A7A40' : '#2F5E2E'} opacity={0.12 * (1 - hz)} />);
        }
        out.push(<rect key={`l${r}-${k}-${s2}`} x={f1(px)} y={f1(y)} width={f1(pw)} height={f1(Math.max(1, hh * 0.2))} fill="#FFFFFF" opacity={0.07} />);
      });
      // bund between plots
      out.push(<rect key={`v${r}-${k}`} x={f1(x + cut - 0.8 - r * 0.6)} y={f1(y)} width={f1(1.6 + r * 1.2)} height={f1(hh)} fill={mix(P3.bund, P3.haze, hz)} opacity={0.75} />);
    }
    out.push(<rect key={`b${r}`} x={x0 - 40} y={f1(y)} width={x1 - x0 + 80} height={f1(1.2 + r * 0.9)} fill={mix(P3.bund, P3.haze, hz)} opacity={0.8} />);
    y += hh;
  }
  return <g>{out}</g>;
};

/* ------------------------------------------------------------------ poles + wires */

/** Concrete PSC power pole with crossarm + 3 insulators, px; base (x, y), height h. */
export const PowerPole: React.FC<{x: number; y: number; h: number; haze?: number}> = ({x, y, h, haze = 0}) => {
  const c = mix(P3.pole, P3.haze, haze);
  const cs = mix(P3.poleShade, P3.haze, haze);
  const w0 = h * 0.022;
  const w1 = h * 0.012;
  const arm = h * 0.15;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)})`}>
      <ellipse cx={-h * 0.03} cy={1} rx={h * 0.05} ry={h * 0.008} fill={P3.shadow} opacity={0.18 * (1 - haze)} />
      <path d={`M ${f1(-w0)} 0 L ${f1(-w1)} ${f1(-h)} L ${f1(w1)} ${f1(-h)} L ${f1(w0)} 0 Z`} fill={c} />
      <path d={`M ${f1(-w0)} 0 L ${f1(-w1)} ${f1(-h)} L ${f1(-w1 * 0.1)} ${f1(-h)} L ${f1(-w0 * 0.2)} 0 Z`} fill={cs} />
      <rect x={f1(-arm)} y={f1(-h * 0.94)} width={f1(arm * 2)} height={f1(h * 0.018)} fill={cs} />
      {[-0.85, 0, 0.85].map((t) => (
        <rect key={t} x={f1(t * arm - h * 0.008)} y={f1(-h * 0.94 - h * 0.035)} width={f1(h * 0.016)} height={f1(h * 0.035)} rx={f1(h * 0.006)} fill={mix('#E9EEF0', P3.haze, haze)} />
      ))}
    </g>
  );
};

/** Sagging wire (catenary-ish quadratic) between two points. */
export const Wire: React.FC<{a: [number, number]; b: [number, number]; sag: number; opacity?: number; w?: number}> = ({a, b, sag, opacity = 0.55, w = 1.4}) => (
  <path d={`M ${f1(a[0])} ${f1(a[1])} Q ${f1((a[0] + b[0]) / 2)} ${f1((a[1] + b[1]) / 2 + sag * 2)} ${f1(b[0])} ${f1(b[1])}`} fill="none" stroke={P3.wire} strokeWidth={w} opacity={opacity} />
);

/** Attachment points of a PowerPole (3 insulator tips). */
export const poleTips = (x: number, y: number, h: number): [number, number][] => [-0.85, 0, 0.85].map((t) => [x + t * h * 0.15, y - h * 0.975]);

/* ------------------------------------------------------------------ vegetation shortcuts */

export const Banyan: React.FC<{x: number; y: number; size: number; seed: number; haze?: number}> = ({x, y, size, seed, haze = 0}) => (
  <Tree kind="banyan" x={x} y={y} size={size} seed={seed} fill={mix(P3.green, P3.haze, haze)} shade={mix(P3.greenDark, P3.haze, haze)} trunk={mix('#6A5644', P3.haze, haze)} lw={0} highlight={mix(P3.greenHi, P3.haze, haze)} />
);

export const Neem: React.FC<{x: number; y: number; size: number; seed: number; haze?: number}> = ({x, y, size, seed, haze = 0}) => (
  <Tree kind="neem" x={x} y={y} size={size} seed={seed} fill={mix(P3.greenFar, P3.haze, haze)} shade={mix(P3.greenFarShade, P3.haze, haze)} trunk={mix(P3.trunk, P3.haze, haze)} lw={0} highlight={mix('#9CC86A', P3.haze, haze)} />
);

export const CoconutPalm: React.FC<{x: number; y: number; h: number; seed: number; haze?: number; kind?: 'coconut' | 'toddy'}> = ({x, y, h, seed, haze = 0, kind = 'coconut'}) => (
  <Palm x={x} y={y} h={h} seed={seed} kind={kind} fill={mix(P3.green, P3.haze, haze)} shade={mix(P3.greenDark, P3.haze, haze)} trunk={mix(kind === 'toddy' ? '#4E4640' : P3.palmTrunk, P3.haze, haze)} highlight={mix('#8FC060', P3.haze, haze)} />
);

export const BambooClump: React.FC<{x: number; y: number; s: number; seed: number; haze?: number}> = ({x, y, s, seed, haze = 0}) => (
  <Bamboo x={x} y={y} s={s} seed={seed} fill={mix(P3.bambooFill, P3.haze, haze)} shade={mix(P3.bambooShade, P3.haze, haze)} highlight={mix('#B4D87A', P3.haze, haze)} />
);

/** Low roadside shrub (lantana / ixora feel), px, base centre (x, y). */
export const Shrub: React.FC<{x: number; y: number; w: number; seed: number; haze?: number; flowers?: boolean}> = ({x, y, w, seed, haze = 0, flowers = false}) => {
  const c = mix('#3F7A3A', P3.haze, haze);
  const cs = mix('#24452A', P3.haze, haze);
  const hi = mix('#7DB055', P3.haze, haze);
  const n = 7;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)})`}>
      <ellipse cx={-w * 0.05} cy={1} rx={w * 0.55} ry={w * 0.06} fill={P3.shadow} opacity={0.2 * (1 - haze)} />
      {Array.from({length: n}).map((_, i) => {
        const t = i / (n - 1) - 0.5;
        const r = w * (0.17 + 0.06 * rnd(seed + i));
        return <circle key={`s${i}`} cx={f1(t * w * 0.75)} cy={f1(-r * 0.8 - (0.25 - t * t) * w * 0.35)} r={f1(r)} fill={cs} />;
      })}
      {Array.from({length: n}).map((_, i) => {
        const t = i / (n - 1) - 0.5;
        const r = w * (0.15 + 0.05 * rnd(seed + i));
        return <circle key={`m${i}`} cx={f1(t * w * 0.75 + w * 0.03)} cy={f1(-r * 0.95 - (0.25 - t * t) * w * 0.35)} r={f1(r)} fill={c} />;
      })}
      {Array.from({length: 4}).map((_, i) => {
        const t = i / 3 - 0.2;
        const r = w * (0.08 + 0.03 * rnd(seed + i * 3));
        return <circle key={`h${i}`} cx={f1(t * w * 0.6 + w * 0.08)} cy={f1(-w * 0.3 - (0.2 - t * t) * w * 0.3)} r={f1(r)} fill={hi} opacity={0.7} />;
      })}
      {flowers &&
        Array.from({length: 7}).map((_, i) => (
          <circle key={`f${i}`} cx={f1(hash(seed + i * 2.1) * w * 0.4)} cy={f1(-w * (0.15 + 0.3 * rnd(seed + i * 4.3)))} r={f1(Math.max(1.2, w * 0.02))} fill={i % 3 ? mix('#F28A3A', P3.haze, haze) : mix('#FFE6A0', P3.haze, haze)} />
        ))}
    </g>
  );
};

/** Grass tuft (px), base centre at (x, y), height h. Two greens + optional dry blades. */
export const Tuft: React.FC<{x: number; y: number; h: number; seed: number; color?: string; hi?: string; dry?: boolean}> = ({x, y, h, seed, color = P3.tuft, hi = P3.tuftHi, dry}) => {
  const n = 5;
  const blades: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = -0.9 + (i / (n - 1)) * 1.8 + hash(seed + i) * 0.25;
    const L = h * (0.7 + 0.35 * rnd(seed + i * 3.3));
    const tx = Math.sin(a) * L * 0.75;
    const ty = -Math.cos(a) * L;
    const bw = h * 0.09;
    blades.push(`M ${f1(x - bw)} ${f1(y)} Q ${f1(x + tx * 0.35)} ${f1(y + ty * 0.6)} ${f1(x + tx)} ${f1(y + ty)} Q ${f1(x + tx * 0.35 + bw)} ${f1(y + ty * 0.55)} ${f1(x + bw)} ${f1(y)} Z`);
  }
  return (
    <g>
      {blades.map((d, i) => (
        <path key={i} d={d} fill={dry && i % 2 ? P3.tuftDry : i === 2 || i === 3 ? hi : color} />
      ))}
    </g>
  );
};

/* ------------------------------------------------------------------ world-space scatter */

/**
 * Deterministic scatter of world items along x for side-scroll layers. Item (k, j) lives at
 * world x = (k + jitter) * period; screen x = worldX - scroll * factor.
 */
export const scatter = (scroll: number, factor: number, period: number, seed: number, margin = 200, perTile = 1) => {
  const off = scroll * factor;
  const k0 = Math.floor((off - margin) / period);
  const k1 = Math.ceil((off + W + margin) / period);
  const out: {k: number; j: number; x: number; r: number; r2: number; r3: number}[] = [];
  for (let k = k0; k <= k1; k++) {
    for (let j = 0; j < perTile; j++) {
      const s = seed + k * 7.31 + j * 13.7;
      out.push({k, j, x: (k + rnd(s)) * period - off, r: rnd(s * 1.91 + 3), r2: rnd(s * 2.73 + 5), r3: rnd(s * 3.37 + 7)});
    }
  }
  return out;
};

export {tiles, H, W, f1, mix, rnd, wrap};

/** Background layers shared by the side-scroll sets: sky, far tree lines, kiln, field rows, far trees and poles. */
export const SideBackdrop: React.FC<{id: string; frame: number; scroll: number; horizon: number; fieldsTo: number; seed?: number}> = ({id, frame, scroll, horizon, fieldsTo, seed = 0}) => {
  const kilnX = wrap(760 - scroll * 0.03, 2600) - 400;
  const poleY = fieldsTo - 18;
  const poleH = 300;
  const poles = tiles(scroll, 0.55, 520, 140 + seed * 11, 600);
  return (
    <g>
      <PlainsSky id={id} horizon={horizon} frame={frame} scroll={scroll} />
      <KilnChimney id={id} x={kilnX} y={horizon + 6} h={150} frame={frame} haze={0.55} />
      <PlainsHorizon horizon={horizon} seed={3 + seed} scroll={scroll} palms={0.5} />
      <FieldRows y0={horizon + 24} y1={fieldsTo} rows={4} seed={5 + seed} scroll={scroll} f0={0.12} f1={0.45} />
      {/* mid-distance trees: palms, banyan, bamboo along the field bunds */}
      {scatter(scroll, 0.3, 260, 41 + seed, 400).map(({k, x, r, r2}) => {
        const y = horizon + 40 + r2 * 26;
        const hz = 0.45;
        if (r < 0.42) return <CoconutPalm key={k} x={x} y={y} h={150 + r2 * 80} seed={k * 7 + seed} haze={hz} kind={r < 0.12 ? 'toddy' : 'coconut'} />;
        if (r < 0.62) return <BambooClump key={k} x={x} y={y} s={90 + r2 * 40} seed={k * 5} haze={hz} />;
        if (r < 0.78) return <Banyan key={k} x={x} y={y} size={200 + r2 * 60} seed={k * 3} haze={hz} />;
        return null;
      })}
      {/* power line along a field bund */}
      {(() => {
        const tips = poles.map(({x}) => ({x, t: poleTips(x, poleY, poleH)}));
        return (
          <g>
            {tips.slice(0, -1).map((p, i) =>
              [0, 1, 2].map((w) => <Wire key={`${i}-${w}`} a={p.t[w]} b={tips[i + 1].t[w]} sag={14} opacity={0.4} w={1.2} />),
            )}
            {poles.map(({k, x}) => (
              <PowerPole key={k} x={x} y={poleY} h={poleH} haze={0.3} />
            ))}
          </g>
        );
      })()}
    </g>
  );
};

/**
 * Ground-texture scatter for side-scroll sets with TRUE per-row parallax: an item on the ground
 * row y moves at scroll * k, k = (y - horizon) / (refY - horizon) (refY = the 1:1 lane line).
 * Returns screen positions; `k` doubles as the item's scale relative to the lane line.
 */
export const rowScatter = (scroll: number, horizon: number, refY: number, n: number, seed: number, y0: number, y1: number, period: number) => {
  const out: {x: number; y: number; k: number; r: number; r2: number; key: string}[] = [];
  for (let j = 0; j < n; j++) {
    const y = y0 + rnd(seed + j * 3.3) ** 0.9 * (y1 - y0);
    const k = (y - horizon) / (refY - horizon);
    scatter(scroll * k, 1, period, seed + j * 11.7, 160).forEach((it) => {
      out.push({x: it.x, y: y + (it.r3 - 0.5) * 6 * k, k, r: it.r, r2: it.r2, key: `${j}-${it.k}`});
    });
  }
  return out;
};

/** Small stone with a contact shadow (px), lit from the upper right. */
export const Stone: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <g>
    <ellipse cx={f1(x - r * 0.4)} cy={f1(y + r * 0.35)} rx={f1(r * 1.7)} ry={f1(r * 0.45)} fill={P3.shadow} opacity={0.2} />
    <ellipse cx={f1(x)} cy={f1(y)} rx={f1(r * 1.3)} ry={f1(r * 0.8)} fill="#B9A68C" />
    <ellipse cx={f1(x + r * 0.3)} cy={f1(y - r * 0.25)} rx={f1(r * 0.7)} ry={f1(r * 0.4)} fill="#DCCDB6" />
  </g>
);

/**
 * Harvested paddy (golden stubble) in the lower foreground of a side-scroll set: rows parallel to
 * the riding line between y0..y1, each row a band of short stubble ticks moving with true
 * per-row parallax (k = (y - horizon) / (refY - horizon)). One path per row (cheap).
 */
export const StubbleField: React.FC<{scroll: number; horizon: number; refY: number; y0: number; y1: number; rows?: number; seed?: number}> = ({
  scroll, horizon, refY, y0, y1, rows = 14, seed = 0,
}) => {
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    const t = r / rows;
    const y = y0 + (y1 - y0) * (t * 0.5 + 0.5 * t * t);
    const k = (y - horizon) / (refY - horizon);
    const gap = 24 * k;
    const off = scroll * k + rnd(seed + r * 3.1) * gap;
    const n0 = Math.floor((off - 60) / gap);
    const n1 = Math.ceil((off + W + 60) / gap);
    const dark: string[] = [];
    const lit: string[] = [];
    const weeds: string[] = [];
    for (let n = n0; n <= n1; n++) {
      const sd = seed + n * 1.7 + r * 13.3;
      if (rnd(sd * 0.73) < 0.3) continue;
      const x = n * gap - off + hash(sd * 2.1) * gap * 0.35;
      const yy = y + hash(sd * 3.7) * 2 * k;
      const h = (4 + 5 * rnd(sd)) * k;
      const blades = 3 + Math.floor(rnd(sd * 5.5) * 3);
      for (let b = 0; b < blades; b++) {
        const dx = (b - (blades - 1) / 2) * 1.6 * k;
        const lean = (b - (blades - 1) / 2) * 0.9 * k + hash(sd + b) * 0.8 * k;
        const hh = h * (0.7 + 0.3 * rnd(sd + b * 2.3));
        const d = `M ${f1(x + dx - 0.7 * k)} ${f1(yy)} L ${f1(x + dx + lean)} ${f1(yy - hh)} L ${f1(x + dx + 0.7 * k)} ${f1(yy)} Z`;
        (b >= blades / 2 ? lit : dark).push(d);
      }
      if (rnd(sd * 9.1) > 0.9) {
        const wh = (7 + 5 * rnd(sd * 4.4)) * k;
        weeds.push(`M ${f1(x + gap * 0.4 - 1.2 * k)} ${f1(yy)} Q ${f1(x + gap * 0.4 - 3 * k)} ${f1(yy - wh * 0.6)} ${f1(x + gap * 0.4 - 4 * k)} ${f1(yy - wh)} Q ${f1(x + gap * 0.4)} ${f1(yy - wh * 0.4)} ${f1(x + gap * 0.4 + 3.5 * k)} ${f1(yy - wh * 0.9)} Q ${f1(x + gap * 0.4 + 1 * k)} ${f1(yy - wh * 0.3)} ${f1(x + gap * 0.4 + 1.2 * k)} ${f1(yy)} Z`);
      }
    }
    out.push(<rect key={`s${r}`} x={-20} y={f1(y - 0.5 * k)} width={W + 40} height={f1(3 * k)} fill="#8A7438" opacity={0.16} />);
    out.push(<path key={`d${r}`} d={dark.join(' ')} fill="#A48A44" />);
    out.push(<path key={`l${r}`} d={lit.join(' ')} fill="#D9C27A" />);
    if (weeds.length) out.push(<path key={`w${r}`} d={weeds.join(' ')} fill="#7FA84A" />);
  }
  return <g>{out}</g>;
};
