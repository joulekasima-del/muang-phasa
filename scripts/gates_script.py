"""Turns the reviewed story script (docs/two-gates-scripts.md) into game data
(client/src/gatescript.json), so the game always says exactly what the script says.

    python3 scripts/gates_script.py

What it reads:
- a mission starts at a heading like "### E-0.1 · Wave and Say Hi" (or "## B0 · The opening")
- a line is "**E-W05 · Pa Jit** *(stage)*" followed by "> " lines:
  - one line                    -> something said in the player's own language
  - *karaoke* / Thai / = meaning -> a Thai phrase being learned (English Gate)
  - English / = ความหมาย         -> an English phrase being learned (Thai Gate)
- "**9. Phaya Naga's recap**" (or "**9. สรุปจากพญานาคา**") and its "> " lines -> the recap
"""

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "docs" / "two-gates-scripts.md"
OUT = ROOT / "client" / "src" / "gatescript.json"

WHO = {
    # English Gate
    "Khun Thong": "thong", "Phaya Naga": "naga", "Stage": "stage", "Result": "result",
    "You": "you", "Your partner": "partner", "You + your partner": "you",
    "Pa Jit": "jit", "Uncle Chai": "chai", "Uncle Som": "som", "Mr Jo": "jo",
    "Khun Krajok": "krajok", "Auntie Ghost Jum": "jum", "Order ticket": "ticket",
    "Kru Chat": "kru", "Nong Mint": "mint", "Lek": "lek", "Uncle Khiao": "khiao",
    "Nong Fah": "fah", "Yai Bua": "bua", "Auntie Lamai": "lamai", "Khun Pui": "pui",
    "Family card": "card", "Shopping list": "list",
    "Auntie Ghost Taew": "taew", "Grandpa Ghost Mak": "mak", "Granny Ghost Phlu": "phlu",
    "Nang Tani": "tani", "Big Yak": "bigyak", "Little Yak": "smallyak",
    "Grandpa Chalawan": "chalawan", "The Headman Ghost": "headman", "Mae Yim": "yim",
    # Thai Gate
    "ขุนทอง": "thong", "พญานาคา": "naga", "ฉาก": "stage", "ผลลัพธ์": "result",
    "คุณ": "you", "เพื่อน": "partner", "คุณ + เพื่อน": "you", "โม": "mo",
    "แบร์รี่": "barry", "ป้าผีแต๋ว": "taew", "ป้าผีจุ๋ม": "jum", "เจ้าโจ": "jo",
    "คุณกระจก": "krajok", "ใบสั่ง": "ticket", "ครูชาติ": "kru", "มิ้นท์อีกคน": "mint2", "เฟิร์น": "mint2",
    "เล็ก": "lek", "ลุงเขียว": "khiao", "การ์ดครอบครัว": "card", "รายการซื้อของ": "list",
    "ตาผีหมาก": "mak", "ยายผีพลู": "phlu", "ลอร์ดเพอร์ซี่": "percy",
    "ยักษ์ใหญ่": "bigyak", "ยักษ์เล็ก": "smallyak",
    "กัปตันพัฟฟิน": "puffin", "ผีผู้ใหญ่บ้าน": "headman", "มิสเตอร์พันช์ไลน์": "punch",
}

THAI = re.compile(r"[฀-๿]")
LINE = re.compile(r"^\*\*([ET]-[0-9A-Za-z]+) · (.+?)\*\*\s*(.*)$")
MISSION = re.compile(r"^#{2,3} ([ET]-[^·]+?|[BC]0) · (.+)$")
RECAP = re.compile(r"^\*\*9\. (Phaya Naga's recap|สรุปจากพญานาคา)\*\*$")


def unmark(s: str) -> str:
    """Plain text: no markdown bold or italics."""
    s = re.sub(r"\*\*(.+?)\*\*", r"\1", s)
    s = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"\1", s)
    return s.strip()


def stage_of(rest: str) -> str:
    m = re.match(r"^\*\((.*)\)\*$", rest.strip())
    return m.group(1).strip() if m else ""


def main() -> None:
    blocks = re.split(r"\n\s*\n", SRC.read_text(encoding="utf-8"))
    lines: dict = {}
    missions: dict = {}
    order: list = []
    current = None
    problems = []
    for b in blocks:
        rows = b.strip("\n").split("\n")
        head = rows[0]
        m = MISSION.match(head)
        if not m and len(rows) == 1 and re.match(r"^#{1,2} ", head):
            current = None  # a new part or level: lines here belong to no mission (e.g. a level's intro)
            continue
        if m and len(rows) == 1:
            mid = m.group(1).replace(" ", "")
            if mid in ("B0", "C0"):
                mid = "E-open" if mid == "B0" else "T-open"
            title = m.group(2).strip()
            current = {"title": title, "lines": [], "recap": []}
            missions[mid] = current
            order.append(mid)
            continue
        if RECAP.match(head) and current is not None:
            current["recap"] = [unmark(r[1:].strip()) for r in rows[1:] if r.startswith(">")]
            continue
        m = LINE.match(head)
        if not m:
            continue
        lid, label, rest = m.group(1), m.group(2).strip(), m.group(3)
        who = WHO.get(label)
        if who is None:
            problems.append(f"{lid}: unknown speaker '{label}'")
            continue
        quotes = [r[1:].strip() for r in rows[1:] if r.startswith(">")]
        quotes = [q for q in quotes if q]
        entry: dict = {"who": who}
        st = stage_of(rest)
        if st:
            entry["stage"] = st
        track = lid[0]
        meaning = [q for q in quotes if q.startswith("= ")]
        if meaning:
            entry["mean"] = unmark(meaning[0][2:])
            rest_q = [q for q in quotes if not q.startswith("= ")]
            if track == "E":
                # "*karaoke* + "English"": both said together; the karaoke is the part before " + "
                rest_q = [q.split(" + ")[0].strip() if " + " in q and q.startswith("*") else q for q in rest_q]
                kara = [q for q in rest_q if q.startswith("*") and q.endswith("*")]
                thai = [q for q in rest_q if THAI.search(q) and not (q.startswith("*") and q.endswith("*"))]
                if kara:
                    entry["rom"] = kara[0].strip("*").strip()
                if thai:
                    entry["learn"] = unmark(thai[0])
                # an English line said alongside (e.g. "You + your partner": both languages)
                other = [q for q in rest_q if q not in kara and q not in thai]
                if other:
                    entry["say"] = unmark(other[0])
                if "learn" not in entry:
                    problems.append(f"{lid}: a phrase with no Thai")
            else:
                # [ชื่อ] is filled in by the game; "English + "ไทย"" is said together with a partner
                rest_q = [q.split(" + ")[0].strip() for q in rest_q]
                # *คำอ่าน*: how the English sounds, in Thai letters
                kara = [q for q in rest_q if q.startswith("*") and q.endswith("*")]
                if kara:
                    entry["rom"] = kara[0].strip("*").strip()
                rest_q = [q for q in rest_q if q not in kara]
                eng = [q for q in rest_q if not THAI.search(re.sub(r"\[[^\]]*\]", "", q))]
                if eng:
                    entry["learn"] = unmark(eng[0])
                else:
                    entry["learn"] = unmark(rest_q[0]) if rest_q else ""
                    problems.append(f"{lid}: a phrase with no English")
        elif quotes:
            entry["say"] = unmark("\n".join(quotes))  # each "> " row may become its own box in the game
        elif not st:
            problems.append(f"{lid}: nothing said and no stage direction")
        lines[lid] = entry
        if current is not None:
            current["lines"].append(lid)
    OUT.write_text(json.dumps({"missions": missions, "order": order, "lines": lines}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(order)} missions, {len(lines)} lines -> {OUT.relative_to(ROOT)}")
    for p in problems:
        print("  ! " + p)
    if problems:
        sys.exit(1)


if __name__ == "__main__":
    main()
    # then check the story (tracker B-111): speakers, both sides, missions, names, box lengths
    import subprocess
    sys.exit(subprocess.run(["npm", "run", "--silent", "check-story", "-w", "client"], cwd=ROOT).returncode)
