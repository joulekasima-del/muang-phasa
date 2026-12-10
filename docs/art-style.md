# Sanuk Lands: the new art style

Reference: *Goblins Bane Online* (made with RPG Maker MZ). We study its **look and feel**
(a classic 16-bit JRPG town) and draw **our own** Thai-fantasy assets in that style. We
copy none of its art, characters or maps.

## What makes that look

| Part | What it does | Ours now | What we change |
|---|---|---|---|
| **Grid** | 16 px art, shown at 3× (one 48 px tile on screen) | 16 px, drawn in code | Keep 16 px, draw real PNG sprite sheets |
| **Outlines** | Dark warm brown outline (not black) around objects and people; no outline inside | Mostly no outline | Every object and person gets a 1 px dark outline |
| **Shading** | 3–4 tones per material: shadow, base, light, a highlight pixel. Light from the top left | 1–2 flat tones | 4-tone ramps per material (below) |
| **Ground** | Grass with tufts and flowers; dirt and cobble patches with ragged, pixel-stepped edges; water with lighter wave stripes and a dark bank | Flat tiles | Autotile edges (corners and sides) for path, dirt, water, sand |
| **People** | Chibi, about 2.5 heads tall (16×24 to 16×32), big eyes, clear silhouette, 3-frame walk in 4 directions | Simple figures | New character sheet: body, hair, clothes layers for the avatar creator |
| **Props** | Fences, lamp posts, wells, barrels, signs, tall pines: everything is dense with small detail | Few props | A props set with Thai pieces: spirit house, tuk-tuk, noodle cart, lanterns, banana trees, sala roofs |
| **Buildings** | Steep roofs with clear tiles, a front wall with door and windows, chimneys | Flat boxes | Thai-fantasy houses: tiered red and gold roofs, teak walls, shutters |
| **Atmosphere** | Weather (rain), a soft vignette, light fog, a gentle blur at the edges | None | Phaser post effects: vignette, light rays, petals or rain, slow cloud shadows |
| **Dialogue** | A dark framed box at the bottom, a name tab, a big portrait, text that **types itself** with a soft blip | Modal windows | A story dialogue box with typing and sound (the font is chosen separately) |
| **Arrival** | A title screen with music, sign up, then the story introduces itself | Straight into the town | Title screen → Sky Ferry → check-in story (next step) |

## The cozy town pass (2026-12-10)

Direction: a **cozy farm-sim town**, like the warm top-down pixel games players love. We
take the genre's feel and **copy no game's art, characters or maps**. Everything is still
drawn in code, in our own Thai-fantasy style.

| Part | What we do now |
|---|---|
| **Ground** | Painted in world space, so nothing repeats every tile (`ground.ts`). Grass has three greens in soft dithered patches, lit tufts, pebbles, clover and small flowers. The plaza has flagstones of mixed sizes with moss in the joints and the odd crack. Paths are round cobbles set in earth. Dirt has pebbles. The dock has long planks with grain, seams and nails. |
| **Shadows** | A soft oval shadow under every person (player and townsfolk), as well as under trees and props. |
| **Props** | Busy, lived-in spaces: barrels, crate stacks and rope on the dock; benches and flower boxes on the plaza. |
| **Camera** | Follows you with a soft glide, and leans a little the way you walk so you see what's ahead. |
| **Next** | Fuller trees with clustered canopies (and the Spirit Tree), richer house fronts, more props in every zone, and animated water edges. |

## Font

**Chakra Petch** (Google Fonts, free) for everything: English, karaoke and Thai. It has
a squared-off retro-game feel, but is far less pixelated than the reference game, and
it is the same font in both languages. Thai line height stays at 1.8 (see
`docs/thai-text.md`).

## Palette (warm, daytime, "on holiday")

Each material has 4 tones, from shadow to highlight. The outline is `#2b1d14`.

### Ground greens (calm, from Thai landscapes)

The grass is a background, so its colours stay close together: one base colour, a very
gentle dithered patch, and small single blades. No big light and dark blotches.

| Use | Colour | Taken from |
|---|---|---|
| Rims along paths and water | `#3f6a2f` | banana leaf in shade |
| Ground (most pixels) | `#5b8a3c` | pandan leaf (bai toei) |
| Gentle patches (dithered) | `#61903f` | pandan, a breath lighter |
| Grass blades | `#6e9c45` | young rice in a paddy |
| A few sunlit tips | `#86b052` | rice tips in the sun |

Trees and bushes keep the stronger leaf ramp (`#1f3f24` → `#7cb85a`) so they stand out
from the ground.

### Other materials

| Material | Shadow | Base | Light | Highlight |
|---|---|---|---|---|
| Dirt path | `#5a3a24` | `#7d5233` | `#a2714a` | `#c49468` |
| Cobble | `#5b5f66` | `#7e848b` | `#a4aab0` | `#c9ced2` |
| Water | `#1d4f8a` | `#2f74b8` | `#4f9ad6` | `#9fd0f0` |
| Teak wood | `#4a2a17` | `#6e4024` | `#955b33` | `#bd8150` |
| Thai red roof | `#6b1c1c` | `#9c2b25` | `#c9463a` | `#e8735c` |
| Temple gold | `#7a5313` | `#b07d1e` | `#dcae3a` | `#f6dd7a` |

## Engine

We stay on **Phaser** (free, already runs our multiplayer, voice and word games). RPG
Maker can't run our own server, voice chat or word learning, and it costs money. The
"engine feel" people notice comes from the art, the 3× scale, the post effects, the
typed dialogue and the music. Phaser can do all of these.

## Asset plan

1. A test patch: one screen of town (grass, path, water, a bridge, a house, a lamp, a
   tree, two people) in the new style, to agree on the look before drawing everything.
   **Built:** `client/arttest.html` + `client/src/arttest.ts`, at `/arttest.html` on the
   dev server only (not in the production build).
2. Tilesets: ground and autotiles → buildings → props → interiors.
   **Town, first pass (built):** the ground tiles use the calm Thai greens, warm cream
   cobbles, teak decks and quieter water (`drawTile` in `client/src/art.ts`). Every
   sprite gets the 1 px warm outline when it is generated (`outlineCanvas`; lights,
   floor pieces and already-outlined pictures are listed in `NO_OUTLINE`). Trees,
   bushes, lanterns, boats and the Sky Ferry at the dock now come from the pixel kit
   (`NEW_STYLE`). The Market Street shopfronts and the Fun Lane houses are Thai teak buildings with tiled gables, gold chofa and sunburst panels (`shopfront` in `townart.ts`, `house` in `art.ts`). The garden, beach and mountain props are redrawn with the kit too (`kit()` in `regionart.ts`), and so are the ride vehicles (bike, scooter, tuk-tuk, songthaew).
3. Characters (built): new-style figures with the character creator, plus dialogue portraits.
4. UI: dialogue box, name tab, buttons and panels in the same frame style.
