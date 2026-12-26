import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C4, T} from '../../../../components/edu4/kit';
import {CLASS, type ClassKey} from '../classes';

/** Ep12, the two still cards at the end. Nothing on them moves. Type stays inside x 72..930, y 262..1600, clear of the app's buttons. */
const DIM = '#B5B1A8';
const Foot: React.FC = () => (
  <g>
    <rect x={72} y={1512} width={858} height={3} fill="#3A3836" />
    <T x={72} y={1554} t="LAST CHECKED 26 DEC 2026" size={32} anchor="start" fill={DIM} maxW={858} rc="su-f0" />
    <T x={72} y={1596} t="EDUCATION, NOT LEGAL ADVICE · @r4ge.crew" size={32} anchor="start" fill={DIM} maxW={858} rc="su-f1" />
  </g>
);
const Sheet: React.FC<{title: [string, string]; children: React.ReactNode; rc: string}> = ({title, children, rc}) => (
  <AbsoluteFill style={{background: C4.ink}}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <rect x={72} y={264} width={150} height={10} fill={C4.red} />
      <T x={72} y={332} t={title[0]} size={54} face="head" anchor="start" fill="#FFFFFF" maxW={858} rc={`${rc}-t0`} />
      <T x={72} y={394} t={title[1]} size={54} face="head" anchor="start" fill="#FFFFFF" maxW={858} rc={`${rc}-t1`} />
      {children}
      <Foot />
    </svg>
  </AbsoluteFill>
);

/** Classes exactly as in research/ep12/intercom-law.json, "use_cases". */
const USES: {t: string; c: ClassKey; note?: string; label?: string}[] = [
  // not ALLOWED: the film has just said SOLD ≠ ALLOWED, and the Captain's words are "we found no law against it"
  {t: 'BUYING OR OWNING', c: 'green', label: 'NO BAN FOUND'},
  {t: 'MOUNTED, SWITCHED OFF', c: 'grey', note: 'WEST BENGAL, BIHAR: UNCLEAR'},
  {t: 'GROUP TALK', c: 'amber'},
  {t: 'MESH TALK', c: 'amber'},
  {t: 'HANDS-FREE CALLS', c: 'amber'},
  {t: 'MUSIC', c: 'amber'},
  {t: 'SPOKEN NAVIGATION', c: 'amber'},
  {t: 'IN-EAR EARPHONES', c: 'red', note: 'IN WEST BENGAL AND BIHAR'},
];
const KEY: [ClassKey, string][] = [['green', 'A TEXT PERMITS IT'], ['red', 'A TEXT BANS IT'], ['amber', "TEXTS DON'T SETTLE IT"], ['grey', 'NO TEXT FOUND']];
export const UsesCard: React.FC = () => {
  let y = 424;
  return (
    <Sheet title={['MOTORCYCLE', 'INTERCOMS IN INDIA']} rc="su-a">
      {USES.map((u, i) => {
        const y0 = y, h = u.note ? 128 : 106;
        y += h;
        const c = CLASS[u.c];
        return (
          <g key={u.t}>
            {i ? <rect x={72} y={y0} width={858} height={2} fill="#3A3836" /> : null}
            <T x={72} y={y0 + (u.note ? 58 : 67)} t={u.t} size={39} anchor="start" fill="#FFFFFF" maxW={518} rc={`su-u${i}`} />
            {u.note ? <T x={72} y={y0 + 102} t={u.note} size={30} anchor="start" fill={DIM} maxW={510} rc={`su-n${i}`} /> : null}
            <rect x={606} y={y0 + h / 2 - 34} width={324} height={68} rx={14} fill={c.color} />
            <T x={768} y={y0 + h / 2 + 12.5} t={u.label ?? c.label} size={34} fill={c.ink} maxW={288} rc={`su-c${i}`} />
          </g>
        );
      })}
      <rect x={72} y={1328} width={858} height={4} fill={C4.red} />
      {KEY.map(([c, t], i) => {
        const x = i % 2 ? 540 : 72, yy = 1384 + Math.floor(i / 2) * 58;
        return <g key={c}><rect x={x} y={yy - 26} width={32} height={32} rx={7} fill={CLASS[c].color} /><T x={x + 48} y={yy + 1} t={t} size={30} anchor="start" fill="#FFFFFF" maxW={c === 'amber' ? 410 : 342} rc={`su-k${i}`} /></g>;
      })}
    </Sheet>
  );
};

/** Place and section first, then the rule in a few words of our own; quotation marks only round exact words. */
const RULES: {place: string; rule: string; more?: string}[] = [
  {place: 'ALL INDIA · MOTOR VEHICLES ACT, S. 184', rule: 'NO HANDHELD DEVICES'},
  {place: 'ALL INDIA · DRIVING REGULATION 37', rule: 'NO HAND HELD PHONE', more: '“OR OTHER COMMUNICATION DEVICE”'},
  {place: 'WEST BENGAL · RULE 218(2)', rule: 'NO EARPHONES'},
  {place: 'BIHAR · RULE 173(5)', rule: 'NO HEADPHONES'},
  {place: 'MAHARASHTRA 250-A · ODISHA 164A', rule: 'NO MOBILE PHONE USE'},
];
const LAST = ["CHECK YOUR STATE'S RULES.", 'KEEP YOUR ATTENTION ON THE ROAD.', "MAKE SURE YOU CAN HEAR", "WHAT'S AROUND YOU."];
export const RulesCard: React.FC = () => {
  let y = 418;
  return (
  <Sheet title={['WHAT THE', 'RULES SAY']} rc="su-b">
    {RULES.map((r, i) => {
      const y0 = y;
      y += r.more ? 172 : 124;
      return (
        <g key={r.place}>
          {i ? <rect x={72} y={y0} width={858} height={2} fill="#3A3836" /> : null}
          <T x={72} y={y0 + 44} t={r.place} size={32} anchor="start" fill={DIM} maxW={858} rc={`su-p${i}`} />
          <T x={72} y={y0 + 98} t={r.rule} size={48} face="head" anchor="start" fill="#FFFFFF" maxW={858} rc={`su-r${i}`} />
          {r.more ? <T x={72} y={y0 + 146} t={r.more} size={38} anchor="start" fill={CLASS.amber.color} maxW={858} rc={`su-m${i}`} /> : null}
        </g>
      );
    })}
    <rect x={72} y={1100} width={858} height={76} rx={14} fill={CLASS.amber.color} />
    <T x={501} y={1153} t="NONE OF THEM NAMES AN INTERCOM" size={40} fill={CLASS.amber.ink} maxW={820} rc="su-none" />
    <rect x={72} y={1206} width={12} height={276} rx={6} fill={C4.red} />
    {LAST.map((t, i) => <T key={t} x={112} y={1250 + i * 70} t={t} size={42} anchor="start" fill="#FFFFFF" maxW={818} rc={`su-l${i}`} />)}
  </Sheet>
  );
};
