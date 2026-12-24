import React from 'react';
import {AbsoluteFill} from 'remotion';
import {RiderFront, SeatedFront, type ArmPose} from '../../../components/characters';
import type {Reach} from '../../../components/characters/RiderFront';
import {priyaAmused} from '../../../components/characters/v3/Ep09PriyaActing';
import {Dhaba} from '../../../components/env/Dhaba';
import {DHABA_TABLE, DhabaTableBack, DhabaTableFront} from '../../../components/env/DhabaTable';
import {OUTRO, SeriesOutro} from '../../../components/hud/series';
import {CameraBackpack, CleaningCloth, CuttingChai, HOLD, LuggageArmful, ParathaPlate, RolledMat, SmallBowl, SteelTray, TRAY, TailBag, TissueBox, WaterBottle} from '../../../components/props/ep09';
import {EASE, ramp, shake} from '../../../lib/anim';
import {COLORS} from '../../../brand/tokens';
import {LOOK9, type Who9} from '../cast';
import {CallScreen} from '../ui';
import {Cam, Focus, FrameSvg, Parked, Place, bt, mix, useSF, w, type Act} from './common';

/**
 * Ep09 scenes 7 to 10: the dhaba. Two set-ups of the "Aazad Hind Dhaba":
 *   the TABLE (front-on bench, `Table9`): six places, left to right Captain, Classic, Priya, R15 rider, Latif, Creator:
 *     the two who watch sit on her left, the three who try sit on her right;
 *   the YARD (forecourt, `Yard`): bikes on their stands, everybody on foot.
 * The table top is dressed here (`food="none"` on the set): every glass that moves in the story is one of ours.
 *
 * Hands: every hand that does something is the rider's own rig arm, steered with `reach` (shoulder fixed, elbow solved).
 * A thing that moves is first reached for, then gripped (it follows the wrist), then let go: the scene draws the thing
 * all the way through, so nothing appears in or vanishes from a hand in view.
 */
type RF = React.ComponentProps<typeof RiderFront>;
type More = Partial<RF>;
type XY = readonly [number, number];
const TB = DHABA_TABLE;
const lin = (t: number) => t;
const cube = (t: number) => t * t * t;
/** a single bump 0 → 1 → 0 over `len` frames from `at` */
const bump = (f: number, at: number, len = 10) => (f <= at || f >= at + len ? 0 : Math.sin(((f - at) / len) * Math.PI));
/** ease out with a small overshoot: an eager lunge */
const back = (t: number) => { const u = Math.max(0, Math.min(1, t)) - 1; return 1 + 2.4 * u * u * u + 1.4 * u * u; };
/** a point that moves through key frames [frame, x, y], easing in and out of each */
const along = (f: number, keys: readonly (readonly [number, number, number])[]): XY => {
  if (f <= keys[0][0]) return [keys[0][1], keys[0][2]];
  for (let i = 1; i < keys.length; i++) {
    if (f <= keys[i][0]) { const k = ramp(f, keys[i - 1][0], keys[i][0], EASE.inOut); return [mix(keys[i - 1][1], keys[i][1], k), mix(keys[i - 1][2], keys[i][2], k)]; }
  }
  const z = keys[keys.length - 1];
  return [z[1], z[2]];
};
/** a value that moves through key frames [frame, value], easing in and out of each */
const tl = (f: number, keys: readonly (readonly [number, number])[]) => along(f, keys.map(([t, v]) => [t, v, 0] as const))[0];
const plus = (p: XY, q: XY): XY => [p[0] + q[0], p[1] + q[1]];
/**
 * A rider's arm poses over time. `keys` = [frame, pose, frames it takes (default 10), how far (default 1)]: each change
 * eases in and out; the shoulders dip a little before it and settle after it. A change to a third pose has to start
 * from a pose that is fully reached.
 */
type Key = readonly [number, ArmPose, number?, number?];
const seq = (f: number, first: ArmPose, keys: readonly Key[]) => {
  let from: ArmPose = first, to: ArmPose = first, k = 1, sh = 0;
  for (const [at, p, dur = 10, amp = 1] of keys) {
    sh += 0.1 * bump(f, at + dur - 3, 9) - 0.08 * bump(f, at - 4, 7);
    if (f <= at) continue;
    const u = ramp(f, at, at + dur, EASE.inOut);
    if (p === to) k = mix(k, amp, u);
    else if (p === from) k = mix(k, 1 - amp, u);
    else { if (k > 0.5) from = to; to = p; k = amp * u; }
  }
  return {pose: to, from, k, sh};
};

/* ================================================================== the table */
const SEATS: Who9[] = ['CAPTAIN', 'PLAN', 'PRIYA', 'CHAPRII', 'LATIF', 'CREATOR'];
const sx = (who: Who9) => TB.seatX[SEATS.indexOf(who)];
/**
 * one place at the table: seated by default, `stand` = on his feet behind the bench at the same place.
 * `over` = his arms are also drawn over the table top (a hand that reaches onto it), or from that frame y down; `sh` = extra shrug
 */
type SA = Act & {stand?: boolean; x?: number; dy?: number; hide?: boolean; fo?: number; more?: More; over?: boolean | number; sh?: number};
type Acts = Partial<Record<Who9, SA>>;
/** a wrist target for a rider at the table, from a frame point */
const rc = (who: Who9, p: XY, k: number, o: Partial<Reach> & {x?: number; dy?: number} = {}): Reach => {
  const {x, dy, ...rest} = o;
  return {to: [(p[0] - (x ?? sx(who))) / TB.pxPerCm, (p[1] - TB.floorY - (dy ?? 0)) / TB.pxPerCm], k, ...rest};
};
/** small life while someone else has the floor: a slow nod, a drift of the helmet, each rider on his own clock */
const lifeOf = (i: number, f: number) => ({p: 0.1 * bump((((f + i * 41) % 127) + 127) % 127, 0, 18), t: 1.5 * Math.sin(f / 37 + i * 1.7), u: 0.05 * Math.sin(f / 53 + i * 2.3)});
/** a ceiling fan turning slowly, seen from below the blades */
const Fan: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M 0 -150 L 0 -6" stroke="#5E5A54" strokeWidth={7} />
    <g transform="scale(1 0.2)"><g transform={`rotate(${(f * 5.2) % 360})`}>{[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a})`} d="M 10 -13 L 120 -20 Q 134 0 120 20 L 10 13 Z" fill="#8A847B" stroke="#4A4640" strokeWidth={5} />)}</g></g>
    <ellipse cx={0} cy={0} rx={20} ry={9} fill="#5E5A54" stroke="#3A3733" strokeWidth={3} />
  </g>
);
/** a waiter crossing far behind the bench: a faceless figure in flat colour, a tray at his shoulder */
const Waiter: React.FC<{f: number; from: number; dir?: 1 | -1}> = ({f, from, dir = 1}) => {
  const t = (f - from) / 210;
  if (t < 0 || t > 1) return null;
  const x = dir > 0 ? mix(-90, 1170, t) : mix(1170, -90, t), bob = 5 * Math.abs(Math.sin((f - from) / 4.2));
  return (
    <g transform={`translate(${x.toFixed(1)} ${(1250 - bob).toFixed(1)}) scale(${dir} 1)`} opacity={0.9}>
      <path d="M -40 0 L -36 -150 Q -34 -186 0 -190 Q 34 -186 36 -150 L 40 0 Z" fill="#A79C8C" stroke="#6B6257" strokeWidth={4} />
      <path d="M -24 0 L -22 -120 L 22 -120 L 24 0 Z" fill="#C9BFAE" />
      <circle cx={2} cy={-222} r={30} fill="#7C6654" stroke="#5A4A3D" strokeWidth={4} />
      <path d="M -28 -232 Q 2 -268 32 -232 Z" fill="#D8D2C6" stroke="#6B6257" strokeWidth={3} />
      <path d="M 30 -160 L 62 -214" stroke="#A79C8C" strokeWidth={18} strokeLinecap="round" />
      <ellipse cx={66} cy={-224} rx={46} ry={8} fill="#C9CDD3" stroke="#6C7078" strokeWidth={3} />
      {[-18, 8, 30].map((gx) => <rect key={gx} x={66 + gx - 6} y={-246} width={12} height={20} rx={2} fill="#B9814F" stroke="#5A4A3D" strokeWidth={2} />)}
    </g>
  );
};
const Table9: React.FC<{f: number; acts: Acts; dx?: number; still?: boolean; waiter?: [number, 1 | -1][]; children?: React.ReactNode; top?: React.ReactNode}> = ({f, acts, dx = 0, still, waiter = [], children, top}) => {
  const one = (who: Who9, i: number, ov = false) => {
    const a0 = acts[who] ?? {};
    if (a0.hide) return null;
    const lf = still || a0.more?.breathe === false ? {p: 0, t: 0, u: 0} : lifeOf(i, f);
    const a = {...a0, turn: (a0.turn ?? 0) + lf.u, tilt: (a0.tilt ?? 0) + lf.t, pitch: (a0.pitch ?? 0) + lf.p};
    const fo = a.fo ?? i * 5;
    const p = {look: LOOK9[who], frame: f + fo, pose: a.pose ?? ('table' as ArmPose), poseFrom: a.from, poseMix: a.k, headTurn: a.turn ?? 0, headTilt: a.tilt ?? 0, headPitch: a.pitch ?? 0, mood: a.mood, emote: a.emote && !ov ? {...a.emote, at: a.emote.at + fo} : undefined, tic: a.tic ?? false, contactShadow: false, ...a.more, shrug: (a.more?.shrug ?? 0) + (a.sh ?? 0)};
    return (
      <Place key={who} x={(a.x ?? sx(who)) + dx} y={TB.floorY + (a.dy ?? 0)} s={TB.pxPerCm}>
        {a.stand ? <RiderFront {...p} /> : ov ? <SeatedFront {...p} tableY={80} tableDepth={161} /> : <SeatedFront {...p} />}
      </Place>
    );
  };
  const cr = acts.CREATOR;
  const cam = cr && !cr.hide && !cr.stand && !still ? cr : null;
  // whoever is on his feet stands behind the bench: drawn first; whoever reaches over the table: drawn last
  const rank = (who: Who9) => (acts[who]?.stand ? 0 : acts[who]?.over ? 2 : 1);
  const order = [...SEATS].sort((p, q) => rank(p) - rank(q));
  return (
    <AbsoluteFill>
      <DhabaTableBack frame={f}>
        <g><Fan f={f} x={236} y={842} /><Fan f={f + 31} x={846} y={842} />{waiter.map(([t, d]) => <Waiter key={t} f={f} from={t} dir={d} />)}</g>
        {order.map((who) => one(who, SEATS.indexOf(who)))}
      </DhabaTableBack>
      <DhabaTableFront frame={f} food="none" />
      <FrameSvg>
        <g transform={`translate(${dx} 0)`}>{children}</g>
        {/* the arms that reach onto the table top: the same riders again, cut at the far edge of the table */}
        {SEATS.filter((who) => acts[who]?.over && !acts[who]?.stand && !acts[who]?.hide).map((who) => {
          const o = acts[who]?.over;
          return <g key={who}><clipPath id={`t9-over-${who}`}><rect x={-600} y={typeof o === 'number' ? o : TB.tableY} width={2400} height={1400} /></clipPath><g clipPath={`url(#t9-over-${who})`}>{one(who, SEATS.indexOf(who), true)}</g></g>;
        })}
        <g transform={`translate(${dx} 0)`}>
          {top}
          {/* the record light on the Creator's helmet camera */}
          {cam && Math.floor(f / 14) % 2 === 0 ? <circle cx={sx('CREATOR') + CAM_LED[0]} cy={TB.floorY + (cam.dy ?? 0) + CAM_LED[1]} r={5} fill="#FF2A1F" stroke="#FFFFFF" strokeWidth={1.4} /> : null}
        </g>
      </FrameSvg>
    </AbsoluteFill>
  );
};
/** something standing on the table top at frame point (x, y): real size for that depth */
const On: React.FC<{x: number; y: number; s?: number; r?: number; sq?: number; children: React.ReactNode}> = ({x, y, s = 1.18, r = 0, sq = 1, children}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${(TB.tableScaleAt(y) * s * (2 - sq)).toFixed(3)} ${(TB.tableScaleAt(y) * s * sq).toFixed(3)})`}>{children}</g>
);
const Shadow: React.FC<{x: number; y: number; w: number}> = ({x, y, w: ww}) => <ellipse cx={x} cy={y + 2} rx={ww} ry={ww * 0.2} fill="#2A1A10" opacity={0.28} />;
/** where the light of his helmet camera is, from his seat on the floor line (frame px) */
const CAM_LED: XY = [10, -142 * TB.pxPerCm];
const PX = sx('PRIYA');
/** a rider's own chai on the far row of the table: just behind his plate (the Classic rider's: on his left, clear of what he collects) */
const ownChai = (who: Who9): XY => [sx(who) + (who === 'PLAN' ? -50 : 14), 1268];
/** a chai glass somewhere on (or lifted off) the table: one size wherever it goes, so that it can be carried */
const GS = TB.tableScaleAt(1272) * 1.3;
type GlassAt = {x: number; y: number; r?: number; sq?: number; up?: boolean; level?: number};
const Glass: React.FC<GlassAt & {f?: number; seed?: number; steam?: boolean}> = ({x, y, r = 0, sq = 1, up, level = 0.78, f = 0, seed = 0, steam = false}) => (
  <g>
    {up ? null : <Shadow x={x} y={y} w={12} />}
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${(GS * (2 - sq)).toFixed(3)} ${(GS * sq).toFixed(3)})`}><CuttingChai frame={f} steam={steam && level > 0.3} seed={seed} level={level} /></g>
  </g>
);
/** a plate at somebody's place: 0 = just served, 1 = half gone, 2 = wiped clean; crumbs once he has started */
const Plate: React.FC<{f: number; st: number; steam: boolean; seed: number}> = ({f, st, steam, seed}) => (st <= 0 ? <ParathaPlate frame={f} steam={steam} /> : (
  <g>
    <ellipse cx={0} cy={-0.6} rx={12.4} ry={4.5} fill="#D5D8DC" stroke="#17181C" strokeWidth={0.9} />
    <ellipse cx={0} cy={-0.8} rx={9.4} ry={3.2} fill="#BFC4CA" />
    {st === 1 ? <path d="M -8.6 -1.2 Q -5 -5.4 1.6 -4.2 L 0.4 -0.6 Q -3 1.6 -8 0.4 Z" fill="#E0B978" stroke="#17181C" strokeWidth={0.8} strokeLinejoin="round" /> : null}
    {[0, 1, 2, 3, 4].map((c) => <circle key={c} cx={((seed * 7 + c * 5.3) % 17) - 6} cy={-1.4 + ((seed + c * 3) % 5) * 0.6} r={0.45} fill="#B98A4A" />)}
    {[0, 1, 2].map((c) => <circle key={`o${c}`} cx={13.5 + ((seed + c * 4) % 6)} cy={0.6 + c * 0.9} r={0.42} fill="#8F6A3A" />)}
  </g>
));
/** Latif's clipboard lying on the table */
const ClipFlat: React.FC<{x: number; y: number; slip?: boolean}> = ({x, y, slip}) => (
  <g transform={`translate(${x} ${y}) skewX(-12)`}>
    <rect x={-33} y={-15} width={70} height={36} rx={3} fill="#2A1A10" opacity={0.25} />
    <rect x={-36} y={-18} width={70} height={36} rx={3} fill="#8A5A33" stroke="#3E2814" strokeWidth={3} />
    <rect x={-30} y={-14} width={58} height={28} rx={1.5} fill="#F3EFE2" stroke="#8D8674" strokeWidth={1.4} />
    {[-7, -1, 5].map((yy) => <path key={yy} d={`M -24 ${yy} h 40`} stroke="#9A9486" strokeWidth={1.8} />)}
    <rect x={-8} y={-21} width={18} height={8} rx={2} fill="#B9BDC4" stroke="#4A4D55" strokeWidth={1.6} />
    {slip ? <rect x={-22} y={-10} width={44} height={22} rx={1.5} fill="#FBF8EE" stroke="#8D8674" strokeWidth={1.4} /> : null}
  </g>
);
/** the breakfast on the table. `own` = the men whose own chai still stands at their place */
const Dress: React.FC<{f: number; own?: Who9[]; steam?: boolean; eat?: number; water?: number}> = ({f, own = [], steam = true, eat = 0, water = 0.86}) => (
  <g>
    {SEATS.map((who, i) => (
      <g key={who}>
        {own.includes(who) ? <Glass x={ownChai(who)[0]} y={ownChai(who)[1]} f={f + i * 7} steam={steam} seed={i} /> : null}
        <Shadow x={sx(who) - 12} y={1308} w={38} />
        <On x={sx(who) - 12} y={1304}><Plate f={f + i * 9} st={Math.min(2, Math.floor(eat * 2 + (i % 3) * 0.34 + (who === 'CAPTAIN' ? 0.5 : 0)))} steam={steam && i % 2 === 0} seed={i} /></On>
      </g>
    ))}
    {/* the middle and the near side of the table: what everybody shares */}
    <On x={226} y={1392}><SmallBowl /></On>
    <Shadow x={PX + 96} y={1404} w={14} /><On x={PX + 96} y={1404}><WaterBottle level={water} /></On>
    <Shadow x={596} y={1402} w={40} /><On x={596} y={1398}><TissueBox frame={0} /></On>
    <On x={884} y={1388}><SmallBowl /></On>
    <Shadow x={120} y={1452} w={15} /><On x={120} y={1450}><WaterBottle level={Math.max(0.2, 0.86 - 0.5 * eat)} /></On>
    <Shadow x={548} y={1472} w={62} /><On x={548} y={1466} s={1.1}><SteelTray><g transform="translate(-13 0.5)"><ParathaPlate frame={f} steam={false} /></g><g transform="translate(15 2.6)"><SmallBowl /></g><g transform="translate(14 -2.4)"><SmallBowl /></g></SteelTray></On>
    <Shadow x={960} y={1462} w={15} /><On x={960} y={1460}><WaterBottle level={Math.max(0.3, 0.86 - 0.3 * eat)} /></On>
    <On x={330} y={1528}><SmallBowl /></On>
    <Shadow x={812} y={1540} w={44} /><On x={812} y={1536}><ParathaPlate frame={f + 30} steam={false} /></On>
  </g>
);
/** the tray as Latif carries it: `n` things already taken off */
/** the tray as Latif carries it: `n` things already taken off */
const trayOf = (f: number, n: number, sway = 0) => ({
  w: TRAY.w,
  node: (
    <SteelTray>
      {n < 1 ? <g transform={`translate(${-15 + sway * 0.5} -1.6) rotate(${sway * 1.6})`}><WaterBottle /></g> : null}
      {n < 2 ? <g transform={`translate(${15 + sway} -1.2)`}><CuttingChai frame={f} seed={1} /></g> : null}
      {n < 3 ? <g transform={`translate(${-1 + sway * 0.3} 1.4)`}><ParathaPlate frame={f} /></g> : null}
      {n < 4 ? <g transform={`translate(${14 + sway * 0.7} 3.6)`}><SmallBowl /></g> : null}
    </SteelTray>
  ),
});

/** table shots: a little tighter and lower than the numbers say, so that riders and table fill the frame */
const Fo: React.FC<React.ComponentProps<typeof Focus>> = (p) => <Focus {...p} s={p.s * 1.08} cy={(p.cy ?? 900) - 80} />;

/* ---------- 7. The personal concierge ---------- */
const C7 = {AR: bt('concierge', 'arrive'), ME: bt('concierge', 'l01_menu'), CH: bt('concierge', 'chais'), NO: bt('concierge', 'y13_chai'), SL: bt('concierge', 'slide'), FO: bt('concierge', 'p05_forty'), SI: bt('concierge', 'sip')};
/** scene-local frames: each of the three chais stops in front of her (R15 rider, Latif, Creator); the Classic rider starts to drag each one away */
export const CHAI_LAND = [C7.CH.from + 14, C7.CH.from + 32, C7.CH.from + 50];
export const SLIDE_AT = [C7.SL.from + 4, C7.SL.from + 20, C7.SL.from + 36];
const GIVERS: Who9[] = ['CHAPRII', 'LATIF', 'CREATOR'];
/** where the three chais stop in front of her, and where they end up, in front of him */
const GIFT: XY[] = [[PX - 58, 1274], [PX - 28, 1282], [PX + 2, 1274]];
const SLID: XY[] = [[318, 1272], [346, 1284], [374, 1270]];
const DRAG = 8;
const UP_AT = C7.ME.from + 80; // the cut to the three and their chais
/** where a palm is when its hand is round a glass that stands at (0, 0): the givers come from the right, he comes from the left */
const GH: XY = [7, -15], PH: XY = [-7, -15];
/** each giver: he reaches for his own glass (`go`), closes his hand on it (`grip`), shoves it along the table and lets go (`rel`); it runs on by itself and stops at CHAI_LAND */
const GV = GIVERS.map((who, g) => { const L = CHAI_LAND[g], rel = L - [9, 14, 18][g]; return {who, L, rel, grip: rel - 8, go: rel - 20, start: ownChai(who), push: [sx(who) - 68, 1274] as XY}; });
const giverWrist = (f: number, g: number): XY => {
  const v = GV[g], u = cube(ramp(f, v.grip, v.rel, lin)), ft = 8 * ramp(f, v.rel, v.rel + 5, EASE.out);
  return [mix(v.start[0], v.push[0], u) - ft + GH[0], mix(v.start[1], v.push[1], u) + GH[1]];
};
const giverK = (f: number, g: number) => tl(f, [[GV[g].go, 0], [GV[g].go + 9, 1], [GV[g].rel + 5, 1], [GV[g].rel + 16, 0]]);
/** the Classic rider's right hand in the concierge scene: three drags, then the last glass stays in it */
const SIPW: XY = [sx('PLAN') + 22, 1156];
const planLift = (f: number) => {
  const {FO, SI} = C7, W = (p: string) => w('concierge', 'p05_forty', p);
  const A = W('ASKED'), C = W('CHAI.'), D = W('DISAPPEARED'), F = W('FORTY');
  return tl(f, [[FO.from + 2, 0], [FO.from + 12, 0.4], [A - 4, 0.4], [A + 4, 0.56], [A + 16, 0.4], [C - 4, 0.4], [C + 4, 0.6], [C + 16, 0.4], [D - 4, 0.4], [D + 5, 0.22], [D + 24, 0.4], [F - 4, 0.4], [F + 5, 0.6], [F + 18, 0.4], [SI.from + 1, 0.4], [SI.from + 11, 1], [SI.from + 21, 1], [SI.from + 29, 0.7]]);
};
const planWrist7 = (f: number): XY => {
  const S = SLIDE_AT;
  if (f < C7.FO.from) return plus(along(f, [[S[0], ...GIFT[0]], [S[0] + DRAG, ...SLID[0]], [S[1], ...GIFT[1]], [S[1] + DRAG, ...SLID[1]], [S[2], ...GIFT[2]], [S[2] + DRAG, ...SLID[2]]]), PH);
  const k = planLift(f);
  return [mix(SLID[2][0] + PH[0], SIPW[0], k), mix(SLID[2][1] + PH[1], SIPW[1], k)];
};
const planK7 = (f: number) => tl(f, [[SLIDE_AT[0] - 13, 0], [SLIDE_AT[0] - 2, 1]]);
/** the three chais at scene-local frame f of the concierge scene */
const giftAt = (f: number, g: number): GlassAt => {
  const v = GV[g], S = SLIDE_AT[g];
  if (f < v.grip) return {x: v.start[0], y: v.start[1]};
  if (f < v.rel) { const h = giverWrist(f, g); return {x: h[0] - GH[0], y: h[1] - GH[1]}; }
  if (f < S) { const u = 1 - (1 - ramp(f, v.rel, v.L, lin)) ** 2; return {x: mix(v.push[0], GIFT[g][0], u), y: mix(v.push[1], GIFT[g][1], u), sq: 1 - 0.14 * bump(f, v.L, 7)}; }
  if (f < S + DRAG || g === 2) { const h = planWrist7(f), k = g === 2 ? planLift(f) : 0; return {x: h[0] - PH[0], y: h[1] - PH[1], r: -26 * ramp(k, 0.72, 1, lin), up: k > 0.03, level: 0.78 - 0.5 * ramp(f, C7.SI.from + 11, C7.SI.from + 24, lin)}; }
  return {x: SLID[g][0], y: SLID[g][1]};
};
export const ConciergeScene: React.FC = () => {
  const f = useSF();
  const {ME, NO, SL, FO, SI} = C7;
  const MW = (p: string) => w('concierge', 'l01_menu', p);
  const FW = (p: string) => w('concierge', 'p05_forty', p);
  const DEFL = w('concierge', 'y13_chai', 'CHAI.') + 5;
  const word = Math.max(...['WATER', 'CHAI', 'PARATHA', 'ANYTHING', 'ELSE'].map((x) => bump(f, MW(x) - 2, 12)));
  // the three: each slides his own chai along the table to her, then the air goes out of them
  const giver = (g: number): SA => {
    const v = GV[g], who = v.who;
    const sag = ramp(f, DEFL + g * 3, DEFL + g * 3 + 10, EASE.inOut);
    if (f < UP_AT) return who === 'LATIF'
      ? {pose: 'clipboard', turn: -0.6, pitch: 0.14 + 0.22 * word, tilt: -4 - 3 * word, more: {energy: 0.4}}
      : {pose: 'table', turn: who === 'CHAPRII' ? -0.55 : -0.5, emote: who === 'CHAPRII' ? {kind: 'idea', at: MW('CHAI') + 6, dur: 30, side: 1} : undefined};
    const k = giverK(f, g), shove = bump(f, v.grip - 2, v.rel - v.grip + 8), proud = ramp(f, v.L, v.L + 8, EASE.out) * (1 - sag);
    const away = who === 'LATIF' && f >= FO.from ? ramp(f, FW('HIM') - 2, FW('HIM') + 8, EASE.inOut) : 0;
    return {
      pose: 'table', over: f < SL.from - 15, turn: mix(-0.5 - 0.12 * shove, 0.62, away) + 0.25 * sag * (1 - away), pitch: 0.3 * shove - 0.12 * proud + 0.5 * sag * (1 - 0.6 * away), tilt: -5 * shove + (g === 2 ? -4 : 4) * sag,
      dy: 7 * sag, sh: 0.3 * proud - 0.5 * sag, x: sx(who) - 8 * shove,
      emote: g === 1 && f < FO.from ? {kind: 'sweat', at: DEFL + 6, dur: 40, side: 1} : away > 0 ? {kind: 'note', at: FW('HIM') + 8, dur: 40, side: 1} : undefined,
      more: {reach: {a: rc(who, giverWrist(f, g), k, {x: sx(who) - 8 * shove, dy: 7 * sag})}, breathe: sag <= 0},
    };
  };
  const look = Math.max(...CHAI_LAND.map((t) => bump(f, t - 8, 22)));
  const palm = 0.8 * Math.min(ramp(f, NO.from + 13, NO.from + 22, EASE.inOut), 1 - ramp(f, DEFL + 2, DEFL + 13, EASE.inOut));
  const gone = ramp(f, SLIDE_AT[0], SLIDE_AT[2] + DRAG, EASE.inOut);
  const am = priyaAmused(f, SLIDE_AT[1], -1, 300);
  const priya: SA = f < UP_AT ? {pose: 'table', turn: 0.46 * ramp(f, ME.from - 6, ME.from + 4), tilt: 3 * ramp(f, MW('ANYTHING'), MW('ANYTHING') + 8)}
    : f < DEFL + 14 ? {pose: 'wave', from: 'table', k: palm, turn: 0.36 + 0.1 * Math.sin((f - NO.from) / 3.6) * palm, tilt: 3 * palm, pitch: 0.34 * look, sh: 0.1 * bump(f, NO.from + 19, 9) - 0.08 * bump(f, NO.from + 9, 7), more: {energy: 0}}
      : {pose: 'table', turn: mix(0.34, -0.3, gone) + am.headTurn, tilt: am.headTilt, pitch: 0.3 * bump(f, SL.from, 40)};
  // the Classic rider: watches, helps himself, tells his story with a glass in his hand
  const tell = f >= FO.from;
  const toHim = ramp(f, FW('HIM') - 4, FW('HIM') + 4) * (1 - ramp(f, FW('MAN') - 8, FW('MAN')));
  const beat = Math.max(...['ASKED', 'CHAI.', 'DISAPPEARED', 'FORTY'].map((x) => bump(f, FW(x) - 4, 16)));
  const pk = planK7(f), lean = 24 * tl(f, [[SLIDE_AT[0] - 13, 0], [SLIDE_AT[0] - 2, 1], [SLIDE_AT[2] + 2, 1], [FO.from + 10, 0]]);
  const sip = ramp(planLift(f), 0.7, 1, lin);
  const ps = seq(f, 'crossed', [[SLIDE_AT[0] - 13, 'table', 11]]);
  const plan: SA = {
    ...ps, over: f >= SLIDE_AT[0] - 14, x: sx('PLAN') + lean, fo: 8,
    turn: tell ? (f < SI.from ? mix(-0.35, 0.6, toHim) : 0.25) : f < SL.from - 15 ? 0.5 : 0.42, tilt: 0.16 * lean - 4 * beat - 3 * sip, pitch: tell ? 0.1 * beat - 0.32 * sip : 0.05 + 0.3 * pk,
    sh: ps.sh + 0.3 * beat, more: {reach: {b: rc('PLAN', planWrist7(f), pk, {x: sx('PLAN') + lean, elbow: -1})}},
  };
  const acts: Acts = {
    CAPTAIN: {pose: 'chai', turn: tell ? 0.55 * ramp(f, FO.from - 6, FO.from + 4) : 0.3, more: {shrug: f >= FW('FORTY') ? 0.3 * bump(f, FW('FORTY') + 4, 30) : 0}},
    PLAN: plan, PRIYA: priya, CHAPRII: giver(0), LATIF: giver(1), CREATOR: giver(2),
  };
  const tinks = CHAI_LAND.map((t, g) => {
    const k = (f - t) / 9;
    return k >= 0 && k < 1 ? <g key={g} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={1 - k}>{[-1, 0, 1].map((d) => <path key={d} d={`M ${GIFT[g][0] + d * (18 + 10 * k)} ${GIFT[g][1] - 46 - 10 * k - (d === 0 ? 8 : 0)} l ${d * 8} ${-10}`} />)}</g> : null;
  });
  const gl = [0, 1, 2].map((g) => ({g, at: giftAt(f, g)}));
  const held = (g: number) => (f >= GV[g].grip && f < GV[g].rel) || (f >= SLIDE_AT[g] && (f < SLIDE_AT[g] + DRAG || g === 2));
  const items = (
    <g>
      <Dress f={f} own={['PLAN']} eat={tell ? 0.34 : 0} water={tell ? 0.78 : 0.86} />
      {f >= UP_AT ? <ClipFlat x={sx('LATIF') + 66} y={1304} /> : null}
      {gl.filter(({g}) => !held(g)).map(({g, at}) => <Glass key={g} {...at} f={f + g * 11} seed={g} steam />)}
      {tinks}
    </g>
  );
  const top = <g>{gl.filter(({g}) => held(g)).map(({g, at}) => <Glass key={g} {...at} f={f + g * 11} seed={g} steam={!at.up} />)}</g>;
  const set = <Table9 f={f} acts={acts} waiter={[[ME.from + 6, 1], [FO.from + 40, -1]]} top={top}>{items}</Table9>;
  if (f < ME.from) return <Fo s={mix(1.22, 1.3, ramp(f, 0, ME.from, lin))} px={560} py={1190} cy={1010}>{set}</Fo>;
  if (f < UP_AT) return <Fo s={mix(1.85, 1.97, ramp(f, ME.from, UP_AT, lin))} px={632} py={1140} cy={1000}>{set}</Fo>;
  if (f < NO.from) return <Fo s={mix(1.42, 1.5, ramp(f, UP_AT, NO.from, lin))} px={668} py={1170} cy={1000}>{set}</Fo>;
  if (f < SL.from - 15) return <Fo s={mix(2.3, 2.44, ramp(f, NO.from, SL.from - 15, lin))} px={PX + 20} py={1210} cy={1000}>{set}</Fo>;
  if (f < FO.from) return <Fo s={mix(1.96, 2.06, ramp(f, SL.from - 15, FO.from, lin))} px={420} py={1215} cy={1000}>{set}</Fo>;
  if (f < FW('HIM') - 2) return <Fo s={mix(2.2, 2.3, ramp(f, FO.from, FW('HIM'), lin))} px={300} py={1190} cy={1000}>{set}</Fo>;
  if (f < FW('MAN') - 4) return <Fo s={mix(2.2, 2.3, ramp(f, FW('HIM'), FW('MAN'), lin))} px={770} py={1150} cy={980}>{set}</Fo>;
  if (f < SI.from) return <Fo s={mix(2.6, 2.84, ramp(f, FW('MAN') - 4, SI.from, lin))} px={sx('PLAN') + 26} py={1160} cy={960}>{set}</Fo>;
  return <Fo s={mix(1.3, 1.37, ramp(f, SI.from, SI.end, lin))} px={540} py={1190} cy={1010}>{set}</Fo>;
};

/* ================================================================== the yard */
/** px per cm for someone standing on the forecourt with his feet at frame y */
const ys = (y: number) => (2.4 + (y - 1252) * 0.0026) * 0.96;
type YP = Act & {who: Who9; x: number; y?: number; fo?: number; more?: More; hide?: boolean; sh?: number};
type YB = {who: Who9; x: number; y?: number; flip?: boolean; ride?: number};
const GY = 1506;
/** a wrist target for somebody on the forecourt, from a frame point */
const ry = (p: {x: number; y?: number}, pt: XY, k: number, o: Partial<Reach> = {}): Reach => ({to: [(pt[0] - p.x) / ys(p.y ?? GY), (pt[1] - (p.y ?? GY)) / ys(p.y ?? GY)], k, ...o});
/** a sparrow on the forecourt: pecks, looks up, hops now and then */
const Sparrow: React.FC<{f: number; x: number; y: number}> = ({f, x, y}) => {
  const c = ((f % 76) + 76) % 76;
  const peck = c < 30 ? Math.abs(Math.sin(c / 2.4)) : 0, hop = c > 52 && c < 62 ? Math.sin(((c - 52) / 10) * Math.PI) : 0;
  return (
    <g transform={`translate(${(x + (Math.floor(f / 76) % 3) * 14 + 14 * (c > 52 ? Math.min(1, (c - 52) / 10) : 0)).toFixed(1)} ${(y - 12 * hop).toFixed(1)})`}>
      <ellipse cx={0} cy={3} rx={13} ry={3} fill="#2A2A2A" opacity={0.18} />
      <g transform={`rotate(${28 * peck})`}>
        <ellipse cx={0} cy={-9} rx={13} ry={8.5} fill="#8B6B4A" stroke="#3A2A1C" strokeWidth={2} />
        <path d="M -11 -10 L -24 -14 L -12 -5 Z" fill="#6B4E33" stroke="#3A2A1C" strokeWidth={1.6} />
        <circle cx={11} cy={-15} r={6.5} fill="#A07E58" stroke="#3A2A1C" strokeWidth={2} />
        <path d="M 16 -15 l 7 2 l -7 2 Z" fill="#3A2A1C" />
      </g>
    </g>
  );
};
/** `mid` = things standing on the forecourt among the people (drawn by depth: `y` is where they touch the ground) */
const Yard: React.FC<{f: number; people: YP[]; bikes?: YB[]; children?: React.ReactNode; under?: React.ReactNode; birds?: boolean; mid?: {y: number; node: React.ReactNode}[]}> = ({f, people, bikes = [], children, under, birds = true, mid = []}) => {
  const who = people.filter((p) => !p.hide).map((p, i) => {
    const fo = p.fo ?? i * 7;
    const lf = p.more?.breathe === false || p.more?.energy === 0 ? {p: 0, t: 0, u: 0} : lifeOf(i + 2, f);
    return {y: p.y ?? GY, node: (
      <Place key={p.who} x={p.x} y={p.y ?? GY} s={ys(p.y ?? GY)}>
        <RiderFront look={LOOK9[p.who]} frame={f + fo} pose={p.pose ?? 'idle'} poseFrom={p.from} poseMix={p.k} headTurn={(p.turn ?? 0) + lf.u} headTilt={(p.tilt ?? 0) + lf.t} headPitch={(p.pitch ?? 0) + lf.p} mood={p.mood} emote={p.emote ? {...p.emote, at: p.emote.at + fo} : undefined} tic={p.tic ?? false} {...p.more} shrug={(p.more?.shrug ?? 0) + (p.sh ?? 0)} />
      </Place>
    )};
  });
  return (
    <Dhaba frame={f}>
      {[...bikes].sort((p, q) => (p.y ?? 1430) - (q.y ?? 1430)).map((b) => <Parked key={b.who} who={b.who} f={f} x={b.x} y={b.y ?? 1430} s={ys(b.y ?? 1430) * 0.98} flip={b.flip} ride={b.ride ? {speed: b.ride} : undefined} />)}
      {under}
      {[...who, ...mid.map((m, i) => ({y: m.y, node: <g key={`m${i}`}>{m.node}</g>}))].sort((p, q) => p.y - q.y).map((p) => p.node)}
      {birds ? [[962, 1606, 0], [1012, 1632, 23], [70, 1650, 51]].map(([bx, by, o]) => <Sparrow key={o} f={f + o} x={bx} y={by} />) : null}
      {children}
    </Dhaba>
  );
};
/** the wooden table out on the forecourt (72 cm high), from x0 to x1: the luggage waits on it */
const TT = {back: GY - 8, front: GY + 18, h: 72};
const TTY = {b: TT.back - TT.h * ys(TT.back), f: TT.front - TT.h * ys(TT.front)};
/** frame y of the middle of its top, and px per cm of what stands there */
const TOP_Y = (TTY.b + TTY.f) / 2 + 3, TOP_S = 2.95;
const YardTable: React.FC<{x0: number; x1: number}> = ({x0, x1}) => (
  <g strokeLinejoin="round">
    <ellipse cx={(x0 + x1) / 2} cy={TT.front - 4} rx={(x1 - x0) / 2 + 10} ry={16} fill="#2A2A2A" opacity={0.2} />
    {[x0 + 22, x1 - 22].map((x) => <rect key={`b${x}`} x={x - 9} y={TTY.b} width={18} height={TT.back - TTY.b} fill="#5C3B1E" stroke="#2E1C0D" strokeWidth={4} />)}
    <path d={`M ${x0 + 12} ${TTY.b} L ${x1 - 12} ${TTY.b} L ${x1} ${TTY.f} L ${x0} ${TTY.f} Z`} fill="#B07A45" stroke="#2E1C0D" strokeWidth={4} />
    {[0.33, 0.66].map((t) => <path key={t} d={`M ${x0 + 8} ${mix(TTY.b, TTY.f, t)} L ${x1 - 8} ${mix(TTY.b, TTY.f, t)}`} stroke="#8A5A30" strokeWidth={2.4} />)}
    <rect x={x0} y={TTY.f} width={x1 - x0} height={20} fill="#8A5A30" stroke="#2E1C0D" strokeWidth={4} />
    {[x0 + 12, x1 - 12].map((x) => <rect key={`f${x}`} x={x - 11} y={TTY.f + 20} width={22} height={TT.front - TTY.f - 20} fill="#6E4826" stroke="#2E1C0D" strokeWidth={4} />)}
  </g>
);
/** something on the top of that table */
const OnTop: React.FC<{x: number; y?: number; r?: number; children: React.ReactNode}> = ({x, y = TOP_Y, r = 0, children}) => <Place x={x} y={y} s={TOP_S} rot={r}>{children}</Place>;

/* ---------- 8. The breaking point ---------- */
const C8 = {ST: bt('breaking', 'struggle'), HA: bt('breaking', 'p06_hand'), IG: bt('breaking', 'ignored'), TI: bt('breaking', 'y06_tissue'), RU: bt('breaking', 'rush'), TU: bt('breaking', 'turn'), RA: bt('breaking', 'p07_rant'), FR: bt('breaking', 'freeze'), GE: bt('breaking', 'y14_gethim'), SE: bt('breaking', 'serve'), PK: bt('breaking', 'p10_pakoras'), GR: bt('breaking', 'grin')};
/** scene-local frames: the three lunge at her; the luggage lands on the table; the beeped word starts and ends; the three turn to serve him */
export const LUNGE_AT = [C8.RU.from + 4, C8.RU.from + 8, C8.RU.from + 12];
export const BAGS_DOWN_AT = C8.TU.from + 14;
export const BEEP_AT = w('breaking', 'p07_rant', 'IDIOTS');
export const BEEP_END = w('breaking', 'p07_rant', 'FOR');
export const SERVE_AT = [C8.SE.from + 2, C8.SE.from + 6, C8.SE.from + 10];
/** the three take his luggage off the table: the first bag leaves it at TAKE_AT (R15 rider), then the mat (Creator), then the second bag (Latif) */
export const GRAB_AT = [C8.SE.from + 20, C8.SE.from + 27, C8.SE.from + 34];
export const TAKE_AT = GRAB_AT[0];
/** where everybody stands in the group shots; the Classic rider's own shots slide the whole yard so that he is in the middle */
const G8 = {PLAN: 128, CHAPRII: 282, CREATOR: 428, LATIF: 572, PRIYA: 850};
const TRIO: Who9[] = ['CHAPRII', 'CREATOR', 'LATIF'];
const TRIO_Y = [GY - 24, GY - 34, GY - 27];
/** the table: from beside him to past the last of the three; where his luggage lands on it; where it lies when they take it */
const T8 = {x0: 184, x1: 668, pile: 262, lay: [228, 322, 424]};
/** jacket pocket, and where a bag hangs from a hand (rider cm; x toward the acting side) */
const POCKET: XY = [15.5, -97], CARRY: XY = [-21, -118];
export const BreakingScene: React.FC = () => {
  const f = useSF();
  const {HA, IG, TI, RU, TU, RA, FR, GE, SE, PK, GR} = C8;
  const RW = (p: string) => w('breaking', 'p07_rant', p);
  const NOB = RW('NOBODY');
  const GET = w('breaking', 'y14_gethim', 'HELP');
  const CUT_WIDE = HA.from + 30;
  const solo = f < CUT_WIDE || (f >= TU.from && f < NOB);
  const duo = f >= PK.from;
  const srv = f >= SE.from && !duo;
  const dx = solo ? 214 : srv ? 170 : duo ? 272 : 0;
  // the three: busy with nothing, then the lunge at her (a tissue out of a pocket), frozen through the rant, then the same lunge at his luggage
  const lunge = (i: number) => (f < RU.from ? 0 : back((f - LUNGE_AT[i] + 4) / 13));
  const serve = (i: number) => (f < SE.from ? 0 : ramp(f, SERVE_AT[i] - 2, SERVE_AT[i] + 10, EASE.inOut));
  const frozen = f >= RU.end && f < SE.from;
  const away = ramp(f, IG.from, IG.from + 8, EASE.out);
  const askHer = f >= FR.from ? ramp(f, FR.from + 5, FR.from + 12, EASE.inOut) : 0;
  const toHim = f >= NOB - 4 ? ramp(f, NOB - 4, NOB + 6) * (1 - askHer) : 0;
  const snapHim = ramp(f, GET + 8, GET + 16, EASE.out);
  const BUSY: ArmPose[] = ['straighten', 'handsOnHips', 'crossed'];
  const tissue = (i: number) => (i === 1 ? {main: HOLD.napkin(0)} : {main: HOLD.tissuePack()});
  /** frame point of the thing each of them takes, while it lies on the table and once it is in his hand */
  const layAt = (i: number): XY => [T8.lay[i] + dx, TOP_Y - (i === 1 ? 27 : 27.6) * TOP_S];
  const three = TRIO.map((who, i) => {
    const t0 = LUNGE_AT[i] - 4, S = SERVE_AT[i], G = GRAB_AT[i];
    const p = {x: G8[who as 'CHAPRII'] + dx + 58 * lunge(i) - 40 * serve(i), y: TRIO_Y[i]};
    const ps = seq(f, BUSY[i], [[t0 + 2, 'offer', 12], [S + 5, 'idle', 9]]);
    const pocket: XY = [p.x + POCKET[0] * ys(p.y), p.y + POCKET[1] * ys(p.y)];
    const pk = tl(f, [[t0, 0], [t0 + 7, 1], [t0 + 9, 1], [t0 + 17, 0], [S - 2, 0], [S + 5, 1], [S + 8, 1], [S + 17, 0]]);
    const has = f >= t0 + 8 && f < S + 6;
    // his other hand: down to the bag, round its handle, up with it
    const ak = tl(f, [[S + 4, 0], [G - 1, 1]]);
    const carry: XY = [p.x + CARRY[0] * ys(p.y), p.y + (CARRY[1] - (i === 1 ? 5 : 0)) * ys(p.y)];
    const up = ramp(f, G + 1, G + 10, EASE.inOut);
    const grip = layAt(i), wr: XY = [mix(grip[0], carry[0], up), mix(grip[1] - 3, carry[1], up)];
    const eager = f >= G + 10 ? 0.1 * Math.sin((f - G) / 2.6) * (1 - ramp(f, G + 10, G + 26)) : 0;
    const bend = bump(f, G - 11, 22);
    const turn = f < RU.from ? (f < TI.from - 6 ? mix(i === 0 ? 0.1 : 0, 0.55, away) : mix(0.55, 0.62, ramp(f, TI.from, TI.from + 6)))
      : f < SE.from ? mix(mix(0.5, -0.55, toHim), -0.6, snapHim) : mix(-0.6, -0.2, bend) + eager;
    const yp: YP = {
      who, ...p, ...ps, turn, pitch: (f < TI.from ? 0.1 : 0) + 0.6 * bend + 0.25 * bump(f, t0, 12), tilt: 4 * eager - 4 * bend,
      emote: f < RU.from ? (i === 2 ? {kind: 'note', at: IG.from + 2, dur: 30, side: 1} : f >= TI.from && i === 0 ? {kind: 'exclaim', at: TI.end - 16, dur: 16, side: -1} : undefined) : undefined,
      more: {hold: has ? tissue(i) : {main: null}, energy: frozen || f >= SE.from ? 0 : 0.6, breathe: !frozen, reach: {b: ry(p, pocket, pk), a: ry(p, wr, ak)}},
    };
    return {yp, item: f < G ? grip : ([wr[0], wr[1] + 3] as XY)};
  });
  // she comes out of the dhaba shaking the water off her gloves
  const inK = ramp(f, TI.from - 12, TI.from + 4, EASE.out);
  const GUYS = GE.from;
  const ys8 = seq(f, 'idle', [[-100, 'calmDown', 1, 0.85], [TI.end - 8, 'calmDown', 12, 0], [GUYS - 4, 'handsOnHips', 10], [GET - 4, 'offer', 10, 0.7], [SE.from + 4, 'offer', 12, 0]]);
  let priya: YP;
  if (!duo) priya = {who: 'PRIYA', x: G8.PRIYA + dx, y: mix(1340, GY, inK), hide: f < TI.from - 12, ...ys8,
    turn: f < RU.from + 6 ? -0.3 * ramp(f, TI.from + 6, TI.from + 16) : f < GUYS - 4 ? mix(-0.3, -0.5, ramp(f, TU.from, TU.from + 10)) : mix(-0.3, -0.62, ramp(f, GET, GET + 8)),
    pitch: 0.3 * (1 - ramp(f, TI.from + 4, TI.from + 12)), tilt: f < GUYS - 4 ? -2 * ramp(f, NOB, NOB + 10) : 3 * bump(f, GUYS, 24), more: {energy: f < RU.from + 6 ? 1 : 0, poseFlip: f >= GUYS - 4}};
  else {
    const am = priyaAmused(f, w('breaking', 'p10_pakoras', 'PAKORAS') + 6, -1, 200);
    priya = {who: 'PRIYA', x: 716, y: GY + 34, pose: 'handsOnHips', turn: -0.4 + am.headTurn, tilt: am.headTilt * 1.5, pitch: am.headPitch, emote: {kind: 'sparkle', at: GR.from + 3, dur: 27, side: 1}, more: {energy: 0}};
  }
  // the Classic rider and everything he owns
  const REL = BAGS_DOWN_AT - 8;
  const breath = bump(f, TU.from + 18, 28);
  const turnK = ramp(f, TU.from + 26, TU.from + 46, EASE.inOut);
  const slip = f < TU.from ? 0.8 * bump(f, IG.from + 4, 24) : 0;
  const px0 = G8.PLAN + dx;
  const pp = seq(f, 'armful', [[REL - 3, 'idle', 10], [RA.from - 4, 'shrug', 9, 0.55], [RW('YOU') - 5, 'shrug', 8, 1], [NOB - 22, 'shrug', 12, 0.6], [RW('OFFERED') - 4, 'shrug', 10, 1], [FR.from + 2, 'handsOnHips', 10], [GRAB_AT[0] + 2, 'shrug', 12, 0.75], [GRAB_AT[2] + 4, 'shrug', 10, 0]]);
  let plan: YP;
  if (f < TU.from) plan = {who: 'PLAN', x: px0, ...pp, turn: f < HA.from ? 0.1 * Math.sin(f / 5) : 0.72, pitch: -0.06 + 0.2 * bump(f, 6, 18), more: {hold: {both: {node: <LuggageArmful frame={f} wobble={1} slip={slip} />}}, energy: f >= IG.from ? 1.5 : 1.2}};
  else if (f < RA.from - 4) plan = {who: 'PLAN', x: px0, ...pp, turn: 0.72 * (1 - turnK), tilt: 3 * turnK, pitch: 0.3 * bump(f, REL - 4, 24), sh: pp.sh + 0.7 * breath, more: {hold: {both: f < REL ? {node: <LuggageArmful frame={f} wobble={0.4} />} : null}, breathe: false, energy: 1 - ramp(f, TU.from, REL, lin)}};
  else if (f < NOB) plan = {who: 'PLAN', x: px0, ...pp, turn: 0.1 * Math.sin((f - RA.from) / 9), tilt: 3 - 6 * bump(f, BEEP_AT, 12), pitch: -0.1 * ramp(f, RW('YOU') - 5, RW('YOU') + 3), sh: pp.sh + 0.5 * bump(f, BEEP_AT - 4, 22)};
  else if (f < FR.from) plan = {who: 'PLAN', x: px0, ...pp, turn: 0.55, tilt: 4};
  else if (!duo) { const helped = ramp(f, GRAB_AT[0] + 2, GRAB_AT[0] + 14, EASE.inOut); plan = {who: 'PLAN', x: px0, ...pp, turn: mix(mix(0.55, 0.3, ramp(f, SE.from, SE.from + 10)), 0.45, helped), tilt: 3 - 6 * helped, pitch: -0.12 * ramp(f, SE.from + 6, SE.from + 16), sh: pp.sh + 0.4 * bump(f, GRAB_AT[0] + 2, 20), more: {breathe: f >= GE.from, energy: 0}}; }
  else {
    const NOW = w('breaking', 'p10_pakoras', 'NOW');
    const lean = ramp(f, NOW - 6, NOW + 6, EASE.inOut) * (1 - ramp(f, GR.from - 2, GR.from + 10, EASE.inOut));
    plan = {who: 'PLAN', x: px0 + 26 * lean, pose: 'handsOnHips', turn: 0.2 + 0.5 * lean, tilt: 9 * lean, pitch: 0.12 * lean, more: {energy: 0}};
  }
  const people: YP[] = duo ? [plan, priya] : [
    {who: 'CAPTAIN', x: 1010 + dx, y: 1272, hide: solo, pose: 'chai', turn: f >= RA.from ? -0.5 : -0.2},
    plan, ...(solo ? [] : [...three.map((t) => t.yp), priya]),
  ];
  // his luggage: out of his arms, down onto the table; later, each piece in the hand that took it
  const fall = ramp(f, REL, BAGS_DOWN_AT, lin), hit = bump(f, BAGS_DOWN_AT, 8);
  const pile = f >= REL && f < SE.from ? (
    <g transform={`translate(${(px0 + (T8.pile - G8.PLAN) * (1 - (1 - fall) ** 2)).toFixed(1)} ${mix(HELD_Y, TOP_Y, fall * fall).toFixed(1)}) rotate(${(-7 * Math.sin(fall * Math.PI)).toFixed(1)}) scale(${(TOP_S * (1 + 0.08 * hit)).toFixed(3)} ${(TOP_S * (1 - 0.12 * hit)).toFixed(3)})`}><LuggageArmful frame={f < BAGS_DOWN_AT ? f : 0} wobble={0.4 * (1 - fall)} /></g>
  ) : null;
  const bags = srv ? three.map((t, i) => <OnTop key={i} x={t.item[0]} y={t.item[1]}>{i === 1 ? <g transform={`rotate(${(-90 + 62 * ramp(f, GRAB_AT[1] + 1, GRAB_AT[1] + 10, EASE.inOut)).toFixed(1)})`}><RolledMat anchor="grip" /></g> : <TailBag anchor="grip" />}</OnTop>) : null;
  const set = <Yard f={f} people={people} bikes={[{who: 'PLAN', x: -150 + dx, y: 1436}]} mid={[{y: GY - 12, node: <YardTable x0={T8.x0 + dx} x1={T8.x1 + dx} />}]}>{pile}{bags}</Yard>;
  if (f < CUT_WIDE) return <Focus s={mix(1.72, 1.86, ramp(f, 0, CUT_WIDE, lin))} px={px0 + 20} py={1150} cy={900}>{set}</Focus>;
  if (f < TI.from - 6) return <Focus s={mix(1.3, 1.38, ramp(f, CUT_WIDE, TI.from, lin))} px={400} py={1180} cy={990}>{set}</Focus>;
  if (f < RU.from) return <Focus s={mix(1.95, 2.1, ramp(f, TI.from - 6, RU.from, lin))} px={G8.PRIYA - 30} py={1130} cy={880}>{set}</Focus>;
  if (f < TU.from) return <Focus s={mix(1.3, 1.36, ramp(f, RU.from, TU.from, lin))} px={590} py={1180} cy={990}>{set}</Focus>;
  if (f < NOB) {
    const py = mix(1150, 1085, ramp(f, TU.from + 16, RA.from));
    const push = f < RA.from ? mix(1.6, 2.5, ramp(f, TU.from + 16, RA.from - 6, EASE.inOut)) : mix(2.5, 2.72, ramp(f, RA.from, NOB, lin));
    const sh = shake(f, BEEP_AT, 16, 5, 3);
    const flash = f >= BEEP_AT && f < BEEP_END + 2 ? 1 - 0.5 * ramp(f, BEEP_END - 4, BEEP_END + 2) : 0;
    const hy = 880 + (GY - 134.5 * ys(GY) - py) * push; // screen y of his chin bar
    return (
      <AbsoluteFill>
        <Cam x={sh.x} y={sh.y} r={sh.r * 0.5}><Focus s={push} px={px0 + 40 * (1 - ramp(f, TU.from + 16, RA.from - 6, EASE.inOut))} py={py} cy={880}>{set}</Focus></Cam>
        {flash > 0 ? (
          <>
            <AbsoluteFill style={{boxShadow: `inset 0 0 0 ${Math.round(22 * flash)}px ${COLORS.red}`, opacity: flash}} />
            <AbsoluteFill style={{background: COLORS.red, opacity: 0.16 * flash}} />
            <FrameSvg><g transform={`translate(${(540 + sh.x).toFixed(1)} ${(hy + sh.y).toFixed(1)}) rotate(-3)`}><rect x={-128} y={-30} width={256} height={60} rx={6} fill="#0D0D0D" /><rect x={-128} y={-30} width={256} height={60} rx={6} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.9} /></g></FrameSvg>
          </>
        ) : null}
      </AbsoluteFill>
    );
  }
  if (f < FR.from) return <Focus s={mix(1.36, 1.42, ramp(f, NOB, FR.from, lin))} px={380} py={1180} cy={1000}>{set}</Focus>;
  if (f < GE.from - 2) return <Focus s={mix(1.2, 1.25, ramp(f, FR.from, GE.from, lin))} px={520} py={1190} cy={1010}>{set}</Focus>;
  if (f < GET - 2) return <Focus s={mix(1.95, 2.08, ramp(f, GE.from, GET, lin))} px={G8.PRIYA - 40} py={1130} cy={880}>{set}</Focus>;
  if (f < SE.from) return <Focus s={mix(1.2, 1.26, ramp(f, GET - 2, SE.from, lin))} px={520} py={1190} cy={1010}>{set}</Focus>;
  if (f < PK.from) return <Focus s={mix(1.42, 1.5, ramp(f, SE.from, PK.from, lin))} px={560} py={1240} cy={880}>{set}</Focus>;
  if (f < GR.from) return <Focus s={mix(1.92, 2.04, ramp(f, PK.from, GR.from, lin))} px={556} py={1140} cy={890}>{set}</Focus>;
  return <Focus s={mix(2.5, 2.64, ramp(f, GR.from, GR.end, lin))} px={716} py={1100} cy={880}>{set}</Focus>;
};
/** frame y of the bottom of the pile while he still hugs it */
const HELD_Y = GY - 94 * ys(GY);

/* ---------- 9. The plot twist ---------- */
const C9 = {TA: bt('twist', 'table'), RI: bt('twist', 'ring'), BF: bt('twist', 'y07_boyfriend'), SC: bt('twist', 'scratch'), FZ: bt('twist', 'freeze'), RD: bt('twist', 'r08_ride'), SU: bt('twist', 'y15_sunday'), SK: bt('twist', 'sink')};
/** scene-local frames: the phone starts to ring; the music stops dead; in the silence the cloth hits the table, the tray tips, the lens cap lands; each helmet starts to sink */
export const RING_AT = C9.RI.from;
export const SCRATCH_AT = C9.SC.from;
export const CLOTH_AT = C9.FZ.from + 10;
export const TRAY_TIP_AT = C9.FZ.from + 28;
export const CAP_AT = C9.FZ.from + 50;
export const SINK_AT = [C9.SK.from + 2, C9.SK.from + 8, C9.SK.from + 14];
/** the call screen: her hand is already on its way to the phone when it comes; it is gone before she speaks */
const CALL_FROM = C9.RI.from + 6, CALL_TO = C9.BF.from;
const LATIF_X = sx('LATIF') + 26;
/** where her phone lies on the table */
const PHONE: XY = [PX + 66, 1292];
/** her phone lying on the table: lit and buzzing while it rings */
const PhoneOnTable: React.FC<{f: number; on: boolean; x?: number; y?: number}> = ({f, on, x = PHONE[0], y = PHONE[1]}) => (
  <g transform={`translate(${x + (on ? 1.6 * Math.sin(f * 2.4) : 0)} ${y}) scale(0.62) rotate(${on ? 1.2 * Math.sin(f * 2.1) - 8 : -8})`}>
    <ellipse cx={0} cy={6} rx={50} ry={22} fill="#2A1A10" opacity={0.3} />
    <path d="M -34 -22 L 40 -22 L 48 22 L -44 22 Z" fill="#17181C" stroke="#0B0B0C" strokeWidth={3} strokeLinejoin="round" />
    <path d="M -30 -18 L 37 -18 L 43 18 L -39 18 Z" fill={on ? '#2B2B33' : '#101012'} />
    {on ? <><circle cx={2} cy={-2} r={9} fill={COLORS.red} /><path d="M -62 -14 q -8 12 0 26 M 68 -14 q 8 12 0 26" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f * 1.3)} /></> : null}
  </g>
);
/** after the concierge scene: two of the chais stand in front of the Classic rider, his hand is round the third */
const planHolds = (at: XY = SLID[2]): More => ({reach: {b: rc('PLAN', plus(at, PH), 1, {elbow: -1})}});
export const TwistScene: React.FC = () => {
  const f = useSF();
  const {RI, BF, SC, RD, SU, SK} = C9;
  if (f >= CALL_FROM && f < CALL_TO) return <CallScreen f={f - CALL_FROM} />;
  const BW = (p: string) => w('twist', 'y07_boyfriend', p);
  const cut = f >= SC.from;
  const stop = (t: number) => Math.min(f, t); // a body that stops moving at frame t
  const heard = BW('BOYFRIEND');
  const snapTo = (i: number) => ramp(f, heard + 3 + i * 3, heard + 11 + i * 3, EASE.inOut);
  const clothFall = ramp(f, CLOTH_AT - 9, CLOTH_AT, lin) ** 2;
  const tip = ramp(f, TRAY_TIP_AT, TRAY_TIP_AT + 14, EASE.inOut);
  const sink = (i: number) => ramp(f, SINK_AT[i], SINK_AT[i] + 16, EASE.inOut);
  const ex = (i: number): SA['emote'] => (f < SC.from ? {kind: 'exclaim', at: heard + 4 + i * 3, dur: 26, side: 1} : f >= SK.from ? {kind: 'sweat', at: SINK_AT[i] + 6, dur: 30, side: 1} : undefined);
  // the R15 rider: a folded cloth held out to her; his hand opens, the cloth drops; later a small hand goes up
  const cx = sx('CHAPRII');
  const CH: XY = [cx - 92, 1192];
  const cs = seq(f, 'table', [[SC.from - 2, 'seatFreeze', 8], [RD.from - 5, 'wave', 9, 0.42], [RD.end + 2, 'wave', 9, 0]]);
  const ask = bump(f, RD.from - 5, RD.end + 16 - RD.from);
  const chaprii: SA = {...cs, dy: 118 * sink(0), turn: mix(-0.3, -0.62, snapTo(0)) + 0.2 * sink(0), tilt: 5 * ask + 6 * sink(0), pitch: 0.1 * (1 - snapTo(0)) + 0.12 * ask + 0.6 * sink(0), emote: ex(0),
    more: {energy: 0, breathe: !cut, reach: {a: rc('CHAPRII', [CH[0], CH[1] - 5 * bump(f, SC.from - 2, 10)], tl(f, [[-1, 1], [SU.from, 1], [SU.from + 12, 0]]), {hand: f < CLOTH_AT - 9 ? 'fist' : 'open', dy: 118 * sink(0)})}}};
  const latif: SA = {stand: true, x: LATIF_X, dy: 170 * sink(1), pose: 'carryTray', turn: mix(-0.45, -0.68, snapTo(1)), pitch: (cut ? 0.05 : 0.16) + 0.6 * sink(1), tilt: -5 * sink(1), emote: ex(1), more: {energy: 0, breathe: !cut, hold: {both: {...trayOf(stop(SC.from), 0, 3.6 * tip), r: -14 * tip, dy: 1.6 * tip}}}};
  const creator: SA = {pose: 'checkScreen', dy: 118 * sink(2), turn: mix(-0.3, -0.66, snapTo(2)), pitch: 0.6 * sink(2), tilt: -6 * sink(2), emote: ex(2), more: {breathe: !cut, energy: cut ? 0 : 0.5}};
  const one = ramp(f, BW('ONE') - 4, BW('ONE') + 6);
  const warm = f >= SU.from - 6 ? priyaAmused(f, SU.from - 2, 1, 200) : {headTilt: 0, headTurn: 0, headPitch: 0};
  const lowered = ramp(f, RD.from + 4, RD.from + 14, EASE.inOut);
  // her: the phone rings, her hand goes to it; after the call screen it is at her ear
  const toPhone = tl(f, [[RI.from + 1, 0], [RI.from + 11, 1]]);
  const priya: SA = f < CALL_FROM
    ? {pose: 'table', over: true, pitch: f >= RI.from - 1 ? 0.4 * ramp(f, RI.from - 1, RI.from + 6) : 0.05, turn: 0.2 * (1 - ramp(f, RI.from - 1, RI.from + 5)), more: {reach: {b: rc('PRIYA', [PHONE[0] + 6, PHONE[1] - 8], toPhone)}}}
    : {pose: 'phone', from: 'table', k: 1 - 0.45 * lowered, turn: mix(mix(0.1, -0.32, one), 0.42, lowered) + warm.headTurn, tilt: -3 * one * (1 - lowered) + warm.headTilt, pitch: -0.1 * one * (1 - lowered), more: {energy: 0}};
  const acts: Acts = {
    CAPTAIN: {pose: 'chai', turn: cut ? 0.5 : 0.2, more: {energy: cut ? 0 : 1}},
    PLAN: {pose: 'table', over: true, turn: cut ? 0.5 : 0.25, fo: 60, more: {...planHolds(), breathe: !cut}},
    PRIYA: priya, CHAPRII: chaprii, LATIF: latif, CREATOR: creator,
  };
  // loose things: the cloth, the lens cap, her phone
  const cloth = (() => {
    const y = mix(CH[1] + 6 - 5 * bump(f, SC.from - 2, 10), 1300, clothFall), sq = f >= CLOTH_AT ? 0.5 : 1;
    return <g transform={`translate(${(CH[0] - 4 + 6 * clothFall).toFixed(1)} ${(y + 118 * sink(0) * (f < CLOTH_AT - 9 ? 1 : 0)).toFixed(1)}) rotate(${(-26 * clothFall * (1 - clothFall) * 1.2).toFixed(1)}) scale(${TB.pxPerCm * 1.2} ${(TB.pxPerCm * 1.2 * sq).toFixed(2)})`}><CleaningCloth state={f >= CLOTH_AT ? 'wiping' : 'folded'} /></g>;
  })();
  const kx = sx('CREATOR');
  const capFrom = CAP_AT - 9;
  const cap = f >= capFrom ? (() => {
    const capT = f - capFrom;
    const fall = Math.min(1, capT / (CAP_AT - capFrom));
    const after = Math.max(0, f - CAP_AT);
    const roll = 96 * (1 - Math.exp(-after / 8));
    const hop = after > 0 && after < 10 ? 16 * Math.sin((after / 10) * Math.PI) : 0;
    const x = kx - 22 - 30 * fall - roll, y = mix(1226, 1322, fall * fall) - hop;
    return <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1.3)`}><ellipse cx={0} cy={5} rx={13} ry={4} fill="#2A1A10" opacity={0.3 * fall} /><ellipse cx={0} cy={0} rx={12} ry={after > 16 ? 4.6 : 12 - 7 * Math.abs(Math.sin(capT / 2.2))} fill="#1B1C20" stroke="#0B0B0C" strokeWidth={2.4} /><ellipse cx={0} cy={0} rx={6.5} ry={after > 16 ? 2.4 : 6.5 - 3.6 * Math.abs(Math.sin(capT / 2.2))} fill="none" stroke="#4A4D55" strokeWidth={1.6} /></g>;
  })() : null;
  // a little mark where each thing lands in the silence
  const hits = ([[CLOTH_AT, CH[0] - 6, 1296], [TRAY_TIP_AT + 12, LATIF_X + 40, 1150], [CAP_AT, kx - 52, 1318]] as const).map(([t, x, y], i) => {
    const k = (f - t) / 8;
    return k >= 0 && k < 1 ? <g key={i} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={1 - k}>{[-1, 1].map((d) => <path key={d} d={`M ${x + d * (30 + 14 * k)} ${y - 8} l ${d * 14} ${-8} M ${x + d * (34 + 14 * k)} ${y + 8} l ${d * 14} 3`} />)}</g> : null;
  });
  const items = (
    <g>
      <Dress f={f} own={['PLAN']} steam={!cut} eat={0.6} water={0.56} />
      <Glass x={SLID[0][0]} y={SLID[0][1]} f={f} seed={0} steam={!cut} /><Glass x={SLID[1][0]} y={SLID[1][1]} f={f + 11} seed={1} steam={!cut} />
      {f < CALL_FROM ? <PhoneOnTable f={f} on={f >= RI.from - 1} /> : null}
      {cap}{hits}
    </g>
  );
  const top = <g><Glass x={SLID[2][0]} y={SLID[2][1]} seed={2} level={0.12} />{cloth}</g>;
  const set = <Table9 f={f} acts={acts} still={cut && f < SU.from - 6} waiter={[[-150, -1]]} top={top}>{items}</Table9>;
  if (f < CALL_FROM) return <Fo s={mix(1.3, 1.5, ramp(f, 0, CALL_FROM, EASE.inOut))} px={mix(600, PX + 60, ramp(f, 0, CALL_FROM, EASE.inOut))} py={1200} cy={1010}>{set}</Fo>;
  if (f < heard - 2) return <Fo s={mix(2.3, 2.42, ramp(f, CALL_TO, heard, lin))} px={PX + 16} py={1170} cy={990}>{set}</Fo>;
  if (f < SC.from) return <Fo s={mix(1.56, 1.64, ramp(f, heard - 2, SC.from, lin))} px={740} py={1160} cy={1000}>{set}</Fo>;
  if (f < RD.from - 8) return <Fo s={mix(1.84, 2.0, ramp(f, SC.from, RD.from - 8, lin))} px={752} py={1150} cy={990}>{set}</Fo>;
  if (f < SU.from - 6) return <Fo s={mix(2.7, 2.84, ramp(f, RD.from - 8, SU.from - 6, lin))} px={cx - 10} py={1150} cy={970}>{set}</Fo>;
  if (f < SK.from) return <Fo s={mix(2.4, 2.54, ramp(f, SU.from - 6, SK.from, lin))} px={PX + 16} py={1170} cy={990}>{set}</Fo>;
  return <Fo s={mix(1.66, 1.76, ramp(f, SK.from, SK.end, lin))} px={780} py={1170} cy={1000}>{set}</Fo>;
};

/* ---------- 10. The mirror ---------- */
const C10 = {
  CN: bt('support', 'chain'), BI: bt('support', 'bill'), SH: bt('support', 'l02_share'), PA: bt('support', 'pack'), ST: bt('support', 'k04_storage'), AS: bt('support', 'ask'), NX: bt('support', 'y16_next'),
  RN: bt('support', 'r09_rain'), SV: bt('support', 'k05_service'), LT: bt('support', 'l03_late'), LK: bt('support', 'look'), LA: bt('support', 'laugh'), BK: bt('support', 'p11_back'), PY: bt('support', 'pays'), RO: bt('support', 'rideout'), BL: bt('support', 'black'), LG: bt('support', 'logo'),
};
/** the outro starts on its logo page: its first page (two closing lines) is skipped */
const OUTRO_SKIP = OUTRO.PAGE1_OUT;
/**
 * scene-local frames: he lifts the cloth off her bike; each stroke on his own chain; each of the two chais the Classic rider sends back stops in Latif's hand;
 * the bill stops in front of her; the bag is zipped; the laugh starts; the open hand hits the table; her money lands; she rolls off; the cut to black;
 * the logo lands (the R4GE sting); LINK IN BIO (the tick)
 */
export const CLOTH_OFF_AT = C10.CN.from + 10;
export const WIPE_AT = [C10.CN.from + 42, C10.CN.from + 50, C10.CN.from + 58];
export const TAKE_BACK_AT = [C10.BI.from + 16, C10.BI.from + 30];
export const BILL_AT = C10.BI.from + 64;
export const ZIP_AT = C10.ST.from + 20;
export const LAUGH_AT = C10.LA.from;
export const SLAP_AT = [C10.LA.from + 14, C10.LA.from + 32, C10.LA.from + 50];
export const PAY_AT = C10.PY.from + 40;
export const RIDE_AT = C10.RO.from + 4;
export const BLACK_AT = C10.BL.from;
export const LOGO_AT = C10.LG.from + OUTRO.LOGO - 3 - OUTRO_SKIP;
export const LINK_AT = C10.LG.from + OUTRO.LINK - OUTRO_SKIP;
/** the grime on his own chain (bike centimetres, over his parked bike); `clean` 0..1 = how far the cloth has got, from the back sprocket forward */
const DirtyChain: React.FC<{clean?: number}> = ({clean = 0}) => {
  const x0 = -12 + 66 * clean; // everything behind this is clean
  const blobs: [number, number, number][] = [[8, -39, 3.4], [19, -43, 2.6], [30, -27, 3.8], [41, -30, 2.4], [14, -24, 2.8], [46, -44, 3], [-6, -24, 3.2], [24, -41, 2], [36, -45, 2.6]];
  const a = Math.max(2, x0);
  return (
    <g>
      {a < 52 ? <path d={`M ${a} ${-40 - (a - 2) * 0.1} L 52 -45 M ${a} ${-22 - (a - 2) * 0.18} L 52 -31`} stroke="#5A3A1E" strokeWidth={3.2} strokeDasharray="2.6 1.4" strokeLinecap="round" opacity={0.95} /> : null}
      {clean < 0.12 ? <circle cx={0} cy={-31.4} r={10.4} fill="none" stroke="#6B4423" strokeWidth={2.6} strokeDasharray="2.4 1.6" /> : null}
      {blobs.filter(([x]) => x > x0).map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.7} fill={i % 2 ? '#7A5230' : '#4A2F18'} opacity={0.9} transform={`rotate(${i * 37} ${x} ${y})`} />)}
      {([[12, -18], [27, -21], [38, -24], [5, -15]] as [number, number][]).filter(([x]) => x > x0).map(([x, y], i) => <path key={i} d={`M ${x} ${y} q 0.8 3 0 5.5`} stroke="#3A2412" strokeWidth={1.3} strokeLinecap="round" fill="none" />)}
    </g>
  );
};
/** a four-point glint */
const Glint: React.FC<{x: number; y: number; r: number; k: number}> = ({x, y, r, k}) => (k <= 0 || k >= 1 ? null : (
  <path transform={`translate(${x} ${y}) rotate(${20 * k}) scale(${Math.sin(k * Math.PI) * r})`} d="M 0 -1 Q 0.12 -0.12 1 0 Q 0.12 0.12 0 1 Q -0.12 0.12 -1 0 Q -0.12 -0.12 0 -1 Z" fill="#FFFFFF" stroke="#FFE27A" strokeWidth={0.08} />
));
/** the paper bill (frame px on the table) */
const Bill: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = -6}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) skewX(-10) scale(1.7)`}>
    <rect x={-27} y={-17} width={58} height={38} rx={2} fill="#2A1A10" opacity={0.25} />
    <rect x={-30} y={-20} width={58} height={38} rx={2} fill="#FBF8EE" stroke="#8D8674" strokeWidth={1.6} />
    {[-13, -8, -3].map((yy, i) => <path key={i} d={`M -24 ${yy} h ${30 - i * 5} M 14 ${yy} h 8`} stroke="#9A9486" strokeWidth={1.8} />)}
    <path d="M -24 3 h 46" stroke="#55514A" strokeWidth={1.2} strokeDasharray="3 2" />
    <text x={22} y={14} textAnchor="end" fontFamily="Arial, Helvetica, sans-serif" fontWeight={800} fontSize={12} fill="#1B1B1B">140</text>
  </g>
);
/** two banknotes, no lettering */
const Notes: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 8}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) skewX(-10)`}>
    {[[4, 3, '#B9A7D6'], [-3, -3, '#9CCFA8']].map(([ox, oy, c], i) => (
      <g key={i} transform={`translate(${ox} ${oy}) rotate(${i ? -7 : 5})`}>
        <rect x={-24} y={-11} width={48} height={22} rx={2} fill={c as string} stroke="#3F4A44" strokeWidth={1.6} />
        <ellipse cx={8} cy={0} rx={7} ry={6.5} fill="none" stroke="#3F4A44" strokeWidth={1.4} opacity={0.6} />
        <path d="M -19 -5 h 12 M -19 0 h 9 M -19 5 h 12" stroke="#3F4A44" strokeWidth={1.4} opacity={0.6} />
      </g>
    ))}
  </g>
);
/** short strokes shaking off a helmet: the laugh you can see */
const LaughLines: React.FC<{f: number; x: number; y: number; k: number}> = ({f, x, y, k}) => (k <= 0 ? null : (
  <g stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.95 * k}>
    {[-1, 1].map((d) => [0, 1, 2].map((i) => {
      const ph = ((f * 0.34 + i * 0.33 + (d > 0 ? 0.5 : 0)) % 1 + 1) % 1;
      const a = (-58 + i * 30) * (Math.PI / 180), r0 = 74 + 26 * ph, r1 = r0 + 30;
      const dd = `M ${(x + d * r0 * Math.cos(a)).toFixed(1)} ${(y + r0 * Math.sin(a)).toFixed(1)} L ${(x + d * r1 * Math.cos(a)).toFixed(1)} ${(y + r1 * Math.sin(a)).toFixed(1)}`;
      return <g key={`${d}${i}`} opacity={1 - ph}><path d={dd} stroke="#15100C" strokeWidth={14} /><path d={dd} /></g>;
    }))}
  </g>
));
const HEAD_Y = TB.floorY - 118 * TB.pxPerCm; // about the middle of a seated helmet
/** a man down on his heels, seen from the front: the legs under a seated rig (rig cm, origin = the rig's own) */
const Squat: React.FC<{who: Who9}> = ({who}) => {
  const lk = LOOK9[who];
  return (
    <g stroke="#15100C" strokeWidth={1.2} strokeLinejoin="round">
      {[-1, 1].map((d) => (
        <g key={d}>
          <path d={`M ${d * 4} -56 L ${d * 27} -50 L ${d * 30} -36 L ${d * 12} -40 Z`} fill={lk.pants} />
          <path d={`M ${d * 30} -50 L ${d * 20} -30 L ${d * 12} -30 L ${d * 20} -52 Z`} fill={lk.pants} />
          <path d={`M ${d * 9} -31 L ${d * 26} -31 L ${d * 28} -26 L ${d * 8} -26 Z`} fill={lk.boots.base} />
        </g>
      ))}
    </g>
  );
};
export const SupportScene: React.FC = () => {
  const f = useSF();
  const {CN, BI, SH, PA, ST, AS, NX, RN, SV, LT, LK, BK, PY, RO, BL, LG} = C10;
  if (f >= LG.from) return <SeriesOutro f={f - LG.from + OUTRO_SKIP} lines={['', '']} />;
  if (f >= BL.from) return <AbsoluteFill style={{background: '#000000'}} />;
  /* ---- the yard: his own chain, for the first time ever */
  const B_HER = {x: 700, y: 1436}, B_HIS = {x: 250, y: 1436};
  const kb = ys(B_HIS.y) * 0.98;
  if (f < BI.from) {
    const CUT = CN.from + 36;
    if (f < CUT) {
      const go = ramp(f, CLOTH_OFF_AT + 4, CUT - 8, EASE.inOut);
      const lookOwn = ramp(f, CLOTH_OFF_AT + 2, CLOTH_OFF_AT + 10, EASE.inOut);
      const rs = seq(f, 'wipe', [[CLOTH_OFF_AT - 8, 'offer', 10], [CUT - 11, 'wipe', 10]]);
      const hang = f >= CLOTH_OFF_AT - 3 && f < CUT - 6;
      const r15: YP = {who: 'CHAPRII', x: mix(880, 462, go), ...rs, turn: -0.5 * lookOwn * (1 - ramp(f, CUT - 11, CUT - 3)), pitch: 0.2 * lookOwn, fo: 0, more: {poseFlip: true, hold: hang ? {main: HOLD.clothHanging(f)} : undefined, energy: f < CLOTH_OFF_AT - 8 ? 1 : 0}};
      return (
        <Focus s={mix(1.66, 1.76, ramp(f, 0, CUT, lin))} px={560} py={1230} cy={960}>
          <Yard f={f} bikes={[{who: 'PRIYA', ...B_HER}, {who: 'CHAPRII', ...B_HIS}]} people={[r15]}><Place x={B_HIS.x} y={B_HIS.y} s={kb}><DirtyChain /></Place></Yard>
        </Focus>
      );
    }
    // close on the chain: he is down beside it, three strokes of his own arm, and it shines
    const clean = (ramp(f, WIPE_AT[0], WIPE_AT[0] + 8, EASE.inOut) + ramp(f, WIPE_AT[1], WIPE_AT[1] + 8, EASE.inOut) + ramp(f, WIPE_AT[2], WIPE_AT[2] + 8, EASE.inOut)) / 3;
    const pull = Math.max(...WIPE_AT.map((t) => bump(f, t - 5, 6)));
    const hx = -6 + 60 * clean - 4 * pull, hy = -36 - 4 * clean;
    const body: XY = [hx + 46 + 6 * pull, 30]; // his rig origin, bike cm
    return (
      <Focus s={mix(3.4, 3.7, ramp(f, CUT, BI.from, lin))} px={B_HIS.x + 34 * kb} py={B_HIS.y - 50 * kb} cy={960}>
        <Yard f={f} bikes={[{who: 'CHAPRII', ...B_HIS}]} people={[]} birds={false}>
          <Place x={B_HIS.x} y={B_HIS.y} s={kb}>
            <DirtyChain clean={clean} />
            {clean > 0.2 ? <path d={`M 2 -40 L ${Math.min(52, -12 + 66 * clean)} ${-40 - Math.min(50, -14 + 66 * clean) * 0.1}`} stroke="#F2F4F7" strokeWidth={1.1} strokeLinecap="round" opacity={0.75} /> : null}
            {WIPE_AT.map((t, i) => <Glint key={i} x={4 + i * 18} y={-41 - i * 1.8 + (i === 1 ? 14 : 0)} r={7 + i * 1.5} k={(f - t - 7) / 16} />)}
            <g transform={`translate(${body[0].toFixed(2)} ${body[1]})`}>
              <Squat who="CHAPRII" />
              <SeatedFront look={LOOK9.CHAPRII} frame={f} pose="wipe" poseFlip energy={0} tableY={90} tableDepth={150} headTurn={-0.1} headPitch={0.2 + 0.1 * pull} tic={false} contactShadow={false} reach={{a: {to: [hx - body[0], hy - 2 - body[1]], k: 1, hand: 'flat', habs: 40}}} />
            </g>
          </Place>
        </Yard>
      </Focus>
    );
  }
  /* ---- the yard again: she rides out first */
  if (f >= RO.from) {
    const l = f - RO.from;
    const go = ramp(f, RIDE_AT, RO.end + 20, EASE.in);
    const laughers: YP[] = [
      {who: 'CAPTAIN', x: 250, y: 1660, pose: 'laugh', fo: 0, turn: 0.3, more: {energy: 1.3}},
      {who: 'PLAN', x: 520, y: 1672, pose: 'laugh', fo: 11, turn: -0.25, more: {energy: 1.3}},
    ];
    return (
      <Focus s={mix(1.3, 1.4, ramp(l, 0, RO.len, lin))} px={560} py={1300} cy={1010}>
        <Yard f={f} bikes={[{who: 'PRIYA', x: mix(640, 1420, go), y: 1392, ride: 4 + 22 * go}, {who: 'CHAPRII', x: -40, y: 1380}]} people={[{who: 'CHAPRII', x: 96, y: 1420, pose: 'inspectBike', fo: 0, more: {energy: 0.5}}, ...laughers]}>
          <LaughLines f={f} x={250} y={1660 - 158 * ys(1660)} k={1} /><LaughLines f={f + 4} x={520} y={1672 - 158 * ys(1672)} k={1} />
        </Yard>
      </Focus>
    );
  }
  /* ---- single shots in the yard and at the table */
  if (f >= RN.from - 10 && f < SV.from - 3) {
    const up = ramp(f, RN.from - 3, RN.from + 6, EASE.inOut);
    return (
      <Focus s={mix(1.5, 1.58, ramp(f, RN.from - 10, SV.from, lin))} px={470} py={1010} cy={900}>
        <Yard f={f} bikes={[{who: 'CHAPRII', ...B_HIS}]} people={[{who: 'CHAPRII', x: 560, pose: 'offer', from: 'idle', k: 0.45, turn: 0.5 * up, pitch: -0.75 * up, tilt: 4 * up, fo: 0, more: {hold: {main: HOLD.clothHanging(f)}, energy: 0}}]} />
      </Focus>
    );
  }
  /* ---- the table */
  const SW = (p: string) => w('support', 'l02_share', p);
  const NW = (p: string) => w('support', 'y16_next', p);
  const T0 = BI.from, [TB0, TB1] = TAKE_BACK_AT;
  // the Classic rider: sends two of the chais back along the table, keeps his hand on the third; later he slaps the table
  const P1E: XY = [432, 1282], P0E: XY = [420, 1278], KEEP: XY = [354, 1266];
  const shove = (a: number, b: number) => cube(ramp(f, a, b, lin));
  const planGl = (): XY => {
    if (f < T0 + 8) { const u = shove(T0, T0 + 8); return [mix(SLID[1][0], P1E[0], u), mix(SLID[1][1], P1E[1], u)]; }
    if (f < T0 + 14) return along(f, [[T0 + 8, P1E[0] + 6, P1E[1]], [T0 + 14, ...SLID[0]]]);
    if (f < T0 + 22) { const u = shove(T0 + 14, T0 + 22); return [mix(SLID[0][0], P0E[0], u), mix(SLID[0][1], P0E[1], u)]; }
    return along(f, [[T0 + 22, P0E[0] + 6, P0E[1]], [T0 + 32, ...SLID[2]], [T0 + 34, ...SLID[2]], [T0 + 43, ...KEEP]]);
  };
  const planHand = plus(planGl(), PH);
  const kept: XY = f < T0 + 34 ? SLID[2] : along(f, [[T0 + 34, ...SLID[2]], [T0 + 43, ...KEEP]]);
  // Latif: stops each glass with his hand and draws it in; then the bill off his clipboard and along the table to her; later, his watch
  const LX = sx('LATIF');
  const CATCH: XY = [672, 1276], REST: XY[] = [[724, 1266], [698, 1277]], CLIP: XY = [668, 1312], BILL_XY: XY = [PX + 86, 1300], BPUSH: XY = [626, 1304];
  const BREL = BILL_AT - 6;
  const sent = (i: number): XY => { // glass i (0 = the first one he gets, which was SLID[1])
    const rel = i === 0 ? T0 + 8 : T0 + 22, from = i === 0 ? P1E : P0E, got = TAKE_BACK_AT[i];
    if (f < rel) return i === 0 ? planGl() : f < T0 + 14 ? SLID[0] : planGl();
    if (f < got) { const u = 1 - (1 - ramp(f, rel, got, lin)) ** 2; return [mix(from[0], CATCH[0], u), mix(from[1], CATCH[1], u)]; }
    return along(f, [[got + 1, ...CATCH], [got + 9, ...REST[i]]]);
  };
  const slipAt: XY = f < BREL - 9 ? [CLIP[0], CLIP[1] - 2] : f < BREL ? [mix(CLIP[0], BPUSH[0], shove(BREL - 9, BREL)), mix(CLIP[1] - 2, BPUSH[1], shove(BREL - 9, BREL))] : [mix(BPUSH[0], BILL_XY[0], 1 - (1 - ramp(f, BREL, BILL_AT, lin)) ** 2), mix(BPUSH[1], BILL_XY[1], 1 - (1 - ramp(f, BREL, BILL_AT, lin)) ** 2)];
  const latifHand: XY = f < TB1 + 10
    ? plus(along(f, [[TB0 - 3, ...CATCH], [TB0 + 1, ...CATCH], [TB0 + 9, ...REST[0]], [TB1 - 3, ...CATCH], [TB1 + 1, ...CATCH], [TB1 + 9, ...REST[1]]]), GH)
    : f < BREL - 9 ? along(f, [[TB1 + 10, REST[1][0] + GH[0], REST[1][1] + GH[1]], [BREL - 11, CLIP[0] + 8, CLIP[1] - 10]]) : [slipAt[0] + 8 - 12 * ramp(f, BREL, BREL + 5, EASE.out), CLIP[1] - 10 + (slipAt[1] - CLIP[1] + 2) * (f < BREL ? 1 : 0) + (f >= BREL ? BPUSH[1] - CLIP[1] + 2 : 0)];
  const latifK = tl(f, [[TB0 - 14, 0], [TB0 - 4, 1], [BREL + 5, 1], [BREL + 16, 0]]);
  const ls = seq(f, 'table', [[LT.from - 3, 'watch', 9], [LK.from, 'table', 9]]);
  const billTalk = ramp(f, TB1 + 10, BREL - 10, EASE.inOut);
  const latif: SA = {...ls, over: f < BREL + 18, turn: f < LT.from - 3 ? mix(-0.62, -0.45, billTalk) : 0.2, pitch: f < LT.from - 3 ? 0.3 - 0.2 * ramp(f, BILL_AT, BILL_AT + 8) : 0.3, more: {reach: {a: rc('LATIF', latifHand, latifK, {hand: f < TB1 + 14 ? 'fist' : 'flat'})}}};
  // the Creator: the bag gets zipped
  const service = f >= SV.from - 3 && f < LT.from - 3;
  const bagX = sx('CREATOR') + 76;
  const zipK = tl(f, [[ZIP_AT - 17, 0], [ZIP_AT - 6, 1], [ZIP_AT + 6, 1], [ZIP_AT + 18, 0]]);
  const zip = ramp(f, ZIP_AT - 5, ZIP_AT + 5, EASE.inOut);
  const creator: SA = {pose: 'table', over: f >= PA.from - 2 && f < AS.from ? 1100 : undefined, turn: service ? 0.62 * ramp(f, SV.from - 1, SV.from + 7, EASE.inOut) : mix(-0.45, -0.2, ramp(f, PA.from, PA.from + 10)), pitch: service ? 0.1 : 0.4 * zipK, tilt: service ? 4 : 3 * bump(f, ST.from, 24),
    more: {reach: {b: rc('CREATOR', [bagX + ZIP[0] + (ZIP[2] - ZIP[0]) * zip, ZIP[1] + (ZIP[3] - ZIP[1]) * zip], zipK)}}};
  // her: reads the bill, asks about Sunday, shrugs, pays out of her pocket
  const sweep = f >= NX.from ? mix(0.1, 0.5, ramp(f, NW('SAME') - 4, NW('SUNDAY') + 4, EASE.inOut)) : 0.3 * ramp(f, AS.from, AS.from + 10);
  const leave = ramp(f, PY.end - 12, PY.end - 2, EASE.inOut);
  const ask = 0.6 * Math.min(ramp(f, NW('SAME') - 4, NW('SAME') + 6, EASE.inOut), 1 - ramp(f, NX.end - 12, NX.end, EASE.inOut));
  const ps = seq(f, 'table', [[PY.from + 2, 'shrug', 8, 0.8], [PY.from + 11, 'shrug', 9, 0]]);
  const UNDER: XY = [PX + 60, 1300], SHOW: XY = [PX + 62, 1214], NOTE: XY = [BILL_XY[0] + 4, BILL_XY[1] - 14];
  const payHand = along(f, [[PAY_AT - 16, ...UNDER], [PAY_AT - 13, ...UNDER], [PAY_AT - 7, ...SHOW], [PAY_AT, ...NOTE]]);
  const payK = tl(f, [[PAY_AT - 24, 0], [PAY_AT - 16, 1], [PAY_AT + 1, 1], [PAY_AT + 11, 0]]);
  const paying = f >= PY.from;
  const priya: SA = f < AS.from
    ? {pose: 'table', turn: mix(0, 0.42, ramp(f, SW('ONE') - 2, SW('ONE') + 8, EASE.inOut)), pitch: 0.5 * ramp(f, BILL_AT - 2, BILL_AT + 6) * (1 - ramp(f, SW('FORTY') + 4, SW('FORTY') + 14)), tilt: 3 * ramp(f, SW('FORTY') + 6, SW('FORTY') + 14)}
    : !paying ? {pose: 'wave', from: 'table', k: ask, turn: sweep, tilt: 4 * ramp(f, NW('NEXT'), NW('NEXT') + 8), sh: 0.1 * bump(f, NW('SAME') + 3, 9) - 0.08 * bump(f, NW('SAME') - 8, 7), more: {energy: 0}}
      : {...ps, over: f >= PAY_AT - 7 && f < PAY_AT + 12, turn: mix(-0.3 * bump(f, PY.from + 2, 18), 0.5, leave), tilt: 4 * bump(f, PY.from + 2, 18), pitch: 0.4 * bump(f, PAY_AT - 22, 30), sh: ps.sh + 0.5 * bump(f, PY.from + 2, 18), more: {reach: {b: rc('PRIYA', payHand, payK)}}};
  // the two who watched: a look, then they lose it
  const lookK = ramp(f, LK.from + 3, LK.from + 11, EASE.inOut);
  const laughK = ramp(f, LAUGH_AT - 2, LAUGH_AT + 8, EASE.inOut);
  const laughing = f >= LAUGH_AT - 2;
  const rock = (ph: number) => (laughing ? Math.sin((f - LAUGH_AT) / 4.6 + ph) * laughK : 0);
  const shakeOf = (ph: number) => (laughing ? 13 * Math.abs(Math.sin((f - LAUGH_AT) / 1.9 + ph)) * laughK : 0);
  const captain: SA = {pose: 'chai', dy: -shakeOf(0), turn: laughing ? 0.35 : f >= LK.from ? 0.72 * lookK : 0.3, pitch: -0.2 * laughK + 0.5 * rock(0), tilt: 9 * rock(0.8), fo: 0, more: {energy: 0, shrug: laughing ? 0.5 * laughK * Math.abs(Math.sin((f - LAUGH_AT) / 1.9)) : 0}};
  // his open hand comes down on the table, three times, a little less each time
  const slapW = (): XY => {
    const X = sx('PLAN') - 80, DOWN = 1252, REST: XY = [sx('PLAN') - 14, 1226];
    for (let i = 2; i >= 0; i--) {
      const t = SLAP_AT[i], top = [1182, 1192, 1202][i], prev: XY = i === 0 ? REST : [X, DOWN];
      if (f >= t - 17) { const upK = ramp(f, t - 17, t - 8, EASE.inOut), dn = ramp(f, t - 8, t, lin) ** 2.4; return f < t - 8 ? [mix(prev[0], X, upK), mix(prev[1], top, upK)] : [X, mix(top, DOWN, dn)]; }
    }
    return REST;
  };
  const slapK = tl(f, [[SLAP_AT[0] - 17, 0], [SLAP_AT[0] - 9, 1], [SLAP_AT[2] + 3, 1], [SLAP_AT[2] + 14, 0]]);
  const pl = seq(f, 'table', [[LAUGH_AT - 2, 'laugh', 9]]);
  const plan: SA = {...pl, over: true, dy: -shakeOf(1.2), turn: laughing ? (f >= BK.from ? mix(-0.35, 0.1, ramp(f, BK.from, BK.from + 8)) : -0.35) : f >= LK.from ? -0.72 * lookK : f < T0 + 30 ? 0.5 : 0.3, pitch: -0.2 * laughK + 0.5 * rock(2.2) + (f < T0 + 30 ? 0.2 : 0), tilt: -9 * rock(3), fo: 9,
    more: {energy: laughing ? 1.2 : 0, shrug: laughing ? 0.5 * laughK * Math.abs(Math.sin((f - LAUGH_AT) / 1.9 + 1.2)) : 0, reach: {b: rc('PLAN', f < T0 + 44 ? planHand : plus(KEEP, PH), 1, {elbow: -1, dy: -shakeOf(1.2)}), a: rc('PLAN', slapW(), slapK, {hand: 'open', dy: -shakeOf(1.2)})}}};
  const dxK = (service || (f >= PA.from && f < AS.from)) ? -150 : 0;
  const acts: Acts = {CAPTAIN: captain, PLAN: plan, PRIYA: priya, CHAPRII: {hide: true}, LATIF: latif, CREATOR: creator};
  const hit = Math.max(...SLAP_AT.map((t) => bump(f, t - 1, 7)));
  const jump = Math.max(...SLAP_AT.map((t) => bump(f, t, 8)));
  const pc = ownChai('PLAN');
  const held0 = f < T0 + 8, held1 = f >= T0 + 14 && f < T0 + 22;
  const notes = f >= PAY_AT - 13 ? <g transform={`translate(${f < PAY_AT ? payHand[0] + 2 : BILL_XY[0] + 6} ${f < PAY_AT ? payHand[1] + 8 : BILL_XY[1] - 6}) scale(1.5)`}><Notes x={0} y={0} /></g> : null;
  const items = (
    <g>
      <Dress f={f} steam={false} eat={1} water={0.3} />
      <g transform={`translate(0 ${(-16 * jump).toFixed(1)})`}><Glass x={pc[0]} y={pc[1]} seed={1} level={0.3} /></g>
      {held0 ? null : <Glass {...{x: sent(0)[0], y: sent(0)[1]}} seed={1} level={0.6} />}
      {held1 ? null : <Glass {...{x: sent(1)[0], y: sent(1)[1]}} seed={0} level={0.5} />}
      <ClipFlat x={CLIP[0]} y={CLIP[1]} />
      <g transform={`translate(${bagX} 1300) scale(${(TB.pxPerCm * 1.02).toFixed(2)} ${(TB.pxPerCm * 1.02 * (1 - 0.05 * bump(f, ZIP_AT, 8))).toFixed(2)})`}><CameraBackpack open={zip < 0.5} spill={false} shadow /></g>
      <Bill x={slipAt[0]} y={slipAt[1]} r={f < BREL ? -4 : -4 - 4 * ramp(f, BREL, BILL_AT)} />
      {f >= PAY_AT - 7 ? notes : null}
      {laughing ? <><LaughLines f={f} x={sx('CAPTAIN')} y={HEAD_Y} k={laughK} /><LaughLines f={f + 4} x={sx('PLAN')} y={HEAD_Y} k={laughK} /></> : null}
    </g>
  );
  const top = (
    <g>
      <Glass x={kept[0]} y={kept[1]} seed={2} level={0.1} />
      {held0 ? <Glass {...{x: sent(0)[0], y: sent(0)[1]}} seed={1} level={0.6} /> : null}
      {held1 ? <Glass {...{x: sent(1)[0], y: sent(1)[1]}} seed={0} level={0.5} /> : null}
      {hit > 0 ? <g stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={hit}>{[-1, 0, 1].map((d) => <path key={d} d={`M ${sx('PLAN') - 76 + d * 30} ${1244 - 8 * hit} l ${d * 12} ${-16}`} />)}</g> : null}
    </g>
  );
  // her notes come up from behind the table edge
  const early = f >= PAY_AT - 13 && f < PAY_AT - 7 ? <FrameSvg><clipPath id="notes-up"><rect x={0} y={0} width={1080} height={TB.tableY} /></clipPath><g clipPath="url(#notes-up)">{notes}</g></FrameSvg> : null;
  const sh = laughing && f < BK.end ? {x: 0, y: -9 * jump} : {x: 0, y: 0};
  const set = <AbsoluteFill><Table9 f={f} acts={acts} dx={dxK} waiter={[[SH.from - 10, 1], [NX.from + 20, -1]]} top={top}>{items}</Table9>{early}</AbsoluteFill>;
  if (f < TB1 + 12) return <Fo s={mix(1.3, 1.38, ramp(f, T0, TB1 + 12, lin))} px={520} py={1200} cy={1010}>{set}</Fo>;
  if (f < PA.from) return <Fo s={mix(1.74, 1.86, ramp(f, TB1 + 12, PA.from, lin))} px={PX + 150} py={1190} cy={1000}>{set}</Fo>;
  if (f < AS.from) return <Fo s={mix(2.1, 2.24, ramp(f, PA.from, AS.from, lin))} px={sx('CREATOR') + 16 + dxK} py={1170} cy={980}>{set}</Fo>;
  if (f < NW('SAME') - 6) return <Fo s={mix(1.36, 1.44, ramp(f, AS.from, NW('SAME'), lin))} px={650} py={1190} cy={1010}>{set}</Fo>;
  if (f < RN.from - 10) return <Fo s={mix(2.3, 2.44, ramp(f, NW('SAME') - 6, RN.from - 10, lin))} px={PX + 16} py={1180} cy={990}>{set}</Fo>;
  if (service) return <Fo s={mix(2.3, 2.4, ramp(f, SV.from - 3, LT.from - 3, lin))} px={sx('CREATOR') + 10 + dxK} py={1160} cy={980}>{set}</Fo>;
  if (f < LK.from) return <Fo s={mix(2.2, 2.3, ramp(f, LT.from - 3, LK.from, lin))} px={LX} py={1150} cy={980}>{set}</Fo>;
  if (f < BK.from) return <Cam x={sh.x} y={sh.y} r={0}><Fo s={mix(2.1, 2.2, ramp(f, LK.from, BK.from, lin))} px={225} py={1180} cy={1000}>{set}</Fo></Cam>;
  if (f < PY.from) return <Cam x={sh.x} y={sh.y} r={0}><Fo s={mix(2.6, 2.75, ramp(f, BK.from, PY.from, lin))} px={sx('PLAN') - 20} py={1160} cy={970}>{set}</Fo></Cam>;
  return <Fo s={mix(2.1, 2.36, ramp(f, PY.from, PY.end, EASE.inOut))} px={PX + 30} py={mix(1190, 1225, ramp(f, PY.from, PY.end, EASE.inOut))} cy={1000}>{set}</Fo>;
};
/** the zip of the camera bag as it stands on the table: from (x, y) to (x, y), frame px from the bag's own x */
const ZIP: readonly [number, number, number, number] = [-34, 1196, 36, 1194];
