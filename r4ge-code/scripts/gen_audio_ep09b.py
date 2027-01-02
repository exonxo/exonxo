#!/usr/bin/env python3
"""Ep09 sixth cut: sound for the new opening and the hero entry, all synthesised here.

    python3 scripts/gen_audio_ep09b.py

Effects: ep09_storm (rain bed), ep09_thunder, ep09_phonebuzz, ep09_doom (the film hit). Music: ep09_card (the time card's
silly little tune, our own), ep09_hero (swell for 1.2 s, then the drop; the romance motif played big), ep09_party (116 BPM).
The cheer `ep09_woohoo` is three Sarvam takes of the three men, mixed; it is kept as a file.
"""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_audio as g
import gen_audio_ep08 as e8
import gen_audio_ep09 as e9
from gen_audio import SR, N, note_hz as hz
rng = np.random.default_rng(906)
T = lambda d: np.arange(N(d)) / SR
def put(b, y, t, k=1.0): g.place(b, y if y.ndim == 2 else g.stereo(y, 0), t, k)

def storm(d=9.0):
    y = np.stack([g.bp(rng.standard_normal(N(d)), 700, 7000) * 0.5 + g.bp(rng.standard_normal(N(d)), 90, 400) * 0.35 for _ in range(2)])
    for _ in range(260):
        n = N(0.012); i = rng.integers(0, y.shape[1] - n); y[rng.integers(0, 2), i:i + n] += 0.9 * rng.random() * np.sin(2 * np.pi * rng.uniform(1800, 5200) * np.arange(n) / SR) * np.exp(-np.arange(n) / (0.003 * SR))
    return y * 0.3
def thunder(d=3.4):
    t = T(d); crack = g.bp(rng.standard_normal(len(t)), 300, 6000) * np.exp(-t / 0.09) * 0.9
    roll = sum(g.bp(rng.standard_normal(len(t)), 28, 150) * np.exp(-np.maximum(0, t - a) / 0.55) * (t > a) * k for a, k in ((0.03, 2.4), (0.45, 1.6), (0.95, 1.1)))
    return np.tanh(np.stack([crack + roll, np.roll(crack, 180) + roll]) * 0.9) * np.linspace(1, 0, len(t)) ** 0.5
def phonebuzz():
    t = T(0.42); y = np.sign(np.sin(2 * np.pi * 156 * t)) * 0.4 + 0.3 * np.sin(2 * np.pi * 312 * t)
    return g.stereo(g.bp(y * np.clip(t / 0.01, 0, 1) * np.clip((0.42 - t) / 0.03, 0, 1) * (1 + 0.2 * np.sin(2 * np.pi * 23 * t)), 90, 2600), 0)
def doom(d=2.6):
    t = T(d); y = sum(np.sin(2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * f * t)) * np.exp(-t / 0.85) for f in (36.7, 55, 73.4, 110.0))
    y += 0.5 * g.bp(g.saw(np.full(len(t), 73.4)) + g.saw(np.full(len(t), 77.8)), 70, 900) * np.exp(-t / 0.6) + g.bp(rng.standard_normal(len(t)), 60, 1500) * np.exp(-t / 0.05)
    return g.stereo(np.tanh(y * 0.5), 0) * np.clip((d - t) / 0.4, 0, 1)

def pluck(f, d=0.35):
    t = T(d); return sum(np.sin(2 * np.pi * f * k * t) * a * np.exp(-t * (6 + 5 * k)) for k, a in ((1, 1), (2, .5), (3, .3), (4, .12)))
def reed(f, d, vel=1.0):
    t = T(d); y = g.bp(g.square(f * (1 + 0.006 * np.sin(2 * np.pi * 6.5 * t)), duty=0.35), 250, 3800)
    return y * np.clip(t / 0.02, 0, 1) * np.clip((d - t) / 0.05, 0, 1) * vel * 0.4
def card():
    b = np.zeros((2, N(1.7)))
    for i, (nm, d) in enumerate((("G4", .12), ("E4", .12), ("A4", .2), ("F#4", .12), ("D4", .32))): put(b, reed(hz(nm), d + 0.05), [0, .15, .3, .52, .68][i], 0.8)
    for i, c in enumerate((("C4", "E4", "G4"), ("D4", "F#4", "A4"), ("C4", "E4", "G4"), ("G3", "B3", "D4"))):
        for j, nm in enumerate(c): put(b, pluck(hz(nm)), i * 0.25 + 0.012 * j, 0.5)
    put(b, pluck(hz("G2"), 0.5), 0, 0.8); put(b, pluck(hz("D2"), 0.5), 0.5, 0.8); put(b, e8.conga(210, 0.9), 1.02, 0.7)
    return b
def party(bars=1.5):
    b = np.zeros((2, N(3.2))); q = 60 / 116
    K, C = g.kick(dur=0.3, f_hi=160, f_lo=52, tau=0.12), g.clap(seed=5, tail=0.2)
    for i in range(6):
        put(b, K, i * q, 1.0); put(b, g.hat(open_=True), (i + .5) * q, 0.4)
        if i % 2: put(b, C, i * q, 0.7)
        for j, nm in enumerate(("D4", "F#4", "A4", "D5")): put(b, e9.clav(hz(nm) * (4 / 3 if i % 4 > 1 else 1), 0.7), (i + .5) * q, 0.3)
        put(b, e8.bass(hz("D2" if i % 4 < 2 else "G2"), q * .4, 1, False), i * q, .9); put(b, e8.bass(hz("D3" if i % 4 < 2 else "G3"), q * .3, .9, True), (i + .5) * q, .7)
    for i, nm in enumerate(("A4", "D5", "F#5", "A5", "F#5", "A5", "B5", "A5")): put(b, e9.clav(hz(nm)), i * q / 2, 0.75)
    return b
def hero(d=6.4, drop=1.2):
    b = np.zeros((2, N(d))); q = 60 / 100
    t = T(drop); sw = g.bp(rng.standard_normal(len(t)), 300, 6000) * (t / drop) ** 3
    put(b, sw, 0, 0.4)
    for nm in ("A2", "E3", "A3", "C#4"): x = e9.strings(nm, drop + 0.1, 0.6); put(b, x * np.linspace(0, 1, x.shape[-1]) ** 1.6, 0, 0.5)
    put(b, thunder(1.6) * 0.5, drop, 0.35)
    K, S = g.kick(dur=0.5, f_hi=140, f_lo=42, tau=0.2), e8.snare()
    beats = int((d - drop - 1.0) / q)
    for i in range(beats):
        put(b, K, drop + i * q, 1.0 if i % 2 == 0 else 0.0)
        if i % 4 == 3: put(b, K, drop + (i + .5) * q, .7)
        if i % 2: put(b, S, drop + i * q, .75); put(b, g.clap(seed=9, tail=.3), drop + i * q, .5)
        for s in range(4): put(b, g.hat(), drop + (i + s / 4) * q, .22 if s % 2 else .32)
    for s, nm, l in ((0, "A1", 3), (4, "F#1", 2.5)): put(b, e8.bass(hz(nm), l * q, 1, False), drop + s * q, 1.1)
    for nm, a, l in (("A4", 0, 1.4), ("C#5", 1.5, .5), ("E5", 2, 1.6), ("F#5", 4, .9), ("E5", 5, 2.2)): put(b, e9.strings(nm, l * q + .2), drop + a * q, .8); put(b, reed(hz(nm) / 2, l * q, .8), drop + a * q, .35)
    for c, a in ((("A3", "C#4", "E4"), 0), (("F#3", "A3", "C#4"), 4)):
        for nm in c: put(b, e9.strings(nm, 3.6 * q, .7), drop + a * q, .4)
    y = g.reverb(b, rt=0.9, wet=0.16)[:, :N(d)]; y[:, -N(.8):] *= np.linspace(1, 0, N(.8)); return y

if __name__ == "__main__":
    up = {}
    for name, fn, desc in (("ep09_storm", storm, "rain bed"), ("ep09_thunder", thunder, "thunder clap and roll"), ("ep09_phonebuzz", phonebuzz, "phone buzzing"), ("ep09_doom", doom, "low film hit")):
        y = fn(); y = y / np.abs(y).max() * 0.7; g.write(g.SFX_DIR / f"{name}.wav", y)
        up[name] = {"file": f"audio/sfx/{name}.wav", **g.env_metrics(y), "peakSec": 0, "description": desc, "category": "effect", "episode": "ep09", "loop": name == "ep09_storm"}
    import soundfile as sf
    w = np.asarray(sf.read(g.SFX_DIR / "ep09_woohoo.wav", always_2d=True)[0]).T
    up["ep09_woohoo"] = {"file": "audio/sfx/ep09_woohoo.wav", **g.env_metrics(w), "peakSec": 0, "description": "the three men cheer (Sarvam takes, mixed)", "category": "voice", "episode": "ep09", "loop": False}
    e9.e4._write_manifest(g.SFX_DIR / "manifest.json", up)
    for name, fn in (("ep09_card", card), ("ep09_hero", hero), ("ep09_party", party)):
        y = e9.level(g.finalize(np.tanh(fn() * 0.8), peak_db=-1.5, trim=False)); g.write(g.MUS_DIR / f"{name}.wav", y); print(name, y.shape[1] / SR, round(e9.e4.lufs(y), 1), round(float(np.abs(y).max()), 2))
    e9.e4.main(["sync-src"])
