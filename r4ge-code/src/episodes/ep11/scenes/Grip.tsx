import React from 'react';
import {Arrow, C4, Pill, Stage, T, faceWidth, pk} from '../../../components/edu4/kit';
import {CoM} from '../../../components/edu4/LoadTransferAnimation';
import {ClutchHandAnimation} from '../../../components/edu5/instruments';
import {BIKE} from '../../../components/moto';
import {seatedRelaxed} from '../../../components/moto/poses';
import {EASE, ramp} from '../../../lib/anim';
import {RigBike, rigPt} from '../../ep03b/scenes/b_rig';
import {Inset} from '../../ep03b/scenes/b_insets';
import {MythHead, Note, VerdictBand} from '../kit';
import {CLUTCH_BLUE, LOOK, Place, bt, mix, useSF, w, type Cue} from './common';

/**
 * Scene 3, MYTH 02 "CLUTCH IN MEANS A LONGER STOP".
 *  A (c04) Episode 4's load-transfer picture (same rig, same arrows, redrawn here because Ep04's component carries its
 *    own header pill and labels): the clutch lever moves and nothing at the tyres changes; then the brakes go on, the
 *    fork dives, the load arrow under the front tyre grows and the one under the rear shrinks.
 *  B (c05) push in on the rear contact patch: one ring = the rear tyre's grip (drawn smaller, the rear is unloaded).
 *    The rear brake (red) and engine braking (amber) are laid head to tail inside it; together they never pass the
 *    ring. Clutch in: the amber share goes, the red one may use the whole ring; the ring never changes.
 * Everything is qualitative: no numbers, no ratios.
 */
const V = 'ronin' as const;
const POSE = seatedRelaxed(V);
const S0 = 2.6; // px per cm in the wide view (a little under Ep04's 3.1: the claim sits above the rider here)
const X0 = 236; // rear contact patch, wide view
const Y0 = 1120; // road, wide view
const XF = X0 + BIKE[V].wheelbase * S0; // front contact patch
const Z = 2.3; // push-in
const PX = 704; // rear contact patch, close view
const PY = 930;
const RING = 165; // the rear tyre's limit, close view (px)
const GHOST = 1.25; // the ring it would be at steady speed (drawn dashed, then left behind)

const c4 = (p: string, a = 0) => w('grip', 'c04_grip', p, a);
const c5 = (p: string, a = 0) => w('grip', 'c05_share', p, a);
const T_ = {
  pull: c4('CLUTCH') - 2, // the lever comes in on "the CLUTCH"…
  release: c4('TYRE') + 6, // …and goes back out: nothing at the tyres moved either time
  same: c4('DOES') - 3, // TYRE GRIP: UNCHANGED BY THE CLUTCH
  sameOut: 214,
  brake: c4('BRAKING') - 2, // brakes on; the load moves over the next 50 frames, through "WEIGHT TRANSFERS FORWARD"
  more: c4('INCREASING') + 4,
  most: c4('BRAKING', 10), // "…BRAKING capacity"
  less: c4('UNLOADING'),
  push: bt('grip', 'c04_grip').end - 3, // push in over the pause between the two lines
  eng: c5('ENGINE') + 4,
  rear: c5('REAR') + 2,
  share: c5('SHARE') - 2, // the brake asks for more: together they reach the ring
  limit: c5('SAME'),
  swap: c5('REAR', 5) + 2, // engine braking takes more, the brake's room shrinks
  clutch: c5('ENGINE', 1), // clutch in
  band: c5('ADDS') - 6,
  strike: c5('ADDS'),
  fill: c5('ADDS') + 2, // the brake alone may use the whole ring
};
const PUSH_LEN = 26;

export const CUES_GRIP: Cue[] = [
  {at: 0, kind: 'roll'},
  {at: T_.pull, kind: 'clutch'},
  {at: T_.same, kind: 'tick'},
  {at: T_.brake, kind: 'brake'},
  {at: T_.more, kind: 'tick'},
  {at: T_.most, kind: 'tick'},
  {at: T_.less, kind: 'tick'},
  {at: T_.push, kind: 'whoosh'},
  {at: T_.eng, kind: 'tick'},
  {at: T_.rear, kind: 'tick'},
  {at: T_.limit, kind: 'tick'},
  {at: T_.clutch, kind: 'clutch'},
  {at: T_.band, kind: 'bass'},
  {at: T_.strike, kind: 'strike'},
];

/** rolling distance (cm): steady, then easing down while the brakes work; the bike is still rolling at the end */
const SPEED = (t: number) => 9 - 6.6 * ramp(t, T_.brake, 540, (x) => x);
const ROLL: number[] = [0];
for (let i = 1; i < 560; i++) ROLL.push(ROLL[i - 1] + SPEED(i));

const io = (f: number, a: number, b: number) => ramp(f, a, b, EASE.inOut);

export const GripScene: React.FC = () => {
  const f = useSF();
  const b = io(f, T_.brake, T_.brake + 50); // 0 steady, 1 braking
  const p = io(f, T_.push, T_.push + PUSH_LEN); // 0 wide, 1 on the rear contact patch
  const S = 1 + (Z - 1) * p;
  const px = mix(X0, PX, p);
  const py = mix(Y0, PY, p);
  const u = S / Z; // size of the close view's parts while the camera is still moving
  const wide = 1 - ramp(p, 0, 0.55);

  // ---- A: loads (the sum of the two arrows stays the same) ----
  const lr = 84 - 40 * b;
  const lf = 84 + 40 * b;
  const load = (x: number, len: number, col: string) => <Arrow a={[x, Y0 + 10 + len]} b={[x, Y0 + 8]} w={18 + 10 * (len / 84)} color={col} outline="#FFFFFF" />;
  const com = rigPt(V, X0, Y0, S0, [66, -74], 4.6 * b);
  const hand = rigPt(V, X0, Y0, S0, [POSE.hand[0] - 4, POSE.hand[1] - 2], 4.6 * b);
  const patchK = ramp(f, c4('TYRE') - 4, c4('TYRE') + 4) * (1 - ramp(f, T_.brake - 6, T_.brake + 4));
  const pull1 = io(f, T_.pull, T_.pull + 12) * (1 - io(f, T_.release, T_.release + 12));
  const insetA = pk(f, T_.pull - 12, 9) * (1 - ramp(f, T_.sameOut, T_.sameOut + 8));
  const sameK = 1 - ramp(f, T_.sameOut, T_.sameOut + 8);
  const frontHot = ramp(f, T_.more, T_.more + 8) * (1 - ramp(f, T_.less - 14, T_.less - 4));
  const rearHot = ramp(f, T_.less, T_.less + 8) * (1 - ramp(f, T_.push + 6, T_.push + 16));

  // ---- B: the two forces at the rear tyre, in units of the ring (1 = the limit) ----
  const clutchIn = io(f, T_.clutch, T_.clutch + 14);
  const red0 = 0.44 * b + 0.19 * io(f, T_.share, T_.share + 18) - 0.26 * io(f, T_.swap, T_.swap + 22);
  const amb = (0.37 * io(f, T_.eng, T_.eng + 14) + 0.26 * io(f, T_.swap, T_.swap + 22)) * (1 - io(f, T_.clutch + 6, T_.clutch + 24));
  const red = red0 + (1 - red0) * io(f, T_.fill, T_.fill + 22);
  const fy = py - 10 * S; // the line of the forces, just above the road
  const fw = 38 * u;
  const xr = px - red * RING * u;
  const xa = xr - amb * RING * u;
  const ringK = ramp(f, T_.push + PUSH_LEN - 4, T_.push + PUSH_LEN + 6);
  const shrink = io(f, T_.push + PUSH_LEN + 4, T_.push + PUSH_LEN + 18);
  const ringR = RING * (GHOST - (GHOST - 1) * shrink);
  const ghostK = ringK * (1 - ramp(f, T_.rear + 6, T_.rear + 18));
  const atLimit = ramp(f, T_.limit - 4, T_.limit + 4) * (1 - ramp(f, T_.clutch + 6, T_.clutch + 16)) + ramp(f, T_.fill + 18, T_.fill + 26);
  const insetB = pk(f, T_.clutch - 10, 9);
  const engK = ramp(f, T_.eng, T_.eng + 8);
  const rearK = ramp(f, T_.rear, T_.rear + 8);
  const ringT = ramp(f, T_.limit, T_.limit + 8);
  const noteW = faceWidth('ILLUSTRATION', 'label', 28) + 28 * 1.2;

  return (
    <Stage roadY={py} scroll={ROLL[Math.min(559, f)] * S0 * S}>
      <defs>
        <linearGradient id="grip-fade-g" gradientUnits="userSpaceOnUse" x1={0} y1={496} x2={0} y2={566}>
          <stop offset={0} stopColor="#000" />
          <stop offset={1} stopColor="#FFF" />
        </linearGradient>
        <mask id="grip-fade" maskUnits="userSpaceOnUse" x={-200} y={0} width={1480} height={1920}>
          <rect x={-200} y={0} width={1480} height={1920} fill="url(#grip-fade-g)" />
        </mask>
      </defs>

      {/* the bike and what belongs to it; in the close view its top fades into the paper under the claim */}
      <g mask="url(#grip-fade)">
        <g transform={`translate(${px.toFixed(2)} ${py.toFixed(2)}) scale(${S.toFixed(4)}) translate(${-X0} ${-Y0})`}>
          <Place x={X0} y={Y0} s={S0}>
            <RigBike variant={V} look={LOOK.CAPTAIN} frame={f} distCm={ROLL[Math.min(559, f)]} dive={4.6 * b} load={0.6 * b} brake={b > 0.05} pose={POSE} headlight={false} />
          </Place>
          {frontHot > 0 ? <circle cx={XF} cy={Y0 - BIKE[V].frontR * S0} r={(BIKE[V].frontR + 5) * S0} fill="none" stroke={C4.good} strokeWidth={10} opacity={0.9 * frontHot} /> : null}
          {rearHot > 0 ? <circle cx={X0} cy={Y0 - BIKE[V].rearR * S0} r={(BIKE[V].rearR + 5) * S0} fill="none" stroke={C4.steel} strokeWidth={9} strokeDasharray="14 12" opacity={rearHot} /> : null}
          <g opacity={wide}>
            {load(X0, lr, C4.steel)}
            {load(XF, lf, b > 0.05 ? C4.good : C4.steel)}
            <Arrow a={[XF - 4, Y0 - 12]} b={[XF - 4 - 176 * b, Y0 - 12]} w={18} color={C4.red} k={b} />
            <Arrow a={com} b={[com[0] + 50 + 110 * b, com[1]]} w={18} color="#FFFFFF" k={ramp(b, 0.1, 0.8)} />
            <CoM x={com[0]} y={com[1]} k={ramp(f, 4, 12)} r={20} />
          </g>
          {/* the contact patches: they do not change when the lever moves */}
          {patchK > 0 ? [X0, XF].map((x) => <ellipse key={x} cx={x} cy={Y0 + 1} rx={30 + 4 * patchK} ry={9} fill="#FFFFFF" stroke={C4.ink} strokeWidth={4} opacity={patchK} />) : null}
        </g>
      </g>

      {/* ---- A: labels (wide view) ---- */}
      <Inset cx={896} cy={640} r={76} k={insetA} anchor={hand} gauge={pull1} gaugeColor={CLUTCH_BLUE} rim={CLUTCH_BLUE}>
        <ClutchHandAnimation look={LOOK.CAPTAIN} pull={pull1} reach={ramp(f, T_.pull - 8, T_.pull)} />
      </Inset>
      <T x={72} y={560} t="TYRE GRIP:" size={50} face="head" anchor="start" rc="grip-same-a" k={pk(f, T_.same, 8) * sameK} />
      <T x={72} y={612} t="UNCHANGED BY THE CLUTCH" size={36} anchor="start" fill="#12874A" rc="grip-same-b" k={pk(f, T_.same + 3, 8) * sameK} />
      <g opacity={wide}>
        <T x={XF + 54} y={Y0 + 72} t="MORE LOAD" size={44} face="head" anchor="start" fill={C4.good} rc="grip-more" k={pk(f, T_.more, 8)} />
        <T x={XF + 54} y={Y0 + 116} t="MOST BRAKING HERE" size={30} anchor="start" fill="#FF8A7E" rc="grip-most" k={pk(f, T_.most, 8)} />
      </g>
      <T x={px + 32 * S} y={py + 70 * S} t="LESS LOAD" size={36} face="head" anchor="start" fill="#D9DCE0" rc="grip-less" k={pk(f, T_.less, 8) * (1 - ramp(f, T_.push + 16, T_.push + 24))} />

      {/* ---- B: the rear tyre's one limit ---- */}
      {ghostK > 0 ? <circle cx={px} cy={fy} r={RING * GHOST * u} fill="none" stroke={C4.steel} strokeWidth={5} strokeDasharray="12 12" opacity={0.9 * ghostK} /> : null}
      {ringK > 0 ? (
        <g opacity={ringK}>
          <circle cx={px} cy={fy} r={ringR * u} fill="rgba(255,255,255,0.16)" stroke={C4.ink} strokeWidth={18 + 6 * Math.min(1, atLimit)} />
          <circle cx={px} cy={fy} r={ringR * u} fill="none" stroke="#FFFFFF" strokeWidth={10 + 6 * Math.min(1, atLimit)} />
        </g>
      ) : null}
      {/* rear brake (red) from the contact patch, engine braking (amber) laid on its tip: one force on one tyre */}
      <Arrow a={[xr, fy]} b={[xa, fy]} w={fw} color={C4.amber} />
      <Arrow a={[px, fy]} b={[xr, fy]} w={fw} color={C4.red} />
      {ringK > 0 ? <circle cx={px} cy={fy} r={9} fill="#FFFFFF" stroke={C4.ink} strokeWidth={4} opacity={ringK} /> : null}

      <g opacity={1 - 0.65 * io(f, T_.clutch + 10, T_.clutch + 24)}>
        <Pill x={72 + (faceWidth('ENGINE BRAKING', 'label', 32) + 35) / 2} y={786} t="ENGINE BRAKING" size={32} bg={C4.amber} fg={C4.ink} rc="grip-eng" k={engK} />
      </g>
      <Pill x={72 + (faceWidth('REAR BRAKE', 'label', 32) + 35) / 2} y={856} t="REAR BRAKE" size={32} bg={C4.red} rc="grip-rear" k={rearK} />
      {ringT > 0 ? (
        <g opacity={ringT}>
          <T x={72} y={PY + 78} t="REAR TYRE GRIP" size={40} face="head" anchor="start" fill="#FFFFFF" rc="grip-ring-a" />
          <T x={72} y={PY + 122} t="(ONE LIMIT)" size={32} anchor="start" fill="#FFFFFF" rc="grip-ring-b" />
        </g>
      ) : null}
      <Inset cx={176} cy={626} r={70} k={insetB} gauge={clutchIn} gaugeColor={CLUTCH_BLUE} rim={CLUTCH_BLUE}>
        <ClutchHandAnimation look={LOOK.CAPTAIN} pull={clutchIn} reach={ramp(f, T_.clutch - 8, T_.clutch)} />
      </Inset>

      <MythHead f={f} at={2} n="02" claim={['CLUTCH IN MEANS', 'A LONGER STOP.']} strikeAt={T_.strike} />
      <Note x={1008 - noteW / 2} y={291} t="ILLUSTRATION" rc="grip-note" k={ramp(f, 4, 12)} />
      <VerdictBand f={f} at={T_.band} left="ENGINE BRAKING" right="EXTRA TRACTION" y={1092} rc="grip-verdict" />
    </Stage>
  );
};
