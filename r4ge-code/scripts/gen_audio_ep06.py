#!/usr/bin/env python3
"""The R4GE Code, Episode 06 audio: the four-note SLOW / LOOK / PRESS / ROLL motif, a soft grip-press click, and one
continuous engine track whose pitch follows the ANIMATED rpm.  Run after any re-timing:
    npx tsx scripts/ep06-engine.ts && python3 scripts/gen_audio_ep06.py
Everything is synthesised (no samples)."""
import inspect, sys
from pathlib import Path
import numpy as np
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_audio as g
import gen_audio_ep04 as e4
import gen_audio_ep05 as e5
from gen_audio import SR, env_metrics
e4.EPISODE = "ep06"
# same engine model as Ep05, reading this episode's track
exec(inspect.getsource(e5.engine_track).replace("ep05", "ep06"), e5.__dict__)
rnd = np.random.default_rng(606)
NOTES = [329.63, 392.00, 493.88, 659.25]  # E4 G4 B4 E5: one rising phrase

def mallet(f, dur=0.9):
    n = int(dur * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.22) + 0.35 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.12) + 0.18 * np.sin(2 * np.pi * 4.02 * f * t) * np.exp(-t / 0.05)
    a = int(0.004 * SR); y[:a] *= np.linspace(0, 1, a)
    return y

def step(i):
    def fn():
        pre = int(0.01 * SR); y = np.concatenate([np.zeros(pre), mallet(NOTES[i])])
        return np.stack([y, y]), 0.012, f"motif note {i + 1} of 4 ({['SLOW', 'LOOK', 'PRESS', 'ROLL'][i]})", "ui"
    return fn

def phrase():
    gap = int(0.13 * SR); n = gap * 3 + int(1.1 * SR); y = np.zeros(n)
    for i, f in enumerate(NOTES):
        m = mallet(f, 1.0); y[i * gap:i * gap + len(m)] += m[:n - i * gap]
    return np.stack([y, y]), 0.012, "the four motif notes as one quick phrase", "ui"

def grip_press():
    n = int(0.18 * SR); t = np.arange(n) / SR; a = int(0.01 * SR); y = np.zeros(n)
    y[a:] += e5.ring([520, 1450, 2900], [0.012, 0.006, 0.003], [1, .5, .3], n - a) + 0.25 * rnd.standard_normal(n - a) * np.exp(-np.arange(n - a) / SR / 0.003)
    return np.stack([y, y]), 0.011, "soft mechanical click: a control being pressed", "foley"

if __name__ == "__main__":
    up = {}
    fns = [(f"ep06_step_{i + 1}", step(i)) for i in range(4)] + [("ep06_phrase", phrase), ("ep06_press", grip_press)]
    for name, fn in fns:
        y, up[name] = e4.run_sfx(name, fn); g.write(g.SFX_DIR / f"{name}.wav", y); print(name, up[name]["peakSec"], up[name]["durationSec"])
    y = e5.engine_track(); g.write(g.SFX_DIR / "ep06_engine.wav", y)
    up["ep06_engine"] = {"file": "audio/sfx/ep06_engine.wav", **env_metrics(y), "peakSec": 0, "description": "engine pitch/load for the whole of Ep06, generated from the animated rpm", "category": "engine", "episode": "ep06"}
    print("engine", y.shape[1] / SR, "s", round(e4.lufs(y), 1), "LUFS")
    e4._write_manifest(g.SFX_DIR / "manifest.json", up)
    e4.main(["sync-src"])
