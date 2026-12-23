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
  HOLD,
} from '../components/props/ep09';
import {ArmPose, RiderFront, SEATED, SeatedFront} from '../components/characters/RiderFront';
import {CAPTAIN, CHAPRII, CREATOR, LATIF, PLAN, RiderLook} from '../components/characters/looks';
import type {Hold} from '../components/characters/ep09';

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
      <At x={490} y={118} k={7.4} label="cloth: hanging" ly={248}><CleaningCloth state="hanging" frame={f} /></At>
      <At x={660} y={330} k={k} label="spray bottle" ly={36}><SprayBottle shadow spray={0.45} /></At>
      <At x={850} y={300} k={k} label="tissue pack" ly={66}><TissuePack shadow /></At>
      <At x={990} y={300} k={k} label="napkin" ly={66}><Napkin shadow /></At>

      <Ground y={700} />
      <At x={150} y={700} k={k} label="tissue box"><TissueBox shadow frame={f} /></At>
      <At x={360} y={520} k={k} label="napkin: held" ly={214}><Napkin state="held" frame={f} /></At>
      <At x={500} y={700} k={k} label="water bottle"><WaterBottle shadow /></At>
      <At x={630} y={700} k={k} label="cutting chai"><CuttingChai shadow frame={f} /></At>
      <At x={750} y={700} k={k} label="bowl"><SmallBowl shadow /></At>
      <At x={940} y={672} k={k} label="parathas + butter" ly={62}><ParathaPlate shadow frame={f} /></At>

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

/** a rider at shot size, standing on the row's ground line */
const Shot: React.FC<{x: number; y: number; look: RiderLook; pose: ArmPose; f: number; hold?: Hold; flip?: boolean}> = ({x, y, look, pose, f, hold, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${SHOT})`}>
    <RiderFront look={look} frame={f} pose={pose} hold={hold} poseFlip={flip} tic={false} />
  </g>
);

const PropsOverview: React.FC<{f: number}> = ({f}) => {
  const rows = [640, 1130, 1850];
  const tops = [128, 712, 1204];
  const on = (x: number, row: number, node: React.ReactNode, dy = 0) => (
    <g transform={`translate(${x} ${rows[row] + dy}) scale(${SHOT})`}>{node}</g>
  );
  return (
    <Page title="EP09 PROPS · SHOT SIZE, WITH THE RIDERS" sub={`${SHOT} px/cm: the size of a rider in a group shot (large views on frames 1 to 3)`}>
      {rows.map((y, i) => (
        <g key={i}>
          <Ground y={y - 6} h={44} />
          <text x={24} y={tops[i] + 22} fontFamily={FONTS.post} fontWeight={700} fontSize={17} fill={INKC}>
            {['CLEANING · SERVICE · TISSUES', 'CAMERA KIT', 'LUGGAGE · CAMERA KIT IN USE'][i]}
          </text>
        </g>
      ))}
      {/* row 1 */}
      <Shot x={130} y={rows[0]} look={CHAPRII} pose="wipe" f={f} hold={{off: HOLD.spray()}} />
      {on(300, 0, <SprayBottle shadow />)}
      {on(362, 0, <CleaningCloth shadow />)}
      <Shot x={500} y={rows[0]} look={LATIF} pose="carryTray" f={f} />
      {on(650, 0, <TissueBox shadow frame={f} />)}
      {on(728, 0, <TissuePack anchor="base" shadow />)}
      {on(782, 0, <Napkin shadow />)}
      <Shot x={960} y={rows[0]} look={CHAPRII} pose="offer" f={f} flip hold={{main: HOLD.clothHanging(f)}} />
      {/* row 2 */}
      {on(170, 1, <Tripod state="open" mount={<CameraSide lens="tele" anchor="base" />} shadow />)}
      {on(310, 1, <SpareLens kind="prime" shadow />)}
      {on(400, 1, <Tripod state="half" mount={<LedPanel anchor="base" />} shadow />)}
      {on(490, 1, <SpareLens kind="zoom" shadow />)}
      {on(640, 1, <Reflector shadow />)}
      {on(870, 1, <CameraBackpack open spill shadow />)}
      {on(1010, 1, <Gimbal shadow />)}
      {/* row 3 */}
      <Shot x={120} y={rows[2]} look={PLAN} pose="armful" f={f} />
      {on(292, 2, <TailBag shadow />)}
      {on(428, 2, <RolledMat shadow />)}
      {on(548, 2, <BungeeNet state="bunched" shadow />)}
      {on(612, 2, <TieStrap shadow />)}
      {on(652, 2, <TieStrap color="#C8352B" shadow />)}
      <Shot x={770} y={rows[2]} look={CREATOR} pose="tripodCarry" f={f} />
      <Shot x={975} y={rows[2]} look={CREATOR} pose="shootLow" f={f} />
    </Page>
  );
};

const PropsSheet: React.FC = () => {
  const f = useCurrentFrame();
  const page = Math.min(3, Math.floor(f));
  if (page === 1) return <PropsLargeService f={12} />;
  if (page === 2) return <PropsLargeCamera f={12} />;
  if (page === 3) return <PropsLargeLuggage f={12} />;
  return <PropsOverview f={12} />;
};

type Cell = {look: RiderLook; pose: ArmPose; who: string; note?: string; mid: number; hold?: (f: number) => Hold; flip?: boolean; from?: ArmPose; mix?: [number, number]; clapAt?: number};

/** one pose, twice: at frame 0 and at a frame in the middle of its move */
const PoseCell: React.FC<{c: Cell; x: number; y: number; k: number; f: number; w?: number}> = ({c, x, y, k, f, w = 540}) => (
  <g>
    <rect x={x + 8} y={y - 4} width={w - 16} height={30} fill={GROUND} />
    {[0, c.mid].map((fr, i) => {
      const ff = f + fr;
      return (
        <g key={i}>
          <g transform={`translate(${x + w * (i ? 0.73 : 0.27)} ${y}) scale(${k})`}>
            <RiderFront look={c.look} frame={ff} pose={c.pose} poseFrom={c.from} poseMix={c.mix ? c.mix[i] : undefined} hold={c.hold?.(ff)} poseFlip={c.flip} tic={false} clap={c.clapAt === undefined ? undefined : {at: c.clapAt}} />
          </g>
          <text x={x + w * (i ? 0.73 : 0.27)} y={y + 42} textAnchor="middle" fontFamily={FONTS.post} fontWeight={500} fontSize={15} fill="#4A4D52">
            {`f${fr}`}
          </text>
        </g>
      );
    })}
    <text x={x + w / 2} y={y + 66} textAnchor="middle" fontFamily={FONTS.post} fontWeight={800} fontSize={21} fill={INKC}>
      {c.pose + (c.flip ? ' · poseFlip' : '')}
    </text>
    <text x={x + w / 2} y={y + 86} textAnchor="middle" fontFamily={FONTS.post} fontWeight={500} fontSize={15} fill="#4A4D52">
      {c.who + (c.note ? ' · ' + c.note : '')}
    </text>
  </g>
);

const CELLS_A: Cell[] = [
  {look: CHAPRII, who: 'R15 rider', pose: 'straighten', mid: 5, note: 'sees her'},
  {look: CHAPRII, who: 'R15 rider', pose: 'wipe', mid: 9, note: 'cloth + spray', hold: () => ({off: HOLD.spray()})},
  {look: CHAPRII, who: 'R15 rider', pose: 'offer', mid: 8, note: 'folded cloth', hold: () => ({main: HOLD.cloth()})},
  {look: CHAPRII, who: 'R15 rider', pose: 'whisper', mid: 3, note: 'to his neighbour'},
  {look: CHAPRII, who: 'R15 rider', pose: 'inspectBike', mid: 4},
  {look: CHAPRII, who: 'R15 rider', pose: 'lookBusy', mid: 2, note: 'the boyfriend calls'},
  {look: CREATOR, who: 'Creator', pose: 'shootLow', mid: 18},
  {look: CREATOR, who: 'Creator', pose: 'shootHigh', mid: 12},
];
const CELLS_B: Cell[] = [
  {look: CREATOR, who: 'Creator', pose: 'tripodCarry', mid: 7},
  {look: CREATOR, who: 'Creator', pose: 'checkScreen', mid: 4},
  {look: LATIF, who: 'Late Latif', pose: 'carryTray', mid: 6, note: 'the whole service'},
  {look: LATIF, who: 'Late Latif', pose: 'offerBoth', mid: 8, note: 'tissue box', hold: (f) => ({both: HOLD.tissueBox(f)})},
  {look: LATIF, who: 'Late Latif', pose: 'offer', mid: 8, flip: true, note: 'chai, other side', hold: (f) => ({main: HOLD.chai(f)})},
  {look: CAPTAIN, who: 'Captain', pose: 'offer', mid: 8, note: 'water bottle', hold: () => ({main: HOLD.bottle()})},
  {look: PLAN, who: 'Classic rider', pose: 'armful', mid: 8, note: 'everything he owns'},
  {look: PLAN, who: 'Classic rider', pose: 'slowClap', mid: 30, clapAt: 30, note: 'apart, then the contact frame'},
];

const PoseSheet: React.FC<{cells: Cell[]; title: string; ys: number[]}> = ({cells, title, ys}) => {
  const f = useCurrentFrame();
  return (
    <Page title={title} sub="each pose at frame 0 and at a frame inside its move">
      {cells.map((c, i) => (
        <PoseCell key={i} c={c} x={(i % 2) * 540} y={ys[Math.floor(i / 2)]} k={1.68} f={f} />
      ))}
    </Page>
  );
};

type SeatCell = {look: RiderLook; pose: ArmPose; who: string; note?: string; mid: number; clapAt?: number; onTable?: 'chai' | 'tray'};
const SEAT_CELLS: SeatCell[] = [
  {look: LATIF, who: 'Late Latif', pose: 'seatServe', mid: 20, note: 'a glass across the table'},
  {look: CHAPRII, who: 'R15 rider', pose: 'seatFreeze', mid: 20, note: 'the phone rings: nothing moves', onTable: 'chai'},
  {look: PLAN, who: 'Classic rider', pose: 'seatSlowClap', mid: 30, clapAt: 30, note: 'apart, then the contact frame', onTable: 'chai'},
  {look: PLAN, who: 'Classic rider', pose: 'seatSip', mid: 41, note: 'the glass goes to the chin bar'},
];

/** seated poses at a plain table: frame 0 and a frame inside the move */
const SeatedSheet: React.FC = () => {
  const f = useCurrentFrame();
  const k = 3.6;
  return (
    <Page title="EP09 SEATED POSES" sub="at the table: frame 0 and a frame inside the move">
      {SEAT_CELLS.map((c, i) => {
        const gy = 640 + i * 440;
        return (
          <g key={i}>
            <rect x={40} y={gy + (SEATED.tableY - SEATED.depth) * k} width={1000} height={SEATED.depth * k} fill="#8A6A45" stroke={INKC} strokeWidth={3} />
            {[0, c.mid].map((fr, j) => {
              const x = j ? 790 : 290;
              return (
                <g key={j}>
                  <g transform={`translate(${x} ${gy}) scale(${k})`}>
                    <SeatedFront look={c.look} frame={f + fr} pose={c.pose} tic={false} clap={c.clapAt === undefined ? undefined : {at: c.clapAt}} />
                    {c.onTable === 'chai' && (
                      <g transform={`translate(27 ${SEATED.tableY - 2.6})`}>
                        <CuttingChai frame={f + fr} />
                      </g>
                    )}
                  </g>
                  <text x={j ? 1010 : 70} y={gy - 212} textAnchor="middle" fontFamily={FONTS.post} fontWeight={500} fontSize={15} fill="#4A4D52">
                    {`f${fr}`}
                  </text>
                </g>
              );
            })}
            <rect x={40} y={gy + SEATED.tableY * k} width={1000} height={24} fill="#6E5234" stroke={INKC} strokeWidth={3} />
            <text x={540} y={gy - 216} textAnchor="middle" fontFamily={FONTS.post} fontWeight={800} fontSize={21} fill={INKC}>
              {c.pose}
            </text>
            <text x={540} y={gy - 194} textAnchor="middle" fontFamily={FONTS.post} fontWeight={500} fontSize={15} fill="#4A4D52">
              {c.who + (c.note ? ' · ' + c.note : '')}
            </text>
          </g>
        );
      })}
    </Page>
  );
};

/** working view: four poses a page, large. Frame n of the composition = page n. */
const ZoomSheet: React.FC = () => {
  const f = useCurrentFrame();
  const all: Cell[] = [
    ...CELLS_A,
    ...CELLS_B,
    // blends through poseFrom / poseMix (30 % and 70 % of the way in)
    {look: LATIF, who: 'Late Latif', pose: 'carryTray', from: 'idle', mix: [0.3, 0.7], mid: 0, note: 'from idle, poseMix 0.3 and 0.7'},
    {look: PLAN, who: 'Classic rider', pose: 'slowClap', from: 'crossed', mix: [0.3, 0.7], mid: 0, note: 'from crossed, poseMix 0.3 and 0.7'},
  ];
  const page = Math.min(Math.ceil(all.length / 2) - 1, Math.floor(f));
  return (
    <Page title={`EP09 POSES · CLOSE VIEW ${page + 1}`}>
      {all.slice(page * 2, page * 2 + 2).map((c, i) => (
        <PoseCell key={i} c={c} x={0} y={900 + i * 900} k={c.pose === 'shootHigh' ? 3.1 : 3.7} f={0} w={1080} />
      ))}
    </Page>
  );
};

/** Dev previews for the Episode 09 props and poses; each entry becomes composition "dev-ep09props-<id>" (1080x1920, 30 fps). */
export const previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'props', component: PropsSheet, durationInFrames: 4},
  {id: 'poses-a', component: () => <PoseSheet cells={CELLS_A} title="EP09 POSES A · R15 RIDER, CREATOR" ys={[425, 830, 1235, 1815]} />, durationInFrames: 90},
  {id: 'seated', component: SeatedSheet, durationInFrames: 90},
  {id: 'zoom', component: ZoomSheet, durationInFrames: 9},
  {id: 'poses-b', component: () => <PoseSheet cells={CELLS_B} title="EP09 POSES B · CREATOR, LATIF, CLASSIC" ys={[500, 940, 1380, 1820]} />, durationInFrames: 90},
];
