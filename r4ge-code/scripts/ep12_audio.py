#!/usr/bin/env python3
"""Ep12 "Can Traffic Police Fine You for Using an Intercom?": music, effects, engines and the two radio voices, all
synthesised here (no samples).

    python3 scripts/ep12_audio.py                    # everything (about a minute)
    python3 scripts/ep12_audio.py vo sfx engines     # only these groups: vo, sfx, engines, music
    python3 scripts/ep12_audio.py ep12_whistle ...   # single files

THE MUSIC IS CUT TO THE LOCKED TIMELINE: this script reads src/episodes/ep12/timeline.ts, so after any re-timing run it again.
One idea runs through all of it, the hook E G A Bb: it stops on the flat fifth, like a question. The last bed answers it: E G A B.
  ep12_pulse     cold open: a low pulse under the shouting, nothing else; cut dead on the freeze
  ep12_question  the same pulse becomes a groove; the full hook lands on the first frame of the title
  ep12_party     R15 Guy's song (original, 120 BPM: the beat his helmet nods to in kit/ride/shots.tsx): full and wide; ep12_party_helmet = the same bars through a helmet
  ep12_curious   the explainer bed, scenes three..challan in one piece; every scene cut is a bar line; 1-4 kHz left to the voice
  ep12_ease      back at the checkpoint: the pulse, quiet, relaxing into G major; a sly walk under the roast, stops dead
  ep12_resolve   the summary: the hook answered, a last G chord into the outro
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal
sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_audio as g
import gen_audio_ep04 as e4
import gen_audio_ep07 as e7
import gen_audio_ep08 as e8
from gen_audio import SR, N, env_metrics, note_hz as hz

ROOT = Path(__file__).resolve().parent.parent
EP = ROOT / "src/episodes/ep12"
VO = ROOT / "public/audio/vo"
e4.EPISODE = "ep12"
F = 1 / 30

def timeline():
    code = ("import {B, SCENES, VO_LINES, VO_TIMINGS, voStart, voEnd, EP12_DURATION} from './src/episodes/ep12/timeline';"
            "import {OUTRO} from './src/components/hud/series';"
            "console.log('@@' + JSON.stringify({B, SCENES, OUTRO, total: EP12_DURATION, lines: VO_LINES.map((l) => ({id: l.id, who: l.who, from: voStart(l.id), to: voEnd(l.id), words: VO_TIMINGS[l.id].words}))}))")
    out = subprocess.run(["npx", "tsx", "-e", code], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    return json.loads(out.split("@@")[1])

def level(y, lufs):
    return y * 10 ** ((lufs - e4.lufs(y)) / 20)

def done(y, lufs):
    """no DC, no clipping, a fixed loudness"""
    y = level(g.finalize(y, peak_db=-1.5, trim=False), lufs)
    pk = np.abs(y).max()
    return y if pk < 0.84 else np.tanh(y / 0.84 * 1.0) * 0.84

# ================================================================ instruments
def env(n, a, tau, dur=None, r=0.03):
    t = np.arange(n) / SR
    e = np.minimum(1, t / a) * np.exp(-t / tau)
    return e if dur is None else e * np.clip((dur - t) / r, 0, 1)

def pulse(nm, vel=1.0, cut=260, dur=0.3, tau=0.13):
    """the low pulse: a muted string-like synth, with enough second and third harmonic to be heard on a phone"""
    n = N(dur); f = hz(nm)
    y = g.lp(0.7 * g.saw(np.full(n, f)) + 0.5 * g.square(np.full(n, f), duty=0.36), cut) + 0.55 * np.sin(2 * np.pi * f * np.arange(n) / SR)
    return y * env(n, 0.005, tau, dur) * vel

def ubass(nm, dur=0.9, vel=1.0, tau=0.42):
    """a round plucked bass (upright)"""
    n = N(dur); t = np.arange(n) / SR; f = hz(nm) * (1 + 0.012 * np.exp(-t / 0.02)); ph = 2 * np.pi * np.cumsum(f) / SR
    y = sum(a * np.sin(k * ph) * np.exp(-t * (1 + 0.55 * (k - 1)) / tau) for k, a in ((1, 1.0), (2, 0.62), (3, 0.34), (4, 0.16), (5, 0.07)))
    y += g.lp(g.noise(n, 1201), 700) * np.exp(-t / 0.012) * 0.25
    return g.sat(y * vel * np.minimum(1, t / 0.003) * np.clip((dur - t) / 0.05, 0, 1) * 0.8, 1.2)

def rhodes(notes, dur, vel=1.0, dark=1500):
    n = N(dur); t = np.arange(n) / SR; y = np.zeros(n)
    for i, nm in enumerate(notes):
        f = hz(nm); on = 0.006 * i; tt = np.clip(t - on, 0, None)
        y += np.sin(2 * np.pi * f * tt + 0.9 * np.exp(-tt / 0.35) * np.sin(2 * np.pi * f * tt)) * np.exp(-tt / 1.3) * (t >= on) * np.minimum(1, tt / 0.004)
    trem = 1 + 0.10 * np.sin(2 * np.pi * 4.6 * t)
    return g.lp(y, dark) * trem * np.clip((dur - t) / 0.12, 0, 1) * vel / max(1, len(notes)) ** 0.5

def marimba(nm, vel=1.0, dur=0.55):
    n = N(dur); t = np.arange(n) / SR; f = hz(nm)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.2) + 0.2 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t / 0.035) + g.lp(g.noise(n, 1211), 1400) * np.exp(-t / 0.005) * 0.12
    return y * np.minimum(1, t / 0.002) * np.clip((dur - t) / 0.05, 0, 1) * vel

def pizz(nm, vel=1.0, dur=0.42, seed=0, cut=1900):
    y = g.lp(g.pluck(hz(nm), dur, bright=0.35, seed=1220 + seed), cut); t = np.arange(len(y)) / SR
    return y * np.exp(-t / 0.16) * np.clip((dur - t) / 0.04, 0, 1) * vel * 1.6

def lead(nm, dur, vel=1.0, bend=0.0):
    """the hook's voice: a plucked, slightly nasal string over a soft square an octave down"""
    n = N(dur + 0.12); t = np.arange(n) / SR
    f = hz(nm) * 2 ** (bend * g.smoothstep((t - 0.05) / 0.09) / 12)
    y = 0.6 * g.square(f, duty=0.3) + 0.5 * g.saw(f * 1.004) + 0.35 * g.square(f / 2)
    y = g.lp(y, 2400) * (0.35 + 0.65 * np.exp(-t / 0.12)) * np.minimum(1, t / 0.003) * np.clip((dur + 0.1 - t) / 0.1, 0, 1)
    return g.sat(y * vel * 0.7, 1.3)

def pad(notes, dur, vel=1.0, cut=800, a=0.35, r=0.5):
    n = N(dur); t = np.arange(n) / SR; y = np.zeros((2, n))
    for i, nm in enumerate(notes):
        for d, p in ((0.9965, -0.5), (1.0035, 0.5)): y += g.stereo(g.saw(np.full(n, hz(nm) * d), ph0=0.13 * i), p)
    return g.lp(y, cut) * np.minimum(1, t / a) * np.clip((dur - t) / r, 0, 1) * 0.06 * vel

def rim(vel=1.0, seed=1231):
    n = N(0.09); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 830 * t) * np.exp(-t / 0.012) + 0.4 * g.bp(g.noise(n, seed), 1200, 4200) * np.exp(-t / 0.006)) * vel

def shaker(vel=1.0, seed=1241, d=0.07):
    n = N(d); t = np.arange(n) / SR
    return g.hp(g.noise(n, seed), 6500) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5 * vel * 0.4

def soft_kick(vel=1.0):
    n = N(0.26); t = np.arange(n) / SR
    return g.lp(np.sin(2 * np.pi * np.cumsum(52 + 70 * np.exp(-t / 0.022)) / SR) * np.exp(-t / 0.095), 700) * vel

# ================================================================ music
HOOK = [(0, "E4", 1.7), (2, "G4", 0.9), (3, "A4", 1.6), (5, "Bb4", 2.4)]  # (16th, note, length in 16ths): the question
ANSWER = [(0, "E4", 1.7), (2, "G4", 0.9), (3, "A4", 1.6), (5, "B4", 5.0)]

def music_pulse(T):
    """the cold open: 100 BPM, eighth notes on low E. Louder and closer with each shout, bare again under Classic Guy's dry line."""
    b = T["B"]["argue"]; dur = (b["freeze"]["from"] + 6) * F; y = np.zeros((2, N(dur + 0.4))); q8 = 9 * F
    dry = (b["e12_a6_allday"]["from"] - 6) * F; a4 = b["e12_a4_show"]["from"] * F
    k = 0
    while k * q8 < dur:
        t = k * q8; grow = min(1, t / dry); quiet = t >= dry
        acc = 1.0 if k % 8 == 0 else 0.72 if k % 4 == 0 else 0.5
        nm = "E2" if (k // 16) % 2 == 0 or quiet else ("F2" if k % 8 >= 6 else "E2")
        if not (quiet and k % 2): g.place(y, pulse(nm, acc * (0.6 + 0.4 * grow) * (0.62 if quiet else 1), cut=230 + (0 if quiet else 240 * grow)), t)
        if not quiet and k % 8 in (0, 3): g.place(y, soft_kick(0.5 + 0.4 * grow), t, 0.7)
        if not quiet and t >= a4 and k % 4 == 2: g.place(y, g.stereo(rim(0.25), 0.3), t)
        k += 1
    n = N(dry - 4.0); t = np.arange(n) / SR  # a thin tense line, E and F rubbing, only from the middle of the argument
    d = sum(g.saw(np.full(n, hz(nm))) for nm in ("E3", "F3", "B3")); d = g.lp(d, 520) * g.smoothstep(t / (n / SR)) ** 1.5 * np.clip((n / SR - t) / 0.25, 0, 1) * 0.10
    g.place(y, g.stereo(d), 4.0)
    return done(g.reverb(y, rt=0.7, wet=0.1)[:, : N(dur)], -20), "Cold open: a low eighth-note pulse on E under the shouting, 100 BPM; nothing after the freeze", {"bpm": 100, "key": "E"}

def music_question(T):
    """starts on the Captain's first word; bar 6 = the title. The pulse, then kit and bass, the hook in the gap between his lines, whole on the title."""
    b = T["B"]["question"]; t0 = b["e12_b1_fifteen"]["from"]; title = b["title"]["from"]; end = b["title"]["from"] + b["title"]["len"]
    bars = round((title - t0) / 72); s16 = (title - t0) * F / bars / 16; bar = 16 * s16; dur = (end - t0) * F
    y = np.zeros((2, N(dur + 1.2))); K, H = g.kick(dur=0.28, f_hi=130, f_lo=50, tau=0.11, click=0.25), g.hat()
    at = lambda br, s: br * bar + s * s16 + (0.010 if s % 2 else 0)
    BASS = [(0, "E2", 2.2, 1), (3, "E2", .8, .7), (6, "G2", 1.4, .85), (8, "A2", 1.6, .9), (11, "Bb2", .9, .75), (12, "A2", 1.4, .8), (14, "G2", 1.4, .75)]
    for br in range(bars + 1):
        last = br == bars; top = 8 if last else 16
        for s in range(0, top, 2): g.place(y, pulse("E2", (0.8 if s % 8 == 0 else 0.5) * (1 if br < 1 else 0.55), cut=420), at(br, s))
        if br >= 1 or last:
            for s in ((0, 6, 7) if last else (0, 7, 10)): g.place(y, K, at(br, s), 0.8 if last else 0.55)
            for s, nm, ln, v in BASS:
                if s < top: g.place(y, ubass(nm, ln * s16 + 0.08, v, tau=0.3), at(br, s), 0.55)
        if br >= 2 or last:
            for s in (4, 12):
                if s < top: g.place(y, g.stereo(rim(0.9), -0.15), at(br, s), 0.5); g.place(y, g.clap(seed=1251 + br, tail=0.16), at(br, s), 0.42 if last else 0.12)
        for s in range(0, top, 2):
            if br >= 1: g.place(y, g.stereo(H, 0.3), at(br, s), 0.16 if s % 4 else 0.08)
        if br >= 3 and not last:
            for s in (2, 7, 10): g.place(y, g.stereo(e8.chank(("G3", "B3", "D4"), 0.8), 0.45), at(br, s), 0.9)
        if br in (1, 4) and not last:
            for s, nm, ln in HOOK[:2]: g.place(y, g.stereo(pizz(nm.replace("4", "3"), 1.0), -0.4), at(br, 8 + s))
    gap = (b["e12_b1_fifteen"]["from"] + b["e12_b1_fifteen"]["len"] - t0) * F  # the hook, half voice, between his two lines
    br = int(np.ceil((gap - 0.05) / bar)) if (gap / bar) % 1 > 0.5 else int(gap / bar)
    for s, nm, ln in HOOK: g.place(y, g.stereo(lead(nm, ln * s16, 0.55), 0.2), at(br, s))
    if True:  # the title: the whole hook in octaves, a low hit under its first note, stops on the flat fifth at the cut
        for s, nm, ln in HOOK:
            g.place(y, g.stereo(lead(nm, ln * s16, 1.2, bend=0.0), 0.15), at(bars, s)); g.place(y, g.stereo(lead(nm.replace("4", "5"), ln * s16, 0.55), -0.35), at(bars, s))
        g.place(y, g.timpani(hz("E2"), 1.2, 1.0, seed=6), at(bars, 0), 0.45)
        g.place(y, rhodes(("E3", "G3", "B3", "D4"), 0.9, 0.9), at(bars, 0), 0.6)
    y = np.tanh(g.reverb(y, rt=0.8, wet=0.12)[:, : N(dur)] * 0.8); y[:, -N(0.02):] *= np.linspace(1, 0, N(0.02))
    return done(y, -16), "The question: the cold open's pulse becomes a groove with a hook (E G A Bb); the title is its sixth bar line", {"bpm": round(60 / (4 * s16), 2), "key": "E minor", "titleSec": round((title - t0) * F, 3)}

# ---------------------------------------------------------------- R15 Guy's song
PBPM = 120.0; P16 = 60 / PBPM / 4; PBAR = 16 * P16
PCH = [("A", ("A3", "C4", "E4", "A4"), "A1"), ("A", ("A3", "C4", "E4", "G4"), "A1"), ("F", ("A3", "C4", "F4", "A4"), "F1"), ("G", ("B3", "D4", "G4", "B4"), "G1")]
TUMBI = [  # an original two-bar line on one string, answered in the next two
    [(0, "A4"), (2, "C5"), (3, "A4"), (6, "E5"), (8, "D5"), (10, "C5"), (11, "D5"), (12, "C5"), (14, "A4")],
    [(0, "G4"), (2, "A4"), (3, "C5"), (6, "D5"), (8, "E5"), (11, "G5"), (12, "E5"), (14, "D5")],
    [(0, "C5"), (2, "D5"), (3, "C5"), (6, "A4"), (8, "C5"), (10, "A4"), (11, "C5"), (12, "D5"), (14, "F5")],
    [(0, "E5"), (2, "D5"), (3, "B4"), (6, "D5"), (8, "G5"), (10, "E5"), (11, "D5"), (12, "B4"), (14, "G4")]]

def dhol(lo, vel=1.0, seed=0):
    n = N(0.24 if lo else 0.1); t = np.arange(n) / SR
    if lo: return g.sat(np.sin(2 * np.pi * np.cumsum(84 + 95 * np.exp(-t / 0.03)) / SR) * np.exp(-t / 0.09) + 0.2 * g.bp(g.noise(n, 1300 + seed), 300, 1500) * np.exp(-t / 0.01), 1.5) * vel
    return (np.sin(2 * np.pi * 430 * t) * np.exp(-t / 0.022) + 0.55 * np.sin(2 * np.pi * 1130 * t) * np.exp(-t / 0.012) + 0.7 * g.bp(g.noise(n, 1310 + seed), 1800, 6500) * np.exp(-t / 0.007)) * vel

def hoi(vel=1.0):
    """a small crowd's 'hoi!'"""
    n = N(0.32); t = np.arange(n) / SR; y = np.zeros((2, n)); r = np.random.default_rng(1320)
    for i in range(9):
        f = r.uniform(170, 330) * (1.12 - 0.3 * t / 0.32) * (1 + 0.01 * np.sin(2 * np.pi * r.uniform(5, 8) * t)); s = g.saw(f, ph0=r.uniform())
        k = g.smoothstep(t / 0.2)
        v = (1 - k) * (g.reson(s, 620, 5) + 0.7 * g.reson(s, 980, 7)) + k * (g.reson(s, 380, 5) + 0.6 * g.reson(s, 2100, 9))
        g.place(y, g.stereo(v * np.minimum(1, t / 0.015) * np.exp(-t / 0.13), r.uniform(-0.9, 0.9)), r.uniform(0, 0.018))
    return y * vel

def music_party(bars=8):
    total = bars * PBAR + 0.8
    b = {k: np.zeros((2, N(total))) for k in ("kick", "drum", "bass", "saw", "lead", "vox")}
    K, HO, H = g.kick(dur=0.3, f_hi=170, f_lo=50, tau=0.13, click=0.5), g.hat(open_=True), g.hat()
    at = lambda br, s: br * PBAR + s * P16 + (0.018 if s % 2 else 0)
    for br in range(bars):
        _, notes, root = PCH[br % 4]
        for s in (0, 4, 8, 12):
            g.place(b["kick"], K, at(br, s), 1.0); g.place(b["drum"], g.stereo(HO, 0.25), at(br, s + 2), 0.34)
            g.place(b["bass"], e8.bass(hz(root) * 2, P16 * 1.7, 0.95), at(br, s + 2), 1.0); g.place(b["bass"], e8.bass(hz(root) * 2, P16 * 0.8, 0.6), at(br, s + 1), 1.0)
        for s in (4, 12): g.place(b["drum"], g.clap(seed=1330 + br, tail=0.22), at(br, s), 0.8)
        for i, s in enumerate((0, 3, 4, 7, 8, 11, 12, 15)): g.place(b["drum"], g.stereo(dhol(False, 0.55 if s % 4 else 0.35, i), -0.4), at(br, s))
        for i, s in enumerate((0, 6, 8, 14)): g.place(b["drum"], g.stereo(dhol(True, 0.6, i), 0.3), at(br, s))
        n = N(P16 * 1.5); t = np.arange(n) / SR
        for s in (2, 5, 10, 13):  # bright stabs, wide
            for ch, d in ((-0.95, 0.994), (0.95, 1.006)):
                st = sum(g.saw(np.full(n, hz(nm) * d * e), ph0=0.17 * i) for i, nm in enumerate(notes) for e in (0.998, 1.002))
                g.place(b["saw"], g.stereo(g.lp(st, 5200) * np.minimum(1, t / 0.003) * np.exp(-t / 0.09) * 0.09, ch), at(br, s))
        for i, (s, nm) in enumerate(TUMBI[br % 4]):
            y = g.pluck(hz(nm), 0.34, bright=1.0, seed=1340 + i)
            t2 = np.arange(len(y)) / SR; y = g.hp(y, 350) * np.clip((0.34 - t2) / 0.05, 0, 1)
            g.place(b["lead"], g.stereo(y, 0.12), at(br, s), 1.0); g.place(b["lead"], g.stereo(y, -0.6), at(br, s) + 0.014, 0.35)
        if br % 2: g.place(b["vox"], hoi(1.0), at(br, 12)); g.place(b["vox"], hoi(0.8), at(br, 14))
        if br % 4 == 3:
            for i, s in enumerate((13, 14, 15)): g.place(b["drum"], dhol(False, 0.6 + 0.15 * i, i), at(br, s))
    side = np.ones(N(total))  # the bass and the stabs breathe with the kick
    for k in range(bars * 4):
        a = N(k * 4 * P16); m = min(N(4 * P16), len(side) - a); t = np.arange(m) / SR; side[a:a + m] = 0.35 + 0.65 * g.smoothstep(t / 0.2)
    top = g.reverb(1.7 * b["saw"] * side + 1.1 * b["lead"] + 0.6 * b["vox"], rt=0.9, wet=0.18)[:, : N(total)]; mid = top.mean(axis=0)
    top = top + np.stack([1.0 * np.roll(g.hp(mid, 400), N(0.013)), -1.0 * np.roll(g.hp(mid, 400), N(0.013))]) * 0.55  # width that vanishes in mono
    y = 0.7 * b["kick"] + 0.8 * b["drum"] + 0.6 * b["bass"] * side + top
    y = np.tanh(y * 0.9)
    # loop from bar 8 back to bar 0: fold the ring-out into the start
    L = N(bars * PBAR); y[:, : y.shape[1] - L] += y[:, L:]; return y[:, :L]

def party_full(): return done(music_party(), -14), "R15 Guy's song: an original upbeat party groove (dhol, one-string riff, crowd shouts), full and wide; loops on 8 bars", {"bpm": PBPM, "key": "A minor", "barFrames": round(PBAR * 30, 3), "loop": True}
def party_helmet():
    y = music_party().mean(axis=0); y = np.concatenate([y[-N(0.5):], y])  # the filter's start-up is thrown away, so it still loops
    y = g.bp(y, 620, 3900, 3); y = y + 0.8 * g.reson(y, 1350, 2.2); y = np.tanh(y / np.sqrt((y ** 2).mean()) * 0.7)
    y = y + 0.25 * np.roll(y, N(0.0011))  # the shell of the helmet: one very short reflection
    return done(g.stereo(y[N(0.5):]), -18), "R15 Guy's song as it leaks out of his helmet: mono, thin, no bass; same bars as ep12_party", {"bpm": PBPM, "key": "A minor", "barFrames": round(PBAR * 30, 3), "loop": True}

# ---------------------------------------------------------------- the explainer bed
CH = {"Em9": (("G3", "B3", "D4", "F#4"), "E2"), "Em7": (("G3", "B3", "D4", "E4"), "E2"), "A7": (("G3", "C#4", "E4"), "A2"), "Cmaj7": (("G3", "B3", "E4"), "C3"), "Am7": (("G3", "C4", "E4"), "A2"),
      "Bsus": (("F#3", "A3", "E4"), "B2"), "B7": (("F#3", "A3", "D#4"), "B2"), "Gmaj7": (("F#3", "B3", "D4"), "G2"), "D9": (("F#3", "C4", "E4"), "D3"), "Esus": (("A3", "B3", "E4"), "E2"), "Asus": (("A3", "B3", "E4"), "A2")}
PLAN = {  # chords per bar; the bar count is stretched by a percent or two so that each scene starts on a bar line
    "three": ["Em9", "Cmaj7", "Em9", "Asus"], "central": ["Em7", "A7", "Em7", "A7", "Cmaj7", "Am7", "Em7", "A7", "Cmaj7", "Am7", "Bsus"],
    "states": ["Gmaj7", "Cmaj7", "Am7", "D9", "Em7", "A7", "Cmaj7", "Bsus"], "uses": ["Asus", "Esus", "Asus"], "challan": ["Em7", "A7", "Cmaj7", "Am7", "Em7", "A7", "B7"]}
WALK = [(0, 0, 1.0), (6, 0, 0.55), (8, 7, 0.75), (14, 10, 0.5)]  # (16th, semitones over the root, velocity)

def semis(nm, k): return hz(nm) * 2 ** (k / 12)

def music_curious(T):
    order = ["three", "central", "states", "uses", "challan"]; S = T["SCENES"]; f0 = S["three"]["from"]
    total = (S["challan"]["from"] + S["challan"]["dur"] - f0) * F
    b = {k: np.zeros((2, N(total + 1.5))) for k in ("low", "keys", "mal", "perc", "pad")}
    H = g.lp(g.hat(), 11000); marks = []; bpms = {}
    NOTE = {nm: i for i, nm in enumerate(("C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"))}
    name = lambda f: (lambda m: f"{list(NOTE)[m % 12]}{m // 12 - 1}")(int(round(69 + 12 * np.log2(f / 440))))
    for sc in order:
        t0 = (S[sc]["from"] - f0) * F; beats = round(S[sc]["dur"] / 17.9); s16 = S[sc]["dur"] * F / beats / 4; bpms[sc] = round(15 / s16, 1); marks.append({"name": sc, "startSec": round(t0, 3)})
        at = lambda br, s: t0 + (br * 16 + s) * s16 + (0.009 if s % 2 else 0)
        dry = (T["B"]["three"]["e12_d2_first"]["from"] - 4) * F if sc == "three" else 1e9  # Classic Guy's dry line: the rhythm steps out
        for br in range(int(np.ceil(beats / 4))):
            top = min(16, beats * 4 - br * 16); notes, root = CH[PLAN[sc][br % len(PLAN[sc])]]
            live = lambda s: s < top and at(br, s) - t0 < dry
            full = sc in ("states", "challan") or (sc == "central" and br >= 2)
            if live(0): g.place(b["pad"], pad(notes, min(16, top) * s16 + 0.45, 1.0, cut=620, a=0.25, r=0.45), at(br, 0))
            for s, k, v in WALK if full else WALK[:1] + WALK[2:3]:
                if live(s): g.place(b["low"], ubass(name(semis(root, k if k != 10 else {"C": 9, "G": 9, "B": 5}.get(root[0], 10))), 0.85 if s % 8 == 0 else 0.4, v), at(br, s))
            for s, v in (((0, 1.0), (6, 0.45), (11, 0.55)) if full else ((0, 0.9), (11, 0.4))):
                if live(s): g.place(b["keys"], g.stereo(rhodes(notes, 1.5 if s == 0 else 0.5, v), -0.2), at(br, s))
            for s in (0, 10) if full else (0,):
                if live(s): g.place(b["perc"], soft_kick(0.75 if s == 0 else 0.5), at(br, s))
            for s in (4, 12):
                if live(s) and full: g.place(b["perc"], g.stereo(g.lp(rim(0.45), 2600), 0.25), at(br, s))
            for s in range(0, 16, 2):
                if live(s) and full: g.place(b["perc"], g.stereo(shaker(0.32 if s % 4 else 0.2, 1241 + s), 0.4), at(br, s))
            ost = ((0, 0), (3, 1), (6, 2), (10, 1), (12, 0)) if full else ((0, 0), (6, 1), (10, 2))  # small wooden notes, in and out of the chord
            for i, (s, k) in enumerate(ost):
                if live(s): g.place(b["mal"], g.stereo(marimba(notes[k % len(notes)], 0.5 if s else 0.62), 0.45 if i % 2 else -0.45), at(br, s))
            if br % 4 == 3 and sc != "uses" and top == 16:  # the question again, small, at the end of each four bars
                for s, nm, ln in HOOK: g.place(b["mal"], g.stereo(pizz(nm, 0.55, seed=s), 0.1), at(br, 8 + s))
        if sc == "three":  # one, two, three: a rising note on each question; then dry plucks alone under Classic Guy, walking into the next scene
            q = [x for x in T["lines"] if x["id"] == "e12_d1_three"][0]; w = {x["text"].strip("?,.").upper(): q["from"] - f0 + x["startSec"] * 30 for x in q["words"]}
            for nm, key in (("E4", "BUY"), ("G4", "MOUNT"), ("Bb4", "USE")):
                if key in w: g.place(b["mal"], marimba(nm, 0.9, 0.8), w[key] * F)
            for s, nm in ((38, "E2"), (42, "Bb2"), (46, "A2"), (50, "G2"), (54, "E2"), (56, "G2"), (58, "A2")):
                if s < beats * 4: g.place(b["low"], ubass(nm, 0.35, 1.0, tau=0.2), at(0, s)); g.place(b["mal"], g.stereo(pizz(nm.replace("2", "3"), 0.5, seed=s), 0.2), at(0, s))
        if sc == "uses":  # six tiles: nothing but an open chord and slow steps
            for s in range(0, beats * 4, 4): g.place(b["perc"], g.stereo(g.lp(rim(0.3), 2200), 0.2), at(0, s))
    y = 0.42 * b["low"] + 0.55 * b["keys"] + 0.95 * b["mal"] + 0.5 * b["perc"] + 1.0 * b["pad"]
    y = g.reverb(y, rt=1.1, wet=0.15, damp=3500)[:, : N(total)]
    y = e4_dip(y); n = N(0.06); y[:, -n:] *= np.linspace(1, 0, n)
    return done(y, -18), "The explainer bed: round bass, soft electric piano, small wooden notes, 100 BPM; each scene cut is a bar line; 1-4 kHz left to the voice", {"bpm": bpms, "key": "E minor (dorian)", "sections": marks}

def e4_dip(y): return g._fft_eq(y, g._voice_dip(5.0, fc=2200.0, width_oct=1.2))

# ---------------------------------------------------------------- back at the checkpoint, and the roast
def music_ease(T):
    S, b, r = T["SCENES"], T["B"]["back"], T["B"]["roast"]; f0 = S["back"]["from"]; end = S["roast"]["from"] + r["silence"]["from"] - f0
    dur = end * F; y = np.zeros((2, N(dur + 1))); ro = (S["roast"]["from"] - f0) * F; calm = b["calm"]["from"]; i4 = b["e12_i4_itself"]["from"]
    q8 = 9 * F; k = 0
    while k * q8 < calm * F:  # the pulse from the cold open, half as loud, thinning out
        t = k * q8; g.place(y, pulse("E2", (1.0 if k % 8 == 0 else 0.66) * (1 - 0.35 * t / (calm * F)), cut=320), t); k += 1
    beats = round((S["roast"]["dur"] and (ro / F - calm)) / 18.2); s16 = (ro - calm * F) / beats / 4
    seq = ["Cmaj7", "Gmaj7", "Am7", "D9", "Gmaj7", "Cmaj7", "Am7", "D9", "Gmaj7"]
    for br in range(int(np.ceil(beats / 4))):  # relaxed: slow chords in G, a bass note per half bar, a soft pulse left on the beat
        t = calm * F + br * 16 * s16; notes, root = CH[seq[br % len(seq)]]; m = min(16, beats * 4 - br * 16)
        g.place(y, pad(notes, m * s16 + 0.6, 1.2, cut=700, a=0.5, r=0.6), t, 1.2); g.place(y, g.stereo(rhodes(notes, min(2.2, m * s16), 0.8), -0.15), t, 0.42)
        g.place(y, ubass(root, 1.1, 0.8), t, 0.6)
        if m > 8: g.place(y, ubass(root, 0.5, 0.5), t + 8 * s16, 0.5)
        for s in range(0, m, 4): g.place(y, pulse("G2" if br % 2 else "E2", 0.16, cut=220), t + s * s16)
        if br % 2 == 1:
            for s, nm in ((4, "B3"), (7, "D4"), (10, "E4")):
                if s < m: g.place(y, g.stereo(marimba(nm, 0.4), 0.35), t + s * s16, 0.5)
    walk = ["G2", "B2", "D3", "E3", "F3", "E3", "D3", "B2"]  # the roast: a sly walking bass on tiptoe; stops dead before the silence
    n8 = round((dur - ro) / (11 * F)); st = (dur - ro) / n8
    for i in range(n8):
        g.place(y, ubass(walk[i % 8], 0.3, 0.85, tau=0.16), ro + i * st, 0.72)
        if i % 2: g.place(y, g.stereo(g.lp(rim(0.5), 3000), 0.3), ro + i * st, 0.35)
        if i % 8 == 5: g.place(y, g.stereo(pizz("Bb3", 0.6), -0.3), ro + i * st + st / 2); g.place(y, g.stereo(pizz("A3", 0.6), -0.3), ro + (i + 1) * st)
    y = e4_dip(g.reverb(y, rt=1.0, wet=0.13, damp=3500)[:, : N(dur)]); n = N(0.012); y[:, -n:] *= np.linspace(1, 0, n)
    return done(y, -20), "Back at the checkpoint: the pulse, quiet, relaxes into G major as he calms down; a sly walking bass under the roast, stopped dead", {"key": "E minor to G major", "roastSec": round(ro, 3)}

# ---------------------------------------------------------------- the summary
def music_resolve(T):
    b, O = T["B"]["summary"], T["OUTRO"]; out = b["outro"]["from"]; dur = (out + O["LOGO"]) * F; y = np.zeros((2, N(dur + 1.5)))
    beats = round(out / 18.36); s16 = out * F / beats / 4; bars = [("Cmaj7", 16), ("D9", 16), ("Em7", 16), ("D9", beats * 4 - 48)]
    t = 0.0
    for i, (c, m) in enumerate(bars):
        notes, root = CH[c]; d = m * s16
        g.place(y, pad(notes, d + 0.6, 1.1, cut=800, a=0.3, r=0.6), t, 1.2)
        g.place(y, ubass(root, 1.2, 0.9), t, 0.6)
        if m > 8: g.place(y, ubass(root, 0.6, 0.55), t + 10 * s16, 0.5)
        for k, s in enumerate(range(0, m, 2)): g.place(y, g.stereo(pizz((notes + (notes[1],))[(0, 2, 1, 2, 0, 1, 2, 1)[k % 8] % len(notes)], 0.5 if s % 8 else 0.7, 0.6, seed=k), -0.3 + 0.08 * (k % 8)), t + s * s16, 0.8)
        for s in range(0, m, 8): g.place(y, soft_kick(0.5), t + s * s16, 0.5)
        t += d
    for s, nm, ln in ANSWER: g.place(y, g.stereo(marimba(nm, 0.8, 0.9), 0.15), t - 8 * s16 + s * s16 * 1.0 if s < 5 else t, 0.8)  # E G A ... B, home, on the first outro frame
    for i, nm in enumerate(("G2", "D3", "G3", "B3", "D4", "G4", "B4")):
        p = g.pluck(hz(nm), 2.4, bright=0.45, seed=1400 + i); g.place(y, g.stereo(g.lp(p, 2600), -0.4 + i * 0.13), t + 0.022 * i, 0.55)
    g.place(y, rhodes(("G3", "B3", "D4", "G4"), 2.0, 1.0), t, 0.6); g.place(y, ubass("G2", 1.6, 1.0, tau=0.7), t, 0.7)
    y = g.reverb(y, rt=1.8, wet=0.22)[:, : N(dur)]; n = N(0.55); y[:, -n:] *= np.linspace(1, 0, n) ** 1.5
    return done(y, -18), "The summary: C, D, Em, D, home to G on the first frame of the outro; the hook answered with a B; gone before the logo", {"key": "G major", "homeSec": round(out * F, 3)}

# ================================================================ effects
def outdoors(y, wet=0.2, rt=0.7, far=None):
    if far: y = g.lp(y, far)
    return g.reverb(y, rt=rt, wet=wet, damp=3500)

def whistle():
    """a pea whistle: two close notes, a fast flutter, breath; short and rounded off above 4 kHz"""
    d = 0.52; n = N(d); t = np.arange(n) / SR
    f = 2050 * (1 - 0.05 * np.exp(-t / 0.03) - 0.06 * g.smoothstep((t - 0.42) / 0.1)); flut = 0.62 + 0.38 * np.sin(2 * np.pi * 31 * t + 1.2 * np.sin(2 * np.pi * 7 * t))
    e = np.minimum(1, t / 0.018) * np.clip((d - t) / 0.07, 0, 1)
    y = (np.sin(2 * np.pi * np.cumsum(f * (1 + 0.012 * flut)) / SR) + 0.55 * np.sin(2 * np.pi * np.cumsum(f * 1.13) / SR)) * flut + 0.35 * g.bp(g.noise(n, 1501), 1500, 3800)
    return outdoors(g.lp(y * e, 3600), 0.25, 0.5), 0.02, "a traffic officer's whistle: one short blast, not piercing", "foley"

def caw(d, f, seed, vel):
    n = N(d); t = np.arange(n) / SR; x = t / d
    rough = 1 + 0.8 * g.lp(g.noise(n, seed), 85) / 0.06 * 0.35
    s = g.saw(f * (1.05 - 0.22 * x + 0.1 * np.sin(np.pi * x)) * (1 + 0.02 * g.lp(g.noise(n, seed + 1), 60) / 0.05)) + 0.35 * g.noise(n, seed + 2)
    v = g.reson(s, 1180, 3.0) + 0.8 * g.reson(s, 1750, 4.0) + 0.35 * g.reson(s, 2700, 5.0)
    return v * np.clip(rough, 0.1, 2) * np.minimum(1, t / 0.025) * np.clip((1 - x) / 0.35, 0, 1) * vel

def crow():
    y = np.zeros(N(1.25))
    for t0, d, f, v in ((0.0, 0.30, 560, 1.0), (0.46, 0.34, 535, 0.9)): g.place(y, caw(d, f, 1511 + int(t0 * 10), v), t0)
    return outdoors(y, 0.35, 0.9, far=3000), 0.03, "one crow, not far off: two caws", "ambience"

def caw_one():
    y = np.zeros(N(0.6)); g.place(y, caw(0.34, 545, 1518, 1.0), 0.0)
    return outdoors(y, 0.22, 0.6, far=3200), 0.03, "one single caw, close by", "ambience"

def crow_far():
    y = np.zeros(N(1.9))
    for t0, d, f, v in ((0.0, 0.24, 610, 0.8), (0.4, 0.25, 600, 1.0), (0.82, 0.3, 570, 0.8)): g.place(y, caw(d, f, 1521 + int(t0 * 10), v), t0)
    return outdoors(y, 0.8, 1.2, far=1700), 0.03, "a crow streets away", "ambience"

def horns():
    """two horns streets away: a car's double tap, an auto-rickshaw's thin answer"""
    y = np.zeros((2, N(1.7)))
    for t0, d, fs, p, v in ((0.0, 0.16, (415, 520), -0.5, 1.0), (0.27, 0.34, (415, 520), -0.5, 1.0), (0.95, 0.12, (610, 640), 0.6, 0.6), (1.13, 0.2, (610, 640), 0.6, 0.6)):
        n = N(d); t = np.arange(n) / SR
        g.place(y, g.stereo(sum(g.square(np.full(n, f), duty=0.4) for f in fs) * np.minimum(1, t / 0.012) * np.clip((d - t) / 0.03, 0, 1) * v, p), t0)
    return outdoors(y, 0.9, 1.1, far=1300), 0.02, "distant traffic: a car horn's double tap and an auto-rickshaw's answer", "ambience"

def tram():
    """a Kolkata tram's foot bell, two streets away: ding-ding"""
    y = np.zeros(N(2.4))
    for t0, v in ((0.0, 1.0), (0.24, 0.85), (1.0, 0.7)): g.place(y, g.metal_partials(1040, (1, 1.52, 2.44, 3.1), (0.5, 0.3, 0.16, 0.09), (1, 0.5, 0.3, 0.12), 1.3, seed=1531) * np.minimum(1, g.T(1.3) / 0.002) * np.clip((1.3 - g.T(1.3)) / 0.5, 0, 1), t0, v)
    return outdoors(y, 0.8, 1.3, far=2300), 0.003, "a tram bell far away", "ambience"

def street():
    """the checkpoint's air: far traffic, a few people, sparrows. No single sound in it stands out, so it can loop"""
    d = 24.0; X = 1.0; n = N(d + X); t = np.arange(n) / SR; y = np.zeros((2, n)); r = np.random.default_rng(1541)
    for c in range(2):
        rum = g.lp(g.noise(n, 1542 + c, "brown"), 260) * 0.5
        wash = g.bp(g.noise(n, 1544 + c, "pink"), 260, 1500) * (0.55 + 0.25 * np.sin(2 * np.pi * t / 8 + c) + 0.2 * np.sin(2 * np.pi * t / 4.8 + 2 * c))
        y[c] = rum + 0.33 * wash
    for k in range(7):  # vehicles on the next road: a soft swell with a low motor in it
        t0 = 1.0 + 3.3 * k + r.uniform(-0.6, 0.6); w = r.uniform(0.7, 1.3); m = N(5.0); tt = np.arange(m) / SR; e = np.exp(-((tt - 2.5) / w) ** 2)
        f = r.uniform(62, 95) * (1.04 - 0.08 * g.smoothstep((tt - 1.8) / 1.4)); mot = g.lp(g.saw(f) + 0.6 * g.saw(f * 1.51), 420) * (0.7 + 0.3 * np.sin(2 * np.pi * 11 * tt))
        g.place(y, g.stereo((0.4 * mot + 0.5 * g.bp(g.noise(m, 1550 + k), 300, 1100)) * e, np.linspace(-0.9, 0.9, m) * (1 if k % 2 else -1)), t0 - 1.5, 0.42, wrap=True)
    for v in range(6):  # voices with no words in them
        s = g.saw(105 + 28 * v + 9 * g.lp(g.noise(n, 1560 + v), 2) / 0.012 * 0.6); syl = np.clip(g.lp(g.noise(n, 1570 + v), 3.2) / 0.012, 0, 1.6)
        g.place(y, g.stereo((g.reson(s, 420 + 45 * v, 4) + 0.5 * g.reson(s, 1050 + 90 * v, 6)) * syl, r.uniform(-0.8, 0.8)), 0, 0.055)
    for k in range(15):  # sparrows
        t0 = r.uniform(0, d - 1); pan = r.uniform(-0.8, 0.8); f = r.uniform(3300, 4300)
        for j in range(r.integers(2, 5)):
            m = N(0.075); tt = np.arange(m) / SR
            ch = np.sin(2 * np.pi * np.cumsum(f * (1 + 0.14 * np.sin(np.pi * tt / 0.075) + 0.05 * np.sin(2 * np.pi * 42 * tt))) / SR) * np.sin(np.pi * tt / 0.075) ** 2
            g.place(y, g.stereo(ch, pan), t0 + j * r.uniform(0.11, 0.19), r.uniform(0.05, 0.13), wrap=True)
    return g.loop_xfade(g.reverb(y, rt=0.8, wet=0.15)[:, :n], N(d), N(X)), 0.0, "a Kolkata street by day behind a checkpoint: far traffic, a few people, sparrows (24 s loop)", "ambience", True

def passby():
    """a scooter going by on the other side of the barrier"""
    d = 2.6; n = N(d); tr = np.array([[3900 - 700 * (i / 78), 0.3, np.exp(-((i / 30 - 1.25) / 0.5) ** 2)] for i in range(79)])
    y = g.lp(e7.engine("CHAPRII", tr)[:n], 2200); t = np.arange(len(y)) / SR
    y = y + 0.5 * g.bp(g.noise(len(y), 1581), 350, 1600) * np.exp(-((t - 1.3) / 0.42) ** 2)
    return outdoors(g.stereo(y, np.linspace(-0.8, 0.8, len(y))), 0.2, 0.6), 1.25, "a small scooter passes on the road behind", "engine"

def freeze():
    """time stops: the street is sucked away, one low knock, and a thin glassy ring that stays on the intercom"""
    pre = 0.16; n = N(1.5); t = np.arange(n) / SR; y = np.zeros((2, N(pre) + n)); m = N(pre); tt = np.arange(m) / SR
    y[:, :m] += g.stereo(g.bp(g.noise(m, 1591), 400, 3200) * (tt / pre) ** 3 * 0.5)
    low = np.sin(2 * np.pi * np.cumsum(46 + 74 * np.exp(-t / 0.05)) / SR) * np.exp(-t / 0.3) + 0.35 * np.sin(2 * np.pi * 164.8 * t) * np.exp(-t / 0.22) + 0.3 * g.lp(g.noise(n, 1592), 900) * np.exp(-t / 0.02)
    y[:, m:] += g.stereo(low) + 0.07 * g.stereo(sum(np.sin(2 * np.pi * f * t) * np.exp(-t / a) for f, a in ((988, .6), (1318.5, .8), (1976, .35))) * np.minimum(1, t / 0.05), 0.2)
    return g.reverb(y, rt=1.2, wet=0.2)[:, : N(1.65)], pre, "the freeze: the street is sucked away, a low knock, a faint ring", "impact"

def unfreeze():
    d = 0.5; n = N(d + 0.12); t = np.arange(n) / SR; e = np.where(t < d, (t / d) ** 2.4, np.exp(-(t - d) / 0.02))
    y = np.stack([g.stft_shape(g.noise(n, 1595 + c), g.bell_gain(np.geomspace(260, 1900, 200), 1.1), 512) for c in range(2)]) * e
    return y + 0.4 * g.stereo(np.sin(2 * np.pi * np.cumsum(60 + 60 * t / d) / SR) * e), d, "time starts again: a short swell that ends on the cut", "riser"

def rewind():
    """record rewind made from the argument itself: its last seconds backwards, faster and faster, under a needle's scrape"""
    src = [sf.read(VO / f"{i}.wav")[0] for i in ("e12_a4_show", "e12_a5_law", "e12_a6_allday")]
    x = np.concatenate([s.mean(axis=1) if s.ndim > 1 else s for s in src])[::-1]
    d = 0.5; n = N(d); t = np.arange(n) / SR; u = t / d; sp = 4 + 15 * np.sin(np.pi * np.clip(u, 0, 1) ** 0.8) ** 1.2; pos = np.cumsum(sp); pos = pos / pos[-1] * (len(x) - 2)
    y = g.bp(np.interp(pos, np.arange(len(x)), g.lp(x, 2600)), 350, 4200)
    y = y / np.sqrt((y ** 2).mean()) * 0.5
    scr = g.stft_shape(g.noise(n, 1601), g.bell_gain(np.interp(np.linspace(0, 1, 60), (0, .45, .9, 1), (700, 3000, 1000, 400)), 1.4), 512); scr = scr / np.sqrt((scr ** 2).mean()) * 0.42 * (0.55 + 0.45 * np.sin(2 * np.pi * 17 * t) ** 2)
    e = np.minimum(1, t / 0.03) * np.clip((d - t) / 0.03, 0, 1); z = np.zeros(N(d + 0.1)); z[:n] = np.tanh((y + scr) * e)
    k = N(d - 0.02); m = len(z) - k; tt = np.arange(m) / SR; z[k:] += 0.7 * np.sin(2 * np.pi * 120 * tt) * np.exp(-tt / 0.02) + 0.5 * g.bp(g.noise(m, 1602), 900, 4000) * np.exp(-tt / 0.004)
    return g.stereo(z), 0.0, "record rewind: the argument itself backwards at speed under a needle's scrape, half a second, ends on a tick", "transition"

def beep(fs, dur=0.085, gap=0.095):
    def fn():
        y = np.zeros(N(gap * len(fs) + 0.12))
        for i, f in enumerate(fs):
            n = N(dur); t = np.arange(n) / SR
            g.place(y, (np.sin(2 * np.pi * f * t) + 0.18 * np.sin(2 * np.pi * 2 * f * t) + 0.08 * np.sin(2 * np.pi * 3 * f * t)) * np.minimum(1, t / 0.005) * np.clip((dur - t) / 0.02, 0, 1), i * gap)
        return g.bp(g.reverb(y, rt=0.25, wet=0.1), 450, 4200), 0.003, f"intercom unit: {'on, two rising' if fs[-1] > fs[0] else 'off, two falling'} notes from a small speaker", "ui"
    return fn

def paper():
    d = 0.5; n = N(d); t = np.arange(n) / SR; r = np.random.default_rng(1611)
    crk = np.zeros(n); idx = r.integers(0, N(0.4), 90); crk[idx] = r.uniform(-1, 1, 90) * np.sin(np.pi * idx / N(0.4)) ** 0.7
    y = g.bp(g.noise(n, 1612), 900, 5200) * (np.sin(np.pi * np.clip(t / 0.34, 0, 1)) ** 1.6 * 0.4) + 3.2 * g.bp(crk, 1200, 6000) + g.lp(g.noise(n, 1613), 500) * np.exp(-((t - 0.36) / 0.03) ** 2) * 0.8
    return g.stereo(y * np.clip((d - t) / 0.06, 0, 1), np.linspace(0.3, -0.3, n)), 0.17, "one page turned", "foley"

def marker():
    d = 0.44; n = N(d); t = np.arange(n) / SR; e = np.minimum(1, t / 0.03) * np.clip((d - t) / 0.05, 0, 1) * (0.8 + 0.2 * np.sin(2 * np.pi * 9 * t))
    y = g.bp(g.noise(n, 1621, "pink"), 700, 4200) * e * 0.8 + 0.05 * np.sin(2 * np.pi * np.cumsum(1250 + 260 * t / d + 60 * g.lp(g.noise(n, 1622), 30) / 0.035) / SR) * e
    return g.stereo(y, np.linspace(-0.35, 0.35, n)), 0.03, "a felt marker drawn under a line of print", "foley"

def stamp():
    n = N(0.42); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * np.cumsum(88 + 80 * np.exp(-t / 0.018)) / SR) * np.exp(-t / 0.06) + 0.5 * np.sin(2 * np.pi * 247 * t) * np.exp(-t / 0.03) + 0.55 * g.bp(g.noise(n, 1631), 500, 2600) * np.exp(-t / 0.012)
    k = N(0.16); y[k:] += 0.16 * (g.bp(g.noise(n, 1632), 1500, 5000) * np.exp(-((t - 0.03) / 0.018) ** 2))[: n - k]
    return g.reverb(g.stereo(y), rt=0.3, wet=0.12)[:, :n], 0.002, "a rubber stamp brought down on paper on a desk, and lifted", "foley"

TILES = ("E4", "G4", "A4", "Bb4", "A4", "G4")  # the hook up and down: six uses, no answer
def tile(nm):
    def fn():
        n = N(0.5); t = np.arange(n) / SR
        return g.reverb(g.stereo(marimba(nm, 1.0, 0.5) + 0.35 * marimba(nm.replace("4", "5"), 1.0, 0.5) + 0.18 * g.bp(g.noise(n, 1641), 1800, 5200) * np.exp(-t / 0.004)), rt=0.5, wet=0.14), 0.002, f"a tile lights up: a soft wooden tick on {nm}", "ui"
    return fn

def tick():
    n = N(0.12); t = np.arange(n) / SR
    return g.stereo(np.sin(2 * np.pi * 740 * t) * np.exp(-t / 0.014) + 0.4 * np.sin(2 * np.pi * 1480 * t) * np.exp(-t / 0.008) + 0.25 * g.bp(g.noise(n, 1651), 1500, 5000) * np.exp(-t / 0.003)), 0.001, "a small wooden tick for a label", "ui"

def map_swell():
    d = 1.5; n = N(d); t = np.arange(n) / SR; pk = 0.5; e = np.where(t < pk, g.smoothstep(t / pk) ** 1.5, np.exp(-(t - pk) / 0.33))
    y = np.stack([g.stft_shape(g.noise(n, 1661 + c), g.bell_gain(np.interp(np.linspace(0, 1, 100), (0, .33, 1), (240, 900, 320)), 1.0), 1024) for c in range(2)]); y = y / np.abs(y).max() * 0.35
    y = y + 0.22 * g.lp(sum(g.saw(np.full(n, hz(nm) * dd)) for nm in ("E3", "B3", "E4") for dd in (0.997, 1.003)), 900)
    return g.reverb(y * e, rt=1.0, wet=0.2)[:, :n], pk, "a map layer washes in: a soft airy swell with an open fifth in it", "transition"

def pen():
    d = 0.9; n = N(d); t = np.arange(n) / SR; y = np.zeros(n); r = np.random.default_rng(1671); k = 0.0; i = 0
    while k < d - 0.12:  # short strokes, each with its own speed
        w = r.uniform(0.05, 0.12); m = N(w); tt = np.arange(m) / SR; f = r.uniform(1300, 2300)
        g.place(y, g.bp(g.noise(m, 1672 + i), f * 0.6, f * 2.4) * np.sin(np.pi * tt / w) ** 0.8 * r.uniform(0.5, 1.0) + 0.25 * np.sin(2 * np.pi * 210 * tt) * np.exp(-tt / 0.006), k); k += w + r.uniform(0.005, 0.045); i += 1
    return g.stereo(y, np.linspace(-0.2, 0.2, n)), 0.02, "a ballpoint pen filling in a form", "foley"

def step_():
    n = N(0.3); t = np.arange(n) / SR; k = N(0.075); tt = np.clip(t - 0.075, 0, None)
    y = np.sin(2 * np.pi * 92 * t) * np.exp(-t / 0.022) + 0.5 * g.bp(g.noise(n, 1681), 500, 2600) * np.exp(-t / 0.014)
    y[k:] += (0.35 * g.bp(g.noise(n, 1682), 900, 4200) * np.exp(-t / 0.03) * (0.5 + 0.5 * np.sin(2 * np.pi * 55 * t)) + 0.3 * np.sin(2 * np.pi * 120 * t) * np.exp(-t / 0.015))[: n - k]
    return g.stereo(y), 0.001, "one boot step on a dusty road: heel, then sole", "foley"

def cloth():
    d = 0.42; n = N(d); t = np.arange(n) / SR
    y = g.bp(g.noise(n, 1691, "pink"), 450, 3400) * (np.exp(-((t - 0.11) / 0.055) ** 2) + 0.6 * np.exp(-((t - 0.27) / 0.05) ** 2)) + 0.12 * g.hp(g.noise(n, 1692), 4500) * np.exp(-((t - 0.13) / 0.03) ** 2)
    return g.stereo(y), 0.11, "a riding jacket as its wearer turns", "foley"

def tea():
    """the tea stall behind the checkpoint: a spoon stirred in a small glass, the glass put down"""
    y = np.zeros(N(1.5)); r = np.random.default_rng(1701)
    for i, t0 in enumerate((0.0, 0.17, 0.33, 0.5, 0.64)): g.place(y, g.metal_partials(2350 * r.uniform(0.97, 1.03), (1, 1.61, 2.32), (0.05, 0.035, 0.02), (1, 0.6, 0.25), 0.3, seed=1702 + i), t0, r.uniform(0.35, 0.7))
    g.place(y, g.metal_partials(1720, (1, 1.8, 2.7), (0.09, 0.05, 0.03), (1, 0.5, 0.3), 0.4, seed=1710) + 0.5 * np.pad(np.sin(2 * np.pi * 180 * g.T(0.1)) * np.exp(-g.T(0.1) / 0.02), (0, N(0.4) - N(0.1))), 0.95, 1.0)
    return outdoors(y, 0.3, 0.6, far=4200), 0.002, "a tea stall: a spoon in a small glass, the glass set down", "ambience"

def pluck_():
    """after BHAI: one tiny plucked shrug, E up to the flat fifth and back down"""
    y = np.zeros((2, N(0.9)))
    g.place(y, g.stereo(pizz("Bb4", 0.9, 0.35, seed=1, cut=3000), 0.1), 0.0); g.place(y, g.stereo(pizz("E3", 1.0, 0.6, seed=2, cut=2600), -0.1), 0.17); g.place(y, ubass("E2", 0.5, 0.7, tau=0.2), 0.17, 0.5)
    return g.reverb(y, rt=0.5, wet=0.14)[:, : N(0.9)], 0.002, "a tiny comic pluck: up on the flat fifth, down on E", "music"

def box():
    n = N(0.6); t = np.arange(n) / SR; y = 0.8 * g.lp(g.noise(n, 1721), 420) * np.exp(-t / 0.03) + np.sin(2 * np.pi * 105 * t) * np.exp(-t / 0.05) + 0.25 * g.bp(g.noise(n, 1722), 700, 2600) * np.exp(-t / 0.02)
    k = N(0.2); y[k:] += (0.3 * g.bp(g.noise(n, 1723), 900, 3800) * np.exp(-((t - 0.08) / 0.05) ** 2))[: n - k]
    return g.stereo(y), 0.001, "a cardboard box set down, its flap brushing open", "foley"

def thud():
    n = N(0.4); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * np.cumsum(66 + 90 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.1) + 0.4 * np.sin(2 * np.pi * 164.8 * t) * np.exp(-t / 0.06) + 0.3 * g.lp(g.noise(n, 1741), 900) * np.exp(-t / 0.01)
    return g.stereo(g.sat(y, 1.4)), 0.002, "a low, dry drum knock under a shouted word", "impact"

def mount():
    n = N(0.36); t = np.arange(n) / SR; y = 0.3 * g.bp(g.noise(n, 1731), 900, 3200) * np.exp(-((t - 0.06) / 0.035) ** 2); k = N(0.14)
    y[k:] += (np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.014) + 0.6 * np.sin(2 * np.pi * 150 * t) * np.exp(-t / 0.03) + 0.5 * g.bp(g.noise(n, 1732), 1500, 5000) * np.exp(-t / 0.004))[: n - k]
    return g.stereo(y), 0.14, "a unit clipped on to a helmet: slides, clicks home on the hollow shell", "foley"

SFX12 = {"ep12_whistle": whistle, "ep12_crow": crow, "ep12_crow_far": crow_far, "ep12_caw": caw_one, "ep12_thud": thud, "ep12_horns": horns, "ep12_tram": tram, "ep12_street": street, "ep12_passby": passby, "ep12_freeze": freeze,
         "ep12_unfreeze": unfreeze, "ep12_rewind": rewind, "ep12_unit_on": beep((784, 1175)), "ep12_unit_off": beep((1175, 784)), "ep12_paper": paper, "ep12_marker": marker, "ep12_stamp": stamp,
         "ep12_tick": tick, "ep12_map": map_swell, "ep12_pen": pen, "ep12_step": step_, "ep12_cloth": cloth, "ep12_tea": tea, "ep12_pluck": pluck_, "ep12_box": box, "ep12_mount": mount,
         **{f"ep12_tile_{i + 1}": tile(nm) for i, nm in enumerate(TILES)}}
MUSIC12 = {"ep12_pulse": music_pulse, "ep12_question": music_question, "ep12_party": lambda T: party_full(), "ep12_party_helmet": lambda T: party_helmet(), "ep12_curious": music_curious, "ep12_ease": music_ease, "ep12_resolve": music_resolve}

# ================================================================ the three engines of scene "earlier"
def engines(T):
    """src/episodes/ep12/engine-track.json: per bike [rpm, throttle, volume] for each frame of the scene (written by scripts/ep12-engine.ts)"""
    p = EP / "engine-track.json"
    if not p.exists(): print("no engine-track.json yet: npx tsx scripts/ep12-engine.ts"); return None
    pan = {"CAPTAIN": -0.1, "PLAN": -0.4, "CHAPRII": 0.35}; y = 0
    for who, tr in json.loads(p.read_text()).items(): y = y + g.stereo(e7.engine(who, np.array(tr, float)), pan[who])
    y = np.tanh(y / 2.6); return y / np.abs(y).max() * 10 ** (-3 / 20)

# ================================================================ the two lines heard over the intercom
RADIO = ("e12_c1_ahead", "e12_c2_hear")
def radio(x, sr, seed):
    """a good helmet intercom: a little band-limiting, a little drive, a breath of hiss, a soft click when it opens and closes. Every consonant stays"""
    rms = lambda v: float(np.sqrt((v ** 2).mean()) + 1e-9)
    y = signal.sosfilt(signal.butter(2, 260, "highpass", fs=sr, output="sos"), x); y = signal.sosfilt(signal.butter(4, 5200, "lowpass", fs=sr, output="sos"), y)
    b, a = signal.iirpeak(1900, 0.9, fs=sr); y = y + 0.45 * signal.lfilter(b, a, y)
    y = np.tanh(y / rms(y) * 0.42); y = signal.sosfilt(signal.butter(4, 5000, "lowpass", fs=sr, output="sos"), y); y = y / rms(y) * rms(x); r = np.random.default_rng(seed)
    y = y + signal.sosfilt(signal.butter(2, [700, 4500], "bandpass", fs=sr, output="sos"), r.standard_normal(len(y))) * rms(x) * 0.02
    n = int(.014 * sr); c = signal.sosfilt(signal.butter(2, [900, 3200], "bandpass", fs=sr, output="sos"), r.standard_normal(n)) * np.exp(-np.arange(n) / (n / 4)); c = c / np.abs(c).max() * 0.12
    y[:n] += c; y[-n:] += 0.8 * c
    f = int(.003 * sr); y[-f:] *= np.linspace(1, 0, f)
    y = level(g.stereo(y), -13.6)[0]  # the band-limited voice sounds louder: the same loudness as the direct ones
    return y * min(1.0, 0.708 / np.abs(y).max())

def voices():
    (VO / "fx").mkdir(exist_ok=True)
    for i, k in enumerate(RADIO):
        x, sr = sf.read(VO / f"{k}.wav"); x = x.mean(axis=1) if x.ndim > 1 else x; y = radio(x, sr, 40 + i)
        sf.write(VO / "fx" / f"{k}.wav", y, sr, subtype="PCM_16"); print("vo  ", k, f"{len(x) / sr:.2f}s  {e4.lufs(g.stereo(x)):.1f} -> {e4.lufs(g.stereo(y)):.1f} LUFS")

if __name__ == "__main__":
    want = set(sys.argv[1:]); hit = lambda group, name: not want or group in want or name in want
    assert not want - {"vo", "sfx", "engines", "music", *SFX12, *MUSIC12}, f"unknown: {want}"
    if hit("vo", ""): voices()
    up = {}
    for name, fn in SFX12.items():
        if hit("sfx", name): y, up[name] = e4.run_sfx(name, fn); g.write(g.SFX_DIR / f"{name}.wav", y); print("sfx ", name.ljust(18), up[name]["durationSec"], "s  sync", up[name]["peakSec"], " rms", up[name]["rmsDb"])
    T = timeline()
    if hit("engines", "ep12_engines"):
        y = engines(T)
        if y is not None:
            g.write(g.SFX_DIR / "ep12_engines.wav", y); up["ep12_engines"] = {"file": "audio/sfx/ep12_engines.wav", **env_metrics(y), "peakSec": 0, "description": "Ep12, scene 'earlier' from its first frame: the Captain's, Classic Guy's and R15 Guy's engines, following the picture", "category": "engine", "episode": "ep12", "loop": False}
    if up: e4._write_manifest(g.SFX_DIR / "manifest.json", up)
    um = {}
    for name, fn in MUSIC12.items():
        if not hit("music", name): continue
        y, desc, info = fn(T); g.write(g.MUS_DIR / f"{name}.wav", y); um[name] = {"file": f"audio/music/{name}.wav", **env_metrics(y), "description": desc, "loudnessLufs": round(e4.lufs(y), 1), "episode": "ep12", **info}
        print("mus ", name.ljust(18), um[name]["durationSec"], "s ", um[name]["loudnessLufs"], "LUFS  peak", um[name]["peakDb"])
    if um: e4._write_manifest(g.MUS_DIR / "manifest.json", um)
    e4.main(["sync-src"])
