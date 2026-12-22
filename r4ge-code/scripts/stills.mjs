// Render named stills from any composition (one bundle, one browser).
// usage: node scripts/stills.mjs <CompositionId> name:frame [name:frame ...]
//   env: SERVE (a prebuilt bundle dir), SCALE (default 0.5), OUT (default out/frames/<CompositionId>)
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const [id, ...specs] = process.argv.slice(2);
if (!id) throw new Error('usage: node scripts/stills.mjs <CompositionId> name:frame ...');
const scale = parseFloat(process.env.SCALE || '0.5');
const outDir = path.join(root, process.env.OUT || `out/frames/${id}`);
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = process.env.SERVE || await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public')});
const browser = await openBrowser('chrome', {browserExecutable: process.env.R4GE_CHROME || null});
const composition = await selectComposition({serveUrl, id, puppeteerInstance: browser});
for (const spec of specs) {
  const [name, fr] = spec.includes(':') ? spec.split(':') : [spec, spec];
  const output = path.join(outDir, `${name}.png`);
  const t = Date.now();
  await renderStill({composition, serveUrl, output, frame: Number(fr), scale, puppeteerInstance: browser, browserExecutable: process.env.R4GE_CHROME || null});
  console.log(`${name} f${fr} -> ${path.relative(root, output)} (${Date.now() - t} ms)`);
}
await browser.close({silent: true});
