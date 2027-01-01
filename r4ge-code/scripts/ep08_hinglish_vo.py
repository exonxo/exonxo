#!/usr/bin/env python3
"""Ep08 fifth cut: Hinglish voices with English captions.
    python3 scripts/ep08_hinglish_vo.py [--test <voice-test.wav>] [--only <id> ...]     then ep08_vo_fx.py
Records three takes per line (Sarvam, hi-IN) and keeps the one a Hindi speech check understands best; lines with "approved" are cut
from the client-approved voice test. The captions are translations, so their words are spread over the spoken phrases, not aligned."""
import argparse, difflib, io, json, re, sys, warnings
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np, soundfile as sf
from scipy import signal
warnings.filterwarnings("ignore")
import gen_vo as G
EP = G.ROOT / "src/episodes/ep08"; SR = G.SR

def split_test(path):
    x, sr = sf.read(path); nz = np.flatnonzero(np.abs(x) > 0); cut = np.flatnonzero(np.diff(nz) > 0.25 * sr)
    a = np.r_[nz[0], nz[cut + 1]]; b = np.r_[nz[cut], nz[-1]] + 1
    return [x[i:j] for i, j in zip(a, b)]

def phrases(y):
    """(start, end) of the spoken phrases, split at pauses of 0.18 s and more"""
    db = G.frame_rms_db(y, SR); t = len(y) / SR / len(db); on = np.flatnonzero(db > -40)
    cut = np.flatnonzero(np.diff(on) * t > 0.18); return list(zip(np.r_[on[0], on[cut + 1]] * t, (np.r_[on[cut], on[-1]] + 1) * t))

def spread(y, caption):
    words = caption.split(); sents = [s.split() for s in re.findall(r"[^.?!]+[.?!]+", caption)]; ph = phrases(y)
    if len(sents) > 1 and len(ph) >= len(sents):  # a sentence starts where its phrase starts: the longest pauses divide them
        gaps = sorted(sorted(range(len(ph) - 1), key=lambda i: ph[i][1] - ph[i + 1][0])[: len(sents) - 1])
        st = [0] + [g + 1 for g in gaps]; en = gaps + [len(ph) - 1]; spans = [(ph[a][0], ph[b][1]) for a, b in zip(st, en)]
    else: sents, spans = [words], [(ph[0][0], ph[-1][1])]
    out = []
    for s, (a, b) in zip(sents, spans):
        w = np.array([len(k) + 1 for k in s], float); e = a + np.cumsum(w) / w.sum() * (b - a); p = a
        for k, q in zip(s, e): out.append({"text": k, "startSec": round(float(p), 3), "endSec": round(float(q), 3)}); p = q
    return out

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--test"); ap.add_argument("--only", nargs="*"); a = ap.parse_args()
    script = json.loads((EP / "vo-script.json").read_text()); T = json.loads((EP / "vo-timings.json").read_text()); old = {l["id"]: l for l in T["lines"]}
    test = split_test(a.test) if a.test else None
    todo = [l for l in script["lines"] if l.get("language") == "hi-IN" and (not a.only or l["id"] in a.only)]
    def get(l):
        if "approved" in l: return [test[l["approved"]]]
        c = script["cast"][l["who"]]; v = {**script["voice"], "speaker": c["speaker"], "pace": l.get("pace", c["pace"]), "language": "hi-IN"}
        out = []
        for _ in range(3):
            x, sr = sf.read(io.BytesIO(G.tts_request(l["tts"], v))); out.append(G.process(x, sr))
        return out
    with ThreadPoolExecutor(3) as ex: takes = list(ex.map(get, todo))
    from faster_whisper import WhisperModel
    m = WhisperModel("small", device="cpu", compute_type="int8"); norm = lambda s: re.sub(r"[^\w\u0900-\u097F]", "", s.lower())
    for l, ys in zip(todo, takes):
        sc = []
        for y in ys:
            h = "".join(s.text for s in m.transcribe(signal.resample_poly(y, 16000, SR).astype("float32"), language="hi", initial_prompt="weather, mechanic, helmet, list, breakfast, bike")[0])
            sc.append((difflib.SequenceMatcher(None, norm(l["tts"]), norm(h)).ratio(), h))
        k = max(range(len(ys)), key=lambda i: sc[i][0]); y = ys[k]
        sf.write(G.VO_DIR / f"{l['id']}.wav", y, SR, subtype="PCM_24")
        old[l["id"]] = {"id": l["id"], "file": f"audio/vo/{l['id']}.wav", "durationSec": round(len(y) / SR, 3), "durationFrames": int(np.ceil(len(y) / SR * 30)), "words": spread(y, l["caption"])}
        print(l["id"], f"{len(y)/SR:.2f}s", "approved take" if "approved" in l else f"take {k}", f"{sc[k][0]:.2f}", "|", sc[k][1], flush=True)
    T["lines"] = [old[l["id"]] for l in script["lines"] if l["id"] in old]
    (EP / "vo-timings.json").write_text(json.dumps(T, ensure_ascii=False, indent=2) + "\n")
