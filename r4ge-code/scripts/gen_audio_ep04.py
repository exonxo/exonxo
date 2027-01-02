#!/usr/bin/env python3
"""The R4GE Code — Episode 04 audio pack ("Emergency Braking").

    python3 scripts/gen_audio_ep04.py               # everything in this file
    python3 scripts/gen_audio_ep04.py sfx | music   # subsets
    python3 scripts/gen_audio_ep04.py brake_squeeze ep04_groove   # named items
    python3 scripts/gen_audio_ep04.py check         # analysis only: peaks, LUFS, loop seams, beat grid, cuts, crossfades
    python3 scripts/gen_audio_ep04.py sync-src      # copy both manifests to src/audio/ (what AudioManager imports)

Additive to gen_audio.py / _ep02 / _ep03: imports their DSP primitives and only ever writes the NEW names in
SFX4 / MUSIC4. Entries of other episodes are never changed. Unlike the older generators, src/audio/ is NOT
updated by a normal run; that is the separate `sync-src` step.

Everything is synthesised (oscillators, Karplus-Strong strings, filtered noise, synthetic reverb; fixed
seeds, deterministic). No samples, no downloads, no API calls.

Output: 48 kHz 16-bit stereo WAV; SFX peak -3 dBFS (two steady ones lower, see
PEAK_TRIM); groove/resolve peak -1.5 dBFS (as Ep01-03); ep04_tech is
deliberately ~3.5 LU quieter than the groove so a crossfade at equal volume lowers the energy.
Music grid: 118 BPM (beat 0.508475 s, bar 2.033898 s = 61.017 frames @30 fps), A minor, downbeat at 0.
"""
from __future__ import annotations

import json
import shutil
import sys
from functools import lru_cache
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_audio as g  # noqa: E402
from gen_audio import (N, SR, T, bp, env_metrics, expdec, finalize, hat, hp, hp_circular, lp, noise,  # noqa: E402
                       note_hz, onset_near, place, reson, reverb, reverb_circular, rng, saw, sine, smoothstep,
                       square, stereo, stft_shape, _fft_eq, _gb_kick, _gb_snare, _voice_dip)
from gen_audio_ep02 import clap_hi, lp_circular, shaker  # noqa: E402
from gen_audio_ep03 import (air_swell, bpc, circ_noise, crash, fade_end, ks_string, pad_chord, rim,  # noqa: E402
                            seam_report, tom, _crunch_events)

SFX_DIR, MUS_DIR, ROOT_PATH = g.SFX_DIR, g.MUS_DIR, g.ROOT
FPS = 30
EPISODE = "ep04"

BPM = 118.0
BEAT = 60.0 / BPM
BAR = 4 * BEAT
S16 = BEAT / 4
BARS = 48
T_HIT = BARS * BAR
SWING = 0.006  # odd 16ths only; every 8th note is exactly on the grid


def r4(x):
    return round(float(x), 4)


def fr(x):
    return round(float(x) * FPS, 2)


def lufs(y):
    """Integrated loudness, ITU-R BS.1770-4 (K-weighting at 48 kHz, 400 ms blocks, two-stage gating)."""
    y = stereo(y)
    k = signal.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], y, axis=-1)
    k = signal.lfilter([1.0, -2.0, 1.0], [1, -1.99004745483398, 0.99007225036621], k, axis=-1)
    w, h = N(0.4), N(0.1)
    if k.shape[1] < w:
        k = np.pad(k, ((0, 0), (0, w - k.shape[1])))
    c = np.concatenate([[0.0], np.cumsum((k ** 2).sum(axis=0))])
    i = np.arange(0, k.shape[1] - w + 1, h)
    p = (c[i + w] - c[i]) / w
    ld = lambda v: -0.691 + 10 * np.log10(v + 1e-15)
    p = p[ld(p) > -70]
    if not len(p):
        return -70.0
    p = p[ld(p) > ld(p.mean()) - 10]
    return float(ld(p.mean()))


# ============================================================== instruments


def b808(f, dur, vel=1.0, drive=3.0, glide_to=None):
    """808-style bass: pitch-drop attack, long sine, soft asymmetric saturation (harmonics for small speakers)."""
    t = T(dur + 0.02)
    ff = f * (1 + 0.8 * np.exp(-t / 0.010))
    if glide_to:
        ff = ff * (glide_to / f) ** smoothstep((t - dur * 0.6) / (dur * 0.4))
    env = np.minimum(1, t / 0.003) * np.exp(-t / 0.9) * np.where(t < dur, 1.0, np.exp(-(t - dur) / 0.006))
    x = sine(ff) * env
    y = np.tanh(drive * x + 0.25 * env) - np.tanh(0.25 * env)
    return fade_end(lp(y, 900) * vel / np.tanh(drive), 8)


@lru_cache(maxsize=None)
def _power(nm, kind, side):
    """Distorted power chord (root + fifth + octave), Karplus-Strong strings -> tanh amp -> cabinet filter.
    kind: 'm' palm mute, 'o' open single-note accent, 'P' open power chord, 'L' long final chord."""
    f = note_hz(nm)
    dur = {"m": 0.30, "o": 0.8, "P": 1.3, "L": 4.0}[kind]
    t60 = {"m": 0.16, "o": 1.6, "P": 2.6, "L": 5.0}[kind]
    seed = 40000 + sum(ord(c) * 31 ** i for i, c in enumerate(nm + kind)) % 9000 + 11 * side
    parts = {"m": [1, 1.5], "o": [1, 2], "P": [1, 1.5, 2], "L": [1, 1.5, 2]}[kind]
    x = sum(ks_string(f * p, dur, 0.55 if kind == "m" else 0.8, t60, 0.14 + 0.04 * side, 0.45, seed=seed + k,
                      detune=0.0012 * (side * 2 - 1)) * (1.0 if k == 0 else 0.7) for k, p in enumerate(parts))
    x = hp(x / np.abs(x).max(), 90)
    y = np.tanh(6.0 * x) * (0.35 + 0.65 * np.minimum(1, np.abs(signal.hilbert(lp(x, 400))) * 3))
    y = hp(lp(y, 3000, 4), 110)
    y = y + 0.5 * reson(y, 480, 1.2)
    return fade_end(y / np.abs(y).max() * np.minimum(1, T(dur) / 0.001), 60)


def riff_note(nm, kind, gate, vel):
    """Double-tracked guitar + a filtered saw underneath -> stereo."""
    out = np.stack([_power(nm, kind, 0), _power(nm, kind, 1)]).copy()
    t = np.arange(out.shape[1]) / SR
    f = note_hz(nm)
    syn = lp(np.tanh(2.5 * (saw(np.full(len(t), f * 1.003)) + saw(np.full(len(t), f * 0.997), 0.3)) * 0.5), 1100)
    syn = syn * np.minimum(1, t / 0.002) * np.exp(-t / (0.07 if kind == "m" else 0.7))
    out += 0.35 * syn
    out *= np.where(t < gate, 1.0, np.exp(-np.maximum(t - gate, 0) / 0.012))
    return fade_end(out[:, : min(out.shape[1], N(gate + 0.08))], 10) * vel


def synth_pluck(f, vel=1.0):
    t = T(0.4)
    y = square(np.full(len(t), f), 0.0, 0.35) + 0.6 * saw(np.full(len(t), f * 1.004), 0.4)
    y = lp(y, 900) * 0.7 + lp(y, 2400) * np.exp(-t / 0.05)
    return fade_end(y * np.minimum(1, t / 0.002) * np.exp(-t / 0.12) * vel, 30)


# ============================================================== composition (shared by groove and tech)

PLAN = [("intro", 4), ("A", 8), ("B", 8), ("break", 4), ("C-halftime", 8), ("A2", 8), ("B2", 8)]
PROG = {"intro": ["A", "A", "F", "G"], "A": ["A", "A2", "F", "G"], "A2": ["A", "A2", "F", "G"],
        "B": ["F", "G", "A", "C"], "B2": ["F", "G", "A", "C"], "break": ["A", "F", "G", "E"],
        "C-halftime": ["A", "A", "F", "E"]}
ROOT = {"A": "A1", "A2": "A1", "F": "F1", "G": "G1", "C": "C2", "E": "E1"}
PADS = {"A": ["A2", "E3", "A3", "C4"], "A2": ["A2", "E3", "G3", "C4"], "F": ["F2", "C3", "A3", "C4"],
        "G": ["G2", "D3", "G3", "B3"], "C": ["C3", "G3", "C4", "E4"], "E": ["E2", "B2", "G#3", "B3"]}
RIFF = {  # (16th step, note, kind, velocity)
    "A": [(0, "A2", "P", 1.0), (3, "A2", "m", .7), (4, "A2", "m", .8), (6, "C3", "o", .9), (8, "A2", "m", .8), (10, "D3", "o", .9), (11, "C3", "o", .8), (14, "G2", "o", .85)],
    "A2": [(0, "A2", "P", 1.0), (3, "A2", "m", .7), (4, "A2", "m", .8), (6, "C3", "o", .9), (8, "A2", "m", .8), (10, "E3", "o", .95), (12, "D3", "o", .85), (14, "C3", "o", .85)],
    "F": [(0, "F2", "P", 1.0), (3, "F2", "m", .7), (4, "F2", "m", .8), (6, "A2", "o", .85), (8, "F2", "m", .8), (10, "C3", "o", .9), (12, "A2", "o", .8)],
    "G": [(0, "G2", "P", 1.0), (3, "G2", "m", .7), (4, "G2", "m", .8), (6, "B2", "o", .85), (8, "G2", "m", .8), (10, "D3", "o", .9), (12, "B2", "o", .8), (14, "G2", "m", .7)],
    "C": [(0, "C3", "P", 1.0), (3, "C3", "m", .7), (6, "E3", "o", .85), (8, "C3", "m", .8), (10, "G3", "o", .8), (12, "E3", "o", .8), (14, "B2", "o", .8)],
    "E": [(0, "E2", "P", 1.0), (3, "E2", "m", .7), (4, "E2", "m", .8), (6, "B2", "o", .85), (8, "E2", "m", .8), (10, "D3", "o", .9), (12, "B2", "o", .8), (14, "G#2", "o", .8)],
}
ARP = {"A": ["A4", "C5", "E5", "G4"], "A2": ["A4", "C5", "E5", "G4"], "F": ["A4", "C5", "F5", "C5"], "G": ["B4", "D5", "G5", "D5"],
       "C": ["G4", "C5", "E5", "C5"], "E": ["G#4", "B4", "E5", "B4"]}


def layout():
    """[(section, bar-in-section, section length, chord)] for every bar; identical for groove and tech."""
    return [(s, k, n, PROG[s][k % 4]) for s, n in PLAN for k in range(n)]


def sections_info():
    out, b = [], 1
    for s, n in PLAN:
        t0 = (b - 1) * BAR
        out.append({"name": s, "bar": b, "bars": f"{b}-{b + n - 1}", "startSec": r4(t0), "startFrame": fr(t0)})
        b += n
    out.append({"name": "final hit (A5) + ring-out", "bar": BARS + 1, "startSec": r4(T_HIT), "startFrame": fr(T_HIT)})
    return out


GRID = {"episode": EPISODE, "bpm": BPM, "beatSec": round(BEAT, 6), "barSec": round(BAR, 6), "beatFrames": round(BEAT * FPS, 4),
        "barFrames": round(BAR * FPS, 4)}


def _buses(total):
    n = N(total)
    return {k: np.zeros((2, n)) for k in ("drums", "perc", "riff", "lead", "bass", "pad", "tex")}


def _at(b, s):
    return b * BAR + s * S16 + (SWING if s % 2 else 0.0)


def _mix(st, kicks, total, target_lufs, gains, fade_tail=1.2, max_drive=6.0, peak_db=-1.5):
    """Bus mix -> soft clip. The clip drive is solved so the file lands on target_lufs with its peak at or under peak_db."""
    n = N(total)
    duck = np.ones(n)
    for kt in kicks:
        i = N(kt)
        seg = 1 - 0.45 * np.exp(-np.arange(N(0.2)) / SR / 0.06)
        m = min(len(seg), n - i)
        duck[i:i + m] = np.minimum(duck[i:i + m], seg[:m])
    bass = st["bass"] * duck * gains["bass"]
    riff = reverb(st["riff"], rt=0.6, wet=0.07, seed=41001, tail=False) * gains["riff"]
    lead = reverb(st["lead"], rt=1.0, wet=0.18, seed=41002, tail=False) * gains["lead"]
    pad = hp(st["pad"], 130) * duck * gains["pad"]
    tonal = _fft_eq(bass + riff + lead + pad, _voice_dip(7.0))
    drums = _fft_eq(reverb(st["drums"], rt=0.5, wet=0.06, seed=41003, tail=False) + reverb(st["perc"], rt=0.6, wet=0.1, seed=41004, tail=False), _voice_dip(4.0))
    x = tonal + drums + reverb(st["tex"], rt=1.2, wet=0.25, seed=41005, tail=False) * 0.5
    fade = np.ones(n)
    k = N(fade_tail)
    fade[-k:] = np.cos(np.linspace(0, np.pi / 2, k)) ** 2
    x = hp(x, 25) * fade
    x /= np.abs(x).max()
    lo, hi = 0.05, max_drive  # loudness rises monotonically with drive
    out = lambda d: finalize(np.tanh(d * x), peak_db=peak_db, trim=False)
    for _ in range(14):
        mid = 0.5 * (lo + hi)
        lo, hi = (mid, hi) if lufs(out(mid)) < target_lufs else (lo, mid)
    y = out(hi)
    return y * 10 ** (min(0.0, target_lufs - lufs(y)) / 20)


def music_ep04_groove():
    total = T_HIT + 2.6
    st, kicks, r = _buses(total), [], rng(42000)
    KD, SD, H, HO = fade_end(_gb_kick(42001), 40), fade_end(_gb_snare(42002), 40), hat(False, 42003), hat(True, 42004)
    lay = layout()

    def K(b, s, v):
        place(st["drums"], stereo(KD), _at(b, s), v)
        kicks.append(_at(b, s))

    def S(b, s, v):
        place(st["drums"], stereo(SD), _at(b, s), 0.85 * v)
        place(st["drums"], stereo(clap_hi(42005, 0.5 * v), 0.15), _at(b, s))

    def HH(b, s, v):
        place(st["drums"], stereo(H, 0.3), _at(b, s), 0.16 * v * r.uniform(0.9, 1.08))

    for b, (sect, k, n, ch) in enumerate(lay):
        nxt = lay[b + 1][3] if b + 1 < BARS else "A"
        base = sect.rstrip("2")
        last = k == n - 1
        # drums
        if base == "intro":
            kp, sn = [(0, 1.0), (8, .7), (10, .8)], ([] if k < 2 else [4, 12])
        elif base == "A":
            kp, sn = ([(0, 1.0), (6, .75), (10, .9)] if b % 2 == 0 else [(0, 1.0), (7, .7), (8, .75), (10, .85)]), [4, 12]
        elif base == "B":
            kp, sn = ([(0, 1.0), (3, .7), (8, .85), (10, .8)] if b % 2 == 0 else [(0, 1.0), (6, .8), (8, .85), (14, .65)]), [4, 12]
        elif base == "break":
            kp, sn = [(0, .9), (10, .6)], []
        else:  # half-time
            kp, sn = [(0, 1.0), (3, .65), (10, .8)], [8]
        for s, v in kp:
            K(b, s, v)
        for s in sn:
            S(b, s, 1.0)
        if base == "break":
            for s in (4, 12):
                place(st["drums"], stereo(rim(42010, 0.6), -0.1), _at(b, s))
        if base in ("A", "B") and b % 2:
            place(st["drums"], stereo(SD), _at(b, 7 if base == "A" else 15), 0.14)
        for s in range(0, 16, 2 if base != "break" else 4):
            HH(b, s, 1.0 if s % 4 == 2 else 0.7)
        if base == "C-halftime":  # restrained trap rolls
            roll = [(12, 3), (14, 2)] if k % 4 == 3 else [(6, 2)] if k % 2 else [(14, 2)]
            for s, m in roll:
                for j in range(1, m * 2):
                    place(st["drums"], stereo(H, 0.3 - 0.1 * j), _at(b, s) + j * S16 / m, 0.075 + 0.01 * j)
        if base == "B":
            for s in (6, 14):
                place(st["drums"], stereo(HO, -0.25), _at(b, s), 0.10)
            for s in range(16):
                place(st["perc"], stereo(shaker(42020 + s, [.4, .5, .9, .5][s % 4]), -0.4), _at(b, s), 0.09)
        if k == 0 and b:  # soft section marker
            place(st["drums"], stereo(crash(1.6, 0.4, 42030 + b), 0.2), _at(b, 0), 0.14)
        if last and base != "break":
            for s, v in [(13, .3), (14, .45), (15, .6)]:
                place(st["drums"], stereo(SD), _at(b, s), v * 0.8)
        if last:
            place(st["tex"], air_swell(4 * S16, 42040 + b) * 0.35, b * BAR + 12 * S16)
        # 808
        f, fn = note_hz(ROOT[ch]), note_hz(ROOT[nxt])
        if base == "break":
            bs = [(0, 14, 0)]
        elif base == "C-halftime":
            bs = [(0, 3, 0), (3, 6, 0), (10, 6, 1)]
        elif base == "B":
            bs = [(0, 6, 0), (6, 2, 0), (8, 6, 0), (14, 2, 0)]
        else:
            bs = [(0, 5, 0), (6, 4, 0), (10, 5, 0)]
        for s, ln, gl in bs:
            place(st["bass"], stereo(b808(f, ln * S16 - 0.012 - (SWING if s % 2 else 0), 1.0 if s == 0 else 0.85, glide_to=fn if gl and fn != f else None)), _at(b, s))
        # riff
        rf = RIFF[ch]
        if base == "break":
            rf = [(s, nm, "m", .55) for s, nm in [(0, RIFF[ch][0][1]), (8, RIFF[ch][0][1])]]
        elif base == "C-halftime":
            rf = [(0, RIFF[ch][0][1], "P", 1.0)] + [q for q in RIFF[ch] if q[0] >= 8]
        elif base == "B":
            rt = RIFF[ch][0][1]
            rf = [(0, rt, "P", 1.0), (6, rt, "P", .8), (8, rt, "m", .7), (10, rt, "P", .85), (13, rt, "m", .6), (14, rt, "m", .7)]
        for j, (s, nm, kd, v) in enumerate(rf):
            end = rf[j + 1][0] if j + 1 < len(rf) else 16
            place(st["riff"], riff_note(nm, kd, (end - s) * S16 - 0.012, v), _at(b, s))
        # synth hook (B, C) with a dotted-8th echo
        if base in ("B", "C-halftime"):
            steps = [0, 3, 6, 10] if base == "B" else [2, 5, 8]
            for j, s in enumerate(steps):
                for e in range(2):
                    place(st["lead"], stereo(synth_pluck(note_hz(ARP[ch][j]), 0.8 * 0.4 ** e), (-0.45, 0.45)[(j + e) % 2]), _at(b, s) + e * 3 * S16)
        place(st["pad"], pad_chord(PADS[ch], BAR - 0.05, 0.5 if base != "break" else 0.9, seed=42100 + b, att=0.04, rel=0.12, cutoff=900), b * BAR)
    _final_hit(st, kicks, T_HIT, KD, SD, 1.9)
    y = _mix(st, kicks, total, -14.6, dict(bass=0.44, riff=0.80, lead=0.20, pad=0.45))
    info = {**GRID, "key": "A minor (A: A5 A5 F5 G5 / B: F5 G5 A5 C5 / break: A F G E / C: A5 A5 F5 E5, 1 bar each)",
            "firstHitSec": 0.0, "downbeatSec": 0.0, "downbeatFrame": 0.0, "hitSec": r4(T_HIT), "hitFrame": fr(T_HIT), "bars": BARS,
            "swingSec": SWING, "sections": sections_info(),
            "voiceBand": "1-4 kHz kept clear: tonal bus -7 dB bell @2 kHz, drums -4 dB, 808 LP 900 Hz, guitar cab LP 3 kHz, pad LP 900 Hz",
            "notes": "No pickup: bar 1 beat 1 is file time 0. Bar k starts at (k-1)*barSec. Same bars, chords and bass roots as ep04_tech, so crossfade between the two at the same file time on any bar line. For hard cuts on a bar line use a 1-2 frame crossfade."}
    return y, "Original energetic motorsport hip-hop instrumental for Ep04, 118 BPM, A minor: punchy kick/snare/clap, hats, 808-style bass, distorted palm-muted guitar-like riff (Karplus-Strong + amp) doubled by a saw synth, sparse synth hook; 48 bars from a downbeat at 0, final hit on bar 49", info


def _final_hit(st, kicks, t, KD, SD, ring, big=1.0):
    place(st["drums"], stereo(KD), t, 1.0)
    kicks.append(t)
    place(st["drums"], stereo(SD), t, 0.6 * big)
    place(st["drums"], stereo(crash(2.2, 0.7, 42900), 0.15), t, 0.3 * big)
    place(st["bass"], stereo(b808(note_hz("A1"), ring, 1.0)), t)
    place(st["riff"], riff_note("A2", "L", ring + 0.3, 1.0), t)
    place(st["pad"], pad_chord(["A2", "E3", "A3", "B3"], ring, 0.7, seed=42901, att=0.02, rel=0.8, cutoff=1200), t)


def music_ep04_tech():
    total = T_HIT + 2.6
    st, kicks, r = _buses(total), [], rng(43000)
    KD, H = lp(fade_end(_gb_kick(42001), 40), 900), hat(False, 42003)  # same kick body as the groove, darker
    lay = layout()
    for b, (sect, k, n, ch) in enumerate(lay):
        base = sect.rstrip("2")
        for s, v in ([(0, .62)] if base in ("intro", "break") else [(0, .62), (10 if base != "B" else 8, .4)]):
            place(st["drums"], stereo(KD), _at(b, s), v)
            kicks.append(_at(b, s))
        if base != "break":
            for s in ((8,) if base == "C-halftime" else (4, 12)):
                place(st["drums"], stereo(rim(43010, 0.38), -0.1), _at(b, s))
        for s in (2, 6, 10, 14):
            place(st["drums"], stereo(H, 0.3), _at(b, s), 0.12 * r.uniform(0.9, 1.08))
        if base == "B":
            for s in range(0, 16, 2):
                place(st["perc"], stereo(shaker(43020 + s, .7 if s % 4 else .4), -0.4), _at(b, s), 0.06)
        f = note_hz(ROOT[ch])
        for s, ln, v in ([(0, 14, .7)] if base in ("intro", "break") else [(0, 9, .7), (10, 5, .5)]):
            place(st["bass"], stereo(b808(f, ln * S16 - 0.012, v, drive=1.4)), _at(b, s))
        rt = RIFF[ch][0][1]  # soft synth pulse on 8ths instead of the guitar
        for s in range(0, 16, 2):
            t = T(0.22)
            p = lp(saw(np.full(len(t), note_hz(rt))) + 0.5 * saw(np.full(len(t), note_hz(rt) * 1.5), 0.2), 480) * np.minimum(1, t / 0.004) * np.exp(-t / 0.06)
            place(st["riff"], stereo(fade_end(p, 30), -0.2 if s % 4 else 0.2), _at(b, s), 0.8 if s % 4 == 0 else 0.5)
        place(st["pad"], pad_chord(PADS[ch], BAR - 0.05, 0.8, seed=42100 + b, att=0.08, rel=0.12, cutoff=700), b * BAR)
        if base in ("B", "C-halftime") and k % 4 == 3:
            place(st["lead"], stereo(synth_pluck(note_hz(ARP[ch][0]), 0.6), 0.4), _at(b, 6))
    place(st["drums"], stereo(KD), T_HIT, .7)
    kicks.append(T_HIT)
    place(st["bass"], stereo(b808(note_hz("A1"), 1.9, .75, drive=1.4)), T_HIT)
    place(st["pad"], pad_chord(["A2", "E3", "A3", "B3"], 1.7, 0.9, seed=43901, att=0.02, rel=0.8, cutoff=900), T_HIT)
    y = _mix(st, kicks, total, -18.1, dict(bass=0.46, riff=0.38, lead=0.16, pad=0.6), max_drive=1.6)
    info = {**GRID, "key": "A minor (same chord per bar as ep04_groove)", "firstHitSec": 0.0, "downbeatSec": 0.0, "downbeatFrame": 0.0,
            "hitSec": r4(T_HIT), "hitFrame": fr(T_HIT), "bars": BARS, "swingSec": SWING, "sections": sections_info(),
            "voiceBand": "1-4 kHz almost empty: no guitar or snare; kick/pulse/pad low-passed under 1 kHz, only a soft rim and light hats above",
            "notes": "Bar grid, chords and sections identical to ep04_groove: play both from the same start frame and crossfade on any bar line. Deliberately ~3.5 LU quieter than the groove: use the SAME volume multiplier on both."}
    return y, "Sparse low-energy version of ep04_groove for technical explanations (118 BPM, A minor): soft kick pulse, gentle 808, low-passed synth 8ths, quiet pad, rim and light offbeat hats; no snare, no guitar", info


def music_ep04_resolve():
    t_res = 2 * BAR
    total = 8.0
    st, kicks = _buses(total), []
    KD, SD, H = fade_end(_gb_kick(42001), 40), fade_end(_gb_snare(42002), 40), hat(False, 42003)
    for b, ch in enumerate(["F", "G"]):
        for s, v in [(0, 1.0), (6, .75), (10, .85)]:
            place(st["drums"], stereo(KD), _at(b, s), v)
            kicks.append(_at(b, s))
        for s in (4, 12):
            place(st["drums"], stereo(SD), _at(b, s), .85)
            place(st["drums"], stereo(clap_hi(42005, .5), .15), _at(b, s))
        for s in range(0, 16, 2):
            place(st["drums"], stereo(H, .3), _at(b, s), .16 if s % 4 else .11)
        for s, ln in [(0, 5), (6, 4), (10, 5)]:
            place(st["bass"], stereo(b808(note_hz(ROOT[ch]), ln * S16 - .012, 1.0 if s == 0 else .85)), _at(b, s))
        rf = RIFF[ch]
        for j, (s, nm, kd, v) in enumerate(rf):
            end = rf[j + 1][0] if j + 1 < len(rf) else 16
            place(st["riff"], riff_note(nm, kd, (end - s) * S16 - .012, v), _at(b, s))
        for j, s in enumerate([0, 3, 6, 10]):
            place(st["lead"], stereo(synth_pluck(note_hz(ARP[ch][j]), .8), (-.45, .45)[j % 2]), _at(b, s))
        place(st["pad"], pad_chord(PADS[ch], BAR - .05, .6, seed=44100 + b, att=.04, rel=.12, cutoff=900), b * BAR)
    for s, v in [(13, .35), (14, .5), (15, .65)]:
        place(st["drums"], stereo(SD), _at(1, s), v * .8)
    place(st["tex"], air_swell(BAR / 2, 44200) * .5, 1.5 * BAR)
    _final_hit(st, kicks, t_res, KD, SD, 3.0, big=1.2)
    for j, nm in enumerate(["A4", "E5", "A5"]):
        place(st["lead"], stereo(synth_pluck(note_hz(nm), .9), -.4 + .4 * j), t_res)
    y = _mix(st, kicks, total, -14.6, dict(bass=.44, riff=.80, lead=.22, pad=.5), fade_tail=2.0)
    info = {**GRID, "key": "A minor (F5 | G5 | A5)", "downbeatSec": 0.0, "downbeatFrame": 0.0,
            "hits": [{"name": "bar 1 (F5)", "sec": 0.0, "frame": 0.0}, {"name": "bar 2 (G5)", "sec": r4(BAR), "frame": fr(BAR)},
                     {"name": "RESOLVE hit (A5: kick, snare, crash, 808, let-ring chord)", "sec": r4(t_res), "frame": fr(t_res)}],
            "resolveSec": r4(t_res), "resolveFrame": fr(t_res),
            "notes": "Starts on a downbeat (no pickup); follows ep04_groove or ep04_tech on any bar line. Land the logo on resolveFrame. Ring-out faded by the end."}
    return y, "Final phrase for Ep04 (118 BPM, A minor): two groove bars F5 -> G5 with a snare pickup, then the RESOLVE hit on A5 (kick, crash, 808, ringing guitar-like chord) for the logo", info


MUSIC4 = {"ep04_groove": music_ep04_groove, "ep04_tech": music_ep04_tech, "ep04_resolve": music_ep04_resolve}


# ============================================================== SFX


def sfx_throttle_rolloff():
    d, t0 = 1.05, 0.15
    t = T(d)
    rpm = 1900 + 2300 * np.where(t < t0, 1.0, np.exp(-(t - t0) / 0.38))
    thr = 0.55 * (1 - 0.75 * smoothstep((t - t0) / 0.55))
    res = [(82, 3, 1.6), (205, 4, 0.8), (560, 3, 0.35), (1300, 3, 0.12)]  # ~225 cc single, road exhaust
    eng = g._rpm_engine(rpm, 0.5, res, 45001, thr, lpf=1900)
    eng = np.tanh(2.5 * eng / np.abs(eng).max())  # round off the firing spikes
    w = smoothstep((t - t0) / 0.5)
    eng = eng * (1 - w) + lp(eng, 900) * w * 1.35  # duller once the throttle is shut
    intake = bp(noise(len(t), 45002, "pink"), 250, 1200) * 0.05 * (0.2 + thr)
    y = (eng + intake) * np.minimum(1, t / 0.03) * np.clip((d - t) / 0.45, 0, 1) ** 1.2
    y = reverb(stereo(y), rt=0.4, wet=0.08, seed=45003)
    return y, t0, "Calm ~225 cc single-cylinder easing off: steady ~4200 rpm, throttle closes at 0.15 s (sync), pitch and brightness fall to ~2100 rpm and fade by ~1 s; no revving", "engine"


def _click(f, tau, seed, body=0.0):
    t = T(0.12)
    y = sine(np.full(len(t), f)) * np.exp(-t / tau) + 0.4 * sine(np.full(len(t), f * 1.83)) * np.exp(-t / (tau * 0.6))
    y += bp(noise(len(t), seed), 1500, 7000) * np.exp(-t / 0.0018) * 0.25
    if body:
        y += body * sine(np.full(len(t), 260.0)) * np.exp(-t / 0.014)
    return fade_end(y * np.minimum(1, t / 0.0004), 20)


def sfx_brake_squeeze():
    d = 0.8
    t = T(d)
    y = np.zeros(len(t))
    place(y, _click(900, 0.006, 45101, 0.8) * 0.22, 0.02)  # lever takes up its free play
    creak = lp(noise(len(t), 45102, "pink"), 500) * np.exp(-0.5 * ((t - 0.10) / 0.04) ** 2) * 0.12
    env = smoothstep((t - 0.09) / 0.12) * np.clip((d - t) / 0.45, 0, 1) ** 1.3
    hiss = bp(noise(len(t), 45103, "pink"), 700, 3800) * env * 0.16 * (1 + 0.12 * np.sin(2 * np.pi * 17 * t))
    y += creak + hiss
    y = reverb(stereo(lp(y, 6000)), rt=0.25, wet=0.06, seed=45104)
    return y, 0.20, "Front brake squeeze: soft lever take-up click at 0.02 s, then a gentle pad-on-disc hiss that is fully on at 0.20 s (sync) and fades by 0.8 s; no squeal, no tonal ring", "foley"


def sfx_fork_compress():
    d = 0.55
    t = T(d)
    env = np.where(t < 0.16, smoothstep(t / 0.16), np.exp(-(t - 0.16) / 0.09))
    fc = np.interp(t, [0, 0.16, d], [1100, 480, 330])
    oil = stft_shape(noise(len(t), 45201, "pink"), g.bell_gain(fc, 1.3)) * env * 0.7
    thump = sine(np.interp(t, [0, 0.12, 0.3, d], [105, 105, 68, 62])) * np.where(t < 0.13, 0, 1 - np.exp(-np.maximum(t - 0.13, 0) / 0.012)) * np.exp(-np.maximum(t - 0.13, 0) / 0.055) * 0.55
    y = fade_end(oil + thump, 80)
    y = reverb(stereo(y), rt=0.25, wet=0.05, seed=45202)
    return y, 0.16, "Oil-damped fork dive: damping-oil 'shff' swells as the fork compresses, soft low thump at full compression 0.16 s (sync), settles by 0.5 s; no spring noise", "foley"


def sfx_abs_modulate():
    d, rate = 1.25, 12.0
    y = np.zeros((2, N(d)))
    for k in range(14):
        tp = T(0.075)
        v = [0.8, 0.95][k % 2] * (1 - 0.4 * smoothstep((k - 9) / 5))
        p = sine(88 + 50 * np.exp(-tp / 0.008)) * np.exp(-tp / 0.018) * 0.8 + 0.35 * sine(np.full(len(tp), 215.0)) * np.exp(-tp / 0.013)
        p += bp(noise(len(tp), 45301 + k), 350, 1500) * np.exp(-tp / 0.012) * 0.32
        place(y, stereo(fade_end(p * np.minimum(1, tp / 0.003), 20) * v, 0.0), k / rate)
    y += stereo(bp(noise(N(d), 45330, "pink"), 300, 1400) * 0.018 * smoothstep(T(d) / 0.05) * np.clip((d - T(d)) / 0.3, 0, 1))
    y = reverb(lp(y, 2500), rt=0.25, wet=0.06, seed=45331)
    return y, 0.0, "ABS working: 14 soft rounded hydraulic pulses at 12 per second (0.00-1.08 s) over a faint fluid hiss, easing off at the end; sync = first pulse", "foley"


def sfx_sensor_tick():
    t = T(0.09)
    y = (np.sin(2 * np.pi * 2350 * t) + 0.12 * np.sin(2 * np.pi * 4700 * t)) * smoothstep(t / 0.002) * np.exp(-np.maximum(t - 0.008, 0) / 0.010)
    return stereo(fade_end(y, 20)), 0.0, "Tiny clean electronic blip (2.35 kHz sine, ~20 ms, dry) for wheel-speed sensor readings", "ui"


def sfx_timer_tick():
    y = np.zeros(N(0.16))
    place(y, _click(3100, 0.0045, 45401) * 0.8, 0.0)
    place(y, _click(1250, 0.007, 45402, 0.5) * 0.45, 0.0)
    y = reverb(stereo(y), rt=0.18, wet=0.04, seed=45403)
    return y, 0.0, "Clean single stopwatch tick: small dry escapement click with a little case body (1 file = 1 tick; repeat it for a count)", "ui"


def sfx_tyre_roll_loop():
    Ls = 6.0
    L = N(Ls)
    t = np.arange(L) / SR
    sway = 1 + 0.10 * np.sin(2 * np.pi * t / Ls + 0.6) + 0.05 * np.sin(2 * np.pi * 3 * t / Ls)
    road = np.stack([bpc(circ_noise(L, 45501 + c, "pink"), 160, 1300) for c in range(2)]) * 0.16
    mid = bpc(circ_noise(L, 45505, "pink"), 160, 1100) * 0.2
    low = lp_circular(circ_noise(L, 45503, "brown"), 150, 2) * 0.16
    air = bpc(circ_noise(L, 45504, "pink"), 1800, 5000) * 0.02
    y = (road + stereo(mid + low + air)) * sway + _crunch_events(L, 25, 45510, 900, 2600, 0.035, (3, 8))
    y = hp_circular(reverb_circular(y, rt=0.3, wet=0.06, seed=45506), 45)
    return y, 0.0, "6 s seamless loop: gentle tyre roll on smooth asphalt (steady low-mid hush, faint grit, slow sway); no tread whine, no skid", "foley", True


def _slowmo(seed, rev):
    d, pk = 0.75, 0.45
    t = T(d)
    p = np.clip(t / pk, 0, 1)
    f = 420 * (110 / 420) ** smoothstep(p) if not rev else 110 * (420 / 110) ** smoothstep(p)
    env = smoothstep(p) ** 1.5 * np.where(t < pk, 1.0, np.exp(-np.maximum(t - pk, 0) / 0.09))
    air = stft_shape(noise(len(t), seed, "pink"), g.bell_gain(f * 4, 1.3)) * env * 0.35
    tone = (sine(f) + 0.25 * sine(f * 2)) * env * 0.22
    y = fade_end(stereo(air, (0.3 - 0.3 * p) * (1 if rev else -1)) + stereo(tone), 120)
    return reverb(y, rt=0.6, wet=0.14, seed=seed + 1), pk


def sfx_slowmo_in():
    y, pk = _slowmo(45601, False)
    return y, pk, "Subtle slow-motion entry: soft air and a low tone sinking over 0.45 s; sync 0.45 s = time is fully slowed", "transition"


def sfx_slowmo_out():
    y, pk = _slowmo(45611, True)
    return y, pk, "Subtle return from slow motion: soft air and a low tone rising over 0.45 s; sync 0.45 s = back at normal speed", "transition"


def sfx_distance_grow():
    d, end = 1.25, 1.05
    t = T(d)
    p = np.clip(t / end, 0, 1)
    f = 220 * 2 ** smoothstep(p)  # A3 -> A4, in the episode key
    env = smoothstep(t / 0.12) * (0.25 + 0.75 * p ** 1.5) * np.where(t < end, 1.0, np.exp(-np.maximum(t - end, 0) / 0.05))
    y = (sine(f) + 0.22 * sine(2 * f) + 0.06 * sine(3 * f)) * env
    y += 0.25 * sine(f * 1.003, 0.3) * env
    y = fade_end(y, 80) + bp(noise(len(t), 45701, "pink"), 500, 2500) * env * p * 0.03
    y = reverb(stereo(fade_end(y, 60)), rt=0.5, wet=0.12, seed=45702)
    return y, end, "Soft rising tone A3 -> A4 for a growing stopping-distance bar: starts at 0.00 s, reaches full length at 1.05 s (sync), short release", "riser"


def sfx_clutch_click():
    y = np.zeros(N(0.2))
    place(y, _click(1500, 0.005, 45801, 0.7) * 0.8, 0.0)
    place(y, _click(2100, 0.003, 45802, 0.3) * 0.22, 0.045)
    y = reverb(stereo(y), rt=0.2, wet=0.05, seed=45803)
    return y, 0.0, "Small mechanical clutch-lever click (sync) with a tiny pivot settle at +45 ms", "foley"


SFX4 = {k[4:]: v for k, v in list(globals().items()) if k.startswith("sfx_")}
PEAK_TRIM = {"tyre_roll_loop": -7.6, "distance_grow": -6.0}  # steady sounds: at -3 dBFS peak they would be 4-5 LU louder than their ep03 siblings
NO_REFINE = {"brake_squeeze", "fork_compress"}  # sync is a designed swell point, not a transient


# ============================================================== main / checks


def run_sfx(name, fn):
    res = fn()
    y, sync, desc, cat = res[:4]
    loop = len(res) > 4 and res[4] is True
    y = finalize(y, peak_db=PEAK_TRIM.get(name, g.PEAK_DB), trim=not loop, fade_ms=0 if loop else 8.0, loop=loop)
    m = env_metrics(y)
    if cat not in ("riser", "engine", "transition") and not loop and name not in NO_REFINE:
        sync = onset_near(y, sync, win=0.03)
    return y, {"file": f"audio/sfx/{name}.wav", **m, "peakSec": round(min(sync, m["durationSec"]), 4),
               "description": desc, "category": cat, "episode": EPISODE, **({"loop": True} if loop else {})}


def _write_manifest(path, updates):
    manifest = json.loads(path.read_text())
    for name, entry in updates.items():
        assert name not in manifest or manifest[name].get("episode") == EPISODE, f"refusing to overwrite non-Ep04 asset {name}"
        manifest[name] = entry
    path.write_text(json.dumps(dict(sorted(manifest.items())), indent=1) + "\n")


def _read(e):
    y, sr = sf.read(str(ROOT_PATH / "public" / e["file"]), always_2d=True)
    assert sr == SR
    return y.T


def _db(x):
    return 20 * np.log10(x + 1e-12)


def _rms(x):
    return float(np.sqrt(np.mean(x ** 2)))


def _kick_offsets(mono, times):
    kl = lp(fade_end(_gb_kick(42001), 40)[: N(0.05)], 300)
    lo = np.concatenate([np.zeros(N(0.05)), lp(mono, 300), np.zeros(N(0.2))])
    out = []
    for tb in times:
        a = N(tb + 0.05 - 0.03)
        out.append((int(np.argmax(signal.correlate(lo[a:a + N(0.06) + len(kl)], kl, "valid"))) + a) / SR - 0.05 - tb)
    return np.abs(np.array(out)) * 1000


def check():
    sm, mm = json.loads((SFX_DIR / "manifest.json").read_text()), json.loads((MUS_DIR / "manifest.json").read_text())
    print(f"{'file':20s} {'ep':5s}{'dur s':>8s} {'peak':>6s} {'TP':>6s} {'RMS':>7s} {'LUFS':>7s} {'sync':>7s}")
    for man in (sm, mm):
        for name, e in sorted(man.items(), key=lambda q: (q[1].get("episode", ""), q[0])):
            if e.get("episode") not in ("ep03", EPISODE):
                continue
            y = _read(e)
            tp = _db(np.abs(signal.resample_poly(y, 4, 1, axis=1)).max())
            pk = np.abs(y).max()
            note = "" if pk < 0.999 and tp < 0 else "CLIP!"
            if e.get("loop"):
                s1, p1, s2, p2, h = seam_report(y)
                note += f" seam step {s1:.4f}/p99 {p1:.4f}, 2nd diff {s2:.4f}/{p2:.4f}, HF {h:.2f}x {'CLEAN' if s1 <= p1 and s2 <= p2 and h <= 1 else 'CHECK'}"
            print(f"{name:20s} {e['episode']:5s}{y.shape[1] / SR:8.3f} {_db(pk):6.2f} {tp:6.2f} {_db(_rms(y)):7.2f} {lufs(y):7.2f} {e.get('peakSec', e.get('hitSec', e.get('resolveSec', 0))):7.3f} {note}")
    G, Q = _read(mm["ep04_groove"]), _read(mm["ep04_tech"])
    R = _read(mm["ep04_resolve"])
    bars = [k * BAR for k in range(BARS + 1)]
    for nm, y, tt in (("groove", G, bars), ("tech", Q, bars), ("resolve", R, [0, BAR, 2 * BAR])):
        o = _kick_offsets(y.mean(axis=0), tt)
        F = np.abs(np.fft.rfft(y.mean(axis=0))) ** 2
        f = np.fft.rfftfreq(y.shape[1], 1 / SR)
        print(f"{nm}: kick on {len(tt)} bar lines, |offset| median {np.median(o):.2f} max {o.max():.2f} ms; 1-4 kHz share {100 * F[(f >= 1000) & (f <= 4000)].sum() / F.sum():.2f} %")
    # backbeat: high-band onset nearest to beats 2 and 4 in the full-kit sections
    h = np.abs(hp(G.mean(axis=0), 4500, 4))
    env = np.convolve(h, np.ones(48) / 48, "same")
    off = []
    for b, (s, k, n, c) in enumerate(layout()):
        if s[0] in "AB":
            for bt in (1, 3):
                a = N(b * BAR + bt * BEAT - 0.02)
                seg = env[a:a + N(0.045)]
                off.append((np.argmax(seg >= 0.5 * seg.max()) / SR - 0.02) * 1000)
    print(f"groove: snare on {len(off)} backbeats (A/B sections), offset min {min(off):.2f} max {max(off):.2f} ms")
    print("section LUFS groove/tech:", ", ".join(f"{s['name']} {lufs(G[:, N(s['startSec']):N(e['startSec'])]):.1f}/{lufs(Q[:, N(s['startSec']):N(e['startSec'])]):.1f}"
                                                for s, e in zip(sections_info()[:-1], sections_info()[1:])))
    # one-frame crossfade cuts between arbitrary bar lines, and one-beat linear crossfades groove <-> tech
    n1, r = N(1 / FPS), rng(1)
    p999 = np.percentile(np.abs(np.diff(G, axis=1)), 99.9)
    worst = 0.0
    for _ in range(200):
        a, b = N(r.integers(1, BARS) * BAR), N(r.integers(1, BARS) * BAR)
        w = np.linspace(0, 1, n1)
        j = np.concatenate([G[:, a - n1 - 10:a - n1], G[:, a - n1:a] * (1 - w) + G[:, b - n1:b] * w, G[:, b:b + 10]], axis=1)
        worst = max(worst, np.abs(np.diff(j, axis=1)).max())
    print(f"200 random bar cuts with a 1-frame crossfade: largest sample step {worst:.4f}; the uncut file's own maximum {np.abs(np.diff(G, axis=1)).max():.4f} (p99.9 {p999:.4f})")
    dip = []
    for b in range(1, BARS):
        a, L = N(b * BAR), N(BEAT)
        w = np.linspace(0, 1, L)
        x, q = G[:, a:a + L], Q[:, a:a + L]
        dip.append(_db(_rms(x * (1 - w) + q * w)) - _db(min(_rms(x), _rms(q))))
    print(f"groove->tech one-beat crossfade on every bar line: RMS vs the quieter of the two, min {min(dip):+.1f} dB, median {np.median(dip):+.1f} dB (well below 0 would mean cancellation)")


def main(argv):
    if argv[:1] == ["check"]:
        return check()
    if argv[:1] == ["sync-src"]:
        shutil.copy(SFX_DIR / "manifest.json", ROOT_PATH / "src" / "audio" / "sfx-manifest.json")
        shutil.copy(MUS_DIR / "manifest.json", ROOT_PATH / "src" / "audio" / "music-manifest.json")
        return None
    want = set(argv)
    unknown = want - {"sfx", "music"} - set(SFX4) - set(MUSIC4)
    assert not unknown, f"unknown items: {sorted(unknown)}"
    pick = lambda group, items: {k: f for k, f in items.items() if not want or group in want or k in want}
    upd = {}
    for name, fn in pick("sfx", SFX4).items():
        y, upd[name] = run_sfx(name, fn)
        g.write(SFX_DIR / f"{name}.wav", y)
        print(f"sfx  {name:20s} {upd[name]['durationSec']:6.3f}s  sync {upd[name]['peakSec']:.3f}  rms {upd[name]['rmsDb']:6.1f}")
    if upd:
        _write_manifest(SFX_DIR / "manifest.json", upd)
    upd = {}
    for name, fn in pick("music", MUSIC4).items():
        y, desc, info = fn()
        m = env_metrics(y)
        g.write(MUS_DIR / f"{name}.wav", y)
        upd[name] = {"file": f"audio/music/{name}.wav", **m, "description": desc, "loudnessLufs": round(lufs(y), 1), **info}
        print(f"mus  {name:20s} {m['durationSec']:6.2f}s  peak {m['peakDb']:.2f}  rms {m['rmsDb']:6.1f}  {lufs(y):6.1f} LUFS")
    if upd:
        _write_manifest(MUS_DIR / "manifest.json", upd)


if __name__ == "__main__":
    main(sys.argv[1:])
