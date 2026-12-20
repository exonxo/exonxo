import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {DEFAULT_RIDERS, FORMATION, FormationDiagram, fitCamera, formationLayout, lerpCam} from '../../../components/formation';
import {WarnIcon, type WarnKind} from '../../../components/roadkit/signs';
import {TeachTitle} from '../../../components/hud/Teach';
import {CinematicTransition} from '../../../components/hud/CinematicTransition';
import {COLORS, FONTS} from '../../../brand/tokens';
import {EASE, ramp} from '../../../lib/anim';
import {local, voWordOf} from '../timeline';
import {FrameSvg, HeadlineScrim} from './common';

const L = (g: number) => local('single', g);
const ID = 'e1_s5_single';
/** Beats (local frames) — shared with the sound map. */
export const S5 = {
  bends: L(voWordOf(ID, 'BENDS')),
  narrow: L(voWordOf(ID, 'NARROW')),
  rough: L(voWordOf(ID, 'ROADS')) + 10,
  visibility: L(voWordOf(ID, 'POOR')),
  iconsOut: L(voWordOf(ID, 'SWITCH')) - 6,
  title: L(voWordOf(ID, 'SINGLE')) - 4,
  morph: L(voWordOf(ID, 'SWITCH')),
  two: L(voWordOf(ID, '2')),
  increase: L(voWordOf(ID, 'INCREASE')),
} as const;

/** Three riders: Captain, the ADV rider, and Bro — now riding properly (he is improving). */
const RIDERS = [DEFAULT_RIDERS[0], DEFAULT_RIDERS[1], DEFAULT_RIDERS[3]];
const SECOND_PX = 150;
const LEADER_Y = 480;

const ICONS: {kind: WarnKind; label: [string, string]; at: keyof typeof S5}[] = [
  {kind: 'rightBend', label: ['BENDS', ''], at: 'bends'},
  {kind: 'narrowRoad', label: ['NARROW', 'ROADS'], at: 'narrow'},
  {kind: 'roughRoad', label: ['ROUGH', 'SURFACE'], at: 'rough'},
  {kind: 'poorVisibility', label: ['POOR', 'VISIBILITY'], at: 'visibility'},
];

const Conditions: React.FC<{f: number}> = ({f}) => {
  const out = ramp(f, S5.iconsOut, S5.iconsOut + 10, EASE.in);
  if (out >= 1) return null;
  return (
    <>
      <AbsoluteFill style={{top: 250, height: 420, background: 'linear-gradient(180deg, rgba(13,13,13,0) 0%, rgba(13,13,13,0.85) 18%, rgba(13,13,13,0.85) 82%, rgba(13,13,13,0) 100%)', opacity: 1 - out}} />
      <FrameSvg style={{opacity: 1 - out}}>
        {ICONS.map((ic, i) => {
          const k = ramp(f, S5[ic.at], S5[ic.at] + 8, EASE.out);
          if (k <= 0) return null;
          const cx = 210 + i * 200;
          return (
            <g key={ic.kind} opacity={k} transform={`translate(${cx} ${420 - (1 - k) * 16}) scale(${(0.9 + 0.1 * k).toFixed(3)})`}>
              <WarnIcon kind={ic.kind} size={140} />
              <text x={0} y={108} textAnchor="middle" fontFamily={FONTS.body} fontWeight={800} fontSize={26} fill={COLORS.white}>
                <tspan x={0}>{ic.label[0]}</tspan>
                <tspan x={0} dy={30}>{ic.label[1]}</tspan>
              </text>
            </g>
          );
        })}
      </FrameSvg>
    </>
  );
};

export const S5Single: React.FC = () => {
  const f = useCurrentFrame();
  const single = ramp(f, S5.morph, S5.morph + 54, (x) => x); // linear: the kit's own phases ease each half
  const extra = ramp(f, S5.increase, S5.increase + 30, EASE.inOut);
  const base = {
    riders: RIDERS,
    secondPx: SECOND_PX,
    leaderY: LEADER_Y,
    bikeScale: 0.95,
    extraSec: 1,
    sideBySide: 0,
    pair: [2, 1] as [number, number],
    curve: 0,
    fracLeader: FORMATION.fracLeaderTrack,
    fracOffset: FORMATION.fracOffsetTrack,
    fracSingle: FORMATION.fracSingle,
  };
  const camStag = {s: 1.15, fx: 360, fy: LEADER_Y, x: 70};
  const camSingle = {...fitCamera(formationLayout({...base, single: 1, extra: 0}), 1150), x: 70};
  const camExtra = {...fitCamera(formationLayout({...base, single: 1, extra: 1}), 1150), x: 70};
  const cam = lerpCam(lerpCam(camStag, camSingle, EASE.inOut(ramp(f, S5.morph + 10, S5.morph + 60))), camExtra, extra);
  const dimsOn = ramp(f, S5.two, S5.two + 14);
  const gapLabel = extra > 0.5 ? '3s' : '2s+';
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <FormationDiagram
        frame={f}
        riders={RIDERS}
        secondPx={SECOND_PX}
        leaderY={LEADER_Y}
        bikeScale={0.95}
        single={single}
        extra={extra}
        camera={cam}
        numbers={1}
        dims={[
          {a: 0, b: 1, label: gapLabel, sub: extra > 0.5 ? 'MORE WHEN NEEDED' : undefined, progress: dimsOn, kind: 'side'},
          {a: 1, b: 2, label: gapLabel, progress: dimsOn, kind: 'side'},
        ]}
      />
      <Conditions f={f} />
      <HeadlineScrim k={ramp(f, S5.title - 4, S5.title + 4)} top={240} height={250} />
      <TeachTitle frame={f - S5.title} lines={['SINGLE FILE']} colors={[COLORS.white]} kicker={f < S5.two ? 'SWITCH TO' : extra > 0.3 ? 'MORE SPACE IN DIFFICULT CONDITIONS' : '2 SECONDS MINIMUM'} kickerColor={f < S5.two ? COLORS.white : extra > 0.3 ? COLORS.amber : COLORS.green} y={268} maxSize={96} />
      <CinematicTransition frame={f + 5} type="whip" duration={10} />
    </AbsoluteFill>
  );
};
