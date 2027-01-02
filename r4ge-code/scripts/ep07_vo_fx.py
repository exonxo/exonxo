#!/usr/bin/env python3
"""Ep07 voice effects -> public/audio/vo/fx/<id>.wav (same length as the dry take, so vo-timings.json stays valid).
  1. Newbie: every line lifted to the same high, college-kid pitch
  2. censor beep over the word named in vo-script.json "beeps"
  3. helmet intercom: band-limited, slightly driven, a short key click at both ends
    python3 scripts/ep07_vo_fx.py        (after gen_vo / tighten_vo / align_vo)"""
import json, subprocess, tempfile
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal
ROOT = Path(__file__).resolve().parent.parent
EP = ROOT / "src/episodes/ep07"
VO = ROOT / "public/audio/vo"
NEWBIE_HZ = 262.0
INTERCOM = {"e7_h01_slow", "e7_p02_no", "e7_h05_nobody", "e7_c11_mirrors", "e7_c12_tell", "e7_c09_failed", "e7_r04_faster", "e7_x01_shut", "e7_x02_shut", "e7_x03_shut"}
rms = lambda x: float(np.sqrt((x ** 2).mean()) + 1e-9)

def pitch(x, sr):
    n = int(.04 * sr); o = []
    for k in range(0, len(x) - n, n):
        w = x[k:k + n]
        if rms(w) < .03: continue
        w = w - w.mean(); a = np.correlate(w, w, "full")[n - 1:]; lo, hi = int(sr / 420), int(sr / 75); j = lo + a[lo:hi].argmax()
        if a[j] > .45 * a[0]: o.append(sr / j)
    return float(np.median(o)) if o else 0

def lift(x, sr):
    k = min(1.32, max(1.0, NEWBIE_HZ / pitch(x, sr)))
    if k < 1.02: return x, k
    with tempfile.TemporaryDirectory() as d:
        sf.write(f"{d}/a.wav", x, sr)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{d}/a.wav", "-af", f"rubberband=pitch={k:.4f}:formant=shifted:pitchq=quality", f"{d}/b.wav"], check=True)
        y, _ = sf.read(f"{d}/b.wav")
    y = np.pad(y, (0, max(0, len(x) - len(y))))[:len(x)]
    return y * rms(x) / rms(y), k

def beep(x, sr, a, b):
    i, j = int(a * sr), int(b * sr); n = j - i; f = int(.004 * sr)
    env = np.ones(n); env[:f] = np.linspace(0, 1, f); env[-f:] = np.linspace(1, 0, f)
    y = x.copy(); y[i:j] = x[i:j] * (1 - env) + env * np.sin(2 * np.pi * 1000 * np.arange(n) / sr) * rms(x) * 1.25
    return y

def intercom(x, sr):
    y = signal.sosfilt(signal.butter(4, [330, 3600], "bandpass", fs=sr, output="sos"), x)
    y = np.tanh(y / rms(y) * 0.55); y += np.random.default_rng(7).standard_normal(len(y)) * 0.006
    n = int(.012 * sr); c = signal.sosfilt(signal.butter(2, [900, 3000], "bandpass", fs=sr, output="sos"), np.random.default_rng(3).standard_normal(n)) * np.exp(-np.arange(n) / (n / 4))
    y[:n] += c * 0.5; y[-n:] += c * 0.4
    return y * rms(x) / rms(y)

if __name__ == "__main__":
    script = json.loads((EP / "vo-script.json").read_text())
    T = {l["id"]: l for l in json.loads((EP / "vo-timings.json").read_text())["lines"]}
    (VO / "fx").mkdir(exist_ok=True)
    for l in script["lines"]:
        i = l["id"]; x, sr = sf.read(VO / f"{i}.wav"); x = x.mean(axis=1) if x.ndim > 1 else x; note = []
        if l["who"] == "HUNTER":
            x, k = lift(x, sr); note.append(f"pitch x{k:.2f} -> {pitch(x, sr):.0f} Hz")
        if i in script["beeps"]:
            b_ = script["beeps"][i]; w = next(w for w in T[i]["words"] if w["text"] == b_["word"])
            a, b = b_.get("at") or (w["startSec"] - .02, w["endSec"]); x = beep(x, sr, a, b); note.append(f"beep {a:.2f}-{b:.2f}")
        if i in INTERCOM: x = intercom(x, sr); note.append("intercom")
        p = np.abs(x).max(); x = x * min(1, 0.72 / p)
        sf.write(VO / "fx" / f"{i}.wav", x, sr, subtype="PCM_16"); print(i, f"{len(x)/sr:.2f}s", ", ".join(note))
