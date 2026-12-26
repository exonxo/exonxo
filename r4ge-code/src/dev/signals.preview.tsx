import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {COLORS, FONTS} from '../brand/tokens';
import {GloveHand, GlovePose, HAND_SIGNALS, HandSignalCard, RiderRear, SignalPose, riderRearAnchors} from '../components/signals';

const GLOVE_POSES: GlovePose[] = ['indexUp', 'twoUp', 'palmDown', 'palmBack', 'fistUp'];
const SIGNALS: SignalPose[] = ['grip', 'singleFile', 'staggered', 'slowDown', 'stop', 'stopFist'];
const LIGHT = '#C9CCD0';
const RIM = '#9AA3AD';

const Svg: React.FC<{bg: string; children: React.ReactNode}> = ({bg, children}) => (
  <AbsoluteFill style={{background: bg}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      {children}
    </svg>
  </AbsoluteFill>
);

const Tag: React.FC<{x: number; y: number; t: string; dark?: boolean}> = ({x, y, t, dark}) => (
  <text x={x} y={y} fontFamily={FONTS.mono} fontWeight={500} fontSize={28} fill={dark ? COLORS.white : COLORS.ink}>
    {t}
  </text>
);

/** All four glove close-ups (as used in the card inset). */
const Gloves: React.FC = () => (
  <Svg bg="#202022">
    {GLOVE_POSES.map((p, i) => {
      const cx = 290 + (i % 2) * 440;
      const cy = 480 + Math.floor(i / 2) * 470;
      return (
        <g key={p}>
          <clipPath id={`gl${i}`}>
            <rect x={cx - 200} y={cy - 200} width={400} height={400} rx={16} />
          </clipPath>
          <rect x={cx - 200} y={cy - 200} width={400} height={400} rx={16} fill="#D5D7DA" />
          <g clipPath={`url(#gl${i})`}>
            <g transform={`translate(${cx} ${cy})`}>
              <GloveHand pose={p} size={340} />
            </g>
          </g>
          <Tag x={cx - 200} y={cy + 240} t={p} dark />
        </g>
      );
    })}
  </Svg>
);

/** One pose, big. Dark backgrounds get the neutral key-side rim so the black rider separates. */
const one =
  (pose: SignalPose, bg: string, view: 'rear34' | 'rear' = 'rear34'): React.FC =>
  () => {
    const frame = useCurrentFrame();
    const dark = bg === COLORS.bg;
    return (
      <Svg bg={bg}>
        <g transform="translate(650 1600) scale(5.8)">
          <RiderRear frame={frame} pose={pose} view={view} rim={dark ? RIM : undefined} brake={pose === 'stop'} />
        </g>
        <Tag x={70} y={290} t={`${pose} / ${view}`} dark={dark} />
      </Svg>
    );
  };

/** Upper-body close-ups for all poses (+ shoulder check head turn). */
const Zoom: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Svg bg={LIGHT}>
      {(['grip', 'singleFile', 'staggered', 'slowDown', 'stop', 'grip'] as SignalPose[]).map((p, i) => (
        <g key={i}>
          <clipPath id={`zc${i}`}>
            <rect x={(i % 2) * 540} y={Math.floor(i / 2) * 640} width={540} height={640} />
          </clipPath>
          <g clipPath={`url(#zc${i})`}>
            <g transform={`translate(${(i % 2) * 540 + 380} ${Math.floor(i / 2) * 640 + 1390}) scale(6.6)`}>
              <RiderRear frame={frame} pose={p} headTurn={i === 5 ? -0.85 : 0} headTilt={i === 5 ? -4 : 0} />
            </g>
          </g>
          <Tag x={(i % 2) * 540 + 20} y={Math.floor(i / 2) * 640 + 40} t={i === 5 ? 'headTurn -0.85' : p} />
        </g>
      ))}
    </Svg>
  );
};

/** Hand close-ups: each cell centred on the signalling glove (scale 16). Last cell = pure rear view. */
const Hands: React.FC = () => {
  const frame = useCurrentFrame();
  const list: SignalPose[] = ['grip', 'singleFile', 'staggered', 'slowDown', 'stop', 'stop'];
  return (
    <Svg bg={LIGHT}>
      {list.map((p, i) => {
        const view = i === 5 ? 'rear' : 'rear34';
        const a = riderRearAnchors({frame, pose: p, view});
        const k = 16;
        const cx = (i % 2) * 540 + 270;
        const cy = Math.floor(i / 2) * 640 + 320;
        return (
          <g key={i}>
            <clipPath id={`hc${i}`}>
              <rect x={cx - 268} y={cy - 318} width={536} height={636} />
            </clipPath>
            <g clipPath={`url(#hc${i})`}>
              <g transform={`translate(${cx - a.leftHand[0] * k} ${cy - a.leftHand[1] * k}) scale(${k})`}>
                <RiderRear frame={frame} pose={p} view={view} />
              </g>
            </g>
            <Tag x={cx - 250} y={cy - 280} t={`${p}${i === 5 ? ' / rear' : ''}`} />
          </g>
        );
      })}
    </Svg>
  );
};

/** ~11 s loop: grip → single file → grip → staggered → grip → slow down → grip → stop, 12-frame eased blends. */
const SEQ: [SignalPose, number][] = [
  ['grip', 16],
  ['singleFile', 44],
  ['grip', 14],
  ['staggered', 44],
  ['grip', 14],
  ['slowDown', 56],
  ['grip', 14],
  ['stop', 48],
  ['grip', 20],
];
const BLEND = 12;
export const seqState = (frame: number): {pose: SignalPose; from?: SignalPose; mix: number} => {
  let t = frame;
  for (let i = 0; i < SEQ.length; i++) {
    const [p, hold] = SEQ[i];
    if (i > 0) {
      if (t < BLEND) return {pose: p, from: SEQ[i - 1][0], mix: interpolate(t, [0, BLEND], [0, 1], {easing: Easing.inOut(Easing.cubic)})};
      t -= BLEND;
    }
    if (t < hold) return {pose: p, mix: 1};
    t -= hold;
  }
  return {pose: 'grip', mix: 1};
};
const SEQ_LEN = SEQ.reduce((a, [, h]) => a + h, 0) + BLEND * (SEQ.length - 1);

const sequence =
  (bg: string): React.FC =>
  () => {
    const frame = useCurrentFrame();
    const s = seqState(frame);
    const dark = bg === COLORS.bg;
    const cur = s.mix < 0.5 && s.from ? s.from : s.pose;
    return (
      <Svg bg={bg}>
        <g transform="translate(650 1600) scale(5.8)">
          <RiderRear
            frame={frame}
            pose={s.pose}
            poseFrom={s.from}
            poseMix={s.mix}
            rim={dark ? RIM : undefined}
            brake={cur === 'stop'}
            headTilt={Math.sin(frame / 37) * 1.5}
          />
        </g>
        <Tag x={70} y={290} t={`${s.from ? `${s.from} → ` : ''}${s.pose}  ${s.mix.toFixed(2)}`} dark={dark} />
      </Svg>
    );
  };

/** The four instructional cards, 2×2, inside the safe text area (x 70–920, y 260–1150). */
const Cards: React.FC = () => {
  const frame = useCurrentFrame();
  const W = 400;
  return (
    <Svg bg={COLORS.bg}>
      {HAND_SIGNALS.map((h, i) => (
        <g key={h.index} transform={`translate(${80 + (i % 2) * (W + 20)} ${262 + Math.floor(i / 2) * (Math.round(W * 1.08) + 20)})`}>
          <HandSignalCard
            index={h.index}
            label={h.label}
            caption={h.caption}
            pose={h.pose}
            frame={frame - 6 - i * 8}
            width={W}
            state={i === 0 ? 'done' : i === 1 ? 'active' : 'idle'}
          />
        </g>
      ))}
    </Svg>
  );
};

/** Rider + matching card, as the scene could pair them (card top-right, rider below-left). */
const Pair: React.FC = () => {
  const frame = useCurrentFrame();
  const s = seqState(frame);
  const cur = s.mix < 0.5 && s.from ? s.from : s.pose;
  const card = HAND_SIGNALS.find((h) => h.rider === cur);
  // restart the card entrance whenever the signal changes
  let start = 0;
  for (let f = frame; f >= 0; f--) {
    const q = seqState(f);
    if ((q.mix < 0.5 && q.from ? q.from : q.pose) !== cur) {
      start = f + 1;
      break;
    }
  }
  return (
    <Svg bg="#1A1B1E">
      <g transform="translate(610 1640) scale(5.2)">
        <RiderRear frame={frame} pose={s.pose} poseFrom={s.from} poseMix={s.mix} rim={RIM} brake={cur === 'stop'} />
      </g>
      {card && (
        <g transform="translate(600 262)">
          <HandSignalCard index={card.index} label={card.label} caption={card.caption} pose={card.pose} frame={frame - start} width={300} state="active" />
        </g>
      )}
    </Svg>
  );
};

/** Dev previews owned by the "signals" workstream (ep01 v2). Registered in Root as "dev-signals-<id>". */
export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'gloves', component: Gloves, durationInFrames: 30},
  {id: 'cards', component: Cards, durationInFrames: 90},
  {id: 'sequence', component: sequence(COLORS.bg), durationInFrames: SEQ_LEN},
  {id: 'sequence-light', component: sequence(LIGHT), durationInFrames: SEQ_LEN},
  {id: 'pair', component: Pair, durationInFrames: SEQ_LEN},
  {id: 'rear-zoom', component: Zoom, durationInFrames: 60},
  {id: 'rear-hands', component: Hands, durationInFrames: 60},
  ...SIGNALS.map((p) => ({id: `rear-${p}`, component: one(p, COLORS.bg), durationInFrames: 60})),
  ...SIGNALS.map((p) => ({id: `rear-${p}-light`, component: one(p, LIGHT), durationInFrames: 60})),
  {id: 'rear-flat-singleFile', component: one('singleFile', LIGHT, 'rear'), durationInFrames: 60},
  {id: 'rear-flat-stop', component: one('stop', COLORS.bg, 'rear'), durationInFrames: 60},
];
