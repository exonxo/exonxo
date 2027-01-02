#!/usr/bin/env python3
"""Ep10 "Your First Long-Distance Solo Ride": music and effects, all synthesised here.

    python3 scripts/gen_audio_ep10.py            # everything
    python3 scripts/gen_audio_ep10.py --no-music # effects and the engine bed only

Music (the client's brief: "original cinematic travel instrumentals", "atmospheric music during highway sequences",
"calm instrumental music during the overnight stop and arrival"):
  ep10_travel  the travel theme, 100 BPM, G major: fingerpicked guitar, soft kit, bass, a string line from bar 12
  ep10_calm    the night: slow picked guitar and a warm pad, 72 BPM, E minor to G, no drums
The garage keeps to ep04_tech (sparse) and the two riders' talk to ep09_funk, as in earlier episodes.
"""
import json, sys
from pathlib import Path
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_audio as g
import gen_audio_ep04 as e4
import gen_audio_ep07 as e7
import gen_audio_ep08 as e8
import gen_audio_ep09 as e9
from gen_audio import SR, N, env_metrics, note_hz as hz

ROOT = Path(__file__).resolve().parent.parent
e4.EPISODE = "ep10"

def level(y, lufs=-14.5):
    return y * 10 ** ((lufs - e4.lufs(y)) / 20)

# ---------------------------------------------------------------- the travel theme
BPM = 100.0
S8 = 60 / BPM / 2
BAR = 8 * S8
PROG = ["G", "D", "Em", "C"]
TONES = {"G": ["G2", "D3", "G3", "B3", "D4", "G4"], "D": ["D2", "A2", "D3", "F#3", "A3", "D4"], "Em": ["E2", "B2", "E3", "G3", "B3", "E4"], "C": ["C2", "G2", "C3", "E3", "G3", "C4"]}
PICK = [0, 2, 3, 4, 2, 3, 5, 3]  # which string of the chord on each eighth
TUNE = [  # (bar, eighth, note, length in eighths): eight bars, played twice
    (0, 0, "D5", 3), (0, 3, "B4", 1), (0, 4, "G4", 4), (1, 0, "A4", 3), (1, 3, "F#4", 1), (1, 4, "D4", 4),
    (2, 0, "E4", 2), (2, 2, "G4", 2), (2, 4, "B4", 4), (3, 0, "C5", 3), (3, 3, "B4", 1), (3, 4, "G4", 4),
    (4, 0, "D5", 3), (4, 3, "E5", 1), (4, 4, "G5", 4), (5, 0, "F#5", 3), (5, 3, "E5", 1), (5, 4, "D5", 4),
    (6, 0, "E5", 2), (6, 2, "D5", 2), (6, 4, "B4", 4), (7, 0, "C5", 2), (7, 2, "D5", 2), (7, 4, "G4", 6),
]

def gtr(nm, dur, vel=1.0, seed=0, bright=0.5):
    y = g.pluck(hz(nm), dur, bright=bright, seed=seed)
    t = np.arange(len(y)) / SR
    return g.hp(y, 90) * np.minimum(1, (dur - t) / 0.08).clip(0) * vel

def pad(notes, dur, vel=1.0):
    n = N(dur); t = np.arange(n) / SR
    y = sum(g.saw(np.full(n, hz(nm) * d)) for nm in notes for d in (0.997, 1.003))
    return g.lp(y, 1300) * np.minimum(1, t / 0.5) * np.minimum(1, (dur - t) / 0.5).clip(0) * 0.02 * vel

def music_ep10_travel(bars=44):
    total = bars * BAR + 2.0
    b = {k: np.zeros((2, N(total))) for k in ("gtr", "kit", "bass", "pad", "lead")}
    K, SN, H = g.kick(dur=0.34, f_hi=120, f_lo=46, tau=0.15, click=0.2), e8.snare(), g.hat()
    for bar in range(bars):
        ch = PROG[bar % 4]; t0 = bar * BAR; tones = TONES[ch]
        full = bar >= 4  # four bars of guitar and pad alone, then the kit and the bass
        for s, k in enumerate(PICK):
            g.place(b["gtr"], g.stereo(gtr(tones[k], 1.5, 0.9 if s % 4 == 0 else 0.62, seed=bar * 8 + s), -0.28), t0 + s * S8 + (0.008 if s % 2 else 0))
        if bar >= 2:  # a second guitar answers on the off-beats, an octave of the chord up, on the right
            for s in (1, 3, 5, 7):
                g.place(b["gtr"], g.stereo(gtr(tones[3 + (s // 2) % 3], 0.9, 0.34, seed=900 + bar * 8 + s, bright=0.75), 0.36), t0 + s * S8 + 0.012)
        g.place(b["pad"], g.stereo(pad(tones[2:5], BAR + 0.5)), t0)
        if full:
            for s in (0, 4): g.place(b["kit"], K, t0 + s * S8, 0.8)
            if bar % 2: g.place(b["kit"], K, t0 + 7 * S8, 0.45)
            for s in (2, 6): g.place(b["kit"], SN, t0 + s * S8, 0.34); g.place(b["kit"], g.clap(seed=21 + bar % 3, tail=0.18), t0 + s * S8, 0.1)
            for s in range(8):
                g.place(b["kit"], g.stereo(H, 0.3), t0 + s * S8, 0.16 if s % 2 == 0 else 0.26)
                g.place(b["kit"], g.stereo(H, -0.3), t0 + s * S8 + S8 / 2, 0.08)
            for s, ln, v in ((0, 3, 1.0), (3, 1, 0.7), (4, 3, 0.9), (7, 1, 0.7)):
                g.place(b["bass"], e8.bass(hz(tones[0]), ln * S8 * 0.9, v), t0 + s * S8, 1.0)
    for rep in range(12, bars - 7, 8):  # the tune: strings, with a quiet octave below
        for bar, s, nm, ln in TUNE:
            t = (rep + bar) * BAR + s * S8
            g.place(b["lead"], g.stereo(e9.strings(nm, ln * S8 + 0.3, 1.25), 0.12), t)
            g.place(b["lead"], g.stereo(e9.strings(nm[:-1] + str(int(nm[-1]) - 1), ln * S8 + 0.3, 0.6), -0.2), t)
    end = bars * BAR  # a last G chord, let ring
    for i, nm in enumerate(TONES["G"]): g.place(b["gtr"], g.stereo(gtr(nm, 2.0, 0.9, seed=7000 + i), -0.1), end + i * 0.03)
    y = b["gtr"] * 1.0 + b["kit"] * 0.8 + b["bass"] * 0.75 + b["pad"] * 1.0 + b["lead"] * 0.9
    return level(g.finalize(np.tanh(g.reverb(y, rt=1.5, wet=0.2)[:, : N(total)] * 0.9), peak_db=-1.5, trim=False))

# ---------------------------------------------------------------- the night
def music_ep10_calm(bars=20):
    bpm = 72.0; s8 = 60 / bpm / 2; bar_s = 8 * s8; total = bars * bar_s + 2.5
    y = np.zeros((2, N(total)))
    prog = ["Em", "C", "G", "D"]
    bell = [(0, "B4"), (4, "G4"), (8, "E5"), (12, "D5"), (16, "B4"), (20, "A4"), (24, "G4"), (28, "A4")]
    for bar in range(bars):
        tones = TONES[prog[bar % 4]]; t0 = bar * bar_s
        for s, k in enumerate([0, 2, 3, 4, 3, 2, 4, 3]):
            g.place(y, g.stereo(gtr(tones[k], 2.2, 0.8 if s == 0 else 0.5, seed=300 + bar * 8 + s, bright=0.35), -0.2 + 0.05 * s), t0 + s * s8)
        g.place(y, g.stereo(pad(tones[1:5], bar_s + 0.8, 1.4)), t0)
    for rep in range(4, bars - 3, 4):
        for s, nm in bell:
            g.place(y, g.stereo(g.fm_bell(hz(nm), dur=1.6, ratio=2.0, index=1.2, tau=0.7) * 0.16, 0.25), rep * bar_s + s * s8)
    return level(g.finalize(np.tanh(g.reverb(y, rt=2.2, wet=0.3)[:, : N(total)] * 0.9), peak_db=-1.5, trim=False), -16.0)

# ---------------------------------------------------------------- effects
def gauge():
    """a pressure gauge pushed on to a valve: a short hiss, then the gauge's two soft beeps"""
    n = N(0.9); t = np.arange(n) / SR
    hiss = g.bp(g.noise(n, 301), 3500, 11000) * (np.exp(-t / 0.05) + 0.25 * np.exp(-t / 0.2)) * (t < 0.42)
    click = g.bp(g.noise(n, 302), 900, 3000) * np.exp(-t / 0.006) * 0.8
    y = hiss * 0.8 + click
    for k in (0.5, 0.66):
        m = N(0.07); tt = np.arange(m) / SR
        y[N(k): N(k) + m] += np.sin(2 * np.pi * 2350 * tt) * np.minimum(1, tt / 0.004) * np.minimum(1, (0.07 - tt) / 0.012) * 0.28
    return g.stereo(y), 0.0, "a tyre pressure gauge pressed on a valve: hiss, two beeps", "foley"

def horn():
    n = N(0.3); t = np.arange(n) / SR
    y = sum(g.lp(g.square(np.full(n, f), duty=0.42), 2600) for f in (392.0, 494.0))
    env = np.minimum(1, t / 0.008) * np.minimum(1, (0.24 - t) / 0.03).clip(0)
    return g.stereo(g.sat(y * env * 0.5, 1.2)), 0.0, "one short tap of a motorcycle horn", "foley"

def zip_():
    n = N(0.42); t = np.arange(n) / SR
    teeth = (np.sin(2 * np.pi * np.cumsum(90 + 260 * t / 0.42) / SR) > 0.2).astype(float)
    y = g.bp(g.noise(n, 311), 1800 + 0 * t[0], 7500) * teeth * np.minimum(1, t / 0.02) * np.minimum(1, (0.42 - t) / 0.05)
    return g.stereo(y * 0.9), 0.0, "a bag zip pulled closed", "foley"

def snap():
    """a throttle twisted and let go: the grip snapping shut against its stop"""
    n = N(0.28); t = np.arange(n) / SR
    twist = g.bp(g.noise(n, 321), 500, 2200) * np.exp(-((t - 0.05) / 0.04) ** 2) * 0.25
    k = N(0.14); hit = np.zeros(n)
    hit[k:] = (g.bp(g.noise(n, 322), 1200, 5200) * np.exp(-t / 0.005) + 0.6 * np.sin(2 * np.pi * 210 * t) * np.exp(-t / 0.025))[: n - k]
    return g.stereo(twist + hit), 0.14, "a throttle grip twisted and released: it snaps shut", "foley"

def wind():
    """road wind past a helmet: a loop"""
    d = 6.0; n = N(d); t = np.arange(n) / SR
    a = g.lp(g.noise(n, 331), 520) * (0.75 + 0.25 * np.sin(2 * np.pi * t / 3.0))
    b = g.bp(g.noise(n, 332), 700, 2600) * (0.22 + 0.12 * np.sin(2 * np.pi * t / 2.0 + 1.0))
    y = np.stack([a + b, a * 0.92 + np.roll(b, N(0.011))])
    return g.loop_xfade(y, N(d) - N(0.5), N(0.5)), 0.0, "wind and road noise at a steady cruise (loop)", "ambience", True

def helmet_off():
    n = N(0.6); t = np.arange(n) / SR
    y = g.bp(g.noise(n, 341), 300, 1800) * np.exp(-((t - 0.2) / 0.12) ** 2) * 0.6
    k = N(0.03); y[k:] += (g.bp(g.noise(n, 342), 1500, 5000) * np.exp(-t / 0.004) * 0.5)[: n - k]
    return g.stereo(y), 0.03, "a helmet strap unclipped and the helmet lifted off", "foley"

def engine_track():
    """Newbie's Hunter, alone: [rpm, throttle, volume] per frame from src/episodes/ep10/engine-track.json (scripts/ep10-engine.ts)."""
    p = ROOT / "src/episodes/ep10/engine-track.json"
    if not p.exists(): return None
    y = e7.engine("HUNTER", np.array(json.loads(p.read_text())["HUNTER"], float))
    y = np.tanh(np.stack([y * 1.05, y * 0.95]) / 2.4)
    return (y / max(1e-6, np.abs(y).max()) * 10 ** (-3 / 20)).astype(np.float32)

if __name__ == "__main__":
    up = {}
    for name, fn in (("ep10_gauge", gauge), ("ep10_horn", horn), ("ep10_zip", zip_), ("ep10_snap", snap), ("ep10_wind", wind), ("ep10_helmet", helmet_off)):
        y, up[name] = e4.run_sfx(name, fn); g.write(g.SFX_DIR / f"{name}.wav", y); print(name, up[name]["peakSec"], up[name]["durationSec"])
    y = engine_track()
    if y is not None:
        g.write(g.SFX_DIR / "ep10_engine.wav", y)
        up["ep10_engine"] = {"file": "audio/sfx/ep10_engine.wav", **env_metrics(y), "peakSec": 0, "description": "Newbie's Hunter through Ep10, driven by the animated ride", "category": "engine", "episode": "ep10", "loop": False}
    e4._write_manifest(g.SFX_DIR / "manifest.json", up)
    if "--no-music" not in sys.argv:
        for name, fn in (("ep10_travel", music_ep10_travel), ("ep10_calm", music_ep10_calm)):
            y = fn(); g.write(g.MUS_DIR / f"{name}.wav", y); print(name, round(y.shape[1] / SR, 2), "s", round(e4.lufs(y), 1), "LUFS")
    e4.main(["sync-src"])
