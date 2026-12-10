[![make.fun · u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/tanakatsu33/makefun-mountain-calls/rank.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/tanakatsu33/makefun-mountain-calls/reward.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

# When the Mountain Calls

An original, keyboard-controlled ASCII roguelike about answering a mountain's call — and surviving the journey home. No engine, downloads, external assets or network calls. All nine regions are seeded, connected west-to-east, and fit beside a persistent expedition panel on a 1280×800 canvas.

## Play

Run `node serve.ts` with Node 22, then open **http://localhost:8080**. Use `?seed=7` (or any integer) to replay a mountain. Enter starts; turns advance only when you act. Death ends the run immediately.

| Key | Action |
| --- | --- |
| Arrows / WASD | Move; bump into a monster to attack |
| 1–4 | Choose a numbered adjacent encounter option |
| E | Travel while standing on `<` / `>`; break the summit altar's seal |
| B | Ring the bell, affecting spirits within two cells |
| H | Eat one herb for 6 HP |
| L | Toggle the lantern; lit turns consume oil |
| Space / . | Wait one turn |
| ? / Escape | Help (no time passes) |
| R / Enter on result | Retry the same seed |
| N | Begin the next seed |

The right panel always shows seed, region, quest, truthful clue, gear, supplies, HP and turn count. Step onto ground items to collect them. `&` marks a gear cache. `!` is the entrance signpost. `A` is the chosen quest site.

## A call, not three errands

Each seed chooses **exactly one** quest. The entrance signpost honestly names the goal, necessary equipment and its location:

- **Sun Relic:** reach the Summit (9); use the **Silver Spear** from Shrine Hollow (7) to open the altar.
- **Drowned Curse:** take the **Warding Bell** from the Scree Slope shrine (3) to High Lake (5); ring it three times by the Drowned One.
- **Pass Beast:** take the **Silver Spear** from Shrine Hollow (7) and defeat the Beast (8), or throw it **three bait** instead.

Rope in Pinewood (2) protects against cliff crevasses; without it, attempted crossings cost 6 HP and fail. The Storm Lantern on Scree Slope (3) lights the ice cave and keeps wolves outside its three-cell glow. Iron Crampons at High Lake (5) prevent involuntary ice slides. Gear is acquired by walking to real caches, not by entering a region.

After fulfilling the call, **return to the western entrance of Meadow Gate**. Rockfall blocks the old trail at x30 and opens an upper traverse. The river floods, and a blizzard limits vision in region 6. Victory requires coming home alive; the result records cause, furthest region, turns and seed.

## The ordinary encounters matter

- Goats: push past at a health cost, throw a pebble, offer an herb, fight, or walk around. That herb could instead heal you later.
- Wolf packs move together toward prey. A lit lantern denies them ground. Bait buys ten turns to manoeuvre; it is also the Beast's peaceful solution.
- Bridge trolls accept five gold, can be fought, or can be slipped past when their visible sleep cycle permits. The alternative ford is cold and becomes dangerous after the flood.
- Wraiths ignore ordinary attacks. Use the bell or retreat. The lake's curse takes three notes, not weapon damage.
- Snow lynxes accept bait or follow a thrown pebble; distraction buys position, not an automatic kill.

Attack, heal and reposition each cost turns. Rock is impassable; ice can slide an unprepared traveller into a bad encounter. Every hundred turns, exposure costs one HP. Shutter the lantern when you can to preserve its limited oil.

## Sources and screenshots

`config.js` holds constants; `random.js` seeded randomness; `world.js` generation/state/turns; `input.js` keyboard handling; `render.js` all canvas drawing; `shots.js` pathfinding pilots; `main.js` browser boot/loop.

`shots.json` defines four seed-7 scenes: start, encounter, return and end. The pilots use actual movement, pickups and encounter actions. Return reads quest metadata rather than assuming a particular seed's quest; end deliberately wades into freezing water until the actual death screen appears. `window.__shotReady` signals a successful scene; `window.__shotError` reports pilot failures. Screenshots are to be captured separately into `screenshots/`.

Run `MAKEFUN_OUTPUT_DIR=/tmp/mountain-export node main.ts` to copy the static game and screenshots and write the dossier under the kit's original caps. An empty screenshots directory is intentionally refused by the unmodified vendor; add the captured images before exporting a submission. Export failures print their reason and exit 1. No bundle or submit is performed by this repository.

## Local checks

Using Node 22 (no dependencies):

```
node --experimental-default-type=module tests/smoke.mjs
node --experimental-default-type=module tests/render.mjs
node tests/export.mjs
```

The simulation checks cover ten seeds, all three quests, gear pickup, actual changed-route traversal and victory, plus the four screenshot states, resource costs, bump combat and permanent death. The render test checks Canvas calls and text bounds, not browser pixels. The export test first verifies the empty-image refusal, then supplies a tiny validator-only PNG in a temporary output tree and verifies the dossier; it never adds a screenshot to this repository.

## Credits

**When the Mountain Calls** — original game, design and code by **tanakatsu33**, created for make.fun. This is not a port or fork of another roguelike. All game code was written for this entry; the supplied make.fun dossier library and local server remain unchanged.

**No external assets:** every character, colour, map and interface is drawn by code on a canvas using locally available monospace fonts. No images, audio, web fonts or third-party game libraries are loaded. Title and result screens include these credits. See [LICENSE](LICENSE).
