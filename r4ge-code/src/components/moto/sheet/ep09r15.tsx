import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {COLORS, FONTS, POST} from '../../../brand/tokens';
import {BIKE} from '../geometry';
import {useSafeId} from '../ink';
import {MotoRider, Motorcycle} from '../Motorcycle';
import {CHAPRII} from '../../characters/looks';
import {R15_PAINT, R15CustomLivery} from '../bikes/r15CustomPaint';
import {MotoTopDown} from '../MotoTopDown';
import {BikeView} from '../views/BikeView';
import {Cockpit} from '../cockpit';
import {RiderRear} from '../../signals/RiderRear';
import {GroupRoad, chaseCam, leadCam} from '../../corner/road';
import type {ChaseSample} from '../../corner/road';
import {laneCurvature, roadPoint} from '../../corner/motion';

/**
 * Episode 9: the new rider's custom R15, design sheets (all live components).
 *   dev-ep09-r15pink          true side view, right and left flank (frame 0 = 'greypink', frame 1 = 'pink')
 *   dev-ep09-r15pink-views    the solid model: front, rear, front and rear three-quarter; and the top view (frame = scheme)
 *   dev-ep09-r15pink-detail   close-ups: front wheel, brake and fork; cockpit and headlight; engine and exhaust;
 *                             tail and rear wheel; the rider's view (frame = scheme)
 *   dev-ep09-r15pink-pair     both schemes beside the black R15 at one scale, and at phone size
 *   dev-ep09-r15pink-rig      the rear rig used for hand signals: with and without the stand-in rider (frame = scheme)
 *   dev-ep09-r15pink-road     on the road with a stand-in rider, chase camera and lead camera, both schemes, the black
 *                             R15 riding behind
 */
const S = BIKE.r15;
const NAME: Record<R15CustomLivery, string> = {greypink: 'MATT GREY, PINK WHEELS', pink: 'PINK, BLACK LOWER'};
const liveryAt = (f: number): R15CustomLivery => (f % 2 === 1 ? 'pink' : 'greypink');

const Card: React.FC<{x: number; y: number; w: number; h: number; label: string; ground?: number; bg?: string; children: React.ReactNode}> = ({x, y, w, h, label, ground, bg = '#CDD0D4', children}) => {
  const id = useSafeId();
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs><clipPath id={id}><rect width={w} height={h} rx={14} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <rect width={w} height={h} fill={bg} />
        {ground !== undefined ? <rect y={ground} width={w} height={h - ground} fill="#B4B8BE" /> : null}
        {children}
      </g>
      <path d={`M0 ${h - 40} H${label.length * 15.6 + 34} V${h} H14 A14 14 0 0 1 0 ${h - 14} Z`} fill={POST.charcoal} />
      <text x={16} y={h - 11} fontFamily={FONTS.post} fontWeight={700} fontSize={22} letterSpacing={0.6} fill={COLORS.white}>{label}</text>
    </g>
  );
};
const Page: React.FC<{title: string; sub: string; children: React.ReactNode}> = ({title, sub, children}) => (
  <AbsoluteFill style={{background: POST.charcoal}}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920">
      <rect width={1080} height={14} fill={COLORS.red} />
      <text x={72} y={104} fontFamily={FONTS.headline} style={{fontStretch: FONTS.headlineStretch}} fontWeight={900} letterSpacing={-1} fontSize={50} fill={COLORS.white}>{title}</text>
      <text x={74} y={148} fontFamily={FONTS.post} fontWeight={700} fontSize={24} letterSpacing={1.2} fill="#A9AEB5">{sub}</text>
      {children}
    </svg>
  </AbsoluteFill>
);
/** a small call-out: a dot on the bike, a leader and a label (card pixels) */
const Note: React.FC<{at: [number, number]; to: [number, number]; text: string; anchor?: 'start' | 'end'}> = ({at, to, text, anchor = 'start'}) => (
  <g>
    <path d={`M${at[0]} ${at[1]} L${to[0]} ${to[1]}`} stroke={POST.charcoal} strokeWidth={1.6} />
    <circle cx={at[0]} cy={at[1]} r={4} fill={COLORS.red} stroke={POST.charcoal} strokeWidth={1.4} />
    <text x={to[0] + (anchor === 'start' ? 6 : -6)} y={to[1] + 6} textAnchor={anchor} fontFamily={FONTS.post} fontWeight={700} fontSize={19} fill={POST.charcoal}>{text}</text>
  </g>
);

/** true side view, both flanks, bike only, stand down on the left flank */
const Side: React.FC = () => {
  const f = useCurrentFrame();
  const l = liveryAt(f);
  const K = 4.3;
  const x0 = 468 - (S.rearX - 3 + (S.length + 6) / 2) * K;
  const pt = (x: number, y: number): [number, number] => [x0 + x * K, 640 + y * K];
  return (
    <Page title="THE CUSTOM R15" sub={`${NAME[l]}  ·  TRUE SIDE VIEW`}>
      <Card x={72} y={172} w={936} h={830} label="RIGHT SIDE" ground={640}>
        <g transform={`translate(${x0} 640) scale(${K})`}><Motorcycle variant="r15" livery={l} frame={0} /></g>
        <Note at={pt(113, -64)} to={[520, 70]} text="SLASH: PINK TO BLUE" />
        <Note at={pt(74, -92.4)} to={[250, 118]} text="OUTLINED TANK PANEL" anchor="end" />
        <Note at={pt(-14, -72)} to={[40, 160]} text="OPEN AIR UNDER THE TAIL" />
        <Note at={pt(-39.4, -62)} to={[36, 740]} text="BLANK PLATE" />
        <Note at={pt(-4, -41)} to={[300, 740]} text="STUBBY SILENCER" />
        <Note at={pt(126, -17)} to={[640, 740]} text="TEN SPOKES, PETAL DISC" />
      </Card>
      <Card x={72} y={1018} w={936} h={830} label="LEFT SIDE, STAND DOWN" ground={640}>
        <g transform={`translate(${936 - x0} 640) scale(${-K} ${K})`}><Motorcycle variant="r15" livery={l} frame={0} side="left" stand /></g>
      </Card>
    </Page>
  );
};

/** both schemes next to the black R15, one scale; then the same three at phone size */
const Pair: React.FC = () => {
  const f = useCurrentFrame();
  const K = 2.05;
  const at = (cx: number) => cx - (S.rearX + S.length / 2) * K;
  const rows: {l?: R15CustomLivery; label: string}[] = [{label: 'THE BLACK R15 (UNCHANGED)'}, {l: 'greypink', label: 'A  ' + NAME.greypink}, {l: 'pink', label: 'B  ' + NAME.pink}];
  return (
    <Page title="WHICH PAINT?" sub="SAME BIKE, SAME SCALE, STAND-IN RIDER">
      {rows.map((r, i) => (
        <Card key={i} x={72} y={172 + i * 396} w={936} h={380} label={r.label} ground={318}>
          <g transform={`translate(${at(250)} 322) scale(${K})`}><Motorcycle variant="r15" livery={r.l} frame={f} /></g>
          <g transform={`translate(${at(700)} 322) scale(${K})`}><MotoRider variant="r15" livery={r.l} look={CHAPRII} frame={f} /></g>
          {r.l ? (
            <g transform="translate(404 40)">
              {[R15_PAINT[r.l].body, R15_PAINT[r.l].bodySh, R15_PAINT[r.l].belly, R15_PAINT[r.l].rim, ...R15_PAINT[r.l].slash].map((c, k) => (
                <rect key={k} x={k * 30} width={26} height={26} rx={5} fill={c} stroke={POST.charcoal} strokeWidth={1.5} />
              ))}
            </g>
          ) : null}
        </Card>
      ))}
      {/* phone size: the two-shot, the new bike beside the black one */}
      <Card x={72} y={1360} w={936} h={488} label="AT PHONE SIZE, BESIDE THE BLACK R15" ground={200}>
        {(['greypink', 'pink'] as const).map((l, i) => (
          <g key={l}>
            <g transform={`translate(${30 + i * 468 - S.rearX * 1.02} ${200 + (i - i)}) scale(1.02)`}><Motorcycle variant="r15" frame={f} /></g>
            <g transform={`translate(${250 + i * 468 - S.rearX * 1.02} 200) scale(1.02)`}><Motorcycle variant="r15" livery={l} frame={f} /></g>
            <text x={234 + i * 468} y={262} textAnchor="middle" fontFamily={FONTS.post} fontWeight={700} fontSize={20} fill={POST.charcoal}>{i === 0 ? 'A' : 'B'}</text>
          </g>
        ))}
        <rect y={280} width={936} height={208} fill="#3B5066" />
        <rect y={410} width={936} height={78} fill="#4A4C50" />
        {(['greypink', 'pink'] as const).map((l, i) => (
          <g key={l}>
            <g transform={`translate(${30 + i * 468 - S.rearX * 1.02} 430) scale(1.02)`}><Motorcycle variant="r15" frame={f} /></g>
            <g transform={`translate(${250 + i * 468 - S.rearX * 1.02} 430) scale(1.02)`}><Motorcycle variant="r15" livery={l} frame={f} /></g>
          </g>
        ))}
      </Card>
    </Page>
  );
};

/** the solid model from four sides, and the top view */
const Views: React.FC = () => {
  const l = liveryAt(useCurrentFrame());
  return (
    <Page title="EVERY ANGLE" sub={`${NAME[l]}  ·  ONE SOLID MODEL, AND THE TOP VIEW`}>
      <Card x={72} y={172} w={300} h={560} label="FRONT" ground={506}>
        <g transform="translate(150 506) scale(3.9)"><BikeView variant="r15" livery={l} view="front" /></g>
      </Card>
      <Card x={388} y={172} w={300} h={560} label="REAR" ground={506}>
        <g transform="translate(150 506) scale(3.9)"><BikeView variant="r15" livery={l} view="rear" brakeLight /></g>
      </Card>
      <Card x={704} y={172} w={304} h={560} label="TOP">
        <g transform="translate(152 262) scale(2.45)"><MotoTopDown variant="r15" livery={l} look={null} frame={0} headlight={false} /></g>
      </Card>
      <Card x={72} y={748} w={936} h={542} label="FRONT THREE-QUARTER" ground={470}>
        <g transform="translate(468 470) scale(4.1)"><BikeView variant="r15" livery={l} view="front34" /></g>
      </Card>
      <Card x={72} y={1306} w={936} h={542} label="REAR THREE-QUARTER" ground={470}>
        <g transform="translate(468 470) scale(4.1)"><BikeView variant="r15" livery={l} view="rear34" brakeLight /></g>
      </Card>
    </Page>
  );
};

/** close-ups of the side view (card clips the rest of the bike away), and the rider's view */
const Detail: React.FC = () => {
  const l = liveryAt(useCurrentFrame());
  /** side view placed so that bike point (cx, cy) cm lands on card pixel (px, py) at k px per cm */
  const zoom = (cx: number, cy: number, px: number, py: number, k: number, left = false) => (
    <g transform={left ? `translate(${px + cx * k} ${py - cy * k}) scale(${-k} ${k})` : `translate(${px - cx * k} ${py - cy * k}) scale(${k})`}>
      <Motorcycle variant="r15" livery={l} frame={0} side={left ? 'left' : 'right'} headlight={false} />
    </g>
  );
  return (
    <Page title="CLOSE-UPS" sub={`${NAME[l]}  ·  THE PARTS THAT MAKE IT AN R15`}>
      <Card x={72} y={172} w={456} h={600} label="FRONT WHEEL, BRAKE, FORK" ground={556}>{zoom(132, -34, 240, 300, 7.3)}</Card>
      <Card x={552} y={172} w={456} h={600} label="COCKPIT, HEADLIGHT">{zoom(120, -88, 222, 280, 7.6)}</Card>
      <Card x={72} y={788} w={936} h={480} label="ENGINE, EXHAUST, REAR-SET" ground={452}>{zoom(52, -34, 468, 200, 9.4)}</Card>
      <Card x={72} y={1284} w={456} h={564} label="TAIL, REAR WHEEL" ground={520}>{zoom(-4, -52, 228, 250, 5.2)}</Card>
      <Card x={552} y={1284} w={456} h={564} label="FROM THE SADDLE" bg="#8C9097">
        <rect width={456} height={250} fill="#B9D3E8" />
        <g transform="translate(-34 -448) scale(0.485)"><Cockpit bike="r15" livery={l} frame={0} dist={0} speed={60} /></g>
      </Card>
    </Page>
  );
};

/** the rear rig (signals/RiderRear) carrying the paint */
const Rig: React.FC = () => {
  const l = liveryAt(useCurrentFrame());
  return (
    <Page title="FROM BEHIND" sub={`${NAME[l]}  ·  THE HAND-SIGNAL RIG, STAND-IN RIDER`}>
      <Card x={72} y={172} w={456} h={830} label="RIDING" ground={700}>
        <g transform="translate(228 700) scale(3.1)"><RiderRear frame={0} pose="grip" look={CHAPRII} bike="r15" bikeLivery={l} /></g>
      </Card>
      <Card x={552} y={172} w={456} h={830} label="STRAIGHT BEHIND, BRAKING" ground={700}>
        <g transform="translate(228 700) scale(3.1)"><RiderRear frame={0} pose="stopFist" look={CHAPRII} bike="r15" bikeLivery={l} view="rear" brake /></g>
      </Card>
      <Card x={72} y={1018} w={456} h={830} label="NO RIDER" ground={700}>
        <g transform="translate(228 700) scale(3.1)"><RiderRear frame={0} pose="grip" look={CHAPRII} bike="r15" bikeLivery={l} rider={false} /></g>
      </Card>
      <Card x={552} y={1018} w={456} h={830} label="NO RIDER, BRAKE LIGHT" ground={700}>
        <g transform="translate(228 700) scale(3.1)"><RiderRear frame={0} pose="grip" look={CHAPRII} bike="r15" bikeLivery={l} view="rear" rider={false} brake /></g>
      </Card>
    </Page>
  );
};

/** on the road: a stand-in rider on the custom R15, the black R15 behind; chase camera and lead camera */
const sampleAt = (s: number, off = 0): ChaseSample => {
  const q = roadPoint(s, off), v = 40 / 3.6, k = laneCurvature(s), spin = ((s / 0.32) * 180) / Math.PI;
  return {...q, lean: (Math.atan((v * v * k) / 9.81) * 180) / Math.PI, headYaw: (k / 0.025) * 18, bar: k * 80, stiff: 0.1, press: 0, spinFront: spin, spinRear: spin, speedKmh: 40};
};
const Road: React.FC = () => {
  const S0 = 24;
  const shots = (['greypink', 'pink'] as const).flatMap((l) => [
    {l, name: 'CHASE CAMERA', cam: chaseCam(S0, {back: 4.4, side: 1.3, height: 1.4, aimAhead: 5, aimHeight: 0.8}), riders: [{who: 'CHAPRII' as const, sample: {...sampleAt(S0), brakeLight: true}, livery: l}, {who: 'CHAPRII' as const, sample: sampleAt(S0 + 7, 0.9)}]},
    {l, name: 'LEAD CAMERA', cam: leadCam(S0, {ahead: 4.6, side: 1.4, height: 1.2, aimBack: 3, aimHeight: 0.8}), riders: [{who: 'CHAPRII' as const, sample: sampleAt(S0), livery: l}, {who: 'CHAPRII' as const, sample: sampleAt(S0 - 7, 0.9)}]},
  ]);
  return (
    <AbsoluteFill style={{background: POST.charcoal}}>
      {shots.map((sh, i) => (
        <div key={i} style={{position: 'absolute', left: (i % 2) * 540, top: Math.floor(i / 2) * 960, width: 1080, height: 1920, transform: 'scale(0.5)', transformOrigin: '0 0', overflow: 'hidden'}}>
          <GroupRoad cam={sh.cam} riders={sh.riders} />
        </div>
      ))}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <path d="M540 0 V1920 M0 960 H1080" stroke={POST.charcoal} strokeWidth={6} />
        {shots.map((sh, i) => (
          <g key={i} transform={`translate(${(i % 2) * 540} ${Math.floor(i / 2) * 960})`}>
            <rect x={0} y={0} width={540} height={46} fill={POST.charcoal} opacity={0.9} />
            <text x={16} y={31} fontFamily={FONTS.post} fontWeight={700} fontSize={21} letterSpacing={0.6} fill={COLORS.white}>{`${sh.l === 'greypink' ? 'A' : 'B'}  ${sh.name}`}</text>
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const ep09R15Previews: {id: string; component: React.FC; durationInFrames: number}[] = [
  {id: 'r15pink', component: Side, durationInFrames: 2},
  {id: 'r15pink-views', component: Views, durationInFrames: 2},
  {id: 'r15pink-detail', component: Detail, durationInFrames: 2},
  {id: 'r15pink-pair', component: Pair, durationInFrames: 1},
  {id: 'r15pink-rig', component: Rig, durationInFrames: 2},
  {id: 'r15pink-road', component: Road, durationInFrames: 1},
];
