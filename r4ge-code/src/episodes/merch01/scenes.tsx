import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {POST} from '../../brand/tokens';
import {KolkataMeetPoint, MEETPOINT} from '../../components/env/KolkataMeetPoint';
import {MotoRider} from '../../components/moto';
import {CLATIC} from '../../components/characters/looks';
import {EASE, ramp, shake} from '../../lib/anim';
import {Cam, Place} from '../ep01/scenes/common';
import {Focus, mix} from '../ep08/scenes/common';
import {Txt} from '../nyr27/kit/type';
import {Carton, Man, NamePlate, Stage, type RF, type Who} from './kit';
import {HIT, SCENES, wordAt} from './timeline';

const sc = MEETPOINT.scaleAt;
const NAMED = wordAt('m1_c01_clatic', 1);
const Overlay: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>{children}</svg>;

/** Clatic's bike with the carton strapped to the rack */
const Delivery: React.FC<{f: number; x: number; y: number; speed: number; load?: boolean; rider?: boolean}> = ({f, x, y, speed, load = true, rider = true}) => (
  <Place x={x} y={y} s={sc(y)}>
    <MotoRider variant="xpulse210" livery="rally200" look={rider ? CLATIC : null} frame={f} speed={speed} headlight={rider} />
    {load && <g transform={`translate(-15 ${-94 + Math.sin(f * 0.9) * 0.4 * Math.min(1, speed)})`}><Carton w={46} h={36} strap label={false} /></g>}
  </Place>
);

/* ---------------------------------------------------------------- 1. He rolls in */
export const Arrive: React.FC = () => {
  const f = useCurrentFrame(), stop = 58, u = Math.min(1, f / stop), x = mix(-560, 250, 1 - (1 - u) * (1 - u)), v = 1.6 * (1 - u);
  const look = mix(-0.95, 0.1, ramp(f, 6, stop)), crew: [Who, number, RF['pose']][] = [['CREATOR', 180, 'idle'], ['LATIF', 370, 'shrug'], ['CAPTAIN', 560, 'handsOnHips'], ['PLAN', 760, 'crossed'], ['CHAPRII', 945, 'idle']];
  const k = ramp(f, 62, 118, EASE.inOut);
  return (
    <AbsoluteFill>
      <Focus s={mix(1.12, 1.3, k)} px={mix(560, 470, k)} py={1330} cy={1200}>
        <KolkataMeetPoint frame={f} light={0.75} noTaxi>
          {crew.map(([w, cx, pose], i) => <Man key={w} who={w} f={f + i * 9} x={cx} y={1376} s={sc(1376)} pose={w === 'LATIF' ? (f < 34 ? 'shrug' : 'idle') : w === 'CAPTAIN' && f > 40 && f < 100 ? 'point' : pose}
            more={{headTurn: w === 'CAPTAIN' && f > 40 ? -0.5 : look, poseFlip: w === 'CAPTAIN', emote: w === 'LATIF' ? {kind: 'question', at: 7, dur: 26} : w === 'CHAPRII' ? {kind: 'exclaim', at: NAMED + 28, dur: 26} : undefined}} />)}
          <Delivery f={f} x={x} y={1530} speed={v} />
        </KolkataMeetPoint>
      </Focus>
      <Overlay>{f < NAMED ? <NamePlate f={f + 8} at={0} t="R4GE JERSEY" u="OFFICIAL RELEASE" /> : <NamePlate f={f} at={NAMED} />}</Overlay>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 2. They rush the box; 3. the lid */
const BOX = {x: 540, y: 1560, w: 250, h: 200};
const SPOT: Record<Exclude<Who, 'CLATIC'>, [number, number]> = {LATIF: [285, 1430], CAPTAIN: [395, 1462], CREATOR: [800, 1430], PLAN: [690, 1462], CHAPRII: [540, 1486]};
const Huddle: React.FC<{f: number; g: number; open: number}> = ({f, g, open}) => {
  const run = (i: number) => ramp(g, i * 2, 11 + i * 2, EASE.out), glow = ramp(open, 0.2, 1);
  const hop = (n: number) => { const t = g - wordAt('m1_r01_mine', n); return t >= 0 && t < 10 ? Math.sin((t / 10) * Math.PI) * 26 : 0; };
  return (
    <KolkataMeetPoint frame={f} light={0.75} noTaxi>
      <Delivery f={f} x={250} y={1350} speed={0} load={false} rider={false} />
      <Man who="CLATIC" f={f} x={540} y={1380} s={sc(1380) * 1.08} pose="crossed" more={{headPitch: 0.15}} />
      {(['LATIF', 'CREATOR', 'CAPTAIN', 'PLAN', 'CHAPRII'] as const).map((w, i) => {
        const [tx, ty] = SPOT[w], side = tx < 540 ? -1 : 1, k = run(i), s = sc(ty), up = w === 'CHAPRII' ? hop(0) + hop(1) + hop(2) : 0;
        const inX = (BOX.x - tx) / s, r = (d: number, z: number) => ({to: [inX * 0.72 + d, z] as [number, number], k: k * (open > 0 ? 1 - 0.35 * glow : 1), hand: 'open' as const});
        const art = glow > 0 ? <g opacity={glow}><ellipse cx={0} cy={7} rx={24} ry={11} fill="#FFC94A" opacity={0.55} /><ellipse cx={0} cy={7} rx={22} ry={5.5} fill="#FFF3C4" opacity={0.8} /></g> : undefined;
        return <Man key={w} who={w} f={f + i * 7} x={mix(tx + side * 420, tx, w === 'CHAPRII' ? 1 : k)} y={mix(ty - (w === 'CHAPRII' ? 60 : 0), ty, k) - up} s={s}
          more={{headPitch: 0.55, headTurn: -side * (w === 'CHAPRII' ? 0 : 0.6), sway: {lean: w === 'CHAPRII' ? 0 : -side * 6 * k, crouch: 4 * k}, visorArt: art, reach: w === 'CHAPRII' ? {a: r(-24, -52), b: r(24, -52)} : side < 0 ? {b: r(-6, -78)} : {a: r(6, -78)}}} />;
      })}
      {glow > 0 && <g opacity={glow * (0.86 + 0.08 * Math.sin(f / 3))}>
        <defs><linearGradient id="m1gl" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FFF3BE" stopOpacity={0.95} /><stop offset="0.5" stopColor="#FFD35A" stopOpacity={0.4} /><stop offset="1" stopColor="#FFD35A" stopOpacity={0} /></linearGradient></defs>
        <path d={`M ${BOX.x - 100} ${BOX.y - BOX.h} L ${BOX.x - 330} ${BOX.y - 620} H ${BOX.x + 330} L ${BOX.x + 100} ${BOX.y - BOX.h} Z`} fill="url(#m1gl)" />
      </g>}
      <ellipse cx={BOX.x} cy={BOX.y} rx={150} ry={14} fill="#000" opacity={0.28} />
      <g transform={`translate(${BOX.x + (open > 0 ? 0 : Math.sin(g * 1.9) * 3 * ramp(g, 10, 16))} ${BOX.y})`}><Carton w={BOX.w} h={BOX.h} open={open} /></g>
    </KolkataMeetPoint>
  );
};
export const Box: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill><Focus s={mix(1.5, 1.62, ramp(f, 0, 84))} px={540} py={1330} cy={1235}><Huddle f={f + 126} g={f} open={0} /></Focus><Overlay><NamePlate f={99} at={0} y={226} /></Overlay></AbsoluteFill>;
};
export const Open: React.FC = () => {
  const f = useCurrentFrame(), open = ramp(f, HIT.lid, HIT.lid + 9, EASE.out);
  return <AbsoluteFill><Focus s={mix(1.72, 1.95, ramp(f, 0, 60, EASE.inOut))} px={540} py={1320} cy={1120}><Huddle f={f + 210} g={f + 84} open={open} /></Focus>
    <AbsoluteFill style={{background: '#FFF6D8', opacity: ramp(f, 54, 60, EASE.in)}} /></AbsoluteFill>;
};

/* ---------------------------------------------------------------- 4. The drop */
const ROW: [Exclude<Who, 'CLATIC'>, number, RF['pose']][] = [['LATIF', 118, 'crossed'], ['PLAN', 962, 'crossed'], ['CAPTAIN', 325, 'handsOnHips'], ['CREATOR', 755, 'thumbsUp'], ['CHAPRII', 540, 'handsOnHips']];
/** Clatic on the podium, the crew in the jersey in front of him */
const Podium: React.FC<{f: number; turned?: (i: number) => number}> = ({f, turned}) => (
  <g>
    <rect x={330} y={1310} width={420} height={352} fill={POST.ink} /><rect x={330} y={1310} width={420} height={16} fill="#3A3A3A" />
    <Man who="CLATIC" f={f} x={540} y={1322} s={3.75} pose="crossed" more={{headTurn: Math.sin(f / 30) * 0.25}} />
    {ROW.map(([w, x, pose], i) => <Man key={w} who={w} jersey f={f + i * 8} x={x} y={1700 - Math.abs(Math.sin((f / 15) * Math.PI)) * 9} s={3.45} pose={pose === 'crossed' ? 'idle' : pose} turn180={turned?.(i) ?? 0}
      more={turned && turned(i) >= 0.5 ? {} : pose === 'crossed' ? {reach: {a: {to: [-31, -84], k: 1, hand: 'fist'}, b: {to: [31, -84], k: 1, hand: 'fist'}}} : {}} />)}
  </g>
);
export const Drop: React.FC = () => {
  const f = useCurrentFrame(), sh = shake(f, 0, 18, 5), sh2 = shake(f, 30, 16, 5);
  // three cuts on the beat, then the whole picture
  const single = (w: Who, pose: RF['pose'], l: number) => <Stage f={f} dark><Man who={w} jersey f={f} x={540} y={w === 'CHAPRII' ? 2130 : 2230} s={(w === 'CHAPRII' ? 10.4 : 9.6) * (1 + l * 0.004)} pose={pose} /></Stage>;
  if (f < 15) return <Cam {...sh}>{single('CAPTAIN', 'handsOnHips', f)}</Cam>;
  if (f < 30) return single('CHAPRII', 'thumbsUp', f - 15);
  const k = ramp(f, 30, 37, EASE.out);
  return (
    <Cam {...sh2} s={mix(1.08, 1.0, k)}><Stage f={f}>
      <Podium f={f} />
      <g transform={`translate(0 ${mix(-60, 0, k)})`} opacity={k}><Txt x={540} y={298} t="R4GE JERSEY." size={150} maxW={940} rc="m1-t1" /></g>
      {f >= 45 && <g transform={`translate(0 ${mix(-40, 0, ramp(f, 45, 51, EASE.out))})`}><rect x={130} y={328} width={820} height={118} rx={18} fill={POST.ink} /><Txt x={540} y={414} t="MADE BY CLATIC." size={86} maxW={750} rc="m1-t2" /></g>}
    </Stage></Cam>
  );
};

/* ---------------------------------------------------------------- 5. The dots are letters */
/** the client's sleeve artwork, enlarged: R 4 G E in one row, in pixels of sleeve-close.jpg */
const ART = {w: 3130, h: 3400, x: 2543, y: 590, rw: 350, rh: 84};
export const Sleeve: React.FC = () => {
  const f = useCurrentFrame(), SAY = wordAt('m1_k01_dots', 4), z = ramp(f, 24, SAY + 6, EASE.inOut), S = 7.4;
  const arm = {x: 510, y: 1000}, zoom = Math.exp(Math.log(15) * z), mixK = ramp(z, 0.6, 0.8), a = 0.25 * Math.exp(Math.log(9) * z) * (1 + 0.0009 * Math.max(0, f - SAY)), red = ramp(f, SAY, SAY + 5, EASE.out);
  return (
    <AbsoluteFill style={{background: '#F6F5F3', overflow: 'hidden'}}>
      {mixK < 1 && <Cam s={zoom} fx={arm.x} fy={arm.y} x={(540 - arm.x) * z} y={(880 - arm.y) * z}><Stage f={f + 90}>
        <Man who="CAPTAIN" jersey f={f} x={300} y={1960} s={S} more={{headTurn: 0.5, reach: {a: {to: [-31, -84], k: 1, hand: 'fist'}, b: {to: [33, -84], k: 1, hand: 'fist'}}}} />
        <Man who="CREATOR" jersey f={f} x={mix(1040, 930, ramp(f, 0, 14, EASE.out))} y={1990} s={S * 0.96} more={{headTurn: -0.85, headPitch: 0.25, sway: {lean: -9}, emote: {kind: 'exclaim', at: 8, dur: 24}, reach: {a: {to: [-33, -146], k: ramp(f, 4, 16), hand: 'point', habs: 90}, b: {to: [31, -84], k: 1, hand: 'fist'}}}} />
      </Stage></Cam>}
      {mixK > 0 && <div style={{position: 'absolute', left: 540, top: 880, opacity: mixK, transform: `scale(${a}) translate(${-ART.x}px, ${-Math.max(ART.y, 890 / a)}px)`, transformOrigin: '0 0', width: ART.w, height: ART.h}}>
        <Img src={staticFile('merch-local/sleeve-close.jpg')} style={{width: ART.w, height: ART.h}} />
        <div style={{position: 'absolute', left: ART.x - ART.rw / 2, top: ART.y - ART.rh / 2, width: ART.rw * red, height: ART.rh, background: POST.red, mixBlendMode: 'lighten'}} />
      </div>}
    </AbsoluteFill>
  );
};

/* ---------------------------------------------------------------- 6. The back */
export const Hero: React.FC = () => {
  const f = useCurrentFrame(), sh = shake(f, HIT.close, 14, 5);
  if (f < HIT.close) return <Stage f={f + 210}><g transform="translate(540 1500) scale(1.12) translate(-540 -1500)"><Podium f={f + 210} turned={(i) => ramp(f, HIT.turn + i, HIT.turn + 8 + i, EASE.inOut)} /></g></Stage>;
  const s = mix(1, 1.07, ramp(f, HIT.close, 120, (t) => t));
  return (
    <Cam {...sh}><Stage f={f + 210}><g transform={`translate(540 1000) scale(${s}) translate(-540 -1000)`}>
      <Man who="PLAN" jersey f={f} x={70} y={1880} s={6.6} turn180={1} /><Man who="CREATOR" jersey f={f + 9} x={1010} y={1880} s={6.6} turn180={1} />
      <Man who="CAPTAIN" jersey f={f} x={540} y={2250} s={10} turn180={1} />
    </g><rect x={100} y={222} width={880} height={124} rx={22} fill={POST.ink} /><Txt x={540} y={310} t="OFFICIAL R4GE JERSEY" size={80} maxW={800} rc="m1-hero" /></Stage></Cam>
  );
};

/* ---------------------------------------------------------------- 7. Five more; join the group; custom orders; 8. the end card */
const Finale: React.FC<{f: number}> = ({f}) => {
  const B = HIT.bump, c = f - SCENES.order.dur, x = mix(-170, 545, ramp(f, 0, B, (t) => t)) - 60 * ramp(f, B, B + 8, EASE.out), hit = f >= B ? Math.exp(-(f - B) / 5) : 0;
  const tn = 1 - ramp(f, B + 4, B + 13, EASE.inOut), pt = ramp(c, HIT.handle - 12, HIT.handle, EASE.out), talk = ramp(f, 62, 72);
  return (
    <Stage f={f + 330}>
      <Man who="CAPTAIN" jersey f={f} x={165} y={1720} s={4.7} pose="idle" more={{headTurn: mix(-0.6, 0.6, ramp(f, 0, 40)), headPitch: 0.12 * talk * Math.sin(f / 4), reach: {a: {to: [-31, -84], k: 1, hand: 'fist'}, b: {to: [31, -84], k: 1, hand: 'fist'}}}} />
      <Man who="CLATIC" f={f} x={830 + 14 * hit} y={1770} s={5.3} pose="crossed" more={{headTurn: -0.45 * (1 - pt), headTilt: 3 * hit, headPitch: -0.3 * pt, reach: {a: {to: [-47, -196], k: pt, hand: 'point', habs: 180, elbow: -1}, b: {to: [31, -84], k: pt, hand: 'fist'}}}} />
      <Man who="CHAPRII" jersey f={f} x={x} y={1830 - (f < B ? Math.abs(Math.sin((f / 12) * Math.PI)) * 12 : 0)} s={5.3} turn180={tn} pose={f > 78 ? 'handsOnHips' : 'wave'} more={tn >= 0.5 ? {headTurn: 0.2} : {headTurn: c > 0 ? 0.65 : f > 66 ? -0.6 : 0.65, headPitch: -0.3, poseFrom: 'wave', poseMix: ramp(f, 78, 88), emote: {kind: 'exclaim', at: B + 10, dur: 24}}} />
      {c < 0 ? f >= HIT.join - 2 && <Plate k={ramp(f, HIT.join - 2, HIT.join + 5, EASE.out)} top="JOIN THE GROUP" low="LINK IN BIO" size={110} />
        : <Plate k={ramp(c, 6, 12, EASE.out)} top="CUSTOM ORDERS" low="@clatic_" size={104} lowSize={118} lowK={ramp(c, HIT.handle - 2, HIT.handle + 5, EASE.out)} />}
    </Stage>
  );
};
const Plate: React.FC<{k: number; top: string; low: string; size: number; lowSize?: number; lowK?: number}> = ({k, top, low, size, lowSize = 84, lowK = 1}) => (
  <g transform={`translate(540 400) scale(${mix(0.7, 1, k)})`} opacity={k}><rect x={-460} y={-150} width={920} height={300} rx={30} fill={POST.ink} /><Txt x={0} y={-30} t={top} size={size} maxW={830} rc="m1-p1" /><Txt x={0} y={98} t={low} size={lowSize} maxW={830} fill="#FFBE32" o={lowK} rc="m1-p2" /></g>
);
export const Order: React.FC = () => <Finale f={useCurrentFrame()} />;
export const Custom: React.FC = () => <Finale f={useCurrentFrame() + SCENES.order.dur} />;
export const Card: React.FC = () => {
  const f = useCurrentFrame(), k = ramp(f, 0, 6, EASE.out);
  return (
    <Stage f={f + 570}>
      <g opacity={k}>
        <Txt x={540} y={286} t="GET THE R4GE JERSEY" size={84} maxW={920} fill={POST.ink} rc="m1-c0" />
        <rect x={80} y={316} width={920} height={250} rx={30} fill={POST.ink} />
        <Txt x={540} y={430} t="JOIN THE GROUP" size={104} maxW={830} rc="m1-c1" /><Txt x={540} y={528} t="LINK IN BIO" size={76} maxW={830} fill="#FFBE32" rc="m1-c2" />
        <Txt x={540} y={650} t="CUSTOM ORDERS: @clatic_" size={66} maxW={920} rc="m1-c3" />
        <Txt x={540} y={722} t="SIZES S TO XXL" size={50} maxW={900} fill={POST.ink} rc="m1-c4" />
      </g>
      <Man who="CAPTAIN" jersey f={f} x={225} y={1800} s={5.1} turn180={1} />
      <Man who="CHAPRII" jersey f={f + 6} x={860} y={1800} s={5.1} pose="handsOnHips" />
      <Man who="CLATIC" f={f} x={540} y={1850} s={4.9} pose="crossed" more={{headPitch: 0.35 * Math.sin(Math.min(1, Math.max(0, (f - 20) / 20)) * Math.PI)}} />
    </Stage>
  );
};
