import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C4, Header, Pill, Stage, T, faceWidth, pk} from '../../../components/edu4/kit';
import {EASE, ramp} from '../../../lib/anim';
import {Neq} from '../../ep11/kit';
import {CLASS} from '../kit/classes';
import {Band, LawCard, QuoteText, SectionNo, TAB_H} from '../kit/law/Text';
import {BellIcon, Earbud, HelmetUnit, LoudIcon, OpenBox, PhoneInHand, SearchIcon} from '../kit/law/Things';
import {lWordOf} from '../timeline';

/**
 * Scene 5, the central law, one idea per spoken line:
 *   e1 buying (a plain box), sold is not allowed   e2 the Act, section 184, and the two words it never uses
 *   e3 regulation 37, its open words under a glass  e4 regulations 5(3) and 5(10)
 * Quotes: research/ep12/intercom-law.json (s.184 Explanation (c); Driving Regulations 2017, regs 37(1), 5(3), 5(10)).
 */
const w = (id: string, p: string, after = 0) => lWordOf('central', id, p, after);
const E1 = 'e12_e1_buying', E2 = 'e12_e2_handheld', E3 = 'e12_e3_other', E4 = 'e12_e4_loud';
const F = {
  noLaw: w(E1, 'FOUND'), sold: w(E1, 'SOLD'), neq: w(E1, "DOESN'T"), allowed: w(E1, 'ALLOWED'),
  act: w(E2, 'MOTOR'), punishes: w(E2, 'PUNISHES'), hand: w(E2, 'HANDHELD'), dev: w(E2, 'DEVICES'), it: w(E2, 'IT'), inter: w(E2, 'INTERCOMS'), or: w(E2, 'OR'), free: w(E2, 'HANDS-FREE'),
  reg: w(E3, 'A'), any: w(E3, 'ANY'), phone: w(E3, 'MOBILE'), other: w(E3, 'OR'), dev3: w(E3, 'DEVICE'), is: w(E3, 'IS'), one: w(E3, 'ONE'), say: w(E3, 'IT', 13),
  same: w(E4, 'SAME'), no1: w(E4, 'NO'), dis: w(E4, 'DISTRACTIONS'), loud: w(E4, 'LOUD'),
};
const TILES = F.dev3 + 6;

export const CUES: {at: number; kind: string}[] = [
  {at: F.noLaw, kind: 'stamp'}, {at: F.sold, kind: 'tick'}, {at: F.allowed, kind: 'stamp'},
  {at: F.act - 4, kind: 'page'}, {at: F.punishes, kind: 'marker'}, {at: F.inter - 4, kind: 'type'}, {at: F.inter + 14, kind: 'tick'}, {at: F.free - 6, kind: 'type'}, {at: F.free + 12, kind: 'tick'},
  {at: F.reg, kind: 'page'}, {at: F.any, kind: 'marker'}, {at: F.other, kind: 'whoosh'}, {at: TILES, kind: 'tick'}, {at: TILES + 5, kind: 'tick'}, {at: TILES + 10, kind: 'tick'}, {at: F.one, kind: 'click'}, {at: F.say, kind: 'stamp'},
  {at: F.same, kind: 'page'}, {at: F.no1, kind: 'stamp'}, {at: F.loud, kind: 'stamp'},
];

/** Slides in from the right, leaves to the left. */
const Slide: React.FC<{f: number; at: number; out?: number; children: React.ReactNode}> = ({f, at, out, children}) => {
  const a = ramp(f, at, at + 13, EASE.out);
  const b = out === undefined ? 0 : ramp(f, out, out + 12, EASE.in);
  if (a <= 0 || b >= 1) return null;
  return <g transform={`translate(${((1 - a) * 1060 - b * 1060).toFixed(1)} 0)`}>{children}</g>;
};

const Buying: React.FC<{f: number}> = ({f}) => {
  const kn = ramp(f, F.noLaw, F.noLaw + 8, EASE.out);
  const S = 74;
  const wS = faceWidth('SOLD', 'head', S), wA = faceWidth('ALLOWED', 'head', S);
  const x0 = 540 - (wS + wA + 116) / 2;
  const ks = ramp(f, F.sold - 2, F.sold + 6, EASE.out);
  return (
    <g>
      <OpenBox x={536} y={790} s={0.98} lift={ramp(f, -8, 26, EASE.out)} />
      {kn > 0.01 ? (
        <g opacity={kn} transform={`translate(0 ${((1 - kn) * 24).toFixed(1)})`}>
          <rect x={72} y={880} width={936} height={186} rx={18} fill={CLASS.grey.color} stroke={C4.ink} strokeWidth={5} />
          <T x={540} y={956} t="NO LAW AGAINST" size={62} face="head" fill={CLASS.grey.ink} rc="ce-nl0" />
          <T x={540} y={1032} t="BUYING FOUND" size={62} face="head" fill={CLASS.grey.ink} rc="ce-nl1" />
        </g>
      ) : null}
      {ks > 0.01 ? (
        <g opacity={ks} transform={`translate(0 ${((1 - ks) * 24).toFixed(1)})`}>
          <rect x={72} y={1092} width={936} height={162} rx={18} fill={C4.ink} />
          <T x={x0} y={1199} t="SOLD" size={S} face="head" anchor="start" fill="#FFFFFF" rc="ce-sold" />
          <g transform={`translate(${x0 + wS + 58} 1173) scale(${pk(f, F.neq, 9)})`}><Neq x={0} y={0} s={66} /></g>
          <T x={x0 + wS + 116} y={1199} t="ALLOWED" size={S} face="head" anchor="start" fill="#FFFFFF" rc="ce-allowed" k={ramp(f, F.allowed - 2, F.allowed + 5, EASE.out)} />
        </g>
      ) : null}
    </g>
  );
};

/** One empty search result: the word typed in, then a big 0. */
const SearchRow: React.FC<{f: number; at: number; type: number; zero: number; y: number; word: string; rc: string}> = ({f, at, type, zero, y, word, rc}) => {
  const k = ramp(f, at, at + 8, EASE.out);
  if (k <= 0.01) return null;
  const n = Math.round(ramp(f, type, type + 14, (t) => t) * word.length);
  return (
    <g opacity={k} transform={`translate(0 ${((1 - k) * 22).toFixed(1)})`}>
      <rect x={72} y={y} width={936} height={138} rx={18} fill="#FFFFFF" stroke={C4.ink} strokeWidth={5} />
      <path d={`M 800 ${y} H 990 a 18 18 0 0 1 18 18 V ${y + 120} a 18 18 0 0 1 -18 18 H 800 Z`} fill={CLASS.grey.color} stroke={C4.ink} strokeWidth={5} />
      <SearchIcon x={128} y={y + 69} s={1.15} color={C4.muted} />
      <T x={184} y={y + 90} t={`${word.slice(0, n)}`} size={62} face="head" anchor="start" maxW={580} rc={`${rc}-w`} />
      <g transform={`translate(904 ${y + 69}) scale(${pk(f, zero, 9).toFixed(3)})`}><T x={0} y={39} t="0" size={112} face="head" fill={CLASS.grey.ink} rc={`${rc}-0`} /></g>
    </g>
  );
};

const Act: React.FC<{f: number}> = ({f}) => {
  const kp = pk(f, F.hand - 2, 9);
  return (
    <g>
      <LawCard y={376} h={452} title="MOTOR VEHICLES ACT, 1988" rc="ce-act">
        <SectionNo x={104} y={536} t="SECTION 184" rc="ce-184" />
        <QuoteText f={f} x={104} y={566} w={890} size={58} lh={76} rc="ce-q184" lines={[
          [{t: '“… '}, {t: 'use of handheld', mark: [F.punishes, F.hand + 12]}],
          [{t: 'communications devices', mark: [F.hand + 12, F.dev + 12]}],
          [{t: 'while driving …”'}],
        ]} />
        {kp > 0.01 ? (
          <g transform={`translate(902 558) scale(${kp.toFixed(3)})`}>
            <circle r={86} fill="#F6D9D4" stroke={C4.ink} strokeWidth={5} />
            <clipPath id="ce-pc"><circle r={83.5} /></clipPath>
            <g clipPath="url(#ce-pc)"><PhoneInHand x={0} y={14} s={0.78} /></g>
          </g>
        ) : null}
      </LawCard>
      <Pill x={540} y={886} t="WORD SEARCH IN THE ACT" size={34} k={ramp(f, F.it, F.it + 8, EASE.out)} rc="ce-srch" />
      <SearchRow f={f} at={F.it + 4} type={F.inter - 5} zero={F.inter + 14} y={934} word="INTERCOM" rc="ce-s1" />
      <SearchRow f={f} at={F.or - 4} type={F.free - 7} zero={F.free + 12} y={1098} word="HANDS-FREE" rc="ce-s2" />
    </g>
  );
};

const LENS = {x: 84, y: 566, w: 912, h: 330};
const Reg37: React.FC<{f: number}> = ({f}) => {
  // the regulations' card stays for e4 as its title bar
  const shut = ramp(f, F.same - 4, F.same + 9, EASE.inOut);
  const kl = ramp(f, F.other - 3, F.other + 11, EASE.out) * (1 - ramp(f, F.same - 6, F.same + 4, EASE.in));
  const gone = 1 - ramp(f, F.same - 6, F.same + 3, EASE.in);
  const h = 484 - (484 - TAB_H) * shut;
  const tiles: [string, React.ReactNode][] = [
    ['PHONE', <PhoneInHand x={0} y={0} s={0.86} />],
    ['INTERCOM', <HelmetUnit x={-10} y={6} s={0.88} />],
    ['EARPHONE', <Earbud x={8} y={0} s={0.84} />],
  ];
  const kq = pk(f, F.one, 10) * gone;
  return (
    <g>
      <LawCard y={376} h={h} title="DRIVING REGULATIONS, 2017" rc="ce-reg">
        {gone > 0.01 ? (
          <g opacity={gone}>
            <SectionNo x={104} y={536} t="REGULATION 37" rc="ce-37" />
            <QuoteText f={f} x={104} y={562} w={890} size={53} lh={68} rc="ce-q37" lines={[
              [{t: '“The driver shall not use'}],
              [{t: 'any hand held mobile phone', mark: [F.any, F.phone + 16]}],
              [{t: 'or other communication'}],
              [{t: 'device.”'}],
            ]} />
          </g>
        ) : null}
      </LawCard>
      {/* the glass: the open words, enlarged out of their place in the sentence */}
      {kl > 0.01 ? (
        <g opacity={Math.min(1, kl * 2.2)} transform={`translate(${(104 + (LENS.x - 104) * kl).toFixed(1)} ${(700 + (LENS.y - 700) * kl).toFixed(1)}) scale(${(0.52 + 0.48 * kl).toFixed(4)})`}>
          <path d={`M ${LENS.w - 62} ${LENS.h - 24} l 74 92`} stroke={C4.ink} strokeWidth={54} strokeLinecap="round" />
          <path d={`M ${LENS.w - 54} ${LENS.h - 14} l 64 80`} stroke={C4.steel} strokeWidth={13} strokeLinecap="round" />
          <rect x={6} y={12} width={LENS.w} height={LENS.h} rx={44} fill="rgba(22,21,22,0.28)" />
          <rect x={0} y={0} width={LENS.w} height={LENS.h} rx={44} fill="#FFFDF6" stroke={C4.ink} strokeWidth={22} />
          <rect x={0} y={0} width={LENS.w} height={LENS.h} rx={44} fill="none" stroke={C4.steel} strokeWidth={8} />
          <QuoteText f={f} x={44} y={16} w={840} size={92} lh={96} rc="ce-lens" lines={[
            [{t: '“… '}, {t: 'or other', mark: [F.other + 4, F.other + 18], tone: C4.amber}],
            [{t: 'communication', mark: [F.other + 19, F.dev3], tone: C4.amber}],
            [{t: 'device.', mark: [F.dev3, F.dev3 + 12], tone: C4.amber}, {t: '”'}],
          ]} />
        </g>
      ) : null}
      {gone > 0.01 && f >= TILES ? (
        <g opacity={gone}>
          {tiles.map(([t, pic], i) => {
            const k = ramp(f, TILES + i * 5, TILES + i * 5 + 9, EASE.out);
            if (k <= 0.01) return null;
            const hot = i === 1 ? ramp(f, F.one - 4, F.one + 4) : 0;
            return (
              <g key={t} opacity={k} transform={`translate(${72 + i * 320} ${(926 + (1 - k) * 40).toFixed(1)})`}>
                <rect width={296} height={250} rx={18} fill="#FFFFFF" stroke={C4.ink} strokeWidth={5} />
                {hot > 0 ? <rect x={5} y={5} width={286} height={240} rx={14} fill={CLASS.amber.color} opacity={0.32 * hot} /> : null}
                <g transform="translate(148 104)">{pic}</g>
                <T x={148} y={236} t={t} size={30} rc={`ce-t${i}`} />
              </g>
            );
          })}
          {kq > 0.01 ? (
            <g transform={`translate(650 958) scale(${kq.toFixed(3)})`}>
              <circle r={48} fill={CLASS.amber.color} stroke={C4.ink} strokeWidth={6} />
              <T x={0} y={25} t="?" size={74} face="head" fill={CLASS.amber.ink} rc="ce-q" />
            </g>
          ) : null}
          <Band y={1192} h={94} t="IT DOESN'T SAY" k={ramp(f, F.say, F.say + 8, EASE.out)} bg={CLASS.amber.color} fg={CLASS.amber.ink} size={56} rc="ce-say" />
        </g>
      ) : null}
    </g>
  );
};

const RuleCard: React.FC<{f: number; at: number; hit: number; y: number; no: string; lines: Parameters<typeof QuoteText>[0]['lines']; icon: (k: number) => React.ReactNode; rc: string}> = ({f, at, hit, y, no, lines, icon, rc}) => {
  const k = ramp(f, at, at + 10, EASE.out);
  if (k <= 0.01) return null;
  const b = ramp(f, hit, hit + 8, EASE.out);
  const H = 366;
  return (
    <g opacity={k} transform={`translate(0 ${((1 - k) * 34).toFixed(1)})`}>
      <rect x={72} y={y + 7} width={936} height={H} rx={20} fill="rgba(22,21,22,0.18)" />
      <rect x={72} y={y} width={936} height={H} rx={20} fill="#FFFFFF" stroke={C4.ink} strokeWidth={5} />
      <clipPath id={`${rc}-c`}><rect x={74.5} y={y + 2.5} width={931} height={H - 5} rx={17.5} /></clipPath>
      <g clipPath={`url(#${rc}-c)`}><rect x={72} y={y} width={30} height={H * b} fill={C4.red} /></g>
      <SectionNo x={132} y={y + 88} t={no} size={54} rc={rc} />
      <QuoteText f={f} x={132} y={y + 134} w={870} size={64} lh={92} lines={lines} rc={`${rc}-q`} />
      {icon(b)}
    </g>
  );
};

export const CentralScene: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Stage roadY={1300}>
      <Header f={f} at={-10} t="THE CENTRAL LAW" size={66} y={322} rc="ce-head" />
      {f < F.act + 12 ? <Slide f={f} at={-20} out={F.act - 5}><Buying f={f} /></Slide> : null}
      <Slide f={f} at={F.act - 4} out={F.reg - 3}><Act f={f} /></Slide>
      <Slide f={f} at={F.reg - 2}><Reg37 f={f} /></Slide>
      <RuleCard f={f} at={F.same + 5} hit={F.no1} y={486} no="REGULATION 5(3)" rc="ce-53"
        lines={[[{t: '“… avoid any activity'}], [{t: 'which distracts', mark: [F.dis - 2, F.dis + 14]}, {t: ' …”'}]]} icon={(k) => <BellIcon x={912} y={582} s={1.02} k={k} />} />
      <RuleCard f={f} at={F.same + 13} hit={F.loud - 6} y={886} no="REGULATION 5(10)" rc="ce-510"
        lines={[[{t: '“… '}, {t: 'loud music', mark: [F.loud, F.loud + 14]}, {t: ' is not'}], [{t: 'played in the vehicle.”'}]]} icon={(k) => <LoudIcon x={900} y={982} s={1.02} k={k} />} />
    </Stage>
  );
};
