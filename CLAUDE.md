# Sanuk Lands · สนุกแลนด์: rules for working on this game

## 1. Thai text spacing comes first

Thai stacks up to three layers (vowel and tone mark above, vowel below: ที่นี่ ญี่ปุ่น).
Anything that shows Thai must leave room for them, or the marks hit the line above.

- Line height for Thai is **at least 1.8** (`--lh-th`). The `[data-th]` block at the
  **end** of `client/src/style.css` applies it, and `watchThaiSpacing()` tags Thai
  elements automatically.
- Phaser text that can show Thai uses `metrics: thaiMetrics(px)` from `client/src/thai.ts`.
- Don't put Thai in a fixed-height box with `overflow: hidden`.
- Test new UI with **ที่นี่ ญี่ปุ่น ปู่ น้ำ** in both the Thai and English interface.

Details and measurements: `docs/thai-text.md`.

## 2. Thai learners: karaoke first

For English speakers learning Thai, show the karaoke (romanised) line first and the
Thai alphabet second (`thaiHtml()` in `client/src/thai.ts`).

## 3. Free of charge

Everything must run on free tiers: GitHub Pages, the Cloudflare Workers free plan
(Durable Objects, Workers AI allowance), and the Gemini TTS free tier.
Never commit `.env.local` or print keys.
