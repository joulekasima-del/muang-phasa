# Thai text rule (spacing)

**Rule #1 for anything that shows Thai: give it room for three layers.**

Thai stacks marks on a letter: a vowel above, a tone mark above that, and a vowel
below (ที่นี่, ญี่ปุ่น, ปู่, น้ำ). In our font, Mali, measured in the browser:

| | above the baseline | below |
|---|---|---|
| Latin (Hello) | 0.79 em | 0.01 em |
| ที่นี่ · น้ำ · กี่โมง | **1.35 em** | 0.01 em |
| ปู่ · ญี่ปุ่น | 1.33 em | **0.43 em** |
| Mali's normal line box | 1.05 em | 0.25 em |

So Thai overflows the normal line box. With a tight line height, the top marks touch
or cover the line above, and boxes that hide overflow cut them off.

## The numbers

- **Line height for Thai: 1.8** (CSS `--lh-th`). Never lower.
- **Phaser text on the map: ascent 1.4 em, descent 0.45 em** (`thaiMetrics(px)` in
  `client/src/thai.ts`).
- **One-line boxes that hide overflow** (chips, ellipsis): add a little top padding
  (0.15 em) as well.

## How the game applies it (automatically)

1. `watchThaiSpacing()` (thai.ts, started in main.ts) marks every element that shows
   Thai letters with `data-th`, including text added later: player names, chat,
   Thai UI strings, NPC lines.
2. `style.css` ends with the rule `[data-th], [lang='th'], .th-script → line-height:
   var(--lh-th)`. Keep that block **last** in the file so it wins.
3. Every Phaser text that can show Thai passes `metrics: thaiMetrics(fontSizePx)`.

## When you add something new

- New CSS with a tight `line-height` and a strong selector (an id, or 2+ classes) beats
  `[data-th]`. Add it to the override list at the bottom of `style.css`.
- Don't give Thai text a fixed `height` with `overflow: hidden`. Let it grow.
- New Phaser text: copy the `metrics: thaiMetrics(...)` line.
- Check with a long stacked word, for example **ที่นี่ ญี่ปุ่น ปู่ น้ำ**, in both
  the Thai and English interface.
