#!/usr/bin/env python3
"""Scan a rendered video for blank frames.

On a busy machine the renderer sometimes screenshots one frame at a cut before the page has drawn it: the frame
comes out as the plain dark background. It is random (the same bundle and frames give it on one run and not on
the next), stills of the same frame are fine, and `blackdetect d=0.1` misses it because it is shorter than
three frames. This prints every run of near-black frames and every single-frame brightness jump.

    python3 scripts/flashcheck.py out/R4GE-Code-Ep09.mp4

A dark run of 1 to 3 frames, or any `flash` line, means: render that part again, alone, and scan again.
Planned black (Ep09 has 8 frames before the logo page) shows as a longer run and is expected.
Exit code 1 if a dark run of 1 to 3 frames or a flash is found.
"""
import re
import subprocess
import sys

DARK = 16    # mean luma below this counts as black
JUMP = 25    # a frame this far from BOTH neighbours is a flash


def scan(path: str) -> bool:
    log = subprocess.run(
        ['ffmpeg', '-hide_banner', '-loglevel', 'info', '-i', path, '-vf',
         'scale=90:160,signalstats,metadata=print:key=lavfi.signalstats.YAVG', '-an', '-f', 'null', '-'],
        capture_output=True, text=True).stderr
    y = [float(m) for m in re.findall(r'YAVG=([0-9.]+)', log)]
    print(path.split('/')[-1], len(y), 'frames')
    bad = False
    i = 0
    while i < len(y):
        if y[i] < DARK:
            j = i
            while j < len(y) and y[j] < DARK:
                j += 1
            n = j - i
            print(f' dark {i} - {j - 1} ({n} fr)', 'before', round(y[i - 1], 1) if i else None, 'after', round(y[j], 1) if j < len(y) else None)
            bad = bad or n <= 3
            i = j
        else:
            i += 1
    for i in range(1, len(y) - 1):
        if abs(y[i] - y[i - 1]) > JUMP and abs(y[i] - y[i + 1]) > JUMP and y[i] >= DARK:
            print(' flash', i, round(y[i - 1], 1), round(y[i], 1), round(y[i + 1], 1))
            bad = True
    return bad


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    sys.exit(1 if any([scan(p) for p in sys.argv[1:]]) else 0)
