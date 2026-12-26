import React from 'react';
import {AbsoluteFill} from 'remotion';
import {MotoRider, BIKE} from '../../../components/moto';
import {RiderFront} from '../../../components/characters';
import {RiderRear} from '../../../components/signals/RiderRear';
import {TRAIL_ENTRANCE, TrailEntrance} from '../../../components/env/ep03/TrailEntrance';
import {TRAIL_CHASE, TrailChase} from '../../../components/env/ep03/TrailChase';
import {TrailLineComparison} from '../../../components/hud/ep03/TrailLineComparison';
import {TechniqueLabel} from '../../../components/hud/ep03/TechniqueLabel';
import {CARD_SHADOW, E, HEAD, LABEL, TEXT_SHADOW, drawOn} from '../../../components/hud/ep03/common';
import {fitSize} from '../../../components/hud/metrics';
import {EASE, ramp} from '../../../lib/anim';
import {lWordOf} from '../timeline';
import {BIKE_OF, Blurred, Cam, LOOK, Place, bt, useSF} from './common';

/**
 * 7. READ THE TERRAIN (2928..3398).
 *  A  reveal  — overhead of the easy trail (TrailLineComparison) lands, Plan waits at the mouth;
 *               "READ THE TERRAIN". On LOOK AHEAD the attention cone starts scanning.
 *  B  hazards — cut behind Plan, stopped at the trail mouth, looking down the trail: LOOSE ROCKS /
 *               RUTS / DEEP PATCHES pop on the ground ahead, each on its word.
 *  C  lines   — back overhead: green line + ✓ on FIRMER, red line through the rocks into the rut
 *               + ✗ on STARING; 'choose': the cone locks green, the Classic rolls onto it
 *               (CHOOSE YOUR LINE).
 *  D  assess  — c11: Captain stopped beside his Ronin at the dirt edge, shading his visor; Plan
 *               waits on the Classic behind him. "NO GOOD LINE? TURN BACK." card on ASSESS;
 *               'hold': DON'T FORCE IT.
 */
const S = 'terrain' as const;

// ── word-keyed beats (LOCAL frames) ─────────────────────────────────────────────────────────────
const W_LOOK = lWordOf(S, 'e3_c10_read', 'LOOK');
const W_LOOSE = lWordOf(S, 'e3_c10_read', 'LOOSE');
const W_RUTS = lWordOf(S, 'e3_c10_read', 'RUTS');
const W_DEEP = lWordOf(S, 'e3_c10_read', 'DEEP');
const W_PICK = lWordOf(S, 'e3_c10_read', 'PICK');
const W_FIRMER = lWordOf(S, 'e3_c10_read', 'FIRMER');
const W_STARING = lWordOf(S, 'e3_c10_read', 'STARING');
const W_ASSESS = lWordOf(S, 'e3_c11_unsure', 'ASSESS');

const CHOOSE = bt(S, 'choose');
const C11 = bt(S, 'e3_c11_unsure');
const HOLD = bt(S, 'hold');

/** shot boundaries */
export const TERRAIN_SHOTS = {
  hazards: W_LOOSE - 12, // cut behind Plan just before "LOOSE"
  lines: W_PICK - 4, // back overhead on "PICK"
  assess: C11.from, // Captain at the dirt edge
} as const;

/** overhead beats: the ✓/✗ land 18 f after their line starts drawing */
export const TERRAIN_BEATS = {
  reveal: 0,
  scan: W_LOOK,
  green: W_FIRMER - 18,
  red: W_STARING - 18,
  pick: CHOOSE.from - 6,
  ride: CHOOSE.from + 4,
  inset: W_ASSESS - 10,
  hazard: [W_LOOSE - 8, W_RUTS - 8, W_DEEP - 8],
} as const;

// ── shared bits ─────────────────────────────────────────────────────────────────────────────────

/** Big headline slammed in over the set (white, ink shadow). */
const Headline: React.FC<{f: number; at: number; exitAt?: number; text: string; y: number; rc: string; color?: string; size?: number; tape?: boolean}> = ({f, at, exitAt, text, y, rc, color = E.paper, size = 96, tape}) => {
  if (f < at) return null;
  const inK = ramp(f, at, at + 6, EASE.out);
  const out = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 7, EASE.in);
  if (out >= 1) return null;
  const sc = 1.35 - 0.35 * inK;
  const fs = fitSize(text, 'headline', tape ? 800 : 900, size, -0.01);
  return (
    <div style={{position: 'absolute', left: 0, width: 1080, top: y, display: 'flex', justifyContent: 'center', opacity: inK * (1 - out)}}>
      <div
        data-rc={rc}
        style={{
          ...HEAD,
          fontSize: fs,
          color,
          textShadow: tape ? undefined : TEXT_SHADOW,
          transform: `translateY(${(-16 * out).toFixed(1)}px) rotate(${tape ? -2 : 0}deg) scale(${sc.toFixed(3)})`,
          ...(tape ? {background: E.ink, padding: '20px 34px 16px', boxShadow: CARD_SHADOW} : {}),
        }}
      >
        {text}
      </div>
    </div>
  );
};

const ENT = TRAIL_ENTRANCE;
const PLAN_STOP_X = ENT.stopRearX(BIKE.classic.frontX, ENT.laneY.near);

/** The empty trail mouth, blurred, behind the overhead diagram. */
const DiagramBackdrop: React.FC<{f: number}> = ({f}) => (
  <Blurred blur={16} dim={0.42}>
    <TrailEntrance frame={f} />
  </Blurred>
);

// ── B: behind Plan, looking down the trail ──────────────────────────────────────────────────────
const C = TRAIL_CHASE;
const LOOK_DIST = 5200; // where on the winding path we stand (bends gently right ahead)
const LOOK_CURVE = 0.45;
const cx = (Z: number) => C.centerX(Z, LOOK_DIST, LOOK_CURVE);
const gp = (X: number, Z: number) => C.project(cx(Z) + X, Z);
/** camera push for the look-ahead shot (about the vanishing point area) */
const LOOK_CAM = {fx: 540, fy: 880};

const hashN = (i: number, k: number) => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/** loose rocks: a cluster on the left half of the path */
const ROCKS = Array.from({length: 34}, (_, i) => ({X: -34 + hashN(i, 1) * 100, Z: 540 + hashN(i, 2) * 300, r: 5 + hashN(i, 3) * 8, t: hashN(i, 4)}));
/** a rut: one deep groove on the right half, running away */
const RUT = {X: 80, Z0: 900, Z1: 3200, w: 17};
/** deep patch: soft, loose, sunken soil (powdery) on the left, beyond the rocks */
const PATCH = {X: -58, Z: 1300, rx: 58, rz: 260};

const Hazards: React.FC<{show: number}> = ({show}) => {
  // rut strip
  const L: string[] = [];
  const R: string[] = [];
  for (let Z = RUT.Z0; Z <= RUT.Z1; Z += 60) {
    const wob = 6 * Math.sin(Z / 300);
    const a = gp(RUT.X + wob - RUT.w, Z);
    const b = gp(RUT.X + wob + RUT.w, Z);
    L.push(`${a.x.toFixed(1)} ${a.y.toFixed(1)}`);
    R.push(`${b.x.toFixed(1)} ${b.y.toFixed(1)}`);
  }
  const rutD = `M ${L.join(' L ')} L ${R.reverse().join(' L ')} Z`;
  const inner: string[] = [];
  for (let Z = RUT.Z0; Z <= RUT.Z1; Z += 60) {
    const wob = 6 * Math.sin(Z / 300);
    const a = gp(RUT.X + wob, Z);
    inner.push(`${a.x.toFixed(1)} ${a.y.toFixed(1)}`);
  }
  // patch ellipse in ground space
  const patch: string[] = [];
  for (let k = 0; k < 40; k++) {
    const t = (k / 40) * Math.PI * 2;
    const wob = 1 + 0.12 * Math.sin(t * 3 + 1) + 0.06 * Math.sin(t * 7);
    const p = gp(PATCH.X + PATCH.rx * Math.cos(t) * wob, PATCH.Z + PATCH.rz * Math.sin(t) * wob);
    patch.push(`${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
  }
  const patchD = `M ${patch.join(' L ')} Z`;
  return (
    <g opacity={show}>
      {/* deep patch: sunken, powdery, darker rim */}
      <path d={patchD} fill="#9A7650" opacity={0.8} />
      <path d={patchD} fill="#EAD3A8" transform="translate(0 4)" />
      {[0.25, 0.5, 0.75].map((u) => {
        const a = gp(PATCH.X - PATCH.rx * 0.7, PATCH.Z - PATCH.rz * 0.6 + u * PATCH.rz * 1.2);
        const b = gp(PATCH.X + PATCH.rx * 0.7, PATCH.Z - PATCH.rz * 0.6 + u * PATCH.rz * 1.2);
        return <path key={u} d={`M ${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + 3} ${b.x} ${b.y}`} stroke="#C7A577" strokeWidth={2.5} fill="none" opacity={0.9} />;
      })}
      {/* rut */}
      <path d={rutD} fill="#E2C89C" transform="translate(-3 -2)" />
      <path d={rutD} fill="#6E4E2E" />
      <path d={`M ${inner.join(' L ')}`} stroke="#3F2A17" strokeWidth={7} fill="none" strokeLinejoin="round" />
      {/* loose rocks, far → near */}
      {[...ROCKS]
        .sort((a, b) => b.Z - a.Z)
        .map((r, i) => {
          const p = gp(r.X, r.Z);
          const rx = r.r * p.s * 1.2;
          const ry = r.r * p.s * 0.7;
          return (
            <g key={i}>
              <ellipse cx={p.x + rx * 0.15} cy={p.y + ry * 0.2} rx={rx * 1.05} ry={ry * 0.6} fill="rgba(0,0,0,0.25)" />
              <ellipse cx={p.x} cy={p.y - ry * 0.45} rx={rx} ry={ry} fill={r.t > 0.6 ? E.rockLight : E.rock} stroke={E.rockDark} strokeWidth={1.2} />
              <ellipse cx={p.x - rx * 0.3} cy={p.y - ry * 0.75} rx={rx * 0.4} ry={ry * 0.3} fill="#E4E0D8" opacity={0.6} />
            </g>
          );
        })}
    </g>
  );
};

/** screen point through the look-ahead Cam */
const camPt = (p: {x: number; y: number}, s: number): [number, number] => [LOOK_CAM.fx + (p.x - LOOK_CAM.fx) * s, LOOK_CAM.fy + (p.y - LOOK_CAM.fy) * s];

const LookAhead: React.FC<{f: number; t0: number; t1: number}> = ({f, t0, t1}) => {
  const s = 1.42 + 0.08 * ramp(f, t0, t1, EASE.inOut);
  const plan = gp(-62, 390);
  const rocks = gp(18, 690);
  const rut = gp(RUT.X + 6 * Math.sin(1500 / 300), 1500);
  const patch = gp(PATCH.X, PATCH.Z);
  const [h0, h1, h2] = TERRAIN_BEATS.hazard;
  return (
    <AbsoluteFill>
      <Cam s={s} fx={LOOK_CAM.fx} fy={LOOK_CAM.fy}>
        <TrailChase frame={f} distance={LOOK_DIST} curve={LOOK_CURVE} sway={0.15}>
          <Hazards show={1} />
          <Place x={plan.x} y={plan.y} s={plan.s}>
            <RiderRear frame={f} pose="grip" bike="classic" look={LOOK.PLAN} patch={false} headTilt={-2} headTurn={0.12} />
          </Place>
        </TrailChase>
      </Cam>
      <TechniqueLabel frame={f} at={h0} anchor={camPt(rocks, s)} label={[590, 1050]} text="LOOSE ROCKS" kind="bad" size={42} side="right" rc="terrain-rocks" />
      <TechniqueLabel frame={f} at={h1} anchor={camPt(rut, s)} label={[700, 860]} text="RUTS" kind="bad" size={42} side="right" rc="terrain-ruts" />
      <TechniqueLabel frame={f} at={h2} anchor={camPt(patch, s)} label={[430, 650]} text="DEEP PATCHES" kind="bad" size={42} side="right" rc="terrain-patches" />
    </AbsoluteFill>
  );
};

// ── A + C: the overhead ─────────────────────────────────────────────────────────────────────────
const Overhead: React.FC<{f: number; s: number; fy?: number}> = ({f, s, fy = 1270}) => {
  const B = TERRAIN_BEATS;
  return (
    <AbsoluteFill>
      <DiagramBackdrop f={f} />
      <Cam s={s} fx={540} fy={fy}>
        <TrailLineComparison
          frame={f}
          at={B.reveal}
          scanAt={B.scan}
          greenAt={B.green}
          redAt={B.red}
          pickAt={B.pick}
          rideAt={B.ride}
          rideDur={120}
          hazardLabels={false}
          bike={{variant: BIKE_OF.PLAN.variant, livery: BIKE_OF.PLAN.livery, look: LOOK.PLAN}}
        />
      </Cam>
    </AbsoluteFill>
  );
};

// ── D: Captain stops beside his Ronin at the dirt edge and assesses ─────────────────────────────
const RONIN_X = ENT.stopRearX(BIKE.ronin.frontX, ENT.laneY.near, 30);
const CAPT_STAND = {x: 745, y: 1520};
const Assess: React.FC<{f: number}> = ({f}) => {
  const yN = ENT.laneY.near;
  const yF = ENT.laneY.far;
  const t = f - C11.from;
  const s = 1.16 + 0.06 * ramp(t, 0, C11.len + HOLD.len, EASE.inOut);
  return (
    <Cam s={s} fx={400} fy={1380}>
      <TrailEntrance frame={f}>
        {/* Plan waits on his Classic, stopped on the far lane, engine idling */}
        <Place x={ENT.bikeSlots[1].x - 60} y={yF} s={ENT.scaleAt(yF)}>
          <MotoRider variant="classic" livery={BIKE_OF.PLAN.livery} look={LOOK.PLAN} frame={f} speed={0} headTilt={-3} />
        </Place>
        {/* the Captain's Ronin, parked short of the dirt */}
        <Place x={RONIN_X} y={yN} s={ENT.scaleAt(yN)}>
          <MotoRider variant="ronin" look={null} frame={f} speed={0} />
        </Place>
        <Place x={CAPT_STAND.x} y={CAPT_STAND.y} s={ENT.scaleAt(CAPT_STAND.y)}>
          <RiderFront look={LOOK.CAPTAIN} frame={f} pose="assess" headTurn={0.45} />
        </Place>
      </TrailEntrance>
    </Cam>
  );
};

/** "NO GOOD LINE? / TURN BACK." card (the TrailLineComparison inset, over the live shot). */
const TurnBackCard: React.FC<{f: number; at: number; small: number}> = ({f, at, small}) => {
  if (f < at) return null;
  const k = ramp(f, at, at + 10, EASE.out);
  const sc = (0.9 + 0.1 * k) * (1 - 0.28 * small);
  const top = 300 - 60 * small;
  return (
    <div style={{position: 'absolute', left: 540 - 370, top, width: 740, height: 320, transformOrigin: '50% 0%', transform: `scale(${sc.toFixed(3)})`, opacity: k}}>
      <div style={{position: 'absolute', inset: 0, background: E.charcoal, borderRadius: 30, boxShadow: CARD_SHADOW, display: 'flex', alignItems: 'center', gap: 34, padding: '0 46px'}}>
        <svg width={120} height={136} viewBox="0 0 150 170" style={{flex: 'none'}}>
          <path d="M40 160 L40 70 A35 35 0 0 1 110 70 L110 120" fill="none" stroke={E.paper} strokeWidth={22} strokeLinecap="round" {...drawOn(ramp(f, at + 4, at + 18, EASE.out))} />
          <path d="M84 104 L110 136 L136 104" fill="none" stroke={E.paper} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" opacity={ramp(f, at + 14, at + 18)} />
        </svg>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-start'}}>
          <div data-rc="terrain-turnback-q" style={{...LABEL, fontWeight: 900, fontSize: 34, color: E.muted, letterSpacing: '0.08em'}}>
            NO GOOD LINE?
          </div>
          <div data-rc="terrain-turnback-a" style={{...HEAD, fontSize: fitSize('TURN BACK.', 'headline', 440, 84, -0.01), color: E.paper, marginTop: 14}}>
            TURN BACK.
          </div>
        </div>
      </div>
    </div>
  );
};

export const S7Terrain: React.FC = () => {
  const f = useSF(S);
  const SH = TERRAIN_SHOTS;

  // D — the Captain assesses; TURN BACK card; DON'T FORCE IT.
  if (f >= SH.assess) {
    return (
      <AbsoluteFill>
        <Assess f={f} />
        <TurnBackCard f={f} at={TERRAIN_BEATS.inset} small={ramp(f, HOLD.from - 2, HOLD.from + 6, EASE.inOut)} />
        <Headline f={f} at={HOLD.from} text="DON'T FORCE IT." y={590} rc="terrain-dontforce" size={92} tape />
      </AbsoluteFill>
    );
  }

  // B — behind Plan, the hazards ahead
  if (f >= SH.hazards && f < SH.lines) return <LookAhead f={f} t0={SH.hazards} t1={SH.lines} />;

  // A / C — the overhead
  const reveal = f < SH.hazards;
  const s = reveal ? 0.9 + 0.1 * ramp(f, 0, SH.hazards, EASE.inOut) : 1 + 0.02 * ramp(f, SH.lines, SH.assess, EASE.inOut);
  return (
    <AbsoluteFill>
      <Overhead f={f} s={s} />
      {reveal ? (
        <Headline f={f} at={4} exitAt={SH.hazards - 8} text="READ THE TERRAIN" y={158} rc="terrain-read" size={86} />
      ) : (
        <Headline f={f} at={CHOOSE.from} text="CHOOSE YOUR LINE" y={158} rc="terrain-choose" size={86} color={E.good} />
      )}
    </AbsoluteFill>
  );
};

