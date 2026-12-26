import React from 'react';
import {EASE, ramp} from '../../../../lib/anim';
import {ARMOUR, ARMOUR_HI, BLACK_HI, Backdrop, Bolt, D, GLOVE, GLOVE_HI, GLOVE_SH, Glint, INK, PointHand, RUBBER, RUBBER_HI, SEAM, STEEL, STEEL_HI, STEEL_SH, Sleeve, W, XY, arc, capsule, lerp, pol, pt} from './art';
import {Badge, GOOD, RED, Ring} from './ui';

/**
 * C, chassis (panel units). Engine off, the chain does not move while the hand is near it.
 *   ChainSlack   the lower run of the chain from the bike's LEFT: a finger comes up from below and lifts it at mid-run, twice;
 *                an amber bracket shows the play (no figure: it is in the manual); then a wet line of lubricant runs along the run
 *   TeethAndShock  left, a sound sprocket tooth form over a worn, hooked one; right, the rear shock: a hand on the seat presses once,
 *                the spring closes and comes back smoothly; glints on the mounting bolts
 */
const R: XY = [654, 236]; // rear axle
const PR = 150; // pitch radius of the rear sprocket
const N = 40, PITCH = (2 * Math.PI * PR) / N;
const FB: XY = [-150, 300], FT: XY = [-150, 196]; // where the two runs meet the front sprocket (off the panel)
const AB = 90 + (Math.atan2(386 - FB[1], R[0] - FB[0]) * 180) / Math.PI, AT = 270 - (Math.atan2(FT[1] - 86, R[0] - FT[0]) * 180) / Math.PI;
const BT = pol(R, PR, AB), TT = pol(R, PR, AT);
const RUN = Math.hypot(BT[0] - FB[0], BT[1] - FB[1]);
/** pins of the chain: top run, round the sprocket, lower run; `dev` = how far the middle of the lower run is off the straight line (+ down) */
const pins = (dev: number): [number, number][] => {
  const out: [number, number][] = [];
  const lt = Math.hypot(TT[0] - FT[0], TT[1] - FT[1]), nt = Math.floor(lt / PITCH);
  for (let k = nt; k >= 1; k--) { const u = (k * PITCH) / lt; out.push([lerp(TT[0], FT[0], u), lerp(TT[1], FT[1], u) + 14 * 4 * u * (1 - u)]); }
  const step = 360 / N, na = Math.round((AB + 360 - AT) / step);
  for (let k = 0; k <= na; k++) out.push(pol(R, PR, AT + ((AB + 360 - AT) * k) / na));
  const nb = Math.floor(RUN / PITCH);
  for (let k = 1; k <= nb; k++) { const u = (k * PITCH) / RUN; out.push([lerp(BT[0], FB[0], u), lerp(BT[1], FB[1], u) + dev * 4 * u * (1 - u)]); }
  return out;
};
const Chain: React.FC<{dev: number}> = ({dev}) => {
  const p = pins(dev);
  return (
    <g strokeLinecap="round">
      {p.slice(0, -1).map((a, i) => (i % 2 ? <path key={i} d={capsule(a, p[i + 1], 15, 15)} fill="#6F757D" stroke={INK} strokeWidth={2.4} /> : null))}
      {p.slice(0, -1).map((a, i) => (i % 2 ? null : <path key={i} d={capsule(a, p[i + 1], 21, 21)} fill="#B4BAC1" stroke={INK} strokeWidth={2.6} />))}
      {p.slice(0, -1).map((a, i) => (i % 2 ? null : <path key={`h${i}`} d={`M ${(a[0] + 2).toFixed(1)} ${(a[1] - 6).toFixed(1)} L ${(p[i + 1][0] - 2).toFixed(1)} ${(p[i + 1][1] - 6).toFixed(1)}`} stroke="#EEF0F2" strokeWidth={2.6} opacity={0.8} />))}
      {p.map((a, i) => <circle key={`p${i}`} cx={a[0]} cy={a[1]} r={4.6} fill="#E9ECEF" stroke={INK} strokeWidth={1.8} />)}
    </g>
  );
};
const sprocketPath = (c: XY, n: number, rr: number, rt: number, off: number) => {
  const st = 360 / n, pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = off + i * st;
    for (const [da, r] of [[-0.5, rr], [-0.3, rr + 2], [-0.14, rt - 2], [0, rt], [0.14, rt - 2], [0.3, rr + 2]] as const) pts.push(pt(pol(c, r, a + da * st)));
  }
  return `M ${pts.join(' L ')} Z`;
};
const RearEnd: React.FC = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    {/* tyre and alloy rim behind everything */}
    <circle cx={R[0]} cy={R[1]} r={445} fill={RUBBER} stroke={INK} strokeWidth={W + 1} />
    <path d={arc(R, 424, 100, 250)} stroke="#34373C" strokeWidth={4} fill="none" /><path d={arc(R, 380, 100, 250)} stroke={RUBBER_HI} strokeWidth={3} fill="none" opacity={0.8} />
    {Array.from({length: 26}, (_, i) => { const a = 98 + i * 6; return <path key={i} d={`M ${pt(pol(R, 428, a))} L ${pt(pol(R, 443, a + 1.6))}`} stroke="#060607" strokeWidth={5} />; })}
    <circle cx={R[0]} cy={R[1]} r={334} fill="#1C1D20" stroke={INK} strokeWidth={W} /><circle cx={R[0]} cy={R[1]} r={300} fill="#D8D1C4" stroke={INK} strokeWidth={W} />
    {[10, 82, 154, 226, 298].flatMap((a) => [a - 7, a + 7]).map((a) => <path key={a} d={`M ${pt(pol(R, 70, a - 7))} L ${pt(pol(R, 304, a - 2.4))} L ${pt(pol(R, 304, a + 2.4))} L ${pt(pol(R, 70, a + 7))} Z`} fill="#2B2D31" stroke={INK} strokeWidth={W - 1} />)}
    <circle cx={R[0]} cy={R[1]} r={86} fill="#25272B" stroke={INK} strokeWidth={W} />
    {/* sprocket: toothed steel ring with lightening holes, bolted to its carrier */}
    <path d={sprocketPath(R, N, PR - 9, PR + 9, 360 / N / 2)} fill={STEEL} stroke={INK} strokeWidth={D + 0.6} />
    <circle cx={R[0]} cy={R[1]} r={PR - 16} fill="none" stroke={STEEL_HI} strokeWidth={4} opacity={0.8} />
    {[0, 60, 120, 180, 240, 300].map((a) => { const c = pol(R, 104, a + 30); return <ellipse key={a} cx={c[0]} cy={c[1]} rx={26} ry={17} transform={`rotate(${a + 120} ${c[0]} ${c[1]})`} fill="#25272B" stroke={INK} strokeWidth={D} />; })}
    {[0, 60, 120, 180, 240, 300].map((a) => { const c = pol(R, 78, a); return <Bolt key={a} x={c[0]} y={c[1]} r={10} />; })}
  </g>
);
const Swingarm: React.FC = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    {/* rear shock, behind the arm */}
    <path d="M 596 214 L 520 -30" stroke={INK} strokeWidth={30} /><path d="M 596 214 L 520 -30" stroke="#26282C" strokeWidth={20} />
    {[0, 1, 2, 3, 4, 5].map((i) => { const y = 176 - i * 36, x = 584 - i * 11.2; return <g key={i}><path d={`M ${x - 36} ${y + 16} L ${x + 36} ${y - 12}`} stroke={INK} strokeWidth={17} /><path d={`M ${x - 36} ${y + 16} L ${x + 36} ${y - 12}`} stroke="#C9CDD3" strokeWidth={9} /></g>; })}
    {/* box-section arm from the pivot to the axle plate, with the adjuster and its marks */}
    <path d="M -40 186 L 560 206 Q 720 196 724 236 Q 722 280 560 276 L -40 290 Z" fill="#3A3D43" stroke={INK} strokeWidth={W} />
    <path d="M -30 198 L 556 216 Q 660 212 700 222" stroke="#6A6F77" strokeWidth={5} fill="none" />
    <path d="M -40 276 L 560 264 Q 690 268 716 250 Q 716 278 560 276 L -40 290 Z" fill="#000000" opacity={0.3} />
    <rect x={560} y={214} width={150} height={46} rx={10} fill="#1D1E21" stroke={INK} strokeWidth={D + 1} />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${574 + i * 9} 204 v ${i % 2 ? 7 : 11}`} stroke="#E9ECEF" strokeWidth={3} />)}
    <Bolt x={R[0]} y={R[1]} r={27} /><Bolt x={736} y={237} r={12} fill={STEEL_SH} />
    <Bolt x={596} y={206} r={13} />
    {/* chain guard over the top run */}
    <path d="M -40 96 L 470 44 Q 520 40 530 62 L 524 92 L -40 158 Z" fill="#1D1E21" stroke={INK} strokeWidth={W} />
    <path d="M -30 108 L 470 56" stroke={BLACK_HI} strokeWidth={5} /><Bolt x={120} y={120} r={9} fill={STEEL_SH} /><Bolt x={440} y={78} r={9} fill={STEEL_SH} />
  </g>
);
export type SlackTimes = {from: number; touch: number; lift: number; lube: number};
/** how far the finger has lifted the run, 0..1: up, down, up, down */
const lifted = (f: number, t: SlackTimes) =>
  ramp(f, t.lift, t.lift + 6, EASE.inOut) * (1 - ramp(f, t.lift + 8, t.lift + 14, EASE.inOut)) + ramp(f, t.lift + 16, t.lift + 22, EASE.inOut) * (1 - ramp(f, t.lift + 24, t.lift + 30, EASE.inOut));
const SAG = 13, UP = 40;
const MID: XY = [lerp(BT[0], FB[0], 0.5), lerp(BT[1], FB[1], 0.5)];
export const SLACK_BRACKET: XY = [MID[0] + 150, MID[1] - 4];
export const ChainSlack: React.FC<{f: number; t: SlackTimes}> = ({f, t}) => {
  const k = lifted(f, t), dev = SAG - UP * k;
  const come = ramp(f, t.touch - 22, t.touch, EASE.out), go = ramp(f, t.lift + 32, t.lift + 46, EASE.in);
  const fy = MID[1] + dev + 14 + 420 * (1 - come) + 440 * go;
  const br = ramp(f, t.lift + 2, t.lift + 8);
  const lu = ramp(f, t.lube, t.lube + 20, EASE.inOut);
  const bx = SLACK_BRACKET[0], yLo = MID[1] + SAG * 0.9 + 16, yHi = MID[1] + (SAG - UP) * 0.9 - 16;
  return (
    <g>
      <Backdrop floorY={R[1] + 445 - 4} shadow={[R[0] - 30, 330, 18]} />
      <RearEnd />
      <Chain dev={dev} />
      <Swingarm />
      {/* fresh lubricant: a wet amber line along the lower run, laid from the sprocket forward */}
      {lu > 0.01 ? (
        <g strokeLinecap="round" fill="none">
          <path d={`M ${pt(BT)} Q ${MID[0].toFixed(1)} ${(MID[1] + dev * 2).toFixed(1)} ${pt(FB)}`} stroke="#F2B63C" strokeWidth={9} opacity={0.75} strokeDasharray={`${(RUN * lu).toFixed(1)} 2000`} />
          <circle cx={lerp(BT[0], FB[0], lu)} cy={lerp(BT[1], FB[1], lu) + dev * 4 * lu * (1 - lu)} r={12 * Math.sin(Math.PI * Math.min(1, lu * 1.02))} fill="#FFFFFF" opacity={0.9} />
        </g>
      ) : null}
      {/* the play, shown not numbered */}
      {br > 0.01 ? (
        <g opacity={br} strokeLinecap="round" fill="none">
          {[14, 7].map((w, i) => <path key={i} d={`M ${bx - 20} ${yHi} H ${bx + 20} M ${bx - 20} ${yLo} H ${bx + 20} M ${bx} ${yHi} V ${yLo}`} stroke={i ? '#FFB81F' : INK} strokeWidth={w} />)}
        </g>
      ) : null}
      <g transform={`translate(${MID[0].toFixed(1)} ${fy.toFixed(1)}) scale(0.86)`}>
        <Sleeve a={[26, 330]} b={[70, 760]} wa={120} wb={150} />
        <PointHand curl={k} />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ sprocket teeth, and the rear shock */
const toothRow = (c: XY, n: number, rr: number, h: number, a0: number, a1: number, worn: boolean) => {
  const st = 360 / n, pts: string[] = [];
  const prof: readonly (readonly [number, number])[] = worn
    ? [[-0.5, -0.06], [-0.3, -0.1], [-0.06, 0.1], [0.2, 0.7], [0.36, 0.98], [0.4, 0.5], [0.44, 0.06]]
    : [[-0.5, 0], [-0.36, 0.02], [-0.22, 0.56], [-0.12, 0.94], [0, 1], [0.12, 0.94], [0.22, 0.56], [0.36, 0.02]];
  for (let a = a0; a <= a1; a += st) for (const [da, r] of prof) pts.push(pt(pol(c, rr + r * h, a + da * st)));
  return `M ${pt(pol(c, rr - 150, a0 - st))} L ${pts.join(' L ')} L ${pt(pol(c, rr - 150, a1 + st))} Z`;
};
const Teeth: React.FC<{y: number; worn?: boolean}> = ({y, worn}) => {
  const c: XY = [204, y + 620];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={toothRow(c, 30, 520, 62, 240, 300, !!worn)} fill={STEEL} stroke={INK} strokeWidth={W} />
      <path d={arc(c, 496, 246, 294)} stroke={STEEL_HI} strokeWidth={6} fill="none" opacity={0.9} />
      <path d={arc(c, 452, 246, 294)} stroke={STEEL_SH} strokeWidth={5} fill="none" opacity={0.7} />
      {[258, 282].map((a) => { const p = pol(c, 430, a); return <ellipse key={a} cx={p[0]} cy={p[1]} rx={44} ry={24} transform={`rotate(${a + 90} ${p[0]} ${p[1]})`} fill="#3A3D43" stroke={INK} strokeWidth={D + 1} />; })}
    </g>
  );
};
const ShockRig: React.FC<{c: number}> = ({c}) => {
  // upper mount (on the frame, under the seat) comes down by c; the lower mount on the swingarm stays
  const DY = 92;
  const up: XY = [574, 170 + DY + c], lo: XY = [650, 580];
  const ax: XY = [lo[0] - up[0], lo[1] - up[1]], len = Math.hypot(ax[0], ax[1]), u: XY = [ax[0] / len, ax[1] / len], n: XY = [-u[1], u[0]];
  const at = (d: number, s = 0): XY => [up[0] + u[0] * d + n[0] * s, up[1] + u[1] * d + n[1] * s];
  const s0 = 70, s1 = len - 46, coils = 8;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* rear tyre and swingarm below */}
      <circle cx={900} cy={640} r={330} fill={RUBBER} stroke={INK} strokeWidth={W + 1} /><path d={arc([900, 640], 304, 180, 262)} stroke="#34373C" strokeWidth={4} fill="none" />
      <path d="M 400 592 L 760 552 Q 800 552 800 584 Q 800 622 760 624 L 400 672 Z" fill="#3A3D43" stroke={INK} strokeWidth={W} /><path d="M 410 604 L 756 564" stroke="#6A6F77" strokeWidth={5} />
      {/* damper: rod below, body above, inside the spring */}
      <path d={`M ${pt(at(len * 0.5))} L ${pt(lo)}`} stroke={INK} strokeWidth={24} /><path d={`M ${pt(at(len * 0.5))} L ${pt(lo)}`} stroke="#DDE1E5" strokeWidth={14} />
      <path d={`M ${pt(at(20))} L ${pt(at(len * 0.56))}`} stroke={INK} strokeWidth={50} strokeLinecap="butt" /><path d={`M ${pt(at(22))} L ${pt(at(len * 0.56 - 2))}`} stroke="#26282C" strokeWidth={40} strokeLinecap="butt" />
      <path d={`M ${pt(at(26, -12))} L ${pt(at(len * 0.54, -12))}`} stroke={BLACK_HI} strokeWidth={5} />
      {/* spring seats and coils */}
      <path d={`M ${pt(at(s0 - 10, -52))} L ${pt(at(s0 - 10, 52))}`} stroke={INK} strokeWidth={22} /><path d={`M ${pt(at(s0 - 10, -52))} L ${pt(at(s0 - 10, 52))}`} stroke={STEEL} strokeWidth={12} />
      <path d={`M ${pt(at(s1 + 10, -52))} L ${pt(at(s1 + 10, 52))}`} stroke={INK} strokeWidth={22} /><path d={`M ${pt(at(s1 + 10, -52))} L ${pt(at(s1 + 10, 52))}`} stroke={STEEL} strokeWidth={12} />
      {Array.from({length: coils}, (_, i) => {
        const d0 = lerp(s0, s1, i / coils), d1 = lerp(s0, s1, (i + 0.72) / coils);
        return <g key={i}><path d={`M ${pt(at(d0, -46))} L ${pt(at(d1, 46))}`} stroke={INK} strokeWidth={24} /><path d={`M ${pt(at(d0, -46))} L ${pt(at(d1, 46))}`} stroke="#C9CDD3" strokeWidth={14} /><path d={`M ${pt(at(d0 - 3, -40))} L ${pt(at(d1 - 3, 30))}`} stroke="#FFFFFF" strokeWidth={3} opacity={0.7} /></g>;
      })}
      <circle cx={lo[0]} cy={lo[1]} r={30} fill="#26282C" stroke={INK} strokeWidth={W} /><Bolt x={lo[0]} y={lo[1]} r={15} />
      {/* frame rail, side panel and seat: all of it comes down with the hand */}
      <g transform={`translate(0 ${(c + DY).toFixed(1)})`}>
        <path d="M 400 196 L 830 150" stroke={INK} strokeWidth={48} /><path d="M 400 196 L 830 150" stroke="#26282C" strokeWidth={38} /><path d="M 400 184 L 830 138" stroke={BLACK_HI} strokeWidth={4} />
        <path d="M 400 60 L 500 60 Q 540 150 520 190 L 400 204 Z" fill="#1D1E21" stroke={INK} strokeWidth={W} />
        <path d="M 400 40 C 520 20 700 30 830 60 L 830 132 C 700 116 540 112 400 126 Z" fill="#17181A" stroke={INK} strokeWidth={W} />
        <path d="M 410 54 C 520 36 700 44 822 72" stroke="#4A4E55" strokeWidth={5} fill="none" /><path d="M 400 104 C 540 92 700 96 830 112" stroke="#34373C" strokeWidth={3} fill="none" strokeDasharray="10 8" />
        <circle cx={574} cy={170} r={30} fill="#26282C" stroke={INK} strokeWidth={W} /><Bolt x={574} y={170} r={15} />
        {/* the hand, flat on the seat */}
        <Sleeve a={[716, -22]} b={[900, -330]} wa={112} wb={150} />
        <path d="M 676 -44 L 760 -12 L 742 28 L 660 0 Z" fill={GLOVE} stroke={INK} strokeWidth={W} /><path d="M 690 -30 L 748 -8 L 742 6 L 684 -16 Z" fill={GLOVE_SH} stroke={INK} strokeWidth={D} />
        <path d={capsule([690, 6], [560, 22], 62, 46)} fill={GLOVE} stroke={INK} strokeWidth={W} />
        <path d="M 690 -18 L 566 4" stroke={GLOVE_HI} strokeWidth={5} opacity={0.8} />
        <path d="M 610 2 L 606 40 M 636 -2 L 634 36" stroke={SEAM} strokeWidth={3} opacity={0.6} />
        <path d="M 640 -24 C 660 -34 690 -30 704 -16 C 690 -6 660 -6 640 -8 Z" fill={ARMOUR} stroke={INK} strokeWidth={D} /><path d="M 652 -22 C 664 -26 680 -24 690 -18" stroke={ARMOUR_HI} strokeWidth={3} fill="none" />
        <path d={capsule([668, 28], [612, 42], 34, 26)} fill={GLOVE} stroke={INK} strokeWidth={W} />
      </g>
    </g>
  );
};
export type TeethTimes = {from: number; press: number; bolts: number};
export const TeethAndShock: React.FC<{f: number; t: TeethTimes}> = ({f, t}) => {
  const c = 44 * ramp(f, t.press, t.press + 8, EASE.inOut) * (1 - ramp(f, t.press + 10, t.press + 24, EASE.inOut));
  return (
    <g>
      <rect x={0} y={0} width={409} height={350} fill="#DCE5D6" /><rect x={0} y={350} width={409} height={350} fill="#EBD9D2" />
      <clipPath id="gh-a"><rect x={0} y={0} width={409} height={348} /></clipPath><clipPath id="gh-b"><rect x={0} y={352} width={409} height={348} /></clipPath>
      <g clipPath="url(#gh-a)"><Teeth y={0} /></g>
      <g clipPath="url(#gh-b)"><Teeth y={350} worn /></g>
      <clipPath id="gh-c"><rect x={412} y={0} width={406} height={700} /></clipPath>
      <rect x={409} y={0} width={409} height={700} fill="#E6E0D4" />
      <g clipPath="url(#gh-c)"><ShockRig c={c} /></g>
      {/* how far it gives: a bracket beside the spring while it is pressed */}
      {c > 2 ? <g stroke={INK} strokeLinecap="round" fill="none" transform="translate(0 92)"><path d={`M 470 ${250} V ${250 + c}`} strokeWidth={14} /><path d={`M 470 250 V ${250 + c}`} stroke="#58B7FF" strokeWidth={7} /><path d={`M 456 ${250 + c} L 470 ${264 + c} L 484 ${250 + c}`} strokeWidth={14} /><path d={`M 456 ${250 + c} L 470 ${264 + c} L 484 ${250 + c}`} stroke="#58B7FF" strokeWidth={7} /></g> : null}
      <path d="M 409 0 V 700 M 0 350 H 409" stroke={INK} strokeWidth={W + 1} />
      <Badge f={f} at={t.from + 2} x={56} y={56} kind="good" r={32} />
      <Badge f={f} at={t.from + 5} x={56} y={406} kind="bad" r={32} />
      <Ring f={f} at={t.from + 8} x={236} y={474} r={74} color={RED} />
      <Ring f={f} at={t.from + 6} x={204} y={118} r={74} color={GOOD} />
      <Glint f={f} at={t.bolts} x={574} y={262} r={46} /><Glint f={f} at={t.bolts + 3} x={650} y={580} r={46} />
      <Badge f={f} at={t.press + 22} x={470} y={470} kind="good" r={36} />
    </g>
  );
};
