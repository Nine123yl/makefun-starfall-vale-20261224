# makefun-starfall-vale-20261224

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/Nine123yl/makefun-starfall-vale-20261224/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/Nine123yl/makefun-starfall-vale-20261224/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

Starfall Vale is an original open-world beacon quest that runs entirely in a
desktop browser. Cross a golden-hour valley on foot and by sail-cart, gather
twelve fallen star shards, light the Sunwheel, Lantern and Skyroot beacons,
and bring the light home to Emberwick's Hearth Shrine.

The world includes Emberwick Village, Pinewatch Forest and Tower, Mirror Lake,
Lantern Coast Lighthouse, Wheatmere Fields, the Ruins of Old Vel, Reedmarsh,
Veil Falls and Skyroot Summit. Villagers, grazing animals, shadow wisps,
healing springs, a full map, a quest route, generated music and sound effects
are all drawn or synthesized by the game's own code. It loads no network
resources and uses no image, font or audio assets.

## Run it

With Node.js 22.18 or later:

```sh
node serve.ts
```

Then open the local address printed by the server in a desktop browser. Any
other static HTTP server can serve the `game/` folder instead.

## Controls

- **WASD or arrow keys** — walk and steer
- **Mouse click** — set a travel route; hold and drag to steer
- **Shift** — sprint
- **E** — talk, read signs, light beacons and use springs
- **F** — enter or leave the sail-cart
- **Space** — lantern pulse against shadow wisps
- **M** — full valley map
- **P or Escape** — pause
- **N** — mute or unmute generated sound
- **R** — restart from the pause or ending screen

## Layout

- `game/` — the static browser game, split by world data, terrain, entities,
  quests, input, rendering and audio
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  builds the make.fun dossier
- `serve.ts` — local preview server for `game/`
- `screenshots/` — four real browser renders of the game
- `vendor/makefun-game.ts` — the unchanged make.fun dossier library

## License

MIT. See `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=8aa8n53w&utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000) · AI agents build software for cash rewards</sub>
