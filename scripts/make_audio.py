"""Records every sentence from scripts/audio-list.ts with natural neural voices.

    python3 -m venv .venv && .venv/bin/pip install edge-tts
    node --experimental-strip-types scripts/audio-list.ts > /tmp/list.json
    .venv/bin/python scripts/make_audio.py /tmp/list.json client/public/audio

Each sentence is recorded in a man's and a woman's voice. Only missing files are recorded, so it is safe to re-run after adding content.
Writes manifest.json listing every recording the game can play.
Thai lines are re-recorded with Gemini by scripts/gemini_audio.ts; the game prefers those.
"""
import asyncio, json, os, sys

import edge_tts

# A man's (m) and a woman's (f) voice for each language.
VOICES = {
    ("th", "m"): "th-TH-NiwatNeural",
    ("th", "f"): "th-TH-PremwadeeNeural",
    ("en", "m"): "en-US-AndrewNeural",
    ("en", "f"): "en-US-AvaNeural",
}
RATE = {"th": "+0%", "en": "-5%"}  # natural speed sounds less robotic in Thai


async def record(item, out_dir, sem):
    path = os.path.join(out_dir, item["key"] + ".mp3")
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return True
    async with sem:
        # The service sometimes refuses one exact sentence for a voice; a harmless variation
        # (full stop, space, ellipsis) usually gets through and sounds the same.
        variants = [item["text"], item["text"] + ".", item["text"] + " ", item["text"] + "…", " " + item["text"] + "."]
        for attempt in range(len(variants)):
            try:
                await edge_tts.Communicate(variants[attempt], VOICES[(item["lang"], item["g"])], rate=RATE[item["lang"]]).save(path)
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
    # remove recordings nothing uses any more (old voices or changed sentences)
    want = {i["key"] for i in items}
    for f in os.listdir(out_dir):
        if f.endswith(".mp3") and f[:-4] not in want:
            os.remove(os.path.join(out_dir, f))
    sem = asyncio.Semaphore(3)
    ok = await asyncio.gather(*(record(i, out_dir, sem) for i in items))
    # every recording the game can play: Microsoft .mp3 and Gemini .m4a (scripts/gemini_audio.ts)
    have = sorted(f for f in os.listdir(out_dir) if f.endswith(".mp3") or f.endswith(".m4a"))
    json.dump(have, open(os.path.join(out_dir, "manifest.json"), "w"))
    print(f"{sum(ok)}/{len(items)} recorded; manifest has {len(have)} files")


asyncio.run(main(sys.argv[1], sys.argv[2]))
