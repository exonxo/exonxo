import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HAND_SIGNALS, HandSignalCard, RiderRear, SignalPose} from '../../../components/signals';
import {Note, TeachTitle} from '../../../components/hud/Teach';
import {COLORS, FONTS} from '../../../brand/tokens';
import {EASE, ramp} from '../../../lib/anim';
import {local, voWordOf} from '../timeline';

const L = (g: number) => local('signals', g);
const ID = 'e1_s6_signals';

/**
 * Scene 6 "Learn these four signals. One finger up, single file. Two fingers, staggered. Palm down,
 * slow down. Closed fist, arm up, stop." Signals 1–3 are MSF; STOP is the R4GE crew's fist-up "L".
 * LEFT arm throughout (right hand stays on the throttle),
 * Captain seen from a following rider's rear three-quarter view.
 */
const WORDS = ['ONE', 'TWO', 'PALM', 'CLOSED'] as const;
/** Beats (local frames) — shared with the sound map. One consistent tick per signal. */
export const S6 = {
  title: 2,
  signals: WORDS.map((w) => L(voWordOf(ID, w))),
  note: L(voWordOf(ID, 'PALM')) + 6,
};
const BLEND = 10;
const LEAD = 4; // the arm starts moving just before the word

/** Pose state: grip → each signal in turn, blending directly from one to the next. */
const poseAt = (f: number): {pose: SignalPose; from?: SignalPose; mix: number; idx: number} => {
  let idx = -1;
  S6.signals.forEach((s, i) => {
    if (f >= s - LEAD) idx = i;
  });
  if (idx < 0) return {pose: 'grip', mix: 1, idx};
  const pose = HAND_SIGNALS[idx].rider;
  const from: SignalPose = idx === 0 ? 'grip' : HAND_SIGNALS[idx - 1].rider;
  const mix = ramp(f, S6.signals[idx] - LEAD, S6.signals[idx] - LEAD + BLEND, EASE.inOut);
  return {pose, from, mix, idx};
};

/** Chase-cam road: a straight two-lane road converging to the horizon, dashes flowing toward us. */
const VP = {x: 560, y: 930};
const ChaseRoad: React.FC<{f: number}> = ({f}) => {
  const dashes = Array.from({length: 14}, (_, i) => {
    // z: 0 (horizon) … 1 (camera); dashes move toward the camera over time
    const z = ((i / 14 + f * 0.012) % 1) ** 2.2;
    const y0 = VP.y + (1920 - VP.y) * z;
    const y1 = VP.y + (1920 - VP.y) * Math.min(1, z * 1.18 + 0.002);
    const w0 = 2 + 26 * z;
    const w1 = 2 + 26 * Math.min(1, z * 1.18);
    // centre line sits right of our lane (left-hand traffic: we ride the left lane)
    const cx = (y: number) => VP.x + ((y - VP.y) / (1920 - VP.y)) * 300;
    return (
      <path key={i} d={`M ${cx(y0) - w0 / 2} ${y0} L ${cx(y0) + w0 / 2} ${y0} L ${cx(y1) + w1 / 2} ${y1} L ${cx(y1) - w1 / 2} ${y1} Z`} fill="#F2F2F0" opacity={0.85} />
    );
  });
  return (
    <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
      <defs>
        <linearGradient id="s6sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2F6FD0" />
          <stop offset="0.55" stopColor="#5C9BE6" />
          <stop offset="1" stopColor="#BFDDF5" />
        </linearGradient>
        <linearGradient id="s6road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#545A63" />
          <stop offset="0.4" stopColor="#3A3D44" />
          <stop offset="1" stopColor="#26282D" />
        </linearGradient>
        <linearGradient id="s6field" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7FA06A" />
          <stop offset="1" stopColor="#3F6E37" />
        </linearGradient>
      </defs>
      <rect width={1080} height={VP.y} fill="url(#s6sky)" />
      {/* distant tree line */}
      <path d={`M 0 ${VP.y} L 0 ${VP.y - 22} ${Array.from({length: 28}, (_, i) => `Q ${i * 40 + 20} ${VP.y - 40 - ((i * 37) % 19)} ${i * 40 + 40} ${VP.y - 20 - ((i * 13) % 9)}`).join(' ')} L 1080 ${VP.y} Z`} fill="#5F8F7E" />
      <rect y={VP.y} width={1080} height={1920 - VP.y} fill="url(#s6field)" />
      {/* road: left edge to x -520 at the bottom, right edge to x 1700 */}
      <path d={`M ${VP.x - 6} ${VP.y} L ${VP.x + 10} ${VP.y} L 1700 1920 L -520 1920 Z`} fill="url(#s6road)" />
      {/* edge lines */}
      <path d={`M ${VP.x - 5} ${VP.y} L -500 1920`} stroke="#F2F2F0" strokeWidth={6} opacity={0.75} />
      <path d={`M ${VP.x + 9} ${VP.y} L 1680 1920`} stroke="#F2F2F0" strokeWidth={6} opacity={0.6} />
      {dashes}
      {/* the crew ahead: two small tail-lit riders in our lane */}
      {[{x: 520, y: 990, s: 0.55}, {x: 470, y: 1035, s: 0.8}].map((r, i) => (
        <g key={i} transform={`translate(${r.x} ${r.y}) scale(${r.s})`}>
          <rect x={-9} y={-52} width={18} height={30} rx={8} fill="#141518" />
          <circle cx={0} cy={-60} r={10} fill={i === 0 ? '#E8E8E8' : '#1E5BB8'} />
          <rect x={-5} y={-22} width={10} height={22} rx={5} fill="#141518" />
          <rect x={-6} y={-26} width={12} height={4} rx={2} fill="#FF3030" />
        </g>
      ))}
    </svg>
  );
};

/** Top-left index: the four signals, ticking as each is demonstrated. */
const SignalIndex: React.FC<{f: number; idx: number}> = ({f, idx}) => {
  const k = ramp(f, S6.signals[0] - 8, S6.signals[0] + 2, EASE.out);
  if (k <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 70, top: 272, width: 330, opacity: k, background: 'rgba(13,13,13,0.82)', borderRadius: 10, padding: '16px 22px 10px', boxSizing: 'border-box'}}>
      <div style={{fontFamily: FONTS.body, fontWeight: 900, fontSize: 24, letterSpacing: '0.14em', color: COLORS.grey, marginBottom: 6}}>HAND SIGNALS</div>
      {HAND_SIGNALS.map((h, i) => {
        const on = ramp(f, S6.signals[i] - 2, S6.signals[i] + 6, EASE.out);
        const cur = i === idx;
        return (
          <div key={h.index} style={{display: 'flex', alignItems: 'center', gap: 12, height: 46, opacity: 0.4 + 0.6 * on}}>
            <div style={{width: 30, height: 30, borderRadius: 6, background: cur ? COLORS.red : on > 0.5 ? COLORS.green : '#2A2B2F', color: on > 0.5 && !cur ? COLORS.bg : COLORS.white, fontFamily: FONTS.mono, fontWeight: 700, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              {on > 0.5 && !cur ? '✓' : h.index}
            </div>
            <span style={{fontFamily: FONTS.body, fontWeight: 800, fontSize: 28, color: cur ? COLORS.white : '#C9C9C9', whiteSpace: 'nowrap'}}>{h.label}</span>
          </div>
        );
      })}
    </div>
  );
};

export const S6Signals: React.FC = () => {
  const f = useCurrentFrame();
  const s = poseAt(f);
  const cur = s.idx < 0 ? null : HAND_SIGNALS[s.idx];
  const showStop = s.idx === 3 && s.mix > 0.5;
  return (
    <AbsoluteFill style={{background: COLORS.bg}}>
      <ChaseRoad f={f} />
      <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <g transform="translate(640 1660) scale(5.0)">
          <RiderRear frame={f} pose={s.pose} poseFrom={s.from} poseMix={s.mix} rim="#9AA3AD" brake={showStop} headTilt={Math.sin(f / 37) * 1.2} ride />
        </g>
        {cur && (
          <g transform="translate(540 268)">
            <HandSignalCard index={cur.index} label={cur.label} caption={cur.caption} pose={cur.pose} frame={f - (S6.signals[s.idx] - LEAD)} width={370} state="active" />
          </g>
        )}
      </svg>
      {/* top scrim for the intro title */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 760, background: 'linear-gradient(180deg, rgba(13,13,13,0.55), rgba(13,13,13,0))', opacity: 1 - ramp(f, S6.signals[0] - 6, S6.signals[0] + 4)}} />
      <TeachTitle frame={f - S6.title} kicker="LEARN THESE" kickerColor={COLORS.white} lines={['4 HAND SIGNALS']} colors={[COLORS.white]} y={330} maxSize={100} exitAt={S6.signals[0] - LEAD - 6 - S6.title} />
      <SignalIndex f={f} idx={s.idx} />
      <Note frame={f - S6.note} text="Our crew's signals. Agree on yours before the ride. Signal only when safe." y={1440} w={820} />
    </AbsoluteFill>
  );
};
