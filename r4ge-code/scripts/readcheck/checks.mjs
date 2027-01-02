/**
 * readcheck rules (pure functions, no browser). Thresholds follow the explainer-video readcheck
 * gate (doorlessai/explainer-video core/render/readcheck.mjs + dual-aspect-qa.md), adapted to a
 * frame-accurate Remotion timeline.
 */

export const DEFAULTS = {
  minOpacity: 0.45, // text below this effective opacity is treated as not visible
  edgePad: 14, // px: text must stay at least this far inside the frame
  safe: {x0: 72, y0: 140, x1: 1008, y1: 1700}, // 9:16 safe zone (Reels/Shorts UI chrome)
  safeRef: {width: 1080, height: 1920}, // the safe zone above is defined at this size and scaled
  overlapMax: 0.32, // intersection / smaller box area
  blankStd: 4.5, // grayscale std below this = blank frame
  staticDiff: 1.2, // mean abs grayscale diff between consecutive samples below this = static
  minStaticSec: 1, // static stretches shorter than this are listed in shortStatic only
  patternRepeat: 6, // same text repeated >= N times in one frame = decorative pattern / texture
  minLinePx: 9, // text whose rendered line box is shorter than this (≈ 7.5 px type) is texture, not copy
  sceneryCover: 0.95, // SVG text inside an <svg> covering >= this share of the frame = scenery
  occludedShare: 0.67, // text whose hit-test grid is covered by an opaque layer at >= this share
  stampAngle: 6, // overlapping texts whose rotations differ by >= this many degrees = stamp
  probeFrames: 3, // motion probe distance for edge/overlap/safe findings
  movePx: 12, // a text that moves >= this over probeFrames is in transit (enter/exit animation)
  includeScenery: false,
};

export const boxArea = (b) => Math.max(0, b.x1 - b.x0) * Math.max(0, b.y1 - b.y0);

export function overlapRatio(a, b) {
  const iw = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
  const ih = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  if (iw <= 0 || ih <= 0) return 0;
  return (iw * ih) / Math.max(1, Math.min(boxArea(a), boxArea(b)));
}

const iou = (a, b) => {
  const iw = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
  const ih = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  if (iw <= 0 || ih <= 0) return 0;
  const inter = iw * ih;
  return inter / (boxArea(a) + boxArea(b) - inter);
};

export function safeZoneFor(width, height, cfg = DEFAULTS) {
  const sx = width / cfg.safeRef.width;
  const sy = height / cfg.safeRef.height;
  return {x0: cfg.safe.x0 * sx, y0: cfg.safe.y0 * sy, x1: cfg.safe.x1 * sx, y1: cfg.safe.y1 * sy};
}

/**
 * Mark texts that are decoration rather than copy, so they are excluded from all checks.
 * Each excluded text gets `decor: <reason>`; see docs/QA.md "Known exclusions".
 */
export function classify(texts, W, H, cfg = DEFAULTS) {
  for (const t of texts) delete t.decor;
  const counts = new Map();
  for (const t of texts) {
    const k = t.text.toLowerCase();
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  const frameArea = W * H;
  for (const t of texts) {
    if (t.occluded >= cfg.occludedShare) {
      t.decor = 'occluded';
      continue;
    }
    if (t.id) continue; // explicit data-rc is always checked
    if (counts.get(t.text.toLowerCase()) >= cfg.patternRepeat) t.decor = 'pattern';
    else if ((t.lineH ?? t.y1 - t.y0) < cfg.minLinePx) t.decor = 'micro';
    else if (!cfg.includeScenery && t.svg && t.svgBox) {
      const b = t.svgBox;
      const cover = (Math.max(0, Math.min(b.x1, W) - Math.max(b.x0, 0)) * Math.max(0, Math.min(b.y1, H) - Math.max(b.y0, 0))) / frameArea;
      if (cover >= cfg.sceneryCover) t.decor = 'scenery';
    }
  }
  return texts;
}

const label = (t) => (t.id ? `#${t.id} ` : '') + `"${t.text.slice(0, 48)}"`;
const rb = (b) => ({x0: Math.round(b.x0), y0: Math.round(b.y0), x1: Math.round(b.x1), y1: Math.round(b.y1)});

/** Per-frame text checks. Returns a list of issues {type, severity, key, msg, boxes}. */
export function checkTexts(snap, cfg = DEFAULTS) {
  const {width: W, height: H} = snap;
  const safe = safeZoneFor(W, H, cfg);
  const pad = cfg.edgePad;
  const issues = [];
  const texts = snap.texts.filter((t) => !t.decor);

  for (const t of texts) {
    if (t.allowEdge) continue;
    const sides = [];
    if (t.x0 < pad) sides.push(t.x0 < 0 ? 'crosses left' : 'left');
    if (t.x1 > W - pad) sides.push(t.x1 > W ? 'crosses right' : 'right');
    if (t.y0 < pad) sides.push(t.y0 < 0 ? 'crosses top' : 'top');
    if (t.y1 > H - pad) sides.push(t.y1 > H ? 'crosses bottom' : 'bottom');
    if (sides.length) {
      issues.push({
        type: 'edge',
        severity: 'fail',
        key: `edge|${t.id || t.text}`,
        text: t.text,
        id: t.id,
        msg: `${label(t)} ${sides.join(', ')} edge (box ${Math.round(t.x0)},${Math.round(t.y0)}–${Math.round(t.x1)},${Math.round(t.y1)})`,
        boxes: [rb(t)],
        _refs: [t],
      });
      continue; // don't double-report the same box as a safe-zone warning
    }
    const out = [];
    if (t.x0 < safe.x0) out.push(`left ${Math.round(safe.x0 - t.x0)}px`);
    if (t.x1 > safe.x1) out.push(`right ${Math.round(t.x1 - safe.x1)}px`);
    if (t.y0 < safe.y0) out.push(`top ${Math.round(safe.y0 - t.y0)}px`);
    if (t.y1 > safe.y1) out.push(`bottom ${Math.round(t.y1 - safe.y1)}px`);
    if (out.length) {
      issues.push({
        type: 'safe',
        severity: 'warn',
        key: `safe|${t.id || t.text}`,
        text: t.text,
        id: t.id,
        msg: `${label(t)} outside safe zone: ${out.join(', ')}`,
        boxes: [rb(t)],
        _refs: [t],
      });
    }
  }

  for (let i = 0; i < texts.length; i++) {
    for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i];
      const b = texts[j];
      if (a.allowOverlap || b.allowOverlap) continue;
      const r = overlapRatio(a, b);
      if (r <= cfg.overlapMax) continue;
      // stacked copies of the same string (outline / shadow / glow layers) are one visual
      if (a.text.toLowerCase() === b.text.toLowerCase() && iou(a, b) > 0.6) continue;
      // a rotated stamp / sticker slapped across other copy is a deliberate overlay
      if (Math.abs((a.angle || 0) - (b.angle || 0)) >= cfg.stampAngle) continue;
      const [p, q] = [a, b].sort((x, y) => (x.text < y.text ? -1 : 1));
      issues.push({
        type: 'overlap',
        severity: 'fail',
        key: `overlap|${p.id || p.text}|${q.id || q.text}`,
        text: `${p.text} ⨯ ${q.text}`,
        msg: `${label(a)} overlaps ${label(b)} by ${Math.round(r * 100)}% of the smaller box`,
        ratio: Math.round(r * 100) / 100,
        boxes: [rb(a), rb(b)],
        _refs: [a, b],
      });
    }
  }
  return issues;
}

/** Collapse a sorted list of sampled frames into "a–b" ranges over consecutive samples. */
export function frameRanges(frames, sampled) {
  const idx = new Map(sampled.map((f, i) => [f, i]));
  const sorted = [...new Set(frames)].sort((a, b) => a - b);
  const ranges = [];
  for (const f of sorted) {
    const last = ranges[ranges.length - 1];
    if (last && idx.get(f) === idx.get(last.to) + 1) last.to = f;
    else ranges.push({from: f, to: f});
  }
  return ranges;
}

export const fmtRanges = (ranges) => ranges.map((r) => (r.from === r.to ? `${r.from}` : `${r.from}–${r.to}`)).join(', ');

const keyOf = (t) => `${t.kind}|${t.path}|${t.text}`;
const findMatch = (t, list) => {
  let best = null;
  let bd = Infinity;
  for (const u of list) {
    if (keyOf(u) !== keyOf(t)) continue;
    const d = Math.abs(u.x0 - t.x0) + Math.abs(u.y0 - t.y0);
    if (d < bd) {
      bd = d;
      best = u;
    }
  }
  return best;
};
const moved = (a, b) => Math.max(Math.abs(a.x0 - b.x0), Math.abs(a.y0 - b.y0), Math.abs(a.x1 - b.x1), Math.abs(a.y1 - b.y1));

/**
 * Motion probe: given the texts of the same composition a few frames later, mark edge / safe /
 * overlap findings whose texts are mid-animation (entering, exiting, popping, fading) as
 * transient. Returns nothing; mutates issues (severity -> 'info', transient: reason).
 */
export function applyMotionProbe(issues, probeTexts, cfg = DEFAULTS) {
  const visible = probeTexts.filter((t) => !t.decor);
  for (const is of issues) {
    if (!is._refs || !['edge', 'safe', 'overlap'].includes(is.type)) continue;
    const m = is._refs.map((t) => findMatch(t, visible));
    let reason = null;
    if (m.some((x) => !x)) reason = 'gone or hidden a few frames later';
    else if (is.type === 'overlap') {
      const [a, b] = is._refs;
      const [ma, mb] = m;
      const rel = Math.max(
        Math.abs(ma.x0 - mb.x0 - (a.x0 - b.x0)),
        Math.abs(ma.y0 - mb.y0 - (a.y0 - b.y0)),
        Math.abs(ma.x1 - mb.x1 - (a.x1 - b.x1)),
        Math.abs(ma.y1 - mb.y1 - (a.y1 - b.y1)),
      );
      const r2 = overlapRatio(ma, mb);
      if (rel >= cfg.movePx) reason = `boxes move ${Math.round(rel)}px relative to each other in ${cfg.probeFrames} frames`;
      else if (r2 <= cfg.overlapMax) reason = `overlap resolves to ${Math.round(r2 * 100)}% within ${cfg.probeFrames} frames`;
    } else {
      const d = moved(is._refs[0], m[0]);
      if (d >= cfg.movePx) reason = `moves ${Math.round(d)}px in ${cfg.probeFrames} frames`;
    }
    if (reason) {
      is.transient = reason;
      is.severity = 'info';
      is.key = `transient|${is.key}`;
      is.msg += ` [in motion: ${reason}]`;
    }
  }
}
