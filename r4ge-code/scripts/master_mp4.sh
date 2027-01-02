#!/usr/bin/env bash
# The R4GE Code — loudness master for a rendered episode.
#
#   scripts/master_mp4.sh <in.mp4> <out.mp4>
#
# Two-pass EBU R128 loudnorm (ffmpeg) of the AUDIO to the platform target, the video stream is
# copied untouched (no re-encode):
#   integrated  -14 LUFS   (I)
#   true peak   -1.5 dBTP  (TP)   — see TP_MARGIN below
#   range       <= 11 LU   (LRA)
# Pass 1 measures; pass 2 applies a LINEAR gain with the measured values (no dynamic pumping) when
# the target is reachable inside the true-peak ceiling; ffmpeg falls back to its dynamic mode only if
# it is not (the script prints which one ran). Before/after loudness is printed (ebur128, true peak).
#
# TP_MARGIN (default 0.5 dB): loudnorm limits the PCM it hands to the AAC encoder; AAC decoding can
# overshoot that by a few tenths of a dB, so pass 2 aims at -(1.5 + TP_MARGIN) dBTP and the FINAL,
# decoded file is what gets checked against -1.5 dBTP. Override: TP_MARGIN=0 scripts/master_mp4.sh …
# AUDIO_BITRATE (default 256k, as the Remotion renders) / AUDIO_RATE (default 48000).
#
# Adapted from the loudnorm master in explainer-video's core/audio/mix_master.py (MIT, (c) 2026
# Crazy Mei) — that one is single-pass on a WAV; this is two-pass, linear, on the MP4's audio.
set -euo pipefail

if [[ $# -ne 2 ]]; then
  echo "usage: $0 <in.mp4> <out.mp4>" >&2
  exit 2
fi
IN="$1"
OUT="$2"
[[ -f "$IN" ]] || { echo "no such file: $IN" >&2; exit 2; }
[[ "$(realpath -m "$IN")" != "$(realpath -m "$OUT")" ]] || { echo "out must differ from in" >&2; exit 2; }

I_TARGET=-14
TP_TARGET=-1.5
LRA_TARGET=11
TP_MARGIN="${TP_MARGIN:-0.5}"
AUDIO_BITRATE="${AUDIO_BITRATE:-256k}"
AUDIO_RATE="${AUDIO_RATE:-48000}"
TP_PASS2=$(python3 -c "print(round(${TP_TARGET} - ${TP_MARGIN}, 2))")

measure() {  # ebur128 summary of a file's first audio stream -> "I LRA TP"
  ffmpeg -hide_banner -nostats -i "$1" -map 0:a:0 -af ebur128=peak=true -f null - 2>&1 |
    python3 -c '
import re, sys
t = sys.stdin.read()
s = t[t.rfind("Summary:"):]
g = lambda k: re.search(k + r":\s+(-?[\d.]+|-inf)", s).group(1)
print(g("I"), g("LRA"), g(r"Peak"))'
}

read -r B_I B_LRA B_TP < <(measure "$IN")
printf 'before : I %6s LUFS   LRA %5s LU   TP %6s dBTP   (%s)\n' "$B_I" "$B_LRA" "$B_TP" "$IN"

# ---- pass 1: measure with loudnorm
P1_JSON=$(ffmpeg -hide_banner -nostats -i "$IN" -map 0:a:0 \
  -af "loudnorm=I=${I_TARGET}:TP=${TP_PASS2}:LRA=${LRA_TARGET}:print_format=json" -f null - 2>&1 |
  python3 -c 'import sys; t = sys.stdin.read(); print(t[t.rfind("{"): t.rfind("}") + 1])')
read -r M_I M_TP M_LRA M_TH M_OFF < <(python3 -c '
import json, sys
d = json.loads(sys.argv[1])
print(d["input_i"], d["input_tp"], d["input_lra"], d["input_thresh"], d["target_offset"])' "$P1_JSON")

# ---- pass 2: apply (linear when possible), copy video untouched
LOG=$(mktemp)
trap 'rm -f "$LOG"' EXIT
ffmpeg -hide_banner -nostats -y -i "$IN" -map 0:v? -map 0:a:0 -c:v copy \
  -af "loudnorm=I=${I_TARGET}:TP=${TP_PASS2}:LRA=${LRA_TARGET}:measured_I=${M_I}:measured_TP=${M_TP}:measured_LRA=${M_LRA}:measured_thresh=${M_TH}:offset=${M_OFF}:linear=true:print_format=json" \
  -ar "$AUDIO_RATE" -c:a aac -b:a "$AUDIO_BITRATE" -map_metadata 0 -movflags +faststart "$OUT" 2>"$LOG"
MODE=$(python3 -c '
import json, sys
t = open(sys.argv[1]).read()
print(json.loads(t[t.rfind("{"): t.rfind("}") + 1]).get("normalization_type", "?"))' "$LOG")

read -r A_I A_LRA A_TP < <(measure "$OUT")
printf 'after  : I %6s LUFS   LRA %5s LU   TP %6s dBTP   (%s, loudnorm %s, pass-2 ceiling %s dBTP)\n' \
  "$A_I" "$A_LRA" "$A_TP" "$OUT" "$MODE" "$TP_PASS2"

# ---- verify: video bit-identical, targets met
V_IN=$(ffmpeg -hide_banner -loglevel error -i "$IN" -map 0:v:0 -c copy -f md5 - 2>/dev/null || true)
V_OUT=$(ffmpeg -hide_banner -loglevel error -i "$OUT" -map 0:v:0 -c copy -f md5 - 2>/dev/null || true)
python3 - "$A_I" "$A_TP" "$A_LRA" "$V_IN" "$V_OUT" <<'PY'
import sys
i, tp, lra, vin, vout = sys.argv[1:6]
ok = True
def chk(name, cond, msg):
    global ok
    ok &= cond
    print(f"  {'ok  ' if cond else 'FAIL'} {name}: {msg}")
chk("integrated", abs(float(i) + 14) <= 0.5, f"{i} LUFS (target -14 +-0.5)")
chk("true peak", float(tp) <= -1.5, f"{tp} dBTP (<= -1.5)")
chk("loudness range", float(lra) <= 11, f"{lra} LU (<= 11)")
chk("video stream", vin == vout and vin != "", "bit-identical copy" if vin == vout else "DIFFERS")
sys.exit(0 if ok else 1)
PY
