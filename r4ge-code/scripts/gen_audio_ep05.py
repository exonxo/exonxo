#!/usr/bin/env python3
"""The R4GE Code, Episode 05 audio: gear click, drivetrain clunk, and one continuous engine track whose pitch
follows the ANIMATED rpm.  Run after any re-timing:
    npx tsx scripts/ep05-engine.ts && python3 scripts/gen_audio_ep05.py
Everything is synthesised (no samples). Four-stroke single: one firing every two crank turns = rpm/120 Hz."""
import json, sys
from pathlib import Path
import numpy as np
from scipy import signal
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_audio as g
import gen_audio_ep04 as e4
from gen_audio import SR, env_metrics
e4.EPISODE = "ep05"
ROOT = g.ROOT
rnd = np.random.default_rng(505)

def ring(freqs, decs, amps, n):
    t = np.arange(n) / SR
    return sum(a * np.sin(2 * np.pi * f * t + i) * np.exp(-t / d) for i, (f, d, a) in enumerate(zip(freqs, decs, amps)))

def gear_click():
    n = int(0.3 * SR); y = np.zeros(n); a = int(0.02 * SR); b = int(0.055 * SR)
    y[a:] += 0.5 * ring([1900, 3150], [0.006, 0.004], [1, .6], n - a)
    y[b:] += ring([310, 820, 2300], [0.03, 0.014, 0.007], [1, .7, .5], n - b)
    y[b:] += 0.5 * rnd.standard_normal(n - b) * np.exp(-np.arange(n - b) / SR / 0.004)
    return np.stack([y, y]), 0.055, "foot gear lever: light contact, then the click as the gear engages", "foley"

def drivetrain_clunk():
    n = int(0.5 * SR); y = np.zeros(n); a = int(0.03 * SR)
    y[a:] += ring([72, 148, 410, 960], [0.09, 0.055, 0.03, 0.012], [1, .8, .45, .3], n - a)
    y[a:] += 0.35 * signal.lfilter(*signal.butter(2, 1800 / (SR / 2)), rnd.standard_normal(n - a)) * np.exp(-np.arange(n - a) / SR / 0.02)
    b = int(0.1 * SR); y[b:] += 0.3 * ring([520, 1340], [0.02, 0.01], [1, .6], n - b)
    return np.stack([y, y]), 0.03, "abrupt clutch engagement: drivetrain slack taken up with a dull clunk", "foley"

def engine_track():
    d = np.array(json.loads((ROOT / "src/episodes/ep05/engine-track.json").read_text()), float)
    n = int(len(d) / 30 * SR); t = np.arange(n) / SR; tf = np.arange(len(d)) / 30
    rpm, thr, vol = (np.interp(t, tf, d[:, i]) for i in range(3))
    k = np.hanning(int(0.02 * SR)); k /= k.sum()
    thr, vol = np.convolve(thr, k, "same"), np.convolve(vol, k, "same")
    ph = np.cumsum(rpm / 120) / SR
    jit = np.interp(ph, np.arange(int(ph[-1]) + 3), 1 + 0.10 * rnd.standard_normal(int(ph[-1]) + 3))
    fr = ph % 1.0
    pulse = np.exp(-fr * 9) * np.sin(2 * np.pi * fr * 3.0) + 0.45 * np.exp(-((fr - 0.5) % 1.0) * 14) * np.sin(2 * np.pi * ((fr - 0.5) % 1.0) * 5)
    y = pulse * jit
    air = rnd.standard_normal(n)
    b, a = signal.butter(2, [90 / (SR / 2), 420 / (SR / 2)], "band"); body = signal.lfilter(b, a, y)
    b, a = signal.butter(2, [420 / (SR / 2), 2600 / (SR / 2)], "band"); bite = signal.lfilter(b, a, y); rush = signal.lfilter(b, a, air)
    low = signal.lfilter(*signal.butter(2, 160 / (SR / 2)), y)
    # throttle open = louder and brighter; closed-throttle overrun = hollow, quieter, some popping of its own
    y = 1.5 * body * (0.55 + 0.6 * thr) + 1.7 * bite * (0.10 + 0.9 * thr) + 0.8 * low + 0.05 * rush * (0.25 + thr) * (0.4 + 0.6 * np.exp(-fr * 4))
    y = np.tanh(1.3 * y) * vol
    y = y / np.abs(y).max() * 10 ** (-3 / 20)
    dl = int(0.0007 * SR)
    return np.stack([y, np.concatenate([np.zeros(dl), y[:-dl]])]).astype(np.float32)

if __name__ == "__main__":
    up = {}
    for name, fn in (("gear_click", gear_click), ("drivetrain_clunk", drivetrain_clunk)):
        y, up[name] = e4.run_sfx(name, fn); g.write(g.SFX_DIR / f"{name}.wav", y); print(name, up[name]["peakSec"], up[name]["durationSec"])
    y = engine_track(); g.write(g.SFX_DIR / "ep05_engine.wav", y)
    up["ep05_engine"] = {"file": "audio/sfx/ep05_engine.wav", **env_metrics(y), "peakSec": 0, "description": "engine pitch/load for the whole of Ep05, generated from the animated rpm", "category": "engine", "episode": "ep05"}
    print("engine", y.shape[1] / SR, "s", round(e4.lufs(y), 1), "LUFS")
    e4._write_manifest(g.SFX_DIR / "manifest.json", up)
    e4.main(["sync-src"])
