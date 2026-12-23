import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {BrakeLeverCloseup, ClutchLeverCloseup, RearBrakePedalCloseup} from '../../../components/edu4/Closeups';
import {poseOf} from '../../../components/edu4/ControlledStopDemonstration';
import {C4, Pill, T, pk} from '../../../components/edu4/kit';
import {GearLeverFootAnimation, ThrottleHandAnimation} from '../../../components/edu5/instruments';
import {HighwaySide} from '../../../components/env/HighwaySide';
import {MotoTopDown} from '../../../components/moto/MotoTopDown';
import {VILLAGE} from '../../../components/roadkit/village';
import {sampleRun} from '../../../components/corner/motion';
import {EASE, ramp} from '../../../lib/anim';
import {Inset} from '../../ep03b/scenes/b_insets';
import {RigBike, rigPt} from '../../ep03b/scenes/b_rig';
import {PRACTICE, RUN_SLOW, SLOW} from '../beats';
import {SCENES} from '../timeline';
import {DialChip, FrameSvg, LOOKS, Place, StepHead} from './common';

const LY = VILLAGE.laneY.near;
const HS = VILLAGE.scale.near; // px per cm on our lane

/** 3.1 side tracking shot on the straight: roll off, both brakes, one downshift, all before the bend. */
export const SideTrack: React.FC<{f: number}> = ({f}) => {
  const m = sampleRun(RUN_SLOW, f);
  const x = 250;
  const s = HS * 0.96;
  const px = m.dist * 100 * s;
  const pose = poseOf('CAPTAIN');
  const dive = 4.2 * m.brake;
  const at = (p: [number, number]) => rigPt('ronin', x, LY, s, p, dive);
  const hand = at([pose.hand[0], pose.hand[1]]);
  const foot = at([pose.foot[0], pose.foot[1]]);
  // the braking zone painted on the road: from where the brakes go on to where they come off
  const b0 = sampleRun(RUN_SLOW, SLOW.BRAKES).dist;
  const b1 = sampleRun(RUN_SLOW, SLOW.RELEASE).dist;
  const sx = (d: number) => x + (d - m.dist) * 100 * s;
  const n = f < SLOW.BRAKES - 4 ? 1 : f < SLOW.GEAR - 8 ? 2 : 3;
  const on = [SLOW.ROLLOFF - 8, SLOW.BRAKES - 4, SLOW.GEAR - 8][n - 1];
  const k = pk(f, on, 8);
  const shift = ramp(f, SLOW.GEAR - 2, SLOW.GEAR + 2) * (1 - ramp(f, SLOW.GEAR + 6, SLOW.GEAR + 12));
  return (
    <AbsoluteFill>
      <HighwaySide frame={f} scroll={3000 + px} speedBlur={0.25} dhabaSign={false} noMilestones condition="village">
        <path d={`M ${sx(b0)} ${LY - 6} H ${sx(b1)} V ${LY + 30} H ${sx(b0)} Z`} fill={C4.good} opacity={0.85 * ramp(f, SLOW.BRAKES - 20, SLOW.BRAKES - 8)} />
        {f > SLOW.BRAKES - 20 ? <T x={(sx(b0) + sx(b1)) / 2} y={LY + 24} t="BRAKE HERE" size={30} face="head" fill={C4.ink} rc="sl-zone" /> : null}
        <Place x={x} y={LY} s={s}>
          <RigBike variant="ronin" look={LOOKS.CAPTAIN} frame={f} distCm={m.dist * 100} dive={dive} speed={m.speedKmh} pose={pose} brake={m.brakeLight} load={0.5 * m.brake} headTilt={2} />
        </Place>
      </HighwaySide>
      <FrameSvg>
        <StepHead n={1} t="SLOW" sub={['ROLL OFF THE THROTTLE', 'BOTH BRAKES, BEFORE THE BEND', 'PICK YOUR GEAR'][n - 1]} k={pk(f, 4, 8)} />
        <DialChip x={860} y={520} kmh={m.speedKmh} gear={m.gear} k={pk(f, 10, 8)} />
        {n === 1 ? <Inset cx={770} cy={780} r={170} k={k} anchor={hand}><ThrottleHandAnimation look={LOOKS.CAPTAIN} open={m.throttle / 0.3} /></Inset> : null}
        {n === 2 ? (
          <g>
            <Inset cx={900} cy={1060} r={128} k={k} anchor={foot} gauge={m.brake} gaugeColor={C4.good}><RearBrakePedalCloseup look={LOOKS.CAPTAIN} reach={ramp(f, SLOW.BRAKES, SLOW.BRAKES + 8)} press={m.brake * 0.8} /></Inset>
            <Inset cx={770} cy={770} r={156} k={pk(f, on + 3, 8)} anchor={hand} gauge={m.brake} gaugeColor={C4.good}><BrakeLeverCloseup look={LOOKS.CAPTAIN} throttle={0} reach={ramp(f, SLOW.BRAKES - 2, SLOW.BRAKES + 6)} squeeze={m.brake} dial={false} /></Inset>
          </g>
        ) : null}
        {n === 3 ? (
          <g>
            <Inset cx={900} cy={1060} r={128} k={k} anchor={foot}><GearLeverFootAnimation look={LOOKS.CAPTAIN} press={shift} /></Inset>
            <Inset cx={770} cy={770} r={156} k={pk(f, on + 3, 8)} anchor={hand} gauge={m.clutch} gaugeColor="#7FB4FF"><ClutchLeverCloseup look={LOOKS.CAPTAIN} reach={1} pull={m.clutch} /></Inset>
          </g>
        ) : null}
      </FrameSvg>
    </AbsoluteFill>
  );
};

/** 8.1 the closed pad from high above: one gentle cone bend, Latif riding it slowly, the Captain well outside the cones. */
export const Pad: React.FC<{f: number}> = ({f}) => {
  const cx = 120;
  const cy = 1330;
  const R = 640; // px; about 9 m at this scale
  const S = 0.72; // px per cm
  const a = (4 + 50 * ramp(f, -10, SCENES.practice.dur + 30)) * (Math.PI / 180); // slow: about 20 km/h
  const bx = cx + R * Math.cos(a);
  const by = cy - R * Math.sin(a);
  const cones = Array.from({length: 9}, (_, i) => (-4 + i * 9) * (Math.PI / 180));
  const tag = (i: number, t: string, at: number) => <Pill key={t} x={[300, 760, 300, 760][i]} y={[420, 420, 540, 540][i]} t={t} size={58} face="head" bg={i === 3 ? C4.red : C4.ink} k={pk(f, at - 3, 8)} rc={`pd-${i}`} />;
  return (
    <AbsoluteFill style={{background: '#55595F'}}>
      <FrameSvg>
        <rect x={0} y={0} width={1080} height={1920} fill="#5A5E65" />
        <rect x={40} y={620} width={1000} height={720} rx={18} fill="#666B73" stroke="#F2F2F0" strokeWidth={8} strokeDasharray="44 26" />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${90 + i * 180} 600 l -60 740`} stroke="#5F646B" strokeWidth={5} />)}
        {cones.map((c, i) => [R - 130, R + 130].map((r, j) => (
          <g key={`${i}-${j}`} transform={`translate(${cx + r * Math.cos(c)} ${cy - r * Math.sin(c)})`}>
            <ellipse cx={5} cy={6} rx={17} ry={12} fill="rgba(0,0,0,0.25)" /><rect x={-15} y={-15} width={30} height={30} rx={5} fill="#E0531A" /><circle r={9} fill="#FF7A2E" /><circle r={4} fill="#FFFFFF" />
          </g>
        )))}
        <path d={`M ${cx + R * Math.cos(cones[0])} ${cy - R * Math.sin(cones[0])} A ${R} ${R} 0 0 0 ${cx + R * Math.cos(cones[8])} ${cy - R * Math.sin(cones[8])}`} stroke="#FFFFFF" strokeWidth={5} strokeDasharray="18 22" fill="none" opacity={0.5} />
        <g transform={`translate(${bx} ${by}) rotate(${(-(a * 180) / Math.PI).toFixed(2)}) scale(${S})`}>
          <ellipse cx={8} cy={0} rx={40} ry={110} fill="rgba(0,0,0,0.22)" />
          <MotoTopDown variant="cb350rs" look={LOOKS.LATIF} frame={f} headlight={false} headYaw={-20} />
        </g>
        {/* the Captain: standing well outside the cones, off the riding path */}
        <g transform="translate(930 700)">
          <ellipse cx={6} cy={8} rx={46} ry={30} fill="rgba(0,0,0,0.25)" />
          <ellipse rx={44} ry={24} fill="#141415" /><ellipse cx={-34} cy={6} rx={10} ry={12} fill="#232326" /><ellipse cx={34} cy={6} rx={10} ry={12} fill="#232326" />
          <circle r={21} fill="#E3231F" /><path d="M -15 9 Q 0 21 15 9" stroke="#0D0D0D" strokeWidth={6} fill="none" />
        </g>
        <T x={930} y={768} t="OBSERVER" size={28} fill="#FFFFFF" rc="pd-obs" />
        {tag(0, 'CLOSED', PRACTICE.CLOSED)}{tag(1, 'DRY', PRACTICE.DRY)}{tag(2, 'LEVEL', PRACTICE.LEVEL)}{tag(3, 'NO TRAFFIC', PRACTICE.TRAFFIC)}
        <StepHead t="PRACTISE SLOWLY" k={pk(f, 3, 8)} />
      </FrameSvg>
    </AbsoluteFill>
  );
};

/** 9.4 end card: two lines, then the logo (PNG) and the handle */
export const EndCard: React.FC<{f: number; line2: number; handle: number}> = ({f, line2, handle}) => (
  <AbsoluteFill style={{background: '#0D0D0D', opacity: ramp(f, 0, 5, EASE.out)}}>
    <FrameSvg>
      <rect x={0} y={0} width={1080} height={1920} fill="#0D0D0D" />
      <rect x={0} y={520} width={1080 * ramp(f, 2, 12, EASE.out)} height={18} fill={C4.red} />
      <T x={540} y={690} t="RIDE WITH SKILL." size={104} face="head" maxW={940} fill="#FFFFFF" k={ramp(f, 4, 12, EASE.out)} rc="ec-1" />
      <T x={540} y={820} t="NOT EGO." size={132} face="head" maxW={940} fill={C4.red} k={ramp(f, line2, line2 + 8, EASE.out)} rc="ec-2" />
      <g opacity={ramp(f, handle, handle + 8)}>
        <rect x={300} y={1168} width={480} height={84} rx={42} fill="none" stroke="#FFFFFF" strokeWidth={3} />
        <T x={540} y={1224} t="Follow @r4ge.crew" size={42} fill="#FFFFFF" rc="ec-3" />
      </g>
    </FrameSvg>
    <AbsoluteFill style={{alignItems: 'center', top: 930, height: 190, opacity: ramp(f, handle - 8, handle)}}><Img src={staticFile('brand/r4ge-logo-white.png')} style={{height: 150}} /></AbsoluteFill>
  </AbsoluteFill>
);
