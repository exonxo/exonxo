import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {ensureFonts} from '../../../brand/fonts';
import {RiderFront} from '../../../components/characters/RiderFront';
import {HelmetFrontV3} from '../../../components/characters/v3/HelmetFrontV3';
import {HelmetSideV3} from '../../../components/characters/v3ride/HelmetSideV3';
import {CAPTAIN, CHAPRII} from '../../../components/characters/looks';
import {SvgDefs} from '../../../components/fx/SvgDefs';
import {MotoTopDown} from '../../../components/moto/MotoTopDown';
import {RiderRear} from '../../../components/signals/RiderRear';
import {IntercomUnit} from '../kit/Intercom';
import {CAP, CLASSIC_GUY, R15_GUY, R15_GUY_OFF} from '../kit/looks';

/** Check sheet of the intercom: frame 0 = on the helmets, frame 1 = whole riders small, from behind and from above, frame 2 = the three large units. */
ensureFonts();
const Sheet: React.FC = () => {
  const f = useCurrentFrame();
  const looks = [CAP, CLASSIC_GUY, R15_GUY, R15_GUY_OFF, CAPTAIN, CHAPRII];
  return (
    <AbsoluteFill style={{background: f === 2 ? '#3A0F0D' : '#B9C4C9'}}>
      <SvgDefs />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        {f === 0 && looks.map((l, i) => (
          <g key={i}>
            {[-0.9, 0, 0.9].map((t, j) => <g key={t} transform={`translate(${130 + j * 200} ${170 + i * 310}) scale(5.4)`}><HelmetFrontV3 look={l} frame={0} turn={t} /></g>)}
            <g transform={`translate(${800} ${170 + i * 310}) scale(6)`}><HelmetSideV3 look={l} frame={0} /></g>
          </g>
        ))}
        {f === 1 && looks.slice(0, 4).map((l, i) => (
          <g key={i}>
            <g transform={`translate(${140 + i * 260} 620) scale(3.1)`}><RiderFront look={l} frame={0} pose="idle" /></g>
            <g transform={`translate(${140 + i * 260} 1180) scale(2.6)`}><RiderRear look={l} frame={0} bike={(['ronin', 'classic', 'r15', 'r15'] as const)[i]} pose="grip" /></g>
            <g transform={`translate(${140 + i * 260} 1560) scale(2)`}><MotoTopDown variant={(['ronin', 'classic', 'r15', 'r15'] as const)[i]} look={l} frame={0} /></g>
          </g>
        ))}
        {f === 2 && ([0, 1, 2] as const).map((v) => <g key={v}><IntercomUnit variant={v} on={0} x={200 + v * 330} y={500} s={1} /><IntercomUnit variant={v} on={1} x={200 + v * 330} y={1000} s={1} /></g>)}
      </svg>
    </AbsoluteFill>
  );
};
registerRoot(() => <Composition id="Dev" component={Sheet} durationInFrames={3} fps={30} width={1080} height={1920} />);
