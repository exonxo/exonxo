import fs from 'node:fs';
import {BIKE_MODELS} from '../../src/components/moto/views/BikeView';
import {riderBody} from '../../src/components/corner/road/riderBody';
import {SEATING, WHO} from '../../src/components/corner/road/riderParts';
const mix = (a: string, b: string, k: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const crew = [['CAPTAIN', 0], ['CHAPRII', 5], ['PLAN', -5], ['PRIYA', 0], ['CREATOR', 7], ['LATIF', 0], ['HUNTER', -4]] as const;
const out: any = {};
for (const [who, yaw] of crew) {
  const {bike} = WHO[who], m: any = BIKE_MODELS[bike];
  const livery = who === 'PRIYA' ? 'priya' : who === 'PLAN' ? 'halcyon-green' : who === 'CREATOR' ? 'hanle-black' : undefined;
  let bp: any[]; try { bp = m.parts({brake: false, headlight: true, indicator: null, livery}); } catch { bp = m.parts({brake: false, headlight: true, indicator: null}); }
  const rp = riderBody(who, {headYaw: yaw, lean: 0, stiff: 0, press: 0, steer: 0} as any, m.axis) as any[];
  const parts = [...bp.map((p) => ({...p, g: 'bike'})), ...rp.map((p) => ({...p, g: 'rider'}))].map((p) => {
    const tones = p.mat?.tones ?? [], kinds = tones.map((t: any) => t.k).join(''), d = tones.filter((t: any) => t.k === 'd');
    const fill = p.mat?.fill ?? '#222222', lit = d[0]?.fill ?? fill, hi = d[1]?.fill;
    return {id: p.id, g: p.g, seg: p.seg, v: p.mesh?.v, f: p.mesh?.f, smooth: p.mesh?.smooth, sheet: p.mesh?.sheet, fill, lit, hi, kinds, o: p.mat?.o, at: p.at,
      marks: (p.marks ?? []).map((k: any) => ({pts: k.pts, n: k.n, fill: k.fill, c: k.c, w: k.w, o: k.o, open: k.open}))};
  });
  out[who] = {bike, axis: m.axis, seat: SEATING[bike], parts};
  console.log(who, bike, livery ?? '', parts.length, 'marks', parts.reduce((a, p) => a + p.marks.length, 0), [...new Set(parts.map((p) => p.kinds))].join('|'));
}
fs.writeFileSync('/tmp/nyr27-poster/poster3d/crew.json', JSON.stringify(out));
const c = out.CAPTAIN.parts; console.log(c.map((p: any) => `${p.id}=${p.lit}${p.kinds}`).join(' ').slice(0, 3300)); console.log(JSON.stringify(out.CAPTAIN.seat)); console.log(JSON.stringify(c.find((p: any) => p.marks.length)?.marks[0]).slice(0, 300));
