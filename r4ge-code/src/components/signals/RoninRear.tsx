import React from 'react';
import {staticFile} from 'remotion';
import {INK, LD, LW} from '../moto/ink';
import {Cam, P3, V, f2, frameMatrix, hull, poly, ringZ, smoothClosed, wheelRing} from './cam';

/**
 * The Captain's TVS-Ronin-225-style roadster (FULL BLACK) seen from behind. v3 = the real bike from the
 * client's photos: fat block rear tyre, short fat carbon can on the right, pillion backrest + flat
 * luggage plate, wide LED strip tail lamp, tail-tidy bar with slim indicators over a BLANK plate,
 * engine-guard hoops either side, tall right mirror / lower left mirror, yellow-black bar pad,
 * red club sticker on the tank top, high front fender blade. Seen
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
const GOLD = '#D0A93C';
const PAD_Y = '#F2C230';
const STITCH = '#C6392E';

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
const Wheel: React.FC<{c: Cam; z: number; r: number; hw: number; rim: number; blocks?: boolean}> = ({c, z, r, hw, rim, blocks}) => {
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
      {/* block tread: cross grooves + a centre groove on the face toward the viewer */}
      {blocks
        ? [-60, -44, -28, -12, 4, 20, 36, 52, 68].map((a) => {
            const t = (a * Math.PI) / 180;
            const yy = y + r * Math.sin(t);
            const zz = z - r * Math.cos(t);
            const k = 0.985;
            return (
              <g key={a}>
                <Ln c={c} pts={[[-hw * 0.9, y + (yy - y) * k, z + (zz - z) * k - 0.2], [-hw * 0.12, yy - 1.6 * Math.cos(t), zz - 1.6 * Math.sin(t)]]} col="#060607" w={0.9} />
                <Ln c={c} pts={[[hw * 0.9, y + (yy - y) * k, z + (zz - z) * k - 0.2], [hw * 0.12, yy + 1.6 * Math.cos(t), zz + 1.6 * Math.sin(t)]]} col="#060607" w={0.9} />
              </g>
            );
          })
        : null}
      {blocks ? <Ln c={c} pts={[-70, -50, -30, -10, 10, 30, 50, 70].map((a) => [0, y + r * Math.sin((a * Math.PI) / 180), z - r * Math.cos((a * Math.PI) / 180)] as P3)} col="#0B0B0C" w={0.7} /> : null}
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
      // right mirror stands tall on a long stalk; the left one sits lower and further out (as on the real bike)
      const ctr: P3 = s > 0 ? B([34.5, -137, 90]) : B([-39.5, -121.5, 86]);
      const glass = ringZ(ctr[0], ctr[1], ctr[2] - 0.6, 5.2, 3.6, 28).map(c.p);
      const shell = ringZ(ctr[0], ctr[1], ctr[2], 6, 4.4, 28).map(c.p);
      const g0 = c.p([ctr[0] - 1.6, ctr[1] - 2.4, ctr[2] - 0.6]);
      const g1 = c.p([ctr[0] + 2.2, ctr[1] + 1.2, ctr[2] - 0.6]);
      return (
        <g key={s}>
          <Tube3 c={c} a={B([s * 29, -107.5, 90])} b={s > 0 ? B([33.6, -132.6, 90]) : B([-36.6, -119, 87])} w={1.3} fill={SATIN} />
          <path d={smoothClosed(shell)} fill={BLACK} {...st} strokeWidth={LW} />
          <path d={smoothClosed(glass)} fill="#59646F" {...st} strokeWidth={LD} />
          <path d={`M${f2(g0)} L${f2(g1)}`} stroke="#A9B4BE" strokeWidth={1.1} strokeLinecap="round" opacity={0.8} />
        </g>
      );
    };
    const fender: P3[] = [];
    // HIGH fender: a long thin blade on the lower yoke, well clear of the tyre (sprung)
    for (const [z, y, hw] of [[107, -70, 5], [116, -75, 7], [140, -75.6, 6.6], [152, -71.4, 4]] as [number, number, number][]) {
      for (const x of [-hw, hw]) fender.push([x, y, z], [x * 0.6, y - 1.4, z]);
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
        {/* round instrument pod left of centre, phone on its mount right of centre */}
        <path d={smoothClosed(ringZ(-11.5, -112.6, 89, 4.6, 4.6, 20).map(B).map(c.p))} fill="#141517" {...st} strokeWidth={LW} />
        <path d={smoothClosed(ringZ(-11.5, -112.6, 88.6, 3.5, 3.5, 20).map(B).map(c.p))} fill="#27323B" {...st} strokeWidth={LD} />
        <Ln c={c} pts={[[-13.4, -113.8, 88.5], [-10.4, -114.6, 88.5]].map(B)} col="#7FA7B8" w={0.7} />
        <Tube3 c={c} a={B([13, -106.6, 89])} b={B([13.6, -112, 88.6])} w={1.3} fill={SATIN} />
        <Face c={c} w={LW} fill="#141517" pts={[[10, -121.6, 88.4], [17.4, -121.6, 88.4], [17.4, -110.4, 87.6], [10, -110.4, 87.6]].map(B)} />
        <Face c={c} w={0} fill="#232D36" pts={[[10.9, -120.6, 88.3], [16.5, -120.6, 88.3], [16.5, -111.4, 87.5], [10.9, -111.4, 87.5]].map(B)} />
        {/* yellow / black bar pad on the cross-brace (blank: no words) */}
        <Tube3 c={c} a={B([-8.6, -108.6, 88])} b={B([8.6, -108.6, 88])} w={4.4} fill={PAD_Y} line={LW * 0.7} />
        {[-5.6, -1.6, 2.4, 6.4].map((x) => (
          <Ln key={x} c={c} pts={[[x - 1.4, -110.4, 87.7], [x + 0.6, -106.8, 87.7]].map(B)} col="#141416" w={1.3} />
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
        {/* solid core: engine block + under-seat body (airbox, battery box, frame), so no background shows through the bike */}
        <Vol c={c} fill="#1A1B1E" pts={[[-12, -20, 60], [12, -20, 60], [-13, -52, 56], [13, -52, 56], [-12, -20, 98], [12, -20, 98], [-11, -84, 100], [11, -84, 100], [-12, -84, 56], [12, -84, 56]].map(B)} />
        <Vol c={c} fill="#141518" pts={[[-11, -84, 2], [11, -84, 2], [-12, -84, 58], [12, -84, 58], [-11, -46, 36], [11, -46, 36], [-12, -40, 58], [12, -40, 58], [-10, -66, 4], [10, -66, 4]].map(B)} />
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
        {/* red club sticker on the tank top, near the filler (always the supplied artwork, never typeset) */}
        <g transform={frameMatrix(c, B([0, -104.3, 80]), [1, 0, 0], [0, 0.12, -1])}>
          <image href={staticFile('brand/r4ge-sticker.png')} x={-4.6} y={-2.56} width={9.2} height={5.12} preserveAspectRatio="none" />
          <rect x={-4.6} y={-2.56} width={9.2} height={5.12} rx={0.5} fill="none" stroke={INK} strokeWidth={LD * 0.8} />
        </g>
        <path d={smoothClosed(ringZ(0, -104.8, 90, 3, 3, 16).map(B).map(c.p))} fill={METAL} {...st} strokeWidth={LD} />
        {/* engine-guard hoops, one either side */}
        {[-1, 1].map((s) => (
          <g key={s}>
            <Tube3 c={c} a={B([s * 11, -44.6, 94])} b={B([s * 22.5, -47, 97])} w={3.2} fill="#18191C" />
            <Tube3 c={c} a={B([s * 11, -69.4, 97])} b={B([s * 22.5, -68, 99])} w={3.2} fill="#18191C" />
            <Tube3 c={c} a={B([s * 23.4, -65.6, 99])} b={B([s * 23.4, -49.4, 97.4])} w={3.4} fill="#18191C" />
            <Ln c={c} pts={[[s * 23.4 + 0.7, -65, 98.8], [s * 23.4 + 0.7, -51, 97.4]].map(B)} col="#6A6F77" w={0.6} />
          </g>
        ))}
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
      {/* inner body behind the tyre: closes the gap between seat, side panels and wheel */}
      <Vol c={c} fill="#121316" pts={[[-10.4, -83, -8], [10.4, -83, -8], [-12, -83, 30], [12, -83, 30], [-10.4, -58, 14], [10.4, -58, 14], [-11, -44, 38], [11, -44, 38]].map(B)} />
      <Wheel c={c} z={0} r={RR} hw={7.8} rim={21.6} blocks />
      {/* hugger over the top of the tyre + side covers down to it */}
      <Vol
        c={c}
        fill="#1B1C1F"
        pts={[100, 112, 124, 136, 148].flatMap((a) => {
          const t = (a * Math.PI) / 180;
          const r = RR + 3.4;
          return [-8.8, 8.8].map((x) => [x, -RR - r * Math.sin(t), r * Math.cos(t) + 6] as P3);
        })}
      />
      <Vol c={c} fill={BLACK} pts={[[-10, -82, -12], [10, -82, -12], [-11.4, -82, 26], [11.4, -82, 26], [-9, -65.4, -8], [9, -65.4, -8], [-10.4, -62, 22], [10.4, -62, 22]].map(B)} />
      <Ln c={c} pts={[[-10.6, -78, -9], [-11.8, -77, 22]].map(B)} col={HI} w={0.8} o={0.8} />
      {/* gold rear caliper + short fat carbon can on the right, slightly upswept */}
      <Vol c={c} w={LD} fill={GOLD} pts={[[8.4, -44.6, -7], [11.4, -44.6, -7], [8.4, -38.6, -8.4], [11.4, -38.6, -8.4], [8.4, -44, -1], [11.4, -44, -1]]} />
      <Tube3 c={c} a={B([15, -22, 62])} b={B([17.6, -22.6, 38])} w={5.2} fill="#1A1B1E" />
      <Vol c={c} fill="#17181A" pts={[...ringZ(18, -23.8 + bob, 32, 5.8, 5.8, 18), ...ringZ(18, -34.4 + bob, -9, 6.7, 6.7, 18)]} />
      <Ln c={c} pts={[[14.6, -28.6, 30], [14.2, -39.4, -8]].map(B)} col="#3C4046" w={0.5} />
      <Ln c={c} pts={[[20, -29.2, 30], [20.4, -40.6, -8]].map(B)} col="#70757D" w={0.9} />
      <Ln c={c} pts={[[22.6, -27.6, 30], [23.4, -38.6, -8]].map(B)} col="#3C4046" w={0.5} />
      <Vol c={c} fill="#222327" pts={[...ringZ(18, -34.4 + bob, -9, 6.7, 6.7, 18), ...ringZ(18, -36.4 + bob, -17, 4.4, 4.4, 18)]} />
      <path d={smoothClosed(ringZ(18, -36.5 + bob, -17.2, 3.6, 3.6, 18).map(c.p))} fill="#33363B" {...st} strokeWidth={LD} />
      <path d={smoothClosed(ringZ(18, -36.5 + bob, -17.3, 2.5, 2.5, 18).map(c.p))} fill={INK} />
      {/* rear sprocket + chain + guard (left side) */}
      <path d={smoothClosed(wheelRing(-10.2, -RR, 0, 9.4, 30).map(c.p))} fill="#2E3034" {...st} strokeWidth={LD} />
      <Ln c={c} pts={[[-10.4, -RR - 9.6, 0], [-10.4, -46.6, 56]]} col="#55585E" w={1.3} />
      <Ln c={c} pts={[[-10.4, -RR + 9.6, 0], [-10.4, -31.4, 56]]} col="#55585E" w={1.3} />
      <Tube3 c={c} a={[-11, -RR, 0.5]} b={B([-11, -44, 47])} w={5.8} fill={BLACK} line={LW} />
      <Face c={c} fill={BLACK} w={LD} pts={[[-12, -41.8, 3], [-12, -48.8, 40], [-12, -46.2, 41], [-12, -39.4, 4]].map(B)} />
      {/* seat (pillion part shows behind the rider) */}
      <Vol c={c} pts={seat} fill="#18191B" />
      <path d={`M${[[-6, -86.2, -18], [-10.6, -86.6, 2], [-12.6, -85, 24]].map((p) => f2(c.p(B(p)))).join(' L')}`} fill="none" stroke={STITCH} strokeWidth={0.5} strokeDasharray="1.2 0.9" />
      <path d={`M${[[-10, -86.6, 8], [0, -87.4, 9], [10, -86.6, 8]].map((p) => f2(c.p(B(p)))).join(' L')}`} fill="none" stroke={STITCH} strokeWidth={0.5} strokeDasharray="1.2 0.9" />
    </g>
  );
};

/** Rear end in front of the rider (draw AFTER the rider's body, BEFORE the signalling arm). */
export const RoninNear: React.FC<RoninRearProps> = ({c, brake = false, bob = 0}) => {
  const B = (p: readonly number[]): P3 => [p[0], p[1] + bob, p[2]];
  const tail: P3[] = [
    ...ringZ(0, -79.6, -17.6, 9.6, 3, 16),
    ...ringZ(0, -79.4, -6, 11.2, 4.6, 16),
    ...ringZ(0, -80, 6, 11.8, 6, 16),
  ].map(B);
  const lamp = ringZ(0, -78.6, -18.2, 8.6, 1.5, 24).map(B).map(c.p);
  const plate = (u: number, v: number): P3 => B([u, -64.6 + v * 9.4, -29 - v * 7.4]);
  // slim LED indicators on the tail-tidy bar
  const ind = (s: number) => {
    const a: P3 = B([s * 12.4, -66.6, -26.6]);
    const b: P3 = B([s * 20.6, -66.8, -25.6]);
    const A = c.p(a);
    const Bq = c.p(b);
    return (
      <g key={s}>
        <Tube3 c={c} a={B([s * 5, -66.4, -26.8])} b={a} w={1.5} fill={SATIN} />
        <line x1={A[0]} y1={A[1]} x2={Bq[0]} y2={Bq[1]} stroke={INK} strokeWidth={3.3} strokeLinecap="round" />
        <line x1={A[0]} y1={A[1]} x2={Bq[0]} y2={Bq[1]} stroke="#141416" strokeWidth={2.3} strokeLinecap="round" />
        <line x1={A[0] + (Bq[0] - A[0]) * 0.18} y1={A[1] + (Bq[1] - A[1]) * 0.18} x2={A[0] + (Bq[0] - A[0]) * 0.86} y2={A[1] + (Bq[1] - A[1]) * 0.86} stroke={AMBER_OFF} strokeWidth={1} strokeLinecap="round" />
      </g>
    );
  };
  const rackY = -88.4;
  const rack: P3[] = [[-9, rackY, -16.5], [9, rackY, -16.5], [15.5, rackY, -22], [15.5, rackY, -36], [12.5, rackY, -39], [-12.5, rackY, -39], [-15.5, rackY, -36], [-15.5, rackY, -22]].map(B);
  const pad: P3[] = [...ringZ(0, -97.4, -21.6, 12.6, 5.6, 20), ...ringZ(0, -97.8, -17.4, 13.4, 6, 20)].map(B);
  return (
    <g>
      {/* long gloss rear fender + tail-tidy hanger */}
      <Vol c={c} fill={BLACK} pts={[[-7.4, -71, 4], [7.4, -71, 4], [-7.6, -73.4, -16], [7.6, -73.4, -16], [-5, -70.6, -29.6], [5, -70.6, -29.6], [-6.6, -69.6, -16], [6.6, -69.6, -16]].map(B)} />
      <Ln c={c} pts={[[4.6, -73.2, -14], [3.6, -71.2, -28.6]].map(B)} col="#5E6268" w={0.8} />
      <Face c={c} w={LD} fill="#A11E18" pts={[[-1.2, -71.2, -29.8], [1.2, -71.2, -29.8], [1.2, -70.2, -29.9], [-1.2, -70.2, -29.9]].map(B)} />
      <Tube3 c={c} a={B([0, -70.4, -24])} b={B([0, -66.4, -27])} w={2.2} fill={SATIN} />
      {ind(-1)}
      {ind(1)}
      {/* blank number plate (no registration) + plate lamp */}
      <Face c={c} w={LW} fill="#E9E7E0" pts={[plate(-10, 0), plate(10, 0), plate(10, 1), plate(-10, 1)]} />
      <Ln c={c} pts={[plate(-9.2, 0.1), plate(9.2, 0.1), plate(9.2, 0.9), plate(-9.2, 0.9), plate(-9.2, 0.1)]} col="#B9B5AA" w={0.45} />
      <Vol c={c} w={LD} fill={SATIN} pts={[B([-2.4, -66.4, -28]), B([2.4, -66.4, -28]), B([-2.4, -64.6, -28.8]), B([2.4, -64.6, -28.8])]} />
      {/* solid under-tail: joins the tail unit to the fender */}
      <Vol c={c} fill="#141518" pts={[[-9, -79, -16], [9, -79, -16], [-10.4, -79, 6], [10.4, -79, 6], [-7, -71.6, -17], [7, -71.6, -17], [-8, -70, 5], [8, -70, 5]].map(B)} />
      {/* tail unit + wide LED strip tail lamp */}
      <Vol c={c} pts={tail} fill={BLACK} />
      <path d={smoothClosed(lamp)} fill={brake ? TAIL_ON : TAIL_OFF} {...st} strokeWidth={LD} />
      <path d={`M${f2(c.p(B([-6.4, -79, -18.4])))} L${f2(c.p(B([6.4, -79, -18.4])))}`} stroke={brake ? '#FFC2B8' : '#D0544A'} strokeWidth={0.5} strokeLinecap="round" />
      {/* tubular rail, flat laser-cut luggage plate (blank cut-outs), backrest on two posts */}
      {[-1, 1].map((s) => (
        <Tube3 key={s} c={c} a={B([s * 12.6, -70, 8])} b={B([s * 11, -87.4, -18])} w={2} fill="#1B1C1F" />
      ))}
      <Face c={c} w={LW} fill="#202125" pts={rack} />
      {[-1, 1].map((s) => (
        <Face key={s} c={c} w={0} fill="#0B0B0C" pts={[[s * 4, rackY, -25], [s * 12.6, rackY, -25], [s * 12.6, rackY, -29.6], [s * 4, rackY, -29.6]].map(B)} />
      ))}
      <Face c={c} w={0} fill="#0B0B0C" pts={[[-9, rackY, -32.6], [9, rackY, -32.6], [9, rackY, -36], [-9, rackY, -36]].map(B)} />
      <Ln c={c} pts={[[-12.5, rackY, -39], [12.5, rackY, -39], [15.5, rackY, -36]].map(B)} col="#6A6F77" w={0.6} />
      {[-1, 1].map((s) => (
        <Tube3 key={'p' + s} c={c} a={B([s * 6, rackY, -19.6])} b={B([s * 6, -93, -19.6])} w={1.8} fill={SATIN} />
      ))}
      <Vol c={c} pts={pad} fill="#18191B" />
      <Ln c={c} pts={[[-9.6, -101.4, -21.8], [0, -102.2, -21.8], [9.6, -101.4, -21.8]].map(B)} col="#8E939A" w={0.6} o={0.8} />
      <path d={`M${[[-10, -94.6, -21.8], [0, -94, -21.8], [10, -94.6, -21.8]].map((p) => f2(c.p(B(p)))).join(' L')}`} fill="none" stroke={STITCH} strokeWidth={0.45} strokeDasharray="1.1 0.8" />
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
