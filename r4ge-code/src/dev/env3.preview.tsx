import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {BIKE, MotoRider} from '../components/moto';
import {CAPTAIN, CHAPRII, CREATOR, LATIF, NOMAD, PLAN, RiderFront} from '../components/characters';
import {TRAIL_ENTRANCE, TrailEntrance} from '../components/env/ep03/TrailEntrance';
import {PRACTICE, PracticeGround, type PracticeFocus} from '../components/env/ep03/PracticeGround';
import {PRACTICE_LANE, PracticeLane} from '../components/env/ep03/PracticeLane';
import {EASY_TRAIL, EasyTrail} from '../components/env/ep03/EasyTrail';
import {TRAIL_CHASE, TrailChase} from '../components/env/ep03/TrailChase';
import {ROUGH_ROAD, RoughRoadShowcase} from '../components/env/ep03/RoughRoadShowcase';
import {RiderRear} from '../components/signals/RiderRear';
import {CONE, ConeFallen, ConeKnock, ConeSide, ConeTop} from '../components/env/ep03/Cones';

/** Dev previews for the Ep03 "env3" workstream; each entry becomes composition "dev-env3-<id>" (1080x1920, 30 fps). */

const Place: React.FC<{x: number; y: number; s: number; rot?: number; children: React.ReactNode}> = ({x, y, s, rot = 0, children}) => (
  <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot}) scale(${s})`}>{children}</g>
);

/** Safe-area + caption-band guides and named ground lines. */
const Guides: React.FC<{lines: {y: number; label: string}[]; points?: {x: number; y: number; label: string}[]}> = ({lines, points = []}) => (
  <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none'}}>
    <rect x={70} y={250} width={850} height={1250} fill="none" stroke="#35D07F" strokeWidth={2} strokeDasharray="8 8" opacity={0.7} />
    <rect x={0} y={1300} width={1080} height={180} fill="#FF3B2A" opacity={0.05} />
    <text x={78} y={1320} fontFamily="Inter" fontWeight={800} fontSize={18} fill="#FF3B2A" opacity={0.8}>caption band</text>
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

/* ------------------------------------------------------------------ TrailEntrance */

const Entrance: React.FC<{guides?: boolean; empty?: boolean}> = ({guides = true, empty}) => {
  const f = useCurrentFrame();
  const T = TRAIL_ENTRANCE;
  const yN = T.laneY.near;
  const yF = T.laneY.far;
  const planX = T.stopRearX(BIKE.classic.frontX, yN);
  return (
    <AbsoluteFill>
      <TrailEntrance frame={f}>
        {!empty && (
          <g>
            <Place x={T.bikeSlots[1].x} y={yF} s={T.scaleAt(yF)}>
              <MotoRider variant="ronin" look={CAPTAIN} frame={f} speed={0} />
            </Place>
            <Place x={planX} y={yN} s={T.scaleAt(yN)}>
              <MotoRider variant="classic" livery="halcyon-green" look={PLAN} frame={f} speed={0} brakeLight />
            </Place>
            <Place x={T.riderSlots[4].x} y={T.riderSlots[4].y} s={T.riderSlots[4].s}>
              <RiderFront look={CREATOR} frame={f} pose="idle" />
            </Place>
          </g>
        )}
      </TrailEntrance>
      {guides && (
        <Guides
          lines={[{y: yF, label: 'laneY.far'}, {y: yN, label: 'laneY.near'}]}
          points={[{x: T.dirtStartX, y: yN, label: 'dirtStartX'}, {...T.marker, label: 'marker'}]}
        />
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ PracticeGround */

const Practice: React.FC<{focus?: PracticeFocus; guides?: boolean; empty?: boolean; panAnim?: boolean}> = ({focus = 'both', guides = true, empty, panAnim}) => {
  const f = useCurrentFrame();
  const P = PRACTICE;
  const pan = panAnim ? P.pan.paved + (P.pan.dirt - P.pan.paved) * Math.min(1, f / 90) : P.pan[focus];
  const lineup = [
    {v: 'xpulse210' as const, look: NOMAD},
    {v: 'himalayan' as const, livery: 'hanle-black', look: CREATOR},
    {v: 'ronin' as const, look: CAPTAIN},
    {v: 'classic' as const, livery: 'halcyon-green', look: PLAN},
  ];
  const stand = [LATIF, CHAPRII];
  return (
    <AbsoluteFill>
      <PracticeGround frame={f} pan={pan}>
        {!empty && (
          <g>
            {P.bikeSlots.map((b, i) => (
              <Place key={i} x={b.x} y={b.y} s={b.s}>
                <MotoRider variant={lineup[i].v} livery={lineup[i].livery} look={null} frame={f} speed={0} />
              </Place>
            ))}
            {[P.riderSlots[5], P.riderSlots[4]].map((r, i) => (
              <Place key={i} x={r.x} y={r.y} s={r.s}>
                <RiderFront look={stand[i]} frame={f + i * 5} pose="idle" />
              </Place>
            ))}
            {[0, 1, 2].map((i) => {
              const y = 1250 + i * 70;
              const x = P.boundaryX(y) + 260 + i * 120;
              return (
                <Place key={`c${i}`} x={x} y={y} s={P.scaleAt(y)}>
                  <ConeSide />
                </Place>
              );
            })}
          </g>
        )}
      </PracticeGround>
      {guides && <Guides lines={[{y: P.backY, label: 'backY'}, {y: P.padRideY, label: 'padRideY'}]} points={[{x: P.boundaryX(1400) - pan, y: 1400, label: 'boundaryX'}]} />}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ PracticeLane */

const Lane: React.FC<{surface: 'paved' | 'dirt' | 'gravel'; guides?: boolean; knock?: boolean; rough?: number}> = ({surface, guides = true, knock, rough}) => {
  const f = useCurrentFrame();
  const L = PRACTICE_LANE;
  // walking pace ≈ 6 km/h ≈ 5.6 cm/frame → 13 px/frame at 2.4 px/cm; the bike stays centred
  const scroll = f * 13;
  const bx = 330;
  return (
    <AbsoluteFill>
      <PracticeLane
        frame={f}
        surface={surface}
        rough={rough}
        scroll={scroll}
        markers={{start: 200, brakeZone: [1400, 1900], stopBox: [2000, 2260]}}
        cones={[
          {x: 520, row: 'far'}, {x: 520, row: 'near'}, {x: 900, row: 'far'}, {x: 900, row: 'near'},
          {x: 1280, row: 'far'}, {x: 1280, row: 'near', knockAt: knock ? 30 : undefined},
        ]}
      >
        <Place x={bx} y={L.laneY} s={L.pxPerCm}>
          <MotoRider variant={surface === 'paved' ? 'classic' : 'himalayan'} livery={surface === 'paved' ? 'halcyon-green' : 'hanle-black'} look={surface === 'paved' ? PLAN : CREATOR} frame={f} speed={6} />
        </Place>
      </PracticeLane>
      {guides && <Guides lines={[{y: L.laneTop, label: 'laneTop'}, {y: L.laneY, label: 'laneY'}, {y: L.laneBottom, label: 'laneBottom'}]} />}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ EasyTrail */

const Trail: React.FC<{guides?: boolean; hazards?: boolean; empty?: boolean}> = ({guides = true, hazards, empty}) => {
  const f = useCurrentFrame();
  const T = EASY_TRAIL;
  const scroll = f * 22; // ~10 km/h
  const bumps = empty ? [{x: 900, h: 6}, {x: 1900, h: 9, w: 260}] : [{x: 900, h: 6}];
  const riders = empty
    ? []
    : [
        {v: 'ronin' as const, look: CAPTAIN, sx: 560, livery: undefined},
        {v: 'classic' as const, look: PLAN, livery: 'halcyon-green', sx: 60},
      ];
  return (
    <AbsoluteFill>
      <EasyTrail
        frame={f}
        scroll={scroll}
        bumps={bumps}
        hazards={hazards ? [{x: 1500, kind: 'pothole'}, {x: 2300, kind: 'rocks'}, {x: 3300, kind: 'rut'}, {x: 4300, kind: 'gravel'}, {x: 5200, kind: 'washboard'}] : undefined}
      >
        {riders.map((r, i) => {
          const wx = r.sx + scroll;
          const p = T.bikeOn(wx, BIKE[r.v].wheelbase, bumps);
          return (
            <Place key={i} x={r.sx} y={p.y} s={T.pxPerCm} rot={p.rot}>
              <MotoRider variant={r.v} livery={r.livery} look={r.look} frame={f + i * 7} speed={10} />
            </Place>
          );
        })}
      </EasyTrail>
      {guides && <Guides lines={[{y: T.farEdgeY, label: 'farEdgeY'}, {y: T.baseY, label: 'baseY'}, {y: T.nearEdgeY, label: 'nearEdgeY'}]} />}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ TrailChase */

const Chase: React.FC<{guides?: boolean; curve?: number; hazards?: boolean}> = ({guides = true, curve = 1, hazards}) => {
  const f = useCurrentFrame();
  const C = TRAIL_CHASE;
  const dist = C.distance(f + 300, 12);
  const at = (Z: number, off: number) => C.project(C.centerX(Z, dist, curve) + off, Z);
  const lead = at(C.riders.lead.Z, C.riders.lead.off);
  const fol = at(C.riders.follow.Z, C.riders.follow.off);
  return (
    <AbsoluteFill>
      <TrailChase
        frame={f + 300}
        distance={dist}
        curve={curve}
        hazards={hazards ? [{Z: 420, off: 70, kind: 'pothole'}, {Z: 520, off: -78, kind: 'rocks'}, {Z: 1250, off: 62, kind: 'rut', w: 700}, {Z: 330, off: -30, kind: 'gravel'}, {Z: 900, off: -10, kind: 'washboard', w: 260}, {Z: 2000, off: -60, kind: 'sand'}] : undefined}
      >
        <Place x={lead.x} y={lead.y} s={lead.s}>
          <RiderRear frame={f} pose="grip" look={CAPTAIN} bike="ronin" />
        </Place>
        <Place x={fol.x} y={fol.y} s={fol.s}>
          <RiderRear frame={f + 7} pose="grip" look={PLAN} bike="ronin" patch={false} />
        </Place>
      </TrailChase>
      {guides && <Guides lines={[{y: C.vanishingPoint.y, label: 'vanishing y'}]} />}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ RoughRoadShowcase */

const Showcase: React.FC<{notYet?: number; still?: number; guides?: boolean}> = ({notYet = 0, still, guides}) => {
  const f = useCurrentFrame();
  const R = ROUGH_ROAD;
  // pan through all six zones; `still` pins the scroll on one zone index
  const scroll = still !== undefined ? R.scrollFor(R.order[still]) : -300 + f * 20;
  const bx = 330;
  return (
    <AbsoluteFill>
      <RoughRoadShowcase frame={f} scroll={scroll} notYet={notYet} notYetAmount={still !== undefined ? 1 : Math.min(1, f / 30)}>
        {still === undefined && (
          <Place x={bx} y={R.laneY} s={R.pxPerCm}>
            <MotoRider variant="classic" livery="halcyon-green" look={PLAN} frame={f} speed={8} />
          </Place>
        )}
      </RoughRoadShowcase>
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        {guides !== false &&
          R.zones.map((z) => {
            const x0 = z.x0 - scroll;
            if (x0 > 1100 || z.x1 - scroll < -20) return null;
            return (
              <g key={z.id}>
                <line x1={x0} x2={x0} y1={1180} y2={1420} stroke="#FF3B2A" strokeWidth={3} strokeDasharray="8 8" />
                <text x={x0 + 14} y={1176} fontFamily="Inter" fontWeight={800} fontSize={26} fill="#161516">{z.index + 1} {z.label}</text>
              </g>
            );
          })}
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ cones */

const Cones: React.FC = () => {
  const f = useCurrentFrame();
  const s = 6;
  return (
    <AbsoluteFill style={{background: '#C49A6C'}}>
      <svg viewBox="0 0 1080 1920" width="100%" height="100%">
        <rect x={0} y={0} width={1080} height={700} fill="#BFDDF5" />
        <rect x={0} y={700} width={1080} height={6} fill="#A47A4E" />
        <Place x={200} y={700} s={s}>
          <ConeSide />
        </Place>
        <Place x={480} y={700} s={s}>
          <ConeKnock frame={f} at={10} />
        </Place>
        <Place x={760} y={700} s={s}>
          <ConeFallen />
        </Place>
        {/* fall sequence strip */}
        {Array.from({length: 7}).map((_, i) => (
          <Place key={i} x={90 + i * 150} y={1000} s={3}>
            <ConeKnock frame={i * 3} at={0} />
          </Place>
        ))}
        {/* top-down */}
        <rect x={0} y={1150} width={1080} height={770} fill="#BFC2C3" />
        {[0, 0.3, 0.6, 1].map((k, i) => (
          <Place key={i} x={180 + i * 240} y={1450} s={4}>
            <ConeTop fall={k} heading={90} />
          </Place>
        ))}
        <text x={40} y={1880} fontFamily="Inter" fontWeight={800} fontSize={26} fill="#0D0D0D">cone h={CONE.height}cm · scale 6/3/4 px/cm</text>
      </svg>
    </AbsoluteFill>
  );
};

export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'entrance', component: () => <Entrance />, durationInFrames: 120},
  {id: 'entrance-clean', component: () => <Entrance guides={false} />, durationInFrames: 120},
  {id: 'entrance-empty', component: () => <Entrance guides={false} empty />, durationInFrames: 120},
  {id: 'practice', component: () => <Practice />, durationInFrames: 120},
  {id: 'practice-clean', component: () => <Practice guides={false} />, durationInFrames: 120},
  {id: 'practice-paved', component: () => <Practice focus="paved" guides={false} empty />, durationInFrames: 120},
  {id: 'practice-dirt', component: () => <Practice focus="dirt" guides={false} empty />, durationInFrames: 120},
  {id: 'practice-pan', component: () => <Practice guides={false} panAnim />, durationInFrames: 120},
  {id: 'lane-paved', component: () => <Lane surface="paved" guides={false} />, durationInFrames: 150},
  {id: 'lane-dirt', component: () => <Lane surface="dirt" guides={false} knock />, durationInFrames: 150},
  {id: 'lane-gravel', component: () => <Lane surface="gravel" guides={false} />, durationInFrames: 150},
  {id: 'lane-paved-rough', component: () => <Lane surface="paved" guides={false} rough={1} />, durationInFrames: 150},
  {id: 'lane-dirt-smooth', component: () => <Lane surface="dirt" guides={false} rough={0} />, durationInFrames: 150},
  {id: 'lane-guides', component: () => <Lane surface="paved" />, durationInFrames: 150},
  {id: 'trail', component: () => <Trail guides={false} />, durationInFrames: 150},
  {id: 'trail-hazards', component: () => <Trail guides={false} hazards />, durationInFrames: 240},
  {id: 'trail-bump', component: () => <Trail guides={false} empty />, durationInFrames: 150},
  {id: 'trail-guides', component: () => <Trail />, durationInFrames: 150},
  {id: 'chase', component: () => <Chase guides={false} />, durationInFrames: 150},
  {id: 'chase-straight', component: () => <Chase guides={false} curve={0} />, durationInFrames: 150},
  {id: 'chase-hazards', component: () => <Chase guides={false} hazards />, durationInFrames: 150},
  {id: 'showcase', component: () => <Showcase />, durationInFrames: 300},
  {id: 'showcase-notyet', component: () => <Showcase notYet={2} />, durationInFrames: 300},
  ...[0, 1, 2, 3, 4, 5].map((i) => ({id: `showcase-z${i + 1}`, component: () => <Showcase still={i} guides={false} />, durationInFrames: 30})),
  {id: 'showcase-notyet-z5', component: () => <Showcase still={4} notYet={2} guides={false} />, durationInFrames: 30},
  {id: 'cones', component: () => <Cones />, durationInFrames: 60},
];
