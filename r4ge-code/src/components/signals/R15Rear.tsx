import React from 'react';
import {INK, LD, LW, RIM} from '../moto/ink';
import {Face, Ln, Tube3, Vol} from './RoninRear';
import {Cam, P3, V, f2, ringZ, smoothClosed, wheelRing} from './cam';

/**
 * Chaprii's R15-V4-style faired 155 (mostly black, R15-blue accents, ONE generic green three-slash claw)
 * seen from behind through a `Cam` (cam.ts world: cm, origin = rear-tyre contact patch, z forward, +x = rider's right).
 * Same layering contract as RoninRear so RiderRear can interleave the rider:
 *   R15Far part 'front' – front wheel, gold USD fork, upper fairing, screen, fairing mirrors, clip-ons
 *   R15Far part 'mid'   – side fairings (claw on the left), tank, right muffler, right swingarm arm
 *   R15Far part 'rear'  – rear wheel, left alloy swingarm + chain, rider seat
 *   R15Near             – high split tail, LED tail lamp, tail tidy, indicators, blank plate (after the rider)
 * Side-view landmarks (bikes/R15.tsx) are reused as world z / y. No badges, no maker or sponsor marks; blank plate.
 */
const RR = 31.4;
const FR = 29.6;
const WB = 132.5;

const BLACK = '#17181B';
const MATTE = '#222327';
const SATIN = '#2B2D31';
const METAL = '#34373C';
const TYRE = '#1A1A1C';
const TYRE_SIDE = '#121214';
const ALLOY = '#24262A';
const ALU = '#8E939A';
const HI = '#4A4D53';
const BLUE = '#1F5BFF';
const GREEN = '#3BE36B';
const GOLD = '#B8902C';
const AMBER_OFF = '#B9762A';
const TAIL_OFF = '#8E1712';
const TAIL_ON = '#FF2A1F';

/** world point of the LED tail lamp (for riderRearAnchors) */
export const R15_TAIL_LAMP: P3 = [0, -97.6, -23];

const st = {stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

const Wheel: React.FC<{c: Cam; z: number; r: number; hw: number; rim: number}> = ({c, z, r, hw, rim}) => {
  const y = -r;
  const tread = [...wheelRing(-hw, y, z, r - 2.4), ...wheelRing(hw, y, z, r - 2.4), ...wheelRing(-hw * 0.6, y, z, r), ...wheelRing(hw * 0.6, y, z, r)];
  const near = wheelRing(-hw, y, z, r - 2.4, 48).map(c.p);
  const rimPts = wheelRing(-hw + 0.6, y, z, rim, 48).map(c.p);
  const A = c.p([-hw - 1.2, y, z]);
  return (
    <g>
      <Vol c={c} pts={tread} fill={TYRE} />
      <Ln c={c} pts={[[hw * 0.45, y - r * 0.55, z - r * 0.82], [hw * 0.5, y, z - r], [hw * 0.45, y + r * 0.55, z - r * 0.82]]} col="#2E2F33" w={1.6} />
      <path d={smoothClosed(near)} fill={TYRE_SIDE} {...st} strokeWidth={LD} />
      <path d={smoothClosed(rimPts)} fill={ALLOY} {...st} strokeWidth={LD} />
      {/* R15-blue rim tape */}
      <path d={smoothClosed(wheelRing(-hw + 0.65, y, z, rim - 0.9, 40).map(c.p))} fill="none" stroke={BLUE} strokeWidth={1} />
      <path d={smoothClosed(wheelRing(-hw + 0.7, y, z, rim - 2.2, 40).map(c.p))} fill="#141517" />
      <path d={smoothClosed(wheelRing(-hw - 0.4, y, z, 5, 24).map(c.p))} fill={METAL} {...st} strokeWidth={LD} />
      <circle cx={A[0]} cy={A[1]} r={1.1} fill="#8E9298" stroke={INK} strokeWidth={LD} />
    </g>
  );
};

export type R15RearProps = {c: Cam; brake?: boolean; bob?: number};

/** Everything farther from the viewer than the rider's back (draw BEFORE the rider). */
export const R15Far: React.FC<R15RearProps & {part: 'front' | 'mid' | 'rear'}> = ({c, part, bob = 0}) => {
  const B = (p: readonly number[]): P3 => [p[0], p[1] + bob, p[2]];
  if (part === 'front') {
    const mirror = (s: number) => {
      const ctr: P3 = B([s * 31.5, -106, 128.5]);
      const shell = ringZ(ctr[0], ctr[1], ctr[2], 6.2, 3.1, 28).map(c.p);
      const glass = ringZ(ctr[0] - s * 0.3, ctr[1], ctr[2] - 0.6, 5.1, 2.3, 28).map(c.p);
      const g0 = c.p([ctr[0] - 3, ctr[1] - 0.8, ctr[2] - 0.6]);
      const g1 = c.p([ctr[0] + 2.6, ctr[1] + 0.4, ctr[2] - 0.6]);
      const ind = c.p([ctr[0] + s * 5.4, ctr[1] + 0.6, ctr[2] - 0.8]);
      return (
        <g key={s}>
          <Tube3 c={c} a={B([s * 21, -99.5, 124])} b={B([s * 29.5, -105, 128])} w={1.6} fill={SATIN} />
          <path d={smoothClosed(shell)} fill={BLACK} {...st} strokeWidth={LW} />
          <path d={smoothClosed(glass)} fill="#59646F" {...st} strokeWidth={LD} />
          <path d={`M${f2(g0)} L${f2(g1)}`} stroke="#A9B4BE" strokeWidth={0.9} strokeLinecap="round" opacity={0.8} />
          <ellipse cx={ind[0]} cy={ind[1]} rx={1.4} ry={0.8} fill={AMBER_OFF} stroke={INK} strokeWidth={LD} />
        </g>
      );
    };
    const fender: P3[] = [];
    for (let a = -150; a <= -50; a += 10) {
      const r = FR + 3.2;
      for (const x of [-5.6, 5.6]) fender.push([x, -FR + r * Math.sin((a * Math.PI) / 180), WB + r * Math.cos((a * Math.PI) / 180)]);
    }
    return (
      <g>
        <Wheel c={c} z={WB} r={FR} hw={5} rim={21.2} />
        <Vol c={c} pts={fender} fill={BLACK} />
        {/* USD fork: gold inner tubes at the axle, black outer tubes up to the yoke */}
        {[1, -1].map((s) => (
          <g key={s}>
            <Tube3 c={c} a={[s * 7.6, -FR, WB]} b={[s * 7.6, -56, WB - 12.5]} w={3.6} fill={GOLD} />
            <Tube3 c={c} a={B([s * 7.8, -54, WB - 13.5])} b={B([s * 7.8, -97, WB - 33])} w={5.2} fill="#141416" />
          </g>
        ))}
        {/* upper fairing + nose seen from behind (mostly hidden by the rider) */}
        <Vol c={c} pts={[...ringZ(0, -86, 112, 24, 12, 20), ...ringZ(0, -82, 132, 19, 10, 20), ...ringZ(0, -76, 142, 9, 5, 16)].map(B)} fill={BLACK} />
        <Face c={c} smooth fill="#101113" pts={[[-17, -90, 111.5], [17, -90, 111.5], [19, -80, 111.5], [0, -76, 111.5], [-19, -80, 111.5]].map(B)} />
        {/* smoked screen */}
        <Face c={c} smooth fill="#4C5868" o={0.92} w={LD} pts={[[-11, -97, 112], [11, -97, 112], [9.4, -106, 114.5], [3, -111, 116.5], [-3, -111, 116.5], [-9.4, -106, 114.5]].map(B)} />
        <Ln c={c} pts={[[-6, -108, 115.4], [-1.6, -110.2, 116.2]].map(B)} col="#A9B4BE" w={0.7} o={0.7} />
        {/* top yoke + clip-ons, levers, bar-end grips */}
        <Vol c={c} w={LD} fill={SATIN} pts={[B([-10, -98, 101]), B([10, -98, 101]), B([-10, -95.6, 105]), B([10, -95.6, 105])]} />
        {[-1, 1].map((s) => (
          <g key={s}>
            <Tube3 c={c} a={B([s * 9, -95.8, 101])} b={B([s * 23, -93.8, 96.5])} w={2.6} fill={SATIN} />
            <Tube3 c={c} a={B([s * 23, -93.8, 96.5])} b={B([s * 32.2, -93.2, 95])} w={3.8} fill="#141416" />
            <Tube3 c={c} a={B([s * 19, -94.2, 100.5])} b={B([s * 31.5, -93, 103.2])} w={1.1} fill={HI} />
          </g>
        ))}
        {mirror(1)}
        {mirror(-1)}
      </g>
    );
  }
  if (part === 'mid') {
    const tank: P3[] = [
      ...ringZ(0, -91.5, 56, 11.6, 5.6, 18),
      ...ringZ(0, -91, 68, 16.6, 8.6, 18),
      ...ringZ(0, -90.5, 82, 17.2, 9, 18),
      ...ringZ(0, -88, 96, 13.4, 8, 18),
    ].map(B);
    // fairing side shell (both flanks), left face carries the claw + blue edge
    const fl = (x: number): P3[] => [[x, -84, 110], [x * 1.04, -80, 76], [x * 0.92, -60, 62], [x * 0.74, -22, 68], [x * 0.7, -19, 104], [x * 0.86, -44, 120]];
    const L = -20.5;
    return (
      <g>
        {/* right swingarm (alloy) */}
        <Tube3 c={c} a={[10.4, -RR, 1]} b={B([10, -45, 49])} w={5.6} fill={ALU} />
        {/* right muffler: angular can under the tail, alloy end cap */}
        <Vol c={c} fill="#1C1D20" pts={[[8.6, -52, -9.6], [16.4, -52, -9.6], [8.6, -39, -9.6], [16.4, -39, -9.6], [9.4, -40, 34], [16, -40, 34], [9.4, -29, 34], [16, -29, 34]].map(B)} />
        <Face c={c} smooth w={LD} fill="#C9CDD2" pts={[[9.6, -50.6, -10.4], [15.4, -50.6, -10.4], [15.4, -40.4, -10.4], [9.6, -40.4, -10.4]].map(B)} />
        <path d={smoothClosed(ringZ(12.5, -45.6, -10.6, 1.8, 1.6, 14).map(B).map(c.p))} fill="#111113" {...st} strokeWidth={LD} />
        {/* side fairings */}
        <Vol c={c} fill={MATTE} pts={[...fl(L), ...fl(-L)].map(B)} />
        <Face c={c} smooth w={LW} fill={BLACK} pts={fl(L).map(B)} />
        <Ln c={c} pts={[[L * 0.76, -22.6, 70], [L * 0.72, -20.4, 102]].map(B)} col={BLUE} w={1} />
        {/* generic claw: three green slashes */}
        {[0, 1, 2].map((i) => (
          <Ln key={i} c={c} pts={[[L - 0.4, -83 + i * 0.6, 96 - i * 4.2], [L * 1.03 - 0.4, -71 + i * 0.6, 99 - i * 4.2]].map(B)} col={GREEN} w={1.5} />
        ))}
        {/* tank (gloss black) + flank specular */}
        <Vol c={c} pts={tank} fill={BLACK} />
        <Ln c={c} pts={[[-14.6, -96.6, 64], [-16.2, -97.2, 76], [-15.6, -96.4, 90]].map(B)} col="#565A61" w={2} />
        <Ln c={c} pts={[[-15, -97.6, 68], [-16.2, -98, 78], [-15.8, -97.4, 86]].map(B)} col="#8A8F96" w={0.6} />
        {/* frame side cover under the seat */}
        <Face c={c} smooth fill={BLACK} w={LW} pts={[[-11.6, -84, 52], [-11.2, -86, 26], [-10.4, -78, 22], [-10.6, -64, 36], [-11.4, -62, 52]].map(B)} />
        <Ln c={c} pts={[[-11.9, -83, 48], [-11.6, -84.6, 28]].map(B)} col={HI} w={0.7} o={0.8} />
      </g>
    );
  }
  // part === 'rear': rear wheel, left swingarm, chain, rider seat
  const seat: P3[] = [...ringZ(0, -84.6, 14, 9, 2.2, 14), ...ringZ(0, -83, 30, 12.4, 3, 14), ...ringZ(0, -84.6, 50, 11, 3, 14)].map(B);
  return (
    <g>
      <Wheel c={c} z={0} r={RR} hw={7.2} rim={21.6} />
      {/* rear sprocket + chain (left) */}
      <path d={smoothClosed(wheelRing(-10.2, -RR, 0, 9, 30).map(c.p))} fill="#2E3034" {...st} strokeWidth={LD} />
      <Ln c={c} pts={[[-10.4, -RR - 9.2, 0], [-10.4, -45.4, 58]]} col="#55585E" w={1.3} />
      <Ln c={c} pts={[[-10.4, -RR + 9.2, 0], [-10.4, -38.6, 58]]} col="#55585E" w={1.3} />
      {/* left alloy swingarm (banana-style top line) */}
      <Tube3 c={c} a={[-11, -RR, 0.5]} b={B([-10.6, -45, 49])} w={5.2} fill="#7A8088" line={LW} />
      <Ln c={c} pts={[[-11.6, -RR - 2.4, 4], [-11.2, -46.2, 44]].map(B)} col="#C9CDD2" w={0.8} o={0.8} />
      {/* rear hugger */}
      <Vol c={c} fill={BLACK} w={LD} pts={[[-6, -RR - 33.6, 8], [6, -RR - 33.6, 8], [-6, -RR - 32, 24], [6, -RR - 32, 24], [-6, -RR - 31, 8], [6, -RR - 31, 8]]} />
      <Vol c={c} pts={seat} fill="#18191B" />
      <Ln c={c} pts={[[-6, -86.6, 16], [-10.6, -86, 30], [-10.4, -87.2, 46]].map(B)} col="#3A3C41" w={0.6} />
    </g>
  );
};

/** High split tail + tail tidy in front of the rider (draw AFTER the rider's body, BEFORE the signalling arm). */
export const R15Near: React.FC<R15RearProps> = ({c, brake = false, bob = 0}) => {
  const B = (p: readonly number[]): P3 => [p[0], p[1] + bob, p[2]];
  const tail: P3[] = [
    ...ringZ(0, -89.6, 18, 11.6, 4.2, 16),
    ...ringZ(0, -94.6, 2, 10, 4.2, 16),
    ...ringZ(0, -98.4, -12, 7.6, 3.4, 16),
    ...ringZ(0, -100.4, -23, 4.6, 1.8, 16),
  ].map(B);
  const under: P3[] = [...ringZ(0, -86.4, 14, 9, 2.6, 12), ...ringZ(0, -89.4, -4, 7.4, 2.4, 12), ...ringZ(0, -94, -18, 5, 1.6, 12)].map(B);
  const plate = (u: number, v: number): P3 => B([u, -66 + v * 12, -34 - v * 3.4]);
  const lamp: V[] = [[-5.4, -97.4], [-1.2, -96.4], [0, -96.9], [1.2, -96.4], [5.4, -97.4], [4.6, -98.6], [0, -98.2], [-4.6, -98.6]].map(([x, y]) => c.p(B([x, y, -22.6 - Math.abs(x) * 0.3])));
  const ind = (s: number) => {
    const L = B([s * 11.6, -69.4, -34.4]);
    const Lp = c.p(L);
    return (
      <g key={s}>
        <Tube3 c={c} a={B([s * 4.4, -71, -31.6])} b={L} w={1.2} fill={SATIN} />
        <path d={smoothClosed(ringZ(L[0], L[1], L[2] - 0.6, 1.9, 1.5, 16).map(c.p))} fill={AMBER_OFF} {...st} strokeWidth={LD} />
        <circle cx={Lp[0] + 0.5} cy={Lp[1] - 0.6} r={0.4} fill={RIM} opacity={0.75} />
      </g>
    );
  };
  return (
    <g>
      {/* tail tidy (hanger) */}
      <Vol c={c} fill={BLACK} pts={[[-4.2, -87, -12], [4.2, -87, -12], [-4.2, -83.4, -12], [4.2, -83.4, -12], [-5.4, -66.6, -32.6], [5.4, -66.6, -32.6], [-5.4, -63.6, -32], [5.4, -63.6, -32]].map(B)} />
      {ind(-1)}
      {ind(1)}
      {/* lower tail cowl, then the high split upper tail */}
      <Vol c={c} pts={under} fill="#121315" />
      <Vol c={c} pts={tail} fill={BLACK} />
      {/* split: the two fins part at the tip */}
      <Ln c={c} pts={[[0, -103.6, -6], [0, -102.4, -23]].map(B)} col={INK} w={0.9} />
      {/* blue pinstripe along the tail flanks + rim */}
      <Ln c={c} pts={[[-10.4, -92.6, 12], [-7.2, -97, -10], [-4.2, -99.4, -22]].map(B)} col={BLUE} w={0.9} />
      <Ln c={c} pts={[[10.4, -92.6, 12], [7.2, -97, -10], [4.2, -99.4, -22]].map(B)} col={BLUE} w={0.9} />
      <Ln c={c} pts={[[-6, -102.8, -4], [-2.6, -102.6, -22]].map(B)} col={HI} w={0.7} />
      {/* LED tail lamp (shallow V under the tail tip) */}
      <path d={smoothClosed(lamp, 0.4)} fill={brake ? TAIL_ON : TAIL_OFF} {...st} strokeWidth={LD} />
      <path d={`M${f2(c.p(B([-4, -97.6, -23.8])))} L${f2(c.p(B([-0.8, -97, -23])))} M${f2(c.p(B([0.8, -97, -23])))} L${f2(c.p(B([4, -97.6, -23.8])))}`} stroke={brake ? '#FFC2B8' : '#C0453B'} strokeWidth={0.45} strokeLinecap="round" />
      {/* blank number plate + plate lamp + reflector */}
      <Face c={c} w={LW} fill="#E9E7E0" pts={[plate(-9.6, 0), plate(9.6, 0), plate(9.6, 1), plate(-9.6, 1)]} />
      <Ln c={c} pts={[plate(-8.8, 0.12), plate(8.8, 0.12), plate(8.8, 0.88), plate(-8.8, 0.88), plate(-8.8, 0.12)]} col="#B9B5AA" w={0.45} />
      <Vol c={c} w={LD} fill={SATIN} pts={[B([-2.4, -68, -33]), B([2.4, -68, -33]), B([-2.4, -65.8, -33.8]), B([2.4, -65.8, -33.8])]} />
      <Face c={c} w={LD} fill="#A11E18" pts={[B([-3.2, -52.4, -37.8]), B([3.2, -52.4, -37.8]), B([3.2, -51, -38.1]), B([-3.2, -51, -38.1])]} />
    </g>
  );
};

/** Flat ground shadow under the bike (no blur). */
export const R15Shadow: React.FC<{c: Cam; o?: number}> = ({c, o = 0.2}) => {
  const pts: V[] = [];
  for (let i = 0; i < 40; i++) {
    const t = (i / 40) * Math.PI * 2;
    pts.push(c.p([-4 + 22 * Math.cos(t), 0, 62 + 82 * Math.sin(t)]));
  }
  return <path d={smoothClosed(pts)} fill="#000" opacity={o} />;
};
