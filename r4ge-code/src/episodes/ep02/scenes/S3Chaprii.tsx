import React from 'react';
import {AbsoluteFill} from 'remotion';
import {HighwaySide, HIGHWAY} from '../../../components/env/HighwaySide';
import {ExpresswayChase, CHASE} from '../../../components/env/ExpresswayChase';
import {MotoRider} from '../../../components/moto';
import {RiderRear} from '../../../components/signals/RiderRear';
import {CaptainToCamera, RiderFront, type ArmPose} from '../../../components/characters';
import {Stamp} from '../../../components/hud/ep02';
import {EASE, noise1, ramp} from '../../../lib/anim';
import {FONTS, POST} from '../../../brand/tokens';
import {voWordOf} from '../timeline';
import {CARDS} from '../cues';
import {SCENES, local} from '../timeline';
import {BIKE_OF, Blurred, Cam, LOOK, Place, bt, btEnd, useSF, type Who} from './common';

/**
 * 3. THE CHAPRII (Kalyani Expressway).
 *  A  side tracking: the crew rides in formation; the R15 revs, surges out of line and drops back
 *     (freeze → intro card).
 *  B  chase cam behind the R15 weaving across the lane while the Captain holds the line ahead —
 *     "…came with a MotoGP contract." Brief and clearly disapproved (no stunt how-to).
 *  C  safe stop on the shoulder: Plan lectures (English, then Bengali + beep); the Chaprii shrinks.
 *  D  Captain, to camera: "Contract terminated." (stamp)
 * Everyone is in full gear; nobody else rides badly.
 */
const S = 2.2;
const G = HIGHWAY.laneY.near;
const GF = HIGHWAY.laneY.far;

const Formation: React.FC<{f: number; span: number}> = ({f, span}) => {
  // R15: a needless surge forward + a twitchy lane drift, then back in line
  const surge = Math.sin(Math.min(1, f / span) * Math.PI); // the card freezes it mid-surge
  const rx = 330 + 260 * surge + noise1(f / 6, 3) * 14;
  const lean = -2.5 * surge + noise1(f / 5, 9) * 0.8;
  return (
    <HighwaySide frame={f + 400} scroll={(f + 400) * 92} time="morning" dhabaSign={false} routeSign routeSignX={640} milestonePlace="KALYANI" milestoneRoad="SH 1" milestoneKm={31}>
      {/* far track: Captain leads, Plan sweeps */}
      <Place x={720} y={GF} s={S * HIGHWAY.farScale}>
        <MotoRider variant="ronin" look={LOOK.CAPTAIN} frame={f} speed={70} motionBlur headTilt={surge > 0.4 ? -6 : 0} />
      </Place>
      <Place x={60} y={GF} s={S * HIGHWAY.farScale}>
        <MotoRider variant="classic" livery="halcyon-green" look={LOOK.PLAN} frame={f + 5} speed={70} motionBlur headTilt={surge > 0.4 ? 5 : 0} />
      </Place>
      {/* near track: the R15 */}
      <Place x={rx} y={G + surge * 18} s={S}>
        <MotoRider variant="r15" look={LOOK.CHAPRII} frame={f} speed={70 + 30 * surge} motionBlur lean={lean} />
      </Place>
      <Place x={-260} y={G} s={S}>
        <MotoRider variant="himalayan" livery="hanle-black" look={LOOK.CREATOR} frame={f + 9} speed={70} motionBlur />
      </Place>
    </HighwaySide>
  );
};

const Chase: React.FC<{f: number}> = ({f}) => {
  // weaves across the lane line and back (the Captain's Ronin holds his line far ahead)
  const X = 30 + 95 * Math.sin(f / 13) + 30 * Math.sin(f / 5.3);
  const Z = 290 - 30 * Math.sin(f / 21);
  const p = CHASE.project(X, Z);
  const cap = CHASE.project(-20, 1700);
  const lat = CHASE.project(110, 1150);
  const tilt = 6 * Math.cos(f / 13);
  return (
    <ExpresswayChase frame={f} speed={75} signAt={5200}>
      <Place x={cap.x} y={cap.y} s={cap.s}>
        <RiderRear frame={f} pose="grip" look={LOOK.CAPTAIN} bike="ronin" />
      </Place>
      <Place x={lat.x} y={lat.y} s={lat.s}>
        <RiderRear frame={f + 7} pose="grip" look={LOOK.LATIF} bike="ronin" patch={false} />
      </Place>
      <Place x={p.x} y={p.y} s={p.s} rot={tilt}>
        <RiderRear frame={f} pose="grip" look={LOOK.CHAPRII} bike="r15" patch={false} />
      </Place>
    </ExpresswayChase>
  );
};

/** Shoulder stop: two-shot, Plan (left) vs the Chaprii (right); the rest behind. */
const Stop: React.FC<{f: number; plan: ArmPose; chap: ArmPose; capt: ArmPose; chapPitch?: number}> = ({f, plan, chap, capt, chapPitch = 0}) => {
  const s = HIGHWAY.pxPerCm * 1.02;
  const bikes: {who: Who; x: number}[] = [
    {who: 'PLAN', x: -330},
    {who: 'CHAPRII', x: 560},
  ];
  return (
    <HighwaySide frame={f} scroll={52000} time="morning" dhabaSign={false} speedBlur={0} noMilestones>
      {bikes.map((b) => (
        <Place key={b.who} x={b.x} y={GF + 6} s={S * HIGHWAY.farScale}>
          <MotoRider variant={BIKE_OF[b.who].variant} livery={BIKE_OF[b.who].livery} look={null} frame={f} speed={0} />
        </Place>
      ))}
      <Place x={560} y={G + 150} s={s * 1.05}>
        <RiderFront look={LOOK.CAPTAIN} frame={f} pose={capt} headTurn={-0.2} />
      </Place>
      <Place x={290} y={G + 300} s={s * 1.3}>
        <RiderFront look={LOOK.PLAN} frame={f} pose={plan} headTurn={0.55} />
      </Place>
      <Place x={800} y={G + 310} s={s * 1.3}>
        <RiderFront look={LOOK.CHAPRII} frame={f + 5} pose={chap} headTurn={-0.45} headPitch={chapPitch} />
      </Place>
    </HighwaySide>
  );
};

export const S3Chaprii: React.FC = () => {
  const f = useSF('chaprii');
  const stop = bt('chaprii', 'stop');
  const term = bt('chaprii', 'c05_terminated');
  const chaseFrom = local('chaprii', CARDS.CHAPRII.out) + 4;

  if (f < chaseFrom) return <Formation f={f} span={Math.round(bt('chaprii', 'rev').len * 1.4)} />;
  if (f < stop.from) return <Chase f={f - chaseFrom} />;

  if (f < term.from) {
    const p01 = bt('chaprii', 'p01_racetrack');
    const r01 = bt('chaprii', 'r01_control');
    const p02 = bt('chaprii', 'p02_matha');
    const plan: ArmPose = f >= p02.from ? 'scold' : f >= r01.from ? 'crossed' : f >= p01.from + 8 ? 'scold' : 'handsOnHips';
    const chap: ArmPose = f >= p02.from + 10 ? 'scolded' : f >= r01.from ? 'shrug' : 'handsOnHips';
    const z = f < r01.from ? 1.0 : f < p02.from ? 1.06 : 1.0 + 0.1 * ramp(f, p02.from, term.from, EASE.inOut);
    const fx = f >= r01.from && f < p02.from ? 760 : f >= p02.from ? 420 : 380;
    return (
      <Cam s={z} fx={fx} fy={1000}>
        <Stop f={f} plan={plan} chap={chap} capt={f >= p02.from ? 'facepalm' : 'crossed'} chapPitch={f >= btEnd('chaprii', 'p02_matha') ? 0.3 : 0} />
      </Cam>
    );
  }

  // D — Captain to camera; the "contract" gets stamped
  const t = f - term.from;
  const stampAt = local('chaprii', voWordOf('e2_c05_terminated', 'TERMINATED')) + 10 - term.from;
  const k = ramp(t, stampAt - 2, stampAt + 3, EASE.out);
  return (
    <AbsoluteFill>
      <Blurred>
        <Stop f={f} plan="crossed" chap="scolded" capt="crossed" />
      </Blurred>
      <CaptainToCamera frame={t} duration={SCENES.chaprii.dur - term.from} variant="deadpan" background="transparent" tiltAt={stampAt + 4} />
      <div
        style={{
          position: 'absolute',
          left: 170,
          top: 330,
          width: 740,
          padding: '34px 40px',
          background: '#F4F1EA',
          borderRadius: 10,
          boxShadow: '0 18px 40px rgba(0,0,0,0.45)',
          transform: `rotate(-4deg) translateY(${((1 - ramp(t, 0, 8, EASE.out)) * -60).toFixed(1)}px)`,
          opacity: ramp(t, 0, 6),
          fontFamily: FONTS.post,
          color: POST.ink,
        }}
      >
        <div style={{fontWeight: 800, fontSize: 52, letterSpacing: 1}}>MOTOGP CONTRACT</div>
        <div style={{fontWeight: 500, fontSize: 30, marginTop: 8, color: '#555'}}>Rider: The Chaprii · Status: imaginary</div>
        <div style={{position: 'absolute', right: 30, top: 70, transform: `rotate(-12deg) scale(${(2.2 - 1.2 * k).toFixed(3)})`, opacity: k}}>
          <Stamp text="TERMINATED" size={78} />
        </div>
      </div>
    </AbsoluteFill>
  );
};


