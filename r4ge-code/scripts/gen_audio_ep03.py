#!/usr/bin/env python3
"""The R4GE Code — Episode 03 audio pack ("Off-Roading 101: Start With the Bike You Own").

    python3 scripts/gen_audio_ep03.py               # everything in this file (never calls an API)
    python3 scripts/gen_audio_ep03.py sfx | music   # subsets
    python3 scripts/gen_audio_ep03.py cone_fall ep03_groove   # named items
    python3 scripts/gen_audio_ep03.py check         # listen-check by analysis (durations, RMS, peaks, loop seams, grid)
    python3 scripts/gen_audio_ep03.py fetch-tts     # ONLY step that calls Sarvam: missing cheer takes -> _src/tts/

Additive to gen_audio.py (Ep01) and gen_audio_ep02.py (Ep02): imports their DSP primitives and only
ever writes the NEW names in SFX3 / MUSIC3. Existing files are never touched; the manifests are
re-read, the Ep03 entries ("episode": "ep03") added/updated, and copied to src/audio/.

Everything is synthesised (oscillators, Karplus-Strong strings, filtered noise, synthetic reverb;
fixed seeds, deterministic) EXCEPT `group_cheer`, built from cached Sarvam TTS takes of the cast
(public/audio/sfx/_src/tts/cheer_*.wav + request sidecars) layered with synthesised claps.

A few small ideas are adapted from the MIT-licensed explainer-video audio code
(github.com/kaomei, core/audio/synth_audio.py + mix_master.py, (c) 2026 Crazy Mei): the "marker"
felt-tip stroke under `check_tick`, the soft sine "chime"/"radar ping" shapes behind
`confirm_chime` / `hazard_soft`, and the -9 dB voice-activity ducking + -14 LUFS / -1.5 dBTP
loudnorm master (scripts/master_mp4.sh). See docs/AUDIO.md §9.

Output: 48 kHz 16-bit stereo WAV; SFX peak -3 dBFS, music -1.5 dBFS (sample peak) - same as Ep01/02.
Music grid: 115 BPM (beat 0.521739 s, bar 2.086957 s = 62.61 frames @30 fps), D major.
"""
from __future__ import annotations

import base64
import json
import os
import shutil
import sys
import urllib.request
import zlib
from functools import lru_cache
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_audio as g  # noqa: E402
from gen_audio import (N, SR, T, bp, clap, env_metrics, expdec, finalize, hat, hp, hp_circular, lp,  # noqa: E402
                       metal_partials, noise, note_hz, onset_near, place, reson, reverb, reverb_circular, rng,
                       sat, saw, sine, smoothstep, stereo, stft_shape, _fft_eq, _gb_crash, _gb_kick, _gb_snare,
                       _gb_tom, _voice_dip)
import gen_audio_ep02 as e2  # noqa: E402
from gen_audio_ep02 import (_bird_chirp, _fit, _koel, _lead_trim, _load, clap_hi, loop_events, lp_circular,  # noqa: E402
                            mallet, raised_cos_edges, shaker, woodblock)

SFX_DIR = g.SFX_DIR
MUS_DIR = g.MUS_DIR
SRC_DIR = SFX_DIR / "_src"
TTS_DIR = SRC_DIR / "tts"
ROOT_PATH = g.ROOT
FPS = 30
EPISODE = "ep03"

BPM = 115.0
BEAT = 60.0 / BPM
BAR = 4 * BEAT
S16 = BEAT / 4


def mix(*parts):
    return g.mix(*parts)


def bpc(x, lo, hi, order=2):
    """Circular band-pass (FFT domain, Butterworth magnitude): keeps loops seamless."""
    return lp_circular(hp_circular(x, lo, order), hi, order)


def circ_noise(L, seed, color="pink"):
    """Noise that is exactly L-periodic (generated in the FFT domain of length L)."""
    return noise(L, seed, color)


def fade_end(y, ms=20.0):
    """Raised-cosine fade over the last `ms` of a one-shot buffer (no truncation clicks)."""
    y = np.array(y, dtype=np.float64, copy=True)
    n = min(N(ms / 1000), y.shape[-1])
    if n > 1:
        y[..., -n:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, n))
    return y


def tom(*a, **k):
    return fade_end(_gb_tom(*a, **k), 40)


def crash(*a, **k):
    return fade_end(_gb_crash(*a, **k), 120)


def mallet_f(*a, **k):
    return fade_end(mallet(*a, **k), 60)


def one_pole_lp(x, fc):
    a = np.exp(-2 * np.pi * fc / SR)
    return signal.lfilter([1 - a], [1, -a], x)


# ============================================================== GUITAR (Karplus-Strong + body)
# Steel-string acoustic guitar, played as light rhythmic strums and muted "chk" scratches.
#   * each string: Karplus-Strong at an internal rate where the period is an integer (exact pitch),
#     then resampled to 48 kHz; pick-position comb on the excitation, velocity-dependent brightness,
#     per-string T60, two slightly detuned "polarisations" for natural beating
#   * strum: strings hit low->high (down) or high->low (up) 5-14 ms apart, each with a tiny pick scrape
#   * body: a short resonant IR (air mode ~100 Hz, top plate ~200 Hz, higher plate modes) + direct sound
#   * palm-mute / scratch: same strings with T60 ~40-120 ms, heavy damping and a felt "chk" noise


def ks_string(f, dur, vel=1.0, t60=2.4, pick=0.17, damp=0.5, seed=0, detune=0.0):
    pe = SR / (f * (1 + detune))
    P = int(np.ceil(pe + damp))
    sr_i = (P - damp) * f * (1 + detune)  # internal rate: loop period (P buffer - damp loss-filter advance) = 1/f exactly
    n_i = int(dur * sr_i) + 2 * P
    r = rng(seed)
    exc = r.uniform(-1, 1, P)
    exc = exc - np.roll(exc, max(1, int(pick * P)))  # pluck position comb
    # brightness: softer picks are darker (one-pole low-pass applied circularly, 3 passes)
    a = np.exp(-2 * np.pi * (500 + 2600 * vel) / sr_i)
    for _ in range(2):
        exc = signal.lfilter([1 - a], [1, -a], np.concatenate([exc, exc]))[P:]
    exc /= np.abs(exc).max() + 1e-12
    gper = 10 ** (-3.0 / (t60 * f))  # per-period loss for the fundamental
    out = np.empty(n_i)
    cur = exc
    pos = 0
    while pos < n_i:
        k = min(P, n_i - pos)
        out[pos:pos + k] = cur[:k]
        cur = gper * ((1 - damp) * cur + damp * np.roll(cur, -1))
        pos += k
    # resample to SR (internal rate is slightly above SR)
    m = int(dur * SR)
    xi = np.arange(m) * (sr_i / SR)
    y = np.interp(xi, np.arange(n_i), out)
    return fade_end(y * vel, 30)


def _body_ir():
    t = T(0.09)
    ir = np.zeros(len(t))
    for f, tau, a in [(102, 0.045, 1.0), (196, 0.030, 0.8), (285, 0.020, 0.45), (410, 0.016, 0.45), (590, 0.011, 0.3),
                      (880, 0.008, 0.22), (1450, 0.005, 0.12), (2400, 0.003, 0.08)]:
        ir += a * np.sin(2 * np.pi * f * t) * np.exp(-t / tau)
    ir /= np.abs(np.fft.rfft(ir, 8192)).max()
    return ir


BODY_IR = _body_ir()

# open-position voicings, strings low E -> high E (None = not played); D-major family
GTR = {
    "Dadd9": [None, "A2", "D3", "A3", "D4", "E4"],
    "D": [None, "A2", "D3", "A3", "D4", "F#4"],
    "Asus4": [None, "A2", "E3", "A3", "D4", "E4"],
    "A": [None, "A2", "E3", "A3", "C#4", "E4"],
    "A7sus4": [None, "A2", "E3", "G3", "D4", "E4"],
    "Bm7": [None, "B2", "F#3", "A3", "D4", "F#4"],
    "Gmaj7": ["G2", "B2", "D3", "G3", "B3", "F#4"],
    "G6": ["G2", "B2", "D3", "G3", "B3", "E4"],
    "Em7": ["E2", "B2", "E3", "G3", "D4", "E4"],
    "D/F#": ["F#2", None, "D3", "A3", "D4", "F#4"],
}
BASS_ROOT = {"Dadd9": "D2", "D": "D2", "Asus4": "A1", "A": "A1", "A7sus4": "A1", "Bm7": "B1", "Gmaj7": "G1", "G6": "G1",
             "Em7": "E2", "D/F#": "F#1"}
PAD_V = {  # pad voicings (kept below ~700 Hz fundamentals)
    "Dadd9": ["D3", "A3", "E4", "F#4"], "D": ["D3", "A3", "D4", "F#4"], "Asus4": ["A2", "E3", "A3", "D4"],
    "A": ["A2", "E3", "A3", "C#4"], "A7sus4": ["A2", "E3", "G3", "D4"], "Bm7": ["B2", "F#3", "A3", "D4"],
    "Gmaj7": ["G2", "D3", "F#3", "B3"], "G6": ["G2", "D3", "E3", "B3"], "Em7": ["E3", "G3", "B3", "D4"],
    "D/F#": ["F#2", "D3", "A3", "D4"],
}


@lru_cache(maxsize=None)
def _strum_cached(chord, kind, var, vel_q, long=False):
    """Render one strum (mono, 1.6 s). kind: 'D' down, 'U' up, 'x' muted scratch, 'P' palm-muted down."""
    vel = vel_q / 10.0
    r = rng(zlib.crc32(f"{chord}|{kind}|{var}".encode()))
    strings = GTR[chord]
    idx = [i for i, s in enumerate(strings) if s is not None]
    if kind == "U":
        idx = idx[::-1][:4]  # up strums catch the top 3-4 strings
    elif kind in ("x", "P"):
        idx = idx if kind == "P" else idx[:]
    dur = (4.0 if long else 1.6) if kind in ("D", "U") else 0.35
    out = np.zeros(N(dur) + N(0.08))
    spacing = r.uniform(0.006, 0.010) * (1.25 - 0.4 * vel) * (0.8 if kind == "U" else 1.0)
    for j, si in enumerate(idx):
        f = note_hz(strings[si])
        sv = vel * r.uniform(0.75, 1.0) * (0.8 if kind == "U" else 1.0) * (0.85 + 0.03 * si)
        if kind in ("D", "U"):
            t60 = 3.2 - 0.35 * si
            y = ks_string(f, dur, sv, t60, r.uniform(0.12, 0.22), 0.40, seed=int(r.integers(1e9)))
            y += 0.45 * ks_string(f, dur, sv, t60 * 0.8, r.uniform(0.12, 0.22), 0.45, seed=int(r.integers(1e9)), detune=0.0009)
        else:  # muted: very short, dark
            t60 = 0.05 if kind == "x" else 0.14
            y = ks_string(f, dur, sv * 0.8, t60, 0.2, 0.5, seed=int(r.integers(1e9)))
        # pick scrape on each string
        sc = bp(noise(N(0.012), int(r.integers(1e9))), 1200, 4000) * expdec(N(0.012), 0.002) * 0.06 * sv
        y[: len(sc)] += sc
        place(out, y, j * spacing)
    if kind == "x":  # the "chk": felt-dampened strings slapped against the frets
        chk = bp(noise(N(0.05), int(r.integers(1e9))), 700, 3200) * expdec(N(0.05), 0.009) * 0.5 * vel
        chk += lp(noise(N(0.05), int(r.integers(1e9))), 300) * expdec(N(0.05), 0.012) * 0.6 * vel
        place(out, chk, 0.0)
    out = out + 0.75 * signal.fftconvolve(out, BODY_IR)[: len(out)]
    out = lp(out, 5500 if kind in ("D", "U") else 3500)
    return fade_end(out, 400 if long else 80)


def strum(chord, kind, vel=0.8, gate=None, var=0, long=False):
    """long=True: 4 s let-ring render (final chords); otherwise 1.6 s, normally gated by the next strum."""
    y = _strum_cached(chord, kind, var % 4, int(round(np.clip(vel, 0.1, 1.0) * 10)), long).copy()
    if gate is not None and gate < len(y) / SR:
        t = np.arange(len(y)) / SR
        y *= np.where(t < gate, 1.0, np.exp(-(t - gate) / 0.035))
        y = fade_end(y[: min(len(y), N(gate + 0.25))], 20)
    return y


def gtr_note(nm, dur=1.2, vel=0.8, seed=0, t60=1.8):
    """Single fingerpicked note (lead/riff), with body."""
    f = note_hz(nm)
    y = ks_string(f, dur, vel, t60, 0.2, 0.32, seed=seed) + 0.4 * ks_string(f, dur, vel, t60 * 0.8, 0.15, 0.35, seed=seed + 1, detune=0.0008)
    y = y + 0.6 * signal.fftconvolve(y, BODY_IR)[: len(y)]
    return fade_end(lp(y, 6000), 40)


# ============================================================== shared synths


def round_bass(f, dur, vel=1.0, tail=0.04):
    """Clean round bass: sine + soft 2nd/3rd harmonics, plucky envelope, no buzz."""
    tt = T(dur + tail)
    gate = np.where(tt < dur, 1.0, np.exp(-(tt - dur) / 0.012))
    env = np.minimum(1, tt / 0.004) * (0.7 + 0.3 * np.exp(-tt / 0.09)) * gate
    ph = 2 * np.pi * f * tt
    y = np.sin(ph) + 0.28 * np.sin(2 * ph + 0.3) * np.exp(-tt / 0.25) + 0.08 * np.sin(3 * ph)
    return fade_end(np.tanh(1.2 * y * env) * vel, 10)


def pad_chord(notes, dur, vel=0.5, seed=0, att=0.35, rel=0.5, cutoff=1300.0):
    """Soft electronic pad: detuned saws, low-passed, slow attack."""
    t = T(dur + rel)
    env = smoothstep(np.minimum(1, t / att)) * np.where(t < dur, 1.0, np.exp(-(t - dur) / (rel / 3)))
    y = np.zeros((2, len(t)))
    r = rng(seed)
    for k, nm in enumerate(notes):
        f = note_hz(nm)
        for d, pan in [(-0.0035, -0.6), (0.0035, 0.6), (0.0, 0.0)]:
            ph0 = r.uniform(0, 1)
            y += stereo(saw(np.full(len(t), f * (1 + d)), ph0) * (0.5 if d else 0.35), pan)
    y = lp(y, cutoff, 2)
    return fade_end(y * env * vel / len(notes), 30)


def blip(f, vel=0.5):
    """Soft electronic blip (sine + a little FM), for textures."""
    t = T(0.35)
    y = np.sin(2 * np.pi * f * t + 0.8 * np.exp(-t / 0.03) * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t / 0.08)
    return y * np.minimum(1, t / 0.002) * vel


def tamb(seed=0, vel=1.0):
    """Light tambourine jingle hit (above the voice band)."""
    t = T(0.22)
    jing = metal_partials(5200, [1, 1.32, 1.71, 2.13, 2.6], [0.06, 0.05, 0.04, 0.03, 0.025], [1, .8, .6, .5, .4], 0.22, seed)
    y = hp(jing * 0.5 + noise(len(t), seed + 1) * 0.6, 5000) * np.exp(-t / 0.05)
    return y * np.minimum(1, t / 0.001) * vel


def air_swell(d, seed, peak_frac=1.0):
    """Reverse-style airy noise swell that peaks at d (into a section). Subtle electronic texture."""
    t = T(d)
    env = (t / d) ** 3
    y = stft_shape(noise(len(t), seed, "pink"), lambda f, tt: np.exp(-0.5 * (np.log2(np.maximum(f, 1) / (2500 + 5000 * tt / d)) * 1.2) ** 2))
    y = hp(y, 3000) * env
    return fade_end(y, 15)


def kick_soft(seed=12001, vel=1.0):
    """Rounder, less aggressive kick than the Ep02 kit (longer body, less click)."""
    t = T(0.45)
    f = 50 + 80 * np.exp(-t / 0.035)
    y = sine(f) * expdec(t, 0.17)
    y += bp(noise(len(t), seed), 150, 450) * expdec(t, 0.01) * 0.2
    y = sat(y * 1.4, 1.4)
    c = hp(noise(N(0.003), seed + 1), 4000) * np.linspace(1, 0, N(0.003)) * 0.18
    y[: len(c)] += c
    return fade_end(y * np.minimum(1, t / 0.0006) * vel, 40)


def rim(seed=0, vel=1.0):
    t = T(0.08)
    y = sine(np.full(len(t), 1650.0)) * expdec(t, 0.008) + 0.6 * sine(np.full(len(t), 520.0)) * expdec(t, 0.012)
    y += hp(noise(len(t), seed), 2500) * expdec(t, 0.002) * 0.6
    return y * np.minimum(1, t / 0.0003) * vel


# ============================================================== MUSIC — ep03_groove

PROG = {
    "intro": ["Dadd9", "Asus4", "Bm7", "Gmaj7"],
    "A": ["Dadd9", "Asus4", "Bm7", "Gmaj7"],
    "A-sparse": ["Dadd9", "Asus4", "Bm7", "Gmaj7"],
    "B": ["Em7", "G6", "D/F#", "A7sus4"],
}
# strum patterns: 16th step -> kind ('D' down, 'U' up, 'x' muted scratch), velocity
STRUM_FULL = [(0, "D", 0.85), (3, "U", 0.5), (4, "x", 0.55), (6, "D", 0.6), (7, "U", 0.45), (10, "D", 0.75), (12, "x", 0.55),
              (14, "D", 0.55), (15, "U", 0.45)]
STRUM_B = [(0, "D", 0.8), (3, "U", 0.45), (6, "D", 0.6), (7, "U", 0.4), (10, "D", 0.7), (11, "U", 0.4), (12, "x", 0.45),
           (14, "D", 0.55)]
STRUM_SPARSE = [(0, "D", 0.6), (6, "U", 0.3), (10, "D", 0.5), (12, "x", 0.35), (14, "U", 0.28)]
STRUM_INTRO = [(0, "D", 0.7), (6, "D", 0.45), (10, "D", 0.55), (12, "x", 0.4), (14, "U", 0.35)]
# little fingerpicked guitar answer phrase (A sections, bars 2 and 6 of each 8), 16th step over 2 bars
RIFF = [[(8, "A4", 0.7), (10, "B4", 0.6), (11, "D5", 0.75), (14, "E5", 0.7), (18, "F#5", 0.8), (22, "E5", 0.6), (24, "D5", 0.7), (27, "B4", 0.6)],
        [(8, "A4", 0.7), (10, "B4", 0.6), (11, "D5", 0.75), (14, "E5", 0.7), (18, "A5", 0.75), (20, "F#5", 0.6), (22, "E5", 0.65), (26, "D5", 0.75)]]
GROOVE_PLAN = ["intro", "A", "A-sparse", "B", "A-sparse", "A", "A-sparse", "B", "A"]  # 9 x 8 bars


def _render_band(bars_spec, total, db, seed, kick_list, swing=0.0, final_hit=None):
    """Shared arranger for groove / build. bars_spec: list of dicts per bar:
    {chord, sect, strum, drums, bass, pad, riff, fill, blips, intensity}."""
    n = N(total)
    drums = np.zeros((2, n))
    perc = np.zeros((2, n))
    gtr = np.zeros((2, n))
    lead = np.zeros((2, n))
    bass = np.zeros(n)
    pad = np.zeros((2, n))
    tex = np.zeros((2, n))
    r = rng(seed)

    def at(b, step):
        return db + b * BAR + step * S16 + (swing if step % 2 else 0.0)

    def K(tt, v=1.0):
        place(drums, kick_soft(seed + 1, v), tt)
        kick_list.append(tt)

    def SN(tt, v=1.0, clapv=0.55):
        place(drums, stereo(_gb_snare(seed + 2, v * 0.8), 0.0), tt)
        if clapv:
            place(drums, stereo(clap_hi(seed + 3, v * clapv), 0.15), tt + 0.006)

    H = hat(False, seed + 4)
    HO = hat(True, seed + 5)
    nb = len(bars_spec)
    for b, sp in enumerate(bars_spec):
        ch = sp["chord"]
        nxt = bars_spec[b + 1]["chord"] if b + 1 < nb else sp.get("next", "Dadd9")
        dr = sp["drums"]
        # ---------------- drums
        if dr in ("full", "half", "light", "pulse", "build"):
            if dr == "full":
                kp = [(0, 1.0), (7, 0.7), (10, 0.85)] if b % 2 == 0 else [(0, 1.0), (8, 0.75), (10, 0.8), (15, 0.5)]
            elif dr == "half":
                kp = [(0, 0.9), (10, 0.7)]
            elif dr == "light":
                kp = [(0, 0.75), (8, 0.55)]
            elif dr == "pulse":
                kp = [(0, 0.7)]
            else:  # build: 4-on-the-floor-ish soft pulse
                kp = [(0, 0.85), (4, 0.6), (8, 0.75), (12, 0.6)]
            for s, v in kp:
                K(at(b, s), v * sp.get("kv", 1.0))
            if dr in ("full", "build"):
                for s in (4, 12):
                    SN(at(b, s), 0.85 * sp.get("sv", 1.0))
                if b % 2 == 1:
                    place(drums, stereo(_gb_snare(seed + 6, 0.15), 0.0), at(b, 7))
            elif dr == "half":
                for s in (4, 12):
                    place(drums, stereo(rim(seed + 7 + s, 0.55), -0.1), at(b, s))
                    place(drums, stereo(clap_hi(seed + 8, 0.25), 0.2), at(b, s) + 0.004)
            elif dr == "light":
                for s in (4, 12):
                    place(drums, stereo(rim(seed + 9 + s, 0.4), -0.1), at(b, s))
            # hats
            if dr in ("full", "build"):
                for s in range(0, 16, 2):
                    if b % 4 == 3 and s == 14 and dr == "full":
                        place(drums, stereo(HO, -0.25), at(b, s), 0.13)
                        continue
                    place(drums, stereo(H, 0.3), at(b, s), 0.13 * (0.9 if s % 4 == 0 else 0.6) * r.uniform(0.9, 1.08))
            elif dr == "half":
                for s in (2, 6, 10, 14):
                    place(drums, stereo(H, 0.3), at(b, s), 0.09 * r.uniform(0.9, 1.08))
        # shaker (all but the hit bar), tambourine on the backbeat in full sections
        shv = {"full": 1.0, "build": 0.9, "half": 0.7, "light": 0.6, "pulse": 0.6, "none": 0.5}.get(dr, 0.6) * sp.get("shk", 1.0)
        if shv > 0 and sp.get("shaker", True):
            step = 1 if dr in ("full", "build") else 2
            for s in range(0, 16, step):
                v = [0.35, 0.5, 0.9, 0.5][s % 4] * r.uniform(0.85, 1.1) * shv
                place(perc, stereo(shaker(seed + 20 + (b * 16 + s) % 41, v), -0.4), at(b, s), 0.1)
        if dr == "full" and sp.get("tamb", True):
            for s in (4, 12):
                place(perc, stereo(tamb(seed + 70 + s, 0.55), 0.45), at(b, s), 0.35)
        # phrase-end fill (gentle: snare ghosts + woodblock-free, no drop)
        if sp.get("fill"):
            for s, v in [(12, 0.3), (13, 0.4), (14, 0.5), (15, 0.6)]:
                place(drums, stereo(_gb_snare(seed + 80 + s, v * 0.7), 0.0), at(b, s))
            place(tex, air_swell(4 * S16, seed + 90 + b) * 0.25, at(b, 12))
        # ---------------- guitar
        pat = sp["strum"]
        if pat:
            hits = [(s, k, v) for s, k, v in pat]
            for j, (s, k, v) in enumerate(hits):
                nxt_s = hits[j + 1][0] if j + 1 < len(hits) else 16
                gate = (nxt_s - s) * S16 + 0.01
                if k in ("D", "U") and nxt_s == 16 and sp.get("ring_last"):
                    gate = None
                cc = ch if s < 14 or sp.get("hold_chord", True) else nxt
                y = strum(cc, k, v * sp.get("gv", 1.0) * r.uniform(0.92, 1.05), gate, var=b + s)
                tt = at(b, s) + r.uniform(-0.003, 0.004)
                place(gtr, stereo(y, 0.32), tt)
                place(gtr, stereo(y * 0.35, -0.45), tt + 0.013)  # small Haas double for width
        if sp.get("riff") is not None:
            for st, nm, v in RIFF[sp["riff"]]:
                place(lead, stereo(gtr_note(nm, 0.9, v * 0.8, seed=seed + 300 + st), -0.25), at(b, 0) + st * S16)
        # ---------------- bass
        bp_ = sp["bass"]
        root = note_hz(BASS_ROOT[ch])
        nroot = note_hz(BASS_ROOT[nxt])
        if bp_ == "full":
            pat_b = [(0, 3, 0), (3, 3, 0), (6, 2, 7), (8, 3, 0), (11, 3, 0), (14, 2, None)]
        elif bp_ == "half":
            pat_b = [(0, 10, 0), (10, 4, 0), (14, 2, None)]
        elif bp_ == "long":
            pat_b = [(0, 15, 0)]
        elif bp_ == "pulse":
            pat_b = [(0, 3, 0), (4, 3, 0), (8, 3, 0), (12, 3, 0)]
        else:
            pat_b = []
        for s, ln, semi in pat_b:
            if semi is None:  # approach note: a step below / above the next root
                f = nroot * 2 ** (-2 / 12) if nroot >= root else nroot * 2 ** (2 / 12)
            else:
                f = root * 2 ** (semi / 12)
            while f > 160:
                f /= 2
            place(bass, round_bass(f, ln * S16 - 0.02, 1.0 if s in (0, 8) else 0.8), at(b, s))
        # ---------------- pad (electronic texture)
        if sp.get("pad", 0) > 0:
            place(pad, pad_chord(PAD_V[ch], BAR, sp["pad"], seed=seed + 400 + b, cutoff=sp.get("pad_cut", 1300)), at(b, 0))
        if sp.get("blips"):
            for st, nm in [(2, "F#5"), (5, "A5"), (10, "E5"), (13, "D5")]:
                for e in range(3):  # dotted-8th echo, decaying, ping-pong
                    place(tex, stereo(lp(blip(note_hz(nm), 0.22 * 0.5 ** e), 4500), 0.5 if e % 2 == 0 else -0.5), at(b, st) + e * 3 * S16)
    # ---- the final hit (optional)
    if final_hit is not None:
        th, chord = final_hit
        K(th, 1.0)
        SN(th, 0.6, clapv=0.4)
        place(drums, stereo(crash(2.4, 0.7, seed + 500), 0.2), th, 0.25)
        place(bass, round_bass(note_hz("D2"), 1.6, 1.0, tail=0.6), th)
        y = strum(chord, "D", 0.9, None, var=1, long=True)
        place(gtr, stereo(y, 0.3), th)
        place(gtr, stereo(y * 0.35, -0.45), th + 0.013)
        place(pad, pad_chord(PAD_V["D"], 1.6, 0.5, seed=seed + 501, att=0.02, rel=1.0), th)
        for k, nm in enumerate(["D6", "F#6", "A6"]):
            place(lead, stereo(mallet_f(note_hz(nm), 1.4, 0.4, tau=0.5), -0.3 + 0.3 * k), th + k * 0.05)
    return dict(drums=drums, perc=perc, gtr=gtr, lead=lead, bass=bass, pad=pad, tex=tex)


def _mixdown(st, kick_list, total, fade_tail=0.5, dip_tonal=6.0, dip_drums=4.0, gtr_gain=0.62, lead_gain=0.35,
             bass_gain=0.62, pad_gain=0.5, tex_gain=0.5):
    n = N(total)
    duck = np.ones(n)
    for kt in kick_list:
        i, L = N(kt), N(0.16)
        seg = 1 - 0.25 * np.exp(-np.arange(L) / SR / 0.05)
        duck[i:i + L] = np.minimum(duck[i:i + L], seg[: len(duck[i:i + L])])
    bass = lp(st["bass"], 600) * duck
    pad = hp(st["pad"], 150) * duck
    gtr = hp(st["gtr"], 110)
    gtr = reverb(gtr, rt=1.1, wet=0.12, seed=12101, tail=False)
    lead = reverb(st["lead"], rt=1.4, wet=0.2, seed=12102, tail=False)
    tonal = _fft_eq(stereo(bass) * bass_gain + gtr * gtr_gain + lead * lead_gain + pad * pad_gain, _voice_dip(dip_tonal))
    drums = reverb(st["drums"], rt=0.7, wet=0.07, seed=12103, tail=False)
    perc = reverb(st["perc"], rt=0.9, wet=0.14, seed=12104, tail=False)
    drm = _fft_eq(drums + perc, _voice_dip(dip_drums))
    tex = reverb(st["tex"], rt=1.8, wet=0.35, seed=12105, tail=False) * tex_gain
    out = drm + reverb(tonal, rt=1.2, wet=0.1, seed=12106, tail=False) + tex
    if fade_tail:
        fade = np.ones(n)
        fs = N(total - fade_tail)
        fade[fs:] = np.linspace(1, 0, n - fs) ** 2
        out = out * fade
    out = out / np.abs(out).max()
    return np.tanh(1.4 * out) / np.tanh(1.4)


def music_ep03_groove():
    """Ep03 bed: upbeat adventure-inspired instrumental hip-hop, 115 BPM, D major. 2-beat pickup, 72 bars, button hit on bar 73."""
    db = 2 * BEAT
    bars = 8 * len(GROOVE_PLAN)
    t_hit = db + bars * BAR
    total = t_hit + 2.6
    spec = []
    for si, sect in enumerate(GROOVE_PLAN):
        for k in range(8):
            b = si * 8 + k
            ch = PROG[sect][k % 4]
            d = {"chord": ch, "sect": sect, "fill": k == 7, "pad": 0.0, "riff": None, "blips": False}
            if sect == "intro":
                d.update(strum=STRUM_INTRO, drums="pulse" if k < 4 else "half", bass="long" if k < 4 else "half",
                         pad=0.45, shk=0.8, gv=0.95)
                if k < 2:
                    d["shaker"] = k == 1
            elif sect == "A":
                d.update(strum=STRUM_FULL, drums="full", bass="full", pad=0.4, riff=(0 if k == 1 else 1) if k in (1, 5) else None)
            elif sect == "A-sparse":
                d.update(strum=STRUM_SPARSE, drums="half", bass="half", pad=0.6, gv=0.85, kv=0.9)
            else:  # B
                d.update(strum=STRUM_B, drums="full", bass="full", pad=0.45, blips=k in (2, 6), tamb=False)
            spec.append(d)
    spec[-1]["fill"] = True
    kick_list = []
    # 2-beat pickup: snare ghosts + an up-strum + bass slide (all before the bar-1 downbeat)
    st = _render_band(spec, total, db, 12000, kick_list, swing=0.012, final_hit=(t_hit, "Dadd9"))
    for s, v in [(4, 0.25), (5, 0.3), (6, 0.4), (7, 0.5)]:
        place(st["drums"], stereo(_gb_snare(12010 + s, v * 0.7), 0.0), s * S16)
    place(st["gtr"], stereo(strum("Gmaj7", "U", 0.4, 0.25), 0.32), 6 * S16)
    place(st["gtr"], stereo(strum("A7sus4", "D", 0.5, 0.2), 0.32), 0.0)
    place(st["tex"], air_swell(db, 12020) * 0.3, 0.0)
    out = _mixdown(st, kick_list, total)
    r3 = lambda x: round(x, 4)
    sections = []
    for si, sect in enumerate(GROOVE_PLAN):
        b1 = si * 8 + 1
        t0 = db + (b1 - 1) * BAR
        sections.append({"name": sect, "bar": b1, "bars": f"{b1}-{b1 + 7}", "startSec": r3(t0), "startFrame": round(t0 * FPS, 2)})
    sections.append({"name": "button hit (Dadd9) + ring-out", "bar": bars + 1, "startSec": r3(t_hit), "startFrame": round(t_hit * FPS, 2)})
    info = {"bpm": BPM, "beatSec": round(BEAT, 6), "barSec": round(BAR, 6), "beatFrames": round(BEAT * FPS, 4), "barFrames": round(BAR * FPS, 4),
            "key": "D major (A: Dadd9 Asus4 Bm7 Gmaj7 / B: Em7 G6 D/F# A7sus4, 1 bar each)",
            "firstHitSec": 0.0, "downbeatSec": r3(db), "downbeatFrame": round(db * FPS, 2),
            "hitSec": r3(t_hit), "hitFrame": round(t_hit * FPS, 2), "bars": bars, "swingSec": 0.012, "sections": sections,
            "voiceBand": "1-4 kHz kept clear: tonal bus -6 dB bell @2 kHz, drums/perc -4 dB, bass LP 600 Hz, pad LP 1.3 kHz, claps HP 2.5 kHz, shaker > 5.5 kHz, tambourine > 5 kHz",
            "notes": "Steady under dialogue: no drops, no builds. Bar k starts at downbeatSec + (k-1)*barSec. Sections every 8 bars; gentle phrase-end fills (snare ghosts + tiny air swell) on bars 8,16,...,72. 'A-sparse' (bars 17-24, 33-40, 49-56) = rim + soft clap, half-time bass, 4 strums/bar, no riff: the dense-teaching zones."}
    return out, "Original upbeat adventure-inspired instrumental hip-hop bed for Ep03, 115 BPM, D major: round kick + soft snare/clap, shaker, tambourine, clean round bass, light rhythmic steel-string guitar (Karplus-Strong + body; strums, muted chks, fingerpicked answer phrases), soft synth pad, echo blips; 2-beat pickup, 72 bars, button hit on bar 73", info


def music_ep03_build():
    """Gentle 8-bar uplifting build on the groove grid (first-trail ride). Replaces 8 groove bars; next downbeat at 8 bars."""
    db = 0.0
    chords = ["Bm7", "G6", "D/F#", "Asus4", "Bm7", "Gmaj7", "Em7", "A7sus4"]
    total = 8 * BAR + 1.2
    spec = []
    for k, ch in enumerate(chords):
        x = k / 7
        d = {"chord": ch, "sect": "build", "fill": k == 7, "riff": None, "blips": k in (4, 6), "pad": 0.3 + 0.35 * x,
             "pad_cut": 700 + 2200 * x, "gv": 0.75 + 0.3 * x}
        if k < 2:
            d.update(strum=STRUM_SPARSE, drums="pulse", bass="long", shk=0.6)
        elif k < 4:
            d.update(strum=STRUM_INTRO, drums="half", bass="half")
        elif k < 6:
            d.update(strum=STRUM_B, drums="full", bass="full", tamb=False, sv=0.8)
        else:
            d.update(strum=STRUM_FULL, drums="build", bass="pulse", sv=0.9)
        spec.append(d)
    spec[-1]["next"] = "Dadd9"
    kick_list = []
    st = _render_band(spec, total, db, 13000, kick_list, swing=0.012)
    # rising textures: airy swell over the last 2 bars ending on the next downbeat + gentle tom pulse in bar 8
    t_end = 8 * BAR
    place(st["tex"], air_swell(2 * BAR, 13050) * 0.9, t_end - 2 * BAR)
    for s, nm, v in [(8, "D3", 0.35), (10, "B2", 0.4), (12, "A2", 0.45), (14, "F#2", 0.5)]:
        place(st["drums"], stereo(tom(note_hz(nm), 13060 + s, v), -0.2 + 0.03 * s), 7 * BAR + s * S16)
    # rising guitar lead line over bars 5-8
    for k, (bar_i, st_, nm) in enumerate([(4, 0, "F#4"), (4, 6, "A4"), (4, 10, "B4"), (5, 0, "D5"), (5, 6, "B4"), (5, 10, "D5"),
                                         (6, 0, "E5"), (6, 6, "G5"), (6, 10, "F#5"), (7, 0, "E5"), (7, 6, "A5"), (7, 12, "C#6")]):
        place(st["lead"], stereo(gtr_note(nm, 1.0, 0.55 + 0.03 * k, seed=13100 + k), -0.25), bar_i * BAR + st_ * S16)
    out = _mixdown(st, kick_list, total, fade_tail=1.0, lead_gain=0.4)
    info = {"bpm": BPM, "beatSec": round(BEAT, 6), "barSec": round(BAR, 6), "barFrames": round(BAR * FPS, 4),
            "key": "D major (Bm7 G6 D/F# Asus4 | Bm7 Gmaj7 Em7 A7sus4 -> next downbeat)",
            "downbeatSec": 0.0, "downbeatFrame": 0.0, "bars": 8,
            "nextDownbeatSec": round(t_end, 4), "nextDownbeatFrame": round(t_end * FPS, 2),
            "sections": [{"name": "sparse (pulse, long bass)", "bar": 1, "startSec": 0.0, "startFrame": 0.0},
                         {"name": "half-time", "bar": 3, "startSec": round(2 * BAR, 4), "startFrame": round(2 * BAR * FPS, 2)},
                         {"name": "full + rising lead", "bar": 5, "startSec": round(4 * BAR, 4), "startFrame": round(4 * BAR * FPS, 2)},
                         {"name": "pulse build + air swell + soft toms", "bar": 7, "startSec": round(6 * BAR, 4), "startFrame": round(6 * BAR * FPS, 2)},
                         {"name": "NEXT DOWNBEAT (start ep03_resolve or groove bar here)", "bar": 9, "startSec": round(t_end, 4), "startFrame": round(t_end * FPS, 2)}],
            "notes": "Starts on a downbeat (no pickup). Plays INSTEAD of 8 groove bars (it has its own drums). The pad filter opens and the strums thicken over 8 bars; it ends on A7sus4 into the next downbeat at nextDownbeatSec (tail after that is ring-out, fade it within ~6 frames when the next cue starts)."}
    return out, "Gentle 8-bar uplifting build for the first-trail ride (115 BPM, D major, same kit and guitar as ep03_groove): sparse -> full, opening pad, rising fingerpicked lead, soft tom pulse + air swell into the next downbeat", info


def music_ep03_resolve():
    """Warm uplifting ending: Gmaj7 | A7sus4 A | RESOLVE Dadd9 + ring-out (same key/tempo as the groove)."""
    t_res = 2 * BAR
    total = t_res + 3.9
    n = N(total)
    gtr = np.zeros((2, n))
    lead = np.zeros((2, n))
    drums = np.zeros((2, n))
    perc = np.zeros((2, n))
    bass = np.zeros(n)
    pad = np.zeros((2, n))
    tex = np.zeros((2, n))
    seq = [(0, "Gmaj7", "D", 0.75, 6), (6, "Gmaj7", "D", 0.5, 4), (10, "Gmaj7", "D", 0.6, 4), (14, "Gmaj7", "U", 0.4, 2),
           (16, "A7sus4", "D", 0.75, 6), (22, "A7sus4", "D", 0.5, 2), (24, "A", "D", 0.7, 4), (28, "A", "D", 0.55, 2), (30, "A", "U", 0.45, 2)]
    for st_, ch, k, v, ln in seq:
        y = strum(ch, k, v, ln * S16 + 0.01, var=st_)
        place(gtr, stereo(y, 0.32), st_ * S16)
        place(gtr, stereo(y * 0.35, -0.45), st_ * S16 + 0.013)
    y = strum("Dadd9", "D", 0.95, None, var=2, long=True)
    place(gtr, stereo(y, 0.3), t_res)
    place(gtr, stereo(y * 0.4, -0.45), t_res + 0.013)
    # melody: fingerpicked guitar, lands on D5 at the resolve
    mel = [(2, "D5"), (4, "E5"), (6, "F#5"), (10, "E5"), (12, "D5"), (14, "B4"), (18, "C#5"), (20, "E5"), (22, "A5"), (26, "G5"), (28, "F#5"), (30, "E5")]
    for k, (st_, nm) in enumerate(mel):
        place(lead, stereo(gtr_note(nm, 1.0, 0.6, seed=14100 + k), -0.2), st_ * S16)
    place(lead, stereo(gtr_note("D5", 3.0, 0.75, seed=14150, t60=2.6), -0.2), t_res)
    for k, nm in enumerate(["D6", "F#6", "A6", "D7"]):
        place(lead, stereo(mallet_f(note_hz(nm), 1.6, 0.35, tau=0.55), -0.4 + 0.25 * k), t_res + 0.02 + k * 0.06)
    for nm, st_, ln in [("G1", 0, 6), ("G1", 6, 4), ("G1", 10, 6), ("A1", 16, 8), ("A1", 24, 6), ("C#2", 30, 2)]:
        place(bass, round_bass(note_hz(nm), ln * S16 - 0.02, 0.9), st_ * S16)
    place(bass, round_bass(note_hz("D2"), 2.6, 1.0, tail=0.8), t_res)
    place(pad, pad_chord(PAD_V["Gmaj7"], BAR, 0.4, seed=14200), 0.0)
    place(pad, pad_chord(PAD_V["A7sus4"], BAR / 2, 0.4, seed=14201), BAR)
    place(pad, pad_chord(PAD_V["A"], BAR / 2, 0.45, seed=14202, att=0.1), BAR + BAR / 2)
    place(pad, pad_chord(PAD_V["D"] + ["E4"], 2.6, 0.55, seed=14203, att=0.03, rel=1.2, cutoff=1800), t_res)
    for bb in range(2):
        place(drums, stereo(kick_soft(14300, 0.8)), bb * BAR)
        place(drums, stereo(kick_soft(14301, 0.6)), bb * BAR + 10 * S16)
        for s in (4, 12):
            place(drums, stereo(clap_hi(14302 + bb * 2 + s, 0.5), 0.1), bb * BAR + s * S16)
            place(perc, stereo(tamb(14310 + s, 0.45), 0.45), bb * BAR + s * S16, 0.35)
        for s in range(16):
            place(perc, stereo(shaker(14320 + s, [0.35, 0.5, 0.9, 0.5][s % 4]), -0.35), bb * BAR + s * S16, 0.1)
    for s, v in [(12, 0.3), (13, 0.4), (14, 0.5), (15, 0.6)]:
        place(drums, stereo(_gb_snare(14330 + s, v * 0.7), 0.0), BAR + s * S16)
    place(tex, air_swell(BAR / 2, 14340) * 0.5, BAR + BAR / 2)
    place(drums, stereo(kick_soft(14350, 1.0)), t_res)
    place(drums, stereo(crash(3.0, 0.9, 14351), 0.2), t_res, 0.25)
    st = dict(drums=drums, perc=perc, gtr=gtr, lead=lead, bass=bass, pad=pad, tex=tex)
    out = _mixdown(st, [0.0, BAR, t_res], total, fade_tail=1.6, dip_tonal=5.0, dip_drums=3.0, lead_gain=0.45)
    info = {"bpm": BPM, "beatSec": round(BEAT, 6), "barSec": round(BAR, 6), "barFrames": round(BAR * FPS, 4),
            "key": "D major (Gmaj7 | A7sus4 A | Dadd9)",
            "hits": [{"name": "bar 1 (Gmaj7)", "sec": 0.0, "frame": 0.0}, {"name": "bar 2 (A7sus4 -> A on beat 3)", "sec": round(BAR, 4), "frame": round(BAR * FPS, 2)},
                     {"name": "RESOLVE hit (Dadd9: kick, crash, full strum, bass, bells)", "sec": round(t_res, 4), "frame": round(t_res * FPS, 2)}],
            "resolveSec": round(t_res, 4), "resolveFrame": round(t_res * FPS, 2),
            "notes": "Starts on a downbeat (no pickup); same tempo/key as ep03_groove and ep03_build, so it can follow either on a bar line. Fingerpicked melody lands on D5 with the hit; ring-out faded by the end."}
    return out, "Warm uplifting ending for Ep03 (115 BPM, D major): guitar strums + fingerpicked melody, Gmaj7 -> A7sus4/A -> RESOLVE Dadd9 (kick, soft crash, bells) with ring-out", info


MUSIC3 = {"ep03_groove": music_ep03_groove, "ep03_resolve": music_ep03_resolve, "ep03_build": music_ep03_build}


# ============================================================== SFX — foley


def _rubber_body(f0, dur, seed, q=5.0, drop=0.0):
    """Hollow soft-rubber cone body: a few damped low-mid modes, optional pitch sag."""
    t = T(dur)
    y = np.zeros(len(t))
    for ratio, tau, a in [(1.0, 0.05, 1.0), (1.58, 0.03, 0.55), (2.31, 0.018, 0.35), (3.4, 0.01, 0.2)]:
        f = f0 * ratio * (1 - drop * (1 - np.exp(-t / 0.06)))
        y += a * sine(f) * np.exp(-t / tau)
    y += lp(noise(len(t), seed), 900) * np.exp(-t / 0.006) * 0.5
    return fade_end(y * np.minimum(1, t / 0.0025), 15)


def _scuff(dur, seed, lo=900, hi=4500):
    t = T(dur)
    return bp(noise(len(t), seed, "pink"), lo, hi) * np.sin(np.pi * t / dur) ** 1.5


def sfx_cone_place():
    y = np.zeros(N(0.6))
    place(y, _scuff(0.05, 15001, 1200, 5000) * 0.07, 0.0)  # base kisses the concrete
    place(y, _rubber_body(240, 0.35, 15002), 0.03)  # main soft thud (sync)
    place(y, _rubber_body(300, 0.15, 15003) * 0.22, 0.095)  # rim settles
    place(y, _scuff(0.06, 15004, 1500, 6000) * 0.035, 0.1)
    y = lp(y, 5000)
    y = reverb(stereo(y, 0.0), rt=0.35, wet=0.08, seed=15005)
    return y, 0.03, "Soft rubber training cone set down on concrete: tiny base scuff, soft hollow thud (sync), small rim settle at +65 ms", "foley"


def sfx_cone_fall():
    """Cone nudged at walking pace -> tips -> lands on its side (bwomp) -> small rubbery bounce -> rocks to rest."""
    y = np.zeros(N(1.3))
    place(y, _rubber_body(210, 0.18, 15101) * 0.35, 0.0)  # tyre nudges the cone
    place(y, _scuff(0.22, 15102, 700, 3500) * 0.05, 0.03)  # base scrapes as it tips
    land = 0.34
    place(y, _rubber_body(190, 0.45, 15103, drop=0.12), land)  # comedic hollow 'bwomp' with a slight sag
    place(y, _rubber_body(250, 0.22, 15104, drop=0.08) * 0.38, land + 0.21)  # bounce
    place(y, _rubber_body(280, 0.12, 15105) * 0.14, land + 0.36)  # tiny second bounce
    for k, tt in enumerate([0.68, 0.8, 0.9, 0.98]):  # rocks/rolls to rest
        place(y, _rubber_body(320, 0.07, 15110 + k) * (0.1 - 0.02 * k), land + tt - 0.3)
    y = lp(y, 4500)
    pan = np.interp(np.arange(len(y)) / SR, [0, land, 1.3], [-0.1, 0.1, 0.25])
    y = reverb(stereo(y, pan), rt=0.4, wet=0.09, seed=15120)
    return y, land, "Soft rubber cone knocked over at walking pace: nudge (0.00 s), tip-scrape, hollow 'bwomp' landing at 0.34 s (sync), small bounce +0.21 s, tiny bounce +0.36 s, rocks to rest. Comic but soft", "foley"


def _crunch_events(L, dens, seed, f_lo, f_hi, amp, dur_ms=(3, 12), pan_spread=0.6, rate_env=None):
    """Granular stone/soil clicks placed with wrap-around (seamless). dens = events per second."""
    r = rng(seed)
    Ls = L / SR
    k = int(dens * Ls)
    out = np.zeros((2, L))
    for i in range(k):
        tt = r.uniform(0, Ls)
        if rate_env is not None and r.uniform() > rate_env(tt):
            continue
        d = r.uniform(*dur_ms) / 1000
        tg = T(d)
        f = r.uniform(f_lo, f_hi)
        exc = noise(len(tg), seed + 10 + i) * np.exp(-tg / (d / 4))
        gr = reson(exc, f, r.uniform(3, 9)) + 0.4 * exc
        place(out, stereo(gr * amp * r.uniform(0.2, 1.0) ** 2, r.uniform(-pan_spread, pan_spread)), tt, wrap=True)
    return out


def sfx_gravel_roll_loop():
    Ls = 6.0
    L = N(Ls)
    t = np.arange(L) / SR
    wheel = lambda tt: 0.65 + 0.35 * np.sin(2 * np.pi * tt / 1.5) ** 2  # ~walking-pace wheel rhythm (4 cycles/loop)
    clicks = _crunch_events(L, 650, 15201, 1800, 6500, 0.5, (2, 8), rate_env=wheel)
    stones = _crunch_events(L, 120, 15401, 600, 1800, 0.6, (6, 18), rate_env=wheel)
    rumble = lp_circular(circ_noise(L, 15601, "brown"), 180, 2) * 0.5 * (0.85 + 0.15 * np.sin(2 * np.pi * t / 1.5))
    hiss = bpc(circ_noise(L, 15602, "pink"), 500, 3000) * 0.05 * wheel(t)
    out = clicks + stones + stereo(rumble + hiss, 0.0)
    out = reverb_circular(out, rt=0.35, wet=0.1, seed=15603)
    out = hp_circular(out, 40)
    return out, 0.0, "6 s seamless loop: tyres rolling slowly over light gravel (stone clicks + crunch with a 1.5 s wheel rhythm, low tyre rumble)", "foley", True


def sfx_dirt_roll_loop():
    Ls = 6.0
    L = N(Ls)
    t = np.arange(L) / SR
    wheel = lambda tt: 0.7 + 0.3 * np.sin(2 * np.pi * tt / 1.5 + 0.7) ** 2
    crumbs = _crunch_events(L, 380, 15701, 700, 2600, 0.35, (5, 16), rate_env=wheel)
    grit = _crunch_events(L, 260, 15901, 2500, 5500, 0.15, (2, 6), rate_env=wheel)
    rumble = lp_circular(circ_noise(L, 16101, "brown"), 220, 2) * 0.65 * (0.85 + 0.15 * np.sin(2 * np.pi * t / 1.5 + 0.7))
    dust = bpc(circ_noise(L, 16102, "pink"), 300, 2200) * 0.09 * wheel(t)
    out = crumbs + grit + stereo(rumble + dust, 0.0)
    out = lp_circular(out, 6000)
    out = reverb_circular(out, rt=0.3, wet=0.08, seed=16103)
    out = hp_circular(out, 40)
    return out, 0.0, "6 s seamless loop: tyres rolling slowly on dry packed dirt (soft crumble, fine grit, dusty hush, low rumble; duller than gravel)", "foley", True


def _step(seed, vel=1.0):
    """Boot on dry soil: heel thud + gritty crunch + a few scattered grains."""
    y = np.zeros(N(0.35))
    t = T(0.35)
    thud = sine(70 + 60 * np.exp(-t / 0.015)) * np.exp(-t / 0.04)
    thud += lp(noise(len(t), seed), 400) * np.exp(-t / 0.012) * 0.6
    y += thud * 0.9
    tc = T(0.12)
    cr = bp(noise(len(tc), seed + 1), 900, 5000) * np.exp(-tc / 0.03) * (0.4 + 0.6 * rng(seed).uniform(0, 1, len(tc)) ** 6)
    place(y, cr * 0.8, 0.012)  # toe roll crunch just after the heel
    place(y, cr[::-1][: N(0.05)] * 0.15, 0.1)
    return y * vel


def sfx_boots_dry_ground():
    times = [0.0, 0.56, 1.1]
    y = np.zeros((2, N(1.6)))
    for k, tt in enumerate(times):
        place(y, stereo(_step(16201 + 10 * k, [1.0, 0.8, 0.9][k]), [-0.15, 0.15, -0.1][k]), tt)
    y = _crunch_events(N(1.6), 0, 1, 1, 2, 0) + y
    y = reverb(y, rt=0.4, wet=0.08, seed=16240)
    return y, 0.0, "Three boot steps on dry soil (heel thud + gritty crunch) at 0.00 / 0.56 / 1.10 s; sync = first heel", "foley"


# ============================================================== SFX — UI / education


def sfx_check_tick():
    """Soft checklist tick: a short felt-tip stroke (adapted from explainer-video's 'marker') ending in a soft wooden tick."""
    y = np.zeros(N(0.4))
    d = 0.09
    t = T(d)
    felt = bp(noise(len(t), 16301), 1600, 6200) * np.sin(np.pi * t / d) ** 0.7 * np.linspace(0.6, 1.0, len(t))
    place(y, felt * 0.12, 0.0)
    tk = T(0.25)
    tick = sine(np.full(len(tk), 1760.0)) * np.exp(-tk / 0.025) + 0.35 * sine(np.full(len(tk), 2640.0)) * np.exp(-tk / 0.012)
    tick += 0.25 * sine(np.full(len(tk), 880.0)) * np.exp(-tk / 0.04)
    tick = fade_end(tick * np.minimum(1, tk / 0.0008), 25)
    place(y, tick * 0.55, d)
    y = reverb(stereo(y, 0.05), rt=0.35, wet=0.1, seed=16302)
    return y, d, "Soft checklist tick: 90 ms felt-tip stroke then a soft wooden/glassy tick (A6 + E7) at 0.09 s (sync)", "ui"


def _soft_tone(f, dur, vel=1.0, tau=0.18, idx=0.6):
    t = T(dur)
    y = np.sin(2 * np.pi * f * t + idx * np.exp(-t / 0.05) * np.sin(2 * np.pi * f * t)) * np.exp(-t / tau)
    y += 0.12 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / (tau / 2))
    return fade_end(y * np.minimum(1, t / 0.004) * vel, 25)


def sfx_error_soft():
    y = np.zeros(N(0.7))
    place(y, _soft_tone(note_hz("E5"), 0.3, 0.9, 0.12), 0.0)
    place(y, _soft_tone(note_hz("C#5") * 0.985, 0.45, 0.8, 0.15), 0.14)  # down a minor third, a little flat: 'nope'
    y = lp(y, 4000)
    y = reverb(stereo(y, 0.0), rt=0.4, wet=0.1, seed=16401)
    return y, 0.0, "Subtle 'not quite' tone: two soft notes falling a (slightly flat) minor third E5 -> C#5 (0.00 / 0.14 s); not a buzzer", "ui"


def sfx_confirm_chime():
    y = np.zeros(N(1.2))
    place(y, _soft_tone(note_hz("A5"), 0.6, 0.8, 0.25, 1.0), 0.0)
    place(y, _soft_tone(note_hz("D6"), 0.9, 0.9, 0.35, 1.0), 0.09)
    place(y, _soft_tone(note_hz("A6"), 0.6, 0.15, 0.2, 0.5), 0.095)  # shimmer partial
    y = reverb(stereo(y, 0.05), rt=0.6, wet=0.14, seed=16501)
    return y, 0.0, "Correct-technique chime: soft rising fourth A5 -> D6 (0.00 / 0.09 s) with a faint shimmer, in the episode key (D)", "ui"


def sfx_completion_chime():
    y = np.zeros((2, N(2.0)))
    notes = [("D5", 0.0), ("F#5", 0.07), ("A5", 0.14), ("D6", 0.21)]
    for k, (nm, tt) in enumerate(notes):
        place(y, stereo(mallet_f(note_hz(nm), 1.2, 0.7 + 0.1 * k, tau=0.35 + 0.1 * k), -0.3 + 0.2 * k), tt)
        place(y, stereo(_soft_tone(note_hz(nm) * 2, 0.8, 0.12, 0.3), 0.3 - 0.2 * k), tt)
    tt = T(1.2)
    sparkle = hp(noise(len(tt), 16601), 7000) * np.exp(-tt / 0.25) * 0.05 * np.minimum(1, tt / 0.03)
    place(y, stereo(sparkle, 0.2), 0.21)
    y = reverb(y, rt=0.9, wet=0.16, seed=16602)
    return y, 0.21, "Drill-completed chime: quick D-major arpeggio D5 F#5 A5 D6 (0 / 0.07 / 0.14 / 0.21 s) + sparkle; sync = the top D6 at 0.21 s (the 'done' moment)", "ui"


def sfx_hazard_soft():
    y = np.zeros(N(0.7))
    for k, tt in enumerate([0.0, 0.16]):
        t = T(0.3)
        f = note_hz("G#5")
        p = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.07) * (1 - np.exp(-t / 0.002))  # 'radar ping' shape (adapted)
        p += 0.3 * np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t / 0.04)
        p = fade_end(p * np.minimum(1, t / 0.006), 25)  # soft 6 ms attack on every partial
        place(y, p * (1.0 if k == 0 else 0.75), tt)
    y = lp(y, 5000)
    y = reverb(stereo(y, 0.0), rt=0.5, wet=0.12, seed=16701)
    return y, 0.0, "Soft hazard ping for rocks/ruts: two gentle G#5 pings (0.00 / 0.16 s, tritone-ish colour against D), attention not alarm", "ui"


def sfx_comedic_perc():
    """Short restrained comic percussion: muted low tom 'bum' + woodblock 'tok' flam (ba-dum, soft)."""
    y = np.zeros((2, N(0.6)))
    place(y, stereo(woodblock(880, 0.5, 16801), -0.2), 0.0)
    place(y, stereo(tom(note_hz("A2"), 16802, 0.9), 0.0), 0.0)
    place(y, stereo(woodblock(1250, 0.7, 16803), 0.25), 0.13)
    place(y, stereo(kick_soft(16804, 0.6), 0.0), 0.13)
    y = reverb(y, rt=0.3, wet=0.08, seed=16805)
    return y, 0.0, "Restrained comic percussion 'ba-dum': low tom + woodblock at 0.00 s (sync), soft kick + higher woodblock at 0.13 s; dry", "comedic"


def _whoosh_dir(d, peak, f_lo, f_hi, seed, pan_from=-0.8, pan_to=0.8, air=0.0):
    t = T(d)
    p = t / d
    pk = peak / d
    env = np.where(p < pk, (p / pk) ** 2.0, np.exp(-((p - pk) / (1 - pk)) * 3.0) * (1 - (p - pk) / (1 - pk)) ** 0.5)
    fc = np.where(p < pk, f_lo * (f_hi / f_lo) ** (p / pk), f_hi * (f_lo * 1.6 / f_hi) ** ((p - pk) / (1 - pk)))
    y = stft_shape(noise(len(t), seed, "pink"), g.bell_gain(fc, 1.4)) * env
    if air:
        y += hp(noise(len(t), seed + 1), 6000) * env ** 1.5 * air
    pan = pan_from + (pan_to - pan_from) * smoothstep(p)
    return stereo(y, pan)


def sfx_whoosh_dir():
    y = _whoosh_dir(0.7, 0.34, 300, 2600, 16901)
    y = reverb(y, rt=0.5, wet=0.12, seed=16902)
    return y, 0.34, "Soft directional whoosh, travels L -> R (swap channels / pan for R -> L); sync = mid-swell at 0.34 s", "transition"


def sfx_terrain_reveal():
    d = 2.2
    pk = 1.0
    y = _whoosh_dir(d, pk, 150, 1800, 17001, -0.3, 0.3, air=0.25) * 0.8
    t = T(d)
    swell = fade_end(hp(noise(len(t), 17002, "pink"), 2500) * smoothstep(np.clip(t / pk, 0, 1)) ** 2 * np.exp(-np.maximum(t - pk, 0) / 0.35) * 0.12, 300)
    y = y + stereo(swell, 0.0)
    for k, nm in enumerate(["A5", "D6", "E6", "A6"]):  # soft airy shimmer bloom at the reveal
        place(y, stereo(_soft_tone(note_hz(nm), 1.1, 0.06, 0.45, 0.3), -0.5 + 0.33 * k), pk + 0.02 * k)
    y = reverb(y, rt=1.4, wet=0.2, seed=17003)
    return y, pk, "Airy reveal whoosh (terrain overhead / READ THE TERRAIN): 1.0 s swell of air + low sweep, peaks at 1.0 s (sync) with a soft shimmer bloom, airy tail", "transition"


# ============================================================== SFX — engine (calm single, Ep03)

SINGLE_RES = [(68, 3, 1.8), (175, 4, 0.7), (520, 3, 0.28), (1250, 3, 0.1)]  # long-stroke single exhaust


def _engine_loop(Ls, rpm_mean, wob, thr, seed, lpf=1500):
    """Seamless single-cylinder loop: integer number of firing cycles, circular convolution."""
    L = N(Ls)
    t = np.arange(L) / SR
    cyc = rpm_mean / 120.0  # 4-stroke: one firing per 2 revs
    ncyc = round(cyc * Ls)
    f = (ncyc / Ls) * (1 + wob * np.sin(2 * np.pi * 1 * t / Ls) + 0.6 * wob * np.sin(2 * np.pi * 3 * t / Ls + 1.3))
    f *= ncyc / (f.sum() / SR)
    amp = 0.75 + 0.25 * thr * (1 + 0.5 * np.sin(2 * np.pi * 2 * t / Ls))
    tr = g.pulse_train(f, L, jitter=0.07, seed=seed, amp=amp)
    tr[L - N(0.5 / (ncyc / Ls)):] = 0  # the cycle-ncyc pulse IS the cycle-0 pulse: drop the duplicate at the wrap
    k = g.engine_kernel(seed, SINGLE_RES, lpf=lpf, length=0.08)
    eng = g.circ_conv(tr, k)
    eng /= np.abs(eng).max()
    mech = bpc(circ_noise(L, seed + 1, "pink"), 1500, 5000) * 0.015 * (1 + 0.3 * np.sin(2 * np.pi * ncyc * t / Ls))
    y = eng + mech
    return np.roll(y, -N(0.5 / (ncyc / Ls))), ncyc  # rotate (still seamless) so the seam sits between two firings


def sfx_engine_idle_single():
    y, ncyc = _engine_loop(4.0, 1100, 0.025, 0.0, 17101, lpf=1300)
    y = stereo(y, 0.0)
    y = reverb_circular(y, rt=0.5, wet=0.1, seed=17102)
    y = hp_circular(y, 30)
    return y, 0.0, f"4 s seamless loop: calm single-cylinder idle (~1100 rpm, {ncyc} firings/loop, gentle thump + valve tick)", "engine", True


def sfx_engine_slow_roll_loop():
    Ls = 6.0
    y, ncyc = _engine_loop(Ls, 1750, 0.04, 0.35, 17201, lpf=1700)
    L = N(Ls)
    tyre = bpc(circ_noise(L, 17202, "pink"), 200, 1500) * 0.06
    y = stereo(y, 0.0) + stereo(tyre, 0.1) + _crunch_events(L, 150, 17203, 800, 2600, 0.05, (4, 12)) * 1.0
    y = reverb_circular(y, rt=0.5, wet=0.1, seed=17204)
    y = hp_circular(y, 30)
    return y, 0.0, f"6 s seamless loop: walking-pace putter in 1st gear (~1750 rpm, light throttle, {ncyc} firings/loop) + faint tyre-on-dirt; calm, never racing", "engine", True


def sfx_engine_stop_settle():
    d = 4.0
    t = T(d)
    stop = 2.0
    rpm = np.interp(t, [0, 0.6, 1.5, stop, d], [1750, 1650, 1250, 1080, 1080])
    rpm = rpm * (1 + 0.025 * np.sin(2 * np.pi * 1.1 * t) * (t > stop))
    rpm = signal.filtfilt(*signal.butter(2, 8, fs=SR), rpm)
    thr = np.interp(t, [0, 0.6, 0.8, stop, d], [0.35, 0.3, 0.0, 0.0, 0.0])
    eng = g._rpm_engine(rpm, 0.5, SINGLE_RES, 17301, thr, lpf=1500)
    eng /= np.abs(eng).max()
    roll = np.clip((stop - t) / stop, 0, 1) ** 0.8
    tyre = bp(noise(len(t), 17302, "pink"), 250, 1800) * 0.05 * roll
    crunch = _crunch_events(N(d), 200, 17303, 900, 3000, 0.06, (4, 12), rate_env=lambda tt: max(0.0, (stop - tt) / stop))
    y = stereo(eng * 0.9 + tyre, 0.0) + crunch
    # last few cm: tiny brake squeeze + suspension settle + rider's boot touching down
    place(y, stereo(_rubber_body(110, 0.25, 17304) * 0.25, 0.0), stop)
    place(y, stereo(_step(17305, 0.35), -0.3), stop + 0.35)
    y = y * np.minimum(1, np.clip((d - t) / 0.8, 0, 1) ** 1.2 + 0.0)[None, :]
    y = reverb(y, rt=0.6, wet=0.12, seed=17306)
    return y, stop, "Single-cylinder bike rolling to a gentle stop on dirt: putter + tyre crunch slowing (0-2 s), STOP at 2.0 s (sync: suspension settle), boot down 2.35 s, idling, fades by 4 s", "engine"


# ============================================================== SFX — ambience


def sfx_outdoor_ambience_loop():
    Ls = 20.0
    L = N(Ls)
    t = np.arange(L) / SR
    r = rng(17401)
    # light wind: two circular band-noise layers with slow (loop-periodic) gusts
    gust = 0.55 + 0.25 * np.sin(2 * np.pi * 2 * t / Ls + 0.4) + 0.2 * np.sin(2 * np.pi * 5 * t / Ls + 1.9) ** 2
    wind = bpc(circ_noise(L, 17402, "pink"), 120, 900) * 0.35 * gust
    leaves = bpc(circ_noise(L, 17403, "white"), 2500, 9000) * 0.03 * gust ** 2  # palm/bamboo leaf rustle
    out = stereo(wind, -0.15) + stereo(leaves, 0.3)
    ev = np.zeros((2, L))
    # distant small birds (sparrow / bulbul chatter clusters), sparse - late morning, not dawn
    for c in range(9):
        t0 = r.uniform(0, Ls)
        pan = r.uniform(-0.8, 0.8)
        for k in range(r.integers(2, 6)):
            f0 = r.uniform(2800, 4800)
            ch = _bird_chirp(17410 + c * 10 + k, f0, f0 * r.uniform(0.8, 1.25), r.uniform(0.03, 0.07))
            place(ev, stereo(ch * r.uniform(0.08, 0.2), pan), (t0 + k * r.uniform(0.07, 0.13)) % Ls, wrap=True)
    # red-vented bulbul phrase (3-note liquid whistle), two places
    for k, (tt, pan) in enumerate([(3.1, 0.5), (13.7, -0.55)]):
        for j, (dt, f0, f1) in enumerate([(0.0, 1900, 2300), (0.16, 2500, 2200), (0.3, 2100, 2700)]):
            place(ev, stereo(_bird_chirp(17500 + k * 5 + j, f0, f1, 0.12, 0.25) * 0.12, pan), tt + dt, wrap=True)
    # koel calling far away (two calls)
    for k, tt in enumerate([7.2, 8.05]):
        place(ev, stereo(lp(_koel(17520 + k, 1100 * (1.05 ** k)), 2800) * 0.1, -0.6), tt, wrap=True)
    # far crows (2 caws), a distant cow 'moo' (rural edge of town), a far dog bark pair
    for k, tt in enumerate([11.0, 11.42]):
        tc = T(0.26)
        caw = saw(560 * (1 - 0.15 * tc / 0.26)) * np.sin(np.pi * tc / 0.26) ** 0.5
        caw = reson(caw, 1250, 3) + 0.6 * reson(caw, 2300, 4)
        place(ev, stereo(lp(caw, 3200) * 0.025, 0.7), tt, wrap=True)
    tm = T(1.5)
    f_moo = 125 * (1 + 0.12 * np.sin(np.pi * tm / 1.5)) * (1 - 0.08 * tm / 1.5)
    moo = sum((0.65 ** h) * np.sin(2 * np.pi * (h + 1) * np.cumsum(f_moo) / SR) for h in range(10))
    moo = (reson(moo, 450, 3) + 0.5 * reson(moo, 900, 4)) * np.sin(np.pi * tm / 1.5) ** 0.8
    place(ev, stereo(lp(moo, 1500) * 0.012, -0.75), 16.4, wrap=True)
    for k, tt in enumerate([5.0, 5.28]):
        tb = T(0.14)
        bark = saw(np.full(len(tb), 420.0)) * np.sin(np.pi * tb / 0.14) ** 0.6
        bark = reson(bark, 900, 3) + 0.5 * reson(bark, 1700, 4)
        place(ev, stereo(lp(bark, 2200) * 0.01, 0.8), tt, wrap=True)
    out = out + ev
    out = reverb_circular(out, rt=1.6, wet=0.22, seed=17530)
    out = hp_circular(out, 50)
    return out, 0.0, "20 s seamless loop: open rural edge of Kolkata, late morning - light gusting wind, leaf rustle, sparse sparrow/bulbul chirps (bulbul phrases 3.1 / 13.7 s), far koel (7.2 s), far crows (11 s), distant cow (16.4 s), far dog (5 s). No traffic", "ambience", True


# ============================================================== SFX — crowd (cached Sarvam TTS)

CHEER_TAKES = {  # name: (speaker, text) - ONLY these are ever requested (fetch-tts), each once
    "cheer_varun": ("varun", "Shabash! Shabash!"),
    "cheer_sunny": ("sunny", "Yesss! Let's go!"),
    "cheer_ashutosh": ("ashutosh", "Waah! Waah!"),
    "cheer_vijay": ("vijay", "Let's gooo!"),
    "cheer_kabir": ("kabir", "Yeah! Nice!"),
    "cheer_vijay2": ("vijay", "Whoo! Yeah!"),
}
TTS_PACE = 1.15
TTS_TEMP = 0.9


def fetch_tts(max_calls=12):
    """The only API step. Requests each missing take in CHEER_TAKES once; the proxy injects the key."""
    TTS_DIR.mkdir(parents=True, exist_ok=True)
    calls = 0
    for name, (spk, text) in CHEER_TAKES.items():
        wav, meta = TTS_DIR / f"{name}.wav", TTS_DIR / f"{name}.json"
        req = {"text": text, "speaker": spk, "pace": TTS_PACE, "temperature": TTS_TEMP, "model": "bulbul:v3", "language": "en-IN"}
        if wav.exists() and meta.exists() and json.loads(meta.read_text()) == req:
            print(f"tts  {name:16s} cached")
            continue
        if calls >= max_calls:
            print("tts  call budget reached; stopping")
            break
        body = {"text": text, "target_language_code": "en-IN", "model": "bulbul:v3", "speaker": spk, "pace": TTS_PACE,
                "speech_sample_rate": SR, "temperature": TTS_TEMP}
        hreq = urllib.request.Request("https://api.sarvam.ai/text-to-speech", data=json.dumps(body).encode(),
                                      headers={"Content-Type": "application/json"}, method="POST")
        with urllib.request.urlopen(hreq, timeout=120) as resp:
            data = json.loads(resp.read())
        calls += 1
        wav.write_bytes(base64.b64decode(data["audios"][0]))
        meta.write_text(json.dumps(req))
        print(f"tts  {name:16s} requested ({calls} call(s))")
    return calls


def _tts(name, start=0.0):
    x = _load(TTS_DIR / f"{name}.wav").mean(axis=0)[N(start):]
    x = hp(x, 110)
    a = np.abs(x)
    nz = np.where(a > a.max() * 10 ** (-45 / 20))[0]
    x = x[max(0, nz[0] - N(0.01)): nz[-1] + N(0.03)]
    x = raised_cos_edges(x, 6)
    return x / np.abs(x).max()


def _clap_crowd(dur, n_people, rate, seed):
    """Light applause: a few people clapping at slightly different rates, small room."""
    r = rng(seed)
    out = np.zeros((2, N(dur)))
    for p in range(n_people):
        pan = r.uniform(-0.8, 0.8)
        hz = rate * r.uniform(0.85, 1.2)
        tt = r.uniform(0.0, 0.25)
        body = r.uniform(900, 1700)
        while tt < dur - 0.1:
            env = np.clip(1 - (tt / dur) ** 2.5, 0, 1)
            nb = N(0.05)
            c = bp(noise(nb, seed + p * 97 + int(tt * 1000)), body * 0.7, body * 3.2) * expdec(nb, 0.006)
            c += lp(noise(nb, seed + 7 + p), 500) * expdec(nb, 0.004) * 0.4
            place(out, stereo(c * r.uniform(0.5, 1.0) * env, pan), tt)
            tt += 1 / hz * r.uniform(0.9, 1.1)
    return out


def sfx_group_cheer():
    out = np.zeros((2, N(3.2)))
    layers = [("cheer_vijay", 0.00, 0.55, 0.95, 1.0), ("cheer_sunny", 0.06, -0.45, 0.9, 1.0),
              ("cheer_varun", 0.12, -0.15, 0.85, 1.0), ("cheer_ashutosh", 0.04, 0.25, 0.7, 1.0),
              ("cheer_kabir", 0.18, 0.75, 0.65, 1.0), ("cheer_vijay2", 0.55, -0.7, 0.45, 0.97)]
    for name, t0, pan, gain, rate in layers:
        if not (TTS_DIR / f"{name}.wav").exists():
            continue
        x = _tts(name)
        if rate != 1.0:
            x = signal.resample_poly(x, 1000, int(round(1000 * rate)))
        x = _fit(x, 2.2, 0.4)
        place(out, stereo(x * gain, pan), t0)
    out = out / 2.6
    claps = _clap_crowd(3.0, 5, 5.5, 17601)
    place(out, claps * 0.22, 0.05)
    out = reverb(out, rt=0.55, wet=0.12, seed=17602, tail=False)
    out = _fit(out, 3.0, 0.8)
    out = _lead_trim(out)
    return out, 0.0, "Friendly crew cheer (~3 s): cast voices layered (Sarvam TTS: vijay 'Let's gooo!', sunny 'Yesss! Let's go!', varun 'Shabash!', ashutosh 'Waah!', kabir 'Yeah! Nice!', vijay 'Whoo! Yeah!') + light applause (5 synthesised clappers), small outdoor room", "crowd"


SFX3 = {k[4:]: v for k, v in list(globals().items()) if k.startswith("sfx_")}


# ============================================================== main / checks


NO_REFINE = {"completion_chime"}  # sync is the LAST arpeggio note, not the first transient


def run_sfx(name, fn):
    res = fn()
    y, sync, desc, cat = res[:4]
    loop = len(res) > 4 and res[4] is True
    y = finalize(y, trim=not loop, fade_ms=0 if loop else 8.0, loop=loop)
    m = env_metrics(y)
    if sync is None:
        sync = m["energyPeakSec"]
    elif cat not in ("riser", "crowd", "engine", "transition", "ambience") and not loop and name not in NO_REFINE:
        sync = onset_near(y, sync, win=0.03)
    entry = {"file": f"audio/sfx/{name}.wav", **m, "peakSec": round(min(sync, m["durationSec"]), 4),
             "description": desc, "category": cat, "episode": EPISODE, **({"loop": True} if loop else {})}
    if name == "group_cheer":
        entry["sources"] = [f"_src/tts/{k}.wav (Sarvam bulbul:v3, speaker {v[0]}, '{v[1]}')" for k, v in CHEER_TAKES.items()]
    return y, entry


def _write_manifest(path, updates, src_copy):
    manifest = json.loads(path.read_text())
    for name, entry in updates.items():
        assert name not in manifest or manifest[name].get("episode") == EPISODE, f"refusing to overwrite non-Ep03 asset {name}"
        manifest[name] = entry
    manifest = dict(sorted(manifest.items()))
    path.write_text(json.dumps(manifest, indent=1) + "\n")
    shutil.copy(path, ROOT_PATH / "src" / "audio" / src_copy)


def seam_report(y):
    """Loop seam vs the file's own statistics. Returns (step, p99 step, 2nd diff, p99 2nd diff,
    HF energy of the 2 ms block at the seam / 99.9th percentile of all 2 ms blocks) - measured on the
    loop rotated by half its length so the seam sits in the middle like any other sample."""
    y = stereo(y)
    d1 = np.abs(np.diff(y, axis=1))
    d2 = np.abs(np.diff(y, n=2, axis=1))
    s1 = np.abs(y[:, 0] - y[:, -1]).max()
    s2 = max(np.abs(y[:, 0] - 2 * y[:, -1] + y[:, -2]).max(), np.abs(y[:, 1] - 2 * y[:, 0] + y[:, -1]).max())
    p1, p2 = np.percentile(d1, 99), np.percentile(d2, 99)
    L = y.shape[1]
    r = np.roll(y.mean(axis=0), L // 2)
    h = hp(r, 6000)
    w = N(0.002)
    k = L // w
    blocks = np.sqrt((h[: k * w].reshape(k, w) ** 2).mean(axis=1))
    i = (L // 2) // w
    seam = blocks[max(0, i - 1): i + 2].max()
    return s1, p1, s2, p2, seam / (np.percentile(blocks, 99.9) + 1e-12)


def check():
    sm = json.loads((SFX_DIR / "manifest.json").read_text())
    mm = json.loads((MUS_DIR / "manifest.json").read_text())
    print(f"{'file':26s} {'dur s':>7s} {'peak dB':>8s} {'TP~dB':>6s} {'RMS dB':>7s} {'sync s':>7s}  notes")
    for name, e in sorted(sm.items()):
        if e.get("episode") != EPISODE:
            continue
        y, sr = sf.read(str(ROOT_PATH / "public" / e["file"]), always_2d=True)
        y = y.T
        tp = 20 * np.log10(np.abs(signal.resample_poly(y, 4, 1, axis=1)).max() + 1e-12)
        note = ""
        if e.get("loop"):
            s1, p1, s2, p2, hfr = seam_report(y)
            ok = s1 <= p1 and s2 <= p2 and hfr <= 1.0
            note = f"loop seam: step {s1:.4f} (file p99 {p1:.4f}), 2nd diff {s2:.4f} (p99 {p2:.4f}), HF>6k at seam {hfr:.2f}x the file's p99.9 -> {'CLEAN' if ok else 'CHECK'}"
        print(f"{name:26s} {y.shape[1] / sr:7.3f} {20 * np.log10(np.abs(y).max()):8.2f} {tp:6.2f} {e['rmsDb']:7.2f} {e['peakSec']:7.3f}  {note}")
    for name, e in sorted(mm.items()):
        if e.get("episode") != EPISODE:
            continue
        y, sr = sf.read(str(ROOT_PATH / "public" / e["file"]), always_2d=True)
        y = y.T
        mono = y.mean(axis=0)
        F = np.abs(np.fft.rfft(mono)) ** 2
        fr = np.fft.rfftfreq(len(mono), 1 / sr)
        vb = F[(fr >= 1000) & (fr <= 4000)].sum() / F.sum()
        print(f"{name:26s} {y.shape[1] / sr:7.2f}s peak {20 * np.log10(np.abs(y).max()):6.2f} dB  RMS {e['rmsDb']:6.2f} dB  1-4 kHz share {100 * vb:.2f} %")
        if "downbeatSec" in e and e.get("bars", 0) > 8:
            # matched filter: the (low-passed) kick waveform against the low-passed render around every bar line
            kl = lp(kick_soft(12001, 1.0)[: N(0.12)], 200)
            lo = lp(mono, 200)
            errs = []
            lines = [e["downbeatSec"] + k * e["barSec"] for k in range(e["bars"])] + [e.get("hitSec", e.get("resolveSec"))]
            for tb in lines:
                a = N(tb - 0.03)
                c = signal.correlate(lo[a: a + N(0.06) + len(kl)], kl, "valid")
                errs.append((a + int(np.argmax(c))) / sr - tb)
            errs = np.abs(np.array(errs)) * 1000
            print(f"   grid: kick found on all {len(lines)} bar lines (incl. the final hit), |offset| median {np.median(errs):.2f} ms, max {errs.max():.2f} ms")


def main(argv):
    if argv[:1] == ["fetch-tts"]:
        fetch_tts()
        return
    if argv[:1] == ["check"]:
        check()
        return
    want = set(argv)
    do_sfx = not want or "sfx" in want or bool(want & set(SFX3))
    do_mus = not want or "music" in want or bool(want & set(MUSIC3))
    named = want - {"sfx", "music"}
    if do_sfx:
        upd = {}
        for name, fn in SFX3.items():
            if named and name not in named and "sfx" not in want:
                continue
            if name == "group_cheer" and not any((TTS_DIR / f"{k}.wav").exists() for k in CHEER_TAKES):
                print("sfx  group_cheer             SKIPPED (no cached TTS takes; run `fetch-tts` once)")
                continue
            y, entry = run_sfx(name, fn)
            g.write(SFX_DIR / f"{name}.wav", y)
            upd[name] = entry
            print(f"sfx  {name:24s} {entry['durationSec']:6.3f}s  sync {entry['peakSec']:.3f}  epk {entry['energyPeakSec']:.3f}  rms {entry['rmsDb']:6.1f}")
        _write_manifest(SFX_DIR / "manifest.json", upd, "sfx-manifest.json")
    if do_mus:
        upd = {}
        for name, fn in MUSIC3.items():
            if named and name not in named and "music" not in want:
                continue
            y, desc, info = fn()
            y = finalize(y, peak_db=-1.5)
            m = env_metrics(y)
            g.write(MUS_DIR / f"{name}.wav", y)
            upd[name] = {"file": f"audio/music/{name}.wav", **m, "description": desc, "episode": EPISODE, **info}
            print(f"mus  {name:24s} {m['durationSec']:6.2f}s  rms {m['rmsDb']:6.1f}")
        _write_manifest(MUS_DIR / "manifest.json", upd, "music-manifest.json")


if __name__ == "__main__":
    main(sys.argv[1:])
