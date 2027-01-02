#!/usr/bin/env python3
"""THE DROP (jersey promo): music, synthesised here (no downloaded audio).

    python3 scripts/gen_audio_merch01.py

`merch01_theme`, 120 BPM (a beat = 15 frames), A minor. Scene starts are read from src/episodes/merch01/timeline.ts:
  arrive, box   a sly bass line with finger snaps, drums filling up      open   silence, then one swell
  drop          kick, claps, big bass                                    sleeve the same under a filter, open again on "R4GE"
  hero          everything, with a lead                                  order  bass and snaps       card   one last hit
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_audio as g
import gen_audio_ep04 as e4
import gen_audio_ep08 as e8
from gen_audio import SR, N, note_hz as hz

ROOT = Path(__file__).resolve().parent.parent
run = subprocess.run(["npx", "tsx", "-e", "import {SCENES, HIT, M1_DURATION, wordAt} from './src/episodes/merch01/timeline'; console.log('@@' + JSON.stringify({SCENES, HIT, total: M1_DURATION, say: wordAt('m1_k01_dots', 4)}))"], cwd=ROOT, capture_output=True, text=True, stdin=subprocess.DEVNULL)
if run.returncode: sys.exit(run.stderr[-2000:])
D = json.loads(run.stdout.split("@@")[1]); S = {k: v["from"] / 30 for k, v in D["SCENES"].items()}; END = D["total"] / 30
STEP = 0.125

def bass(nm, dur, vel=1.0, bright=520):
    n = N(dur); t = np.arange(n) / SR; f = hz(nm)
    y = np.sin(2 * np.pi * f * t) + 0.55 * g.lp(g.saw(np.full(n, f)) + g.saw(np.full(n, f * 1.006)), bright)
    return g.sat(y * np.minimum(1, t / 0.006) * np.minimum(1, (dur - t) / 0.03).clip(0), 1.8) * 0.5 * vel

def stab(notes, dur, vel=1.0, bright=2600):
    n = N(dur); t = np.arange(n) / SR; y = np.zeros((2, n))
    for i, nm in enumerate(notes):
        for d, p in ((0.994, -0.7), (1.0, 0.0), (1.006, 0.7)): y += g.stereo(g.saw(np.full(n, hz(nm) * d), 0.17 * i), p)
    y = np.stack([g.lp(c, bright) for c in y])
    return y * np.minimum(1, t / 0.004) * np.exp(-t / (dur * 0.5)) * np.minimum(1, (dur - t) / 0.02).clip(0) * 0.07 * vel

RIFF = [(0, "A1", 3), (3, "A1", 1), (6, "C2", 2), (8, "A1", 2), (11, "G1", 1), (12, "E2", 2), (14, "D2", 2)]  # sixteenths of a bar
HOOK = [(0, "A4", 2), (3, "A4", 1), (4, "C5", 2), (6, "A4", 1), (8, "E5", 3), (11, "D5", 1), (12, "C5", 2), (14, "G4", 2)]
CHORD = (("A3", "C4", "E4"), ("F3", "A3", "C4"))

def theme():
    low, top = np.zeros((2, N(END + 3))), np.zeros((2, N(END + 3)))
    def bar(t0, t1, kick=0.0, clap=0.0, hats=0.0, bs=1.0, br=520, lead=0.0, st=0.0, snaps=0.0):
        n = int(round((t1 - t0) / STEP))
        for i in range(n):
            t = t0 + i * STEP; q = i % 16
            if kick and q % 4 == 0: g.place(low, g.stereo(g.kick()), t, kick)
            if clap and q in (4, 12): g.place(top, g.clap(), t, clap); g.place(top, g.stereo(e8.snare()), t, clap * 0.6)
            if snaps and q in (4, 12): g.place(top, g.clap(seed=23, tail=0.15), t, snaps)
            if hats: g.place(top, g.stereo(g.hat(open_=q % 4 == 2), 0.3 if i % 2 else -0.3), t, hats * (1.0 if q % 4 == 2 else 0.55))
            for s, nm, ln in RIFF:
                if q == s and bs: g.place(low, g.stereo(bass(nm, min(ln * STEP * 0.92, t1 - t), 1, br)), t, bs)
            for s, nm, ln in HOOK:
                if q == s and lead: g.place(top, stab((nm, nm[0] + str(int(nm[1]) - 1)), min(ln * STEP + 0.1, 0.5), 1.5, 3600), t, lead)
            if st and q in (0, 3, 6): g.place(top, stab(CHORD[(i // 16) % 2], 0.34, 1.4), t, st)
    bar(0, 2.0, snaps=0.35, bs=0.75, br=300); bar(2.0, S["box"] - 0.2, snaps=0.4, bs=0.85, br=420, hats=0.12, kick=0.5)
    bar(4.0, S["open"], kick=0.75, snaps=0.4, bs=0.95, br=700, hats=0.18)
    for i in range(8): g.place(top, g.stereo(e8.snare()), S["open"] - 1 + i * STEP, 0.12 + 0.05 * i)
    low[:, N(S["open"]):] = 0; top[:, N(S["open"]):] = 0  # the lid: dead stop
    n = N(1.7); t = np.arange(n) / SR; k = t / t[-1]
    sw = np.stack([g.bp(g.noise(n, 51 + c), 500, 7000) for c in range(2)]) * k ** 3 * 0.22 + g.stereo(g.lp(g.saw(np.geomspace(110, 440, n)), 1800)) * k ** 2.5 * 0.16
    g.place(top, sw, S["drop"] - 1.72)
    say = S["sleeve"] + round(D["say"] / 15) * 0.5
    bar(S["drop"], S["sleeve"], kick=1.1, clap=0.62, hats=0.26, bs=1.15, br=1100, st=1.0)
    bar(S["sleeve"], say, bs=0.8, br=260, snaps=0.25); bar(say, S["hero"], kick=0.95, clap=0.45, hats=0.22, bs=1.05, br=900, st=0.7)
    bar(S["hero"], S["order"], kick=1.15, clap=0.65, hats=0.3, bs=1.15, br=1200, st=0.8, lead=0.9)
    bar(S["order"], S["card"], kick=0.6, snaps=0.4, bs=0.85, br=420, hats=0.12)
    bar(S["card"], S["card"] + 2.0, kick=1.0, clap=0.5, hats=0.24, bs=1.1, br=1000, st=0.9, lead=0.6)
    g.place(low, g.stereo(g.kick()), S["card"] + 2.0, 1.2); g.place(low, g.stereo(bass("A1", 0.5)), S["card"] + 2.0, 1.1); g.place(top, stab(("A3", "E4", "A4"), 0.6, 1.8), S["card"] + 2.0)
    y = np.tanh((low * 0.62 + g.reverb(top, rt=0.7, wet=0.14)[:, : low.shape[1]] * 0.75)[:, : N(END + 0.5)])
    a, z = S["open"], S["drop"] - 1.72; tt = np.arange(y.shape[1]) / SR
    y *= np.where(tt < z, 1 - np.clip((tt - a) / 0.03, 0, 1), 1.0)
    y = g.finalize(y, peak_db=-1.5, trim=False)
    return y * 10 ** ((-14.5 - e4.lufs(y)) / 20)

if __name__ == "__main__":
    y = np.clip(theme(), -0.98, 0.98); g.write(g.MUS_DIR / "merch01_theme.wav", y); print("merch01_theme", round(y.shape[1] / SR, 2), "s", round(e4.lufs(y), 1), "LUFS")
