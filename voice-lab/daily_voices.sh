#!/bin/zsh
# Voices the game's Thai and English lines once a day with ElevenLabs (chosen by the user on
# 2026-12-12, replacing Gemini and Kokoro), until every line is done. It stops by itself when the
# account's credits run out, and goes on the next day credits are back: voice-lab/eleven_voice.py
# Run each day by the Claude app's scheduled task "Sanuk Lands daily voices".
# When it prints ALL DONE, every line is voiced and the task can stop.
# Log: voice-lab/judge/daily.log
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOG="$ROOT/voice-lab/judge/daily.log"
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
exec >>"$LOG" 2>&1
LOCK="$ROOT/voice-lab/judge/.daily.lock"
if ! mkdir "$LOCK" 2>/dev/null; then echo "=== $(date '+%Y-%m-%d %H:%M') already running, skipped ==="; exit 0; fi
trap 'rmdir "$LOCK"' EXIT
echo "=== $(date '+%Y-%m-%d %H:%M') ==="
cd "$ROOT/client" || exit 1
npx tsx ../scripts/audio-list.ts > ../voice-lab/judge/list.json || { echo 'could not list the lines'; exit 1; }
cd "$ROOT"
voice-lab/.venv/bin/python -u voice-lab/eleven_voice.py 2>&1 | grep -E '^  [✓✗]|lines|credits|ElevenLabs said|kept|ALL DONE|Error|Traceback'
