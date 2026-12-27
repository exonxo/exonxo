#!/usr/bin/env python3
"""Generate the Captain's VO lines with Sarvam AI TTS (bulbul:v3, speaker "aditya").

    python3 scripts/gen_vo.py ep01                 # generate missing / changed lines
    python3 scripts/gen_vo.py ep01 --only 03_parathas --force
    python3 scripts/gen_vo.py ep01 --process-only  # re-run post-processing on cached raw takes
    python3 scripts/gen_vo.py ep01 --only 01_hook --pace 1.05   # per-line pace override (re-requests)

Reads voice settings + lines from src/episodes/<ep>/vo-script.json.

Raw API takes are cached in public/audio/vo/raw/<id>.wav with a sidecar <id>.json holding the exact
request (text/speaker/model/pace). A line is only re-requested when that request changes or
--force is given, so re-running is free. The Sarvam quota is paid: keep it that way.

AUTH: in the cloud workspace the network proxy injects the `api-subscription-key` header. Locally,
set SARVAM_API_KEY and it is sent as that header.

Post-processing (public/audio/vo/<id>.wav, 48 kHz 24-bit mono):
  * 70 Hz high-pass (rumble), DC removal
  * trim leading/trailing silence to ~40 ms (internal "..." pauses are kept: they are the timing)
  * 8 ms raised-cosine fades (de-click at the edges) + gentle click suppression
  * loudness normalised to about -16 LUFS (BS.1770 K-weighting, ungated integrated over speech)
    with a soft peak ceiling of -3 dBFS
"""
from __future__ import annotations

import argparse
import base64
import io
import json
import os
import sys
import time
import urllib.request
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
VO_DIR = ROOT / "public" / "audio" / "vo"
RAW_DIR = VO_DIR / "raw"
SR = 48000

ENDPOINT = "https://api.sarvam.ai/text-to-speech"

# Respellings used ONLY for the TTS request (captions stay as written in vo-script.json).
# Filled in after listening-proxy checks (whisper transcript of each take, see align_vo.py).
# Tried on 2026-12-20 (whisper check): the plain text of 10_aura came back as "You know, what actually
# gives you honor?" (stray pause after "know", "aura" swallowed). Adding a "..." before the payoff
# word fixes both and gives the deadpan beat. "aw-ra" respelling was worse ("Avra").
# "parathas", "MotoGP", "Valentino" were transcribed correctly as written: no respelling needed.
TTS_RESPELL: dict[str, str] = {
    # ep01 v2: bulbul expands "Don't" to "Do not" in every take; the apostrophe-less spelling is tried
    # to keep the contraction the brief wrote (captions follow whatever the take actually says).
    "e1_s7_regroup": "Lost the group? Dont chase. Ride at your own pace, and meet everyone at the planned regroup point.",
    "10_aura": "You know what actually gives you... aura?",
    # ep09: contractions are expanded ("Do not worry, I will teach") unless written without the apostrophe;
    # "Relax." alone at the start came back slurred, and "Dharma Priya" ran together.
    "e9_k00_wedding": "Im shooting a wedding on Sunday... Not anymore!",
    "e9_r02_teach": "Dont worry. Ill teach you how we ride in formation.",
    "e9_p03_chain": "He doesnt even clean his own chain.",
    "e9_p07_rant": "Ive been riding with you idiots for years! Nobodys ever offered me a tissue!",
    "e9_p02_auditions": "Relax... She is here for breakfast, not auditions.",
    "e9_k01_million": "Bhaai... that's Dharma Preeya. One million followers!",
    "e9_y09_pressure": "What is your tire pressure?",
    "e9_r05_full": "Ummm, full?",
    "e9_y10_low": "The front is low. I can see it from here.",
    "e9_r08_ride": "Does he, ride?",
    "e9_r09_rain": "It might rain.",
    "e9_c04_clean": "Preeya... beautiful riding! Very clean lines.",
    "e9_c05_snake": "And you... zig zag, zig zag! Who taught you to ride? A snake?",
    "e9_p08_unread": "Loan recovery agents do not count.",
    "e9_k04_storage": "Storage, full.",
    "e9_p01_ontime": "So this is what it takes, to get you here on time?",
}


# Per-line pace overrides (default = voice.pace from vo-script.json). Empty: every line uses 0.95.
PACE_OVERRIDE: dict[str, float] = {
    # ep01 v2: measured at pace 1.2 -> scaled so every take lands near 160-165 wpm (brief: 150-165).
    # Lists with built-in pauses (s4, s6) stay at 1.2: their pauses are the rhythm.
    "e1_s1_hook": 1.05,
    "e1_s2_crew": 1.12,
    "e1_s3_pace": 1.05,
    "e1_s5_single": 1.1,
    "e1_s7_regroup": 1.05,
    "e1_s8_outro": 1.0,
}


def tts_request(text: str, voice: dict) -> bytes:
    body = {
        "text": text,
        "target_language_code": voice.get("language", "en-IN"),
        "model": voice.get("model", "bulbul:v3"),
        "speaker": voice.get("speaker", "aditya"),
        "pace": voice.get("pace", 0.95),
        "speech_sample_rate": voice.get("sampleRate", SR),
    }
    if "temperature" in voice:  # bulbul:v3 sampling temperature (higher = more varied delivery)
        body["temperature"] = voice["temperature"]
    headers = {"Content-Type": "application/json"}
    if os.environ.get("SARVAM_API_KEY"):
        headers["api-subscription-key"] = os.environ["SARVAM_API_KEY"]
    req = urllib.request.Request(ENDPOINT, data=json.dumps(body).encode(), headers=headers, method="POST")
    with urllib.request.urlopen(req, timeout=120) as r:
        data = json.loads(r.read())
    return base64.b64decode(data["audios"][0])


# ---------------------------------------------------------------- DSP helpers

def k_weight(x: np.ndarray, sr: int) -> np.ndarray:
    """ITU-R BS.1770 K-weighting (pre-filter shelf + RLB high-pass), bilinear designs."""
    # Stage 1: high shelf ~+4 dB above ~1.5 kHz
    f0, G, Q = 1681.974450955533, 3.999843853973347, 0.7071752369554196
    K = np.tan(np.pi * f0 / sr)
    Vh = 10 ** (G / 20)
    Vb = Vh ** 0.4996667741545416
    a0 = 1 + K / Q + K * K
    b = [(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0]
    a = [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]
    y = signal.lfilter(b, a, x)
    # Stage 2: RLB high-pass ~38 Hz
    f0, Q = 38.13547087602444, 0.5003270373238773
    K = np.tan(np.pi * f0 / sr)
    a0 = 1 + K / Q + K * K
    a = [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0]
    return signal.lfilter([1, -2, 1], a, y)


def lufs(x: np.ndarray, sr: int) -> float:
    """Integrated loudness with the BS.1770 absolute (-70) + relative (-10 LU) gates."""
    y = k_weight(x, sr)
    blk, hop = int(0.4 * sr), int(0.1 * sr)
    if len(y) < blk:
        y = np.pad(y, (0, blk - len(y)))
    ms = np.array([np.mean(y[i:i + blk] ** 2) for i in range(0, len(y) - blk + 1, hop)])
    l = -0.691 + 10 * np.log10(ms + 1e-12)
    g = ms[l > -70]
    if len(g) == 0:
        return -70.0
    rel = -0.691 + 10 * np.log10(np.mean(g)) - 10
    g2 = ms[(l > -70) & (l > rel)]
    return float(-0.691 + 10 * np.log10(np.mean(g2)))


def frame_rms_db(x: np.ndarray, sr: int, win_ms=10.0) -> np.ndarray:
    n = int(sr * win_ms / 1000)
    m = len(x) // n
    fr = x[: m * n].reshape(m, n)
    return 20 * np.log10(np.sqrt(np.mean(fr ** 2, axis=1)) + 1e-9)


def trim_silence(x: np.ndarray, sr: int, pad_ms=40.0, thresh_db=-42.0) -> np.ndarray:
    """Trim to first/last 10 ms frame above (peak-frame - |thresh|), keeping pad_ms either side."""
    db = frame_rms_db(x, sr)
    ref = db.max()
    on = np.where(db > ref + thresh_db)[0]
    if len(on) == 0:
        return x
    n = int(sr * 0.010)
    pad = int(sr * pad_ms / 1000)
    s = max(0, on[0] * n - pad)
    e = min(len(x), (on[-1] + 1) * n + pad)
    return x[s:e]


def declick(x: np.ndarray, sr: int) -> np.ndarray:
    """Suppress isolated sample spikes (TTS vocoder clicks): where |x - median3| is a big outlier
    relative to local energy, replace by the median."""
    med = signal.medfilt(x, 5)
    resid = np.abs(x - med)
    local = np.sqrt(signal.convolve(x ** 2, np.ones(240) / 240, mode="same")) + 1e-6
    bad = resid > 6 * local
    y = x.copy()
    y[bad] = med[bad]
    return y


def fade_edges(x: np.ndarray, sr: int, ms=8.0) -> np.ndarray:
    n = min(int(sr * ms / 1000), len(x) // 2)
    w = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n))
    y = x.copy()
    y[:n] *= w
    y[-n:] *= w[::-1]
    return y


def soft_ceiling(x: np.ndarray, ceiling_db=-3.0) -> np.ndarray:
    """Transparent-ish limiter: smooth gain reduction only where |x| exceeds the ceiling."""
    c = 10 ** (ceiling_db / 20)
    a = np.abs(x)
    if a.max() <= c:
        return x
    need = np.minimum(1.0, c / np.maximum(a, 1e-9))
    # look-ahead min filter (2 ms) + smooth release (30 ms) so the gain never jumps
    la = int(0.002 * SR)
    g = -signal.order_filter(-need, np.ones(2 * la + 1), 2 * la) if la > 0 else need
    g = np.minimum(g, need)
    rel = np.exp(-1 / (0.03 * SR))
    out = np.empty_like(g)
    cur = 1.0
    for i, v in enumerate(g):  # fast attack (instant), slow release
        cur = v if v < cur else v + (cur - v) * rel
        out[i] = cur
    return x * np.minimum(out, need)


def process(raw: np.ndarray, sr: int, target_lufs=-16.0) -> np.ndarray:
    x = raw.astype(np.float64)
    if x.ndim > 1:
        x = x.mean(axis=1)
    if sr != SR:
        x = signal.resample_poly(x, SR, sr)
    x = x - np.mean(x)
    sos = signal.butter(2, 70, "highpass", fs=SR, output="sos")
    x = signal.sosfiltfilt(sos, x)
    x = declick(x, SR)
    x = trim_silence(x, SR)
    x = fade_edges(x, SR)
    gain = 10 ** ((target_lufs - lufs(x, SR)) / 20)
    x = soft_ceiling(x * gain, -3.0)
    return fade_edges(x, SR, 3.0)


_WHISPER = None


def _accuracy(y: np.ndarray, caption: str) -> tuple[float, str]:
    """Listening proxy: faster-whisper transcript vs the caption, character similarity 0..1."""
    global _WHISPER
    import difflib, re
    from faster_whisper import WhisperModel
    if _WHISPER is None:
        _WHISPER = WhisperModel("small.en", device="cpu", compute_type="int8")
    y16 = signal.resample_poly(y, 1, 3).astype(np.float32)
    heard = " ".join(s.text.strip() for s in _WHISPER.transcribe(y16, language="en")[0])
    norm = lambda t: re.sub(r"[^a-z0-9 ]", "", t.lower().replace("’", "'").replace("'", ""))
    num = {"1": "one", "2": "two", "4": "four"}
    a = " ".join(num.get(w, w) for w in norm(caption).split())
    b = " ".join(num.get(w, w) for w in norm(heard).split())
    return difflib.SequenceMatcher(None, a, b).ratio(), heard


def pick_take(lid, line, text, voice, args, raw_wav, raw_meta) -> None:
    """Request several takes and keep the most accurate one near the target speaking rate.
    Sarvam has no emphasis/emotion control; temperature makes each take different, so we audition."""
    words = len(line["text"].split())
    cands = []
    for pace in [float(p) for p in args.paces.split(",")]:
        for k in range(args.takes):
            wav = tts_request(text, {**voice, "pace": pace})
            x, sr = sf.read(io.BytesIO(wav))
            y = process(x, sr)
            wpm = words / (len(y) / SR) * 60
            acc, heard = _accuracy(y, line["text"])
            cands.append((acc, wpm, pace, k, wav, heard))
            print(f"   take p{pace} #{k}: {wpm:5.0f} wpm  acc {acc:.3f}  | {heard}", flush=True)
    best_acc = max(c[0] for c in cands)
    ok = [c for c in cands if c[0] >= best_acc - 0.005]  # only the most accurate takes (a 0.02 slack let "told plaza" through)
    acc, wpm, pace, k, wav, heard = min(ok, key=lambda c: abs(c[1] - args.target_wpm))
    raw_wav.write_bytes(wav)
    raw_meta.write_text(json.dumps({"text": text, "speaker": voice["speaker"], "model": voice["model"], "pace": pace,
                                    "temperature": voice.get("temperature"), "picked": True, "wpm": round(wpm), "acc": round(acc, 3)}))
    print(f"[pick] {lid}: pace {pace} take #{k}  {wpm:.0f} wpm  acc {acc:.3f}")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("episode", nargs="?", default="ep01")
    ap.add_argument("--only", nargs="*", default=None)
    ap.add_argument("--force", action="store_true", help="re-request from the API even if cached")
    ap.add_argument("--process-only", action="store_true")
    ap.add_argument("--pace", type=float, default=None, help="pace override for the --only lines")
    ap.add_argument("--takes", type=int, default=0, help="take selection: N candidates per pace in --paces, keep the best")
    ap.add_argument("--paces", default="1.05,1.15,1.25", help="paces tried by --takes")
    ap.add_argument("--target-wpm", type=float, default=160.0, help="--takes keeps the take closest to this rate (among accurate ones)")
    args = ap.parse_args()

    script = json.loads((ROOT / "src" / "episodes" / args.episode / "vo-script.json").read_text())
    base_voice = script["voice"]
    cast = script.get("cast", {})
    RAW_DIR.mkdir(parents=True, exist_ok=True)

    for line in script["lines"]:
        lid = line["id"]
        if args.only and lid not in args.only:
            continue
        # multi-voice episodes (ep02+): the line's character ("who") picks speaker/pace from "cast";
        # a line may also set "language" (e.g. bn-IN) and a "tts" text in that script.
        member = cast.get(line.get("who", ""), {})
        voice = {**base_voice, **{k: member[k] for k in ("speaker", "pace", "temperature") if k in member}}
        if "language" in line:
            voice["language"] = line["language"]
        text = TTS_RESPELL.get(lid, line.get("tts", line["text"]))
        pace = args.pace if (args.pace and args.only) else PACE_OVERRIDE.get(lid, line.get("pace", voice["pace"]))
        req = {"text": text, "speaker": voice["speaker"], "model": voice["model"], "pace": pace, "temperature": voice.get("temperature")}
        if voice.get("language", "en-IN") != "en-IN":
            req["language"] = voice["language"]
        raw_wav, raw_meta = RAW_DIR / f"{lid}.wav", RAW_DIR / f"{lid}.json"
        meta = json.loads(raw_meta.read_text()) if raw_meta.exists() else None
        # A take chosen by --takes stays cached while text/speaker/model are unchanged.
        picked = bool(meta and meta.get("picked") and all(meta.get(k) == req[k] for k in ("text", "speaker", "model")))
        cached = raw_wav.exists() and meta is not None and (meta == req or picked)
        if args.takes and not args.process_only and not (picked and not args.force) and voice.get("language", "en-IN") == "en-IN":
            pick_take(lid, line, text, voice, args, raw_wav, raw_meta)
            cached = True
        if not args.process_only and (args.force or not cached):
            print(f"[tts] {lid}: {text!r}", flush=True)
            for attempt in range(3):
                try:
                    wav = tts_request(text, {**voice, "pace": pace})
                    break
                except Exception as e:  # network hiccup: back off and retry (max 3 attempts)
                    print(f"   attempt {attempt + 1} failed: {e}", file=sys.stderr)
                    time.sleep(2 + 3 * attempt)
            else:
                raise SystemExit(f"TTS failed for {lid}")
            raw_wav.write_bytes(wav)
            raw_meta.write_text(json.dumps(req))
        if not raw_wav.exists():
            print(f"[skip] {lid}: no raw take")
            continue
        x, sr = sf.read(raw_wav)
        y = process(x, sr)
        out = VO_DIR / f"{lid}.wav"
        sf.write(out, y, SR, subtype="PCM_24")
        print(f"[ok] {lid}: {len(y) / SR:.2f}s  {lufs(y, SR):.1f} LUFS  peak {20 * np.log10(np.abs(y).max()):.1f} dBFS")


if __name__ == "__main__":
    main()
