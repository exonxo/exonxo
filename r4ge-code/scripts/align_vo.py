#!/usr/bin/env python3
"""Align VO takes to their caption words -> src/episodes/<ep>/vo-timings.json

    python3 scripts/align_vo.py ep01

For every line in vo-script.json: transcribe public/audio/vo/<id>.wav with faster-whisper
("small.en", cpu, int8, word_timestamps=True), then map the CAPTION tokens (uppercase, as written
in vo-script.json) onto whisper's word timings with a character-level sequence alignment (robust
to whisper splitting/merging words, e.g. "MOTOGP" vs "Moto GP"). Caption words that get no
matched characters are interpolated between their neighbours, weighted by length.

Output (times in seconds relative to the start of the VO file):
  {fps: 30, lines: [{id, file, durationSec, durationFrames, words: [{text, startSec, endSec}],
                     whisperText, matchScore}]}
matchScore = character-level similarity (0..1) between caption and whisper text. Lines below 0.85
are flagged (possible mispronunciation / wrong words) and listed at the end.

NOTE: the installed PyAV is incompatible with faster-whisper's file decoding, so audio is loaded
with soundfile and passed in as a float32 16 kHz numpy array.
"""
from __future__ import annotations

import difflib
import json
import math
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
FPS = 30
FLAG_BELOW = 0.85


def norm(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower().replace("’", "'"))


def load16k(path: Path) -> tuple[np.ndarray, float]:
    x, sr = sf.read(path, dtype="float32")
    if x.ndim > 1:
        x = x.mean(axis=1)
    dur = len(x) / sr
    g = math.gcd(16000, sr)
    y = signal.resample_poly(x, 16000 // g, sr // g).astype(np.float32)
    return y, dur


def align(caption_tokens: list[str], wwords: list[dict], dur: float) -> tuple[list[dict], float]:
    cap_chars, cap_owner = [], []
    for i, t in enumerate(caption_tokens):
        for c in norm(t):
            cap_chars.append(c)
            cap_owner.append(i)
    w_chars, w_owner = [], []
    for j, w in enumerate(wwords):
        for c in norm(w["word"]):
            w_chars.append(c)
            w_owner.append(j)
    sm = difflib.SequenceMatcher(None, "".join(cap_chars), "".join(w_chars), autojunk=False)
    score = sm.ratio()
    hits: dict[int, set[int]] = {}
    for a, b, n in sm.get_matching_blocks():
        for k in range(n):
            hits.setdefault(cap_owner[a + k], set()).add(w_owner[b + k])

    out: list[dict | None] = []
    for i, tok in enumerate(caption_tokens):
        js = hits.get(i)
        if js and len(norm(tok)) > 0:
            out.append({"text": tok, "startSec": min(wwords[j]["start"] for j in js),
                        "endSec": max(wwords[j]["end"] for j in js)})
        else:
            out.append(None)

    # interpolate unmatched runs between known neighbours, weighted by token length
    i = 0
    while i < len(out):
        if out[i] is not None:
            i += 1
            continue
        k = i
        while k < len(out) and out[k] is None:
            k += 1
        t0 = out[i - 1]["endSec"] if i > 0 else 0.04
        t1 = out[k]["startSec"] if k < len(out) else max(t0, dur - 0.04)
        lens = [max(1, len(norm(caption_tokens[m]))) for m in range(i, k)]
        tot = sum(lens)
        acc = t0
        for m, L in zip(range(i, k), lens):
            d = (t1 - t0) * L / tot
            out[m] = {"text": caption_tokens[m], "startSec": acc, "endSec": acc + d, "interpolated": True}
            acc += d
        i = k

    # monotonic, non-overlapping, inside the file
    prev_end = 0.0
    for w in out:
        w["startSec"] = round(max(prev_end, min(w["startSec"], dur)), 3)
        w["endSec"] = round(max(w["startSec"] + 0.05, min(w["endSec"], dur)), 3)
        prev_end = w["startSec"]
    return out, score


def refine_with_energy(words: list[dict], audio16: np.ndarray, dur: float) -> None:
    """Whisper's word timestamps drift by up to ~0.3 s around pauses (it glues a pause onto a
    neighbouring word). The audio's own silent gaps are ground truth for phrase boundaries, so:
      1. find silent gaps >= 80 ms (10 ms frames below peak - 38 dB) inside the speech,
      2. snap each gap to the nearest whisper word boundary (within 0.45 s, order preserved):
         previous word ends at the gap start, next word starts at the gap end,
      3. linearly re-map the whisper times of the words inside each phrase onto the corrected span.
    """
    n = 160  # 10 ms @ 16 kHz
    m = len(audio16) // n
    db = 20 * np.log10(np.sqrt(np.mean(audio16[: m * n].reshape(m, n) ** 2, axis=1)) + 1e-9)
    loud = db > db.max() - 38
    li = np.where(loud)[0]
    if len(li) == 0 or len(words) == 0:
        return
    sp0, sp1 = li[0] / 100, (li[-1] + 1) / 100
    gaps = []  # (start, end)
    k = li[0]
    while k <= li[-1]:
        if not loud[k]:
            e = k
            while e <= li[-1] and not loud[e]:
                e += 1
            if e - k >= 8:
                gaps.append((k / 100, e / 100))
            k = e
        else:
            k += 1
    orig = [(w["startSec"], w["endSec"]) for w in words]
    bounds = [((orig[i][1] + orig[i + 1][0]) / 2) for i in range(len(words) - 1)]
    assigned: dict[int, tuple[float, float]] = {}
    for g in sorted(gaps, key=lambda g: g[0] - g[1]):  # longest gaps first
        c = (g[0] + g[1]) / 2
        cands = [i for i in range(len(bounds)) if i not in assigned and abs(bounds[i] - c) < 0.45]
        # keep order consistent with already-assigned boundaries
        cands = [i for i in cands if all((j < i) == (assigned[j][0] < g[0]) for j in assigned)]
        if cands:
            assigned[min(cands, key=lambda i: abs(bounds[i] - c))] = g
    # phrase spans: [first word .. word before boundary], with corrected endpoints
    cuts = sorted(assigned)
    starts = [0] + [i + 1 for i in cuts]
    ends = [i for i in cuts] + [len(words) - 1]
    for ph, (i0, i1) in enumerate(zip(starts, ends)):
        new0 = sp0 if ph == 0 else assigned[cuts[ph - 1]][1]
        new1 = sp1 if ph == len(starts) - 1 else assigned[cuts[ph]][0]
        o0, o1 = orig[i0][0], orig[i1][1]
        scale = (new1 - new0) / max(1e-3, o1 - o0)
        for i in range(i0, i1 + 1):
            words[i]["startSec"] = round(new0 + (orig[i][0] - o0) * scale, 3)
            words[i]["endSec"] = round(new0 + (orig[i][1] - o0) * scale, 3)
        words[i1]["endSec"] = round(new1, 3)
        # whisper often squashes the last word(s) of a phrase to a few ms: give every word a
        # plausible minimum length (~60 ms per letter, max 0.45 s) by borrowing from its predecessor
        for i in range(i1, i0, -1):
            need = min(0.45, 0.06 * max(1, len(norm(words[i]["text"]))))
            if words[i]["endSec"] - words[i]["startSec"] < need:
                st = max(words[i - 1]["startSec"] + 0.08, words[i]["endSec"] - need)
                words[i]["startSec"] = round(st, 3)
                words[i - 1]["endSec"] = round(min(words[i - 1]["endSec"], st), 3)
    for w in words:
        w["endSec"] = round(max(w["endSec"], w["startSec"] + 0.05), 3)


def main() -> None:
    ep = sys.argv[1] if len(sys.argv) > 1 else "ep01"
    only = sys.argv[2:]
    from faster_whisper import WhisperModel

    model = WhisperModel("small.en", device="cpu", compute_type="int8")
    script = json.loads((ROOT / "src" / "episodes" / ep / "vo-script.json").read_text())
    out_path = ROOT / "src" / "episodes" / ep / "vo-timings.json"
    prev = {}
    if out_path.exists() and only:
        prev = {l["id"]: l for l in json.loads(out_path.read_text())["lines"]}

    lines, flagged = [], []
    for line in script["lines"]:
        lid = line["id"]
        if only and lid not in only and lid in prev:
            lines.append(prev[lid])
            continue
        path = ROOT / "public" / "audio" / "vo" / f"{lid}.wav"
        audio, dur = load16k(path)
        # ep02+: "[BEEP]" caption tokens are censor beeps played by the sound map right AFTER the take,
        # not words in the audio; they are timed after the line instead of being aligned.
        all_tokens = line["caption"].split()
        beeps = [t for t in all_tokens if t.upper().startswith("[BEEP]")]
        spoken = [t for t in all_tokens if not t.upper().startswith("[BEEP]")]
        if line.get("language", "en-IN") != "en-IN":
            # non-English take (Bengali): whisper small.en can't transcribe it, so words are spread by
            # length over the voiced span and snapped to energy onsets.
            total = sum(len(t) for t in spoken)
            t0, words = 0.05, []
            for t in spoken:
                d = (dur - 0.1) * len(t) / total
                words.append({"text": t, "startSec": round(t0, 3), "endSec": round(t0 + d, 3)})
                t0 += d
            refine_with_energy(words, audio, dur)
            for b in beeps:
                words.append({"text": b, "startSec": round(dur + 0.02, 3), "endSec": round(dur + 0.42, 3)})
            rec = {"id": lid, "file": f"audio/vo/{lid}.wav", "durationSec": round(dur, 3),
                   "durationFrames": int(math.ceil(dur * FPS)), "words": words,
                   "whisperText": "(" + line.get("language", "") + ", not transcribed)", "matchScore": None, "beepAfter": bool(beeps)}
            lines.append(rec)
            print(f"-- {lid:16s} {dur:5.2f}s  {line.get('language')} (length-weighted timing, {len(beeps)} beep)")
            continue
        segs, _ = model.transcribe(audio, language="en", word_timestamps=True, beam_size=5,
                                   condition_on_previous_text=False, vad_filter=False)
        wwords, texts = [], []
        for s in segs:
            texts.append(s.text.strip())
            for w in s.words or []:
                wwords.append({"word": w.word.strip(), "start": float(w.start), "end": float(w.end)})
        tokens = spoken
        words, score = align(tokens, wwords, dur)
        refine_with_energy(words, audio, dur)
        for b in beeps:
            words.append({"text": b, "startSec": round(dur + 0.02, 3), "endSec": round(dur + 0.42, 3)})
        rec = {"id": lid, "file": f"audio/vo/{lid}.wav", "durationSec": round(dur, 3),
               "durationFrames": int(math.ceil(dur * FPS)), "words": words,
               "whisperText": " ".join(texts), "matchScore": round(score, 3)}
        lines.append(rec)
        flag = score < FLAG_BELOW
        if flag:
            flagged.append(lid)
        print(f"{'!!' if flag else 'ok'} {lid:16s} {dur:5.2f}s  score {score:.3f}  | {rec['whisperText']}")

    out_path.write_text(json.dumps({"fps": FPS, "lines": lines}, indent=1) + "\n")
    print(f"wrote {out_path.relative_to(ROOT)}")
    if flagged:
        print("FLAGGED (check pronunciation / wording):", ", ".join(flagged))


if __name__ == "__main__":
    main()
