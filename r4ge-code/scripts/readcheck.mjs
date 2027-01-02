#!/usr/bin/env node
/**
 * The R4GE Code · readcheck — automated visual QA gate for Remotion compositions.
 * Port of doorlessai/explainer-video core/render/readcheck.mjs (see docs/QA.md).
 *
 *   node scripts/readcheck.mjs <CompositionId> [--every 15] [--frames 0,120,...]
 *        [--range 0-900] [--props '{"bgm":false}'] [--out out/readcheck/<id>.json]
 *        [--sheet [all]] [--concurrency 3] [--scale 0.5] [--text-only] [--no-probe]
 *        [--include-scenery] [--strict] [--dump-texts] [--rebundle] [--timing]
 *        [--browser-executable <path>]
 *
 * For each sampled frame it renders the composition DOM in headless Chromium (the Remotion
 * bundle, driven the way @remotion/renderer drives it: remotion_setBundleMode →
 * remotion_setFrame → wait for remotion_renderReady), measures every visible text box after
 * transforms, takes a screenshot, and checks:
 *   edge     (fail) text closer than 14 px to the frame edge, or crossing it
 *   overlap  (fail) two text boxes overlap > 32 % of the smaller box
 *   blank    (fail) screenshot grayscale std < 4.5
 *   safe     (warn) text outside the 9:16 safe zone x 72–1008, y 140–1700
 *   static   (warn) consecutive samples with mean abs grayscale diff < 1.2 for >= 1 s
 *   console  (warn) console.error output while rendering
 * Edge/overlap/safe findings on text that is mid-animation (probe 3 frames later) are
 * downgraded to info. Exclusions (scenery, occluded, micro, pattern, stamps): docs/QA.md.
 * Exit code 1 if any frame fails (or any warning with --strict), 2 if the tool crashed.
 */
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {getBundle, serveDir, launchBrowser, serializeProps} from './readcheck/infra.mjs';
import {measureText} from './readcheck/measure.mjs';
import {imageStats, consecutiveDiffs, annotate} from './readcheck/analyze.mjs';
import {DEFAULTS, classify, checkTexts, applyMotionProbe, frameRanges, fmtRanges, safeZoneFor} from './readcheck/checks.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// ───────────────────────────── args
const argv = process.argv.slice(2);
const flags = {};
const positional = [];
const BOOL = new Set(['sheet', 'text-only', 'no-probe', 'include-scenery', 'strict', 'dump-texts', 'rebundle', 'timing', 'quiet', 'help']);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a.startsWith('--')) {
    const [k, v] = a.slice(2).split(/=(.*)/s);
    const next = argv[i + 1];
    if (v !== undefined) flags[k] = v;
    else if (BOOL.has(k)) flags[k] = k === 'sheet' && next === 'all' ? argv[++i] : true;
    else if (next !== undefined && !next.startsWith('--')) flags[k] = argv[++i];
    else flags[k] = true;
  } else positional.push(a);
}
const compId = positional[0];
if (!compId || flags.help) {
  const src = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n');
  console.error(src.slice(2, src.findIndex((l) => l.startsWith(' */'))).join('\n').replace(/^ \* ?/gm, ''));
  process.exit(compId ? 0 : 2);
}
const every = Math.max(1, Number(flags.every || 15));
const concurrency = Math.max(1, Math.min(Number(flags.concurrency || Math.min(4, Math.max(1, os.cpus().length - 1))), 8));
const scale = Number(flags.scale || 0.5);
const timeoutMs = Number(flags.timeout || 60000);
const outPath = path.resolve(ROOT, flags.out || `out/readcheck/${compId}.json`);
const sheetDir = path.join(path.dirname(outPath), `${path.basename(outPath, '.json')}-sheets`);
const inputProps = flags.props ? JSON.parse(flags.props) : {};
const quiet = !!flags.quiet;
const textOnly = !!flags['text-only'];
const CFG = {...DEFAULTS, includeScenery: !!flags['include-scenery']};
const log = (...a) => {
  if (!quiet) console.error(...a);
};

// ───────────────────────────── page driving (mirrors @remotion/renderer setPropsAndEnv / seekToFrame)
const initScript = ({props, initialFrame, timeout}) => {
  window.remotion_puppeteerTimeout = timeout;
  window.remotion_isMainTab = true;
  window.remotion_mediaCacheSizeInBytes = null;
  window.remotion_initialMemoryAvailable = null;
  window.remotion_sampleRate = 48000;
  if (window.process === undefined) window.process = {};
  if (window.process.env === undefined) window.process.env = {};
  window.process.env.NODE_ENV = 'production';
  window.remotion_inputProps = props;
  window.remotion_initialFrame = initialFrame;
  window.remotion_attempt = 1;
  window.remotion_proxyPort = 0;
  window.remotion_audioEnabled = false;
  window.remotion_videoEnabled = true;
  window.remotion_logLevel = 'error';
  window.alert = () => undefined;
  window.confirm = () => false;
};

const waitReady = async (page, what) => {
  const h = await page.waitForFunction(
    () => (window.remotion_cancelledError !== undefined ? 'cancelled' : window.remotion_renderReady === true ? 'ready' : false),
    null,
    {timeout: timeoutMs, polling: 16},
  );
  const tok = await h.jsonValue();
  if (tok === 'cancelled') {
    const err = await page.evaluate(() => String(window.remotion_cancelledError));
    throw new Error(`render cancelled ${what}: ${err.split('\n')[0]}`);
  }
};

async function openPage(browser, serveUrl, {width, height, initialFrame, props}) {
  const context = await browser.newContext({viewport: {width, height}, deviceScaleFactor: scale});
  const page = await context.newPage();
  const errors = [];
  const consoleErrors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && m.text().trim()) consoleErrors.push(m.text().trim().split('\n')[0].slice(0, 200));
  });
  await page.addInitScript(initScript, {props, initialFrame, timeout: timeoutMs});
  await page.goto(`${serveUrl}/index.html`, {waitUntil: 'load', timeout: timeoutMs});
  await page.waitForFunction(() => typeof window.remotion_setBundleMode === 'function', null, {timeout: timeoutMs});
  return {context, page, errors, consoleErrors};
}

async function resolveComposition(browser, serveUrl, serializedProps) {
  const {context, page, errors} = await openPage(browser, serveUrl, {width: 1080, height: 1920, initialFrame: 0, props: serializedProps});
  try {
    await page.evaluate(() => window.remotion_setBundleMode({type: 'evaluation'}));
    await waitReady(page, 'while evaluating compositions');
    const res = await page.evaluate(async (id) => {
      try {
        return {ok: await window.remotion_calculateComposition(id)};
      } catch (e) {
        return {err: String(e && e.message ? e.message : e)};
      }
    }, compId);
    if (res.err) throw new Error(res.err);
    return res.ok;
  } catch (e) {
    if (errors.length) e.message += `\npage errors: ${errors.slice(0, 3).join(' | ')}`;
    throw e;
  } finally {
    await context.close();
  }
}

async function openCompositionPage(browser, serveUrl, comp, serializedProps, firstFrame) {
  const opened = await openPage(browser, serveUrl, {width: comp.width, height: comp.height, initialFrame: firstFrame, props: serializedProps});
  await opened.page.evaluate((c) => {
    window.remotion_setBundleMode({
      type: 'composition',
      compositionName: c.id,
      serializedResolvedPropsWithSchema: c.serializedResolvedPropsWithCustomSchema,
      compositionDurationInFrames: c.durationInFrames,
      compositionFps: c.fps,
      compositionHeight: c.height,
      compositionWidth: c.width,
      compositionDefaultCodec: c.defaultCodec,
      compositionDefaultOutName: c.defaultOutName,
      compositionDefaultVideoImageFormat: c.defaultVideoImageFormat,
      compositionDefaultPixelFormat: c.defaultPixelFormat,
      compositionDefaultProResProfile: c.defaultProResProfile,
      compositionDefaultSampleRate: c.defaultSampleRate,
    });
  }, comp);
  await waitReady(opened.page, 'while mounting the composition');
  await opened.page.evaluate(() => window.remotion_setMediaEnabled && window.remotion_setMediaEnabled(true, false));
  await waitReady(opened.page, 'after enabling media');
  return opened;
}

/** CDP screenshot: much faster than page.screenshot(), which restyles the page (caret hiding). */
async function capture(opened) {
  if (!opened.cdp) opened.cdp = await opened.context.newCDPSession(opened.page);
  const {width, height} = opened.page.viewportSize();
  const {data} = await opened.cdp.send('Page.captureScreenshot', {
    format: 'jpeg',
    quality: 80,
    optimizeForSpeed: true,
    clip: {x: 0, y: 0, width, height, scale},
  });
  return Buffer.from(data, 'base64');
}

async function seek(page, frame, id) {
  await page.evaluate(({f, id}) => window.remotion_setFrame(f, id, 0), {f: frame, id});
  await waitReady(page, `at frame ${frame}`);
  await page.evaluate(() => document.fonts.ready.then(() => true));
}

// ───────────────────────────── main
const t0 = Date.now();
let browser;
let server;
try {
  const bundleDir = await getBundle({root: ROOT, cacheRoot: path.join(ROOT, 'out/readcheck/.cache'), force: !!flags.rebundle, log});
  server = await serveDir(bundleDir);
  browser = await launchBrowser({executable: flags['browser-executable']});
  const serializedProps = serializeProps(inputProps);
  const comp = await resolveComposition(browser, server.url, serializedProps);
  comp.id = compId;
  const {width: W, height: H, fps, durationInFrames: D} = comp;

  // frames to sample
  let frames;
  if (flags.frames) {
    frames = String(flags.frames)
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n >= 0 && n < D);
  } else {
    let [from, to] = [0, D - 1];
    if (flags.range) [from, to] = String(flags.range).split('-').map(Number);
    frames = [];
    for (let f = from; f <= Math.min(to, D - 1); f += every) frames.push(f);
    if (!flags.range && frames[frames.length - 1] !== D - 1) frames.push(D - 1);
  }
  frames = [...new Set(frames)].sort((a, b) => a - b);
  if (!frames.length) throw new Error('no frames to sample');
  log(`readcheck ${compId}: ${W}x${H} @${fps}fps, ${D} frames; sampling ${frames.length} frames with ${concurrency} worker(s)`);

  // analysis helper page
  const helperCtx = await browser.newContext();
  const helper = await helperCtx.newPage();
  const aw = Math.round(W / 4);
  const ah = Math.round(H / 4);

  const results = new Map(); // frame -> result
  const shots = new Map(); // frame -> jpeg buffer, kept only for failing frames when --sheet
  let done = 0;
  let lastPct = -1;
  const timing = {seek: 0, measure: 0, shot: 0, stats: 0};

  // contiguous chunks per worker, pulled from a queue so slow sections don't stall the run
  const chunkSize = Math.max(4, Math.ceil(frames.length / (concurrency * 4)));
  const queue = [];
  for (let i = 0; i < frames.length; i += chunkSize) queue.push(frames.slice(i, i + chunkSize));

  const worker = async () => {
    let opened = null;
    try {
      while (queue.length) {
        const chunk = queue.shift();
        if (!opened) opened = await openCompositionPage(browser, server.url, comp, serializedProps, chunk[0]);
        const {page} = opened;
        for (const f of chunk) {
          const r = {frame: f, t: Math.round((f / fps) * 100) / 100, issues: []};
          try {
            opened.errors.length = 0;
            const tt = [Date.now()];
            await seek(page, f, compId);
            tt.push(Date.now());
            const snap = await page.evaluate(measureText, {width: W, height: H, minOpacity: CFG.minOpacity});
            classify(snap.texts, W, H, CFG);
            tt.push(Date.now());
            let jpg = null;
            if (!textOnly) {
              jpg = await capture(opened);
              tt.push(Date.now());
              const st = await helper.evaluate(imageStats, {b64: jpg.toString('base64'), mime: 'image/jpeg', frame: f, aw, ah});
              tt.push(Date.now());
              timing.shot += tt[3] - tt[2];
              timing.stats += tt[4] - tt[3];
              r.std = Math.round(st.std * 100) / 100;
              r.mean = Math.round(st.mean * 10) / 10;
            }
            timing.seek += tt[1] - tt[0];
            timing.measure += tt[2] - tt[1];
            r.texts = snap.texts.filter((t) => !t.decor).length;
            r.decor = snap.texts.length - r.texts;
            r.skipped = snap.skipped;
            r.issues = checkTexts(snap, CFG);
            if (r.issues.some((i) => i._refs) && !flags['no-probe']) {
              // re-measure a few frames later to tell layout bugs from enter/exit animation
              const pf = f + CFG.probeFrames < D ? f + CFG.probeFrames : f - CFG.probeFrames;
              await seek(page, pf, compId);
              const probe = await page.evaluate(measureText, {width: W, height: H, minOpacity: CFG.minOpacity});
              classify(probe.texts, W, H, CFG);
              applyMotionProbe(r.issues, probe.texts, CFG);
            }
            if (!textOnly && r.std < CFG.blankStd) {
              r.issues.push({type: 'blank', severity: 'fail', key: 'blank', msg: `blank / near-uniform frame (gray std ${r.std}, mean ${r.mean})`, boxes: []});
            }
            if (opened.consoleErrors.length) {
              for (const m of new Set(opened.consoleErrors)) {
                r.issues.push({type: 'console', severity: 'warn', key: `console|${m.slice(0, 80)}`, msg: `console.error: ${m}`, boxes: []});
              }
              opened.consoleErrors.length = 0;
            }
            if (opened.errors.length) {
              r.issues.push({type: 'error', severity: 'fail', key: `error|${opened.errors[0]}`, msg: `page error: ${opened.errors[0]}`, boxes: []});
            }
            if (flags['dump-texts']) r.textBoxes = snap.texts;
            r._safe = safeZoneFor(W, H);
            if (flags.sheet === 'all' || (flags.sheet && r.issues.some((i) => i.severity === 'fail'))) {
              if (!jpg) {
                // text-only mode: capture just the frames that get a sheet
                await seek(page, f, compId);
                jpg = await capture(opened);
              }
              shots.set(f, jpg);
              r._texts = snap.texts;
            }
          } catch (e) {
            r.issues.push({type: 'error', severity: 'fail', key: `error|${e.message.split('\n')[0]}`, msg: `render error: ${e.message.split('\n')[0]}`, boxes: []});
            // a cancelled / broken page is not reusable
            await opened.context.close().catch(() => undefined);
            opened = await openCompositionPage(browser, server.url, comp, serializedProps, f + 1 < D ? f + 1 : f);
          }
          results.set(f, r);
          done++;
          const pct = Math.floor((done / frames.length) * 10);
          if (pct !== lastPct) {
            lastPct = pct;
            log(`  ${done}/${frames.length} frames (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
          }
        }
      }
    } finally {
      if (opened) await opened.context.close().catch(() => undefined);
    }
  };
  await Promise.all(Array.from({length: Math.min(concurrency, queue.length)}, worker));

  if (flags.timing) log('timing (ms, summed over workers):', JSON.stringify(timing));
  // static stretches (needs all frames)
  const diffs = textOnly ? [] : await helper.evaluate(consecutiveDiffs, frames);
  results.get(frames[0]).diffPrev = null;
  const staticPairs = [];
  diffs.forEach((d, i) => {
    const r = results.get(frames[i + 1]);
    r.diffPrev = d === null ? null : Math.round(d * 100) / 100;
    if (d !== null && d < CFG.staticDiff) staticPairs.push(i);
  });
  const staticStretches = [];
  for (const i of staticPairs) {
    const last = staticStretches[staticStretches.length - 1];
    if (last && last._i === i - 1) {
      last.to = frames[i + 1];
      last._i = i;
      last.maxDiff = Math.max(last.maxDiff, diffs[i]);
    } else staticStretches.push({from: frames[i], to: frames[i + 1], _i: i, maxDiff: diffs[i]});
  }
  for (const s of staticStretches) {
    delete s._i;
    s.seconds = Math.round(((s.to - s.from) / fps) * 100) / 100;
    s.maxDiff = Math.round(s.maxDiff * 100) / 100;
    s.msg = `static from f${s.from} to f${s.to} (${s.seconds} s, max diff ${s.maxDiff})`;
  }
  // holds shorter than minStaticSec (a single 0.5 s sample pair) are normal beats, not findings
  const shortStatic = staticStretches.filter((s) => s.seconds < CFG.minStaticSec);
  staticStretches.splice(0, staticStretches.length, ...staticStretches.filter((s) => s.seconds >= CFG.minStaticSec));

  // annotated sheets
  const sheets = [];
  if (flags.sheet) fs.rmSync(sheetDir, {recursive: true, force: true}); // no stale sheets from older runs
  if (flags.sheet && shots.size) {
    fs.mkdirSync(sheetDir, {recursive: true});
    for (const [f, jpg] of [...shots].sort((a, b) => a[0] - b[0])) {
      const r = results.get(f);
      const sz = r._safe;
      const boxes = [{...sz, color: 'rgba(0,200,255,0.8)', dash: true, label: ''}];
      for (const t of r._texts || []) if (t.decor) boxes.push({...t, color: 'rgba(150,150,150,0.6)', dash: true, label: ''});
      for (const is of r.issues) {
        const color = is.severity === 'fail' ? '#ff1a1a' : '#ff9900';
        is.boxes.forEach((b, k) => boxes.push({...b, color, dash: is.severity !== 'fail', label: k === 0 ? `${is.type}: ${(is.text || '').slice(0, 40)}` : ''}));
      }
      const fails = r.issues.filter((i) => i.severity === 'fail').map((i) => i.type);
      const header = `${compId} f${f} (${r.t}s) · ${[...new Set(fails)].join(', ') || (r.issues.length ? 'warnings / info' : 'ok')}`;
      const png = await helper.evaluate(annotate, {b64: jpg.toString('base64'), mime: 'image/jpeg', boxes, compWidth: W, header});
      const p = path.join(sheetDir, `f${String(f).padStart(5, '0')}.png`);
      fs.writeFileSync(p, Buffer.from(png, 'base64'));
      sheets.push(path.relative(ROOT, p));
    }
  }
  await helperCtx.close();

  // ───────────── report
  const ordered = frames.map((f) => results.get(f));
  const groups = new Map();
  for (const r of ordered) {
    for (const is of r.issues) {
      let g = groups.get(is.key);
      if (!g) {
        g = {type: is.type, severity: is.severity, text: is.text || null, id: is.id || null, frames: [], example: {frame: r.frame, msg: is.msg, boxes: is.boxes}};
        groups.set(is.key, g);
      }
      g.frames.push(r.frame);
    }
  }
  const order = {error: 0, blank: 1, edge: 2, overlap: 3, safe: 4, console: 5};
  const sev = {fail: 0, warn: 1, info: 2};
  const findings = [...groups.values()]
    .map((g) => ({...g, count: g.frames.length, ranges: fmtRanges(frameRanges(g.frames, frames))}))
    .sort((a, b) => sev[a.severity] - sev[b.severity] || order[a.type] - order[b.type] || a.frames[0] - b.frames[0]);
  const failFrames = ordered.filter((r) => r.issues.some((i) => i.severity === 'fail')).map((r) => r.frame);
  const warnFrames = ordered.filter((r) => r.issues.some((i) => i.severity === 'warn')).map((r) => r.frame);
  const count = (type) => findings.filter((f) => f.type === type && f.severity !== 'info').length;
  const passed = failFrames.length === 0 && (!flags.strict || (warnFrames.length === 0 && staticStretches.length === 0));
  const runtimeSec = Math.round((Date.now() - t0) / 100) / 10;

  for (const r of ordered) {
    delete r._safe;
    delete r._texts;
    for (const is of r.issues) {
      delete is.key;
      delete is._refs;
    }
  }
  const report = {
    tool: 'r4ge readcheck',
    composition: {id: compId, width: W, height: H, fps, durationInFrames: D},
    inputProps,
    sampling: {every: flags.frames ? null : every, count: frames.length, frames},
    thresholds: {...CFG, safe: safeZoneFor(W, H)},
    passed,
    runtimeSec,
    summary: {
      failFrames: failFrames.length,
      warnFrames: warnFrames.length,
      edge: count('edge'),
      overlap: count('overlap'),
      blank: count('blank'),
      safe: count('safe'),
      errors: count('error'),
      console: count('console'),
      inMotion: findings.filter((f) => f.severity === 'info').length,
      staticStretches: staticStretches.length,
    },
    findings,
    staticStretches,
    shortStatic: shortStatic.map((s) => `${s.from}–${s.to}`),
    sheets,
    frames: ordered,
  };
  fs.mkdirSync(path.dirname(outPath), {recursive: true});
  fs.writeFileSync(outPath, JSON.stringify(report, null, 1));

  // human summary
  const L = [];
  const mmss = (s) => `${Math.floor(Math.round(s) / 60)}m${String(Math.round(s) % 60).padStart(2, "0")}s`;
  L.push(`readcheck ${compId}: ${passed ? 'PASS' : 'FAIL'} — ${frames.length} frames sampled${flags.frames ? '' : ` every ${every}`} in ${mmss(runtimeSec)}`);
  L.push(`  failing frames: ${failFrames.length}, frames with warnings: ${warnFrames.length}, static stretches: ${staticStretches.length}`);
  const sec = (type, title, severity) => {
    const fs_ = findings.filter((f) => (type === '*' || f.type === type) && (severity ? f.severity === severity : f.severity !== 'info'));
    if (!fs_.length) return;
    L.push(`\n${title} (${fs_.length})`);
    for (const f of fs_.slice(0, 40)) L.push(`  f ${f.ranges}  ${f.example.msg}`);
    if (fs_.length > 40) L.push(`  … ${fs_.length - 40} more in the JSON`);
  };
  sec('error', 'ERRORS');
  sec('blank', 'BLANK FRAMES');
  sec('edge', 'EDGE CLIPPING (fail)');
  sec('overlap', 'TEXT OVERLAP (fail)');
  sec('safe', 'OUTSIDE 9:16 SAFE ZONE (warn)');
  sec('console', 'CONSOLE ERRORS (warn)');
  sec('*', 'IN MOTION (info: enter/exit animation, not counted)', 'info');
  if (staticStretches.length) {
    L.push(`\nSTATIC STRETCHES (warn, ${staticStretches.length})`);
    for (const s of staticStretches.slice(0, 30)) L.push(`  ${s.msg}`);
  }
  L.push(`\nreport: ${path.relative(ROOT, outPath)}`);
  if (sheets.length) L.push(`sheets: ${path.relative(ROOT, sheetDir)}/ (${sheets.length} PNGs)`);
  const summary = L.join('\n');
  fs.writeFileSync(outPath.replace(/\.json$/, '') + '.txt', summary + '\n');
  console.log(summary);
  process.exitCode = passed ? 0 : 1;
} catch (e) {
  const msg = String(e.message || e);
  console.error(`readcheck error: ${msg.length > 600 ? msg.slice(0, 600) + ' …' : msg}`);
  if (flags.verbose) console.error(e.stack);
  process.exitCode = 2;
} finally {
  if (browser) await browser.close().catch(() => undefined);
  if (server) await server.close();
}
