import React from 'react';
import {AbsoluteFill, interpolateColors, useCurrentFrame} from 'remotion';
import {HighwaySide, HIGHWAY} from '../../../components/env/HighwaySide';
import {TopDownRoad, topDownLaneX} from '../../../components/env/TopDownRoad';
import {MotoRider, MotoTopDown} from '../../../components/moto';
import {BRO, CAPTAIN, RIDER_ADV, RIDER_TOUR} from '../../../components/characters/looks';
import {CaptainReaction} from '../../../components/characters/CaptainReaction';
import {BroCam} from '../../../components/hud/BroCam';
import {AuraCounter} from '../../../components/hud/AuraCounter';
import {CinematicTransition} from '../../../components/hud/CinematicTransition';
import {ComicAccent} from '../../../components/fx/ComicAccents';
import {COLORS, FONTS} from '../../../brand/tokens';
import {EASE, noise1, ramp, shake} from '../../../lib/anim';
import {local, voEnd, voStart, voWord} from '../timeline';
import {Cam, Place} from './common';

const L = (g: number) => local('space', g);
export const S3 = {
  topdown: 40,
  minus: L(voWord('05_onebad', 6)), // "-1000" lands on "ONE (bad decision)"
  freeze: L(voWord('05_onebad', 6)) - 6, // diagram plays in full colour first, BRO CAM on the punchline
  stare: L(voEnd('05_onebad')) + 3, // Captain's silent stare
  unfreeze: L(voStart('06_backoff')) - 2,
  backOffA: L(voWord('06_backoff', 2)), // "brother."
  backOffB: L(voWord('06_backoff', 2)) + 42,
  plus: L(voWord('06_backoff', 7)), // "+1000" on "highways too"
} as const;

// ---- top-down formation (1 px = 1 cm across, distances squashed for the diagram) ----
// Council fix: the 2 s zone must look far longer than the 0.4 s one (real 2 s @ 60 km/h ≈ 33 m,
// can't be to scale in 9:16, so it's labelled). 0.4 s tyre gap ≈ 29 px, 2 s tyre gap ≈ 524 px.
const GAP_2S = 740; // on-screen "2 seconds" in the same track (centre to centre)
const Y = {captain: 380 - GAP_2S, adv: 380 - GAP_2S / 2, tour: 380};
const BRO_TAIL = Y.tour + 245; // ~0.4 s behind the tourer
const BRO_SAFE = Y.tour + GAP_2S; // 2 s behind the tourer, same track
const HALF_BIKE = 108;

/** Diagram camera: zoom onto our lane so the lesson reads on a phone. */
const TD_CAM = {s: 1.1, fx: 400, fy: 900};
const tdScreen = (p: {x: number; y: number}) => ({x: TD_CAM.fx + (p.x - TD_CAM.fx) * TD_CAM.s, y: TD_CAM.fy + (p.y - TD_CAM.fy) * TD_CAM.s});

const broY = (f: number) => BRO_TAIL + (BRO_SAFE - BRO_TAIL) * ramp(f, S3.backOffA, S3.backOffB, EASE.inOut);

/** hideLabel: BRO CAM readouts carry the numbers while the AURA panel is up. */
const TopDown: React.FC<{f: number; t: number; hideLabel?: boolean}> = ({f, t, hideLabel}) => {
  const right = topDownLaneX('our', 0.67, 0); // leader's track (toward centre line)
  const left = topDownLaneX('our', 0.33, 0);
  const yb = broY(f);
  // Bro's needed reaction space (2 s) projected ahead of his front wheel.
  const zoneBottom = yb - HALF_BIKE; // Bro's front tyre
  const zoneTop = zoneBottom - (GAP_2S - 2 * HALF_BIKE) + 8; // fits exactly when 2 s behind
  const overlap = Math.max(0, Y.tour + HALF_BIKE - zoneTop);
  const k = Math.min(1, overlap / 60); // 1 = unsafe
  const col = interpolateColors(k, [0, 1], [COLORS.green, COLORS.red]);
  const wob = (s: number) => noise1(t / 20, s) * 4;
  const safe = f >= S3.backOffB;
  return (
    <Cam s={TD_CAM.s} fx={TD_CAM.fx} fy={TD_CAM.fy}>
    <TopDownRoad frame={t} scroll={t * 16} time="day" showOncomingTruck>
      {/* reaction-space zone */}
      <g>
        <rect x={right - 64} y={zoneTop} width={128} height={zoneBottom - zoneTop} rx={22} fill={col} opacity={0.28} />
        <rect x={right - 64} y={zoneTop} width={128} height={zoneBottom - zoneTop} rx={22} fill="none" stroke={col} strokeWidth={6} strokeDasharray="22 14" />
        {k > 0.05 && <rect x={right - 64} y={zoneTop} width={128} height={Math.min(overlap, zoneBottom - zoneTop)} rx={22} fill="url(#ht-red-lg)" />}
      </g>
      <Place x={right + wob(1)} y={Y.captain} s={1}>
        <MotoTopDown variant="ronin" look={CAPTAIN} frame={t} />
      </Place>
      <Place x={left + wob(2)} y={Y.adv} s={1}>
        <MotoTopDown variant="himalayan" look={RIDER_ADV} frame={t} />
      </Place>
      <Place x={right + wob(3)} y={Y.tour} s={1}>
        <MotoTopDown variant="ktm390adv" look={RIDER_TOUR} frame={t} />
      </Place>
      <Place x={right + wob(4)} y={yb} s={1}>
        <MotoTopDown variant="sport" look={BRO} frame={t} brakeLight={f >= S3.backOffA && f < S3.backOffA + 14} />
      </Place>
      {/* diagram labels */}
      <g fontFamily={FONTS.mono} fontWeight={700} fontSize={30} fill={COLORS.ink} opacity={hideLabel ? 0 : 1} transform={`translate(0 ${Math.max(0, zoneBottom - zoneTop - 150).toFixed(1)})`}>
        <rect x={right + 80} y={zoneTop + 10} width={330} height={safe ? 132 : 92} rx={10} fill={COLORS.white} stroke={col} strokeWidth={4} />
        {safe && (
          <text x={right + 98} y={zoneTop + 124} fontSize={24} fill={COLORS.ink} opacity={0.75}>
            ≈ 33 m @ 60 km/h
          </text>
        )}
        <text x={right + 98} y={zoneTop + 48}>REACTION SPACE</text>
        <text x={right + 98} y={zoneTop + 86} fill={col}>
          {safe ? '2.0 s  ✓ CLEAR' : `${(0.4 + 1.6 * ramp(f, S3.backOffA, S3.backOffB)).toFixed(1)} s  ✗ NOPE`}
        </text>
        {/* (the '1 s' diagonal label was removed: the diagonal rider is off-frame in the zoomed diagram) */}
      </g>
    </TopDownRoad>
    </Cam>
  );
};

export const S3Space: React.FC = () => {
  const f = useCurrentFrame();
  // side-view tailgate (0 .. topdown)
  if (f < S3.topdown + 4) {
    const s = 2.25;
    const g = HIGHWAY.laneY.near;
    return (
      <AbsoluteFill>
        <HighwaySide frame={f + 300} scroll={(f + 300) * 95}>
          <Place x={70} y={g} s={s}>
            <MotoRider variant="sport" look={BRO} frame={f} speed={60} motionBlur headTilt={8} />
          </Place>
          <Place x={590} y={g} s={s}>
            <MotoRider variant="ktm390adv" look={RIDER_TOUR} frame={f} speed={60} motionBlur headTilt={-10 + Math.sin(f / 4) * 3} />
          </Place>
        </HighwaySide>
        <ComicAccent kind="sweat" frame={f - 10} x={760} y={g - 330} size={80} />
        <ComicAccent kind="exclaim" frame={f - 16} x={420} y={g - 420} size={90} rotate={-8} />
        <CinematicTransition frame={f - (S3.topdown - 4)} type="whip" duration={8} />
      </AbsoluteFill>
    );
  }
  // Captain's silent stare
  if (f >= S3.stare && f < S3.unfreeze) {
    // council should-fix: a slow push-in keeps the silent stare alive
    const push = 1 + ramp(f, S3.stare, S3.unfreeze, EASE.inOut) * 0.07;
    return (
      <AbsoluteFill style={{transform: `scale(${push.toFixed(4)})`, transformOrigin: '540px 760px'}}>
        <CaptainReaction frame={f - S3.stare} duration={S3.unfreeze - S3.stare} tiltAt={Math.round((S3.unfreeze - S3.stare) * 0.45)} background="dark" caption="…" />
      </AbsoluteFill>
    );
  }
  const frozen = f >= S3.freeze && f < S3.stare;
  const t = frozen ? S3.freeze : f;
  const sh = shake(f, S3.minus, 16, 4, 7);
  const broHelmet = tdScreen({x: topDownLaneX('our', 0.67, 0), y: broY(S3.freeze) + 8});
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <Cam x={sh.x} y={sh.y} r={sh.r}>
        {frozen ? (
          <BroCam
            frame={f - S3.freeze}
            target={broHelmet}
            zoomTo={1.3}
            targetSize={170}
            focus={{x: 470, y: 900}}
            readouts={['FOLLOWING DIST: 0.4 s', 'REQUIRED: 2.0 s', 'EGO: STILL 9000']}
            timecodeStart={720}
          >
            <TopDown f={f} t={t} hideLabel />
          </BroCam>
        ) : (
          <TopDown f={f} t={t} />
        )}
      </Cam>
      {frozen && <AuraCounter frame={f - S3.minus} delta={-1000} from={0.82} to={0.12} status="PERSONAL SPACE: VIOLATED" exitAt={S3.stare - S3.minus - 6} />}
      <AuraCounter frame={f - S3.plus} delta={1000} from={0.12} to={0.82} achievement="SAFE GAP · 2 SECONDS" />{/* same 0.70 span as the -1000: 1171 → 171 → 1171 */}
      <CinematicTransition frame={f - (S3.unfreeze - 3)} type="flash" duration={6} />
    </AbsoluteFill>
  );
};
