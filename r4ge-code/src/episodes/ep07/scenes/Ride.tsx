import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Emote} from '../../../components/characters/v3/Emote';
import {GroupRoad, chaseCam, leadCam, lookAt, project, sideCam, type ChaseWho, type RoadCam} from '../../../components/corner/road';
import {roadPoint} from '../../../components/corner/motion';
import {fitDrone} from './cams';
import {C4, Pill, T, pk} from '../../../components/edu4/kit';
import {SeriesTag} from '../../../components/hud/ep02/common';
import {EASE, ramp} from '../../../lib/anim';
import {AWAY, BEND_END, COUNT_END, COUNT_F, FIRST, FIXED, FREEZE, GOOD_GAP, LOST, ORDER_BAD, ORDER_GOOD, PACE, REWIND_LEN, SUNSET, accordionClock, countT, droppedClock, find, gapM, sampleOf, type GroupRider} from '../group';
import {Inset} from '../../ep03b/scenes/b_insets';
import {ThrottleHandAnimation} from '../../../components/edu5/instruments';
import {Cockpit} from '../../../components/moto/cockpit';
import {Flash, FrameSvg, Intercom, LOOK, NAME, Note, Pin, bt, headOf, ridersAt, useSF, w, type Who} from './common';

const sOf = (g: GroupRider[], who: ChaseWho, c: number) => sampleOf(find(g, who), c).s;

/** Red title card used for the freeze: same type and colours as the series intro band */
const TitleCard: React.FC<{k: number}> = ({k}) => (k <= 0 ? null : (
  <AbsoluteFill style={{transform: `scale(${(1.14 - 0.14 * EASE.out(Math.min(1, k))).toFixed(4)}) rotate(-2deg)`, opacity: Math.min(1, k * 2)}}>
    <div style={{position: 'absolute', left: 40, top: 236, width: 1000, height: 400, background: C4.red}} />
    <SeriesTag size={30} ink="#FFFFFF" wordmark="white" ep="EP. 07" style={{position: 'absolute', left: 100, top: 286}} />
    <FrameSvg>
      <T x={100} y={456} t="THE WORST PLACE" size={98} face="head" anchor="start" maxW={880} fill="#FFFFFF" rc="tc-1" />
      <T x={100} y={568} t="FOR A NEW RIDER" size={98} face="head" anchor="start" maxW={880} fill="#FFFFFF" rc="tc-2" />
    </FrameSvg>
  </AbsoluteFill>
));

/** bikes in the drone shots are drawn larger than life; their places on the road and the gaps are true */
const DRONE = 1.9;
/* ---------- 2. five kilometres later ---------- */
/** Through Newbie's visor: the R15 shrinks, takes the bend and is gone. No words: only his engine and the wind. */
const Lost: React.FC<{f: number}> = ({f}) => {
  const me = sampleOf(find(LOST, 'HUNTER'), f);
  const r15 = find(LOST, 'CHAPRII');
  const eye = roadPoint(me.s + 0.4, me.offset);
  const cam = lookAt(eye, 1.5, {...roadPoint(me.s + 26, 0), z: 1}, 2050, roadPoint(me.s).heading, 5.2);
  const top = headOf(LOST, 'CHAPRII', f, cam).helmetTop;
  const gap = Math.round(sampleOf(r15, f).s - me.s);
  const open = Math.max(0, (me.kmh - PACE) / 4);
  const gone = ramp(sampleOf(r15, f).s, 82, 90);
  const T1 = 112; // his hand starts to move
  return (
    <AbsoluteFill>
      <GroupRoad cam={cam} riders={ridersAt(LOST, f).filter((r) => r.who !== 'HUNTER')} />
      <FrameSvg>
        <Pin p={top} t={`R15: ${gap} M`} size={42} bg={C4.ink} k={pk(f, 6, 8) * (1 - gone)} dy={-84} rc="p-r" />
        <g transform={`translate(0 ${(Math.sin(f * 0.9) * 1.6).toFixed(1)})`}><Cockpit bike="hunter350" speed={me.kmh} rpm={me.rpm} gear={2} frame={f} dist={me.s * 100} steer={0} /></g>
        <Inset cx={812} cy={820} r={158} k={pk(f, T1, 8) * (1 - ramp(f, 192, 200))} gauge={open} gaugeColor={C4.amber}><ThrottleHandAnimation look={LOOK.HUNTER} open={open} /></Inset>
      </FrameSvg>
    </AbsoluteFill>
  );
};
export const Dropped: React.FC = () => {
  const f = useSF();
  const PULL = bt('dropped', 'pull').from;
  const POV = bt('dropped', 'pov');
  const H = bt('dropped', 'h01_slow');
  const P = bt('dropped', 'p02_no');
  const CHASE = w('dropped', 'p02_no', "DON'T");
  const RIGHT = w('dropped', 'p02_no', "I'M");
  const c = droppedClock(f);
  const rs = ridersAt(FIRST, c);
  const sN = sOf(FIRST, 'HUNTER', c);
  const sP = sOf(FIRST, 'PLAN', c);
  let cam: RoadCam;
  let over: React.ReactNode = null;
  if (f >= POV.from && f < POV.end) return <Lost f={f - POV.from} />;
  if (f < PULL) {
    cam = fitDrone(sOf(FIRST, 'CAPTAIN', c), sP, {top: 520 - f * 0.3, bottom: 1500 + f * 0.6, back: 30, height: 34});
    over = (
      <g>
        <Pill x={540} y={300} t="FIVE KILOMETRES LATER" size={50} face="head" bg={C4.ink} k={pk(f, 2, 8)} rc="d-km" />
        {ORDER_BAD.map((who, i) => <Pin key={who} p={headOf(FIRST, who, c, cam).helmetTop} t={`${i + 1}`} size={who === 'HUNTER' ? 46 : 36} bg={who === 'HUNTER' ? C4.red : C4.ink} k={pk(f, 8 + i * 4, 7)} dy={-58} rc={`d-n${i}`} />)}
      </g>
    );
  } else if (f < H.from) {
    cam = chaseCam(sN, {back: 11, side: 3.4, height: 3.2, aimAhead: 16, focal: 2300});
    over = (
      <g>
        <Pin p={headOf(FIRST, 'CHAPRII', c, cam).helmetTop} t="R15" bg={C4.ink} k={pk(f, PULL + 4, 8)} dy={-90} size={40} rc="d-r" />
        <Pin p={headOf(FIRST, 'HUNTER', c, cam).helmetTop} t="NEWBIE" bg={C4.red} k={pk(f, PULL + 8, 8)} dy={24} dx={-250} size={40} rc="d-h" />
      </g>
    );
  } else if (f < CHASE - 4) {
    // both in one frame: Newbie in front, the sweep a safe distance behind him
    const onP = f >= P.from;
    cam = onP ? leadCam(sN, {ahead: 14, side: 2.6, height: 2.4, aimBack: 5, focal: 3300}) : leadCam(sN, {ahead: 13, side: 1.6, height: 2, aimBack: 1, focal: 4000});
    const hp = headOf(FIRST, 'HUNTER', c, cam).helmetTop;
    over = (
      <g>
        <Intercom who={onP ? 'CLASSIC' : 'NEWBIE'} f={f} k={pk(f, onP ? P.from : H.from, 6)} />
        {!onP ? <g transform={`translate(${hp.x} ${hp.y + 10}) scale(7)`}><Emote kind="question" frame={f} at={H.from + 8} dur={36} side={1} /></g> : null}
        {onP ? <Pin p={headOf(FIRST, 'PLAN', c, cam).helmetTop} t="SWEEP" size={32} k={pk(f, P.from + 6, 8)} dy={-70} rc="d-s" /> : null}
      </g>
    );
  } else {
    const push = ramp(f, CHASE - 4, FREEZE, EASE.inOut);
    cam = leadCam(sP, {ahead: 14 - 2 * push, side: 1.7, height: 2, aimBack: 1, focal: 3500 + 500 * push, tilt: 1.2 * push});
    over = (
      <g>
        <Intercom who="CLASSIC" f={f} k={f < FREEZE ? 1 : 0} />
        <Pill x={540} y={440} t="DON'T CHASE HIM" size={62} face="head" bg={C4.red} k={pk(f, CHASE, 8) * (1 - ramp(f, RIGHT - 2, RIGHT + 6))} rc="d-dc" />
      </g>
    );
  }
  const frozen = f >= FREEZE;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={frozen ? {filter: 'grayscale(1) contrast(1.18)'} : undefined}><GroupRoad cam={cam} riders={rs} drawScale={f < PULL ? DRONE : 1}>{over}</GroupRoad></AbsoluteFill>
      {frozen ? <TitleCard k={(f - FREEZE + 1) / 6} /> : null}
      <Flash k={frozen ? 0.8 * (1 - ramp(f, FREEZE, FREEZE + 5)) : 0} />
    </AbsoluteFill>
  );
};

/* ---------- 4. the accordion effect: the same ride, from above ---------- */
export const Accordion: React.FC = () => {
  const f = useSF();
  const c = accordionClock(f);
  const rewinding = f < REWIND_LEN;
  const DONT = bt('accordion', 'dontchase').from;
  const PRESSURE = w('accordion', 'c02_accordion', 'PRESSURED') - 8;
  const TERM = w('accordion', 'c02_accordion', "THAT'S");
  const t = countT(f);
  // one drone take: all six, then slowly down to the gap that matters
  const zoom = ramp(f, COUNT_F - 30, COUNT_F + 36, EASE.inOut);
  const sN = sOf(FIRST, 'HUNTER', c), sR = sOf(FIRST, 'CHAPRII', c);
  const sP = sOf(FIRST, 'PLAN', c);
  // from the whole group to the three that matter: the R15, Newbie, and the sweep who stays with him
  const front = sOf(FIRST, 'CAPTAIN', c) * (1 - zoom) + sR * zoom;
  const drift = ramp(f, COUNT_END, COUNT_END + 160);
  // zoomed in, the frame always holds the SAME 44 m behind the R15, so the gap is seen to grow: Newbie drops back down the picture
  const rear = sP * (1 - zoom) + (sR - 44) * zoom;
  const cam = fitDrone(front, rear, {top: 560 + 130 * zoom, bottom: 1360 - 80 * zoom, back: 30 - 13 * zoom, height: 36 - 4 * zoom + 3 * drift, side: 2 * drift});
  const gap = gapM(FIRST, 'CHAPRII', 'HUNTER', Math.min(c, accordionClock(COUNT_END)));
  const R = headOf(FIRST, 'CHAPRII', c, cam), N = headOf(FIRST, 'HUNTER', c, cam);
  const lane = (a: number, b: number, o: number) => Array.from({length: 13}, (_, i) => { const p = project(cam, roadPoint(a + ((b - a) * i) / 12, o)); return `${i ? 'L' : 'M'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`; }).join(' ');
  const showGap = f >= COUNT_F - 24;
  const kG = pk(f, COUNT_F - 24, 9);
  const done = t >= 4;
  const pull = f >= PRESSURE && f < DONT;
  const beat = 0.5 + 0.5 * Math.sin((f - PRESSURE) / 3);
  return (
    <AbsoluteFill>
      <GroupRoad cam={cam} riders={ridersAt(FIRST, c)} drawScale={DRONE}>
        {!rewinding && f < COUNT_F + 60 ? ORDER_BAD.map((who, i) => {
          if (showGap && (who === 'CHAPRII' || who === 'HUNTER')) return null; // they get their speed instead
          const out = sOf(FIRST, who, c) > BEND_END;
          const top = headOf(FIRST, who, c, cam).helmetTop;
          if (top.y < 470) return null; // behind the panel
          return <Pin key={who} p={top} t={`${i + 1}`} size={34} bg={out ? C4.good : C4.ink} k={pk(f, REWIND_LEN + i * 3, 7) * (1 - ramp(f, COUNT_F + 48, COUNT_F + 58))} dy={-54} rc={`a-n${i}`} />;
        }) : null}
        {showGap ? (
          <g>
            <path d={lane(sN + 1.2, sR - 1.2, 0)} fill="none" stroke="#FFFFFF" strokeWidth={13} opacity={kG} strokeLinecap="round" />
            <path d={lane(sN + 1.2, sR - 1.2, 0)} fill="none" stroke={done ? C4.red : C4.amber} strokeWidth={8} opacity={kG} strokeDasharray={pull ? '26 14' : undefined} strokeDashoffset={-f * 3} strokeLinecap="round" />
            <Pin p={R.helmetTop} t={`R15  ${Math.round(sampleOf(find(FIRST, 'CHAPRII'), c).kmh)} KM/H`} size={34} k={kG} dy={-6} dx={250} rc="a-r" />
            <Pin p={N.helmetTop} t={`NEWBIE  ${Math.round(sampleOf(find(FIRST, 'HUNTER'), c).kmh)} KM/H`} size={34} bg={C4.red} k={kG} dy={-6} dx={-260} rc="a-h" />
          </g>
        ) : null}
      </GroupRoad>
      {rewinding ? (
        <AbsoluteFill>
          <FrameSvg>
            {Array.from({length: 9}, (_, i) => { const y = ((i * 233 + f * 61) % 2000) - 40; return <rect key={i} x={0} y={y} width={1080} height={5 + ((i * 7) % 17)} fill="#FFFFFF" opacity={0.2 + 0.1 * (i % 3)} />; })}
            <g transform="translate(540 330)"><rect x={-250} y={-60} width={500} height={120} rx={20} fill={C4.ink} />{[0, 1].map((i) => <path key={i} d={`M ${-150 + i * 50} -34 L ${-200 + i * 50} 0 L ${-150 + i * 50} 34 Z`} fill={C4.red} />)}<T x={70} y={22} t="REWIND" size={62} face="head" fill="#FFFFFF" rc="a-rw" /></g>
          </FrameSvg>
        </AbsoluteFill>
      ) : (
        <FrameSvg>
          {/* the instrument: gap and seconds, both read from the ride */}
          <g opacity={kG}>
            <rect x={72} y={236} width={936} height={190} rx={24} fill="rgba(16,16,18,0.94)" />
            <T x={112} y={278} t="GAP" size={34} anchor="start" fill={C4.steel} rc="a-gl" />
            <T x={112} y={394} t={`${Math.round(gap)} M`} size={98} face="mono" anchor="start" fill={done ? '#FF5A4E' : '#FFFFFF'} rc="a-gv" />
            <rect x={450} y={330} width={330 * Math.min(1, gap / 40)} height={26} rx={13} fill={done ? C4.red : C4.amber} />
            <rect x={450} y={330} width={330} height={26} rx={13} fill="none" stroke="#5A5E66" strokeWidth={3} />
            <T x={970} y={290} t="SECONDS" size={34} anchor="end" fill={C4.steel} rc="a-tl" />
            <T x={970} y={392} t={t.toFixed(1)} size={92} face="mono" anchor="end" fill="#FFFFFF" rc="a-tv" />
          </g>
          <Pill x={540} y={496} t="PRESSURE TO CATCH UP" size={44 + 3 * beat} face="head" bg={C4.amber} fg={C4.ink} k={pull ? pk(f, PRESSURE, 8) * (1 - ramp(f, TERM - 5, TERM)) : 0} rc="a-p" />
          <Pill x={540} y={496} t="THE ACCORDION EFFECT" size={56} face="head" bg={C4.ink} k={pk(f, TERM, 8) * (1 - ramp(f, DONT - 5, DONT))} rc="a-ae" />
          <Pill x={540} y={500} t="DON'T CHASE THE GAP" size={56} face="head" bg={C4.red} k={pk(f, DONT, 8)} rc="a-dc" />
          <Note t="ILLUSTRATION. NOT RECOMMENDED ROAD SPEEDS." k={kG} />
        </FrameSvg>
      )}
      <Flash k={0.5 * (1 - ramp(f, REWIND_LEN, REWIND_LEN + 5)) * (f >= REWIND_LEN ? 1 : 0)} />
    </AbsoluteFill>
  );
};
void AWAY;

/* ---------- 6b. the four rules on the corrected ride ---------- */
const RuleHead: React.FC<{n: number; t: string; sub?: string; k: number}> = ({n, t, sub, k}) => (k <= 0.01 ? null : (
  <g opacity={Math.min(1, k)} transform={`translate(0 ${((1 - Math.min(1, k)) * -26).toFixed(1)})`}>
    <rect x={72} y={236} width={936} height={sub ? 178 : 128} rx={24} fill="rgba(16,16,18,0.95)" />
    <circle cx={142} cy={300} r={42} fill={C4.good} /><T x={142} y={319} t={`${n}`} size={54} face="head" fill="#FFFFFF" rc="r-n" />
    <T x={208} y={322} t={t} size={58} face="head" anchor="start" maxW={776} fill="#FFFFFF" rc="r-t" />
    {sub ? <T x={208} y={386} t={sub} size={36} anchor="start" maxW={776} fill={C4.amber} rc="r-s" /> : null}
  </g>
));
/** clock offsets per rule shot: where on the road each demonstration starts */
const POST_S = 24; // the roadside post stands beside this lane distance
export const RULES = {
  R1: 0, R2: bt('rules', 'c06_sweep').from - 5, R3: bt('rules', 'c07_single').from - 5, TWO: w('rules', 'c07_single', 'AT') - 4, R4: bt('rules', 'c08_regroup').from - 2, REGROUP: w('rules', 'c08_regroup', 'REGROUP') - 3,
};
/** frame of FIXED when a rider's front reaches the post */
const passFrame = (who: Who) => find(FIXED, who).frames.findIndex((s) => s.s + 0.7 >= POST_S);
export const PASS_A = passFrame('CAPTAIN');
export const PASS_B = passFrame('HUNTER');
/** local frame -> clock of FIXED */
export const rulesClock = (f: number) => {
  if (f < RULES.R2) return 60 + f; // straight, before the bend
  if (f < RULES.R3) return 330 + f - RULES.R2;
  if (f < RULES.TWO) return 420 + f - RULES.R3; // the group in the bend
  if (f < RULES.R4) return PASS_A - 5 + f - RULES.TWO;
  return 690 + f - RULES.R4;
};
export const RulesRide: React.FC<{f: number}> = ({f}) => {
  const c = rulesClock(f);
  const G = FIXED;
  const rs = ridersAt(G, c);
  let cam: RoadCam;
  let over: React.ReactNode = null;
  let head: React.ReactNode = null;
  let onRoad: React.ReactNode = null;
  if (f < RULES.R2) {
    const PACE_AT = w('rules', 'c05_front', 'PACE') - 6;
    const s = sOf(G, 'CAPTAIN', c);
    cam = leadCam(s, {ahead: 16, side: 2.6, height: 2.6, aimBack: 4, focal: 3500});
    // a short glance at the mirror, twice; the helmet barely moves and the eyes go back to the road
    const g = Math.max(...[24, 92].map((a) => ramp(f, a, a + 5) * (1 - ramp(f, a + 13, a + 18))));
    const cap = rs[0];
    rs[0] = {...cap, sample: {...cap.sample, headYaw: (cap.sample.headYaw ?? 0) - 17 * g}};
    const a = headOf(G, 'CAPTAIN', c, cam), n = headOf(G, 'HUNTER', c, cam);
    over = (
      <g>
        <Pin p={a.helmetTop} t={g > 0.3 ? 'MIRROR CHECK' : 'LEADER'} size={32} k={pk(f, 10, 8)} dy={-60} dx={170} rc="r1-a" />
        <Pin p={n.helmetTop} t={f >= PACE_AT ? `NEWBIE  ${PACE} KM/H` : 'NEWBIE'} size={32} bg={C4.red} k={pk(f, 14, 8)} dy={-70} dx={-90} rc="r1-b" />
      </g>
    );
    head = <RuleHead n={1} t="NEW RIDER BEHIND THE LEADER" sub={f >= PACE_AT ? 'THE GROUP RIDES AT NEWBIE\'S PACE' : undefined} k={pk(f, 4, 8)} />;
  } else if (f < RULES.R3) {
    const s = sOf(G, 'PLAN', c);
    cam = chaseCam(s, {back: 9, side: 0.4, height: 3.2, aimAhead: 16, focal: 1900, tilt: 6});
    over = <Pin p={headOf(G, 'PLAN', c, cam).helmetTop} t="SWEEP: SEES EVERYONE" size={36} bg={C4.good} k={pk(f, RULES.R2 + 6, 8)} dy={-250} rc="r2" />;
    head = <RuleHead n={2} t="EXPERIENCED SWEEP LAST" k={pk(f, RULES.R2 + 2, 8)} />;
  } else if (f < RULES.TWO) {
    cam = fitDrone(sOf(G, 'CAPTAIN', c), sOf(G, 'PLAN', c), {top: 580, bottom: 1230, back: 30, height: 36});
    over = <g>{ORDER_GOOD.map((who, i) => <Pin key={who} p={headOf(G, who, c, cam).helmetTop} t={`${i + 1}`} size={34} bg={who === 'HUNTER' ? C4.red : C4.ink} k={pk(f, RULES.R3 + 4 + i * 3, 7)} dy={-52} rc={`r3-${i}`} />)}</g>;
    head = <RuleHead n={3} t="SINGLE FILE IN BENDS" k={pk(f, RULES.R3 + 2, 8)} />;
  } else if (f < RULES.R4) {
    cam = sideCam(POST_S, {from: 'left', distance: 8.2, height: 1.6, aimHeight: 0.8, focal: 1550});
    const post = project(cam, roadPoint(POST_S, -2.5));
    const top = project(cam, {...roadPoint(POST_S, -2.5), z: 1.7});
    const line = [project(cam, roadPoint(POST_S, -1.75)), project(cam, roadPoint(POST_S, 1.75))];
    const t = Math.max(0, Math.min(PASS_B, c) - PASS_A) / 30;
    onRoad = <path d={`M ${line[0].x} ${line[0].y} L ${line[1].x} ${line[1].y}`} stroke={C4.amber} strokeWidth={12} strokeDasharray="22 12" />;
    over = (
      <g>
        <path d={`M ${post.x} ${post.y} L ${top.x} ${top.y}`} stroke="#F4F1E8" strokeWidth={26} /><path d={`M ${post.x} ${post.y} L ${top.x} ${top.y}`} stroke={C4.red} strokeWidth={26} strokeDasharray="34 34" />
        <g transform="translate(540 560)">
          <rect x={-230} y={-94} width={460} height={188} rx={26} fill="rgba(16,16,18,0.95)" />
          <T x={0} y={24} t={`${t.toFixed(1)} S`} size={100} face="mono" fill={t >= 2 ? '#4FD27A' : '#FFFFFF'} rc="r3-t" />
          <T x={0} y={80} t={t >= 2 ? '2 SECONDS OR MORE' : 'COUNT FROM THE POST'} size={30} fill={C4.amber} rc="r3-u" />
        </g>
      </g>
    );
    head = <RuleHead n={3} t="SINGLE FILE. 2 SECONDS." sub="MORE IF IT'S WET, DARK OR ROUGH" k={1} />;
  } else {
    const s = sOf(G, 'HUNTER', c);
    // separated: the shot holds only Newbie and the sweep, riding on at their own pace
    const two = rs.filter((r) => r.who === 'HUNTER' || r.who === 'PLAN').map((r) => (r.who === 'PLAN' ? {...r, sample: sampleOf(find(G, 'LATIF'), c)} : r));
    cam = leadCam(s, {ahead: 14, side: 2.6, height: 2.4, aimBack: 5, focal: 3300});
    over = <Pin p={headOf(G, 'HUNTER', c, cam).helmetTop} t="SAME PACE" size={34} bg={C4.good} k={pk(f, RULES.R4 + 10, 8)} dy={-60} dx={150} rc="r4" />;
    head = <RuleHead n={4} t="SEPARATED? NEVER CHASE." k={pk(f, RULES.R4 + 2, 8)} />;
    return <GroupRoad cam={cam} riders={two}>{over}{head}</GroupRoad>;
  }
  return <GroupRoad cam={cam} riders={rs} onRoad={onRoad} drawScale={f >= RULES.R3 && f < RULES.TWO ? DRONE : 1}>{over}{head}</GroupRoad>;
};
export {RuleHead};
void GOOD_GAP;

/* ---------- 7. the redemption ---------- */
const SUN_BEHIND = roadPoint(300).heading + 180 + 5;
/** `still` holds one frame (the outro's backdrop) */
export const Redemption: React.FC<{still?: number}> = ({still}) => {
  const live = useSF();
  const f = still ?? live;
  const ASK = bt('redemption', 'r04_faster').from;
  const SHUT = bt('redemption', 'group').from;
  const PAUSE = bt('redemption', 'pause').from;
  const c = f;
  const G = SUNSET;
  const rs = ridersAt(G, c);
  let cam: RoadCam;
  let over: React.ReactNode = null;
  const sun = SUN_BEHIND; // one sun, low behind the riders, for the whole scene
  if (f >= SHUT) {
    // three helmets, one shot each side by side: Captain, Classic, Newbie
    return (
      <AbsoluteFill style={{background: C4.ink}}>
        {(['CAPTAIN', 'PLAN', 'HUNTER'] as Who[]).map((who, i) => {
          const s = sOf(G, who, c);
          const k = pk(f, SHUT + i, 5);
          return (
            <div key={who} style={{position: 'absolute', left: 0, top: i * 640, width: 1080, height: 632, overflow: 'hidden', transform: `translateX(${((1 - k) * (i % 2 ? -200 : 200)).toFixed(0)}px)`}}>
              <div style={{position: 'absolute', left: 0, top: -644, width: 1080, height: 1920}}>
                <GroupRoad time="sunset" sunBearing={sun} cam={leadCam(s, {ahead: 9, side: i % 2 ? -1.2 : 1.2, height: 1.7, aimBack: 0, offset: sampleOf(find(G, who), c).offset, aimHeight: 1.32, focal: 4300})} riders={rs.filter((r) => r.who === who)} />
              </div>
            </div>
          );
        })}
        <FrameSvg><g transform={`rotate(-3 540 1280) translate(${(Math.sin(f * 2.4) * 7).toFixed(1)} 0)`}><Pill x={540} y={1280} t="SHUT UP!" size={128} face="head" bg={C4.red} k={pk(f, SHUT, 4)} rc="sh" /></g></FrameSvg>
      </AbsoluteFill>
    );
  }
  if (f >= PAUSE) {
    // he rides in silence first; the question comes out of the pause
    const s = sOf(G, 'CHAPRII', c);
    cam = leadCam(s, {ahead: 13 - 1.5 * ramp(f, PAUSE, SHUT), side: 1.8, height: 2.1, aimBack: 1, aimHeight: 1.1, focal: 3700});
    over = f >= ASK ? <Intercom who="R15" f={f} k={pk(f, ASK, 5)} /> : null;
  } else {
    const NOBODY = bt('redemption', 'h05_nobody').from;
    const C = bt('redemption', 'c09_failed').from;
    if (f >= NOBODY - 4 && f < C - 5) {
      // Newbie, second in line, and every other headlight behind him
      const k = ramp(f, NOBODY - 4, C, EASE.inOut);
      cam = leadCam(sOf(G, 'HUNTER', c), {ahead: 13, side: 2.4 - 0.4 * k, height: 3, aimBack: 12, offset: -0.2, focal: 2900 + 250 * k, tilt: 1.6});
      over = <g><Intercom who="NEWBIE" f={f} k={pk(f, NOBODY, 6)} /><Pin p={headOf(G, 'HUNTER', c, cam).helmetTop} t="NOT LAST ANY MORE" size={36} bg={C4.good} k={pk(f, NOBODY + 14, 8)} dy={-80} rc="rd-n" /></g>;
    } else {
      const s = sOf(G, 'CAPTAIN', c);
      const p = f < NOBODY ? 0.35 * ramp(f, 0, NOBODY) : 0.35 + 0.65 * ramp(f, C - 5, PAUSE, EASE.inOut);
      cam = leadCam(s, {ahead: 17 - 2 * p, side: 3.6 - 0.8 * p, height: 6.5 - 2.6 * p, aimBack: 32 - 14 * p, focal: 2050 + 750 * p, tilt: 4});
      over = f >= C ? <Intercom who="CAPTAIN" f={f} k={pk(f, C, 6)} /> : null;
    }
  }
  return <GroupRoad time="sunset" sunBearing={sun} cam={cam} riders={rs}>{over}</GroupRoad>;
};

/* ---------- 7b. the closing message ---------- */
const TOLD = w('mirror', 'c12_tell', 'TELL') - 4;
export const PULLED = bt('mirror', 'c13_pull').from - 8;
/** The R15 rider's right mirror, big enough to read. First glance: his buddy is there. Next glance: nobody. */
const BigMirror: React.FC<{f: number}> = ({f}) => {
  const GONE = bt('mirror', 'gone').from;
  const c = 330 + f; // the sunset ride goes on
  const me = sampleOf(find(SUNSET, 'CHAPRII'), c);
  const away = f >= GONE; // he looked at the road, now he looks back
  const blink = Math.max(0, 1 - Math.abs(f - GONE) / 7);
  const shake = Math.sin(f * 1.9) * 2 + Math.sin(f * 0.7) * 2;
  const shape = 'M 150 0 H 770 Q 868 8 880 104 L 852 380 Q 836 480 730 492 L 214 524 Q 96 526 66 420 L 8 150 Q -8 20 150 0 Z';
  return (
    <AbsoluteFill style={{overflow: 'hidden', background: C4.ink}}>
      <AbsoluteFill style={{filter: 'blur(9px)', transform: 'scale(1.06)'}}><GroupRoad time="sunset" sunBearing={SUN_BEHIND} cam={chaseCam(me.s, {back: 0, side: 0.6, height: 1.4, aimAhead: 26, focal: 1500, tilt: 1})} riders={ridersAt(SUNSET, c).filter((r) => r.who === 'LATIF')} /></AbsoluteFill>
      <div style={{position: 'absolute', left: 96, top: 640 + shake, width: 888, height: 530, filter: `blur(${(blink * 14).toFixed(1)}px)`}}>
        <svg width={888} height={1300} viewBox="0 0 888 1300" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <path d="M 470 470 C 470 760 300 900 120 1300" fill="none" stroke={C4.ink} strokeWidth={104} /><path d="M 470 470 C 470 760 300 900 120 1300" fill="none" stroke="#24262B" strokeWidth={78} /><path d="M 452 560 C 440 770 280 900 96 1290" fill="none" stroke="#4A4E57" strokeWidth={8} opacity={0.8} />
          <path d={shape} fill="#17181B" stroke={C4.ink} strokeWidth={74} strokeLinejoin="round" /><path d={shape} fill="none" stroke="#2A2D33" strokeWidth={44} strokeLinejoin="round" /><path d="M 150 -20 H 770 Q 880 -10 900 98" fill="none" stroke="#5B606A" strokeWidth={7} strokeLinecap="round" />
        </svg>
        <div style={{position: 'absolute', left: 0, top: 0, width: 888, height: 530, clipPath: `path('${shape}')`, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: -96, top: -720, width: 1080, height: 1920, transform: 'scaleX(-1)'}}>
            <GroupRoad time="sunset" sunBearing={SUN_BEHIND} cam={leadCam(me.s, {ahead: 0, side: 1.1, height: 1.7, aimBack: 26, offset: 0.4, aimHeight: 1.1, focal: 4300})} riders={away ? [] : ridersAt(SUNSET, c).filter((r) => r.who === 'CREATOR')} />
          </div>
          <div style={{position: 'absolute', left: 90, top: -60, width: 150, height: 700, background: '#FFFFFF', opacity: 0.1, transform: 'rotate(24deg)'}} />
        </div>
      </div>
      <FrameSvg>
        <Pill x={540} y={470} t="BUDDY: THERE" size={80} face="head" bg={C4.good} k={pk(f, 14, 7) * (away ? 0 : 1)} rc="mr-2" />
        <Pill x={540} y={470} t="NO BUDDY?" size={96} face="head" bg={C4.red} k={pk(f, GONE + 7, 6)} rc="mr-3" />
      </FrameSvg>
    </AbsoluteFill>
  );
};
/** up to the call; the stop itself is in Stand.tsx */
export const MirrorRide: React.FC<{f: number}> = ({f}) => {
  if (f < TOLD) return <BigMirror f={f} />;
  const c = 330 + f;
  const cam = leadCam(sOf(SUNSET, 'CHAPRII', c), {ahead: 12.5 - 1.5 * ramp(f, TOLD, PULLED), side: 1.8, height: 2.1, aimBack: 1, aimHeight: 1.1, focal: 3700});
  return (
    <GroupRoad time="sunset" sunBearing={SUN_BEHIND} cam={cam} riders={ridersAt(SUNSET, c).filter((r) => r.who !== 'CREATOR' && r.who !== 'PLAN')}>
      <Intercom who="R15 TO LEAD" f={f} k={pk(f, TOLD, 5)} />
    </GroupRoad>
  );
};
void NAME; void ORDER_GOOD;
