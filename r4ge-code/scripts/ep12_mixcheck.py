#!/usr/bin/env python3
"""Ep12 mix check without rendering video: builds the sound track exactly as src/audio/AudioManager.tsx places it (peaks on
their frame, fades, ducking) from sound.ts, and measures it.

    python3 scripts/ep12_mixcheck.py [mix.wav]      # about 15 s; writes the mix if a name is given

Prints per spoken line how far the voice stands above everything else together (K-weighted, over the parts in which he
speaks; wanted: 9 dB or more), what is loudest under it, the peak, the loudness, and every silence over 1.2 s from the scene
"back" on (the planned silence in "roast" is named)."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal
sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parent.parent
SR, FPS = 48000, 30
SPF = SR // FPS
code = ("import {MUSIC, SFX_CUES, VO, UNMAPPED} from './src/episodes/ep12/sound'; import {B, SCENES, EP12_DURATION} from './src/episodes/ep12/timeline';"
        "console.log('@@' + JSON.stringify({MUSIC, SFX_CUES, VO, UNMAPPED, B, SCENES, total: EP12_DURATION}))")
run = subprocess.run(["npx", "tsx", "-e", code], cwd=ROOT, capture_output=True, text=True)
if run.returncode: sys.exit(run.stderr[-3000:])
D = json.loads(run.stdout.split("@@")[1])
MAN = json.loads((ROOT / "src/audio/sfx-manifest.json").read_text()); BY = {e["file"]: e for e in MAN.values()}
TOTAL = D["total"]; LEN = TOTAL * SPF
_c = {}
def load(p):
    if p not in _c:
        x, sr = sf.read(ROOT / "public" / p, always_2d=True, dtype="float32"); assert sr == SR, p
        _c[p] = np.repeat(x, 2, axis=1) if x.shape[1] == 1 else x
    return _c[p]
smooth = lambda x: (lambda t: t * t * (3 - 2 * t))(np.clip(x, 0, 1))
def take(p, frm, dur, trim=0, loop=False, gain=None):
    """`dur` frames of a file from frame `trim`, set at global frame `frm`; gain per frame"""
    x = load(p); a = int(round(trim * SPF)); n = dur * SPF
    if loop: y = x[(a + np.arange(n)) % len(x)]
    else: y = x[a:a + n]
    out = np.zeros((LEN, 2), np.float32); s = frm * SPF; m = min(len(y), LEN - s)
    if m <= 0: return out, (0, 0)
    y = y[:m].copy()
    if gain is not None: y *= np.repeat(gain, SPF)[:m, None]
    out[s:s + m] = y; return out, (s, s + m)
iv = sorted([v["from"], v["from"] + v["durationInFrames"]] for v in D["VO"]); mg = []
for a, b in iv:
    if mg and a - mg[-1][1] < 15: mg[-1][1] = max(mg[-1][1], b)
    else: mg.append([a, b])
fr = np.arange(TOTAL + 400); K = np.zeros(len(fr))
for a, b in mg: K = np.maximum(K, np.minimum(smooth((fr - (a - 6)) / 6), 1 - smooth((fr - b) / 6)))
def fade(n, total, fi, fo):
    g = np.ones(n); f = np.arange(n)
    if fi: g *= smooth(f / fi)
    if fo: g *= smooth((total - f) / fo)
    return g
stems = {k: np.zeros((LEN, 2), np.float32) for k in ("voice", "music", "ambience", "sfx")}; parts = []
for m in D["MUSIC"]:
    n = m["to"] - m["from"]
    if n <= 0: print("EMPTY music cue", m); continue
    amb = m.get("kind") == "ambience"; duck = m.get("duck", 0.6 if amb else 0.3); g = m["volume"] * fade(n, n, m.get("fadeIn", 0), m.get("fadeOut", 0)) * (1 - (1 - duck) * K[m["from"]:m["from"] + n])
    y, se = take(m["src"], m["from"], n, m.get("offset", 0) or 0, m.get("loop", False), g); stems["ambience" if amb else "music"] += y; parts.append((Path(m["src"]).stem, se, y[se[0]:se[1]]))
    if not m.get("loop") and (m.get("offset", 0) + n) * SPF > len(load(m["src"])) + SPF: print(f"NOTE {Path(m['src']).stem} at {m['from']} is {((m.get('offset', 0) + n) * SPF - len(load(m['src']))) / SR:.2f} s shorter than its cue")
for c in D["SFX_CUES"]:
    e = BY[c["src"]]; f0 = round(c["at"] - e["peakSec"] * FPS); trim = 0
    if f0 < 0: trim, f0 = -f0, 0
    fl = int(np.ceil(e["durationSec"] * FPS)); n = max(1, c.get("duration") or (fl if c.get("loop") else fl - trim)); g = np.full(n, c.get("volume", 1.0))
    if c.get("fadeOut"): g = g * fade(n, n, 0, c["fadeOut"])
    y, se = take(c["src"], f0, n, trim, c.get("loop", False), g); stems["sfx"] += y; parts.append((Path(c["src"]).stem, se, y[se[0]:se[1]]))
for v in D["VO"]: stems["voice"] += take(v["src"], v["from"], v["durationInFrames"], gain=np.full(v["durationInFrames"], v.get("volume", 1.0)))[0]
def kw(x):
    y = signal.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x, axis=0)
    return signal.lfilter([1.0, -2.0, 1.0], [1, -1.99004745483398, 0.99007225036621], y, axis=0)
db = lambda p: -0.691 + 10 * np.log10(p + 1e-12)
KW = {k: (kw(v) ** 2).sum(1) for k, v in stems.items()}
rest = kw(stems["music"] + stems["ambience"] + stems["sfx"]); R = (rest ** 2).sum(1)
W = SR // 10; blk = lambda p: p[: len(p) // W * W].reshape(-1, W).mean(1)
print(f"{'line':20s} voice   rest  above   worst 0.4 s   under it"); low = []
for v in D["VO"]:
    a, b = v["from"] * SPF, min(LEN, (v["from"] + v["durationInFrames"]) * SPF); p, q = blk(KW["voice"][a:b]), blk(R[a:b]); on = db(p) > -33
    ab = db(p[on].mean()) - db(q[on].mean())
    pp, qq = (np.convolve(z, np.ones(4) / 4, "valid") if len(z) >= 4 else z for z in (p, q)); ok = db(pp) > -20; worst = (db(pp) - db(qq))[ok].min() if ok.any() else 99
    tops = sorted(((db(float((kw(y[max(0, a - s):max(0, b - s)]) ** 2).sum(1).mean() * (min(b, e) - max(a, s)) / (b - a))), nm) for nm, (s, e), y in parts if s < b - 480 and e > a + 480), reverse=True)[:3]
    print(f"{v['id']:20s} {db(p[on].mean()):5.1f}  {db(q[on].mean()):5.1f}  {ab:5.1f} {'' if ab >= 9 else '<<<'}  {worst:5.1f}   " + ", ".join(f"{n} {l:.0f}" for l, n in tops))
    if ab < 9: low.append(v["id"])
mix = sum(stems.values()); pk = np.abs(mix).max(); i = int(np.abs(mix).max(1).argmax()) / SR
tp = max(np.abs(signal.resample_poly(mix[k:k + SR * 10], 4, 1, axis=0)).max() for k in range(0, LEN, SR * 10))
P = blk((kw(mix) ** 2).sum(1)); m4 = np.convolve(P, np.ones(4) / 4, "valid"); gate = m4[db(m4) > -70]; gate = gate[db(gate) > db(gate.mean()) - 10]
print(f"\nwhole mix {db(gate.mean()):.1f} LUFS, sample peak {20 * np.log10(pk):.1f} dBFS at {i:.1f} s, true peak {20 * np.log10(tp):.1f} dBTP")
print("scene     loudness of music / ambience / effects while nobody speaks, and of the whole bed")
spk = blk(np.repeat(np.minimum(K[:TOTAL], 1), SPF)) > 0.02
for s, w in D["SCENES"].items():
    a, b = round(w["from"] / 3), round((w["from"] + w["dur"]) / 3); q = ~spk[a:b]
    print(f"{s:9s} " + "  ".join(f"{db(blk(KW[k])[a:b][q].mean()) if q.any() else -99:6.1f}" for k in ("music", "ambience", "sfx")) + f"   {db(blk(R)[a:b].mean()):6.1f}")
st, ro = D["SCENES"]["back"]["from"] / 3, D["SCENES"]["roast"]["from"] + D["B"]["roast"]["silence"]["from"]; quiet = db(P) < -42; k = int(st); n = 0
while k < len(quiet):
    if quiet[k]:
        j = k
        while j < len(quiet) and quiet[j]: j += 1
        if j - k > 12: n += 1; print(f"SILENCE {k / 10:.1f}-{j / 10:.1f} s ({(j - k) / 10:.1f} s, {db(P[k:j].mean()):.0f} LUFS)", "= the planned one in roast" if k * 3 >= ro - 6 and j * 3 <= ro + 60 else "<<<")
        k = j
    k += 1
gap = P[round(ro / 3) + 1: round((ro + 48) / 3) - 1]; print(f"silences over 1.2 s from 'back' on: {n}; the planned one in roast lies at {db(gap.mean()):.0f} LUFS")
print("UNMAPPED:", D["UNMAPPED"]); print("BELOW 9 dB:", low or "none")
if len(sys.argv) > 1: sf.write(sys.argv[1], mix, SR, subtype="PCM_16")
