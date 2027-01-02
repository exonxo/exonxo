#!/usr/bin/env python3
"""R4GE Story 1: the Captain's Hinglish narration. python3 scripts/story01_vo.py [--only <id> ...]
Three takes per line, keeps the one a Hindi speech check understands best, then joins them with the script's pauses into out/."""
import argparse, difflib, io, json, re, warnings
from concurrent.futures import ThreadPoolExecutor
import numpy as np, soundfile as sf
from scipy import signal
warnings.filterwarnings("ignore")
import gen_vo as G
EP = G.ROOT / "src/episodes/story01"; SR = G.SR
ap = argparse.ArgumentParser(); ap.add_argument("--only", nargs="*"); a = ap.parse_args()
S = json.loads((EP / "vo-script.json").read_text())
todo = [l for l in S["lines"] if not a.only or l["id"] in a.only]
def take(l):
    x, sr = sf.read(io.BytesIO(G.tts_request(l["tts"], {**S["voice"], "pace": l.get("pace", S["voice"]["pace"])}))); return G.process(x, sr)
with ThreadPoolExecutor(3) as ex: flat = list(ex.map(take, [l for l in todo for _ in range(3)]))
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8"); norm = lambda s: re.sub(r"[^\w\u0900-\u097F]", "", s.lower())
for n, l in enumerate(todo):
    sc = []
    for y in flat[n * 3: n * 3 + 3]:
        h = "".join(s.text for s in m.transcribe(signal.resample_poly(y, 16000, SR).astype("float32"), language="hi", initial_prompt="mechanic, rider, helmet, Sunday, bike, toolbox, shutter")[0])
        sc.append((difflib.SequenceMatcher(None, norm(l["tts"]), norm(h)).ratio(), h, y))
    r, h, y = max(sc, key=lambda s: s[0]); sf.write(G.VO_DIR / f"{l['id']}.wav", y, SR, subtype="PCM_24")
    print(l["id"], f"{len(y)/SR:.2f}s {r:.2f} | {h}", flush=True)
mix = []; t = 0.0
for l in S["lines"]:
    y, _ = sf.read(G.VO_DIR / f"{l['id']}.wav"); print(f"{l['id']} at {t:.1f}s"); mix += [y, np.zeros(int(l["gapSec"] * SR))]; t += len(y) / SR + l["gapSec"]
sf.write(G.ROOT / "out/story01-voice.wav", np.concatenate(mix), SR); print(f"total {t:.1f}s")
