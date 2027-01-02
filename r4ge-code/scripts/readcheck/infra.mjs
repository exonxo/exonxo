/** readcheck infrastructure: cached Remotion bundle, static server, browser launch. */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);

/** Fingerprint of everything bundle() depends on (mtime + size walk; cheap). */
const fingerprint = (root) => {
  const h = crypto.createHash('sha1');
  const walk = (dir) => {
    let ents;
    try {
      ents = fs.readdirSync(dir, {withFileTypes: true});
    } catch {
      return;
    }
    ents.sort((a, b) => a.name.localeCompare(b.name));
    for (const e of ents) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else {
        const st = fs.statSync(p);
        h.update(`${path.relative(root, p)}:${st.size}:${st.mtimeMs}\n`);
      }
    }
  };
  walk(path.join(root, 'src'));
  walk(path.join(root, 'public'));
  for (const f of ['package.json', 'tsconfig.json', 'remotion.config.ts']) {
    try {
      const st = fs.statSync(path.join(root, f));
      h.update(`${f}:${st.size}:${st.mtimeMs}\n`);
    } catch {}
  }
  try {
    h.update(require('@remotion/bundler/package.json').version);
  } catch {}
  return h.digest('hex');
};

/**
 * Bundle src/index.ts once and reuse it while src/ and public/ are unchanged. Bundles live in
 * <cacheRoot>/bundle-<fingerprint>; a new one is built in a temp dir and renamed into place, so
 * concurrent readcheck runs never see a half-written bundle. The two newest are kept.
 */
export async function getBundle({root, cacheRoot, force = false, log = console.log}) {
  const fp = fingerprint(root).slice(0, 16);
  const dir = path.join(cacheRoot, `bundle-${fp}`);
  if (!force && fs.existsSync(path.join(dir, 'index.html'))) {
    log(`bundle: cached (${path.relative(root, dir)})`);
    return dir;
  }
  const {bundle} = await import('@remotion/bundler');
  const t = Date.now();
  fs.mkdirSync(cacheRoot, {recursive: true});
  const tmp = path.join(cacheRoot, `.tmp-${fp}-${process.pid}`);
  await bundle({entryPoint: path.join(root, 'src/index.ts'), publicDir: path.join(root, 'public'), outDir: tmp});
  fs.rmSync(dir, {recursive: true, force: true});
  fs.renameSync(tmp, dir);
  log(`bundle: built in ${((Date.now() - t) / 1000).toFixed(1)} s`);
  const old = fs
    .readdirSync(cacheRoot)
    .filter((n) => n.startsWith('bundle-') && n !== path.basename(dir))
    .map((n) => ({n, m: fs.statSync(path.join(cacheRoot, n)).mtimeMs}))
    .sort((a, b) => b.m - a.m);
  for (const o of old.slice(1)) fs.rmSync(path.join(cacheRoot, o.n), {recursive: true, force: true});
  return dir;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.map': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.aac': 'audio/aac',
  '.ogg': 'audio/ogg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
};

/** Minimal static server for the bundle directory (with Range support for media). */
export function serveDir(dir) {
  const server = http.createServer((req, res) => {
    let p;
    try {
      p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    } catch {
      res.writeHead(400).end();
      return;
    }
    if (p.endsWith('/')) p += 'index.html';
    const file = path.join(dir, path.normalize(p));
    if (!file.startsWith(dir)) {
      res.writeHead(403).end();
      return;
    }
    fs.stat(file, (err, st) => {
      if (err || !st.isFile()) {
        res.writeHead(404).end();
        return;
      }
      const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
      const range = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
      if (range) {
        const start = range[1] ? Number(range[1]) : Math.max(0, st.size - Number(range[2]));
        const end = range[1] && range[2] ? Math.min(Number(range[2]), st.size - 1) : st.size - 1;
        res.writeHead(206, {
          'Content-Type': type,
          'Content-Length': end - start + 1,
          'Content-Range': `bytes ${start}-${end}/${st.size}`,
          'Accept-Ranges': 'bytes',
          'Access-Control-Allow-Origin': '*',
        });
        fs.createReadStream(file, {start, end}).pipe(res);
        return;
      }
      res.writeHead(200, {'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes', 'Access-Control-Allow-Origin': '*'});
      if (req.method === 'HEAD') res.end();
      else fs.createReadStream(file).pipe(res);
    });
  });
  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const {port} = server.address();
      resolve({url: `http://127.0.0.1:${port}`, close: () => new Promise((r) => server.close(() => r()))});
    });
  });
}

const HEADLESS_SHELL_GUESSES = [
  process.env.R4GE_CHROME,
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',
].filter(Boolean);

/**
 * Playwright Chromium. Order: --browser-executable / R4GE_CHROME, then Playwright's own
 * Chromium, then known headless-shell paths.
 */
export async function launchBrowser({executable} = {}) {
  let pw;
  try {
    pw = require('playwright');
  } catch {
    try {
      pw = require('playwright-core');
    } catch {
      throw new Error(
        'readcheck needs Playwright: `npm i -D playwright && npx playwright install chromium` ' +
          '(or make a global install resolvable via NODE_PATH).',
      );
    }
  }
  const args = ['--disable-web-security', '--font-render-hinting=none', '--autoplay-policy=no-user-gesture-required'];
  const tries = [];
  if (executable) tries.push(executable);
  else if (process.env.R4GE_CHROME) tries.push(process.env.R4GE_CHROME);
  tries.push(null, ...HEADLESS_SHELL_GUESSES);
  let lastErr;
  for (const exe of [...new Set(tries)]) {
    if (exe && !fs.existsSync(exe)) continue;
    try {
      return await pw.chromium.launch({headless: true, args, ...(exe ? {executablePath: exe} : {})});
    } catch (e) {
      lastErr = e;
    }
  }
  throw lastErr || new Error('could not launch Chromium');
}

/** remotion/no-react serializer, so Date/Map/Set/staticFile props survive like with the CLI. */
export function serializeProps(data) {
  try {
    const {NoReactInternals} = require('remotion/no-react');
    return NoReactInternals.serializeJSONWithSpecialTypes({data, indent: undefined, staticBase: null}).serializedString;
  } catch {
    return JSON.stringify(data);
  }
}
