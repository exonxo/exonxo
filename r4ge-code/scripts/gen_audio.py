#!/usr/bin/env python3
"""The R4GE Code — original SFX + music, synthesised from scratch (numpy + scipy).

    python3 scripts/gen_audio.py            # everything
    python3 scripts/gen_audio.py sfx        # only SFX
    python3 scripts/gen_audio.py music      # only music
    python3 scripts/gen_audio.py bass_impact trap_bed   # named items

Everything here is generated from oscillators, filtered noise and synthetic reverb: no samples, no
third-party recordings, so the licence is clean (owned by the producer of this project).

Outputs (48 kHz, 16-bit PCM WAV, stereo):
  public/audio/sfx/<name>.wav     + public/audio/sfx/manifest.json   (copied to src/audio/sfx-manifest.json)
  public/audio/music/<name>.wav   + public/audio/music/manifest.json (copied to src/audio/music-manifest.json)

manifest.json: {name: {file, durationSec, peakSec, energyPeakSec, peakDb, rmsDb, description, category}}
  peakSec       = the SYNC POINT: the designed hit / transient (or the end of a riser) that should land
                  on the cue frame. AudioManager places the file so this instant lands on `at`.
  energyPeakSec = max of the 10 ms RMS envelope (measured), for reference.
Deterministic: every random source has a fixed seed.
"""
from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
SFX_DIR = ROOT / "public" / "audio" / "sfx"
MUS_DIR = ROOT / "public" / "audio" / "music"
SR = 48000
PEAK_DB = -3.0

# ============================================================== primitives


def T(d: float) -> np.ndarray:
    return np.arange(int(round(d * SR))) / SR


def N(d: float) -> int:
    return int(round(d * SR))


def rng(seed: int) -> np.random.Generator:
    return np.random.default_rng(seed)


def filt(x, kind, f, order=2):
    sos = signal.butter(order, f, kind, fs=SR, output="sos")
    return signal.sosfilt(sos, x, axis=-1)


def lp(x, f, o=2):
    return filt(x, "lowpass", min(f, SR / 2 - 100), o)


def hp(x, f, o=2):
    return filt(x, "highpass", f, o)


def bp(x, lo, hi, o=2):
    return filt(x, "bandpass", [lo, min(hi, SR / 2 - 100)], o)


def reson(x, f, q):
    """Resonant band-pass (2nd-order peak, unity gain at f)."""
    b, a = signal.iirpeak(f, q, fs=SR)
    return signal.lfilter(b, a, x, axis=-1)


def phase_of(f) -> np.ndarray:
    return np.cumsum(np.asarray(f, dtype=np.float64)) / SR


def sine(f, ph0=0.0):
    return np.sin(2 * np.pi * (phase_of(f) + ph0))


def saw(f, ph0=0.0):
    """PolyBLEP band-limited sawtooth; f may be an array (pitch envelope)."""
    f = np.asarray(f, dtype=np.float64)
    dt = np.clip(f / SR, 1e-9, 0.5)
    ph = (ph0 + np.cumsum(dt)) % 1.0
    y = 2 * ph - 1
    m = ph < dt
    t = ph[m] / dt[m]
    y[m] -= t + t - t * t - 1
    m = ph > 1 - dt
    t = (ph[m] - 1) / dt[m]
    y[m] -= t * t + t + t + 1
    return y


def square(f, ph0=0.0, duty=0.5):
    return 0.5 * (saw(f, ph0) - saw(f, ph0 + duty))


def tri(f, ph0=0.0):
    ph = (ph0 + phase_of(f)) % 1.0
    return 4 * np.abs(ph - 0.5) - 1


def expdec(n_or_t, tau):
    t = n_or_t if isinstance(n_or_t, np.ndarray) else np.arange(n_or_t) / SR
    return np.exp(-t / tau)


def adsr(n, a, d, s, r, sus_len=None):
    a_n, d_n, r_n = N(a), N(d), N(r)
    s_n = n - a_n - d_n - r_n if sus_len is None else N(sus_len)
    s_n = max(0, s_n)
    env = np.concatenate([np.linspace(0, 1, max(1, a_n)) ** 1.5, np.linspace(1, s, max(1, d_n)),
                          np.full(s_n, s), np.linspace(s, 0, max(1, r_n))])
    return np.pad(env, (0, max(0, n - len(env))))[:n]


def smoothstep(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def stereo(x, pan=0.0):
    """mono -> (2, n), equal-power pan (-1 L .. +1 R); pan may be an array."""
    x = np.asarray(x)
    if x.ndim == 2:
        return x
    th = (np.asarray(pan) + 1) * np.pi / 4
    return np.stack([x * np.cos(th), x * np.sin(th)]) * np.sqrt(2)


def mix(*parts):
    parts = [stereo(p) for p in parts]
    n = max(p.shape[1] for p in parts)
    out = np.zeros((2, n))
    for p in parts:
        out[:, : p.shape[1]] += p
    return out


def place(buf, x, t, gain=1.0, wrap=False):
    """Add x into buf (mono or stereo) starting at time t (s)."""
    i = N(t)
    if buf.ndim == 2:
        x = stereo(x)
        L = buf.shape[1]
        n = x.shape[1]
        if wrap:
            idx = (np.arange(n) + i) % L
            for c in range(2):
                np.add.at(buf[c], idx, gain * x[c])
            return buf
        if i >= L:
            return buf
        if i < 0:
            x, i = x[:, -i:], 0
        n = min(x.shape[1], L - i)
        buf[:, i:i + n] += gain * x[:, :n]
    else:
        L = len(buf)
        if wrap:
            idx = (np.arange(len(x)) + i) % L
            np.add.at(buf, idx, gain * x)
            return buf
        if i < 0:
            x, i = x[-i:], 0
        n = min(len(x), L - i)
        if n > 0:
            buf[i:i + n] += gain * x[:n]
    return buf


def stft_shape(x, gain_fn, nper=1024):
    """Time-varying filtering in the STFT domain. gain_fn(freqs[F,1], times[1,T]) -> gains[F,T]."""
    x = np.asarray(x)
    if x.ndim == 2:
        return np.stack([stft_shape(c, gain_fn, nper) for c in x])
    f, t, Z = signal.stft(x, fs=SR, nperseg=nper, noverlap=nper * 3 // 4)
    G = gain_fn(f[:, None], t[None, :])
    _, y = signal.istft(Z * G, fs=SR, nperseg=nper, noverlap=nper * 3 // 4)
    y = y[: len(x)]
    return np.pad(y, (0, len(x) - len(y)))


def bell_gain(fc, q):
    """Band-pass magnitude response around centre fc (array over time) for stft_shape."""
    def g(f, t):
        c = np.interp(t, np.linspace(0, t.max() + 1e-9, len(fc)), fc) if np.ndim(fc) else fc
        r = np.log2(np.maximum(f, 1.0) / c)
        return np.exp(-0.5 * (r * q) ** 2)
    return g


def make_ir(rt=1.5, pre=0.012, damp=5000, seed=7, early=True):
    n = N(rt * 1.1 + pre)
    t = np.arange(n) / SR
    r = rng(seed)
    ir = r.standard_normal((2, n)) * np.exp(-6.9 * t / rt)
    # frequency-dependent decay: late part darker
    dark = lp(ir, damp * 0.35)
    w = np.clip(t / rt, 0, 1)
    ir = ir * (1 - w) + dark * w * 1.6
    ir = lp(hp(ir, 90), damp)
    ir[:, : N(pre)] = 0
    if early:  # a few early reflections for a sense of space
        for k, (dt, g) in enumerate([(0.011, 0.5), (0.019, 0.35), (0.027, 0.3), (0.041, 0.22)]):
            ir[k % 2, N(pre + dt)] += g * 8
    ir /= np.sqrt((ir ** 2).sum(axis=1, keepdims=True))
    return ir


def reverb(x, rt=1.5, wet=0.25, pre=0.012, damp=5000, seed=7, tail=True):
    x = stereo(x)
    ir = make_ir(rt, pre, damp, seed)
    w = np.stack([signal.fftconvolve(x[c], ir[c]) for c in range(2)])
    if not tail:
        w = w[:, : x.shape[1]]
    out = np.zeros((2, w.shape[1]))
    out[:, : x.shape[1]] += x
    return out + wet * w


def reverb_circular(x, rt=1.5, wet=0.25, seed=7, damp=5000):
    """Reverb for loops: circular convolution so the tail wraps around (seamless)."""
    x = stereo(x)
    ir = make_ir(rt, 0.015, damp, seed)
    L = x.shape[1]
    irp = np.zeros((2, L))
    irp[:, : min(L, ir.shape[1])] = ir[:, :L]
    w = np.real(np.fft.ifft(np.fft.fft(x, axis=1) * np.fft.fft(irp, axis=1), axis=1))
    return x + wet * w


def hp_circular(x, f, order=2):
    """Butterworth-magnitude high-pass applied in the FFT domain (circular): keeps loops seamless."""
    x = np.asarray(x)
    n = x.shape[-1]
    fr = np.fft.rfftfreq(n, 1 / SR)
    g = 1 / np.sqrt(1 + (f / np.maximum(fr, 1e-3)) ** (2 * order))
    return np.fft.irfft(np.fft.rfft(x, axis=-1) * g, n, axis=-1)


def sat(x, drive=1.0):
    return np.tanh(x * drive) / np.tanh(drive)


def crush(x, bits=4, rate=8000):
    hold = max(1, int(SR / rate))
    y = np.repeat(x[::hold], hold)[: len(x)]
    q = 2 ** (bits - 1)
    return np.round(y * q) / q


def loop_xfade(y, L, X):
    """y has >= L+X samples. Return L samples that loop seamlessly (equal-power crossfade)."""
    y = stereo(y)
    out = y[:, :L].copy()
    th = np.linspace(0, np.pi / 2, X)
    out[:, :X] = y[:, :X] * np.sin(th) + y[:, L:L + X] * np.cos(th)
    return out


def note_hz(name: str) -> float:
    names = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6,
             "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}
    p, o = (name[:2], name[2:]) if name[1:2] in "#b" and len(name) > 2 else (name[:1], name[1:])
    midi = 12 * (int(o) + 1) + names[p]
    return 440.0 * 2 ** ((midi - 69) / 12)


# ============================================================== building blocks


def noise(n, seed, color="white"):
    r = rng(seed)
    w = r.standard_normal(n)
    if color == "white":
        return w
    W = np.fft.rfft(w)
    f = np.fft.rfftfreq(n, 1 / SR)
    f[0] = f[1]
    W *= 1 / np.sqrt(f) if color == "pink" else 1 / f
    y = np.fft.irfft(W, n)
    return y / (np.std(y) + 1e-12)


def kick(dur=0.45, f_hi=160, f_lo=48, drop=0.035, tau=0.18, click=0.5, seed=11):
    t = T(dur)
    f = f_lo + (f_hi - f_lo) * np.exp(-t / drop)
    body = sine(f) * expdec(t, tau)
    c = hp(noise(N(0.006), seed), 2500) * np.linspace(1, 0, N(0.006)) * click
    y = sat(body * 1.4, 1.5)
    y[: len(c)] += c
    return y


def clap(seed=21, tail=0.35):
    r = rng(seed)
    n = N(0.5)
    y = np.zeros(n)
    for k, dt in enumerate([0.0, 0.011, 0.021, 0.033]):
        b = bp(noise(N(0.06), seed + k), 900, 3200) * expdec(N(0.06), 0.006 if k < 3 else 0.05)
        place(y, b, dt, 0.8 if k < 3 else 1.0)
    body = sine(np.full(N(0.12), 190.0)) * expdec(N(0.12), 0.03) * 0.5
    y[: len(body)] += body
    y = y * expdec(n, tail)
    return y


def hat(open_=False, seed=31):
    """Classic 6-square metallic hat, high-passed."""
    d = 0.35 if open_ else 0.06
    t = T(d)
    m = sum(square(np.full(len(t), f)) for f in [205.3, 304.4, 369.6, 522.7, 540.0, 800.0])
    m = hp(bp(m, 6000, 16000, 2), 7000) + 0.3 * hp(noise(len(t), seed), 8000)
    return m * expdec(t, 0.11 if open_ else 0.014)


def fm_bell(freq, dur=1.2, ratio=3.5, index=4.0, tau=0.5, idx_tau=0.12):
    t = T(dur)
    mod = np.sin(2 * np.pi * freq * ratio * t) * index * np.exp(-t / idx_tau)
    y = np.sin(2 * np.pi * freq * t + mod) * np.exp(-t / tau)
    att = np.minimum(1, t / 0.002)
    return y * att


def pluck(freq, dur=1.0, bright=0.6, seed=0):
    """Karplus-Strong plucked string (vectorised per period)."""
    n = N(dur)
    p = max(2, int(round(SR / freq)))
    r = rng(seed)
    buf = lp(r.uniform(-1, 1, p), 2000 + 9000 * bright, 1)
    out = np.empty(n)
    cur = buf.copy()
    pos = 0
    decay = 0.996
    while pos < n:
        k = min(p, n - pos)
        out[pos:pos + k] = cur[:k]
        nxt = decay * 0.5 * (cur + np.roll(cur, -1))
        cur = nxt
        pos += k
    return out * np.minimum(1, np.arange(n) / 40)


def metal_partials(f0, ratios, taus, amps, dur, seed=0):
    t = T(dur)
    r = rng(seed)
    y = np.zeros(len(t))
    for rr, ta, a in zip(ratios, taus, amps):
        y += a * np.sin(2 * np.pi * f0 * rr * t + r.uniform(0, 6.28)) * np.exp(-t / ta)
    return y


def timpani(freq, dur=2.0, vel=1.0, seed=0):
    t = T(dur)
    modes = [(1.0, 1.0, 0.9), (1.504, 0.5, 0.6), (1.742, 0.35, 0.45), (2.0, 0.25, 0.35), (2.245, 0.18, 0.3)]
    y = np.zeros(len(t))
    for r_, a, tau in modes:
        f = freq * r_ * (1 + 0.03 * np.exp(-t / 0.05))
        y += a * sine(f) * np.exp(-t / tau)
    m = lp(noise(N(0.03), seed), 1200) * expdec(N(0.03), 0.006)
    y[: len(m)] += m * 0.8
    return y * vel


def finalize(x, peak_db=PEAK_DB, trim=True, fade_ms=8.0, loop=False):
    x = stereo(x).astype(np.float64)
    # DC / sub-sonic removal (subtracting the mean would leave a constant offset where the sound
    # has decayed -> audible step at the end). Loops use the circular version to stay seamless.
    if loop:
        x = hp_circular(x, 20)
    else:
        x = signal.sosfiltfilt(signal.butter(2, 20, "highpass", fs=SR, output="sos"), x, axis=-1)
    if trim:  # trim trailing near-silence (<-72 dB below peak)
        a = np.abs(x).max(axis=0)
        thr = a.max() * 10 ** (-72 / 20)
        last = np.where(a > thr)[0]
        if len(last):
            x = x[:, : last[-1] + 1]
    n = min(N(fade_ms / 1000), x.shape[1] // 4)
    if n > 0:
        x[:, -n:] *= np.linspace(1, 0, n)
    pk = np.abs(x).max()
    return x * (10 ** (peak_db / 20) / pk)


def env_metrics(x):
    m = np.abs(stereo(x)).max(axis=0)
    mono = stereo(x).mean(axis=0)
    w = N(0.01)
    k = len(mono) // w
    rms = np.sqrt((mono[: k * w].reshape(k, w) ** 2).mean(axis=1))
    return {
        "durationSec": round(x.shape[1] / SR, 3),
        "energyPeakSec": round((int(np.argmax(rms)) + 0.5) * w / SR, 3),
        "peakDb": round(float(20 * np.log10(m.max() + 1e-12)), 2),
        "rmsDb": round(float(20 * np.log10(np.sqrt(np.mean(stereo(x) ** 2)) + 1e-12)), 2),
    }


def onset_near(x, t_guess, win=0.05):
    """Refine a designed sync point to the actual transient (sample where |x| first reaches 50%
    of the local max within +-win around the guess)."""
    m = np.abs(stereo(x)).max(axis=0)
    a, b = max(0, N(t_guess - win)), min(len(m), N(t_guess + win))
    seg = m[a:b]
    if len(seg) == 0:
        return t_guess
    i = int(np.argmax(seg >= 0.5 * seg.max()))
    return (a + i) / SR


# ============================================================== SFX


def sfx_record_scratch():
    r = rng(101)
    src_n = SR * 3
    # source "record": a sung 'ahh' (formant-filtered saw) over a chord + a little hiss, so the
    # scratch has the classic pitched 'wikka' sweep rather than plain noise
    tone = 0.25 * sum(saw(np.full(src_n, f)) for f in [174.6, 220.0, 261.6, 349.2])
    vox = saw(np.full(src_n, 220.0) * (1 + 0.01 * np.sin(2 * np.pi * 5 * np.arange(src_n) / SR)))
    vox = reson(vox, 750, 5) * 1.5 + reson(vox, 1150, 6) + reson(vox, 2600, 8) * 0.5
    src = bp(tone + vox + 0.15 * noise(src_n, 102, "pink"), 120, 9000)
    dur = 0.62
    t = T(dur)
    v = np.zeros_like(t)
    # "wikka-wikka": hand drags the record back hard, then forward, back, forward, release
    for a, b, amp in [(0.0, 0.12, -4.6), (0.12, 0.25, 3.4), (0.25, 0.37, -2.6), (0.37, 0.50, 1.8)]:
        m = (t >= a) & (t < b)
        v[m] = amp * np.sin(np.pi * (t[m] - a) / (b - a)) ** 0.8
    pos = 1.4 * SR + np.cumsum(v)
    y = np.interp(pos, np.arange(src_n), src)
    env = np.clip(np.abs(v) / 4.6, 0, 1) ** 0.55
    scrape = bp(noise(len(t), 103), 1800, 6500) * env * 0.35
    y = sat((y * env + scrape) * 2.2, 1.6)
    y = hp(y, 140)
    crackle = np.zeros(len(t))
    idx = r.integers(0, len(t), 18)
    crackle[idx] = r.uniform(-0.5, 0.5, 18)
    y = y + hp(crackle, 3000)
    y = reverb(y, rt=0.35, wet=0.12, seed=104)
    return y, None, "Vinyl record scratch (back-forth 'wikka' strokes) for comic interruptions", "comedic"


def sfx_camera_shutter():
    n = N(0.32)
    y = np.zeros(n)
    def click(seed, f, g):
        k = hp(noise(N(0.012), seed), 2500) * expdec(N(0.012), 0.0015)
        ring = reson(np.pad(k, (0, N(0.03))), f, 18) * 2.5
        return (np.pad(k, (0, N(0.03))) + ring) * g
    place(y, click(201, 3300, 1.0), 0.0)
    thump = lp(noise(N(0.03), 202), 500) * expdec(N(0.03), 0.006) * 0.7
    place(y, thump, 0.0)
    place(y, 0.2 * bp(noise(N(0.06), 203), 3000, 7000) * np.hanning(N(0.06)), 0.012)  # curtain travel
    place(y, click(204, 2700, 0.75), 0.075)
    place(y, thump * 0.4, 0.075)
    y = reverb(y, rt=0.25, wet=0.12, seed=205)
    return y, 0.0, "DSLR-style shutter: open click + curtain + close click (BRO CAM freeze)", "comedic"


def sfx_bass_impact():
    t = T(1.8)
    f = 46 + 110 * np.exp(-t / 0.07)
    sub = sine(f) * np.exp(-t / 0.55) * np.minimum(1, t / 0.002)
    body = bp(noise(len(t), 301), 70, 320) * np.exp(-t / 0.06) * 2.0
    body += sine(2 * f) * np.exp(-t / 0.18) * 0.35  # 2nd harmonic: audible on phone speakers
    click = np.zeros(len(t))
    c = hp(noise(N(0.004), 302), 1500) * np.linspace(1, 0, N(0.004)) * 0.9
    click[: len(c)] += c
    blip = sine(np.full(N(0.012), 1400.0)) * expdec(N(0.012), 0.003) * 0.35
    click[: len(blip)] += blip
    y = sat(sub * 1.2 + body, 2.4) + click
    y = reverb(y, rt=1.1, wet=0.18, damp=2500, seed=303)
    return y, 0.0, "Sub drop + click: headline slam / generic bass hit", "impact"


def sfx_riser_cinematic():
    d = 2.5
    t = T(d)
    p = t / d
    nz = noise(len(t), 401, "pink")
    sweep = 250 * (6000 / 250) ** (p ** 1.6)
    y = stft_shape(nz, bell_gain(sweep, 1.4)) * (p ** 2.2) * 1.4
    tones = np.zeros(len(t))
    for k, base in enumerate([55.0, 110.0, 220.0, 440.0]):
        f = base * 2 ** (p * 1.0)
        tones += saw(f, 0.1 * k) * (0.5 if k < 2 else 0.25)
    tones = stft_shape(tones, lambda f, tt: 1 / (1 + (f / (300 + 5000 * (tt / d) ** 2)) ** 4))
    trem = 0.65 + 0.35 * np.sin(2 * np.pi * np.cumsum(3 + 19 * p ** 2) / SR)
    y = (y + tones * 0.35 * p ** 1.6) * trem
    y = hp(y, 60)
    y = mix(stereo(y), stereo(np.zeros(N(0.04))))
    y = reverb(y, rt=0.8, wet=0.25, seed=402, tail=False)
    y[:, -N(0.012):] *= np.linspace(1, 0, N(0.012))
    return y, d, "2.5 s cinematic riser (noise sweep + octave-rising tones, accelerating tremolo); peak = end", "riser"


def sfx_suspense_riser():
    d = 1.5
    t = T(d)
    p = t / d
    y = np.zeros(len(t))
    for f0 in [73.4, 77.8, 110.0, 116.5, 155.6]:  # minor-2nd clusters
        y += saw(f0 * (1 + 0.12 * p ** 2)) * 0.25
    y = stft_shape(y, lambda f, tt: 1 / (1 + (f / (200 + 2500 * (tt / d) ** 2)) ** 4))
    trem = 0.55 + 0.45 * np.sin(2 * np.pi * np.cumsum(4 + 14 * p ** 1.5) / SR)
    nz = stft_shape(noise(len(t), 411, "pink"), bell_gain(400 * 10 ** (p * 1.1), 1.2)) * 0.6
    y = (y * trem + nz) * p ** 1.8
    y = reverb(y, rt=1.0, wet=0.3, seed=412, tail=False)
    y[:, -N(0.01):] *= np.linspace(1, 0, N(0.01))
    return y, d, "1.5 s dark suspense riser (dissonant cluster + tremolo), peak = end", "riser"


def sfx_game_damage():
    t = T(0.55)
    f = 120 + 520 * np.exp(-t / 0.08)
    sq = square(f) * np.exp(-t / 0.16)
    nzh = rng(501).choice([-1.0, 1.0], len(t) // 60 + 1)
    nz = np.repeat(nzh, 60)[: len(t)] * np.exp(-t / 0.05) * 0.8  # LFSR-ish periodic noise
    punch = sine(55 + 140 * np.exp(-t / 0.02)) * np.exp(-t / 0.09)
    y = crush(sq * 0.6 + nz, bits=4, rate=11025) + 0.8 * punch
    y = sat(y * 1.5, 1.5)
    y = lp(y, 9000)
    return y, 0.0, "8-bit crunch hit for -1000 AURA (square drop + periodic noise + punch)", "game"


def sfx_descending_tone():
    t = T(1.25)
    f = 660 * (110 / 660) ** smoothstep(t / 1.05)
    vib = 1 + 0.018 * np.sin(2 * np.pi * 7 * t) * np.minimum(1, t / 0.4)
    y = square(f * vib, duty=0.25) * 0.5 + tri(f * vib * 0.5) * 0.4
    y = crush(y, bits=5, rate=16000)
    env = np.minimum(1, t / 0.01) * np.where(t < 1.0, 1.0, np.exp(-(t - 1.0) / 0.06))
    y = lp(y * env, 5000)
    return y, 0.0, "Retro descending 'aura draining' tone (660 -> 110 Hz, vibrato)", "game"


def sfx_achievement_unlocked():
    y = np.zeros(N(1.6))
    notes = [note_hz(n) for n in ["C6", "E6", "G6", "C7"]]
    for k, f in enumerate(notes):
        b = fm_bell(f, 1.3, ratio=2.0, index=2.2, tau=0.35 if k < 3 else 0.6, idx_tau=0.05)
        b += 0.25 * fm_bell(f * 2, 1.3, ratio=3.5, index=1.0, tau=0.2)
        place(y, b, 0.06 * k, 0.8 if k < 3 else 1.0)
    r = rng(601)
    for k in range(14):  # sparkle ticks
        tt = 0.18 + k * 0.045 + r.uniform(0, 0.02)
        place(y, sine(np.full(N(0.04), r.uniform(5000, 9000))) * expdec(N(0.04), 0.008), tt, 0.12 * (1 - k / 16))
    y = reverb(y, rt=1.2, wet=0.28, seed=602)
    return y, 0.0, "Bright major arpeggio chime (C-E-G-C) + sparkles for +1000 AURA", "game"


def sfx_bass_pluck_comedic():
    t = T(0.7)
    bend = 1 + 0.35 * np.exp(-t / 0.05) * np.cos(2 * np.pi * 9 * t) - 0.08 * smoothstep(t / 0.6)
    f = 82.4 * bend
    y = sine(f) + 0.5 * sine(2 * f) + 0.25 * saw(f)
    y = lp(y, 1400) * np.exp(-t / 0.22) * np.minimum(1, t / 0.003)
    y = sat(y * 1.6, 1.4)
    return y, 0.0, "Dry comedic 'boing' bass pluck with spring wobble", "comedic"


def sfx_bubble_pop():
    t = T(0.14)
    f = 350 * (1800 / 350) ** np.minimum(1, t / 0.03)
    y = sine(f) * np.exp(-t / 0.025) * np.minimum(1, t / 0.0008)
    c = hp(noise(N(0.003), 701), 3000) * 0.4
    y[: len(c)] += c
    y = reverb(y, rt=0.3, wet=0.1, seed=702)
    return y, 0.0, "Thought-bubble pop (fast upward sine blip + click)", "comedic"


def sfx_soft_chime():
    y = np.zeros(N(1.6))
    place(y, fm_bell(note_hz("E6"), 1.4, ratio=1.0, index=0.8, tau=0.5), 0.0, 0.8)
    place(y, fm_bell(note_hz("B6"), 1.4, ratio=1.0, index=0.8, tau=0.6), 0.11, 0.7)
    y = lp(y, 7000)
    y = reverb(y, rt=1.4, wet=0.35, seed=801)
    return y, 0.0, "Soft two-note confirmation chime (E6, B6)", "ui"


def _whoosh(d, peak, f_lo, f_hi, seed, rumble=0.0):
    t = T(d)
    p = t / d
    pk = peak / d
    env = np.where(p < pk, (p / pk) ** 2.2, np.exp(-((p - pk) / (1 - pk)) * 3.5) * (1 - (p - pk) / (1 - pk)) ** 0.5)
    fc = np.where(p < pk, f_lo * (f_hi / f_lo) ** (p / pk), f_hi * (f_lo * 1.5 / f_hi) ** ((p - pk) / (1 - pk)))
    nz = noise(len(t), seed, "pink")
    y = stft_shape(nz, bell_gain(fc, 1.6)) * env
    if rumble:
        y += lp(noise(len(t), seed + 1), 180) * env * rumble
    pan = np.clip((p - pk) * 2.2, -0.8, 0.8)
    y = stereo(y, pan)
    return reverb(y, rt=0.6, wet=0.15, seed=seed + 2)


def sfx_whoosh_short():
    return _whoosh(0.5, 0.26, 400, 3500, 901), 0.26, "Short whoosh (swept band-noise, L->R) for cuts/pop-ins; peak mid-swell", "transition"


def sfx_whoosh_long():
    return _whoosh(1.3, 0.8, 180, 2500, 911, rumble=0.8), 0.8, "Long whoosh with low rumble for camera moves / whip transitions", "transition"


def sfx_notification_ping():
    y = np.zeros(N(0.9))
    for k, (nm, tt) in enumerate([("G5", 0.0), ("D6", 0.075)]):
        f0 = note_hz(nm)
        t = T(0.6)
        f = f0 * (1 + 0.06 * np.exp(-t / 0.015))  # tiny upward 'bloop' settle
        b = sine(f) * np.exp(-t / 0.18) + 0.3 * sine(2 * f) * np.exp(-t / 0.08) + 0.12 * sine(4.01 * f) * np.exp(-t / 0.03)
        place(y, b * np.minimum(1, t / 0.002), tt, 0.8 if k == 0 else 1.0)
    y = reverb(y, rt=0.6, wet=0.18, seed=1001)
    return y, 0.0, "Playful two-tone notification 'bloop-bling' (outro 'send this')", "ui"


def sfx_tea_clink():
    y = np.zeros(N(1.0))
    def clink(seed, f0, g):
        c = metal_partials(f0, [1.0, 1.0045, 1.78, 2.63, 3.52, 4.62], [0.35, 0.33, 0.22, 0.14, 0.09, 0.06],
                           [1.0, 0.7, 0.6, 0.45, 0.3, 0.2], 0.9, seed)
        s = hp(noise(N(0.002), seed), 4000) * 0.8
        c[: len(s)] += s
        return c * g
    place(y, clink(1101, 2150, 1.0), 0.0)
    place(y, clink(1102, 2380, 0.45), 0.13)  # spoon / second touch
    y = hp(y, 900)
    y = reverb(y, rt=0.7, wet=0.18, seed=1103)
    return y, 0.0, "Chai glass clink (inharmonic glass partials) + small second touch", "foley"


def sfx_crowd_cheer():
    d = 3.2
    t = T(d)
    env = smoothstep(t / 0.35) * (1 + 0.15 * np.sin(2 * np.pi * 0.7 * t)) * np.where(t > 2.3, np.exp(-(t - 2.3) / 0.35), 1)
    out = np.zeros((2, len(t)))
    r = rng(1201)
    vowels = [(700, 1200), (500, 1700), (400, 2100), (600, 1000), (450, 800)]
    for k in range(8):
        v1, v2 = vowels[k % len(vowels)]
        drift = 1 + 0.25 * np.sin(2 * np.pi * r.uniform(0.2, 0.8) * t + r.uniform(0, 6))
        nz = noise(len(t), 1210 + k, "pink")
        g = lambda f, tt, v1=v1, v2=v2, dr=drift: (
            np.exp(-0.5 * (np.log2(np.maximum(f, 1) / (v1 * np.interp(tt, t, dr))) * 2.2) ** 2)
            + 0.6 * np.exp(-0.5 * (np.log2(np.maximum(f, 1) / (v2 * np.interp(tt, t, dr))) * 2.5) ** 2)
            + 0.15)
        layer = stft_shape(nz, g) * (0.8 + 0.2 * np.sin(2 * np.pi * r.uniform(2, 5) * t))
        out += stereo(layer, r.uniform(-0.8, 0.8))
    out = lp(out, 5000) * 0.5
    # "wooo" whistles / shouts
    for k in range(3):
        st = 0.3 + k * 0.6 + r.uniform(0, 0.3)
        tt = T(0.9)
        f = r.uniform(2200, 2800) * (1 + 0.15 * smoothstep(tt / 0.3) - 0.1 * smoothstep((tt - 0.5) / 0.4))
        w = sine(f) * np.sin(np.pi * tt / 0.9) ** 2 * 0.08
        place(out, stereo(w, r.uniform(-0.7, 0.7)), st)
    # claps
    claps = np.zeros((2, len(t)))
    times = np.cumsum(r.exponential(1 / 55, 400))
    for tt in times[times < d - 0.05]:
        c = bp(noise(N(0.02), int(tt * 1e4) % 100000), r.uniform(800, 1500), r.uniform(2500, 4000)) * expdec(N(0.02), 0.004)
        place(claps, stereo(c, r.uniform(-0.9, 0.9)), tt, r.uniform(0.1, 0.4))
    out = (out + claps * 0.6) * env
    out = reverb(out, rt=2.2, wet=0.45, damp=4000, seed=1202)
    return out, 0.35, "3 s stadium roar: formant-shaped crowd noise + whistles + claps (Bro Grand Prix)", "crowd"


def sfx_action_impact():
    d = 2.6
    t = T(d)
    sub = sine(42 + 60 * np.exp(-t / 0.1)) * np.exp(-t / 0.7) * np.minimum(1, t / 0.002)
    nz = noise(len(t), 1301, "pink")
    boom = stft_shape(nz, lambda f, tt: 1 / (1 + (f / (350 + 7000 * np.exp(-tt / 0.08))) ** 3)) * np.exp(-t / 0.35)
    boom = hp(boom, 50)
    crack = hp(noise(N(0.02), 1302), 1200) * expdec(N(0.02), 0.004)
    y = sat(sub * 1.3 + boom * 1.4, 2.0)
    y[: len(crack)] += crack * 1.2
    # debris: decaying density of small grains
    r = rng(1303)
    out = stereo(y)
    tt = 0.08
    while tt < 1.6:
        g = bp(noise(N(0.03), int(tt * 1000)), r.uniform(1500, 3000), r.uniform(4000, 8000)) * expdec(N(0.03), r.uniform(0.003, 0.012))
        place(out, stereo(g, r.uniform(-0.9, 0.9)), tt, 0.25 * np.exp(-tt / 0.6))
        tt += r.exponential(0.03 + tt * 0.06)
    out = reverb(out, rt=2.0, wet=0.3, damp=3500, seed=1304)
    return out, 0.0, "Big trailer boom + debris rattle (thought-bubble action fantasy)", "impact"


def sfx_deep_hit():
    d = 3.0
    t = T(d)
    sub = sine(41 + 30 * np.exp(-t / 0.18)) * np.exp(-t / 1.1) * np.minimum(1, t / 0.004)
    thud = bp(noise(len(t), 1401), 60, 260) * np.exp(-t / 0.09) * 2.0
    thud += reson(np.pad(lp(noise(N(0.02), 1405), 800), (0, len(t) - N(0.02))), 92, 6) * 1.5  # low tom body
    rumble = lp(noise(len(t), 1402, "brown"), 120) * np.exp(-t / 0.9) * 0.25
    soft = lp(noise(N(0.01), 1403), 2000) * expdec(N(0.01), 0.002) * 0.4
    y = sat(sub * 1.3 + thud + rumble, 2.2)
    y[: len(soft)] += soft
    y = reverb(y, rt=3.0, wet=0.35, damp=1500, seed=1404)
    return y, 0.0, "Cinematic low boom, dark long tail (Scene 6 'DISCIPLINE OVER EGO')", "impact"


def sfx_r4ge_impact():
    pre = 0.3
    d = 3.4
    t = T(d)
    th = t - pre
    on = th >= 0
    tp = np.maximum(th, 0)
    # reverse swell into the hit
    sw = stft_shape(noise(len(t), 1501, "pink"), bell_gain(np.linspace(600, 5000, 64), 1.0))
    swell = sw * np.where(on, 0, (t / pre) ** 3) * 0.5
    sub = sine(np.where(on, 44 + 70 * np.exp(-tp / 0.08), 114)) * np.exp(-tp / 0.9) * on
    metal = metal_partials(330, [1.0, 1.414, 2.76, 3.17, 5.4, 6.83, 8.9], [0.9, 0.7, 0.5, 0.45, 0.25, 0.2, 0.12],
                           [0.6, 0.5, 0.5, 0.35, 0.3, 0.2, 0.15], d - pre, 1502)
    metal = np.concatenate([np.zeros(N(pre)), metal])[: len(t)]
    snap = np.zeros(len(t))
    s = hp(noise(N(0.015), 1503), 1800) * expdec(N(0.015), 0.003)
    place(snap, s, pre)
    growl = sat(saw(np.full(len(t), 55.0)) + saw(np.full(len(t), 55.4)), 3.0)
    growl = lp(growl, 700) * np.exp(-tp / 0.5) * on * 0.35
    y = sat(sub * 1.3 + growl, 1.6) + metal * 0.55 + snap * 1.2 + swell
    y = np.stack([y, y])
    y[1] = 0.85 * y[1] + 0.15 * np.roll(metal * 0.55, N(0.007))
    y = reverb(y, rt=2.8, wet=0.38, damp=6000, seed=1504)
    return y, pre, "Signature R4GE logo hit: reverse swell -> sub + metallic anvil transient + growl + long tail", "brand"


# ---------------------------------------------------------- engines


def engine_kernel(seed, res, lpf=1800, length=0.07, exc_tau=0.002):
    """One combustion/exhaust pulse: short excitation through exhaust resonances."""
    n = N(length)
    e = noise(n, seed) * expdec(n, exc_tau)
    e[0] += 0.6
    k = np.zeros(n)
    for f, q, g in res:
        k += g * reson(e, f, q)
    k = lp(k + 0.15 * e, lpf, 4)
    return k / np.abs(k).max()


def pulse_train(freq, n, jitter=0.12, seed=0, pattern=(0.0,), periodic=False, amp=None):
    """Impulse train at instantaneous firing frequency `freq` (array, Hz of the full cycle);
    `pattern` = firing offsets within a cycle (e.g. 270-degree twin: (0, 0.375))."""
    ph = np.cumsum(np.broadcast_to(freq, (n,))) / SR
    r = rng(seed)
    out = np.zeros(n)
    ncyc = int(np.floor(ph[-1])) + 1
    jit = r.uniform(1 - jitter, 1 + jitter, (ncyc + 1) * len(pattern))
    k = 0
    for c in range(ncyc + 1):
        for off in pattern:
            target = c + off
            i = int(np.searchsorted(ph, target))
            if 0 <= i < n:
                a = jit[k] * (amp[i] if amp is not None else 1.0)
                out[i] += a
            k += 1
    return out


def circ_conv(x, k):
    L = len(x)
    kp = np.zeros(L)
    kp[: len(k)] = k
    return np.real(np.fft.ifft(np.fft.fft(x) * np.fft.fft(kp)))


def sfx_engine_group_ambience():
    L_sec = 8.0
    L = N(L_sec)
    t = np.arange(L) / SR
    out = np.zeros((2, L))
    bikes = [  # (cycle Hz (=rpm/120), pattern, resonances, pan, gain, seed)
        (20.0, (0.0,), [(95, 4, 1.0), (260, 5, 0.6), (820, 3, 0.25)], -0.5, 1.0, 1601),          # single (Captain)
        (19.0, (0.0, 0.375), [(110, 4, 1.0), (300, 5, 0.5), (950, 3, 0.2)], 0.45, 0.8, 1602),    # 270-deg twin
        (21.5, (0.0,), [(85, 3.5, 1.0), (230, 4, 0.6), (700, 3, 0.3)], 0.15, 0.6, 1603),         # single (ADV)
        (18.5, (0.0, 0.5), [(120, 4, 1.0), (340, 5, 0.5), (1100, 3, 0.2)], -0.2, 0.55, 1604),    # parallel twin (tourer)
    ]
    for cyc, pat, res, pan, g, seed in bikes:
        # periodic rpm drift: integer cycles over the loop so the train is exactly L-periodic
        f0 = round(cyc * L_sec) / L_sec
        drift = 1 + 0.035 * np.sin(2 * np.pi * 1 * t / L_sec + seed) + 0.015 * np.sin(2 * np.pi * 3 * t / L_sec + 2 * seed)
        f = f0 * drift
        f *= (round(f0 * L_sec) / (f.sum() / SR))  # exact integer number of cycles in L
        tr = pulse_train(f, L, jitter=0.18, seed=seed, pattern=pat)
        k = engine_kernel(seed, res, lpf=1600 + 300 * (seed % 3))
        eng = circ_conv(tr, k)
        eng /= np.abs(eng).max()
        sway = 0.85 + 0.15 * np.sin(2 * np.pi * 2 * t / L_sec + seed * 0.7)
        out += stereo(eng * g * sway, pan + 0.1 * np.sin(2 * np.pi * t / L_sec + seed))
    # Bro's inline-4 somewhere in the pack: faint high whine (periodic)
    fi = round(95 * L_sec) / L_sec
    whine = circ_conv(pulse_train(np.full(L, fi), L, 0.05, 1605, (0, 0.25, 0.5, 0.75)),
                      engine_kernel(1605, [(380, 6, 1.0), (1200, 4, 0.4)], lpf=3000))
    wv = 1 + 0.5 * np.sin(2 * np.pi * 2 * t / L_sec + 1.0)
    out += stereo(lp(whine / np.abs(whine).max(), 2500) * 0.06 * wv, 0.3)
    # road + wind + tyres (noise; made loopable with crossfade)
    X = N(0.6)
    road = lp(noise(L + X, 1606, "brown"), 400) * 0.5 + bp(noise(L + X, 1607, "pink"), 600, 3000) * 0.12
    out += loop_xfade(stereo(road), L, X) * 0.6
    out = reverb_circular(out, rt=0.5, wet=0.12, seed=1608)
    out = hp_circular(out, 35)
    return out, 0.0, "8 s seamless loop: group of single/twin-cylinder bikes cruising + road/wind noise", "engine"


def _rpm_engine(rpm, cyl_per_rev, res, seed, throttle=None, lpf=2500):
    n = len(rpm)
    f = rpm / 60.0 * cyl_per_rev  # firings per second
    amp = 0.35 + 0.65 * throttle if throttle is not None else None
    tr = pulse_train(f, n, jitter=0.08, seed=seed, amp=amp)
    k = engine_kernel(seed, res, lpf=lpf, length=0.05)
    return signal.fftconvolve(tr, k)[:n]


def sfx_engine_rev():
    d = 1.9
    t = T(d)
    keys_t = [0.0, 0.08, 0.30, 0.52, 0.66, 0.92, 1.25, 1.9]
    keys_r = [1600, 1600, 7800, 2600, 2400, 9200, 1800, 1500]
    rpm = np.interp(t, keys_t, keys_r)
    rpm = signal.filtfilt(*signal.butter(2, 12, fs=SR), rpm)
    thr = np.clip(np.gradient(rpm) * SR / 40000, 0, 1)  # throttle while rpm rising
    thr = signal.filtfilt(*signal.butter(2, 20, fs=SR), thr)
    thr = np.clip(thr, 0, 1)
    eng = _rpm_engine(rpm, 2.0, [(160, 4, 1.0), (520, 5, 0.6), (1500, 3, 0.35)], 1701, thr, lpf=4000)
    eng /= np.abs(eng).max()
    intake = stft_shape(noise(len(t), 1702, "pink"), lambda f, tt: np.exp(-0.5 * (np.log2(np.maximum(f, 1) / np.interp(tt, t, rpm / 60 * 4)) * 1.5) ** 2))
    y = eng * (0.6 + 0.4 * rpm / 9200) + intake * (0.1 + 0.6 * thr)
    y *= np.clip((d - 0.05 - t) / 0.45, 0, 1) ** 1.5  # settle back to idle and fade (no hard stop)
    y = sat(y * 1.3, 1.3)
    y = reverb(y, rt=0.6, wet=0.12, seed=1703)
    return y, 0.30, "Bro's impatient double throttle blip (inline-4 sportbike); sync = first blip top", "engine"


def sfx_engine_passby():
    d = 3.2
    t = T(d)
    tc, v, d0, c = 1.6, 22.0, 5.0, 343.0
    x = v * (t - tc)
    r = np.sqrt(x ** 2 + d0 ** 2)
    vr = -v * x / r
    dop = c / (c - vr)
    rpm = 5200 * dop
    eng = _rpm_engine(rpm, 1.0, [(105, 4, 1.0), (300, 5, 0.6), (900, 3, 0.3)], 1801, np.full(len(t), 0.7), lpf=3000)
    eng /= np.abs(eng).max()
    tyre = bp(noise(len(t), 1802, "pink"), 300, 2500) * 0.25
    y = (eng + tyre) * (d0 / r) ** 1.2
    y = stft_shape(y, lambda f, tt: 1 / (1 + (f / (1200 + 9000 * np.interp(tt, t, d0 / r))) ** 2))
    pan = np.clip(x / r, -0.9, 0.9)
    y = stereo(y, pan)
    y = reverb(y, rt=0.9, wet=0.15, seed=1803)
    return y, tc, "Single bike pass-by L->R with Doppler; sync = closest point", "engine"


def sfx_engine_fade_out():
    d = 4.2
    t = T(d)
    off = 2.1
    rpm = np.where(t < off, 1250 + 40 * np.sin(2 * np.pi * 1.3 * t), 1250 * np.exp(-(t - off) / 0.45))
    amp = np.where(t < off, 1.0, np.exp(-(t - off) / 0.35))
    rpm = np.maximum(rpm, 1)
    eng = _rpm_engine(rpm, 0.5, [(70, 3, 1.0), (180, 4, 0.7), (520, 3, 0.3)], 1901, None, lpf=1400)
    eng = eng * amp * np.where(rpm < 350, 0, 1)
    eng /= np.abs(eng).max()
    mech = hp(noise(len(t), 1902), 2500) * 0.02 * amp
    tick = np.zeros(len(t))
    for k, tt in enumerate([3.3, 3.75]):  # cooling metal ticks
        place(tick, metal_partials(3100 + 400 * k, [1, 2.3], [0.02, 0.01], [1, 0.5], 0.08, 1903), tt, 0.08)
    y = eng + mech + tick
    y = reverb(y, rt=0.7, wet=0.15, seed=1904)
    return y, 0.0, "Single-cylinder idle (putt-putt) -> ignition off -> cooling ticks (outro)", "engine"


def sfx_dhaba_ambience():
    L_sec = 8.0
    L = N(L_sec)
    X = N(0.8)
    n = L + X
    t = np.arange(n) / SR
    r = rng(2001)
    out = np.zeros((2, n))
    # distant highway: brown noise + slow swells of passing trucks
    traffic = lp(noise(n, 2002, "brown"), 350) * (0.6 + 0.4 * np.sin(2 * np.pi * t / 4.7) ** 2)
    traffic += bp(noise(n, 2003, "pink"), 200, 1200) * 0.2 * np.exp(-((t - 3.0) / 1.1) ** 2)
    out += stereo(traffic * 0.6, -0.2)
    # murmur: several distant "voices" = pink noise through moving formants, syllabic AM ~4-5 Hz
    for k in range(5):
        f1 = r.uniform(350, 700)
        f2 = r.uniform(1100, 2000)
        nz = noise(n, 2010 + k, "pink")
        rate = r.uniform(3.5, 5.5)
        mv = 1 + 0.25 * np.sin(2 * np.pi * rate * 0.5 * t + k)
        g = lambda f, tt, f1=f1, f2=f2, mv=mv: (
            np.exp(-0.5 * (np.log2(np.maximum(f, 1) / (f1 * np.interp(tt, t, mv))) * 2.5) ** 2)
            + 0.6 * np.exp(-0.5 * (np.log2(np.maximum(f, 1) / (f2 * np.interp(tt, t, mv))) * 3) ** 2))
        v = stft_shape(nz, g)
        syl = np.clip(np.sin(2 * np.pi * rate * t + r.uniform(0, 6)) + 0.3 * np.sin(2 * np.pi * 1.3 * t + k), 0, None) ** 1.5
        phrase = (np.sin(2 * np.pi * r.uniform(0.12, 0.3) * t + r.uniform(0, 6)) > -0.3).astype(float)
        phrase = signal.filtfilt(*signal.butter(1, 6, fs=SR), phrase)
        out += stereo(lp(v * syl * phrase, 2200) * 0.35, r.uniform(-0.7, 0.7))
    # steel utensils + chai glasses
    for tt, f0, g in [(0.9, 1850, 0.35), (2.6, 2400, 0.25), (2.75, 2600, 0.18), (4.4, 1500, 0.3), (6.3, 2100, 0.28)]:
        cl = metal_partials(f0, [1, 1.63, 2.41, 3.3, 4.7], [0.25, 0.18, 0.12, 0.08, 0.05], [1, .6, .5, .3, .2], 0.5, int(tt * 100))
        place(out, stereo(hp(cl, 700), r.uniform(-0.6, 0.6)), tt, g)
    # faint distant horn (two-tone, lowpassed)
    ht = T(0.55)
    horn = (square(np.full(len(ht), 415.0)) + 0.8 * square(np.full(len(ht), 523.0))) * np.minimum(1, ht / 0.03) * np.minimum(1, (0.55 - ht) / 0.05)
    horn = lp(horn, 1500) * 0.12
    place(out, stereo(horn, 0.6), 5.1)
    out = loop_xfade(out, L, X)
    out = reverb_circular(out, rt=0.9, wet=0.18, seed=2004)
    out = hp_circular(out, 40)
    return out, 0.0, "8 s seamless loop: roadside dhaba (distant traffic, murmur, steel utensils, faint horn)", "ambience"


def sfx_tick_typing():
    r = rng(2101)
    y = np.zeros(N(1.3))
    tt = 0.0
    while tt < 1.15:
        k = bp(noise(N(0.008), int(tt * 1e4)), r.uniform(2500, 3500), r.uniform(6000, 9000)) * expdec(N(0.008), 0.0012)
        k += sine(np.full(N(0.008), r.uniform(1800, 2600))) * expdec(N(0.008), 0.0015) * 0.4
        place(y, k, tt, r.uniform(0.6, 1.0))
        tt += r.uniform(0.045, 0.085)
    y = reverb(y, rt=0.2, wet=0.08, seed=2102)
    return y, 0.0, "HUD readout ticks (~16 tiny clicks over 1.2 s); sync = first tick", "ui"


# ---------------------------------------------------------- groove kit (shared by groove_bed, perc_fill, r4ge_sting)
# Voice-band aware: kick/tom energy < 400 Hz, snare/clap "crack" mostly > 4.5 kHz, hats > 7 kHz,
# only a small 1-4 kHz component so a voiceover keeps its intelligibility band.

GB_BPM = 116.0
GB_BEAT = 60.0 / GB_BPM
GB_S16 = GB_BEAT / 4


def _gb_kick(seed=4101, vel=1.0):
    t = T(0.42)
    f = 48 + 112 * np.exp(-t / 0.028)
    body = sine(f) * expdec(t, 0.15)
    knock = bp(noise(len(t), seed), 120, 400) * expdec(t, 0.012) * 0.35
    y = sat(body * 1.6 + knock, 1.8)
    c = hp(noise(N(0.004), seed + 1), 5000) * np.linspace(1, 0, N(0.004)) * 0.35
    y[: len(c)] += c
    return y * np.minimum(1, t / 0.0005) * vel


def _gb_snare(seed=4111, vel=1.0):
    t = T(0.32)
    body = sine(190 * (1 + 0.3 * np.exp(-t / 0.01))) * expdec(t, 0.045) + 0.5 * sine(np.full(len(t), 330.0)) * expdec(t, 0.03)
    nz = noise(len(t), seed)
    wires = lp(hp(nz, 4500, 2), 9000, 2) * expdec(t, 0.075)
    mid = bp(nz, 1000, 4000) * expdec(t, 0.03) * 0.22
    low = bp(nz, 250, 900) * expdec(t, 0.04) * 0.5
    clp = np.zeros(len(t))
    for k, dt in enumerate([0.0, 0.009, 0.018]):  # tight clap layer, mostly above the voice band
        b = (bp(noise(N(0.03), seed + 5 + k), 4500, 10000) + 0.3 * bp(noise(N(0.03), seed + 9 + k), 700, 1100)) * expdec(N(0.03), 0.005)
        place(clp, b, dt, 0.5)
    y = body * 0.9 + wires * 0.9 + mid + low + clp
    return y * np.minimum(1, t / 0.0005) * vel


def _gb_tom(freq, seed=4121, vel=1.0):
    t = T(0.45)
    y = sine(freq * (1 + 0.5 * np.exp(-t / 0.02))) * expdec(t, 0.16)
    y += bp(noise(len(t), seed), 100, 600) * expdec(t, 0.015) * 0.4
    return sat(y * 1.3, 1.4) * np.minimum(1, t / 0.0005) * vel


def _gb_crash(dur=1.2, tau=0.5, seed=4131):
    t = T(dur)
    y = hp(noise(len(t), seed), 5500, 4) * expdec(t, tau)
    y += hp(metal_partials(530, [1, 1.47, 2.31, 3.9, 5.2, 7.1, 9.3], [1, .9, .7, .6, .5, .4, .3], [.2] * 7, dur, seed + 1), 5000) * 0.4
    return y * np.minimum(1, t / 0.0008)


# ---------------------------------------------------------- UI ticks / fills / outro sting (Ep01 groove pack)


def sfx_ui_tick():
    t = T(0.14)
    f = 1650 * (1 + 0.12 * np.exp(-t / 0.003))
    y = sine(f) * expdec(t, 0.010) + 0.25 * sine(3.0 * f) * expdec(t, 0.004)
    y[: N(0.0025)] += hp(noise(N(0.0025), 4201), 6000) * np.linspace(1, 0, N(0.0025)) * 0.35
    y = y * np.minimum(1, t / 0.0006)
    y = reverb(y, rt=0.25, wet=0.08, seed=4202)
    return y, 0.0, "Soft digital tick (1.65 kHz blip, ~15 ms) for diagram labels / checklist items", "ui"


def _signal_tick(note, seed):
    """Shared timbre for the four hand-signal cards: rounded 'tock' (phase-locked 1st-3rd harmonics, so the
    waveform shape -- hence peak-to-loudness ratio -- is identical for every pitch) + a soft air click."""
    t = T(0.42)
    f0 = note_hz(note)
    th = 2 * np.pi * phase_of(f0 * (1 + 0.03 * np.exp(-t / 0.01)))
    env = np.minimum(1, t / 0.003) * np.where(t < 0.012, 1.0, np.exp(-(t - 0.012) / 0.075))
    y = (np.sin(th) + 0.22 * np.sin(2 * th) + 0.06 * np.sin(3 * th)) * env
    y[: N(0.002)] += hp(noise(N(0.002), seed), 6500) * np.linspace(1, 0, N(0.002)) * 0.2
    # kept dry on purpose: a near-pure tone through a random reverb IR picks up a pitch-dependent gain
    # (comb response), which would make the four ticks uneven in loudness
    return y


def sfx_signal_tick_1():
    return _signal_tick("E5", 4301), 0.0, "Hand-signal card tick 1/4 (E5); same timbre as 2-4, gently ascending E-G-A-B", "ui"


def sfx_signal_tick_2():
    return _signal_tick("G5", 4301), 0.0, "Hand-signal card tick 2/4 (G5); same timbre as 1/3/4, gently ascending E-G-A-B", "ui"


def sfx_signal_tick_3():
    return _signal_tick("A5", 4301), 0.0, "Hand-signal card tick 3/4 (A5); same timbre as 1/2/4, gently ascending E-G-A-B", "ui"


def sfx_signal_tick_4():
    return _signal_tick("B5", 4301), 0.0, "Hand-signal card tick 4/4 (B5); same timbre as 1-3, gently ascending E-G-A-B", "ui"


def sfx_speedo_tick():
    t = T(0.11)
    y = bp(noise(N(0.004), 4401), 2500, 7000) * expdec(N(0.004), 0.0006) * 0.8  # needle detent click
    y = np.pad(y, (0, len(t) - len(y)))
    y += sine(np.full(len(t), 1150.0)) * expdec(t, 0.006) * 0.45  # small metal gauge ping
    y += sine(np.full(len(t), 2870.0)) * expdec(t, 0.0025) * 0.2
    y += sine(320 * (1 + 0.2 * np.exp(-t / 0.004))) * expdec(t, 0.012) * 0.5  # plastic housing 'thock'
    y = y * np.minimum(1, t / 0.0004)
    y = reverb(y, rt=0.2, wet=0.07, seed=4402)
    return y, 0.0, "Soft speedometer needle tick (detent click + tiny gauge ping + housing thock)", "ui"


def sfx_perc_fill():
    """2-beat fill at 116 BPM (same kit as groove_bed); sync = the last hit (kick+snare+splash)."""
    end = 8 * GB_S16
    y = np.zeros((2, N(end + 0.75)))
    hits = [(0, "s", 0.55), (2, "s", 0.45), (3, "s", 0.6), (4, "th", 0.75), (5, "th", 0.6), (6, "tl", 0.85)]
    for st, kind, v in hits:
        if kind == "s":
            x, pan = _gb_snare(4501 + st, v), 0.0
        else:
            x, pan = _gb_tom(note_hz("A2") if kind == "th" else note_hz("E2"), 4511 + st, v), (0.25 if kind == "th" else -0.25)
        place(y, stereo(x, pan), st * GB_S16)
    place(y, _gb_kick(4521, 1.0), end)
    place(y, _gb_snare(4522, 0.9), end)
    place(y, stereo(_gb_crash(0.7, 0.18, 4523), 0.3), end, 0.4)
    y = reverb(y, rt=0.7, wet=0.12, seed=4524, tail=False)
    return y, end, "2-beat drum fill at 116 BPM (snare-snare-snare, toms, 'ba-dum-tss' final hit); sync = last hit", "comedic"


def sfx_r4ge_sting():
    """Signature outro sting in E minor (matches groove_bed): bass hit at 0 + motif E5 . G5 F#5 B5~."""
    d = 2.0
    n = N(d)
    out = np.zeros((2, n))
    t = T(d)
    sub = sine(41.2 + 70 * np.exp(-t / 0.05)) * expdec(t, 0.45)
    bass = lp(saw(np.full(n, note_hz("E2"))) * 0.5 + sine(np.full(n, note_hz("E2"))), 600) * expdec(t, 0.35)
    place(out, sat(sub * 1.5 + bass * 0.7, 1.8) * np.minimum(1, t / 0.0005), 0.0)
    place(out, _gb_kick(4601, 0.8), 0.0)
    place(out, _gb_snare(4602, 0.8), 0.0)
    place(out, stereo(_gb_crash(1.6, 0.45, 4603), -0.2), 0.0, 0.35)
    motif = [("E5", 0, 0.24, 0.85), ("G5", 2, 0.12, 0.75), ("F#5", 3, 0.12, 0.75), ("B5", 4, 1.2, 1.0)]  # (note, 16th, len, vel)
    lead = np.zeros((2, n))
    for k, (nm, st, ln, v) in enumerate(motif):
        f0 = note_hz(nm)
        tt = T(ln + 0.35)
        f = f0 * (1 + 0.003 * np.sin(2 * np.pi * 5.5 * tt) * smoothstep((tt - 0.25) / 0.3))
        osc = 0.5 * (saw(f * 0.997) + saw(f * 1.003)) + 0.4 * square(f / 2) + 0.6 * sine(f)
        fc = 900 + 2600 * np.exp(-tt / 0.08)
        osc = stft_shape(osc, lambda fr, ti, fc=fc, tt=tt: 1 / (1 + (fr / np.interp(ti, tt, fc)) ** 3), 512)
        env = np.minimum(1, tt / 0.004) * np.where(tt < ln, 0.55 + 0.45 * np.exp(-tt / 0.07), 0) \
            + np.where(tt >= ln, (0.55 + 0.45 * np.exp(-ln / 0.07)) * np.exp(-(tt - ln) / 0.12), 0)
        bell = fm_bell(f0 * 2, ln + 0.35, ratio=2.0, index=1.2, tau=0.25 if k < 3 else 0.6, idx_tau=0.05) * 0.18
        place(lead, stereo(osc * env + bell, [-0.15, 0.15, -0.1, 0.0][k]), st * GB_S16, v)
    place(out, _gb_kick(4604, 0.45), 4 * GB_S16)  # light kick under the last note: the 'da-da-DAA' landing
    out = out + reverb(lead, rt=1.1, wet=0.25, damp=6000, seed=4605, tail=False) * 1.2
    out = reverb(out, rt=0.9, wet=0.15, seed=4606, tail=False)
    fade = np.ones(n)
    fade[N(1.55):] = np.linspace(1, 0, n - N(1.55)) ** 1.5
    return out * fade, 0.0, "Signature R4GE outro sting (E minor, 116 BPM feel): sub/bass hit + kick/snare/crash at 0, motif E5 . G5 F#5 B5~ (16ths), ~2 s", "brand"


SFX = {k[4:]: v for k, v in globals().items() if k.startswith("sfx_")}

# ============================================================== MUSIC


def supersaw_chord(freqs, n, voices=3, detune=0.008, seed=0):
    r = rng(seed)
    y = np.zeros((2, n))
    for f in freqs:
        for v in range(voices):
            dt = (v - (voices - 1) / 2) * detune
            s = saw(np.full(n, f * (1 + dt)), r.uniform(0, 1))
            y += stereo(s, (v - (voices - 1) / 2) * 0.6)
    return y / (len(freqs) * voices)


def music_trap_bed():
    bpm = 140.0
    beat = 60 / bpm
    bar = 4 * beat
    bars = 32
    total = bars * bar + 2.5
    n = N(total)
    out = np.zeros((2, n))
    # F minor: i - VI - iv - V   (Fm, Db, Bbm, C)  2 bars each
    prog = [("F", ["F3", "Ab3", "C4", "Eb4"], "F1"), ("Db", ["Db3", "F3", "Ab3", "C4"], "Db2"),
            ("Bbm", ["Bb2", "Db3", "F3", "Ab3"], "Bb1"), ("C", ["C3", "E3", "G3", "Bb3"], "C2")]
    sections = [  # (name, first bar, last bar exclusive, layers)
        ("intro", 0, 4, {"pad", "hats_lo"}),
        ("A", 4, 12, {"pad", "kick", "clap", "hats", "808"}),
        ("B", 12, 20, {"pad", "kick", "clap", "hats", "808", "rolls", "bell"}),
        ("breakdown", 20, 24, {"pad", "808", "bell"}),
        ("C", 24, 31, {"pad", "kick", "clap", "hats", "808", "rolls", "bell"}),
        ("end", 31, 32, {"pad", "kick", "808"}),
    ]
    layers_at = {}
    for name, a, b, ly in sections:
        for k in range(a, b):
            layers_at[k] = ly
    K = kick()
    C = clap()
    H = hat()
    HO = hat(True)
    drums = np.zeros((2, n))
    bass = np.zeros(n)
    bell = np.zeros((2, n))
    r = rng(3001)
    kick_times = []
    for b_i in range(bars):
        ly = layers_at[b_i]
        t0 = b_i * bar
        chord = prog[(b_i // 2) % 4]
        # kick pattern (16ths): 0, 6(a of 2), 10, + variation
        kpat = [0, 6, 10] if b_i % 2 == 0 else [0, 7, 11, 14]
        if "kick" in ly:
            for s in kpat:
                place(drums, stereo(K), t0 + s * beat / 4, 0.9)
                kick_times.append(t0 + s * beat / 4)
        if "clap" in ly:
            place(drums, stereo(reverb(C, 0.8, 0.25, seed=3002, tail=False)[0] * 1.0), t0 + 2 * beat, 0.75)
        if "hats" in ly or "hats_lo" in ly:
            g = 0.22 if "hats" in ly else 0.10
            steps = list(range(0, 16, 2))
            rolls = []  # (start 16th, number of hits, length in 16ths)
            if "rolls" in ly and b_i % 2 == 1:
                rolls = [(12, 6, 4)] if b_i % 4 == 1 else [(10, 3, 2), (14, 4, 2)]
            for s in steps:
                if any(rs <= s < rs + rl for rs, _, rl in rolls):
                    continue
                place(drums, stereo(H, 0.25), t0 + s * beat / 4, g * (1.0 if s % 4 == 0 else 0.7))
            for rs, cnt, rl in rolls:
                for q in range(cnt):
                    tt = t0 + rs * beat / 4 + q * (rl * beat / 4) / cnt
                    place(drums, stereo(H, 0.25), tt, g * (0.45 + 0.4 * q / cnt))
            if "hats" in ly and b_i % 4 == 3:
                place(drums, stereo(HO, -0.2), t0 + 3.5 * beat, g * 0.6)
        if "808" in ly:
            root = note_hz(chord[2])
            nxt = note_hz(prog[((b_i + 1) // 2) % 4][2])
            hits = [(0, 1.6 * beat), (6, 1.0 * beat)] if b_i % 2 == 0 else [(0, 1.7 * beat), (11, 1.3 * beat)]
            for s, L in hits:
                tt = T(L + 0.25)
                glide = b_i % 2 == 1 and s == 11 and b_i % 4 == 3
                f = np.full(len(tt), root)
                if glide:
                    f = root * (nxt / root) ** smoothstep((tt - 0.08) / 0.12)
                f = f * (1 + 0.6 * np.exp(-tt / 0.012))
                e = np.minimum(1, tt / 0.004) * np.where(tt < L, np.exp(-tt / 1.2), np.exp(-L / 1.2) * np.exp(-(tt - L) / 0.04))
                b808 = sat((sine(f) + 0.08 * sine(2 * f)) * e * 1.6, 2.2)
                place(bass, b808, t0 + s * beat / 4, 0.9)
        if "bell" in ly:
            motif = [("C5", 0, 0.5), ("Ab4", 1.5, 0.5), ("G4", 2, 1.0)] if b_i % 2 == 0 else [("F4", 0, 0.5), ("G4", 0.75, 0.5), ("Ab4", 1.5, 1.5)]
            if chord[0] == "C":
                motif = [("E4", 0, 0.5), ("G4", 1.5, 0.5), ("Bb4", 2, 1.0)] if b_i % 2 == 0 else [("C5", 0, 2.0)]
            for nm, bt, ln in motif:
                bl = fm_bell(note_hz(nm), ln * beat + 0.8, ratio=3.0, index=1.5, tau=0.45, idx_tau=0.08)
                place(bell, stereo(bl, 0.2 * (1 if bt % 1 == 0 else -1)), t0 + bt * beat, 0.16)
    # pad: chord per 2 bars, warm supersaw through low-pass with slow LFO, crossfaded
    pad = np.zeros((2, n))
    for b_i in range(0, bars, 2):
        chord = prog[(b_i // 2) % 4]
        L = 2 * bar + 0.6
        seg = supersaw_chord([note_hz(x) for x in chord[1]], N(L), 3, 0.007, seed=b_i)
        env = adsr(N(L), 0.25, 0.2, 0.85, 0.6)
        place(pad, seg * env, b_i * bar - 0.05 if b_i else 0.0)
    lfo_t = np.arange(n) / SR
    cutoff_track = 900 + 500 * np.sin(2 * np.pi * lfo_t / (8 * bar))
    pad = stft_shape(pad, lambda f, tt: 1 / (1 + (f / np.interp(tt, lfo_t, cutoff_track)) ** 4))
    sub_pad = np.zeros((2, n))
    for b_i in range(bars):  # section-dependent pad level
        ly = layers_at[b_i]
        g = 0.9 if b_i < 4 or "kick" not in ly else 0.6
        sub_pad[:, N(b_i * bar):N((b_i + 1) * bar)] = g
    sub_pad[:, N(bars * bar):] = sub_pad[:, N(bars * bar) - 1:N(bars * bar)]
    sub_pad = signal.filtfilt(*signal.butter(1, 3, fs=SR), sub_pad)
    pad = reverb(pad * sub_pad, rt=2.5, wet=0.35, seed=3003, tail=False)
    # sidechain pump on pad from kicks
    duck = np.ones(n)
    for kt in kick_times:
        i = N(kt)
        L = N(0.22)
        seg = 1 - 0.45 * np.exp(-np.arange(L) / SR / 0.07)
        duck[i:i + L] = np.minimum(duck[i:i + L], seg[: len(duck[i:i + L])])
    pad *= duck
    bass = lp(bass, 900)
    drums = reverb(drums, rt=0.9, wet=0.12, seed=3004, tail=False)
    bell = reverb(bell, rt=2.0, wet=0.4, seed=3005, tail=False)
    out = pad * 0.8 + drums * 1.0 + stereo(bass) * 0.6 + bell
    # end: final kick + 808 ring out, fade tail
    fade = np.ones(n)
    fs = N(bars * bar + 0.3)
    fade[fs:] = np.linspace(1, 0, n - fs) ** 2
    out = out * fade
    sec_info = [{"name": nm, "bar": a + 1, "startSec": round(a * bar, 4), "startFrame": round(a * bar * 30, 2),
                 "endSec": round(b * bar, 4), "layers": sorted(ly)} for nm, a, b, ly in sections]
    info = {"bpm": bpm, "feel": "half-time trap (clap on beat 3)", "beatSec": round(beat, 6), "barSec": round(bar, 6),
            "beat0Sec": 0.0, "key": "F minor (i-VI-iv-V: Fm Db Bbm C, 2 bars each)", "bars": bars,
            "sections": sec_info,
            "loopable": "bars 5-12 (A) and 13-20 (B) loop cleanly on bar boundaries (offset = startSec*30 frames)"}
    return out, "Original cinematic trap bed, 140 BPM half-time, F minor, 32 bars", info


def brass(freqs, n, attack=0.06, seed=0, bright=1.0):
    t = np.arange(n) / SR
    y = supersaw_chord(freqs, n, 2, 0.004, seed)
    env = np.minimum(1, t / attack)
    fc = 300 + 3500 * bright * env * np.exp(-t / 1.5) + 500
    y = stft_shape(y, lambda f, tt: 1 / (1 + (f / np.interp(tt, t, fc)) ** 3))
    return y * env


def music_orchestral_fantasy():
    d = 6.5
    n = N(d)
    out = np.zeros((2, n))
    # timpani roll crescendo 0-1.2 s (D2)
    tt = 0.0
    k = 0
    while tt < 1.15:
        v = 0.15 + 0.85 * (tt / 1.15) ** 2
        place(out, stereo(timpani(note_hz("D2"), 1.2, v, seed=k), (-0.2 if k % 2 else 0.2)), tt, 0.5)
        tt += 0.055 - 0.015 * tt / 1.2
        k += 1
    # fanfare: "da-da DAAA" (D major: D-A-D...)
    stabs = [(1.20, 0.22, ["D3", "A3", "D4", "F#4"]), (1.48, 0.22, ["D3", "A3", "D4", "F#4"]),
             (1.76, 1.6, ["D3", "A3", "D4", "F#4", "A4"]), (3.40, 0.35, ["C3", "G3", "C4", "E4"]),
             (3.80, 2.4, ["D3", "A3", "D4", "F#4", "A4", "D5"])]
    for st, ln, ch in stabs:
        b = brass([note_hz(x) for x in ch], N(ln + 0.4), 0.04 if ln < 0.5 else 0.08, seed=int(st * 100))
        e = np.ones(b.shape[1])
        e[N(ln):] = np.exp(-np.arange(b.shape[1] - N(ln)) / SR / 0.12)
        place(out, b * e, st, 0.9)
        place(out, stereo(timpani(note_hz("D2") if ch[0] == "D3" else note_hz("C2"), 2.0, 1.0, seed=int(st * 10))), st, 0.6)
    # strings: sustained D major from 1.76 with swell, vibrato
    t = T(d - 1.76)
    s = np.zeros((2, len(t)))
    for nm in ["D4", "F#4", "A4", "D5", "F#5"]:
        for v in range(4):
            f = note_hz(nm) * (1 + (v - 1.5) * 0.004) * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * t + v))
            s += stereo(saw(f, v * 0.25), (v - 1.5) * 0.4)
    s = lp(s, 3500) * (np.minimum(1, t / 0.6) * np.where(t > 3.6, np.exp(-(t - 3.6) / 0.5), 1))[None, :] * 0.06
    place(out, s, 1.76)
    # cymbal crashes
    for st in [1.76, 3.80]:
        cy = hp(noise(N(3.0), int(st * 7)), 3500) * expdec(N(3.0), 0.9)
        cy += metal_partials(420, [1, 1.47, 2.31, 3.9, 5.2, 7.1], [1.2, 1, .8, .6, .5, .4], [.2] * 6, 3.0, 3101) * 0.5
        place(out, stereo(hp(cy, 2500)), st, 0.25)
    out = reverb(out, rt=2.6, wet=0.4, damp=6000, seed=3102, tail=False)
    fade = np.ones(n)
    fade[N(5.7):] = np.linspace(1, 0, n - N(5.7))
    out *= fade
    info = {"bpm": None, "key": "D major", "hits": [{"name": "stab1", "sec": 1.20}, {"name": "stab2", "sec": 1.48},
            {"name": "big hit + crash", "sec": 1.76}, {"name": "pickup", "sec": 3.40}, {"name": "final hit + crash", "sec": 3.80}],
            "notes": "0-1.2 s timpani roll crescendo; 'da-da-DAAA' fanfare; strings swell; fades 5.7-6.5 s. Cut it hard with record_scratch for the reality check."}
    return out, "Synth-orchestral 'racing glory' fanfare: timpani roll, brass stabs, strings, crashes (D major)", info


def music_action_sting():
    d = 3.3
    n = N(d)
    out = np.zeros((2, n))
    # BRAAM at 0: low brass cluster, heavy drive, filter opening
    t = T(2.6)
    fr = [note_hz(x) for x in ["A1", "A2", "E3", "A3", "C4"]]
    br = supersaw_chord(fr, len(t), 3, 0.01, 3201)
    env = np.minimum(1, t / 0.05) * np.exp(-t / 1.0)
    fc = 200 + 2200 * np.exp(-t / 0.5)
    br = stft_shape(br, lambda f, tt: 1 / (1 + (f / np.interp(tt, t, fc)) ** 3))
    br = sat(br * 4.0, 2.5) * env
    sub = sine(np.full(len(t), note_hz("A1"))) * env * 0.8
    place(out, br * 0.7 + stereo(sub), 0.0)
    # big drum hits
    def drum(seed):
        tt = T(1.2)
        y = sine(45 + 90 * np.exp(-tt / 0.03)) * np.exp(-tt / 0.35) + lp(noise(len(tt), seed), 900) * np.exp(-tt / 0.06) * 0.7
        return sat(y * 1.5, 1.5)
    for st, g in [(0.0, 1.0), (1.0, 0.8), (1.25, 0.8), (1.5, 1.0), (2.0, 1.0)]:
        place(out, stereo(drum(int(st * 100) + 3202)), st, g)
    # metallic hit on the last
    place(out, stereo(metal_partials(250, [1, 1.41, 2.76, 3.9], [0.8, 0.6, 0.4, 0.3], [.5, .4, .3, .2], 1.2, 3203)), 2.0, 0.35)
    out = reverb(out, rt=2.2, wet=0.35, damp=4500, seed=3204, tail=False)
    fade = np.ones(n)
    fade[N(2.9):] = np.linspace(1, 0, n - N(2.9))
    out *= fade
    info = {"bpm": 120, "hits": [{"name": "BRAAM", "sec": 0.0}, {"name": "hit", "sec": 1.0}, {"name": "hit", "sec": 1.25},
                                 {"name": "hit", "sec": 1.5}, {"name": "final hit", "sec": 2.0}]}
    return out, "Trailer-style braam + big drum hits (thought-bubble action fantasy)", info


def music_cinematic_warm():
    bpm = 104.0
    beat = 60 / bpm
    d = 11.5
    n = N(d)
    out = np.zeros((2, n))
    chords = [(["D3", "A3", "E4", "F#4"], "D2"), (["B2", "F#3", "D4", "A4"], "B1"),
              (["G2", "D3", "B3", "F#4"], "G1"), (["A2", "E3", "A3", "D4"], "A1")]  # Dadd9  Bm7  Gmaj7  Asus4
    bar = 4 * beat
    arp_pat = [0, 2, 1, 3, 2, 1, 3, 2]
    for ci in range(5):
        ch, root = chords[min(ci, 3)] if ci < 4 else (["D3", "A3", "D4", "F#4"], "D2")
        t0 = ci * bar
        if t0 >= d:
            break
        L = bar + 1.0 if ci < 4 else d - t0
        prog = ci / 4
        pad = supersaw_chord([note_hz(x) for x in ch], N(L), 3, 0.005, seed=ci + 40)
        pad = lp(pad, 900 + 1200 * prog)
        env = adsr(N(L), 0.8 if ci == 0 else 0.3, 0.3, 0.9, 0.8)
        place(out, pad * env * (0.5 + 0.3 * prog), t0)
        sub = sine(np.full(N(L), note_hz(root))) * adsr(N(L), 0.3, 0.2, 0.9, 0.8)
        place(out, stereo(sub), t0, 0.25 + 0.25 * prog)
        if ci < 4:
            notes = [note_hz(x) * 2 for x in ch]
            for k in range(8):
                f = notes[arp_pat[k] % len(notes)]
                pl = pluck(f, 1.2, bright=0.4 + 0.4 * prog, seed=ci * 10 + k)
                place(out, stereo(pl, 0.35 if k % 2 else -0.35), t0 + k * beat / 2, 0.22 + 0.12 * prog)
            if ci >= 2:  # soft kick pulse joins the build
                for b in range(4):
                    place(out, stereo(kick(0.4, 110, 45, 0.03, 0.15, 0.1)), t0 + b * beat, 0.25 + 0.15 * (ci - 2))
    # resolution hit at the downbeat of bar 5 (= 4 bars in)
    res_t = 4 * bar
    place(out, stereo(timpani(note_hz("D2"), 2.5, 1.0, 3301)), res_t, 0.35)
    shimmer = sum(fm_bell(note_hz(x), 3.0, 2.0, 0.6, 1.2) for x in ["D6", "A6", "F#6"]) * 0.12
    place(out, stereo(shimmer), res_t)
    out = reverb(out, rt=2.8, wet=0.38, damp=5500, seed=3302, tail=False)
    fade = np.ones(n)
    fade[N(d - 1.3):] = np.linspace(1, 0, n - N(d - 1.3)) ** 1.5
    out *= fade
    info = {"bpm": bpm, "beatSec": round(beat, 6), "barSec": round(bar, 6), "key": "D major (Dadd9 Bm7 Gmaj7 Asus4 -> D)",
            "sections": [{"name": "pad+arp", "startSec": 0.0}, {"name": "build (kick pulse)", "startSec": round(2 * bar, 3)},
                         {"name": "resolution hit (D)", "startSec": round(res_t, 3)}, {"name": "ring-out", "startSec": round(res_t + 0.5, 3)}]}
    return out, "Warm pad + plucked arpeggio build -> resolution (Scene 5 'real aura farming')", info


def _fft_eq(x, gain_fn, pad_s=0.5):
    """Static zero-phase EQ in the FFT domain (zero-padded, so no wrap-around). gain_fn(freqs) -> gains."""
    x = stereo(x)
    n = x.shape[1]
    m = n + N(pad_s)
    fr = np.fft.rfftfreq(m, 1 / SR)
    return np.fft.irfft(np.fft.rfft(x, m, axis=-1) * gain_fn(fr), m, axis=-1)[:, :n]


def _voice_dip(depth_db, fc=2000.0, width_oct=0.9):
    """Broad bell cut centred on the speech-intelligibility band (~1-4 kHz)."""
    def g(fr):
        r = np.log2(np.maximum(fr, 1.0) / fc) / width_oct
        return 10 ** (-depth_db * np.exp(-0.5 * r * r) / 20)
    return g


def music_groove_bed():
    """Ep01 VO bed: 116 BPM instrumental hip-hop / motorsport-electronic groove in E minor.
    Timeline: 2-beat percussion pickup from 0.0 s -> bar 1 downbeat at 2 beats -> 28 bars of steady groove
    (Em C G D, 1 bar each) -> resolve hit on the downbeat of bar 29 -> ~1.5 s tail."""
    bpm, beat, s16 = GB_BPM, GB_BEAT, GB_S16
    bar = 4 * beat
    db = 2 * beat  # first downbeat (bar 1)
    bars = 28
    t_res = db + bars * bar  # resolve hit on the bar-29 line
    total = 60.5
    n = N(total)
    swing = 0.012  # odd 16ths a touch late: hip-hop pocket (beats/8ths stay on the grid)
    r = rng(4701)

    def at(b, step):
        return db + b * bar + step * s16 + (swing if step % 2 else 0.0)

    drums = np.zeros((2, n))
    kick_times = []

    def K(tt, v=1.0):
        place(drums, _gb_kick(4702, v), tt)
        kick_times.append(tt)

    def S(tt, v=1.0, pan=0.0, seed=4703):
        place(drums, stereo(_gb_snare(seed, v), pan), tt)

    H = hat(False, 4704)
    HO = hat(True, 4705)
    toms = {"hi": note_hz("B2"), "mid": note_hz("G2"), "lo": note_hz("E2")}

    def TOM(tt, which, v=1.0):
        place(drums, stereo(_gb_tom(toms[which], 4706 + len(which), v), {"hi": 0.3, "mid": 0.0, "lo": -0.3}[which]), tt)

    # ---- 0.0 s: 2-beat percussion opening (8 sixteenths) into the bar-1 downbeat
    K(0.0, 1.0)
    S(0.0, 0.9)
    place(drums, stereo(_gb_crash(0.6, 0.15, 4707), 0.25), 0.0, 0.3)
    place(drums, stereo(H, 0.25), 1 * s16 + swing, 0.25)
    TOM(2 * s16, "hi", 0.8)
    TOM(3 * s16 + swing, "hi", 0.65)
    K(4 * s16, 0.9)
    S(4 * s16, 0.8)
    TOM(5 * s16 + swing, "mid", 0.75)
    TOM(6 * s16, "lo", 0.85)
    S(7 * s16 + swing, 0.6, seed=4708)

    # ---- groove bars 1..28
    chords = ["Em", "C", "G", "D"]
    roots = {"Em": "E2", "C": "C2", "G": "G2", "D": "D2"}
    vox = {"Em": ["E3", "G3", "B3", "E4"], "C": ["E3", "G3", "C4", "E4"], "G": ["D3", "G3", "B3", "D4"], "D": ["D3", "F#3", "A3", "D4"]}
    kpat = {0: [0, 6, 10], 1: [0, 8, 10, 15]}
    bass_pat = [(0, 3, 0), (3, 3, 0), (6, 2, 12), (8, 3, 0), (11, 1, 0), (12, 2, 7), (14, 2, None)]
    riff_a = [(2, 2, .75), (3, 1, .45), (6, 3, .8), (7, 1, .4), (10, 2, .75), (11, 0, .45), (14, 3, .8), (15, 1, .4)]
    riff_b = [(0, 0, .6), (2, 2, .75), (5, 3, .7), (6, 1, .5), (8, 0, .6), (10, 2, .75), (13, 3, .7), (14, 1, .5)]
    bass = np.zeros(n)
    gtr = np.zeros((2, n))
    pad = np.zeros((2, n))

    def bass_note(f, dur, v=1.0, tail=0.03, tau=None):
        tt = T(dur + tail)
        gate = np.where(tt < dur, 1.0, np.exp(-(tt - dur) / 0.008)) if tau is None else np.exp(-tt / tau)
        env = np.minimum(1, tt / 0.003) * (0.65 + 0.35 * np.exp(-tt / 0.08)) * gate
        y = 0.8 * sine(np.full(len(tt), f)) + 0.45 * lp(saw(np.full(len(tt), f)), 700)
        return sat(y * env * 1.4, 1.5) * v

    def gtr_note(f, v, seed, tau=0.11, dur=0.45):
        tt = T(dur)
        return pluck(f, dur, bright=0.35, seed=seed) * expdec(tt, tau) * v

    for b in range(bars):
        ch = chords[b % 4]
        nxt = chords[(b + 1) % 4]
        last = b == bars - 1
        fill = b % 8 == 7 and not last
        # kick
        for s in kpat[b % 2]:
            if last and s > 8:
                continue
            K(at(b, s), 1.0 if s == 0 else 0.85)
        # snare backbeat + ghosts
        for s in (4, 12):
            if not (last and s == 12):
                S(at(b, s), 1.0)
        if b % 2 == 1 and not last:
            S(at(b, 7), 0.22, seed=4709)
        if b % 4 == 1:
            S(at(b, 15), 0.25, seed=4710)
        # hats (16ths, accented); open hat on odd bars at step 14
        for s in range(16):
            if (fill and s >= 13) or (last and s >= 8):
                continue
            if b % 2 == 1 and s == 14:
                place(drums, stereo(HO, -0.2), at(b, s), 0.18)
                continue
            v = [0.9, 0.35, 0.6, 0.4][s % 4] * r.uniform(0.88, 1.08)
            place(drums, stereo(H, 0.25), at(b, s), 0.17 * v)
        if fill:  # light phrase-end fill
            for s, v in [(13, 0.35), (14, 0.5), (15, 0.7)]:
                S(at(b, s), v, seed=4711 + s)
        if last:  # bar 28: beats 3-4 fill into the resolve
            for s, kind, v in [(8, "hi", 0.8), (9, "hi", 0.6), (10, "s", 0.6), (11, "s", 0.7),
                               (12, "mid", 0.85), (13, "mid", 0.7), (14, "lo", 0.9), (15, "s", 0.85)]:
                if kind == "s":
                    S(at(b, s), v, seed=4720 + s)
                else:
                    TOM(at(b, s), kind, v)
        # bass
        root = note_hz(roots[ch])
        for s, ln, semi in bass_pat:
            if last and s > 8:
                continue
            if semi is None:  # last 8th: lead into next chord (approach from a whole step below / 7th)
                semi = 10 if ch == "Em" else (2 if nxt == "Em" and ch == "D" else 12)
            if last and s == 8:
                ln = 4
            place(bass, bass_note(root * 2 ** (semi / 12), ln * s16 - 0.02, 1.0 if s in (0, 8) else 0.85), at(b, s))
        # plucked muted-guitar riff (bars 1-4 lighter: offbeat 8ths only)
        riff = riff_b if (b // 8) % 2 == 1 else riff_a
        for s, idx, v in riff:
            if b < 4 and s % 4 != 2:
                continue
            if last and s >= 8:
                continue
            f = note_hz(vox[ch][idx])
            place(gtr, stereo(gtr_note(f, v, 4730 + b * 16 + s), 0.3 if s % 4 == 2 else -0.3), at(b, s))
        # dark glue pad (low-passed well below the voice band)
        L = bar + 0.4 if not last else 2 * beat
        seg = supersaw_chord([note_hz(x) for x in vox[ch][:3]], N(L), 3, 0.006, seed=4800 + b)
        place(pad, seg * adsr(N(L), 0.08, 0.2, 0.8, 0.35), at(b, 0) - (0.02 if b else 0.0))

    # ---- resolve hit (bar 29 downbeat) on Em
    K(t_res, 1.0)
    S(t_res, 0.9)
    place(drums, stereo(_gb_crash(1.6, 0.55, 4740), 0.2), t_res, 0.4)
    place(bass, bass_note(note_hz("E2"), 1.4, 1.0, tail=0.0, tau=0.45), t_res)
    place(bass, sine(np.full(N(1.4), note_hz("E1"))) * expdec(N(1.4), 0.4) * np.minimum(1, T(1.4) / 0.004) * 0.6, t_res)
    for k, nm in enumerate(["E3", "B3", "E4", "G4"]):  # strummed Em, let ring
        place(gtr, stereo(gtr_note(note_hz(nm), 0.8, 4741 + k, tau=0.45, dur=1.5), (k - 1.5) * 0.2), t_res + 0.012 * k)
    seg = supersaw_chord([note_hz(x) for x in ["E3", "G3", "B3"]], N(1.5), 3, 0.006, seed=4745)
    place(pad, seg * adsr(N(1.5), 0.01, 0.1, 0.8, 1.2), t_res)

    # ---- sidechain (bass + pad duck under every kick)
    duck = np.ones(n)
    for kt in kick_times:
        i, L = N(kt), N(0.2)
        seg = 1 - 0.4 * np.exp(-np.arange(L) / SR / 0.06)
        duck[i:i + L] = np.minimum(duck[i:i + L], seg[: len(duck[i:i + L])])
    bass = lp(bass, 900) * duck
    pad = lp(pad, 700, 4) * duck
    gtr = lp(gtr, 3000)
    # ---- voice-band clearance: tonal parts cut harder than drums
    tonal = _fft_eq(stereo(bass) * 0.55 + gtr * 0.6 + pad * 0.16, _voice_dip(6.0))
    drums = reverb(drums, rt=0.8, wet=0.1, seed=4750, tail=False)
    drums = _fft_eq(drums, _voice_dip(4.0))
    out = drums + reverb(tonal, rt=1.2, wet=0.12, seed=4751, tail=False)
    fade = np.ones(n)
    fs = N(total - 0.35)
    fade[fs:] = np.linspace(1, 0, n - fs) ** 2
    out = out * fade
    out = out / np.abs(out).max()
    out = np.tanh(1.5 * out) / np.tanh(1.5)  # bus glue: gently rounds the kick/snare transients
    r3 = lambda x: round(x, 4)
    info = {"bpm": bpm, "beatSec": round(beat, 6), "barSec": round(bar, 6), "key": "E minor (Em C G D, 1 bar each)",
            "firstHitSec": 0.0, "downbeatSec": r3(db), "downbeatFrame": round(db * 30, 2),
            "resolveSec": r3(t_res), "resolveFrame": round(t_res * 30, 2), "bars": bars,
            "swingSec": swing,
            "sections": [{"name": "percussion pickup (2 beats)", "startSec": 0.0, "endSec": r3(db)},
                         {"name": "groove (lighter guitar)", "bar": 1, "startSec": r3(db)},
                         {"name": "groove (full)", "bar": 5, "startSec": r3(db + 4 * bar)},
                         {"name": "fill into resolve", "bar": 28, "startSec": r3(db + 27 * bar + 2 * beat)},
                         {"name": "resolve hit (Em) + tail", "bar": 29, "startSec": r3(t_res)}],
            "voiceBand": "1-4 kHz kept clear: tonal bus -6 dB bell @2 kHz, drums -4 dB, guitar LP 3 kHz, pad LP 700 Hz, snare crack > 4.5 kHz, hats > 7 kHz",
            "notes": "Steady groove under VO the whole way (no drops/builds); phrase-end mini fills every 8 bars. Bar lines = downbeatSec + k*barSec."}
    return out, "Original instrumental hip-hop / motorsport groove, 116 BPM, E minor: 2-beat drum pickup, 28-bar steady VO bed, resolve hit on a bar line", info


MUSIC = {k[6:]: v for k, v in globals().items() if k.startswith("music_")}

# ============================================================== main


def write(path: Path, x: np.ndarray):
    path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(path, stereo(x).T, SR, subtype="PCM_16")


def main(argv):
    want = set(argv)
    do_sfx = not want or "sfx" in want or bool(want & set(SFX))
    do_mus = not want or "music" in want or bool(want & set(MUSIC))
    named = want - {"sfx", "music"}

    if do_sfx:
        mpath = SFX_DIR / "manifest.json"
        manifest = json.loads(mpath.read_text()) if mpath.exists() else {}
        for name, fn in SFX.items():
            if named and name not in named and "sfx" not in want:
                continue
            y, sync, desc, cat = fn()
            loop = cat in ("engine", "ambience") and "loop" in desc
            y = finalize(y, trim=not loop, fade_ms=0 if loop else 8.0, loop=loop)
            m = env_metrics(y)
            if sync is None:
                sync = m["energyPeakSec"]
            elif cat not in ("riser", "crowd", "engine", "transition", "ambience") and sync < 0.5:
                sync = onset_near(y, sync)
            write(SFX_DIR / f"{name}.wav", y)
            manifest[name] = {"file": f"audio/sfx/{name}.wav", **m, "peakSec": round(min(sync, m["durationSec"]), 4),
                              "description": desc, "category": cat, **({"loop": True} if loop else {})}
            print(f"sfx  {name:26s} {m['durationSec']:5.2f}s  sync {manifest[name]['peakSec']:.3f}  epk {m['energyPeakSec']:.3f}  rms {m['rmsDb']:6.1f}")
        manifest = dict(sorted(manifest.items()))
        mpath.write_text(json.dumps(manifest, indent=1) + "\n")
        shutil.copy(mpath, ROOT / "src" / "audio" / "sfx-manifest.json")

    if do_mus:
        mpath = MUS_DIR / "manifest.json"
        manifest = json.loads(mpath.read_text()) if mpath.exists() else {}
        for name, fn in MUSIC.items():
            if named and name not in named and "music" not in want:
                continue
            y, desc, info = fn()
            y = finalize(y, peak_db=-1.5)
            m = env_metrics(y)
            write(MUS_DIR / f"{name}.wav", y)
            manifest[name] = {"file": f"audio/music/{name}.wav", **m, "description": desc, **info}
            print(f"mus  {name:26s} {m['durationSec']:5.2f}s  rms {m['rmsDb']:6.1f}")
        manifest = dict(sorted(manifest.items()))
        mpath.write_text(json.dumps(manifest, indent=1) + "\n")
        shutil.copy(mpath, ROOT / "src" / "audio" / "music-manifest.json")


if __name__ == "__main__":
    main(sys.argv[1:])
