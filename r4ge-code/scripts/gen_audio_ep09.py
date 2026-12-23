#!/usr/bin/env python3
"""Ep09 "When a Female Rider Joins the Group": music and effects, all synthesised here.

    python3 scripts/gen_audio_ep09.py            # everything
    python3 scripts/gen_audio_ep09.py --no-music # effects (and the engine bed, once its track exists)

Music: `ep09_funk` (main theme, 116 BPM, D minor), `ep09_romance_1..3` (the romantic motif, a little
more over the top each time; never used after the boyfriend call), `ep09_runway` (the photoshoot),
`ep09_ride` (the riding sequence), `ep09_tension` (the build before the outburst).
"""
import json, sys
from pathlib import Path
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_audio as g
import gen_audio_ep04 as e4
import gen_audio_ep07 as e7
import gen_audio_ep08 as e8
from gen_audio import SR, N, env_metrics, note_hz as hz

ROOT = Path(__file__).resolve().parent.parent
e4.EPISODE = "ep09"

def level(y, lufs=-14.5):
    return y * 10 ** ((lufs - e4.lufs(y)) / 20)

# ---------------------------------------------------------------- main theme
BPM = 116.0
S16 = 60 / BPM / 4
BAR = 16 * S16
def step(bar, s): return bar * BAR + s * S16 + (0.013 if s % 2 else 0)

BASS = {  # (16th step, note, length in 16ths, velocity, pop)
    "D": [(0, "D2", 2, 1, 0), (3, "D2", 1, .75, 0), (4, "F2", 1, .8, 0), (6, "G2", 1, .85, 0), (7, "A2", 1, .8, 0), (10, "C3", 1, 1, 1), (11, "D3", 1, .9, 1), (13, "A2", 1, .8, 0), (14, "C3", 1, .85, 0)],
    "G": [(0, "G2", 2, 1, 0), (3, "G2", 1, .75, 0), (4, "A2", 1, .8, 0), (6, "B2", 1, .85, 0), (7, "D3", 1, .8, 0), (10, "F3", 1, 1, 1), (11, "G3", 1, .9, 1), (13, "D3", 1, .8, 0), (15, "C3", 1, .85, 0)],
}
CHORD = {"D": ["F3", "A3", "C4", "E4"], "G": ["F3", "B3", "D4", "G4"]}
RIFF = [(0, "D4"), (1, "F4"), (3, "G4"), (4, "A4"), (6, "C5"), (8, "A4"), (10, "G4"), (11, "F4"), (13, "D4")]

def clav(f, vel=1.0):
    n = N(0.16); t = np.arange(n) / SR
    y = g.bp(g.square(np.full(n, f), duty=0.25) + 0.5 * g.saw(np.full(n, f * 2)), 400, 5200) * np.exp(-t / 0.05)
    return g.sat(y * vel * 1.3, 1.3)

def music_ep09_funk(bars=64):
    total = bars * BAR + 1.0
    b = {k: np.zeros((2, N(total))) for k in ("drum", "bass", "gtr", "perc", "lead")}
    K, SN, H, HO = g.kick(dur=0.3, f_hi=150, f_lo=50, tau=0.12), e8.snare(), g.hat(), g.hat(open_=True)
    for bar in range(bars):
        ch = "D" if bar % 4 < 2 else "G"
        for s in (0, 6, 10): g.place(b["drum"], K, step(bar, s), 1.0)
        for s in (4, 12): g.place(b["drum"], SN, step(bar, s), 0.8); g.place(b["drum"], g.clap(seed=21 + bar % 3, tail=0.2), step(bar, s), 0.2)
        if bar % 8 == 7:
            for s in (13, 14, 15): g.place(b["drum"], SN, step(bar, s), 0.3 + 0.17 * (s - 13))
        for s in range(16):
            g.place(b["drum"], g.stereo(HO if s == 14 and bar % 2 else H, 0.25), step(bar, s), (0.32 if s % 4 == 2 else 0.19 if s % 2 == 0 else 0.1))
        for s, nm, ln, vel, pop in BASS[ch]: g.place(b["bass"], e8.bass(hz(nm), ln * S16 * 0.85, vel, bool(pop)), step(bar, s), 1.0)
        for s in (2, 7, 9, 14): g.place(b["gtr"], g.stereo(e8.chank(CHORD[ch], 0.85), -0.3), step(bar, s), 1.0)
        for s in (1, 5, 11, 13): g.place(b["gtr"], g.stereo(e8.chank(CHORD[ch], 0.5, mute=True), -0.3), step(bar, s), 0.6)
        for s, f in ((3, 300), (9, 250), (15, 340)): g.place(b["perc"], g.stereo(e8.conga(f, 0.8), 0.45), step(bar, s), 0.5)
        if bar % 4 in (1, 3) and bar >= 4:
            tr = 1.0 if ch == "D" else 4 / 3
            for s, nm in RIFF: g.place(b["lead"], g.stereo(clav(hz(nm) * tr, 0.8), 0.35), step(bar, s), 0.5)
    y = g.mix(1.0 * b["drum"], 0.9 * b["bass"], 0.55 * g.reverb(b["gtr"], rt=0.5, wet=0.12), 0.8 * b["perc"], 0.55 * g.reverb(b["lead"], rt=0.6, wet=0.15))[:, : N(total)]
    return level(g.finalize(np.tanh(y * 0.9), peak_db=-1.5, trim=False))

# ---------------------------------------------------------------- the romantic motif
MOTIF = [("C#5", 0.0, 0.55), ("E5", 0.5, 0.55), ("A5", 1.0, 1.1), ("G#5", 2.0, 0.5), ("F#5", 2.5, 0.5), ("E5", 3.0, 1.6)]
ARP = [("A2", 0.0), ("E3", 0.25), ("A3", 0.5), ("C#4", 0.75), ("E4", 1.0), ("C#4", 1.25), ("A3", 1.5), ("E3", 1.75),
       ("F#2", 2.0), ("C#3", 2.25), ("F#3", 2.5), ("A3", 2.75), ("E3", 3.0), ("B3", 3.25), ("E4", 3.5), ("G#4", 3.75)]

def strings(nm, dur, vel=1.0, vib=5.4):
    n = N(dur); t = np.arange(n) / SR
    f = hz(nm) * (1 + 0.005 * np.sin(2 * np.pi * vib * t) * np.minimum(1, t / 0.4))
    y = sum(g.saw(f * d) for d in (0.996, 1.0, 1.004))
    return g.lp(y, 2600) * np.minimum(1, t / 0.18) * np.minimum(1, (dur - t) / 0.35).clip(0) * 0.12 * vel

def music_ep09_romance(lvl):
    def fn():
        beat = 0.5; dur = 4 * 2 * beat + 2.2; n = N(dur); y = np.zeros((2, n))
        for i, (nm, t0) in enumerate(ARP): g.place(y, g.stereo(g.pluck(hz(nm), 1.4, bright=0.45, seed=i), -0.2), t0, 0.5)
        for i, (nm, t0, ln) in enumerate(MOTIF):
            g.place(y, g.stereo(g.pluck(hz(nm), 1.6, bright=0.6, seed=40 + i), 0.15), t0, 0.75)
            if lvl >= 2: g.place(y, g.stereo(strings(nm, ln + 0.5, 1.0), 0.25), t0, 1.0)
            if lvl >= 3: g.place(y, g.stereo(strings(nm.replace("5", "6"), ln + 0.5, 0.5, vib=6.2), -0.3), t0, 1.0)
        if lvl >= 2:
            for nm, t0, ln in (("A3", 0.0, 2.2), ("F#3", 2.0, 1.2), ("E3", 3.0, 2.4)): g.place(y, g.stereo(strings(nm, ln, 0.8)), t0)
        if lvl >= 3:  # a harp sweep up into the phrase, and chimes on the long note
            for k, nm in enumerate(("A3", "C#4", "E4", "A4", "C#5", "E5", "A5", "C#6")): g.place(y, g.stereo(g.pluck(hz(nm), 0.9, bright=0.8, seed=80 + k), -0.5 + k / 7), 0.62 + k * 0.045, 0.32)
            for k, nm in enumerate(("E6", "A6", "C#7")): g.place(y, g.stereo(g.fm_bell(hz(nm), 0.9, tau=0.3, index=1.6), 0.4 - k * 0.4), 3.05 + k * 0.16, 0.07)
        return level(g.finalize(g.reverb(y, rt=1.9, wet=0.26 + 0.05 * lvl)[:, :n], peak_db=-3.0, trim=False), -17.0)
    return fn

# ---------------------------------------------------------------- the photoshoot beat
def music_ep09_runway(bars=10):
    bpm = 124.0; s16 = 60 / bpm / 4; bar = 16 * s16; total = bars * bar + 0.6
    y = np.zeros((2, N(total))); K = g.kick(dur=0.28, f_hi=170, f_lo=55, tau=0.1); H = g.hat(open_=True)
    for b in range(bars):
        for q in range(4):
            g.place(y, K, b * bar + q * 4 * s16, 1.0)
            g.place(y, g.stereo(H, 0.2), b * bar + (q * 4 + 2) * s16, 0.3)
            if q in (1, 3): g.place(y, g.clap(seed=5 + q, tail=0.25), b * bar + q * 4 * s16, 0.45)
        for s in range(16):
            if s % 4: g.place(y, e8.bass(hz("A1" if b % 4 < 2 else "F1") * 2, s16 * 0.7, 0.8, True), b * bar + s * s16, 0.55)
        for s, nm in ((0, ("A3", "C4", "E4")), (6, ("A3", "C4", "E4")), (11, ("G3", "B3", "E4"))):
            n = N(0.22); t = np.arange(n) / SR
            stab = sum(g.saw(np.full(n, hz(x))) for x in nm); stab = g.lp(stab, 3200) * np.exp(-t / 0.07) * 0.16
            g.place(y, g.stereo(stab, -0.25), b * bar + s * s16)
        if b % 2: g.place(y, g.stereo(g.fm_bell(hz("E6"), 0.4, tau=0.12, index=2.2), 0.5), b * bar + 14 * s16, 0.1)
    return level(g.finalize(np.tanh(g.reverb(y, rt=0.7, wet=0.1)[:, : N(total)]), peak_db=-1.5, trim=False))

# ---------------------------------------------------------------- the ride
def music_ep09_ride(bars=10):
    total = bars * BAR + 1.5; y = np.zeros((2, N(total)))
    K, SN, H = g.kick(dur=0.32, f_hi=150, f_lo=48, tau=0.14), e8.snare(), g.hat()
    prog = ["D", "D", "Bb", "C", "D", "D", "Bb", "C", "F", "C"]
    root = {"D": "D2", "Bb": "Bb1", "C": "C2", "F": "F2"}
    tune = [("A4", 0, 6), ("D5", 6, 6), ("F5", 12, 4), ("E5", 16, 6), ("D5", 22, 4), ("C5", 26, 6), ("D5", 32, 10), ("F5", 48, 6), ("A5", 54, 6), ("G5", 60, 4), ("F5", 64, 6), ("E5", 70, 6), ("D5", 76, 12),
            ("A5", 96, 6), ("G5", 102, 6), ("F5", 108, 4), ("E5", 112, 8), ("F5", 128, 8), ("G5", 136, 8), ("A5", 144, 14)]
    for b in range(bars):
        ch = prog[b % len(prog)]
        for s in (0, 8, 10): g.place(y, K, step(b, s), 1.0)
        for s in (4, 12): g.place(y, SN, step(b, s), 0.85)
        for s in range(16):
            g.place(y, g.stereo(H, 0.25), step(b, s), 0.2 if s % 2 == 0 else 0.1)
            if s % 2 == 0: g.place(y, e8.bass(hz(root[ch]), S16 * 1.6, 0.9 if s % 4 == 0 else 0.7), step(b, s), 0.9)
        n = N(BAR); t = np.arange(n) / SR
        pad = sum(g.saw(np.full(n, hz(root[ch]) * m * d)) for m in (2, 3, 4) for d in (0.997, 1.003))
        g.place(y, g.stereo(g.lp(pad, 1500) * np.minimum(1, t / 0.1) * np.minimum(1, (BAR - t) / 0.1) * 0.035), b * BAR)
    for nm, s, ln in tune:
        if s * S16 < bars * BAR: g.place(y, g.stereo(strings(nm, ln * S16 + 0.25, 1.5), 0.1), s * S16, 1.0); g.place(y, g.stereo(strings(nm.replace("5", "4"), ln * S16 + 0.25, 0.7), -0.2), s * S16, 1.0)
    g.place(y, g.timpani(hz("D2"), 2.4, 1.0, seed=4), bars * BAR, 0.7)
    return level(g.finalize(np.tanh(g.reverb(y, rt=1.3, wet=0.16)[:, : N(total)] * 0.9), peak_db=-1.5, trim=False))

# ---------------------------------------------------------------- tension before the outburst: stops dead at the end
def music_ep09_tension(dur=5.2):
    n = N(dur); t = np.arange(n) / SR; y = np.zeros((2, n))
    for nm, d in (("D2", 1.0), ("A2", 1.002), ("D3", 0.998), ("F3", 1.003), ("Ab3", 0.997)):
        f = hz(nm) * d * (1 + 0.03 * (t / dur) ** 3)
        w = g.saw(f); k = (t / dur) ** 2
        y += g.stereo((g.lp(w, 700) * (1 - k) + g.lp(w, 3300) * k) * (t / dur) ** 1.5 * 0.1)
    trem = 0.5 + 0.5 * np.sin(2 * np.pi * (7 + 9 * t / dur) * t)
    y += g.stereo(g.lp(g.saw(hz("D5") * (1 + 0.06 * (t / dur) ** 2)), 4000) * trem * (t / dur) ** 2 * 0.07, 0.3)
    k = 0.0; iv = 0.42
    while k < dur - 0.1:
        g.place(y, g.timpani(hz("D2"), 0.8, 0.5 + 0.5 * k / dur, seed=int(k * 10)), k, 0.35 + 0.5 * k / dur); iv = max(0.07, iv * 0.86); k += iv
    y[:, -N(0.012):] *= np.linspace(1, 0, N(0.012))
    return g.finalize(y, peak_db=-2.0, trim=False)

# ---------------------------------------------------------------- effects
def ring():
    n = N(3.3); y = np.zeros((2, n)); pat = ("E5", "G#5", "B5", "E6", "B5", "G#5")
    for r in (0.0, 1.7):
        for i, nm in enumerate(pat * 2):
            g.place(y, g.stereo(g.fm_bell(hz(nm), 0.35, ratio=4.0, index=1.2, tau=0.11), 0.2 if i % 2 else -0.2), r + i * 0.105, 0.6)
    buzz = g.stereo(g.lp(g.square(np.full(n, 155.0)), 420) * (np.sin(2 * np.pi * 0.59 * (np.arange(n) / SR)) > 0.05) * 0.1)
    return g.hp(y + buzz, 300), 0.0, "an original phone ringtone, two rings, small speaker", "ui"
def slow_clap():
    n = N(0.5); t = np.arange(n) / SR
    y = g.bp(g.noise(n, 41), 700, 3600) * np.exp(-t / 0.011) * 1.2 + 0.55 * g.bp(g.noise(n, 42), 250, 1100) * np.exp(-t / 0.03)
    return g.reverb(g.stereo(y), rt=0.35, wet=0.14)[:, :n], 0.001, "one slow, cupped hand clap in a quiet room", "foley"
def lens():
    n = N(0.42); t = np.arange(n) / SR; y = np.zeros(n)
    for i in range(7): k = N(0.02 + i * 0.03); y[k:] += (g.bp(g.noise(n, 50 + i), 2500, 9000) * np.exp(-t / 0.0025))[: n - k] * 0.5
    k = N(0.3); y[k:] += (np.sin(2 * np.pi * 1900 * t) * np.exp(-t / 0.006) + g.bp(g.noise(n, 60), 1500, 6000) * np.exp(-t / 0.008))[: n - k]
    return g.stereo(y), 0.3, "a lens twisted onto a camera: fine ratchet, then the lock click", "foley"
def cloth():
    n = N(0.62); t = np.arange(n) / SR
    sweep = np.sin(np.pi * (t / 0.3 % 1.0)) ** 2
    y = g.bp(g.noise(n, 70, "pink"), 900, 5200) * sweep * 0.7 + 0.12 * np.sin(2 * np.pi * (1500 + 500 * sweep) * t) * sweep ** 3
    return g.stereo(y * np.minimum(1, (0.62 - t) / 0.05)), 0.15, "a microfibre cloth: two quick wipes with a faint squeak", "foley"
def tray():
    n = N(0.7); t = np.arange(n) / SR
    y = g.metal_partials(410, (1, 2.32, 3.9, 5.4, 7.1), (0.16, 0.12, 0.08, 0.05, 0.04), (1, .7, .5, .35, .25), 0.7, seed=3)[:n]
    y = y * 0.6 + np.sin(2 * np.pi * 120 * t) * np.exp(-t / 0.03) * 0.8 + g.bp(g.noise(n, 71), 1500, 6000) * np.exp(-t / 0.006) * 0.5
    return g.stereo(y), 0.001, "a steel tray set down on a wooden table", "foley"
def plate():
    n = N(0.4); t = np.arange(n) / SR
    y = g.metal_partials(980, (1, 2.7, 4.1), (0.07, 0.05, 0.03), (1, .5, .3), 0.4, seed=5)[:n] * 0.5 + np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.018) * 0.6
    return g.stereo(y), 0.001, "a steel plate put down", "foley"
def steps():
    n = N(1.1); y = np.zeros(n); t = np.arange(n) / SR
    for i, t0 in enumerate((0.0, 0.11, 0.2, 0.31, 0.4, 0.5, 0.61, 0.7, 0.82)):
        k = N(t0); m = n - k; tt = np.arange(m) / SR
        y[k:] += (np.sin(2 * np.pi * (110 - 30 * tt / 0.05).clip(60) * tt) * np.exp(-tt / 0.025) + 0.6 * g.bp(g.noise(m, 90 + i), 900, 4200) * np.exp(-tt / 0.012)) * (0.6 + 0.4 * (i % 3) / 2)
    return g.stereo(y), 0.0, "three people hurrying over: a scramble of boot steps", "foley"
def stand():
    n = N(0.3); t = np.arange(n) / SR
    y = g.bp(g.noise(n, 95), 1500, 5000) * np.exp(-t / 0.004) + np.sin(2 * np.pi * 620 * t) * np.exp(-t / 0.02) * 0.5
    k = N(0.13); y[k:] += (np.sin(2 * np.pi * 95 * t) * np.exp(-t / 0.04) + 0.4 * g.bp(g.noise(n, 96), 800, 3000) * np.exp(-t / 0.01))[: n - k]
    return g.stereo(y), 0.13, "a side stand kicked down and the bike settling on it", "foley"

def engine_track():
    p = ROOT / "src/episodes/ep09/engine-track.json"
    if not p.exists(): return None
    d = json.loads(p.read_text())
    pan = {"CAPTAIN": 0, "PRIYA": -.2, "CHAPRII": .25, "CREATOR": .35, "LATIF": -.35, "PLAN": .15}
    L = R = 0
    for who, tr in d.items():
        y = e7.engine("CHAPRII" if who == "PRIYA" else who, np.array(tr, float)); L = L + y * (1 - max(0, pan[who])); R = R + y * (1 + min(0, pan[who]))
    y = np.stack([L, R]); y = np.tanh(y / 3.0); return (y / max(1e-6, np.abs(y).max()) * 10 ** (-3 / 20)).astype(np.float32)

def censor_vo():
    """The rant with its beeped word silenced (the beep itself is a cue in sound.ts): public/audio/vo/fx/e9_p07_rant.wav"""
    import soundfile as sf
    sc = json.loads((ROOT / "src/episodes/ep09/vo-script.json").read_text()); tm = {l["id"]: l for l in json.loads((ROOT / "src/episodes/ep09/vo-timings.json").read_text())["lines"]}
    out = ROOT / "public/audio/vo/fx"; out.mkdir(exist_ok=True)
    for lid, bs in sc.get("beeps", {}).items():
        y, sr = sf.read(ROOT / f"public/audio/vo/{lid}.wav"); y = y.copy()
        for b in bs:
            w = next(w for w in tm[lid]["words"] if w["text"].strip(".,!?").upper() == b["word"].upper())
            a, z, f = int((w["startSec"] - 0.03) * sr), int((w["endSec"] + 0.01) * sr), int(0.012 * sr)
            env = np.ones(len(y)); env[a:z] = 0; env[a - f:a] = np.linspace(1, 0, f); env[z:z + f] = np.linspace(0, 1, f)
            y = (y.T * env).T
            print("censored", lid, b["word"], round(w["startSec"], 2), round(w["endSec"], 2))
        sf.write(out / f"{lid}.wav", y, sr)

if __name__ == "__main__":
    censor_vo()
    up = {}
    for name, fn in (("ep09_ring", ring), ("ep09_slow_clap", slow_clap), ("ep09_lens", lens), ("ep09_cloth", cloth), ("ep09_tray", tray), ("ep09_plate", plate), ("ep09_steps", steps), ("ep09_stand", stand)):
        y, up[name] = e4.run_sfx(name, fn); g.write(g.SFX_DIR / f"{name}.wav", y); print(name, up[name]["peakSec"], up[name]["durationSec"])
    y = engine_track()
    if y is not None:
        g.write(g.SFX_DIR / "ep09_engine.wav", y)
        up["ep09_engine"] = {"file": "audio/sfx/ep09_engine.wav", **env_metrics(y), "peakSec": 0, "description": "the six engines of Ep09, driven by the animated revs", "category": "engine", "episode": "ep09", "loop": False}
    e4._write_manifest(g.SFX_DIR / "manifest.json", up)
    if "--no-music" not in sys.argv:
        for name, fn in (("ep09_funk", music_ep09_funk), ("ep09_romance_1", music_ep09_romance(1)), ("ep09_romance_2", music_ep09_romance(2)), ("ep09_romance_3", music_ep09_romance(3)),
                         ("ep09_runway", music_ep09_runway), ("ep09_ride", music_ep09_ride), ("ep09_tension", music_ep09_tension)):
            y = fn(); g.write(g.MUS_DIR / f"{name}.wav", y); print(name, round(y.shape[1] / SR, 2), "s", round(e4.lufs(y), 1), "LUFS")
    e4.main(["sync-src"])
