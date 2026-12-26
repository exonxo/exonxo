import React from 'react';
import {BIKE, Motorcycle, MotoRider} from '../../../components/moto';
import {Wheel} from '../../../components/moto/Wheel';
import {C4, Pill, Stage, T} from '../../../components/edu4/kit';
import {ClutchLeverCloseup} from '../../../components/edu4/Closeups';
import {DT, Gear, PistonAndCrankshaft} from '../../../components/edu5/DrivetrainCutaway';
import {Inset} from '../../ep03b/scenes/b_insets';
import {EASE, ramp} from '../../../lib/anim';
import {CLUTCH_BLUE, MythHead, Note, VerdictBand} from '../kit';
import {LOOK, Place, useSF, w, type Cue} from './common';

/**
 * Ep11 scene 2, MYTH 01: "Pulling the clutch makes the bike accelerate."
 *   A  0..124    a see-through drivetrain. Throttle closed, in gear: the rear wheel drives the engine (amber arrows).
 *                On "CLUTCH" the lever is pulled, the plates part (the gap is light blue), the arrows stop at the
 *                clutch, the crank settles to idle. Every shaft keeps turning the same way.
 *   B  128..340  two coasting lanes, no brakes: in gear (slows sooner) and clutch in on a level road (slows more
 *                gradually). Both needles fall. The answer band comes in on "TWO DIFFERENT THINGS".
 *   C  340..525  a third lane, clutch in on a downhill road: its needle creeps up. Gravity, not the clutch.
 * The lanes show DIRECTION only (slower, more gradual, faster). There are no figures on them, on purpose.
 */
const S = 'clutch' as const;
const AT = {
  pull: w(S, 'c02_disconnect', 'CLUTCH'), // the lever is pulled
  level: w(S, 'c02_disconnect', 'ON'), // "On level ground…": the drivetrain makes way for the lanes
  two: w(S, 'c02_disconnect', 'TWO'), // "…two different things": the claim is struck, the answer comes in
  down: w(S, 'c03_downhill', 'DOWNHILL'),
  gravity: w(S, 'c03_downhill', 'GRAVITY'),
};
const DT_OUT = AT.level + 4; // the drivetrain starts to leave (its last label has had its reading time by then)
const LANES_IN = AT.level + 14;

export const CUES_CLUTCH: Cue[] = [
  {at: 2, kind: 'tick'}, // THROTTLE CLOSED: ENGINE BRAKING
  {at: AT.pull - 2, kind: 'clutch'},
  {at: AT.pull + 6, kind: 'rpm_drop'},
  {at: AT.pull + 10, kind: 'tick'}, // CLUTCH IN: ENGINE DISCONNECTED
  {at: DT_OUT, kind: 'whoosh'},
  {at: LANES_IN + 2, kind: 'roll'},
  {at: AT.two, kind: 'strike'},
  {at: AT.two + 5, kind: 'bass'},
  {at: AT.down - 4, kind: 'whoosh'},
  {at: AT.gravity + 2, kind: 'tick'},
];

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/* ------------------------------------------------------------------ A: the drivetrain ------------------------------------------------------------------ */

const STEEL = '#C9CDD3';
const STEEL_D = '#7E848C';
/** deg per frame. Kept low so that no toothed part moves more than a third of a tooth per frame (no strobing: nothing may LOOK as if it reverses). */
const wheelRate = (f: number) => 2.5 - 0.0045 * Math.min(f, AT.pull + 4) - 0.0006 * Math.max(0, f - AT.pull - 4); // engine braking slows the wheel; after the clutch it slows less
const HUB = 2.6; // gearbox and clutch hub turn 2.6 x the wheel
const BASKET = 0.62; // clutch basket turns 0.62 x the crank
const IDLE = 4.2; // crank at idle, deg per frame
const crankRate = (f: number) => lerp((HUB * wheelRate(f)) / BASKET, IDLE, ramp(f, AT.pull + 4, AT.pull + 40, EASE.inOut)); // locked to the wheel, then settles to idle
/** cumulative angles at frame f (summed, so a change of speed can never turn anything backwards) */
const angles = (f: number) => {
  let wheel = 0;
  let crank = 0;
  for (let i = 0; i < f; i++) { wheel += wheelRate(i); crank += crankRate(i); }
  return {wheel, crank};
};

const CHEV = 'M -20 -24 L 8 0 L -20 24 L -2 24 L 26 0 L -2 -24 Z';
/** Amber chevrons from the rear wheel, along the chain and through the gearbox, towards the engine. `cut` 0..1: they stop at the clutch. */
const EngineBrakingFlow: React.FC<{phase: number; cut: number; k: number}> = ({phase, cut, k}) => {
  if (k <= 0.01) return null;
  const pts: [number, number][] = [[DT.wheel[0], DT.wheel[1]], [238, 908], [476, 954], [DT.box[0], DT.box[1]], [DT.clutch[0], DT.clutch[1]], [DT.crank[0], DT.crank[1]]];
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  const len = seg.reduce((a, b) => a + b, 0);
  const toClutch = len - seg[seg.length - 1];
  const n = 12;
  return (
    <g opacity={k}>
      {Array.from({length: n}, (_, i) => {
        const d = ((((i / n) * len + phase) % len) + len) % len;
        let r = d;
        let j = 0;
        while (j < seg.length - 1 && r > seg[j]) { r -= seg[j]; j++; }
        const u = r / seg[j];
        const x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * u;
        const y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * u;
        const deg = (Math.atan2(pts[j + 1][1] - pts[j][1], pts[j + 1][0] - pts[j][0]) * 180) / Math.PI;
        const edge = Math.min(1, d / 40, (len - d) / 40); // born at the wheel, absorbed at the crank
        const past = d > toClutch - 34 ? 1 - cut : 1; // beyond the parted plates there is nothing to carry
        const s = 0.86 * edge * past;
        return s <= 0.03 ? null : <path key={i} d={CHEV} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(1)}) scale(${s.toFixed(3)})`} fill={C4.amber} stroke={C4.ink} strokeWidth={4.5} strokeLinejoin="round" />;
      })}
    </g>
  );
};

/** The cutaway in DrivetrainCutaway's own coordinates (bike faces right). `clutch` 0 engaged .. 1 pulled. */
const Drivetrain: React.FC<{f: number; clutch: number}> = ({f, clutch}) => {
  const [wx, wy] = DT.wheel;
  const [bx, by] = DT.box;
  const [lx, ly] = DT.clutch;
  const a = angles(f);
  const hubA = a.wheel * HUB;
  return (
    <g>
      <g opacity={0.1}><Place x={wx} y={1236} s={DT.R / BIKE.ronin.rearR}><Motorcycle variant="ronin" frame={0} speed={0} headlight={false} shadow={false} /></Place></g>
      <g transform={`translate(${wx} ${wy}) scale(${DT.R / 30.7})`}><Wheel cx={0} cy={0} r={30.7} rimR={21.6} style="split5" spin={a.wheel} tread="dual" rimColor="#4A4E55" spokeColor="#6A6E76" discR={11} discColor="#B9BEC5" caliperAngle={200} caliperColor="#33363B" /></g>
      {/* chain and sprockets */}
      <path d={`M ${wx + 6} ${wy - 92} L ${bx - 4} ${by - 46} M ${wx + 6} ${wy + 92} L ${bx - 4} ${by + 46}`} stroke={C4.ink} strokeWidth={17} />
      <path d={`M ${wx + 6} ${wy - 92} L ${bx - 4} ${by - 46}`} stroke={STEEL} strokeWidth={9} strokeDasharray="12 9" strokeDashoffset={-a.wheel * 1.6} />
      <path d={`M ${wx + 6} ${wy + 92} L ${bx - 4} ${by + 46}`} stroke={STEEL} strokeWidth={9} strokeDasharray="12 9" strokeDashoffset={a.wheel * 1.6} />
      <Gear x={wx} y={wy} r={92} a={a.wheel} fill={STEEL} n={30} />
      {/* gearbox and clutch housing */}
      <path d={`M ${bx - 74} ${by - 96} H ${lx + 40} Q ${lx + 104} ${by - 96} ${lx + 104} ${by} Q ${lx + 104} ${by + 104} ${lx + 30} ${by + 104} H ${bx - 74} Q ${bx - 98} ${by + 104} ${bx - 98} ${by + 70} V ${by - 66} Q ${bx - 98} ${by - 96} ${bx - 74} ${by - 96} Z`} fill="#E4DFD3" stroke={C4.ink} strokeWidth={7} />
      <Gear x={bx} y={by} r={66} a={hubA} fill="#AEB4BC" n={15} />
      <Gear x={bx} y={by} r={42} a={hubA} fill={STEEL} n={11} />
      <PistonAndCrankshaft a={a.crank} fire={0} vacuum={0} />
      {/* clutch: the outer basket turns with the engine, the inner hub with the gearbox; pulled, a light-blue gap opens between them */}
      <Gear x={lx} y={ly} r={86} a={-a.crank * BASKET} fill={STEEL_D} n={16} />
      <circle cx={lx} cy={ly} r={64} fill="#4A4E55" stroke={C4.ink} strokeWidth={4} />
      {clutch > 0.01 ? <circle cx={lx} cy={ly} r={62} fill={CLUTCH_BLUE} opacity={clutch} /> : null}
      <Gear x={lx} y={ly} r={58 - 12 * clutch} a={-hubA} fill={STEEL} n={10} />
      <EngineBrakingFlow phase={f * 4} cut={clutch} k={ramp(f, 2, 10)} />
    </g>
  );
};

/** Horizontal marks that roll over a turning part seen edge-on (they only ever travel one way). */
const Roll: React.FC<{x0: number; x1: number; R: number; a: number; y0: number; y1: number; n?: number}> = ({x0, x1, R, a, y0, y1, n = 8}) => (
  <g>
    {Array.from({length: n}, (_, j) => {
      const q = ((a + (j * 360) / n) * Math.PI) / 180;
      const yy = -R * Math.cos(q);
      if (Math.sin(q) <= 0.08 || yy < y0 + 3 || yy > y1 - 3) return null;
      return <path key={j} d={`M ${x0 + 4} ${yy.toFixed(1)} H ${x1 - 4}`} stroke={C4.ink} strokeWidth={1.5 + 3 * Math.sin(q)} opacity={0.6} />;
    })}
  </g>
);

/**
 * The clutch pack cut open and seen edge-on. Left: the shaft to the gearbox (and the wheel) with its plates.
 * Right: the basket, turned by the engine, with its plates. `gap` 0: pressed together, they turn as one.
 * `gap` 1: the plates stand apart (light blue between them) and each side turns at its own speed, the same way.
 */
const ClutchPack: React.FC<{x: number; y: number; gap: number; aHub: number; aBasket: number; flow: number; k: number}> = ({x, y, gap, aHub, aBasket, flow, k}) => {
  if (k <= 0.01) return null;
  const pitch = 25 + 13 * gap;
  const px = (i: number) => (i - 2) * pitch - 6; // five plates: basket, hub, basket, hub, basket
  const W = 21;
  const E_COL = '#5A5E66';
  const G_COL = '#DADDE1';
  const x0 = px(0) - W / 2;
  const x4 = px(4) + W / 2;
  return (
    <g opacity={k} transform={`translate(${x} ${y + (1 - k) * 16}) scale(1.1)`}>
      <rect x={-165} y={-110} width={330} height={220} rx={16} fill="#FFFFFF" stroke={C4.ink} strokeWidth={5} />
      <g transform="translate(0 -4)">
        {/* the gap */}
        {gap > 0.02 ? [0, 1, 2, 3].map((i) => <rect key={i} x={px(i) + W / 2} y={-58} width={pitch - W} height={116} fill={CLUTCH_BLUE} opacity={Math.min(1, gap * 1.4)} />) : null}
        {/* basket (engine side): right shaft, end wall, top and bottom bars, plates hanging inwards */}
        <rect x={x4 + 16} y={-13} width={150 - x4 - 16} height={26} fill={E_COL} stroke={C4.ink} strokeWidth={4} />
        <Roll x0={x4 + 16} x1={150} R={13} a={aBasket} y0={-13} y1={13} n={3} />
        <path d={`M ${x0 - 8} -74 H ${x4 + 26} V 74 H ${x0 - 8} V 62 H ${x4 + 12} V -62 H ${x0 - 8} Z`} fill={E_COL} stroke={C4.ink} strokeWidth={4} strokeLinejoin="round" />
        {[0, 2, 4].map((i) => (
          <g key={i}>
            <rect x={px(i) - W / 2} y={-64} width={W} height={42} rx={3} fill={E_COL} stroke={C4.ink} strokeWidth={4} />
            <rect x={px(i) - W / 2} y={22} width={W} height={42} rx={3} fill={E_COL} stroke={C4.ink} strokeWidth={4} />
            <Roll x0={px(i) - W / 2} x1={px(i) + W / 2} R={64} a={aBasket} y0={-64} y1={-22} n={10} />
            <Roll x0={px(i) - W / 2} x1={px(i) + W / 2} R={64} a={aBasket} y0={22} y1={64} n={10} />
          </g>
        ))}
        {/* hub (gearbox side): left shaft right through the pack, plates standing outwards */}
        {[1, 3].map((i) => (
          <g key={i}>
            <rect x={px(i) - W / 2} y={-54} width={W} height={108} rx={3} fill={G_COL} stroke={C4.ink} strokeWidth={4} />
            <Roll x0={px(i) - W / 2} x1={px(i) + W / 2} R={54} a={aHub} y0={-54} y1={54} n={10} />
          </g>
        ))}
        <rect x={-150} y={-13} width={x4 - 4 + 150} height={26} fill={G_COL} stroke={C4.ink} strokeWidth={4} />
        <Roll x0={-150} x1={x4 - 4} R={13} a={aHub} y0={-13} y1={13} n={3} />
        {/* engine braking arrives from the wheel side; with the plates apart it has nowhere to go */}
        {Array.from({length: 6}, (_, i) => {
          const d = (((i * 50 + flow) % 300) + 300) % 300;
          const xx = -150 + d;
          const s = 0.42 * Math.min(1, d / 24, (300 - d) / 24) * (xx > x0 - 20 ? 1 - gap : 1);
          return s <= 0.02 ? null : <path key={i} d={CHEV} transform={`translate(${xx.toFixed(1)} 0) scale(${s.toFixed(3)})`} fill={C4.amber} stroke={C4.ink} strokeWidth={6} strokeLinejoin="round" />;
        })}
      </g>
      <T x={-152} y={98} t="WHEEL" size={26} anchor="start" rc="cl-pack-w" />
      <T x={152} y={98} t="ENGINE" size={26} anchor="end" rc="cl-pack-e" />
      <rect x={-132} y={-132} width={264} height={44} rx={9} fill="#FFFFFF" stroke={C4.ink} strokeWidth={4} />
      <T x={0} y={-100} t="CLUTCH PLATES" size={28} rc="cl-pack-t" />
    </g>
  );
};

/** drivetrain coordinates -> frame px (0.9 scale, the wheel still stands on the road at y 1236) */
const DX = 100;
const DS = 0.9;
const toFrame = (x: number, y: number): [number, number] => [x * DS + DX, (y - 1232) * DS + 1232];
const PACK: [number, number] = [492, 710];

const DrivetrainPhase: React.FC<{f: number}> = ({f}) => {
  const out = ramp(f, DT_OUT, DT_OUT + 10, EASE.in);
  if (out >= 0.995) return null;
  const clutch = ramp(f, AT.pull + 2, AT.pull + 14, EASE.inOut);
  const pull = ramp(f, AT.pull - 2, AT.pull + 10, EASE.inOut);
  const a = angles(f);
  const [cx, cy] = toFrame(DT.clutch[0] - 20, DT.clutch[1] - 70);
  const pk0 = ramp(f, 4, 12, EASE.out);
  return (
    <g opacity={1 - out}>
      <g transform={`translate(${DX} ${1232 * (1 - DS)}) scale(${DS})`}><Drivetrain f={f} clutch={clutch} /></g>
      {/* the clutch, enlarged */}
      <g opacity={pk0}>
        <path d={`M ${PACK[0] + 60} ${PACK[1] + 121} L ${cx} ${cy}`} stroke={C4.ink} strokeWidth={4} strokeDasharray="10 8" />
        <circle cx={cx} cy={cy} r={8} fill={C4.ink} />
      </g>
      <ClutchPack x={PACK[0]} y={PACK[1]} gap={clutch} aHub={a.wheel * HUB} aBasket={a.crank * BASKET} flow={f * 2.4} k={pk0} />
      {/* Episode 4's close-up of the left hand on the lever */}
      <Inset cx={187} cy={706} r={76} k={ramp(f, AT.pull - 10, AT.pull - 3, EASE.out)} gauge={pull} gaugeColor={CLUTCH_BLUE}>
        <ClutchLeverCloseup look={LOOK.CAPTAIN} reach={1} pull={pull} />
      </Inset>
      <Pill x={540} y={524} t="THROTTLE CLOSED: ENGINE BRAKING" size={34} bg={C4.amber} fg={C4.ink} rc="cl-eb" k={ramp(f, 0, 4, EASE.out) * (1 - ramp(f, AT.pull + 6, AT.pull + 10))} />
      <Pill x={540} y={524} t="CLUTCH IN: ENGINE DISCONNECTED" size={34} bg={CLUTCH_BLUE} fg={C4.ink} rc="cl-ci" k={ramp(f, AT.pull + 9, AT.pull + 17, EASE.out)} />
    </g>
  );
};

/* ------------------------------------------------------------------ B and C: the coasting lanes ------------------------------------------------------------------ */

const BS = 0.56; // px per cm: the same for every lane
const V0 = 78; // px per second at the start: the same for every lane
const X0 = 112; // where every bike starts (rear tyre's contact point)
const ROAD_L = 90;
const ROAD_LEN = 710;
const VMAX = 1.7;
/** speed (as a share of the starting speed) and distance covered (in starting-speed seconds), t seconds after the lane starts. Shapes only: no real figures behind them. */
const SIM = {
  gear: (t: number) => ({v: 0.14 + 0.86 * Math.exp(-t / 3.6), d: 0.14 * t + 0.86 * 3.6 * (1 - Math.exp(-t / 3.6))}),
  level: (t: number) => ({v: Math.exp(-t / 10), d: 10 * (1 - Math.exp(-t / 10))}),
  down: (t: number) => ({v: 1 + 0.07 * t, d: t + 0.035 * t * t}),
};

/** A speed dial with no numbers: a needle, a mark where it started, and the arc between the two. */
const Dial: React.FC<{cx: number; cy: number; r: number; v: number}> = ({cx, cy, r, v}) => {
  const ang = (x: number) => -120 + 240 * Math.max(0, Math.min(1, x / VMAX));
  const pt = (deg: number, rr: number): [number, number] => [rr * Math.sin((deg * Math.PI) / 180), -rr * Math.cos((deg * Math.PI) / 180)];
  const a0 = ang(1);
  const a1 = ang(v);
  const rising = a1 > a0 + 0.5;
  const [lo, hi] = a1 < a0 ? [a1, a0] : [a0, a1];
  const A = pt(lo, r - 11);
  const B = pt(hi, r - 11);
  const n = pt(a1, r - 16);
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r={r} fill="#FFFFFF" stroke={C4.ink} strokeWidth={5} />
      {Array.from({length: 9}, (_, i) => { const p = pt(-120 + i * 30, r - 5); const q = pt(-120 + i * 30, r - 13); return <path key={i} d={`M ${p[0].toFixed(1)} ${p[1].toFixed(1)} L ${q[0].toFixed(1)} ${q[1].toFixed(1)}`} stroke={C4.ink} strokeWidth={3} opacity={0.45} />; })}
      {hi - lo > 1 ? <path d={`M ${A[0].toFixed(1)} ${A[1].toFixed(1)} A ${r - 11} ${r - 11} 0 ${hi - lo > 180 ? 1 : 0} 1 ${B[0].toFixed(1)} ${B[1].toFixed(1)}`} fill="none" stroke={rising ? C4.amber : '#AEB4BC'} strokeWidth={10} /> : null}
      {/* where the needle started */}
      <path d="M 0 0 L -8 -13 L 8 -13 Z" transform={`rotate(${a0.toFixed(1)}) translate(0 ${-r - 2})`} fill={C4.ink} />
      <path d={`M 0 0 L ${n[0].toFixed(1)} ${n[1].toFixed(1)}`} stroke={C4.ink} strokeWidth={7} strokeLinecap="round" />
      <circle r={7} fill={C4.ink} />
    </g>
  );
};

/** One lane: a label, a road (level or sloped), the bike coasting along it, its dial. `y` = road height at the lane's left end. */
const Lane: React.FC<{y: number; k: number; label: string; rc: string; sim: {v: number; d: number}; slope?: number; labelX?: number; labelY?: number; dialY?: number}> = ({y, k, label, rc, sim, slope = 0, labelX = 72, labelY, dialY}) => {
  if (k <= 0.01) return null;
  const px = sim.d * V0; // along the road
  const vf = px / BS / (((30 * 100000) / 3600) / 30); // "frame" that makes MotoRider's wheels turn by exactly the distance covered
  return (
    <g opacity={k}>
      {slope ? <path d={`M ${ROAD_L} ${y} h ${ROAD_LEN - 10}`} stroke={C4.muted} strokeWidth={3} strokeDasharray="10 10" opacity={0.7} /> : null}
      <g transform={`translate(${ROAD_L} ${y}) rotate(${slope})`}>
        <rect x={0} y={0} width={ROAD_LEN} height={7} fill={C4.road} />
        <path d={`M 0 0 H ${ROAD_LEN}`} stroke={C4.ink} strokeWidth={5} strokeLinecap="round" />
        <Place x={X0 - ROAD_L + px} y={-2} s={BS}><MotoRider variant="ronin" look={LOOK.CAPTAIN} frame={vf} speed={30} headlight={false} /></Place>
      </g>
      <T x={labelX} y={labelY ?? y - 114} t={label} size={28} anchor="start" rc={rc} />
      <Dial cx={908} cy={dialY ?? y - 52} r={48} v={sim.v} />
    </g>
  );
};

const LanesPhase: React.FC<{f: number}> = ({f}) => {
  if (f < LANES_IN - 1) return null;
  const pack = ramp(f, AT.down - 6, AT.down + 8, EASE.inOut); // lanes A and B close up to make room for C
  const t = Math.max(0, f - LANES_IN - 2) / 30;
  const tc = Math.max(0, f - AT.down - 8) / 30;
  const SLOPE = 8.1;
  return (
    <g>
      <Lane y={lerp(692, 636, pack)} k={ramp(f, LANES_IN, LANES_IN + 10)} label="IN GEAR: ENGINE BRAKING" rc="cl-la" sim={SIM.gear(t)} />
      <Lane y={lerp(932, 790, pack)} k={ramp(f, LANES_IN + 6, LANES_IN + 16)} label="CLUTCH IN, LEVEL ROAD" rc="cl-lb" sim={SIM.level(t)} />
      <Lane y={914} k={ramp(f, AT.down + 2, AT.down + 12)} label="CLUTCH IN, DOWNHILL" rc="cl-lc" sim={SIM.down(tc)} slope={SLOPE} labelX={330} labelY={830} dialY={890} />
      <Note x={72} y={1005} anchor="start" size={26} tone="amber" t="GRAVITY, NOT THE CLUTCH" rc="cl-grav" k={ramp(f, AT.gravity, AT.gravity + 8)} />
      <Note x={540} y={1058} t="ILLUSTRATION · COASTING, NO BRAKES APPLIED" rc="cl-note" k={ramp(f, LANES_IN + 12, LANES_IN + 22)} />
      <VerdictBand f={f} at={AT.two + 4} left="REDUCED DECELERATION" right="ACCELERATION" y={1092} rc="cl-verdict" />
    </g>
  );
};

export const ClutchScene: React.FC = () => {
  const f = useSF();
  return (
    <Stage roadY={lerp(1236, 1330, ramp(f, DT_OUT, DT_OUT + 12, EASE.inOut))}>
      <DrivetrainPhase f={f} />
      <LanesPhase f={f} />
      <MythHead f={f} at={2} n="01" claim={['PULLING THE CLUTCH MAKES', 'THE BIKE ACCELERATE.']} strikeAt={AT.two} />
    </Stage>
  );
};
