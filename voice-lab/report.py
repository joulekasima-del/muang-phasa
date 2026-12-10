"""Builds voice-lab/judge/index.html: every line with all its takes, best first, to listen and compare.

  voice-lab/.venv/bin/python voice-lab/report.py      then open http://localhost:8791/ (launch entry "voice-judge")

Also prints a league table: each engine's average naturalness and how often its words came out right.
"""

import collections
import html
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
SCORES = os.path.join(HERE, 'judge', 'scores.json')
PASS = 0.9


def picks_page():
    """voice-lab/judge/picks.html: the take the game now plays for every line, flagged ones first."""
    path = os.path.join(HERE, 'judge', 'revoice.json')
    if not os.path.exists(path):
        return
    st = json.load(open(path))
    rows = []
    items = sorted(st.items(), key=lambda kv: (kv[1]['ok'], kv[1]['lang'], kv[1]['g'], kv[0]))
    for key, v in items:
        w = v['win']
        lang = v['lang']
        flag = '' if v['ok'] else '⚠️ '
        tried = ' · '.join(f"{t['engine']} {t['words']:.2f}" for t in v['tried'])
        rows.append(f'<div class="take{"" if v["ok"] else " flag"}"><audio controls preload="none" src="game-audio/{key}.best.m4a"></audio>'
                    f'{flag}<b lang="{lang}">{html.escape(v["text"])}</b> <small>{"man" if v["g"] == "m" else "woman"} · {html.escape(w["engine"])} · '
                    f'natural {w["nat"]:.2f}</small><br/><small lang="{lang}">heard: {html.escape(w["heard"])} · tried: {html.escape(tried)}</small></div>')
    bad = sum(1 for v in st.values() if not v['ok'])
    page = f'''<!doctype html><meta charset="utf-8"><title>Game voices</title>
<style>
body{{font:15px/1.8 system-ui,sans-serif;max-width:900px;margin:2em auto;padding:0 1em;color:#2a2320;background:#fbf6ea}}
[lang=th]{{line-height:1.9}} small{{color:#7a6a5a}} audio{{height:30px;vertical-align:middle;margin-right:.6em}}
.take{{padding:.3em .6em;border-radius:8px;margin:.25em 0;background:#fff}} .take.flag{{background:#fde8d8}}
</style>
<h1>Game voices</h1>
<p>What the game now plays for each of {len(st)} lines. <b>{bad}</b> are flagged ⚠️ (shown first): no voice said them clearly enough
for the speech recogniser, so the closest take is used. Listen to those; a better take can be recorded in the Voice Studio.
"heard" is what the recogniser wrote down, which helps spot a wrong tone or word.</p>
<p><a href="index.html">Voice comparison →</a></p>
{"".join(rows)}'''
    open(os.path.join(HERE, 'judge', 'picks.html'), 'w').write(page)
    print(f'wrote voice-lab/judge/picks.html ({bad} flagged)')


def main():
    picks_page()
    s = list(json.load(open(SCORES)).values())
    by_line = collections.defaultdict(list)
    for t in s:
        by_line[t['key']].append(t)

    # league table
    eng = collections.defaultdict(list)
    for t in s:
        eng[(t['lang'], t['engine'])].append(t)
    table = []
    for (lang, e), ts in eng.items():
        ok = [t for t in ts if t['words'] >= PASS]
        wins = sum(1 for k, line in by_line.items() if max((x for x in line if x['words'] >= PASS), key=lambda x: x['nat'], default={}).get('engine') == e and line[0]['lang'] == lang)
        table.append((lang, e, len(ts), sum(t['nat'] for t in ts) / len(ts), len(ok) / len(ts), wins))
    table.sort(key=lambda r: (r[0], -r[3]))
    print(f"{'lang':4} {'engine':22} {'takes':>5} {'natural':>8} {'words ok':>9} {'wins':>5}")
    for lang, e, n, nat, ok, wins in table:
        print(f'{lang:4} {e:22} {n:5} {nat:8.2f} {ok:9.0%} {wins:5}')

    rows = []
    for lang in ('th', 'en'):
        rows.append(f'<h2>{"Thai" if lang == "th" else "English"}</h2>')
        rows.append('<table><tr><th>Engine</th><th>Takes</th><th>Natural (1–5)</th><th>Words right</th><th>Best take</th></tr>')
        for l, e, n, nat, ok, wins in table:
            if l == lang:
                rows.append(f'<tr><td>{html.escape(e)}</td><td>{n}</td><td>{nat:.2f}</td><td>{ok:.0%}</td><td>{wins}</td></tr>')
        rows.append('</table>')
        for key, line in sorted(by_line.items()):
            if line[0]['lang'] != lang:
                continue
            line.sort(key=lambda t: (t['words'] < PASS, -t['nat']))
            rows.append(f'<section><h3 lang="{lang}">{html.escape(line[0]["text"])} <small>{key} · {"man" if line[0]["g"] == "m" else "woman"}</small></h3>')
            for i, t in enumerate(line):
                bad = t['words'] < PASS
                src = t['file'].replace('client/public/audio/', 'game-audio/').replace('voice-lab/judge/', '')
                tag = '❌ wrong words' if bad else ('🏆' if i == 0 else '')
                rows.append(
                    f'<div class="take{" bad" if bad else ""}"><audio controls preload="none" src="{html.escape(src)}"></audio>'
                    f'<b>{html.escape(t["engine"])}</b> <span>natural {t["nat"]:.2f}</span> <span>words {t["words"]:.2f}</span> '
                    f'<span>{t["pace"]} letters/s</span> {tag}<br/><small lang="{lang}">heard: {html.escape(t["heard"])}</small></div>')
            rows.append('</section>')
    page = f'''<!doctype html><meta charset="utf-8"><title>Voice judge</title>
<style>
body{{font:15px/1.8 system-ui,sans-serif;max-width:900px;margin:2em auto;padding:0 1em;color:#2a2320;background:#fbf6ea}}
[lang=th]{{line-height:1.9}} h3{{margin:1.6em 0 .3em}} small{{color:#7a6a5a}}
.take{{padding:.3em .6em;border-radius:8px;margin:.2em 0;background:#fff}} .take.bad{{opacity:.55}}
.take span{{margin-left:.8em;color:#5a4a3a}} audio{{height:30px;vertical-align:middle;margin-right:.6em}}
table{{border-collapse:collapse}} td,th{{padding:.2em .8em;border-bottom:1px solid #e6dcc8;text-align:left}}
</style>
<h1>Voice judge</h1>
<p>Each line's takes, best first. <b>Natural</b> is UTMOSv2's 1–5 score (higher sounds more human).
<b>Words</b> is how much of the script a speech recogniser heard (1.00 = all of it); below {PASS} the take is greyed out.
The judge can't hear tones the way a Thai ear does, so trust your ears over the numbers.</p>
{"".join(rows)}'''
    open(os.path.join(HERE, 'judge', 'index.html'), 'w').write(page)
    print('wrote voice-lab/judge/index.html')


if __name__ == '__main__':
    main()
