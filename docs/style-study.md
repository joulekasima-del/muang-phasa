# Style study: what makes modern pixel-art RPGs look stylish

Source: the video "Top 20 New Pixel-Art RPG Games" (Image Game, YouTube, about 14½ minutes).
I captured three frames from each game's segment, 19 games in all. LonaRPG was left out on
purpose because it is an adult-rated game. Sumerian Six could not be captured.

**Rule for Sanuk Lands:** we borrow *techniques* (how light, motion and framing are used),
never a game's characters, art, logos, music or recognisable look. Sanuk Lands keeps its
own identity: a sunny Thai market town, readable for learners, calm rather than dark.

## What each game does well

| Game | Technique worth learning from |
|---|---|
| Seablip | Bright layered sky with soft painted clouds; chunky outlined HUD bars and an icon hotbar. |
| Sword of Convallaria | Soft depth and focus on a tactical town; parchment map panels with ornate frames. |
| Shardpunk | Darkness broken by pools of lamp light; a cold palette that makes warm light pop. |
| Black Skylands | Strong complementary colours (magenta against teal); bursts of particles; round minimap. |
| Sea of Stars | Warm torch glow against cool shadow, rim light, a gentle vignette, drifting light motes. |
| Hero's Adventure | Dense layered canopy with dappled light; a round day clock; glowing skill-tree nodes. |
| Subterrain | Fog of war: only what you have seen is lit. |
| Moonstone Island | Rain overlay; cloud shadows drifting over the ground; pastel palette; compass minimap. |
| Phoenotopia | Side-view parallax; a bazaar of awnings, textiles and pennants (close to our market). |
| Secrets of Grindea | Waterfall spray, clouds below the cliffs, gem-framed HUD. |
| Wandering Sword | Pixel sprites in a soft 3D-lit world: bloom, light shafts, depth blur; a big portrait by the dialogue. |
| Dustland Delivery | Wide flat gradients and a glowing sun: mood from very few colours. |
| Chained Echoes | Clean translucent navy menus with thin borders, gold highlight, a party portrait row. |
| Back to the Dawn | Cones of lamp light; a time-of-day clock; speech bubbles above heads. |
| ANNO: Mutationem | Neon signs that glow, wet reflections, foreground leaves framing the shot. |
| The Iron Oath | Flickering fires as the only warm colour in the scene. |
| Morbid | A heavy vignette and lanterns in a muted world. |
| Eiyuden Chronicle: Rising | Painted layered backgrounds; big outlined "callout" words when you do well. |
| Death Trash | A strict palette per area; thin, quiet UI that stays out of the way. |

## The techniques that come up again and again

1. **Light as a layer.** Glow sprites with additive blending (lamps, windows, sun shafts),
   warm light against cool shade, and a vignette that pulls the eye to the middle.
2. **Something always moving.** Dust motes, fireflies, falling leaves, rain, cloud shadows,
   glints on water. Small and slow, so the world feels alive even when you stand still.
3. **Depth.** Foreground things (leaves, bunting) in front of the camera, parallax layers,
   soft focus.
4. **Framed UI.** Panels have a two-tone border (dark outline, light inner bevel), corner
   ornaments, one accent colour (usually gold) for "selected", and a ▶ cursor in menus.
5. **Portraits in dialogue.** A face beside the words, a name plate on the frame.
6. **Juice.** A big outlined word and a burst of sparkles when you succeed, small screen
   shakes, numbers that pop.
7. **Transitions.** A fade or iris between places instead of a hard cut.

## What Sanuk Lands now does (Dec 2026)

| Technique | Where |
|---|---|
| Slanting sun shafts that breathe slowly | `client/src/atmosphere.ts` (generated `ray` texture, additive) |
| Warm dust motes floating up, frangipani petals drifting down | `atmosphere.ts` (Phaser particles following the camera) |
| Glints twinkling on rivers and ponds | `atmosphere.ts` (about 1 in 8 water tiles, at most 180) |
| Soft warm vignette at the screen edges | `#game::after` in `style.css` (CSS, so it works with or without WebGL) |
| Quick fade when you go through a door | `teleport()` in `client/src/scene.ts` |
| Framed story box: lit top edge, gold corner studs, gold name plate | "RPG finish" section of `style.css` |
| Gold ▶ cursor on the choice under your finger or keyboard | same section |
| Praise pop with sparkles on a right answer (karaoke first for Thai learners) | `cheer()` in `client/src/ui.ts` |

These were already in place: cloud shadows, the warm daylight tint, portraits in the
story box, the story-picture vignette, and the typewriter text.

All of it is drawn by code: there are no new image files, nothing to download, and it
costs nothing to host. Thai text rules still apply: the praise pop uses line height 1.8.

## Ideas for later

- **Evening market:** a dusk tint and lit lanterns for the night-market missions. The
  existing `addGlow` is ready for it, and it would be very Thai.
- **Bunting and awnings that sway** in front of the camera on Market Street (foreground depth).
- **Rain showers** now and then in the rainy-season story.
- **Callout words in trials** (the praise pop could also run in Buddy Trials).
