import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HighwaySide, HIGHWAY} from '../../../components/env/HighwaySide';
import {ActionFantasy, actionFantasyAnchor} from '../../../components/env/ActionFantasy';
import {Dhaba, DHABA} from '../../../components/env/Dhaba';
import {MotoRider, Motorcycle, BIKE} from '../../../components/moto';
import {RiderFront} from '../../../components/characters/RiderFront';
import {BRO, CAPTAIN, RIDER_ADV, RIDER_CLASSIC, RIDER_SPEED, RIDER_TOUR, RIDER_XTREME} from '../../../components/characters/looks';
import {ThoughtBubble} from '../../../components/hud/ThoughtBubble';
import {RouteMap} from '../../../components/hud/RouteMap';
import {Headline} from '../../../components/hud/Headline';
import {CinematicTransition} from '../../../components/hud/CinematicTransition';
import {ComicAccent} from '../../../components/fx/ComicAccents';
import {COLORS} from '../../../brand/tokens';
import {EASE, noise1, ramp} from '../../../lib/anim';
import {local, voEnd, voStart, voWord} from '../timeline';
import {Cam, FrameSvg, HeadlineScrim, Place, toPx} from './common';

const L = (g: number) => local('furious', g);
export const S4 = {
  bubble: L(voStart('08_furious')) - 14, // fantasy bubble grows from Bro's helmet
  tapIn: L(voEnd('08_furious')) - 8, // Captain's glove enters
  pop: L(voEnd('08_furious')) + 6, // poke -> POP
  map: L(voEnd('08_furious')) + 14, // route map
  regroup: L(voWord('09_plan', 4)) - 6, // "we'll REGROUP" -> planned stop
  headline: L(voWord('09_plan', 5)) + 2,
} as const;

const BRO_X = 150;
const BRO_S = 3.6;

const LostBro: React.FC<{f: number}> = ({f}) => {
  const look = Math.sin(f / 7) * 10 - 4;
  const helmet = toPx(BRO_X, HIGHWAY.laneY.near, BRO_S, BIKE.sport.pose.head as [number, number]);
  const tapK = ramp(f, S4.tapIn, S4.pop - 2, EASE.out);
  const away = ramp(f, S4.pop + 2, S4.map, EASE.in);
  return (
    <AbsoluteFill>
      <HighwaySide frame={f} scroll={f * 95} milestoneKm={37} dhabaSign={false}>
        <Place x={BRO_X} y={HIGHWAY.laneY.near} s={BRO_S}>
          <MotoRider variant="sport" look={BRO} frame={f} speed={60} motionBlur headTilt={look} />
        </Place>
      </HighwaySide>
      <ComicAccent kind="question" frame={f - 6} x={helmet.x + 40} y={helmet.y - 170} size={120} out={S4.bubble} />
      <ComicAccent kind="question" frame={f - 14} x={helmet.x + 150} y={helmet.y - 120} size={80} rotate={14} out={S4.bubble} />
      <ThoughtBubble frame={f - S4.bubble} x={70} y={290} w={880} h={760} from={{x: helmet.x + 30, y: helmet.y - 70}} popAt={S4.pop - S4.bubble}>
        <div style={{position: 'absolute', left: 110, top: 70, width: 660, height: 600}}>
        <ActionFantasy frame={f} width={660} height={600}>
          {(() => {
            const a = actionFantasyAnchor(660, 600);
            const hop = Math.sin(f / 6) * 8;
            return (
              <g transform={`translate(${a.x - 60} ${a.y + 180 + hop}) rotate(-14)`}>
                <Place x={-110} y={0} s={a.scale * 2.2}>
                  <MotoRider variant="sport" look={BRO} frame={f} speed={200} motionBlur headTilt={-6} />
                </Place>
              </g>
            );
          })()}
        </ActionFantasy>
        </div>
      </ThoughtBubble>
      {/* Captain's gloved hand pokes the bubble (mirrored so he reaches in from the right) */}
      {f >= S4.tapIn && (
        <FrameSvg style={{transform: `translateY(${away * 900}px)`}}>
          <Place x={1230 - tapK * 230} y={1860} s={6.2} flip>
            <RiderFront look={CAPTAIN} frame={f} pose="tap" headTurn={0.3} />
          </Place>
        </FrameSvg>
      )}
    </AbsoluteFill>
  );
};

const Regroup: React.FC<{f: number}> = ({f}) => {
  const s = DHABA.pxPerCm;
  const arrive = ramp(f, S4.regroup - 4, S4.regroup + 34, EASE.out);
  return (
    <Cam s={1.02} fx={540} fy={1300}>
      <Dhaba frame={f} variant="regroup">
        {/* the whole crew already parked and waiting (farthest row first) */}
        <Place x={-150} y={DHABA.backGroundY - 10} s={DHABA.backPxPerCm * 0.9}>
          <Motorcycle variant="classic" frame={0} headlight={false} />
        </Place>
        <Place x={150} y={DHABA.backGroundY - 10} s={DHABA.backPxPerCm * 0.9}>
          <Motorcycle variant="speed400" frame={0} headlight={false} />
        </Place>
        <Place x={430} y={DHABA.backGroundY - 10} s={DHABA.backPxPerCm * 0.9}>
          <Motorcycle variant="xtreme125" frame={0} headlight={false} />
        </Place>
        <Place x={DHABA.parkingX[1] - 40} y={DHABA.backGroundY} s={DHABA.backPxPerCm}>
          <Motorcycle variant="himalayan" frame={0} headlight={false} />
        </Place>
        <Place x={DHABA.parkingX[2] - 60} y={DHABA.backGroundY} s={DHABA.backPxPerCm}>
          <Motorcycle variant="ktm390adv" frame={0} headlight={false} />
        </Place>
        <Place x={120} y={DHABA.backGroundY - 6} s={DHABA.backPxPerCm * 0.9}>
          <RiderFront look={RIDER_CLASSIC} frame={f + 7} pose="crossed" headTurn={-0.3} />
        </Place>
        <Place x={330} y={DHABA.backGroundY - 6} s={DHABA.backPxPerCm * 0.9}>
          <RiderFront look={RIDER_SPEED} frame={f + 13} pose="idle" headTurn={-0.45} />
        </Place>
        <Place x={560} y={DHABA.backGroundY - 6} s={DHABA.backPxPerCm * 0.9}>
          <RiderFront look={RIDER_XTREME} frame={f + 3} pose="handsOnHips" headTurn={-0.35} />
        </Place>
        {/* group riders waiting off the road */}
        <Place x={DHABA.parkingX[1] + 300} y={DHABA.backGroundY + 4} s={DHABA.backPxPerCm}>
          <RiderFront look={RIDER_ADV} frame={f} pose="wave" headTurn={-0.4} />
        </Place>
        <Place x={DHABA.parkingX[2] + 220} y={DHABA.backGroundY + 4} s={DHABA.backPxPerCm}>
          <RiderFront look={RIDER_TOUR} frame={f + 20} pose="idle" headTurn={-0.3} />
        </Place>
        {/* Bro rolls in calmly at walking pace and stops */}
        <Place x={-700 + arrive * 760} y={DHABA.groundY} s={s}>
          <MotoRider variant="sport" look={BRO} frame={f} speed={(1 - arrive) * 12} headTilt={-4} />
        </Place>
        <Place x={880} y={DHABA.groundY} s={s}>
          <RiderFront look={CAPTAIN} frame={f} pose="thumbsUp" poseFrom="idle" poseMix={ramp(f, S4.regroup + 20, S4.regroup + 30)} headTurn={-0.5} />
        </Place>
      </Dhaba>
    </Cam>
  );
};

export const S4Furious: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      {f < S4.map ? <LostBro f={f} /> : f < S4.regroup ? null : <Regroup f={f} />}
      {f >= S4.map && f < S4.regroup + 4 && (
        <AbsoluteFill style={{background: COLORS.bg}}>
          <RouteMap frame={f - S4.map} startBro={6} travel={Math.max(12, S4.regroup - S4.map - 16)} broFrom={0.35} broTo={1} kmFrom={37} kmTo={42} speed={60} y={290} h={960} />
        </AbsoluteFill>
      )}
      {/* council fix: headline sits under the AAZAD HIND DHABA board, not on it */}
      <HeadlineScrim k={ramp(f, S4.headline - 6, S4.headline)} top={520} height={240} />
      <Headline frame={f - S4.headline} lines={["DON'T CHASE.", 'REGROUP SAFELY.']} highlight={[1]} y={628} maxSize={74} burst="none" />
      <CinematicTransition frame={f - (S4.map - 3)} type="ink-wipe" duration={8} />
      <CinematicTransition frame={f - (S4.regroup - 3)} type="whip" duration={6} />
    </AbsoluteFill>
  );
};
