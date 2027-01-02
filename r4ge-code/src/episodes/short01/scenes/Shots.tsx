import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {BIKE, Motorcycle} from '../../../components/moto';
import {poseOf} from '../../../components/edu4/ControlledStopDemonstration';
import {BrakeLeverCloseup} from '../../../components/edu4/Closeups';
import {ReactionTimeComparison} from '../../../components/edu4/ReactionTimeComparison';
import {C4, Pill, Stage, T, pk} from '../../../components/edu4/kit';
import {HIGHWAY, HighwaySide} from '../../../components/env/HighwaySide';
import {EASE, ramp, shake} from '../../../lib/anim';
import {Inset} from '../../ep03b/scenes/b_insets';
import {RigBike, laneCam, mixCam} from '../../ep03b/scenes/b_rig';
import {PadPair} from '../../ep04/scenes/PadPair';
import {HERO, S5Hero} from '../../ep04/scenes/S5Hero';
import {ABS, EYES, FOL, HOOK, LEV, MET, TWO, bt, metresAt} from '../beats';
import {BIKE_OF, Cam, FrameSvg, LOOK, Place, useSF} from './common';
import {PromiseBand, RiderPOV} from './pov';

const HS = HIGHWAY.pxPerCm * HIGHWAY.farScale; // px per cm in the far lane
const LY = HIGHWAY.laneY.far;

/* 1 */
export const Hook: React.FC = () => {
  const f = useSF();
  const lit = ramp(f, HOOK.LIGHTS, HOOK.LIGHTS + 2);
  return (
    <AbsoluteFill>
      <RiderPOV f={f} dist={f * 56} gap={1350 - 7 * f - 0.07 * f * f} brake={lit} focus={1} shakeY={2 * Math.sin(f * 1.1)} />
      <PromiseBand k={1 + 0.03 * Math.sin(Math.PI * ramp(f, 0, 6))} />
    </AbsoluteFill>
  );
};

/* 2: the strip painted behind the front tyre is true to the world scale of the road */
export const Metres: React.FC = () => {
  const f = useSF();
  const m = metresAt(f);
  const px = m * 100 * HS;
  const x = 470;
  const front = x + (BIKE.r15.wheelbase + BIKE.r15.frontR) * HS * 0.8;
  const s = HS * 0.8;
  const k = 0.8; // camera framing: everything on the road shares one scale
  const start = front - px * k;
  const n = (i: number) => ramp(f, MET.B + i * 1.6, MET.B + 5 + i * 1.6, EASE.out);
  return (
    <AbsoluteFill>
      <Cam s={1.06} fx={540} fy={(1228 - LY * 1.06) / (1 - 1.06)}>
        <HighwaySide frame={f} scroll={2600 + px * k} speedBlur={0.4} dhabaSign={false} noMilestones noLaneLine condition="highway">
          <path d={`M ${Math.max(-60, start)} ${LY - 8} H ${front} V ${LY + 26} H ${Math.max(-60, start)} Z`} fill={C4.red} opacity={0.92} />
          {Array.from({length: 17}, (_, i) => {
            const q = start + (i + 1) * 100 * HS * k;
            return q > -80 && q < front ? <g key={i}><path d={`M ${q} ${LY - 8} v 34`} stroke="#FFFFFF" strokeWidth={5} /><T x={q - 14} y={LY + 18} t={`${i + 1}`} size={27} face="mono" anchor="end" fill="#FFFFFF" rc={`m-${i}`} /></g> : null;
          })}
          <Place x={x} y={LY} s={s}><RigBike variant="r15" livery={BIKE_OF.CHAPRII.livery} look={LOOK.CHAPRII} frame={f} distCm={m * 100} pose={poseOf('CHAPRII')} headTilt={16} /></Place>
        </HighwaySide>
      </Cam>
      <FrameSvg>
        <rect x={72} y={236} width={936} height={250} rx={28} fill="rgba(22,21,22,0.94)" />
        <T x={104} y={412} t={m >= 16.6 ? '~17 M' : `${m.toFixed(0)} M`} size={176} face="head" anchor="start" fill={C4.red} maxW={440} rc="mt-n" />
        <T x={976} y={330} t="1 SECOND" size={52} face="head" anchor="end" fill="#FFFFFF" rc="mt-1" />
        <T x={976} y={392} t="AT 60 KM/H" size={42} anchor="end" fill="#FFFFFF" rc="mt-2" />
        <rect x={104} y={446} width={872} height={16} rx={8} fill="#44474E" /><rect x={104} y={446} width={Math.max(1, 872 * m / 16.7)} height={16} rx={8} fill={C4.amber} />
        {f >= MET.B - 2 ? (
          <g>
            <rect x={72} y={510} width={936} height={150} rx={24} fill="#F4F1EA" opacity={n(0)} />
            {Array.from({length: 8}, (_, i) => <g key={i} opacity={n(i)}><Place x={94 + i * 113} y={620} s={0.5}><Motorcycle variant="r15" livery={BIKE_OF.CHAPRII.livery} frame={0} speed={0} headlight={false} /></Place></g>)}
            <T x={540} y={649} t="ABOUT 8 BIKES, NOSE TO TAIL" size={25} rc="mt-8" k={n(8)} />
          </g>
        ) : null}
        <Pill x={540} y={724} t="EYES ON THE PHONE" size={42} bg={C4.red} k={pk(f, MET.NOT - 2, 8)} rc="mt-p" />
      </FrameSvg>
    </AbsoluteFill>
  );
};

/* 3 */
export const Lever: React.FC = () => {
  const f = useSF();
  const foc = 1 - ramp(f, 4, 12, EASE.inOut);
  const j = shake(f, 6, 12, 5, 6);
  const k = pk(f, 6, 9);
  return (
    <AbsoluteFill>
      <RiderPOV f={f} dist={3080 + f * 50} gap={720 - 2.2 * f} brake={1} focus={foc} shakeY={j.y} />
      <FrameSvg>
        <Inset cx={540} cy={530} r={208} k={k} rim={C4.red}><BrakeLeverCloseup look={LOOK.CHAPRII} throttle={0} reach={0} squeeze={0} dial={false} /></Inset>
        <Pill x={540} y={262} t="BRAKES: NOT YET" size={66} face="head" bg={C4.red} k={pk(f, LEV.NOT - 4, 8)} rc="lv-2" />
      </FrameSvg>
    </AbsoluteFill>
  );
};

/* 4 */
export const Two: React.FC = () => {
  const f = useSF();
  return <Stage roadY={1236}><ReactionTimeComparison f={f} cueAt={TWO.CUE} secFrom={TWO.S0} secTo={TWO.S1} stopAt={TWO.STOP} metresAt={TWO.M} alertAt={9999} /></Stage>;
};

/* 5 */
export const Abs: React.FC = () => {
  const f = useSF();
  const r = bt('abs', 'r01_abs');
  const cap = f >= ABS.CAP;
  const gone = ramp(f, ABS.CAP + 2, ABS.CAP + 10, EASE.out);
  const works = ramp(f, ABS.AFTER - 3, ABS.AFTER + 6, EASE.out);
  return (
    <AbsoluteFill>
      <PadPair f={f} cam={cap ? mixCam(laneCam(1.5, 800, 1262), laneCam(1.62, 800, 1262), ramp(f, ABS.CAP, ABS.CAP + 100)) : laneCam(1.7, 290, 1262)}
        chap={{pose: 'thumbsUp', poseFrom: 'handsOnHips', mix: ramp(f, r.from, r.from + 9, EASE.inOut), turn: 0.3, mood: 'happy', emote: {kind: 'sparkle', at: 2, dur: 60, side: -1, size: 1.2}}}
        cap={{pose: 'scold', poseFrom: 'crossed', mix: ramp(f, ABS.CAP + 4, ABS.CAP + 14, EASE.inOut), turn: -0.35, mood: 'deadpan'}} />
      <FrameSvg>
        {!cap ? <Pill x={540} y={330} t="“I HAVE ABS!”" size={78} face="head" k={pk(f, 4, 8)} rc="ab-0" /> : (
          <g>
            <rect x={72} y={250} width={936} height={286} rx={28} fill="rgba(22,21,22,0.94)" />
            <rect x={104} y={332} width={480 * gone} height={96} fill={C4.red} />
            {works > 0 ? <rect x={584} y={332} width={392 * works} height={96} fill={C4.good} /> : null}
            <T x={104} y={308} t="LOOKING AWAY" size={32} anchor="start" fill="#FFFFFF" k={gone} rc="ab-1" />
            <T x={976} y={308} t="BRAKING" size={32} anchor="end" fill="#FFFFFF" k={works} rc="ab-2" />
            <T x={344} y={398} t="~17 M GONE" size={50} face="head" maxW={440} fill="#FFFFFF" k={gone} rc="ab-3" />
            <T x={780} y={396} t="ABS HELPS HERE" size={40} face="head" maxW={350} k={works} rc="ab-4" />
            <T x={540} y={496} t={"ABS CAN'T UNDO THE FIRST PART"} size={40} fill={C4.amber} maxW={860} k={ramp(f, ABS.GIVE, ABS.GIVE + 8)} rc="ab-5" />
          </g>
        )}
      </FrameSvg>
    </AbsoluteFill>
  );
};

/* 6: a real shot from the stopping lesson plays behind the follow line */
export const Follow: React.FC = () => {
  const f = useSF();
  return (
    <AbsoluteFill>
      <Sequence from={-(HERO.RP + 8)} layout="none"><S5Hero /></Sequence>
      <FrameSvg>
        <Pill x={540} y={176} t="NEXT: HOW TO STOP" size={54} face="head" bg={C4.ink} k={f < FOL.F - 3 ? pk(f, 5, 8) : 0} rc="fo-1" />
        <Pill x={540} y={176} t="FOLLOW @r4ge.crew" size={58} face="label" bg={C4.red} k={f >= FOL.F - 3 ? pk(f, FOL.F - 3, 9) : 0} rc="fo-2" />
      </FrameSvg>
    </AbsoluteFill>
  );
};

/* 7: the hook's view again, fixed: phone gone, road sharp, two seconds of space, brake lights seen in time */
export const Eyes: React.FC = () => {
  const f = useSF();
  if (f >= EYES.SEND - 3) return <Send f={f} />;
  const up = ramp(f, EYES.UP - 4, EYES.UP + 6, EASE.inOut);
  const lit = ramp(f, EYES.UP + 12, EYES.UP + 14);
  return (
    <AbsoluteFill>
      <RiderPOV f={f} dist={9000 + 54 * f} gap={3400} brake={lit} focus={1 - up} away={ramp(f, EYES.AWAY, EYES.AWAY + 15, EASE.in)} shakeY={1.5 * Math.sin(f * 1.1)} />
      <FrameSvg>
        <Pill x={540} y={330} t="PHONE AWAY." size={92} face="head" bg={C4.ink} k={pk(f, EYES.AWAY, 8)} rc="ey-1" />
        <Pill x={540} y={500} t="EYES UP." size={92} face="head" bg={C4.good} fg={C4.ink} k={pk(f, EYES.UP, 8)} rc="ey-2" />
        <Pill x={540} y={1130} t="2 SECONDS OF SPACE" size={40} bg={C4.ink} k={pk(f, EYES.UP + 8, 8)} rc="ey-5" />
      </FrameSvg>
    </AbsoluteFill>
  );
};
/** the pocket buzzes; the rider keeps looking ahead */
const Send: React.FC<{f: number}> = ({f}) => {
  const d = 30 * f;
  const buzz = [EYES.SEND + 6, EYES.SEND + 34, EYES.SEND + 62].map((a) => ramp(f, a, a + 3) * (1 - ramp(f, a + 12, a + 16))).reduce((a, b) => a + b, 0);
  return (
    <AbsoluteFill>
      <Cam s={1.06} fx={540} fy={(1228 - LY * 1.06) / (1 - 1.06)}>
        <HighwaySide frame={f} scroll={5200 + d} speedBlur={0.3} dhabaSign={false} noMilestones noLaneLine condition="highway">
          <Place x={300} y={LY} s={HS * 0.88}>
            <RigBike variant="r15" livery={BIKE_OF.CHAPRII.livery} look={LOOK.CHAPRII} frame={f} distCm={d / HS} pose={poseOf('CHAPRII')} headTilt={-2} />
            {buzz > 0 ? <g opacity={Math.min(1, buzz)} fill="none" stroke="#FFFFFF" strokeWidth={2.6} strokeLinecap="round"><path d="M 14 -96 q -6 8 0 16 M 7 -101 q -10 13 0 26 M 40 -99 q 6 8 0 16 M 47 -104 q 10 13 0 26" /></g> : null}
          </Place>
        </HighwaySide>
      </Cam>
      <FrameSvg>
        <Pill x={540} y={330} t="SEND THIS TO" size={74} face="head" bg={C4.ink} k={pk(f, EYES.SEND - 2, 8)} rc="ey-3" />
        <Pill x={540} y={470} t="THAT ONE FRIEND" size={70} face="head" bg={C4.red} k={pk(f, EYES.SEND + 10, 8)} rc="ey-4" />
      </FrameSvg>
    </AbsoluteFill>
  );
};
