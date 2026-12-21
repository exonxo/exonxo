#!/usr/bin/env python3
"""The R4GE Code — Episode 02 audio pack ("Every Riding Group Has These 5 Guys").

    python3 scripts/gen_audio_ep02.py              # everything in this file
    python3 scripts/gen_audio_ep02.py sfx | music  # subsets
    python3 scripts/gen_audio_ep02.py lighter_click ep02_groove   # named items

Additive to scripts/gen_audio.py (Episode 01): it imports that file's DSP primitives and only ever
writes the NEW names listed in SFX2 / MUSIC2 below. Episode 01 files are never touched; the two
manifests are re-read, the Ep02 entries added/updated, and written back (+ copied to src/audio/).

Everything is synthesised from oscillators / filtered noise / synthetic reverb (deterministic, fixed
seeds) EXCEPT the human reactions, which are built from cached source files in
public/audio/sfx/_src/ (see _src/SOURCES.json and docs/AUDIO.md §8):
  * group_laugh, group_groan, collective_sigh: layered takes of the six cast voices
    (Sarvam bulbul:v3, cached raw WAVs in _src/tts/, requested once; this script never calls the API)
  * sitcom_laugh (+ a quiet bed under group_laugh): "Lachkonserve 1.ogg", Wikimedia Commons, released
    into the PUBLIC DOMAIN by its author Sleepytomcat
  * collective_sigh (if present): ezwa's public-domain sigh recordings (Wikimedia Commons / PDSounds)

Output: 48 kHz 16-bit stereo WAV; SFX peak -3 dBFS, music -1.5 dBFS (sample peak).
Music grid: 110 BPM (beat 0.545455 s, bar 2.181818 s), G major family for every sting.
"""
from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

sys.dont_write_bytecode = True  # importing gen_audio must not leave scripts/__pycache__ behind
sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_audio as g  # noqa: E402  (Episode 01 generator: primitives only, its main() is not run)
from gen_audio import (N, SR, T, adsr, bp, brass, clap, env_metrics, expdec, finalize, hat, hp, hp_circular,  # noqa: E402
                       loop_xfade, lp, metal_partials, noise, note_hz, onset_near, place, pluck, reson,
                       reverb, reverb_circular, rng, sat, saw, sine, smoothstep, square, stereo, stft_shape,
                       timpani, _fft_eq, _gb_crash, _gb_kick, _gb_snare, _gb_tom, _rpm_engine, _voice_dip)

SFX_DIR = g.SFX_DIR
MUS_DIR = g.MUS_DIR
SRC_DIR = SFX_DIR / "_src"

BPM = 110.0
BEAT = 60.0 / BPM
BAR = 4 * BEAT
S16 = BEAT / 4

# ============================================================== shared instruments (Ep02 kit)


def ep_note(f, dur, vel=1.0, tau=1.1, gate=None, seed=0):
    """Electric-piano (tine) note: FM with a decaying index + a short 'bark' partial."""
    t = T(dur)
    idx = (0.9 * vel + 0.4) * np.exp(-t / 0.22)
    y = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * t)) * np.exp(-t / tau)
    y += 0.18 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.35)
    y += 0.10 * vel * np.sin(2 * np.pi * 13.9 * f * t) * np.exp(-t / 0.006)
    env = np.minimum(1, t / 0.002)
    if gate is not None:
        env = env * np.where(t < gate, 1.0, np.exp(-(t - gate) / 0.05))
    return y * env * vel


def ep_chord(names, dur, vel=1.0, gate=None, strum=0.008, tau=1.1, seed=0):
    out = np.zeros((2, N(dur + strum * len(names))))
    r = rng(seed)
    for k, nm in enumerate(names):
        place(out, stereo(ep_note(note_hz(nm), dur, vel * r.uniform(0.85, 1.0), tau, gate), (k - 1.5) * 0.25), k * strum)
    return out / max(1, len(names)) * 2.0


def mallet(f, dur=0.7, vel=1.0, tau=0.28):
    """Marimba-ish bar: fundamental + 3.93x and 9.2x modes, tiny stick click."""
    t = T(dur)
    y = sine(np.full(len(t), f)) * np.exp(-t / tau) + 0.32 * sine(np.full(len(t), 3.93 * f)) * np.exp(-t / 0.045) \
        + 0.08 * sine(np.full(len(t), 9.2 * f)) * np.exp(-t / 0.012)
    y[: N(0.002)] += np.linspace(0.3, 0, N(0.002))
    return y * np.minimum(1, t / 0.001) * vel


def woodblock(f=1100.0, vel=1.0, seed=0):
    t = T(0.16)
    y = sine(np.full(len(t), f)) * np.exp(-t / 0.028) + 0.45 * sine(np.full(len(t), 2.72 * f)) * np.exp(-t / 0.012)
    y += hp(noise(len(t), seed), 3000) * np.exp(-t / 0.0015) * 0.5
    return y * np.minimum(1, t / 0.0004) * vel


def shaker(seed=0, vel=1.0):
    t = T(0.09)
    y = bp(noise(len(t), seed), 5500, 15000) * np.minimum(1, t / 0.012) * np.exp(-t / 0.025)
    return y * vel


def bass_note(f, dur, vel=1.0, tail=0.03, tau=None, glide_from=None):
    tt = T(dur + tail)
    gate = np.where(tt < dur, 1.0, np.exp(-(tt - dur) / 0.008)) if tau is None else np.exp(-tt / tau)
    env = np.minimum(1, tt / 0.003) * (0.65 + 0.35 * np.exp(-tt / 0.08)) * gate
    ff = np.full(len(tt), f) if glide_from is None else f + (glide_from - f) * np.exp(-tt / 0.05)
    y = 0.8 * sine(ff) + 0.45 * lp(saw(ff), 700)
    return sat(y * env * 1.4, 1.5) * vel


def clap_hi(seed=0, vel=1.0):
    """Clap mostly above the voice band (crack > 2.5 kHz)."""
    return hp(clap(seed, 0.25), 2500) * vel


def varispeed(x, rate):
    """Read x at a time-varying rate (array, 1 = normal). Changes pitch and speed together (tape)."""
    x = np.asarray(x)
    pos = np.concatenate([[0.0], np.cumsum(rate)[:-1]])
    pos = pos[pos < x.shape[-1] - 1]
    idx = np.arange(x.shape[-1])
    if x.ndim == 2:
        return np.stack([np.interp(pos, idx, c) for c in x])
    return np.interp(pos, idx, x)


def loop_events(L, fn, times, seed=0):
    """Place one-shot events into a loop buffer with wrap-around (seamless)."""
    out = np.zeros((2, L))
    for k, tt in enumerate(times):
        place(out, fn(k, tt), tt, wrap=True)
    return out


def lp_circular(x, f, order=2):
    """Butterworth-magnitude low-pass in the FFT domain (circular): keeps loops seamless."""
    x = np.asarray(x)
    n = x.shape[-1]
    fr = np.fft.rfftfreq(n, 1 / SR)
    gn = 1 / np.sqrt(1 + (fr / f) ** (2 * order))
    return np.fft.irfft(np.fft.rfft(x, axis=-1) * gn, n, axis=-1)


def raised_cos_edges(y, ms):
    n = N(ms / 1000)
    w = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n))
    y = y.copy()
    y[..., :n] *= w
    y[..., -n:] *= w[::-1]
    return y


# ============================================================== SFX — foley / UI / comic


def sfx_alarm_clock():
    """Old twin-bell wind-up alarm: hammer at ~17 Hz alternating between two bells, body rattle."""
    d, ring_end = 2.7, 2.2
    n = N(d)
    rate = 17.0
    tr_a, tr_b, clack = np.zeros(n), np.zeros(n), np.zeros(n)
    r = rng(5001)
    k, tt = 0, 0.0
    while tt < ring_end:
        i = N(tt)
        v = r.uniform(0.8, 1.0) * (0.8 + 0.2 * min(1, tt / 0.15))
        (tr_a if k % 2 == 0 else tr_b)[i] = v
        clack[i] = v
        tt += 1 / rate * r.uniform(0.96, 1.04)
        k += 1
    bell = lambda f0, s: metal_partials(f0, [1.0, 2.32, 2.76, 4.1, 5.4, 6.9], [0.45, 0.3, 0.25, 0.14, 0.1, 0.06],
                                       [1, 0.5, 0.6, 0.3, 0.25, 0.12], 0.9, s)
    ya = signal.fftconvolve(tr_a, bell(2340.0, 5002))[:n]
    yb = signal.fftconvolve(tr_b, bell(2610.0, 5003))[:n]
    hit = hp(noise(N(0.006), 5004), 2000) * expdec(N(0.006), 0.0012)
    yc = signal.fftconvolve(clack, hit)[:n] * 0.9
    # tinny body rattle: band noise excited by every hammer stroke
    rattle = bp(noise(n, 5006), 1200, 5000) * np.convolve(clack, np.exp(-np.arange(N(0.02)) / N(0.006)))[:n] * 0.25
    y = mix(stereo(ya, -0.25), stereo(yb, 0.25), stereo(yc + rattle, 0.0))
    y = lp(reverb(y, rt=0.5, wet=0.14, seed=5007), 9000)
    return y, 0.0, "Old twin-bell wind-up alarm clock: hammer ~17 Hz between two bells for 2.2 s, rattle, 0.5 s ring-out", "foley"


def mix(*parts):
    return g.mix(*parts)


def sfx_clock_tick_loop():
    L = N(2.0)
    def tick(k, tt):
        f = 3300 if k == 0 else 2500
        t = T(0.05)
        exc = hp(noise(len(t), 5100 + k), 1500) * np.exp(-t / 0.0012)
        y = exc + reson(exc, f, 12) * 2.0 + 0.6 * reson(exc, f * 0.47, 8)
        return stereo(y * (1.0 if k == 0 else 0.8), 0.05)
    out = loop_events(L, tick, [0.25, 1.25])  # seam sits in the quiet between tock and tick
    out = reverb_circular(out, rt=0.35, wet=0.2, seed=5103)
    return out, 0.25, "2 s seamless loop: wall-clock 'tick' at 0.25 s (sync) and 'tock' at 1.25 s (1 tick/s)", "foley", True


def sfx_censor_beep_short():
    y = raised_cos_edges(sine(np.full(N(0.35), 1000.0)), 2.0)
    return y, 0.0, "Classic TV censor bleep: pure 1 kHz sine, 0.35 s, 2 ms raised-cosine edges", "comedic", "beep"


def sfx_censor_beep_long():
    y = raised_cos_edges(sine(np.full(N(0.6), 1000.0)), 2.0)
    return y, 0.0, "Classic TV censor bleep: pure 1 kHz sine, 0.60 s, 2 ms raised-cosine edges", "comedic", "beep"


def _paper_rip(d=0.45, seed=5201):
    n = N(d)
    t = np.arange(n) / SR
    r = rng(seed)
    env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.7 * (0.6 + 0.4 * t / d)
    dens = 250 + 900 * env
    imp = (r.uniform(0, 1, n) < dens / SR) * r.uniform(0.3, 1.0, n) * np.sign(r.uniform(-1, 1, n))
    fib = hp(np.convolve(imp, np.exp(-np.arange(40) / 6.0))[:n], 1800)
    hiss = bp(noise(n, seed + 1), 1500, 9000) * 0.35
    y = (fib * 1.2 + hiss) * env
    return y * np.minimum(1, t / 0.01)


def _rubber_stamp(seed=5301):
    t = T(0.5)
    thump = sine(55 + 70 * np.exp(-t / 0.02)) * np.exp(-t / 0.06)
    desk = reson(np.pad(noise(N(0.004), seed), (0, len(t) - N(0.004))), 190, 6) * 3 + reson(np.pad(noise(N(0.004), seed + 1), (0, len(t) - N(0.004))), 430, 8) * 1.5
    slap = bp(noise(len(t), seed + 2), 250, 2200) * np.exp(-t / 0.012) * 0.8
    y = sat(thump * 1.3 + desk * np.exp(-t / 0.05) + slap, 1.3)
    return y * np.minimum(1, t / 0.0006)


def sfx_paper_rip():
    y = reverb(_paper_rip(), rt=0.3, wet=0.1, seed=5202)
    return y, 0.0, "Paper rip (fibrous crackle + hiss), 0.45 s; sync = start", "comedic"


def sfx_rubber_stamp():
    y = reverb(_rubber_stamp(), rt=0.35, wet=0.12, seed=5302)
    return y, 0.0, "Rubber stamp thud on a desk (itinerary stamps: DELAYED / EXTENDED); sync = impact", "comedic"


def sfx_contract_cancel():
    y = np.zeros((2, N(1.2)))
    place(y, stereo(_paper_rip(0.45, 5401), 0.15), 0.0, 0.8)
    place(y, stereo(_rubber_stamp(5402), 0.0), 0.62)
    y = reverb(y, rt=0.35, wet=0.12, seed=5403)
    return y, 0.62, "'Contract terminated': paper rip 0-0.45 s, then rubber-stamp thud; sync = stamp at 0.62 s", "comedic"


def sfx_camera_timer_beeps():
    times = [0.0, 0.5, 1.0] + [1.5 + 0.125 * k for k in range(7)]
    y = np.zeros(N(2.4))
    for tt in times:
        t = T(0.06)
        b = (sine(np.full(len(t), 2000.0)) + 0.2 * sine(np.full(len(t), 4000.0))) * np.minimum(1, t / 0.002) * np.minimum(1, (0.06 - t) / 0.004)
        place(y, b, tt)
    y = reverb(y, rt=0.3, wet=0.1, seed=5501)
    return y, times[-1], "Camera self-timer: 3 slow beeps (0, 0.5, 1.0 s) then 7 fast (1.5-2.25 s), 2 kHz; sync = LAST beep (2.25 s) -> put camera_shutter ~0.15 s after", "ui"


def _snap_click(seed, f=2800, body=900, g=1.0):
    t = T(0.06)
    exc = hp(noise(len(t), seed), 2000) * np.exp(-t / 0.0007)
    return (exc + reson(exc, f, 15) * 1.5 + reson(exc, body, 6) * 1.2) * g


def sfx_tripod_open():
    y = np.zeros((2, N(1.9)))
    for k, (t0, ln) in enumerate([(0.0, 0.2), (0.5, 0.18), (0.95, 0.16)]):
        t = T(ln)
        fc = 900 * (2.2 ** (t / ln))
        slide = stft_shape(noise(len(t), 5601 + k, "pink"), lambda f, tt, fc=fc, t=t: np.exp(-0.5 * (np.log2(np.maximum(f, 1) / np.interp(tt, t, fc)) * 1.8) ** 2), 512)
        slide *= np.sin(np.pi * t / ln) ** 0.6 * 0.35
        place(y, stereo(slide, -0.3 + 0.3 * k), t0)
        place(y, stereo(_snap_click(5610 + k, 2700 + 300 * k, 850 + 60 * k), -0.3 + 0.3 * k), t0 + ln)
    # legs spread: two quick plastic/metal clacks
    place(y, stereo(_snap_click(5620, 2100, 600, 0.8) + 0.3 * metal_partials(3200, [1, 2.4], [0.03, 0.015], [1, 0.4], 0.06, 5621), 0.2), 1.45)
    place(y, stereo(_snap_click(5622, 2300, 650, 0.7), -0.2), 1.53)
    y = reverb(y, rt=0.35, wet=0.12, seed=5630)
    return y, 0.2, "Tripod: three telescoping leg slides each ending in a flip-lock snap (0.20, 0.68, 1.11 s) + leg-spread clacks (1.45 s); sync = first lock", "foley"


def sfx_drone_hum():
    Ls = 4.0
    L = N(Ls)
    t = np.arange(L) / SR
    out = np.zeros((2, L))
    for k, (f0, pan) in enumerate([(186.0, -0.5), (193.0, 0.5), (199.0, -0.2), (207.0, 0.3)]):
        f0 = round(f0 * Ls) / Ls
        fm = 1 + 0.008 * np.sin(2 * np.pi * (k + 1) * t / Ls + k)  # zero-mean: integer cycles kept
        ph = np.cumsum(f0 * fm) / SR + 0.23 * k + 0.11  # staggered rotor phases (periodicity kept)
        y = sum((1 / h ** 0.9) * np.sin(2 * np.pi * h * ph) for h in range(1, 14))
        out += stereo(y * (0.8 + 0.2 * np.sin(2 * np.pi * (k + 2) * t / Ls)), pan)
    whine = np.sin(2 * np.pi * (round(1240 * Ls) / Ls) * t) * 0.05
    X = N(0.5)
    air = bp(noise(L + X, 5701, "pink"), 250, 5000)
    out = lp_circular(out, 5000) / 8 + stereo(whine, 0.0) + loop_xfade(stereo(air), L, X) * 0.12
    out = hp_circular(out, 120)
    return out, 0.0, "4 s seamless loop: soft quadcopter hover (4 rotors ~186-207 Hz blade-pass + harmonics, faint motor whine, airflow)", "foley", True


def sfx_crickets():
    Ls = 6.0
    L = N(Ls)
    r = rng(5801)
    out = np.zeros((2, L))
    for c, (fc, pan, gain, period) in enumerate([(4400, -0.55, 1.0, 0.62), (4750, 0.5, 0.7, 0.5), (4100, 0.1, 0.45, 0.75)]):
        def chirp(k, tt, fc=fc, pan=pan, gain=gain, c=c):
            n_p = 3 + (k + c) % 2
            y = np.zeros(N(0.15))
            for p in range(n_p):
                tp = T(0.014)
                pulse = sine(np.full(len(tp), fc * (1 + 0.01 * p))) * np.sin(np.pi * tp / 0.014) ** 2
                place(y, pulse, p * 0.03)
            return stereo(y * gain * r.uniform(0.75, 1.0), pan)
        base = np.arange(r.uniform(0, 0.3), Ls, period)
        times = (base + r.uniform(-0.04, 0.04, len(base))) % Ls
        out += loop_events(L, chirp, list(times))
    X = N(0.6)
    bed = lp(noise(L + X, 5810, "pink"), 1500) * 0.03
    out = out + loop_xfade(stereo(bed), L, X)
    out = reverb_circular(out, rt=0.9, wet=0.2, seed=5811)
    out = hp_circular(out, 80)
    return out, 0.0, "6 s seamless loop: three field crickets chirping (4.1-4.75 kHz) over a faint night bed — the comic 'no reply' silence", "ambience", True


def sfx_toolkit_open():
    y = np.zeros((2, N(1.6)))
    r = rng(5901)
    # zip: accelerating tooth clicks + scrape, panned L->R
    tt, k = 0.0, 0
    while tt < 0.55:
        rate = 110 + 160 * tt / 0.55
        c = _snap_click(5902 + k, r.uniform(3500, 5500), r.uniform(1400, 1900), r.uniform(0.25, 0.45))
        place(y, stereo(c, -0.6 + 1.2 * tt / 0.55), tt)
        tt += 1 / rate
        k += 1
    sc = bp(noise(N(0.55), 5950), 2000, 8000) * np.sin(np.pi * T(0.55) / 0.55) * 0.12
    place(y, stereo(sc, 0.0), 0.0)
    # flap rustle
    ru = bp(noise(N(0.2), 5951, "pink"), 300, 3000) * np.sin(np.pi * T(0.2) / 0.2) ** 2 * 0.3
    place(y, stereo(ru, 0.1), 0.62)
    # tools clatter (sockets, spanners)
    for j in range(7):
        f0 = r.uniform(1500, 4800)
        m = metal_partials(f0, [1, 1.58, 2.31, 3.7], [r.uniform(0.08, 0.3), 0.08, 0.05, 0.03], [1, .6, .4, .25], 0.5, 5960 + j)
        m[: N(0.002)] += hp(noise(N(0.002), 5970 + j), 3000)
        place(y, stereo(m, r.uniform(-0.5, 0.5)), 0.85 + j * r.uniform(0.02, 0.045), r.uniform(0.25, 0.55))
    y = reverb(y, rt=0.4, wet=0.12, seed=5980)
    return y, 0.85, "Tool roll / kit: zip open (0-0.55 s), flap rustle, metal tool clatter at 0.85 s (sync)", "foley"


def sfx_ratchet_clicks():
    y = np.zeros((2, N(1.5)))
    r = rng(6001)
    for s, t0 in enumerate([0.0, 0.45, 0.9]):
        for k in range(9):
            c = _snap_click(6002 + s * 10 + k, r.uniform(3300, 3800), r.uniform(1100, 1300), 0.6 + 0.4 * (k == 0))
            place(c, 0.25 * metal_partials(6200, [1, 1.7], [0.01, 0.006], [1, .5], 0.03, 6050 + k), 0.0)
            place(y, stereo(c, 0.1), t0 + k * 0.036)
    y = reverb(y, rt=0.25, wet=0.1, seed=6090)
    return y, 0.0, "Socket ratchet: 3 strokes x 9 pawl clicks (~28 clicks/s) at 0.0, 0.45, 0.9 s", "foley"


def sfx_achievement_ok():
    y = np.zeros((2, N(1.0)))
    for k, (nm, tt) in enumerate([("D6", 0.0), ("G6", 0.07), ("B6", 0.14)]):
        m = mallet(note_hz(nm), 0.8, [0.7, 0.8, 1.0][k], tau=0.25)
        place(y, stereo(m, (k - 1) * 0.3), tt)
    sh = hp(noise(N(0.5), 6101), 8000) * np.exp(-T(0.5) / 0.12) * np.minimum(1, T(0.5) / 0.05) * 0.06
    place(y, stereo(sh, 0.2), 0.12)
    y = reverb(y, rt=0.7, wet=0.2, seed=6102)
    return y, 0.0, "Subtle success: soft mallet D6-G6-B6 (70 ms apart) + faint shimmer — quieter sibling of achievement_unlocked", "ui"


def sfx_dry_percussion_hit():
    y = woodblock(1150, 0.8, 6201)
    t = T(0.16)
    rim = sine(330 * (1 + 0.2 * np.exp(-t / 0.004))) * np.exp(-t / 0.02) * 0.5 + hp(noise(len(t), 6202), 2500) * np.exp(-t / 0.003) * 0.6
    y = y + rim
    return y, 0.0, "Dry woodblock + rimshot 'tok' (comic punctuation), no reverb", "comedic"


def sfx_water_bottle_open():
    y = np.zeros((2, N(1.0)))
    r = rng(6301)
    tt = 0.0
    for k in range(7):  # tamper ring snapping
        place(y, stereo(_snap_click(6302 + k, r.uniform(2400, 3600), r.uniform(700, 1000), r.uniform(0.5, 1.0) * (1.0 if k == 0 else 0.7)), 0.1), tt)
        tt += r.uniform(0.012, 0.03)
    hiss = bp(noise(N(0.25), 6320), 3000, 10000) * np.exp(-T(0.25) / 0.06) * 0.08
    place(y, stereo(hiss, 0.1), 0.05)
    scr = bp(noise(N(0.3), 6321), 1200, 5000) * (0.5 + 0.5 * np.sin(2 * np.pi * 38 * T(0.3)) ** 2) * np.sin(np.pi * T(0.3) / 0.3) * 0.12
    place(y, stereo(scr, 0.1), 0.2)
    for k in range(6):  # bottle crinkle
        c = reson(np.pad(hp(noise(N(0.002), 6330 + k), 1000), (0, N(0.04))), r.uniform(1500, 4000), 6) * r.uniform(0.2, 0.4)
        place(y, stereo(c, r.uniform(-0.3, 0.4)), 0.58 + r.uniform(0, 0.25))
    y = reverb(y, rt=0.3, wet=0.1, seed=6340)
    return y, 0.0, "Plastic water bottle: seal-ring cracks (sync 0.0) + tiny hiss + cap scrape + bottle crinkle", "foley"


def sfx_lighter_click():
    """Flint wheel rasp (0-28 ms) -> spark snap (sync) -> brief gas 'fff'. Total < 120 ms."""
    n = N(0.105)
    t = np.arange(n) / SR
    r = rng(6401)
    y = np.zeros(n)
    rasp_n = N(0.028)
    tr = t[:rasp_n]
    imp = (r.uniform(0, 1, rasp_n) < 3500 / SR) * r.uniform(0.3, 1, rasp_n) * np.sign(r.uniform(-1, 1, rasp_n))
    rasp = bp(np.convolve(imp, np.exp(-np.arange(12) / 3.0))[:rasp_n], 2500, 11000) * (tr / 0.028) ** 1.5 * 0.55
    y[:rasp_n] += rasp
    i0 = rasp_n
    m = n - i0
    ts = t[:m]
    exc = hp(noise(m, 6402), 3000) * np.exp(-ts / 0.0005)
    snap = exc * 1.6 + reson(exc, 4600, 9) * 1.8 + reson(exc, 1900, 12) * 1.0  # spark + lighter hood ring
    gas = bp(noise(m, 6403), 600, 4000) * np.minimum(1, ts / 0.004) * np.exp(-ts / 0.022) * 0.22
    y[i0:] += snap + gas
    y *= np.minimum(1, (0.105 - t) / 0.012)  # fade to 0 at 105 ms
    y = stereo(y, 0.05)
    return y, 0.028, "Lighter: flint-wheel rasp (0-28 ms) -> SPARK SNAP at 28 ms (sync) -> tiny gas 'fff'; ~0.1 s total, dry — cuts through silence", "foley", "dry"


def sfx_schedule_error():
    y = np.zeros(N(0.6))
    for k, (f, tt) in enumerate([(330.0, 0.0), (247.0, 0.2)]):
        t = T(0.17)
        b = square(np.full(len(t), f)) * (0.6 + 0.4 * (np.sin(2 * np.pi * 28 * t) > 0)) * np.minimum(1, t / 0.003) * np.minimum(1, (0.17 - t) / 0.01)
        b = lp(g.crush(b, 6, 16000), 5000)
        place(y, b, tt)
    y = reverb(y, rt=0.25, wet=0.08, seed=6501)
    return y, 0.0, "Comic UI error 'eh-ehh': two descending buzzy square blips (E4, B3) with 28 Hz growl", "ui"


def sfx_racing_countdown():
    times = [0.0, BEAT, 2 * BEAT]
    go = 3 * BEAT
    y = np.zeros(N(go + 0.9))
    for tt in times:
        t = T(0.16)
        b = lp(square(np.full(len(t), 880.0)), 4000) * np.minimum(1, t / 0.003) * np.minimum(1, (0.16 - t) / 0.01)
        place(y, b * 0.8, tt)
    t = T(0.6)
    b = lp(square(np.full(len(t), 1760.0)), 6000) * np.minimum(1, t / 0.003) * np.clip((0.6 - t) / 0.08, 0, 1)
    place(y, b, go)
    y = reverb(y, rt=0.5, wet=0.12, seed=6601)
    return y, go, f"Racing countdown: 3 beeps A5 at 0, {BEAT:.3f}, {2 * BEAT:.3f} s (one beat each at 110 BPM) + high GO (A6, 0.6 s) at {go:.3f} s = sync", "game"


# ============================================================== SFX — engines


def sfx_motorcycle_arrival():
    """CB350RS-style long-stroke single: approach -> roll off -> downshift blip -> stop -> idle -> off."""
    d = 7.4
    t = T(d)
    stop, off = 3.2, 5.3
    keys_t = [0.0, 1.2, 1.6, 1.95, 2.08, 2.3, 2.7, stop, off]
    keys_r = [3300, 3400, 2300, 2100, 3300, 2500, 1800, 1050, 1000]
    rpm = np.interp(t, keys_t, keys_r)
    idle_wob = 1 + 0.03 * np.sin(2 * np.pi * 1.1 * t) * (t > stop)
    rpm = rpm * idle_wob
    rpm = np.where(t < off, rpm, 1000 * np.exp(-(t - off) / 0.35))
    rpm = signal.filtfilt(*signal.butter(2, 10, fs=SR), rpm)
    thr = np.interp(t, [0, 1.2, 1.5, 1.95, 2.02, 2.15, 2.3, stop, off, off + 0.05], [0.7, 0.7, 0.15, 0.1, 0.9, 0.2, 0.1, 0.3, 0.3, 0])
    eng = _rpm_engine(np.maximum(rpm, 1), 0.5, [(72, 3, 1.8), (190, 4, 0.7), (560, 3, 0.3), (1300, 3, 0.12)], 6701, np.clip(thr, 0, 1), lpf=2200)
    eng = eng * np.where(rpm < 330, 0, 1)
    eng /= np.abs(eng).max()
    dist = np.interp(t, [0, stop], [0.15, 1.0])
    dist = np.where(t > stop, 1.0, dist) ** 1.3
    tyre = bp(noise(len(t), 6702, "pink"), 250, 2500) * 0.15 * np.clip((stop - t) / 1.0, 0, 1) * dist
    brake = sine(np.full(len(t), 2950.0)) * np.exp(-((t - 2.95) / 0.12) ** 2) * 0.03
    y = eng * dist + tyre + brake
    y = stft_shape(y, lambda f, tt: 1 / (1 + (f / (700 + 4500 * np.interp(tt, t, dist))) ** 2))
    tick = np.zeros(len(t))
    place(tick, _snap_click(6703, 2200, 500, 0.5) * 0.6, 6.0)  # side-stand
    place(tick, metal_partials(3400, [1, 2.3], [0.02, 0.01], [1, 0.5], 0.08, 6704) * 0.07, 6.6)  # cooling tick
    pan = np.interp(t, [0, stop], [0.75, -0.05])
    y = stereo(y, pan) + stereo(tick, -0.05)
    y = reverb(y, rt=0.8, wet=0.14, seed=6705)
    return y, stop, f"Single-cylinder (CB350RS-style thump) arrives from the right: cruise -> roll-off -> downshift blip (2.05 s) -> STOP at {stop} s (sync) -> idle -> engine OFF at {off} s -> side-stand 6.0 s, cooling tick", "engine"


def sfx_engine_rev_r15():
    """High-revving 155 cc 4-stroke single (R15 style): three sharp blips, rasp up to ~11k rpm."""
    d = 1.9
    t = T(d)
    keys_t = [0.0, 0.05, 0.18, 0.42, 0.5, 0.68, 0.98, 1.05, 1.15, 1.55, 1.9]
    keys_r = [1500, 1500, 9500, 3200, 3000, 11000, 2600, 2500, 7600, 1500, 1450]
    rpm = np.interp(t, keys_t, keys_r)
    rpm = signal.filtfilt(*signal.butter(2, 18, fs=SR), rpm)
    thr = np.clip(np.gradient(rpm) * SR / 50000, 0, 1)
    thr = np.clip(signal.filtfilt(*signal.butter(2, 25, fs=SR), thr), 0, 1)
    eng = _rpm_engine(rpm, 0.5, [(140, 4, 1.0), (430, 5, 0.75), (1250, 3, 0.45), (2600, 3, 0.18)], 6801, thr, lpf=5500)
    eng /= np.abs(eng).max()
    intake = stft_shape(noise(len(t), 6802, "pink"), lambda f, tt: np.exp(-0.5 * (np.log2(np.maximum(f, 1) / np.interp(tt, t, rpm / 60 * 3)) * 1.4) ** 2))
    y = eng * (0.55 + 0.45 * rpm / 11000) + intake * (0.08 + 0.5 * thr)
    y *= np.clip((d - t) / 0.3, 0, 1) ** 1.5
    y = sat(y * 1.5, 1.6)
    y = reverb(y, rt=0.6, wet=0.1, seed=6803)
    return y, 0.18, "Chaprii's R15-style high-revving 4-stroke single: 3 sharp blips (tops 0.18 s, 0.68 s = biggest ~11k rpm, 1.15 s); sync = first top", "engine"


# ============================================================== SFX — ambience loops


def _bird_chirp(seed, f0, f1, dur, harm=0.2):
    t = T(dur)
    f = f0 + (f1 - f0) * (t / dur) ** 0.7
    y = sine(f) + harm * sine(2 * f)
    return y * np.sin(np.pi * t / dur) ** 1.5


def _koel(seed, base):
    """Asian koel 'ku-OO' (two-note rising whistle)."""
    out = np.zeros(N(0.6))
    place(out, _bird_chirp(seed, base * 0.95, base * 1.0, 0.18, 0.1), 0.0)
    place(out, _bird_chirp(seed + 1, base * 1.15, base * 1.32, 0.32, 0.1), 0.2, 1.1)
    return out


def _horn(seed, f1, f2, dur):
    t = T(dur)
    h = (square(np.full(len(t), f1)) + 0.8 * square(np.full(len(t), f2))) * np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.04)
    return lp(h, 1300)


def sfx_morning_ambience():
    Ls = 16.0
    L = N(Ls)
    X = N(1.0)
    n = L + X
    t = np.arange(n) / SR
    r = rng(7001)
    # distant city traffic (brown rumble with slow swells) + a faint hiss layer
    traffic = lp(noise(n, 7002, "brown"), 320) * (0.7 + 0.3 * np.sin(2 * np.pi * t / 5.3) ** 2)
    traffic = traffic + bp(noise(n, 7003, "pink"), 300, 1500) * 0.06
    out = loop_xfade(stereo(traffic * 0.5, -0.1), L, X)
    ev = np.zeros((2, L))
    # sparrow / bulbul chatter clusters
    for c in range(14):
        t0 = r.uniform(0, Ls)
        pan = r.uniform(-0.8, 0.8)
        for k in range(r.integers(3, 7)):
            f0 = r.uniform(3000, 5200)
            ch = _bird_chirp(7100 + c * 10 + k, f0, f0 * r.uniform(0.75, 1.3), r.uniform(0.03, 0.07))
            place(ev, stereo(ch * r.uniform(0.15, 0.35), pan), (t0 + k * r.uniform(0.06, 0.12)) % Ls, wrap=True)
    # myna-ish whistles
    for c in range(4):
        t0 = r.uniform(0, Ls)
        f0 = r.uniform(1600, 2600)
        ch = _bird_chirp(7200 + c, f0, f0 * r.uniform(1.2, 1.5), r.uniform(0.12, 0.2), 0.3)
        place(ev, stereo(ch * 0.18, r.uniform(-0.6, 0.6)), t0, wrap=True)
    # koel calling in the distance (3 rising calls)
    for k in range(3):
        place(ev, stereo(lp(_koel(7300 + k, 1150 * (1.06 ** k)), 3000) * 0.22, 0.55), 4.0 + k * 0.85, wrap=True)
    # distant horns (Kolkata!)
    for k, (tt, f1, f2, dl) in enumerate([(2.2, 415, 523, 0.25), (2.55, 415, 523, 0.18), (9.4, 370, 466, 0.4), (13.1, 440, 554, 0.22)]):
        place(ev, stereo(_horn(7400 + k, f1, f2, dl) * 0.05, r.uniform(-0.7, 0.7)), tt, wrap=True)
    # far conch (shankh): brassy ~ D4 with a swell, very distant
    tc = T(2.6)
    fcn = 293.7 * (1 + 0.012 * np.sin(2 * np.pi * 4.5 * tc) * smoothstep(tc / 0.8)) * (1 + 0.03 * smoothstep(tc / 0.4))
    conch = sum((0.7 ** h) * np.sin(2 * np.pi * (h + 1) * np.cumsum(fcn) / SR) for h in range(8))
    conch = lp(conch, 1600) * np.sin(np.pi * np.clip(tc / 2.6, 0, 1)) ** 0.8
    place(ev, stereo(conch * 0.06, -0.5), 10.5, wrap=True)
    out = out + ev
    out = reverb_circular(out, rt=1.4, wet=0.25, seed=7500)
    out = hp_circular(out, 40)
    return out, 0.0, "16 s seamless loop: Kolkata dawn — sparrow/bulbul chatter, myna whistles, distant koel (4 s), far city traffic + faint horns, a far conch (10.5 s)", "ambience", True


def sfx_rest_area_ambience():
    Ls = 12.0
    L = N(Ls)
    X = N(1.0)
    n = L + X
    t = np.arange(n) / SR
    r = rng(7601)
    hum = lp(noise(n, 7602, "brown"), 400) * 0.6 + bp(noise(n, 7603, "pink"), 200, 2500) * 0.08
    wind = bp(noise(n, 7604, "pink"), 400, 4000) * (0.4 + 0.6 * np.sin(2 * np.pi * t / 6.0 + 1) ** 2) * 0.12
    out = loop_xfade(stereo(hum * 0.5, 0.2) + stereo(wind, -0.3), L, X)
    ev = np.zeros((2, L))
    # vehicles passing on the highway behind (swelling band noise with a falling centre = doppler-ish)
    for k, (tt, d, gain, f_hi) in enumerate([(1.0, 3.0, 0.5, 1200), (5.0, 2.2, 0.3, 2200), (8.0, 3.4, 0.55, 1000)]):
        tv = T(d)
        fc = f_hi * (0.55 ** (tv / d))
        v = stft_shape(noise(len(tv), 7610 + k, "pink"), lambda f, ttt, fc=fc, tv=tv: np.exp(-0.5 * (np.log2(np.maximum(f, 1) / np.interp(ttt, tv, fc)) * 0.9) ** 2), 1024)
        v = v * np.exp(-((tv - d / 2) / (d / 4)) ** 2) * gain
        place(ev, stereo(v, np.linspace(-0.7, 0.7, len(tv)) * (1 if k % 2 == 0 else -1)), tt, wrap=True)
    # crow caws (harsh buzzy formants)
    for k, tt in enumerate([3.2, 3.65, 10.2]):
        tc = T(0.28)
        f0 = 520 * (1 - 0.15 * tc / 0.28)
        caw = saw(f0) * np.sin(np.pi * tc / 0.28) ** 0.5
        caw = reson(caw, 1200, 3) + 0.6 * reson(caw, 2200, 4)
        place(ev, stereo(lp(caw, 3500) * 0.08, 0.6), tt, wrap=True)
    # distant truck air-horn
    place(ev, stereo(_horn(7650, 220, 277, 0.7) * 0.04, -0.6), 6.6, wrap=True)
    out = out + ev
    out = reverb_circular(out, rt=1.0, wet=0.2, seed=7660)
    out = hp_circular(out, 40)
    return out, 0.0, "12 s seamless loop: highway rest area — steady road hum, wind, vehicles passing (1, 5, 8 s), crow caws, a distant truck horn", "ambience", True


# ============================================================== SFX — stings (110 BPM, G major family)


def sfx_sting_latif():
    """Sleepy: lazy EP arpeggio that tape-slows and sags flat (detuned slow-down)."""
    n = N(2.4)
    src = np.zeros((2, n))
    for k, nm in enumerate(["G3", "B3", "D4", "F#4", "A4"]):
        place(src, stereo(ep_note(note_hz(nm), 1.8, 0.8, tau=1.2), (k - 2) * 0.2), k * S16 * 1.6)
    place(src, stereo(bass_note(note_hz("G2"), 1.2, 0.6, tau=0.6), 0.0), 0.0, 0.5)
    t = np.arange(n) / SR
    rate = 1 - 0.40 * smoothstep((t - 0.35) / 1.6) + 0.02 * np.sin(2 * np.pi * 3.0 * t) * smoothstep((t - 0.3) / 0.5)
    y = varispeed(src, rate)
    y = lp(y, 3500)
    y = reverb(y, rt=1.0, wet=0.2, seed=8001)
    m = y.shape[1]
    tt = np.arange(m) / SR
    y *= np.clip((2.5 - tt) / 0.6, 0, 1)
    return y, 0.0, "Late Latif intro sting (~2.4 s): lazy G-maj9 EP arpeggio that tape-slows and sags ~9 semitones flat by ~2 s (sleepy)", "sting"


def _dhol(kind, seed, vel=1.0):
    t = T(0.5)
    if kind == "dagga":  # bass head: deep boom with pitch drop
        y = sine(70 + 60 * np.exp(-t / 0.03)) * np.exp(-t / 0.16) + 0.3 * bp(noise(len(t), seed), 80, 400) * np.exp(-t / 0.02)
        y = sat(y * 1.4, 1.4)
    else:  # tilli: thin stick on the treble head
        exc = noise(len(t), seed) * np.exp(-t / 0.003)
        y = reson(exc, 520, 9) * 2.5 + reson(exc, 1180, 10) * 1.6 + hp(exc, 2500) * 0.9
        y *= np.exp(-t / 0.06) * 4.0
    return y * np.minimum(1, t / 0.0005) * vel


def _tumbi(f, dur, vel, seed):
    """Bright single-string pluck (tumbi-like): very bright Karplus string with a little pitch dip on attack."""
    y = pluck(f, dur, bright=1.0, seed=seed)
    y = hp(y, 500) * expdec(T(dur), 0.18) * vel
    return reson(y, f * 4, 4) * 0.6 + y


def sfx_sting_chaprii():
    """Cheeky desi-street swagger: an ORIGINAL dhol bounce + tumbi-like riff, then a bass drop."""
    n = N(3.2)
    out = np.zeros((2, n))
    trip = BEAT / 3  # bhangra-ish triplet swing
    pat = [(0, "dagga", 1.0), (0, "tilli", 0.6), (2, "tilli", 0.7), (3, "dagga", 0.75), (5, "tilli", 0.8),
           (6, "dagga", 1.0), (6, "tilli", 0.5), (8, "tilli", 0.7), (9, "dagga", 0.7), (10, "tilli", 0.6), (11, "tilli", 0.85)]
    for k, (st, kind, v) in enumerate(pat):
        place(out, stereo(_dhol(kind, 8100 + k, v * (1.0 if kind == "tilli" else 0.6)), 0.15 if kind == "tilli" else -0.1), st * trip)
    riff = [(0, "D6", 0.8), (1, "D6", 0.5), (2, "E6", 0.7), (3, "G6", 0.9), (5, "E6", 0.6), (6, "D6", 0.8), (8, "B5", 0.7), (9, "D6", 0.6), (11, "G5", 0.9)]
    for k, (st, nm, v) in enumerate(riff):
        place(out, stereo(_tumbi(note_hz(nm), 0.4, v * 2.2, 8200 + k), 0.35), st * trip)
    drop = 3 * BEAT  # beat 4: everything stops for the drop
    t = T(1.4)
    sub = sine(note_hz("G1") * (1 + 1.0 * np.exp(-t / 0.08)) * (1 - 0.25 * smoothstep(t / 1.2))) * np.exp(-t / 0.55)
    place(out, stereo(sat(sub * 1.5, 1.6), 0.0), drop, 0.9)
    place(out, stereo(_gb_kick(8301, 1.0), 0.0), drop)
    place(out, stereo(_dhol("dagga", 8302, 1.0), 0.0), drop, 0.7)
    place(out, stereo(clap_hi(8303, 0.8), 0.1), drop)
    place(out, stereo(_tumbi(note_hz("G6"), 0.6, 2.2, 8304), 0.35), drop)
    out = reverb(out, rt=0.6, wet=0.12, seed=8305, tail=False)
    out = sat(out / np.abs(out).max(), 2.0)  # glue: dhol transients vs the sustained drop
    out *= np.clip((3.2 - np.arange(n) / SR) / 0.4, 0, 1)
    return out, 0.0, f"Chaprii intro sting (~3 s): original dhol bounce (triplet swing, 110 BPM) + bright tumbi-like G riff, then a sub BASS DROP on beat 4 ({3 * BEAT:.3f} s)", "sting"


def sfx_sting_creator():
    n = N(2.4)
    out = np.zeros((2, n))
    shutter = g.sfx_camera_shutter()[0]
    shutter = stereo(shutter)
    for k, st in enumerate([0, 2, 3, 6, 8, 9, 10]):
        place(out, shutter * 2.5 * [1.0, 0.7, 0.8, 0.9, 0.7, 0.75, 0.85][k], st * S16)
    place(out, stereo(_gb_kick(8401, 0.35)), 0.0)
    place(out, stereo(_gb_kick(8402, 0.3)), 6 * S16)
    place(out, stereo(clap_hi(8403, 0.7), -0.1), 4 * S16)
    place(out, stereo(clap_hi(8404, 0.8), 0.1), 12 * S16)
    for k, nm in enumerate(["G6", "B6", "D7", "G7", "B7"]):
        place(out, stereo(g.fm_bell(note_hz(nm), 1.2, 3.5, 1.5, 0.4, 0.05) * 0.25, -0.6 + 0.3 * k), 12 * S16 + k * 0.045)
    sp = hp(noise(N(1.0), 8410), 7000) * np.exp(-T(1.0) / 0.25) * 0.15
    place(out, stereo(sp, 0.3), 12 * S16)
    out = reverb(out, rt=0.9, wet=0.18, seed=8411)
    out = sat(out / np.abs(out).max() * 1.0, 3.0)  # tame the shutter transients so the sting has body
    return out, 0.0, f"Content Creator intro sting (~2.3 s): camera-shutter rhythm on 16ths + light kick/clap, then a sparkle arpeggio G6-B7 at {12 * S16:.3f} s", "sting"


def sfx_sting_plan():
    n = N(3.2)
    out = np.zeros((2, n))
    ch1 = [note_hz(x) for x in ["G2", "D3", "G3", "B3"]]
    ch2 = [note_hz(x) for x in ["G2", "E3", "G3", "C4"]]
    a = brass(ch1, N(1.4), attack=0.12, seed=8501, bright=0.5) * adsr(N(1.4), 0.12, 0.3, 0.8, 0.3)
    b = brass(ch2, N(0.8), attack=0.08, seed=8502, bright=0.5) * adsr(N(0.8), 0.08, 0.2, 0.8, 0.25)
    c = brass(ch1, N(1.6), attack=0.1, seed=8503, bright=0.6) * adsr(N(1.6), 0.1, 0.3, 0.75, 1.0)
    place(out, a, 0.0)
    place(out, b, 2 * BEAT)
    place(out, c, 3 * BEAT)
    place(out, stereo(timpani(note_hz("G2"), 1.6, 0.9, 8504), -0.1), 0.0, 0.6)
    place(out, stereo(timpani(note_hz("D2"), 1.2, 0.6, 8505), -0.1), 2 * BEAT, 0.4)
    place(out, stereo(timpani(note_hz("G2"), 1.6, 0.8, 8506), -0.1), 3 * BEAT, 0.55)
    out = lp(out, 2500)
    out = reverb(out, rt=1.8, wet=0.22, seed=8507, tail=False)
    out *= np.clip((3.2 - np.arange(n) / SR) / 0.5, 0, 1)
    return out, 0.0, f"Man With a Plan intro sting (~3.2 s): calm low brass G - C/G - G with soft timpani (hits 0, {2 * BEAT:.3f}, {3 * BEAT:.3f} s): dependable, quietly heroic", "sting"


def sfx_sting_nomad():
    n = N(3.2)
    src = np.zeros((2, n))
    place(src, ep_chord(["E3", "G3", "B3", "D4"], 1.6, 0.8, tau=1.5, strum=0.03, seed=8601), 0.0)  # Cmaj9 (no root)
    place(src, ep_chord(["D3", "G3", "A3", "B3", "E4"], 1.6, 0.75, tau=1.5, strum=0.04, seed=8602), 2 * BEAT + 0.04)  # G6/9
    place(src, stereo(bass_note(note_hz("C2"), 1.0, 0.6, tau=0.5)), 0.0, 0.6)
    place(src, stereo(bass_note(note_hz("G1"), 1.2, 0.6, tau=0.6)), 2 * BEAT + 0.04, 0.6)
    place(src, stereo(_gb_kick(8603, 0.6)), 0.0)
    place(src, stereo(_gb_snare(8604, 0.4), 0.05), BEAT + 0.05)  # laid-back (late) snare
    place(src, stereo(_gb_kick(8605, 0.45)), 2 * BEAT + 0.04)
    place(src, stereo(_gb_snare(8606, 0.35), 0.05), 3 * BEAT + 0.07)
    t = np.arange(n) / SR
    wow = 1 + 0.006 * np.sin(2 * np.pi * 0.7 * t) + 0.002 * np.sin(2 * np.pi * 6.5 * t)
    y = varispeed(src, wow)
    y = lp(hp(y, 60), 3200)
    m = y.shape[1]
    r = rng(8607)
    crackle = (r.uniform(0, 1, m) < 18 / SR) * r.uniform(-1, 1, m)
    crackle = hp(np.convolve(crackle, np.exp(-np.arange(30) / 5.0))[:m], 1500) * 0.25
    hiss = hp(noise(m, 8608), 4000) * 0.006
    y = y + stereo(crackle + hiss, 0.0)
    y = reverb(y, rt=1.1, wet=0.18, seed=8609, tail=False)
    y *= np.clip((m / SR - np.arange(m) / SR) / 0.6, 0, 1)
    return y, 0.0, "Nicotine Nomad intro sting (~3.2 s): lazy lo-fi — dusty EP Cmaj9 -> G6/9, wobbly tape, vinyl crackle, laid-back kick/snare", "sting"


def sfx_music_stop():
    """Comedic music interruption: a G-major groove chunk tape-stops to zero, then a needle-off zip + thunk."""
    n = N(1.0)
    src = np.zeros((2, n))
    place(src, ep_chord(["G3", "B3", "D4", "E4"], 0.9, 1.0, tau=0.6, strum=0.004, seed=8701), 0.0)
    place(src, stereo(bass_note(note_hz("G2"), 0.8, 1.0)), 0.0, 0.8)
    place(src, stereo(_gb_kick(8702, 1.0)), 0.0)
    place(src, stereo(_gb_snare(8703, 0.7)), 2 * S16)
    for k in range(6):
        place(src, stereo(hat(False, 8704), 0.2), k * S16, 0.15)
    t = np.arange(n) / SR
    rate = np.clip(1 - (t / 0.7) ** 1.3, 0.0, 1)
    y = varispeed(src, np.maximum(rate, 1e-4))
    stop_n = int(np.argmax(rate <= 0.02))
    y = y[:, :stop_n]
    y = y * np.clip((stop_n - np.arange(y.shape[1])) / N(0.05), 0, 1)
    out = np.zeros((2, y.shape[1] + N(0.35)))
    out[:, : y.shape[1]] += y
    zt = T(0.09)
    zip_ = bp(noise(len(zt), 8705), 800, 6000) * np.exp(-zt / 0.03) * 0.5
    place(out, stereo(zip_, 0.1), y.shape[1] / SR - 0.02)
    place(out, stereo(_snap_click(8706, 1800, 300, 0.6), 0.0), y.shape[1] / SR + 0.05)
    return out, 0.0, f"Tape-stop: a G-major groove chunk slows to a halt (~{stop_n / SR:.2f} s) + needle-off zip + thunk; sync = start (the moment the music 'breaks')", "comedic"


# ============================================================== SFX — human reactions (sources in _src/)


def _load(path, sr_out=SR):
    x, sr = sf.read(str(path), always_2d=True)
    x = x.T.astype(np.float64)
    if sr != sr_out:
        x = signal.resample_poly(x, sr_out, sr, axis=-1)
    return x


TTS_START = {"groan_varun": 0.95}  # varun's take opens with a stray quiet breath; the "Ohhh" starts at ~1.0 s


def _tts(name):
    x = _load(SRC_DIR / "tts" / f"{name}.wav").mean(axis=0)[N(TTS_START.get(name, 0.0)):]
    x = hp(x, 110)
    a = np.abs(x)
    thr = a.max() * 10 ** (-45 / 20)
    nz = np.where(a > thr)[0]
    x = x[max(0, nz[0] - N(0.01)): nz[-1] + N(0.03)]
    x = raised_cos_edges(x, 6)
    return x / np.abs(x).max()


def _lead_trim(x, rel_db=-30.0, pre=0.015):
    """Drop leading near-silence so the reaction starts right at the sync point (t = 0)."""
    a = np.abs(stereo(x)).max(axis=0)
    i = int(np.argmax(a > a.max() * 10 ** (rel_db / 20)))
    x = stereo(x)[:, max(0, i - N(pre)):].copy()
    x[:, : N(pre)] *= np.linspace(0, 1, N(pre))
    return x


def _fit(x, dur, fade=0.25):
    x = x[..., : N(dur)].copy()
    m = x.shape[-1]
    f = min(N(fade), m // 2)
    x[..., m - f:] *= np.linspace(1, 0, f) ** 1.5
    return x


def sfx_group_laugh():
    out = np.zeros((2, N(2.6)))
    layers = [("laugh_vijay", 0.00, 0.25, 1.00, 1.000), ("laugh_sunny", 0.07, -0.45, 0.85, 1.02),
              ("laugh_aditya", 0.13, 0.05, 0.80, 0.985), ("laugh_ashutosh", 0.04, -0.15, 0.55, 1.0),
              ("laugh_kabir", 0.20, 0.6, 0.70, 1.0), ("laugh_varun", 0.28, -0.65, 0.60, 0.98)]
    for name, t0, pan, gain, rate in layers:
        x = _tts(name)
        if rate != 1.0:
            x = signal.resample_poly(x, 1000, int(round(1000 * rate)))
        x = _fit(x, 2.0, 0.5)
        place(out, stereo(x * gain, pan), t0)
    out = out / 3.0
    bed = _load(SRC_DIR / "Lachkonserve_1.ogg")
    bed = lp(bed[:, N(0.45): N(0.45) + N(2.3)], 3800)
    bed = _fit(bed, 2.3, 0.8) / np.abs(bed).max()
    place(out, bed * 0.22, 0.0)
    out = reverb(out, rt=0.45, wet=0.12, seed=8801, tail=False)
    out = _fit(out, 2.5, 0.5)
    out = _lead_trim(out)
    return out, 0.0, "Small all-male group laugh (~2.4 s): six cast voices layered (Sarvam TTS takes, offsets/pans) over a quiet public-domain audience-laugh bed for breath/air", "crowd"


def sfx_group_groan():
    out = np.zeros((2, N(1.8)))
    layers = [("groan_varun", 0.00, -0.4, 0.9), ("groan_aditya", 0.04, 0.1, 0.85), ("groan_ashutosh", 0.07, 0.5, 0.8),
              ("groan_kabir", 0.11, -0.7, 0.4)]
    for name, t0, pan, gain in layers:
        x = _tts(name)
        if name == "groan_kabir":  # keep only his "Ohh" (the "no" read as a word)
            x = _fit(x, 0.36, 0.12)
        t = np.arange(len(x)) / SR
        x = varispeed(x, 1 - 0.10 * smoothstep(t / 1.0))  # disappointed downward sag
        x = _fit(x, 1.35, 0.45)
        place(out, stereo(x * gain, pan), t0)
    out = lp(out, 6000) / 2.2
    out = reverb(out, rt=0.45, wet=0.12, seed=8901, tail=False)
    out = _fit(out, 1.45, 0.3)
    out = _lead_trim(out)
    return out, 0.0, "Disappointed group groan (~1.4 s): 'Ohhh / Aaah / Haah / Oh' from four cast voices layered, pitch sagging downward", "crowd"


def sfx_collective_sigh():
    """Real public-domain breaths (ezwa) layered into a 'whole table exhales' sigh + one cast 'haah'."""
    out = np.zeros((2, N(2.4)))
    hm = _load(SRC_DIR / "Hm_and_sigh.flac").mean(axis=0)
    ex = hp(hm[N(3.52): N(5.9)], 120)  # the long unvoiced exhale in "Hm and sigh"
    ex = ex / np.abs(ex).max()
    for k, (rate, t0, pan, gain) in enumerate([(1.0, 0.0, -0.35, 0.9), (0.9, 0.06, 0.45, 0.7), (1.12, 0.12, 0.05, 0.6)]):
        x = signal.resample_poly(ex, int(round(100 / rate)), 100)  # rate < 1 -> lower + longer
        place(out, stereo(_fit(x, 1.9, 0.9) * gain, pan), t0)
    th = _load(SRC_DIR / "Three_sighs.flac").mean(axis=0)
    s3 = hp(th[N(6.12): N(7.15)], 120)
    s3 = signal.resample_poly(s3, 119, 100)  # ~3 semitones down (voiced 'uff' -> lower voice)
    place(out, stereo(_fit(s3 / np.abs(s3).max(), 1.0, 0.5) * 0.45, -0.6), 0.03)
    hh = _tts("groan_ashutosh")
    place(out, stereo(_fit(hh, 0.8, 0.4) * 0.3, 0.6), 0.08)
    out = lp(out, 9000)
    out = reverb(out, rt=0.4, wet=0.1, seed=9002, tail=False)
    out = _fit(out, 2.0, 0.9)
    out = _lead_trim(out)
    return out, 0.0, "Collective sigh (~2 s): a real public-domain exhale (ezwa, 'Hm and sigh') layered x3 at different pitches + a public-domain 'uff' (ezwa, 'Three sighs') + one cast 'haah'", "crowd"


def sfx_sitcom_laugh():
    x = _load(SRC_DIR / "Lachkonserve_1.ogg")
    x = x[:, N(0.15): N(4.6)]
    x = _lead_trim(_fit(x, 4.45, 1.6))
    return x, 0.0, "Classic audience/sitcom laugh (~4.4 s): 'Lachkonserve 1' (Wikimedia Commons, PUBLIC DOMAIN, by Sleepytomcat), trimmed; swell 0.1-0.6 s, peak ~0.6-2.6 s, decays", "crowd"


SFX2 = {k[4:]: v for k, v in list(globals().items()) if k.startswith("sfx_")}

# ============================================================== MUSIC


CH = {  # EP voicings
    "G6": ["G3", "B3", "D4", "E4"], "Em7": ["E3", "G3", "B3", "D4"], "Am7": ["G3", "A3", "C4", "E4"],
    "D9": ["F#3", "A3", "C4", "E4"], "Cmaj7": ["G3", "B3", "C4", "E4"], "Cm6": ["G3", "A3", "C4", "Eb4"],
    "Bm7": ["F#3", "A3", "B3", "D4"],
}
ROOTS = {"G6": "G2", "Em7": "E2", "Am7": "A2", "D9": "D2", "Cmaj7": "C2", "Cm6": "C2", "Bm7": "B1"}
ROOT_PATH = g.ROOT

HOOK_A = [  # 2-bar phrases, (16th step over 32, note, vel)
    [(0, "D5", 1.0), (3, "B4", .7), (6, "D5", .85), (8, "E5", 1.0), (10, "D5", .75), (14, "B4", .8),
     (18, "G4", .8), (20, "B4", .7), (23, "A4", .75), (26, "G4", .8), (28, "E4", .6)],
    [(0, "C5", 1.0), (3, "A4", .7), (6, "C5", .85), (8, "E5", 1.0), (10, "D5", .75), (14, "C5", .8),
     (18, "A4", .8), (20, "F#4", .7), (22, "A4", .75), (26, "D5", .9), (28, "C5", .7), (30, "A4", .6)],
]
HOOK_B = [
    [(0, "E5", .9), (2, "G5", .8), (6, "E5", .8), (10, "D5", .7), (12, "B4", .7),
     (16, "Eb5", .9), (18, "G5", .8), (22, "Eb5", .8), (26, "D5", .7), (28, "C5", .7)],
    [(0, "D5", .9), (4, "F#5", .8), (6, "D5", .8), (10, "B4", .7), (12, "A4", .7),
     (16, "A4", .8), (18, "C5", .8), (20, "D5", .85), (24, "F#5", .9), (26, "E5", .7), (28, "D5", .8)],
]
PROG_A = ["G6", "Em7", "Am7", "D9"]
PROG_B = ["Cmaj7", "Cm6", "Bm7", "D9"]


def music_ep02_groove():
    """Ep02 bed: playful instrumental hip-hop, 110 BPM, G major. 2-beat pickup, 58 bars, resolve on bar 59."""
    beat, s16, bar = BEAT, S16, BAR
    db = 2 * beat
    # v2 (2:13 cut): 14 four-bar phrases + 2-bar ending = 58 bars (~127 s) so the bar grid covers the whole episode
    plan = [("intro", PROG_A), ("A", PROG_A), ("A", PROG_A), ("B", PROG_B), ("B", PROG_B), ("A-sparse", PROG_A), ("A-sparse", PROG_A),
            ("B", PROG_B), ("B", PROG_B), ("A", PROG_A), ("A-sparse", PROG_A), ("A-sparse", PROG_A), ("B", PROG_B), ("A", PROG_A)]
    bars = len(plan) * 4 + 2
    t_res = db + bars * bar
    total = t_res + 2.6
    n = N(total)
    swing = 0.018
    r = rng(9101)

    def at(b, step):
        return db + b * bar + step * s16 + (swing if step % 2 else 0.0)

    # chord per bar + section map
    prog, sect = [], []
    for name, p in plan:
        for c in p:
            prog.append(c)
            sect.append(name)
    prog += ["Am7", "D9"]
    sect += ["ending", "ending"]
    assert len(prog) == bars

    drums = np.zeros((2, n))
    perc = np.zeros((2, n))
    bass = np.zeros(n)
    keys = np.zeros((2, n))
    hook = np.zeros((2, n))
    kick_times = []

    def K(tt, v=1.0):
        place(drums, _gb_kick(9102, v), tt)
        kick_times.append(tt)

    def SN(tt, v=1.0, seed=9103, withclap=True):
        place(drums, stereo(_gb_snare(seed, v), 0.0), tt)
        if withclap:
            place(drums, stereo(clap_hi(seed + 50, v * 0.7), 0.12), tt + 0.004)

    H = hat(False, 9104)
    HO = hat(True, 9105)

    # ---- pickup (2 beats): woodblock 'tok-tok', snare ghosts building, bass slide into G
    for st, kind, v in [(0, "wb_hi", 0.9), (1, "wb_lo", 0.6), (2, "wb_hi", 0.8), (3, "clap", 0.6), (4, "sn", 0.5),
                        (5, "sn", 0.6), (6, "sn", 0.75), (7, "sn", 0.9)]:
        tt = st * s16 + (swing if st % 2 else 0)
        if kind.startswith("wb"):
            place(perc, stereo(woodblock(1250 if kind == "wb_hi" else 880, v, 9110 + st), 0.3 if kind == "wb_hi" else -0.3), tt)
        elif kind == "clap":
            place(drums, stereo(clap_hi(9120, v), 0.0), tt)
        else:
            SN(tt, v, seed=9121 + st, withclap=False)
    place(bass, bass_note(note_hz("G2"), 2 * s16, 0.8, glide_from=note_hz("D2")), 6 * s16)

    for b in range(bars):
        ch, sc = prog[b], sect[b]
        nxt = prog[b + 1] if b + 1 < bars else "G6"
        last = b == bars - 1
        sparse = sc == "A-sparse"
        phrase_end = b % 8 == 7 and not last
        # kick
        kp = [0, 7, 10] if b % 2 == 0 else [0, 8, 10, 15]
        for s in kp:
            if last and s > 8:
                continue
            K(at(b, s), 1.0 if s == 0 else (0.6 if s == 15 else 0.85))
        # snare + clap backbeat, ghosts
        for s in (4, 12):
            if not (last and s == 12):
                SN(at(b, s), 0.95 if sc != "intro" else 0.8)
        if b % 2 == 1 and not last:
            place(drums, stereo(_gb_snare(9130, 0.2), 0.0), at(b, 7))
        # hats 8ths + open hat
        for s in range(0, 16, 2):
            if (phrase_end and s >= 12) or (last and s >= 8):
                continue
            if b % 4 == 1 and s == 14:
                place(drums, stereo(HO, -0.2), at(b, s), 0.16)
                continue
            place(drums, stereo(H, 0.3), at(b, s), 0.15 * (0.9 if s % 4 == 0 else 0.55) * r.uniform(0.9, 1.08))
        # shaker 16ths (accent on the 'and's)
        for s in range(16):
            if last and s >= 8:
                continue
            v = [0.35, 0.5, 0.9, 0.5][s % 4] * r.uniform(0.85, 1.1)
            place(perc, stereo(shaker(9140 + (b * 16 + s) % 37, v), -0.35), at(b, s), 0.12)
        # woodblock: playful call/response (not in sparse bars)
        if not sparse and not last:
            wb = [(3, 1250, 0.7), (6, 880, 0.55)] if b % 2 == 0 else [(11, 1250, 0.6), (13, 880, 0.5), (14, 1250, 0.7)]
            for s, f, v in wb:
                place(perc, stereo(woodblock(f, v, 9150 + s), 0.35 if f > 1000 else -0.35), at(b, s), 0.55)
        if phrase_end:  # small fill: woodblock + snare ghosts
            for s, v in [(12, 0.4), (13, 0.5), (14, 0.65), (15, 0.8)]:
                place(drums, stereo(_gb_snare(9160 + s, v), 0.0), at(b, s))
            place(perc, stereo(woodblock(1250, 0.8, 9170), 0.3), at(b, 14), 0.6)
            place(perc, stereo(woodblock(880, 0.8, 9171), -0.3), at(b, 15), 0.6)
        if last:  # bar 42: beats 3-4 fill into the resolve (toms + woodblocks)
            toms = {"hi": note_hz("D3"), "mid": note_hz("B2"), "lo": note_hz("G2")}
            for s, kind, v in [(8, "hi", 0.8), (9, "wb", 0.6), (10, "mid", 0.8), (11, "wb", 0.6), (12, "lo", 0.9),
                               (13, "s", 0.6), (14, "s", 0.75), (15, "s", 0.9)]:
                if kind == "s":
                    SN(at(b, s), v, seed=9180 + s, withclap=False)
                elif kind == "wb":
                    place(perc, stereo(woodblock(1250, v, 9190 + s), 0.3), at(b, s), 0.7)
                else:
                    place(drums, stereo(_gb_tom(toms[kind], 9195, v), {"hi": 0.3, "mid": 0.0, "lo": -0.3}[kind]), at(b, s))
        # bass: bouncy with octave pops and a chromatic approach into the next root
        root = note_hz(ROOTS[ch])
        nroot = note_hz(ROOTS[nxt])
        bpat = [(0, 3, 0), (3, 2, 0), (6, 2, 12), (8, 2, 7), (10, 2, 0), (12, 2, 12), (14, 2, None)]
        for s, ln, semi in bpat:
            if last and s > 8:
                continue
            if semi is None:
                f = nroot * 2 ** (-1 / 12)
                while f > root * 1.5:
                    f /= 2
                while f < root * 0.7:
                    f *= 2
            else:
                f = root * 2 ** (semi / 12)
            if last and s == 8:
                ln = 4
            place(bass, bass_note(f, ln * s16 - 0.02, 1.0 if s in (0, 8) else 0.85), at(b, s))
        # keys: offbeat EP stabs (A sections), sustained + stab (B sections), softer in sparse bars
        if sc in ("B",):
            place(keys, ep_chord(CH[ch], bar * 0.9, 0.6, tau=1.6, strum=0.012, seed=9200 + b), at(b, 0))
            place(keys, ep_chord(CH[ch], 0.3, 0.5, gate=0.12, seed=9300 + b), at(b, 10))
        elif not last:
            for s in (2, 6, 10, 14):
                if sc == "intro" and s in (6, 14):
                    continue
                vv = 0.55 if sparse else 0.7
                place(keys, ep_chord(CH[ch], 0.3, vv * (1.0 if s in (2, 10) else 0.8), gate=0.11, seed=9400 + b * 4 + s // 4), at(b, s))
        else:
            place(keys, ep_chord(CH[ch], 0.3, 0.7, gate=0.11, seed=9450), at(b, 2))
            place(keys, ep_chord(CH[ch], 0.6, 0.7, gate=0.4, seed=9451), at(b, 6))
        # hook (marimba-ish mallet), 2-bar phrases
        play_hook = sc in ("A", "B") or (sparse and (b % 4) in (0, 1))
        if play_hook and b % 2 == 0 and not last:
            if sc.startswith("A"):
                ph = HOOK_A[(b // 2) % 2]
                hv = 0.75 if sparse else 1.0
            else:
                ph = HOOK_B[(b // 2) % 2]
                hv = 0.8
            for st, nm, v in ph:
                place(hook, stereo(mallet(note_hz(nm), 0.6, v * hv), 0.15 if st % 4 else -0.1), at(b, 0) + st * s16 + (swing if st % 2 else 0.0))

    # ---- resolve on the bar-43 downbeat: G6/9
    K(t_res, 1.0)
    SN(t_res, 0.8, seed=9500)
    place(drums, stereo(_gb_crash(2.0, 0.6, 9501), 0.2), t_res, 0.35)
    place(bass, bass_note(note_hz("G2"), 1.8, 1.0, tail=0.0, tau=0.6), t_res)
    place(bass, sine(np.full(N(1.8), note_hz("G1"))) * expdec(N(1.8), 0.5) * np.minimum(1, T(1.8) / 0.004) * 0.6, t_res)
    place(keys, ep_chord(["G3", "B3", "D4", "E4", "A4"], 2.4, 0.9, tau=1.4, strum=0.02, seed=9502), t_res)
    for k, nm in enumerate(["G5", "B5", "D6", "G6"]):
        place(hook, stereo(mallet(note_hz(nm), 1.0, 0.7, tau=0.4), -0.3 + 0.2 * k), t_res + k * 0.06)
    place(perc, stereo(woodblock(1250, 0.8, 9503), 0.3), t_res - s16, 0.5)

    # ---- sidechain + bus processing
    duck = np.ones(n)
    for kt in kick_times:
        i, L = N(kt), N(0.18)
        seg = 1 - 0.35 * np.exp(-np.arange(L) / SR / 0.05)
        duck[i:i + L] = np.minimum(duck[i:i + L], seg[: len(duck[i:i + L])])
    bass = lp(bass, 900) * duck
    keys = lp(keys, 2800) * duck
    hook = lp(hook, 5000)
    tonal = _fft_eq(stereo(bass) * 0.55 + keys * 0.55 + hook * 0.22, _voice_dip(6.0))
    drums = reverb(drums, rt=0.7, wet=0.08, seed=9510, tail=False)
    perc = reverb(perc, rt=0.9, wet=0.15, seed=9511, tail=False)
    drm = _fft_eq(drums + perc, _voice_dip(4.0))
    out = drm + reverb(tonal, rt=1.2, wet=0.12, seed=9512, tail=False)
    fade = np.ones(n)
    fs = N(total - 0.5)
    fade[fs:] = np.linspace(1, 0, n - fs) ** 2
    out = out * fade
    out = out / np.abs(out).max()
    out = np.tanh(1.5 * out) / np.tanh(1.5)
    r3 = lambda x: round(x, 4)
    sec_starts = []
    for b in range(bars):
        if b == 0 or sect[b] != sect[b - 1] or (sect[b] in ("A", "B", "A-sparse") and b % 4 == 0 and sect[b - 1] == sect[b] and False):
            sec_starts.append({"name": sect[b], "bar": b + 1, "startSec": r3(db + b * bar), "startFrame": round((db + b * bar) * 30, 2)})
    info = {"bpm": BPM, "beatSec": round(beat, 6), "barSec": round(bar, 6), "key": "G major (A: G6 Em7 Am7 D9 / B: Cmaj7 Cm6 Bm7 D9, 1 bar each)",
            "firstHitSec": 0.0, "downbeatSec": r3(db), "downbeatFrame": round(db * 30, 2),
            "resolveSec": r3(t_res), "resolveFrame": round(t_res * 30, 2), "bars": bars, "swingSec": swing,
            "sections": sec_starts + [{"name": "fill into resolve", "bar": bars, "startSec": r3(db + (bars - 1) * bar + 2 * beat)},
                                      {"name": "resolve hit (G6/9) + ring-out", "bar": bars + 1, "startSec": r3(t_res), "startFrame": round(t_res * 30, 2)}],
            "voiceBand": "1-4 kHz kept clear: tonal bus -6 dB bell @2 kHz, drums/perc -4 dB, EP LP 2.8 kHz, bass LP 900 Hz, claps HP 2.5 kHz, shaker > 5.5 kHz, hook (mallet) low in the mix",
            "notes": "Steady under dialogue (no drops). Bar lines = downbeatSec + k*barSec (k = bar-1). Section changes every 8 bars from bar 5; phrase-end mini fills on bars 8,16,24,32,40. 'A-sparse' (bars 21-28) has no woodblocks and only two hook phrases: the densest-dialogue zone."}
    return out, "Original playful instrumental hip-hop bed for Ep02, 110 BPM, G major: punchy kit + claps, shaker, woodblock, bouncy bass, EP stabs, marimba hook; 2-beat pickup, 58 bars, resolve hit on a bar line", info


def music_ep02_resolve():
    """Warm ending phrase (dhaba / 'Same time next Sunday?'): Cmaj7 | D7sus4 D7 | G6/9 (hit) + ring-out."""
    beat, s16, bar = BEAT, S16, BAR
    t_res = 2 * bar
    total = t_res + 3.0
    n = N(total)
    keys = np.zeros((2, n))
    hook = np.zeros((2, n))
    drums = np.zeros((2, n))
    bass = np.zeros(n)
    place(keys, ep_chord(["G3", "B3", "C4", "E4"], bar, 0.7, tau=1.8, strum=0.015, seed=9601), 0.0)
    place(keys, ep_chord(["G3", "A3", "C4", "D4"], bar / 2, 0.65, tau=1.5, strum=0.015, seed=9602), bar)
    place(keys, ep_chord(["F#3", "A3", "C4", "D4"], bar / 2, 0.65, tau=1.5, strum=0.015, seed=9603), bar + 2 * beat)
    place(keys, ep_chord(["G3", "B3", "D4", "E4", "A4"], 3.0, 0.85, tau=1.6, strum=0.025, seed=9604), t_res)
    mel = [(0, "E5"), (4, "D5"), (6, "C5"), (8, "B4"), (12, "C5"), (16, "D5"), (20, "A4"), (24, "F#4"), (26, "A4"), (28, "C5")]
    for st, nm in mel:
        place(hook, stereo(mallet(note_hz(nm), 0.7, 0.8), 0.1), st * s16)
    for k, nm in enumerate(["G5", "B5", "D6", "G6"]):
        place(hook, stereo(mallet(note_hz(nm), 1.4, 0.75, tau=0.5), -0.3 + 0.2 * k), t_res + k * 0.07)
    for nm, tt, ln in [("C2", 0.0, 2 * beat), ("C2", 2 * beat + 2 * s16, 1.5 * beat), ("D2", bar, 2 * beat), ("D2", bar + 2 * beat, 2 * beat - 0.05)]:
        place(bass, bass_note(note_hz(nm), ln, 0.9), tt)
    place(bass, bass_note(note_hz("G2"), 2.2, 1.0, tail=0.0, tau=0.7), t_res)
    place(bass, sine(np.full(N(2.2), note_hz("G1"))) * expdec(N(2.2), 0.6) * np.minimum(1, T(2.2) / 0.004) * 0.6, t_res)
    for bb in range(2):
        place(drums, stereo(_gb_kick(9610, 0.75)), bb * bar)
        place(drums, stereo(_gb_kick(9611, 0.6)), bb * bar + 2 * beat + 2 * s16)
        for s in (4, 12):
            place(drums, stereo(clap_hi(9612 + bb * 2 + s, 0.55), 0.1), bb * bar + s * s16)
        for s in range(16):
            place(drums, stereo(shaker(9620 + s, [0.35, 0.5, 0.9, 0.5][s % 4]), -0.3), bb * bar + s * s16, 0.12)
    for st, f in [(14, 1250), (15, 880)]:
        place(drums, stereo(woodblock(f, 0.7, 9630 + st), 0.3), bar + st * s16, 0.5)
    place(drums, stereo(_gb_kick(9640, 0.9)), t_res)
    place(drums, stereo(_gb_crash(2.4, 0.7, 9641), 0.2), t_res, 0.25)
    tonal = _fft_eq(stereo(lp(bass, 900)) * 0.55 + lp(keys, 3000) * 0.6 + hook * 0.25, _voice_dip(5.0))
    out = _fft_eq(reverb(drums, rt=0.8, wet=0.1, seed=9650, tail=False), _voice_dip(3.0)) + reverb(tonal, rt=1.4, wet=0.16, seed=9651, tail=False)
    fade = np.ones(n)
    fs = N(total - 1.2)
    fade[fs:] = np.linspace(1, 0, n - fs) ** 2
    out = out * fade
    out = out / np.abs(out).max()
    out = np.tanh(1.3 * out) / np.tanh(1.3)
    info = {"bpm": BPM, "beatSec": round(beat, 6), "barSec": round(bar, 6), "key": "G major (Cmaj7 | D7sus4 D7 | G6/9)",
            "hits": [{"name": "bar 1 (Cmaj7)", "sec": 0.0}, {"name": "bar 2 (D7sus4 -> D7)", "sec": round(bar, 4)},
                     {"name": "RESOLVE hit (G6/9)", "sec": round(t_res, 4), "frame": round(t_res * 30, 2)}],
            "resolveSec": round(t_res, 4), "resolveFrame": round(t_res * 30, 2),
            "notes": "Starts directly on a downbeat (no pickup). Same tempo/key as ep02_groove, so it can follow the groove's bar grid. Ring-out faded by the end."}
    return out, "Warm ending phrase for Ep02 (110 BPM, G major): EP + marimba melody, Cmaj7 -> D7sus4/D7 -> RESOLVE G6/9 with ring-out", info


MUSIC2 = {k[6:]: v for k, v in list(globals().items()) if k.startswith("music_")}

# ============================================================== main


def run_sfx(name, fn):
    res = fn()
    y, sync, desc, cat = res[:4]
    mode = res[4] if len(res) > 4 else None
    loop = mode is True
    if cat == "sting":  # brief: intro stings 1.5-3 s (tail faded inside 3.0 s)
        y = _fit(stereo(y), 2.98, 0.45)
    if mode == "beep":  # exact-length pure tone: no HPF/trim/fade (edges are raised-cosine, starts/ends at 0)
        y = stereo(y)
        y = y * (10 ** (g.PEAK_DB / 20) / np.abs(y).max())
    elif mode == "dry":
        y = finalize(y, trim=True, fade_ms=2.0)
    else:
        y = finalize(y, trim=not loop, fade_ms=0 if loop else 8.0, loop=loop)
    m = env_metrics(y)
    if sync is None:
        sync = m["energyPeakSec"]
    elif cat not in ("riser", "crowd", "engine", "transition", "ambience", "sting") and sync < 0.5 and not loop:
        sync = onset_near(y, sync)
    return y, {"file": f"audio/sfx/{name}.wav", **m, "peakSec": round(min(sync, m["durationSec"]), 4),
               "description": desc, "category": cat, "episode": "ep02", **({"loop": True} if loop else {})}


def main(argv):
    want = set(argv)
    do_sfx = not want or "sfx" in want or bool(want & set(SFX2))
    do_mus = not want or "music" in want or bool(want & set(MUSIC2))
    named = want - {"sfx", "music"}
    if do_sfx:
        mpath = SFX_DIR / "manifest.json"
        manifest = json.loads(mpath.read_text())
        src_meta = json.loads((SRC_DIR / "SOURCES.json").read_text()) if (SRC_DIR / "SOURCES.json").exists() else {}
        for name, fn in SFX2.items():
            if named and name not in named and "sfx" not in want:
                continue
            assert name not in manifest or manifest[name].get("episode") == "ep02", f"refusing to overwrite Ep01 asset {name}"
            y, entry = run_sfx(name, fn)
            if name in src_meta.get("usedBy", {}):
                entry["sources"] = src_meta["usedBy"][name]
            g.write(SFX_DIR / f"{name}.wav", y)
            manifest[name] = entry
            print(f"sfx  {name:24s} {entry['durationSec']:6.3f}s  sync {entry['peakSec']:.3f}  epk {entry['energyPeakSec']:.3f}  rms {entry['rmsDb']:6.1f}")
        manifest = dict(sorted(manifest.items()))
        mpath.write_text(json.dumps(manifest, indent=1) + "\n")
        shutil.copy(mpath, ROOT_PATH / "src" / "audio" / "sfx-manifest.json")
    if do_mus:
        mpath = MUS_DIR / "manifest.json"
        manifest = json.loads(mpath.read_text())
        for name, fn in MUSIC2.items():
            if named and name not in named and "music" not in want:
                continue
            assert name not in manifest or manifest[name].get("episode") == "ep02", f"refusing to overwrite Ep01 asset {name}"
            y, desc, info = fn()
            y = finalize(y, peak_db=-1.5)
            m = env_metrics(y)
            g.write(MUS_DIR / f"{name}.wav", y)
            manifest[name] = {"file": f"audio/music/{name}.wav", **m, "description": desc, "episode": "ep02", **info}
            print(f"mus  {name:24s} {m['durationSec']:6.2f}s  rms {m['rmsDb']:6.1f}")
        manifest = dict(sorted(manifest.items()))
        mpath.write_text(json.dumps(manifest, indent=1) + "\n")
        shutil.copy(mpath, ROOT_PATH / "src" / "audio" / "music-manifest.json")


if __name__ == "__main__":
    main(sys.argv[1:])
