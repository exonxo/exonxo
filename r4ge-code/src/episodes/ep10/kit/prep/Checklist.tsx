import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONTS, POST} from '../../../../brand/tokens';
import {T, faceWidth} from '../../../../components/edu4/kit';
import {WordmarkWall} from '../../../../components/fx/BrandTexture';

/**
 * Scene 11: the screenshot checklist. ONE still page in the series' post look (charcoal ground with the wordmark wall,
 * white and red display capitals, an ink-on-red pill, the handle in Poppins). Nothing in it depends on the frame.
 *
 * Everything the viewer must read is inside x 72..930 and y 270..1650: the app's buttons cover the right edge below
 * y 1050 and its caption the bottom. The 21 items are the client's, word for word (docs/EP10-BRIEF.md, scene 11).
 */
export const CHECKLIST_GROUPS: {head: string; items: string[]}[] = [
  {head: 'MOTORCYCLE', items: ['Tyres, pressure and wheels', 'Brakes, controls and mirrors', 'Lights, horn and battery', 'Oil, fluids and leaks', 'Chain, sprockets and suspension', 'Stands, fuel and scheduled servicing']},
  {head: 'RIDER', items: ['Certified helmet and clear visor', 'Armoured jacket and riding pants', 'Gloves and riding boots', 'Rainwear and winter protection', 'Adequate sleep and hydration']},
  {head: 'ESSENTIALS', items: ['Tool kit and tyre repair equipment', 'Inflator and pressure gauge', 'First aid and personal medication', 'Documents and emergency contacts', 'Secure, waterproof luggage']},
  {head: 'JOURNEY', items: ['Route and weather checked', 'Offline maps and charged phone', 'Fuel and rest stops identified', 'Route shared with trusted contacts', 'Overnight plan and backup options']},
];

/** the box the page is laid out in */
export const CHECK_AREA = {x0: 72, x1: 930, y0: 270, y1: 1650} as const;
/** type sizes in px at 1080 wide */
export const CHECK_TYPE = {title: 72, head: 36, item: 34, pitch: 44, foot: 30} as const;

const {x0: X0, x1: X1, y0: Y0, y1: Y1} = CHECK_AREA;
const BOX = 30;
const ITEM_X = X0 + BOX + 20;

/**
 * `k` 0..1 = the page's arrival (the type rises a little and fades in); at 1 it is the still.
 * `out` 0..1 = the page leaving (panel and type sink and fade); `ground={false}` leaves out the charcoal wall,
 * for drawing the leaving page over the logo page, which stands on the same wall.
 */
export const ChecklistPage: React.FC<{k?: number; out?: number; ground?: boolean}> = ({k = 1, out = 0, ground = true}) => {
  const kk = Math.max(0, Math.min(1, k)), oo = Math.max(0, Math.min(1, out));
  const {title, head, item, pitch, foot} = CHECK_TYPE;
  const rows: React.ReactNode[] = [];
  // title: two rows of display capitals, white then red
  const t1 = Y0 + 56, t2 = t1 + 70;
  let y = t2 + 22;
  CHECKLIST_GROUPS.forEach((g, gi) => {
    // heading: red capitals and a thin rule to the right edge
    const hy = y + 40 + (gi ? 7 : 0);
    const hw = faceWidth(g.head, 'head', head);
    rows.push(
      <g key={g.head}>
        <T x={X0} y={hy} t={g.head} size={head} face="head" anchor="start" fill={POST.red} rc={`ck-h${gi}`} />
        <rect x={X0 + hw + 18} y={hy - 15} width={X1 - X0 - hw - 18} height={3} fill={POST.red} opacity={0.55} />
      </g>,
    );
    y = hy + 14;
    g.items.forEach((t, i) => {
      const by = y + i * pitch;
      rows.push(
        <g key={t}>
          <rect x={X0 + 1.5} y={by + (pitch - BOX) / 2} width={BOX} height={BOX} rx={6} fill="none" stroke={POST.white} strokeWidth={3} />
          <T x={ITEM_X} y={by + pitch / 2 + item * 0.355} t={t} size={item} anchor="start" fill={POST.white} maxW={X1 - ITEM_X} rc={`ck-${gi}-${i}`} />
        </g>,
      );
    });
    y += g.items.length * pitch;
  });
  // footer: the save line as an ink-on-red pill, the handle beside it
  const save = 'SAVE THIS BEFORE YOUR NEXT RIDE';
  const pw = faceWidth(save, 'label', foot) + 40, ph = 58, py = Y1 - ph;
  return (
    <AbsoluteFill style={ground ? {background: POST.charcoal} : undefined}>
      {ground ? <WordmarkWall /> : null}
      <AbsoluteFill>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          <g opacity={1 - oo} transform={`translate(0 ${(oo * 34).toFixed(2)})`}>
            {/* a calm panel under the list, so the small type does not sit on the wordmark wall */}
            <rect x={X0 - 36} y={Y0 - 34} width={X1 - X0 + 72} height={Y1 - Y0 + 64} rx={30} fill="#19191A" stroke="rgba(255,255,255,0.07)" strokeWidth={2} />
            <g opacity={kk} transform={`translate(0 ${((1 - kk) * 26).toFixed(2)})`}>
              <T x={X0} y={t1} t="FIRST SOLO RIDE" size={title} face="head" anchor="start" fill={POST.white} maxW={X1 - X0} rc="ck-t1" />
              <T x={X0} y={t2} t="CHECKLIST" size={title} face="head" anchor="start" fill={POST.red} rc="ck-t2" />
              {rows}
              <rect x={X0} y={py} width={pw} height={ph} rx={ph / 2} fill={POST.red} />
              <T x={X0 + pw / 2} y={py + ph / 2 + foot * 0.355} t={save} size={foot} fill={POST.ink} rc="ck-save" />
              <text data-rc="ck-handle" x={X1} y={py + ph / 2 + 12} textAnchor="end" fontSize={34} fill={POST.white} style={{fontFamily: FONTS.post, fontWeight: 600}}>@r4ge.crew</text>
            </g>
          </g>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
