import React from 'react';
import {AbsoluteFill} from 'remotion';
import {RiderFront, SeatedFront, type ArmPose} from '../../../components/characters';
import {priyaAmused} from '../../../components/characters/v3/Ep09PriyaActing';
import {Dhaba} from '../../../components/env/Dhaba';
import {DHABA_TABLE, DhabaTableBack, DhabaTableFront} from '../../../components/env/DhabaTable';
import {OUTRO, SeriesOutro} from '../../../components/hud/series';
import {CameraSide, CleaningCloth, CuttingChai, HOLD, LuggageArmful, Napkin, ParathaPlate, SmallBowl, SteelTray, TRAY, TissueBox, WaterBottle} from '../../../components/props/ep09';
import {HydrationPack} from '../../../components/props/ep09/HydrationPack';
import {EASE, ramp, shake} from '../../../lib/anim';
import {COLORS} from '../../../brand/tokens';
import {LOOK9, type Who9} from '../cast';
import {CallScreen} from '../ui';
import {Cam, Focus, FrameSvg, Parked, Place, Stander, bt, mix, useSF, w, type Act} from './common';

/**
 * Ep09 scenes 7 to 10: the dhaba. Two set-ups of the "Aazad Hind Dhaba":
 *   the TABLE (front-on bench, `Table9`): six places, left to right Captain, Classic, R15 rider, Priya, Latif, Creator;
 *   the YARD (forecourt, `Yard`): bikes on their stands, everybody on foot.
 * The table top is bare (`food="none"`): whatever is on it in this episode was put there by one of the three, for her.
 */
type RF = React.ComponentProps<typeof RiderFront>;
type More = Partial<RF>;
const TB = DHABA_TABLE;
const lin = (t: number) => t;
/** a single bump 0 → 1 → 0 over `len` frames from `at` */
const bump = (f: number, at: number, len = 10) => (f <= at || f >= at + len ? 0 : Math.sin(((f - at) / len) * Math.PI));
/** ease out with a small overshoot: an eager lunge */
const back = (t: number) => { const u = Math.max(0, Math.min(1, t)) - 1; return 1 + 2.4 * u * u * u + 1.4 * u * u; };

/* ================================================================== the table */
const SEATS: Who9[] = ['CAPTAIN', 'PLAN', 'CHAPRII', 'PRIYA', 'LATIF', 'CREATOR'];
const sx = (who: Who9) => TB.seatX[SEATS.indexOf(who)];
/** one place at the table: seated by default, `stand` = on his feet behind the bench at the same place */
type SA = Act & {stand?: boolean; x?: number; dy?: number; hide?: boolean; fo?: number; more?: More};
type Acts = Partial<Record<Who9, SA>>;
const Table9: React.FC<{f: number; acts: Acts; dx?: number; children?: React.ReactNode}> = ({f, acts, dx = 0, children}) => {
  const one = (who: Who9, i: number) => {
    const a = acts[who] ?? {};
    if (a.hide) return null;
    const C = a.stand ? RiderFront : SeatedFront;
    return (
      <Place key={who} x={(a.x ?? sx(who)) + dx} y={TB.floorY + (a.dy ?? 0)} s={TB.pxPerCm}>
        <C look={LOOK9[who]} frame={f + (a.fo ?? i * 5)} pose={a.pose ?? 'table'} poseFrom={a.from} poseMix={a.k} headTurn={a.turn ?? 0} headTilt={a.tilt ?? 0} headPitch={a.pitch ?? 0} mood={a.mood} emote={a.emote} tic={a.tic ?? false} contactShadow={false} {...a.more} />
      </Place>
    );
  };
  // whoever is on his feet stands behind the bench: drawn first
  const order = [...SEATS].sort((p, q) => Number(!!acts[q]?.stand) - Number(!!acts[p]?.stand));
  return (
    <AbsoluteFill>
      <DhabaTableBack frame={f}>{order.map((who) => one(who, SEATS.indexOf(who)))}</DhabaTableBack>
      <DhabaTableFront frame={f} food="none" />
      <FrameSvg><g transform={`translate(${dx} 0)`}>{children}</g></FrameSvg>
    </AbsoluteFill>
  );
};
/** something standing on the table top at frame point (x, y): real size for that depth */
const On: React.FC<{x: number; y: number; s?: number; r?: number; children: React.ReactNode}> = ({x, y, s = 1.18, r = 0, children}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(1)}) scale(${(TB.tableScaleAt(y) * s).toFixed(3)})`}>{children}</g>
);
const Shadow: React.FC<{x: number; y: number; w: number}> = ({x, y, w: ww}) => <ellipse cx={x} cy={y + 2} rx={ww} ry={ww * 0.2} fill="#2A1A10" opacity={0.28} />;
const PX = sx('PRIYA');
/** her place setting, laid by Latif: where each thing ends up */
const SPOT = {bottle: [PX - 52, 1268], chai: [PX + 46, 1270], plate: [PX - 2, 1304], bowl: [PX + 62, 1304], box: [PX - 128, 1300], bottle2: [PX + 104, 1276], chai2: [PX + 98, 1312]} as const;
const Laid: React.FC<{f: number; n?: number; box?: boolean; bottle2?: boolean; chai2?: boolean; steam?: boolean}> = ({f, n = 4, box, bottle2, chai2, steam = true}) => (
  <g>
    {n > 0 ? <><Shadow x={SPOT.bottle[0]} y={SPOT.bottle[1]} w={14} /><On x={SPOT.bottle[0]} y={SPOT.bottle[1]}><WaterBottle /></On></> : null}
    {bottle2 ? <><Shadow x={SPOT.bottle2[0]} y={SPOT.bottle2[1]} w={14} /><On x={SPOT.bottle2[0]} y={SPOT.bottle2[1]}><WaterBottle /></On></> : null}
    {n > 1 ? <><Shadow x={SPOT.chai[0]} y={SPOT.chai[1]} w={11} /><On x={SPOT.chai[0]} y={SPOT.chai[1]}><CuttingChai frame={f} steam={steam} /></On></> : null}
    {box ? <><Shadow x={SPOT.box[0]} y={SPOT.box[1]} w={40} /><On x={SPOT.box[0]} y={SPOT.box[1]}><TissueBox frame={f} /></On></> : null}
    {n > 2 ? <><Shadow x={SPOT.plate[0]} y={SPOT.plate[1] + 4} w={38} /><On x={SPOT.plate[0]} y={SPOT.plate[1]}><ParathaPlate frame={f} steam={steam} /></On></> : null}
    {n > 3 ? <On x={SPOT.bowl[0]} y={SPOT.bowl[1]}><SmallBowl /></On> : null}
    {chai2 ? <><Shadow x={SPOT.chai2[0]} y={SPOT.chai2[1]} w={11} /><On x={SPOT.chai2[0]} y={SPOT.chai2[1]}><CuttingChai frame={f + 9} steam={steam} seed={3} /></On></> : null}
  </g>
);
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

/* ---------- 7. The personal concierge ---------- */
const C7 = {AR: bt('concierge', 'arrive'), ME: bt('concierge', 'l01_menu'), GD: bt('concierge', 'y05_good'), GO: bt('concierge', 'gone'), TR: bt('concierge', 'tray'), HE: bt('concierge', 'helpers'), FO: bt('concierge', 'p05_forty'), RE: bt('concierge', 'react')};
/** scene-local frames: each thing from the tray lands on the table (bottle, chai, plate); the tissue box and the second bottle arrive */
export const TRAY_LAND = [C7.TR.from + 38, C7.TR.from + 52, C7.TR.from + 66];
export const HELP_AT = [C7.HE.from + 14, C7.HE.from + 36];
const MENU = (['WATER', 'CHAI', 'PARATHA', 'ANYTHING'] as const).map((x) => w('concierge', 'l01_menu', x));
const LATIF_X = sx('LATIF') + 6;
const FLY = 9;
export const ConciergeScene: React.FC = () => {
  const f = useSF();
  const {ME, GD, GO, TR, HE, FO, RE} = C7;
  const sit = (t: number): SA => (f < t ? {stand: true, pose: 'idle', dy: 0} : {dy: -5 * bump(f, t, 7)});
  const landed = TRAY_LAND.filter((t) => f >= t).length;
  const taken = TRAY_LAND.filter((t) => f >= t - FLY).length;
  const nLaid = landed >= 3 ? 4 : landed;
  const nTaken = taken >= 3 ? 4 : taken;
  // Latif: the waiter. On his feet for the menu, gone, back with the tray, then at attention with the empty tray
  const walk = ramp(f, TR.from, TR.from + 24, EASE.out);
  const word = Math.max(...MENU.map((t) => bump(f, t - 2, 12)));
  let latif: SA;
  if (f < GO.from) latif = {stand: true, x: LATIF_X, pose: 'clipboard', from: 'idle', k: ramp(f, ME.from - 14, ME.from - 2), turn: -0.62, pitch: 0.16 + 0.2 * word, tilt: -4 - 3 * word, more: {energy: 0.4}};
  else if (f < TR.from) latif = {hide: true};
  else if (f < FO.from) {
    const serve = TRAY_LAND.reduce((m, t) => Math.max(m, bump(f, t - FLY - 3, FLY + 8)), 0);
    latif = {stand: true, x: mix(1290, LATIF_X + 8, walk), pose: 'carryTray', turn: -0.5 * ramp(f, TR.from + 14, TR.from + 26), pitch: 0.2 * ramp(f, TR.from + 20, TR.from + 30) + 0.14 * serve, tilt: -3 * serve, more: {energy: 1 - ramp(f, TR.from + 18, TR.from + 26), hold: {both: trayOf(f, nTaken)}, breathe: f < TR.from + 26}};
  } else latif = {pose: 'table', turn: 0.5, pitch: -0.62, tilt: 5};
  const boxK = ramp(f, HELP_AT[0] - 12, HELP_AT[0], EASE.out);
  const b2K = ramp(f, HELP_AT[1] - 14, HELP_AT[1], EASE.out);
  const reach = (k0: number, at: number) => Math.min(ramp(f, at - 16, at - 8), 1 - ramp(f, at + 4, at + 16)) * k0;
  const look = f >= TR.from && f < HE.from ? 0.28 * (1 - ramp(f, TRAY_LAND[2] + 10, TRAY_LAND[2] + 20)) : 0;
  const am = priyaAmused(f, RE.from + 4, -1, 40);
  const acts: Acts = {
    CAPTAIN: {pose: 'table', turn: f >= FO.from ? 0.5 * ramp(f, FO.from, FO.from + 10) : 0.25, pitch: 0.05},
    PLAN: {...sit(8), pose: f < 8 ? 'idle' : 'crossed', turn: 0.5},
    CHAPRII: f < 14 ? sit(14) : {...sit(14), pose: 'seatServe', from: 'table', k: reach(1, HELP_AT[0]), turn: 0.55, more: {hold: {main: null}}},
    PRIYA: f >= RE.from
      ? {pose: 'table', turn: am.headTurn, tilt: am.headTilt, pitch: 0.22 * ramp(f, RE.from + 6, RE.from + 16), more: {shrug: 0.25 * Math.abs(Math.sin((f - RE.from) / 2.6)) * ramp(f, RE.from + 8, RE.from + 14) * (1 - ramp(f, RE.from + 40, RE.from + 50))}}
      : f >= GD.from - 4 && f < GO.from
        ? {pose: 'wave', from: 'table', k: 0.85 * Math.min(ramp(f, GD.from - 2, GD.from + 8), 1 - ramp(f, GD.end - 14, GD.end - 2)), turn: 0.42, tilt: 2, more: {energy: 0.35}}
        : {pose: 'table', turn: f < GO.from ? 0.42 * ramp(f, ME.from - 6, ME.from + 4) : f < TR.from ? 0.5 : f < HE.from ? mix(0.5, 0.1, ramp(f, TR.from + 26, TR.from + 36)) : mix(-0.45, 0.45, ramp(f, HELP_AT[0] + 8, HELP_AT[1] - 6, EASE.inOut)), pitch: look},
    LATIF: latif,
    CREATOR: f < 20 ? sit(20) : {...sit(20), pose: 'seatServe', from: 'table', k: reach(1, HELP_AT[1] - 8), turn: f < TR.from && f >= GO.from ? 0.5 : -0.5, more: {hold: {main: null}, poseFlip: true}},
  };
  // things in the air between the tray and the table
  const trayAt = {x: LATIF_X + 8, y: TB.floorY - 118 * TB.pxPerCm};
  const flying = ([['bottle', -15, <WaterBottle key="b" />], ['chai', 15, <CuttingChai key="c" frame={f} />], ['plate', -1, <ParathaPlate key="p" frame={f} />]] as const).map(([k, ox, node], i) => {
    const t = TRAY_LAND[i];
    if (f < t - FLY || f >= t) return null;
    const u = ramp(f, t - FLY, t, EASE.inOut);
    const [tx, ty] = SPOT[k];
    const x = mix(trayAt.x + ox * TB.pxPerCm, tx, u), y = mix(trayAt.y, ty, u) - 46 * Math.sin(u * Math.PI);
    return <g key={k} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${mix(TB.pxPerCm, TB.tableScaleAt(ty), u).toFixed(3)})`}>{node}</g>;
  });
  const items = (
    <g>
      <Laid f={f} n={nLaid} />
      {flying}
      {f >= HELP_AT[0] - 12 ? <><Shadow x={mix(SPOT.box[0] - 70, SPOT.box[0], boxK)} y={SPOT.box[1]} w={40} /><On x={mix(SPOT.box[0] - 70, SPOT.box[0], boxK)} y={SPOT.box[1]}><TissueBox frame={f} /></On></> : null}
      {f >= HELP_AT[1] - 14 ? <><Shadow x={mix(SPOT.bottle2[0] + 150, SPOT.bottle2[0], b2K)} y={SPOT.bottle2[1]} w={14} /><On x={mix(SPOT.bottle2[0] + 150, SPOT.bottle2[0], b2K)} y={SPOT.bottle2[1]}><WaterBottle /></On></> : null}
    </g>
  );
  const set = <Table9 f={f} acts={acts}>{items}</Table9>;
  if (f < ME.from) return <Focus s={mix(1, 1.06, ramp(f, 0, ME.from, lin))} px={560} py={1120}>{set}</Focus>;
  if (f < GD.from - 4) return <Focus s={mix(1.8, 1.96, ramp(f, ME.from, GD.from, lin))} px={708} py={1085} cy={960}>{set}</Focus>;
  if (f < GO.from) return <Focus s={mix(2.45, 2.55, ramp(f, GD.from, GO.from, lin))} px={PX + 10} py={1120} cy={1000}>{set}</Focus>;
  if (f < TR.from) return <Focus s={1.5} px={722} py={1100} cy={1000}>{set}</Focus>;
  if (f < HE.from) return <Focus s={mix(1.8, 1.94, ramp(f, TR.from, HE.from, lin))} px={700} py={1120} cy={960}>{set}</Focus>;
  if (f < FO.from) return <Focus s={1.4} px={672} py={1120} cy={1010}>{set}</Focus>;
  const MAN = w('concierge', 'p05_forty', 'MAN');
  // the cutaway: the two at the far end, and nothing in front of them
  const asked = ramp(f, w('concierge', 'p05_forty', 'ASKED') - 4, w('concierge', 'p05_forty', 'ASKED') + 6);
  const cam = ramp(f, w('concierge', 'p05_forty', 'FORTY') - 8, w('concierge', 'p05_forty', 'FORTY') + 4, EASE.inOut);
  if (f < RE.from) {
    const cut: Acts = {...acts, PLAN: {pose: f < MAN ? 'shrug' : 'crossed', from: 'crossed', k: f < MAN ? 0.85 * Math.min(asked, 1 - ramp(f, MAN - 12, MAN - 2)) : 1, turn: f < MAN ? mix(0.5, 0.1, ramp(f, FO.from, FO.from + 10)) + 0.5 * asked : 0.6 * (1 - cam), tilt: 4 * cam, pitch: 0.05}};
    if (f < MAN) return <Focus s={mix(2.0, 2.12, ramp(f, FO.from, MAN, lin))} px={232} py={1110} cy={990}><Table9 f={f} acts={cut}>{items}</Table9></Focus>;
    return <Focus s={mix(2.85, 3.1, ramp(f, MAN, RE.from, lin))} px={sx('PLAN')} py={1104} cy={925}><Table9 f={f} acts={cut}>{items}</Table9></Focus>;
  }
  return <Focus s={mix(1.5, 1.58, ramp(f, RE.from, RE.end, lin))} px={700} py={1110} cy={1000}><Table9 f={f} acts={acts}><Laid f={f} box bottle2 /></Table9></Focus>;
};

/* ================================================================== the yard */
/** px per cm for someone standing on the forecourt with his feet at frame y */
const ys = (y: number) => (2.4 + (y - 1252) * 0.0026) * 0.96;
type YP = Act & {who: Who9; x: number; y?: number; fo?: number; more?: More; hide?: boolean};
type YB = {who: Who9; x: number; y?: number; flip?: boolean};
const GY = 1506;
const Yard: React.FC<{f: number; people: YP[]; bikes?: YB[]; children?: React.ReactNode; under?: React.ReactNode}> = ({f, people, bikes = [], children, under}) => (
  <Dhaba frame={f}>
    {[...bikes].sort((p, q) => (p.y ?? 1430) - (q.y ?? 1430)).map((b) => <Parked key={b.who} who={b.who} f={f} x={b.x} y={b.y ?? 1430} s={ys(b.y ?? 1430) * 0.98} flip={b.flip} />)}
    {under}
    {[...people].filter((p) => !p.hide).sort((p, q) => (p.y ?? GY) - (q.y ?? GY)).map((p, i) => <Stander key={p.who} who={p.who} f={f + (p.fo ?? i * 7)} x={p.x} y={p.y ?? GY} s={ys(p.y ?? GY)} a={{tic: false, ...p}} more={p.more} />)}
    {children}
  </Dhaba>
);
/** a prop in the yard at ground point (x, y), sized for that depth */
const OnYard: React.FC<{x: number; y: number; s?: number; r?: number; children: React.ReactNode}> = ({x, y, s = 1, r = 0, children}) => <Place x={x} y={y} s={ys(y) * s} rot={r}>{children}</Place>;

/* ---------- 8. The breaking point ---------- */
const C8 = {ST: bt('breaking', 'struggle'), HA: bt('breaking', 'p06_hand'), IG: bt('breaking', 'ignored'), AG: bt('breaking', 'again'), TI: bt('breaking', 'y06_tissue'), RU: bt('breaking', 'rush'), TO: bt('breaking', 'trio'), TU: bt('breaking', 'turn'), RA: bt('breaking', 'p07_rant'), FR: bt('breaking', 'freeze')};
/** scene-local frames: the three lunge; she takes one; the luggage goes down; the beeped word starts and ends; the tissue lands */
export const LUNGE_AT = [C8.RU.from + 4, C8.RU.from + 8, C8.RU.from + 12];
export const TAKE_AT = C8.TO.from + 16;
export const BAGS_DOWN_AT = C8.TU.from + 16;
export const BEEP_AT = w('breaking', 'p07_rant', 'IDIOTS');
export const BEEP_END = w('breaking', 'p07_rant', 'FOR');
/** where everybody stands in the group shots; Plan's own shots slide the whole yard so that he is in the middle */
const G8 = {PLAN: 104, CREATOR: 318, CHAPRII: 478, PRIYA: 716, LATIF: 990};
export const BreakingScene: React.FC = () => {
  const f = useSF();
  const {HA, IG, AG, TI, RU, TO, TU, RA, FR} = C8;
  const NOB = w('breaking', 'p07_rant', 'NOBODY');
  const solo = f < IG.from || (f >= AG.from && f < TI.from - 6) || (f >= TU.from && f < NOB);
  const dx = solo ? 236 : 0;
  // the three: waiting for her at the door, then the lunge, then frozen for the rest of the scene
  const lunge = (i: number) => back((f - LUNGE_AT[i] + 4) / 13);
  const off = (i: number) => (f < RU.from ? 1 : 1 - lunge(i));
  const frozen = f >= TO.from;
  const eager = frozen ? 0 : 1;
  const took = f >= TAKE_AT;
  const toHer = (base: number, t: number) => mix(base, t, ramp(f, TI.from - 8, TI.from + 2));
  const three: YP[] = [
    {who: 'CREATOR', x: G8.CREATOR + dx - 64 * off(2), pose: f < RU.from ? 'checkScreen' : 'offerBoth', from: 'checkScreen', k: f < RU.from ? 1 : lunge(2), turn: f < RU.from ? toHer(0, 0.5) : 0.42, more: {hold: f >= RU.from ? {both: HOLD.tissueBox(frozen ? 0 : f, 1)} : undefined, energy: eager, breathe: !frozen}},
    {who: 'CHAPRII', x: G8.CHAPRII + dx - 70 * off(0), pose: f < RU.from ? 'straighten' : 'offer', from: 'straighten', k: f < RU.from ? 1 : lunge(0), turn: f < RU.from ? toHer(0.1, 0.6) : undefined, more: {hold: f >= RU.from && !took ? {main: HOLD.tissuePack()} : undefined, energy: eager, breathe: !frozen}},
    {who: 'LATIF', x: G8.LATIF + dx + 76 * off(1), pose: f < RU.from ? 'lookBusy' : 'offer', from: 'lookBusy', k: f < RU.from ? 1 : lunge(1), turn: f < RU.from ? toHer(0, -0.3) : undefined, more: {hold: f >= RU.from ? {main: HOLD.napkin(frozen ? 0 : f)} : undefined, poseFlip: f >= RU.from, energy: eager, breathe: !frozen}},
  ];
  // she comes out of the dhaba shaking the water off her gloves
  const inK = ramp(f, TI.from - 14, TI.from + 4, EASE.out);
  const py = mix(1330, GY, inK);
  const reachK = Math.min(ramp(f, TO.from + 4, TAKE_AT, EASE.out), 1 - 0.5 * ramp(f, TAKE_AT + 3, TAKE_AT + 15));
  const am = priyaAmused(f, RA.from + 60, -1, 200);
  const priya: YP = f < RU.from + 6
    ? {who: 'PRIYA', x: G8.PRIYA + dx, y: py, hide: f < TI.from - 14, pose: 'calmDown', from: 'idle', k: 0.85 * (1 - ramp(f, TI.end - 8, TI.end + 4)), turn: -0.2 * ramp(f, TI.from + 8, TI.from + 20), pitch: 0.3 * (1 - ramp(f, TI.from + 6, TI.from + 16)), more: {energy: 1}}
    : {who: 'PRIYA', x: G8.PRIYA + dx, pose: 'offer', from: 'idle', k: f < TO.from ? 0 : reachK, turn: f < TO.from ? 0 : mix(-0.4 * ramp(f, TO.from, TO.from + 8), am.headTurn, ramp(f, TU.from, TU.from + 10)), tilt: am.headTilt, more: {poseFlip: true, energy: 0, hold: took ? {main: HOLD.tissuePack()} : undefined, tic: false}};
  // the Classic rider and everything he owns
  const down = ramp(f, BAGS_DOWN_AT - 14, BAGS_DOWN_AT, EASE.inOut);
  const breath = bump(f, TU.from + 26, 34);
  const turnK = ramp(f, TU.from + 50, TU.from + 80, EASE.inOut);
  const rantPoint = ramp(f, w('breaking', 'p07_rant', 'YOU') - 6, w('breaking', 'p07_rant', 'YOU') + 2, EASE.out);
  const offered = ramp(f, w('breaking', 'p07_rant', 'OFFERED') - 4, w('breaking', 'p07_rant', 'OFFERED') + 6);
  const slip = f >= AG.from && f < TU.from ? 0.75 * bump(f, AG.from + 8, 40) : 0;
  let plan: YP;
  const px0 = G8.PLAN + dx;
  if (f < TU.from) plan = {who: 'PLAN', x: px0, pose: 'armful', turn: f < HA.from ? 0.1 : 0.72, pitch: -0.06, more: {hold: {both: {node: <LuggageArmful frame={f} wobble={1} slip={slip} />}}, energy: f >= AG.from ? 1.5 : 1}};
  else if (f < RA.from) plan = {who: 'PLAN', x: px0, pose: 'idle', from: 'armful', k: down, turn: 0.72 * (1 - turnK), tilt: 3 * turnK, pitch: 0.3 * bump(f, BAGS_DOWN_AT - 8, 30), more: {hold: {both: down < 0.5 ? {node: <LuggageArmful frame={f} wobble={0.4} />} : null}, shrug: 0.7 * breath, breathe: false, energy: 1 - down}};
  else if (f < NOB) plan = {who: 'PLAN', x: px0, pose: 'shrug', from: 'idle', k: Math.max(0.55 * ramp(f, RA.from, RA.from + 8), rantPoint) * (1 - 0.4 * ramp(f, NOB - 22, NOB - 8)), turn: 0.1 * Math.sin((f - RA.from) / 9), tilt: 3 - 6 * bump(f, BEEP_AT, 12), pitch: -0.1 * rantPoint, more: {shrug: 0.5 * bump(f, BEEP_AT - 4, 22)}};
  else if (f < FR.from) plan = {who: 'PLAN', x: px0, pose: 'shrug', from: 'handsOnHips', k: 0.4 + 0.6 * offered, turn: 0.55, tilt: 4};
  else plan = {who: 'PLAN', x: px0, pose: 'handsOnHips', from: 'shrug', k: ramp(f, FR.from + 6, FR.from + 20), turn: 0.55 * (1 - ramp(f, FR.from + 30, FR.from + 46, EASE.inOut)), tilt: 3, more: {breathe: false}};
  const shakeHead = f >= FR.from ? 0.22 * Math.sin((f - FR.from - 10) / 5) * ramp(f, FR.from + 10, FR.from + 16) * (1 - ramp(f, FR.from + 50, FR.from + 60)) : 0;
  const people: YP[] = [
    {who: 'CAPTAIN', x: 880 + dx, y: 1272, hide: solo, pose: 'chai', turn: f >= RA.from ? -0.5 + shakeHead : 0.3},
    plan, ...(solo ? [] : [...three, priya]),
  ];
  // the pile on the ground once he has put it down; the tissue that drifts down in the silence
  const pile = f >= TU.from && down >= 0.5 ? <OnYard x={px0 + 118} y={GY + 16}><LuggageArmful frame={0} wobble={0} /></OnYard> : null;
  const td = f - FR.from - 8;
  const tissue = f >= FR.from + 8 ? (() => {
    const u = Math.min(1, td / 62);
    const x = G8.CREATOR + 30 + 150 * u + 46 * Math.sin(td / 7) * (1 - u * 0.4), y = mix(GY - 128 * ys(GY), GY + 22, u * (0.6 + 0.4 * u)) - 10 * Math.abs(Math.cos(td / 7)) * (1 - u);
    return <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(u >= 1 ? 8 : 28 * Math.sin(td / 7 + 1)).toFixed(1)}) scale(${ys(GY)} ${(ys(GY) * (u >= 1 ? 0.45 : 1)).toFixed(3)})`}><Napkin state="square" /></g>;
  })() : null;
  const set = <Yard f={f} people={people} bikes={[{who: 'PLAN', x: -150 + dx, y: 1436}]} under={pile}>{tissue}</Yard>;
  if (f < IG.from) return <Focus s={mix(1.66, 1.78, ramp(f, 0, IG.from, lin))} px={px0 + 30} py={1110} cy={880}>{set}</Focus>;
  if (f < AG.from) return <Focus s={mix(1.17, 1.22, ramp(f, IG.from, AG.from, lin))} px={650} py={1130} cy={900}>{set}</Focus>;
  if (f < TI.from - 6) return <Focus s={mix(1.56, 1.62, ramp(f, AG.from, TI.from, lin))} px={px0 + 30} py={1130} cy={900}>{set}</Focus>;
  if (f < RU.from) return <Focus s={mix(2.05, 2.2, ramp(f, TI.from - 6, RU.from, lin))} px={G8.PRIYA} py={1090} cy={880}>{set}</Focus>;
  if (f < TO.from) return <Focus s={1.22} px={650} py={1130} cy={900}>{set}</Focus>;
  if (f < TU.from) return <Focus s={mix(1.42, 1.47, ramp(f, TO.from, TU.from, lin))} px={670} py={1100} cy={900}>{set}</Focus>;
  if (f < NOB) {
    const push = f < RA.from ? mix(1.5, 2.5, ramp(f, TU.from, RA.from - 6, EASE.inOut)) : mix(2.5, 2.72, ramp(f, RA.from, NOB, lin));
    const sh = shake(f, BEEP_AT, 16, 5, 3);
    const flash = f >= BEEP_AT && f < BEEP_END + 2 ? 1 - 0.5 * ramp(f, BEEP_END - 4, BEEP_END + 2) : 0;
    const hy = 880 + (GY - 134.5 * ys(GY) - mix(1120, 1085, ramp(f, TU.from, RA.from))) * push; // screen y of his chin bar
    return (
      <AbsoluteFill>
        <Cam x={sh.x} y={sh.y} r={sh.r * 0.5}><Focus s={push} px={px0} py={mix(1120, 1085, ramp(f, TU.from, RA.from))} cy={880}>{set}</Focus></Cam>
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
  if (f < FR.from) return <Focus s={mix(1.27, 1.32, ramp(f, NOB, FR.from, lin))} px={425} py={1150} cy={930}>{set}</Focus>;
  return <Focus s={mix(1.0, 1.05, ramp(f, FR.from, FR.end, lin))} px={540} py={1200} cy={1200}>{set}</Focus>;
};

/* ---------- 9. The plot twist ---------- */
const C9 = {TA: bt('twist', 'table'), RI: bt('twist', 'ring'), BF: bt('twist', 'y07_boyfriend'), SC: bt('twist', 'scratch'), R: bt('twist', 'r15'), L: bt('twist', 'latif'), K: bt('twist', 'creator'), GL: bt('twist', 'glass'), LO: bt('twist', 'looks'), CL: bt('twist', 'clap'), HO: bt('twist', 'hold')};
/** scene-local frames: the phone starts to ring; the music stops dead; the palms meet (one clap a second, four of them) */
export const RING_AT = C9.RI.from;
export const SCRATCH_AT = C9.SC.from;
export const CLAP_AT: number[] = [0, 1, 2, 3].map((n) => C9.CL.from + 20 + n * 30);
/** also for the sound: the cloth hits the table, the tray tips, the lens cap lands, the glass is set down */
export const CLOTH_AT = C9.R.from + 20;
export const TRAY_TIP_AT = C9.L.from + 6;
export const CAP_AT = C9.K.from + 24;
export const GLASS_AT = C9.GL.from + 16;
/** the call screen: 4 words to read = 0.5 s + 4 × 0.33 s, about 55 frames */
const CALL_FROM = C9.RI.from + 3, CALL_TO = C9.BF.from + 19;
/** her phone lying on the table: lit and buzzing while it rings */
const PhoneOnTable: React.FC<{f: number; on: boolean}> = ({f, on}) => (
  <g transform={`translate(${PX + 6 + (on ? 1.6 * Math.sin(f * 2.4) : 0)} 1340) scale(0.9) rotate(${on ? 1.2 * Math.sin(f * 2.1) - 8 : -8})`}>
    <ellipse cx={0} cy={6} rx={50} ry={22} fill="#2A1A10" opacity={0.3} />
    <path d="M -34 -22 L 40 -22 L 48 22 L -44 22 Z" fill="#17181C" stroke="#0B0B0C" strokeWidth={3} strokeLinejoin="round" />
    <path d="M -30 -18 L 37 -18 L 43 18 L -39 18 Z" fill={on ? '#2B2B33' : '#101012'} />
    {on ? <><circle cx={2} cy={-2} r={9} fill={COLORS.red} /><path d="M -62 -14 q -8 12 0 26 M 68 -14 q 8 12 0 26" fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(f * 1.3)} /></> : null}
  </g>
);
export const TwistScene: React.FC = () => {
  const f = useSF();
  const {RI, BF, SC, R, L, K, GL, LO, CL} = C9;
  if (f >= CALL_FROM && f < CALL_TO) return <CallScreen f={f - CALL_FROM} />;
  const cut = f >= SC.from;
  const stop = (t: number) => Math.min(f, t); // a body that stops moving at frame t
  // the three: still at it, then the call
  const snap = ramp(f, SC.from, SC.from + 3, EASE.out);
  const clothFall = ramp(f, R.from + 8, CLOTH_AT, EASE.in);
  const tip = ramp(f, TRAY_TIP_AT, TRAY_TIP_AT + 16, EASE.inOut);
  const lower = ramp(f, K.from + 6, K.from + 22, EASE.inOut);
  // after the looks: eyes on their own props
  const lk = (a: number, b: number) => ramp(f, LO.from + a, LO.from + b, EASE.inOut);
  const downK = lk(48, 60);
  const sideR15 = f >= LO.from ? mix(0.6, 0.55, lk(4, 12)) * (1 - downK) : 0.6 * (1 - ramp(f, R.from + 18, R.from + 30));
  const sideLatif = f >= LO.from ? mix(mix(-0.5, 0.6, lk(14, 24)), -0.55, lk(30, 40)) * (1 - downK) : -0.5;
  const sideCreator = f >= LO.from ? mix(0, -0.6, lk(20, 30)) * (1 - downK) : -0.5 * (1 - ramp(f, K.from + 20, K.from + 34));
  const chaprii: SA = !cut
    ? {pose: 'offer', turn: 0.2, more: {hold: {main: HOLD.cloth()}, energy: 0.6}}
    : f >= CL.from - 6 ? {pose: 'table', pitch: 0.55, turn: 0.1, more: {breathe: false, energy: 0}} : {pose: 'seatFreeze', from: 'offer', k: snap, turn: sideR15, pitch: 0.5 * downK, more: {hold: {main: clothFall <= 0 ? HOLD.cloth() : null}, energy: 0, breathe: false}};
  const latif: SA = {stand: true, x: LATIF_X + 46, pose: 'carryTray', turn: cut ? sideLatif : -0.45, pitch: (cut ? 0.1 : 0.16) + 0.5 * downK, more: {energy: 0, breathe: !cut, hold: {both: {...trayOf(stop(SC.from), 0, 3.6 * tip), r: -13 * tip, dy: 1.6 * tip}}}};
  const creator: SA = !cut
    ? {pose: 'checkScreen', turn: -0.35}
    : {pose: 'table', from: 'checkScreen', k: f < K.from ? 0 : lower, turn: sideCreator, pitch: 0.45 * downK, more: {breathe: false, energy: 0}};
  // the Classic rider: sips, sets the glass down, and claps
  const setDown = ramp(f, GL.from + 4, GLASS_AT, EASE.inOut);
  const glassDown = f >= GLASS_AT;
  const plan: SA = f < GL.from
    ? {pose: 'seatSip', turn: 0.3, fo: 8}
    : f < LO.from
      ? {pose: 'seatServe', from: 'seatSip', k: setDown, turn: 0.3 + 0.1 * setDown, fo: -GL.from + 8, more: {energy: 0, hold: glassDown ? {main: null} : undefined, breathe: false}}
      : f < CL.from - 6
        ? {pose: 'table', turn: mix(0.4, 0.2, ramp(f, LO.from + 50, LO.from + 66, EASE.inOut)), more: {breathe: false}}
        : {pose: 'seatSlowClap', from: 'table', k: ramp(f, CL.from - 6, CL.from + 6, EASE.inOut), turn: 0.2 * (1 - ramp(f, CL.from - 6, CL.from + 4)), tilt: 0, fo: 0, more: {clap: {at: CLAP_AT[0]}, breathe: false, energy: 1, frame: stop(CLAP_AT[3] + 16)}};
  const answer = ramp(f, CALL_TO - 4, CALL_TO + 6, EASE.out);
  const one = ramp(f, w('twist', 'y07_boyfriend', 'ONE') - 4, w('twist', 'y07_boyfriend', 'ONE') + 6);
  const priya: SA = f < CALL_TO - 4
    ? {pose: 'table', pitch: f >= RI.from - 6 ? 0.4 * ramp(f, RI.from - 6, RI.from + 2) : 0.05, turn: 0.1}
    : {pose: 'phone', from: 'table', k: answer, turn: mix(0.1, 0.32, one) * (cut ? 1 : 1), tilt: 3 * one, pitch: -0.1 * one, more: {energy: 0.3}};
  const acts: Acts = {
    CAPTAIN: {pose: 'chai', turn: 0.2, more: {energy: cut ? 0 : 1}},
    PLAN: plan, CHAPRII: chaprii, PRIYA: priya, LATIF: latif, CREATOR: creator,
  };
  // loose things: the cloth, the lens cap, his glass, her phone
  const cx = sx('CHAPRII');
  const cloth = cut && clothFall > 0 ? (() => {
    const y = mix(1168, 1262, clothFall), sq = f >= CLOTH_AT ? 0.55 : 1;
    return <g transform={`translate(${cx + 96 - 14 * clothFall} ${y.toFixed(1)}) rotate(${(24 * clothFall * (1 - clothFall) * 4 * 0.3).toFixed(1)}) scale(${TB.pxPerCm} ${(TB.pxPerCm * sq).toFixed(2)})`}><CleaningCloth state={f >= CLOTH_AT ? 'wiping' : 'folded'} /></g>;
  })() : null;
  const kx = sx('CREATOR');
  const capT = f - (K.from + 12);
  const cap = f >= K.from + 12 ? (() => {
    const fall = Math.min(1, capT / (CAP_AT - K.from - 12));
    const after = Math.max(0, f - CAP_AT);
    const roll = 70 * (1 - Math.exp(-after / 9));
    const hop = after > 0 && after < 10 ? 14 * Math.sin((after / 10) * Math.PI) : 0;
    const x = kx - 46 - roll, y = mix(1190, 1288, fall * fall) - hop;
    return <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}><ellipse cx={0} cy={5} rx={13} ry={4} fill="#2A1A10" opacity={0.3 * fall} /><ellipse cx={0} cy={0} rx={12} ry={after > 16 ? 4.6 : 12 - 7 * Math.abs(Math.sin(capT / 2.2))} fill="#1B1C20" stroke="#0B0B0C" strokeWidth={2.4} /><ellipse cx={0} cy={0} rx={6.5} ry={after > 16 ? 2.4 : 6.5 - 3.6 * Math.abs(Math.sin(capT / 2.2))} fill="none" stroke="#4A4D55" strokeWidth={1.6} /></g>;
  })() : null;
  const camOnTable = cut && f >= K.from && lower > 0.9 ? <g transform={`translate(${kx + 4} 1270) scale(${TB.tableScaleAt(1270)})`}><CameraSide lens="zoom" anchor="base" shadow /></g> : null;
  const pGlass = <><Shadow x={sx('PLAN') + 74} y={1272} w={11} /><On x={sx('PLAN') + 74} y={1272}><CuttingChai frame={f} steam={false} level={0.5} /></On></>;
  const items = (
    <g>
      <Laid f={f} box bottle2 chai2 steam={!cut} />
      {f < CALL_FROM ? <PhoneOnTable f={f} on={f >= RI.from - 1} /> : null}
      {cloth}{camOnTable}{cap}
      {glassDown ? pGlass : null}
    </g>
  );
  const set = (dx = 0) => <Table9 f={f} acts={acts} dx={dx}>{items}</Table9>;
  if (f < CALL_FROM) return <Focus s={mix(1.14, 1.3, ramp(f, 0, CALL_FROM, lin))} px={620} py={1150} cy={940}>{set()}</Focus>;
  if (f < R.from) return <Focus s={mix(1.86, 2.0, ramp(f, CALL_TO, R.from, lin))} px={PX + 4} py={1100}>{set()}</Focus>;
  if (f < L.from) return <Focus s={mix(2.7, 2.8, ramp(f, R.from, L.from, lin))} px={cx + 22} py={1130} cy={980}>{set()}</Focus>;
  if (f < K.from) return <Focus s={mix(2.2, 2.3, ramp(f, L.from, K.from, lin))} px={LATIF_X + 46} py={1075} cy={940}>{set()}</Focus>;
  if (f < GL.from) return <Focus s={mix(2.6, 2.7, ramp(f, K.from, GL.from, lin))} px={kx - 190} py={1130} cy={980}>{set(-170)}</Focus>;
  if (f < LO.from) return <Focus s={mix(2.6, 2.7, ramp(f, GL.from, LO.from, lin))} px={sx('PLAN') + 26} py={1130} cy={980}>{set()}</Focus>;
  if (f < CL.from - 6) return <Focus s={mix(1.5, 1.56, ramp(f, LO.from, CL.from, lin))} px={720} py={1100}>{set()}</Focus>;
  return <Focus s={mix(2.45, 2.78, ramp(f, CL.from - 6, C9.HO.end, lin))} px={sx('PLAN')} py={1112} cy={1010}>{set()}</Focus>;
};

/* ---------- 10. Customer support unavailable ---------- */
const C10 = {PA: bt('support', 'packup'), BP: bt('support', 'y08_backpack'), SI: bt('support', 'silence'), R: bt('support', 'r15'), L: bt('support', 'latif'), K: bt('support', 'creator'), SN: bt('support', 'scan'), HE: bt('support', 'heads'), HO: bt('support', 'hold'), BL: bt('support', 'black'), LG: bt('support', 'logo')};
/** the outro starts on its logo page: its first page (two closing lines) is skipped */
const OUTRO_SKIP = OUTRO.PAGE1_OUT;
/** scene-local frames: she swings the pack on; the cut to black; the logo lands (the R4GE sting); LINK IN BIO (the tick) */
export const PACK_ON_AT = C10.SN.from + 44;
export const BLACK_AT = C10.BL.from;
export const LOGO_AT = C10.LG.from + OUTRO.LOGO - 3 - OUTRO_SKIP;
export const LINK_AT = C10.LG.from + OUTRO.LINK - OUTRO_SKIP;
const packItem = {node: <HydrationPack view="face" straps hose="none" />, grip: 'fist' as const, dy: 21, s: 1};
const G10 = {CHAPRII: 164, LATIF: 300, PRIYA: 610, CREATOR: 962};
export const SupportScene: React.FC = () => {
  const f = useSF();
  const {BP, R, L, K, SN, HE, HO, BL, LG} = C10;
  if (f >= LG.from) return <SeriesOutro f={f - LG.from + OUTRO_SKIP} lines={['', '']} />;
  if (f >= BL.from) return <AbsoluteFill style={{background: '#000000'}} />;
  const CUT1 = w('support', 'y08_backpack', 'COULD');
  const out = ramp(f, w('support', 'y08_backpack', 'MY') - 6, w('support', 'y08_backpack', 'BACKPACK') + 2, EASE.out);
  // she looks at one, the next, the third; shrugs; swings it on herself
  const s1 = ramp(f, SN.from + 2, SN.from + 9, EASE.inOut), s2 = ramp(f, SN.from + 14, SN.from + 23, EASE.inOut), s3 = ramp(f, SN.from + 26, SN.from + 32, EASE.inOut);
  const scanTurn = f < SN.from ? 0.25 * Math.sin((f - BP.from) / 16) * ramp(f, BP.from, BP.from + 10) : mix(mix(-0.6 * s1, 0.6, s2), 0, s3);
  const shrug = bump(f, SN.from + 30, 14);
  const on = ramp(f, PACK_ON_AT - 9, PACK_ON_AT, EASE.inOut);
  const wearing = f >= PACK_ON_AT - 4;
  const priya: YP = {who: 'PRIYA', x: G10.PRIYA, pose: f >= PACK_ON_AT + 8 ? 'handsOnHips' : 'offer', from: 'idle', k: f >= PACK_ON_AT + 8 ? ramp(f, PACK_ON_AT + 8, PACK_ON_AT + 18) : f < SN.from ? 0.62 + 0.38 * out : 1 - on, turn: scanTurn + 0.5 * bump(f, PACK_ON_AT - 9, 14), tilt: 2 * shrug, more: {hold: wearing ? undefined : {main: packItem}, extras: wearing, shrug: 0.7 * shrug, energy: 0}};
  // the three, suddenly busy. In the wide shots they are already drifting off; each close shot is its own set-up
  const busy = f >= BP.end - 6;
  const walkOff = f >= K.from ? (f - K.from) * 2.4 : 0;
  const three: YP[] = [
    {who: 'CHAPRII', x: G10.CHAPRII, pose: busy ? 'inspectBike' : 'idle', from: 'idle', k: ramp(f, BP.end - 6, BP.end + 6), turn: busy ? undefined : 0.4, more: {poseFlip: true}},
    {who: 'LATIF', x: G10.LATIF, pose: busy ? 'lookBusy' : 'idle', from: 'idle', k: ramp(f, BP.end - 2, BP.end + 10), turn: busy ? undefined : 0.3},
    {who: 'CREATOR', x: G10.CREATOR + (f >= HO.from ? 150 : 0), pose: busy ? 'tripodCarry' : 'checkScreen', from: 'checkScreen', k: ramp(f, BP.end, BP.end + 12), turn: busy ? 0.5 : -0.3},
  ];
  const wideBikes: YB[] = [{who: 'CHAPRII', x: -230, y: 1436}, {who: 'PRIYA', x: 440, y: 1436}, {who: 'LATIF', x: 60, y: 1340}, {who: 'CREATOR', x: 700, y: 1340}];
  const wide = <Yard f={f} people={[...three, priya]} bikes={wideBikes} />;
  if (f < CUT1) return <Focus s={mix(1.08, 1.14, ramp(f, 0, CUT1, lin))} px={540} py={1230} cy={1130}>{wide}</Focus>;
  if (f < R.from) return <Focus s={mix(1.9, 2.1, ramp(f, CUT1, R.from, lin))} px={G10.PRIYA + 16} py={1100} cy={880}>{wide}</Focus>;
  if (f < L.from) {
    const l = f - R.from;
    return <Focus s={mix(1.9, 2.0, ramp(l, 0, R.len, lin))} px={560} py={1130} cy={880}><Yard f={f} bikes={[{who: 'CHAPRII', x: 300, y: 1436}]} people={[{who: 'CHAPRII', x: 512, pose: 'inspectBike', turn: undefined, fo: 0}]} /></Focus>;
  }
  if (f < K.from) return <Focus s={mix(2.0, 2.1, ramp(f, L.from, K.from, lin))} px={540} py={1110} cy={880}><Yard f={f} bikes={[{who: 'LATIF', x: 420, y: 1436}]} people={[{who: 'LATIF', x: 500, pose: 'lookBusy', fo: 0}]} /></Focus>;
  if (f < SN.from) return <Focus s={1.7} px={560} py={1120} cy={880}><Yard f={f} bikes={[{who: 'CREATOR', x: 40, y: 1436}]} people={[{who: 'CREATOR', x: 470 + walkOff, y: GY + 10, pose: 'tripodCarry', turn: 0.55, fo: 0, more: {energy: 1}}]} /></Focus>;
  if (f < HE.from) return <Focus s={mix(2.0, 2.08, ramp(f, SN.from, HE.from, lin))} px={G10.PRIYA + 16} py={1100} cy={880}>{wide}</Focus>;
  if (f < HO.from) {
    const a = ramp(f, HE.from + 4, HE.from + 14, EASE.inOut), b = ramp(f, HE.from + 30, HE.from + 42, EASE.inOut);
    const shake2 = 0.16 * Math.sin((f - HE.from - 16) / 3.4) * ramp(f, HE.from + 16, HE.from + 20) * (1 - ramp(f, HE.from + 32, HE.from + 38));
    return (
      <Focus s={mix(2.0, 2.08, ramp(f, HE.from, HO.from, lin))} px={540} py={1110} cy={880}>
        <Yard f={f} bikes={[{who: 'CAPTAIN', x: -60, y: 1436}, {who: 'PLAN', x: 560, y: 1436}]} people={[{who: 'CAPTAIN', x: 420, pose: 'crossed', turn: 0.7 * a * (1 - b) + shake2, fo: 0}, {who: 'PLAN', x: 660, pose: 'chai', turn: -0.7 * a * (1 - b), tilt: -3 * b, fo: 4}]} />
      </Focus>
    );
  }
  void BL;
  return <Focus s={mix(1.1, 1.18, ramp(f, HO.from, HO.end, lin))} px={540} py={1230} cy={1130}>{wide}</Focus>;
};
