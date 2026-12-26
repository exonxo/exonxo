/**
 * Pixel analysis for readcheck, run in a blank helper page (canvas does the JPEG decode, so no
 * native image dependencies). Each function is serialised by Playwright and must be
 * self-contained.
 *
 * Grayscale frames are kept inside the helper page (window.__rcGray[frame]) at a fixed
 * analysis size, so the frame-to-frame diff can be computed after all workers finish.
 */

/** Decode a screenshot, store its grayscale thumbnail, return {std, mean}. */
export async function imageStats({b64, mime, frame, aw, ah}) {
  const blob = await (await fetch(`data:${mime};base64,${b64}`)).blob();
  const bmp = await createImageBitmap(blob);
  const c = new OffscreenCanvas(aw, ah);
  const ctx = c.getContext('2d', {willReadFrequently: true});
  ctx.imageSmoothingQuality = 'medium';
  ctx.drawImage(bmp, 0, 0, aw, ah);
  const d = ctx.getImageData(0, 0, aw, ah).data;
  const n = aw * ah;
  const g = new Float32Array(n);
  let sum = 0;
  for (let i = 0, p = 0; i < n; i++, p += 4) {
    // ITU-R 601 luma, same as PIL's convert("L")
    const v = d[p] * 0.299 + d[p + 1] * 0.587 + d[p + 2] * 0.114;
    g[i] = v;
    sum += v;
  }
  const mean = sum / n;
  let sq = 0;
  for (let i = 0; i < n; i++) sq += (g[i] - mean) * (g[i] - mean);
  // Motion is compared on a 4x coarser grid (1/16 of the frame size): film grain and dither are
  // per-pixel noise that averages out there, so a freeze-frame under animated grain reads static.
  const k = 4;
  const cw = Math.floor(aw / k);
  const ch = Math.floor(ah / k);
  const coarse = new Float32Array(cw * ch);
  for (let y = 0; y < ch * k; y++) {
    for (let x = 0; x < cw * k; x++) coarse[Math.floor(y / k) * cw + Math.floor(x / k)] += g[y * aw + x] / (k * k);
  }
  window.__rcGray = window.__rcGray || {};
  window.__rcGray[frame] = coarse;
  return {std: Math.sqrt(sq / n), mean};
}

/** Mean absolute grayscale difference between each consecutive pair of the given frames. */
export function consecutiveDiffs(frames) {
  const G = window.__rcGray || {};
  const res = [];
  for (let i = 1; i < frames.length; i++) {
    const a = G[frames[i - 1]];
    const b = G[frames[i]];
    if (!a || !b) {
      res.push(null);
      continue;
    }
    let s = 0;
    for (let k = 0; k < a.length; k++) s += Math.abs(a[k] - b[k]);
    res.push(s / a.length);
  }
  return res;
}

/**
 * Draw the screenshot with boxes on top and return a PNG (base64).
 * boxes: [{x0,y0,x1,y1,color,label,dash}] in composition px (scaled to the screenshot's size).
 */
export async function annotate({b64, mime, boxes, compWidth, header}) {
  const blob = await (await fetch(`data:${mime};base64,${b64}`)).blob();
  const bmp = await createImageBitmap(blob);
  const scale = bmp.width / compWidth;
  const headerH = Math.round(54 * Math.max(scale, 0.5));
  const c = new OffscreenCanvas(bmp.width, bmp.height + headerH);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#111';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(bmp, 0, headerH);
  ctx.fillStyle = '#fff';
  const fs = Math.round(26 * Math.max(scale, 0.5));
  ctx.font = `bold ${fs}px sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.fillText(header, 10, headerH / 2, c.width - 20);
  ctx.translate(0, headerH);
  for (const b of boxes) {
    ctx.save();
    ctx.strokeStyle = b.color;
    ctx.lineWidth = Math.max(2, 5 * scale);
    if (b.dash) ctx.setLineDash([12 * scale, 8 * scale]);
    ctx.strokeRect(b.x0 * scale, b.y0 * scale, (b.x1 - b.x0) * scale, (b.y1 - b.y0) * scale);
    if (b.label) {
      const lfs = Math.round(22 * Math.max(scale, 0.5));
      ctx.font = `bold ${lfs}px sans-serif`;
      const w = Math.min(ctx.measureText(b.label).width + 10, c.width);
      let lx = Math.max(0, Math.min(b.x0 * scale, c.width - w));
      let ly = b.y0 * scale - lfs - 6;
      if (ly < 0) ly = b.y1 * scale + 2;
      ctx.fillStyle = b.color;
      ctx.fillRect(lx, ly, w, lfs + 6);
      ctx.fillStyle = '#fff';
      ctx.textBaseline = 'top';
      ctx.fillText(b.label, lx + 5, ly + 3);
    }
    ctx.restore();
  }
  const out = await c.convertToBlob({type: 'image/png'});
  const buf = new Uint8Array(await out.arrayBuffer());
  let s = '';
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return btoa(s);
}
