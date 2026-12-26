#!/usr/bin/env python3
"""
Shorten long pauses BETWEEN words in processed VO takes. Speech itself is never time-stretched.

    python3 scripts/tighten_vo.py ep01 --max-pause 0.25          # all lines
    python3 scripts/tighten_vo.py ep01 --max-pause 0.25 --only e1_s8_outro
    python3 scripts/align_vo.py ep01                              # always re-align afterwards

Reads the word boundaries in src/episodes/<ep>/vo-timings.json and, for every gap longer than
--max-pause, removes the excess from the MIDDLE of the gap (short equal-power crossfade). A gap is only
cut where the audio there is actually quiet (aligner boundaries can be off), so a breath or a soft
consonant is never clipped. Rewrites public/<file> in place; `gen_vo.py --process-only` restores the
untightened takes from the cached raw audio.
"""
import argparse
import json
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
XFADE = 0.012  # s
QUIET_DB = -42.0  # the removed span must be at least this quiet (dBFS RMS, 10 ms windows)


def rms_db(x: np.ndarray) -> float:
    return 20 * np.log10(np.sqrt(np.mean(x**2)) + 1e-9)


def quiet(seg: np.ndarray, sr: int) -> bool:
    w = int(sr * 0.01)
    return all(rms_db(seg[i : i + w]) < QUIET_DB for i in range(0, max(1, len(seg) - w), w))


def tighten(x: np.ndarray, sr: int, words: list, max_pause: float) -> tuple[np.ndarray, float]:
    cuts = []
    for a, b in zip(words, words[1:]):
        gap = b["startSec"] - a["endSec"]
        excess = gap - max_pause
        if excess < 0.03:
            continue
        mid = (a["endSec"] + b["startSec"]) / 2
        s0, s1 = int((mid - excess / 2) * sr), int((mid + excess / 2) * sr)
        if quiet(x[s0:s1], sr):
            cuts.append((s0, s1))
    if not cuts:
        return x, 0.0
    n = int(XFADE * sr)
    out, pos = [], 0
    t = np.linspace(0, np.pi / 2, n)
    for s0, s1 in cuts:
        out.append(x[pos : s0 - n])
        out.append(x[s0 - n : s0] * np.cos(t) + x[s1 - n : s1] * np.sin(t))
        pos = s1
    out.append(x[pos:])
    y = np.concatenate(out)
    return y, (len(x) - len(y)) / sr


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("episode", nargs="?", default="ep01")
    ap.add_argument("--max-pause", type=float, default=0.25)
    ap.add_argument("--only", nargs="*", default=None)
    args = ap.parse_args()
    timings = json.loads((ROOT / "src" / "episodes" / args.episode / "vo-timings.json").read_text())
    total = 0.0
    for line in timings["lines"]:
        if args.only and line["id"] not in args.only:
            continue
        path = ROOT / "public" / line["file"]
        info = sf.info(path)
        x, sr = sf.read(path)
        y, saved = tighten(x, sr, line["words"], args.max_pause)
        if saved > 0:
            sf.write(path, y, sr, subtype=info.subtype)
        total += saved
        print(f"{line['id']:16s} {len(x) / sr:6.2f}s -> {len(y) / sr:6.2f}s  (-{saved:.2f}s)")
    print(f"total removed: {total:.2f}s ({total * 30:.0f} frames). Now run: python3 scripts/align_vo.py {args.episode}")


if __name__ == "__main__":
    main()
