import React from 'react';
import {AbsoluteFill, Img, getStaticFiles, staticFile, useCurrentFrame} from 'remotion';
import {lookAt} from '../../../components/corner/road/cameras';
import {END_CARD, JOIN, RIDE} from '../constants';
import {gold} from '../kit/light';
import {spinOf, type Sample, type Who} from '../kit/rider';
import {Txt, fit, widthOf} from '../kit/type';
import {Rays, Set3, sunAt} from '../kit/world';
import {SCENES} from '../timeline';

/**
 * Two still cards over one picture: the sunrise road and both groups riding out on it. The name of the ride stands on
 * both at the same place and is the largest thing; below it first the client's credits and tagline, then, after a hard
 * cut, how to join and until when. Everything lies inside the 3:4 crop of the profile grid (y 240 to 1680).
 */
const RED = '#FF3B2A', AMBER = '#FFBE32', V = 13.9 / 30;
const PARTNER_LOGO = 'nyr27-local/viikaara-logo.png';
/** the partner's own PNG (kept out of the public repository); plain type when the file is not there */
const hasPartner = () => getStaticFiles().some((x) => x.name === PARTNER_LOGO);

const TWO: [Who, number, number][] = [['CAPTAIN', -2.75, 0], ['V1', -1.0, -5.2], ['CHAPRII', -2.7, -10.4], ['V2', -1.05, -15.6], ['PLAN', -2.75, -20.8], ['V3', -1.0, -26]];
/** `far` = the group small on the road (the cards); otherwise large, for the cover */
export const Dawn: React.FC<{f: number; far?: boolean}> = ({f, far = true}) => {
  const y = V * f, sun = {bearing: -7, elev: (far ? 1.05 : 3.6) + f * 0.002}, cam = far ? lookAt({x: -0.6, y: y - 52}, 3.3, {x: -0.9, y: y + 14, z: -4.9}, 1560, 0) : lookAt({x: -0.6, y: y - 34.6}, 2.7, {x: -0.6, y: y + 14, z: 2.2}, 1560, 0), [sx, sy] = sunAt(cam, sun);
  const riders = TWO.map(([w, x, y0], i): [Who, Sample] => { const s = y0 + y; return [w, {x: x + Math.sin(f / 21 + i * 2.1) * 0.05, y: s, heading: 0, speedKmh: 50, spinFront: spinOf(s), spinRear: spinOf(s), bob: Math.sin(f / 3.1 + i * 1.7) * 0.5, lean: Math.sin(f / 21 + i * 2.1) * -0.8}]; });
  return (
    <Set3 cam={cam} mood="gold" f={f} light={gold(sun.bearing, {shade: 1, elev: 16, ro: 1})} sun={sun} riders={riders} power={0.4} mist={[{depth: 90, y: 1000, h: 80, o: 1, v: 0.6}, {depth: 26, y: 1050, h: 60, o: 0.4, v: -1.4}]}>
      <Rays x={sx} y={sy} f={f + 70} k={0.4} from={194} to={346} n={11} />
      <linearGradient id="nyTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A1433" stopOpacity={0.97} /><stop offset={far ? 0.2 : 0.24} stopColor="#14214A" stopOpacity={0.93} /><stop offset={far ? 0.31 : 0.345} stopColor="#33285A" stopOpacity={0.8} /><stop offset={far ? 0.358 : 0.42} stopColor="#7A3E58" stopOpacity={0} /></linearGradient>
      <rect width={1080} height={1920} fill="url(#nyTop)" />
    </Set3>
  );
};
/** NEW YEAR RIDE 2027, at the same place on both cards and on the cover */
export const Title: React.FC<{y?: number}> = ({y = 412}) => (
  <g><Txt x={540} y={y} t={RIDE.title[0]} size={210} maxW={930} rc="title-1" /><Txt x={540} y={y + 172} t={RIDE.title[1]} size={210} maxW={930} fill={RED} rc="title-2" /></g>
);
const Panel: React.FC<{y: number; h: number}> = ({y, h}) => <rect x={60} y={y} width={960} height={h} rx={34} fill="#0A1022" opacity={0.9} />;
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{children}</svg>;

export const End: React.FC = () => {
  const f = useCurrentFrame(), Y = 1000, logo = hasPartner();
  return (
    <AbsoluteFill>
      <Dawn f={f} />
      <Svg>
        <Title />
        <Panel y={Y} h={486} />
        <Txt x={300} y={Y + 84} t={END_CARD.host[0]} size={42} face="post" fill="#C9D4EA" rc="host" />
        <Txt x={750} y={Y + 84} t={END_CARD.partner[0]} size={42} face="post" fill="#C9D4EA" rc="partner" />
        {logo ? null : <Txt x={750} y={Y + 210} t={END_CARD.partner[1]} size={64} maxW={430} rc="partner-name" />}
        <path d={`M506 ${Y + 52}V${Y + 296}M100 ${Y + 334}H980`} stroke="#3A4A70" strokeWidth={4} />
        <Txt x={540} y={Y + 400} t={END_CARD.tagline.slice(0, 2).join(' ')} size={50} face="post" maxW={880} rc="tag-1" />
        <Txt x={540} y={Y + 460} t={END_CARD.tagline[2]} size={50} face="post" fill={AMBER} maxW={880} rc="tag-2" />
      </Svg>
      <Img src={staticFile('brand/r4ge-logo-white.png')} style={{position: 'absolute', left: 135, top: Y + 142, width: 330}} />
      {logo ? <Img src={staticFile(PARTNER_LOGO)} style={{position: 'absolute', left: 750 - 98, top: Y + 106, height: 200}} /> : null}
    </AbsoluteFill>
  );
};

export const Join: React.FC = () => {
  const f = useCurrentFrame() + SCENES.end.dur, Y = 924;
  const Step: React.FC<{n: number; y: number}> = ({n, y}) => (
    <g><circle cx={150} cy={y - 22} r={37} fill={AMBER} /><Txt x={150} y={y - 2} t={String(n)} size={56} fill="#0A1022" rc={`n${n}`} /><Txt x={214} y={y} t={JOIN.steps[n - 1]} size={62} face="label" anchor="start" maxW={760} rc={`step-${n}`} /></g>
  );
  const [a, b] = JOIN.deadline, s1 = 52, s2 = fit(b, 'head', 800, 92);
  return (
    <AbsoluteFill>
      <Dawn f={f} />
      <Svg>
        <Title />
        <Panel y={Y} h={576} />
        <Txt x={540} y={Y + 104} t={JOIN.where} size={98} maxW={860} rc="where" />
        <Step n={1} y={Y + 204} /><Step n={2} y={Y + 300} />
        <rect x={90} y={Y + 350} width={900} height={200} rx={24} fill={RED} />
        <Txt x={540} y={Y + 418} t={a} size={s1} face="label" rc="deadline-1" />
        <Txt x={540} y={Y + 518} t={b} size={s2} rc="deadline-2" />
      </Svg>
    </AbsoluteFill>
  );
};
void widthOf;
