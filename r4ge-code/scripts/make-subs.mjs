#!/usr/bin/env node
/**
 * Build subtitle files from the VO script + measured word timings.
 *
 *   node scripts/make-subs.mjs ep01                          # placement: vo-placement.json or targetStart
 *   node scripts/make-subs.mjs ep01 '{"02_valentino": 240}'  # placement JSON inline (line id -> start frame)
 *   node scripts/make-subs.mjs ep01 path/to/placement.json   # placement JSON file
 *
 * Reads  src/episodes/<ep>/vo-script.json, src/episodes/<ep>/vo-timings.json,
 *        optional src/episodes/<ep>/vo-placement.json ({lineId: startFrame}; ids missing from it
 *        fall back to round(targetStart * fps)).
 * Writes public/subtitles/<ep>.srt and public/subtitles/<ep>.vtt
 *
 * Rules: max 2 lines per cue, <= 32 characters per line, sentence case (the script's `text`
 * casing, word-for-word parallel to the uppercase `caption`). Long VO lines are split into several
 * cues at punctuation where possible; cue times come from the aligned caption words.
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAX_CHARS = 32;
const MAX_LINES = 2;
const TAIL_SEC = 0.25; // keep a cue up a little after the last word
const MIN_CUE_SEC = 0.8;

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

/** Words under a censor beep (vo-script.json "beeps") are never printed. */
let beeps = {};
const censor = (id, caption, shown) => ([beeps[id] ?? []].flat().some((b) => b.word === caption) ? shown.replace(/^[^\s'’.,?!]+/, '[beep]') : shown);

/** Resolve {lineId: startFrame} from an argv value (inline JSON or a file), vo-placement.json, or targetStart. */
export const resolvePlacement = (episode, script, fps, arg) => {
  let given = {};
  if (arg) {
    given = arg.trim().startsWith('{') ? JSON.parse(arg) : readJson(path.resolve(arg));
  } else {
    const p = path.join(ROOT, 'src', 'episodes', episode, 'vo-placement.json');
    if (fs.existsSync(p)) given = readJson(p);
  }
  return Object.fromEntries(script.lines.map((l) => [l.id, given[l.id] ?? Math.round(l.targetStart * fps)]));
};

/** Greedy chunking of words into cues of <= MAX_LINES x MAX_CHARS, preferring punctuation breaks. */
const chunkWords = (words) => {
  const cap = MAX_CHARS * MAX_LINES - 2;
  const chunks = [];
  let cur = [];
  const len = (ws) => ws.map((w) => w.text).join(' ').length;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (cur.length && (len([...cur, w]) > cap || !fitsTwoLines([...cur, w]))) {
      // back off to the last punctuation inside the chunk if it is not too early
      let cut = cur.length;
      for (let k = cur.length - 1; k >= Math.ceil(cur.length * 0.3); k--) {
        if (/[,.?!…:]$|\.\.\.$/.test(cur[k].text)) {
          cut = k + 1;
          break;
        }
      }
      chunks.push(cur.slice(0, cut));
      cur = cur.slice(cut);
    }
    cur.push(w);
    // a finished sentence ends the cue (one thought per subtitle)
    if (/[.?!]$/.test(w.text) && !/\.\.\.$/.test(w.text) && i < words.length - 1) {
      chunks.push(cur);
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur);
  return chunks;
};

/** Split a chunk's text into <= 2 balanced lines of <= MAX_CHARS. */
const wrap = (ws) => {
  const text = ws.map((w) => w.text).join(' ');
  if (text.length <= MAX_CHARS) return [text];
  let best = null;
  for (let k = 1; k < ws.length; k++) {
    const a = ws.slice(0, k).map((w) => w.text).join(' ');
    const b = ws.slice(k).map((w) => w.text).join(' ');
    if (a.length > MAX_CHARS || b.length > MAX_CHARS) continue;
    const punct = /[,.?!…:]$/.test(ws[k - 1].text) ? -6 : 0; // prefer breaking after punctuation
    const score = Math.abs(a.length - b.length) + punct;
    if (!best || score < best.score) best = {score, lines: [a, b]};
  }
  return best ? best.lines : null;
};
const fitsTwoLines = (ws) => wrap(ws) !== null;

const ts = (sec, sep) => {
  const ms = Math.max(0, Math.round(sec * 1000));
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const r = ms % 1000;
  const p = (n, d = 2) => String(n).padStart(d, '0');
  return `${p(h)}:${p(m)}:${p(s)}${sep}${p(r, 3)}`;
};

/** Build the cue list. Exported for reuse (e.g. by the lead's render scripts). */
export const buildCues = (episode = 'ep01', placementArg) => {
  const dir = path.join(ROOT, 'src', 'episodes', episode);
  const script = readJson(path.join(dir, 'vo-script.json'));
  beeps = script.beeps ?? {};
  const timings = readJson(path.join(dir, 'vo-timings.json'));
  const fps = timings.fps ?? 30;
  const placement = resolvePlacement(episode, script, fps, placementArg);
  const warnings = [];
  const cues = [];
  for (const line of script.lines) {
    if (line.subtitles === false) continue; // e.g. Ep02's duplicate overlapping "Done!" takes
    const t = timings.lines.find((x) => x.id === line.id);
    if (!t) {
      warnings.push(`no timings for ${line.id}`);
      continue;
    }
    const t0 = placement[line.id] / fps;
    const textToks = line.text.split(/\s+/);
    const capToks = line.caption.split(/\s+/);
    const useText = textToks.length === capToks.length && capToks.length === t.words.length;
    const words = t.words.map((w, i) => ({
      text: censor(line.id, w.text, useText ? textToks[i] : w.text).replace(/\.\.\.$/, '…'),
      start: t0 + w.startSec,
      end: t0 + w.endSec,
    }));
    const chunks = chunkWords(words);
    // a lone censor token joins the chunk before it
    if (chunks.length > 1 && chunks[chunks.length - 1].every((w) => /^\[BEEP\]/.test(w.text))) chunks[chunks.length - 2].push(...chunks.pop());
    for (const [ci, ch] of chunks.entries()) {
      const shown = ch.filter((w) => !/^\[BEEP\]/.test(w.text));
      const beep = shown.length < ch.length;
      let lines = wrap(shown) ?? [shown.map((w) => w.text).join(' ')];
      if (beep) lines[lines.length - 1] += ' [BEEP]!';
      // non-English line: the English meaning goes under the last romanised cue (one extra line)
      if (line.translation && ci === chunks.length - 1) lines = [...lines, `(${line.translation})`];
      cues.push({id: line.id, start: ch[0].start, end: Math.max(ch[ch.length - 1].end + TAIL_SEC, ch[0].start + MIN_CUE_SEC), lines, voEnd: t0 + t.durationSec});
    }
  }
  cues.sort((a, b) => a.start - b.start);
  for (let i = 0; i < cues.length - 1; i++) {
    if (cues[i].end > cues[i + 1].start - 0.04) cues[i].end = Math.max(cues[i].start + 0.2, cues[i + 1].start - 0.04);
    if (cues[i].id !== cues[i + 1].id && cues[i].voEnd > cues[i + 1].start + 1e-6) {
      warnings.push(`VO overlap: ${cues[i].id} ends ${cues[i].voEnd.toFixed(2)}s but ${cues[i + 1].id} starts ${cues[i + 1].start.toFixed(2)}s`);
    }
  }
  return {cues, warnings};
};

export const toSrt = (cues) => cues.map((c, i) => `${i + 1}\n${ts(c.start, ',')} --> ${ts(c.end, ',')}\n${c.lines.join('\n')}\n`).join('\n');
export const toVtt = (cues) => 'WEBVTT\n\n' + cues.map((c) => `${ts(c.start, '.')} --> ${ts(c.end, '.')}\n${c.lines.join('\n')}\n`).join('\n');

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const episode = process.argv[2] ?? 'ep01';
  const {cues, warnings} = buildCues(episode, process.argv[3]);
  const out = path.join(ROOT, 'public', 'subtitles');
  fs.mkdirSync(out, {recursive: true});
  fs.writeFileSync(path.join(out, `${episode}.srt`), toSrt(cues));
  fs.writeFileSync(path.join(out, `${episode}.vtt`), toVtt(cues));
  console.log(`wrote public/subtitles/${episode}.srt + .vtt (${cues.length} cues)`);
  for (const w of warnings) console.warn('WARN', w);
}
