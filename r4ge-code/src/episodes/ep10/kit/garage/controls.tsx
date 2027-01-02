import React from 'react';
import {HUNTER} from '../../../../components/characters/looks';
import {LeverArt, PedalArt} from '../../../../components/edu4/CloseupArt';
import {Cockpit} from '../../../../components/moto/cockpit';
import {EASE, ramp} from '../../../../lib/anim';
import {ARMOUR, ARMOUR_HI, Backdrop, BLACK_HI, Bolt, CASE, D, GLOVE, GLOVE_HI, GLOVE_SH, Glint, INK, RUBBER, SEAM, SLEEVE, SLEEVE_HI, STEEL, STEEL_HI, STEEL_SH, Sleeve, W, XY, arc, pol, pt, sector} from './art';
import {Badge, GOOD, RED} from './ui';

/**
 * C, controls (panel units). Engine off throughout.
 *   BarSweep      the rider's own view: his hands turn the bar to one lock, to the other and back; one tap of the horn
 *   ThrottleSnap  the right grip seen from the end of the bar: the hand rolls it open and lets go; the grip snaps shut
 *   ClutchPull    the left hand pulls the lever to the grip and lets it out smoothly
 *   BothBrakes    the right hand squeezes the front lever (it goes firm well before the grip), the right boot presses the pedal
 */

/* ------------------------------------------------------------------ the bar, lock to lock */
/** a mirror of the Hunter's cockpit showing the garage (the shared one shows a road): same place and size as `CrewCockpit`'s */
const GarageMirror: React.FC<{side: 1 | -1}> = ({side}) => {
  const x = 984, cy = 1112, stalk = `M808 1290 Q862 1240 ${x - 42} ${cy + 44}`;
  return (
    <g transform={side < 0 ? 'translate(1080 0) scale(-1 1)' : undefined} strokeLinejoin="round" strokeLinecap="round">
      <path d={stalk} fill="none" stroke={INK} strokeWidth={21} /><path d={stalk} fill="none" stroke="#1A1B1E" strokeWidth={11} />
      <path d={`M812 1280 Q860 1236 ${x - 46} ${cy + 42}`} fill="none" stroke="#6A6F77" strokeWidth={3} opacity={0.7} />
      <path d="M796 1282 L814 1268 L826 1284 L808 1300 Z" fill="#2B2E33" stroke={INK} strokeWidth={4} />
      <circle cx={x} cy={cy} r={67} fill="#1A1B1E" stroke={INK} strokeWidth={8} />
      <clipPath id={`gcm-${side}`}><circle cx={x} cy={cy} r={57} /></clipPath>
      <g clipPath={`url(#gcm-${side})`}>
        <rect x={x - 70} y={cy - 70} width={140} height={140} fill="#D3CCBD" />
        <rect x={x - 70} y={cy - 70} width={140} height={34} fill="#B9B09F" />
        <rect x={x - 70} y={cy + 30} width={140} height={40} fill="#8C8A86" />
        <rect x={x - 40} y={cy - 22} width={46} height={30} rx={3} fill="#B58A5C" />
        <path d={`M ${x - 80} ${cy + 40} L ${x - 10} ${cy - 80} L ${x + 30} ${cy - 80} L ${x - 40} ${cy + 40} Z`} fill="#FFFFFF" opacity={0.2} />
      </g>
      <circle cx={x} cy={cy} r={57} fill="none" stroke={INK} strokeWidth={4} />
      <path d={`M${x - 58} ${cy - 12} Q${x - 46} ${cy - 44} ${x + 2} ${cy - 50}`} fill="none" stroke="#6A6F77" strokeWidth={3} />
    </g>
  );
};
export type SweepTimes = {from: number; horn: number};
export const BarSweep: React.FC<{f: number; t: SweepTimes}> = ({f, t}) => {
  // left lock, right lock, straight: one easy sweep
  const a = ramp(f, t.from + 2, t.from + 9, EASE.inOut), b = ramp(f, t.from + 10, t.from + 21, EASE.inOut), c = ramp(f, t.from + 22, t.from + 29, EASE.inOut);
  const steer = -12 * a + 24 * b - 12 * c;
  const h = (f - t.horn) / 12;
  const K = 0.8;
  return (
    <g>
      <Backdrop />
      <g transform={`translate(${409 - 540 * K} ${-1012 * K}) scale(${K})`}>
        <g transform={`rotate(${steer.toFixed(2)} 540 1390)`}><GarageMirror side={1} /><GarageMirror side={-1} /></g>
        <Cockpit bike="hunter350" speed={0} rpm={0} gear="N" fuel={0.8} steer={steer} frame={0} mirrors={false} />
        {/* the horn: three arcs from the button under his left thumb */}
        {h > 0 && h < 1 ? (
          <g transform={`rotate(${steer.toFixed(2)} 540 1390)`} fill="none" stroke={INK} strokeLinecap="round" opacity={1 - h * h}>
            {[0, 1, 2].map((i) => { const r = 34 + i * 30 + 40 * h; return <g key={i}><path d={arc([214, 1322], r, 196, 262)} strokeWidth={15} /><path d={arc([214, 1322], r, 196, 262)} stroke="#FFC533" strokeWidth={8} /></g>; })}
          </g>
        ) : null}
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------ the throttle, seen from the end of the bar */
const G: XY = [372, 392];
const GR = 72; // grip radius
/** the right hand closed round the grip, drawn about G. `open` 0..1 lets the fingers go. Rotates with the grip while it holds on. */
const GripHand: React.FC<{open: number}> = ({open}) => {
  const r0 = GR + 3, th = 62;
  // three finger bones from the knuckle round the grip; let go, each lifts a little further off the rubber
  const K0 = 256, J = [K0, K0 + 62, K0 + 122 - 16 * open, K0 + 180 - 44 * open];
  const off = [8 * open, 22 * open, 40 * open];
  const bone = (i: number) => {
    const a0 = J[i], a1 = J[i + 1], ra = r0 + off[i], rb = ra + th - i * 5;
    const tip = pol(G, (ra + rb) / 2, a1);
    return (
      <g key={i}>
        {i === 2 ? <circle cx={tip[0]} cy={tip[1]} r={(rb - ra) / 2} fill={GLOVE} stroke={INK} strokeWidth={W} /> : null}
        <path d={sector(G, ra, rb, a0 - 2, a1)} fill={GLOVE} stroke={INK} strokeWidth={W} strokeLinejoin="round" />
        {i === 2 ? <path d={sector(G, ra + 4, rb - 4, a1 - 8, a1 + 3)} fill={GLOVE} /> : null}
        <path d={sector(G, ra + 3, ra + 18, a0, a1)} fill={GLOVE_SH} opacity={0.5} />
        <path d={arc(G, rb - 10, a0 + 6, a1 - 6)} stroke={GLOVE_HI} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85} />
      </g>
    );
  };
  const tk = pol(G, r0 + 24, 122 + 20 * open);
  const kn = pol(G, r0 + th + 4, K0 - 6), heel = pol(G, r0 + 48, 164);
  const wt: XY = [G[0] - 268, G[1] - 74], wb: XY = [G[0] - 250, G[1] + 70];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* the edge of the hand from knuckle to wrist, then the gauntlet cuff with its strap */}
      <path d={`M ${pt(kn)} C ${G[0] - 120} ${G[1] - 150} ${G[0] - 200} ${G[1] - 104} ${pt(wt)} L ${pt(wb)} C ${G[0] - 200} ${G[1] + 84} ${G[0] - 150} ${G[1] + 86} ${pt(heel)} L ${pt(pol(G, r0 + 2, 200))} L ${pt(pol(G, r0 + 2, 250))} Z`} fill={GLOVE} stroke={INK} strokeWidth={W} />
      <path d={`M ${pt(wb)} C ${G[0] - 200} ${G[1] + 84} ${G[0] - 150} ${G[1] + 86} ${pt(heel)} L ${G[0] - 150} ${G[1] + 40} C ${G[0] - 190} ${G[1] + 44} ${G[0] - 226} ${G[1] + 36} ${G[0] - 254} ${G[1] + 30} Z`} fill={GLOVE_SH} opacity={0.55} />
      <path d={`M ${G[0] - 104} ${G[1] - 132} C ${G[0] - 160} ${G[1] - 122} ${G[0] - 214} ${G[1] - 96} ${G[0] - 254} ${G[1] - 68}`} stroke={GLOVE_HI} strokeWidth={5} fill="none" opacity={0.85} />
      <path d={`M ${G[0] - 130} ${G[1] - 96} C ${G[0] - 150} ${G[1] - 40} ${G[0] - 150} ${G[1] + 20} ${G[0] - 134} ${G[1] + 62}`} stroke={SEAM} strokeWidth={3} strokeDasharray="7 6" fill="none" opacity={0.7} />
      <path d={`M ${wt[0] + 6} ${wt[1] - 6} L ${wb[0] + 6} ${wb[1] + 8} L ${wb[0] - 74} ${wb[1] + 22} L ${wt[0] - 70} ${wt[1] - 12} Z`} fill={GLOVE} stroke={INK} strokeWidth={W} />
      <path d={`M ${wt[0] - 22} ${wt[1] - 8} L ${wb[0] - 22} ${wb[1] + 12} L ${wb[0] - 44} ${wb[1] + 16} L ${wt[0] - 44} ${wt[1] - 10} Z`} fill={GLOVE_SH} stroke={INK} strokeWidth={D} />
      <rect x={wt[0] - 46} y={G[1] - 22} width={28} height={36} rx={4} fill={STEEL} stroke={INK} strokeWidth={D} />
      {/* thumb under the grip */}
      <circle cx={tk[0]} cy={tk[1]} r={23} fill={GLOVE} stroke={INK} strokeWidth={W} />
      <path d={sector(G, r0, r0 + 48, 122 + 20 * open, 204)} fill={GLOVE} stroke={INK} strokeWidth={W} />
      <path d={sector(G, r0 + 4, r0 + 44, 116 + 20 * open, 132 + 20 * open)} fill={GLOVE} />
      <path d={arc(G, r0 + 38, 130 + 20 * open, 190)} stroke={GLOVE_HI} strokeWidth={4} fill="none" opacity={0.7} />
      {/* the finger nearest to us, bone by bone */}
      {[2, 1, 0].map(bone)}
      {/* knuckle shell */}
      <path d={sector(G, r0 + th - 6, r0 + th + 22, K0 - 16, K0 + 44)} fill={ARMOUR} stroke={INK} strokeWidth={D + 1} />
      <path d={arc(G, r0 + th + 13, K0 - 8, K0 + 36)} stroke={ARMOUR_HI} strokeWidth={4} fill="none" />
    </g>
  );
};
export type ThrottleTimes = {from: number; twist: number; go: number};
export const ThrottleSnap: React.FC<{f: number; t: ThrottleTimes}> = ({f, t}) => {
  const OPEN = -62;
  const roll = ramp(f, t.twist, t.go - 3, EASE.inOut);
  const open = ramp(f, t.go, t.go + 4, EASE.out);
  // the grip: with the hand while held; let go, it runs back to the stop, faster and faster, with one small bounce
  const back = ramp(f, t.go + 1, t.go + 6, EASE.in), bounce = f > t.go + 6 && f < t.go + 12 ? 5 * Math.sin(((f - t.go - 6) / 6) * Math.PI) : 0;
  const grip = OPEN * roll * (1 - back) - bounce;
  const hand = OPEN * roll * (1 - 0.72 * ramp(f, t.go + 2, t.go + 16, EASE.inOut));
  const lift: XY = [-34 * open, -30 * open];
  const wrist: XY = [G[0] + lift[0] - 300 * Math.cos((hand * Math.PI) / 180), G[1] + lift[1] - 300 * Math.sin((hand * Math.PI) / 180)];
  const shut = f >= t.go + 6;
  const hit = f >= t.go + 6 && f < t.go + 16;
  return (
    <g>
      <Backdrop />
      {/* far things first: mirror stalk, brake hose, the master cylinder with its reservoir, the lever seen end-on */}
      <path d="M 508 286 Q 560 150 600 -20" stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" /><path d="M 508 286 Q 560 150 600 -20" stroke="#1D1E21" strokeWidth={20} fill="none" strokeLinecap="round" />
      <path d="M 500 290 Q 548 156 586 -20" stroke={BLACK_HI} strokeWidth={4} fill="none" />
      <path d="M 560 420 Q 640 520 620 720" stroke={INK} strokeWidth={22} fill="none" /><path d="M 560 420 Q 640 520 620 720" stroke="#1D1E21" strokeWidth={13} fill="none" />
      <g strokeLinejoin="round">
        <rect x={496} y={250} width={170} height={126} rx={18} fill={CASE} stroke={INK} strokeWidth={W} />
        <path d="M 506 262 H 656" stroke={BLACK_HI} strokeWidth={5} strokeLinecap="round" />
        <rect x={496} y={236} width={170} height={30} rx={8} fill="#3A3D43" stroke={INK} strokeWidth={W} />
        <Bolt x={520} y={251} r={9} /><Bolt x={642} y={251} r={9} />
        <circle cx={596} cy={322} r={30} fill="#D9C06A" stroke={INK} strokeWidth={W} /><path d="M 568 322 H 624" stroke="#8A7326" strokeWidth={3} /><path d={arc([596, 322], 21, 200, 290)} stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d="M 566 376 L 590 376 L 588 420 L 556 420 Z" fill={STEEL_SH} stroke={INK} strokeWidth={W} />
        <circle cx={578} cy={424} r={27} fill={STEEL_SH} stroke={INK} strokeWidth={W} /><circle cx={572} cy={430} r={25} fill={STEEL} stroke={INK} strokeWidth={W} />
        <path d={arc([572, 430], 16, 200, 290)} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" />
      </g>
      {/* throttle housing with its two cables */}
      <path d="M 402 500 Q 430 610 520 720 M 432 494 Q 470 600 580 720" stroke={INK} strokeWidth={20} fill="none" /><path d="M 402 500 Q 430 610 520 720 M 432 494 Q 470 600 580 720" stroke="#26282C" strokeWidth={11} fill="none" />
      <path d="M 396 506 l 20 44 M 428 500 l 22 44" stroke={STEEL} strokeWidth={15} strokeLinecap="round" />
      <rect x={G[0] - 122} y={G[1] - 126} width={258} height={250} rx={44} fill="#26282C" stroke={INK} strokeWidth={W} />
      <path d={`M ${G[0] - 96} ${G[1] - 108} H ${G[0] + 106}`} stroke={BLACK_HI} strokeWidth={6} strokeLinecap="round" />
      <path d={`M ${G[0] + 8} ${G[1] - 126} V ${G[1] + 124}`} stroke={INK} strokeWidth={D} opacity={0.7} />
      <Bolt x={G[0] + 108} y={G[1] - 92} r={10} /><Bolt x={G[0] + 108} y={G[1] + 92} r={10} />
      <rect x={G[0] + 60} y={G[1] - 150} width={52} height={34} rx={8} fill={RED} stroke={INK} strokeWidth={W} />
      {/* the fixed stop mark on the housing */}
      <path d={`M ${G[0] - 12} ${G[1] - 122} L ${G[0] + 12} ${G[1] - 122} L ${G[0]} ${G[1] - 100} Z`} fill="#FFFFFF" stroke={INK} strokeWidth={D} strokeLinejoin="round" />
      <Sleeve a={wrist} b={[-150, 250]} wa={132} wb={170} />
      {/* the grip: flange, rubber with its ribs, a painted line that shows how far it is turned */}
      <g transform={`rotate(${grip.toFixed(2)} ${G[0]} ${G[1]})`}>
        <circle cx={G[0]} cy={G[1]} r={GR + 14} fill="#1D1E21" stroke={INK} strokeWidth={W} />
        <circle cx={G[0]} cy={G[1]} r={GR} fill={RUBBER} stroke={INK} strokeWidth={W} />
        {Array.from({length: 30}, (_, i) => <path key={i} d={`M ${pt(pol(G, GR - 22, i * 12))} L ${pt(pol(G, GR - 4, i * 12))}`} stroke="#3A3D43" strokeWidth={5} strokeLinecap="round" />)}
        <path d={`M ${G[0]} ${G[1] - GR + 2} V ${G[1] - 48}`} stroke={INK} strokeWidth={18} strokeLinecap="round" /><path d={`M ${G[0]} ${G[1] - GR + 2} V ${G[1] - 48}`} stroke={shut ? '#35D07F' : '#FFC533'} strokeWidth={10} strokeLinecap="round" />
      </g>
      <g transform={`translate(${lift[0].toFixed(1)} ${lift[1].toFixed(1)}) rotate(${hand.toFixed(2)} ${G[0]} ${G[1]})`}><GripHand open={open} /></g>
      {/* bar-end weight, nearest to us; it does not turn */}
      <circle cx={G[0]} cy={G[1]} r={46} fill={STEEL_SH} stroke={INK} strokeWidth={W} /><circle cx={G[0]} cy={G[1]} r={34} fill={STEEL} stroke={INK} strokeWidth={D} />
      <path d={arc(G, 26, 200, 300)} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" /><Bolt x={G[0]} y={G[1]} r={13} fill={STEEL_SH} />
      {/* how far it is open: a track outside the hand, the dot rides with the grip */}
      <g strokeLinecap="round" fill="none">
        <path d={arc(G, 178, 270 + OPEN, 270)} stroke={INK} strokeWidth={20} /><path d={arc(G, 178, 270 + OPEN, 270)} stroke="#F4F0E6" strokeWidth={11} />
        {grip < -1 ? <path d={arc(G, 178, 270 + grip, 270)} stroke="#FFB81F" strokeWidth={11} /> : null}
        <path d={`M ${pt(pol(G, 160, 270))} L ${pt(pol(G, 198, 270))}`} stroke={INK} strokeWidth={10} />
      </g>
      <circle cx={pol(G, 178, 270 + grip)[0]} cy={pol(G, 178, 270 + grip)[1]} r={17} fill={shut ? GOOD : '#FFB81F'} stroke={INK} strokeWidth={W} />
      {hit ? <g opacity={1 - (f - t.go - 6) / 10} stroke={INK} strokeWidth={6} strokeLinecap="round">{[250, 270, 290].map((a) => <path key={a} d={`M ${pt(pol([G[0] + 18, G[1] - 178], 30 + (f - t.go - 6) * 2, a))} L ${pt(pol([G[0] + 18, G[1] - 178], 46 + (f - t.go - 6) * 3, a))}`} />)}</g> : null}
      <Glint f={f} at={t.go + 7} x={G[0]} y={G[1] - 62} r={30} />
      <Badge f={f} at={t.go + 10} x={690} y={600} kind="good" r={44} />
    </g>
  );
};

/* ------------------------------------------------------------------ levers and pedal: the Ep04 close-up art, with the sleeve carried on to the panel's edge */
const SleeveOn: React.FC = () => (
  <g strokeLinejoin="round">
    <path d="M 13 126 L 87 126 L 124 240 L 36 240 Z" fill={SLEEVE} stroke={INK} strokeWidth={2.4} />
    <path d="M 68 126 L 98 240" stroke={SLEEVE_HI} strokeWidth={1.4} strokeDasharray="4 3" opacity={0.7} /><path d="M 17 128 L 42 238" stroke={SLEEVE_HI} strokeWidth={2} opacity={0.55} />
  </g>
);
export type ClutchTimes = {from: number; pull: number; out: number};
export const ClutchPull: React.FC<{f: number; t: ClutchTimes}> = ({f, t}) => {
  const reach = ramp(f, t.from + 1, t.pull, EASE.inOut) * (1 - ramp(f, t.out + 14, t.out + 22, EASE.inOut));
  const pull = ramp(f, t.pull, t.pull + 9, EASE.inOut) * (1 - ramp(f, t.out, t.out + 14, EASE.inOut));
  return (
    <g>
      <Backdrop />
      <g transform="translate(396 196) scale(-3.05 3.05)"><SleeveOn /><LeverArt look={HUNTER} reach={reach} squeeze={pull} /></g>
      {/* the lever's travel: out, in to the grip, and out again without a jerk */}
      <g transform="translate(120 96)" strokeLinecap="round" fill="none">
        <path d="M 0 0 H 250" stroke={INK} strokeWidth={22} /><path d="M 0 0 H 250" stroke="#F4F0E6" strokeWidth={12} />
        {pull > 0.01 ? <path d={`M 0 0 H ${250 * pull}`} stroke="#58B7FF" strokeWidth={12} /> : null}
        <circle cx={250 * pull} cy={0} r={17} fill="#58B7FF" stroke={INK} strokeWidth={W} />
      </g>
      <Badge f={f} at={t.out + 14} x={690} y={104} kind="good" r={44} />
    </g>
  );
};
export type BrakeTimes = {from: number; lever: number; pedal: number};
export const BothBrakes: React.FC<{f: number; t: BrakeTimes}> = ({f, t}) => {
  const reach = ramp(f, t.from + 2, t.lever, EASE.inOut);
  const sq = 0.5 * ramp(f, t.lever, t.lever + 8, EASE.out) * (1 - ramp(f, t.pedal + 20, t.pedal + 28, EASE.inOut));
  const toe = ramp(f, t.from + 2, t.pedal - 2, EASE.inOut);
  const press = 0.8 * ramp(f, t.pedal, t.pedal + 7, EASE.out) * (1 - ramp(f, t.pedal + 22, t.pedal + 30, EASE.inOut));
  return (
    <g>
      <Backdrop />
      <clipPath id="gcb-top"><rect x={0} y={0} width={818} height={344} /></clipPath>
      <clipPath id="gcb-bot"><rect x={0} y={350} width={818} height={350} /></clipPath>
      <g clipPath="url(#gcb-top)">
        <g transform="translate(404 62) scale(2.16)"><SleeveOn /><LeverArt look={HUNTER} reach={reach} squeeze={sq} hot={sq > 0.2} /></g>
        {/* firm, with room left before the grip */}
        {sq > 0.42 ? <g stroke="#FFFFFF" strokeLinecap="round" fill="none"><path d="M 622 52 V 112" strokeWidth={14} /><path d="M 622 52 V 112" stroke={GOOD} strokeWidth={7} /><path d="M 606 52 H 638 M 606 112 H 638" strokeWidth={14} /><path d="M 606 52 H 638 M 606 112 H 638" stroke={GOOD} strokeWidth={7} /></g> : null}
      </g>
      <g clipPath="url(#gcb-bot)">
        <rect x={0} y={350} width={818} height={350} fill="#DAD3C6" />
        <g transform="translate(372 590) scale(1.66)"><PedalArt look={HUNTER} reach={toe} press={press} /></g>
      </g>
      <path d="M 0 347 H 818" stroke={INK} strokeWidth={W + 1} />
      <Badge f={f} at={t.lever + 9} x={742} y={258} kind="good" r={40} />
      <Badge f={f} at={t.pedal + 8} x={742} y={612} kind="good" r={40} />
    </g>
  );
};
