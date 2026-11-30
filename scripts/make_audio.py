"""Records every sentence from scripts/audio-list.ts with natural neural voices.

    python3 -m venv .venv && .venv/bin/pip install edge-tts
    node --experimental-strip-types scripts/audio-list.ts > /tmp/list.json
    .venv/bin/python scripts/make_audio.py /tmp/list.json client/public/audio

Only missing files are recorded, so it is safe to re-run after adding content.
Writes manifest.json listing every recording the game can play.
"""
import asyncio, json, os, sys

import edge_tts

VOICES = {"th": "th-TH-NiwatNeural", "en": "en-US-AvaNeural"}
RATE = "-8%"  # a touch slower for learners


async def record(item, out_dir, sem):
    path = os.path.join(out_dir, item["key"] + ".mp3")
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return True
    async with sem:
        for attempt in range(5):
            try:
                await edge_tts.Communicate(item["text"], VOICES[item["lang"]], rate=RATE).save(path)
                if os.path.getsize(path) > 0:
                    return True
            except Exception as e:  # the service sometimes drops a request; back off and retry
                print(f"  retry {attempt + 1} for {item['key']}: {type(e).__name__}", file=sys.stderr)
            await asyncio.sleep(2 + attempt * 3)
        if os.path.exists(path):
            os.remove(path)
        print(f"FAILED {item['key']} {item['text']}", file=sys.stderr)
        return False


async def main(list_path, out_dir):
    items = json.load(open(list_path, encoding="utf-8"))
    os.makedirs(out_dir, exist_ok=True)
    sem = asyncio.Semaphore(3)
    ok = await asyncio.gather(*(record(i, out_dir, sem) for i in items))
    have = sorted(f[:-4] for f in os.listdir(out_dir) if f.endswith(".mp3"))
    json.dump(have, open(os.path.join(out_dir, "manifest.json"), "w"))
    print(f"{sum(ok)}/{len(items)} recorded; manifest has {len(have)} files")


asyncio.run(main(sys.argv[1], sys.argv[2]))
