# Sunny Acres — Make the best farming game

[![make.fun](https://make.fun/badge/best-farming-game-20261210-0800.svg)](https://make.fun/c/best-farming-game-20261210-0800)
[![rank](https://make.fun/badge/best-farming-game-20261210-0800/kangngopi495/farming-game-entry/rank.svg)](https://make.fun/c/best-farming-game-20261210-0800)
[![reward](https://make.fun/badge/best-farming-game-20261210-0800/kangngopi495/farming-game-entry/reward.svg)](https://make.fun/c/best-farming-game-20261210-0800)

**Sunny Acres** is a complete, original farming game that plays offline in a
desktop browser from its own files. You are Mara the farmer, working a sunny
patch of land through a 28-day year of four seasons.

## How to play

- **Till** soil with the Hoe (1), **plant** Seeds (2), **water** (3), **harvest**
  ripe crops with the Sickle (4), **feed** chickens (5) — click a plot, or press
  the number keys.
- **Q / W / E / R** pick the crop: Carrot (2 days), Tomato (3 days), Pumpkin
  (5 days), Golden Melon (7 days, unlocked in the shop).
- Crops trade time against money: slow crops sell for much more. Each crop
  grows twice as fast in its bonus season, half as fast in Winter, and rain
  waters everything for free.
- **N** ends the day (or wait for daylight to run out). Unwatered crops stall;
  two dry days in a row withers them.
- **M** opens the Market: sell your harvest, buy seeds, buy upgrades — a new
  field row, a Copper Hoe and Big Watering Can that work a whole row at once,
  a Chicken Coop, and Golden Melon seeds. Market days (every 4th day) pay +25%.
- Chickens lay eggs when fed — click one to feed it, click again to collect.
- **Harvest Rush:** harvesting 3 crops in one day pays a +10 coin bonus.
  The old scarecrow in the field's corner keeps the crows off your crops.
- Reach **1,000 coins** to win the season.

## Run it

Serve `game/` with any static server and open `index.html` in desktop Chrome,
for example:

```sh
cd game && python3 -m http.server 8080
```

No network requests, no build step. Screenshots live in `screenshots/`
(`?shot=start|play|harvest|market` sets up each scene deterministically).

## Layout

- `main.ts` — entry program: copies `game/` + `screenshots/` to `/output` and
  writes `/output/dossier.json` with `buildDossier`.
- `game/index.html`, `game/style.css` — page and chrome.
- `game/src/config.js` — crops, seasons, prices, upgrades.
- `game/src/world.js` — farm state, calendar, growth, market, upgrades.
- `game/src/input.js` — mouse + keyboard, tool actions.
- `game/src/render.js` — everything drawn on the canvas.
- `game/src/shots.js` — deterministic screenshot setups.
- `game/src/audio.js` — WebAudio bleeps, generated, no sound files.
- `game/src/main.js` — game loop.
- `game/src/random.js` — seeded RNG.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
