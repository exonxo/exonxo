import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS} from '../brand/tokens';
import {CAPTAIN, CHAPRII, CREATOR, LATIF, Mood, NOMAD, PLAN, RiderLook} from '../components/characters/looks';
import {ArmPose, RiderFront, SEATED, SeatedFront, emoteAnchor, frontAnchors, gearAnchors} from '../components/characters/RiderFront';
import {CaptainToCamera} from '../components/characters/CaptainToCamera';
import {EmoteKind} from '../components/characters/v3/Emote';

/**
 * ART-V3 character sheets: "dev-char3-<id>".
 *   sheet        the six riders side by side (the client sheet)
 *   silhouette   the same line-up in solid black: who is who without colour?
 *   beforeafter  old shared body vs the V3 riders, colour + black
 *   moods-<who>  one rider in eight moods: body language + the matching emote
 *   poses-<who>  every ArmPose on that rider's build (regression sheet)
 *   seated       the cast at the dhaba table
 *   tocam        4th-wall bust per rider
 */
const PAPER = '#E9E4D8';
const GROUND = '#CFC6B2';

const CAST: {look: RiderLook; name: string; tag: string; notes: string[]}[] = [
  {look: CAPTAIN, name: 'CAPTAIN', tag: 'calm · in charge', notes: ['broad + stocky', 'race-cut textile', 'comms unit']},
  {look: PLAN, name: 'PLAN', tag: 'over-prepared', notes: ['barrel + belly', 'boxy leather', 'goggles · pouch']},
  {look: CREATOR, name: 'CREATOR', tag: 'always filming', notes: ['tall + thin', 'long ADV jacket', 'pack · tripod']},
  {look: LATIF, name: 'LATIF', tag: 'always late', notes: ['slumped', 'hoodie + jeans', 'one-strap bag']},
  {look: CHAPRII, name: 'CHAPRII', tag: 'all swagger', notes: ['small + skinny', 'tight race kit', 'fin · neon']},
  {look: NOMAD, name: 'NOMAD', tag: 'seen it all', notes: ['biggest', 'worn textile', 'MX lid · buff']},
];

const Stage: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg = PAPER}) => (
  <AbsoluteFill style={{background: bg}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      {children}
    </svg>
  </AbsoluteFill>
);

const Txt: React.FC<{x: number; y: number; text: string; size?: number; color?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; opacity?: number}> = ({x, y, text, size = 22, color = COLORS.ink, weight = 700, anchor = 'middle', opacity = 1}) => (
  <text x={x} y={y} textAnchor={anchor} fontFamily="JetBrains Mono" fontWeight={weight} fontSize={size} fill={color} opacity={opacity}>
    {text}
  </text>
);

/** the pre-V3 rider: the same look with its traits stripped draws the old shared body, exactly. */
const legacy = (l: RiderLook): RiderLook => ({...l, traits: undefined});

/** Paint anything solid black (the silhouette test). */
const Black: React.FC<{id: string; children: React.ReactNode; color?: string}> = ({id, children, color = '#111111'}) => (
  <>
    <defs>
      <filter id={id} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
        <feFlood floodColor={color} result="c" />
        <feComposite in="c" in2="SourceAlpha" operator="in" />
      </filter>
    </defs>
    <g filter={`url(#${id})`}>{children}</g>
  </>
);

const Row: React.FC<{y: number; s: number; frame: number; old?: boolean; x0?: number; x1?: number; shadow?: boolean; tic?: boolean}> = ({y, s, frame, old = false, x0 = 96, x1 = 968, shadow = true, tic = false}) => (
  <>
    {CAST.map((c, i) => {
      const x = x0 + ((x1 - x0) * i) / (CAST.length - 1);
      return (
        <g key={c.name} transform={`translate(${x} ${y}) scale(${s})`}>
          <RiderFront look={old ? legacy(c.look) : c.look} frame={frame + i * 7} pose="idle" contactShadow={shadow} tic={tic ? undefined : false} />
        </g>
      );
    })}
  </>
);

// ───────────────────────────────────────────────────────────── the client sheet
const Sheet: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 2.3;
  const gy = 690;
  const big = 3.25;
  return (
    <Stage>
      <Txt x={540} y={66} text="THE CREW · ART-V3" size={38} weight={800} />
      <Txt x={540} y={102} text="six riders, six bodies, six attitudes: helmets on, visors opaque" size={19} weight={500} opacity={0.7} />
      {/* height guides */}
      {[150, 175, 200].map((h) => (
        <g key={h}>
          <line x1={40} y1={gy - h * s} x2={1040} y2={gy - h * s} stroke={COLORS.ink} strokeWidth={1} strokeDasharray="3 9" opacity={0.22} />
          <Txt x={44} y={gy - h * s - 6} text={`${h}`} size={14} anchor="start" weight={500} opacity={0.5} />
        </g>
      ))}
      <rect x={0} y={gy} width={1080} height={56} fill={GROUND} />
      <line x1={0} y1={gy} x2={1080} y2={gy} stroke={COLORS.ink} strokeWidth={2} opacity={0.5} />
      <Row y={gy} s={s} frame={frame} />
      {CAST.map((c, i) => (
        <Txt key={c.name} x={96 + (872 * i) / 5} y={gy + 36} text={c.name} size={19} weight={800} />
      ))}
      {/* close-ups */}
      {CAST.map((c, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const cx = 190 + col * 350;
        const cy = 1296 + row * 580;
        const a = frontAnchors(c.look);
        return (
          <g key={c.name}>
            <rect x={cx - 164} y={cy - 520} width={328} height={556} rx={14} fill="#F3EFE6" stroke={COLORS.ink} strokeWidth={2} opacity={0.9} />
            <clipPath id={`cu-${i}`}>
              <rect x={cx - 163} y={cy - 519} width={326} height={554} rx={13} />
            </clipPath>
            <g clipPath={`url(#cu-${i})`}>
              <rect x={cx - 164} y={cy - 46} width={328} height={84} fill={GROUND} opacity={0.8} />
              <g transform={`translate(${cx} ${cy - 50}) scale(${Math.min(big, 458 / (a.height + (c.name === 'CREATOR' ? 46 : 6)))})`}>
                <RiderFront look={c.look} frame={frame + i * 7} pose="idle" tic={false} />
              </g>
            </g>
            <Txt x={cx - 150} y={cy - 12} text={c.name} size={21} weight={800} anchor="start" />
            <Txt x={cx + 150} y={cy - 13} text={c.tag} size={15} weight={600} anchor="end" color={COLORS.red} />
            <Txt x={cx} y={cy + 16} text={c.notes.join(' · ')} size={10.8} weight={500} opacity={0.8} />
          </g>
        );
      })}
    </Stage>
  );
};

// ───────────────────────────────────────────────────────────── silhouettes
const Silhouette: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Stage bg="#F1EDE3">
      <Txt x={540} y={70} text="SILHOUETTE TEST" size={38} weight={800} />
      <Txt x={540} y={106} text="solid black, no colour, no detail: can you still tell who is who?" size={19} weight={500} opacity={0.7} />
      <Txt x={60} y={200} text="AFTER (V3)" size={24} weight={800} anchor="start" />
      <line x1={0} y1={800} x2={1080} y2={800} stroke={COLORS.ink} strokeWidth={2} opacity={0.4} />
      <Black id="sil-a">
        <Row y={800} s={2.3} frame={frame} shadow={false} />
      </Black>
      {CAST.map((c, i) => (
        <Txt key={c.name} x={96 + (872 * i) / 5} y={842} text={c.name} size={19} weight={800} />
      ))}
      <Txt x={60} y={960} text="AT 150 PX (phone-feed size)" size={24} weight={800} anchor="start" />
      <line x1={0} y1={1160} x2={1080} y2={1160} stroke={COLORS.ink} strokeWidth={2} opacity={0.4} />
      <Black id="sil-s">
        <Row y={1160} s={0.78} frame={frame} x0={120} x1={520} shadow={false} />
      </Black>
      <Row y={1160} s={0.78} frame={frame} x0={600} x1={1000} />
      <Txt x={60} y={1290} text="BEFORE (one shared body)" size={24} weight={800} anchor="start" />
      <line x1={0} y1={1830} x2={1080} y2={1830} stroke={COLORS.ink} strokeWidth={2} opacity={0.4} />
      <Black id="sil-b">
        <Row y={1830} s={2.3} frame={frame} old />
      </Black>
    </Stage>
  );
};

// ───────────────────────────────────────────────────────────── before / after
const BeforeAfter: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 2.02;
  const rows: {y: number; old: boolean; black: boolean; label: string}[] = [
    {y: 520, old: true, black: false, label: 'BEFORE'},
    {y: 960, old: false, black: false, label: 'AFTER · ART-V3'},
    {y: 1400, old: true, black: true, label: 'BEFORE · silhouette'},
    {y: 1850, old: false, black: true, label: 'AFTER · silhouette'},
  ];
  return (
    <Stage>
      <Txt x={540} y={62} text="BEFORE / AFTER" size={38} weight={800} />
      {rows.map((r, k) => (
        <g key={k}>
          <rect x={0} y={r.y} width={1080} height={24} fill={GROUND} opacity={r.black ? 0.5 : 1} />
          <line x1={0} y1={r.y} x2={1080} y2={r.y} stroke={COLORS.ink} strokeWidth={2} opacity={0.45} />
          <Txt x={28} y={r.y - 392} text={r.label} size={22} weight={800} anchor="start" color={r.old ? COLORS.ink : COLORS.red} />
          {r.black ? (
            <Black id={`ba-${k}`}>
              <Row y={r.y} s={s} frame={frame} old={r.old} shadow={false} />
            </Black>
          ) : (
            <Row y={r.y} s={s} frame={frame} old={r.old} />
          )}
        </g>
      ))}
    </Stage>
  );
};

// ───────────────────────────────────────────────────────────── moods
type MoodCell = {label: string; mood?: Mood; emote?: EmoteKind; pose?: ArmPose; gaze?: [number, number]; note: string};
const MOODS: MoodCell[] = [
  {label: 'RESTING', note: 'their own default stance'},
  {label: 'WORRIED', mood: 'worried', emote: 'sweat', note: 'shoulders up · hands together'},
  {label: 'CONFUSED', mood: 'worried', emote: 'question', pose: 'shrug', gaze: [0.5, -0.2], note: 'shrug · head cocked'},
  {label: 'PROUD', mood: 'proud', emote: 'sparkle', note: 'chest out · chin up'},
  {label: 'SLEEPY', mood: 'sleepy', emote: 'zzz', note: 'head droops, then jerks up'},
  {label: 'DEADPAN', mood: 'deadpan', emote: 'dots', note: 'dead still · one slow tilt'},
  {label: 'SURPRISED', mood: 'surprised', emote: 'exclaim', note: 'head snaps back · hands fly out'},
  {label: 'GOT IT', mood: 'happy', emote: 'idea', pose: 'thumbsUp', note: 'bounce · thumb up'},
  {label: 'ANNOYED', mood: 'deadpan', emote: 'anger', pose: 'crossed', gaze: [-0.5, 0.1], note: 'arms crossed · looks away'},
];
/** frame inside each mood's own loop where the still is most readable */
const MOOD_AT: Partial<Record<Mood, number>> = {sleepy: 92, deadpan: 100, surprised: 10, happy: 6, worried: 14, proud: 20};

const Moods: React.FC<{look: RiderLook; name: string}> = ({look, name}) => {
  const frame = useCurrentFrame();
  const a = frontAnchors(look);
  const tall = a.height + (name === 'CREATOR' ? 48 : 0);
  const s = Math.min(2.6, 478 / (tall + 14));
  return (
    <Stage>
      <Txt x={540} y={64} text={`${name} · MOODS`} size={38} weight={800} />
      <Txt x={540} y={100} text="no eyes, no face: body language + one emote" size={19} weight={500} opacity={0.7} />
      {MOODS.map((m, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const cx = 190 + col * 350;
        const gy = 630 + row * 596;
        const f = frame + (m.mood ? MOOD_AT[m.mood] ?? 0 : 0);
        return (
          <g key={m.label}>
            <rect x={cx - 166} y={gy - 500} width={332} height={572} rx={12} fill="#F3EFE6" stroke={COLORS.ink} strokeWidth={1.5} opacity={0.9} />
            <rect x={cx - 165} y={gy} width={330} height={71} fill={GROUND} opacity={0.7} />
            <g transform={`translate(${cx} ${gy}) scale(${s})`}>
              <RiderFront look={look} frame={f} pose={m.pose ?? 'idle'} mood={m.mood} gaze={m.gaze} tic={false} emote={m.emote ? {kind: m.emote, at: f - 14, dur: 9999} : undefined} />
            </g>
            <Txt x={cx} y={gy + 34} text={m.label} size={22} weight={800} />
            <Txt x={cx} y={gy + 57} text={m.note} size={13} weight={500} opacity={0.75} />
          </g>
        );
      })}
    </Stage>
  );
};

// ───────────────────────────────────────────────────────────── every pose on one build
const ALL_POSES: ArmPose[] = [
  'idle', 'crossed', 'point', 'tap', 'thumbsUp', 'shrug', 'facepalm', 'handsOnHips', 'wave',
  'watch', 'watchTap', 'phone', 'clipboard', 'camera', 'bottle', 'cigarette', 'lighter', 'scolded', 'scold', 'tool',
  'laugh', 'slump', 'chai', 'cone', 'calmDown', 'clap', 'assess', 'pointDown',
];
const Poses: React.FC<{look: RiderLook; name: string}> = ({look, name}) => {
  const frame = useCurrentFrame();
  return (
    <Stage bg="#C7D3DF">
      <Txt x={540} y={50} text={`${name} · every pose`} size={30} weight={800} />
      {ALL_POSES.map((p, i) => {
        const col = i % 6;
        const row = Math.floor(i / 6);
        const cx = 100 + col * 176;
        const gy = 400 + row * 372;
        return (
          <g key={p}>
            <line x1={cx - 80} y1={gy} x2={cx + 80} y2={gy} stroke={COLORS.ink} strokeWidth={1.5} opacity={0.4} />
            <g transform={`translate(${cx} ${gy}) scale(1.42)`}>
              <RiderFront look={look} frame={frame + 20} pose={p} />
            </g>
            <Txt x={cx} y={gy + 24} text={p} size={15} weight={700} />
          </g>
        );
      })}
    </Stage>
  );
};

// ───────────────────────────────────────────────────────────── seated + anchors + to-camera
const Seated: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 2.5;
  const rows = [CAST.slice(0, 3), CAST.slice(3)];
  return (
    <Stage bg="#D9CDB4">
      <Txt x={540} y={64} text="SEATED · table poses" size={34} weight={800} />
      {rows.map((r, k) => {
        const gy = 760 + k * 800;
        return (
          <g key={k}>
            <rect x={40} y={gy + (SEATED.tableY - SEATED.depth) * s} width={1000} height={SEATED.depth * s} fill="#8A6A45" stroke={COLORS.ink} strokeWidth={3} />
            {r.map((c, i) => (
              <g key={c.name} transform={`translate(${220 + i * 320} ${gy}) scale(${s})`}>
                <SeatedFront look={c.look} frame={frame + i * 9} pose={i === 1 ? 'tableLaugh' : k === 1 && i === 2 ? 'chai' : 'table'} />
              </g>
            ))}
            <rect x={40} y={gy + SEATED.tableY * s} width={1000} height={26} fill="#6E5234" stroke={COLORS.ink} strokeWidth={3} />
          </g>
        );
      })}
    </Stage>
  );
};

const Anchors: React.FC = () => {
  const frame = useCurrentFrame();
  const s = 2.2;
  return (
    <Stage>
      <Txt x={540} y={64} text="ANCHORS · gearAnchors(look) + emoteAnchor(look)" size={26} weight={800} />
      {CAST.map((c, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const cx = 190 + col * 350;
        const gy = 900 + row * 860;
        const g = gearAnchors(c.look);
        const e = emoteAnchor(c.look);
        return (
          <g key={c.name} transform={`translate(${cx} ${gy}) scale(${s})`}>
            <RiderFront look={c.look} frame={frame} pose="idle" tic={false} emote={{kind: 'question', at: -20, dur: 9999}} />
            {Object.entries(g).map(([k, v]) => (
              <g key={k}>
                <circle cx={v[0]} cy={v[1]} r={2.2} fill={COLORS.red} stroke="#fff" strokeWidth={0.6} />
                <text x={v[0] + 4} y={v[1] + 2} fontFamily="JetBrains Mono" fontSize={6} fontWeight={700} fill={COLORS.ink}>
                  {k}
                </text>
              </g>
            ))}
            <circle cx={e.x} cy={e.y} r={1.6} fill="#2D5FA8" stroke="#fff" strokeWidth={0.5} />
          </g>
        );
      })}
    </Stage>
  );
};

const ToCam: React.FC<{look: RiderLook; variant: 'deadpan' | 'done' | 'exhausted'; emote?: EmoteKind}> = ({look, variant, emote}) => {
  const frame = useCurrentFrame();
  return <CaptainToCamera frame={frame} duration={90} look={look} variant={variant} background={variant === 'exhausted' ? 'paper' : 'dark'} emote={emote ? {kind: emote, at: 30, dur: 50} : undefined} />;
};

/** The six idling: each one's habit runs on its own clock (watch 10 s to see them all). */
const Idle: React.FC = () => {
  const frame = useCurrentFrame();
  const tics = ['slow nod', 'checks watch / pats tool roll', 'heel bounce / checks helmet cam', 'yawns / nods off', 'swagger / flicks visor', 'weight shift / horizon stare'];
  return (
    <Stage>
      <Txt x={540} y={64} text="IDLE HABITS" size={38} weight={800} />
      {CAST.map((c, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const cx = 190 + col * 350;
        const gy = 900 + row * 880;
        return (
          <g key={c.name}>
            <rect x={cx - 160} y={gy} width={320} height={30} fill={GROUND} />
            <g transform={`translate(${cx} ${gy}) scale(3)`}>
              <RiderFront look={c.look} frame={frame} pose="idle" />
            </g>
            <Txt x={cx} y={gy + 62} text={c.name} size={22} weight={800} />
            <Txt x={cx} y={gy + 86} text={tics[i]} size={13} weight={500} opacity={0.75} />
          </g>
        );
      })}
    </Stage>
  );
};

const who = (n: string) => n.toLowerCase();

/** Dev previews for the ART-V3 character redesign; each entry becomes composition "dev-char3-<id>" (1080x1920, 30 fps). */
export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'sheet', component: Sheet, durationInFrames: 300},
  {id: 'silhouette', component: Silhouette, durationInFrames: 300},
  {id: 'beforeafter', component: BeforeAfter, durationInFrames: 300},
  ...CAST.map((c) => ({id: `moods-${who(c.name)}`, component: () => <Moods look={c.look} name={c.name} />, durationInFrames: 240})),
  ...CAST.map((c) => ({id: `poses-${who(c.name)}`, component: () => <Poses look={c.look} name={c.name} />, durationInFrames: 120})),
  {id: 'idle', component: Idle, durationInFrames: 300},
  {id: 'seated', component: Seated, durationInFrames: 120},
  {id: 'anchors', component: Anchors, durationInFrames: 60},
  {id: 'tocam-captain', component: () => <ToCam look={CAPTAIN} variant="deadpan" emote="dots" />, durationInFrames: 90},
  {id: 'tocam-plan', component: () => <ToCam look={PLAN} variant="done" emote="sweat" />, durationInFrames: 90},
  {id: 'tocam-creator', component: () => <ToCam look={CREATOR} variant="exhausted" emote="dizzy" />, durationInFrames: 90},
  {id: 'tocam-nomad', component: () => <ToCam look={NOMAD} variant="deadpan" />, durationInFrames: 90},
];
