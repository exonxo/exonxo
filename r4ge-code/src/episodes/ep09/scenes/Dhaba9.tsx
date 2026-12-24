import React from 'react';
import {AbsoluteFill} from 'remotion';
import {RiderFront, SeatedFront} from '../../../components/characters';
import {priyaAmused} from '../../../components/characters/v3/Ep09PriyaActing';
import {Dhaba} from '../../../components/env/Dhaba';
import {DHABA_TABLE, DhabaTableBack, DhabaTableFront} from '../../../components/env/DhabaTable';
import {OUTRO, SeriesOutro} from '../../../components/hud/series';
import {CameraBackpack, CleaningCloth, CuttingChai, HOLD, LuggageArmful, ParathaPlate, RolledMat, SmallBowl, SteelTray, TRAY, TailBag, TissueBox, WaterBottle} from '../../../components/props/ep09';
import {EASE, ramp, shake} from '../../../lib/anim';
import {COLORS} from '../../../brand/tokens';
import {LOOK9, type Who9} from '../cast';
import {CallScreen} from '../ui';
import {Cam, Focus, FrameSvg, Parked, Place, Stander, bt, mix, useSF, w, type Act} from './common';

/**
 * Ep09 scenes 7 to 10 (second draft): the dhaba. Two set-ups of the "Aazad Hind Dhaba":
 *   the TABLE (front-on bench, `Table9`): six places, left to right Captain, Classic, Priya, R15 rider, Latif, Creator:
 *     the two who watch sit on her left, the three who try sit on her right;
 *   the YARD (forecourt, `Yard`): bikes on their stands, everybody on foot.
 * The table top is dressed here (`food="none"` on the set): every glass that moves in the story is one of ours.
 */
type RF = React.ComponentProps<typeof RiderFront>;
type More = Partial<RF>;
type XY = readonly [number, number];
const TB = DHABA_TABLE;
const lin = (t: number) => t;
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

/* ================================================================== the table */
const SEATS: Who9[] = ['CAPTAIN', 'PLAN', 'PRIYA', 'CHAPRII', 'LATIF', 'CREATOR'];
const sx = (who: Who9) => TB.seatX[SEATS.indexOf(who)];
/** one place at the table: seated by default, `stand` = on his feet behind the bench at the same place */
type SA = Act & {stand?: boolean; x?: number; dy?: number; hide?: boolean; fo?: number; more?: More};
type Acts = Partial<Record<Who9, SA>>;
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
const Table9: React.FC<{f: number; acts: Acts; dx?: number; still?: boolean; waiter?: [number, 1 | -1][]; children?: React.ReactNode}> = ({f, acts, dx = 0, still, waiter = [], children}) => {
  const one = (who: Who9, i: number) => {
    const a0 = acts[who] ?? {};
    if (a0.hide) return null;
    const lf = still || a0.more?.breathe === false ? {p: 0, t: 0, u: 0} : lifeOf(i, f);
    const a = {...a0, turn: (a0.turn ?? 0) + lf.u, tilt: (a0.tilt ?? 0) + lf.t, pitch: (a0.pitch ?? 0) + lf.p};
    const C = a.stand ? RiderFront : SeatedFront;
    const fo = a.fo ?? i * 5;
    return (
      <Place key={who} x={(a.x ?? sx(who)) + dx} y={TB.floorY + (a.dy ?? 0)} s={TB.pxPerCm}>
        <C look={LOOK9[who]} frame={f + fo} pose={a.pose ?? 'table'} poseFrom={a.from} poseMix={a.k} headTurn={a.turn ?? 0} headTilt={a.tilt ?? 0} headPitch={a.pitch ?? 0} mood={a.mood} emote={a.emote ? {...a.emote, at: a.emote.at + fo} : undefined} tic={a.tic ?? false} contactShadow={false} {...a.more} />
      </Place>
    );
  };
  const cr = acts.CREATOR;
  const cam = cr && !cr.hide && !cr.stand && !still ? cr : null;
  // whoever is on his feet stands behind the bench: drawn first
  const order = [...SEATS].sort((p, q) => Number(!!acts[q]?.stand) - Number(!!acts[p]?.stand));
  return (
    <AbsoluteFill>
      <DhabaTableBack frame={f}>
        <g><Fan f={f} x={236} y={842} /><Fan f={f + 31} x={846} y={842} />{waiter.map(([t, d]) => <Waiter key={t} f={f} from={t} dir={d} />)}</g>
        {order.map((who) => one(who, SEATS.indexOf(who)))}
      </DhabaTableBack>
      <DhabaTableFront frame={f} food="none" />
      <FrameSvg>
        <g transform={`translate(${dx} 0)`}>
          {children}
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
const ownChai = (who: Who9): XY => [sx(who) + 48, 1268];
/** the breakfast on the table. `own` = the men whose own chai still stands at their place */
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
const Dress: React.FC<{f: number; own?: Who9[]; steam?: boolean; eat?: number; water?: number}> = ({f, own = [], steam = true, eat = 0, water = 0.86}) => (
  <g>
    {SEATS.map((who, i) => (
      <g key={who}>
        <Shadow x={sx(who) - 12} y={1308} w={38} />
        <On x={sx(who) - 12} y={1304}><Plate f={f + i * 9} st={Math.min(2, Math.floor(eat * 2 + (i % 3) * 0.34 + (who === 'CAPTAIN' ? 0.5 : 0)))} steam={steam && i % 2 === 0} seed={i} /></On>
        {own.includes(who) ? <><Shadow x={ownChai(who)[0]} y={ownChai(who)[1]} w={11} /><On x={ownChai(who)[0]} y={ownChai(who)[1]}><CuttingChai frame={f + i * 7} steam={steam} seed={i} /></On></> : null}
      </g>
    ))}
    <Shadow x={PX + 50} y={1270} w={14} /><On x={PX + 50} y={1270}><WaterBottle level={water} /></On>
    {/* the middle and the near side of the table: what everybody shares */}
    <On x={226} y={1392}><SmallBowl /></On>
    <Shadow x={700} y={1398} w={40} /><On x={700} y={1394}><TissueBox frame={0} /></On>
    <On x={884} y={1388}><SmallBowl /></On>
    <Shadow x={120} y={1452} w={15} /><On x={120} y={1450}><WaterBottle level={Math.max(0.2, 0.86 - 0.5 * eat)} /></On>
    <Shadow x={548} y={1472} w={62} /><On x={548} y={1466} s={1.1}><SteelTray><g transform="translate(-13 0.5)"><ParathaPlate frame={f} steam={false} /></g><g transform="translate(15 2.6)"><SmallBowl /></g><g transform="translate(14 -2.4)"><SmallBowl /></g></SteelTray></On>
    <Shadow x={960} y={1462} w={15} /><On x={960} y={1460}><WaterBottle level={Math.max(0.3, 0.86 - 0.3 * eat)} /></On>
    <On x={330} y={1528}><SmallBowl /></On>
    <Shadow x={812} y={1540} w={44} /><On x={812} y={1536}><ParathaPlate frame={f + 30} steam={false} /></On>
  </g>
);
/** a sleeve and a glove reaching into the picture from outside it (the seated rig keeps its hands at the table edge) */
const Arm: React.FC<{who: Who9; from: XY; to: XY; wd?: number}> = ({who, from, to, wd = 32}) => {
  const lk = LOOK9[who];
  const dx = to[0] - from[0], dy = to[1] - from[1], d = Math.hypot(dx, dy) || 1;
  const ux = dx / d, uy = dy / d;
  const cuff: XY = [to[0] - ux * wd * 0.62, to[1] - uy * wd * 0.62];
  const P = (a: XY, b: XY) => `M ${a[0].toFixed(1)} ${a[1].toFixed(1)} L ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  return (
    <g strokeLinecap="round">
      <path d={P(from, cuff)} stroke="#15100C" strokeWidth={wd + 8} />
      <path d={P(from, cuff)} stroke={lk.jacket.base} strokeWidth={wd} />
      <path d={P([cuff[0] - ux * wd * 0.5, cuff[1] - uy * wd * 0.5], cuff)} stroke={lk.jacket.trim} strokeWidth={wd} strokeLinecap="butt" />
      <circle cx={to[0]} cy={to[1]} r={wd * 0.6} fill={lk.gloves.base} stroke="#15100C" strokeWidth={4} />
      <path d={`M ${(to[0] + ux * wd * 0.2 - uy * wd * 0.36).toFixed(1)} ${(to[1] + uy * wd * 0.2 + ux * wd * 0.36).toFixed(1)} L ${(to[0] + ux * wd * 0.2 + uy * wd * 0.36).toFixed(1)} ${(to[1] + uy * wd * 0.2 - ux * wd * 0.36).toFixed(1)}`} stroke={lk.gloves.knuckle} strokeWidth={wd * 0.2} />
    </g>
  );
};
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
/** his tray at the end: the chais he takes back */
const trayChai = (n: number) => ({
  w: TRAY.w,
  node: <SteelTray>{n > 0 ? <g transform="translate(-12 0)"><CuttingChai steam={false} /></g> : null}{n > 1 ? <g transform="translate(10 1.6)"><CuttingChai steam={false} seed={2} /></g> : null}</SteelTray>,
});

/** table shots: a little tighter and lower than the numbers say, so that riders and table fill the frame */
const Fo: React.FC<React.ComponentProps<typeof Focus>> = (p) => <Focus {...p} s={p.s * 1.08} cy={(p.cy ?? 900) - 80} />;

/* ---------- 7. The personal concierge ---------- */
const C7 = {AR: bt('concierge', 'arrive'), ME: bt('concierge', 'l01_menu'), CH: bt('concierge', 'chais'), NO: bt('concierge', 'y13_chai'), SL: bt('concierge', 'slide'), FO: bt('concierge', 'p05_forty'), SI: bt('concierge', 'sip')};
/** scene-local frames: each of the three chais lands in front of her (R15 rider, Latif, Creator); the Classic rider starts to drag each one away */
export const CHAI_LAND = [C7.CH.from + 14, C7.CH.from + 32, C7.CH.from + 50];
export const SLIDE_AT = [C7.SL.from + 6, C7.SL.from + 19, C7.SL.from + 32];
const GIVERS: Who9[] = ['CHAPRII', 'LATIF', 'CREATOR'];
/** where the three chais stand in front of her, and where they end up, in front of him */
const GIFT: XY[] = [[PX + 62, 1374], [PX + 14, 1380], [PX - 34, 1374]];
const SLID: XY[] = [[384, 1374], [342, 1380], [300, 1374]];
const FLY = 10, DRAG = 9;
const UP_AT = C7.ME.from + 80; // the other two are on their feet
/** the three chais on the table at scene-local frame f of the concierge scene (after it: all three in front of him) */
const giftAt = (f: number, g: number): {x: number; y: number; sq: number; on: boolean} => {
  const land = CHAI_LAND[g], t = SLIDE_AT[2 - g];
  if (f < land) return {x: GIFT[g][0], y: GIFT[g][1], sq: 1, on: false};
  const k = ramp(f, t, t + DRAG, EASE.inOut);
  return {x: mix(GIFT[g][0], SLID[g][0], k), y: mix(GIFT[g][1], SLID[g][1], k), sq: 1 - 0.16 * bump(f, land, 7), on: true};
};
const Gifts: React.FC<{f: number; at: number; steam?: boolean; skip?: number[]; level?: number[]}> = ({f, at, steam = true, skip = [], level}) => (
  <g>
    {[0, 1, 2].map((g) => {
      const p = giftAt(at, g);
      return p.on && !skip.includes(g) ? <g key={g}><Shadow x={p.x} y={p.y} w={12} /><On x={p.x} y={p.y} sq={p.sq} s={1.3}><CuttingChai frame={f + g * 11} steam={steam && (level?.[g] ?? 1) > 0.3} seed={g} level={level?.[g] ?? 0.78} /></On></g> : null;
    })}
  </g>
);
export const ConciergeScene: React.FC = () => {
  const f = useSF();
  const {ME, CH, NO, SL, FO, SI} = C7;
  const MW = (p: string) => w('concierge', 'l01_menu', p);
  const FW = (p: string) => w('concierge', 'p05_forty', p);
  const DEFL = w('concierge', 'y13_chai', 'CHAI.') + 5;
  const word = Math.max(...['WATER', 'CHAI', 'PARATHA', 'ANYTHING', 'ELSE'].map((x) => bump(f, MW(x) - 2, 12)));
  const hand = (who: Who9): XY => [(who === 'LATIF' ? sx(who) + 8 : sx(who)) - 112, TB.floorY - 112 * TB.pxPerCm];
  // the three: on their feet, a chai each, then the air goes out of them
  const giver = (g: number): SA => {
    const who = GIVERS[g], land = CHAI_LAND[g];
    const x = who === 'LATIF' ? sx(who) + 8 : sx(who);
    const sag = ramp(f, DEFL + g * 3, DEFL + g * 3 + 8, EASE.out);
    if (f >= FO.from && who !== 'LATIF') return {pose: 'table', pitch: 0.5, turn: -0.15, tilt: who === 'CREATOR' ? -5 : 4, more: {breathe: false}};
    if (f >= SI.from) return {pose: 'table', pitch: 0.55, turn: 0.3, tilt: -4, more: {breathe: false}};
    if (who === 'LATIF' && f >= FO.from) {
      const him = ramp(f, FW('HIM') - 2, FW('HIM') + 6, EASE.out);
      return {stand: true, x, pose: 'lookBusy', from: 'slump', k: 0.4 + 0.6 * him, turn: mix(-0.3, 0.6, him), pitch: 0.1, emote: {kind: 'note', at: FW('HIM') + 8, dur: 40, side: 1}};
    }
    if (who === 'LATIF' && f < UP_AT) return {stand: true, x, pose: 'clipboard', turn: -0.6, pitch: 0.14 + 0.22 * word, tilt: -4 - 3 * word, more: {energy: 0.4}};
    if (f < UP_AT) return {pose: 'table', turn: who === 'CHAPRII' ? -0.55 : -0.5, emote: who === 'CHAPRII' ? {kind: 'idea', at: MW('CHAI') + 6, dur: 30, side: 1} : undefined};
    const up = ramp(f, UP_AT + g * 3, UP_AT + g * 3 + 8, EASE.out);
    const flourish = bump(f, land - FLY - 4, FLY + 16);
    if (sag > 0) return {stand: true, x, pose: 'slump', from: 'offer', k: 0.62 * sag, turn: -0.4 * (1 - sag), more: {poseFlip: true, hold: {main: null}, breathe: false}, emote: g === 1 ? {kind: 'sweat', at: DEFL + 6, dur: 40, side: 1} : undefined};
    return {stand: true, x, dy: -10 * bump(f, UP_AT + g * 3, 9), pose: 'offer', from: who === 'LATIF' ? 'clipboard' : 'idle', k: up * (1 - 0.7 * ramp(f, land + 8, land + 18, EASE.inOut)), turn: -0.5, pitch: 0.12 + 0.3 * flourish, tilt: -5 * flourish, more: {poseFlip: true, hold: {main: f < land - FLY ? HOLD.chai(f) : null}, energy: 0.7}};
  };
  const look = Math.max(...CHAI_LAND.map((t) => bump(f, t - 6, 20)));
  const palm = 0.85 * Math.min(ramp(f, NO.from + 12, NO.from + 21, EASE.out), 1 - ramp(f, DEFL + 2, DEFL + 12));
  const gone = ramp(f, SLIDE_AT[0], SLIDE_AT[2] + DRAG, EASE.inOut);
  const am = priyaAmused(f, SLIDE_AT[1], -1, 300);
  const priya: SA = f < UP_AT ? {pose: 'table', turn: 0.46 * ramp(f, ME.from - 6, ME.from + 4), tilt: 3 * ramp(f, MW('ANYTHING'), MW('ANYTHING') + 8)}
    : f < NO.from ? {pose: 'table', turn: 0.36, pitch: 0.34 * look}
      : f < SL.from ? {pose: 'wave', from: 'table', k: 0.75 * palm, turn: 0.34 + 0.16 * Math.sin((f - NO.from) / 3.4) * palm, tilt: 3 * palm, pitch: 0.2 * (1 - ramp(f, NO.from, NO.from + 8)), more: {energy: 0.3}}
        : {pose: 'table', turn: mix(0.34, -0.3, gone) + am.headTurn, tilt: am.headTilt, pitch: 0.3 * bump(f, SL.from, 40)};
  // the Classic rider: watches, helps himself, tells his story with a glass in his hand
  const tell = f >= FO.from;
  const toHim = ramp(f, FW('HIM') - 4, FW('HIM') + 4) * (1 - ramp(f, FW('MAN') - 8, FW('MAN')));
  const beat = Math.max(...['ASKED', 'CHAI.', 'DISAPPEARED', 'FORTY'].map((x) => bump(f, FW(x) - 2, 12)));
  const plan: SA = !tell ? {pose: 'crossed', turn: f < SL.from ? 0.5 : 0.4, pitch: f < SL.from ? 0.05 : 0.3, fo: 8}
    : {pose: 'seatSip', turn: f < SI.from ? mix(-0.35, 0.6, toHim) : 0.25, tilt: -4 * beat, pitch: f < SI.from ? 0.1 * beat : 0, fo: 73, more: {energy: f >= SI.from - 3 ? 1 : 0, shrug: 0.3 * beat}};
  const acts: Acts = {
    CAPTAIN: {pose: 'chai', turn: tell ? 0.55 * ramp(f, FO.from - 6, FO.from + 4) : 0.3, more: {shrug: f >= FW('FORTY') ? 0.4 * Math.abs(Math.sin((f - FW('FORTY')) / 2.4)) : 0}},
    PLAN: plan, PRIYA: priya, CHAPRII: giver(0), LATIF: giver(1), CREATOR: giver(2),
  };
  // a glass in the air between a hand and the table
  const flying = GIVERS.map((who, g) => {
    const t = CHAI_LAND[g];
    if (f < t - FLY || f >= t) return null;
    const u = ramp(f, t - FLY, t, EASE.inOut);
    const [hx, hy] = hand(who);
    const x = mix(hx, GIFT[g][0], u), y = mix(hy, GIFT[g][1], u) - (40 + g * 22) * Math.sin(u * Math.PI);
    return <g key={who} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(-14 * Math.sin(u * Math.PI)).toFixed(1)}) scale(${mix(TB.pxPerCm * 1.15, TB.tableScaleAt(GIFT[g][1]) * 1.53, u).toFixed(3)})`}><CuttingChai frame={f} seed={g} /></g>;
  });
  const tinks = CHAI_LAND.map((t, g) => {
    const k = (f - t) / 9;
    return k >= 0 && k < 1 ? <g key={g} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={1 - k}>{[-1, 0, 1].map((d) => <path key={d} d={`M ${GIFT[g][0] + d * (18 + 10 * k)} ${GIFT[g][1] - 46 - 10 * k - (d === 0 ? 8 : 0)} l ${d * 8} ${-10}`} />)}</g> : null;
  });
  // his arm: in from the left, one, two, three
  const rest: XY = [352, 1330];
  const keys: [number, number, number][] = [[SL.from, rest[0], rest[1]]];
  SLIDE_AT.forEach((t, j) => { const g = 2 - j; keys.push([t, GIFT[g][0] - 16, GIFT[g][1] - 14], [t + DRAG, SLID[g][0] - 16, SLID[g][1] - 14]); });
  keys.push([SLIDE_AT[2] + DRAG + 6, rest[0], rest[1]]);
  const hnd = along(f, keys);
  const arm = f >= SL.from && f < FO.from ? <Arm who="PLAN" from={[330, 1262]} to={hnd} /> : null;
  const own: Who9[] = ['PLAN', ...(f < UP_AT ? (['CHAPRII', 'CREATOR'] as Who9[]) : [])].filter((x) => !(x === 'PLAN' && tell)) as Who9[];
  const items = (
    <g>
      <Dress f={f} own={own} eat={tell ? 0.34 : 0} water={tell ? 0.78 : 0.86} />
      <Gifts f={f} at={f} />
      {flying}{tinks}{arm}
    </g>
  );
  const set = <Table9 f={f} acts={acts} waiter={[[ME.from + 6, 1], [FO.from + 40, -1]]}>{items}</Table9>;
  if (f < ME.from) return <Fo s={mix(1.22, 1.3, ramp(f, 0, ME.from, lin))} px={560} py={1190} cy={1010}>{set}</Fo>;
  if (f < UP_AT) return <Fo s={mix(1.85, 1.97, ramp(f, ME.from, UP_AT, lin))} px={632} py={1140} cy={1000}>{set}</Fo>;
  if (f < NO.from) return <Fo s={mix(1.58, 1.68, ramp(f, UP_AT, NO.from, lin))} px={705} py={1160} cy={1000}>{set}</Fo>;
  if (f < DEFL - 3) return <Fo s={mix(2.35, 2.5, ramp(f, NO.from, DEFL, lin))} px={PX + 34} py={1210} cy={1000}>{set}</Fo>;
  if (f < FO.from) return <Fo s={mix(2.2, 2.3, ramp(f, DEFL - 3, FO.from, lin))} px={505} py={1215} cy={1000}>{set}</Fo>;
  if (f < FW('HIM') - 2) return <Fo s={mix(2.2, 2.3, ramp(f, FO.from, FW('HIM'), lin))} px={240} py={1190} cy={1000}>{set}</Fo>;
  if (f < FW('MAN') - 4) return <Fo s={mix(2.2, 2.3, ramp(f, FW('HIM'), FW('MAN'), lin))} px={770} py={1120} cy={960}>{set}</Fo>;
  if (f < SI.from) return <Fo s={mix(2.7, 2.95, ramp(f, FW('MAN') - 4, SI.from, lin))} px={sx('PLAN') + 20} py={1150} cy={950}>{set}</Fo>;
  return <Fo s={mix(1.3, 1.37, ramp(f, SI.from, SI.end, lin))} px={540} py={1190} cy={1010}>{set}</Fo>;
};

/* ================================================================== the yard */
/** px per cm for someone standing on the forecourt with his feet at frame y */
const ys = (y: number) => (2.4 + (y - 1252) * 0.0026) * 0.96;
type YP = Act & {who: Who9; x: number; y?: number; fo?: number; more?: More; hide?: boolean};
type YB = {who: Who9; x: number; y?: number; flip?: boolean; ride?: number};
const GY = 1506;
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
const Yard: React.FC<{f: number; people: YP[]; bikes?: YB[]; children?: React.ReactNode; under?: React.ReactNode; birds?: boolean}> = ({f, people, bikes = [], children, under, birds = true}) => (
  <Dhaba frame={f}>
    {[...bikes].sort((p, q) => (p.y ?? 1430) - (q.y ?? 1430)).map((b) => <Parked key={b.who} who={b.who} f={f} x={b.x} y={b.y ?? 1430} s={ys(b.y ?? 1430) * 0.98} flip={b.flip} ride={b.ride ? {speed: b.ride} : undefined} />)}
    {under}
    {[...people].filter((p) => !p.hide).sort((p, q) => (p.y ?? GY) - (q.y ?? GY)).map((p, i) => { const fo = p.fo ?? i * 7; const lf = p.more?.breathe === false || p.more?.energy === 0 ? {p: 0, t: 0, u: 0} : lifeOf(i + 2, f); return <Stander key={p.who} who={p.who} f={f + fo} x={p.x} y={p.y ?? GY} s={ys(p.y ?? GY)} a={{tic: false, ...p, turn: p.turn === undefined ? undefined : p.turn + lf.u, tilt: (p.tilt ?? 0) + lf.t * 0.6, emote: p.emote ? {...p.emote, at: p.emote.at + fo} : undefined}} more={p.more} />; })}
    {birds ? [[962, 1606, 0], [1012, 1632, 23], [70, 1650, 51]].map(([bx, by, o]) => <Sparrow key={o} f={f + o} x={bx} y={by} />) : null}
    {children}
  </Dhaba>
);
/** a prop in the yard at ground point (x, y), sized for that depth */
const OnYard: React.FC<{x: number; y: number; s?: number; r?: number; children: React.ReactNode}> = ({x, y, s = 1, r = 0, children}) => <Place x={x} y={y} s={ys(y) * s} rot={r}>{children}</Place>;

/* ---------- 8. The breaking point ---------- */
const C8 = {ST: bt('breaking', 'struggle'), HA: bt('breaking', 'p06_hand'), IG: bt('breaking', 'ignored'), TI: bt('breaking', 'y06_tissue'), RU: bt('breaking', 'rush'), TU: bt('breaking', 'turn'), RA: bt('breaking', 'p07_rant'), FR: bt('breaking', 'freeze'), GE: bt('breaking', 'y14_gethim'), SE: bt('breaking', 'serve'), PK: bt('breaking', 'p10_pakoras'), GR: bt('breaking', 'grin')};
/** scene-local frames: the three lunge at her; the luggage goes down; the beeped word starts and ends; the three turn to serve him; he takes a tissue */
export const LUNGE_AT = [C8.RU.from + 4, C8.RU.from + 8, C8.RU.from + 12];
export const BAGS_DOWN_AT = C8.TU.from + 14;
export const BEEP_AT = w('breaking', 'p07_rant', 'IDIOTS');
export const BEEP_END = w('breaking', 'p07_rant', 'FOR');
export const SERVE_AT = [C8.SE.from + 2, C8.SE.from + 6, C8.SE.from + 10];
/** the three pick his luggage up off the ground beside his bike: the first bag leaves the ground at TAKE_AT (R15 rider), then the mat (Creator), then the second bag (Latif) */
export const GRAB_AT = [C8.SE.from + 20, C8.SE.from + 27, C8.SE.from + 34];
export const TAKE_AT = GRAB_AT[0];
/** where everybody stands in the group shots; the Classic rider's own shots slide the whole yard so that he is in the middle */
const G8 = {PLAN: 128, CHAPRII: 282, CREATOR: 428, LATIF: 572, PRIYA: 850};
const TRIO: Who9[] = ['CHAPRII', 'CREATOR', 'LATIF'];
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
  const dx = solo ? 214 : srv ? 170 : 0;
  // the three: busy with nothing, then the lunge at her, frozen through the rant, then the same lunge at his luggage
  const lunge = (i: number) => (f < RU.from ? 0 : back((f - LUNGE_AT[i] + 4) / 13));
  const serve = (i: number) => (f < SE.from ? 0 : back((f - SERVE_AT[i] + 2) / 12));
  const frozen = f >= RU.end && f < SE.from;
  const away = ramp(f, IG.from, IG.from + 8, EASE.out);
  const askHer = f >= FR.from ? ramp(f, FR.from + 5, FR.from + 12, EASE.inOut) : 0;
  const toHim = f >= NOB - 4 ? ramp(f, NOB - 4, NOB + 6) * (1 - askHer) : 0;
  const snapHim = ramp(f, GET + 8, GET + 16, EASE.out);
  const item = (who: Who9) => (who === 'CHAPRII' ? {main: HOLD.tissuePack()} : who === 'LATIF' ? {main: HOLD.napkin(frozen ? 0 : f)} : {both: HOLD.tissueBox(frozen ? 0 : f, 1)});
  const three: YP[] = TRIO.map((who, i) => {
    const x = G8[who as 'CHAPRII'] + dx + 58 * lunge(i) - 40 * serve(i), y = GY + [26, -12, 10][i];
    const busy = who === 'CHAPRII' ? 'straighten' : who === 'CREATOR' ? 'checkScreen' : 'lookBusy';
    const reach = who === 'CREATOR' ? 'offerBoth' : 'offer';
    if (f < RU.from) return {who, x, y, pose: busy, turn: f < TI.from - 6 ? mix(who === 'CHAPRII' ? 0.1 : 0, 0.55, away) : mix(0.55, 0.62, ramp(f, TI.from, TI.from + 6)), pitch: f >= TI.from ? 0 : 0.1, emote: who === 'LATIF' ? {kind: 'note', at: IG.from + 2, dur: 30, side: 1} : f >= TI.from && who === 'CHAPRII' ? {kind: 'exclaim', at: TI.end - 16, dur: 16, side: -1} : undefined} as YP;
    if (f >= SE.from) {
      // over-helping: down for a bag, up with it, and look at him for the next order
      const g = GRAB_AT[i], got = f >= g, up = ramp(f, g, g + 7, EASE.out), bend = bump(f, g - 9, 16);
      const carry = who === 'CREATOR' ? {pose: 'armful' as const, hold: {both: HOLD.mat()}} : {pose: 'offer' as const, hold: {main: HOLD.tailBag()}};
      const eager = got ? 0.12 * Math.sin((f - g) / 2.6) * (1 - ramp(f, g + 8, g + 26)) : 0;
      return {who, x, y: y + 12 * bend, pose: got ? carry.pose : reach, from: 'idle', k: got ? (who === 'CREATOR' ? up : 0.62 * up) : 1 - ramp(f, SE.from, SE.from + 6), turn: got ? -0.55 + eager : -0.3, pitch: 0.7 * bend - 0.1 * up, tilt: 4 * eager, more: {hold: got ? carry.hold : {main: null, both: null}, poseFlip: who === 'LATIF', energy: 1.4}} as YP;
    }
    return {who, x, y, pose: reach, from: busy, k: lunge(i), turn: mix(mix(0.5, -0.55, toHim), -0.6, snapHim), more: {hold: item(who), energy: frozen ? 0 : 1, breathe: !frozen}} as YP;
  });
  // she comes out of the dhaba shaking the water off her gloves
  const inK = ramp(f, TI.from - 12, TI.from + 4, EASE.out);
  const GUYS = GE.from, palmHim = ramp(f, GET - 2, GET + 8, EASE.out) * (1 - ramp(f, SE.from + 4, SE.from + 16));
  let priya: YP;
  if (f < RU.from + 6) priya = {who: 'PRIYA', x: G8.PRIYA + dx, y: mix(1340, GY, inK), hide: f < TI.from - 12, pose: 'calmDown', from: 'idle', k: 0.85 * (1 - ramp(f, TI.end - 8, TI.end + 4)), turn: -0.3 * ramp(f, TI.from + 6, TI.from + 16), pitch: 0.3 * (1 - ramp(f, TI.from + 4, TI.from + 12)), more: {energy: 1}};
  else if (f < GUYS - 4) priya = {who: 'PRIYA', x: G8.PRIYA + dx, pose: 'idle', turn: mix(-0.3, -0.5, ramp(f, TU.from, TU.from + 10)), tilt: -2 * ramp(f, NOB, NOB + 10), more: {energy: 0}};
  else if (!duo) priya = {who: 'PRIYA', x: G8.PRIYA + dx, pose: palmHim > 0 ? 'offer' : 'handsOnHips', from: palmHim > 0 ? 'handsOnHips' : 'idle', k: palmHim > 0 ? 0.7 * palmHim : ramp(f, GUYS - 4, GUYS + 6), turn: mix(-0.3, -0.62, ramp(f, GET, GET + 8)), tilt: 3 * bump(f, GUYS, 24), more: {poseFlip: palmHim > 0, energy: 0}};
  else {
    const am = priyaAmused(f, w('breaking', 'p10_pakoras', 'PAKORAS') + 6, -1, 200);
    priya = {who: 'PRIYA', x: 716, pose: 'handsOnHips', turn: -0.4 + am.headTurn, tilt: am.headTilt * 1.5, pitch: am.headPitch, emote: {kind: 'sparkle', at: GR.from + 3, dur: 27, side: 1}, more: {energy: 0}};
  }
  // the Classic rider and everything he owns
  const down = ramp(f, BAGS_DOWN_AT - 12, BAGS_DOWN_AT, EASE.inOut);
  const breath = bump(f, TU.from + 18, 28);
  const turnK = ramp(f, TU.from + 26, TU.from + 46, EASE.inOut);
  const rantPoint = ramp(f, RW('YOU') - 6, RW('YOU') + 2, EASE.out);
  const offered = ramp(f, RW('OFFERED') - 4, RW('OFFERED') + 6);
  const slip = f < TU.from ? 0.8 * bump(f, IG.from + 4, 24) : 0;
  const helped = ramp(f, GRAB_AT[0] + 2, GRAB_AT[0] + 14, EASE.inOut);
  let plan: YP;
  const px0 = G8.PLAN + dx;
  if (f < TU.from) plan = {who: 'PLAN', x: px0, pose: 'armful', turn: f < HA.from ? 0.1 * Math.sin(f / 5) : 0.72, pitch: -0.06 + 0.2 * bump(f, 6, 18), more: {hold: {both: {node: <LuggageArmful frame={f} wobble={1} slip={slip} />}}, energy: f >= IG.from ? 1.5 : 1.2}};
  else if (f < RA.from) plan = {who: 'PLAN', x: px0, pose: 'idle', from: 'armful', k: down, turn: 0.72 * (1 - turnK), tilt: 3 * turnK, pitch: 0.3 * bump(f, BAGS_DOWN_AT - 8, 24), more: {hold: {both: down < 0.5 ? {node: <LuggageArmful frame={f} wobble={0.4} />} : null}, shrug: 0.7 * breath, breathe: false, energy: 1 - down}};
  else if (f < NOB) plan = {who: 'PLAN', x: px0, pose: 'shrug', from: 'idle', k: Math.max(0.55 * ramp(f, RA.from, RA.from + 8), rantPoint) * (1 - 0.4 * ramp(f, NOB - 22, NOB - 8)), turn: 0.1 * Math.sin((f - RA.from) / 9), tilt: 3 - 6 * bump(f, BEEP_AT, 12), pitch: -0.1 * rantPoint, more: {shrug: 0.5 * bump(f, BEEP_AT - 4, 22)}};
  else if (f < FR.from) plan = {who: 'PLAN', x: px0, pose: 'shrug', from: 'handsOnHips', k: 0.4 + 0.6 * offered, turn: 0.55, tilt: 4};
  else if (f < SE.from + 20) plan = {who: 'PLAN', x: px0, pose: 'handsOnHips', from: 'shrug', k: ramp(f, FR.from + 2, FR.from + 12), turn: mix(0.55, 0.3, ramp(f, SE.from, SE.from + 10)), tilt: 3, pitch: -0.12 * ramp(f, SE.from + 6, SE.from + 16), more: {breathe: f >= GE.from}};
  else if (!duo) plan = {who: 'PLAN', x: px0, pose: 'shrug', from: 'handsOnHips', k: 0.75 * helped * (1 - 0.5 * ramp(f, GRAB_AT[2] + 6, GRAB_AT[2] + 14)), turn: 0.45, tilt: -3 * helped, pitch: -0.1 * helped, more: {energy: 0, shrug: 0.4 * bump(f, GRAB_AT[0] + 2, 20)}};
  else {
    const NOW = w('breaking', 'p10_pakoras', 'NOW');
    const lean = ramp(f, NOW - 6, NOW + 6, EASE.inOut) * (1 - ramp(f, GR.from - 2, GR.from + 10, EASE.inOut));
    plan = {who: 'PLAN', x: 400 + 26 * lean, pose: 'handsOnHips', turn: 0.2 + 0.5 * lean, tilt: 9 * lean, pitch: 0.12 * lean, more: {energy: 0}};
  }
  const people: YP[] = duo ? [plan, priya] : [
    {who: 'CAPTAIN', x: 1010 + dx, y: 1272, hide: solo, pose: 'chai', turn: f >= RA.from ? -0.5 : -0.2},
    plan, ...(solo ? [] : [...three, priya]),
  ];
  // the pile on the ground once he has put it down
  const pile = f >= TU.from && down >= 0.5 && !duo && !srv ? <OnYard x={px0 + 96} y={GY + 44}><LuggageArmful frame={0} wobble={0} /></OnYard> : null;
  // the same luggage, laid out where they pick it up
  const bags = srv ? (
    <>
      {f < GRAB_AT[0] ? <OnYard x={452} y={GY + 46}><TailBag shadow /></OnYard> : null}
      {f < GRAB_AT[1] ? <OnYard x={604} y={GY + 30}><RolledMat shadow /></OnYard> : null}
      {f < GRAB_AT[2] ? <OnYard x={706} y={GY + 40}><TailBag shadow /></OnYard> : null}
    </>
  ) : null;
  const set = <Yard f={f} people={people} bikes={duo ? [{who: 'PLAN', x: 60, y: 1436}] : [{who: 'PLAN', x: -150 + dx, y: 1436}]} under={<>{pile}{bags}</>} />;
  if (f < CUT_WIDE) return <Focus s={mix(1.72, 1.86, ramp(f, 0, CUT_WIDE, lin))} px={px0 + 20} py={1150} cy={900}>{set}</Focus>;
  if (f < TI.from - 6) return <Focus s={mix(1.3, 1.38, ramp(f, CUT_WIDE, TI.from, lin))} px={400} py={1180} cy={990}>{set}</Focus>;
  if (f < RU.from) return <Focus s={mix(1.95, 2.1, ramp(f, TI.from - 6, RU.from, lin))} px={G8.PRIYA - 30} py={1130} cy={880}>{set}</Focus>;
  if (f < TU.from) return <Focus s={mix(1.3, 1.36, ramp(f, RU.from, TU.from, lin))} px={590} py={1180} cy={990}>{set}</Focus>;
  if (f < NOB) {
    const py = mix(1150, 1085, ramp(f, TU.from, RA.from));
    const push = f < RA.from ? mix(1.6, 2.5, ramp(f, TU.from, RA.from - 6, EASE.inOut)) : mix(2.5, 2.72, ramp(f, RA.from, NOB, lin));
    const sh = shake(f, BEEP_AT, 16, 5, 3);
    const flash = f >= BEEP_AT && f < BEEP_END + 2 ? 1 - 0.5 * ramp(f, BEEP_END - 4, BEEP_END + 2) : 0;
    const hy = 880 + (GY - 134.5 * ys(GY) - py) * push; // screen y of his chin bar
    return (
      <AbsoluteFill>
        <Cam x={sh.x} y={sh.y} r={sh.r * 0.5}><Focus s={push} px={px0} py={py} cy={880}>{set}</Focus></Cam>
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

/* ---------- 9. The plot twist ---------- */
const C9 = {TA: bt('twist', 'table'), RI: bt('twist', 'ring'), BF: bt('twist', 'y07_boyfriend'), SC: bt('twist', 'scratch'), FZ: bt('twist', 'freeze'), RD: bt('twist', 'r08_ride'), SU: bt('twist', 'y15_sunday'), SK: bt('twist', 'sink')};
/** scene-local frames: the phone starts to ring; the music stops dead; in the silence the cloth hits the table, the tray tips, the lens cap lands; each helmet starts to sink */
export const RING_AT = C9.RI.from;
export const SCRATCH_AT = C9.SC.from;
export const CLOTH_AT = C9.FZ.from + 10;
export const TRAY_TIP_AT = C9.FZ.from + 28;
export const CAP_AT = C9.FZ.from + 50;
export const SINK_AT = [C9.SK.from + 2, C9.SK.from + 8, C9.SK.from + 14];
/** the call screen: 4 words to read = 0.5 s + 4 × 0.33 s, about 55 frames; it is gone before she speaks */
const CALL_FROM = C9.RI.from + 3, CALL_TO = C9.BF.from;
const LATIF_X = sx('LATIF') + 26;
/** her phone lying on the table: lit and buzzing while it rings */
const PhoneOnTable: React.FC<{f: number; on: boolean; x?: number; y?: number}> = ({f, on, x = PX - 4, y = 1348}) => (
  <g transform={`translate(${x + (on ? 1.6 * Math.sin(f * 2.4) : 0)} ${y}) scale(0.62) rotate(${on ? 1.2 * Math.sin(f * 2.1) - 8 : -8})`}>
    <ellipse cx={0} cy={6} rx={50} ry={22} fill="#2A1A10" opacity={0.3} />
    <path d="M -34 -22 L 40 -22 L 48 22 L -44 22 Z" fill="#17181C" stroke="#0B0B0C" strokeWidth={3} strokeLinejoin="round" />
    <path d="M -30 -18 L 37 -18 L 43 18 L -39 18 Z" fill={on ? '#2B2B33' : '#101012'} />
    {on ? <><circle cx={2} cy={-2} r={9} fill={COLORS.red} /><path d="M -62 -14 q -8 12 0 26 M 68 -14 q 8 12 0 26" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f * 1.3)} /></> : null}
  </g>
);
const END7 = 100000; // any frame after the concierge scene: the three chais are his
export const TwistScene: React.FC = () => {
  const f = useSF();
  const {RI, BF, SC, FZ, RD, SU, SK} = C9;
  if (f >= CALL_FROM && f < CALL_TO) return <CallScreen f={f - CALL_FROM} />;
  const BW = (p: string) => w('twist', 'y07_boyfriend', p);
  const cut = f >= SC.from;
  const stop = (t: number) => Math.min(f, t); // a body that stops moving at frame t
  const heard = BW('BOYFRIEND');
  const snapTo = (i: number) => ramp(f, heard + 3 + i * 3, heard + 8 + i * 3, EASE.out);
  const stiff = ramp(f, SC.from, SC.from + 3, EASE.out);
  const clothFall = ramp(f, CLOTH_AT - 9, CLOTH_AT, EASE.in);
  const tip = ramp(f, TRAY_TIP_AT, TRAY_TIP_AT + 14, EASE.inOut);
  const sink = (i: number) => ramp(f, SINK_AT[i], SINK_AT[i] + 16, EASE.inOut);
  const ask = Math.min(ramp(f, RD.from - 4, RD.from + 4, EASE.out), 1 - ramp(f, RD.end + 2, RD.end + 10));
  const ex = (i: number): SA['emote'] => (f < SC.from ? {kind: 'exclaim', at: heard + 4 + i * 3, dur: 26, side: 1} : f >= SK.from ? {kind: 'sweat', at: SINK_AT[i] + 6, dur: 30, side: 1} : undefined);
  const chaprii: SA = !cut
    ? {pose: 'offer', turn: mix(-0.3, -0.62, snapTo(0)), pitch: 0.1 * (1 - snapTo(0)), emote: ex(0), more: {hold: {main: HOLD.cloth()}, poseFlip: true, energy: 0.6 * (1 - snapTo(0))}}
    : {pose: ask > 0 ? 'wave' : 'seatFreeze', from: ask > 0 ? 'seatFreeze' : 'offer', k: ask > 0 ? 0.42 * ask : stiff, dy: 118 * sink(0), turn: -0.62 + 0.2 * sink(0), tilt: 5 * ask + 6 * sink(0), pitch: 0.12 * ask + 0.6 * sink(0), emote: ex(0), more: {hold: {main: clothFall <= 0 ? HOLD.cloth() : null}, poseFlip: ask <= 0, energy: 0, breathe: false}};
  const latif: SA = {stand: true, x: LATIF_X, dy: 170 * sink(1), pose: 'carryTray', turn: mix(-0.45, -0.68, snapTo(1)), pitch: (cut ? 0.05 : 0.16) + 0.6 * sink(1), tilt: -5 * sink(1), emote: ex(1), more: {energy: 0, breathe: !cut, hold: {both: {...trayOf(stop(SC.from), 0, 3.6 * tip), r: -14 * tip, dy: 1.6 * tip}}}};
  const creator: SA = {pose: 'checkScreen', dy: 118 * sink(2), turn: mix(-0.3, -0.66, snapTo(2)), pitch: 0.6 * sink(2), tilt: -6 * sink(2), emote: ex(2), more: {breathe: !cut, energy: cut ? 0 : 1}};
  const answer = ramp(f, CALL_TO - 2, CALL_TO + 7, EASE.out);
  const one = ramp(f, BW('ONE') - 4, BW('ONE') + 6);
  const warm = f >= SU.from - 6 ? priyaAmused(f, SU.from - 2, 1, 200) : {headTilt: 0, headTurn: 0, headPitch: 0};
  const lowered = ramp(f, RD.from + 4, RD.from + 14, EASE.inOut);
  const priya: SA = f < CALL_TO - 2
    ? {pose: 'table', pitch: f >= RI.from - 4 ? 0.4 * ramp(f, RI.from - 4, RI.from + 3) : 0.05, turn: 0.2 * (1 - ramp(f, RI.from - 4, RI.from + 2))}
    : {pose: 'phone', from: 'table', k: answer * (1 - 0.45 * lowered), turn: mix(mix(0.1, -0.32, one), 0.42, lowered) + warm.headTurn, tilt: -3 * one * (1 - lowered) + warm.headTilt, pitch: -0.1 * one * (1 - lowered), more: {energy: 0.3}};
  const acts: Acts = {
    CAPTAIN: {pose: 'chai', turn: cut ? 0.5 : 0.2, more: {energy: cut ? 0 : 1}},
    PLAN: {pose: 'seatSip', turn: cut ? 0.5 : 0.25, fo: 60, more: {energy: cut ? 0 : 1, breathe: !cut}},
    PRIYA: priya, CHAPRII: chaprii, LATIF: latif, CREATOR: creator,
  };
  // loose things: the cloth, the lens cap, her phone
  const cx = sx('CHAPRII');
  const cloth = cut && clothFall > 0 ? (() => {
    const y = mix(1215, 1300, clothFall), sq = f >= CLOTH_AT ? 0.5 : 1;
    return <g transform={`translate(${cx - 104 + 6 * clothFall} ${y.toFixed(1)}) rotate(${(-26 * clothFall * (1 - clothFall) * 4 * 0.3).toFixed(1)}) scale(${TB.pxPerCm * 1.2} ${(TB.pxPerCm * 1.2 * sq).toFixed(2)})`}><CleaningCloth state={f >= CLOTH_AT ? 'wiping' : 'folded'} /></g>;
  })() : null;
  const kx = sx('CREATOR');
  const capFrom = CAP_AT - 11;
  const cap = f >= capFrom ? (() => {
    const capT = f - capFrom;
    const fall = Math.min(1, capT / (CAP_AT - capFrom));
    const after = Math.max(0, f - CAP_AT);
    const roll = 96 * (1 - Math.exp(-after / 8));
    const hop = after > 0 && after < 10 ? 16 * Math.sin((after / 10) * Math.PI) : 0;
    const x = kx - 52 - roll, y = mix(1180, 1322, fall * fall) - hop;
    return <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1.3)`}><ellipse cx={0} cy={5} rx={13} ry={4} fill="#2A1A10" opacity={0.3 * fall} /><ellipse cx={0} cy={0} rx={12} ry={after > 16 ? 4.6 : 12 - 7 * Math.abs(Math.sin(capT / 2.2))} fill="#1B1C20" stroke="#0B0B0C" strokeWidth={2.4} /><ellipse cx={0} cy={0} rx={6.5} ry={after > 16 ? 2.4 : 6.5 - 3.6 * Math.abs(Math.sin(capT / 2.2))} fill="none" stroke="#4A4D55" strokeWidth={1.6} /></g>;
  })() : null;
  // a little mark where each thing lands in the silence
  const hits = ([[CLOTH_AT, cx - 98, 1296], [TRAY_TIP_AT + 12, LATIF_X + 40, 1150], [CAP_AT, kx - 52, 1318]] as const).map(([t, x, y], i) => {
    const k = (f - t) / 8;
    return k >= 0 && k < 1 ? <g key={i} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={1 - k}>{[-1, 1].map((d) => <path key={d} d={`M ${x + d * (30 + 14 * k)} ${y - 8} l ${d * 14} ${-8} M ${x + d * (34 + 14 * k)} ${y + 8} l ${d * 14} 3`} />)}</g> : null;
  });
  const items = (
    <g>
      <Dress f={f} steam={!cut} eat={0.6} water={0.56} />
      <Gifts f={f} at={END7} steam={!cut} level={[0.78, 0.78, 0.12]} />
      {f < CALL_FROM ? <PhoneOnTable f={f} on={f >= RI.from - 1} /> : null}
      {cloth}{cap}{hits}
    </g>
  );
  const set = <Table9 f={f} acts={acts} still={cut && f < SU.from - 6} waiter={[[-150, -1]]}>{items}</Table9>;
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
 * scene-local frames: he lifts the cloth off her bike; each stroke on his own chain; Latif lifts each of the two chais; the bill lands; the bag is zipped;
 * the laugh starts; the open hand hits the table; her money lands; she rolls off; the cut to black; the logo lands (the R4GE sting); LINK IN BIO (the tick)
 */
export const CLOTH_OFF_AT = C10.CN.from + 10;
export const WIPE_AT = [C10.CN.from + 42, C10.CN.from + 50, C10.CN.from + 58];
export const TAKE_BACK_AT = [C10.BI.from + 8, C10.BI.from + 18];
export const BILL_AT = C10.BI.from + 36;
export const ZIP_AT = C10.ST.from + 20;
export const LAUGH_AT = C10.LA.from;
export const SLAP_AT = [C10.LA.from + 14, C10.LA.from + 32, C10.LA.from + 50];
export const PAY_AT = C10.PY.from + 32;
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
export const SupportScene: React.FC = () => {
  const f = useSF();
  const {CN, BI, SH, PA, ST, AS, NX, RN, SV, LT, LK, LA, BK, PY, RO, BL, LG} = C10;
  if (f >= LG.from) return <SeriesOutro f={f - LG.from + OUTRO_SKIP} lines={['', '']} />;
  if (f >= BL.from) return <AbsoluteFill style={{background: '#000000'}} />;
  /* ---- the yard: his own chain, for the first time ever */
  const B_HER = {x: 700, y: 1436}, B_HIS = {x: 250, y: 1436};
  const kb = ys(B_HIS.y) * 0.98;
  if (f < BI.from) {
    const CUT = CN.from + 36;
    if (f < CUT) {
      const lift = ramp(f, CLOTH_OFF_AT - 8, CLOTH_OFF_AT, EASE.out);
      const go = ramp(f, CLOTH_OFF_AT + 6, CUT + 6, EASE.inOut);
      const lookOwn = ramp(f, CLOTH_OFF_AT + 2, CLOTH_OFF_AT + 9, EASE.inOut);
      const r15: YP = lift < 1
        ? {who: 'CHAPRII', x: 880, pose: 'wipe', turn: undefined, fo: 0, more: {poseFlip: true, energy: 1 - lift}}
        : {who: 'CHAPRII', x: mix(880, 520, go), pose: 'offer', from: 'idle', k: 0.5, turn: -0.62 * lookOwn, pitch: 0.2 * lookOwn, fo: 0, more: {poseFlip: true, hold: {main: HOLD.clothHanging(f)}, energy: 1.6 * Math.sin(go * Math.PI)}};
      return (
        <Focus s={mix(1.66, 1.76, ramp(f, 0, CUT, lin))} px={560} py={1230} cy={960}>
          <Yard f={f} bikes={[{who: 'PRIYA', ...B_HER}, {who: 'CHAPRII', ...B_HIS}]} people={[r15]}><Place x={B_HIS.x} y={B_HIS.y} s={kb}><DirtyChain /></Place></Yard>
        </Focus>
      );
    }
    // close on the chain: three strokes, and it shines
    const clean = (ramp(f, WIPE_AT[0], WIPE_AT[0] + 7, EASE.inOut) + ramp(f, WIPE_AT[1], WIPE_AT[1] + 7, EASE.inOut) + ramp(f, WIPE_AT[2], WIPE_AT[2] + 7, EASE.inOut)) / 3;
    const hx = -8 + 64 * clean + 3 * Math.sin(f * 1.1), hy = -33 - 4 * clean + 5 * Math.sin(f * 0.8);
    const inK = ramp(f, CUT, CUT + 6, EASE.out);
    return (
      <Focus s={mix(4.0, 4.4, ramp(f, CUT, BI.from, lin))} px={B_HIS.x + 26 * kb} py={B_HIS.y - 40 * kb} cy={960}>
        <Yard f={f} bikes={[{who: 'CHAPRII', ...B_HIS}]} people={[]} birds={false}>
          <Place x={B_HIS.x} y={B_HIS.y} s={kb}>
            <DirtyChain clean={clean} />
            {clean > 0.2 ? <path d={`M 2 -40 L ${Math.min(52, -12 + 66 * clean)} ${-40 - Math.min(50, -14 + 66 * clean) * 0.1}`} stroke="#F2F4F7" strokeWidth={1.1} strokeLinecap="round" opacity={0.75} /> : null}
            <g transform={`translate(0 ${-70 * (1 - inK)})`}>
              <path d={`M ${hx + 30} ${hy - 90} L ${hx + 3} ${hy - 9}`} stroke="#15100C" strokeWidth={7.6} strokeLinecap="round" />
              <path d={`M ${hx + 30} ${hy - 90} L ${hx + 3} ${hy - 9}`} stroke={LOOK9.CHAPRII.jacket.base} strokeWidth={6} strokeLinecap="round" />
              <g transform={`translate(${hx} ${hy + 3}) scale(1.15)`}><CleaningCloth state="wiping" frame={f} /></g>
              <circle cx={hx + 1} cy={hy - 3} r={5.6} fill={LOOK9.CHAPRII.gloves.base} stroke="#15100C" strokeWidth={1.2} />
              <path d={`M ${hx - 4} ${hy - 1} h 10`} stroke={LOOK9.CHAPRII.gloves.knuckle} strokeWidth={2} strokeLinecap="round" />
            </g>
            {WIPE_AT.map((t, i) => <Glint key={i} x={4 + i * 18} y={-41 - i * 1.8 + (i === 1 ? 14 : 0)} r={7 + i * 1.5} k={(f - t - 6) / 16} />)}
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
        <Yard f={f} bikes={[{who: 'PRIYA', x: mix(640, 1420, go), y: 1392, ride: 4 + 22 * go}, {who: 'CHAPRII', x: -40, y: 1380}]} people={[{who: 'CHAPRII', x: 96, y: 1420, pose: 'inspectBike', turn: undefined, fo: 0}, ...laughers]}>
          <LaughLines f={f} x={250} y={1660 - 158 * ys(1660)} k={1} /><LaughLines f={f + 4} x={520} y={1672 - 158 * ys(1672)} k={1} />
        </Yard>
      </Focus>
    );
  }
  /* ---- single shots in the yard and at the table */
  if (f >= RN.from - 10 && f < SV.from - 3) {
    const up = ramp(f, RN.from - 2, RN.from + 6, EASE.out);
    return (
      <Focus s={mix(1.5, 1.58, ramp(f, RN.from - 10, SV.from, lin))} px={470} py={1010} cy={900}>
        <Yard f={f} bikes={[{who: 'CHAPRII', ...B_HIS}]} people={[{who: 'CHAPRII', x: 560, pose: 'offer', from: 'idle', k: 0.45, turn: 0.5 * up, pitch: -0.75 * up, tilt: 4 * up, fo: 0, more: {hold: {main: HOLD.clothHanging(f)}, energy: 0.4}}]} />
      </Focus>
    );
  }
  /* ---- the table */
  const SW = (p: string) => w('support', 'l02_share', p);
  const NW = (p: string) => w('support', 'y16_next', p);
  // Latif: clears two chais, lays the bill, names the figure; later, his watch
  const LX = 704;
  const taken = TAKE_BACK_AT.filter((t) => f >= t + 7).length;
  const late = f >= LT.from - 3 && f < LK.from;
  const latif: SA = late
    ? {stand: true, x: LX, pose: 'watch', turn: 0.2, pitch: 0.5, more: {hold: {both: null}}}
    : {stand: true, x: LX, pose: 'carryTray', turn: f < SH.from ? -0.4 : mix(-0.4, 0.5, ramp(f, SW('ONE') - 4, SW('ONE') + 6, EASE.inOut)), pitch: 0.3 - 0.1 * ramp(f, SH.from, SH.from + 6), tilt: f >= AS.from ? 0 : 0, more: {energy: 0, hold: {both: trayChai(taken)}}};
  // the Creator: the camera comes down; the bag is zipped
  const lower = ramp(f, PA.from + 2, PA.from + 16, EASE.inOut);
  const zip = f >= ZIP_AT;
  const service = f >= SV.from - 3 && f < LT.from - 3;
  const creator: SA = service
    ? {pose: 'checkScreen', turn: 0.62 * ramp(f, SV.from - 1, SV.from + 6, EASE.out), pitch: 0.1, tilt: 4}
    : f < PA.from ? {pose: 'camera', turn: -0.45}
      : {pose: 'checkScreen', from: 'camera', k: lower, turn: mix(-0.45, 0.1, lower), pitch: 0.4 * lower - 0.3 * bump(f, ZIP_AT - 4, 12), tilt: 3 * Math.sin((f - ST.from) / 3.2) * ramp(f, ST.from, ST.from + 6) * (1 - ramp(f, ST.end - 8, ST.end))};
  // her: reads the bill, asks about Sunday, shrugs, pays
  const sweep = f >= NX.from ? mix(0.1, 0.5, ramp(f, NW('SAME') - 4, NW('SUNDAY') + 4, EASE.inOut)) : 0.3 * ramp(f, AS.from, AS.from + 10);
  const shrug = bump(f, PY.from + 4, 20);
  const payReach = bump(f, PAY_AT - 14, 26);
  const leave = ramp(f, PY.end - 14, PY.end - 2, EASE.inOut);
  const priya: SA = f < AS.from
    ? {pose: 'table', turn: mix(0, 0.42, ramp(f, SW('ONE') - 2, SW('ONE') + 8, EASE.inOut)), pitch: 0.5 * ramp(f, BILL_AT - 2, BILL_AT + 6) * (1 - ramp(f, SW('ONE') - 2, SW('ONE') + 8)), tilt: 3 * ramp(f, SW('FORTY') + 6, SW('FORTY') + 14)}
    : f < PY.from - 4
      ? {pose: 'wave', from: 'table', k: 0.6 * Math.min(ramp(f, NW('SAME') - 4, NW('SAME') + 6, EASE.out), 1 - ramp(f, NX.end - 12, NX.end)), turn: sweep, tilt: 4 * ramp(f, NW('NEXT'), NW('NEXT') + 8), more: {energy: 0.4}}
      : {pose: 'shrug', from: 'table', k: 0.8 * shrug, turn: mix(-0.3 * shrug, 0.5, leave), tilt: 4 * shrug, pitch: 0.36 * payReach, more: {shrug: 0.6 * shrug}};
  // the two who watched: a look, then they lose it
  const lookK = ramp(f, LK.from + 3, LK.from + 11, EASE.inOut);
  const laughK = ramp(f, LAUGH_AT - 2, LAUGH_AT + 6, EASE.out);
  const laughing = f >= LAUGH_AT - 2;
  const rock = (ph: number) => (laughing ? Math.sin((f - LAUGH_AT) / 4.6 + ph) * laughK : 0);
  const shakeOf = (ph: number) => (laughing ? 15 * Math.abs(Math.sin((f - LAUGH_AT) / 1.9 + ph)) * laughK : 0);
  const captain: SA = laughing
    ? {pose: 'laugh', from: 'chai', k: laughK, dy: -shakeOf(0), turn: 0.35, pitch: -0.2 * laughK + 0.5 * rock(0), tilt: 9 * rock(0.8), fo: 0, more: {energy: 1.5, shrug: 0.5 * Math.abs(Math.sin((f - LAUGH_AT) / 1.9))}}
    : {pose: 'chai', turn: f >= LK.from ? 0.72 * lookK : 0.3};
  const plan: SA = laughing
    ? {pose: 'laugh', from: 'table', k: laughK, dy: -shakeOf(1.2), turn: f >= BK.from ? mix(-0.35, 0.1, ramp(f, BK.from, BK.from + 6)) : -0.35, pitch: -0.2 * laughK + 0.5 * rock(2.2), tilt: -9 * rock(3), fo: 9, more: {energy: 1.5, shrug: 0.5 * Math.abs(Math.sin((f - LAUGH_AT) / 1.9 + 1.2))}}
    : {pose: f >= LK.from ? 'table' : 'seatSip', turn: f >= LK.from ? -0.72 * lookK : 0.3, fo: 30, more: {energy: f >= AS.from ? 0 : 1}};
  const dxK = (service || (f >= PA.from && f < AS.from)) ? -150 : 0;
  const acts: Acts = {CAPTAIN: captain, PLAN: plan, PRIYA: priya, CHAPRII: {hide: true}, LATIF: {...latif, hide: dxK !== 0}, CREATOR: creator};
  // hands on the table top
  const grab = (i: number): XY => SLID[i];
  const lk: [number, number, number][] = [[BI.from, 470, 1640], [TAKE_BACK_AT[0], grab(0)[0] + 10, grab(0)[1] - 26], [TAKE_BACK_AT[0] + 7, 470, 1660], [TAKE_BACK_AT[1], grab(1)[0] + 10, grab(1)[1] - 26], [TAKE_BACK_AT[1] + 7, 470, 1660]];
  const lh = along(f, lk);
  const lifted = TAKE_BACK_AT.map((t) => f >= t);
  const takeArm = f >= BI.from && f < TAKE_BACK_AT[1] + 7 ? (
    <g>
      {lifted.map((on, i) => (on && f < TAKE_BACK_AT[i] + 7 ? <On key={i} x={lh[0] - 10} y={lh[1] + 26} s={1.3}><CuttingChai steam={false} seed={i} /></On> : null))}
      <Arm who="LATIF" from={[lh[0] + 50, 1760]} to={lh} wd={44} />
    </g>
  ) : null;
  // the third one: his hand closes round it
  const guard = ramp(f, TAKE_BACK_AT[0] - 2, TAKE_BACK_AT[0] + 6, EASE.out);
  const guardArm = f >= BI.from && f < TAKE_BACK_AT[1] + 7 ? <Arm who="PLAN" from={[-40, 1400]} to={[mix(170, SLID[2][0] - 26, guard), mix(1396, SLID[2][1] - 8, guard)]} /> : null;
  const BILL_XY: XY = [PX + 84, 1372];
  const bk: [number, number, number][] = [[BILL_AT - 9, LX - 60, 1200], [BILL_AT, BILL_XY[0] + 44, BILL_XY[1] - 20], [BILL_AT + 10, LX - 60, 1200]];
  const bh = along(f, bk);
  const billArm = f >= BILL_AT - 9 && f < BILL_AT + 10 ? <Arm who="LATIF" from={[LX - 44, 1130]} to={bh} /> : null;
  const billAt: XY = f < BILL_AT ? [bh[0] - 44, bh[1] + 20] : BILL_XY;
  const pk: [number, number, number][] = [[PAY_AT - 12, PX + 44, 1262], [PAY_AT, BILL_XY[0] - 6, BILL_XY[1] - 30], [PAY_AT + 10, PX + 44, 1262], [PAY_AT + 16, PX + 2, 1330], [PAY_AT + 24, PX + 20, 1262]];
  const ph = along(f, pk);
  const payArm = f >= PAY_AT - 12 && f < PAY_AT + 24 ? <Arm who="PRIYA" from={[PX + 40, 1236]} to={ph} wd={28} /> : null;
  const phoneUp = f >= PAY_AT + 16;
  const slapK = Math.max(...SLAP_AT.map((t) => bump(f, t - 1, 7)));
  // his open hand comes down on the table; everything near it jumps
  const slapDown = Math.max(...SLAP_AT.map((t) => ramp(f, t - 5, t, EASE.in) * (1 - ramp(f, t + 3, t + 10, EASE.out))));
  const slapArm = laughing && f < BK.from + 4 ? <Arm who="PLAN" from={[sx('PLAN') + 46, 1232]} to={[sx('PLAN') + 104, mix(1176, 1262, slapDown)]} wd={30} /> : null;
  const jump = Math.max(...SLAP_AT.map((t) => bump(f, t, 8)));
  const bagX = sx('CREATOR') - 124;
  const items = (
    <g>
      <Dress f={f} steam={false} eat={1} water={0.3} />
      <g transform={`translate(0 ${(-20 * jump).toFixed(1)})`}><Gifts f={f} at={END7} steam={false} level={[0.5, 0.6, 0.1]} skip={lifted.map((on, i) => (on ? i : -1))} /></g>
      <g transform={`translate(${bagX} 1300) scale(${(TB.pxPerCm * 1.02).toFixed(2)} ${(TB.pxPerCm * 1.02 * (1 - 0.06 * bump(f, ZIP_AT, 8))).toFixed(2)})`}><CameraBackpack open={!zip} spill={false} shadow /></g>
      {f >= BILL_AT - 9 ? <Bill x={billAt[0]} y={billAt[1]} r={f < BILL_AT ? -18 * (1 - ramp(f, BILL_AT - 9, BILL_AT)) - 6 : -6} /> : null}
      {f >= PAY_AT - 12 ? <g transform={`translate(${f < PAY_AT ? ph[0] + 6 : BILL_XY[0]} ${f < PAY_AT ? ph[1] + 24 : BILL_XY[1] - 6}) scale(1.5)`}><Notes x={0} y={0} /></g> : null}
      {phoneUp ? null : <PhoneOnTable f={f} on={false} />}
      {phoneUp && f < PAY_AT + 24 ? <PhoneOnTable f={f} on={false} x={ph[0] - 4} y={ph[1] + 18} /> : null}
      {guardArm}{takeArm}{billArm}{payArm}{slapArm}
      {laughing ? <><LaughLines f={f} x={sx('CAPTAIN')} y={HEAD_Y} k={laughK} /><LaughLines f={f + 4} x={sx('PLAN')} y={HEAD_Y} k={laughK} /></> : null}
      {slapK > 0 ? <g stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={slapK}>{[-1, 0, 1].map((d) => <path key={d} d={`M ${sx('PLAN') + 70 + d * 26} ${1246 - 8 * slapK} l ${d * 12} ${-16}`} />)}</g> : null}
    </g>
  );
  const sh = laughing && f < BK.end ? {x: 0, y: -9 * jump} : {x: 0, y: 0};
  const set = <Table9 f={f} acts={acts} dx={dxK} waiter={[[SH.from - 10, 1], [NX.from + 20, -1]]}>{items}</Table9>;
  if (f < TAKE_BACK_AT[1] + 8) return <Fo s={mix(2.5, 2.62, ramp(f, BI.from, TAKE_BACK_AT[1] + 8, lin))} px={372} py={1290} cy={1000}>{set}</Fo>;
  if (f < PA.from) return <Fo s={mix(1.86, 2.0, ramp(f, TAKE_BACK_AT[1] + 8, PA.from, lin))} px={PX + 110} py={1190} cy={1000}>{set}</Fo>;
  if (f < AS.from) return <Fo s={mix(2.1, 2.24, ramp(f, PA.from, AS.from, lin))} px={sx('CREATOR') - 60 + dxK} py={1170} cy={980}>{set}</Fo>;
  if (f < NW('SAME') - 6) return <Fo s={mix(1.36, 1.44, ramp(f, AS.from, NW('SAME'), lin))} px={650} py={1190} cy={1010}>{set}</Fo>;
  if (f < RN.from - 10) return <Fo s={mix(2.3, 2.44, ramp(f, NW('SAME') - 6, RN.from - 10, lin))} px={PX + 16} py={1180} cy={990}>{set}</Fo>;
  if (service) return <Fo s={mix(2.3, 2.4, ramp(f, SV.from - 3, LT.from - 3, lin))} px={sx('CREATOR') - 40 + dxK} py={1160} cy={980}>{set}</Fo>;
  if (late) return <Fo s={mix(2.2, 2.3, ramp(f, LT.from - 3, LK.from, lin))} px={LX} py={1080} cy={950}>{set}</Fo>;
  if (f < BK.from) return <Cam x={sh.x} y={sh.y} r={0}><Fo s={mix(2.2, 2.3, ramp(f, LK.from, BK.from, lin))} px={240} py={1180} cy={1000}>{set}</Fo></Cam>;
  if (f < PY.from) return <Cam x={sh.x} y={sh.y} r={0}><Fo s={mix(2.75, 2.9, ramp(f, BK.from, PY.from, lin))} px={sx('PLAN') - 10} py={1150} cy={960}>{set}</Fo></Cam>;
  return <Fo s={mix(2.2, 2.5, ramp(f, PY.from, PY.end, EASE.inOut))} px={PX + 20} py={mix(1190, 1230, ramp(f, PY.from, PY.end, EASE.inOut))} cy={1000}>{set}</Fo>;
};
