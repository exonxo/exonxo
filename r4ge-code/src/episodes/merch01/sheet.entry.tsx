import React from 'react';
import {AbsoluteFill, Composition, registerRoot, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, POST} from '../../brand/tokens';
import {ensureFonts} from '../../brand/fonts';
import {CAPTAIN, CHAPRII, CLATIC, CREATOR, LATIF, PLAN, inJersey} from '../../components/characters/looks';
import {RiderFront} from '../../components/characters/RiderFront';
import {SvgDefs} from '../../components/fx/SvgDefs';
import {MotoRider, Motorcycle} from '../../components/moto';

/** Working sheet for the client: Clatic and his bike, then the crew in the club jersey (front, back). */
const H: React.FC<{x: number; y: number; s: number; children: string; fill?: string}> = ({x, y, s, children, fill = COLORS.white}) => <text x={x} y={y} fontFamily={FONTS.headline} style={{fontStretch: FONTS.headlineStretch}} fontWeight={900} fontSize={s} letterSpacing={-1} fill={fill}>{children}</text>;
const N: React.FC<{x: number; y: number; children: string; fill?: string}> = ({x, y, children, fill = '#A9AEB5'}) => <text x={x} y={y} fontFamily={FONTS.post} fontWeight={700} fontSize={24} letterSpacing={1.2} fill={fill}>{children}</text>;
const Page: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: POST.charcoal}}><svg width={1080} height={1920} viewBox="0 0 1080 1920"><SvgDefs />{children}</svg></AbsoluteFill>;
const Box: React.FC<{x: number; y: number; w: number; h: number; g?: number; id: string; children: React.ReactNode}> = ({x, y, w, h, g, id, children}) => (
  <g transform={`translate(${x} ${y})`}><defs><clipPath id={id}><rect width={w} height={h} rx={14} /></clipPath></defs><g clipPath={`url(#${id})`}><rect width={w} height={h} fill="#CDD0D4" />{g ? <rect y={g} width={w} height={h - g} fill="#B4B8BE" /> : null}{children}</g></g>
);
const Clatic: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <Page>
      <rect width={1080} height={14} fill={COLORS.red} />
      <H x={72} y={106} s={58}>CLATIC</H><N x={74} y={150}>WHITE XPULSE 200 RALLY · BLACK HELMET, BLACK VISOR</N>
      <Box id="a" x={72} y={176} w={460} h={830} g={750}><g transform="translate(230 796) scale(3.45)"><RiderFront look={CLATIC} frame={f} pose="handsOnHips" tic={false} /></g></Box>
      <Box id="b" x={548} y={176} w={460} h={830}><g transform="translate(230 920) scale(4.05)"><RiderFront look={CLATIC} frame={f} pose="idle" tic={false} facing="back" /></g></Box>
      <Box id="c" x={72} y={1022} w={936} h={826} g={740}><g transform="translate(228 764) scale(3.6)"><MotoRider variant="xpulse210" livery="rally200" look={CLATIC} frame={f} /></g></Box>
    </Page>
  );
};
const Crew: React.FC = () => {
  const f = useCurrentFrame();
  const row = [CAPTAIN, PLAN, CHAPRII].map(inJersey);
  const row2 = [LATIF, CREATOR, CAPTAIN].map(inJersey);
  return (
    <Page>
      <rect width={1080} height={14} fill={COLORS.red} />
      <H x={72} y={106} s={50}>THE JERSEY ON THE CREW</H>
      <Box id="d" x={40} y={150} w={1000} h={850}>{row.map((l, i) => <g key={i} transform={`translate(${175 + i * 325} 985) scale(4.4)`}><RiderFront look={l} frame={f} pose={i === 1 ? 'thumbsUp' : i === 2 ? 'handsOnHips' : 'idle'} tic={false} /></g>)}</Box>
      <Box id="e" x={40} y={1020} w={1000} h={850}>{row2.map((l, i) => <g key={i} transform={`translate(${175 + i * 325} 985) scale(4.4)`}><RiderFront look={l} frame={f} pose="idle" tic={false} facing="back" /></g>)}</Box>
    </Page>
  );
};
const Bike: React.FC = () => <Page><rect width={1080} height={1920} fill="#CDD0D4" /><g transform="translate(300 1100) scale(4.6)"><Motorcycle variant="xpulse210" livery="rally200" frame={0} /></g></Page>;
const Root: React.FC = () => <>{([['Clatic', Clatic], ['Crew', Crew], ['Bike', Bike]] as const).map(([id, c]) => <Composition key={id} id={id} component={c} width={1080} height={1920} fps={30} durationInFrames={120} />)}</>;
ensureFonts();
registerRoot(Root);
