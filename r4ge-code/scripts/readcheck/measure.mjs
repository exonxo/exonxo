/**
 * Page-side text measurement for readcheck. `measureText` is serialised by Playwright
 * (fn.toString()) and run inside the Remotion bundle page, so it must stay self-contained:
 * no imports, no closures over module scope.
 *
 * It returns one record per visible text item:
 *   - every element with a `data-rc` attribute (its border box, text = its textContent), and
 *   - every other element that directly owns non-whitespace text nodes (union of the text's
 *     Range client rects, i.e. the glyph line boxes, not the element's padding/background).
 * Boxes are axis-aligned, in composition pixels, AFTER CSS transforms (client rects are
 * projected), clipped by overflow-clipping ancestors that sit inside the composition root
 * (the root itself is not a clip, so text crossing the frame edge is still seen crossing it).
 */
export function measureText(opts) {
  const MIN_OPACITY = opts.minOpacity;
  const root = document.getElementById('remotion-canvas') || document.getElementById('video-container') || document.body;
  const rr = root.getBoundingClientRect();
  const ox = rr.left;
  const oy = rr.top;

  const styleCache = new Map();
  const cs = (el) => {
    let s = styleCache.get(el);
    if (!s) {
      s = getComputedStyle(el);
      styleCache.set(el, s);
    }
    return s;
  };

  // Effective opacity along the ancestor chain (0 when display:none / visibility:hidden).
  const opCache = new Map();
  const effOpacity = (el) => {
    if (!el || el.nodeType !== 1) return 1;
    if (opCache.has(el)) return opCache.get(el);
    const s = cs(el);
    let v;
    if (s.display === 'none') v = 0;
    else {
      v = parseFloat(s.opacity);
      if (!Number.isFinite(v)) v = 1;
      v *= effOpacity(el.parentElement);
    }
    opCache.set(el, v);
    return v;
  };

  // Clip rect from overflow-clipping ancestors strictly inside the composition root.
  const clipCache = new Map();
  const clipOf = (el) => {
    if (!el || el === root || el.nodeType !== 1 || !root.contains(el)) return null;
    if (clipCache.has(el)) return clipCache.get(el);
    let clip = clipOf(el.parentElement);
    if (el !== root) {
      const s = cs(el);
      const clips =
        (s.overflowX && s.overflowX !== 'visible') ||
        (s.overflowY && s.overflowY !== 'visible') ||
        (el instanceof SVGSVGElement && s.overflow !== 'visible');
      if (clips && !(el instanceof SVGElement && !(el instanceof SVGSVGElement))) {
        const r = el.getBoundingClientRect();
        const c = {x0: r.left - ox, y0: r.top - oy, x1: r.right - ox, y1: r.bottom - oy};
        clip = clip
          ? {x0: Math.max(clip.x0, c.x0), y0: Math.max(clip.y0, c.y0), x1: Math.min(clip.x1, c.x1), y1: Math.min(clip.y1, c.y1)}
          : c;
      }
    }
    clipCache.set(el, clip);
    return clip;
  };

  const hasAttrUp = (el, attr) => {
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      if (e.hasAttribute && e.hasAttribute(attr)) return e;
    }
    return null;
  };

  const domPath = (el) => {
    const parts = [];
    for (let e = el, n = 0; e && e !== root && n < 4; e = e.parentElement, n++) {
      let p = e.tagName.toLowerCase();
      if (e.id) p += '#' + e.id;
      else if (e.getAttribute && e.getAttribute('data-rc')) p += `[data-rc=${e.getAttribute('data-rc')}]`;
      parts.unshift(p);
    }
    return parts.join('>');
  };

  const unionRects = (rects) => {
    let b = null;
    for (const r of rects) {
      if (r.width < 0.5 || r.height < 0.5) continue;
      if (!b) b = {x0: r.left, y0: r.top, x1: r.right, y1: r.bottom};
      else {
        b.x0 = Math.min(b.x0, r.left);
        b.y0 = Math.min(b.y0, r.top);
        b.x1 = Math.max(b.x1, r.right);
        b.y1 = Math.max(b.y1, r.bottom);
      }
    }
    return b;
  };

  // Ink box: client rects of text are the font's content area (ascent + descent), which for
  // caps-only display type with tight leading overlaps the next line although the glyphs don't.
  // Shrink each line rect vertically to the string's actual glyph extent (canvas metrics).
  const ctx = document.createElement('canvas').getContext('2d');
  const metricCache = new Map();
  const inkInsets = (s, str) => {
    const font = `${s.fontStyle} ${s.fontWeight} 100px ${s.fontFamily}`;
    const key = font + '|' + str;
    let m = metricCache.get(key);
    if (!m) {
      ctx.font = font;
      const t = ctx.measureText(str);
      const fA = t.fontBoundingBoxAscent;
      const fD = t.fontBoundingBoxDescent;
      const h = fA + fD;
      m = h > 0 && Number.isFinite(t.actualBoundingBoxAscent)
        ? {top: Math.max(0, (fA - t.actualBoundingBoxAscent) / h), bottom: Math.max(0, (fD - t.actualBoundingBoxDescent) / h)}
        : {top: 0, bottom: 0};
      if (m.top + m.bottom > 0.9) m = {top: 0, bottom: 0};
      metricCache.set(key, m);
    }
    return m;
  };
  const inkRect = (r, ins) => {
    const h = r.bottom - r.top;
    return {left: r.left, right: r.right, top: r.top + h * ins.top, bottom: r.bottom - h * ins.bottom, width: r.width, height: h * (1 - ins.top - ins.bottom)};
  };

  // Accumulated 2D rotation (degrees) of an element from its own and its ancestors' transforms.
  const angleCache = new Map();
  const angleOf = (el) => {
    if (!el || el.nodeType !== 1 || el === document.documentElement) return 0;
    if (angleCache.has(el)) return angleCache.get(el);
    let a = angleOf(el.parentElement);
    const tr = cs(el).transform;
    if (tr && tr !== 'none') {
      const v = tr.slice(tr.indexOf('(') + 1, -1).split(',').map(Number);
      a += (Math.atan2(v[1], v[0]) * 180) / Math.PI;
    }
    angleCache.set(el, a);
    return a;
  };

  const textColorAlpha = (s) => {
    const fill = s.webkitTextFillColor || s.color;
    const m = /rgba?\(([^)]+)\)/.exec(fill || '');
    if (!m) return 1;
    const p = m[1].split(/[ ,/]+/).filter(Boolean);
    const a = p.length >= 4 ? parseFloat(p[3]) : 1;
    // transparent fill with a gradient clipped to the text is still visible text
    if (a < 0.05 && /text/.test(s.backgroundClip || s.webkitBackgroundClip || '')) return 1;
    if (a < 0.05 && parseFloat(s.webkitTextStrokeWidth || '0') > 0) return 1;
    return a;
  };

  const out = [];
  const els = [];
  const skipped = {invisible: 0, offscreen: 0, clippedAway: 0, ignored: 0};

  const push = (el, box, text, kind, lineH) => {
    const s = cs(el);
    if (s.visibility === 'hidden' || s.visibility === 'collapse') {
      skipped.invisible++;
      return;
    }
    const alpha = effOpacity(el) * textColorAlpha(s);
    if (alpha < MIN_OPACITY) {
      skipped.invisible++;
      return;
    }
    let b = {x0: box.x0 - ox, y0: box.y0 - oy, x1: box.x1 - ox, y1: box.y1 - oy};
    const clip = clipOf(kind === 'rc' ? el.parentElement : el);
    if (clip) {
      b = {x0: Math.max(b.x0, clip.x0), y0: Math.max(b.y0, clip.y0), x1: Math.min(b.x1, clip.x1), y1: Math.min(b.y1, clip.y1)};
      if (b.x1 - b.x0 < 1 || b.y1 - b.y0 < 1) {
        skipped.clippedAway++;
        return;
      }
    }
    if (b.x1 <= 0 || b.y1 <= 0 || b.x0 >= opts.width || b.y0 >= opts.height) {
      skipped.offscreen++;
      return;
    }
    const rc = el.getAttribute('data-rc');
    let svgBox = null;
    if (el instanceof SVGElement) {
      // outermost <svg> of the illustration the text belongs to
      let top = el.ownerSVGElement;
      while (top && top.ownerSVGElement) top = top.ownerSVGElement;
      if (top) {
        const r = top.getBoundingClientRect();
        svgBox = {x0: Math.round(r.left - ox), y0: Math.round(r.top - oy), x1: Math.round(r.right - ox), y1: Math.round(r.bottom - oy)};
      }
    }
    out.push({
      id: rc || null,
      kind,
      text: text.replace(/\s+/g, ' ').trim().slice(0, 120),
      x0: Math.round(b.x0 * 10) / 10,
      y0: Math.round(b.y0 * 10) / 10,
      x1: Math.round(b.x1 * 10) / 10,
      y1: Math.round(b.y1 * 10) / 10,
      alpha: Math.round(alpha * 100) / 100,
      fontSize: parseFloat(s.fontSize) || 0,
      lineH: Math.round((lineH ?? box.y1 - box.y0) * 10) / 10,
      allowOverlap: !!hasAttrUp(el, 'data-rc-allow-overlap'),
      allowEdge: !!hasAttrUp(el, 'data-rc-allow-edge'),
      path: domPath(el),
      svg: el instanceof SVGElement,
      svgBox,
      angle: Math.round(angleOf(el) * 10) / 10,
    });
    els.push(el);
  };

  // 1. explicit data-rc elements
  const rcEls = Array.from(root.querySelectorAll('[data-rc]'));
  const rcSet = new Set(rcEls);
  const insideRc = (el) => {
    for (let e = el; e && e !== root; e = e.parentElement) if (rcSet.has(e)) return true;
    return false;
  };
  for (const el of rcEls) {
    if (hasAttrUp(el, 'data-rc-ignore')) {
      skipped.ignored++;
      continue;
    }
    const r = el.getBoundingClientRect();
    if (r.width < 0.5 || r.height < 0.5) continue;
    push(el, {x0: r.left, y0: r.top, x1: r.right, y1: r.bottom}, el.textContent || el.getAttribute('data-rc'), 'rc');
  }

  // 2. all other visible text nodes, grouped by their parent element
  const groups = new Map();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.nodeValue && n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
  });
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!el) continue;
    const tag = el.tagName.toLowerCase();
    if (tag === 'style' || tag === 'script' || tag === 'title' || tag === 'desc' || tag === 'noscript') continue;
    if (insideRc(el)) continue;
    let rects;
    const ins = inkInsets(cs(el), n.nodeValue.trim());
    range.selectNodeContents(n);
    rects = Array.from(range.getClientRects()).filter((r) => r.width >= 0.5 && r.height >= 0.5);
    if (!rects.length && el instanceof SVGGraphicsElement) {
      // fallback for SVG text without range geometry: the <text>/<tspan>'s own projected box
      rects = [el.getBoundingClientRect()];
    }
    // rendered line-box height (≈ 1.2 × the on-screen font size), before the ink shrink
    const lineH = rects.reduce((m, r) => Math.max(m, r.height), 0);
    const b = unionRects(rects.map((r) => inkRect(r, ins)));
    if (!b) continue;
    let g = groups.get(el);
    if (!g) {
      g = {box: b, text: '', lineH};
      groups.set(el, g);
    } else {
      g.lineH = Math.max(g.lineH, lineH);
      g.box = {x0: Math.min(g.box.x0, b.x0), y0: Math.min(g.box.y0, b.y0), x1: Math.max(g.box.x1, b.x1), y1: Math.max(g.box.y1, b.y1)};
    }
    g.text += n.nodeValue + ' ';
  }
  for (const [el, g] of groups) {
    if (hasAttrUp(el, 'data-rc-ignore')) {
      skipped.ignored++;
      continue;
    }
    push(el, g.box, g.text, 'text', g.lineH);
  }

  // 3. occlusion: text fully covered by an opaque element painted above it is not visible
  //    (e.g. a card waiting underneath the title band). Hit-test a 3x3 grid inside each box with
  //    pointer-events forced on, and see whether an opaque fill sits above the text there.
  const fx = document.createElement('style');
  fx.textContent = '* { pointer-events: auto !important; }';
  document.head.appendChild(fx);
  const alphaOf = (c) => {
    if (!c || c === 'none' || c === 'transparent') return 0;
    const m = /rgba?\(([^)]+)\)/.exec(c);
    if (!m) return 1; // url(#gradient) paint or a named colour
    const p = m[1].split(/[ ,/]+/).filter(Boolean);
    return p.length >= 4 ? parseFloat(p[3]) : 1;
  };
  const maskedCache = new Map();
  const masked = (e) => {
    if (!e || e.nodeType !== 1) return false;
    if (maskedCache.has(e)) return maskedCache.get(e);
    const st = cs(e);
    const v = (st.maskImage && st.maskImage !== 'none') || (st.webkitMaskImage && st.webkitMaskImage !== 'none') || st.mixBlendMode !== 'normal' || masked(e.parentElement);
    maskedCache.set(e, v);
    return v;
  };
  // url(#id) fills: opaque only for gradients whose every stop is opaque (patterns: unknown → no)
  const paintCache = new Map();
  const paintServerOpaque = (id) => {
    if (paintCache.has(id)) return paintCache.get(id);
    const g = document.getElementById(id);
    let v = false;
    if (g && (g.tagName === 'linearGradient' || g.tagName === 'radialGradient')) {
      let stops = g.querySelectorAll('stop');
      // gradients can inherit their stops via href
      let src = g;
      for (let n = 0; !stops.length && n < 4; n++) {
        const href = src.getAttribute('href') || src.getAttribute('xlink:href');
        src = href && document.getElementById(href.replace(/^#/, ''));
        if (!src) break;
        stops = src.querySelectorAll('stop');
      }
      v = stops.length > 0 && Array.from(stops).every((st) => parseFloat(getComputedStyle(st).stopOpacity || '1') >= 0.9 && alphaOf(getComputedStyle(st).stopColor) >= 0.9);
    }
    paintCache.set(id, v);
    return v;
  };
  const opaque = (e) => {
    if (effOpacity(e) < 0.9 || masked(e)) return false;
    const st = cs(e);
    if (e instanceof SVGElement) {
      if (e instanceof SVGSVGElement || e instanceof SVGTextContentElement || e instanceof SVGImageElement || e instanceof SVGGElement) return false;
      const fo = parseFloat(st.fillOpacity || '1');
      if (!st.fill || st.fill === 'none' || fo < 0.9) return false;
      const ref = /url\(["']?#([^"')]+)["']?\)/.exec(st.fill);
      if (ref) return paintServerOpaque(ref[1]);
      return alphaOf(st.fill) >= 0.9;
    }
    if (alphaOf(st.backgroundColor) >= 0.9) return true;
    const bi = st.backgroundImage;
    if (bi && bi !== 'none' && !/url\(/.test(bi) && !/transparent/.test(bi)) {
      const alphas = [...bi.matchAll(/rgba\(([^)]+)\)/g)].map((m) => parseFloat(m[1].split(/[ ,/]+/).filter(Boolean)[3] ?? '1'));
      if (alphas.every((a) => a >= 0.9)) return true;
    }
    const tag = e.tagName;
    if (tag === 'VIDEO' || tag === 'CANVAS') return true;
    if (tag === 'IMG' && /\.jpe?g(\?|$)/i.test(e.currentSrc || e.src || '')) return true;
    return false;
  };
  for (let i = 0; i < out.length; i++) {
    const t = out[i];
    const el = els[i];
    const x0 = Math.max(t.x0, 0), x1 = Math.min(t.x1, opts.width), y0 = Math.max(t.y0, 0), y1 = Math.min(t.y1, opts.height);
    let known = 0, hidden = 0, by = null;
    for (const fxp of [0.2, 0.5, 0.8]) {
      for (const fyp of [0.25, 0.5, 0.75]) {
        const px = ox + x0 + (x1 - x0) * fxp;
        const py = oy + y0 + (y1 - y0) * fyp;
        const stack = document.elementsFromPoint(px, py);
        const idx = stack.findIndex((e) => e === el || el.contains(e));
        if (idx < 0) continue;
        known++;
        for (let k = 0; k < idx; k++) {
          if (opaque(stack[k])) {
            hidden++;
            if (!by) {
              const o = stack[k];
              const st = cs(o);
              by = `${o.tagName.toLowerCase()}${o.id ? '#' + o.id : ''} ${o instanceof SVGElement ? 'fill=' + st.fill : 'bg=' + st.backgroundColor + (st.backgroundImage !== 'none' ? ' ' + st.backgroundImage.slice(0, 40) : '')}`;
            }
            break;
          }
        }
      }
    }
    t.occluded = known >= 3 ? Math.round((hidden / known) * 100) / 100 : 0;
    if (t.occluded) t.occluder = by;
  }
  fx.remove();

  return {
    width: opts.width,
    height: opts.height,
    rootOffset: {x: ox, y: oy},
    texts: out,
    skipped,
    cancelled: window.remotion_cancelledError || null,
  };
}
