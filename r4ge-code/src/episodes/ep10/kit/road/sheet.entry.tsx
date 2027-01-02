import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {ensureFonts} from '../../../../brand/fonts';
import {SvgDefs} from '../../../../components/fx/SvgDefs';
import {HUNTER, PLAN} from '../../../../components/characters/looks';
import {RiderFront} from '../../../../components/characters';
import {RiderRear} from '../../../../components/signals';
import {MotoTopDown} from '../../../../components/moto';
import {Dhaba} from '../../../../components/env/Dhaba';
import {RestArea} from '../../../../components/env/RestArea';
import {KolkataMeetPoint} from '../../../../components/env/KolkataMeetPoint';
import {Viewpoint} from '../../../../components/env/Viewpoint';
import {ScenicStop} from '../../../../components/env/ScenicStop';
import {HighwaySide} from '../../../../components/env/HighwaySide';
import {TopDownRoad} from '../../../../components/env/TopDownRoad';
import {ExpresswayChase} from '../../../../components/env/ExpresswayChase';
import {LoadedHunter} from '../luggage';

/** Reference sheet for the road kit (not part of the episode): ENTRY=src/episodes/ep10/kit/road/sheet.entry.tsx ... Dev a:0 b:1 ... */
ensureFonts();
const Grid: React.FC = () => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}>
    {[260, 1290, 1340, 1500, 1680].map((y) => <path key={y} d={`M0 ${y} H1080`} stroke="#FF00FF" strokeWidth={2} strokeDasharray="12 10" />)}
    {[72, 1008].map((x) => <path key={x} d={`M${x} 0 V1920`} stroke="#FF00FF" strokeWidth={2} strokeDasharray="12 10" />)}
  </svg>
);
const Dev: React.FC = () => {
  const f = useCurrentFrame();
  const sheets: React.ReactNode[] = [
    <AbsoluteFill style={{background: '#C9CDD3'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <g transform="translate(300 900) scale(4)"><RiderRear frame={0} pose="grip" look={HUNTER} bike="hunter350" view="rear" patch={false} /></g>
        <g transform="translate(800 900) scale(4)"><RiderRear frame={0} pose="grip" look={HUNTER} bike="hunter350" view="rear34" patch={false} brake headTurn={0.8} /></g>
        <g transform="translate(250 1350) scale(2.4)"><MotoTopDown variant="hunter350" look={HUNTER} frame={0} indicator="right" /></g>
        <g transform="translate(480 1750) scale(3)"><LoadedHunter look={HUNTER} frame={0} speed={50} /></g>
        <g transform="translate(180 1750) scale(2.4)"><RiderFront look={HUNTER} frame={0} pose="phone" /></g>
        <g transform="translate(960 1750) scale(2.4)"><RiderFront look={PLAN} frame={0} pose="phone" /></g>
      </svg>
    </AbsoluteFill>,
    <Dhaba frame={0} />,
    <RestArea frame={0} />,
    <KolkataMeetPoint frame={0} time="dawn" />,
    <KolkataMeetPoint frame={0} time="sunrise" />,
    <Viewpoint frame={0} />,
    <ScenicStop frame={0} />,
    <HighwaySide frame={0} scroll={0} time="golden" noMilestones noLaneLine dhabaSign={false} />,
    <HighwaySide frame={0} scroll={0} condition="village" />,
    <TopDownRoad frame={0} scroll={0} />,
    <ExpresswayChase frame={0} />,
    <Dhaba frame={0} variant="regroup" />,
  ];
  return <AbsoluteFill><SvgDefs />{sheets[Math.min(f, sheets.length - 1)]}<Grid /></AbsoluteFill>;
};
registerRoot(() => <Composition id="Dev" component={Dev} durationInFrames={30} fps={30} width={1080} height={1920} />);
