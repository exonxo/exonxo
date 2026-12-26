import React from 'react';
import {INK, LD, LW, RIM} from '../moto/ink';
import {Face, Ln, Tube3, Vol} from './RoninRear';
import {Cam, P3, V, f2, ringZ, smoothClosed, wheelRing} from './cam';

/**
 * Plan's Royal-Enfield-Classic-350-style retro (J-series) in the Halcyon-green livery, seen from BEHIND
 * through a `Cam` (cam.ts world: cm, origin = rear-tyre contact patch, z forward, +x = rider's right, +y down).
 * Same layering contract as RoninRear / R15Rear so RiderRear can interleave the rider:
 *   ClassicFar part 'front' – spoked 19" front wheel, fork, valanced front mudguard, casquette, speedo,
 *                             pulled-back chrome bar, round mirrors
 *   ClassicFar part 'mid'   – teardrop tank, left engine fins + toolbox, right twin shock, right swingarm,
 *                             single right-side peashooter silencer
 *   ClassicFar part 'rear'  – spoked 18" rear wheel, left swingarm + chain guard, left shock, brown solo saddle
 *   ClassicNear             – deep valanced rear mudguard, chrome grab rail, tail lamp, blank plate, indicators
 * Landmarks follow the side-view art (bikes/Classic.tsx, BIKE.classic): wheelbase 139, tyres r 33.1 / 32.5,
 * mudguard top ≈ −74, tail lamp ≈ (z −41.6, y −61.6), indicators (−36, −52.5), silencer (35,−22)→(−29,−28).
 * No badges, no maker marks, blank plate.
 */
const RR = 32.5;
const FR = 33.1;
const WB = 139;

// Halcyon-green palette (matches PAL['halcyon-green'] in bikes/Classic.tsx)
const PAINT = '#2F4A3A';
const PAINT_SH = '#1C3026';
const PAINT_HI = '#6E9A80';
const STRIPE = '#E8DFC4';
const SEAT = '#4A3424';
const SEAT_SH = '#2E2017';
const CHROME = '#DADDE1';
const CHROME_SH = '#8E949B';
const BLK = '#1E1F22';
const SATIN = '#2A2C30';
const METAL = '#34373C';
const TYRE = '#1A1A1C';
const TYRE_SIDE = '#121214';
const AMBER_OFF = '#B9762A';
const TAIL_OFF = '#8E1712';
const TAIL_ON = '#FF2A1F';

/** world point of the tail lamp (for riderRearAnchors) */
export const CLASSIC_TAIL_LAMP: P3 = [0, -61.6, -42.6];

const st = {stroke: INK, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};

/** Wire-spoked wheel (tyre + near sidewall + chrome rim + tangent-laced spokes + hub) for axle (0, −r, z). */
const SpokedWheel: React.FC<{c: Cam; z: number; r: number; hw: number; rim: number}> = ({c, z, r, hw, rim}) => {
  const y = -r;
  const tread = [...wheelRing(-hw, y, z, r - 2.2), ...wheelRing(hw, y, z, r - 2.2), ...wheelRing(-hw * 0.62, y, z, r), ...wheelRing(hw * 0.62, y, z, r)];
  const near = wheelRing(-hw, y, z, r - 2.2, 48).map(c.p);
  const xr = -hw + 0.6;
  const spokes: string[] = [];
  for (let i = 0; i < 20; i++) {
    const t = (i / 20) * Math.PI * 2;
    const t0 = t + (i % 2 ? 0.42 : -0.42);
    const a = c.p([xr - 1.4, y + 4.6 * Math.cos(t0), z + 4.6 * Math.sin(t0)]);
    const b = c.p([xr, y + (rim - 1.2) * Math.cos(t), z + (rim - 1.2) * Math.sin(t)]);
    spokes.push(`M${f2(a)} L${f2(b)}`);
  }
  const A = c.p([-hw - 1.4, y, z]);
  return (
    <g>
      <Vol c={c} pts={tread} fill={TYRE} />
      {/* soft lit band on the tread (key light upper right) + block-tread hint */}
      <Ln c={c} pts={[[hw * 0.45, y - r * 0.55, z - r * 0.82], [hw * 0.5, y, z - r], [hw * 0.45, y + r * 0.55, z - r * 0.82]]} col="#2E2F33" w={1.6} />
      <path d={smoothClosed(near)} fill={TYRE_SIDE} {...st} strokeWidth={LD} />
      {/* chrome rim, dark well, spokes, hub */}
      <path d={smoothClosed(wheelRing(xr, y, z, rim, 48).map(c.p))} fill={CHROME} {...st} strokeWidth={LD} />
      <path d={smoothClosed(wheelRing(xr + 0.1, y, z, rim - 1.6, 44).map(c.p))} fill="#26282C" />
      <path d={spokes.join(' ')} stroke="#B9BDC2" strokeWidth={0.45} fill="none" />
      <path d={smoothClosed(wheelRing(xr - 1.4, y, z, 5.6, 24).map(c.p))} fill={CHROME_SH} {...st} strokeWidth={LD} />
      <path d={smoothClosed(wheelRing(xr - 1.6, y, z, 3.4, 20).map(c.p))} fill={METAL} {...st} strokeWidth={LD * 0.8} />
      <circle cx={A[0]} cy={A[1]} r={1.1} fill="#8E9298" stroke={INK} strokeWidth={LD} />
    </g>
  );
};

/** Chrome coil-over twin shock (spring + top/bottom eyes) between two world points. */
const Shock: React.FC<{c: Cam; a: P3; b: P3}> = ({c, a, b}) => {
  const A = c.p(a);
  const B = c.p(b);
  const coils: string[] = [];
  const n = 9;
  for (let i = 0; i <= n; i++) {
    const t = 0.16 + (i / n) * 0.68;
    const p = [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t];
    coils.push(`M${(p[0] - 2.3).toFixed(2)} ${(p[1] + 0.5).toFixed(2)} L${(p[0] + 2.3).toFixed(2)} ${(p[1] - 0.5).toFixed(2)}`);
  }
  return (
    <g>
      <Tube3 c={c} a={a} b={b} w={2.2} fill="#1C1D20" />
      <path d={coils.join(' ')} stroke={INK} strokeWidth={1.7} strokeLinecap="round" />
      <path d={coils.join(' ')} stroke={CHROME} strokeWidth={1} strokeLinecap="round" />
      <circle cx={A[0]} cy={A[1]} r={1.7} fill={CHROME_SH} stroke={INK} strokeWidth={LD} />
      <circle cx={B[0]} cy={B[1]} r={1.7} fill={CHROME_SH} stroke={INK} strokeWidth={LD} />
    </g>
  );
};

export type ClassicRearProps = {c: Cam; brake?: boolean; bob?: number};

/** Everything farther from the viewer than the rider's back (draw BEFORE the rider). */
export const ClassicFar: React.FC<ClassicRearProps & {part: 'front' | 'mid' | 'rear'}> = ({c, part, bob = 0}) => {
  const B = (p: readonly number[]): P3 => [p[0], p[1] + bob, p[2]];
  if (part === 'front') {
    const fa: P3 = [0, -FR, WB];
    // deep valanced front mudguard: arc behind + over the front tyre
    const fender: P3[] = [];
    for (let a = -175; a <= -40; a += 9) {
      const r = FR + 4;
      const s = Math.sin((a * Math.PI) / 180);
      const k = Math.cos((a * Math.PI) / 180);
      for (const [x, dr] of [[-7.6, -3], [-6, 0], [6, 0], [7.6, -3]] as const) fender.push([x, fa[1] + (r + dr) * s, fa[2] + (r + dr) * k]);
    }
    const mirror = (s: number) => {
      const ctr: P3 = B([s * 31.5, -124, 93]);
      const shell = ringZ(ctr[0], ctr[1], ctr[2], 5.2, 5.2, 28).map(c.p);
      const glass = ringZ(ctr[0], ctr[1], ctr[2] - 0.7, 4.3, 4.3, 28).map(c.p);
      const g0 = c.p([ctr[0] - 1.8, ctr[1] - 2.2, ctr[2] - 0.7]);
      const g1 = c.p([ctr[0] + 2.2, ctr[1] + 1.4, ctr[2] - 0.7]);
      return (
        <g key={s}>
          <Tube3 c={c} a={B([s * 27, -103.4, 94])} b={B([s * 30.4, -119.6, 93.4])} w={1.2} fill={CHROME} />
          <path d={smoothClosed(shell)} fill={CHROME} {...st} strokeWidth={LW} />
          <path d={smoothClosed(glass)} fill="#59646F" {...st} strokeWidth={LD} />
          <path d={`M${f2(g0)} L${f2(g1)}`} stroke="#B8C3CC" strokeWidth={1.1} strokeLinecap="round" opacity={0.85} />
        </g>
      );
    };
    // pulled-back chrome bar: clamps → rise → sweep back to the grips
    const bar: P3[] = [B([-41, -100.6, 84]), B([-31, -101.2, 85.4]), B([-20, -103, 94]), B([-8, -104.4, 101]), B([8, -104.4, 101]), B([20, -103, 94]), B([31, -101.2, 85.4]), B([41, -100.6, 84])];
    return (
      <g>
        <SpokedWheel c={c} z={WB} r={FR} hw={5} rim={24.1} />
        {/* fork: chrome lower legs, black upper shrouds */}
        {[8.4, -8.4].map((x) => (
          <g key={x}>
            <Tube3 c={c} a={[x, -FR, WB]} b={B([x, -62, WB - 15])} w={4.4} fill={CHROME_SH} />
            <Tube3 c={c} a={B([x, -60, WB - 14])} b={B([x, -96, WB - 31])} w={6} fill={BLK} />
          </g>
        ))}
        <Vol c={c} pts={fender} fill={PAINT} />
        <Ln c={c} pts={[-165, -140, -115, -90, -65].map((a) => [0, fa[1] + (FR + 4.1) * Math.sin((a * Math.PI) / 180), fa[2] + (FR + 4.1) * Math.cos((a * Math.PI) / 180)] as P3)} col={STRIPE} w={0.5} />
        {/* casquette (headlamp nacelle) from behind + speedo pod facing the rider */}
        <Vol c={c} pts={[...ringZ(0, -89, 124, 11, 10.4), ...ringZ(0, -92, 113, 9.6, 9.6)].map(B)} fill={PAINT} />
        <Vol c={c} w={LD} pts={[...ringZ(0, -101.6, 112.6, 5.6, 5.6), ...ringZ(0, -101.6, 116, 5.6, 5.6)].map(B)} fill={CHROME} />
        <path d={smoothClosed(ringZ(0, -101.6, 112.2, 4.6, 4.6, 24).map(B).map(c.p))} fill="#F1EEE4" {...st} strokeWidth={LD} />
        <Ln c={c} pts={[[0, -101.6, 112], [-2.6, -103.2, 112]].map(B)} col="#C0392B" w={0.5} />
        {/* bar, risers, levers, grips */}
        <Tube3 c={c} a={B([0, -98, 104])} b={B([0, -103.4, 101])} w={4} fill={SATIN} />
        <path d={`M${bar.map((p) => f2(c.p(p))).join(' L')}`} fill="none" stroke={INK} strokeWidth={2.4 + LD * 2} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${bar.map((p) => f2(c.p(p))).join(' L')}`} fill="none" stroke={CHROME} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        {[-1, 1].map((s) => (
          <g key={s}>
            <Tube3 c={c} a={B([s * 31.5, -101, 85.2])} b={B([s * 41.6, -100.6, 83.8])} w={3.8} fill="#141416" />
            <Tube3 c={c} a={B([s * 23, -102.2, 92])} b={B([s * 36, -101.4, 95.4])} w={1.1} fill={CHROME} />
            <Vol c={c} pts={[B([s * 26, -104.2, 88]), B([s * 29.8, -104.2, 88]), B([s * 26, -99.8, 91]), B([s * 29.8, -99.8, 91])]} fill={SATIN} w={LD} />
          </g>
        ))}
        {mirror(1)}
        {mirror(-1)}
      </g>
    );
  }
  if (part === 'mid') {
    const tank: P3[] = [
      ...ringZ(0, -82, 58, 10.4, 6, 18),
      ...ringZ(0, -84.2, 70, 15.4, 8.8, 18),
      ...ringZ(0, -84.6, 85, 15.8, 9.2, 18),
      ...ringZ(0, -82, 99, 11.6, 7.6, 18),
    ].map(B);
    // vertical long-stroke barrel (left face), deep fins
    const fin = (y: number, w: number) => (
      <Face key={y} c={c} w={LD * 0.8} fill="#2C2E33" pts={[[-11.6 - w, y - 0.8, 73], [-11.6 - w, y - 0.8, 95], [-11.6 - w, y + 0.8, 95], [-11.6 - w, y + 0.8, 73]].map(B)} />
    );
    return (
      <g>
        {/* right swingarm + right twin shock (outside the mudguard) */}
        <Tube3 c={c} a={[9.6, -RR, 1]} b={B([9.6, -40, 48])} w={4.6} fill={BLK} />
        <Shock c={c} a={B([12.8, -71, 12])} b={[12.6, -37, 1.5]} />
        {/* single right-side peashooter silencer: header run, long chrome can, tapered end cone */}
        <Tube3 c={c} a={B([12.4, -16.4, 64])} b={B([13.6, -19, 40])} w={3.4} fill={CHROME} />
        <Vol c={c} w={LW} fill={CHROME} pts={[...ringZ(13.8, -22.4, 34, 3.4, 3.4, 16), ...ringZ(14.6, -27, -22, 3.6, 3.6, 16)].map(B)} />
        <Ln c={c} pts={[[16.6, -25.4, 30], [17.6, -29.6, -20]].map(B)} col="#FFFFFF" w={0.7} o={0.85} />
        <Ln c={c} pts={[[11.2, -20.6, 30], [11.8, -25.4, -20]].map(B)} col={CHROME_SH} w={1.2} o={0.9} />
        <Vol c={c} w={LD} fill={CHROME_SH} pts={[...ringZ(14.6, -27, -22, 3.6, 3.6, 16), ...ringZ(14.7, -27.4, -29.6, 2.2, 2.2, 14)].map(B)} />
        <path d={smoothClosed(ringZ(14.7, -27.4, -29.8, 2.2, 2.2, 16).map(B).map(c.p))} fill={CHROME} {...st} strokeWidth={LD} />
        <path d={smoothClosed(ringZ(14.7, -27.4, -30, 1.2, 1.2, 14).map(B).map(c.p))} fill="#121214" />
        {/* left engine: crankcase cover + finned barrel + head */}
        <Face c={c} smooth w={LW} fill="#2F3136" pts={[[-12, -48, 62], [-12, -50, 78], [-12, -47, 96], [-12, -36, 102], [-12, -22, 98], [-12, -18.4, 84], [-12, -19, 68], [-12, -30, 60]].map(B)} />
        <Face c={c} w={LD} fill="#232528" pts={[[-11.4, -50, 74], [-11.4, -76, 75], [-11.4, -76, 94], [-11.4, -50, 95]].map(B)} />
        {[-52.4, -55, -57.6, -60.2, -62.8, -65.4, -68, -70.6, -73.2].map((y) => fin(y, 1.6))}
        <Ln c={c} pts={[[-13.4, -53, 74], [-13.4, -73, 74]].map(B)} col="#9EA3A9" w={0.5} o={0.7} />
        <Face c={c} smooth w={LD} fill="#383A40" pts={[[-13, -44, 70], [-13, -45.4, 84], [-13, -36, 92], [-13, -27, 88], [-13, -27, 74], [-13, -34, 68]].map(B)} />
        {/* frame downtube (left) */}
        <Tube3 c={c} a={B([-5.6, -86, 103])} b={B([-6.4, -42, 99])} w={3} fill={SATIN} />
        {/* left triangular toolbox cover (painted, cream pinstripe) */}
        <Face c={c} smooth w={LW} fill={PAINT} pts={[[-12.4, -66, 24], [-12.4, -66.6, 44], [-12.4, -62.6, 48], [-12.4, -44, 47], [-12.4, -41, 42], [-12.4, -43, 33], [-12.4, -55, 22]].map(B)} />
        <Ln c={c} pts={[[-12.6, -62.6, 27], [-12.6, -63, 43.4], [-12.6, -46, 42.6], [-12.6, -50, 30], [-12.6, -62.6, 27]].map(B)} col={STRIPE} w={0.45} />
        {/* teardrop tank: halcyon green, chrome-ish highlight, cream pinstripe, black knee pad */}
        <Vol c={c} pts={tank} fill={PAINT} />
        <Face c={c} smooth w={LD} fill="#1A1B1D" pts={[[-15, -80, 62], [-15.6, -83, 70], [-15.4, -86, 77], [-14.8, -79.6, 77], [-14.4, -77.6, 66]].map(B)} />
        <Ln c={c} pts={[[-13.6, -90.4, 64], [-15, -91.6, 76], [-14.6, -91.4, 90]].map(B)} col={PAINT_HI} w={2} />
        <Ln c={c} pts={[[-14.2, -91.8, 68], [-15.2, -92.6, 78], [-14.8, -92.4, 86]].map(B)} col="#A9C9B6" w={0.6} />
        <Ln c={c} pts={[[-12.6, -78.2, 60], [-15.8, -80.4, 74], [-15.8, -80.8, 88], [-11.4, -79.4, 98]].map(B)} col={STRIPE} w={0.5} />
        <Ln c={c} pts={[[12.6, -78.2, 60], [15.8, -80.4, 74], [15.8, -80.8, 88]].map(B)} col={STRIPE} w={0.5} />
      </g>
    );
  }
  // part === 'rear': rear wheel, left swingarm, chain guard, left shock, solo saddle
  const seat: P3[] = [
    ...ringZ(0, -79.6, 18.6, 8.6, 2.2, 14),
    ...ringZ(0, -79, 26, 12.4, 3, 14),
    ...ringZ(0, -78.4, 42, 13.4, 3.4, 14),
    ...ringZ(0, -79.6, 56, 10, 3, 14),
  ].map(B);
  return (
    <g>
      <SpokedWheel c={c} z={0} r={RR} hw={6} rim={22.9} />
      {/* rear drum / sprocket (left) + chain guard */}
      <path d={smoothClosed(wheelRing(-9.4, -RR, 0, 9.2, 30).map(c.p))} fill="#2E3034" {...st} strokeWidth={LD} />
      <Tube3 c={c} a={[-10.4, -RR, 0.5]} b={B([-10.4, -40, 48])} w={4.6} fill={BLK} line={LW} />
      <Face c={c} smooth fill={BLK} w={LD} pts={[[-11.8, -39, 4], [-11.8, -45.6, 40], [-11.8, -42, 43], [-11.8, -35.6, 6]].map(B)} />
      <Ln c={c} pts={[[-12, -39.6, 8], [-12, -44.8, 38]].map(B)} col="#4A4D53" w={0.6} />
      <Shock c={c} a={B([-12.8, -71, 12])} b={[-12.6, -37, 1.5]} />
      {/* frame rear loop under the saddle */}
      <Tube3 c={c} a={B([-8.6, -72, 56])} b={B([-9.4, -70.4, 10])} w={2.4} fill={SATIN} />
      {/* brown solo saddle (rear edge shows under the rider) */}
      <Vol c={c} pts={[...ringZ(0, -75.4, 19.6, 8.8, 1.4, 12), ...ringZ(0, -75.4, 54, 9.4, 1.4, 12)].map(B)} fill="#151618" />
      <Vol c={c} pts={seat} fill={SEAT} />
      <Ln c={c} pts={[[-7, -81.4, 20], [-11.6, -81.4, 30], [-12.4, -80.6, 46]].map(B)} col="#7A5A42" w={0.7} />
      <Ln c={c} pts={[[-8, -77.4, 19.6], [8, -77.4, 19.6]].map(B)} col={SEAT_SH} w={0.6} />
    </g>
  );
};

/** Rear end in front of the rider (draw AFTER the rider's body, BEFORE the signalling arm). */
export const ClassicNear: React.FC<ClassicRearProps> = ({c, brake = false, bob = 0}) => {
  const B = (p: readonly number[]): P3 => [p[0], p[1] + bob, p[2]];
  const RO = RR + 9.4; // mudguard outer radius about the rear axle (side art arcBand RR+1.6 … RR+9.4)
  const at = (a: number, r: number, x: number): P3 => {
    const t = (a * Math.PI) / 180;
    return B([x, -RR + r * Math.sin(t), r * Math.cos(t)]);
  };
  // deep valanced mudguard, sampled from the rear tip (−178°) up over the crown (−70°)
  const guard: P3[] = [];
  for (let a = -178; a <= -70; a += 6) {
    guard.push(at(a, RO, 0), at(a, RO - 0.9, -6.6), at(a, RO - 0.9, 6.6), at(a, RO - 3, -9.4), at(a, RO - 3, 9.4), at(a, RO - 9, -9.6), at(a, RO - 9, 9.6));
  }
  const crown = (dx: number, r = RO + 0.05) => [-176, -160, -144, -128, -112, -96, -80].map((a) => at(a, r, dx));
  // tail lamp on a painted housing at the mudguard end
  const lamp = (z: number, rx: number, ry: number, n = 24) => ringZ(0, -61.6, z, rx, ry, n).map(B);
  const plate = (u: number, v: number): P3 => B([u, -56.4 + v * 9.6, -40.2 - v * 2.2]);
  const ind = (s: number) => {
    const L = B([s * 13.6, -52.6, -36]);
    const Lp = c.p(L);
    return (
      <g key={s}>
        <Tube3 c={c} a={B([s * 7.4, -53, -33])} b={L} w={1.2} fill={CHROME} />
        <path d={smoothClosed(ringZ(L[0], L[1], L[2] - 0.8, 2.2, 2.2, 16).map(c.p))} fill={AMBER_OFF} {...st} strokeWidth={LD} />
        <circle cx={Lp[0] + 0.5} cy={Lp[1] - 0.7} r={0.5} fill={RIM} opacity={0.75} />
      </g>
    );
  };
  // chrome grab rail: two arcs along the mudguard flanks joined by a hoop over the crown behind the saddle
  const railArc = (s: number) => [-66, -80, -94, -108, -122].map((a) => at(a, RO + 1.4, s * 12.2));
  const hoop: P3[] = [at(-122, RO + 1.4, -12.2), at(-124, RO + 2.4, -7), at(-125, RO + 2.8, 0), at(-124, RO + 2.4, 7), at(-122, RO + 1.4, 12.2)];
  const railPath = (pts: P3[]) => `M${pts.map((p) => f2(c.p(p))).join(' L')}`;
  return (
    <g>
      {/* grab-rail side arcs (behind the mudguard flanks) */}
      {[-1, 1].map((s) => (
        <g key={s}>
          <path d={railPath(railArc(s))} fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
          <path d={railPath(railArc(s))} fill="none" stroke={CHROME} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      {/* mudguard */}
      <Vol c={c} pts={guard} fill={PAINT} />
      {/* form shadow on the left flank, crown highlight, valance edges, cream centre pinstripe */}
      <path d={smoothClosed([...crown(-9.4, RO - 3), ...crown(-2.4).reverse()].map(c.p), 0.6)} fill={PAINT_SH} opacity={0.8} />
      <path d={`M${crown(2.6).map((p) => f2(c.p(p))).join(' L')}`} fill="none" stroke={PAINT_HI} strokeWidth={1.6} strokeLinecap="round" opacity={0.75} />
      <path d={`M${crown(0).map((p) => f2(c.p(p))).join(' L')}`} fill="none" stroke={STRIPE} strokeWidth={0.5} strokeLinecap="round" />
      {[-1, 1].map((s) => (
        <path key={s} d={`M${crown(s * 9.4, RO - 3).map((p) => f2(c.p(p))).join(' L')}`} fill="none" stroke={INK} strokeWidth={LD} opacity={0.7} />
      ))}
      {/* rail hoop over the crown */}
      <path d={railPath(hoop)} fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      <path d={railPath(hoop)} fill="none" stroke={CHROME} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
      <path d={railPath(hoop.slice(2))} fill="none" stroke="#FFFFFF" strokeWidth={0.5} strokeLinecap="round" opacity={0.8} />
      {ind(-1)}
      {ind(1)}
      {/* tail-lamp housing + chrome bezel + lens */}
      <Vol c={c} pts={[...lamp(-35.4, 5.8, 4.8), ...lamp(-41.6, 5.4, 4.4)]} fill={PAINT} />
      <path d={smoothClosed(lamp(-41.9, 5, 4).map(c.p))} fill={CHROME} {...st} strokeWidth={LD} />
      <path d={smoothClosed(lamp(-42.3, 3.9, 3).map(c.p))} fill={brake ? TAIL_ON : TAIL_OFF} {...st} strokeWidth={LD} />
      {brake && <path d={smoothClosed(lamp(-42.4, 2.2, 1.4).map(c.p))} fill="#FFC2B8" opacity={0.85} />}
      <path d={`M${f2(c.p(B([-2.6, -63, -42.4])))} L${f2(c.p(B([1.6, -63.4, -42.4])))}`} stroke={brake ? '#FFE0DA' : '#C0453B'} strokeWidth={0.5} strokeLinecap="round" />
      {/* blank number plate (no registration) + plate lamp + reflector */}
      <Face c={c} w={LW} fill="#E9E7E0" pts={[plate(-9.4, 0), plate(9.4, 0), plate(9.4, 1), plate(-9.4, 1)]} />
      <Ln c={c} pts={[plate(-8.6, 0.12), plate(8.6, 0.12), plate(8.6, 0.88), plate(-8.6, 0.88), plate(-8.6, 0.12)]} col="#B9B5AA" w={0.45} />
      <Vol c={c} w={LD} fill={CHROME} pts={[B([-2.4, -57.6, -40]), B([2.4, -57.6, -40]), B([-2.4, -56, -40.6]), B([2.4, -56, -40.6])]} />
      <Face c={c} w={LD} fill="#A11E18" pts={[B([-3.2, -43.4, -41.6]), B([3.2, -43.4, -41.6]), B([3.2, -41.8, -41.6]), B([-3.2, -41.8, -41.6])]} />
    </g>
  );
};

/** Flat ground shadow under the bike (no blur). */
export const ClassicShadow: React.FC<{c: Cam; o?: number}> = ({c, o = 0.2}) => {
  const pts: V[] = [];
  for (let i = 0; i < 40; i++) {
    const t = (i / 40) * Math.PI * 2;
    pts.push(c.p([-3 + 24 * Math.cos(t), 0, 62 + 86 * Math.sin(t)]));
  }
  return <path d={smoothClosed(pts)} fill="#000" opacity={o} />;
};
