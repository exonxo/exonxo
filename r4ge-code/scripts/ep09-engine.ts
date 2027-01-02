/** Writes rpm, throttle and level per rider and frame for Ep09 (gen_audio_ep09.py turns them into six engines). */
import fs from 'node:fs';
import path from 'node:path';
import {sampleOf} from '../src/episodes/ep07/group';
import {ORDER} from '../src/episodes/ep09/cast';
import {GROUP9, RIDE_SHOTS, rideClock} from '../src/episodes/ep09/scenes/Ride';
import {B, EP09_DURATION, SCENES, SCENE_ORDER} from '../src/episodes/ep09/timeline';
type W = (typeof ORDER)[number];
const IDLE: Record<string, number> = {CAPTAIN: 1400, PRIYA: 1500, CHAPRII: 1500, LATIF: 1200, CREATOR: 1300, PLAN: 1050};
type V = [number, number, number];
const cl = (v: number) => Math.max(0, Math.min(1, v));
/** who is loud in each riding shot: the bike the camera is with */
const NEAR: Record<string, W[]> = {leave: ['PLAN'], r1: ['PRIYA'], weave: ['CHAPRII'], r2: ['PRIYA'], r3: ['CAPTAIN', 'PRIYA'], r5: ['CHAPRII', 'PRIYA']};
const at = (who: W, scene: string, f: number): V => {
  const off: V = [IDLE[who], 0.05, 0];
  const b = (n: string) => B[scene as 'ride'][n];
  if (scene === 'arrival' && who === 'PRIYA') {
    // she rolls in, idles through the close-ups, parks and switches off
    const p = f - b('approach').from, stop = b('park').from + 30 - b('approach').from;
    if (p < -12 || p > stop + 8) return off;
    // a steady, low growl through the hero shots, then down to idle as she rolls in
    const k = cl((f - b('hero').from - 60) / 50);
    return [IDLE[who] + 1900 * (1 - k) ** 2, 0.07 + 0.2 * (1 - k), 0.5 * cl((p + 12) / 12) * cl((stop + 8 - p) / 10)];
  }
  if (scene === 'connection' && f >= b('glance').from + b('glance').len - 20) {
    // engines start for the ride as the scene ends
    const l = f - (b('glance').from + b('glance').len - 20), i = ORDER.indexOf(who);
    return [IDLE[who] + 500 * cl((l - i * 2) / 10), 0.1, 0.3 * cl((l - i * 2) / 6)];
  }
  if (scene === 'ride') {
    if (f >= b('stop').from) { const l = f - b('stop').from, k = cl(l / 36); return [IDLE[who] + 900 * (1 - k) ** 2, 0.06, 0.34 * cl((40 + ORDER.indexOf(who) * 2 - l) / 10)]; }
    const {sh, c} = rideClock(f);
    const s = sampleOf(GROUP9.find((r) => r.who === who)!, c) as unknown as {rpm: number; thr: number};
    const near = NEAR[sh.beat] ?? [];
    return [s.rpm, s.thr, near.includes(who) ? 0.6 : 0.16];
  }
  if (scene === 'support' && who === 'PRIYA') {
    // she rides off after her goodbye
    const l = f - B.support.rideout.from;
    return l < -8 ? off : [IDLE[who] + 2600 * cl(l / 34), 0.08 + 0.35 * cl(l / 14), 0.55 * cl((l + 8) / 8)];
  }
  return off;
};
void RIDE_SHOTS;
const out = Object.fromEntries(ORDER.map((who) => [who, [] as V[]])) as Record<W, V[]>;
for (let g = 0; g < EP09_DURATION; g++) {
  const scene = [...SCENE_ORDER].reverse().find((k) => g >= SCENES[k].from)!;
  for (const who of ORDER) { const [r, t, v] = at(who, scene, g - SCENES[scene].from); out[who].push([Math.round(r), +t.toFixed(3), +v.toFixed(3)]); }
}
fs.writeFileSync(path.resolve(__dirname, '../src/episodes/ep09/engine-track.json'), JSON.stringify(out));
console.log('engine-track.json', EP09_DURATION, 'frames x', ORDER.length, 'rpm sample', out.PRIYA[2600]);
