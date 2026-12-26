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
// ENTRY = another entry file (a dev root that imports only part of the project); SLIM=1 leaves the 600 MB of sound out of the bundle.
// One stills run at a time on this machine: a lock in out/ makes a second run wait for the first.
// Two at most with R4GE_SLOTS=2 (several people drawing at once): the second slot is a second lock.
const locks = ['out/.stills.lock', 'out/.stills.lock2'].slice(0, Number(process.env.R4GE_SLOTS || 1)).map((l) => path.join(root, l));
fs.mkdirSync(path.join(root, 'out'), {recursive: true});
let lock = null;
while (!lock) {
  for (const l of locks) {
    try { fs.mkdirSync(l); lock = l; break; } catch {
      try { if (Date.now() - fs.statSync(l).mtimeMs > 12 * 60 * 1000) fs.rmSync(l, {recursive: true, force: true}); } catch {}
    }
  }
  if (!lock) await new Promise((r) => setTimeout(r, 1500));
}
const unlock = () => { try { fs.rmSync(lock, {recursive: true, force: true}); } catch {} };
process.on('exit', unlock);
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => process.exit(1));
let publicDir = path.join(root, 'public');
let slimDir = null;
if (process.env.SLIM) {
  slimDir = fs.mkdtempSync(path.join(root, 'out/.slim-public-'));
  for (const d of fs.readdirSync(publicDir)) if (d !== 'audio') fs.cpSync(path.join(publicDir, d), path.join(slimDir, d), {recursive: true});
  publicDir = slimDir;
}
const serveUrl = process.env.SERVE || await bundle({entryPoint: path.join(root, process.env.ENTRY || 'src/index.ts'), publicDir});
if (slimDir) fs.rmSync(slimDir, {recursive: true, force: true});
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
// a bundle made here is about 600 MB: remove it again (a SERVE bundle belongs to the caller)
if (!process.env.SERVE && serveUrl.includes('remotion-webpack-bundle')) fs.rmSync(serveUrl, {recursive: true, force: true});
