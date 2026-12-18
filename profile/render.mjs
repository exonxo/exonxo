// Draws every profile card (light and dark) into profile/cards/ and writes README.md.
// Edit profile/config.json, not this file.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import subsetFont from 'subset-font';
import * as simpleIcons from 'simple-icons';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.dirname(DIR);
const CARDS = path.join(DIR, 'cards');
const require = createRequire(import.meta.url);

const config = JSON.parse(fs.readFileSync(path.join(DIR, 'config.json'), 'utf8'));
const dataFile = path.join(DIR, 'data', 'github.json');
const fetched = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, 'utf8')) : null;
const SAMPLE = !fetched;

const FONT_DIR = path.join(path.dirname(require.resolve('@fontsource/jetbrains-mono/package.json')), 'files');
const FONTS = {
  400: fs.readFileSync(path.join(FONT_DIR, 'jetbrains-mono-latin-400-normal.woff2')),
  700: fs.readFileSync(path.join(FONT_DIR, 'jetbrains-mono-latin-700-normal.woff2')),
};

// ---------------------------------------------------------------- helpers

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const n = (v) => +v.toFixed(2);

function rng(seed) {
  let h = 1779033703;
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 3432918353);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hex2rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgb2hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
// A colour at position p (0..1) along a list of colours.
function ramp(colors, p) {
  const x = Math.min(1, Math.max(0, p)) * (colors.length - 1);
  const i = Math.min(colors.length - 2, Math.floor(x));
  const a = hex2rgb(colors[i]);
  const b = hex2rgb(colors[i + 1]);
  return rgb2hex(a.map((v, k) => v + (b[k] - v) * (x - i)));
}

const compact = (v) =>
  v >= 1e6 ? (v / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : v >= 1e4 ? Math.round(v / 1e3) + 'k' : v >= 1e3 ? (v / 1e3).toFixed(1).replace(/\.0$/, '') + 'k' : String(v);

function wrap(text, max) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    if (line && (line + ' ' + word).length > max) {
      lines.push(line);
      line = word;
    } else line = line ? line + ' ' + word : word;
  }
  if (line) lines.push(line);
  return lines;
}
const clip = (s, max) => (s.length > max ? s.slice(0, max - 1).trimEnd() + '…' : s);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
};

// ---------------------------------------------------------------- icons

const LINE_ICONS = {
  linkedin: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 11v6M8 7.5v.5M12 17v-6M12 13.5c0-1.5 1-2.5 2.25-2.5s2.25 1 2.25 2.5V17"/>',
  email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
  website: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.800 0 18M12 3c-3 3.200-3 14.800 0 18"/>',
  generic: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9.500 9L7 12l2.500 3M14.500 9l2.500 3-2.500 3"/>',
};
const norm = (s) => s.toLowerCase().replace(/[^a-z0-9+#]/g, '');
const ICON_INDEX = new Map();
for (const icon of Object.values(simpleIcons)) {
  if (!icon || !icon.path) continue;
  ICON_INDEX.set(norm(icon.title), icon);
  if (!ICON_INDEX.has(norm(icon.slug))) ICON_INDEX.set(norm(icon.slug), icon);
}
// A 24x24 icon drawn at (x, y) with the given size: a simple-icons logo, or a line icon if there is none.
function icon(name, x, y, size, color, cls = '') {
  const key = norm(name);
  const c = cls ? ` class="${cls}"` : '';
  const tf = `transform="translate(${n(x)} ${n(y)}) scale(${n(size / 24)})"`;
  const si = ICON_INDEX.get(key);
  if (si && !LINE_ICONS[key]) return `<g ${tf}><path${c} fill="${color}" d="${si.path}"/></g>`;
  const line = LINE_ICONS[key] || LINE_ICONS.generic;
  return `<g ${tf}><g${c} fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${line}</g></g>`;
}

// ---------------------------------------------------------------- card

const STEP = 0.06; // start times are rounded to this many seconds, so keyframes can be shared
const STATES = {
  p: ['opacity:0;transform:scale(.3)', 'opacity:1;transform:scale(1.14)', 'opacity:1;transform:scale(1)'],
  f: ['opacity:0', null, 'opacity:1'],
  x: ['opacity:0;transform:scaleX(0)', 'opacity:1;transform:scaleX(1.06)', 'opacity:1;transform:scaleX(1)'],
  d: ['opacity:0;transform:translateY(-34px)', 'opacity:1;transform:translateY(3px)', 'opacity:1;transform:translateY(0)'],
};

class Card {
  constructor(file, w, h, theme, { dur = 12, alt = '' } = {}) {
    Object.assign(this, { file, w, h, t: theme, dur, alt });
    this.body = [];
    this.defs = [];
    this.css = [];
    this.anims = new Map();
    this.chars = { 400: new Set(), 700: new Set() };
    this.clearAt = 90; // % of the loop where everything clears at once
  }
  pct(sec) {
    return n((sec / this.dur) * 100);
  }
  // Class name for "appear at `sec` seconds": p = pop, f = fade, x = flip, d = drop.
  a(type, sec) {
    const b = Math.max(0, Math.round(sec / STEP));
    const name = type + b;
    if (!this.anims.has(name)) this.anims.set(name, [type, b * STEP]);
    return name;
  }
  add(...s) {
    this.body.push(...s);
  }
  rect(x, y, w, h, fill, { rx = 3, cls = '', extra = '' } = {}) {
    this.add(`<rect${cls ? ` class="${cls}"` : ''} x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" fill="${fill}"${extra}/>`);
  }
  text(x, y, str, { size = 18, weight = 400, fill = this.t.text, anchor = 'start', cls = '' } = {}) {
    for (const ch of String(str)) this.chars[weight].add(ch);
    this.add(
      `<text${cls ? ` class="${cls}"` : ''} x="${n(x)}" y="${n(y)}" font-size="${size}"${weight === 700 ? ' font-weight="700"' : ''} fill="${fill}"${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''}>${esc(str)}</text>`,
    );
  }
  title(str, at = 0) {
    this.text(30, 44, str, { size: 17, fill: this.t.sub, cls: this.a('f', at) });
  }
  sampleLabel() {
    if (!SAMPLE) return;
    const w = 128;
    const x = this.w - 30 - w;
    this.rect(x, 24, w, 28, 'none', { rx: 4, extra: ` stroke="${this.t.border}" stroke-width="1.5"` });
    this.text(x + w / 2, 43, 'Sample data', { size: 14, fill: this.t.sub, anchor: 'middle' });
  }
  async render() {
    const { w, h, t, dur } = this;
    const faces = [];
    for (const weight of [400, 700]) {
      const chars = [...this.chars[weight]].sort().join('');
      if (!chars.trim()) continue;
      const sub = await subsetFont(FONTS[weight], chars, { targetFormat: 'woff2' });
      faces.push(`@font-face{font-family:JBM;font-weight:${weight};src:url(data:font/woff2;base64,${sub.toString('base64')}) format("woff2")}`);
    }
    const kf = [];
    const end = `${this.clearAt}%`;
    const gone = `${this.clearAt + 4}%,100%`;
    for (const [name, [type, start]] of this.anims) {
      const [hid, over, vis] = STATES[type];
      const s = this.pct(start);
      const o = this.pct(start + 0.24);
      const i = this.pct(start + (type === 'f' ? 0.3 : 0.4));
      kf.push(
        `@keyframes ${name}{${s > 0 ? `0%,${s}%` : '0%'}{${hid}}${over ? `${o}%{${over}}` : ''}${i}%{${vis}}${end}{${vis}}${gone}{${hid}}}`,
        `.${name}{animation:${name} ${dur}s infinite both}`,
      );
    }
    const style = [
      ...faces,
      'text{font-family:JBM,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}',
      '@media (prefers-reduced-motion:no-preference){',
      '[class]{transform-box:fill-box;transform-origin:center}',
      ...kf,
      ...this.css,
      '}',
    ].join('\n');
    const svg = [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(this.alt)}">`,
      `<title>${esc(this.alt)}</title>`,
      `<style>${style}</style>`,
      this.defs.length ? `<defs>${this.defs.join('')}</defs>` : '',
      `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="16" fill="${t.card}" stroke="${t.border}" stroke-width="2"/>`,
      ...this.body,
      '</svg>',
    ]
      .filter(Boolean)
      .join('\n');
    fs.writeFileSync(path.join(CARDS, `${this.file}-${t.name}.svg`), svg + '\n');
    return svg;
  }
}

// ---------------------------------------------------------------- data

function sampleData() {
  const r = rng('sample-' + config.username);
  const today = new Date();
  const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 364 - end.getUTCDay());
  const weeks = [];
  let total = 0;
  for (let d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    if (d.getUTCDay() === 0) weeks.push([]);
    const busy = Math.sin(weeks.length / 4.2) * 0.25 + 0.6;
    const count = r() < busy ? Math.floor(r() * r() * 14) : 0;
    total += count;
    weeks.at(-1).push({
      date: d.toISOString().slice(0, 10),
      weekday: d.getUTCDay(),
      count,
      level: count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 9 ? 3 : 4,
    });
  }
  return {
    stats: { commits: 1284, prs: 86, issues: 41, stars: 120, repos: 24 },
    languages: [
      { name: 'TypeScript', size: 62 },
      { name: 'JavaScript', size: 18 },
      { name: 'CSS', size: 11 },
      { name: 'HTML', size: 6 },
      { name: 'Shell', size: 3 },
    ],
    calendar: { total, weeks },
  };
}
const data = fetched || sampleData();

function streaks(weeks) {
  const days = weeks.flat();
  let best = { len: 0, start: -1, end: -1 };
  let run = 0;
  days.forEach((d, i) => {
    run = d.count > 0 ? run + 1 : 0;
    if (run > best.len) best = { len: run, start: i - run + 1, end: i };
  });
  // The current streak may end today, or yesterday if today has nothing yet.
  let i = days.length - 1;
  if (i >= 0 && days[i].count === 0) i--;
  const curEnd = i;
  while (i >= 0 && days[i].count > 0) i--;
  const current = { len: curEnd - i, start: i + 1, end: curEnd };
  return { days, best, current };
}

// ---------------------------------------------------------------- 1. header

const GLYPHS = {
  A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110',
  C: '01110 10001 10000 10000 10000 10001 01110', D: '11110 10001 10001 10001 10001 10001 11110',
  E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01110 10001 10000 10111 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001',
  I: '11111 00100 00100 00100 00100 00100 11111', J: '00111 00010 00010 00010 00010 10010 01100',
  K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10011 10001 10001 10001',
  O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000',
  Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100',
  U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 10001 01010 00100',
  W: '10001 10001 10001 10101 10101 11011 10001', X: '10001 10001 01010 00100 01010 10001 10001',
  Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111',
  0: '01110 10001 10011 10101 11001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110',
  2: '01110 10001 00001 00010 00100 01000 11111', 3: '11110 00001 00001 01110 00001 00001 11110',
  4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110',
  6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000',
  8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00010 01100',
  ' ': '00000 00000 00000 00000 00000 00000 00000', '.': '00000 00000 00000 00000 00000 00000 00100',
  '-': '00000 00000 00000 11111 00000 00000 00000', _: '00000 00000 00000 00000 00000 00000 11111',
};

const PHOTO = 40;
// The photo as a 40x40 grid of brightness values (0..1), plus which squares are plain background.
async function loadPhoto() {
  const file = path.join(DIR, config.avatar?.file || 'avatar.jpg');
  if (!fs.existsSync(file)) return null;
  let img = sharp(file).rotate();
  const meta = await sharp(file).metadata();
  const crop = config.avatar?.crop;
  if (crop) {
    const side = Math.min(meta.width, meta.height);
    const size = Math.max(8, Math.round(side * crop.size));
    const left = Math.min(meta.width - size, Math.max(0, Math.round(meta.width * crop.left)));
    const top = Math.min(meta.height - size, Math.max(0, Math.round(meta.height * crop.top)));
    img = img.extract({ left, top, width: size, height: size });
  }
  const raw = await img.resize(PHOTO, PHOTO, { fit: 'cover' }).greyscale().normalise().raw().toBuffer();
  const lum = Array.from(raw, (v) => v / 255);
  // Background = light squares connected to the edge of the photo.
  const bg = new Array(PHOTO * PHOTO).fill(false);
  const stack = [];
  for (let i = 0; i < PHOTO; i++) stack.push(i, (PHOTO - 1) * PHOTO + i, i * PHOTO, i * PHOTO + PHOTO - 1);
  while (stack.length) {
    const i = stack.pop();
    if (bg[i] || lum[i] < 0.86) continue;
    bg[i] = true;
    const x = i % PHOTO;
    if (x > 0) stack.push(i - 1);
    if (x < PHOTO - 1) stack.push(i + 1);
    if (i >= PHOTO) stack.push(i - PHOTO);
    if (i < PHOTO * (PHOTO - 1)) stack.push(i + PHOTO);
  }
  return { lum, bg };
}
const photo = await loadPhoto();

function header(t) {
  const name = String(config.name).toUpperCase().slice(0, 8);
  const c = new Card('header', 1280, 420, t, { dur: 14, alt: `${name}: ${config.role}` });
  const sq = t.squares;
  const shades = Array.from({ length: 7 }, (_, i) => ramp(sq.slice(1), i / 6));

  // Left: the photo, 40x40 squares.
  const cell = 9;
  const px = 30;
  const py = 30;
  const groups = new Map();
  const jitter = rng('photo');
  for (let y = 0; y < PHOTO; y++) {
    for (let x = 0; x < PHOTO; x++) {
      let fill = sq[0];
      if (photo) {
        const i = y * PHOTO + x;
        const l = photo.lum[i];
        if (!photo.bg[i]) {
          if (t.name === 'dark') fill = shades[Math.min(6, Math.floor(l * 7))];
          else if (l < 0.9) fill = shades[Math.min(6, Math.floor((1 - l) * 7.6))];
        }
      } else {
        // No photo yet: a plain head-and-shoulders shape.
        const dx = x - 19.5;
        const head = dx * dx + (y - 14) ** 2 < 72;
        const body = y > 25 && (dx * dx) / 225 + (y - 40) ** 2 / 196 < 1;
        if (head || body) fill = shades[3];
      }
      const cls = c.a('p', ((x + y) / 78) * 1.9 + jitter() * 0.25);
      if (!groups.has(fill)) groups.set(fill, []);
      groups.get(fill).push(`<rect class="${cls}" x="${px + x * cell}" y="${py + y * cell}" width="8" height="8" rx="2"/>`);
    }
  }
  for (const [fill, rects] of groups) c.add(`<g fill="${fill}">${rects.join('')}</g>`);

  // Right: the name on a grid that starts as a random contribution graph.
  const cols = name.length * 6 - 1 + 4;
  const rows = 11;
  const areaX = 430;
  const areaW = 820;
  const size = Math.min(20, Math.floor(areaW / cols));
  const gx = areaX;
  const gy = 46;
  const s = size - 4;
  const on = new Set();
  [...name].forEach((ch, k) => {
    const g = (GLYPHS[ch] || GLYPHS[' ']).split(' ');
    g.forEach((row, ry) => [...row].forEach((bit, rx) => bit === '1' && on.add(`${2 + k * 6 + rx},${2 + ry}`)));
  });
  const r = rng('name-' + name);
  const base = [];
  const lit = [];
  const clipRects = [];
  for (let x = 0; x < cols; x++) {
    for (let y = 0; y < rows; y++) {
      const v = r();
      const isOn = on.has(`${x},${y}`);
      // Squares around the name stay quiet, so the name is the brightest thing on the grid.
      const level = isOn ? (v < 0.4 ? 0 : v < 0.7 ? 1 : v < 0.9 ? 2 : 3) : v < 0.62 ? 0 : v < 0.94 ? 1 : 2;
      const X = gx + x * size;
      const Y = gy + y * size;
      const fill = sq[level];
      base.push(`<rect class="${c.a('p', r() * 1.3)}" x="${X}" y="${Y}" width="${s}" height="${s}" rx="3" fill="${fill}"/>`);
      if (isOn) {
        lit.push(`<rect class="${c.a('p', 1.7 + (x / cols) * 1.5)}" x="${X}" y="${Y}" width="${s}" height="${s}" rx="3"/>`);
        clipRects.push(`<rect x="${X}" y="${Y}" width="${s}" height="${s}" rx="3"/>`);
      }
    }
  }
  c.add(...base, `<g fill="${sq[t.name === 'dark' ? 4 : 3]}">${lit.join('')}</g>`);

  // A soft light that sweeps across the name once it is lit.
  const gw = cols * size;
  c.defs.push(
    `<clipPath id="nm">${clipRects.join('')}</clipPath>`,
    `<linearGradient id="sw" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity="${t.name === 'dark' ? 0.55 : 0.7}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
  );
  c.add(`<g clip-path="url(#nm)"><rect class="sweep" x="${gx - 160}" y="${gy}" width="160" height="${rows * size}" fill="url(#sw)" opacity="0"/></g>`);
  const a = c.pct(3.4);
  const b = c.pct(4.9);
  const a2 = c.pct(8.2);
  const b2 = c.pct(9.7);
  c.css.push(
    `@keyframes sweep{0%,${a}%{opacity:0;transform:translateX(0)}${n(a + 0.4)}%{opacity:1;transform:translateX(0)}${b}%{opacity:1;transform:translateX(${gw + 160}px)}${n(b + 0.4)}%,${a2}%{opacity:0;transform:translateX(0)}${n(a2 + 0.4)}%{opacity:1;transform:translateX(0)}${b2}%{opacity:1;transform:translateX(${gw + 160}px)}${n(b2 + 0.4)}%,100%{opacity:0;transform:translateX(${gw + 160}px)}}`,
    `.sweep{animation:sweep ${c.dur}s infinite both linear;transform-box:view-box}`,
  );

  c.text(gx, 322, config.role, { size: 28, weight: 700, cls: c.a('f', 2.6) });
  const where = ['@' + config.username, config.location].filter(Boolean).join('  ·  ');
  c.text(gx, 362, where, { size: 20, fill: t.sub, cls: c.a('f', 2.9) });
  return c;
}

// ---------------------------------------------------------------- 2. about

function about(t) {
  const lines = config.about.slice(0, 6);
  const top = 104;
  const gap = 48;
  const c = new Card('about', 1280, top + (lines.length - 1) * gap + 50, t, {
    alt: 'About: ' + lines.map((l) => l.message).join('. '),
  });
  c.title('$ git log --graph --oneline');
  const gx = 46;
  const len = (lines.length - 1) * gap;
  if (len > 0) {
    c.add(`<path class="branch" d="M${gx} ${top - 7}v${len}" stroke="${t.squares[2]}" stroke-width="3" fill="none" stroke-dasharray="${len}"/>`);
    const s = c.pct(0.4);
    const e = c.pct(0.4 + lines.length * 0.5);
    c.css.push(
      `@keyframes branch{0%,${s}%{stroke-dashoffset:${len};opacity:1}${e}%{stroke-dashoffset:0;opacity:1}${c.clearAt}%{stroke-dashoffset:0;opacity:1}${c.clearAt + 4}%,100%{stroke-dashoffset:0;opacity:0}}`,
      `.branch{animation:branch ${c.dur}s infinite both linear}`,
    );
  }
  lines.forEach((line, i) => {
    const y = top + i * gap;
    const at = 0.4 + i * 0.5;
    const hash = crypto.createHash('sha1').update(line.message).digest('hex').slice(0, 7);
    c.rect(gx - 8, y - 15, 16, 16, i === 0 ? t.squares[4] : t.squares[3], { rx: 4, cls: c.a('p', at) });
    const f = c.a('f', at + 0.1);
    let x = 78;
    c.text(x, y, hash, { size: 20, fill: t.squares[t.name === 'dark' ? 4 : 3], cls: f });
    x += 8 * 12;
    if (i === 0) {
      c.text(x, y, '(HEAD -> main)', { size: 20, weight: 700, fill: t.squares[t.name === 'dark' ? 4 : 3], cls: f });
      x += 15 * 12;
    }
    const dateW = line.date.length * 10.8;
    const room = Math.floor((1250 - dateW - 30 - x) / 12);
    c.text(x, y, clip(line.message, room), { size: 20, cls: f });
    c.text(1250, y, line.date, { size: 18, fill: t.sub, anchor: 'end', cls: f });
  });
  return c;
}

// ---------------------------------------------------------------- 3. stack

function stack(t) {
  const tools = config.stack.slice(0, 16);
  const per = 8;
  const tile = 140;
  const gap = (1280 - 60 - per * tile) / (per - 1);
  const rows = Math.ceil(tools.length / per);
  const top = 68;
  const c = new Card('stack', 1280, top + rows * tile + (rows - 1) * gap + 30, t, { alt: 'Stack: ' + tools.join(', ') });
  c.title('stack');
  tools.forEach((tool, i) => {
    const x = 30 + (i % per) * (tile + gap);
    const y = top + Math.floor(i / per) * (tile + gap);
    const cls = c.a('x', 0.3 + i * 0.14);
    c.add(`<g class="${cls}">`);
    c.rect(x, y, tile, tile, t.squares[0], { rx: 10, extra: ` stroke="${t.border}" stroke-width="1.5"` });
    c.add(icon(tool, x + tile / 2 - 24, y + 30, 48, t.text));
    c.text(x + tile / 2, y + 114, clip(tool, 12), { size: 17, anchor: 'middle' });
    c.rect(x + tile - 20, y + 10, 10, 10, t.squares[3], { rx: 2 });
    c.add('</g>');
  });
  return c;
}

// ---------------------------------------------------------------- 4. stats

function stats(t) {
  const items = [
    ['commits', data.stats.commits],
    ['PRs', data.stats.prs],
    ['issues', data.stats.issues],
    ['stars', data.stats.stars],
    ['repos', data.stats.repos],
  ];
  const c = new Card('stats', 630, 360, t, { alt: 'Stats: ' + items.map(([k, v]) => `${v} ${k}`).join(', ') });
  c.title('stats');
  c.sampleLabel();
  const max = Math.max(1, ...items.map(([, v]) => v));
  const colW = (630 - 60) / items.length;
  const base = 300;
  const bw = 58;
  const bh = 16;
  const pitch = 20;
  items.forEach(([label, value], i) => {
    const cx = 30 + colW * i + colW / 2;
    // Log scale, so 3 next to 3000 still shows as a tower.
    const blocks = value <= 0 ? 0 : Math.max(1, Math.round((Math.log10(value + 1) / Math.log10(max + 1)) * 10));
    const start = 0.3 + i * 0.3;
    c.rect(cx - bw / 2, base + 2, bw, 3, t.border, { rx: 1 });
    for (let b = 0; b < blocks; b++) {
      const fill = b === blocks - 1 ? t.squares[4] : ramp(t.squares.slice(1, 4), blocks > 1 ? b / (blocks - 1) : 1);
      c.rect(cx - bw / 2, base - (b + 1) * pitch + (pitch - bh), bw, bh, fill, { rx: 3, cls: c.a('d', start + b * 0.09) });
    }
    c.text(cx, base - blocks * pitch - 8, compact(value), { size: 22, weight: 700, anchor: 'middle', cls: c.a('f', start + blocks * 0.09 + 0.1) });
    c.text(cx, base + 32, label, { size: 17, fill: t.sub, anchor: 'middle' });
  });
  return c;
}

// ---------------------------------------------------------------- 5. languages

function languageShares() {
  const total = data.languages.reduce((s, l) => s + l.size, 0);
  if (!total) return [];
  let list = data.languages.map((l) => ({ name: l.name, exact: (l.size / total) * 100 }));
  const main = list.filter((l) => l.exact >= 1).slice(0, 5);
  const rest = 100 - main.reduce((s, l) => s + l.exact, 0);
  list = rest > 0.5 ? [...main, { name: 'Other', exact: rest }] : main;
  // Round to whole squares that add up to exactly 100.
  list.forEach((l) => (l.pct = Math.floor(l.exact)));
  let left = 100 - list.reduce((s, l) => s + l.pct, 0);
  [...list].sort((a, b) => (b.exact % 1) - (a.exact % 1)).forEach((l) => left-- > 0 && l.pct++);
  return list.filter((l) => l.pct > 0);
}

function languages(t) {
  const list = languageShares();
  const c = new Card('languages', 630, 360, t, {
    alt: 'Languages: ' + (list.map((l) => `${l.name} ${l.pct}%`).join(', ') || 'no public code yet'),
  });
  c.title('languages');
  c.sampleLabel();
  const sq = t.squares;
  const colors = [sq[3], sq[4], sq[2], sq[1], t.sub, t.border];
  const cell = 27;
  const gx = 30;
  const gy = 66;
  const owner = [];
  list.forEach((l, i) => owner.push(...new Array(l.pct).fill(i)));
  for (let i = 0; i < 100; i++) {
    const x = gx + (i % 10) * cell;
    const y = gy + Math.floor(i / 10) * cell;
    const fill = owner[i] === undefined ? sq[0] : colors[owner[i]];
    c.rect(x, y, 23, 23, fill, { rx: 4, cls: c.a('p', 0.2 + i * 0.024) });
  }
  const lx = gx + 10 * cell + 26;
  if (!list.length) c.text(lx, gy + 30, 'No public code yet', { size: 18, fill: t.sub });
  let at = 0;
  list.forEach((l, i) => {
    const y = gy + 20 + i * 44;
    const cls = c.a('f', 0.3 + at * 0.024);
    at += l.pct;
    c.rect(lx, y - 15, 16, 16, colors[i], { rx: 3, cls });
    c.text(lx + 28, y, clip(l.name, 13), { size: 18, cls });
    c.text(600, y, l.pct + '%', { size: 18, weight: 700, anchor: 'end', cls });
  });
  return c;
}

// ---------------------------------------------------------------- 6. streak

function streak(t) {
  const { weeks } = data.calendar;
  const { days, best, current } = streaks(weeks);
  const range = (s) => (s.len ? (s.len === 1 ? fmtDate(days[s.start].date) : `${fmtDate(days[s.start].date)} - ${fmtDate(days[s.end].date)}`) : 'No streak yet');
  const c = new Card('streak', 1280, 336, t, {
    dur: 14,
    alt: `${data.calendar.total} contributions in the last year. Current streak ${current.len} days, longest streak ${best.len} days.`,
  });
  c.title('contributions');
  const sq = t.squares;
  const pitch = 18;
  const gx = 30;
  const gy = 96;
  const bestDates = new Set(days.slice(best.start, best.end + 1).map((d) => d.date));
  const hl = [];
  const perDay = best.len ? Math.min(0.09, 3 / best.len) : 0;
  let k = 0;
  let lastMonth = -1;
  weeks.forEach((week, wi) => {
    const m = Number(week[0].date.slice(5, 7)) - 1;
    if (m !== lastMonth && wi < weeks.length - 2) {
      if (lastMonth !== -1 || Number(week[0].date.slice(8, 10)) <= 7) c.text(gx + wi * pitch, gy - 12, MONTHS[m], { size: 14, fill: t.sub });
      lastMonth = m;
    }
    for (const d of week) {
      const x = gx + wi * pitch;
      const y = gy + d.weekday * pitch;
      c.rect(x, y, 15, 15, sq[d.level], { rx: 3, cls: c.a('p', 0.2 + (wi / weeks.length) * 1.7 + d.weekday * 0.03) });
      if (bestDates.has(d.date)) {
        hl.push(
          `<rect class="${c.a('p', 2.5 + k++ * perDay)}" x="${x}" y="${y}" width="15" height="15" rx="3" fill="${sq[4]}" stroke="${t.text}" stroke-width="2"/>`,
        );
      }
    }
  });
  c.add(...hl);
  // Legend
  const ly = gy + 7 * pitch + 28;
  c.text(gx, ly, 'Less', { size: 14, fill: t.sub });
  sq.forEach((fill, i) => c.rect(gx + 44 + i * pitch, ly - 13, 15, 15, fill, { rx: 3 }));
  c.text(gx + 44 + 5 * pitch + 6, ly, 'More', { size: 14, fill: t.sub });
  c.rect(gx + 220, ly - 13, 15, 15, sq[4], { rx: 3, extra: ` stroke="${t.text}" stroke-width="2"` });
  c.text(gx + 244, ly, 'longest streak', { size: 14, fill: t.sub });

  // Numbers beside the graph
  const first = days[0]?.date;
  const last = days.at(-1)?.date;
  const col = [
    [compact(data.calendar.total), 'total contributions', first ? `${fmtDate(first)} - ${fmtDate(last)}` : ''],
    [`${current.len} ${current.len === 1 ? 'day' : 'days'}`, 'current streak', range(current)],
    [`${best.len} ${best.len === 1 ? 'day' : 'days'}`, 'longest streak', range(best)],
  ];
  const sx = 1012;
  col.forEach(([big, label, dates], i) => {
    const y = 104 + i * 80;
    const cls = c.a('f', 0.6 + i * 0.3);
    c.text(sx, y, big, { size: 28, weight: 700, fill: i === 2 ? sq[t.name === 'dark' ? 4 : 3] : t.text, cls });
    c.text(sx, y + 23, label, { size: 16, cls });
    c.text(sx, y + 43, dates, { size: 13, fill: t.sub, cls });
  });
  c.sampleLabel();
  return c;
}

// ---------------------------------------------------------------- 7. projects

function projectsHeading(t) {
  const c = new Card('projects', 1280, 72, t, { alt: 'Projects' });
  c.text(30, 44, 'projects', { size: 20, weight: 700 });
  const r = rng('projects');
  for (let i = 0; i < 52; i++) {
    const v = r();
    c.rect(1250 - 15 - i * 20, 28, 15, 15, t.squares[v < 0.45 ? 0 : v < 0.7 ? 1 : v < 0.88 ? 2 : 3], { rx: 3, cls: c.a('p', 0.1 + i * 0.035) });
  }
  return c;
}

function project(t, p, i) {
  const c = new Card(`project-${i + 1}`, 630, 216, t, { alt: `${p.name}: ${p.description}` });
  const sq = t.squares;
  const r = rng('project-' + p.name);
  // A small patch of squares in the corner, different for every project.
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 6; x++) {
      const v = r();
      c.rect(600 - 15 - x * 19, 26 + y * 19, 15, 15, sq[v < 0.4 ? 0 : v < 0.65 ? 1 : v < 0.85 ? 2 : 3], { rx: 3, cls: c.a('p', 0.2 + (x + y) * 0.1) });
    }
  }
  c.rect(30, 34, 18, 18, sq[3], { rx: 4, cls: c.a('p', 0.2) });
  c.text(60, 51, clip(p.name, 24), { size: 24, weight: 700, cls: c.a('f', 0.3) });
  wrap(p.description, 50)
    .slice(0, 3)
    .forEach((line, k) => c.text(30, 96 + k * 26, line, { size: 18, fill: t.sub, cls: c.a('f', 0.5 + k * 0.15) }));
  const y = 184;
  const f = c.a('f', 1);
  let x = 30;
  if (p.language) {
    c.rect(x, y - 14, 15, 15, sq[t.name === 'dark' ? 4 : 3], { rx: 3, cls: f });
    c.text(x + 24, y, p.language, { size: 16, cls: f });
    x += 24 + p.language.length * 9.6 + 22;
  }
  (p.tags || []).slice(0, 3).forEach((tag, k) => {
    const w = tag.length * 9 + 22;
    if (x + w > 600) return;
    const cls = c.a('p', 1.1 + k * 0.15);
    c.add(`<g class="${cls}">`);
    c.rect(x, y - 20, w, 28, sq[0], { rx: 5, extra: ` stroke="${t.border}" stroke-width="1.5"` });
    c.text(x + w / 2, y - 1, tag, { size: 15, fill: t.sub, anchor: 'middle' });
    c.add('</g>');
    x += w + 10;
  });
  return c;
}

// ---------------------------------------------------------------- 8. links

function link(t, l, i) {
  const c = new Card(`link-${i + 1}`, 300, 88, t, { dur: 10, alt: l.label });
  const tw = l.label.length * 13.2;
  const x = (300 - (30 + 14 + tw)) / 2;
  c.add(icon(l.icon || l.label, x, 29, 30, t.text, c.a('p', 0.2 + i * 0.15)));
  c.text(x + 44, 52, l.label, { size: 22, weight: 700, cls: c.a('f', 0.35 + i * 0.15) });
  [0, 1, 2].forEach((k) => c.rect(270 - k * 13, 14, 9, 9, t.squares[3 - k], { rx: 2, cls: c.a('p', 0.5 + i * 0.15 + k * 0.1) }));
  return c;
}

// ---------------------------------------------------------------- 9. footer

function footer(t) {
  const c = new Card('footer', 1280, 156, t, { dur: 10, alt: 'git push origin main: Everything up-to-date' });
  c.text(30, 50, '$ git push origin main', { size: 20, cls: c.a('f', 0.2) });
  const count = 47;
  for (let i = 0; i < count; i++) {
    c.rect(30 + i * 26, 72, 20, 20, t.squares[0], { rx: 4 });
    c.rect(30 + i * 26, 72, 20, 20, ramp(t.squares.slice(2), i / (count - 1)), { rx: 4, cls: c.a('p', 0.7 + i * 0.05) });
  }
  c.text(30, 128, 'Everything up-to-date', { size: 20, weight: 700, fill: t.squares[t.name === 'dark' ? 4 : 3], cls: c.a('f', 0.7 + count * 0.05 + 0.3) });
  c.text(1250, 128, '@' + config.username, { size: 16, fill: t.sub, anchor: 'end', cls: c.a('f', 0.7 + count * 0.05 + 0.5) });
  return c;
}

// ---------------------------------------------------------------- build

const projects = config.projects.slice(0, 4);
const links = config.links.slice(0, 4);

fs.rmSync(CARDS, { recursive: true, force: true });
fs.mkdirSync(CARDS, { recursive: true });

const alts = {};
let count = 0;
for (const name of ['light', 'dark']) {
  const t = { name, ...config.colors[name] };
  const cards = [
    header(t),
    about(t),
    stack(t),
    stats(t),
    languages(t),
    streak(t),
    projectsHeading(t),
    ...projects.map((p, i) => project(t, p, i)),
    ...links.map((l, i) => link(t, l, i)),
    footer(t),
  ];
  for (const c of cards) {
    const svg = await c.render();
    // Cheap validity checks: balanced tags and nothing GitHub would strip.
    const open = (svg.match(/<(g|svg|text|defs|clipPath|linearGradient|style|title)[\s>]/g) || []).length;
    const close = (svg.match(/<\/(g|svg|text|defs|clipPath|linearGradient|style|title)>/g) || []).length;
    if (open !== close) throw new Error(`${c.file}-${name}.svg has unbalanced tags (${open} open, ${close} closed)`);
    if (/<script|href=|url\(http/i.test(svg)) throw new Error(`${c.file}-${name}.svg uses something GitHub does not allow`);
    alts[c.file] = c.alt;
    count++;
  }
}

// ---------------------------------------------------------------- README

const pic = (file, width) =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${file}-dark.svg"><img src="profile/cards/${file}-light.svg" width="${width}" alt="${esc(alts[file])}"></picture>`;
const linked = (url, inner) => `<a href="${esc(url)}">${inner}</a>`;

const readme = [
  `<!-- Generated by profile/render.mjs. Edit profile/config.json instead. -->`,
  `<p align="center">${pic('header', '100%')}</p>`,
  `<p align="center">${pic('about', '100%')}</p>`,
  `<p align="center">${pic('stack', '100%')}</p>`,
  `<p align="center">\n${pic('stats', '49%')}\n${pic('languages', '49%')}\n</p>`,
  `<p align="center">${pic('streak', '100%')}</p>`,
  `<p align="center">${pic('projects', '100%')}</p>`,
  ...Array.from({ length: Math.ceil(projects.length / 2) }, (_, row) => {
    const pair = projects.slice(row * 2, row * 2 + 2).map((p, k) => linked(p.url, pic(`project-${row * 2 + k + 1}`, '49%')));
    return `<p align="center">\n${pair.join('\n')}\n</p>`;
  }),
  links.length ? `<p align="center">\n${links.map((l, i) => linked(l.url, pic(`link-${i + 1}`, '23%'))).join('\n')}\n</p>` : '',
  `<p align="center">${pic('footer', '100%')}</p>`,
]
  .filter(Boolean)
  .join('\n\n');
fs.writeFileSync(path.join(ROOT, 'README.md'), readme + '\n');

console.log(`Rendered ${count} cards (${SAMPLE ? 'sample data' : 'real GitHub data'}) and wrote README.md.`);
if (!photo) console.log('No photo found at profile/avatar.jpg: the header shows a placeholder shape.');
