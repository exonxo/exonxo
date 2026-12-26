import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Bracket, C4, Header, Stage, T, faceWidth, pk} from '../../../components/edu4/kit';
import {VerdictMark, drawOn} from '../../../components/hud/ep03/common';
import {EASE, ramp} from '../../../lib/anim';
import {laneCam} from '../../ep03b/scenes/b_rig';
import {COMMENTS, CommentCard, Note, type Seg} from '../kit';
import {CLUTCH_BLUE, FrameSvg, bt, useSF, w, type Cue} from './common';
import {TQ_RUN, TechniqueStop} from './TechniqueStop';

/**
 * Scene 5, the technique. Four pictures, each tied to the narration:
 *   1. 0..198    the Captain's stop in slow motion with three close-ups and the four steps
 *   2. 198..373  the same four actions on one clock (CONCEPTUAL TIMING), then the WRONG version: braking delayed, a gear change
 *   3. 373..531  the one figure from the study, then the commenter's line, highlighted, with a green tick
 *   4. 531..690  the stop once at normal speed: upright, left foot down, the engine still running
 */
const c09 = (p: string) => w('technique', 'c09_steps', p);
const c10 = (p: string) => w('technique', 'c10_never', p);
const c11 = (p: string) => w('technique', 'c11_credit', p);
const c12 = (p: string) => w('technique', 'c12_stall', p);
const L12 = bt('technique', 'c12_stall');

const THR = c09('THROTTLE');
const BOTH = c09('BOTH');
const PULL = c09('PULLING');
/** struck gear icon and the delayed-brake picture stay this long after the strike is complete (1 s) */
const GEAR_X = c10('CHANGE') - 5;
const WRONG_OUT = GEAR_X + 8 + 30;
export const TQ = {
  STEPS: 4, UPRIGHT: 14, IN_R: c09('CLOSE'), SLOW: THR - 8, IN_F: BOTH - 2, BRAKES_TICK: c09('QUICKLY') - 6, IN_L: PULL - 2,
  CHART: c09('THESE'), PLAY_TO: c09('TOGETHER') + 11,
  NEVER: c10('NEVER'), DELAY: c10('DELAY'), GEAR: c10('CHANGE') - 12, GEAR_X, WRONG_OUT,
  EVID: WRONG_OUT + 6, CARD: c11('DID'), QUOTE: c11('ONE'), WROTE: c11('WROTE'),
  REAL: L12.from - 4, BRAKE: c12('CLUTCH'), STALL: c12('KEEPS'), ENGINE: c12('ENGINE'), MOVE: c12('MOVE') - 2,
} as const;
const STOPPED = TQ.BRAKE + TQ_RUN.stopAt;
/** A little wider than Ep04's view, so the helmet clears the close-ups' labels and the cards above. */
export const VIEW = {bx: 250, cam: laneCam(1.12, 480, 1228)};

/**
 * Slow motion: ONE factor from SLOW_AT to the end of the picture (0.11 simulated frames per frame shown, about 9x).
 * Before it the ride-in is real time, eased down to the factor over EASE_IN frames, so the rate only ever falls.
 * With a constant factor the road speed on screen is the bike's own speed times a constant: it cannot rise when
 * the clutch comes in. The actions sit on their words because `stopControls` spaces them in simulated time.
 */
export const K_SLOW = 0.11;
/** the brakes begin (sim 0) on "BOTH" */
const SIM0 = BOTH - 2;
const SLOW_AT = THR - 6;
const EASE_IN = 8;
export const simSlow = (f: number) => {
  if (f >= SLOW_AT) return K_SLOW * (f - SIM0);
  const u = Math.min(EASE_IN, SLOW_AT - f);
  const eased = K_SLOW * (SLOW_AT - SIM0) - (K_SLOW * u + ((1 - K_SLOW) * u * u) / (2 * EASE_IN));
  return f >= SLOW_AT - EASE_IN ? eased : eased - (SLOW_AT - EASE_IN - f);
};
/** the stop at normal speed: real time throughout */
export const simReal = (f: number) => f - TQ.BRAKE;

export const CUES_TECHNIQUE: Cue[] = [
  {at: 0, kind: 'roll'},
  {at: TQ.IN_R, kind: 'tick'}, {at: TQ.IN_F + 2, kind: 'brake'}, {at: TQ.IN_L + 7, kind: 'clutch'},
  {at: TQ.CHART - 2, kind: 'whoosh'}, {at: TQ.CHART + 8, kind: 'tick'},
  {at: TQ.DELAY + 2, kind: 'tick'}, {at: TQ.GEAR_X, kind: 'strike'},
  {at: TQ.EVID, kind: 'page'}, {at: TQ.CARD, kind: 'page'}, {at: TQ.WROTE, kind: 'done'},
  {at: TQ.REAL, kind: 'whoosh'}, {at: TQ.REAL + 2, kind: 'roll'}, {at: TQ.BRAKE, kind: 'brake'}, {at: TQ.BRAKE + 9, kind: 'clutch'},
  {at: TQ.ENGINE, kind: 'tick'}, {at: TQ.MOVE, kind: 'done'},
];

/* ------------------------------------------------------------------------------------------------ the timing chart */
const CH = {x: 420, w: 588, y: 764, pitch: 128, h: 76};
/** start of the brake bar when braking is on time, and when it waits for the clutch (the mistake) */
const B_ON = 0.05;
const B_LATE = 0.32;
const Chart: React.FC<{f: number}> = ({f}) => {
  const at = TQ.CHART + 2;
  const p = ramp(f, at + 6, TQ.PLAY_TO, (x) => x);
  const gone = ramp(f, TQ.WRONG_OUT, TQ.WRONG_OUT + 8, EASE.inOut);
  const late = ramp(f, TQ.DELAY, TQ.DELAY + 10, EASE.inOut) * (1 - gone);
  const bA = B_ON + (B_LATE - B_ON) * late;
  // the throttle is shut from the start and stays shut: its bar runs the whole row
  const rows: [string, number, number, string][] = [['THROTTLE CLOSED', 0, 1, C4.steel], ['BOTH BRAKES', bA, 1, C4.red], ['CLUTCH IN', 0.14, 1, CLUTCH_BLUE], ['STAY UPRIGHT', 0, 1, C4.good]];
  const gx0 = CH.x + B_ON * CH.w;
  const gx1 = CH.x + bA * CH.w;
  const by = CH.y + CH.pitch;
  const said = ramp(late, 0.8, 1);
  return (
    <g>
      <Note x={1008 - (faceWidth('CONCEPTUAL TIMING', 'label', 28) + 34) } y={724} t="CONCEPTUAL TIMING" anchor="start" rc="tq-note-ct" k={ramp(f, at + 2, at + 9)} />
      {rows.map(([t, a, b, col], i) => {
        const y = CH.y + i * CH.pitch;
        const wpx = Math.max(0, Math.min(p, b) - a) * CH.w;
        return (
          <g key={t}>
            <T x={72} y={y + 52} t={t} size={36} anchor="start" rc={`tq-ch${i}`} maxW={330} k={ramp(f, at + i * 2, at + i * 2 + 7)} />
            <rect x={CH.x} y={y} width={CH.w} height={CH.h} rx={12} fill="#E2DCCF" opacity={ramp(f, at, at + 6)} />
            {wpx > 2 ? <rect x={CH.x + a * CH.w} y={y} width={wpx} height={CH.h} rx={12} fill={col} stroke={C4.ink} strokeWidth={5} /> : null}
          </g>
        );
      })}
      {/* the WRONG version: braking waits, a gap opens in front of the brake bar. Marked as wrong so that it reads when paused */}
      {late > 0.02 ? (
        <g>
          <rect x={gx0} y={by + 4} width={Math.max(0, gx1 - gx0 - 6)} height={CH.h - 8} rx={10} fill="#FFFFFF" fillOpacity={0.7} stroke={C4.red} strokeWidth={5} strokeDasharray="12 9" />
          <Bracket x0={gx0} x1={gx1 - 4} y={by - 30} color={C4.red} k={late} tick={18} w={8} />
          <T x={(gx0 + CH.x + B_LATE * CH.w - 6) / 2} y={by + 49} t="DELAY" size={30} fill={C4.red} rc="tq-delay" k={said} rise={0} />
        </g>
      ) : null}
      <VerdictMark x={384} y={by + CH.h / 2} r={27} kind="bad" k={pk(f, TQ.DELAY + 8, 9) * (1 - ramp(f, TQ.WRONG_OUT, TQ.WRONG_OUT + 5))} />
      <g opacity={ramp(f, at + 4, at + 8) * (1 - ramp(f, TQ.PLAY_TO + 6, TQ.PLAY_TO + 14))}>
        <path d={`M ${CH.x + p * CH.w} ${CH.y - 14} V ${CH.y + 3 * CH.pitch + CH.h + 14}`} stroke={C4.ink} strokeWidth={7} />
        <circle cx={CH.x + p * CH.w} cy={CH.y - 16} r={13} fill={C4.ink} />
      </g>
    </g>
  );
};

/** A gear indicator (1 N 2 3) struck through, labelled GEAR CHANGE: no gear changes while stopping. */
const NoGearChange: React.FC<{f: number}> = ({f}) => {
  const k = pk(f, TQ.GEAR, 9) * (1 - ramp(f, TQ.WRONG_OUT, TQ.WRONG_OUT + 6, EASE.in));
  if (k <= 0.01) return null;
  const s = ramp(f, TQ.GEAR_X, TQ.GEAR_X + 8, EASE.out);
  const cx = 540;
  const cy = 470;
  const W2 = 190;
  const H2 = 64;
  const cells = ['1', 'N', '2', '3'];
  return (
    <g opacity={Math.min(1, k)}>
      <g transform={`translate(${cx} ${cy}) scale(${k.toFixed(3)})`}>
        <rect x={-W2} y={-H2 + 7} width={W2 * 2} height={H2 * 2} rx={22} fill="rgba(0,0,0,0.25)" />
        <rect x={-W2} y={-H2} width={W2 * 2} height={H2 * 2} rx={22} fill="#1B1C1F" stroke={C4.ink} strokeWidth={6} />
        {cells.map((t, i) => {
          const x = -W2 + 62 + i * 85.3;
          return (
            <g key={t}>
              {i > 0 ? <rect x={x - 52} y={-4} width={20} height={8} rx={4} fill="#6A6E76" /> : null}
              <T x={x} y={22} t={t} size={62} face="mono" fill={t === 'N' ? C4.good : '#F2F2F4'} rc={`tq-gear${i}`} />
            </g>
          );
        })}
        {s > 0 ? (
          <g>
            <path d={`M ${-W2 - 6} ${H2 + 14} L ${W2 + 6} ${-H2 - 14}`} stroke={C4.ink} strokeWidth={22} strokeLinecap="round" fill="none" {...drawOn(s)} />
            <path d={`M ${-W2 - 6} ${H2 + 14} L ${W2 + 6} ${-H2 - 14}`} stroke={C4.red} strokeWidth={12} strokeLinecap="round" fill="none" {...drawOn(s)} />
          </g>
        ) : null}
      </g>
      <T x={cx} y={cy + H2 + 62} t="GEAR CHANGE" size={38} rc="tq-gearl" k={ramp(f, TQ.GEAR + 3, TQ.GEAR + 9)} />
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ the evidence */
const Evidence: React.FC<{f: number}> = ({f}) => {
  const k = ramp(f, TQ.EVID, TQ.EVID + 8, EASE.out) * (1 - ramp(f, TQ.REAL, TQ.REAL + 6, EASE.in));
  if (k <= 0.01) return null;
  return (
    <g opacity={k} transform={`translate(0 ${((1 - Math.min(1, ramp(f, TQ.EVID, TQ.EVID + 8, EASE.out))) * 22).toFixed(1)})`}>
      <rect x={72} y={536} width={936} height={142} rx={16} fill="#FFFFFF" stroke={C4.ink} strokeWidth={5} />
      <rect x={72} y={536} width={14} height={142} rx={7} fill={CLUTCH_BLUE} stroke={C4.ink} strokeWidth={5} />
      <T x={110} y={583} t="30 BEST STOPS IN THE STUDY:" size={34} anchor="start" rc="tq-ev1" />
      <T x={110} y={627} t="CLUTCH 0.05 s AFTER THE FRONT BRAKE" size={34} anchor="start" rc="tq-ev2" maxW={870} />
      <T x={110} y={662} t="PROMOCYCLE FOUNDATION, 2004" size={26} anchor="start" fill={C4.muted} rc="tq-ev3" />
    </g>
  );
};

/** A highlighter stroke takes this long: the kit turns the whole phrase dark at half way, so a slow wipe would hide words. */
const WIPE = 10;
/** The first comment's own words (the kit's rows), with its second row as a second highlight group for the stalling line. */
const CARD_ROWS: Seg[][] = [COMMENTS.first[0], COMMENTS.first[1].map((s) => ({...s, hot: 2}))];

/* ------------------------------------------------------------------------------------------------ the engine at idle */
const polar = (r: number, deg: number): [number, number] => [r * Math.sin((deg * Math.PI) / 180), -r * Math.cos((deg * Math.PI) / 180)];
const arc = (r: number, a: number, b: number) => {
  const [x0, y0] = polar(r, a);
  const [x1, y1] = polar(r, b);
  return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
};
/** A rev counter with no figures: the needle sits in the green idle band and trembles a little, as a running engine's does. */
const IdleTacho: React.FC<{f: number; cx: number; cy: number; r: number; k: number}> = ({f, cx, cy, r, k}) => {
  if (k <= 0.01) return null;
  const a = -98 + 1.6 * Math.sin(f * 1.1) + 0.9 * Math.sin(f * 0.37);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${((r / 100) * k).toFixed(4)})`}>
      <circle r={112} fill={C4.ink} />
      <circle r={104} fill="#26282D" />
      <path d={arc(84, -130, 130)} stroke="#4A4D55" strokeWidth={14} fill="none" />
      <path d={arc(84, 92, 130)} stroke={C4.red} strokeWidth={14} fill="none" />
      <path d={arc(84, -112, -84)} stroke={C4.good} strokeWidth={14} fill="none" />
      {Array.from({length: 11}, (_, i) => {
        const [x0, y0] = polar(74, -130 + i * 26);
        const [x1, y1] = polar(i % 2 ? 66 : 58, -130 + i * 26);
        return <path key={i} d={`M ${x0.toFixed(1)} ${y0.toFixed(1)} L ${x1.toFixed(1)} ${y1.toFixed(1)}`} stroke="#E9E5DB" strokeWidth={i % 2 ? 3 : 5} />;
      })}
      <g transform={`rotate(${a.toFixed(2)})`}><path d="M -6 14 L 0 -80 L 6 14 Z" fill="#FFFFFF" stroke={C4.ink} strokeWidth={2} /></g>
      <circle r={12} fill={C4.red} stroke={C4.ink} strokeWidth={3} />
    </g>
  );
};

/** A green label with a dark outline. */
const Green: React.FC<{x: number; y: number; t: string; k: number; rc: string}> = ({x, y, t, k, rc}) => {
  if (k <= 0.01) return null;
  const wpx = faceWidth(t, 'label', 38) + 44;
  return (
    <g transform={`translate(${x} ${y}) scale(${k.toFixed(3)})`} opacity={Math.min(1, k)}>
      <rect x={-wpx / 2} y={-32} width={wpx} height={64} rx={14} fill={C4.good} stroke={C4.ink} strokeWidth={5} />
      <T x={0} y={14} t={t} size={38} rc={rc} />
    </g>
  );
};

export const TechniqueScene: React.FC = () => {
  const f = useSF();
  const slowOn = f < TQ.CHART + 8;
  const paperOn = f >= TQ.CHART - 4 && f < TQ.REAL + 10;
  const realOn = f >= TQ.REAL;
  const out1 = 1 - ramp(f, TQ.CHART - 2, TQ.CHART + 6);
  const in4 = ramp(f, TQ.REAL, TQ.REAL + 8);
  const lin = (x: number) => x;
  return (
    <AbsoluteFill>
      {paperOn ? (
        <Stage roadY={1300}>
          <Header f={f} at={TQ.CHART + 2} t="ALMOST TOGETHER" rc="tq-h1" out={TQ.NEVER - 8} />
          <Header f={f} at={TQ.NEVER} t="NEVER WAIT TO BRAKE" rc="tq-h2" fill={C4.red} out={TQ.WRONG_OUT} size={68} />
          <NoGearChange f={f} />
          <Chart f={f} />
        </Stage>
      ) : null}
      {slowOn ? (
        <AbsoluteFill style={{opacity: out1}}>
          <TechniqueStop
            f={f} sim={simSlow(f)} view={VIEW} insets={[pk(f, TQ.IN_R, 9), pk(f, TQ.IN_F, 9), pk(f, TQ.IN_L, 9)]} steps={ramp(f, TQ.STEPS, TQ.STEPS + 8)}
            brakesTick={ramp(f, TQ.BRAKES_TICK, TQ.BRAKES_TICK + 8)} uprightTick={ramp(f, TQ.UPRIGHT, TQ.UPRIGHT + 8)}
          />
          <FrameSvg><Note x={840} y={1200} t="SLOW MOTION" rc="tq-slow" size={30} k={ramp(f, TQ.SLOW, TQ.SLOW + 6)} /></FrameSvg>
        </AbsoluteFill>
      ) : null}
      {realOn ? (
        <AbsoluteFill style={{opacity: in4}}>
          <TechniqueStop f={f} sim={simReal(f)} view={VIEW} />
          <FrameSvg>
            <Note x={840} y={1200} t="NORMAL SPEED" rc="tq-normal" size={30} k={ramp(f, TQ.REAL + 2, TQ.REAL + 8)} />
            <Green x={800} y={600} t="ENGINE RUNNING" rc="tq-run" k={pk(f, TQ.ENGINE + 2, 9)} />
            <Green x={800} y={680} t="READY TO MOVE" rc="tq-ready" k={pk(f, Math.max(TQ.MOVE, STOPPED + 8), 9)} />
            <IdleTacho f={f} cx={800} cy={820} r={78} k={pk(f, TQ.ENGINE, 9)} />
            <Note x={800} y={944} t="ILLUSTRATION" rc="tq-ill" k={ramp(f, TQ.ENGINE + 4, TQ.ENGINE + 10)} />
          </FrameSvg>
        </AbsoluteFill>
      ) : null}
      {f >= TQ.EVID ? (
        <FrameSvg>
          <CommentCard
            x={72} y={300} w={900} rows={CARD_ROWS} rc="tq-card" k={ramp(f, TQ.CARD, TQ.CARD + 8, EASE.out)} tick={pk(f, TQ.WROTE, 9)}
            hot={[ramp(f, TQ.QUOTE, TQ.QUOTE + WIPE, lin) * (1 - ramp(f, TQ.REAL, TQ.REAL + 8)), ramp(f, TQ.STALL, TQ.STALL + WIPE, lin)]}
          />
          <Evidence f={f} />
        </FrameSvg>
      ) : null}
    </AbsoluteFill>
  );
};
