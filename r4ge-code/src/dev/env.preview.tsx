import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HIGHWAY, HighwaySide} from '../components/env/HighwaySide';
import {DHABA, Dhaba} from '../components/env/Dhaba';
import {RACE, RaceFantasy} from '../components/env/RaceFantasy';
import {ActionFantasy, actionFantasyAnchor} from '../components/env/ActionFantasy';
import {GHAT, GhatRoad} from '../components/env/GhatRoad';
import {STAGE, SignatureStage} from '../components/env/SignatureStage';
import {TOPDOWN, TopDownRoad, topDownHeading, topDownLaneX} from '../components/env/TopDownRoad';

/** Dev previews owned by the "env" workstream. Each entry is registered in Root as a composition
 *  with id "dev-env-<id>" (1080x1920, 30fps). */

/** Grey stand-in for a bike + seated rider (side view), ground contact at (x, y). */
const Placeholder: React.FC<{x: number; y: number; pxPerCm: number; label?: string; w?: number; h?: number}> = ({x, y, pxPerCm, label, w = 200, h = 170}) => (
  <g>
    <rect x={x} y={y - h * pxPerCm} width={w * pxPerCm} height={h * pxPerCm} fill="#808080" opacity={0.55} stroke="#0D0D0D" strokeWidth={3} strokeDasharray="14 10" />
    <circle cx={x + 30 * pxPerCm} cy={y - 30 * pxPerCm} r={30 * pxPerCm} fill="none" stroke="#0D0D0D" strokeWidth={3} />
    <circle cx={x + 170 * pxPerCm} cy={y - 30 * pxPerCm} r={30 * pxPerCm} fill="none" stroke="#0D0D0D" strokeWidth={3} />
    {label && (
      <text x={x + 10} y={y - h * pxPerCm + 40} fontFamily="Inter" fontWeight={900} fontSize={32} fill="#0D0D0D">{label}</text>
    )}
  </g>
);

const Guides: React.FC<{lines: number[]}> = ({lines}) => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
    <rect x={70} y={250} width={850} height={1250} fill="none" stroke="#35D07F" strokeWidth={2} strokeDasharray="8 8" opacity={0.6} />
    {lines.map((y) => (
      <line key={y} x1={0} x2={1080} y1={y} y2={y} stroke="#FF3B2A" strokeWidth={1.5} strokeDasharray="6 6" opacity={0.6} />
    ))}
  </svg>
);

const Highway: React.FC<{time: 'morning' | 'golden'}> = ({time}) => {
  const f = useCurrentFrame();
  const scroll = f * 60;
  const {laneY, pxPerCm, farScale} = HIGHWAY;
  return (
    <AbsoluteFill>
      <HighwaySide frame={f} scroll={scroll} time={time}>
        <Placeholder x={560} y={laneY.far} pxPerCm={pxPerCm * farScale} label="far lane" />
        <Placeholder x={60} y={laneY.near} pxPerCm={pxPerCm} label="near lane" />
      </HighwaySide>
      <Guides lines={[laneY.near, laneY.far]} />
    </AbsoluteFill>
  );
};

/** Top-down bike stand-in (80 x 210 cm) facing up. */
const TopBike: React.FC<{x: number; y: number; rot?: number; s?: number; c?: string}> = ({x, y, rot = 0, s = 1, c = '#808080'}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-40} y={-105} width={80} height={210} rx={34} fill={c} opacity={0.8} stroke="#0D0D0D" strokeWidth={4} />
    <circle cx={0} cy={-10} r={16} fill="#0D0D0D" />
  </g>
);

const TopDown: React.FC<{time: 'day' | 'golden'; curve: number; truck?: boolean}> = ({time, curve, truck}) => {
  const f = useCurrentFrame();
  const scroll = f * 30;
  const k = TOPDOWN.pxPerCm;
  const riders = [
    {frac: 0.67, y: 520, c: '#FF3B2A'},
    {frac: 0.33, y: 820, c: '#808080'},
    {frac: 0.67, y: 1120, c: '#2E6BFF'},
    {frac: 0.33, y: 1420, c: '#808080'},
  ];
  return (
    <AbsoluteFill>
      <TopDownRoad frame={f} scroll={scroll} time={time} curve={curve} showOncomingTruck={truck}>
        {riders.map((r, i) => (
          <TopBike key={i} x={topDownLaneX('our', r.frac, r.y, curve)} y={r.y} rot={topDownHeading(r.y, curve)} s={k} c={r.c} />
        ))}
      </TopDownRoad>
    </AbsoluteFill>
  );
};

/** Standing character stand-in (front view, ~178 cm), origin between the feet. */
const Standing: React.FC<{x: number; y: number; pxPerCm: number; label?: string}> = ({x, y, pxPerCm, label}) => (
  <g>
    <rect x={x - 28 * pxPerCm} y={y - 150 * pxPerCm} width={56 * pxPerCm} height={150 * pxPerCm} rx={10} fill="#808080" opacity={0.6} stroke="#0D0D0D" strokeWidth={3} strokeDasharray="14 10" />
    <circle cx={x} cy={y - 162 * pxPerCm} r={16 * pxPerCm} fill="#808080" opacity={0.6} stroke="#0D0D0D" strokeWidth={3} />
    {label && <text x={x} y={y - 80 * pxPerCm} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#0D0D0D">{label}</text>}
  </g>
);

const DhabaPreview: React.FC<{variant: 'reality' | 'regroup'; fg?: boolean}> = ({variant, fg}) => {
  const f = useCurrentFrame();
  const {groundY, pxPerCm, parkingX} = DHABA;
  return (
    <AbsoluteFill>
      <Dhaba frame={f} variant={variant} foreground={fg} clinkAt={fg ? 45 : undefined}>
        {(variant === 'regroup' ? parkingX : parkingX.slice(0, 2)).map((x, i) => (
          <Placeholder key={i} x={x} y={groundY + i * 40} pxPerCm={pxPerCm} label={`bike ${i + 1}`} />
        ))}
        {variant === 'reality' && <Standing x={900} y={groundY + 60} pxPerCm={pxPerCm} label="CAPT" />}
      </Dhaba>
      {!fg && <Guides lines={[groundY]} />}
    </AbsoluteFill>
  );
};

const RacePreview: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <RaceFantasy frame={f}>
        <Placeholder x={200} y={RACE.groundY} pxPerCm={RACE.pxPerCm} label="BRO #07" />
      </RaceFantasy>
      <Guides lines={[RACE.groundY]} />
    </AbsoluteFill>
  );
};

/** ActionFantasy shown inside a rough bubble-sized box (the hud ThoughtBubble clips it for real). */
const ActionPreview: React.FC = () => {
  const f = useCurrentFrame();
  const w = 900;
  const h = 760;
  const a = actionFantasyAnchor(w, h);
  return (
    <AbsoluteFill style={{background: '#EDE7DC', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{width: w, height: h, borderRadius: 120, overflow: 'hidden', border: '8px solid #0D0D0D'}}>
        <ActionFantasy frame={f} width={w} height={h}>
          <g transform={`translate(${a.x} ${a.y}) rotate(-12)`}>
            <rect x={-200 * a.scale * 1.6} y={-110 * a.scale * 1.6} width={400 * a.scale * 1.6} height={180 * a.scale * 1.6} rx={40} fill="#0D0D0D" opacity={0.75} />
            <text x={0} y={0} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={34} fill="#fff">BRO (mid-air)</text>
          </g>
        </ActionFantasy>
      </div>
    </AbsoluteFill>
  );
};

const GhatPreview: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <GhatRoad frame={f} scroll={f * 40}>
        <Placeholder x={80} y={GHAT.groundY} pxPerCm={GHAT.pxPerCm * 0.8} label="rider 1" />
        <Placeholder x={560} y={GHAT.groundY} pxPerCm={GHAT.pxPerCm * 0.8} label="rider 2" />
      </GhatRoad>
      <Guides lines={[GHAT.groundY]} />
    </AbsoluteFill>
  );
};

const StagePreview: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <SignatureStage frame={f}>
        <Placeholder x={360} y={STAGE.groundY} pxPerCm={STAGE.pxPerCm} w={200} h={110} label="RONIN" />
        <Standing x={300} y={STAGE.groundY + 20} pxPerCm={STAGE.pxPerCm} label="CAPT" />
      </SignatureStage>
      <Guides lines={[STAGE.groundY]} />
    </AbsoluteFill>
  );
};

export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'highway', component: () => <Highway time="morning" />, durationInFrames: 90},
  {id: 'topdown', component: () => <TopDown time="day" curve={0} truck />, durationInFrames: 90},
  {id: 'topdown-golden', component: () => <TopDown time="golden" curve={0.6} />, durationInFrames: 90},
  {id: 'dhaba', component: () => <DhabaPreview variant="reality" />, durationInFrames: 90},
  {id: 'dhaba-fg', component: () => <DhabaPreview variant="reality" fg />, durationInFrames: 90},
  {id: 'dhaba-regroup', component: () => <DhabaPreview variant="regroup" />, durationInFrames: 90},
  {id: 'race', component: RacePreview, durationInFrames: 90},
  {id: 'action', component: ActionPreview, durationInFrames: 90},
  {id: 'ghat', component: GhatPreview, durationInFrames: 90},
  {id: 'stage', component: StagePreview, durationInFrames: 90},
  {id: 'highway-golden', component: () => <Highway time="golden" />, durationInFrames: 90},
];
