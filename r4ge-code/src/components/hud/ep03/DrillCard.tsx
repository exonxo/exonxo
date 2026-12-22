import React from 'react';
import {AbsoluteFill} from 'remotion';
import {POST} from '../../../brand/tokens';
import {EASE, ramp, shake} from '../../../lib/anim';
import {WordmarkWall} from '../../fx/BrandTexture';
import {Grain} from '../../fx/Grain';
import {fitSize} from '../metrics';
import {E, HEAD, MarkDisc, popK, slam} from './common';

/**
 * Drill title slab over the live scene, then the drill's takeaway(s) on the same slab.
 *
 *   at            charcoal slab slides in from the left (tilted -2°): "DRILL 01" (red) + title (white)
 *   takeawayAt    title lifts out, slab glides to `takeawayY`; takeaway[0] SLAMS big with a green ✓
 *   takeaway2At   (optional) takeaway[0] shrinks to a small supporting line at the top and
 *                 takeaway[1] SLAMS in big under it (one primary + one supporting line at a time)
 *   exitAt        slab slides out to the right (10 f)
 *
 * Usage: DRILL 01 SLOW-SPEED CONTROL → "SMOOTH INPUTS."; DRILL 02 FIGURE EIGHTS → "START WIDE." then
 * "LOOK THROUGH THE TURN."; DRILL 03 CONTROLLED BRAKING → "BOTH BRAKES." then "SMOOTH APPLICATION."
 * Long phrases wrap to two lines automatically. Text stays inside x 96..984. The slab height follows
 * the content (≈ 300–340 px) and is centred on `y` (default 440) / `takeawayY`.
 */
const W = 888;
const PAD_T = 52;
const PAD_B = 60;
const GAP = 24;
const SMALL = 52;

type Lay = {lines: string[]; size: number};
const layout = (text: string, maxW: number, max: number): Lay => {
  const one = fitSize(text, 'headline', maxW, max, -0.01);
  const words = text.split(' ');
  let best: Lay = {lines: [text], size: one};
  if (one >= 0.62 * max || words.length < 2) return best;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ');
    const b = words.slice(i).join(' ');
    const s = Math.min(fitSize(a, 'headline', maxW, max, -0.01), fitSize(b, 'headline', maxW, max, -0.01));
    if (s > best.size * 1.12) best = {lines: [a, b], size: s};
  }
  return best;
};
const blockH = (l: Lay) => l.lines.length * l.size * 0.92 + (l.lines.length - 1) * 10;

const Lines: React.FC<{lay: Lay; color: string; rc: string}> = ({lay, color, rc}) => (
  <div data-rc={rc} style={{...HEAD, fontSize: lay.size, color}}>
    {lay.lines.map((l, i) => (
      <div key={i} style={{marginTop: i ? 10 : 0}}>
        {l}
      </div>
    ))}
  </div>
);

export const DrillCard: React.FC<{
  frame: number;
  no: string; // '01'
  title: string;
  takeaways?: string[]; // 1 or 2
  at?: number;
  takeawayAt?: number;
  takeaway2At?: number;
  exitAt?: number;
  y?: number;
  takeawayY?: number;
}> = ({frame: f, no, title, takeaways = [], at = 0, takeawayAt, takeaway2At, exitAt, y = 440, takeawayY}) => {
  const t = f - at;
  if (t < 0) return null;
  const outK = exitAt === undefined ? 0 : ramp(f, exitAt, exitAt + 10, EASE.in);
  if (outK >= 1) return null;
  const inK = ramp(t, 0, 7, EASE.out);
  const tA = takeaways.length && takeawayAt !== undefined ? takeawayAt : 1e9;
  const tB = takeaways.length > 1 && takeaway2At !== undefined ? takeaway2At : 1e9;
  const pA = ramp(f, tA, tA + 8, EASE.inOut);
  const pB = ramp(f, tB, tB + 6, EASE.inOut);
  // the title is fully gone BEFORE the takeaway slams in, and takeaway 2 waits for takeaway 1 to finish shrinking: never two big lines at once
  const pOut = ramp(f, tA - 5, tA, EASE.in);
  const B_DELAY = 5;

  // ---- layouts
  const tagSize = 50;
  const titleLay = layout(title, W, 124);
  const HA = PAD_T + tagSize * 0.92 + GAP + blockH(titleLay) + PAD_B;
  const bigLay = (s: string) => {
    const l0 = layout(s, W - 110 - GAP, 118);
    const m = Math.min(110, l0.size * 1.0);
    return {lay: layout(s, W - m - GAP, 118), m};
  };
  const big = takeaways.map(bigLay);
  const tag2 = 40;
  const HB1 = big[0] ? PAD_T + tag2 * 0.92 + GAP + Math.max(big[0].m, blockH(big[0].lay)) + PAD_B : HA;
  const smallScale = big[0] ? SMALL / big[0].lay.size : 1;
  const small0H = big[0] ? Math.max(big[0].m, blockH(big[0].lay)) * smallScale : 0;
  const HB2 = big[1] ? PAD_T + small0H + GAP + Math.max(big[1].m, blockH(big[1].lay)) + PAD_B : HB1;
  const H = HA + (HB1 - HA) * pA + (HB2 - HB1) * pB;
  const ty = takeawayY ?? y;
  const cy = y + (ty - y) * ramp(f, tA, tA + 12, EASE.inOut);

  const sh = shake(f, tA + 2, 9, 3, 3);
  const sh2 = shake(f, tB + 2, 7, 3, 4);
  const slabX = -1200 * (1 - inK) + 1200 * outK;
  const tagK = ramp(t, 3, 10, EASE.out);
  const titleK = ramp(t, 5, 12, EASE.out);

  const Item: React.FC<{i: number; lt: number}> = ({i, lt}) => {
    const b = big[i];
    const h = Math.max(b.m, blockH(b.lay));
    return (
      <div style={{display: 'flex', alignItems: 'flex-start', gap: GAP, transformOrigin: '0% 50%', transform: `scale(${slam(lt, 1.3, 3).toFixed(4)})`, opacity: Math.min(1, 0.3 + lt * 0.35), height: h}}>
        <div style={{height: h, display: 'flex', alignItems: 'center'}}>
          <MarkDisc kind="good" size={b.m} k={popK(lt, 1, 9)} />
        </div>
        <div style={{height: h, display: 'flex', alignItems: 'center'}}>
          <Lines lay={b.lay} color={i === 0 ? POST.white : E.good} rc={`drill-takeaway-${i}`} />
        </div>
      </div>
    );
  };

  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: -100, top: cy - H / 2, width: 1280, height: H, transform: `translate(${(slabX + sh.x + sh2.x).toFixed(1)}px, ${(sh.y + sh2.y).toFixed(1)}px) rotate(-2deg)`}}>
        <div style={{position: 'absolute', inset: 0, background: POST.charcoal, overflow: 'hidden', boxShadow: '0 26px 70px rgba(0,0,0,0.45)'}}>
          <WordmarkWall angle={-14} />
          <Grain frame={f} opacity={0.05} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: -16, height: 16, background: POST.red}} />
        {/* content box in frame x (the slab is offset -100); counter-rotate so text stays level */}
        <div style={{position: 'absolute', left: 196, top: 0, width: W, height: H, transform: 'rotate(2deg)', transformOrigin: '50% 50%'}}>
          {pOut < 1 && (
            <div style={{position: 'absolute', left: 0, top: PAD_T, width: W, opacity: 1 - pOut, transform: `translateY(${(-pA * 40).toFixed(1)}px)`}}>
              <div data-rc="drill-tag" style={{...HEAD, fontSize: tagSize, letterSpacing: '0.04em', color: POST.red, opacity: tagK, transform: `translateX(${((1 - tagK) * -30).toFixed(1)}px)`}}>
                DRILL {no}
              </div>
              <div style={{marginTop: GAP, opacity: titleK, transform: `translateX(${((1 - titleK) * -40).toFixed(1)}px)`}}>
                <Lines lay={titleLay} color={POST.white} rc="drill-title" />
              </div>
            </div>
          )}
          {f >= tA && (
            <>
              {pB < 1 && (
                <div data-rc="drill-tag2" style={{...HEAD, position: 'absolute', left: 0, top: PAD_T, fontSize: tag2, letterSpacing: '0.04em', color: POST.red, opacity: pA * (1 - pB)}}>
                  DRILL {no}
                </div>
              )}
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: PAD_T + (tag2 * 0.92 + GAP) * (1 - pB),
                  transformOrigin: '0 0',
                  transform: `scale(${(1 + (smallScale - 1) * pB).toFixed(4)})`,
                  opacity: 1 - 0.25 * pB,
                }}
              >
                <Item i={0} lt={f - tA} />
              </div>
              {f >= tB + B_DELAY && big[1] && (
                <div style={{position: 'absolute', left: 0, top: PAD_T + small0H + GAP}}>
                  <Item i={1} lt={f - tB - B_DELAY} />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
