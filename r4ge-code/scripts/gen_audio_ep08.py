#!/usr/bin/env python3
"""The R4GE Code, Episode 08 audio. Everything is synthesised (no samples, nothing copied):
  music  ep08_funk (main groove, 114 BPM, E dorian), ep08_docu (solemn "science documentary" bed), ep08_spy (tiptoe cue)
  sfx    notification pops (four pitches + a harsh one), send, snore, latch, door, boot strap
  engine ep08_engine.wav: the five engines, driven by src/episodes/ep08/engine-track.json
Run after any re-timing:   npx tsx scripts/ep08-engine.ts && python3 scripts/gen_audio_ep08.py"""
import json, sys
from pathlib import Path
import numpy as np
from scipy import signal
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_audio as g
import gen_audio_ep04 as e4
import gen_audio_ep07 as e7
from gen_audio import SR, N, T, env_metrics, note_hz as hz
e4.EPISODE = "ep08"
# the sixth engine of the third cut: a 400 single, tighter and brighter than the 350s (added here only; Ep07 is not changed)
e7.ENG["SCRAMBLER"] = dict(thump=1.0, bite=1.25, body=(90, 470), dec=10, loose=0.07, whine=0.0, drive=1.4)
ROOT = Path(__file__).resolve().parent.parent
rnd = np.random.default_rng(808)

# ---------------------------------------------------------------- main groove
BPM = 114.0
S16 = 60 / BPM / 4
BAR = 16 * S16
SWING = 0.014

def step(bar, s): return bar * BAR + s * S16 + (SWING if s % 2 else 0)

def snare():
    n = N(0.19); t = np.arange(n) / SR
    y = g.bp(g.noise(n, 5), 900, 6500) * np.exp(-t / 0.045) + 0.7 * np.sin(2 * np.pi * (210 - 40 * t / t[-1]) * t) * np.exp(-t / 0.035)
    return g.sat(y * 1.6, 1.4)

def bass(f, dur, vel=1.0, pop=False):
    n = N(dur + 0.05); t = np.arange(n) / SR
    y = 0.6 * g.saw(np.full(n, f)) + 0.5 * g.square(np.full(n, f), duty=0.4) + 0.5 * np.sin(2 * np.pi * f * t)
    cut = 380 + (2600 if pop else 1500) * np.exp(-t / (0.03 if pop else 0.06))
    # a moving low-pass in eight short blocks is enough for a pluck
    out = np.zeros(n); k = n // 8 + 1
    for i in range(0, n, k): out[i:i + k] = g.lp(y, float(cut[i]))[i:i + k]
    e = np.minimum(1, t / 0.004) * np.exp(-t / (0.09 if pop else 0.22)) * (t < dur) + 0
    return g.sat(out * e * vel * 1.5, 1.6)

def chank(notes, vel=1.0, mute=False):
    n = N(0.11); y = np.zeros(n)
    for i, nm in enumerate(notes):
        p = g.pluck(hz(nm), 0.11, bright=0.9, seed=i)[:n]; y[: len(p)] += np.roll(p, i * 90) * 0.5
    y = g.hp(y, 500 if not mute else 1400) * np.exp(-np.arange(n) / SR / (0.012 if mute else 0.035))
    return y * vel

def conga(f=260, vel=1.0):
    n = N(0.14); t = np.arange(n) / SR
    return np.sin(2 * np.pi * (f * (1 + 0.5 * np.exp(-t / 0.012))) * t) * np.exp(-t / 0.05) * vel

def cowbell(vel=1.0):
    n = N(0.12); t = np.arange(n) / SR
    return g.bp(g.square(np.full(n, 587.0)) + g.square(np.full(n, 845.0)), 500, 4000) * np.exp(-t / 0.035) * vel * 0.5

BASS = {  # (16th step, note, length in 16ths, velocity, pop)
    "E": [(0, "E2", 2, 1, 0), (3, "E2", 1, .8, 0), (6, "G2", 1, .8, 0), (7, "A2", 1, .9, 0), (10, "E3", 1, 1, 1), (11, "D3", 1, .8, 1), (14, "B2", 1, .85, 0), (15, "D3", 1, .8, 0)],
    "A": [(0, "A2", 2, 1, 0), (3, "A2", 1, .8, 0), (6, "C#3", 1, .8, 0), (7, "E3", 1, .9, 0), (10, "A3", 1, 1, 1), (11, "G3", 1, .8, 1), (14, "E3", 1, .85, 0), (15, "G2", 1, .85, 0)],
}
CHORD = {"E": ["G3", "B3", "D4", "E4"], "A": ["G3", "C#4", "E4", "A4"]}
KICK = {"E": [0, 7, 10], "A": [0, 3, 10]}
LICK = [(0, "E4"), (2, "G4"), (3, "A4"), (5, "B4"), (6, "D5"), (8, "E5"), (11, "D5"), (12, "B4"), (14, "A4")]

def music_ep08_funk(bars=44):
    total = bars * BAR + 1.0
    b = {k: np.zeros((2, N(total))) for k in ("drum", "bass", "gtr", "perc", "lead")}
    K, SN, H, HO = g.kick(dur=0.3, f_hi=150, f_lo=52, tau=0.12), snare(), g.hat(), g.hat(open_=True)
    for bar in range(bars):
        ch = "E" if bar % 2 == 0 else "A"
        fill = bar % 8 == 7
        for s in KICK[ch]: g.place(b["drum"], K, step(bar, s), 1.0)
        for s in (4, 12): g.place(b["drum"], SN, step(bar, s), 0.8); g.place(b["drum"], g.clap(seed=21 + bar % 3, tail=0.2), step(bar, s), 0.22)
        if fill:
            for s in (13, 14, 15): g.place(b["drum"], SN, step(bar, s), 0.35 + 0.15 * (s - 13))
        else: g.place(b["drum"], SN, step(bar, 15), 0.18)
        for s in range(16):
            g.place(b["drum"], g.stereo(HO if s == 14 and bar % 2 else H, 0.25), step(bar, s), (0.34 if s % 4 == 2 else 0.2 if s % 2 == 0 else 0.11))
            g.place(b["perc"], g.stereo(g.hp(g.noise(N(0.03), s + bar), 6000) * np.exp(-np.arange(N(0.03)) / SR / 0.008), -0.5), step(bar, s), 0.07 if s % 2 else 0.12)
        for s, nm, ln, vel, pop in BASS[ch]: g.place(b["bass"], bass(hz(nm), ln * S16 * 0.85, vel, bool(pop)), step(bar, s), 1.0)
        for s in (2, 5, 9, 13): g.place(b["gtr"], g.stereo(chank(CHORD[ch], 0.9), -0.3), step(bar, s), 1.0)
        for s in (1, 6, 8, 11, 14): g.place(b["gtr"], g.stereo(chank(CHORD[ch], 0.5, mute=True), -0.3), step(bar, s), 0.6)
        for s, f in ((3, 290), (11, 250), (14, 330)): g.place(b["perc"], g.stereo(conga(f, 0.8), 0.45), step(bar, s), 0.5)
        if bar % 2 == 1: g.place(b["perc"], g.stereo(cowbell(), 0.3), step(bar, 8), 0.5)
        if bar % 4 == 3:
            for s, nm in LICK: g.place(b["lead"], g.stereo(g.pluck(hz(nm) * (1 if ch == "E" else 1), 0.25, bright=0.75, seed=s), 0.35), step(bar, s), 0.55)
    y = g.mix(1.0 * b["drum"], 0.9 * b["bass"], 0.55 * g.reverb(b["gtr"], rt=0.5, wet=0.12), 0.8 * b["perc"], 0.6 * g.reverb(b["lead"], rt=0.7, wet=0.18))[:, : N(total)]
    y = np.tanh(y * 0.9)
    y = g.finalize(y, peak_db=-1.5, trim=False)
    return y * 10 ** ((-14.5 - e4.lufs(y)) / 20)  # same loudness as the other series grooves, so the cue volumes mean the same

# ---------------------------------------------------------------- the solemn documentary bed (scene 4)
def music_ep08_docu(dur=12.0):
    n = N(dur); t = np.arange(n) / SR; y = np.zeros((2, n))
    pad = sum(g.saw(np.full(n, hz(nm) * d)) for nm in ("C3", "Eb3", "G3", "Bb3") for d in (0.997, 1.003))
    pad = g.lp(pad, 900) * np.minimum(1, t / 1.6) * 0.05
    y += g.stereo(pad)
    for i, (nm, t0, ln) in enumerate((("G3", 0.5, 2.6), ("C4", 3.1, 2.6), ("Eb4", 5.7, 2.4), ("D4", 8.1, 3.4))):
        m = N(ln); tt = np.arange(m) / SR; f = hz(nm) * (1 + 0.004 * np.sin(2 * np.pi * 5.2 * tt))
        horn = g.lp(g.saw(f) + 0.6 * g.square(f), 1100) * np.minimum(1, tt / 0.25) * np.minimum(1, (ln - tt) / 0.5) * 0.16
        g.place(y, g.stereo(horn, -0.15), t0)
    for t0 in (0.0, 5.7): g.place(y, g.timpani(hz("C2"), 2.2, 0.9, seed=3), t0, 0.5)
    for k in range(int(dur / 0.75)): g.place(y, g.stereo(g.fm_bell(hz("G6"), 0.3, tau=0.08, index=2.0), 0.6 if k % 2 else -0.6), 0.2 + k * 0.75, 0.035)
    return g.finalize(g.reverb(y, rt=2.2, wet=0.3)[:, :n], peak_db=-3.0, trim=False)

# ---------------------------------------------------------------- the tiptoe cue (scene 5): one plucked note per step, 14 frames apart
def music_ep08_spy(steps=9):
    q = 14 / 30; n = N(steps * q + 0.6); y = np.zeros((2, n))
    walk = ["E2", "G2", "A2", "Bb2", "E2", "G2", "Bb2", "A2", "B2"]
    for i in range(steps):
        g.place(y, g.pluck(hz(walk[i % len(walk)]) * 2, 0.4, bright=0.5, seed=i), i * q, 0.9)
        if i % 2: g.place(y, g.stereo(g.bp(g.noise(N(0.02), i), 1500, 5000) * np.linspace(1, 0, N(0.02)), 0.4), i * q, 0.35)
        if i % 4 == 3:
            for j, nm in enumerate(("B5", "Bb5", "B5")): g.place(y, g.stereo(g.fm_bell(hz(nm), 0.25, tau=0.09, index=1.5), -0.4), i * q + q / 2 + j * 0.075, 0.1)
    return g.finalize(g.reverb(y, rt=0.6, wet=0.14)[:, :n], peak_db=-3.0, trim=False)

# ---------------------------------------------------------------- effects
def pop(f, harsh=False):
    def fn():
        n = N(0.16); t = np.arange(n) / SR
        w = np.sin(2 * np.pi * f * (1 + 0.35 * np.exp(-t / 0.012)) * t) * np.exp(-t / 0.035) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-((t - 0.05).clip(0)) / 0.03) * (t > 0.05)
        if harsh: w = np.tanh(3.5 * w) + 0.3 * g.square(np.full(n, f * 2)) * np.exp(-t / 0.02)
        return g.stereo(w), 0.001, ("harsh, insistent notification pop" if harsh else f"soft notification pop ({f:.0f} Hz)"), "ui"
    return fn
def send():
    n = N(0.14); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * np.cumsum(500 + 1600 * (t / t[-1]) ** 2) / SR) * np.sin(np.pi * t / t[-1]) ** 2 + 0.3 * g.bp(g.noise(n, 3), 2000, 7000) * np.sin(np.pi * t / t[-1]) ** 2
    return g.stereo(y), 0.07, "message sent: short rising swish", "ui"
def snore():
    n = N(2.9); t = np.arange(n) / SR; y = np.zeros(n)
    a = (t < 1.25); rattle = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 27 * t)) * (0.6 + 0.4 * np.sin(2 * np.pi * 3 * t))
    y += g.bp(g.noise(n, 9, "pink"), 110, 620) * np.sin(np.pi * (t / 1.25).clip(0, 1)) ** 1.5 * rattle * a * 1.4
    b = (t > 1.55) & (t < 2.7)
    y += g.bp(g.noise(n, 10), 350, 1900) * np.sin(np.pi * ((t - 1.55) / 1.15).clip(0, 1)) ** 2 * b * 0.35
    return g.stereo(y), 0.6, "one gentle snore: rattling breath in, soft breath out", "foley"
def latch():
    n = N(0.2); t = np.arange(n) / SR
    y = g.bp(g.noise(n, 4), 2200, 6000) * np.exp(-t / 0.004) + 0.8 * np.sin(2 * np.pi * 170 * t) * np.exp(-t / 0.03)
    i = N(0.07); y[i:] += (g.bp(g.noise(n, 6), 1800, 5200) * np.exp(-t / 0.005))[: n - i] * 0.7
    return g.stereo(y), 0.001, "door latch: two small metal clicks", "foley"
def door():
    n = N(1.25); t = np.arange(n) / SR
    f = 430 - 120 * (t / 0.9).clip(0, 1) + 14 * np.sin(2 * np.pi * 9 * t)
    creak = g.bp(g.saw(f), 300, 2400) * np.sin(np.pi * (t / 0.9).clip(0, 1)) ** 2 * 0.22 * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t))
    i = N(0.95); th = np.zeros(n); m = n - i; tt = np.arange(m) / SR
    th[i:] = np.sin(2 * np.pi * (95 - 30 * tt / 0.2) * tt) * np.exp(-tt / 0.06) + 0.5 * g.bp(g.noise(m, 8), 1500, 5000) * np.exp(-tt / 0.006)
    return g.stereo(creak + th), 0.95, "a door closed very slowly: a small creak, then a soft thud and click", "foley"
def strap():
    n = N(0.3); t = np.arange(n) / SR
    grain = np.repeat(rnd.random(n // 60 + 1) > 0.35, 60)[:n]
    y = g.bp(g.noise(n, 12), 2000, 9000) * grain * np.sin(np.pi * t / t[-1]) ** 0.7
    return g.stereo(y), 0.05, "a boot strap ripped open", "foley"

def engine_track():
    d = json.loads((ROOT / "src/episodes/ep08/engine-track.json").read_text())
    pan = {"CAPTAIN": 0, "LATIF": -.35, "CREATOR": .35, "HUNTER": -.12, "PLAN": .2, "SCRAMBLER": -.3}
    L = R = 0
    for who, tr in d.items():
        y = e7.engine(who, np.array(tr, float)); L = L + y * (1 - max(0, pan[who])); R = R + y * (1 + min(0, pan[who]))
    y = np.stack([L, R]); y = np.tanh(y / 3.0); return (y / max(1e-6, np.abs(y).max()) * 10 ** (-3 / 20)).astype(np.float32)

if __name__ == "__main__":
    up = {}
    fns = [(f"ep08_pop_{c}", pop(f)) for c, f in zip("abcd", (880, 988, 1175, 1319))] + [("ep08_pop_harsh", pop(1047, True)), ("ep08_send", send), ("ep08_snore", snore), ("ep08_latch", latch), ("ep08_door", door), ("ep08_strap", strap)]
    for name, fn in fns:
        y, up[name] = e4.run_sfx(name, fn); g.write(g.SFX_DIR / f"{name}.wav", y); print(name, up[name]["peakSec"], up[name]["durationSec"])
    y = engine_track(); g.write(g.SFX_DIR / "ep08_engine.wav", y)
    up["ep08_engine"] = {"file": "audio/sfx/ep08_engine.wav", **env_metrics(y), "peakSec": 0, "description": "the engines of Ep08 (five, and a sixth at the end), driven by the animated revs", "category": "engine", "episode": "ep08", "loop": False}
    e4._write_manifest(g.SFX_DIR / "manifest.json", up)
    if "--no-music" not in sys.argv:
        for name, fn in (("ep08_funk", music_ep08_funk), ("ep08_docu", music_ep08_docu), ("ep08_spy", music_ep08_spy)):
            y = fn(); g.write(g.MUS_DIR / f"{name}.wav", y); print(name, round(y.shape[1] / SR, 2), "s", round(e4.lufs(y), 1), "LUFS")
    e4.main(["sync-src"])
