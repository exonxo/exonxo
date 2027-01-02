import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {KolkataMeetPoint, MEETPOINT} from '../components/env/KolkataMeetPoint';
import {LatifRoom, ROOM} from '../components/env/LatifRoom';
import {HIGHWAY, HighwaySide} from '../components/env/HighwaySide';
import {CHASE, ExpresswayChase} from '../components/env/ExpresswayChase';
import {SCENIC, ScenicStop} from '../components/env/ScenicStop';
import {FIX, RoadsideFix} from '../components/env/RoadsideFix';
import {REST, RestArea} from '../components/env/RestArea';
import {DHABA_TABLE, DhabaTableBack, DhabaTableFront} from '../components/env/DhabaTable';

/** Dev previews for the Ep02 "env2" workstream; each entry becomes composition "dev-env2-<id>" (1080x1920, 30 fps). */

/** Grey side-view bike stand-in in cm (rear-axle origin, facing right): ~205 cm long, 115 cm tall. */
const BikeStub: React.FC<{x: number; y: number; s: number; label?: string; flip?: boolean}> = ({x, y, s, label, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <ellipse cx={70} cy={0} rx={110} ry={5} fill="#000" opacity={0.25} />
    <path d="M -10 -62 L 40 -88 L 110 -92 L 140 -112 L 150 -60 L 60 -40 Z" fill="#7A7A7A" opacity={0.85} />
    <circle cx={0} cy={-31} r={31} fill="none" stroke="#1A1A1A" strokeWidth={6} />
    <circle cx={140} cy={-31} r={31} fill="none" stroke="#1A1A1A" strokeWidth={6} />
    {label && (
      <text x={70} y={-120} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={22} fill="#0D0D0D" transform={flip ? 'scale(-1 1) translate(-140 0)' : undefined}>{label}</text>
    )}
  </g>
);

/** Grey standing rider (front view, origin between the feet, ~178 cm). */
const RiderStub: React.FC<{x: number; y: number; s: number; label?: string}> = ({x, y, s, label}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={32} ry={5} fill="#000" opacity={0.25} />
    <rect x={-22} y={-92} width={18} height={92} rx={6} fill="#6E6E6E" />
    <rect x={4} y={-92} width={18} height={92} rx={6} fill="#6E6E6E" />
    <rect x={-27} y={-150} width={54} height={66} rx={14} fill="#808080" />
    <circle cx={0} cy={-163} r={16} fill="#5A5A5A" />
    {label && <text x={0} y={-118} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={13} fill="#FFFFFF">{label}</text>}
  </g>
);

/** Safe-area + caption-band guides and named ground lines. */
const Guides: React.FC<{lines: {y: number; label: string}[]; points?: {x: number; y: number; label: string}[]}> = ({lines, points = []}) => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
    <rect x={70} y={250} width={850} height={1250} fill="none" stroke="#35D07F" strokeWidth={2} strokeDasharray="8 8" opacity={0.7} />
    <rect x={0} y={1180} width={1080} height={300} fill="#FF3B2A" opacity={0.05} />
    <text x={78} y={1200} fontFamily="Inter" fontWeight={800} fontSize={18} fill="#FF3B2A" opacity={0.8}>caption band</text>
    {lines.map((l) => (
      <g key={l.label}>
        <line x1={0} x2={1080} y1={l.y} y2={l.y} stroke="#FF3B2A" strokeWidth={1.5} strokeDasharray="6 6" opacity={0.7} />
        <text x={1070} y={l.y - 6} textAnchor="end" fontFamily="Inter" fontWeight={800} fontSize={18} fill="#FF3B2A">{l.label}</text>
      </g>
    ))}
    {points.map((p) => (
      <g key={p.label}>
        <circle cx={p.x} cy={p.y} r={8} fill="none" stroke="#FF3B2A" strokeWidth={3} />
        <text x={p.x + 12} y={p.y - 10} fontFamily="Inter" fontWeight={800} fontSize={18} fill="#FF3B2A">{p.label}</text>
      </g>
    ))}
  </svg>
);

const MeetPoint: React.FC<{time: 'dawn' | 'sunrise'; guides?: boolean; empty?: boolean; lampOffAt?: number}> = ({time, guides = true, empty, lampOffAt}) => {
  const f = useCurrentFrame();
  const M = MEETPOINT;
  return (
    <AbsoluteFill>
      <KolkataMeetPoint frame={f} time={time} lampOffAt={lampOffAt}>
        {!empty && (
          <g>
            {M.bikeSlots.map((b, i) => (
              <BikeStub key={i} x={b.x} y={b.y} s={b.s} label={`bike ${i + 1}`} />
            ))}
            {M.riderSlots.map((r, i) => (
              <RiderStub key={i} x={r.x} y={r.y} s={r.s} label={`R${i + 1}`} />
            ))}
          </g>
        )}
      </KolkataMeetPoint>
      {guides && <Guides lines={[{y: M.backY, label: 'backY'}, {y: M.groundY, label: 'groundY'}, {y: M.kerbY, label: 'kerbY'}]} points={[{...M.lamp, label: 'lamp'}]} />}
    </AbsoluteFill>
  );
};

const Room: React.FC<{time: string; light?: number; phone?: boolean; guides?: boolean; empty?: boolean}> = ({time, light, phone, guides = true, empty}) => {
  const f = useCurrentFrame();
  const b = ROOM.bed;
  return (
    <AbsoluteFill>
      <LatifRoom frame={f} time={time} light={light} phoneLit={phone}>
        {!empty && (
          <g>
            <rect x={b.headX} y={b.y - 50 * b.s} width={b.footX - b.headX} height={50 * b.s} fill="#808080" opacity={0.6} stroke="#0D0D0D" strokeWidth={3} strokeDasharray="12 8" />
            <rect x={b.headX} y={b.y - 105 * b.s} width={12} height={105 * b.s} fill="#808080" opacity={0.6} />
            <text x={b.x} y={b.y - 20 * b.s} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={30} fill="#0D0D0D">LatifAsleep (bed)</text>
          </g>
        )}
      </LatifRoom>
      {guides && <Guides lines={[{y: ROOM.wallY, label: 'wallY'}, {y: ROOM.floorY, label: 'floorY / bed.y'}]} points={[{x: ROOM.clock.cx, y: ROOM.clock.cy, label: 'clock'}, {x: b.headX, y: b.y, label: 'bed.headX'}, {x: b.footX, y: b.y, label: 'footX'}]} />}
    </AbsoluteFill>
  );
};

/** Rear-view rider stand-in (chase cam), cm, ground contact at origin. */
const RearStub: React.FC<{x: number; y: number; s: number; label?: string}> = ({x, y, s, label}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={40} ry={6} fill="#000" opacity={0.3} />
    <rect x={-8} y={-62} width={16} height={62} rx={8} fill="#1A1A1A" />
    <rect x={-34} y={-110} width={68} height={40} rx={10} fill="#7A7A7A" />
    <rect x={-24} y={-160} width={48} height={60} rx={14} fill="#808080" />
    <circle cx={0} cy={-172} r={16} fill="#5A5A5A" />
    {label && <text x={0} y={-120} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={14} fill="#FFFFFF">{label}</text>}
  </g>
);

const Expressway: React.FC<{sign?: boolean; time?: 'morning' | 'golden'}> = ({sign = true, time = 'morning'}) => {
  const f = useCurrentFrame();
  const {laneY, pxPerCm, farScale} = HIGHWAY;
  return (
    <AbsoluteFill>
      <HighwaySide frame={f} scroll={f * 40} time={time} dhabaSign={false} routeSign={sign} routeSignX={760} milestonePlace="KALYANI" milestoneRoad="SH 1" milestoneKm={28}>
        <BikeStub x={560} y={laneY.far} s={pxPerCm * farScale} label="far lane" />
        <BikeStub x={80} y={laneY.near} s={pxPerCm} label="near lane" />
      </HighwaySide>
      <Guides lines={[{y: laneY.near, label: 'laneY.near'}, {y: laneY.far, label: 'laneY.far'}]} />
    </AbsoluteFill>
  );
};

const Chase: React.FC<{time?: 'morning' | 'golden'}> = ({time = 'morning'}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <ExpresswayChase frame={f} time={time} signAt={3600}>
        {CHASE.riders.map((r, i) => (
          <RearStub key={i} x={r.x} y={r.y} s={r.s} label={`R${i + 1}`} />
        ))}
      </ExpresswayChase>
      <Guides lines={[{y: CHASE.vanishingPoint.y, label: 'vanishing y'}]} />
    </AbsoluteFill>
  );
};

const Scenic: React.FC<{guides?: boolean; empty?: boolean}> = ({guides = true, empty}) => {
  const f = useCurrentFrame();
  const S = SCENIC;
  return (
    <AbsoluteFill>
      <ScenicStop frame={f} tripod>
        {!empty && (
          <g>
            {S.bikeSlots.map((b, i) => (
              <BikeStub key={i} x={b.x} y={b.y} s={b.s} label={`bike ${i + 1}`} />
            ))}
            {S.riderSlots.map((r, i) => (
              <RiderStub key={i} x={r.x} y={r.y} s={r.s} label={`R${i + 1}`} />
            ))}
          </g>
        )}
      </ScenicStop>
      {guides && <Guides lines={[{y: S.bankY, label: 'bankY'}, {y: S.groundY, label: 'groundY'}]} points={[{x: S.tripod.x, y: S.tripod.y, label: 'tripod'}, {...S.sun, label: 'sun'}]} />}
    </AbsoluteFill>
  );
};

const Fix: React.FC<{guides?: boolean; empty?: boolean; toolkit?: number}> = ({guides = true, empty, toolkit}) => {
  const f = useCurrentFrame();
  const k = FIX.kneel;
  return (
    <AbsoluteFill>
      <RoadsideFix frame={f} toolkit={toolkit ?? Math.min(1, f / 60)}>
        {!empty && (
          <g>
            <BikeStub x={FIX.bike.x} y={FIX.bike.y} s={FIX.bike.s} label="bike on stand" />
            <g transform={`translate(${k.x} ${k.y}) scale(${k.s})`}>
              <ellipse cx={0} cy={0} rx={40} ry={5} fill="#000" opacity={0.25} />
              <rect x={-26} y={-110} width={52} height={70} rx={14} fill="#808080" />
              <rect x={-24} y={-44} width={60} height={20} rx={8} fill="#6E6E6E" />
              <rect x={20} y={-44} width={18} height={44} rx={6} fill="#6E6E6E" />
              <circle cx={0} cy={-124} r={16} fill="#5A5A5A" />
              <text x={0} y={-80} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={12} fill="#fff">kneel</text>
            </g>
            {FIX.standSlots.map((r, i) => (
              <RiderStub key={i} x={r.x} y={r.y} s={r.s} label={`R${i + 1}`} />
            ))}
          </g>
        )}
      </RoadsideFix>
      {guides && <Guides lines={[{y: FIX.laybyY, label: 'laybyY'}, {y: FIX.groundY, label: 'groundY (bike)'}]} points={[{x: FIX.toolkit.cx, y: FIX.toolkit.cy, label: 'toolkit'}, {x: k.x, y: k.y, label: 'kneel'}, {...FIX.triangle, label: 'triangle'}]} />}
    </AbsoluteFill>
  );
};

const Rest: React.FC<{guides?: boolean; empty?: boolean}> = ({guides = true, empty}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <RestArea frame={f}>
        {!empty && (
          <g>
            {REST.bikeSlots.map((b, i) => (
              <BikeStub key={i} x={b.x} y={b.y} s={b.s} label={`bike ${i + 1}`} />
            ))}
            {REST.riderSlots.map((r, i) => (
              <RiderStub key={i} x={r.x} y={r.y} s={r.s} label={`R${i + 1}`} />
            ))}
          </g>
        )}
      </RestArea>
      {guides && <Guides lines={[{y: REST.stallY, label: 'stallY'}, {y: REST.backY, label: 'backY'}, {y: REST.frontY, label: 'frontY'}]} points={[{...REST.noSmoking, label: 'no smoking'}, {x: REST.bench.x0, y: REST.bench.seatY, label: 'bench seat'}]} />}
    </AbsoluteFill>
  );
};

/** Seated rider stand-in, front view: hips on the bench, torso + helmet above the table. */
const SeatedStub: React.FC<{x: number; label: string}> = ({x, label}) => {
  const T = DHABA_TABLE;
  const s = T.pxPerCm;
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <g transform={`translate(${x} ${T.seatY}) scale(${s})`}>
        <rect x={-27} y={-62} width={54} height={66} rx={14} fill="#808080" />
        <rect x={-34} y={-62} width={12} height={40} rx={6} fill="#6E6E6E" />
        <rect x={22} y={-62} width={12} height={40} rx={6} fill="#6E6E6E" />
        <circle cx={0} cy={-80} r={15} fill="#5A5A5A" />
        <text x={0} y={-40} textAnchor="middle" fontFamily="Inter" fontWeight={900} fontSize={11} fill="#fff">{label}</text>
      </g>
    </svg>
  );
};

const Table: React.FC<{guides?: boolean; empty?: boolean; food?: 'full' | 'eaten'}> = ({guides = true, empty, food}) => {
  const f = useCurrentFrame();
  const T = DHABA_TABLE;
  return (
    <AbsoluteFill>
      <DhabaTableBack frame={f} />
      {!empty && T.seatX.map((x, i) => <SeatedStub key={i} x={x} label={`S${i + 1}`} />)}
      <DhabaTableFront frame={f} food={food} />
      {guides && <Guides lines={[{y: T.helmetTopY, label: 'helmetTopY'}, {y: T.shoulderY, label: 'shoulderY'}, {y: T.tableY, label: 'tableY'}, {y: T.seatY, label: 'seatY (hidden)'}, {y: T.nearEdgeY, label: 'nearEdgeY'}]} points={T.seatX.map((x, i) => ({x, y: T.tableY, label: `seat${i + 1}`}))} />}
    </AbsoluteFill>
  );
};

export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'meetpoint', component: () => <MeetPoint time="dawn" />, durationInFrames: 120},
  {id: 'meetpoint-empty', component: () => <MeetPoint time="dawn" guides={false} empty />, durationInFrames: 120},
  {id: 'meetpoint-sunrise', component: () => <MeetPoint time="sunrise" guides={false} />, durationInFrames: 120},
  {id: 'room', component: () => <Room time="6:20" phone />, durationInFrames: 120},
  {id: 'room-empty', component: () => <Room time="6:00" guides={false} empty />, durationInFrames: 120},
  {id: 'room-later', component: () => <Room time="6:45" light={1} guides={false} />, durationInFrames: 120},
  {id: 'expressway', component: () => <Expressway />, durationInFrames: 150},
  {id: 'expressway-golden', component: () => <Expressway time="golden" />, durationInFrames: 150},
  {id: 'chase', component: () => <Chase />, durationInFrames: 150},
  {id: 'chase-golden', component: () => <Chase time="golden" />, durationInFrames: 150},
  {id: 'scenic', component: () => <Scenic />, durationInFrames: 150},
  {id: 'scenic-empty', component: () => <Scenic guides={false} empty />, durationInFrames: 150},
  {id: 'fix', component: () => <Fix toolkit={1} />, durationInFrames: 120},
  {id: 'fix-empty', component: () => <Fix guides={false} empty />, durationInFrames: 120},
  {id: 'rest', component: () => <Rest />, durationInFrames: 120},
  {id: 'rest-empty', component: () => <Rest guides={false} empty />, durationInFrames: 120},
  {id: 'table', component: () => <Table />, durationInFrames: 120},
  {id: 'table-empty', component: () => <Table guides={false} empty />, durationInFrames: 120},
  {id: 'table-eaten', component: () => <Table guides={false} food="eaten" />, durationInFrames: 120},
  {id: 'meetpoint-lampoff', component: () => <MeetPoint time="dawn" guides={false} empty lampOffAt={30} />, durationInFrames: 90},
];
