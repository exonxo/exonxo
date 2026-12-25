import React from 'react';
import {AbsoluteFill} from 'remotion';
import {RiderFront} from '../../../components/characters';
import {C4, Pill, faceWidth, pk} from '../../../components/edu4/kit';
import {OUTRO, SeriesOutro} from '../../../components/hud/series';
import {frontAnchors, skelOf} from '../../../components/characters/v3/build';
import {MotoRider} from '../../../components/moto';
import {EASE, ramp} from '../../../lib/anim';
import {GARAGE, GarageSet} from '../kit/GarageSet';
import {LoadedHunter} from '../kit/luggage';
import {ChecklistPage} from '../kit/prep/Checklist';
import {ArmourMarks, GearBench, GearLens, GearRing} from '../kit/prep/GearLabels';
import {LoadView, Mark} from '../kit/prep/LoadView';
import {PackLayout} from '../kit/prep/PackLayout';
import {OverloadPile} from '../kit/prep/Pile';
import {AcheMark, PhoneCallout, ROUTE_CARD, RouteCard, RoutePhone} from '../kit/prep/RouteCard';
import {Cam, Focus, FrameSvg, LOOK10, Place, Stander, bt, mix, useSF, w, type Act} from './common';

/**
 * Scenes 3 to 5 (packing, gear, the plan) and scene 11 (the screenshot checklist, then the logo page).
 * Every reveal hangs on a beat or a spoken word of the locked timeline (bt, w): no frame number is typed in here.
 */
type RF = React.ComponentProps<typeof RiderFront>;
const GS = GARAGE.pxPerCm, GY = GARAGE.floorY;
const c01 = (v: number) => Math.max(0, Math.min(1, v));
/** a value track: at each key [t, v, d] the value eases to v over d frames (default 8) */
const tr = (f: number, keys: [number, number, number?][]): number => {
  let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) v = mix(v, keys[i][1], ramp(f, keys[i][0], keys[i][0] + (keys[i][2] ?? 8), EASE.inOut));
  return v;
};
/** arm keys: from frame `t` the arms go to `pose` over `d` frames, starting from the pose before */
type AK = {t: number; pose: NonNullable<Act['pose']>; d?: number; flip?: boolean};
const arms = (f: number, keys: AK[]): {a: Act; more: Partial<RF>} => {
  let i = 0;
  while (i + 1 < keys.length && f >= keys[i + 1].t) i++;
  const c = keys[i], d = c.d ?? 10;
  const u = i === 0 ? 1 : c01((f - c.t) / d);
  return {a: {pose: c.pose, from: i ? keys[i - 1].pose : undefined, k: EASE.inOut(u), tic: false}, more: {poseFlip: c.flip}};
};

/* ================================================================== 3. What should you actually pack? ================================================================== */
const PB = (b: string) => bt('pack', b);
/** rear axle of the Hunter at its mark in the garage, and where the two of them stand */
const BIKE_X = 250, NEWBIE_CM = 47, CLASSIC_AT = {x: 905, y: GY + 34};
/** the three jumps of the unpacking, the cut to the floor, the cut to the drawing board (local frames) */
const JUMPS = [1, 6, 11].map((d) => PB('unpack').from + d);
const CUT_FLOOR = PB('unpack').end - 2;
const CUT_BOARD = w('pack', 'c09_pack', 'HEAVY') - 5;
const ROW_AT = [-4, 3, 9].map((d) => CUT_FLOOR + d);
const PW = (p: string) => w('pack', 'c09_pack', p);
const CHIP_AT = PW('BALANCED') + 14;
const LIMIT = {t: 'CHECK YOUR LOAD LIMIT', size: 40};
const LIMIT_W = faceWidth(LIMIT.t, 'label', LIMIT.size) + LIMIT.size * 1.1;

/** the garage with the overloaded Hunter and the two riders: one continuous shot from the roll-in to the last jump */
const PileShot: React.FC<{f: number}> = ({f}) => {
  const OV = PB('overload'), P6 = PB('p06_shift'), UN = PB('unpack');
  const SHIFT = w('pack', 'p06_shift', 'SHIFT'), HAI = w('pack', 'p06_shift', 'HAI?');
  // he pushes it in: a heavy bike that slows to a stop
  const STOP = OV.from + 34;
  const u = c01((f - OV.from) / (STOP - OV.from)), go = 1 - (1 - u) ** 2.2;
  const x = mix(BIKE_X - 620, BIKE_X, go), dist = (x - (BIKE_X - 620)) / GS;
  const moving = u < 1 ? Math.min(1, u * 6, (1 - u) * 5) : 0;
  const stepPh = dist / 34, lift = Math.abs(Math.sin(stepPh * Math.PI)), side = Math.sin(stepPh * Math.PI) >= 0 ? 1 : -1;
  // the pile rocks when the bike stops, and jolts at each jump
  const ts = f - STOP + 2;
  const jolt = JUMPS.reduce((a, j) => a + (f >= j ? 2.6 * Math.exp(-(f - j) / 3.4) * Math.cos((f - j) * 1.1) : 0), 0);
  const wob = (ts >= 0 ? 5.5 * Math.exp(-ts / 11) * Math.cos(ts * 0.5) : 0) + moving * 1.3 * Math.sin(stepPh * Math.PI * 2) + jolt;
  const gone = JUMPS.map((j) => c01((f - j) / 7)) as [number, number, number];
  // Newbie, behind the bike: hands on the bar and the pile, then proud of it, then not
  const LOOK = HAI - 16;
  const holdK = 1 - ramp(f, STOP + 2, STOP + 10, EASE.inOut);
  const na = arms(f, [{t: 0, pose: 'idle'}, {t: STOP + 3, pose: 'handsOnHips', d: 9}, {t: LOOK, pose: 'idle', d: 10}]);
  // each jump is a pull: both hands go to the pile, he leans in, then throws it clear
  const yank = JUMPS.reduce((a, j) => Math.max(a, f >= j - 4 && f < j + 4 ? Math.sin(c01((f - j + 4) / 8) * Math.PI) : 0), 0);
  const grab = ramp(f, UN.from - 4, UN.from + 1, EASE.inOut);
  const top = mix(-150, -104, c01((f - JUMPS[0]) / (JUMPS[2] - JUMPS[0])));
  const newbie = (
    <Stander who="HUNTER" f={f} x={x + NEWBIE_CM * GS} y={GY - 8 - moving * lift * 5} s={GS}
      a={{...na.a, turn: tr(f, [[0, 0.8], [STOP + 4, 0.55, 8], [LOOK, -0.8, 7]]), pitch: tr(f, [[0, 0.1], [STOP + 4, -0.1], [LOOK, -0.3, 7], [LOOK + 12, 0.2, 8], [UN.from - 2, -0.1, 4]]), tilt: tr(f, [[0, 0], [STOP + 6, 5], [LOOK, -4, 7], [UN.from, 0, 4]]),
        emote: f < LOOK ? {kind: 'sparkle', at: STOP + 6, dur: 34} : {kind: 'sweat', at: LOOK + 5, dur: 30, side: 1}}}
      more={{...na.more, sway: {hip: moving * side * 2.4 * lift - grab * 3, lean: moving * side * 1.6 * lift - grab * 5 + yank * 7, crouch: moving * 1.2 * (1 - lift) + yank * 2},
        reach: {b: f < LOOK ? {to: [91 - NEWBIE_CM, -104], k: holdK, hand: 'fist'} : {to: [-16 + yank * 10, top + 26 + yank * 8], k: grab, hand: 'flat'}, a: f < LOOK ? {to: [-22, -112], k: holdK, hand: 'flat'} : {to: [-34 + yank * 12, top + yank * 10], k: grab, hand: 'flat'}}}} />
  );
  // the Classic rider: watches it come, looks it up and down, then at the boy
  const pa = arms(f, [{t: 0, pose: 'crossed'}, {t: SHIFT - 12, pose: 'shrug', d: 10}, {t: HAI + 5, pose: 'crossed', d: 10}]);
  const plan = (
    <Stander who="PLAN" f={f + 9} x={CLASSIC_AT.x} y={CLASSIC_AT.y} s={GS}
      a={{...pa.a, turn: tr(f, [[0, -0.95], [STOP, -0.8, 10], [P6.from + 40, -0.9, 10], [SHIFT - 8, -0.55, 8], [UN.from, -0.8, 6]]),
        pitch: tr(f, [[0, 0.1], [STOP + 2, -0.42, 12], [P6.from + 26, 0.3, 16], [SHIFT - 8, 0, 8]]), tilt: tr(f, [[0, 0], [STOP + 8, -5, 10], [SHIFT - 8, 5, 8], [UN.from, 0, 6]]),
        emote: f < UN.from ? {kind: 'dots', at: STOP + 6, dur: 30, side: -1} : undefined}}
      more={pa.more} />
  );
  return (
    <Focus s={mix(1, 1.035, ramp(f, 0, CUT_FLOOR, (v) => v))} px={540} py={900} cy={900}>
      <GarageSet f={f}>
        <FrameSvg>
          {newbie}
          <Place x={x} y={GY} s={GS}><MotoRider variant="hunter350" look={null} frame={dist / 5.56} speed={6} headlight={false} /><OverloadPile f={f} wob={wob} gone={gone} /></Place>
          {plan}
        </FrameSvg>
      </GarageSet>
    </Focus>
  );
};

/** the last shot: the packed bike, a tug on the strap, nothing moves */
const TugShot: React.FC<{f: number}> = ({f}) => {
  const PK = PB('packed');
  const tug = [PK.from + 4, PK.from + 11].reduce((a, t) => a + (f >= t && f < t + 6 ? Math.sin(((f - t) / 6) * Math.PI) : 0), 0);
  const on = ramp(f, PK.from, PK.from + 4, EASE.out);
  const BX = 342, NX = 166, NY = GY + 26;
  // the grab handle of the tail bag, in his own centimetres
  const hx = (BX + 1 * GS - NX) / GS, hy = -114 + (GY - NY) / GS;
  return (
    <Focus s={1.1} px={0} py={GY} cx={0} cy={1290}>
      <GarageSet f={f}>
        <FrameSvg>
          <Place x={BX} y={GY} s={GS}><LoadedHunter look={null} frame={0} speed={0} headlight={false} /></Place>
          <Stander who="HUNTER" f={f} x={NX} y={NY} s={GS} a={{pose: 'idle', turn: 0.75, pitch: 0.2, tilt: 3, tic: false}}
            more={{sway: {lean: 3 - tug * 2.2, hip: -tug * 1.2}, reach: {b: {to: [hx - tug * 2.4, hy - tug * 1.6], k: 0.6 + 0.4 * on, hand: 'fist', z: 2}}}} />
          <Mark x={BX + 25 * GS} y={GY - 119 * GS} k={ramp(f, PK.from + 15, PK.from + 20)} ok r={30} />
        </FrameSvg>
      </GarageSet>
    </Focus>
  );
};

export const PackScene: React.FC = () => {
  const f = useSF();
  const PK = PB('packed');
  const chip = <FrameSvg><Pill x={72 + LIMIT_W / 2} y={312} t={LIMIT.t} size={LIMIT.size} bg={C4.ink} k={pk(f, CHIP_AT, 8)} rc="pk-limit" /></FrameSvg>;
  if (f < CUT_FLOOR) return <PileShot f={f} />;
  if (f < CUT_BOARD) {
    const rows = ROW_AT.map((t) => ramp(f, t, t + 11, (v) => v)) as [number, number, number];
    return <Cam s={mix(1, 1.025, ramp(f, CUT_FLOOR, CUT_BOARD, (v) => v))} fx={540} fy={780}><PackLayout rows={rows} /></Cam>;
  }
  if (f < PK.from) {
    const k = {
      tail: ramp(f, PW('HEAVY') + 4, PW('LOW') + 8, (v) => v), bags: ramp(f, PW('CLOSE') - 4, PW('CLOSE') + 14, (v) => v),
      rear: ramp(f, PW('BALANCED') - 8, PW('BALANCED') + 1, (v) => v), level: ramp(f, PW('BALANCED') + 2, PW('BALANCED') + 15, EASE.inOut),
      loose: ramp(f, PW('STRAPS') - 4, PW('STRAPS') + 5, EASE.in) * (1 - ramp(f, PW('CLEAR') + 6, PW('CHAIN') - 4, EASE.inOut)),
      strapBad: ramp(f, PW('STRAPS') + 4, PW('STRAPS') + 10, (v) => v), strapOk: ramp(f, PW('CHAIN') - 3, PW('CHAIN') + 5, (v) => v),
    };
    return <AbsoluteFill><LoadView f={f} k={k} />{chip}</AbsoluteFill>;
  }
  return <AbsoluteFill><TugShot f={f} />{chip}</AbsoluteFill>;
};
/** sounds of scene 3, local frames */
const CUES_PACK = [
  {at: PB('overload').from + 2, kind: 'roll'}, {at: PB('overload').from + 34, kind: 'thud'},
  ...JUMPS.map((at) => ({at, kind: 'whoosh'})), ...ROW_AT.map((at) => ({at: at + 6, kind: 'thud'})),
  {at: PW('HEAVY') + 4, kind: 'whoosh'}, {at: PW('LOW') + 7, kind: 'buckle'}, {at: PW('CLOSE') + 12, kind: 'strap'}, {at: PW('BALANCED') + 13, kind: 'tick'},
  {at: PW('STRAPS') - 2, kind: 'strap'}, {at: PW('CLEAR') + 8, kind: 'zip'}, {at: PW('CHAIN') + 1, kind: 'tick'},
  {at: PB('packed').from + 5, kind: 'strap'}, {at: PB('packed').from + 12, kind: 'strap'}, {at: PB('packed').from + 17, kind: 'tick'},
];

/* ================================================================== 4. Dress for the journey ================================================================== */
const GW = (p: string) => w('gear', 'c10_gear', p);
/** the camera on the garage (he stands at garage x `gx`, on screen at x `x` with his feet at `floor`), and his own measures in cm */
const GEAR = {s: 1.2, gx: 330, x: 240, floor: 1250, lensX: 512, lensY: [346, 524, 702, 880]} as const;
const NB = frontAnchors(LOOK10.HUNTER), NSK = skelOf(LOOK10.HUNTER);
const onNewbie = (cx: number, cy: number): [number, number] => [GEAR.x + cx * GS * GEAR.s, GEAR.floor + cy * GS * GEAR.s];
/**
 * When each close-up leaves the rider (local frames): helmet, armour, gloves, boots; the strap click; the layers landing.
 * A close-up takes ten frames to become a full label, so the last three start ten frames before their word: each label is
 * complete as its word is spoken, which also gives the last one (four words) the longest hold the beat allows.
 */
const LEAD = 10;
const GEAR_AT = {helmet: GW('CERTIFIED') - 8, strap: GW('FASTENED') + 8, armour: GW('ARMOUR') - LEAD, gloves: GW('GLOVES') - LEAD, boots: GW('BOOTS') - LEAD, rain: bt('gear', 'suited').from + 1, warm: bt('gear', 'suited').from + 6};

export const GearScene: React.FC = () => {
  const f = useSF();
  const KIT = bt('gear', 'kit'), SU = bt('gear', 'suited');
  const STRAP = GW('STRAP'), FAST = GW('FASTENED'), ARM = GW('ARMOUR'), GLV = GW('GLOVES'), BOOTS = GW('BOOTS'), OVER = GW('OVER'), ANKLE = GW('ANKLE');
  const lin = (a: number, b: number) => ramp(f, a, b, (v) => v);
  // he tugs his jacket straight, fastens the chin strap, looks at his gloves, then at his boots, then at what lands on the bench
  const ga = arms(f, [{t: 0, pose: 'straighten'}, {t: KIT.from + 4, pose: 'idle', d: 9}]);
  const chin = ramp(f, STRAP - 7, STRAP, EASE.inOut) * (1 - ramp(f, FAST + 13, FAST + 23, EASE.inOut));
  const marks = [0, 2, 4, 6, 8].map((d) => lin(ARM - 8 + d, ARM - 1 + d)) as [number, number, number, number, number];
  const lens = (i: number, at: number) => ({x: GEAR.lensX, y: GEAR.lensY[i], k: lin(at, at + LEAD)});
  // a label's line comes in as the card slides out of its close-up: all of it is there ten frames after the close-up leaves him
  const line = (at: number, d = 0) => lin(at + LEAD - 5 + d, at + LEAD + d);
  return (
    <AbsoluteFill>
      <Focus s={GEAR.s} px={GEAR.gx} py={GY} cx={GEAR.x} cy={GEAR.floor}>
        <GarageSet f={f}>
          <FrameSvg>
            <Stander who="HUNTER" f={f} x={GEAR.gx} y={GY} s={GS}
              a={{...ga.a, turn: tr(f, [[0, 0.3], [KIT.end - 2, 0, 8], [SU.from - 1, 0.75, 6]]),
                pitch: tr(f, [[0, 0.3], [KIT.end - 2, 0, 8], [STRAP - 6, -0.2, 6], [FAST + 14, 0, 8], [GLV - 9, 0.32, 6], [GLV + 7, 0, 5], [BOOTS - 9, 0.5, 7], [ANKLE + 4, 0.1, 8]]), tilt: tr(f, [[0, 0], [STRAP - 6, 4, 6], [FAST + 14, 0, 8], [SU.from - 1, 5, 6]])}}
              more={{...ga.more, energy: 0.4, reach: {b: {to: [7.5, NB.chinY + 1.5], k: chin, hand: 'fist', z: 2}}}} />
            <Place x={GEAR.gx} y={GY} s={GS}>
              <ArmourMarks at={{shoulderX: NB.shoulderX, shoulderY: NB.shoulderY, elbowY: NB.shoulderY + NSK.upper, hipX: NSK.hipX, hipY: NB.hipY, kneeX: NB.feet * 0.84, kneeY: NB.kneeY}} k={marks} />
              <GearRing x={0.4} y={NB.hipY - 2.6} r={13.4} k={lin(GLV - 9, GLV - 1)} />
              {[-1, 1].map((sd) => <GearRing key={`b${sd}`} x={sd * (NB.feet + 0.6)} y={-9.5} r={11} k={lin(BOOTS - 9, BOOTS - 1)} />)}
            </Place>
          </FrameSvg>
        </GarageSet>
      </Focus>
      <FrameSvg>
        <GearBench x={782} y={1046} w={452} floor={1240} rain={lin(GEAR_AT.rain, GEAR_AT.rain + 9)} warm={lin(GEAR_AT.warm, GEAR_AT.warm + 9)} ok={lin(GEAR_AT.warm + 10, GEAR_AT.warm + 15)} />
        <GearLens id="boots" {...lens(3, GEAR_AT.boots)} from={onNewbie(NB.feet + 3, -17)} act={ramp(f, OVER - 2, ANKLE + 2, EASE.inOut)} done={lin(ANKLE + 2, ANKLE + 7)}
          lines={[['BOOTS OVER', line(GEAR_AT.boots)], ['THE ANKLE', line(GEAR_AT.boots)]]} />
        <GearLens id="gloves" {...lens(2, GEAR_AT.gloves)} from={onNewbie(10.5, NB.hipY - 5)} act={ramp(f, GLV + 2, GLV + 14, EASE.inOut)} done={lin(GLV + 14, GLV + 19)} lines={[['GLOVES', line(GEAR_AT.gloves)]]} />
        <GearLens id="armour" {...lens(1, GEAR_AT.armour)} from={onNewbie(NB.shoulderX + 6, NB.shoulderY + 3)} act={lin(ARM, ARM + 14)} done={lin(ARM + 13, ARM + 18)} lines={[['ARMOUR', line(GEAR_AT.armour)]]} />
        <GearLens id="helmet" {...lens(0, GEAR_AT.helmet)} from={onNewbie(11, NB.chinY - 4)} act={ramp(f, STRAP + 1, GEAR_AT.strap + 1, EASE.in)} done={lin(GEAR_AT.strap + 1, GEAR_AT.strap + 6)}
          lines={[['CERTIFIED', line(GEAR_AT.helmet)], ['FULL-FACE HELMET', line(GEAR_AT.helmet, 2)], ['STRAP FASTENED', lin(STRAP - 1, STRAP + 6)]]} />
      </FrameSvg>
    </AbsoluteFill>
  );
};
/** sounds of scene 4, local frames */
const CUES_GEAR = [
  {at: bt('gear', 'kit').from + 2, kind: 'zip'}, {at: GEAR_AT.helmet + 4, kind: 'tick'}, {at: GEAR_AT.strap, kind: 'buckle'}, {at: GEAR_AT.armour + 4, kind: 'tick'},
  {at: GEAR_AT.gloves + 4, kind: 'tick'}, {at: GW('GLOVES') + 10, kind: 'strap'}, {at: GEAR_AT.boots + 4, kind: 'tick'},
  {at: GEAR_AT.rain + 7, kind: 'thud'}, {at: GEAR_AT.warm + 7, kind: 'thud'}, {at: GEAR_AT.warm + 11, kind: 'chime'},
];

/* ================================================================== 5. Plan the journey, not just the destination ================================================================== */
const LB = (b: string) => bt('plan', b);
const LW = (p: string) => w('plan', 'c11_plan', p);
/**
 * The two of them over the phone, closer than the other garage shots (px per cm on screen `pc`): Newbie on screen at x `nx`,
 * the Classic rider at `cx`, their feet at `floor`. `mini` = the phone's screen standing between their helmets.
 */
const PLAN = {pc: 5.6, gx: 290, nx: 195, cx: 862, floor: 1500, hand: [40, -96], mini: {x: 368, y: 270, w: 360}} as const;
const PC = frontAnchors(LOOK10.PLAN);
/** where each part of the plan arrives (local frames) */
const PLAN_AT = {
  out: LB('phone').from + 1, screen: LB('phone').from + 6, grow: LB('card').from, route: [LB('c11_plan').from - 3, LW('ONLY') - 2], estimate: [LW('ONLY') - 3, LW('ESTIMATE') + 8],
  weather: [LW('CHECK') - 2, LW('WEATHER') + 16], fuel: [LW('MARK') - 2, LW('FUEL') + 16], rest: [LW('REST') - 3, LW('STOPS') + 8], share: [LW('SHARE') - 2, LW('ROUTE') + 10],
  night: [LW('KEEP') - 2, LW('KEEP') + 12], nod: LB('shared').from + 2,
} as const;

export const PlanScene: React.FC = () => {
  const f = useSF();
  const H3 = LB('h03_maps'), P7 = LB('p07_back'), CARD = LB('card');
  const ONE = w('plan', 'h03_maps', 'ONE'), KNOW = w('plan', 'p07_back', 'KNOW'), BACK = w('plan', 'p07_back', 'BACK'), HURT = w('plan', 'p07_back', 'HURTING');
  const lin = (a: number, b: number) => ramp(f, a, b, (v) => v);
  const PS = PLAN.pc / GS;
  const onScreen = (x0: number, cx: number, cy: number): [number, number] => [x0 + cx * PLAN.pc, PLAN.floor + cy * PLAN.pc];
  // Newbie takes the phone out and holds it between them; when the answer lands he pulls it back and looks at it himself
  const na = arms(f, [{t: 0, pose: 'pocket'}, {t: PLAN_AT.out, pose: 'offer', d: 10}]);
  const sag = ramp(f, BACK + 12, BACK + 24, EASE.inOut);
  const hand: [number, number] = [PLAN.hand[0] - sag * 9, PLAN.hand[1] - sag * 6 + Math.sin(f * 0.21) * 0.5 * (1 - sag)];
  const [phx, phy] = onScreen(PLAN.nx, hand[0], hand[1] - 11.4);
  // the Classic rider reads the screen, shakes his helmet, then a hand goes to the small of his back
  const shake = f >= P7.from + 6 && f < KNOW + 14 ? Math.sin(((f - P7.from - 6) / 13) * Math.PI * 2) * 0.24 : 0;
  const ache = ramp(f, BACK - 3, BACK + 6, EASE.inOut);
  const big = ramp(f, PLAN_AT.grow, PLAN_AT.grow + 9, EASE.inOut);
  const nod = f >= PLAN_AT.nod ? Math.sin(c01((f - PLAN_AT.nod) / 20) * Math.PI * 2) ** 2 * 0.55 : 0;
  const k = {route: ramp(f, PLAN_AT.route[0], PLAN_AT.route[1], EASE.inOut), estimate: lin(PLAN_AT.estimate[0], PLAN_AT.estimate[1]), weather: lin(PLAN_AT.weather[0], PLAN_AT.weather[1]), fuel: lin(PLAN_AT.fuel[0], PLAN_AT.fuel[1]),
    rest: lin(PLAN_AT.rest[0], PLAN_AT.rest[1]), share: lin(PLAN_AT.share[0], PLAN_AT.share[1]), night: lin(PLAN_AT.night[0], PLAN_AT.night[1])};
  const MINI = {x: PLAN.mini.x, w: PLAN.mini.w, h: (PLAN.mini.w * ROUTE_CARD.miniH) / ROUTE_CARD.miniW};
  // the second contact in the share tile is the Classic rider himself: he nods when the route reaches him
  const contact = (
    <g>
      <clipPath id="e10-plan-contact"><circle r={57} /></clipPath>
      <circle r={57} fill="#39414F" />
      <g clipPath="url(#e10-plan-contact)"><g transform={`translate(0 ${(-PC.headY * 2.9 + 4).toFixed(1)}) scale(2.9)`}><RiderFront look={LOOK10.PLAN} frame={0} pose="idle" headPitch={nod} headTilt={nod * 4} tic={false} energy={0} /></g></g>
    </g>
  );
  return (
    <AbsoluteFill>
      {(
        <Focus s={PS} px={PLAN.gx} py={GY} cx={PLAN.nx} cy={PLAN.floor}>
          <GarageSet f={f}>
            <FrameSvg>
              <Stander who="PLAN" f={f + 9} x={PLAN.gx + (PLAN.cx - PLAN.nx) / PS} y={GY} s={GS}
                a={{pose: 'crossed', from: 'crossed', k: 1, tic: false, turn: tr(f, [[0, -0.85], [H3.from + 2, -0.7, 8], [P7.from - 6, -0.9, 7], [BACK - 3, -0.55, 8]]) + shake,
                  pitch: tr(f, [[0, 0.3], [H3.from + 2, 0.05, 8], [P7.from - 6, -0.08, 7], [BACK - 2, -0.34, 9]]), tilt: tr(f, [[0, 0], [H3.from + 20, -5, 10], [P7.from - 6, 3, 7], [BACK - 2, 8, 9]]),
                  emote: f < P7.from ? {kind: 'dots', at: H3.from + 26, dur: 26, side: 1} : undefined}}
                more={{energy: 0.5, shrug: ache * 0.7, sway: {lean: ache * 6.5, hip: ache * -2},
                  reach: {b: {to: [17, PC.hipY - 9], k: ache, hand: 'fist', z: -1}, a: {to: [-PC.handR[0] - 1, PC.handR[1] + 2], k: ache, hand: 'fist'}}}} />
              <Stander who="HUNTER" f={f} x={PLAN.gx} y={GY} s={GS}
                a={{...na.a, turn: tr(f, [[0, 0.3], [PLAN_AT.out + 3, 0.6, 8], [ONE - 6, 0.8, 8], [BACK + 12, 0.45, 10]]), pitch: tr(f, [[0, 0.5], [PLAN_AT.out + 5, 0.05, 8], [ONE - 6, -0.12, 8], [BACK + 12, 0.42, 10]]),
                  tilt: tr(f, [[0, 0], [ONE - 6, 7, 8], [P7.from, 3, 10], [BACK + 12, -3, 10]]), emote: f < P7.from ? {kind: 'sparkle', at: ONE - 4, dur: 24, side: -1} : {kind: 'sweat', at: HURT - 2, dur: 30, side: -1}}}
                more={{...na.more, energy: 0.5, propAt: 0.08, hold: {main: {node: <RoutePhone />, grip: 'fist'}}, reach: {b: {to: hand, k: ramp(f, PLAN_AT.out + 1, PLAN_AT.out + 10, EASE.inOut), hand: 'fist', z: 2, elbow: -1, habs: 186}}}} />
            </FrameSvg>
          </GarageSet>
        </Focus>
      )}
      <FrameSvg>
        <AcheMark x={onScreen(PLAN.cx, 18, PC.hipY - 12)[0]} y={onScreen(PLAN.cx, 18, PC.hipY - 12)[1]} k={f < CARD.from ? lin(BACK, BACK + 7) : 0} f={f} r={40} />
        {f < PLAN_AT.grow ? <PhoneCallout {...PLAN.mini} px={phx} py={phy} k={lin(PLAN_AT.screen, PLAN_AT.screen + 9)} route={ramp(f, H3.from + 2, H3.from + 30, EASE.inOut)} rc="plan-mini" /> : (
          <g>
            {/* the phone's screen opens out into the plan: the same frame, stretched to the card's own shape in nine frames */}
            <rect x={0} y={0} width={1080} height={1920} fill={C4.ink} opacity={0.5 * big} />
            <g transform={`translate(${mix(MINI.x - 12, 72, big).toFixed(1)} ${mix(PLAN.mini.y - 12, 270, big).toFixed(1)}) scale(${(mix(MINI.w + 24, ROUTE_CARD.w, big) / ROUTE_CARD.w).toFixed(4)} ${(mix(MINI.h + 24, ROUTE_CARD.h, big) / ROUTE_CARD.h).toFixed(4)})`}>
              <RouteCard x={0} y={0} w={ROUTE_CARD.w} k={k} contact={contact} rc="plan-card" />
            </g>
          </g>
        )}
      </FrameSvg>
    </AbsoluteFill>
  );
};
/** sounds of scene 5, local frames */
const stops = (a: readonly number[], n: number) => Array.from({length: n}, (_, i) => Math.round(a[0] + ((a[1] - a[0]) * (i + 0.6)) / n));
const CUES_PLAN = [
  {at: PLAN_AT.out + 2, kind: 'zip'}, {at: PLAN_AT.screen + 2, kind: 'whoosh'}, {at: LB('h03_maps').from + 28, kind: 'map_tick'}, {at: w('plan', 'p07_back', 'BACK') + 2, kind: 'thud'},
  {at: PLAN_AT.grow + 1, kind: 'whoosh'}, {at: PLAN_AT.route[1], kind: 'map_tick'}, {at: PLAN_AT.estimate[0] + 5, kind: 'tick'},
  ...stops(PLAN_AT.weather, 3).map((at) => ({at, kind: 'tick'})), ...stops(PLAN_AT.fuel, 3).map((at) => ({at, kind: 'map_tick'})), ...stops(PLAN_AT.rest, 3).map((at) => ({at, kind: 'map_tick'})),
  {at: PLAN_AT.share[0] + 8, kind: 'tick'}, {at: PLAN_AT.share[1] - 4, kind: 'chime'}, {at: PLAN_AT.night[0] + 5, kind: 'map_tick'}, {at: PLAN_AT.nod + 4, kind: 'tick'},
];

/* ================================================================== 11. The checklist ================================================================== */
/**
 * The page arrives in the `in` beat (it is already readable on the first frame, and still two frames before the beat ends)
 * and stands perfectly still through `hold`. In `logo` it sinks away on the frames before the series' logo starts to show
 * (the logo page stands on the same wall, so nothing behind it jumps): its last frame is the one before the logo's first.
 */
// the frame of `logo` on which the series' logo starts to fade in (SeriesOutro runs its page three frames ahead of `f`)
const LOGO_IN = OUTRO.LOGO - OUTRO.PAGE1_OUT - 3;
export const ChecklistScene: React.FC = () => {
  const f = useSF();
  const IN = bt('checklist', 'in'), LOGO = bt('checklist', 'logo');
  if (f >= LOGO.from) {
    return (
      <AbsoluteFill>
        <SeriesOutro f={f - LOGO.from + OUTRO.PAGE1_OUT} lines={['', '']} />
        {f <= LOGO.from + LOGO_IN ? <ChecklistPage out={ramp(f, LOGO.from - 1, LOGO.from + LOGO_IN + 1, (t) => t)} ground={false} /> : null}
      </AbsoluteFill>
    );
  }
  return <ChecklistPage k={ramp(f, IN.from - 4, IN.end - 2, EASE.out)} />;
};

/** Every moment that needs a sound, in each scene's LOCAL frames (the lead places the sounds). */
export const CUES_PREP: Record<'pack' | 'gear' | 'plan' | 'checklist', {at: number; kind: string}[]> = {
  pack: CUES_PACK,
  gear: CUES_GEAR,
  plan: CUES_PLAN,
  checklist: [{at: bt('checklist', 'in').from, kind: 'whoosh'}, {at: bt('checklist', 'in').end - 2, kind: 'shutter'}, {at: bt('checklist', 'logo').from, kind: 'whoosh'}],
};
