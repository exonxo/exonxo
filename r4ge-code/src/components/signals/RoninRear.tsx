import React from 'react';
import {INK, LD, LW, RIM} from '../moto/ink';
import {Cam, P3, V, f2, hull, poly, ringZ, smoothClosed, wheelRing} from './cam';

/**
 * The Captain's TVS-Ronin-225-style roadster (FULL BLACK, low stock front fender) seen from behind
 * through a `Cam` (see cam.ts for world axes: cm, origin = rear-tyre contact patch, z forward).
 * Split into layers so the rider can be interleaved:
 *   RoninFar   – everything ahead of / below the rider (front wheel, fork, bar, mirrors, tank, engine, wheel)
 *   RoninNear  – rear end in front of the rider's seat (tail, tail lamp, plate hanger, blank plate, indicators)
 * No maker badges; the plate is deliberately blank.
 */
const RR = 30.7;
const FR = 29.3;
const WB = 136;

export const BLACK = '#1D1E21';
export const BLACK_SH = '#0A0A0B';
const SATIN = '#2B2D31';
const METAL = '#34373C';
const TYRE = '#1A1A1C';
const TYRE_SIDE = '#121214';
const ALLOY = '#24262A';
const HI = '#4A4D53'; // lifted black highlight
const AMBER_OFF = '#B9762A';
const TAIL_OFF = '#8E1712';
const TAIL_ON = '#FF2A1F';

const st = {stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/** projected convex volume */
export const Vol: React.FC<{c: Cam; pts: P3[]; fill: string; w?: number; o?: number}> = ({c, pts, fill, w = LW, o}) => (
  <path d={poly(hull(pts.map(c.p)))} fill={fill} {...st} strokeWidth={w} opacity={o} />
);
/** projected planar face */
export const Face: React.FC<{c: Cam; pts: P3[]; fill: string; w?: number; smooth?: boolean; o?: number}> = ({c, pts, fill, w = LD, smooth, o}) => {
  const q = pts.map(c.p);
  return <path d={smooth ? smoothClosed(q) : poly(q)} fill={fill} {...st} strokeWidth={w} opacity={o} />;
};
/** projected round tube between two 3D points */
export const Tube3: React.FC<{c: Cam; a: P3; b: P3; w: number; fill: string; line?: number}> = ({c, a, b, w, fill, line = LD}) => {
  const A = c.p(a);
  const B = c.p(b);
  return (
    <g>
      <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={INK} strokeWidth={w + line * 2} strokeLinecap="round" />
      <line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={fill} strokeWidth={w} strokeLinecap="round" />
    </g>
  );
};
export const Ln: React.FC<{c: Cam; pts: P3[]; col?: string; w?: number; o?: number}> = ({c, pts, col = INK, w = LD, o}) => (
  <path d={`M${pts.map((p) => f2(c.p(p))).join(' L')}`} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={o} />
);

/** Wheel (tyre + near sidewall + alloy) for axle at (0, −r, z). */
const Wheel: React.FC<{c: Cam; z: number; r: number; hw: number; rim: number}> = ({c, z, r, hw, rim}) => {
  const y = -r;
  const tread = [...wheelRing(-hw, y, z, r - 2.2), ...wheelRing(hw, y, z, r - 2.2), ...wheelRing(-hw * 0.62, y, z, r), ...wheelRing(hw * 0.62, y, z, r)];
  const near = wheelRing(-hw, y, z, r - 2.2, 48).map(c.p);
  const rimPts = wheelRing(-hw + 0.6, y, z, rim, 48).map(c.p);
  const hub = wheelRing(-hw - 0.4, y, z, 5.2, 24).map(c.p);
  const A = c.p([-hw - 1.2, y, z]);
  return (
    <g>
      <Vol c={c} pts={tread} fill={TYRE} />
      {/* soft lit band on the tread (key light upper right) */}
      <Ln c={c} pts={[[hw * 0.45, y - r * 0.55, z - r * 0.82], [hw * 0.5, y, z - r], [hw * 0.45, y + r * 0.55, z - r * 0.82]]} col="#2E2F33" w={1.6} />
      <path d={smoothClosed(near)} fill={TYRE_SIDE} {...st} strokeWidth={LD} />
      <path d={smoothClosed(rimPts)} fill={ALLOY} {...st} strokeWidth={LD} />
      <path d={smoothClosed(wheelRing(-hw + 0.7, y, z, rim - 2.2, 40).map(c.p))} fill="#141517" />
      <path d={smoothClosed(hub)} fill={METAL} {...st} strokeWidth={LD} />
      <circle cx={A[0]} cy={A[1]} r={1.1} fill="#8E9298" stroke={INK} strokeWidth={LD} />
    </g>
  );
};

export type RoninRearProps = {c: Cam; brake?: boolean; bob?: number};

/** Everything that sits farther from the viewer than the rider's back (draw BEFORE the rider). */
export const RoninFar: React.FC<RoninRearProps & {part: 'front' | 'mid' | 'rear'}> = ({c, part, bob = 0}) => {
  const B = (p: readonly number[]): P3 => [p[0], p[1] + bob, p[2]];
  if (part === 'front') {
    // front wheel, fork, fender, headlight bucket, handlebar, mirrors
    const fa: P3 = [0, -FR, WB];
    const forkTop = (x: number): P3 => B([x, -98, WB - 30]);
    const mirror = (s: number) => {
      const ctr: P3 = B([s * 33.5, -124.5, 88]);
      const glass = ringZ(ctr[0], ctr[1], ctr[2] - 0.6, 4.1, 4.1, 28).map(c.p);
      const shell = ringZ(ctr[0], ctr[1], ctr[2], 4.9, 4.9, 28).map(c.p);
      const g0 = c.p([ctr[0] - 1.6, ctr[1] - 2.4, ctr[2] - 0.6]);
      const g1 = c.p([ctr[0] + 2.2, ctr[1] + 1.2, ctr[2] - 0.6]);
      return (
        <g key={s}>
          <Tube3 c={c} a={B([s * 29, -107.5, 90])} b={B([s * 32.6, -120, 88.5])} w={1.3} fill={SATIN} />
          <path d={smoothClosed(shell)} fill={BLACK} {...st} strokeWidth={LW} />
          <path d={smoothClosed(glass)} fill="#59646F" {...st} strokeWidth={LD} />
          <path d={`M${f2(g0)} L${f2(g1)}`} stroke="#A9B4BE" strokeWidth={1.1} strokeLinecap="round" opacity={0.8} />
        </g>
      );
    };
    const fender: P3[] = [];
    for (let a = -150; a <= -40; a += 10) {
      const r = FR + 3.6; // low stock fender (matches the side-view default livery)
      for (const x of [-6.5, 6.5]) fender.push([x, fa[1] + r * Math.sin((a * Math.PI) / 180), fa[2] + r * Math.cos((a * Math.PI) / 180)]);
    }
    const bar: P3[] = [B([-38, -106.2, 91]), B([-24, -106.8, 90]), B([-8, -105.6, 87.6]), B([8, -105.6, 87.6]), B([24, -106.8, 90]), B([38, -106.2, 91])];
    return (
      <g>
        <Wheel c={c} z={WB} r={FR} hw={5.6} rim={21.6} />
        <Tube3 c={c} a={[8, -FR, WB]} b={forkTop(8)} w={5} fill="#141416" />
        <Vol c={c} pts={fender.map(B)} fill={BLACK} />
        <Tube3 c={c} a={[-8, -FR, WB]} b={forkTop(-8)} w={5.4} fill="#17181B" />
        {/* headlight bucket from behind */}
        <Vol c={c} pts={[...ringZ(0, -76, 146, 9.4, 9.4), ...ringZ(0, -76, 140, 7.8, 7.8)].map(B)} fill={BLACK} />
        {/* bar, risers, levers, grips */}
        <Tube3 c={c} a={B([0, -101, 94])} b={B([0, -105, 88])} w={4.4} fill={SATIN} />
        <path d={`M${bar.map((p) => f2(c.p(p))).join(' L')}`} fill="none" stroke={INK} strokeWidth={2.4 + LD * 2} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${bar.map((p) => f2(c.p(p))).join(' L')}`} fill="none" stroke={SATIN} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        {[-1, 1].map((s) => (
          <g key={s}>
            <Tube3 c={c} a={B([s * 29, -106.4, 90.6])} b={B([s * 38.6, -106.2, 91.1])} w={3.8} fill="#141416" />
            <Tube3 c={c} a={B([s * 21, -105.4, 95])} b={B([s * 35, -104.6, 98.5])} w={1.2} fill={HI} />
            <Vol c={c} pts={[B([s * 18.5, -108.4, 89]), B([s * 22.6, -108.4, 89]), B([s * 18.5, -103.6, 93]), B([s * 22.6, -103.6, 93])]} fill={SATIN} w={LD} />
          </g>
        ))}
        {mirror(1)}
        {mirror(-1)}
      </g>
    );
  }
  if (part === 'mid') {
    // tank, frame side, engine left side, side panel, right swingarm (behind the rear wheel)
    const tank: P3[] = [
      ...ringZ(0, -90, 60, 11.5, 7.5, 18),
      ...ringZ(0, -94, 72, 16.2, 10.4, 18),
      ...ringZ(0, -94.5, 86, 16.6, 10.6, 18),
      ...ringZ(0, -92, 101, 12.4, 9.6, 18),
    ].map(B);
    const cyl = (u: number, v: number): P3 => {
      // cylinder: base (z 83, y −50), axis tilted 20° forward; u along axis, v across
      const ax: [number, number] = [Math.sin(0.349), -Math.cos(0.349)];
      const pr: [number, number] = [Math.cos(0.349), Math.sin(0.349)];
      return B([-10.5, -50 + ax[1] * u + pr[1] * v, 83 + ax[0] * u + pr[0] * v]);
    };
    return (
      <g>
        <Tube3 c={c} a={[10, -RR, 1]} b={B([10, -44, 47])} w={5.6} fill={BLACK} />
        {/* engine: crankcase + cylinder (left face) */}
        <Face c={c} smooth w={LW} fill={METAL} pts={[[-13, -50, 57], [-13, -54, 70], [-13, -52, 90], [-13, -40, 100], [-13, -24, 96], [-13, -19.5, 80], [-13, -20, 63], [-13, -32, 54]].map(B)} />
        <Face c={c} w={LW} fill="#26282C" pts={[cyl(0, -8.5), cyl(30, -8.5), cyl(30, 8.5), cyl(0, 8.5)]} />
        {[6, 10, 14, 18, 22, 26].map((u) => (
          <Ln key={u} c={c} pts={[cyl(u, -9.6), cyl(u, 9.6)]} col="#6E737A" w={0.6} />
        ))}
        <Face c={c} smooth fill="#2C2E32" w={LD} pts={[[-14.2, -46, 58], [-14.2, -44, 68], [-14.2, -32, 69], [-14.2, -27, 60], [-14.2, -36, 55]].map(B)} />
        {/* frame downtube + backbone (left) */}
        <Tube3 c={c} a={B([-6, -86, 104])} b={B([-7, -48, 97])} w={3.2} fill={SATIN} />
        {/* tank (black gloss) + flank specular */}
        <Vol c={c} pts={tank} fill={BLACK} />
        <Ln c={c} pts={[[-14.4, -99.6, 66], [-15.8, -100.6, 78], [-15.6, -100.4, 92]].map(B)} col="#565A61" w={2.2} />
        <Ln c={c} pts={[[-14.8, -100.8, 70], [-16, -101.4, 80], [-15.8, -101.2, 88]].map(B)} col="#8A8F96" w={0.7} />
        {/* side panel under the seat */}
        <Face c={c} smooth fill={BLACK} w={LW} pts={[[-12, -74, 58], [-12, -77, 30], [-12, -71, 21], [-12, -61, 27], [-12, -55, 46], [-12, -60, 58]].map(B)} />
        <Ln c={c} pts={[[-12.3, -75, 52], [-12.3, -76, 32]].map(B)} col={HI} w={0.8} o={0.8} />
      </g>
    );
  }
  // part === 'rear': rear wheel, left swingarm, chain, seat
  const seat: P3[] = [
    ...ringZ(0, -84.6, -21, 6.4, 1.8, 14),
    ...ringZ(0, -84.2, 0, 11, 2.6, 14),
    ...ringZ(0, -82.6, 30, 13.2, 3.2, 14),
    ...ringZ(0, -84, 58, 11, 3.2, 14),
  ].map(B);
  return (
    <g>
      <Wheel c={c} z={0} r={RR} hw={7.2} rim={21.6} />
      {/* rear sprocket + chain + guard (left side) */}
      <path d={smoothClosed(wheelRing(-10.2, -RR, 0, 9.4, 30).map(c.p))} fill="#2E3034" {...st} strokeWidth={LD} />
      <Ln c={c} pts={[[-10.4, -RR - 9.6, 0], [-10.4, -46.6, 56]]} col="#55585E" w={1.3} />
      <Ln c={c} pts={[[-10.4, -RR + 9.6, 0], [-10.4, -31.4, 56]]} col="#55585E" w={1.3} />
      <Tube3 c={c} a={[-11, -RR, 0.5]} b={B([-11, -44, 47])} w={5.8} fill={BLACK} line={LW} />
      <Face c={c} fill={BLACK} w={LD} pts={[[-12, -41.8, 3], [-12, -48.8, 40], [-12, -46.2, 41], [-12, -39.4, 4]].map(B)} />
      {/* seat (pillion part shows behind the rider) */}
      <Vol c={c} pts={seat} fill="#18191B" />
      <Ln c={c} pts={[[-6, -86.2, -18], [-10.6, -86.6, 2], [-12.6, -85, 24]].map(B)} col="#3A3C41" w={0.6} />
    </g>
  );
};

/** Rear end in front of the rider (draw AFTER the rider's body, BEFORE the signalling arm). */
export const RoninNear: React.FC<RoninRearProps> = ({c, brake = false, bob = 0}) => {
  const B = (p: readonly number[]): P3 => [p[0], p[1] + bob, p[2]];
  const tail: P3[] = [
    ...ringZ(0, -80.4, -26.4, 5.8, 3.6, 16),
    ...ringZ(0, -80.2, -10, 9.6, 5.2, 16),
    ...ringZ(0, -80.6, 6, 11.6, 6.4, 16),
  ].map(B);
  const lamp = ringZ(0, -80.6, -26.9, 4.6, 1.5, 20).map(B).map(c.p);
  const plate = (u: number, v: number): P3 => B([u, -61 + v * 10, -28.4 - v * 2.2]);
  const ind = (s: number) => {
    const L = B([s * 14.6, -71, -19]);
    const Lp = c.p(L);
    return (
      <g key={s}>
        <Tube3 c={c} a={B([s * 6, -71, -17])} b={L} w={1.3} fill={SATIN} />
        <path d={smoothClosed(ringZ(L[0], L[1], L[2] - 0.6, 2.0, 1.8, 16).map(c.p))} fill={AMBER_OFF} {...st} strokeWidth={LD} />
        <circle cx={Lp[0] + 0.5} cy={Lp[1] - 0.7} r={0.45} fill={RIM} opacity={0.75} />
      </g>
    );
  };
  return (
    <g>
      {/* plate hanger (extended fender) */}
      <Vol c={c} fill={BLACK} pts={[[-6, -76, -4], [6, -76, -4], [-6, -73, -2], [6, -73, -2], [-7, -61.5, -26], [7, -61.5, -26], [-7, -58, -25], [7, -58, -25]].map(B)} />
      {ind(-1)}
      {ind(1)}
      {/* tail cowl + LED tail lamp */}
      <Vol c={c} pts={tail} fill={BLACK} />
      <Ln c={c} pts={[[-8.6, -84.6, -10], [-4.6, -83.6, -26.2]].map(B)} col={HI} w={0.7} />
      <Ln c={c} pts={[[8.6, -84.6, -10], [4.6, -83.6, -26.2]].map(B)} col="#5E6268" w={0.9} />
      <path d={smoothClosed(lamp)} fill={brake ? TAIL_ON : TAIL_OFF} {...st} strokeWidth={LD} />
      <path d={`M${f2(c.p(B([-3, -81.4, -27])))} L${f2(c.p(B([3, -81.4, -27])))}`} stroke={brake ? '#FFC2B8' : '#C0453B'} strokeWidth={0.5} strokeLinecap="round" />
      {/* blank number plate (no registration) + plate lamp + reflector */}
      <Face c={c} w={LW} fill="#E9E7E0" pts={[plate(-10, 0), plate(10, 0), plate(10, 1), plate(-10, 1)]} />
      <Face c={c} w={0} fill="none" pts={[plate(-9.2, 0.12), plate(9.2, 0.12), plate(9.2, 0.88), plate(-9.2, 0.88)]} />
      <Ln c={c} pts={[plate(-9.2, 0.12), plate(9.2, 0.12), plate(9.2, 0.88), plate(-9.2, 0.88), plate(-9.2, 0.12)]} col="#B9B5AA" w={0.45} />
      <Vol c={c} w={LD} fill={SATIN} pts={[B([-2.6, -63.2, -27.4]), B([2.6, -63.2, -27.4]), B([-2.6, -61, -28]), B([2.6, -61, -28])]} />
      <Face c={c} w={LD} fill="#A11E18" pts={[B([-3.4, -49.8, -31]), B([3.4, -49.8, -31]), B([3.4, -48.2, -31.3]), B([-3.4, -48.2, -31.3])]} />
    </g>
  );
};

/** Flat ground shadow under the bike (no blur). */
export const RoninShadow: React.FC<{c: Cam; o?: number}> = ({c, o = 0.2}) => {
  const pts: V[] = [];
  for (let i = 0; i < 40; i++) {
    const t = (i / 40) * Math.PI * 2;
    pts.push(c.p([-6 + 24 * Math.cos(t), 0, 62 + 84 * Math.sin(t)]));
  }
  return <path d={smoothClosed(pts)} fill="#000" opacity={o} />;
};
