#!/usr/bin/env python3
"""The R4GE Code, Episode 07 audio: SIX different engines from the animated revs, plus the rewind, the camera's record
beep, the gap tick and a short riff-free title hit.  Run after any re-timing:
    npx tsx scripts/ep07-engine.ts && python3 scripts/gen_audio_ep07.py
Everything is synthesised (no samples)."""
import json, sys
from pathlib import Path
import numpy as np
from scipy import signal
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_audio as g
import gen_audio_ep04 as e4
from gen_audio import SR, env_metrics
e4.EPISODE = "ep07"
ROOT = Path(__file__).resolve().parent.parent
rnd = np.random.default_rng(707)
# thump = weight of the low pulse, bite = upper rasp, body = exhaust box resonance (Hz), dec = how fast a firing pulse dies,
# loose = unevenness between firings (long-stroke singles), whine = gear/cam whine
ENG = {
    "CAPTAIN": dict(thump=0.9, bite=1.1, body=(95, 430), dec=9, loose=0.09, whine=0.0, drive=1.3),    # 225 single, crisp
    "LATIF":   dict(thump=1.2, bite=0.8, body=(75, 330), dec=8, loose=0.06, whine=0.0, drive=1.2),    # 350 single, smooth and round
    "CREATOR": dict(thump=0.8, bite=1.4, body=(110, 520), dec=11, loose=0.13, whine=0.0, drive=1.6),  # adventure single, raspy
    "CHAPRII": dict(thump=0.4, bite=1.9, body=(170, 900), dec=14, loose=0.04, whine=0.16, drive=1.9), # 155 sport single, high and bright
    "HUNTER":  dict(thump=1.3, bite=0.75, body=(70, 360), dec=7.5, loose=0.10, whine=0.0, drive=1.25),# 350 long-stroke, stubby silencer
    "PLAN":    dict(thump=1.7, bite=0.45, body=(55, 250), dec=6, loose=0.16, whine=0.0, drive=1.1),   # 350 long-stroke, slow deep thump
}

def engine(who, d):
    p = ENG[who]; n = int(len(d) / 30 * SR); t = np.arange(n) / SR; tf = np.arange(len(d)) / 30
    rpm, thr, vol = (np.interp(t, tf, d[:, i]) for i in range(3))
    k = np.hanning(int(0.03 * SR)); k /= k.sum()
    thr, vol = np.convolve(thr, k, "same"), np.convolve(vol, k, "same")
    ph = np.cumsum(rpm / 120) / SR; m = int(ph[-1]) + 3
    y = np.interp(ph, np.arange(m), 1 + p["loose"] * rnd.standard_normal(m)); fr = ph % 1.0
    y = y * (np.exp(-fr * p["dec"]) * np.sin(2 * np.pi * fr * 3) + 0.4 * np.exp(-((fr - .5) % 1) * 14) * np.sin(2 * np.pi * ((fr - .5) % 1) * 5))
    lo, hi = p["body"]; ny = SR / 2
    body = signal.lfilter(*signal.butter(2, [lo / ny, hi / ny], "band"), y)
    bite = signal.lfilter(*signal.butter(2, [hi / ny, min(hi * 6, 5200) / ny], "band"), y)
    low = signal.lfilter(*signal.butter(2, (lo * 1.6) / ny), y)
    air = signal.lfilter(*signal.butter(2, [hi / ny, 3000 / ny], "band"), rnd.standard_normal(n))
    y = 1.5 * body * (.55 + .6 * thr) + p["bite"] * 1.4 * bite * (.12 + .9 * thr) + p["thump"] * low + .04 * air * (.25 + thr)
    y = y + p["whine"] * np.sin(2 * np.pi * np.cumsum(rpm / 60 * 11) / SR) * (.1 + .3 * thr)
    y = np.tanh(p["drive"] * y)
    live = vol > 0.02
    y = y / (np.sqrt((y[live] ** 2).mean()) if live.any() else 1)  # same loudness for each engine; `vol` places it
    return y * vol

def engine_track():
    d = json.loads((ROOT / "src/episodes/ep07/engine-track.json").read_text())
    pan = {"CAPTAIN": 0, "LATIF": -.35, "CREATOR": .35, "CHAPRII": .22, "HUNTER": -.12, "PLAN": -.25}
    L = R = 0
    for who, tr in d.items():
        y = engine(who, np.array(tr, float)); L = L + y * (1 - max(0, pan[who])); R = R + y * (1 + min(0, pan[who]))
    y = np.stack([L, R]); y = np.tanh(y / 3.2) ; return (y / np.abs(y).max() * 10 ** (-3 / 20)).astype(np.float32)

def rewind():
    n = int(0.98 * SR); t = np.arange(n) / SR
    f = 260 + 900 * (t / t[-1]) ** 1.4; w = 1 + .28 * np.sin(2 * np.pi * 11 * t)
    y = signal.sawtooth(2 * np.pi * np.cumsum(f * w) / SR) * .35 + signal.lfilter(*signal.butter(2, [900 / 24000, 5200 / 24000], "band"), rnd.standard_normal(n)) * .8 * (0.5 + .5 * np.sin(2 * np.pi * 19 * t) ** 2)
    y = signal.lfilter(*signal.butter(2, 4200 / 24000), y); e = np.minimum(1, t / .05) * np.minimum(1, (t[-1] - t) / .03); y *= e
    return np.stack([y, np.roll(y, 40)]), 0.0, "tape-style rewind, 1 s, ends dry on the cut", "transition"
def rec():
    n = int(.42 * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for a in (0, .16): i = int(a * SR); q = t[: int(.09 * SR)]; y[i:i + len(q)] += np.sin(2 * np.pi * 1960 * q) * np.minimum(1, q / .003) * np.minimum(1, (q[-1] - q) / .01)
    return np.stack([y, y]), 0.001, "camera starts recording: two short beeps", "ui"
def tick():
    n = int(.09 * SR); t = np.arange(n) / SR; y = np.sin(2 * np.pi * 1480 * t) * np.exp(-t / .012) + .4 * np.sin(2 * np.pi * 2960 * t) * np.exp(-t / .006)
    return np.stack([y, y]), 0.001, "one digital tick: the gap has grown by another metre", "ui"
def slot():
    n = int(.22 * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * 190 * t) * np.exp(-t / .03) + .5 * np.sin(2 * np.pi * 1250 * t) * np.exp(-t / .012) + .3 * rnd.standard_normal(n) * np.exp(-t / .004)
    return np.stack([y, y]), 0.001, "a motorcycle clicks into its place in the line", "foley"

if __name__ == "__main__":
    up = {}
    for name, fn in (("ep07_rewind", rewind), ("ep07_rec", rec), ("ep07_tick", tick), ("ep07_slot", slot)):
        y, up[name] = e4.run_sfx(name, fn); g.write(g.SFX_DIR / f"{name}.wav", y); print(name, up[name]["peakSec"], up[name]["durationSec"])
    y = engine_track(); g.write(g.SFX_DIR / "ep07_engine.wav", y)
    up["ep07_engine"] = {"file": "audio/sfx/ep07_engine.wav", **env_metrics(y), "peakSec": 0, "description": "all six engines of Ep07, each with its own note, driven by the animated revs", "category": "engine", "episode": "ep07"}
    print("engine", y.shape[1] / SR, "s", round(e4.lufs(y), 1), "LUFS")
    e4._write_manifest(g.SFX_DIR / "manifest.json", up)
    e4.main(["sync-src"])
