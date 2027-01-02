import React from 'react';
import {AbsoluteFill} from 'remotion';
import {RoadsideFix, FIX} from '../../../components/env/RoadsideFix';
import {MotoRider} from '../../../components/moto';
import {CaptainToCamera, RiderFront, type ArmPose} from '../../../components/characters';
import {BW_FILTER, Halftone} from '../../../components/fx/BrandTexture';
import {FONTS, POST} from '../../../brand/tokens';
import {EASE, ramp} from '../../../lib/anim';
import {SCENES, voWordOf, local} from '../timeline';
import {CARDS} from '../cues';
import {Blurred, Cam, LOOK, Place, bt, useSF} from './common';

/**
 * 5. THE MAN WITH A PLAN (shady lay-by). Latif's CB350RS has a small issue (on its stand, at a safe
 * spot, hazard triangle out); Plan's tool roll is laid out like an operating theatre.
 *  A  kit (freeze → card), "First aid, tools, puncture kit…" — Plan with the spanner.
 *  B  fix: ratchet + a 5-frame B&W flash-back to his scolding (callback).
 *  C  "Honestly, without him, we'd be a disaster management team."
 *  D  Plan's silent look (to camera).
 */
const SS = FIX.standSlots;
const KNEEL = FIX.kneel;

const Layby: React.FC<{f: number; plan: ArmPose; capt: ArmPose; planTurn?: number}> = ({f, plan, capt, planTurn = -0.3}) => (
  <RoadsideFix frame={f} triangle>
    <Place x={FIX.bike.x} y={FIX.bike.y} s={FIX.bike.s}>
      <MotoRider variant="cb350rs" look={null} frame={f} speed={0} />
    </Place>
    <Place x={SS[0].x} y={SS[0].y} s={SS[0].s}>
      <RiderFront look={LOOK.LATIF} frame={f} pose="phone" headTurn={0.2} />
    </Place>
    <Place x={SS[1].x} y={SS[1].y} s={SS[1].s}>
      <RiderFront look={LOOK.CAPTAIN} frame={f + 4} pose={capt} headTurn={-0.35} />
    </Place>
    <Place x={SS[2].x} y={SS[2].y} s={SS[2].s}>
      <RiderFront look={LOOK.NOMAD} frame={f + 9} pose="handsOnHips" headTurn={-0.4} />
    </Place>
    <Place x={KNEEL.x} y={KNEEL.y} s={KNEEL.s}>
      <RiderFront look={LOOK.PLAN} frame={f} pose={plan} headTurn={planTurn} headPitch={plan === 'tool' ? 0.25 : 0} />
    </Place>
  </RoadsideFix>
);

export const S5Fix: React.FC = () => {
  const f = useSF('fix');
  const fix = bt('fix', 'fix');
  const c09 = bt('fix', 'c09_disaster');
  const look = bt('fix', 'look');
  const kitWord = local('fix', voWordOf('e2_c08_patience', 'TOOLS'));
  const patience = local('fix', voWordOf('e2_c08_patience', 'PATIENCE'));

  // D — the look
  if (f >= look.from) {
    return (
      <AbsoluteFill>
        <Blurred>
          <Layby f={f} plan="crossed" capt="thumbsUp" />
        </Blurred>
        <CaptainToCamera frame={f - look.from} duration={look.len} look={LOOK.PLAN} pose="crossed" variant="deadpan" background="transparent" tiltAt={6} push={0.05} />
      </AbsoluteFill>
    );
  }

  // B — callback flash to the scolding (5 frames)
  if (f >= fix.from + 2 && f < fix.from + 7) {
    return (
      <AbsoluteFill style={{background: POST.red}}>
        <Halftone color={POST.halftone} />
        <AbsoluteFill style={{filter: BW_FILTER}}>
          <CaptainToCamera frame={20} duration={40} look={LOOK.PLAN} pose="scold" variant="deadpan" background="transparent" push={0} />
        </AbsoluteFill>
        <div style={{position: 'absolute', top: 300, width: '100%', textAlign: 'center', fontFamily: FONTS.post, fontWeight: 800, fontSize: 64, color: POST.ink, letterSpacing: 4}}>EARLIER…</div>
      </AbsoluteFill>
    );
  }

  // A + B + C — the lay-by
  const onKit = f >= Math.max(kitWord - 4, local('fix', CARDS.PLAN.out) + 4) && f < patience;
  const z = onKit ? 1.45 : f >= c09.from ? 1.12 : 1.18;
  const fy = onKit ? FIX.toolkit.cy - 120 : 1450;
  const fx = onKit ? FIX.toolkit.cx : 560;
  const plan: ArmPose = f >= c09.from ? (f >= c09.from + c09.len * 0.6 ? 'crossed' : 'idle') : f >= patience ? 'handsOnHips' : 'tool';
  const capt: ArmPose = f >= c09.from ? (f >= c09.from + 40 ? 'shrug' : 'thumbsUp') : 'crossed';
  return (
    <Cam s={z + 0.03 * ramp(f, 0, SCENES.fix.dur, EASE.inOut)} fx={fx} fy={fy}>
      <Layby f={f} plan={plan} capt={capt} planTurn={f >= patience && f < c09.from ? 0.5 : -0.3} />
    </Cam>
  );
};
