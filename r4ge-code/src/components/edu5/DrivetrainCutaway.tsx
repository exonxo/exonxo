import React from 'react';
import {BIKE, Motorcycle} from '../moto';
import {Wheel} from '../moto/Wheel';
import {Place} from '../../episodes/ep03b/scenes/common';
import {C4, T} from '../edu4/kit';
import {BLUE} from './instruments';

/**
 * Schematic cutaway of a conventional four-stroke single, clutch, gearbox and chain (frame px).
 * The bike faces right. Rotation never reverses: only the torque-flow chevrons change direction.
 */
export const DT = {wheel: [226, 1000] as const, R: 232, crank: [812, 968] as const, clutch: [640, 1000] as const, box: [486, 1000] as const, cylTop: 588, body: [560, 640] as const};

const gearPath = (r: number, n: number, d: number) => {
  let p = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI;
    const w = (2 * Math.PI) / n;
    const q = [[r - d, a], [r, a + w * 0.18], [r, a + w * 0.45], [r - d, a + w * 0.62]] as const;
    q.forEach(([rr, aa], j) => { p += `${i + j ? 'L' : 'M'} ${(rr * Math.cos(aa)).toFixed(1)} ${(rr * Math.sin(aa)).toFixed(1)} `; });
  }
  return p + 'Z';
};
export const Gear: React.FC<{x: number; y: number; r: number; a: number; fill: string; n?: number}> = ({x, y, r, a, fill, n = Math.max(8, Math.round(r / 4.4))}) => (
  <g transform={`translate(${x} ${y}) rotate(${a.toFixed(2)})`}>
    <path d={gearPath(r, n, Math.min(13, r * 0.18))} fill={fill} stroke={C4.ink} strokeWidth={5} strokeLinejoin="round" />
    {[0, 90, 180, 270].map((q) => <circle key={q} cx={r * 0.5 * Math.cos((q * Math.PI) / 180)} cy={r * 0.5 * Math.sin((q * Math.PI) / 180)} r={r * 0.13} fill={C4.ink} opacity={0.55} />)}
    <circle r={r * 0.2} fill="#F1EDE4" stroke={C4.ink} strokeWidth={4} />
  </g>
);

/** Intake tube + butterfly valve + air streaks. open 0..1 */
export const ThrottleBodyAnimation: React.FC<{open: number; air: number}> = ({open, air}) => {
  const [bx, by] = DT.body;
  return (
    <g>
      <path d={`M ${bx - 150} ${by - 44} H 742 V ${by + 44} H ${bx - 150} Z`} fill="#DCE9F7" stroke={C4.ink} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M ${bx - 150} ${by - 44} l -34 -22 v 132 l 34 -22`} fill="#C9CDD3" stroke={C4.ink} strokeWidth={7} strokeLinejoin="round" />
      {[-26, -9, 9, 26].map((dy, i) => {
        const after = open > 0.3 || i === 0 || i === 3; // when closed only a little air slips past the edges
        return (
          <g key={dy} stroke={BLUE} strokeWidth={7} strokeLinecap="round" fill="none" opacity={0.95}>
            <path d={`M ${bx - 142} ${by + dy} H ${bx - 28}`} strokeDasharray="26 22" strokeDashoffset={-air * (0.8 + 0.1 * i)} />
            {after ? <path d={`M ${bx + 30} ${by + dy * (open > 0.3 ? 1 : 1.25)} H 734`} strokeDasharray={open > 0.3 ? '26 22' : '7 44'} strokeWidth={open > 0.3 ? 7 : 4} strokeDashoffset={-air} /> : null}
          </g>
        );
      })}
      <g transform={`translate(${bx} ${by}) rotate(${(82 - 78 * open).toFixed(1)})`}>
        <rect x={-42} y={-6} width={84} height={12} rx={6} fill={open < 0.3 ? C4.red : C4.good} stroke={C4.ink} strokeWidth={4} />
      </g>
      <circle cx={bx} cy={by} r={8} fill={C4.ink} />
    </g>
  );
};

/** Cylinder, piston, rod and crank. a = crank angle (deg). */
export const PistonAndCrankshaft: React.FC<{a: number; fire: number; vacuum: number}> = ({a, fire, vacuum}) => {
  const [cx, cy] = DT.crank;
  const q = (a * Math.PI) / 180;
  const rr = 58;
  const L = 196;
  const px = cx + rr * Math.sin(q);
  const py = cy - rr * Math.cos(q);
  const pinY = py - Math.sqrt(L * L - (px - cx) ** 2);
  const top = DT.cylTop;
  const phase = ((a % 720) + 720) % 720;
  const power = phase < 150 ? 1 - phase / 150 : 0;
  return (
    <g>
      <circle cx={cx} cy={cy} r={112} fill="#E4DFD3" stroke={C4.ink} strokeWidth={7} />
      <path d={`M ${cx - 74} ${top} H ${cx + 74} V ${cy - 92} H ${cx - 74} Z`} fill="#FFFFFF" stroke={C4.ink} strokeWidth={7} />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${cx - 104} ${top + 26 + i * 36} h 28 M ${cx + 76} ${top + 26 + i * 36} h 28`} stroke={C4.ink} strokeWidth={9} strokeLinecap="round" />)}
      {power * fire > 0.02 ? <rect x={cx - 68} y={top + 6} width={136} height={Math.max(8, pinY - 40 - top)} fill="#FF9A2E" opacity={0.85 * power * fire} /> : null}
      {vacuum > 0.02 ? <rect x={cx - 68} y={top + 6} width={136} height={Math.max(8, pinY - 40 - top)} fill={BLUE} opacity={0.28 * vacuum} /> : null}
      <path d={`M ${cx - 90} ${top - 44} H ${cx + 90} V ${top + 4} H ${cx - 90} Z`} fill="#9AA0A8" stroke={C4.ink} strokeWidth={7} strokeLinejoin="round" />
      <rect x={cx - 8} y={top - 74} width={16} height={86} rx={4} fill="#F1EDE4" stroke={C4.ink} strokeWidth={4} />
      <g transform={`translate(${cx} ${cy}) rotate(${a.toFixed(2)})`}>
        <path d="M -40 14 A 92 92 0 0 0 40 14 L 20 -66 H -20 Z" fill="#6A6E76" stroke={C4.ink} strokeWidth={6} strokeLinejoin="round" transform="scale(1.04)" />
      </g>
      <path d={`M ${cx} ${pinY} L ${px} ${py}`} stroke={C4.ink} strokeWidth={32} strokeLinecap="round" />
      <path d={`M ${cx} ${pinY} L ${px} ${py}`} stroke="#B9BEC5" strokeWidth={20} strokeLinecap="round" />
      <rect x={cx - 66} y={pinY - 40} width={132} height={74} rx={10} fill="#C9CDD3" stroke={C4.ink} strokeWidth={6} />
      <path d={`M ${cx - 62} ${pinY - 24} h 124 M ${cx - 62} ${pinY - 11} h 124`} stroke={C4.ink} strokeWidth={4} />
      <circle cx={cx} cy={pinY + 8} r={9} fill={C4.ink} />
      <circle cx={px} cy={py} r={14} fill={C4.red} stroke={C4.ink} strokeWidth={5} />
      <circle cx={cx} cy={cy} r={17} fill="#F1EDE4" stroke={C4.ink} strokeWidth={5} />
    </g>
  );
};

/** Chevrons moving along the torque path. dir +1 engine→wheel, −1 wheel→engine. */
export const TransmissionTorqueFlow: React.FC<{phase: number; dir: 1 | -1; k: number; color: string; cut?: number}> = ({phase, dir, k, color, cut = 0}) => {
  if (k <= 0.01) return null;
  const pts: [number, number][] = [[DT.crank[0], DT.crank[1]], [DT.clutch[0], DT.clutch[1]], [DT.box[0], DT.box[1]], [DT.box[0] - 30, 946], [250, 906], [DT.wheel[0], DT.wheel[1]]];
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const len = seg.reduce((a, b) => a + b, 0);
  const n = 11;
  return (
    <g opacity={k}>
      {Array.from({length: n}, (_, i) => {
        const d = (((i / n) * len + phase * dir) % len + len) % len;
        let r = d;
        let j = 0;
        while (j < seg.length - 1 && r > seg[j]) { r -= seg[j]; j++; }
        const u = r / seg[j];
        const x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * u;
        const y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * u;
        const deg = (Math.atan2(pts[j + 1][1] - pts[j][1], pts[j + 1][0] - pts[j][0]) * 180) / Math.PI + (dir < 0 ? 180 : 0);
        return <path key={i} d="M -20 -24 L 8 0 L -20 24 L -2 24 L 26 0 L -2 -24 Z" transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(1)}) scale(${(1.25 * (1 - cut)).toFixed(2)})`} fill={color} stroke={C4.ink} strokeWidth={4} strokeLinejoin="round" />;
      })}
    </g>
  );
};

const Tag: React.FC<{x: number; y: number; t: string; to?: [number, number]; rc: string; hot?: string}> = ({x, y, t, to, rc, hot}) => {
  const w = t.length * 19.5 + 26;
  return (
    <g>
      {to ? <path d={`M ${x} ${y} L ${to[0]} ${to[1]}`} stroke={C4.ink} strokeWidth={4} /> : null}
      <rect x={x - w / 2} y={y - 22} width={w} height={44} rx={9} fill={hot ?? '#FFFFFF'} stroke={C4.ink} strokeWidth={4} />
      <T x={x} y={y + 10} t={t} size={28} rc={rc} maxW={w - 18} />
    </g>
  );
};

/** The complete cutaway. Angles are cumulative degrees; clutch 0 engaged .. 1 disengaged. */
export const EngineCutaway: React.FC<{f: number; crankA: number; wheelA: number; open: number; air: number; clutch: number; fire: number; vacuum: number; flow: {dir: 1 | -1; k: number; phase: number}; labels?: number; ghost?: number; friction?: number; pump?: number}> = ({f, crankA, wheelA, open, air, clutch, fire, vacuum, flow, labels = 1, ghost = 0.12, friction = 0, pump = 0}) => {
  const [wx, wy] = DT.wheel;
  const [bx, by] = DT.box;
  const [lx, ly] = DT.clutch;
  const inA = clutch > 0.5 ? wheelA * 2.6 : crankA * 0.62; // clutch output follows the wheel when released
  return (
    <g>
      <g opacity={ghost}><Place x={wx} y={1236} s={DT.R / BIKE.ronin.rearR}><Motorcycle variant="ronin" frame={f} speed={0} headlight={false} /></Place></g>
      <g transform={`translate(${wx} ${wy}) scale(${DT.R / 30.7})`}><Wheel cx={0} cy={0} r={30.7} rimR={21.6} style="split5" spin={wheelA} tread="dual" rimColor="#4A4E55" spokeColor="#6A6E76" discR={11} discColor="#B9BEC5" caliperAngle={200} caliperColor="#33363B" /></g>
      {/* chain and sprockets */}
      <path d={`M ${wx + 6} ${wy - 92} L ${bx - 4} ${by - 46} M ${wx + 6} ${wy + 92} L ${bx - 4} ${by + 46}`} stroke={C4.ink} strokeWidth={17} />
      <path d={`M ${wx + 6} ${wy - 92} L ${bx - 4} ${by - 46} M ${wx + 6} ${wy + 92} L ${bx - 4} ${by + 46}`} stroke="#C9CDD3" strokeWidth={9} strokeDasharray="12 9" strokeDashoffset={-wheelA * 1.6} />
      <Gear x={wx} y={wy} r={92} a={wheelA} fill="#C9CDD3" n={30} />
      {/* gearbox + clutch housing */}
      <path d={`M ${bx - 74} ${by - 96} H ${lx + 40} Q ${lx + 104} ${by - 96} ${lx + 104} ${by} Q ${lx + 104} ${by + 104} ${lx + 30} ${by + 104} H ${bx - 74} Q ${bx - 98} ${by + 104} ${bx - 98} ${by + 70} V ${by - 66} Q ${bx - 98} ${by - 96} ${bx - 74} ${by - 96} Z`} fill="#E4DFD3" stroke={C4.ink} strokeWidth={7} />
      <Gear x={bx} y={by} r={66} a={wheelA * 2.6} fill={BLUE} />
      <Gear x={bx} y={by} r={42} a={wheelA * 2.6} fill="#C9CDD3" n={11} />
      <PistonAndCrankshaft a={crankA} fire={fire} vacuum={vacuum} />
      <ThrottleBodyAnimation open={open} air={air} />
      {/* clutch: outer basket follows the engine, inner hub follows the gearbox */}
      <Gear x={lx} y={ly} r={84 + 4 * clutch} a={-crankA * 0.62} fill={C4.amber} />
      <circle cx={lx} cy={ly} r={60} fill={clutch > 0.4 ? C4.paper : '#8E6A10'} stroke={C4.ink} strokeWidth={4} />
      <Gear x={lx} y={ly} r={56 - 12 * clutch} a={-inA} fill={BLUE} />
      <TransmissionTorqueFlow phase={flow.phase} dir={flow.dir} k={flow.k} color={flow.dir > 0 ? C4.good : C4.red} />
      {labels > 0.01 ? (
        <g opacity={labels}>
          <Tag x={478} y={536} t="THROTTLE BODY" to={[540, 600]} rc="dt-1" />
          <Tag x={984} y={700} t="PISTON" to={[874, 742]} rc="dt-2" />
          <Tag x={958} y={1140} t="CRANKSHAFT" to={[850, 1030]} rc="dt-3" />
          <Tag x={686} y={1148} t="CLUTCH" to={[650, 1070]} rc="dt-4" hot={clutch > 0.5 ? C4.amber : undefined} />
          <Tag x={510} y={1148} t="GEARBOX" to={[490, 1062]} rc="dt-5" />
          <Tag x={376} y={850} t="CHAIN" to={[376, 922]} rc="dt-6" />
          {flow.k > 0.3 ? <T x={724} y={1216} t="ARROWS = TORQUE DIRECTION" size={27} rc="dt-8" /> : null}
          <Tag x={190} y={714} t="REAR WHEEL" to={[190, 790]} rc="dt-7" />
        </g>
      ) : null}
      {pump > 0.02 ? <g opacity={Math.min(1, pump)}><T x={300} y={436} t="RESTRICTED AIR" size={40} anchor="start" fill={C4.red} rc="dt-p1" /><T x={300} y={478} t="ENGINE PULLS AGAINST A VACUUM" size={26} anchor="start" rc="dt-p2" /></g> : null}
      {friction > 0.02 ? <g opacity={Math.min(1, friction)}><path d={`M ${DT.crank[0] - 70} 700 v 130 M ${DT.crank[0] + 70} 700 v 130`} stroke={C4.red} strokeWidth={11} strokeDasharray="16 10" /><Tag x={968} y={812} t="FRICTION" to={[884, 792]} rc="dt-f" hot={C4.amber} /></g> : null}
    </g>
  );
};
