import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, POST} from '../../../brand/tokens';
import {CAPTAIN, CHAPRII, CREATOR, HUNTER, LATIF, PLAN} from '../../characters/looks';
import {RiderFront, SeatedFront} from '../../characters/RiderFront';
import {HelmetFrontV3} from '../../characters/v3';
import {HelmetSideV3} from '../../characters/v3ride/HelmetSideV3';
import {useSafeId} from '../ink';
import {MotoRider} from '../Motorcycle';
import {MotoTopDown} from '../MotoTopDown';

/** Newbie's sheets (Ep07), all live components: "dev-bikeviews-newbie", "-newbie-crew", "-newbie-seated", "-hunter-compare". */
const Card: React.FC<{x: number; y: number; w: number; h: number; label: string; ground?: number; children: React.ReactNode}> = ({x, y, w, h, label, ground, children}) => {
  const id = useSafeId();
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs><clipPath id={id}><rect width={w} height={h} rx={14} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <rect width={w} height={h} fill="#CDD0D4" />
        {ground !== undefined ? <rect y={ground} width={w} height={h - ground} fill="#B4B8BE" /> : null}
        {children}
      </g>
      <path d={`M0 ${h - 40} H${label.length * 15.6 + 34} V${h} H14 A14 14 0 0 1 0 ${h - 14} Z`} fill={POST.charcoal} />
      <text x={16} y={h - 11} fontFamily={FONTS.post} fontWeight={700} fontSize={22} letterSpacing={0.6} fill={COLORS.white}>{label}</text>
    </g>
  );
};
const Page: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg = POST.charcoal}) => (
  <AbsoluteFill style={{background: bg}}><svg width={1080} height={1920} viewBox="0 0 1080 1920">{children}</svg></AbsoluteFill>
);

const Sheet: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Page>
      <rect width={1080} height={14} fill={COLORS.red} />
      <text x={72} y={128} fontFamily={FONTS.headline} style={{fontStretch: FONTS.headlineStretch}} fontWeight={900} letterSpacing={-1.5} fontSize={82} fill={COLORS.white}>NEWBIE</text>
      <Card x={72} y={172} w={420} h={900} label="STANDING" ground={820}>
        <g transform="translate(210 846) scale(4.15)"><RiderFront look={HUNTER} frame={f} pose="idle" tic={false} /></g>
      </Card>
      <Card x={508} y={172} w={500} h={442} label="HELMET">
        <g transform="translate(136 214) scale(6.6)"><HelmetFrontV3 look={HUNTER} frame={f} /></g>
        <g transform="translate(364 214) scale(6.6)"><HelmetSideV3 look={HUNTER} frame={f} /></g>
      </Card>
      <Card x={508} y={630} w={500} h={442} label="FROM ABOVE">
        <g transform="translate(250 212) rotate(90) scale(2.14)"><MotoTopDown variant="hunter350" look={HUNTER} frame={f} /></g>
      </Card>
      <Card x={72} y={1088} w={936} h={760} label="ON THE BIKE" ground={690}>
        <g transform="translate(468 714) scale(3.95) translate(-63 0)"><MotoRider variant="hunter350" look={HUNTER} frame={f} /></g>
      </Card>
    </Page>
  );
};

const CREW = [CAPTAIN, LATIF, HUNTER, CHAPRII, CREATOR, PLAN];
const Crew: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Page bg="#CDD0D4">
      {[0, 1].map((row) => (
        <g key={row}>
          <rect y={900 + row * 940} width={1080} height={80} fill="#B4B8BE" />
          {CREW.slice(row * 3, row * 3 + 3).map((l, i) => <g key={l.id} transform={`translate(${190 + i * 350} ${930 + row * 940}) scale(4)`}><RiderFront look={l} frame={f + i * 7} pose="idle" tic={false} /></g>)}
        </g>
      ))}
    </Page>
  );
};
/** the whole crew in one row, small: is Newbie told apart at Reel size? */
const Row: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Page bg="#CDD0D4">
      {CREW.map((l, i) => <g key={l.id} transform={`translate(${100 + i * 176} 620) scale(2.3)`}><RiderFront look={l} frame={f + i * 7} pose="idle" tic={false} /></g>)}
      {CREW.map((l, i) => <g key={l.id} transform={`translate(${100 + i * 176} 900) scale(2.3)`}><MotoTopDown variant={(['ronin', 'cb350rs', 'hunter350', 'r15', 'himalayan', 'classic'] as const)[i]} look={l} frame={f} /></g>)}
    </Page>
  );
};
const Seated: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Page bg="#CDD0D4">
      <g transform="translate(300 1000) scale(4.4)"><SeatedFront look={HUNTER} frame={f} pose="idle" /></g>
      <g transform="translate(790 1000) scale(4.4)"><SeatedFront look={LATIF} frame={f} pose="idle" /></g>
      <g transform="translate(300 1860) scale(4)"><RiderFront look={HUNTER} frame={f} pose="shrug" /></g>
      <g transform="translate(790 1860) scale(4)"><RiderFront look={HUNTER} frame={f} pose="idle" headTurn={0.9} mood="happy" /></g>
    </Page>
  );
};
const Compare: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Page bg="#CDD0D4">
      {(['hunter350', 'cb350rs', 'classic'] as const).map((v, i) => (
        <g key={v}>
          <rect y={560 + i * 630} width={1080} height={40} fill="#B4B8BE" />
          <g transform={`translate(500 ${572 + i * 630}) scale(4.1) translate(-63 0)`}><MotoRider variant={v} look={null} frame={f} /></g>
        </g>
      ))}
    </Page>
  );
};

export const newbiePreviews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'newbie', component: Sheet, durationInFrames: 120},
  {id: 'newbie-crew', component: Crew, durationInFrames: 120},
  {id: 'newbie-row', component: Row, durationInFrames: 60},
  {id: 'newbie-seated', component: Seated, durationInFrames: 120},
  {id: 'hunter-compare', component: Compare, durationInFrames: 1},
];
