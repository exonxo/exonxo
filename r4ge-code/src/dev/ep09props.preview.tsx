import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FONTS} from '../brand/tokens';
import {
  BungeeNet,
  CameraBack,
  CameraBackpack,
  CameraFront,
  CameraSide,
  CleaningCloth,
  CuttingChai,
  Gimbal,
  LedPanel,
  LuggageArmful,
  Napkin,
  ParathaPlate,
  Reflector,
  RolledMat,
  ServingTray,
  SmallBowl,
  SpareLens,
  SprayBottle,
  SteelTray,
  TailBag,
  TieStrap,
  TissueBox,
  TissuePack,
  Tripod,
  WaterBottle,
} from '../components/props/ep09';

/**
 * Episode 09 check sheets: "dev-ep09props-<id>".
 *   props     frame 0 = every prop at shot size (2.9 px/cm, the size of a rider in a group shot);
 *             frames 1-3 = the same props large, one group a page
 */
const PAPER = '#CDD0D4';
const GROUND = '#B4B8BE';
const INKC = '#1F1F1F';

const Page: React.FC<{children: React.ReactNode; title: string; sub?: string}> = ({children, title, sub}) => (
  <AbsoluteFill style={{background: PAPER}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <text x={540} y={62} textAnchor="middle" fontFamily={FONTS.post} fontWeight={800} fontSize={34} fill={INKC}>
        {title}
      </text>
      {sub && (
        <text x={540} y={96} textAnchor="middle" fontFamily={FONTS.post} fontWeight={500} fontSize={19} fill="#4A4D52">
          {sub}
        </text>
      )}
      {children}
    </svg>
  </AbsoluteFill>
);

const Lab: React.FC<{x: number; y: number; t: string; size?: number}> = ({x, y, t, size = 17}) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONTS.post} fontWeight={700} fontSize={size} fill={INKC}>
    {t}
  </text>
);

/** a strip of ground with its top edge at y */
const Ground: React.FC<{y: number; h?: number}> = ({y, h = 70}) => <rect x={0} y={y} width={1080} height={h} fill={GROUND} />;

/** one prop at (x, y) with scale k px/cm and a label under it */
const At: React.FC<{x: number; y: number; k: number; label?: string; ly?: number; r?: number; children: React.ReactNode}> = ({x, y, k, label, ly = 34, r = 0, children}) => (
  <g>
    <g transform={`translate(${x} ${y}) scale(${k}) rotate(${r})`}>{children}</g>
    {label && <Lab x={x} y={y + ly} t={label} />}
  </g>
);

const SHOT = 2.9;

const PropsLargeService: React.FC<{f: number}> = ({f}) => {
  const k = 9;
  return (
    <Page title="EP09 PROPS · CLEANING, TISSUES, SERVICE" sub={`large: ${k} px/cm`}>
      <Ground y={330} />
      <At x={120} y={270} k={k} label="cloth: folded" ly={96}><CleaningCloth shadow /></At>
      <At x={310} y={282} k={k} label="cloth: wiping" ly={84}><CleaningCloth state="wiping" frame={f} /></At>
      <At x={490} y={130} k={k} label="cloth: hanging" ly={236}><CleaningCloth state="hanging" frame={f} /></At>
      <At x={660} y={330} k={k} label="spray bottle" ly={36}><SprayBottle shadow spray={0.45} /></At>
      <At x={850} y={300} k={k} label="tissue pack" ly={66}><TissuePack shadow /></At>
      <At x={990} y={300} k={k} label="napkin" ly={66}><Napkin shadow /></At>

      <Ground y={700} />
      <At x={150} y={700} k={k} label="tissue box"><TissueBox shadow frame={f} /></At>
      <At x={360} y={520} k={k} label="napkin: held" ly={214}><Napkin state="held" frame={f} /></At>
      <At x={500} y={700} k={k} label="water bottle"><WaterBottle shadow /></At>
      <At x={630} y={700} k={k} label="cutting chai"><CuttingChai shadow frame={f} /></At>
      <At x={750} y={700} k={k} label="bowl"><SmallBowl shadow /></At>
      <At x={940} y={690} k={k} label="parathas + butter" ly={44}><ParathaPlate shadow frame={f} /></At>

      <Ground y={1060} h={110} />
      <At x={290} y={1080} k={k} label="serving tray (the whole service)" ly={120}><ServingTray shadow frame={f} /></At>
      <At x={820} y={1090} k={k * 0.95} label="steel tray, empty" ly={110}><SteelTray shadow /></At>

      <Lab x={540} y={1300} t={`shot size: ${SHOT} px/cm`} size={22} />
      <Ground y={1600} h={90} />
      {([
        [70, <CleaningCloth key="a" shadow />, -8],
        [140, <CleaningCloth key="b" state="wiping" />, -6],
        [205, <SprayBottle key="c" shadow />, 0],
        [270, <TissuePack key="d" shadow anchor="base" />, 0],
        [330, <Napkin key="e" shadow />, -5],
        [405, <TissueBox key="f" shadow />, 0],
        [490, <WaterBottle key="g" shadow />, 0],
        [540, <CuttingChai key="h" shadow frame={f} />, 0],
        [590, <SmallBowl key="i" shadow />, 0],
        [665, <ParathaPlate key="j" shadow frame={f} />, 0],
        [820, <ServingTray key="k" shadow frame={f} />, 8],
        [990, <SteelTray key="l" shadow />, 8],
      ] as [number, React.ReactNode, number][]).map(([x, node, dy], i) => (
        <At key={i} x={x} y={1630 + dy} k={SHOT}>{node}</At>
      ))}
    </Page>
  );
};

const PropsLargeCamera: React.FC<{f: number}> = ({f}) => (
  <Page title="EP09 PROPS · THE CREATOR'S CAMERA KIT" sub="large: 5 to 8 px/cm">
    <At x={150} y={250} k={8} label="body + zoom" ly={84}><CameraSide lens="zoom" anchor="base" /></At>
    <At x={400} y={250} k={8} label="second body + telephoto" ly={84}><CameraSide lens="tele" anchor="base" /></At>
    <At x={800} y={200} k={8} label="front (zoom)" ly={134}><CameraFront rec /></At>
    <At x={150} y={470} k={8} label="front (telephoto)" ly={110}><CameraFront lens="tele" /></At>
    <At x={420} y={470} k={8} label="back, checking the shot" ly={110}><CameraBack /></At>
    <At x={650} y={540} k={8} label="spare: prime"><SpareLens shadow /></At>
    <At x={790} y={540} k={8} label="spare: zoom"><SpareLens kind="zoom" shadow /></At>
    <At x={950} y={540} k={8} label="LED panel"><LedPanel shadow /></At>

    <Ground y={1300} h={90} />
    <At x={190} y={1330} k={5} label="tripod: open, camera on" ly={44}><Tripod shadow mount={<CameraSide lens="tele" anchor="base" />} /></At>
    <At x={430} y={1330} k={5} label="half open" ly={44}><Tripod state="half" shadow /></At>
    <At x={570} y={1330} k={5} label="folded" ly={44}><Tripod state="folded" shadow /></At>
    <At x={840} y={1330} k={5} label="reflector disc, 80 cm" ly={44}><Reflector shadow /></At>
    <At x={690} y={900} k={7} label="gimbal" ly={40}><Gimbal shadow sway={Math.sin(f * 0.2) * 4} /></At>

    <Ground y={1700} h={130} />
    <At x={280} y={1720} k={5} label="camera backpack: open, gear spilling" ly={130}><CameraBackpack shadow /></At>
    <At x={660} y={1740} k={5} label="closed" ly={50}><CameraBackpack open={false} shadow /></At>
    <At x={900} y={1740} k={SHOT} label={`shot size ${SHOT}`} ly={50}><CameraBackpack shadow /></At>
  </Page>
);

const PropsLargeLuggage: React.FC<{f: number}> = ({f}) => {
  const k = 8;
  return (
    <Page title="EP09 PROPS · THE CLASSIC RIDER'S LUGGAGE" sub={`large: ${k} px/cm`}>
      <Ground y={420} />
      <At x={220} y={420} k={k} label="tail bag"><TailBag shadow /></At>
      <At x={740} y={420} k={k} label="rolled mat"><RolledMat shadow /></At>
      <Ground y={800} />
      <At x={170} y={700} k={k} label="bungee net: flat" ly={170}><BungeeNet shadow /></At>
      <At x={480} y={760} k={k} label="net: bunched" ly={110}><BungeeNet state="bunched" frame={f} /></At>
      <At x={700} y={770} k={k} label="strap: coiled" ly={100}><TieStrap shadow /></At>
      <At x={860} y={770} k={k} label="strap 2" ly={100}><TieStrap shadow color="#2B2D31" /></At>
      <At x={1000} y={520} k={k} label="loose" ly={350}><TieStrap state="loose" frame={f} /></At>
      <At x={300} y={1420} k={k} label="the armful" ly={40}><LuggageArmful frame={f} /></At>
      <At x={800} y={1420} k={k * 0.6} label="slipping" ly={40}><LuggageArmful frame={f} slip={0.8} /></At>
      <Ground y={1700} h={90} />
      {([
        [110, <TailBag key="a" shadow />],
        [300, <RolledMat key="b" shadow />],
        [470, <g key="c" transform="translate(0 -15)"><BungeeNet shadow /></g>],
        [600, <g key="d" transform="translate(0 -6)"><BungeeNet state="bunched" /></g>],
        [690, <g key="e" transform="translate(0 -5)"><TieStrap shadow /></g>],
        [760, <g key="f" transform="translate(0 -5)"><TieStrap shadow color="#2B2D31" /></g>],
        [930, <LuggageArmful key="g" frame={f} />],
      ] as [number, React.ReactNode][]).map(([x, node], i) => (
        <At key={i} x={x} y={1740} k={SHOT}>{node}</At>
      ))}
      <Lab x={540} y={1850} t={`shot size: ${SHOT} px/cm`} size={22} />
    </Page>
  );
};

const PropsOverview: React.FC<{f: number}> = ({f}) => (
  <Page title="EP09 PROPS · EVERYTHING AT SHOT SIZE" sub={`${SHOT} px/cm (a rider in a group shot)`}>
    <Lab x={540} y={150} t="overview page is filled in with the riders (see poses)" />
    <g opacity={0}>{f}</g>
  </Page>
);

const PropsSheet: React.FC = () => {
  const f = useCurrentFrame();
  const page = Math.min(3, Math.floor(f));
  if (page === 1) return <PropsLargeService f={12} />;
  if (page === 2) return <PropsLargeCamera f={12} />;
  if (page === 3) return <PropsLargeLuggage f={12} />;
  return <PropsOverview f={12} />;
};

/** Dev previews for the Episode 09 props and poses; each entry becomes composition "dev-ep09props-<id>" (1080x1920, 30 fps). */
export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [{id: 'props', component: PropsSheet, durationInFrames: 4}];
