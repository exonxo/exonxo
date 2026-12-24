#!/usr/bin/env python3
"""Ep08 voice effects -> public/audio/vo/fx/<id>.wav (same length as the dry take, so vo-timings.json stays valid).
  1. censor beep over the words named in vo-script.json "beeps" (the word under it is a mild stand-in and is fully covered)
  2. the voice notes (lines with "fx": "phone"): a small phone speaker
  3. the voice from the next room ("fx": "room"): muffled, with a little room; "fx": "quiet" lowers a whisper
    python3 scripts/ep08_vo_fx.py        (after gen_vo / tighten_vo / align_vo)"""
import json
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal
from ep07_vo_fx import beep, rms
ROOT = Path(__file__).resolve().parent.parent
EP = ROOT / "src/episodes/ep08"
VO = ROOT / "public/audio/vo"

def phone(x, sr):
    y = signal.sosfilt(signal.butter(4, [420, 3300], "bandpass", fs=sr, output="sos"), x)
    y = np.tanh(y / rms(y) * 0.6)
    return y * rms(x) / rms(y) * 0.95

def next_room(x, sr):
    y = signal.sosfilt(signal.butter(2, 1500, "lowpass", fs=sr, output="sos"), x)
    n = int(0.28 * sr); t = np.arange(n) / sr
    ir = np.random.default_rng(5).standard_normal(n) * np.exp(-t / 0.07); ir[0] = 0
    ir = signal.sosfilt(signal.butter(2, 1200, "lowpass", fs=sr, output="sos"), ir); ir *= 0.5 / np.sqrt((ir ** 2).sum())
    y = y + signal.fftconvolve(y, ir)[: len(y)]
    return y * rms(x) / rms(y) * 0.8

if __name__ == "__main__":
    script = json.loads((EP / "vo-script.json").read_text())
    T = {l["id"]: l for l in json.loads((EP / "vo-timings.json").read_text())["lines"]}
    (VO / "fx").mkdir(exist_ok=True)
    for l in script["lines"]:
        i = l["id"]; x, sr = sf.read(VO / f"{i}.wav"); x = x.mean(axis=1) if x.ndim > 1 else x; note = []
        for b_ in script["beeps"].get(i, []):
            w = next(w for w in T[i]["words"] if w["text"] == b_["word"])
            a, b = b_.get("at") or (w["startSec"] - .03, w["endSec"] + .01); x = beep(x, sr, max(0, a), min(len(x) / sr, b)); note.append(f"beep {a:.2f}-{b:.2f}")
        fx = l.get("fx")  # per line since the third cut: the Canceller also speaks in the chat and in person
        if fx == "phone": x = phone(x, sr); note.append("phone speaker")
        if fx == "room": x = next_room(x, sr); note.append("next room")
        if fx == "quiet": x = x * 0.7; note.append("quiet")
        p = np.abs(x).max(); x = x * min(1, 0.72 / p)
        sf.write(VO / "fx" / f"{i}.wav", x, sr, subtype="PCM_16"); print(i, f"{len(x)/sr:.2f}s", ", ".join(note))
