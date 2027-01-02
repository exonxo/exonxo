#!/usr/bin/env python3
"""NEW YEAR RIDE 2027: music, engines and effects, all synthesised here (no downloaded audio).

    python3 scripts/gen_audio_nyr27.py            # everything
    python3 scripts/gen_audio_nyr27.py --no-music # effects and engines only

Music `nyr27_theme`: one piece written to the picture, 120 BPM (a beat = 15 frames), D minor opening into F major. The cuts
and the lamps of the film are read from src/episodes/nyr27/timeline.ts, so the drums sit on them:
  hook    a low D that swells, short strings from the ignition, a drum for every headlamp
  crew    strings and drums, the title on a brass chord
  journey the tune: strings, guitar, half-time drums
  meetup  the pulse alone, low, so that the times are heard
  invite  the build: rising strings, a roll, and then nothing: the music stops dead at `invite.stop`
  end     one hit, then the tune again, home on F
Engines `nyr27_engines`: the bikes of the film from the engine model of Ep07, driven by rpm / throttle / level per frame.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_audio as g
import gen_audio_ep04 as e4
import gen_audio_ep07 as e7
import gen_audio_ep08 as e8
import gen_audio_ep09 as e9
from gen_audio import SR, N, env_metrics, note_hz as hz

ROOT = Path(__file__).resolve().parent.parent
e4.EPISODE = "nyr27"
run = subprocess.run(["npx", "tsx", "-e", "import {SCENES, CUT, HIT, NYR_DURATION} from './src/episodes/nyr27/timeline'; console.log('@@' + JSON.stringify({SCENES, CUT, HIT, total: NYR_DURATION}))"], cwd=ROOT, capture_output=True, text=True, stdin=subprocess.DEVNULL)
if run.returncode: sys.exit(run.stderr[-2000:])
D = json.loads(run.stdout.split("@@")[1]); S = {k: v["from"] for k, v in D["SCENES"].items()}; HIT, CUT, TOTAL = D["HIT"], D["CUT"], D["total"]
F = lambda fr: fr / 30.0  # frames -> seconds
BEAT = 0.5
STOP = S["invite"] + CUT["invite"]["stop"]

def level(y, lufs=-14.5):
    return y * 10 ** ((lufs - e4.lufs(y)) / 20)

# ---------------------------------------------------------------- instruments
def spic(nm, vel=1.0, dur=0.2, bright=1700):
    """a short bowed note, three desks of strings"""
    n = N(dur + 0.1); t = np.arange(n) / SR; f = hz(nm)
    y = sum(g.saw(np.full(n, f * d), 0.13 * i) for i, d in enumerate((0.996, 1.0, 1.0045)))
    y = g.lp(y, bright) + 0.25 * g.bp(g.noise(n, int(f) + 7), 1500, 5000) * np.exp(-t / 0.018)
    return y * np.minimum(1, t / 0.006) * np.exp(-t / (dur * 0.55)) * 0.16 * vel

def drum(vel=1.0, f=62.0, seed=0):
    """a big low drum: skin, body, room"""
    d = 1.1; n = N(d); t = np.arange(n) / SR
    y = 1.2 * np.sin(2 * np.pi * np.cumsum(f * (1 + 0.9 * np.exp(-t / 0.028))) / SR) * np.exp(-t / 0.26) + g.timpani(f * 1.5, d, 0.35, seed)[:n]
    y += g.bp(g.noise(n, 40 + seed), 180, 1900) * np.exp(-t / 0.022) * 0.75
    return g.sat(y * 1.1, 1.5) * vel

def rim(vel=1.0, seed=0):
    n = N(0.12); t = np.arange(n) / SR
    return (g.bp(g.noise(n, 60 + seed), 1400, 6000) * np.exp(-t / 0.012) + 0.5 * np.sin(2 * np.pi * 430 * t) * np.exp(-t / 0.02)) * vel

def pad(notes, dur, vel=1.0, bright=1300, att=0.35, rel=0.4):
    n = N(dur); t = np.arange(n) / SR
    y = np.zeros((2, n))
    for i, nm in enumerate(notes):
        for d, p in ((0.9965, -0.5), (1.0, 0.0), (1.0035, 0.5)): y += g.stereo(g.saw(np.full(n, hz(nm) * d), 0.21 * i), p)
    y = np.stack([g.lp(y[0], bright), g.lp(y[1], bright)])
    return y * np.minimum(1, t / att) * np.minimum(1, (dur - t) / rel).clip(0) * 0.03 * vel

def horns(notes, dur, vel=1.0):
    y = g.brass([hz(n) for n in notes], N(dur), attack=0.05, seed=3, bright=0.55); t = np.arange(y.shape[1]) / SR
    return y * np.minimum(1, (dur - t) / 0.35).clip(0) * 0.55 * vel

def gtr(nm, dur, vel=1.0, seed=0, bright=0.5):
    y = g.pluck(hz(nm), dur, bright=bright, seed=seed); t = np.arange(len(y)) / SR
    return g.hp(y, 90) * np.minimum(1, (dur - t) / 0.08).clip(0) * vel

def sub(nm, dur, vel=1.0):
    n = N(dur); t = np.arange(n) / SR; f = hz(nm)
    return g.sat((np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)) * np.minimum(1, t / 0.01) * np.minimum(1, (dur - t) / 0.06).clip(0), 1.3) * 0.5 * vel

CH = {  # root for the bass, notes for the ostinato (low, mid, high), pad, guitar strings
    "Dm": ("D2", ("D3", "A3", "F4"), ("D3", "A3", "D4", "F4"), ("D3", "A3", "D4", "F4", "A4")),
    "Bb": ("Bb1", ("Bb2", "F3", "D4"), ("Bb2", "F3", "Bb3", "D4"), ("Bb2", "F3", "Bb3", "D4", "F4")),
    "F": ("F2", ("F3", "C4", "A4"), ("F2", "C3", "A3", "C4", "F4"), ("F3", "C4", "F4", "A4", "C5")),
    "C": ("C2", ("C3", "G3", "E4"), ("C3", "G3", "C4", "E4"), ("C3", "G3", "C4", "E4", "G4")),
}
def theme():
    b = {k: np.zeros((2, N(F(TOTAL) + 3.0))) for k in ("str", "drum", "bass", "pad", "lead", "gtr", "perc")}
    ACC = (1.0, 0.45, 0.55, 0.95, 0.45, 0.55, 0.9, 0.5)  # 3 + 3 + 2
    def ostinato(fr, bars, chord, vel, sixteenth=True, bright=1700):
        _, (lo, mid, hi), _, _ = CH[chord]; seq = (lo, mid, hi, lo, mid, hi, lo, mid); step = 0.125 if sixteenth else 0.25; n = round(bars * 2.0 / step)
        for i in range(n):
            a = ACC[i % 8] * vel; g.place(b["str"], g.stereo(spic(seq[i % 8], a, 0.15 if sixteenth else 0.24, bright), -0.25 if i % 2 else 0.25), F(fr) + i * step)
    def chord(fr, beats, name, vel=1.0, bright=1300, gt=0.0, bs=0.0, att=0.3):
        r, _, p, gs = CH[name]; d = beats * BEAT
        g.place(b["pad"], pad(p, d + 0.3, vel, bright, att), F(fr))
        if bs:
            for i in range(int(beats)): g.place(b["bass"], g.stereo(sub(r, BEAT * 0.92, bs * (1.0 if i % 2 == 0 else 0.75))), F(fr) + i * BEAT)
        if gt:
            for i, k in enumerate(([0, 2, 3, 4, 2, 3, 4, 3] * 4)[: int(beats * 2)]): g.place(b["gtr"], g.stereo(gtr(gs[k], 1.3, gt * (1.0 if i % 4 == 0 else 0.7), seed=int(fr) + i), 0.3 if i % 2 else -0.3), F(fr) + i * BEAT / 2)
    def dr(fr, vel=1.0, f=62.0, pan=0.0): g.place(b["drum"], g.stereo(drum(vel, f, int(fr) % 5), pan), F(fr))
    def tune(fr, notes, vel=1.0):
        for beat, nm, ln in notes:
            t = F(fr) + beat * BEAT
            g.place(b["lead"], g.stereo(e9.strings(nm, ln * BEAT + 0.25, 1.2 * vel), 0.14), t)
            g.place(b["lead"], g.stereo(e9.strings(nm[:-1] + str(int(nm[-1]) - 1), ln * BEAT + 0.25, 0.85 * vel), -0.2), t)
    def beat(fr, bars, vel=1.0):  # half-time: low drum on 1 and the "and" of 2, a clap with the snare on 3, shaker eighths
        for k in range(int(np.ceil(bars * 4))):
            t = fr + k * 15; q = k % 4
            if q == 0: dr(t, 0.95 * vel)
            if q == 1: dr(t + 7.5, 0.55 * vel, 70)
            if q == 2:
                g.place(b["perc"], g.stereo(e8.snare(), 0.05), F(t), 0.42 * vel); g.place(b["perc"], g.clap(seed=21 + k % 3, tail=0.2), F(t), 0.14 * vel); dr(t, 0.45 * vel, 88)
            if q == 3: dr(t + 7.5, 0.5 * vel, 74)
            for e in range(2): g.place(b["perc"], g.stereo(g.hat(), 0.35 if e else -0.35), F(t + 7.5 * e), (0.2 if e else 0.12) * vel)

    # ---- hook: a low D; the strings start with the ignition; a drum for each lamp
    t = np.arange(N(F(S["crew"]))) / SR; n = len(t)
    drone = (g.lp(g.saw(np.full(n, hz("D2"))) + g.saw(np.full(n, hz("D2") * 1.004)), 420) * 0.22 + np.sin(2 * np.pi * hz("D1") * 2 * t) * 0.3) * np.minimum(1, t / 1.0) * np.minimum(1, (F(S["crew"]) - t) / 0.1).clip(0)
    g.place(b["pad"], g.stereo(drone * 0.75), 0.0)
    ostinato(S["hook"] + 22.5, 22.5 / 60, "Dm", 0.55, False, 1100)
    fire = S["hook"] + HIT["fire"]
    dr(fire, 1.25, 55); g.place(b["pad"], horns(("D2", "A2", "D3"), 1.8, 0.55), F(fire))
    ostinato(fire, 1.0, "Dm", 0.8, True, 1300); ostinato(fire + 60, (S["crew"] - fire - 60) / 60, "Dm", 0.95, True, 1600)
    chord(fire, (S["crew"] - fire) / 15, "Dm", 0.9, 900, bs=0.7)
    for i, fr in enumerate(HIT["lamps"][1:]): dr(round(fr / 7.5) * 7.5, 0.62 + 0.06 * i, 66 + 5 * i, (-0.3, 0.3)[i % 2])
    for i in range(4): dr(S["crew"] - 15 + i * 3.75, 0.3 + 0.12 * i, 84)
    # ---- crew: two bars, the title on the second beat of the second
    c = S["crew"]
    dr(c, 1.0); chord(c, 3, "Bb", 1.0, 1300, bs=0.8, gt=0.35); ostinato(c, 0.75, "Bb", 1.0)
    dr(c + 22.5, 0.8, 72)
    T0 = c + CUT["crew"]["line"]
    dr(T0, 1.35, 52); g.place(b["pad"], horns(("C3", "G3", "C4", "E4"), 2.4, 1.0), F(T0)); chord(T0, 5, "C", 1.2, 1700, bs=0.9, gt=0.4); ostinato(T0, 1.25, "C", 1.1, True, 2100)
    for q in (30, 37.5, 45): dr(T0 + q, 0.6, 72)
    for i in range(6): dr(S["journey"] - 22.5 + i * 3.75, 0.35 + 0.1 * i, 80 + 4 * i)
    # ---- journey: the tune, three and a half bars
    j = S["journey"]
    for i, (nm, bt) in enumerate((("F", 4), ("C", 4), ("Dm", 4), ("Bb", 2))): chord(j + i * 60, bt, nm, 1.15, 1900, bs=0.95, gt=0.7); ostinato(j + i * 60, bt / 4, nm, 0.62, True, 1900)
    dr(j, 1.3, 52); beat(j, 3.5, 1.0)
    tune(j, ((0, "C5", 1.5), (1.5, "D5", 0.5), (2, "F5", 2), (4, "G5", 1.5), (5.5, "E5", 0.5), (6, "C5", 2), (8, "A5", 1.5), (9.5, "G5", 0.5), (10, "F5", 2), (12, "D5", 1), (13, "F5", 1)))
    # ---- meetup: pulse, one soft drum a bar
    m = S["meetup"]
    for i, nm in enumerate(("Dm", "Bb", "C")): chord(m + i * 60, 4, nm, 0.8, 800, bs=0.6); ostinato(m + i * 60, 1, nm, 0.55, False, 1000); dr(m + i * 60, 0.7 if i else 1.1, 56)
    # ---- invite: the build, then nothing
    v = S["invite"]
    for i, nm in enumerate(("Bb", "C")): chord(v + i * 60, 4, nm, 1.0 + 0.3 * i, 1200 + 900 * i, bs=0.9); ostinato(v + i * 60, 1, nm, 0.8 + 0.3 * i, True, 1500 + 900 * i)
    dr(v, 1.0, 56)
    for k in range(8): dr(v + k * 15, 0.5 + 0.06 * k, 62)
    for k in range(16): dr(v + 60 + k * 3.75, 0.24 + 0.045 * k, 78 + 2 * k, 0.25 * (-1) ** k)
    tune(v, ((0, "D5", 2), (2, "F5", 2), (4, "G5", 2), (6, "A5", 1), (7, "Bb5", 1)), 0.95)
    r = g.sfx_riser_cinematic()[0]; g.place(b["lead"], r * 0.5, F(STOP) - 2.5)
    # ---- the end card: one hit, the tune comes home
    e = S["end"]
    for bus in b.values(): bus[:, N(F(STOP)): N(F(e))] = 0
    dr(e, 1.5, 48); g.place(b["pad"], horns(("F2", "C3", "F3", "A3", "C4"), 2.6, 1.1), F(e))
    for i, nm in enumerate(("F", "C", "Dm", "Bb", "F", "C")): chord(e + i * 60, 4, nm, 1.1, 1700, bs=0.85, gt=0.75); ostinato(e + i * 60, 1, nm, 0.5, True, 1600)
    beat(e, 6, 0.85); dr(S["join"], 0.9, 56)
    tune(e, ((0, "C5", 1.5), (1.5, "D5", 0.5), (2, "F5", 2), (4, "G5", 1.5), (5.5, "E5", 0.5), (6, "C5", 2), (8, "A5", 1.5), (9.5, "G5", 0.5), (10, "F5", 2), (12, "D5", 2), (14, "F5", 2),
             (16, "A5", 1.5), (17.5, "G5", 0.5), (18, "F5", 2), (20, "G5", 2), (22, "E5", 2), (24, "F5", 2.6)), 0.95)
    z = e + 360; dr(z, 1.2, 50); chord(z, 3, "F", 1.2, 1500, gt=0.7, bs=0.8); g.place(b["pad"], horns(("F2", "C3", "F3", "A3"), 1.4, 0.8), F(z))
    y = b["str"] * 1.0 + b["drum"] * 0.62 + b["bass"] * 0.62 + b["pad"] * 1.0 + b["lead"] * 0.95 + b["gtr"] * 0.55 + b["perc"] * 0.7
    y = np.tanh(g.reverb(y, rt=1.7, wet=0.24)[:, : N(F(TOTAL) + 1.0)] * 0.9)
    # the dead stop, reverb and all; the last bar rings out with the picture
    t = np.arange(y.shape[1]) / SR; a, z2 = F(STOP), F(e)
    y *= np.where(t < z2 - 0.002, 1 - np.clip((t - a) / 0.03, 0, 1), 1.0)
    return level(g.finalize(y, peak_db=-1.5, trim=False), -14.5)

# ---------------------------------------------------------------- effects
def click():
    """one tooth of a chin strap's ratchet: two hard ticks and the click of the shell"""
    n = N(0.16); t = np.arange(n) / SR; y = np.zeros(n)
    for dt, f, a in ((0.0, 3100, 1.0), (0.013, 2300, 0.8), (0.024, 4200, 0.35)):
        k = N(dt); m = n - k; y[k:] += (g.bp(g.noise(n, int(f)), f * 0.6, f * 2.1) * np.exp(-t / 0.0035) * 1.6 + 0.5 * np.sin(2 * np.pi * f * t) * np.exp(-t / 0.006))[:m] * a
    y += np.sin(2 * np.pi * 310 * t) * np.exp(-t / 0.018) * 0.5
    return g.reverb(g.stereo(y), rt=0.25, wet=0.12), 0.0, "one click of a helmet strap's ratchet buckle", "foley"

def ignition():
    """a key turned, the dash relay, the fuel pump priming"""
    d = 0.75; n = N(d); t = np.arange(n) / SR
    y = g.bp(g.noise(n, 71), 1500, 6500) * np.exp(-t / 0.004) * 1.3 + np.sin(2 * np.pi * 520 * t) * np.exp(-t / 0.012) * 0.6
    k = N(0.06); y[k:] += (g.bp(g.noise(n, 72), 900, 3800) * np.exp(-t / 0.005))[: n - k] * 0.8
    pump = (np.sin(2 * np.pi * np.cumsum(190 + 120 * np.minimum(1, t / 0.25)) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(380 + 240 * np.minimum(1, t / 0.25)) / SR)) * np.clip((t - 0.1) / 0.06, 0, 1) * np.clip((d - t) / 0.12, 0, 1)
    return g.stereo(y + g.lp(pump, 1600) * 0.26), 0.0, "ignition on: key, relay, fuel pump", "foley"

def starter():
    """an electric starter turning a single: four compressions"""
    d = 0.52; n = N(d); t = np.arange(n) / SR; f = 7.8
    comp = 0.5 + 0.5 * np.maximum(0, np.sin(2 * np.pi * f * t)) ** 1.5
    whine = g.lp(g.saw(np.interp(t, [0, 0.08, d], [240, 430, 470]) * (1 - 0.12 * comp)), 2800)
    y = (whine * 0.55 + g.bp(g.noise(n, 81), 700, 3000) * 0.5) * (1.15 - 0.6 * comp) + np.sin(2 * np.pi * 74 * t) * comp * 0.7
    return g.stereo(g.sat(y * np.minimum(1, t / 0.012) * np.minimum(1, (d - t) / 0.03).clip(0), 1.3)), 0.0, "an electric starter turning a single-cylinder engine", "engine"

def lamp():
    """a headlamp striking the mist: relay tick, soft low bloom"""
    n = N(0.6); t = np.arange(n) / SR
    y = g.bp(g.noise(n, 91), 2000, 7000) * np.exp(-t / 0.003) * 0.7 + np.sin(2 * np.pi * np.cumsum(120 - 50 * np.minimum(1, t / 0.2)) / SR) * np.exp(-t / 0.12) * np.minimum(1, t / 0.006) * 0.9
    y += g.bp(g.noise(n, 92), 300, 1500) * np.exp(-((t - 0.05) / 0.07) ** 2) * 0.35
    return g.reverb(g.stereo(y), rt=0.7, wet=0.2), 0.0, "a headlamp coming on in the mist", "impact"

def breath():
    """a breath inside a helmet on a cold morning"""
    d = 0.9; n = N(d); t = np.arange(n) / SR
    y = g.bp(g.noise(n, 95, "pink"), 350, 2200) * np.where(t < 0.18, t / 0.18, np.exp(-(t - 0.18) / 0.24))
    return g.stereo(y * 0.8), 0.18, "one breath out inside a helmet", "foley"

# ---------------------------------------------------------------- the engines
def engines():
    nf = TOTAL + 8; fr = np.arange(nf); out = np.zeros((2, int(nf / 30 * SR)))
    ln = lambda pts: np.interp(fr, [p[0] for p in pts], [p[1] for p in pts])
    J, M, I, E = S["journey"], S["meetup"], S["invite"], S["end"]; C = S["crew"]; T0 = C + CUT["crew"]["line"]; fire = HIT["fire"]
    start = dict(zip(("CAPTAIN", "PLAN", "CHAPRII", "CREATOR", "LATIF", "HUNTER"), HIT["lamps"])); start["CAPTAIN"] = fire
    idle = dict(CAPTAIN=1180, PLAN=980, CHAPRII=1420, CREATOR=1240, LATIF=1060, HUNTER=1030)
    cruise = dict(CAPTAIN=3600, PLAN=2900, CHAPRII=5200, CREATOR=3700, LATIF=3000, HUNTER=2950)
    pan = dict(CAPTAIN=0.0, PLAN=-0.35, CHAPRII=0.35, CREATOR=-0.5, LATIF=0.5, HUNTER=0.15)
    vol = dict(CAPTAIN=1.0, PLAN=0.62, CHAPRII=0.42, CREATOR=0.4, LATIF=0.36, HUNTER=0.36)
    stop = dict(CAPTAIN=62, HUNTER=66, PLAN=77, CREATOR=81, CHAPRII=92, LATIF=96)  # frames of the scene at which each group's bikes stand
    for i, w in enumerate(start):
        s, lo, hi = start[w], idle[w], cruise[w]; blip = T0 + (0 if w == "CAPTAIN" else 6 + 3 * i)
        rpm = ln([(0, lo), (s, lo * 0.7), (s + 4, lo * 2.3), (s + 12, lo * 1.9), (s + 26, lo), (blip - 1, lo), (blip + 6, lo * (2.5 if i < 3 else 1.5)), (blip + 22, lo), (J - 14, lo), (J, hi * 0.9), (J + 60, hi), (M - 8, hi), (M, hi * 0.55), (I - 2, hi * 0.5), (I, hi * 0.62), (I + stop[w] - 26, hi * 0.5), (I + stop[w], lo * 1.05), (I + stop[w] + 8, lo), (E - 1, lo), (E, hi * 0.92), (TOTAL, hi)])
        thr = ln([(0, 0), (s, 0.3), (s + 5, 0.75), (s + 16, 0.1), (blip - 1, 0.05), (blip + 4, 0.8 if i < 3 else 0.3), (blip + 14, 0.05), (J - 14, 0.05), (J, 0.5), (M - 8, 0.45), (M, 0.2), (I, 0.32), (I + stop[w] - 26, 0.12), (I + stop[w], 0.03), (E - 1, 0.03), (E, 0.4), (TOTAL, 0.35)])
        v = ln([(0, 0), (s - 1, 0), (s, 1.15), (s + 12, 1.0), (s + 30, 0.62), (blip - 1, 0.55), (blip + 5, 1.0), (blip + 22, 0.55), (J - 12, 0.55), (J, 0.78), (M - 10, 0.7), (M, 0.16), (I - 3, 0.14), (I, 0.3), (I + stop[w] - 10, 0.75), (I + stop[w] + 6, 0.55), (STOP, 0.5), (STOP + 6, 0.62), (E - 2, 0.62), (E, 0.2), (TOTAL - 45, 0.16), (TOTAL - 4, 0), (nf, 0)])
        rpm = rpm + 22 * np.sin(fr / 5.3 + i * 2) + 14 * np.sin(fr / 2.1 + i)
        y = e7.engine(w, np.stack([rpm, thr, v * vol[w]], 1)); L = min(len(y), out.shape[1]); p = pan[w]
        out[0, :L] += y[:L] * (1 - max(0, p)); out[1, :L] += y[:L] * (1 + min(0, p))
    y = np.tanh(out / 3.0)
    return (y / np.abs(y).max() * 10 ** (-3 / 20)).astype(np.float32)

if __name__ == "__main__":
    up = {}
    for name, fn in (("nyr27_click", click), ("nyr27_ignition", ignition), ("nyr27_starter", starter), ("nyr27_lamp", lamp), ("nyr27_breath", breath)):
        y, up[name] = e4.run_sfx(name, fn); g.write(g.SFX_DIR / f"{name}.wav", y); print(name, up[name]["peakSec"], up[name]["durationSec"])
    y = engines(); g.write(g.SFX_DIR / "nyr27_engines.wav", y)
    up["nyr27_engines"] = {"file": "audio/sfx/nyr27_engines.wav", **env_metrics(y), "peakSec": 0, "description": "all bikes of the New Year film: start, idle, cruise, arrival, idle, away", "category": "engine", "episode": "nyr27", "loop": False}
    e4._write_manifest(g.SFX_DIR / "manifest.json", up)
    if "--no-music" not in sys.argv:
        y = theme(); g.write(g.MUS_DIR / "nyr27_theme.wav", y); print("nyr27_theme", round(y.shape[1] / SR, 2), "s", round(e4.lufs(y), 1), "LUFS")
    e4.main(["sync-src"])
