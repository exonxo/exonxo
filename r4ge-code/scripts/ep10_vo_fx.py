#!/usr/bin/env python3
"""Ep10 voice effects -> public/audio/vo/fx/<id>.wav (same length as the dry take, so vo-timings.json stays valid).
  1. Newbie: every line lifted to the same high, college-kid pitch as in Ep07
  2. lines with "fx": "phone" (the Classic rider heard over the phone): a small phone speaker
    python3 scripts/ep10_vo_fx.py        (after gen_vo / align_vo)"""
import json
from pathlib import Path
import soundfile as sf
import numpy as np
from ep07_vo_fx import lift
from ep08_vo_fx import phone
ROOT = Path(__file__).resolve().parent.parent
EP = ROOT / "src/episodes/ep10"
VO = ROOT / "public/audio/vo"

if __name__ == "__main__":
    script = json.loads((EP / "vo-script.json").read_text())
    (VO / "fx").mkdir(exist_ok=True)
    for l in script["lines"]:
        i = l["id"]; x, sr = sf.read(VO / f"{i}.wav"); x = x.mean(axis=1) if x.ndim > 1 else x; note = []
        if l["who"] == "HUNTER": x, k = lift(x, sr); note.append(f"pitch x{k:.2f}")
        if l.get("fx") == "phone": x = phone(x, sr); note.append("phone speaker")
        p = np.abs(x).max(); x = x * min(1, 0.72 / p)
        sf.write(VO / "fx" / f"{i}.wav", x, sr, subtype="PCM_16"); print(i, f"{len(x)/sr:.2f}s", ", ".join(note))
