#!/bin/bash
# Analyse a track like a producer: loudness, peaks, dynamics, spectrum picture, loop seam.
# Usage: bash analyse.sh path/to/track.wav   (writes <track>.spectrum.png next to it)
set -e
f="$1"; [ -f "$f" ] || { echo "usage: analyse.sh file.wav"; exit 2; }
png="${f%.*}.spectrum.png"
echo "== $f"
ffprobe -v error -show_entries format=duration:stream=sample_rate,channels -of default=nw=1 "$f" | tr '\n' ' '; echo
echo "== Loudness (EBU R128): target about -16 LUFS integrated, true peak <= -1 dBTP"
ffmpeg -nostats -i "$f" -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary:/,$p' | grep -E "I:|LRA:|Peak:" | sed 's/^ */  /'
echo "== Levels"
ffmpeg -nostats -i "$f" -af astats=metadata=0:reset=0 -f null - 2>&1 | grep -E "Overall|RMS level dB|Crest factor|DC offset" | grep -v "Overall$" | head -6 | sed 's/^.*\] */  /'
ffmpeg -y -loglevel error -i "$f" -lavfi "showspectrumpic=s=1024x384:legend=1:scale=log:fscale=log" "$png"
echo "== Spectrum picture: $png"
python3 - "$f" <<'PY'
import sys, wave, array, math
w = wave.open(sys.argv[1]); n = w.getnframes(); sr = w.getframerate(); ch = w.getnchannels()
a = array.array('h', w.readframes(n))[::ch]
k = int(sr * 0.1)
rms = lambda s: math.sqrt(sum(x * x for x in s) / max(1, len(s))) / 32768
jump = abs(a[-1] - a[0]) / 32768
print("== Loop seam: end RMS %.3f, start RMS %.3f, sample jump %.3f %s" % (
    rms(a[-k:]), rms(a[:k]), jump, "(smooth)" if jump < 0.05 else "(a jump: fine if a note starts on the downbeat, otherwise cross-fade 10-50 ms)"))
PY
