"""Before/after page for the lines eleven_fix.py re-voiced: voice-lab/judge/eleven-failed.html
(open at http://localhost:8791/eleven-failed.html)."""
import html, json, os
HERE = os.path.dirname(os.path.abspath(__file__))
s = json.load(open(os.path.join(HERE, 'judge', 'eleven.json')))
L = {x['key']: x for x in json.load(open(os.path.join(HERE, 'judge', 'list.json')))}
keys = [k for k, v in s.items() if k in L and (v.get('fixed') or not v['ok'])]
keys.sort(key=lambda k: (s[k]['ok'], L[k]['lang'], s[k]['words']))
e = html.escape
def row(k):
    v, x = s[k], L[k]
    before = os.path.exists(os.path.join(HERE, 'judge', 'eleven-before', k + '.m4a'))
    b = f'<audio controls preload="none" src="eleven-before/{k}.m4a"></audio>' if before else '<small>unchanged</small>'
    who = {'microsoft': 'Microsoft Thai'}.get(v.get('model'), 'ElevenLabs')
    flag = '✓' if v['ok'] else '⚠️'
    return (f'<tr class="{"ok" if v["ok"] else "bad"}"><td>{flag}</td><td><b>{e(x["text"])}</b><br><small>heard now: {e(str(v.get("heard", "")))}'
            f' · {v.get("was", v["words"]):.2f}→{v["words"]:.2f} · {who}</small></td><td>{b}</td>'
            f'<td><audio controls preload="none" src="game-audio/{k}.best.m4a"></audio></td></tr>')
bad = sum(1 for k in keys if not s[k]['ok'])
open(os.path.join(HERE, 'judge', 'eleven-failed.html'), 'w').write(
    '<!doctype html><meta charset="utf-8"><title>Fixed voices</title><style>body{font:15px system-ui;margin:1.5em;line-height:1.8}'
    'td{padding:.3em .6em;border-bottom:1px solid #ddd;vertical-align:middle}tr.bad{background:#fff4e5}th{text-align:left}</style>'
    f'<h1>The doubted lines, before and after</h1><p>{len(keys) - bad} now heard right · {bad} still doubted (orange, at the top). '
    'Tell me any that still sound wrong.</p><table><tr><th></th><th>Line</th><th>Before</th><th>Now in the game</th></tr>'
    + ''.join(row(k) for k in keys) + '</table>')
print(len(keys), 'rows,', bad, 'still doubted')
