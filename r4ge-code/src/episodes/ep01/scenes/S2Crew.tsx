import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Dhaba, DHABA} from '../../../components/env/Dhaba';
import {MotoRider} from '../../../components/moto';
import {RiderFront} from '../../../components/characters/RiderFront';
import {BRO, CAPTAIN, RIDER_ADV, RIDER_CLASSIC, RIDER_SPEED, RIDER_TOUR} from '../../../components/characters/looks';
import {Checklist, RoleTag} from '../../../components/hud/Teach';
import {RidePlanMap} from '../../../components/hud/RidePlanMap';
import {CinematicTransition} from '../../../components/hud/CinematicTransition';
import {COLORS, FONTS} from '../../../brand/tokens';
import {EASE, ramp} from '../../../lib/anim';
import {local, voWordOf} from '../timeline';
import {Cam, FrameSvg, Place} from './common';

const L = (g: number) => local('crew', g);
const ID = 'e1_s2_crew';
/** Beats (local frames) — shared with the sound map. */
export const S2 = {
  captain: L(voWordOf(ID, 'CAPTAIN')) - 2,
  sweep: L(voWordOf(ID, 'SWEEP')) + 2,
  order: L(voWordOf(ID, 'RIDER')) + 6,
  whip: L(voWordOf(ID, 'ROUTE')) - 10,
  map: L(voWordOf(ID, 'ROUTE')) - 6,
  route: L(voWordOf(ID, 'ROUTE')),
  fuel: L(voWordOf(ID, 'AND', 8)),
  regroup: L(voWordOf(ID, 'REGROUP')),
  plan: L(voWordOf(ID, "THAT'S")) - 10,
} as const;

// Briefing staging. The porch crew is shot through a 1.45x camera (bigger on a phone); the Captain
// stands in the un-zoomed foreground, bottom left. Screen x = CAM.fx + (x - CAM.fx) * CAM.s.
const CAM = {s: 1.45, fx: 600, fy: 1150};
const camPt = (x: number, y: number) => ({x: CAM.fx + (x - CAM.fx) * CAM.s, y: CAM.fy + (y - CAM.fy) * CAM.s});
const CAPT = {x: 215, g: 1680, s: 3.7};
const PORCH = {g: DHABA.backGroundY - 6, s: DHABA.backPxPerCm * 0.92};
const CREW: {x: number; look: typeof BRO; pose: 'idle' | 'crossed' | 'handsOnHips'; turn: number; off: number}[] = [
  {x: 455, look: RIDER_CLASSIC, pose: 'crossed', turn: -0.35, off: 7},
  {x: 560, look: BRO, pose: 'handsOnHips', turn: -0.4, off: 3},
  {x: 665, look: RIDER_TOUR, pose: 'idle', turn: -0.3, off: 13},
];
const SWEEP = {x: 780, g: DHABA.backGroundY - 2, s: DHABA.backPxPerCm * 0.95};

/** Ride order strip: CAPTAIN at the front ... SWEEP at the back (direction of travel = left). */
const RideOrder: React.FC<{frame: number; y: number}> = ({frame, y}) => {
  if (frame < 0) return null;
  const k = ramp(frame, 0, 10, EASE.out);
  const x0 = 150;
  const x1 = 870;
  const n = 6;
  return (
    <FrameSvg style={{opacity: k}}>
      <rect x={110} y={y - 62} width={800} height={130} rx={12} fill="rgba(13,13,13,0.84)" />
      <text x={130} y={y - 28} fill="rgba(245,245,245,0.7)" fontFamily={FONTS.mono} fontWeight={700} fontSize={22} letterSpacing="0.12em">
        ◀ DIRECTION OF TRAVEL
      </text>
      <line x1={x0} y1={y + 18} x2={x0 + (x1 - x0) * ramp(frame, 2, 14, EASE.inOut)} y2={y + 18} stroke="rgba(245,245,245,0.35)" strokeWidth={4} />
      {Array.from({length: n}, (_, i) => {
        const cx = x0 + ((x1 - x0) * i) / (n - 1);
        const first = i === 0;
        const last = i === n - 1;
        const s = ramp(frame, 3 + i * 2, 9 + i * 2, EASE.out);
        return (
          <g key={i} opacity={s}>
            <circle cx={cx} cy={y + 18} r={first || last ? 17 : 11} fill={first ? COLORS.red : last ? COLORS.hiVis : COLORS.white} stroke={COLORS.bg} strokeWidth={3} />
            {first && (
              <text x={cx - 22} y={y + 58} fill={COLORS.red} fontFamily={FONTS.body} fontWeight={900} fontSize={24}>
                CAPTAIN
              </text>
            )}
            {last && (
              <text x={cx + 22} y={y + 58} textAnchor="end" fill={COLORS.hiVis} fontFamily={FONTS.body} fontWeight={900} fontSize={24}>
                SWEEP
              </text>
            )}
          </g>
        );
      })}
    </FrameSvg>
  );
};

const Briefing: React.FC<{f: number}> = ({f}) => {
  const gesture = ramp(f, S2.captain - 6, S2.captain + 6, EASE.inOut);
  const toSweep = ramp(f, S2.sweep - 6, S2.sweep + 8, EASE.inOut);
  return (
    <AbsoluteFill>
      <Cam s={CAM.s} fx={CAM.fx} fy={CAM.fy}>
        <Dhaba frame={f + 40} variant="reality">
          {/* parked crew bikes behind */}
          <Place x={DHABA.parkingX[1] - 40} y={DHABA.backGroundY} s={DHABA.backPxPerCm}>
            <MotoRider variant="ronin" look={null} frame={0} speed={0} />
          </Place>
          <Place x={DHABA.parkingX[2] - 60} y={DHABA.backGroundY} s={DHABA.backPxPerCm}>
            <MotoRider variant="himalayan" look={null} frame={0} speed={0} />
          </Place>
          {CREW.map((c, i) => (
            <Place key={i} x={c.x} y={PORCH.g} s={PORCH.s}>
              <RiderFront look={c.look} frame={f + c.off} pose={c.pose} headTurn={c.turn} />
            </Place>
          ))}
          <Place x={SWEEP.x} y={SWEEP.g} s={SWEEP.s}>
            <RiderFront look={RIDER_ADV} frame={f + 11} pose={f >= S2.sweep ? 'wave' : 'idle'} poseFrom="idle" poseMix={ramp(f, S2.sweep, S2.sweep + 8)} headTurn={-0.3} />
          </Place>
        </Dhaba>
      </Cam>
      {/* Captain briefing (foreground): points to the crew, then toward the sweep at the back */}
      <FrameSvg>
        <Place x={CAPT.x} y={CAPT.g} s={CAPT.s}>
          <RiderFront look={CAPTAIN} frame={f} pose={gesture > 0.5 ? 'point' : 'idle'} poseFrom="idle" poseMix={gesture} headTurn={0.25 + 0.2 * toSweep} headTilt={-2 + Math.sin(f / 9) * 1.5} />
        </Place>
      </FrameSvg>
    </AbsoluteFill>
  );
};

export const S2Crew: React.FC = () => {
  const f = useCurrentFrame();
  const mapPhase = f >= S2.whip + 5;
  const dim = ramp(f, S2.whip, S2.map + 6);
  const capHead = {x: CAPT.x, y: CAPT.g - 172 * CAPT.s};
  const sweepHead = camPt(SWEEP.x - 4, SWEEP.g - 170 * SWEEP.s);
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <AbsoluteFill style={{filter: mapPhase ? `blur(${(6 * dim).toFixed(1)}px) brightness(${(1 - 0.55 * dim).toFixed(3)})` : undefined}}>
        <Briefing f={f} />
      </AbsoluteFill>
      {!mapPhase && (
        <>
          <RoleTag frame={f - S2.captain} title="CAPTAIN" sub="Sets the route and pace" x={96} y={930} w={420} accent={COLORS.red} target={{x: capHead.x + 40, y: capHead.y + 60}} from="bottom" />
          <RoleTag frame={f - S2.sweep} title="SWEEP RIDER" sub="Monitors the back of the group" x={440} y={440} w={470} accent={COLORS.hiVis} target={{x: sweepHead.x, y: sweepHead.y + 40}} from="bottom" />
          <RideOrder frame={f - S2.order} y={330} />
        </>
      )}
      {mapPhase && (
        <>
          <RidePlanMap
            frame={f - S2.map}
            x={170}
            y={262}
            w={740}
            h={640}
            title="RIDE PLAN"
            routeFrom={S2.route - S2.map}
            routeTo={S2.route - S2.map + 22}
            stops={[
              {u: 0, kind: 'start', title: 'START', sub: 'Aazad Hind Dhaba', at: S2.route - S2.map, side: 'right'},
              {u: 0.42, kind: 'fuel', title: 'FUEL STOP', sub: 'KM 38', at: S2.fuel - S2.map},
              {u: 1, kind: 'regroup', title: 'REGROUP POINT', sub: 'KM 64 · after the toll plaza', at: S2.regroup - S2.map, side: 'left'},
            ]}
          />
          <Checklist frame={f - S2.plan} title="PRE-RIDE CHECK" items={['Fuel', 'Riding gear', 'Motorcycle check', 'Route and signals']} tickAt={[8, 13, 18, 23]} x={170} y={922} w={740} columns={2} />
        </>
      )}
      <CinematicTransition frame={f - S2.whip} type="whip" duration={10} />
    </AbsoluteFill>
  );
};
