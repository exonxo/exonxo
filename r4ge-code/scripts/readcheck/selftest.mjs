#!/usr/bin/env node
/**
 * readcheck self-test: runs the page-side measurement + rules on a synthetic 1080x1920 fixture
 * with one known case per rule, and asserts the findings. No Remotion bundle needed (~2 s).
 *   node scripts/readcheck/selftest.mjs
 */
import {launchBrowser} from './infra.mjs';
import {measureText} from './measure.mjs';
import {DEFAULTS, classify, checkTexts} from './checks.mjs';

const W = 1080;
const H = 1920;
const t = (style, text, extra = '') => `<div style="position:absolute;font:900 60px sans-serif;color:#fff;white-space:nowrap;${style}" ${extra}>${text}</div>`;
const html = `<!doctype html><html><body style="margin:0;background:#222">
<div id="remotion-canvas" style="position:relative;width:${W}px;height:${H}px;overflow:hidden">
  ${t('left:4px;top:200px', 'EDGELEFT')}
  ${t('left:40px;top:320px', 'SAFEWARN')}
  ${t('left:300px;top:440px', 'COLLIDEA')}
  ${t('left:330px;top:450px', 'COLLIDEB')}
  ${t('left:700px;top:600px;transform:rotate(25deg)', 'ROTATEDOUT')}
  <div style="opacity:0.3">${t('left:4px;top:700px', 'FADED')}</div>
  ${t('left:300px;top:800px', 'COVERED')}
  <div style="position:absolute;left:250px;top:780px;width:500px;height:120px;background:#c00"></div>
  <div style="position:absolute;left:300px;top:950px;line-height:0.82;font:900 120px sans-serif;color:#fff">
    <div>THE LATE</div><div>LATIF</div>
  </div>
  ${t('left:300px;top:1250px', 'CONTRACT TEXT')}
  ${t('left:280px;top:1230px;transform:rotate(-16deg);color:#f00', 'STAMPED')}
  ${t('left:300px;top:1400px', 'LAYERA')}
  ${t('left:310px;top:1405px', 'LAYERB', 'data-rc-allow-overlap')}
  <div style="position:absolute;left:300px;top:1500px;width:100px;height:40px;overflow:hidden">${t('left:0;top:200px', 'CLIPPED')}</div>
  ${Array.from({length: 8}, (_, i) => t(`left:${100 + i * 110}px;top:1560px;font-size:20px`, 'WALL')).join('')}
  <svg style="position:absolute;left:-100px;top:-100px" width="1300" height="2200"><text x="10" y="1820" font-size="40" fill="#fff">SCENERYSIGN</text></svg>
  ${t('left:300px;top:1640px', 'OK BOX', 'data-rc="ok-box"')}
</div></body></html>`;

const browser = await launchBrowser();
const page = await (await browser.newContext({viewport: {width: W, height: H}})).newPage();
await page.setContent(html);
const snap = await page.evaluate(measureText, {width: W, height: H, minOpacity: DEFAULTS.minOpacity});
await browser.close();
classify(snap.texts, W, H, DEFAULTS);
const issues = checkTexts(snap, DEFAULTS);
const has = (type, needle) => issues.some((i) => i.type === type && i.msg.includes(needle));
const decor = (text) => snap.texts.find((x) => x.text === text)?.decor;
const present = (text) => snap.texts.some((x) => x.text === text);

const cases = [
  ['edge: text 4 px from the left edge', has('edge', 'EDGELEFT')],
  ['safe: text at x=40 is a safe-zone warning, not an edge fail', has('safe', 'SAFEWARN') && !has('edge', 'SAFEWARN')],
  ['overlap: two overlapping labels', has('overlap', 'COLLIDEA')],
  ['transform: rotated text projected across the right edge', has('edge', 'ROTATEDOUT')],
  ['opacity: text under opacity 0.3 is skipped', !present('FADED')],
  ['occlusion: text under an opaque box is excluded', decor('COVERED') === 'occluded' && !issues.some((i) => i.msg.includes('COVERED'))],
  ['ink box: tight caps leading is not an overlap', !has('overlap', 'LATIF')],
  ['stamp: rotated stamp over copy is not an overlap', !has('overlap', 'STAMPED')],
  ['data-rc-allow-overlap is honoured', !has('overlap', 'LAYERA')],
  ['clip: text clipped away by overflow:hidden is skipped', !present('CLIPPED')],
  ['pattern: 8x the same word is a text wall', decor('WALL') === 'pattern'],
  ['scenery: full-frame SVG sign is excluded', decor('SCENERYSIGN') === 'scenery'],
  ['data-rc: element measured under its id', snap.texts.some((x) => x.id === 'ok-box')],
];
let failed = 0;
for (const [name, ok] of cases) {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`);
  if (!ok) failed++;
}
if (failed) {
  console.log(JSON.stringify({issues: issues.map((i) => i.msg), texts: snap.texts.map((x) => [x.text, x.decor, x.x0, x.y0, x.x1, x.y1])}, null, 1));
}
console.log(failed ? `${failed} failed` : 'all passed');
process.exitCode = failed ? 1 : 0;
